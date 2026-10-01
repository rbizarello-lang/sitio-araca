"""Render realista do Sítio Araçá com o forge3d (https://github.com/milos-agathon/forge3d).

Monta um modelo de superfície no estilo de um levantamento por drone (terreno + açudes +
construções + copas de árvores) a partir dos dados exportados da planta e usa a imagem de
satélite como cor. Depois renderiza com path tracing e sol real para a data e a hora pedidas.

Uso:
    pip install forge3d numpy opencv-python pillow
    python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --vista geral --saida geral.jpg

O arquivo de dados vem da planta: Mais > Exportar e importar > Dados completos (JSON).
Com placa de vídeo, cada imagem leva segundos; só com processador, alguns minutos.
"""
import argparse, json, math, datetime, zlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import forge3d as f3d

ap = argparse.ArgumentParser()
ap.add_argument('dados'); ap.add_argument('imagem')
ap.add_argument('--vista', choices=['geral', 'construcoes'], default='geral')
ap.add_argument('--largura', type=int, default=1080); ap.add_argument('--altura', type=int, default=1350)
ap.add_argument('--resolucao', type=float, default=0.2, help='metros por célula do modelo')
ap.add_argument('--exagero', type=float, default=1.5, help='exagero vertical só do relevo')
ap.add_argument('--data', default='2026-09-28'); ap.add_argument('--hora', default='15:00', help='hora local (UTC-3)')
ap.add_argument('--quadros', type=int, default=96); ap.add_argument('--blocos', type=int, default=2, help='divide a imagem em blocos x blocos')
ap.add_argument('--saida', default='sitio-forge3d.jpg')
a = ap.parse_args()

bruto = json.load(open(a.dados, encoding='utf-8'))
st = bruto.get('dados', bruto)
W, H = st['img']['w'], st['img']['h']; esc = st['escala']; norte = st.get('norte') or 0
RES = a.resolucao; k = RES / esc
nx, ny = int(round(W / k)), int(round(H / k))
xs = (np.arange(nx) + 0.5) * k; ys = (np.arange(ny) + 0.5) * k
X, Y = np.meshgrid(xs, ys)

# ---------- relevo pelas cotas (spline de placa fina, igual à planta)
P = np.array([[c['x'] * esc, c['y'] * esc, float(c['z'])] for c in st['cotas']])
n = len(P)
d = np.hypot(P[:, None, 0] - P[None, :, 0], P[:, None, 1] - P[None, :, 1])
with np.errstate(divide='ignore', invalid='ignore'): U = np.where(d > 0, d * d * np.log(d), 0.0)
A = np.zeros((n + 3, n + 3)); A[:n, :n] = U + np.eye(n) * (np.abs(U).mean() * 1e-7 + 1e-9)
A[:n, n] = 1; A[:n, n + 1] = P[:, 0]; A[:n, n + 2] = P[:, 1]; A[n, :n] = 1; A[n + 1, :n] = P[:, 0]; A[n + 2, :n] = P[:, 1]
b = np.zeros(n + 3); b[:n] = P[:, 2]; w = np.linalg.solve(A, b)
zmin, zmax = P[:, 2].min(), P[:, 2].max(); folga = max(1, (zmax - zmin) * 0.3)
def tps(xm, ym):
    s = w[n] + w[n + 1] * xm + w[n + 2] * ym
    for i in range(n):
        dd = np.hypot(xm - P[i, 0], ym - P[i, 1])
        with np.errstate(divide='ignore', invalid='ignore'): s = s + w[i] * np.where(dd > 0, dd * dd * np.log(dd), 0.0)
    return np.clip(s, zmin - folga, zmax + folga)
Z = tps(X * esc, Y * esc); Zref = Z.min()
T = (Z - Zref) * a.exagero
def mascara(pts):
    m = np.zeros((ny, nx), np.uint8)
    poly = np.array([[p[0] / k - 0.5, p[1] / k - 0.5] for p in pts], np.float32)
    cv2.fillPoly(m, [np.round(poly * 16).astype(np.int32)], 1, shift=4); return m
dfora = lambda m: cv2.distanceTransform((1 - m).astype(np.uint8), cv2.DIST_L2, 5) * RES
ddentro = lambda m: cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5) * RES
itens = st['itens']; bloq = np.zeros((ny, nx), np.uint8); agua = np.zeros((ny, nx), np.uint8)

