// O espaço entre a casa e a casa antiga, em três versões: como está hoje, uma proposta e a proposta com piscina.
// "Hoje" foi lido nas fotos e vídeos de 25/12/2026 e é estimado. As propostas são sugestão, sem projeto.
import * as T from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { altura, aoLongo, comprimento, sorte, dentro } from './base.js';
import { capim, folhas, lajota, pedra, tijolo, telha, tabuas } from './texturas.js';
import { M, PINTURA, mat, rep, liso, caixa, malha, barra, OBJ } from './atual.js';
import { malhaAgua, materialAgua } from './terreno.js';

export const PISO = 13.75; // patamar das propostas: um degrau abaixo da calçada da casa
const ALTO = [[-13.6, 123.2], [1.9, 123.2], [3.3, 124.6], [3.3, 127], [-15.3, 127]];
const ESCADA = { x0: -4.6, x1: -3.2, z0: 123.2, y1: 11.35 };
const plano = y => [[0, y]], ret = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const BAIXO = { pts: [[-12.3, 119.7], [-5.6, 119.7], [-5.6, 121.4], [1.5, 121.4], [1.9, 123.2], [-13.6, 123.2]], perfil: [[119.7, 11.9], [123, 12.3]], borda: .5 };
// Com piscina: três níveis. Em cima a calçada da casa (13,95), no meio a piscina, embaixo a casa antiga (11,35).
const MEIO = 12.75, SOBE = { x0: -2.9, x1: -1.2, z: 127, n: 8, esp: .15, p: .4 }, DESCE = { x0: -4.7, x1: -3.1, z: 123.5, n: 9, esp: 1.4 / 9, p: .36 };
const PISCINA = { x0: -12.2, x1: -6.2, z0: 121.6, z1: 124.6, fundo: 1.3 };
const NIVEL = [[-13, 120.95], [-4.9, 120.95], [-4.9, 123.5], [3.3, 123.5], [3.3, 125.8], [-15.3, 125.8]];
const faixa = (x0, x1, z0, z1, y, y1 = y) => ({ pts: ret(x0, z0, x1, z1), perfil: [[z0, y - .05], [z1, y1 - .05]], borda: .04 });
const ANTIGA = { pts: ret(ESCADA.x0 - .1, 119, ESCADA.x1 + .1, 122.9), perfil: [[119.3, 11.3], [122.9, 12.2]], borda: .4 };

export const VERSOES = {
  hoje: { nome: 'Hoje', texto: 'Como está nas fotos de 25 de dezembro de 2026. Tamanhos e desníveis são estimados.', chao: [], mudas: [
    [-14.2, 123.6, 3.6, 1.9, 'bananeira', 1], [-13.4, 121.9, 3.2, 1.8, 'bananeira', 4], [-7.6, 120.3, 1.7, 1.5, 'arbusto', 2], [-10.8, 120.4, 1.3, 1, 'arbusto', 5], [-12.6, 124.8, 1.2, .8, 'arbusto', 3], [-1.4, 121.8, 1.6, .9, 'arbusto', 0], [-13.7, 125.6, 1.5, .9, 'arbusto', 1]] },
  proposta: { nome: 'Sem piscina', texto: 'Sugestão: terreno limpo em dois patamares, escada ligando as casas e árvores nativas. Não é projeto.', chao: [BAIXO, { pts: ALTO, perfil: plano(PISO - .06), borda: .05 }, ANTIGA], mudas: [
    [-11.9, 125.0, 4.2, 1.7, 'jabuticabeira', 1], [-7.4, 124.6, 3.6, 1.5, 'araca', 3], [-10.6, 121.5, 4.4, 1.9, 'pitangueira', 2], [-6.8, 121.3, 3.4, 1.5, 'goiaba-serrana', 5], [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], [0.2, 121.9, 3.2, 1.3, 'araca', 0]] },
  piscina: { nome: 'Com piscina', texto: 'Sugestão em três níveis: casa, piscina 1,2 m abaixo e casa antiga 1,4 m abaixo dela, com canteiros em degraus de 40 cm. Precisa de projeto e sondagem do solo.', chao: [
    faixa(-15.7, 3.3, 126.4, 127, 13.55), faixa(-15.5, 3.3, 125.8, 126.4, 13.15), { pts: ret(-5.6, 119, 3.4, 121.9), perfil: [[119, 11.3], [120.7, 11.35], [121.9, 11.5]], borda: .5 }, faixa(-3, 3.3, 122.4, 122.95, 11.95), faixa(-3, 3.3, 122.95, 123.5, 12.35),
    { pts: NIVEL, perfil: plano(MEIO - .06), borda: .05 }, faixa(-12.5, -5.7, 119.65, 120.95, 12.05, 12.4), faixa(DESCE.x0 - .1, DESCE.x1 + .1, 120.5, 123.9, 11.2, 12.4), { pts: ret(PISCINA.x0 - .3, PISCINA.z0 - .3, PISCINA.x1 + .3, PISCINA.z1 + .3), perfil: plano(MEIO - 1.6), borda: .05 }], mudas: [
    [-14.1, 125.1, 3.6, 1.2, 'jabuticabeira', 1], [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], [0.4, 122.2, 2.8, 1.1, 'araca', 0], [-2.0, 122.3, 3, 1.2, 'pitangueira', 2]] },
};
export const piscinaEm = (x, z) => x > PISCINA.x0 && x < PISCINA.x1 && z > PISCINA.z0 && z < PISCINA.z1;

