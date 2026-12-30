// Construções, cercas, rede elétrica e animais.
import * as T from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { sitio, L, P, altura, comprimento, aoLongo, dentro, dentroDoModelo, sorte } from './base.js';
import { MODELOS } from './atual.js';
import { telha, zinco, tabuas, reboco } from './texturas.js';

const mat = (o) => new T.MeshStandardMaterial({ roughness: .9, envMapIntensity: .55, ...o });
const rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
export const mJanela = mat({ color: 0x33434a, roughness: .12, envMapIntensity: 1.6, emissive: 0xffb45e, emissiveIntensity: 0 });
const mPorta = mat({ color: 0x5b3b26 }), mCaixilho = mat({ color: 0xe8e2d4 }), mBase = mat({ color: 0x8b8378 }), mViga = mat({ color: 0x6d5238 }), mFerro = mat({ color: 0xb9bfbd, roughness: .5, metalness: .5 });
const mPlastico = mat({ color: 0xf3f7f3, transparent: true, opacity: .46, side: T.DoubleSide, roughness: .35, depthWrite: false });
const mPlanta = mat({ color: 0x5d8a3c }), mPainel = mat({ color: 0x14243f, roughness: .18, envMapIntensity: 1.8 });

const TELHADO = { ceramica: [.48, () => telha(), 0xffffff, 1.6], metal: [.24, () => zinco(), 0xffffff, 1.9], fibrocimento: [.27, () => zinco([150, 148, 142]), 0xffffff, 1.7] };
const caixa = (w, h, d, m, x = 0, y = 0, z = 0) => { const a = new T.Mesh(new T.BoxGeometry(w, h, d), m); a.position.set(x, y, z); a.castShadow = a.receiveShadow = true; return a; };

