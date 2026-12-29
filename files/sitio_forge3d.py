"""Render do Sítio Araçá a partir do JSON da planta e da imagem de satélite.

Uso, quando o JSON "Dados completos" estiver ao lado da imagem:
    python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --vista geral --saida geral.jpg

O registo das câmeras é vistas.json, no plano local da planta, em metros.
A superfície usa só cota com fonte "medida", em malha de triângulos, a menos
que se passe --usar-estimadas. Com essa opção, cota estimada e cota sem fonte
entram na mesma malha e a faixa avisa que o relevo usa cota estimada. O campo
fonte não vira "medida". Célula fora do fecho dos pontos usados fica sem dado.
O exagero vertical multiplica só o relevo.
Volume e declividade leem o Z anterior a esse fator.

A planta e as opções são conferidas antes da conta (validacao.py). Se nenhuma
célula ficar com terreno, o programa para e diz quais cotas faltam.
Para ver só o diagnóstico, sem imagem e sem forge3d:
    python sitio_forge3d.py sitio-araca-dados.json --conferir

forge3d entra só na hora de gravar o JPEG. Sem esse pacote, a geometria, a
faixa e o registo continuam importáveis.
"""
import argparse
import datetime
import json
import math
import os
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from validacao import FONTES_CONHECIDAS, DadosInvalidos, eh_numero, exigir_positivo, validar_planta

RAIZ = Path(__file__).resolve().parent
VISTAS_PATH = RAIZ / "vistas.json"
EXAGERO_PADRAO = 1.5
INCL = {"ceramica": 0.5, "metal": 0.22, "fibrocimento": 0.26}
FONTES = [
    os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arial.ttf"),
    "DejaVuSans.ttf",
    "Arial.ttf",
    "arial.ttf",
    "Helvetica.ttc",
]
FONTES_NEGRITO = [
    os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"),
    "DejaVuSans-Bold.ttf",
    "Arial Bold.ttf",
    "arialbd.ttf",
    "Helvetica.ttc",
]


class TerrenoVazio(DadosInvalidos):
    """Nenhuma célula da grade recebeu cota."""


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


def separar_cotas(cotas, usar_estimadas=False):
    """Medida entra na superfície. Sem a opção, estimada e ponto sem fonte ficam na anotação.

    Com usar_estimadas, estimada e ponto sem fonte entram na superfície junto
    com a medida. O campo fonte não é reescrito. Estimada não vira medida.
    """
    medidas = []
    anotacoes = []
    for indice, cota in enumerate(cotas):
        eh_dict = isinstance(cota, dict)
        fonte = cota.get("fonte") if eh_dict else None
        tem_xyz = eh_dict and all(cota.get(eixo) is not None for eixo in ("x", "y", "z"))
        if fonte == "medida" or (usar_estimadas and tem_xyz):
            medidas.append(cota)
            continue
        motivo = "estimada" if fonte == "estimada" else "sem fonte"
        anotacoes.append({
            "indice": indice,
            "fonte": fonte,
            "motivo": motivo,
            "x": cota.get("x") if eh_dict else None,
            "y": cota.get("y") if eh_dict else None,
            "z": cota.get("z") if eh_dict else None,
        })
    return medidas, anotacoes


def _circunferencia(a, b, c):
    ax, ay = a
    bx, by = b
    cx, cy = c
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    if abs(d) < 1e-12:
        return None
    ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
    uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
    return ux, uy, (ax - ux) ** 2 + (ay - uy) ** 2


def triangulos_delaunay(pontos_xy):
    """Triângulos de Delaunay sobre os índices recebidos. Menos de três pontos devolve vazio."""
    pts = np.asarray(pontos_xy, dtype=np.float64)
    n = len(pts)
    if n < 3:
        return np.zeros((0, 3), dtype=np.int32)
    minx, miny = pts.min(axis=0)
    maxx, maxy = pts.max(axis=0)
    lado = max(maxx - minx, maxy - miny, 1.0) * 20
    meio_x = (minx + maxx) / 2
    meio_y = (miny + maxy) / 2
    super_pts = np.array([
        [meio_x - lado * 2, meio_y - lado],
        [meio_x, meio_y + lado * 2],
        [meio_x + lado * 2, meio_y - lado],
    ], dtype=np.float64)
    todos = np.vstack([pts, super_pts])
    tris = [(n, n + 1, n + 2)]
    for i in range(n):
        p = todos[i]
        ruins = []
        for t in tris:
            circ = _circunferencia(todos[t[0]], todos[t[1]], todos[t[2]])
            if circ is None:
                continue
            cx, cy, r2 = circ
            if (p[0] - cx) ** 2 + (p[1] - cy) ** 2 <= r2 * (1 + 1e-10):
                ruins.append(t)
        if not ruins:
            continue
        aresta = {}
        for t in ruins:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                chave = (a, b) if a < b else (b, a)
                aresta[chave] = aresta.get(chave, 0) + 1
        tris = [t for t in tris if t not in ruins]
        for (a, b), vezes in aresta.items():
            if vezes == 1:
                tris.append((a, b, i))
    saida = []
    for t in tris:
        if t[0] < n and t[1] < n and t[2] < n:
            saida.append(t)
    if not saida:
        return np.zeros((0, 3), dtype=np.int32)
    return np.array(saida, dtype=np.int32)