# ---------- açudes: espelho d'água plano
for it in itens:
    if it['tipo'] != 'acude': continue
    p = it['pts']; m = mascara(p)
    if it.get('nivel') not in (None, ''): niv = float(it['nivel'])
    else:
        am = []
        for i in range(len(p)):
            p0, p1 = p[i], p[(i + 1) % len(p)]; q = max(1, int(math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / (2 / esc)))
            am += [(p0[0] + (p1[0] - p0[0]) * t / q, p0[1] + (p1[1] - p0[1]) * t / q) for t in range(q)]
        am = np.array(am); niv = float(tps(am[:, 0] * esc, am[:, 1] * esc).min()) - 0.3
    Tn = (niv - Zref) * a.exagero; df = dfora(m)
    T = np.where(m > 0, Tn, np.where(df < 2.2, np.maximum(T, Tn + 0.35 * (1 - df / 2.2)), T)); agua |= m; bloq |= m

# ---------- construções: platô, paredes e telhado
INCL = {'ceramica': 0.5, 'metal': 0.22, 'fibrocimento': 0.26}
DSM = T.copy()
for it in itens:
    if it['tipo'] != 'construcao': continue
    p = it['pts']; m = mascara(p); c = np.mean(np.array(p), axis=0)
    zs = tps(np.array([q[0] for q in p] + [c[0], c[0]]) * esc, np.array([q[1] for q in p] + [c[1], c[1]]) * esc)
    Tb = (float(zs.mean()) - Zref) * a.exagero; df = dfora(m)
    bl = np.clip(df / 3, 0, 1); bl = bl * bl * (3 - 2 * bl)
    T = np.where(m > 0, Tb, np.where(df < 3, Tb + (T - Tb) * bl, T))
    h = float(it.get('altura') or 3); tel = it.get('telhado') or 'metal'; telh = np.full((ny, nx), 0.12)
    if len(p) == 4 and tel != 'laje':
        Pm = np.array(p, float); L = [np.hypot(*(Pm[(i + 1) % 4] - Pm[i])) for i in range(4)]; bi = int(np.argmax(L))
        u = (Pm[(bi + 1) % 4] - Pm[bi]) / L[bi]; v = np.array([-u[1], u[0]]); C = Pm.mean(axis=0)
        vs = np.sort((Pm - C) @ v); bb = ((vs[3] + vs[2]) - (vs[0] + vs[1])) / 4 * esc
        vv = ((X - C[0]) * v[0] + (Y - C[1]) * v[1]) * esc
        telh = min(bb * 0.9, 2.4) * np.clip(1 - (vv / bb) ** 2, 0, 1) if tel == 'plastico' else bb * INCL.get(tel, 0.3) * np.clip(1 - np.abs(vv) / bb, 0, 1)
    DSM = np.where(m > 0, Tb + h + telh, DSM); bloq |= m
DSM = np.where(bloq > 0, DSM, np.maximum(DSM, T)); DSM = np.where(agua > 0, T, DSM)

# ---------- copas
def copa(cx, cy, r, h, forma, chao):
    global DSM
    rp = r / esc / k
    x0, x1 = int(max(0, cx / k - rp - 1)), int(min(nx, cx / k + rp + 2)); y0, y1 = int(max(0, cy / k - rp - 1)), int(min(ny, cy / k + rp + 2))
    if x0 >= x1 or y0 >= y1: return
    dd = np.hypot(X[y0:y1, x0:x1] - cx, Y[y0:y1, x0:x1] - cy) * esc
    r2, sv = (r * 0.72, h * 0.34) if forma == 'alta' else (r, max(1.4, h * 0.13)) if forma == 'araucaria' else (r, h * 0.8) if forma == 'conica' else (r, min(r * 0.88, h * 0.62))
    t = np.clip(dd / r2, 0, 1)
    if forma == 'araucaria': z = chao + h - sv * t ** 6
    elif forma == 'conica': z = chao + h - sv * t
    else: z = chao + (h - sv) + sv * np.sqrt(np.clip(1 - t * t, 0, 1)) ** 0.8 - 0.35 * sv * t * t
    z = np.where(dd < r2, z, -1e9); livre = bloq[y0:y1, x0:x1] == 0
    DSM[y0:y1, x0:x1] = np.where(livre, np.maximum(DSM[y0:y1, x0:x1], z), DSM[y0:y1, x0:x1])
