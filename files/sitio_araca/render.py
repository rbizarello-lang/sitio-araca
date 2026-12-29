"""Câmera, sol, chamada ao forge3d e montagem do JPEG final.

`forge3d` é importado só dentro de `renderizar`: sem ele, a geometria, a faixa
e o diagnóstico continuam utilizáveis.
"""
import datetime
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from .caminhos import EXAGERO_PADRAO, VISTAS_PATH
from .cotas import (
    acudes_sem_nivel,
    diagnostico_relevo,
    formatar_diagnostico,
    norte_do_arquivo,
    preflight_cotas,
    resumo_cotas,
)
from .faixa import compor_faixa, linhas_faixa
from .modelo import montar_modelo
from .validacao import validar_planta

QUADROS_MINIMOS = 32


class RelevoBloqueado(ValueError):
    """O estado não permite montar superfície. A mensagem diz o que fazer."""


def carregar_vistas(caminho=None):
    dados = json.loads(Path(caminho or VISTAS_PATH).read_text(encoding="utf-8"))
    por_nome = {}
    for vista in dados["vistas"]:
        por_nome[vista["nome"]] = vista
    return dados, por_nome


def exagero_efetivo(vista, exagero_cli):
    """A vista 'geral sem exagero' traz o fator 1,0. --exagero, se vier, prevalece."""
    if exagero_cli is not None:
        return float(exagero_cli)
    if "exagero_vertical" in vista:
        return float(vista["exagero_vertical"])
    return EXAGERO_PADRAO


def pose_camera(vista, largura, altura):
    alvo = np.array(vista["alvo"], dtype=float)
    direcao = np.array(vista["direcao"], dtype=float)
    direcao = direcao / np.linalg.norm(direcao)
    origem = alvo + direcao * float(vista["distancia"])
    return {
        "origin": tuple(float(v) for v in origem),
        "look_at": tuple(float(v) for v in alvo),
        "up": (0.0, 1.0, 0.0),
        "fov_y": float(vista["fov_y"]),
        "aspect": largura / altura,
        "exposure": 1.7,
    }


def _abrir_imagem(caminho, nx, ny):
    arquivo = Path(caminho)
    if not arquivo.is_file():
        raise FileNotFoundError(f"imagem base não encontrada: {arquivo}")
    img = Image.open(arquivo).convert("RGB")
    if img.size != (nx, ny):
        # O DSM segue a grade da planta; a imagem é reamostrada para caber nela.
        img = img.resize((nx, ny), Image.Resampling.BOX)
    return img


def _ceu():
    vv = np.linspace(0, 1, 128)[:, None, None]
    tt = np.clip(vv / 0.5, 0, 1)
    return np.ascontiguousarray(np.broadcast_to(
        np.where(
            vv < 0.5,
            np.array([0.18, 0.34, 0.78]) * (1 - tt) + np.array([0.78, 0.84, 0.93]) * tt,
            np.array([0.36, 0.34, 0.30]),
        ),
        (128, 256, 3),
    ).astype(np.float32))


