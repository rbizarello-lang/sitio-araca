"""Prepara os dados do app a partir do JSON exportado da planta e da calibração.

Gera na pasta dados do app: sitio.js (itens, relevo, vegetação), solo.jpg (cor do chão),
mascaras.png (R capim, G mata, B solo exposto) e foto.jpg (imagem de satélite).
As versões -projeto de solo e mascaras trocam a terra em volta das casas por grama, menos a pista do acesso e o curral.
O relevo sai das cotas do JSON, todas estimadas. Nada aqui vira medida.
campo-*.json atualiza a planta com o que se viu em fotos do local, também estimado.
Uso: python app/ferramentas/gerar_dados.py [outro-export.json]
Dependências: numpy, scipy, pillow
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, zoom
from scipy.spatial import cKDTree

from caminhos import DADOS, planta, referencia
from medidas import aplicar as aplicar_medidas, ler as ler_medidas

GRAMA_PROJETO = {"Terreiro", "Terreiro da varanda", "Pátio de brita", "Corte de terra da frente", "Canteiro de brita", "Horta entre as casas"}
CELULA = 0.5  # m, resolução de desenho
rng = np.random.default_rng(342)


# Nota "Imagem refeita" da planta: os botões do app de mapas cobriam a faixa da direita, preenchida por cópia.
# A planta só guarda um ponto. O contorno foi estimado aqui pelas texturas que se repetem na imagem (x0, y0, x1, y1 em pixels).
REFEITA_PX = [(983, 1447, 1137, 1618), (962, 1618, 1132, 2106)]


def ruido(forma, passo, oitavas=4):
    """Ruído suave de 0 a 1 com a primeira oitava em `passo` células."""
    soma, peso, total = np.zeros(forma, np.float32), 1.0, 0.0
    for _ in range(oitavas):
        n = [int(np.ceil(s / passo)) + 3 for s in forma]
        z = zoom(rng.random(n).astype(np.float32), passo, order=1)[: forma[0], : forma[1]]
        soma += peso * z
        total += peso
        peso *= 0.55
        passo = max(1, passo // 2)
    return soma / total


def main():
    exportado = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else planta()).read_text(encoding="utf-8"))["dados"]
    cal = json.loads((DADOS / "calibracao.json").read_text(encoding="utf-8"))
    sx, sy = cal["escala_x_m_px"], cal["escala_y_m_px"]
    lp, ap = exportado["img"]["w"], exportado["img"]["h"]
    larg, prof = lp * sx, ap * sy

    def m(p):
        return [(p[0] - lp / 2) * sx, (p[1] - ap / 2) * sy]

    itens = []
    for it in exportado["itens"]:
        if it["tipo"] == "nota":
            continue
        novo = {k: v for k, v in it.items() if k not in ("fotos", "status", "pts")}
        novo["pts"] = [[round(v, 2) for v in m(p)] for p in it["pts"]]
        itens.append(novo)
    cotas_m = [m((c["x"], c["y"])) + [c["z"], c["fonte"]] for c in exportado["cotas"]]
    arvores_campo, objetos, chaos, medidas = [], [], [], []

    def ajustar_comprimento(it):
        """Estica ou encolhe a construção ao longo de x, a partir do centro, até o comprimento informado."""
        xs_ = [p[0] for p in it["pts"]]
        meio, fator = (min(xs_) + max(xs_)) / 2, it["comprimento"]["m"] / float(np.hypot(*np.subtract(it["pts"][1], it["pts"][0])))
        it["pts"] = [[round(meio + (x - meio) * fator, 2), z] for x, z in it["pts"]]

    for arq in sorted(Path(__file__).parent.glob("campo-*.json")):
        campo = json.loads(arq.read_text(encoding="utf-8"))
        itens = [{**i, **campo["alterar"].get(i["id"], {})} for i in itens if i["id"] not in campo["remover"]] + campo["itens"]
        for i in itens:
            if "comprimento" in i:
                ajustar_comprimento(i)
        for t in campo["cotas_trocar"]:
            perto = min(cotas_m, key=lambda c: np.hypot(c[0] - t["de"][0], c[1] - t["de"][1]))
            perto[:3] = t["para"]
        cotas_m += [c["pt"] + ["estimada"] for c in campo["cotas"]]
        arvores_campo += campo["arvores"]
        objetos += campo["objetos"]
        chaos += campo.get("chao", [])
        medidas += campo.get("medidas", [])
    principais = ler_medidas()
    aplicar_medidas(itens, principais)
    for i in itens:
        if "comprimento" in i:
            ajustar_comprimento(i)
    por = lambda *t: [i for i in itens if i["tipo"] in t]

    # ---------- relevo ----------
    nx, nz = int(round(larg / CELULA)) + 1, int(round(prof / CELULA)) + 1
    xs, zs = np.linspace(-larg / 2, larg / 2, nx), np.linspace(-prof / 2, prof / 2, nz)
    cotas = np.array([c[:3] for c in cotas_m])
    spline = RBFInterpolator(cotas[:, :2], cotas[:, 2], kernel="thin_plate_spline", smoothing=2.0)
    gx, gz = np.meshgrid(xs, zs)
    alt = spline(np.c_[gx.ravel(), gz.ravel()]).reshape(nz, nx).astype(np.float32)
    alt = np.clip(alt, cotas[:, 2].min() - 1, cotas[:, 2].max() + 1)
    alt += (ruido(alt.shape, 32, 4) - 0.5) * 0.35  # ondulação de desenho, menor que a dúvida das cotas

    def mascara(pts, forma=(nz, nx), linha=0, ss=1):
        im = Image.new("L", (forma[1], forma[0]))
        q = [((x + larg / 2) / larg * (forma[1] - 1), (z + prof / 2) / prof * (forma[0] - 1)) for x, z in pts]
        d = ImageDraw.Draw(im)
        if linha:
            d.line(q, fill=255, width=max(1, int(round(linha / larg * (forma[1] - 1)))), joint="curve")
        else:
            d.polygon(q, fill=255)
        return np.asarray(im) > 127

    suave = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    foto = Image.open(referencia("files/imagem-base.jpg")).convert("RGB")
    fa = np.asarray(foto).astype(np.float32)
    for a in por("acude"):
        k = mascara(a["pts"])
        dentro, fora = distance_transform_edt(k) * CELULA, distance_transform_edt(~k) * CELULA
        margem = alt[(fora > 0) & (fora < 1.2)]
        nivel = float(np.percentile(margem, 12)) - 0.25
        crista = nivel + 0.35
        t = suave(1 - (fora - 0.8) / 3.2)
        alt = np.where(k, alt, np.where(fora < 0.8, crista, alt * (1 - t) + (crista + (alt - crista) * 0.25) * t))
        fundo = nivel + 0.25 - (a.get("prof", 1.5) + 0.25) * suave(dentro / 3.0)
        alt = np.where(k, fundo, alt).astype(np.float32)
        a["nivel"] = round(nivel, 2)
        a["nivel_fonte"] = "estimada"
        # cor da água lida na foto, no miolo do açude, sem a parte sombreada
        q = np.array([[(x + larg / 2) / sx, (z + prof / 2) / sy] for x, z in a["pts"]])
        im = Image.new("L", (lp, ap))
        ImageDraw.Draw(im).polygon([tuple(p) for p in q], fill=255)
        px = fa[(np.asarray(im) > 0) & (distance_transform_edt(np.asarray(im) > 0) > 6)]
        lum = px.sum(1)
        a["cor"] = a.pop("cor_vista", None) or [int(v) for v in np.median(px[lum >= np.percentile(lum, 55)], 0)]
    for c in por("construcao"):
        k = mascara(c["pts"])
        if not k.any() or c.get("sem_plato"):
            continue
        piso = float(c.get("piso", alt[k].mean()))
        t = suave(1 - distance_transform_edt(~k) * CELULA / 2.5)
        alt = (alt * (1 - t) + piso * t).astype(np.float32)
        c["piso"] = round(piso, 2)
    for r in chaos:  # trechos com perfil próprio ao longo de z, lidos nas fotos; js/base.js faz a mesma conta nas propostas
        k = mascara(r["pts"])
        alvo = np.interp(gz, [p[0] for p in r["perfil"]], [p[1] for p in r["perfil"]])
        t = suave(1 - distance_transform_edt(~k) * CELULA / r["borda"])
        alt = (alt * (1 - t) + alvo * t).astype(np.float32)
    amin, amax = float(alt.min()), float(alt.max())
    q16 = np.round((alt - amin) / (amax - amin) * 65535).astype("<u2")

    # ---------- chão ----------
    TW = 1536
    TH = int(round(TW * prof / larg / 4) * 4)
    f = (TH, TW)
    passo = larg / TW
    M = {t: np.zeros(f, bool) for t in ("mata", "lavoura", "pasto", "horta", "pomar", "acude", "construcao", "patio")}
    for it in itens:
        if it["tipo"] in M:
            M[it["tipo"]] |= mascara(it["pts"], f)
    patio = {p: np.zeros(f, bool) for p in ("terra", "gramado", "brita", "concreto")}
    for it in por("patio"):
        patio[it["piso_de"]] |= mascara(it["pts"], f)
    cam = np.zeros(f, bool)
    estrada = np.zeros(f, bool)
    for it in por("caminho"):
        k = mascara(it["pts"], f, linha=it["largura"])
        cam |= k
        if it["nome"] == "Estrada":
            estrada |= k
    n1, n2, n3 = ruido(f, 128, 5), ruido(f, 24, 4), ruido(f, 5, 2)
    grao = rng.random(f, np.float32)
    borda = lambda k, larg_m: suave(0.5 + (distance_transform_edt(k) - distance_transform_edt(~k)) * passo / larg_m + (n2 - 0.5) * 1.6)
    cor = lambda *c: np.array(c, np.float32)
    mix = lambda a, b, t: a + (b - a) * t[..., None]

    campo = mix(mix(cor(92, 112, 48)[None, None] * np.ones(f + (1,), np.float32), cor(124, 132, 66), n1), cor(70, 96, 40), suave((n2 - 0.45) * 3))
    chao = campo
    pastagem = mix(cor(120, 132, 66)[None, None] * np.ones(f + (1,), np.float32), cor(146, 140, 84), n2)
    chao = mix(chao, pastagem, borda(M["pasto"], 2.0))
    # Latossolo vermelho: a cor da terra exposta na foto da região
    terra = mix(cor(130, 80, 55)[None, None] * np.ones(f + (1,), np.float32), cor(162, 106, 74), n2)
    yy, xx = np.mgrid[0:TH, 0:TW].astype(np.float32) * passo
    sulco = 0.5 + 0.5 * np.sin((yy + (n1 - 0.5) * 3) * 2 * np.pi / 0.9)
    lavrada = terra * (0.80 + 0.26 * sulco[..., None])
    chao = mix(chao, lavrada, borda(M["lavoura"], 1.2))
    canteiro = np.where((np.mod(xx, 1.6) < 1.1)[..., None], terra * 0.8, terra * 1.12)
    chao = mix(chao, canteiro, borda(M["horta"], 0.8))
    gramado = mix(cor(88, 116, 50)[None, None] * np.ones(f + (1,), np.float32), cor(112, 134, 62), n2)
    chao = mix(chao, gramado, borda(M["pomar"], 1.5) * 0.8)
    folhada = mix(cor(66, 56, 34)[None, None] * np.ones(f + (1,), np.float32), cor(94, 76, 46), n2)
    tm = borda(M["mata"], 3.0)
    chao = mix(chao, folhada, tm * 0.9)
    verde = mix(cor(122, 134, 58)[None, None] * np.ones(f + (1,), np.float32), cor(142, 148, 78), n2)
    chao = mix(chao, verde, borda(patio["gramado"], 0.8))
    chao = mix(chao, terra * 1.06, borda(patio["terra"], 1.4))
    chao = mix(chao, cor(134, 128, 122) * (0.78 + 0.4 * n3[..., None]), borda(patio["brita"], 0.9))
    # terreiro batido junto das construções e caminhos
    dc = distance_transform_edt(~M["construcao"]) * passo
    terreiro = suave(1 - (dc - 0.6 - n2 * 2.0) / 2.4)
    faixa = np.any([mascara(i["pts"], f) for i in por("patio") if i["nome"] == "Faixa do gradil"], axis=0)  # grama até a calçada, como no vídeo IMG_6643
    terreiro *= 1 - gaussian_filter(faixa.astype(np.float32), 1)
    chao = mix(chao, terra * 1.02, terreiro * 0.85)
    tc = borda(cam, 1.0)
    trilho = np.abs(distance_transform_edt(cam) * passo - 0.9)
    batida = terra * (1.10 - 0.18 * np.exp(-((trilho / 0.35) ** 2)))[..., None]
    chao = mix(chao, batida, tc)
    chao = mix(chao, cor(186, 122, 84) * (0.86 + 0.24 * n2[..., None]), borda(estrada, 1.2) * 0.75)
    # concreto rústico do recuo, tingido de terra vermelha
    chao = mix(chao, mix(cor(196, 160, 124)[None, None] * np.ones(f + (1,), np.float32), cor(176, 116, 82), suave((n2 - 0.35) * 2.2)), borda(patio["concreto"], 0.5))
    # margem úmida dos açudes
    da = distance_transform_edt(~M["acude"]) * passo
    chao = mix(chao, terra * 0.62, suave(1 - (da - 0.2) / 1.1) * 0.8)
    chao = np.where(M["acude"][..., None], terra * 0.55, chao)
    # um pouco da cor real da foto, só onde ela não está coberta por copa ou sombra
    fb = np.asarray(foto.filter(ImageFilter.GaussianBlur(5)).resize((TW, TH), Image.BICUBIC)).astype(np.float32)
    lum = fb.mean(2)
    aberto = suave((lum - 62) / 40) * (1 - tm) * ~M["acude"] * ~M["patio"]  # nos pátios valem as fotos do chão
    chao = mix(chao, np.clip(fb * 1.12, 0, 255), gaussian_filter(aberto.astype(np.float32), 3) * 0.38)
    chao *= (0.86 + 0.20 * n3 + 0.10 * (grao - 0.5))[..., None]
    # sombra de contato das paredes
    chao *= (1 - 0.42 * np.exp(-dc / 0.55) * ~M["construcao"])[..., None]
    Image.fromarray(np.clip(chao, 0, 255).astype(np.uint8)).save(DADOS / "solo.jpg", quality=88, subsampling=0)
    # versões de projeto: onde há terra em volta das casas, haverá grama (pedido do dono em 26/12/2026)
    gramar = np.zeros(f, bool)
    for it in por("patio"):
        gramar |= mascara(it["pts"], f) if it["nome"] in GRAMA_PROJETO else False
    perto = mascara([[-21, 93], [18, 93], [20, 147], [3, 150], [-21, 150]], f)
    fora = M["construcao"] | np.any([mascara(i["pts"], f) for i in por("patio") if i["nome"] in ("Curral", "Cercado do galinheiro")], axis=0)
    tg = np.maximum(borda(gramar, 0.8), terreiro * perto) * (1 - tc) * (1 - borda(patio["concreto"], 0.5)) * ~fora
    sombra = (0.86 + 0.20 * n3 + 0.10 * (grao - 0.5)) * (1 - 0.3 * np.exp(-dc / 0.55))
    Image.fromarray(np.clip(mix(chao, verde * sombra[..., None], tg), 0, 255).astype(np.uint8)).save(DADOS / "solo-projeto.jpg", quality=88, subsampling=0)
    foto.resize((TW // 2 * 2, TH), Image.LANCZOS).save(DADOS / "foto.jpg", quality=84)

    solo = np.clip(borda(M["lavoura"], 1) + tc + terreiro + borda(M["horta"], 1) + borda(patio["terra"], 1) * 0.93 + borda(patio["brita"], 1) + borda(patio["concreto"], 0.6), 0, 1)
    agua = suave(1 - (da - 0.5) / 0.8)
    capim = np.clip((1 - solo) * (1 - tm * 0.8) * (1 - agua) * (0.55 + 0.45 * suave((n2 - 0.3) * 2.4)), 0, 1)
    capim[M["pomar"]] *= 0.75
    capim = np.where(gaussian_filter(patio["gramado"].astype(np.float32), 4) > 0.5, np.minimum(capim, 0.34), capim)  # gramado aparado: o app lê 0,34 como capim baixo
    masc = (np.stack([capim, tm, borda(M["lavoura"], 1)], 2) * 255).astype(np.uint8)
    Image.fromarray(masc).resize((TW // 2, TH // 2), Image.BILINEAR).save(DADOS / "mascaras.png", optimize=False)
    masc[..., 0] = np.maximum(masc[..., 0] * (1 - tg), 0.34 * 255 * tg).astype(np.uint8)
    Image.fromarray(masc).resize((TW // 2, TH // 2), Image.BILINEAR).save(DADOS / "mascaras-projeto.png", optimize=False)

    # ---------- vegetação ----------
    longe = {id(k): distance_transform_edt(~k).astype(np.float32) * passo for k in (M["acude"], M["construcao"], cam, M["patio"])}
    limpa = np.zeros(f, bool)
    for it in itens:
        if it.get("limpa_mata"):
            limpa |= mascara(it["pts"], f)
    longe[id(limpa)] = distance_transform_edt(~limpa).astype(np.float32) * passo
    livre = lambda pts, k, d: map_coordinates(longe[id(k)], [(pts[:, 1] + prof / 2) / passo, (pts[:, 0] + larg / 2) / passo],
                                              order=1, mode="nearest") > d
    arvores = []  # x, z, altura, raio, espécie, giro
    ocup = []

    def semear(poli, dist, tentativas):
        k = mascara(poli)
        cel = np.argwhere(k)
        if not len(cel):
            return np.zeros((0, 2))
        c = cel[rng.integers(0, len(cel), tentativas)] + rng.random((tentativas, 2)) - 0.5
        p = np.c_[c[:, 1] * CELULA - larg / 2, c[:, 0] * CELULA - prof / 2]
        p = p[(np.abs(p[:, 0]) < larg / 2 - 1.2) & (np.abs(p[:, 1]) < prof / 2 - 1.2)]
        p = p[livre(p, M["acude"], 1.4) & livre(p, M["construcao"], 2.6) & livre(p, cam, 1.0) & livre(p, M["patio"], 0.8) & livre(p, limpa, 0.5)]
        fica = []
        arv = cKDTree(p)
        vivo = np.ones(len(p), bool)
        for i in range(len(p)):
            if vivo[i]:
                fica.append(i)
                vivo[arv.query_ball_point(p[i], dist)] = False
        return p[fica]

    clareira = ruido(f, 150, 2)
    # espécies: 0 copa larga, 1 copa alta, 2 araucária, 3 ipê, 4 jerivá, 5 frutífera, 6 arbusto, 7 eucalipto
    for it in por("mata"):
        h = it["altura"]
        folga = it.get("folga", 1.0)  # maior que 1: arvoredo mais aberto
        for x, z in semear(it["pts"], (5.0 if h > 9 else 4.0) * folga, 9000):
            # clareiras: a mata não é uma massa contínua
            if clareira[min(int((z + prof / 2) / passo), TH - 1), min(int((x + larg / 2) / passo), TW - 1)] < 0.36:
                continue
            esp = rng.choice([0, 1, 2, 3, 4], p=[0.53, 0.32, 0.03, 0.05, 0.07])
            hh = h * rng.uniform(0.55, 1.2) * (1.22 if esp == 2 else 1.0)
            arvores.append([x, z, hh, hh * rng.uniform(0.24, 0.34), esp])
        for x, z in semear(it["pts"], 3.8 * folga, 6000):
            hh = rng.uniform(1.2, 3.2)
            arvores.append([x, z, hh, hh * rng.uniform(0.45, 0.7), 6])
    for it in por("pomar"):
        pts = np.array(it["pts"])
        for i, z in enumerate(np.arange(pts[:, 1].min() + 2, pts[:, 1].max(), it["espac"])):
            for x in np.arange(pts[:, 0].min() + 2, pts[:, 0].max(), it["espac"]):
                p = np.array([[x, z]]) + rng.normal(0, 0.12, (1, 2))
                ij = (int((p[0, 1] + prof / 2) / passo), int((p[0, 0] + larg / 2) / passo))
                if 0 <= ij[0] < TH and 0 <= ij[1] < TW and M["pomar"][ij] and livre(p, cam, 1)[0]:
                    hh = it["altura"] * rng.uniform(0.75, 1.05)
                    arvores.append([p[0, 0], p[0, 1], hh, hh * 0.42, 5])
    for it in por("arvore"):
        x, z = it["pts"][0]
        esp = 7 if it.get("forma") == "alta" else 0
        arvores.append([x, z, it["altura"], it["raio"], esp])
    for nome, x, z, h, raio, esp in arvores_campo:
        arvores.append([x, z, h, raio, esp])
        if esp != 6:
            itens.append({"id": f"a{len(itens)}", "tipo": "arvore", "nome": nome, "altura": h, "raio": raio, "pts": [[x, z]],
                          "notas": "Nogueira, segundo o dono. Porte lido nas fotos de 24/12/2026." if nome == "Nogueira" else "Vista em 24/12/2026. Espécie e porte lidos na foto, a confirmar."})
    veg = [[round(float(a), 2) for a in v[:4]] + [int(v[4]), round(float(rng.uniform(0, 6.28)), 2)] for v in arvores]

    saida = {
        "nome": exportado["nome"], "local": exportado["local"], "exportadoEm": "2026-10-01",
        "largura": round(larg, 2), "profundidade": round(prof, 2), "imagem": [lp, ap],
        "calibracao": {k: v for k, v in cal.items() if k != "traco_px"},
        "traco": [[round(v, 2) for v in m(p)] for p in cal["traco_px"]],
        "cotas": [[round(c[0], 2), round(c[1], 2), c[2], c[3]] for c in cotas_m], "objetos": objetos, "medidas": medidas, "principais": principais,
        "refeita": [[round(v, 1) for q in ((a, b), (c, d)) for v in m(q)] for a, b, c, d in REFEITA_PX],
        "itens": itens, "vegetacao": veg,
        "relevo": {"nx": nx, "nz": nz, "min": round(amin, 4), "max": round(amax, 4), "u16": base64.b64encode(q16.tobytes()).decode()},
    }
    (DADOS / "sitio.js").write_text("// Gerado por app/ferramentas/gerar_dados.py. Não editar à mão.\nexport default " +
                                    json.dumps(saida, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"{larg:.0f} x {prof:.0f} m, grade {nx} x {nz}, {len(veg)} plantas, relevo {amin:.1f} a {amax:.1f} m")
    for a in por("acude"):
        print(a["nome"], a["nivel"], a["cor"])


if __name__ == "__main__":
    main()