// ---------- peças ----------
const mPedra = mat({ map: rep(pedra(), .5, .5) }), mGrama = mat({ color: 0x7d9a45, map: rep(capim(), 1, 1) }), mVelho = mat({ map: rep(pedra(), .35, .5), color: 0x9a8f7c }), mFerrugem = liso(0x5f3a30, { roughness: .7 });
const mPiso = mat({ map: rep(lajota(true), .62, .62), roughness: .8 }), mLajota = mat({ map: rep(lajota(), 1, 1), roughness: .5 }), mAzul = liso(0x7fc7d6, { roughness: .35 }), mTabua = mat({ map: rep(tabuas(), .5, .5), color: 0xb98f63 });
const mFolha = mat({ map: folhas('arbusto'), alphaTest: .35, side: T.DoubleSide, color: 0x9ab865 }), mCapim = mat({ map: capim(), alphaTest: .4, side: T.DoubleSide, color: 0x9fb65c }), mParra = mat({ map: folhas('arbusto'), alphaTest: .35, side: T.DoubleSide, color: 0xa9c86a });
mGrama.map = null;

// Junta as peças soltas de um grupo por material: menos trabalho para o celular
function fundir(g) {
  g.updateMatrixWorld(true); const lotes = new Map(), sai = new T.Group();
  g.traverse(o => { if (!o.isMesh || o.userData.inteiro) return; const ms = Array.isArray(o.material) ? null : o.material; if (!ms) { o.userData.inteiro = true; return; } const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (!lotes.has(ms)) lotes.set(ms, []); lotes.get(ms).push(q); });
  const soltos = []; g.traverse(o => { if (o.isMesh && o.userData.inteiro) soltos.push(o); }); soltos.forEach(o => { const c = o.clone(); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); sai.add(c); });
  for (const [m, l] of lotes) sai.add(malha(mergeGeometries(l), m)); return sai;
}
// Polígono estendido sobre o chão, ou plano em y
function tapete(pts, m, { y = null, dy = .04, furo = null, esc = 1 } = {}) {
  const s = new T.Shape(pts.map(p => new T.Vector2(...p))); if (furo) s.holes.push(new T.Path(furo.map(p => new T.Vector2(...p))));
  const g = new T.ShapeGeometry(s).toNonIndexed(), a = g.attributes.position, pos = [], uv = [];
  const parte = (p, q, r) => { const d = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), l = [d(p, q), d(q, r), d(r, p)], k = l.indexOf(Math.max(...l)); if (y !== null || l[k] < .7) { for (const [x, z] of [p, r, q]) { pos.push(x, y ?? altura(x, z) + dy, z); uv.push(x / esc, z / esc); } return; } const [b, c, e] = [[p, q, r], [q, r, p], [r, p, q]][k], h = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; parte(b, h, e); parte(h, c, e); };
  for (let i = 0; i < a.count; i += 3) { const t = [0, 1, 2].map(k => [a.getX(i + k), a.getY(i + k)]), giro = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); giro > 0 ? parte(...t) : parte(t[0], t[2], t[1]); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.computeVertexNormals(); const q = malha(o, m); q.castShadow = false; return q;
}
// Laje com espessura, topo em y
function laje(pts, y, esp, m, furo) { const s = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z))); if (furo) s.holes.push(new T.Path(furo.map(([x, z]) => new T.Vector2(x, -z)))); return malha(new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y - esp, 0), m); }
const emPassos = (pts, p) => { const c = comprimento(pts), n = Math.max(1, Math.round(c / p)); return Array.from({ length: n + 1 }, (_, i) => aoLongo(pts, Math.min(c * i / n, c - 1e-3))); };
// Muro com o topo em altura própria: topo(x, z)
function muro(g, pts, topo, esp, m, tampa) {
  for (let s = 1; s < pts.length; s++) { const p = emPassos([pts[s - 1], pts[s]], .8); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], c = Math.hypot(b[0] - a[0], b[1] - a[1]) + .02, y = (topo(...a) + topo(...b)) / 2, pe = Math.min(altura(...a), altura(...b), altura(a[0], a[1] - .5), altura(b[0], b[1] - .5)) - .3, poe = (al, e, yy, mt) => { const q = caixa(c, al, e, mt, (a[0] + b[0]) / 2, yy, (a[1] + b[1]) / 2); q.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(q); }; poe(y - pe, esp, (y + pe) / 2, m); if (tampa) poe(.09, esp + .08, y + .02, tampa); } }
}
const losango = (x, y, z, t = .035) => { const q = malha(new T.OctahedronGeometry(t, 0).scale(1, 2.1, .5), mFerrugem); q.position.set(x, y, z); return q; };
// Gradil antigo de ferro, com pontas de lança e volutas
function gradil(g, pts, pe, h = 1) {
  for (let s = 1; s < pts.length; s++) {
    const [a, b] = [pts[s - 1], pts[s]], c = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(c / .15), giro = -Math.atan2(b[1] - a[1], b[0] - a[0]), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i <= n; i++) { const [x, z] = P(i / n), y = pe(x, z), m = i % 12 === 0; g.add(caixa(m ? .05 : .016, h + (m ? .1 : 0), m ? .05 : .016, mFerrugem, x, y + h / 2, z)); if (!m) { const l = losango(x, y + h + .04, z); l.rotation.y = giro; g.add(l); } if (i % 4 === 2) { const v = malha(new T.TorusGeometry(.055, .009, 4, 10), mFerrugem); v.position.set(x, y + h * .68, z); v.rotation.y = giro; g.add(v); } }
    for (let k = 0; k < Math.ceil(c / 1.8); k++) { const q = Math.ceil(c / 1.8), p0 = P(k / q), p1 = P((k + 1) / q); for (const y of [.08, h * .52, h - .06]) g.add(barra([p0[0], pe(...p0) + y, p0[1]], [p1[0], pe(...p1) + y, p1[1]], .022, mFerrugem)); }
  }
}
function guarda(g, pts, y, h = 1.05) { // guarda-corpo fino das propostas
  for (let s = 1; s < pts.length; s++) { const p = emPassos([pts[s - 1], pts[s]], 1.4), giro = -Math.atan2(pts[s][1] - pts[s - 1][1], pts[s][0] - pts[s - 1][0]); for (const [x, z] of p) g.add(caixa(.045, h, .045, M.preto, x, y + h / 2, z)); g.add(barra([pts[s - 1][0], y + h, pts[s - 1][1]], [pts[s][0], y + h, pts[s][1]], .05, M.preto), barra([pts[s - 1][0], y + .1, pts[s - 1][1]], [pts[s][0], y + .1, pts[s][1]], .03, M.preto)); for (const [x, z] of emPassos([pts[s - 1], pts[s]], .11)) { const q = caixa(.012, h - .1, .012, M.preto, x, y + h / 2 + .05, z); q.rotation.y = giro; g.add(q); } }
}
// Mato, moitas e flores espalhados num polígono
function espalhar(g, pts, n, semente, { alto = .5, folha = .5, flores = null, floridas = .55, m1 = mFolha, y = null, fora = null } = {}) {
  const r = sorte(semente), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), a = [], b = [], f = new Map(), x0 = Math.min(...xs), z0 = Math.min(...zs), lx = Math.max(...xs) - x0, lz = Math.max(...zs) - z0;
  for (let i = 0, k = 0; i < n && k < n * 8; k++) {
    const x = x0 + r() * lx, z = z0 + r() * lz; if (!dentro(pts, x, z) || fora?.(x, z)) continue; i++; const h = alto * (.5 + r() * .9), l = h * (.9 + r() * .6), e = r() < folha ? a : b, yy = y ?? altura(x, z);
    for (let q = 0; q < 3; q++) e.push(new T.PlaneGeometry(l, h).translate(0, h * .46, 0).rotateX((r() - .5) * .5).rotateY(q * 1.05 + r()).translate(x, yy, z));
    if (flores && r() < floridas) { const c = flores[i % flores.length]; if (!f.has(c)) f.set(c, []); for (let q = 0; q < 4; q++) f.get(c).push(new T.IcosahedronGeometry(.035 + r() * .025, 0).translate(x + (r() - .5) * l * .8, yy + h * (.7 + r() * .3), z + (r() - .5) * l * .8)); }
  }
  const cima = q => { const no = q.attributes.normal; for (let i = 0; i < no.count; i++) no.setXYZ(i, no.getX(i) * .3, .95, no.getZ(i) * .3); return q; };
  if (a.length) g.add(malha(cima(mergeGeometries(a)), m1)); if (b.length) g.add(malha(cima(mergeGeometries(b)), mCapim)); for (const [c, l] of f) g.add(malha(mergeGeometries(l), liso(c)));
}
const tubo = (x, y, z, r, h, m) => { const q = malha(new T.CylinderGeometry(r, r, h, 12), m); q.position.set(x, y + h / 2, z); return q; };

