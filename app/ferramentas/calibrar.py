"""Estima escala, norte e posição da planta usando o que já está no repositório.

Cadeia: vértices do caminho medido no Google Earth (kml/medida-do-caminho.kml)
-> o mesmo traço impresso em limites.pdf (homografia, corrige a câmera inclinada)
-> cantos de galpões, casa e açudes vistos no PDF e na imagem-base (ajuste afim).

O resultado é ESTIMATIVA sobre foto de satélite, não levantamento. Os pontos
abaixo foram lidos a olho; o erro esperado fica impresso no fim e gravado no JSON.
Uso: python app/ferramentas/calibrar.py
"""
import json
import re
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
M_LON, M_LAT = 97935.0, 110860.0  # metros por grau na latitude -28,45

# vértice do KML -> pixel em limites.pdf rasterizado a 170 dpi (1989 x 1405)
TRACO_PDF = {0: (600, 1332), 1: (822, 494), 2: (1033, 494), 4: (1240, 42), 5: (1322, 650), 6: (1104, 701),
             7: (1097, 898), 8: (1018, 896), 9: (992, 1105), 10: (1000, 1383), 11: (878, 1382)}
# feição -> (pixels na imagem-base, pixels num recorte 400/170 vezes ampliado a partir de (560, 650))
COMUNS = {
    "Galpão 2": ([(514, 1551), (657, 1550), (659, 1657), (516, 1658)], [(535, 1168), (655, 1168), (648, 1277), (528, 1275)]),
    "Galpão 1": ([(350, 1558), (482, 1545), (485, 1599), (355, 1619)], [(390, 1163), (508, 1148), (517, 1205), (395, 1223)]),
    "Casa": ([(474, 1872), (605, 1872), (605, 1974), (474, 1974)], [(445, 1497), (555, 1497), (557, 1583), (442, 1580)]),
    "Depósito": ([(208, 1592), (283, 1622), (276, 1668), (200, 1648)], [(268, 1187), (338, 1207), (318, 1265), (250, 1245)]),
    "Açude 7": ([(258, 1300), (338, 1295), (346, 1455), (265, 1465)], [(350, 893), (428, 893), (410, 1068), (340, 1065)]),
    "Açude 5": ([(262, 1075), (343, 1071), (343, 1207), (270, 1207)], [(405, 668), (462, 668), (442, 800), (388, 800)]),
    "Açude 3": ([(341, 690), (430, 700), (428, 833), (347, 836)], [(510, 283), (588, 295), (568, 430), (492, 425)]),
    "Açude 6": ([(684, 1318), (408, 1341)], [(735, 940), (478, 985)]),
    "Trilha": ([(806, 1246)], [(845, 890)]),
}


def homografia(p, q):
    a = []
    for (x, y), (u, v) in zip(p, q):
        a += [[x, y, 1, 0, 0, 0, -u * x, -u * y, -u], [0, 0, 0, x, y, 1, -v * x, -v * y, -v]]
    return np.linalg.svd(np.array(a, float))[2][-1].reshape(3, 3)


def aplicar(h, p):
    q = np.c_[p, np.ones(len(p))] @ h.T
    return q[:, :2] / q[:, 2:]


def main():
    texto = (RAIZ / "kml/medida-do-caminho.kml").read_text(encoding="utf-8")
    bloco = re.search(r"<coordinates>(.*?)</coordinates>", texto, re.S).group(1)
    geo = np.array([[float(v) for v in t.split(",")[:2]] for t in bloco.split()])
    lon0, lat0 = geo[0]
    en = (geo - geo[0]) * [M_LON, M_LAT]

    ids = list(TRACO_PDF)
    p = np.array([TRACO_PDF[i] for i in ids], float) / 1000
    h = homografia(p, en[ids] / 100)
    res_traco = np.hypot(*((aplicar(h, p) * 100 - en[ids]).T))

    base = np.array([v for a, _ in COMUNS.values() for v in a], float)
    pdf = np.array([v for _, b in COMUNS.values() for v in b], float) / (400 / 170) + [560, 650]
    chao = aplicar(h, pdf / 1000) * 100
    # E = sx·cos·x + sy·sen·y + tx  ;  N = sx·sen·x - sy·cos·y + ty, com eixos ortogonais
    sx, sy, ang = 0.125, 0.15, np.radians(31)
    x = np.array([sx, sy, ang, -165.0, 250.0])

    def modelo(v):
        c, s = np.cos(v[2]), np.sin(v[2])
        return np.c_[v[0] * c * base[:, 0] + v[1] * s * base[:, 1] + v[3], v[0] * s * base[:, 0] - v[1] * c * base[:, 1] + v[4]]

    esc = np.array([1e-4, 1e-4, 1e-4, 1e-2, 1e-2])
    for _ in range(30):
        r = (modelo(x) - chao).ravel()
        j = np.stack([((modelo(x + np.eye(5)[k] * esc[k]) - chao).ravel() - r) / esc[k] for k in range(5)], 1)
        x = x - np.linalg.lstsq(j, r, rcond=None)[0]
    r = np.hypot(*(modelo(x) - chao).T)
    c, s = np.cos(x[2]), np.sin(x[2])
    m = np.array([[x[0] * c, x[1] * s], [x[0] * s, -x[1] * c]])
    traco = [[round(float(v), 2) for v in np.linalg.solve(m, p - x[3:])] for p in en]
    saida = {
        "aviso": "Estimativa sobre foto de satélite. Não é levantamento e não substitui trena, GPS ou topografia.",
        "escala_x_m_px": round(float(x[0]), 6), "escala_y_m_px": round(float(x[1]), 6),
        "norte_graus": round(float(np.degrees(x[2])), 4),
        "origem": {"lon": lon0, "lat": lat0, "tx_m": round(float(x[3]), 2), "ty_m": round(float(x[4]), 2),
                   "m_por_grau_lon": M_LON, "m_por_grau_lat": M_LAT},
        "erro_medio_quadratico_m": round(float(np.sqrt((r ** 2).mean())), 1),
        "erro_maximo_m": round(float(r.max()), 1), "erro_traco_no_pdf_m": round(float(np.sqrt((res_traco ** 2).mean())), 1),
        "pontos": len(base), "traco_px": traco,
    }
    (RAIZ / "app/dados/calibracao.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in saida.items() if k != "traco_px"}, ensure_ascii=False, indent=1))
    print("traço (px da planta):", traco)


if __name__ == "__main__":
    main()