// Volume com cumeeira ao longo de x. w, d em metros de planta; h é a altura da parede.
export function predio({ w, d, h, telhado = 'metal', paredes = 'madeira', uso = 'galpao', fundo = 1.4 }) {
  const g = new T.Group();
  if (d > w) { const q = predio({ w: d, d: w, h, telhado, paredes, uso, fundo }); q.rotation.y = Math.PI / 2; g.add(q); return g; }
  if (telhado === 'plastico' || uso === 'estufa') {
    const r = d / 2, f = Math.min(r * .9, 2.4), arco = Array.from({ length: 17 }, (_, i) => { const t = i / 16 * Math.PI; return [-Math.cos(t) * r, Math.sin(t) * f + h - f * .4]; });
    const pos = [], ix = []; const perfil = [[-r, 0], ...arco, [r, 0]];
    perfil.forEach(([z, y]) => pos.push(-w / 2, Math.max(0, y), z, w / 2, Math.max(0, y), z)); for (let i = 0; i < perfil.length - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const pl = new T.BufferGeometry(); pl.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); pl.setIndex(ix); pl.computeVertexNormals();
    const filme = new T.Mesh(pl, mPlastico); filme.renderOrder = 2; g.add(filme);
    const tubo = [], n = Math.max(3, Math.round(w / 2.4));
    const curva = new T.CatmullRomCurve3(perfil.map(([z, y]) => new T.Vector3(0, Math.max(0, y), z)));
    for (let i = 0; i <= n; i++) tubo.push(new T.TubeGeometry(curva, 26, .035, 5).translate(-w / 2 + w * i / n, 0, 0));
    tubo.push(new T.CylinderGeometry(.03, .03, w, 5).rotateZ(Math.PI / 2).translate(0, h + f * .6, 0));
    const t = new T.Mesh(mergeGeometries(tubo), mFerro); t.castShadow = true; g.add(t);
    for (const z of [-r * .55, 0, r * .55]) { g.add(caixa(w - 1, .25, r * .36, mBase, 0, .12, z)); const fo = []; const s = sorte(z * 10 + 50); for (let x = -w / 2 + 1; x < w / 2 - .8; x += .55) fo.push(new T.IcosahedronGeometry(.2 + s() * .12, 0).translate(x, .42, z + (s() - .5) * .3)); const m = new T.Mesh(mergeGeometries(fo), mPlanta); m.castShadow = true; g.add(m); }
    return g;
  }
  const [inc, tx, cor, passo] = TELHADO[telhado] ?? TELHADO.metal, beiral = uso === 'casa' ? .6 : .45, sobe = d / 2 * inc;
  g.add(caixa(w + .3, fundo + .15, d + .3, mBase, 0, .15 - (fundo + .15) / 2, 0));
  const aberto = paredes === 'aberto' || uso === 'quiosque';
  if (aberto) {
    const n = Math.max(1, Math.round(w / 3.2)); for (let i = 0; i <= n; i++) for (const z of [-d / 2 + .15, d / 2 - .15]) g.add(caixa(.18, h, .18, mViga, -w / 2 + .15 + (w - .3) * i / n, h / 2, z));
    for (const z of [-d / 2 + .15, d / 2 - .15]) g.add(caixa(w, .2, .14, mViga, 0, h - .1, z));
  } else {
    const alv = paredes === 'alvenaria', t = alv ? reboco() : tabuas(), forma = new T.Shape([[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + sobe], [-d / 2, h]].map(p => new T.Vector2(...p)));
    const pg = new T.ExtrudeGeometry(forma, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), pm = mat({ map: rep(t, alv ? .4 : .42, alv ? .4 : .28), color: alv ? 0xf2e9d6 : 0xd6c3aa });
    const c = new T.Mesh(pg, pm); c.castShadow = c.receiveShadow = true; g.add(c);
    if (alv) { for (const s of [-1, 1]) { g.add(caixa(w + .04, .45, .04, mat({ color: 0x9a5a3e }), 0, .22, s * d / 2)); g.add(caixa(.04, .45, d + .04, mat({ color: 0x9a5a3e }), s * w / 2, .22, 0)); } }
    const jan = (x, z, dx, lw = 1.15, lh = 1) => { const a = dx ? caixa(.1, lh + .16, lw + .16, mCaixilho, x, 1.55, z) : caixa(lw + .16, lh + .16, .1, mCaixilho, x, 1.55, z), b = dx ? caixa(.14, lh, lw, mJanela, x, 1.55, z) : caixa(lw, lh, .14, mJanela, x, 1.55, z); a.castShadow = b.castShadow = false; g.add(a, b); const k = dx ? caixa(.16, lh, .05, mCaixilho, x, 1.55, z) : caixa(.05, lh, .16, mCaixilho, x, 1.55, z); g.add(k); };
    if (uso === 'casa' && w > 3) {
      const n = Math.max(2, Math.round(w / 3.4)), porta = n >> 1;
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + .5) / n; if (s > 0 && i === porta) g.add(caixa(1.05, 2.15, .12, mPorta, x, 1.07, s * d / 2)); else jan(x, s * d / 2, false); }
      if (d > 4.5) for (const s of [-1, 1]) for (const z of [-d / 4, d / 4]) jan(s * w / 2, z, true);
      if (w > 9) { for (const x of [-w / 2 + .4, -w / 6, w / 6, w / 2 - .4]) g.add(caixa(.15, h - .35, .15, mCaixilho, x, (h - .35) / 2, d / 2 + 1.9)); const v = caixa(w + .4, .08, 2.6, mat({ map: rep(tx(), w / passo, 1.4) }), 0, h - .32, d / 2 + 1.05); v.rotation.x = .16; g.add(v, caixa(w + .2, .22, 2.3, mBase, 0, .03, d / 2 + 1.1)); g.add(caixa(.6, 1.5, .6, mat({ color: 0x9c5b41 }), -w * .28, h + sobe, -d * .18)); }
    } else {
      const lp = Math.min(3.2, d * .5), hp = Math.min(h - .3, 3); const p = caixa(.1, hp, lp, mat({ map: rep(tabuas(), 1.4, 1), color: 0x9a7a5c }), w / 2 + .03, hp / 2, 0); g.add(p);
      if (w > 7) { const q = caixa(2.6, hp * .9, .1, mat({ map: rep(tabuas(), 1.2, 1), color: 0x8d6f52 }), w * .18, hp * .45, d / 2 + .03); g.add(q); for (const x of [-w * .32, -w * .1]) jan(x, d / 2, false, 1.3, .55); }
    }
  }
  const agua = Math.hypot(d / 2 + beiral, (d / 2 + beiral) * inc), ang = Math.atan(inc), W = w + beiral * 2, tm = mat({ map: rep(tx(), W / passo, agua / passo), color: cor, roughness: telhado === 'metal' ? .48 : .92, metalness: telhado === 'metal' ? .35 : 0 });
  const lados = [tm, tm, tm, tm, tm, tm].map((m, i) => i === 2 || i === 3 ? tm : mViga);
  for (const s of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(W, .1, agua), lados); a.castShadow = a.receiveShadow = true; a.rotation.x = s * ang; a.position.set(0, h + sobe - agua / 2 * Math.sin(ang) + .09, s * agua / 2 * Math.cos(ang)); g.add(a); }
  g.add(caixa(W, .13, .3, tm, 0, h + sobe + .1, 0));
  return g;
}
export function painelSolar({ w, d, h }) {
  const g = new T.Group(), n = Math.max(1, Math.round(w / 1.15)), m = Math.max(1, Math.round(d / 2.3)), inc = .45, base = new T.Group();
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = -w / 2 + w * (i + .5) / n, z = (-d / 2 + d * (j + .5) / m); base.add(caixa(w / n - .05, .05, d / m - .05, mPainel, x, 0, z)); }
  base.add(caixa(w, .06, .08, mFerro, 0, -.07, -d / 4), caixa(w, .06, .08, mFerro, 0, -.07, d / 4)); base.rotation.x = inc; base.position.y = h * .5 + .4 + d / 2 * Math.sin(inc); g.add(base);
  for (let x = -w / 2 + .3; x <= w / 2; x += Math.max(1.5, w / 5)) { const a = h * .5 + .4; g.add(caixa(.08, a + d * .72 * Math.sin(inc), .08, mFerro, x, (a + d * .72 * Math.sin(inc)) / 2, -d / 4)); g.add(caixa(.08, a + d * .25 * Math.sin(inc), .08, mFerro, x, (a + d * .25 * Math.sin(inc)) / 2, d / 4)); }
  return g;
}
export function caixaDagua({ w, h }) {
  const g = new T.Group(), r = w / 2, az = mat({ color: 0x3f78a8, roughness: .5 });
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(caixa(.2, h, .2, mBase, x * r * .65, h / 2, z * r * .65)); g.add(caixa(w, .15, w, mBase, 0, h, 0));
  const c = new T.Mesh(new T.CylinderGeometry(r, r * .86, w * .75, 28), az); c.position.y = h + w * .45; const t = new T.Mesh(new T.CylinderGeometry(r * .25, r * 1.04, w * .16, 28), az); t.position.y = h + w * .9; c.castShadow = t.castShadow = true; g.add(c, t); return g;
}