// ---------- o que existe em todas as versões ----------
// Pedras soltas do beco, que hoje seguem sob a parreira até o portãozinho
function pedrasDoBeco(g, de, ate) {
  const r = sorte(43);
  for (let x = de; x < ate; x += .62) { const z = x < -5.6 ? 118.95 : 118.95 + Math.min(1, (x + 5.6) / 7) * 2.6, q = caixa(.5 + r() * .12, .05, .42 + r() * .14, r() < .6 ? M.cimento : liso(0xa5694f), x, altura(x, z) + .015, z + (r() - .5) * .14); q.rotation.y = (r() - .5) * .5; g.add(q); }
}
const MURETA_O = [[-16.5, 138.6], [-16.7, 129.4], [-16, 127], [-12.2, 119.5]];
function permanente() {
  const g = new T.Group(), r = sorte(41);
  // mureta de baixo e beco de pedra na frente do anexo antigo
  muro(g, [[-12.2, 119.55], [-5.6, 119.55], [-5.6, 121]], () => 12.02, .24, mVelho, mat({ map: rep(tijolo(), .6, .1), color: 0xb9a893 }));
  pedrasDoBeco(g, -12, -5.7);
  // mureta oeste com gradil, da quebra perto dos ciprestes até o canto do anexo antigo
  const topoO = (x, z) => z > 126.9 ? 14.18 + (z - 127) * .012 : 12.35 + (z - 119.5) * .244; muro(g, MURETA_O, topoO, .2, mVelho, M.muro); gradil(g, MURETA_O, (x, z) => topoO(x, z) + .05);
  g.add(caixa(.34, 1.5, .34, mVelho, -16.5, 14.1, 138.8));
  // parreira sobre o caminho, com esteios de madeira
  const px = [-5.2, -1.8, 1.6, 4.7], pz = x => 118.6 + (x + 5.2) / 9.9 * 2.6; for (const x of px) for (const l of [0, 2.2]) { const z = pz(x) + l; g.add(tubo(x, altura(x, z) - .3, z, .06, 2.65, M.viga)); }
  for (const l of [0, .55, 1.1, 1.65, 2.2]) g.add(barra([-5.4, 13.62, pz(-5.4) + l], [4.8, 13.68, pz(4.8) + l], .03, M.viga)); for (const x of px) g.add(barra([x, 13.6, pz(x) - .2], [x, 13.6, pz(x) + 2.4], .07, M.viga));
  const parra = []; for (let i = 0; i < 620; i++) { const x = -5.5 + r() * 10.4, z = pz(x) + r() * 2.4 - .1, t = .4 + r() * .35, cai = r() < .2 ? r() * .7 : 0; parra.push(new T.PlaneGeometry(t, t).rotateX(-1.2 + (r() - .5) * 1.4).rotateY(r() * 6.28).translate(x, 13.72 + r() * .28 - cai, z)); } const no = mergeGeometries(parra), nn = no.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, nn.getX(i) * .4, .9, nn.getZ(i) * .4); g.add(malha(no, mParra));
  for (const x of [-4.9, 1.8]) g.add(barra([x, 11.2, pz(x) + .1], [x + .25, 13.6, pz(x) + .2], .06, M.roxo));
  // portãozinho de ferro com volutas, pilar antigo e mureta clara até o anexo novo
  const X = 5, z0 = 121.6, z1 = 122.6, y = altura(X, 122.1); for (const z of [z0, z1]) g.add(caixa(.06, 2.1, .06, mFerrugem, X, y + 1, z)); for (const h of [.06, .82, 1.72]) g.add(barra([X, y + h, z0], [X, y + h, z1], .035, mFerrugem));
  for (let i = 1; i < 8; i++) { const z = z0 + (z1 - z0) * i / 8; g.add(caixa(.016, 1.75, .016, mFerrugem, X, y + .9, z)); const l = losango(X, y + 1.83, z, .045); l.rotation.y = Math.PI / 2; g.add(l); if (i % 2) for (const h of [1.18, 1.38, 1.6]) { const v = malha(new T.TorusGeometry(.06, .009, 4, 12).rotateY(Math.PI / 2), mFerrugem); v.position.set(X, y + h, z); g.add(v); } } for (let i = 0; i < 11; i++) { const z = z0 + (z1 - z0) * (i + .5) / 11; g.add(caixa(.012, .8, .012, mFerrugem, X, y + .42, z)); const l = losango(X, y + .88, z, .03); l.rotation.y = Math.PI / 2; g.add(l); }
  g.add(caixa(.34, 1.7, .34, mat({ map: rep(pedra(), .3, .8), color: 0xc08a80 }), X, y + .6, z0 - .25), caixa(.22, 1.75, 3.3, PINTURA, X, y + .62, 124.3), caixa(.5, 1.05, 1.1, PINTURA, X + .3, y + .3, 123.2));
  // moitas ao lado da passagem de brita
  espalhar(g, [[5.2, 119.6], [5.3, 120.9], [6.3, 121.2], [7.4, 121.6], [8, 120.6], [6.8, 119.2]], 60, 52, { alto: .8, folha: .85 });
  // frente térrea da casa antiga: parede verde-água, mureta vermelha e degraus
  const aqua = liso(0xa3c9bd); g.add(caixa(8.2, 2.3, .12, aqua, -1.6, 12.5, 114.42), caixa(.95, 1.95, .06, M.porta, -.6, 12.3, 114.5)); for (const [x, l] of [[-3.6, 3.6], [1.4, 2.6]]) g.add(caixa(l, .8, .16, M.vinho, x, 11.75, 116.5)); for (let i = 0; i < 2; i++) g.add(caixa(1.5, .16 * (i + 1), .32, M.vinho, -.95, 11.3 + .08 * (i + 1), 116.95 - i * .32)); g.add(caixa(8.2, .12, 2.1, M.vinho, -1.6, 11.62, 115.45));
  // pitaias em mourões velhos com anel de concreto
  for (const [x, z] of [[-20.4, 132.2], [-20.5, 129], [-20.6, 125.8]]) { const b = altura(x, z), an = OBJ.anel(); an.scale.setScalar(1.45); an.position.set(x, b, z); g.add(an, tubo(x, b - .3, z, .13, 1.95, liso(0x7d7468))); for (let i = 0; i < 9; i++) { const a = r() * 6.28, h = .5 + r() * 1.1; g.add(barra([x + Math.cos(a) * .13, b + h, z + Math.sin(a) * .13], [x + Math.cos(a) * (.3 + r() * .3), b + h + .45 * (r() - .2), z + Math.sin(a) * (.3 + r() * .3)], .05, liso(0xb4c84a), .03)); } }
  return fundir(g);
}

