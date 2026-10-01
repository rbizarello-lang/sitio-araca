"""Esboço da delimitação vermelha, amarrado na RS-342 e na barra de escala.

Não é levantamento. A posição ao longo da estrada usa o caminho já medido
como âncora, porque a foto não traz coordenada de canto.
"""
import json
import math
from pathlib import Path

import cv2
import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
IMG = RAIZ / "Imagem hoje delimitação.jpg"
OSM = Path(__file__).with_name("osm-vias.json")
CAMINHO = Path(__file__).with_name("medida-do-caminho.geojson")
MARCADOR = Path(__file__).with_name("marcador-google-earth.geojson")
SAIDA = Path(__file__).with_name("delimitacao-esboco.geojson")
DEBUG = Path(__file__).with_name("delimitacao-esboco-debug.jpg")
BARRA_M = 100.0


def carregar(caminho):
    return cv2.imdecode(np.fromfile(caminho, dtype=np.uint8), cv2.IMREAD_COLOR)


def barra_pixels(img):
    h, w = img.shape[:2]
    roi = img[h - 100 : h, w - 520 : w]
    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    branco = gray > 180
    melhor = 0
    for linha in branco:
        run = 0
        pico = 0
        for v in linha:
            if v:
                run += 1
                pico = max(pico, run)
            else:
                run = 0
        melhor = max(melhor, pico)
    if melhor < 40:
        raise SystemExit(f"barra de escala não medida ({melhor} px)")
    return melhor