cel = lambda px, py: (int(np.clip(py / k, 0, ny - 1)), int(np.clip(px / k, 0, nx - 1)))
for it in itens:
    if it['tipo'] not in ('mata', 'pomar'): continue
    m = mascara(it['pts']); rng = np.random.default_rng(zlib.crc32(it['id'].encode())); pts = np.array(it['pts'])
    (x0, y0), (x1, y1) = pts.min(0), pts.max(0)
    if it['tipo'] == 'mata':
        alt = float(it.get('altura') or 12); den = ddentro(m)
        DSM = np.maximum(DSM, np.where((m > 0) & (bloq == 0), T + alt * 0.55 * np.clip(den / 7, 0, 1) ** 1.3, -1e9))
        sp = 4.8 / esc
        for yy in np.arange(y0 + sp / 2, y1, sp):
            for xx in np.arange(x0 + sp / 2, x1, sp):
                px, py = xx + (rng.random() - 0.5) * sp * 0.85, yy + (rng.random() - 0.5) * sp * 0.85; f, f2, f3 = rng.random(3)
                i, j = cel(px, py)
                if not m[i, j] or bloq[i, j]: continue
                forma = 'araucaria' if f < 0.06 else 'alta' if f < 0.17 else 'redonda'
                hm = alt * (0.72 + f2 * 0.5) * (1.3 if forma == 'alta' else 1.25 if forma == 'araucaria' else 1)
                copa(px, py, 3 + f3 * 1.4 if forma == 'araucaria' else 2.3 + f3 * 1.7, hm * min(1, 0.35 + den[i, j] / 9), forma, T[i, j])
    else:
        sp = max(1.5, float(it.get('espac') or 5)) / esc
        for yy in np.arange(y0 + sp / 2, y1, sp):
            for xx in np.arange(x0 + sp / 2, x1, sp):
                i, j = cel(xx, yy); f3 = rng.random()
                if m[i, j] and not bloq[i, j]: copa(xx, yy, min(2.3, sp * esc * 0.36) * (0.85 + f3 * 0.3), float(it.get('altura') or 4) * (0.85 + f3 * 0.3), 'frutifera', T[i, j])
for it in itens:
    if it['tipo'] == 'arvore':
        px, py = it['pts'][0]; i, j = cel(px, py); copa(px, py, float(it.get('raio') or 3), float(it.get('altura') or 8), it.get('forma') or 'redonda', T[i, j])
DSM = np.where(agua > 0, T, DSM).astype(np.float32)