def _bary(px, py, a, b, c):
    v0x, v0y = b[0] - a[0], b[1] - a[1]
    v1x, v1y = c[0] - a[0], c[1] - a[1]
    v2x, v2y = px - a[0], py - a[1]
    den = v0x * v1y - v1x * v0y
    den = np.asarray(den, dtype=float)
    inv = np.divide(1.0, den, out=np.zeros_like(den), where=np.abs(den) >= 1e-14)
    w1 = (v2x * v1y - v1x * v2y) * inv
    w2 = (v0x * v2y - v2x * v0y) * inv
    w0 = 1.0 - w1 - w2
    return w0, w1, w2


def malha_de_pontos(pontos_xy, z, X, Y):
    """Plano de cada triângulo. Fora do fecho o valor é nan, sem a folga antiga da spline."""
    xy = np.asarray(pontos_xy, dtype=np.float64)
    zz = np.asarray(z, dtype=np.float64)
    out = np.full(np.shape(X), np.nan, dtype=np.float64)
    if len(xy) < 3:
        return out
    # XY repetido não vira média: o segundo ponto sai da malha e o chamador pode anotá-lo.
    _, unicos = np.unique(np.round(xy, 6), axis=0, return_index=True)
    unicos = np.sort(unicos)
    xy_u = xy[unicos]
    z_u = zz[unicos]
    tris = triangulos_delaunay(xy_u)
    for a, b, c in tris:
        pa, pb, pc = xy_u[a], xy_u[b], xy_u[c]
        area = (pb[0] - pa[0]) * (pc[1] - pa[1]) - (pc[0] - pa[0]) * (pb[1] - pa[1])
        if abs(area) < 1e-10:
            continue
        minx, maxx = min(pa[0], pb[0], pc[0]), max(pa[0], pb[0], pc[0])
        miny, maxy = min(pa[1], pb[1], pc[1]), max(pa[1], pb[1], pc[1])
        cols = np.where((X[0] >= minx) & (X[0] <= maxx))[0]
        linhas = np.where((Y[:, 0] >= miny) & (Y[:, 0] <= maxy))[0]
        if len(cols) == 0 or len(linhas) == 0:
            continue
        j0, j1 = int(cols[0]), int(cols[-1]) + 1
        i0, i1 = int(linhas[0]), int(linhas[-1]) + 1
        XX = X[i0:i1, j0:j1]
        YY = Y[i0:i1, j0:j1]
        w0, w1, w2 = _bary(XX, YY, pa, pb, pc)
        dentro = (w0 >= -1e-8) & (w1 >= -1e-8) & (w2 >= -1e-8)
        valor = w0 * z_u[a] + w1 * z_u[b] + w2 * z_u[c]
        trecho = out[i0:i1, j0:j1]
        trecho[dentro] = valor[dentro]
        out[i0:i1, j0:j1] = trecho
    return out


def grade_da_imagem(largura_px, altura_px, escala, resolucao):
    """Célula em metros. O índice da grade segue pixel × escala, no plano da planta."""
    resolucao = exigir_positivo("resolucao", resolucao)
    escala = exigir_positivo("escala", escala)
    k = resolucao / escala
    nx = int(round(largura_px / k))
    ny = int(round(altura_px / k))
    if nx < 2 or ny < 2:
        raise DadosInvalidos(f"resolucao de {resolucao:g} m é grande demais: a grade ficaria com {nx} x {ny} células")
    xs = (np.arange(nx) + 0.5) * resolucao
    ys = (np.arange(ny) + 0.5) * resolucao
    X, Y = np.meshgrid(xs, ys)
    return X, Y, k, nx, ny


def superficie_das_cotas(cotas, escala, X, Y, usar_estimadas=False):
    """Z em metros, antes do exagero. Sem a opção, só pontos com fonte medida.

    Com usar_estimadas, a malha também leva cota estimada e cota sem fonte.
    Célula fora do fecho desses pontos continua sem dado. A fonte não é reescrita.
    """
    medidas, anotacoes = separar_cotas(cotas, usar_estimadas=usar_estimadas)
    if not medidas:
        return np.full(X.shape, np.nan), anotacoes
    # Em ponto repetido fica o primeiro da lista: a medida vem antes da estimada.
    medidas = sorted(medidas, key=lambda c: c.get("fonte") != "medida")
    xy = np.array([[float(c["x"]) * escala, float(c["y"]) * escala] for c in medidas], dtype=float)
    z = np.array([float(c["z"]) for c in medidas], dtype=float)
    # Repetição de XY: o ponto que sobra continua anotado, sem virar medida nova.
    _, unicos = np.unique(np.round(xy, 6), axis=0, return_index=True)
    if len(unicos) < len(medidas):
        fora = sorted(set(range(len(medidas))) - set(int(i) for i in unicos))
        for i in fora:
            anotacoes.append({
                "indice": None,
                "fonte": medidas[i].get("fonte"),
                "motivo": "xy repetido, fora da malha",
                "x": medidas[i].get("x"),
                "y": medidas[i].get("y"),
                "z": medidas[i].get("z"),
            })
    return malha_de_pontos(xy, z, X, Y), anotacoes