def linha_estrada(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h, s, v = cv2.split(hsv)
    amarelo = ((h >= 15) & (h <= 45) & (s >= 70) & (v >= 110)).astype(np.uint8)
    amarelo = cv2.morphologyEx(amarelo, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    ys, xs = np.nonzero(amarelo)
    if len(xs) < 100:
        raise SystemExit("estrada amarela não encontrada")
    pts = np.column_stack([xs, ys]).astype(np.float64)
    centro = pts.mean(axis=0)
    _, _, vt = np.linalg.svd(pts - centro, full_matrices=False)
    direcao = vt[0]
    return pts, centro, direcao


def poligono_vermelho(img):
    b, g, r = cv2.split(img)
    vermelho = ((r > 150) & (g < 100) & (b < 100) & (r.astype(int) > g.astype(int) + 40)).astype(np.uint8)
    vermelho = cv2.dilate(vermelho, np.ones((5, 5), np.uint8), iterations=2)
    contornos, _ = cv2.findContours(vermelho, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not contornos:
        raise SystemExit("traço vermelho não encontrado")
    contorno = max(contornos, key=lambda c: cv2.arcLength(c, False))
    aprox = cv2.approxPolyDP(contorno, 3.0, False)
    return aprox.reshape(-1, 2).astype(np.float64), vermelho


def para_local(lon, lat, lon0, lat0):
    x = (lon - lon0) * 111320.0 * math.cos(math.radians(lat0))
    y = (lat - lat0) * 110540.0
    return x, y


def de_local(x, y, lon0, lat0):
    lon = lon0 + x / (111320.0 * math.cos(math.radians(lat0)))
    lat = lat0 + y / 110540.0
    return lon, lat


def main():
    img = carregar(IMG)
    h, w = img.shape[:2]
    px_barra = barra_pixels(img)
    m_por_px = BARRA_M / px_barra

    _, centro_estrada, direcao = linha_estrada(img)
    poly_px, _ = poligono_vermelho(img)
    centro_poly = poly_px.mean(axis=0)
    # projeção do centro do polígono sobre a reta da estrada, em pixel
    t = float(np.dot(centro_poly - centro_estrada, direcao))
    ancora_px = centro_estrada + t * direcao
    leste = np.array([direcao[0], -direcao[1]])  # x imagem, y norte
    leste = leste / np.linalg.norm(leste)
    # o eixo da estrada na imagem, em leste/norte
    eixo_img = np.array([direcao[0], -direcao[1]])
    eixo_img = eixo_img / np.linalg.norm(eixo_img)
    normal_img = np.array([-eixo_img[1], eixo_img[0]])

    def px_para_rel(p):
        d = p - ancora_px
        en = np.array([d[0], -d[1]]) * m_por_px
        return en

    rel = np.array([px_para_rel(p) for p in poly_px])

    osm = json.loads(OSM.read_text(encoding="utf-8"))
    ers = next(e for e in osm["elements"] if e.get("tags", {}).get("ref") == "ERS-342")
    caminho = json.loads(CAMINHO.read_text(encoding="utf-8"))["features"][0]["geometry"]["coordinates"]
    lon0 = sum(p[0] for p in caminho) / len(caminho)
    lat0 = sum(p[1] for p in caminho) / len(caminho)
    estrada = np.array([para_local(p["lon"], p["lat"], lon0, lat0) for p in ers["geometry"]])
    cam = np.array([para_local(p[0], p[1], lon0, lat0) for p in caminho])
    centro_cam = cam.mean(axis=0)

    # ponto da ERS-342 mais próximo do caminho medido
    melhor_i, melhor_d = 0, 1e18
    for i in range(len(estrada) - 1):
        a, b = estrada[i], estrada[i + 1]
        ab = b - a
        den = float(np.dot(ab, ab)) or 1.0
        u = float(np.clip(np.dot(centro_cam - a, ab) / den, 0, 1))
        proj = a + u * ab
        d = float(np.linalg.norm(proj - centro_cam))
        if d < melhor_d:
            melhor_d, melhor_i, ancora_mundo = d, i, proj
    ab = estrada[melhor_i + 1] - estrada[melhor_i]
    eixo = ab / np.linalg.norm(ab)
    # alinha o sentido do eixo da foto com o sentido da ERS
    if float(np.dot(eixo_img, eixo)) < 0:
        eixo_img = -eixo_img
    normal = np.array([-eixo[1], eixo[0]])
    if float(np.dot(normal_img, normal)) < 0:
        normal = -normal

    mundo = []
    for leste_m, norte_m in rel:
        along = float(np.dot(np.array([leste_m, norte_m]), eixo_img))
        lado = float(np.dot(np.array([leste_m, norte_m]), normal_img))
        p = ancora_mundo + along * eixo + lado * normal
        mundo.append(de_local(p[0], p[1], lon0, lat0))
    if mundo[0] != mundo[-1]:
        mundo.append(mundo[0])

    anel = np.array([[para_local(lon, lat, lon0, lat0)[0], para_local(lon, lat, lon0, lat0)[1]] for lon, lat in mundo])
    area = 0.0
    for a, b in zip(anel, np.roll(anel, -1, axis=0)):
        area += a[0] * b[1] - b[0] * a[1]
    area_ha = abs(area) / 2 / 10000

    marcador = json.loads(MARCADOR.read_text(encoding="utf-8"))["features"][0]["geometry"]["coordinates"]
    saida = {
        "type": "FeatureCollection",
        "name": "delimitacao-esboco",
        "features": [{
            "type": "Feature",
            "properties": {
                "nome": "Delimitação vermelha, esboço",
                "origem": "Imagem hoje delimitação.jpg",
                "estrada": "ERS-342, OpenStreetMap",
                "ancora": "ponto da ERS-342 mais próximo do caminho medido em 27/09/2026",
                "barra_escala_m": BARRA_M,
                "barra_escala_px": int(px_barra),
                "metros_por_pixel": round(m_por_px, 4),
                "area_ha_esboco": round(area_ha, 2),
                "aviso": "Esboço sobre a foto. A escala é a barra de 100 m. A posição ao longo da estrada segue o caminho medido, não um vértice lido na imagem. Não é levantamento nem KML do Earth.",
            },
            "geometry": {"type": "Polygon", "coordinates": [mundo]},
        }],
    }
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, indent=2), encoding="utf-8")

    vis = cv2.resize(img, (1200, int(1200 * h / w)), interpolation=cv2.INTER_AREA)
    esc = 1200 / w
    desenho = np.round(poly_px * esc).astype(np.int32)
    cv2.polylines(vis, [desenho], False, (0, 0, 255), 2)
    ok, buf = cv2.imencode(".jpg", vis, [int(cv2.IMWRITE_JPEG_QUALITY), 82])
    if ok:
        DEBUG.write_bytes(buf.tobytes())
    print("m_por_px", round(m_por_px, 4), "barra_px", px_barra)
    print("area_ha", round(area_ha, 2), "vertices", len(mundo))
    print("ancora_estrada_m_do_caminho", round(melhor_d, 1))
    print("marcador", marcador)


if __name__ == "__main__":
    main()
