"""Triangulação, interpolação e grade do plano local da planta."""
import numpy as np

from .validacao import DadosInvalidos, exigir_positivo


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


def area_do_fecho(pontos_xy):
    """Área, em m², do fecho convexo dos pontos usados. Serve de diagnóstico, não de medição."""
    xy = np.asarray(pontos_xy, dtype=np.float64)
    if len(xy) < 3:
        return 0.0
    _, unicos = np.unique(np.round(xy, 6), axis=0, return_index=True)
    xy = xy[np.sort(unicos)]
    tris = triangulos_delaunay(xy)
    total = 0.0
    for a, b, c in tris:
        pa, pb, pc = xy[a], xy[b], xy[c]
        total += abs((pb[0] - pa[0]) * (pc[1] - pa[1]) - (pc[0] - pa[0]) * (pb[1] - pa[1])) / 2
    return float(total)


def grade_da_imagem(largura_px, altura_px, escala, resolucao):
    """Célula em metros. O índice da grade segue pixel × escala, no plano da planta."""
    exigir_positivo("resolução", resolucao)
    exigir_positivo("escala", escala)
    k = resolucao / escala
    nx = int(round(largura_px / k))
    ny = int(round(altura_px / k))
    if nx < 2 or ny < 2:
        raise DadosInvalidos(f"resolução de {resolucao:g} m deixa a grade com {nx} x {ny} células; use um valor menor")
    xs = (np.arange(nx) + 0.5) * resolucao
    ys = (np.arange(ny) + 0.5) * resolucao
    X, Y = np.meshgrid(xs, ys)
    return X, Y, k, nx, ny