def _blocos(largura, altura, blocos):
    bw, bh = -(-largura // blocos), -(-altura // blocos)
    for y0 in range(0, altura, bh):
        for x0 in range(0, largura, bw):
            yield x0, y0, min(bw, largura - x0), min(bh, altura - y0)


def renderizar(st, imagem, vista, largura, altura, resolucao, exagero, data, hora, quadros, blocos,
               saida, usar_estimadas=False, lat=-28.39, lon=-53.92, vista_nome=None):
    """Monta o modelo, traça o quadro e grava JPEG + sidecar de anotações.

    Erros de entrada (sem cota medida, quadros baixos, imagem ausente) saem como
    exceção com mensagem em português, antes de qualquer trabalho caro.
    """
    if int(quadros) < QUADROS_MINIMOS:
        raise ValueError(
            f"--quadros {quadros} é baixo demais: o traçado de raios compara variância e "
            f"não converge abaixo de {QUADROS_MINIMOS}. Use 64 ou o padrão 96."
        )
    if int(blocos) < 1:
        raise ValueError("--blocos precisa ser 1 ou mais.")

    validar_planta(st)
    rel = preflight_cotas(
        st.get("cotas") or [], img_w=(st.get("img") or {}).get("w"),
        img_h=(st.get("img") or {}).get("h"), escala=st.get("escala"),
        usar_estimadas=usar_estimadas,
    )
    if not rel["ok"]:
        raise RelevoBloqueado("; ".join(rel["bloqueios"]))

    import forge3d as f3d

    modelo = montar_modelo(st, resolucao, exagero, usar_estimadas=usar_estimadas)
    DSM = modelo["DSM"]
    nx, ny = modelo["nx"], modelo["ny"]
    img = _abrir_imagem(imagem, nx, ny)
    arr = np.asarray(img, dtype=np.float32) / 255
    lin = np.clip(np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4) * 1.35, 0, 0.92)
    ALB = np.concatenate([lin, np.ones((ny, nx, 1), np.float32)], axis=2).astype(np.float32)
    cam = pose_camera(vista, largura, altura)
    norte, _ = norte_do_arquivo(st)
    ceu = _ceu()
    dt = datetime.datetime.strptime(data + " " + hora, "%Y-%m-%d %H:%M") + datetime.timedelta(hours=3)
    sol = f3d.sun_position_utc(float(lat), float(lon), dt.year, dt.month, dt.day, dt.hour, dt.minute)
    az = getattr(sol, "azimuth", None)
    el = getattr(sol, "elevation", None)
    if az is None:
        az, el = sol["azimuth"], sol["elevation"]
    AZ = (az + norte - 90) % 360
    fora = ~np.isfinite(DSM)
    if fora.all():
        raise RelevoBloqueado(
            "a grade do relevo ficou toda sem dado; nenhuma cota entrou na superfície. "
            "Confira a origem das cotas e a opção --usar-estimadas."
        )
    dsm_render = np.array(DSM, dtype=np.float32, copy=True)
    plano_fora = bool(fora.any())
    if plano_fora:
        dsm_render[fora] = float(np.nanmin(dsm_render))
        ALB[fora, :3] = np.array([0.75, 0.78, 0.76], dtype=np.float32)

    Wf, Hf = largura, altura
    rgba = np.zeros((Hf, Wf, 4), np.uint8)
    dep = np.full((Hf, Wf), np.nan, np.float32)
    try:
        for x0, y0, tw, th in _blocos(Wf, Hf, int(blocos)):
            r = f3d.hybrid_render_terrain_reference(
                dsm_render, tw, th, cam, spacing=(resolucao, resolucao), albedo_map=ALB,
                albedo_sampling="bilinear",
                sun_azimuth_deg=AZ, sun_elevation_deg=float(el), sun_intensity=3.2,
                env_map=ceu, env_intensity=0.9,
                turbidity=1.6, full_width=Wf, full_height=Hf, pixel_offset=(x0, y0),
                min_frames=quadros, max_frames=quadros, variance_threshold=0.05,
                earth_model="flat", refraction_model="none",
            )
            rgba[y0:y0 + th, x0:x0 + tw] = r["rgba"]
            dep[y0:y0 + th, x0:x0 + tw] = r["depth"]
            print("bloco", x0, y0, "pronto")
    except (RuntimeError, ValueError) as exc:
        texto = str(exc)
        if "converge" in texto.lower() or "variance" in texto.lower():
            raise RuntimeError(
                "o traçado de raios não convergiu. Aumente --quadros (64 ou 96) ou baixe a resolução da imagem."
            ) from exc
        if "non-finite" in texto.lower() or "heightmap" in texto.lower():
            raise RelevoBloqueado(
                "o forge3d recusou a grade de alturas. Isso acontece quando nenhuma cota entra na "
                "superfície ou quando há coordenada inválida: rode --diagnostico para ver o que foi descartado."
            ) from exc
        raise

    quadro = _compor_fundo(rgba, dep)
    resumo = modelo["resumo"]
    n_est = sum(1 for a in modelo["anotacoes"] if a["motivo"] == "estimada")
    n_sem = sum(1 for a in modelo["anotacoes"] if a["motivo"] == "sem fonte")
    linhas = linhas_faixa(
        st.get("nome"), st.get("local"), data, hora, exagero, resolucao, n_est, n_sem,
        usar_estimadas=usar_estimadas, resumo=resumo, n_sem_nivel=len(acudes_sem_nivel(st.get("itens"))),
    )
    if plano_fora:
        linhas.append(
            "Fora do fecho das cotas o quadro é um plano na cota mínima, só para o render aceitar a grade. Não é relevo."
        )
    norte_graus, informado = norte_do_arquivo(st)
    final = compor_faixa(Image.fromarray(quadro), linhas, norte_graus, informado)
    final.save(saida, quality=93)
    _gravar_anotacoes(saida, modelo, st, data, hora, exagero, resolucao, usar_estimadas,
                      vista_nome, (largura, altura))
    print("salvo em", saida)
    return modelo