// ---------- hoje ----------
function comoHoje() {
  const g = new T.Group(), conc = mat({ color: 0xc9b292, map: null });
  pedrasDoBeco(g, -5.6, 4.4);
  g.add(laje([[-2.4, 126.8], [3.3, 126.8], [3.3, 128.2], [-2.4, 128.2]], 14.03, 1.2, conc)); // laje no nível da calçada
  g.add(laje([[3.3, 126.8], [-3, 126.9], [-3.2, 126.1], [-2.7, 125.5], [-2.1, 125.2], [-1.7, 124.7], [-1.8, 124.1], [-1.5, 123.6], [-.6, 123.4], [1.8, 123.7], [3.3, 124.6]], 12.92, 1.1, conc)); // pátio de baixo, de borda curva
  for (const [x, z, y, h] of [[-1, 126.6, 12.9, 4.1], [-.7, 124.2, 12.9, 3.2]]) g.add(caixa(.13, h, .13, M.preto, x, y + h / 2, z), caixa(.17, .5, .17, M.branco, x, y + h - .1, z)); // pilares da futura varanda
  g.add(tubo(-.2, 11.9, 123.5, .09, 5.2, liso(0x7a6350))); const me = OBJ.mesa(); me.position.set(.7, 12.92, 125.2); me.rotation.y = .3; g.add(me);
  // varal: dois postes em T e os arames
  const V = [[-10.2, 126.1], [-4.3, 125.9]]; for (const [x, z] of V) { const b = altura(x, z); g.add(tubo(x, b - .3, z, .06, 2.1, M.viga), caixa(.07, .07, 1.1, M.viga, x, b + 1.6, z)); } for (const d of [-.45, 0, .45]) g.add(barra([V[0][0], altura(...V[0]) + 1.62, V[0][1] + d], [V[1][0], altura(...V[1]) + 1.62, V[1][1] + d], .012, M.branco));
  // canteiros tomados de mato, capim-preto na beira da calçada, restos de tijolo
  const area = [[-15, 126.3], [-12.1, 119.9], [-5.8, 119.9], [-5.4, 121.4], [-1.2, 121.6], [-1.9, 123.8], [-2.3, 125], [-3.4, 125.8], [-3.6, 126.4]];
  espalhar(g, area, 620, 5, { alto: .52, folha: .72, floridas: .09, flores: [0xf4f0e6, 0xf4f0e6, 0xf4f0e6, 0xd8452f, 0xe9d25a], fora: (x, z) => Math.abs(x + 4.2 - (z - 121) * .55) < .5 }); espalhar(g, [[-13.8, 126.35], [-3.6, 126.35], [-3.6, 126.95], [-13.8, 126.95]], 130, 8, { alto: .34, folha: 0 });
  const r = sorte(23); for (let i = 0; i < 26; i++) { const x = -11 + r() * 9.5, z = 120.6 + r() * 4, q = caixa(.24, .06, .12, liso([0xb5613d, 0xa9a49b, 0x8a6a4a][i % 3]), x, altura(x, z) + .03, z); q.rotation.set(r() * .5, r() * 6, r() * .4); g.add(q); } g.add(barra([-9.4, 12.9, 122.8], [-6.2, 13.05, 123], .1, liso(0x9b9080)));
  return fundir(g);
}