// Geometria a partir dos 4 cantos da planta
export function doPoligono(pts) {
  const a = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), b = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
  const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, z = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return { w: a, d: b, x, z, giro: -Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]) };
}
export function criarConstrucoes(cena) {
  const grupo = new T.Group(); cena.add(grupo);
  for (const it of sitio.itens.filter(i => i.tipo === 'construcao')) {
    const q = doPoligono(it.pts), uso = it.telhado === 'plastico' ? 'estufa' : /^Casa( \d)?$/.test(it.nome) ? 'casa' : 'galpao';
    const g = it.modelo ? MODELOS[it.modelo]({ ...q, h: it.altura, medidas: it.medidas }) : predio({ ...q, h: it.altura, telhado: it.telhado, paredes: it.paredes, uso });
    g.position.set(q.x, (it.piso ?? altura(q.x, q.z)) + .12, q.z); g.rotation.y = q.giro; g.userData.item = it; g.traverse(o => { o.userData.dono = g; }); grupo.add(g);
  }
  return grupo;
}

export function criarLinhas(cena) {
  const grupo = new T.Group(); cena.add(grupo);
  const fio = (pts, cor, op = 1) => { const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: cor, transparent: op < 1, opacity: op })); grupo.add(l); };
  const est = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const cercar = (pts, passo = 3.2) => { const c = comprimento(pts), n = Math.round(c / passo), p = Array.from({ length: n + 1 }, (_, i) => aoLongo(pts, c * i / n)).filter(q => dentroDoModelo(...q)); p.forEach(([x, z]) => est.push(new T.CylinderGeometry(.065, .08, 1.5, 6).translate(x, altura(x, z) + .6, z))); for (const h of [.35, .7, 1.05, 1.3]) fio(p.map(([x, z]) => V(x, altura(x, z) + h, z)), 0x55504a, .75); };
  sitio.itens.filter(i => i.tipo === 'cerca' && !i.estilo).forEach(i => cercar(i.pts));
  const m1 = new T.Mesh(mergeGeometries(est), mViga); m1.castShadow = true; grupo.add(m1);
  for (const it of sitio.itens.filter(i => i.tipo === 'rede' && !i.postes)) {
    const c = comprimento(it.pts), n = Math.max(2, Math.round(c / 38)), po = [], pos = Array.from({ length: n + 1 }, (_, i) => aoLongo(it.pts, .5 + (c - 1) * i / n));
    const ang = i => { const a = pos[Math.max(0, i - 1)], b = pos[Math.min(n, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    pos.forEach(([x, z], i) => { const y = altura(x, z), a = ang(i); po.push(new T.CylinderGeometry(.11, .17, 9.4, 8).translate(x, y + 4.4, z), new T.BoxGeometry(.1, .12, 1.8).rotateY(-a).translate(x, y + 8.7, z)); });
    const m = new T.Mesh(mergeGeometries(po.map(g => g.toNonIndexed())), mat({ color: 0x9d978c })); m.castShadow = true; grupo.add(m);
    for (const lado of [-.8, 0, .8]) for (let i = 0; i < n; i++) { const [a, b] = [pos[i], pos[i + 1]], A = ang(i), B = ang(i + 1); fio(Array.from({ length: 15 }, (_, k) => { const t = k / 14; const x = a[0] + (b[0] - a[0]) * t - Math.sin(A + (B - A) * t) * lado, z = a[1] + (b[1] - a[1]) * t + Math.cos(A + (B - A) * t) * lado; return V(x, (altura(...a) * (1 - t) + altura(...b) * t) + 8.85 - 1.1 * 4 * t * (1 - t), z); }), 0x23211f, .55); }
  }
  return grupo;
}
export function criarTraco(cena) { // traço medido no Google Earth, recortado na borda do modelo
  const g = new T.Group(), p = sitio.traco, mT = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .92, depthTest: false }), partes = [];
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], c = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(c / 1.5); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (dentroDoModelo(x, z)) partes.push(new T.BoxGeometry(c / n + .05, .16, .32).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(x, altura(x, z) + .28, z)); } }
  if (partes.length) g.add(new T.Mesh(mergeGeometries(partes), mT)); g.children.forEach(m => m.renderOrder = 4); cena.add(g); return g;
}
export function criarAnimais(cena) { // há animais no pasto na foto; espécie e número são ilustrativos
  const g = new T.Group(), pasto = sitio.itens.find(i => i.nome === 'Pasto noroeste'), cores = [[0x5a3322, 0xe9e2d6], [0x1f1c1b, 0xeeeae2], [0x8a5632, 0xd9c7ae]];
  const e = (x, y, z, a, b, c) => new T.SphereGeometry(1, 12, 9).scale(a, b, c).translate(x, y, z), cil = (x, z, h = .75) => new T.CylinderGeometry(.07, .055, h, 6).translate(x, h / 2, z);
  [[-52, -102, .4], [-46, -94, 2.2], [-55, -86, 3.9], [-48, -75, 5.2]].forEach(([x, z, a], i) => {
    if (pasto && !dentro(pasto.pts, x, z)) return; const [c1, c2] = cores[i % 3], v = new T.Group();
    const corpo = mergeGeometries([e(0, 1.05, 0, .85, .42, .36), e(.55, 1.1, 0, .42, .42, .33), e(-.6, 1.12, 0, .36, .4, .34), e(1.12, .72, 0, .3, .15, .14), new T.CylinderGeometry(.15, .24, .7, 8).rotateZ(.75).translate(.95, .98, 0), new T.CylinderGeometry(.02, .035, .7, 5).translate(-.95, .85, 0)]), pernas = mergeGeometries([cil(.6, .2), cil(.6, -.2), cil(-.62, .2), cil(-.62, -.2), e(1.36, .64, 0, .1, .1, .11)]);
    for (const [q, c] of [[corpo, c1], [pernas, c2]]) { const m = new T.Mesh(q, mat({ color: c })); m.castShadow = true; v.add(m); } v.position.set(x, altura(x, z), z); v.rotation.y = a; g.add(v);
  });
  cena.add(g); return g;
}