def _gravar_anotacoes(saida, modelo, st, data, hora, exagero, resolucao, usar_estimadas,
                      vista_nome, tamanho):
    """Sidecar com proveniência: o que entrou, o que ficou de fora e com que escala."""
    norte, informado = norte_do_arquivo(st)
    destino = Path(saida).with_suffix(".anotacoes.json")
    destino.write_text(json.dumps({
        "nota": "Pontos fora da superfície. A fonte não foi alterada para medida.",
        "gerado_em": datetime.datetime.now().isoformat(timespec="seconds"),
        "vista": vista_nome,
        "data": data,
        "hora_local": hora,
        "exagero_vertical": exagero,
        "resolucao_m": resolucao,
        "tamanho_px": list(tamanho),
        "escala_m_por_px": modelo["escala"],
        "escala_fonte": st.get("escalaFonte"),
        "norte_graus": norte if informado else None,
        "usar_estimadas": bool(usar_estimadas),
        "cotas": modelo["resumo"],
        "cota_minima_usada_m": modelo["Zref"],
        "acudes_sem_nivel": acudes_sem_nivel(st.get("itens")),
        "anotacoes": modelo["anotacoes"],
    }, ensure_ascii=False, indent=2), encoding="utf-8")


def _dilatar(mask, passos):
    m = np.asarray(mask, dtype=bool).copy()
    for _ in range(int(passos)):
        atual = m.copy()
        m[1:, :] |= atual[:-1, :]
        m[:-1, :] |= atual[1:, :]
        m[:, 1:] |= atual[:, :-1]
        m[:, :-1] |= atual[:, 1:]
    return m


def _fundo_simples(pix, fundo, bg):
    """Sem OpenCV: preenche o fundo com desfoque do que é sólido, sem borda dura."""
    base = np.array(pix, dtype=np.float32, copy=True)
    base[fundo] = bg
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    for _ in range(3):
        img = img.filter(ImageFilter.GaussianBlur(7))
    ext = np.asarray(img, dtype=np.float32)
    al = np.clip(((pix - bg) * (ext - bg)).sum(-1) / (((ext - bg) ** 2).sum(-1) + 1e-3), 0, 1)
    solido = ~fundo
    borda = _dilatar(solido, 2) & fundo
    alpha = np.where(borda, al, solido.astype(np.float32))
    blur = Image.fromarray(np.clip(alpha * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))
    sombra = np.asarray(blur, dtype=np.float32) / 255 * (1 - alpha)
    return alpha, sombra


def _compor_fundo(rgba, dep):
    pix = rgba[..., :3].astype(np.float32)
    fundo = np.isnan(dep)
    if fundo.all() or (~fundo).sum() == 0:
        bg = np.array([220.0, 226.0, 224.0])
    else:
        bg = np.median(pix[fundo], axis=0) if fundo.any() else np.median(pix.reshape(-1, 3), axis=0)
    try:
        import cv2
        mod = pix.copy()
        mod[fundo] = 0
        ext = cv2.inpaint(mod.clip(0, 255).astype(np.uint8), fundo.astype(np.uint8) * 255, 3,
                          cv2.INPAINT_TELEA).astype(np.float32)
        borda = cv2.dilate((~fundo).astype(np.uint8), np.ones((5, 5), np.uint8)) & cv2.dilate(
            fundo.astype(np.uint8), np.ones((5, 5), np.uint8))
        al = np.clip(((pix - bg) * (ext - bg)).sum(-1) / (((ext - bg) ** 2).sum(-1) + 1e-3), 0, 1)
        alpha = np.where(borda > 0, al, (~fundo).astype(np.float32))
        sombra = np.roll(cv2.GaussianBlur((alpha > 0.5).astype(np.float32), (0, 0), 14), (10, 6), axis=(0, 1)) * (1 - alpha)
    except ImportError:
        alpha, sombra = _fundo_simples(pix, fundo, bg)
    Hf, Wf = pix.shape[:2]
    t = np.linspace(0, 1, Hf)[:, None, None]
    grad = np.broadcast_to(np.array([232, 238, 240.0]) * (1 - t) + np.array([206, 215, 218.0]) * t, (Hf, Wf, 3))
    out = pix + (1 - alpha[..., None]) * (grad - bg)
    out = np.clip(out * (1 - 0.22 * sombra[..., None]), 0, 255).astype(np.uint8)
    return out