// ---------- propostas ----------
function semPiscina() {
  const g = new T.Group(), Y = PISO, E = ESCADA;
  const calcada = caixa(6, .4, 1.2, [0, 1, 2, 3, 4, 5].map(i => i === 2 ? mat({ map: rep(lajota(), 5, 1), roughness: .5 }) : M.concreto), .3, 13.88, 127.6); g.add(calcada); // a calçada de lajota segue até o anexo novo
  // escada entre as casas, com muretas dos lados
  const n = 14, dy = (Y - E.y1) / n, p = .28; for (let i = 0; i < n; i++) { const y = Y - dy * (i + 1), z = E.z0 - p * (i + .5); g.add(caixa(E.x1 - E.x0, y - 10.9, p + .01, M.cimento, (E.x0 + E.x1) / 2, (y + 10.9) / 2, z), caixa(E.x1 - E.x0 + .02, .05, p + .04, mPiso, (E.x0 + E.x1) / 2, y, z)); }
  for (const x of [E.x0 - .12, E.x1 + .12]) { for (let i = 0; i < n; i++) { const y = Y - dy * i + .12, z = E.z0 - p * (i + .5); g.add(caixa(.2, y - 10.9, p + .01, mPedra, x, (y + 10.9) / 2, z)); } g.add(barra([x, Y + .95, E.z0], [x, E.y1 + 1.1, E.z0 - n * p], .045, M.preto)); for (const t of [0, .5, 1]) g.add(caixa(.04, 1, .04, M.preto, x, Y + .5 - t * (Y - E.y1 - .1), E.z0 - t * n * p)); }
  // caminho de lajota do pé da escada, sob a parreira, até o portãozinho
  g.add(tapete([[-5.4, 118.7], [-3, 118.75], [1.2, 120.3], [5, 121.55], [5, 122.6], [1, 121.4], [-3.2, 119.9], [-5.4, 119.7]], mLajota, { esc: 1.2, dy: .07 }));
  const topo = () => Y + .02, borda = [[-13.6, 123.2], [E.x0 - .2, 123.2]]; muro(g, [...borda], topo, .32, mPedra, M.cimento); muro(g, [[E.x1 + .2, 123.2], [1.9, 123.2], [3.3, 124.6]], topo, .32, mPedra, M.cimento);
  g.add(tapete([[-13.5, 123.35], [-5.3, 123.35], [-5.3, 127], [-15.2, 127]], mGrama, { y: Y, esc: 1 }), laje([[-5.3, 123.35], [1.8, 123.35], [3.3, 124.8], [3.3, 127], [-5.3, 127]], Y + .02, .12, mPiso)); espalhar(g, [[-13.4, 123.5], [-5.4, 123.5], [-5.4, 126.9], [-15, 126.9]], 260, 71, { alto: .13, folha: 0, y: Y });
  guarda(g, borda, Y + .06, .95); guarda(g, [[E.x1 + .2, 123.2], [1.9, 123.2], [3.3, 124.6]], Y + .06, .95);
  // patamar de baixo: gramado, canteiros junto dos muros
  g.add(tapete([[-12, 119.8], [-5.7, 119.8], [-5.7, 121.2], [-4.9, 121.2], [-4.9, 123], [-13.5, 123]], mGrama, { dy: .05 })); espalhar(g, [[-13.2, 122.3], [-5, 122.3], [-5, 122.95], [-13.5, 122.95]], 80, 31, { alto: .6, folha: .8, flores: [0xe98bb0, 0xf4f0e6, 0x8b5fb0, 0xf0c53a] });
  for (let i = 0; i < 9; i++) { const x = -5.2 - i * .72, q = OBJ.lajota(); q.position.set(x, altura(x, 120.9) + .06, 120.9 + Math.sin(i) * .1); g.add(q); } const ba = OBJ.banco(); ba.position.set(-9.2, altura(-9.2, 121.9) + .05, 121.9); g.add(ba); const b2 = OBJ.banco(); b2.position.set(-9.6, Y, 126.3); b2.rotation.y = Math.PI; g.add(b2);
  // varanda sobre os pilares pretos que já estão de pé, com cobertura leve
  for (const [x, z] of [[-.9, 126.6], [-.9, 124.2]]) g.add(caixa(.13, 2.75, .13, M.preto, x, Y + 1.37, z)); for (const z of [124.2, 126.6]) g.add(caixa(4.6, .16, .1, M.preto, 1, Y + 2.75, z)); for (let i = 0; i <= 11; i++) g.add(caixa(.06, .12, 3.5, mTabua, -1.2 + i * .4, Y + 2.88, 125.3));
  const me = OBJ.mesa(); me.position.set(1.1, Y + .02, 125.4); g.add(me);
  // encosta plantada abaixo da varanda e canteiro ao pé da casa antiga
  espalhar(g, [[-2.9, 121.6], [2, 122.2], [1.8, 123], [-2.9, 123]], 110, 12, { alto: .6, folha: .85, flores: [0xf0c53a, 0xf4f0e6, 0xd8452f] }); espalhar(g, [[-5.2, 117.25], [2.6, 117.25], [2.6, 117.8], [-5.2, 117.8]], 70, 14, { alto: .45, folha: .8, flores: [0xd8452f, 0xf4f0e6] });
  for (const [x, z] of [[-5.3, 119.6], [1.2, 121.7], [4.3, 122.8]]) { const b = altura(x, z); g.add(caixa(.08, .6, .08, M.preto, x, b + .3, z), caixa(.1, .1, .1, M.branco, x, b + .55, z)); } // balizadores
  return fundir(g);
}
// Lance de escada que desce para o norte, com muretas baixas dos lados e corrimão
function lance(g, E, y0) {
  for (let i = 0; i < E.n - 1; i++) { const y = y0 - E.esp * (i + 1), z = E.z - E.p * (i + .5), a = E.n * E.esp + .5; g.add(caixa(E.x1 - E.x0, a - E.esp * (i + 1), E.p + .01, M.cimento, (E.x0 + E.x1) / 2, y - (a - E.esp * (i + 1)) / 2, z), caixa(E.x1 - E.x0 + .02, .05, E.p + .04, mPiso, (E.x0 + E.x1) / 2, y, z)); }
  const c = E.p * (E.n - 1), d = E.esp * E.n; for (const x of [E.x0 - .1, E.x1 + .1]) { for (let i = 0; i < E.n - 1; i++) g.add(caixa(.18, d + .3 - E.esp * i, E.p + .01, mPedra, x, y0 + .06 - E.esp * i - (d + .3 - E.esp * i) / 2, E.z - E.p * (i + .5))); g.add(barra([x, y0 + .9, E.z], [x, y0 - d + .95, E.z - c], .045, M.preto)); for (const t of [.02, .5, .98]) g.add(caixa(.04, .95, .04, M.preto, x, y0 + .43 - t * (d - .05), E.z - t * c)); }
}
function comPiscina() {
  const g = new T.Group(), P = PISCINA, Y = MEIO, furo = ret(P.x0, P.z0, P.x1, P.z1), flores = [0xe98bb0, 0xf4f0e6, 0x8b5fb0, 0xf0c53a], tampa = M.cimento;
  g.add(caixa(6, .4, 1.2, [0, 1, 2, 3, 4, 5].map(i => i === 2 ? mat({ map: rep(lajota(), 5, 1), roughness: .5 }) : M.concreto), .3, 13.88, 127.6));
  lance(g, SOBE, 13.95); lance(g, DESCE, Y);
  // da casa para a piscina: três muretas de 40 cm com canteiros
  for (const [xa, xb] of [[-15.6, SOBE.x0 - .2], [SOBE.x1 + .2, 3.3]]) for (const [z, y] of [[126.95, 13.93], [126.4, 13.57], [125.8, 13.17]]) muro(g, [[xa + (126.95 - z) * .35 * (xa < -9), z], [xb, z]], () => y, .2, mPedra, tampa);
  for (const [xa, xb, s] of [[-15.2, -3.2, 61], [-.9, 3.2, 63]]) for (const [z0, z1, y, k] of [[126.5, 126.85, 13.5, 0], [125.9, 126.3, 13.1, 1]]) espalhar(g, ret(xa, z0, xb, z1), Math.round((xb - xa) * 9), s + k, { alto: .34, folha: .8, floridas: .45, flores, y });
  // nível da piscina
  g.add(laje(NIVEL, Y + .02, .14, mPiso, furo)); muro(g, [[-12.95, 120.95], [-4.9, 120.95], [-4.9, 123.4]], () => Y + .02, .22, mPedra, tampa);
  const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, lx = P.x1 - P.x0, lz = P.z1 - P.z0, yf = Y - P.fundo; g.add(caixa(lx + .3, .1, lz + .3, mAzul, cx, yf - .05, cz)); for (const s of [-1, 1]) g.add(caixa(lx + .3, P.fundo, .15, mAzul, cx, Y - P.fundo / 2, cz + s * (lz / 2 + .075)), caixa(.15, P.fundo, lz, mAzul, cx + s * (lx / 2 + .075), Y - P.fundo / 2, cz), caixa(lx + .6, .06, .3, tampa, cx, Y + .05, cz + s * (lz / 2 + .15)), caixa(.3, .06, lz, tampa, cx + s * (lx / 2 + .15), Y + .05, cz));
  for (let i = 0; i < 4; i++) g.add(caixa(.34, .28 * (4 - i), 1.3, mAzul, P.x1 - .17 - i * .34, yf + .14 * (4 - i), P.z1 - .75));
  const mA = materialAgua(0x49b3c9); mA.opacity = .62; const agua = malhaAgua(furo, mA); agua.position.y = Y - .12;
  // fechamento com portão; a oeste, o gradil que já existe
  const c = 1.1, F = -5; guarda(g, [[-12.85, 120.98], [F, 120.98], [F, 123.5]], Y + .04, c); guarda(g, [[F, 124.5], [F, 125.65]], Y + .04, c); guarda(g, [[F, 125.65], [-15.1, 125.65]], Y + .04, 1.5); // mais alta junto dos canteiros, que servem de degrau
  const pt = new T.Group(); for (const y of [.08, c - .05]) pt.add(barra([0, y, 0], [.95, y, 0], .04, M.preto)); for (let i = 0; i <= 8; i++) pt.add(caixa(i % 8 ? .018 : .05, c, i % 8 ? .018 : .05, M.preto, i * .119, c / 2, 0)); pt.position.set(F, Y + .06, 124.5); pt.rotation.y = -.55; g.add(pt);
  for (const x of [-11.2, -8.9]) { const q = new T.Group(), enc = caixa(.6, .05, .7, mTabua, 0, .5, -.72); enc.rotation.x = .65; q.add(caixa(.6, .05, 1.35, mTabua, 0, .3, .28), enc); for (const s of [-1, 1]) for (const z of [-.3, .8]) q.add(caixa(.05, .3, .05, mTabua, s * .25, .15, z)); q.position.set(x, Y + .02, 125.22); q.rotation.y = -Math.PI / 2; g.add(q); }
  const om = malha(new T.ConeGeometry(1.1, .36, 8, 1, true), liso(0xf1ead9, { side: T.DoubleSide })); om.position.set(-7.4, Y + 2.3, 125.3); g.add(om, tubo(-7.4, Y, 125.3, .03, 2.35, M.viga));
  // da piscina para a casa antiga: a leste, muretas de 40 cm; a oeste, talude plantado até a mureta que já existe
  for (const [z, y] of [[123.5, Y + .02], [122.95, 12.37], [122.4, 11.97]]) muro(g, [[DESCE.x1 + .2, z], [3.3, z]], () => y, .2, mPedra, tampa);
  for (const [z0, z1, y, k] of [[123.05, 123.4, 12.3, 0], [122.5, 122.85, 11.9, 1]]) espalhar(g, ret(-2.7, z0, 3.2, z1), 54, 71 + k, { alto: .34, folha: .8, floridas: .45, flores, y }); espalhar(g, [[-12.1, 119.75], [-5.8, 119.75], [-5.8, 120.8], [-12.7, 120.8]], 150, 33, { alto: .42, folha: .75, floridas: .4, flores });
  guarda(g, [[DESCE.x1 + .3, 123.5], [3.2, 123.5]], Y + .04, .95);
  // embaixo: caminho de lajota até o portãozinho e canteiro ao pé da casa antiga
  g.add(tapete([[-5.4, 118.7], [-3, 118.75], [1.2, 120.3], [5, 121.55], [5, 122.6], [1, 121.4], [-3, 120.65], [-4.7, 120.65], [-4.8, 119.5], [-5.4, 119.4]], mLajota, { esc: 1.2, dy: .07 })); espalhar(g, [[-2.7, 121.2], [1.2, 121.75], [3, 122.1], [3, 122.25], [-2.7, 122.25]], 80, 75, { alto: .42, folha: .8, floridas: .3, flores }); espalhar(g, [[-5.2, 117.25], [2.6, 117.25], [2.6, 117.8], [-5.2, 117.8]], 70, 14, { alto: .45, folha: .8, flores: [0xd8452f, 0xf4f0e6] });
  // pergolado no nível da piscina, sobre os dois pilares pretos que já estão de pé
  for (const z of [126.6, 124.2]) g.add(caixa(.13, 3.2, .13, M.preto, -.9, Y + 1.6, z), caixa(4.6, .16, .1, M.preto, 1, Y + 3.2, z)); for (let i = 0; i <= 11; i++) g.add(caixa(.06, .12, 3.5, mTabua, -1.2 + i * .4, Y + 3.33, 125.3));
  const me = OBJ.mesa(); me.position.set(1.2, Y + .02, 124.7); me.rotation.y = Math.PI / 2; g.add(me);
  for (const [x, z] of [[-5.3, 119.6], [1.2, 121.7], [4.3, 122.8]]) { const b = altura(x, z); g.add(caixa(.08, .6, .08, M.preto, x, b + .3, z), caixa(.1, .1, .1, M.branco, x, b + .55, z)); }
  const s = fundir(g); s.add(agua); s.userData.agua = [agua]; return s;
}

export function criarEntreCasas(cena) { // cada versão é montada na primeira vez em que aparece, com o chão dela já no lugar
  const g = new T.Group(), prontas = {}; cena.add(g); g.add(permanente()); let versao = null;
  return { grupo: g, get versao() { return versao; }, get mudas() { return VERSOES[versao].mudas; }, get agua() { return prontas[versao]?.userData.agua ?? []; },
    mostrar(v) { versao = v; prontas[v] ??= g.add(v === 'hoje' ? comoHoje() : v === 'piscina' ? comPiscina() : semPiscina()).children.at(-1); for (const [k, q] of Object.entries(prontas)) q.visible = k === v; } };
}