# ---------- cor (imagem de satélite em RGB linear)
img = cv2.cvtColor(cv2.imread(a.imagem), cv2.COLOR_BGR2RGB)
img = cv2.resize(img, (nx, ny), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
lin = np.clip(np.where(img <= 0.04045, img / 12.92, ((img + 0.055) / 1.055) ** 2.4) * 1.35, 0, 0.92)
ALB = np.concatenate([lin, np.ones((ny, nx, 1), np.float32)], axis=2).astype(np.float32)

# ---------- câmera, céu e sol real (Ijuí; hora local UTC-3)
if a.vista == 'geral': alvo, dv, dist, fov = np.array([2.0, 4.0, 4.0]), np.array([0.26, 0.86, 1.0]), 330.0, 36.0
else: alvo, dv, dist, fov = np.array([4.0, 9.0, 42.0]), np.array([0.95, 0.95, 0.75]), 120.0, 40.0
dv = dv / np.linalg.norm(dv); o = alvo + dv * dist
cam = {'origin': tuple(map(float, o)), 'look_at': tuple(map(float, alvo)), 'up': (0.0, 1.0, 0.0), 'fov_y': fov, 'aspect': a.largura / a.altura, 'exposure': 1.7}
vv = np.linspace(0, 1, 128)[:, None, None]; tt = np.clip(vv / 0.5, 0, 1)
ceu = np.ascontiguousarray(np.broadcast_to(np.where(vv < 0.5, np.array([0.18, 0.34, 0.78]) * (1 - tt) + np.array([0.78, 0.84, 0.93]) * tt, np.array([0.36, 0.34, 0.30])), (128, 256, 3)).astype(np.float32))
dt = datetime.datetime.strptime(a.data + ' ' + a.hora, '%Y-%m-%d %H:%M') + datetime.timedelta(hours=3)
sol = f3d.sun_position_utc(-28.39, -53.92, dt.year, dt.month, dt.day, dt.hour, dt.minute)
az = getattr(sol, 'azimuth', None); el = getattr(sol, 'elevation', None)
if az is None: az, el = sol['azimuth'], sol['elevation']
AZ = (az + norte - 90) % 360   # azimute do forge3d: 0 = direita da imagem, 90 = embaixo

# ---------- render em blocos
Wf, Hf = a.largura, a.altura; rgba = np.zeros((Hf, Wf, 4), np.uint8); dep = np.full((Hf, Wf), np.nan, np.float32)
bw, bh = -(-Wf // a.blocos), -(-Hf // a.blocos)
for y0 in range(0, Hf, bh):
    for x0 in range(0, Wf, bw):
        tw, th = min(bw, Wf - x0), min(bh, Hf - y0)
        r = f3d.hybrid_render_terrain_reference(DSM, tw, th, cam, spacing=(RES, RES), albedo_map=ALB, albedo_sampling='bilinear',
            sun_azimuth_deg=AZ, sun_elevation_deg=float(el), sun_intensity=3.2, env_map=ceu, env_intensity=0.9, turbidity=1.6,
            full_width=Wf, full_height=Hf, pixel_offset=(x0, y0), min_frames=a.quadros, max_frames=a.quadros, variance_threshold=0.05,
            earth_model='flat', refraction_model='none')
        rgba[y0:y0 + th, x0:x0 + tw] = r['rgba']; dep[y0:y0 + th, x0:x0 + tw] = r['depth']
        print('bloco', x0, y0, 'pronto')

# ---------- fundo claro, silhueta suave e legenda
pix = rgba[..., :3].astype(np.float32); fundo = np.isnan(dep); bg = np.median(pix[fundo], axis=0)
mod = pix.copy(); mod[fundo] = 0
ext = cv2.inpaint(mod.clip(0, 255).astype(np.uint8), fundo.astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA).astype(np.float32)
borda = cv2.dilate((~fundo).astype(np.uint8), np.ones((5, 5), np.uint8)) & cv2.dilate(fundo.astype(np.uint8), np.ones((5, 5), np.uint8))
al = np.clip(((pix - bg) * (ext - bg)).sum(-1) / (((ext - bg) ** 2).sum(-1) + 1e-3), 0, 1)
alpha = np.where(borda > 0, al, (~fundo).astype(np.float32))
t = np.linspace(0, 1, Hf)[:, None, None]; grad = np.broadcast_to(np.array([232, 238, 240.]) * (1 - t) + np.array([206, 215, 218.]) * t, (Hf, Wf, 3))
out = pix + (1 - alpha[..., None]) * (grad - bg)
sombra = np.roll(cv2.GaussianBlur((alpha > 0.5).astype(np.float32), (0, 0), 14), (10, 6), axis=(0, 1)) * (1 - alpha)
out = np.clip(out * (1 - 0.22 * sombra[..., None]), 0, 255).astype(np.uint8)
faixa = max(40, int(Wf * 0.07)); t1, t2 = max(12, int(Wf * 0.0204)), max(10, int(Wf * 0.0148))
final = Image.new('RGB', (Wf, Hf + faixa), (238, 242, 238)); final.paste(Image.fromarray(out), (0, 0))
dr = ImageDraw.Draw(final)
def fonte(nomes, tam):
    for nome in nomes:
        try: return ImageFont.truetype(nome, tam)
        except OSError: pass
    return ImageFont.load_default()
f1 = fonte(['DejaVuSans-Bold.ttf', 'Arial Bold.ttf', 'arialbd.ttf', 'Helvetica.ttc'], t1)
f2 = fonte(['DejaVuSans.ttf', 'Arial.ttf', 'arial.ttf', 'Helvetica.ttc'], t2)
est = sum(1 for c in st['cotas'] if c.get('fonte') == 'estimada')
dr.text((int(Wf * 0.026), Hf + int(faixa * 0.16)), (st.get('nome') or 'Sítio') + ', ' + (st.get('local') or ''), fill=(38, 50, 44), font=f1)
dr.text((int(Wf * 0.026), Hf + int(faixa * 0.55)), 'Render com forge3d, sol de ' + a.data + ' às ' + a.hora + '.' + (' Relevo ainda estimado.' if est else ''), fill=(80, 94, 86), font=f2)
final.save(a.saida, quality=93); print('salvo em', a.saida)