def linhas_faixa(nome, local, data, hora, exagero, resolucao, n_estimada, n_sem_fonte, usar_estimadas=False, n_sem_nivel=0):
    """Faixa do quadro. Não afirma o texto lido nos JPEG antigos."""
    titulo = (nome or "Sítio") + (", " + local if local else "")
    linhas = [
        titulo,
        f"Sol de {data} às {hora} (hora local, UTC−3).",
        f"Exagero vertical {exagero:g}, só no relevo.",
        f"Célula de {resolucao:g} m: resolução de desenho, não acurácia de levantamento.",
        "Quadro no plano local da planta (pixel × escala), não SIRGAS2000.",
        "Sem barra de escala métrica: o quadro é perspectiva.",
    ]
    if usar_estimadas:
        linhas.append("O relevo usa cota estimada.")
    else:
        if n_estimada:
            linhas.append("Relevo ainda estimado.")
        if n_sem_fonte:
            linhas.append("Cotas sem fonte ficam fora da superfície.")
    if n_sem_nivel:
        nome_acude = "açude" if n_sem_nivel == 1 else "açudes"
        linhas.append(f"{n_sem_nivel} {nome_acude} sem nível informado: espelho não desenhado.")
    return linhas


def fonte(nomes, tam):
    for nome in nomes:
        try:
            return ImageFont.truetype(nome, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def desenhar_norte(base, norte_graus, norte_informado):
    """Marca de norte em PIL. Sem o campo, a marca não aponta um rumo."""
    draw = ImageDraw.Draw(base)
    f = fonte(FONTES_NEGRITO, 18)
    f2 = fonte(FONTES, 13)
    x0, y0 = base.size[0] - 168, 16
    draw.rounded_rectangle((x0, y0, x0 + 152, y0 + 78), radius=8, fill=(248, 250, 248), outline=(38, 50, 44))
    cx, cy = x0 + 28, y0 + 36
    draw.ellipse((cx - 16, cy - 16, cx + 16, cy + 16), outline=(38, 50, 44), width=2)
    if norte_informado:
        ang = math.radians(float(norte_graus))
        dx, dy = math.sin(ang), -math.cos(ang)
        draw.line((cx - dx * 8, cy - dy * 8, cx + dx * 14, cy + dy * 14), fill=(38, 50, 44), width=2)
        draw.text((x0 + 52, y0 + 14), "N", fill=(38, 50, 44), font=f)
        draw.text((x0 + 52, y0 + 40), f"{float(norte_graus):g}° plano local", fill=(80, 94, 86), font=f2)
    else:
        draw.text((cx - 6, cy - 10), "N", fill=(38, 50, 44), font=f)
        draw.text((x0 + 52, y0 + 28), "ângulo ausente", fill=(80, 94, 86), font=f2)
    return base


def compor_faixa(quadro, linhas, norte_graus, norte_informado):
    rgb = quadro.convert("RGB") if quadro.mode != "RGB" else quadro
    desenhar_norte(rgb, norte_graus, norte_informado)
    W, H = rgb.size
    t1 = max(14, int(W * 0.018))
    t2 = max(12, int(W * 0.014))
    f1 = fonte(FONTES_NEGRITO, t1)
    f2 = fonte(FONTES, t2)
    margem = int(W * 0.026)
    largura_texto = W - 2 * margem
    envolvidas = []
    for i, linha in enumerate(linhas):
        fonte_linha = f1 if i == 0 else f2
        envolvidas.append((fonte_linha, _quebrar(linha, fonte_linha, largura_texto)))
    altura_linhas = 0
    for fonte_linha, partes in envolvidas:
        for parte in partes:
            altura_linhas += _altura(fonte_linha, parte) + 4
    faixa = altura_linhas + 28
    final = Image.new("RGB", (W, H + faixa), (238, 242, 238))
    final.paste(rgb, (0, 0))
    dr = ImageDraw.Draw(final)
    y = H + 14
    for i, (fonte_linha, partes) in enumerate(envolvidas):
        cor = (38, 50, 44) if i == 0 else (80, 94, 86)
        for parte in partes:
            dr.text((margem, y), parte, fill=cor, font=fonte_linha)
            y += _altura(fonte_linha, parte) + 4
    return final


def _quebrar(texto, fonte_linha, largura):
    palavras = texto.split()
    if not palavras:
        return [""]
    linhas = []
    atual = palavras[0]
    for palavra in palavras[1:]:
        candidato = atual + " " + palavra
        if fonte_linha.getlength(candidato) <= largura:
            atual = candidato
        else:
            linhas.append(atual)
            atual = palavra
    linhas.append(atual)
    return linhas


def _altura(fonte_linha, texto):
    caixa = fonte_linha.getbbox(texto or "Ag")
    return caixa[3] - caixa[1]


def mascara_poligono(pts, k, ny, nx):
    m = Image.new("L", (nx, ny), 0)
    poly = [(p[0] / k - 0.5, p[1] / k - 0.5) for p in pts]
    ImageDraw.Draw(m).polygon(poly, fill=1)
    return np.array(m, dtype=np.uint8)


def distancia_ate(mask, res):
    """Distância euclidiana, em metros, até a célula mais próxima em que a máscara é verdadeira.

    Conta exata entre centros de célula, só com numpy: o resultado não muda com
    o que estiver instalado. Sem nenhuma célula verdadeira, a distância é infinita.
    """
    positivo = np.asarray(mask) > 0
    ny, nx = positivo.shape
    # Primeiro a distância dentro de cada coluna; depois o menor valor ao longo da linha.
    coluna = np.where(positivo, 0.0, np.inf)
    for i in range(1, ny):
        coluna[i] = np.minimum(coluna[i], coluna[i - 1] + 1)
    for i in range(ny - 2, -1, -1):
        coluna[i] = np.minimum(coluna[i], coluna[i + 1] + 1)
    d2 = coluna ** 2
    base = d2.copy()
    for passo in range(1, nx):
        if passo * passo >= d2.max():
            break
        np.minimum(d2[:, passo:], base[:, :-passo] + passo * passo, out=d2[:, passo:])
        np.minimum(d2[:, :-passo], base[:, passo:] + passo * passo, out=d2[:, :-passo])
    return np.sqrt(d2) * res


def _amostra(Z, px, py, resolucao, escala):
    metro_x = px * escala
    metro_y = py * escala
    j = int(np.clip(round(metro_x / resolucao - 0.5), 0, Z.shape[1] - 1))
    i = int(np.clip(round(metro_y / resolucao - 0.5), 0, Z.shape[0] - 1))
    return Z[i, j]


def acudes_sem_nivel(st):
    return [
        {"id": it.get("id"), "nome": it.get("nome"), "prof": it.get("prof")}
        for it in st.get("itens") or []
        if it.get("tipo") == "acude" and it.get("nivel") in (None, "")
    ]


def diagnostico(st):
    """O que a planta tem e o que falta. Só conta e lista; não deduz nível, fundo nem cota."""
    cotas = st.get("cotas") or []
    fontes = [c.get("fonte") for c in cotas]
    medidas, estimadas = fontes.count("medida"), fontes.count("estimada")
    return {
        "cotas": {"medidas": medidas, "estimadas": estimadas, "sem_fonte": len(cotas) - medidas - estimadas},
        "fontes_nao_reconhecidas": sorted({str(f) for f in fontes if f and f not in FONTES_CONHECIDAS}),
        "escala_m_por_px": st.get("escala"),
        "escala_fonte": st.get("escalaFonte"),
        "georef": st.get("georef"),
        "acudes_sem_nivel": acudes_sem_nivel(st),
    }


def _contagem_de_cotas(c):
    return f"{c['medidas']} medidas, {c['estimadas']} estimadas e {c['sem_fonte']} sem fonte"


def texto_diagnostico(d):
    linhas = [f"Cotas: {_contagem_de_cotas(d['cotas'])}."]
    if d["fontes_nao_reconhecidas"]:
        linhas.append("Fonte não reconhecida, tratada como sem fonte: " + ", ".join(d["fontes_nao_reconhecidas"]) + ".")
    linhas.append(f"Escala: {d['escala_m_por_px']:g} m por pixel, fonte {d['escala_fonte'] or 'não informada'}.")
    linhas.append("Georreferência: " + ("informada." if d["georef"] else "ausente."))
    if d["acudes_sem_nivel"]:
        nomes = ", ".join(str(a["nome"] or a["id"]) for a in d["acudes_sem_nivel"])
        linhas.append(f"Sem nível, o espelho não é desenhado: {nomes}.")
    return linhas


def exigir_terreno(Z, cotas, usar_estimadas=False):
    """Para com uma explicação quando nenhuma célula tem cota."""
    if np.isfinite(Z).any():
        return
    contagem = diagnostico({"cotas": cotas})["cotas"]
    usadas, _ = separar_cotas(cotas, usar_estimadas=usar_estimadas)
    texto = f"Terreno vazio: a planta tem {_contagem_de_cotas(contagem)}. "
    if len(usadas) < 3:
        tipo = "cotas" if usar_estimadas else 'cotas com fonte "medida"'
        texto += f"São precisas ao menos 3 {tipo}, fora de uma mesma linha, com x, y e z."
        if not usar_estimadas and len(cotas) >= 3:
            texto += " Para uma prévia com as estimadas, use --usar-estimadas; a faixa avisa que o relevo é estimado."
    else:
        texto += (
            f"As {len(usadas)} cotas usadas não formam terreno: estão na mesma linha, repetidas, "
            "fora da imagem ou juntas demais para a resolução."
        )
    raise TerrenoVazio(texto)


def montar_modelo(st, resolucao, exagero, usar_estimadas=False):
    """Separa Z de terreno do volume de vista. Não inventa nível de açude."""
    validar_planta(st)
    exagero = exigir_positivo("exagero", exagero)
    W, H = st["img"]["w"], st["img"]["h"]
    esc = st["escala"]
    X, Y, k, nx, ny = grade_da_imagem(W, H, esc, resolucao)
    Z, anotacoes = superficie_das_cotas(
        st.get("cotas") or [], esc, X, Y, usar_estimadas=usar_estimadas,
    )
    finito = np.isfinite(Z)
    Zref = float(Z[finito].min()) if finito.any() else 0.0
    T = np.where(finito, (Z - Zref) * exagero, np.nan)
    itens = st.get("itens") or []
    bloq = np.zeros((ny, nx), np.uint8)
    agua = np.zeros((ny, nx), np.uint8)
    DSM = T.copy()

    for it in itens:
        if it.get("tipo") != "acude":
            continue
        m = mascara_poligono(it["pts"], k, ny, nx)
        if it.get("nivel") in (None, ""):
            continue
        niv = float(it["nivel"])
        Tn = (niv - Zref) * exagero
        leito = (m > 0) & np.isfinite(T)
        DSM = np.where(leito, Tn, DSM)
        df = distancia_ate(m, resolucao)
        margem = (m == 0) & np.isfinite(DSM) & (df < 2.2)
        DSM = np.where(margem, np.maximum(DSM, Tn + 0.35 * (1 - df / 2.2)), DSM)
        agua |= m
        bloq |= m

    for it in itens:
        if it.get("tipo") != "construcao":
            continue
        p = it["pts"]
        m = mascara_poligono(p, k, ny, nx)
        soleira = it.get("soleira")
        if soleira not in (None, ""):
            base = float(soleira)
        else:
            amostras = [_amostra(Z, q[0], q[1], resolucao, esc) for q in p]
            boas = [v for v in amostras if np.isfinite(v)]
            base = float(np.mean(boas)) if boas else None
        if base is None:
            bloq |= m
            continue
        Tb = (base - Zref) * exagero
        h = float(it.get("altura") or 3)
        tel = it.get("telhado") or "metal"
        telh = np.full((ny, nx), 0.12)
        if len(p) == 4 and tel != "laje":
            Pm = np.array(p, float)
            L = [np.hypot(*(Pm[(i + 1) % 4] - Pm[i])) for i in range(4)]
            bi = int(np.argmax(L))
            u = (Pm[(bi + 1) % 4] - Pm[bi]) / L[bi]
            v = np.array([-u[1], u[0]])
            C = Pm.mean(axis=0)
            vs = np.sort((Pm - C) @ v)
            bb = ((vs[3] + vs[2]) - (vs[0] + vs[1])) / 4 * esc
            grade_x = (np.arange(nx) + 0.5) * (resolucao / esc)
            grade_y = (np.arange(ny) + 0.5) * (resolucao / esc)
            GX, GY = np.meshgrid(grade_x, grade_y)
            vv = ((GX - C[0]) * v[0] + (GY - C[1]) * v[1]) * esc
            if tel == "plastico":
                telh = min(bb * 0.9, 2.4) * np.clip(1 - (vv / bb) ** 2, 0, 1)
            else:
                telh = bb * INCL.get(tel, 0.3) * np.clip(1 - np.abs(vv) / bb, 0, 1)
        if soleira not in (None, ""):
            piso = m > 0
        else:
            piso = (m > 0) & np.isfinite(T)
        DSM = np.where(piso, Tb + h + telh, DSM)
        bloq |= m
    plano_agua = DSM.copy()

    def copa(cx, cy, r, h, forma, chao):
        if not np.isfinite(chao):
            return
        rp = r / esc / k
        x0, x1 = int(max(0, cx / k - rp - 1)), int(min(nx, cx / k + rp + 2))
        y0, y1 = int(max(0, cy / k - rp - 1)), int(min(ny, cy / k + rp + 2))
        if x0 >= x1 or y0 >= y1:
            return
        GX = (np.arange(x0, x1) + 0.5) * (resolucao / esc)
        GY = (np.arange(y0, y1) + 0.5) * (resolucao / esc)
        XX, YY = np.meshgrid(GX, GY)
        dd = np.hypot(XX - cx, YY - cy) * esc
        if forma == "alta":
            r2, sv = r * 0.72, h * 0.34
        elif forma == "araucaria":
            r2, sv = r, max(1.4, h * 0.13)
        elif forma == "conica":
            r2, sv = r, h * 0.8
        else:
            r2, sv = r, min(r * 0.88, h * 0.62)
        t = np.clip(dd / r2, 0, 1)
        if forma == "araucaria":
            z = chao + h - sv * t ** 6
        elif forma == "conica":
            z = chao + h - sv * t
        else:
            z = chao + (h - sv) + sv * np.sqrt(np.clip(1 - t * t, 0, 1)) ** 0.8 - 0.35 * sv * t * t
        z = np.where(dd < r2, z, np.nan)
        livre = bloq[y0:y1, x0:x1] == 0
        trecho = DSM[y0:y1, x0:x1]
        valido = livre & np.isfinite(z) & np.isfinite(trecho)
        trecho = np.where(valido, np.maximum(trecho, z), trecho)
        DSM[y0:y1, x0:x1] = trecho

    def cel(px, py):
        return (
            int(np.clip(py / k, 0, ny - 1)),
            int(np.clip(px / k, 0, nx - 1)),
        )

    for it in itens:
        if it.get("tipo") not in ("mata", "pomar"):
            continue
        m = mascara_poligono(it["pts"], k, ny, nx)
        rng = np.random.default_rng(zlib.crc32(it["id"].encode()))
        pts = np.array(it["pts"])
        (x0, y0), (x1, y1) = pts.min(0), pts.max(0)
        if it["tipo"] == "mata":
            alt = float(it.get("altura") or 12)
            den = distancia_ate(m == 0, resolucao)
            chao_ok = (m > 0) & (bloq == 0) & np.isfinite(T)
            altura_vista = T + alt * 0.55 * np.clip(den / 7, 0, 1) ** 1.3
            DSM = np.where(chao_ok, np.fmax(DSM, altura_vista), DSM)
            sp = 4.8 / esc
            for yy in np.arange(y0 + sp / 2, y1, sp):
                for xx in np.arange(x0 + sp / 2, x1, sp):
                    px = xx + (rng.random() - 0.5) * sp * 0.85
                    py = yy + (rng.random() - 0.5) * sp * 0.85
                    f, f2, f3 = rng.random(3)
                    i, j = cel(px, py)
                    if not m[i, j] or bloq[i, j] or not np.isfinite(T[i, j]):
                        continue
                    forma = "araucaria" if f < 0.06 else "alta" if f < 0.17 else "redonda"
                    hm = alt * (0.72 + f2 * 0.5) * (1.3 if forma == "alta" else 1.25 if forma == "araucaria" else 1)
                    raio = 3 + f3 * 1.4 if forma == "araucaria" else 2.3 + f3 * 1.7
                    copa(px, py, raio, hm * min(1, 0.35 + den[i, j] / 9), forma, T[i, j])
        else:
            sp = max(1.5, float(it.get("espac") or 5)) / esc
            for yy in np.arange(y0 + sp / 2, y1, sp):
                for xx in np.arange(x0 + sp / 2, x1, sp):
                    i, j = cel(xx, yy)
                    f3 = rng.random()
                    if m[i, j] and not bloq[i, j] and np.isfinite(T[i, j]):
                        copa(
                            xx, yy,
                            min(2.3, sp * esc * 0.36) * (0.85 + f3 * 0.3),
                            float(it.get("altura") or 4) * (0.85 + f3 * 0.3),
                            "frutifera",
                            T[i, j],
                        )
    for it in itens:
        if it.get("tipo") == "arvore":
            px, py = it["pts"][0]
            i, j = cel(px, py)
            copa(
                px, py,
                float(it.get("raio") or 3),
                float(it.get("altura") or 8),
                it.get("forma") or "redonda",
                T[i, j],
            )
    # A copa não entra na água. O Z de terreno não recebe o espelho nem a parede.
    DSM = np.where(agua > 0, plano_agua, DSM)
    return {
        "Z": Z,
        "T": T,
        "DSM": DSM.astype(np.float32),
        "Zref": Zref,
        "anotacoes": anotacoes,
        "k": k,
        "nx": nx,
        "ny": ny,
        "agua": agua,
        "escala": esc,
    }


def norte_do_arquivo(st):
    if isinstance(st, dict) and "norte" in st and st["norte"] is not None:
        return float(st["norte"]), True
    return 0.0, False


def renderizar(st, imagem, vista, largura, altura, resolucao, exagero, data, hora, quadros, blocos, saida, usar_estimadas=False):
    modelo = montar_modelo(st, resolucao, exagero, usar_estimadas=usar_estimadas)
    exigir_terreno(modelo["Z"], st.get("cotas") or [], usar_estimadas=usar_estimadas)
    dados = diagnostico(st)
    print("\n".join(texto_diagnostico(dados)))
    import forge3d as f3d

    DSM = modelo["DSM"]
    nx, ny = modelo["nx"], modelo["ny"]
    img = Image.open(imagem).convert("RGB").resize((nx, ny), Image.Resampling.BOX)
    arr = np.asarray(img, dtype=np.float32) / 255
    lin = np.clip(np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4) * 1.35, 0, 0.92)
    ALB = np.concatenate([lin, np.ones((ny, nx, 1), np.float32)], axis=2).astype(np.float32)
    cam = pose_camera(vista, largura, altura)
    norte, _ = norte_do_arquivo(st)
    vv = np.linspace(0, 1, 128)[:, None, None]
    tt = np.clip(vv / 0.5, 0, 1)
    ceu = np.ascontiguousarray(np.broadcast_to(
        np.where(
            vv < 0.5,
            np.array([0.18, 0.34, 0.78]) * (1 - tt) + np.array([0.78, 0.84, 0.93]) * tt,
            np.array([0.36, 0.34, 0.30]),
        ),
        (128, 256, 3),
    ).astype(np.float32))
    dt = datetime.datetime.strptime(data + " " + hora, "%Y-%m-%d %H:%M") + datetime.timedelta(hours=3)
    sol = f3d.sun_position_utc(-28.39, -53.92, dt.year, dt.month, dt.day, dt.hour, dt.minute)
    az = getattr(sol, "azimuth", None)
    el = getattr(sol, "elevation", None)
    if az is None:
        az, el = sol["azimuth"], sol["elevation"]
    AZ = (az + norte - 90) % 360
    fora = ~np.isfinite(DSM)
    dsm_render = np.array(DSM, dtype=np.float32, copy=True)
    plano_fora = bool(fora.any() and np.isfinite(dsm_render).any())
    if plano_fora:
        dsm_render[fora] = float(np.nanmin(dsm_render))
        ALB[fora, :3] = np.array([0.75, 0.78, 0.76], dtype=np.float32)
    Wf, Hf = largura, altura
    rgba = np.zeros((Hf, Wf, 4), np.uint8)
    dep = np.full((Hf, Wf), np.nan, np.float32)
    bw, bh = -(-Wf // blocos), -(-Hf // blocos)
    for y0 in range(0, Hf, bh):
        for x0 in range(0, Wf, bw):
            tw, th = min(bw, Wf - x0), min(bh, Hf - y0)
            r = f3d.hybrid_render_terrain_reference(
                dsm_render, tw, th, cam, spacing=(resolucao, resolucao), albedo_map=ALB, albedo_sampling="bilinear",
                sun_azimuth_deg=AZ, sun_elevation_deg=float(el), sun_intensity=3.2, env_map=ceu, env_intensity=0.9,
                turbidity=1.6, full_width=Wf, full_height=Hf, pixel_offset=(x0, y0), min_frames=quadros,
                max_frames=quadros, variance_threshold=0.05, earth_model="flat", refraction_model="none",
            )
            rgba[y0:y0 + th, x0:x0 + tw] = r["rgba"]
            dep[y0:y0 + th, x0:x0 + tw] = r["depth"]
            print("bloco", x0, y0, "pronto")
    quadro = _compor_fundo(rgba, dep)
    n_est = sum(1 for a in modelo["anotacoes"] if a["motivo"] == "estimada")
    n_sem = sum(1 for a in modelo["anotacoes"] if a["motivo"] == "sem fonte")
    linhas = linhas_faixa(
        st.get("nome"), st.get("local"), data, hora, exagero, resolucao, n_est, n_sem,
        usar_estimadas=usar_estimadas, n_sem_nivel=len(dados["acudes_sem_nivel"]),
    )
    if plano_fora:
        linhas.append(
            "Fora do fecho das cotas o quadro é um plano na cota mínima, só para o render aceitar a grade. Não é relevo."
        )
    norte_graus, informado = norte_do_arquivo(st)
    final = compor_faixa(Image.fromarray(quadro), linhas, norte_graus, informado)
    final.save(saida, quality=93)
    destino = Path(saida).with_suffix(".anotacoes.json")
    destino.write_text(json.dumps({
        "nota": "Pontos fora da superfície. A fonte não foi alterada para medida.",
        "anotacoes": modelo["anotacoes"],
        "diagnostico": dados,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print("salvo em", saida)
    return modelo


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
        ext = cv2.inpaint(mod.clip(0, 255).astype(np.uint8), fundo.astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA).astype(np.float32)
        borda = cv2.dilate((~fundo).astype(np.uint8), np.ones((5, 5), np.uint8)) & cv2.dilate(fundo.astype(np.uint8), np.ones((5, 5), np.uint8))
        al = np.clip(((pix - bg) * (ext - bg)).sum(-1) / (((ext - bg) ** 2).sum(-1) + 1e-3), 0, 1)
        alpha = np.where(borda > 0, al, (~fundo).astype(np.float32))
        sombra = np.roll(cv2.GaussianBlur((alpha > 0.5).astype(np.float32), (0, 0), 14), (10, 6), axis=(0, 1)) * (1 - alpha)
    except ImportError:
        alpha = (~fundo).astype(np.float32)
        sombra = np.zeros(alpha.shape, np.float32)
    Hf, Wf = pix.shape[:2]
    t = np.linspace(0, 1, Hf)[:, None, None]
    grad = np.broadcast_to(np.array([232, 238, 240.0]) * (1 - t) + np.array([206, 215, 218.0]) * t, (Hf, Wf, 3))
    out = pix + (1 - alpha[..., None]) * (grad - bg)
    out = np.clip(out * (1 - 0.22 * sombra[..., None]), 0, 255).astype(np.uint8)
    return out


def _positivo(converter):
    def ler(texto):
        try:
            valor = converter(texto)
        except ValueError:
            valor = None
        if not eh_numero(valor) or valor <= 0:
            raise argparse.ArgumentTypeError(f"precisa ser um número maior que zero; veio {texto}")
        return valor
    return ler


def _no_formato(formato, exemplo):
    def ler(texto):
        try:
            datetime.datetime.strptime(texto, formato)
        except ValueError:
            raise argparse.ArgumentTypeError(f"use o formato {exemplo}; veio {texto}") from None
        return texto
    return ler


def ler_planta(caminho):
    try:
        bruto = json.loads(Path(caminho).read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise DadosInvalidos(f"arquivo da planta não encontrado: {caminho}") from None
    except ValueError as exc:
        raise DadosInvalidos(f"{caminho} não é um JSON válido em UTF-8: {exc}") from None
    st = bruto.get("dados", bruto) if isinstance(bruto, dict) else bruto
    validar_planta(st)
    return st


def conferir(st, resolucao, exagero, usar_estimadas=False):
    """Diagnóstico no terminal, sem imagem e sem forge3d."""
    print("\n".join(texto_diagnostico(diagnostico(st))))
    Z = montar_modelo(st, resolucao, exagero, usar_estimadas=usar_estimadas)["Z"]
    try:
        exigir_terreno(Z, st.get("cotas") or [], usar_estimadas=usar_estimadas)
    except TerrenoVazio as exc:
        print(exc)
        return
    print(f"Terreno com cota em {np.isfinite(Z).mean():.0%} da grade, em células de {resolucao:g} m.")


def main(argv=None):
    registo, por_nome = carregar_vistas()
    ap = argparse.ArgumentParser()
    ap.add_argument("dados")
    ap.add_argument("imagem", nargs="?", help="dispensável com --conferir")
    ap.add_argument("--conferir", action="store_true", help="só confere a planta e mostra o que falta; não grava imagem")
    ap.add_argument("--vista", choices=sorted(por_nome), default="geral")
    ap.add_argument("--largura", type=_positivo(int), default=1080)
    ap.add_argument("--altura", type=_positivo(int), default=1350)
    ap.add_argument("--resolucao", type=_positivo(float), default=0.2, help="metros por célula do desenho, não acurácia")
    ap.add_argument("--exagero", type=_positivo(float), default=None, help="só do relevo; omissão usa 1,5, ou o fator gravado na vista")
    ap.add_argument("--data", type=_no_formato("%Y-%m-%d", "2026-09-28"), default="2026-09-28")
    ap.add_argument("--hora", type=_no_formato("%H:%M", "15:00"), default="15:00", help="hora local (UTC-3)")
    ap.add_argument("--quadros", type=_positivo(int), default=96)
    ap.add_argument("--blocos", type=_positivo(int), default=2)
    ap.add_argument("--saida", default="sitio-forge3d.jpg")
    ap.add_argument(
        "--usar-estimadas",
        action="store_true",
        help="inclui cota estimada e cota sem fonte na malha; a faixa avisa",
    )
    a = ap.parse_args(argv)
    if not a.conferir and not a.imagem:
        ap.error("falta a imagem; sem ela, use --conferir")
    vista = por_nome[a.vista]
    if vista.get("sistema") != "plano local da planta":
        raise SystemExit("a vista não está no plano local da planta")
    exagero = exagero_efetivo(vista, a.exagero)
    try:
        st = ler_planta(a.dados)
        if a.conferir:
            conferir(st, a.resolucao, exagero, usar_estimadas=a.usar_estimadas)
            return
        renderizar(
            st, a.imagem, vista, a.largura, a.altura, a.resolucao, exagero,
            a.data, a.hora, a.quadros, a.blocos, a.saida, usar_estimadas=a.usar_estimadas,
        )
    except DadosInvalidos as exc:
        raise SystemExit(str(exc)) from None
    except ModuleNotFoundError as exc:
        if exc.name == "forge3d":
            raise SystemExit("forge3d não está instalado; a geometria e a faixa seguem no módulo, sem JPEG novo.")
        raise


if __name__ == "__main__":
    main()
