"""Terreno, açudes, construções, copas e DSM de desenho.

Aqui o Z de terreno (`Z`) e o volume de vista (`T`, `DSM`) ficam separados.
O exagero vertical entra só em `T`/`DSM`. `Z` continua em metros, fator 1.
"""
import zlib

import numpy as np
from PIL import Image, ImageDraw

from .cotas import resumo_cotas, superficie_das_cotas
from .malha import grade_da_imagem
from .validacao import exigir_positivo, validar_planta

# Inclinação do telhado em relação à meia-largura. Só desenho.
INCL = {"ceramica": 0.5, "metal": 0.22, "fibrocimento": 0.26}


def mascara_poligono(pts, k, ny, nx):
    m = Image.new("L", (nx, ny), 0)
    poly = [(p[0] / k - 0.5, p[1] / k - 0.5) for p in pts]
    ImageDraw.Draw(m).polygon(poly, fill=1)
    return np.array(m, dtype=np.uint8)


def distancia_ate_mascara(mask, res, limite_m=None):
    """Distância euclidiana exata, em metros, até o centro da célula marcada mais próxima.

    Só numpy: o resultado não muda conforme o OpenCV esteja ou não instalado.
    `limite_m` corta a conta: além dele, o valor devolvido é o próprio limite.
    Sem célula marcada e sem limite, a distância é infinita.
    """
    positivo = np.asarray(mask) > 0
    ny, nx = positivo.shape
    teto = np.inf if limite_m is None else float(limite_m) / float(res)
    coluna = np.where(positivo, 0.0, np.inf)
    for i in range(1, ny):
        coluna[i] = np.minimum(coluna[i], coluna[i - 1] + 1)
    for i in range(ny - 2, -1, -1):
        coluna[i] = np.minimum(coluna[i], coluna[i + 1] + 1)
    d2 = np.minimum(coluna, teto) ** 2
    base = d2.copy()
    for passo in range(1, nx):
        if passo * passo >= d2.max():
            break
        np.minimum(d2[:, passo:], base[:, :-passo] + passo * passo, out=d2[:, passo:])
        np.minimum(d2[:, :-passo], base[:, passo:] + passo * passo, out=d2[:, :-passo])
    return np.sqrt(d2) * float(res)


def distancia_ate_borda(mask, res, limite_m=None):
    """Distância, em metros, até a borda da máscara, dos dois lados dela.

    Fora da máscara, até a célula de dentro mais próxima; dentro, até a de fora.
    `limite_m` satura a conta, que então roda só no recorte em volta da máscara.
    """
    m = np.asarray(mask) > 0
    if not m.any() or m.all():
        return np.full(m.shape, float(limite_m) if limite_m else 0.0, dtype=np.float32)
    y0, y1, x0, x1 = 0, m.shape[0], 0, m.shape[1]
    if limite_m is not None:
        ys, xs = np.nonzero(m)
        pad = int(np.ceil(float(limite_m) / float(res))) + 1
        y0, y1 = max(0, int(ys.min()) - pad), min(y1, int(ys.max()) + pad + 1)
        x0, x1 = max(0, int(xs.min()) - pad), min(x1, int(xs.max()) + pad + 1)
    dentro = m[y0:y1, x0:x1]
    out = np.full(m.shape, float(limite_m) if limite_m else 0.0, dtype=np.float32)
    out[y0:y1, x0:x1] = np.where(
        dentro,
        distancia_ate_mascara(~dentro, res, limite_m),
        distancia_ate_mascara(dentro, res, limite_m),
    )
    return out


def _amostra(Z, px, py, resolucao, escala):
    metro_x = px * escala
    metro_y = py * escala
    j = int(np.clip(round(metro_x / resolucao - 0.5), 0, Z.shape[1] - 1))
    i = int(np.clip(round(metro_y / resolucao - 0.5), 0, Z.shape[0] - 1))
    return Z[i, j]


def montar_modelo(st, resolucao, exagero, usar_estimadas=False):
    """Separa Z de terreno do volume de vista. Não inventa nível de açude."""
    validar_planta(st)
    exigir_positivo("exagero vertical", exagero)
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
        if it.get("tipo") != "acude" or not it.get("pts"):
            continue
        m = mascara_poligono(it["pts"], k, ny, nx)
        if it.get("nivel") in (None, ""):
            continue
        niv = float(it["nivel"])
        Tn = (niv - Zref) * exagero
        leito = (m > 0) & np.isfinite(T)
        DSM = np.where(leito, Tn, DSM)
        df = distancia_ate_borda(m, resolucao, limite_m=2.2)
        margem = (m == 0) & np.isfinite(DSM) & (df < 2.2)
        DSM = np.where(margem, np.maximum(DSM, Tn + 0.35 * (1 - df / 2.2)), DSM)
        agua |= m
        bloq |= m

    for it in itens:
        if it.get("tipo") != "construcao" or not it.get("pts"):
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
        if it.get("tipo") not in ("mata", "pomar") or not it.get("pts"):
            continue
        m = mascara_poligono(it["pts"], k, ny, nx)
        rng = np.random.default_rng(zlib.crc32(str(it.get("id", "")).encode()))
        pts = np.array(it["pts"])
        (x0, y0), (x1, y1) = pts.min(0), pts.max(0)
        if it["tipo"] == "mata":
            alt = float(it.get("altura") or 12)
            den = distancia_ate_borda(m, resolucao, limite_m=7.0)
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
        if it.get("tipo") == "arvore" and it.get("pts"):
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
        "resumo": resumo_cotas(st.get("cotas") or []),
        "k": k,
        "nx": nx,
        "ny": ny,
        "agua": agua,
        "escala": esc,
    }
