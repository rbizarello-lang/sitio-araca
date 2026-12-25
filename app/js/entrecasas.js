// O espaço entre a casa e a casa antiga, em três versões: como está hoje, uma proposta e a proposta com piscina.
// "Hoje" foi lido nas fotos e vídeos de 25/12/2026 e é estimado. As propostas são sugestão, sem projeto.
import * as T from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { altura, aoLongo, comprimento, sorte, dentro, noPerfil } from './base.js';
import { capim, folhas, lajota, pedra, tijolo, tabuas, reboco } from './texturas.js';
import { M, PINTURA, parede, mat, rep, liso, caixa, malha, barra, OBJ } from './atual.js';
import { malhaAgua, materialAgua } from './terreno.js';

const naRampa = (e, x) => noPerfil(e.map(p => [p[0], p[2]]).sort((a, b) => a[0] - b[0]), x);
// Caminho antigo sob a parreira, do beco ao portãozinho: eixo reto, 1,7 m de largura
const eixo = x => 119 + (x + 5.4) * .298, MEIA = .85;
export const PISO = 13.75; // patamar das propostas: um degrau abaixo da calçada da casa
const ALTO = [[-13.6, 123.2], [1.9, 123.2], [3.3, 124.6], [3.3, 127], [-15.3, 127]];
const ESCADA = { x0: -4.6, x1: -3.2, z0: 123.2, y1: 11.35 };
const plano = y => [[0, y]], ret = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const BAIXO = { pts: [[-12.3, 119.7], [-5.6, 119.7], [-5.6, 121.4], [1.5, 121.4], [1.9, 123.2], [-13.6, 123.2]], perfil: [[119.7, 11.9], [123, 12.3]], borda: .5 };
// Com piscina: três níveis. Em cima a calçada da casa (13,95), no meio a piscina (12,75), embaixo o caminho antigo (11,35).
// Sem escada: cada rampa é uma lista de pontos [x, z, y] do eixo; o trecho sem diferença de y é descanso.
const MEIO = 12.75, LR = 1.2;
const DESCE1 = [[-14.9, 125.8, 13.95], [-13.7, 125.8, 13.95], [-6.5, 125.8, 13.35], [-5.3, 125.8, 13.35], [1.9, 125.8, 12.75], [3.3, 125.8, 12.75]];
const DESCE2 = [[4.75, 123.3, 12.75], [3.6, 123.3, 12.75], [-3.6, 122.75, 12.15], [-4.8, 122.75, 12.15]], DESCE3 = [[-4.8, 121.35, 12.15], [-3.6, 121.35, 12.15], [.8, 121.1, 11.785]];
const CAIS = [[-4.7, 11.35], [.8, 11.785], [1.5, 11.785], [4.95, 11.5]]; // o caminho antigo sobe de leve para receber a rampa
const ALARGA = [[-3.4, -MEIA], [-1.6, -2.05], [2.2, -2.05], [3.8, -MEIA]].map(([x, l]) => [x, eixo(x) + l]); // o caminho alarga para o norte, onde hoje é mato, e a rampa não o estreita
const PISCINA = { x0: -12.3, x1: -6.3, z0: 121.15, z1: 123.95, fundo: 1.3 };
const NIVEL = [[-13, 120.6], [-4.9, 120.6], [-4.9, 123.4], [3.5, 123.95], [4.86, 123.95], [4.86, 125.9], [3.34, 125.9], [3.34, 126.45], [1.9, 126.45], [1.9, 125.15], [-14.9, 125.15]];
const faixa = (x0, x1, z0, z1, y, y1 = y) => ({ pts: ret(x0, z0, x1, z1), perfil: [[z0, y - .05], [z1, y1 - .05]], borda: .04 });
const fatias = (x0, x1, n, f) => Array.from({ length: n }, (_, i) => f(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n));
const ANTIGA = { pts: ret(ESCADA.x0 - .1, 119, ESCADA.x1 + .1, 122.9), perfil: [[119.3, 11.3], [122.9, 12.2]], borda: .4 };

export const VERSOES = {
  hoje: { nome: 'Hoje', texto: 'Como está nas fotos de 25 de dezembro de 2026. Tamanhos e desníveis são estimados.', chao: [], mudas: [
    [-14.2, 123.6, 3.6, 1.9, 'bananeira', 1], [-13.4, 121.9, 3.2, 1.8, 'bananeira', 4], [-7.6, 120.3, 1.7, 1.5, 'arbusto', 2], [-10.8, 120.4, 1.3, 1, 'arbusto', 5], [-12.6, 124.8, 1.2, .8, 'arbusto', 3], [-1.4, 121.8, 1.6, .9, 'arbusto', 0], [-13.7, 125.6, 1.5, .9, 'arbusto', 1], [2.6, 123.2, 5, 2.6, 'butia-yatay', 1]] },
  proposta: { nome: 'Sem piscina', texto: 'Sugestão: terreno limpo em dois patamares, escada ligando as casas e árvores nativas. Não é projeto.', chao: [BAIXO, { pts: ALTO, perfil: plano(PISO - .06), borda: .05 }, ANTIGA, { pts: [[-4.6, -.9], [4.9, -.9], [4.9, .95], [-4.6, .95]].map(([x, l]) => [x, eixo(x) + l]), perfil: plano(11.32), borda: .25 }], mudas: [
    [-11.9, 125.0, 4.2, 1.7, 'jabuticabeira', 1], [-7.4, 124.6, 3.6, 1.5, 'araca', 3], [-10.6, 121.5, 4.4, 1.9, 'pitangueira', 2], [-6.8, 121.3, 3.4, 1.5, 'goiaba-serrana', 5], [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], [2.6, 123.2, 5, 2.6, 'butia-yatay', 1]] },
  piscina: { nome: 'Com piscina', texto: 'Sugestão em três níveis, ligados só por rampas de 8,3%: casa, piscina 1,2 m abaixo e casa antiga 1,4 m abaixo dela. Precisa de medição, projeto e sondagem do solo.', chao: [
    { pts: ret(-5.6, 119, 4.86, 123.4), perfil: [[119, 11.3], [120.7, 11.35], [123.4, 11.5]], borda: .3 },
    ...fatias(-4.7, 4.9, 12, (a, b) => { const m = (a + b) / 2, y = noPerfil(CAIS, m) - .07; return { pts: [[a, eixo(a) - 1.1], [b, eixo(b) - 1.1], [b, eixo(b) + 1], [a, eixo(a) + 1]], perfil: plano(y), borda: .45 }; }),
    ...fatias(-3.2, 3.8, 8, (a, b) => ({ pts: [[a, eixo(a) - 2.1], [b, eixo(b) - 2.1], [b, eixo(b) - .9], [a, eixo(a) - .9]], perfil: plano(noPerfil(CAIS, (a + b) / 2) - .07), borda: .4 })),
    { pts: NIVEL, perfil: plano(MEIO - .06), borda: .05 }, faixa(-15.6, 3.3, 125.2, 127, MEIO), ...fatias(-15.4, 3.3, 16, (a, b) => faixa(a, b, 126.5, 127, naRampa(DESCE1, (a + b) / 2) + .32)),
    faixa(-12.5, -5.7, 119.65, 120.6, 12.05, 12.3), { pts: ret(PISCINA.x0 - .3, PISCINA.z0 - .3, PISCINA.x1 + .3, PISCINA.z1 + .3), perfil: plano(MEIO - 1.6), borda: .05 }], mudas: [
    [-14.6, 123.6, 3.6, 1.2, 'jabuticabeira', 1], [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], [7, 117, 5, 2.6, 'butia-yatay', 1]] }, // o butiá do caminho vai para fora do portãozinho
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
// Lajes irregulares do beco, com plantas nas juntas
function pedrasDoBeco(g, de, ate) {
  const r = sorte(43); for (let x = de; x < ate; x += .62) { const z = 118.95, q = caixa(.5 + r() * .12, .05, .42 + r() * .14, r() < .6 ? M.cimento : liso(0xa5694f), x, altura(x, z) + .015, z + (r() - .5) * .14); q.rotation.y = (r() - .5) * .5; g.add(q); }
}
const mTijoloVelho = mat({ map: rep(tijolo(.35), .5, .5), color: 0xd9bf98 }), mLaje = liso(0x7f776c), mMusgo = liso(0x7c7a4c), mTerra = liso(0x96563a), mRustico = liso(0x8b7758), mBarro = mat({ map: rep(reboco(), .5, .5), color: 0xa27a62 }), mLajeV = mat({ map: rep(reboco(), .6, .6), color: 0xb98672 });
// Caminho antigo de pedra e tijolo sob a parreira, com musgo (IMG_6653, 9 a 11 s)
function caminhoVelho(g, limpo = false, largo = false) {
  const r = sorte(47), y = (x, z) => altura(x, z), P = (x, l) => [x, eixo(x) + l];
  g.add(tapete([P(-5.7, -MEIA), P(5, -MEIA), P(5, MEIA), P(-5.7, MEIA)], limpo ? mat({ map: rep(tijolo(.35), .5, .5), color: 0xffd9bd }) : mTijoloVelho, { dy: .05 }));
  for (let x = -5.5; x < -2.3; x += .56) for (const l of [-.55, 0, .55]) { const z = eixo(x) + l + (r() - .5) * .08, q = caixa(.54 + r() * .02, .05, .53 + r() * .03, mLajeV, x + (r() - .5) * .1, y(x, z) + .05, z); q.rotation.y = -.29 + (r() - .5) * .05; g.add(q); }
  if (largo) g.add(tapete(ALARGA, mat({ map: rep(tijolo(.35), .5, .5), color: 0xffd9bd }), { dy: .05 })); // passagem ao lado da rampa
  if (limpo) return; for (let i = 0; i < 130; i++) { const x = -5.5 + r() * 10.3, q = malha(new T.CircleGeometry(.03 + r() * .07, 7).rotateX(-Math.PI / 2), r() < .75 ? mMusgo : mTerra), z = eixo(x) + (r() - .5) * 1.6; q.scale.x = 1.7; q.position.set(x, y(x, z) + .082, z); g.add(q); }
  espalhar(g, [P(-5.6, -1.5), P(4.6, -1.5), P(4.6, -.75), P(-5.6, -.75)], 170, 49, { alto: .16, folha: .7 }); espalhar(g, [P(-5.6, .55), P(4.6, .55), P(4.6, MEIA), P(-5.6, MEIA)], 60, 50, { alto: .13, folha: .8 });
}
// Mureta do lado da casa, que baixa de 0,65 m para 0,3 m até o portãozinho, com tijolos soltos por cima (IMG_6653 e IMG_6665)
function muretaDoCaminho(g, de, ate = 4.75, solta = true) {
  const r = sorte(53), h = x => .65 - (x + 5.6) / 10.4 * .35, z = x => eixo(x) + MEIA + .14; muro(g, [[de, z(de)], [ate, z(ate)]], x => 11.35 + h(x), .22, mBarro);
  for (let x = de + .14; x < ate; x += .27) { if (r() < .1) continue; const q = caixa(.24, .09, .2, solta && r() < .25 ? mLaje : liso([0xb0654a, 0xa8765a, 0x94573f][x * 7 & 1]), x, 11.4 + h(x) + .035, z(x) + (solta ? (r() - .5) * .07 : 0)); q.rotation.y = -.29 + (solta ? (r() - .5) * .35 : 0); g.add(q); }
}
// Parreira de esteios roliços com pé de cimento; sobe = quanto o estrado é levantado; recuo = os esteios do meio saem da frente da rampa e da passagem alargada
function parreira(g, sobe = 0, recuo = false) {
  const r = sorte(41), px = [-5.2, -2, 1.4, 4.6], pz = x => eixo(x) - 1.15, Y = 13.62 + sobe, L = 2.3, esteio = mat({ map: rep(tabuas(), .3, .3), color: 0xffe9b8 });
  const col = (x, l) => l && x === -5.2 ? -4.2 : x; for (const p of px) for (const l of [0, L]) { const x = col(p, l), z = pz(x) + l - (recuo && (l ? x === -2 && .7 : Math.abs(x) < 3 && 1.1)), b = altura(x, z); g.add(tubo(x, b - .2, z, .08, Y - b + .2, esteio), tubo(x, b - .1, z, .13, .28, M.branco)); }
  const rolo = (a, b, e) => { const q = malha(new T.CylinderGeometry(e, e, Math.hypot(b[0] - a[0], b[2] - a[2]), 8).rotateZ(Math.PI / 2), esteio); q.position.set((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2); q.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); g.add(q); };
  for (const l of [0, .58, 1.15, 1.72, L]) rolo([-5.5, Y + .06, pz(-5.5) + l], [4.85, Y + .06, pz(4.85) + l], l % L ? .03 : .065); for (const x of px) rolo([x, Y - .04, pz(x) - .25 - (recuo && Math.abs(x) < 3 ? 1.1 : 0)], [col(x, L), Y - .04, pz(col(x, L)) + L + .25], .07);
  const parra = []; for (let i = 0; i < 700; i++) { const x = -5.6 + r() * 10.6, z = pz(x) + r() * (L + .4) - .2, t = .34 + r() * .32, cai = r() < .2 ? r() * .6 : 0; parra.push(new T.PlaneGeometry(t, t).rotateX(-1.2 + (r() - .5) * 1.4).rotateY(r() * 6.28).translate(x, Y + .12 + r() * .28 - cai, z)); } const no = mergeGeometries(parra), nn = no.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, nn.getX(i) * .4, .9, nn.getZ(i) * .4); g.add(malha(no, mParra));
  for (const [x, l] of [[-5.05, .15], [-1.7, .05], [1.75, .05]]) { const z = pz(x) + l - (recuo && Math.abs(x) < 3 ? 1.1 : 0), b = altura(x, z), p = [[x, b, z], [x + .16, b + .7, z + .1], [x - .05, b + 1.4, z + .02], [x + .22, Y, z + .2]]; for (let i = 1; i < 4; i++) g.add(barra(p[i - 1], p[i], .05, liso(0x54412f))); } // troncos torcidos
}
// Folhagem de folhas largas e prateadas (maranta) e touceiras de dracena, do lado de cima da mureta
function folhagens(g, pts, n, semente) {
  const r = sorte(semente), prata = [], verde = [], xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  for (let i = 0, k = 0; i < n && k < n * 9; k++) { const x = Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + r() * (Math.max(...zs) - Math.min(...zs)); if (!dentro(pts, x, z)) continue; i++; const b = altura(x, z), dr = r() < .3;
    for (let q = 0; q < (dr ? 16 : 7); q++) { const a = r() * 6.28, c = dr ? .75 + r() * .4 : .34 + r() * .14, f = new T.CircleGeometry(.5, 6).scale(dr ? .09 : .36 * c / .4, c, 1).translate(0, c * .5, 0).rotateX(dr ? .35 + r() * .5 : .75 + r() * .45).rotateY(a).translate(x + Math.sin(a) * .06, b + (dr ? .15 + r() * .5 : .12 + r() * .4), z + Math.cos(a) * .06); (dr ? verde : prata).push(f); } }
  if (prata.length) g.add(malha(mergeGeometries(prata), liso(0x8fae92, { side: T.DoubleSide, roughness: .6 }))); if (verde.length) g.add(malha(mergeGeometries(verde), liso(0x476f35, { side: T.DoubleSide, roughness: .6 })));
}
const MURETA_O = [[-16.5, 138.6], [-16.7, 129.4], [-16, 127], [-12.2, 119.5]];
function permanente() {
  const g = new T.Group(), r = sorte(41);
  // mureta de baixo e beco de pedra na frente do anexo antigo
  muro(g, [[-12.2, 119.55], [-5.6, 119.55], [-5.6, 119.95]], () => 12.02, .24, mVelho, mat({ map: rep(tijolo(), .6, .1), color: 0xb9a893 }));
  pedrasDoBeco(g, -12, -5.7);
  // mureta oeste com gradil, da quebra perto dos ciprestes até o canto do anexo antigo
  const topoO = (x, z) => z > 126.9 ? 14.18 + (z - 127) * .012 : 12.35 + (z - 119.5) * .244; muro(g, MURETA_O, topoO, .2, mVelho, M.muro); gradil(g, MURETA_O, (x, z) => topoO(x, z) + .05);
  g.add(caixa(.34, 1.5, .34, mVelho, -16.5, 14.1, 138.8));
  // portãozinho de ferro com volutas, pilar antigo e mureta clara até o anexo novo
  const X = 5, z0 = 121.6, z1 = 122.6, y = altura(X, 122.1); for (const z of [z0, z1]) g.add(caixa(.06, 2.1, .06, mFerrugem, X, y + 1, z)); for (const h of [.06, .82, 1.72]) g.add(barra([X, y + h, z0], [X, y + h, z1], .035, mFerrugem));
  for (let i = 1; i < 8; i++) { const z = z0 + (z1 - z0) * i / 8; g.add(caixa(.016, 1.75, .016, mFerrugem, X, y + .9, z)); const l = losango(X, y + 1.83, z, .045); l.rotation.y = Math.PI / 2; g.add(l); if (i % 2) for (const h of [1.18, 1.38, 1.6]) { const v = malha(new T.TorusGeometry(.06, .009, 4, 12).rotateY(Math.PI / 2), mFerrugem); v.position.set(X, y + h, z); g.add(v); } } for (let i = 0; i < 11; i++) { const z = z0 + (z1 - z0) * (i + .5) / 11; g.add(caixa(.012, .8, .012, mFerrugem, X, y + .42, z)); const l = losango(X, y + .88, z, .03); l.rotation.y = Math.PI / 2; g.add(l); }
  // ao norte do portãozinho: pilar rosado em degrau e muro velho escuro com plantas; ao sul: a mureta clara do anexo novo; soleira de tijolo
  const rosa = mat({ map: rep(reboco(), .4, .8), color: 0xc48f86 }); g.add(caixa(.42, 1.75, .5, rosa, X, y + .6, z0 - .3), caixa(.36, 1.35, .5, rosa, X, y + .4, z0 - .75), caixa(.3, 1.5, 2.1, mVelho, X, y + .45, z0 - 2), caixa(.36, .07, 2.15, M.cimento, X, y + 1.23, z0 - 2));
  g.add(parede([[122.65, y - .3], [125.95, y - .3], [125.95, y + 2.1], [122.65, y + 1.15]], [], PINTURA, 'z', X, .22), caixa(.5, 1.05, 1.1, PINTURA, X + .3, y + .3, 123.2)); for (let i = 0; i < 9; i++) g.add(caixa(.24, .07, .1, liso(0xa8614a), X + .12, y + .03, z0 + .06 + i * .11));
  espalhar(g, ret(4.1, 118.6, 4.8, 120.8), 26, 57, { alto: .8, folha: .9 });
  const vaso = (x, z, e) => { const q = malha(new T.CylinderGeometry(.24, .16, .42, 14), liso(0x9c5637)); q.scale.setScalar(e); q.position.set(x, altura(x, z) + .21 * e, z); g.add(q); }; vaso(4.5, 121, .8);
  // moitas ao lado da passagem de brita
  espalhar(g, [[5.4, 118.6], [5.5, 120.6], [6.3, 121.1], [7.4, 121.4], [8, 120.6], [6.8, 118.4]], 80, 52, { alto: .95, folha: .85 });
  // terreirinho de cimento vermelho entre a casinha, os degraus da varanda e o caminho
  g.add(tapete([[-6.45, 116.75], [-4.95, 116.75], [-4.9, 118.2], [-5.4, 118.7], [-6.45, 118.6]], liso(0xa05c48), { dy: .05 }));
  espalhar(g, [[-3.2, 116.95], [2.6, 116.95], [2.6, 118.1], [-3.2, 117.9]], 95, 59, { alto: .5, folha: .75 }); // samambaias ao pé da mureta da varanda
  // arbusto grande de folha fina na quina da casinha, junto do beco
  espalhar(g, [[-6.2, 118.55], [-5.7, 118.5], [-5.6, 118.9], [-6.1, 119.05]], 14, 61, { alto: 1.25, folha: .3 });
  // pitaias em mourões velhos com anel de concreto
  for (const [x, z] of [[-20.4, 132.2], [-20.5, 129], [-20.6, 125.8]]) { const b = altura(x, z), an = OBJ.anel(); an.scale.setScalar(1.45); an.position.set(x, b, z); g.add(an, tubo(x, b - .3, z, .13, 1.95, liso(0x7d7468))); for (let i = 0; i < 9; i++) { const a = r() * 6.28, h = .5 + r() * 1.1; g.add(barra([x + Math.cos(a) * .13, b + h, z + Math.sin(a) * .13], [x + Math.cos(a) * (.3 + r() * .3), b + h + .45 * (r() - .2), z + Math.sin(a) * (.3 + r() * .3)], .05, liso(0xb4c84a), .03)); } }
  return fundir(g);
}

// ---------- hoje ----------
function comoHoje() {
  const g = new T.Group(), conc = mat({ color: 0xc9b292, map: null });
  caminhoVelho(g); muretaDoCaminho(g, -5.55); parreira(g);
  // dois degraus velhos de laje avermelhada e a soleira de tijolo, na altura do topo da mureta (IMG_6665, 2 a 4 s)
  { const q = new T.Group(), T0 = [[.62, 0, 1.12, .17], [.17, .1, 1.05, .37]]; for (const [z, x, w, y] of T0) q.add(caixa(w, .1, .46, mLajeV, x, y - .05, -z), caixa(w - .08, y, .4, mVelho, x, y / 2 - .06, -z)); q.add(caixa(1.15, .07, .75, mLajeV, .1, .645, .5)); for (let i = 0; i < 5; i++) q.add(caixa(.2, .09, .12, liso([0xb0654a, 0xa8765a][i % 2]), -.36 + i * .23, .62, .08)); q.position.set(-5, 11.35, eixo(-5) + MEIA + .06); q.rotation.y = -.29; g.add(q); }
  espalhar(g, [[-4.4, 119.3], [-4.1, 119.4], [-4.3, 120], [-4.6, 119.9]], 9, 73, { alto: .2, folha: .8 });
  // trilha de terra, que sobe da abertura da mureta até o piso curvo
  const tri = [[-5.1, 120.6], [-4.8, 121.2], [-3.9, 121.9], [-2.9, 122.7], [-2, 123.3], [-1.5, 123.8]]; for (let i = 0; i < 5; i++) { const [a, b] = [tri[i], tri[i + 1]], n = k => { const p = tri[Math.max(0, k - 1)], q = tri[Math.min(5, k + 1)], c = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / c * .36, (q[0] - p[0]) / c * .36]; }, [u, v] = [n(i), n(i + 1)]; g.add(tapete([[a[0] - u[0], a[1] - u[1]], [b[0] - v[0], b[1] - v[1]], [b[0] + v[0], b[1] + v[1]], [a[0] + u[0], a[1] + u[1]]], mTerra, { dy: .05 })); }
  folhagens(g, [[-3.6, 120.8], [4.4, 123.2], [3.2, 124.2], [-.8, 122.7], [-2.9, 121.6]], 44, 67);
  espalhar(g, [[-8.8, 121.2], [-5.7, 121], [-5.4, 122.6], [-8.8, 122.8]], 26, 79, { alto: .3, folha: .9 }); // horta rala, com a terra vermelha à vista
  // cavaletes com varas e tábuas, grade enferrujada, restos encostados na quina do beco
  const cav = (x, z, c, giro, m) => { const q = new T.Group(), b = altura(x, z); for (const s of [-1, 1]) for (const l of [-.3, .3]) q.add(barra([s * c * .4, 0, l], [s * c * .4, .82, l * .3], .06, M.viga)); for (let i = 0; i < 5; i++) q.add(caixa(c + (i % 3) * .2, .04, .06 + (i % 2) * .08, m, 0, .86 + (i % 2) * .05, -.2 + i * .1)); q.position.set(x, b, z); q.rotation.y = giro; g.add(q); }; cav(-3.1, 118.3, 2, -.1, mTabua); cav(1.3, 119.2, 2.3, -.3, mRustico);
  { const q = new T.Group(); for (let i = 0; i < 9; i++) q.add(caixa(.018, 1.1, .018, mFerrugem, -.4 + i * .1, .55, 0), caixa(.82, .018, .018, mFerrugem, 0, .08 + i * .12, 0)); q.position.set(2.6, altura(2.6, 119.9), 119.9); q.rotation.set(-.35, -.9, 0); g.add(q); }
  for (const [x, l, m] of [[-6.75, .22, mTabua], [-7.05, .16, M.viga], [-7.5, .26, mRustico]]) g.add(barra([x, 11.2, 118.9], [x - .1, 12.95, 118.5], .04, m, l)); g.add(tubo(-6.15, 11.2, 119.2, .06, 1.6, M.viga), caixa(.9, .16, .05, liso(0x4d6650), -5.9, 12.5, 119.2));
  const cavalete = (x, z, giro) => { const q = new T.Group(); for (const s of [-1, 1]) { for (const l of [-1, 1]) q.add(barra([s * .5, 0, l * .38], [s * .5, 1, l * .06], .13, mRustico, .04)); q.add(caixa(.05, .1, .7, mTabua, s * .5, .16, 0)); } q.add(caixa(1.25, .14, .05, mRustico, 0, .98, .06), caixa(1.1, .1, .04, mTabua, 0, .42, .25), caixa(1.1, .1, .04, mTabua, 0, .16, -.34)); q.position.set(x, altura(x, z) - .03, z); q.rotation.y = giro; g.add(q); }; cavalete(-5.7, 122.1, .5); cavalete(-1.2, 122.7, -.5); // cavaletes dos dois lados da trilha
  { const q = malha(new T.CylinderGeometry(.17, .17, .5, 14, 1, true), liso(0x8a5a50, { side: T.DoubleSide })); q.rotation.set(Math.PI / 2, 0, .3); q.position.set(-3.7, altura(-3.7, 126) + .14, 126); g.add(q); } // manilha na beira da calçada
  { const x = .9, z = 123.2, b = altura(x, z), q = malha(new T.CylinderGeometry(.3, .2, .5, 14), liso(0x9c5637)); q.position.set(x, b + .4, z); g.add(q, caixa(.4, .16, .4, M.cimento, x, b + .08, z)); } // vaso de barro
  g.add(laje([[-3, 126.8], [3.3, 126.8], [3.3, 128.2], [-3, 128.2]], 14.03, 1.2, conc)); // laje no nível da calçada
  // piso curvo: encosta na calçada quase no mesmo nível e desce até o anexo novo, como mostra a mureta em cunha dos fundos (IMG_6653, 0 a 2 s)
  const yp = (x, z) => noPerfil([[-3, 13.93], [-1, 13.5], [2.5, 12.98], [4, 12.95]], x) - .15 * (126.8 - z), BP = [[3.3, 126.8], [-3, 126.9], [-3.2, 126.1], [-2.7, 125.5], [-2.1, 125.2], [-1.7, 124.7], [-1.8, 124.1], [-1.5, 123.6], [-.6, 123.4], [1.8, 123.7], [3.3, 124.6]];
  const inclinar = (q, dy) => { const a = q.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, dy(a.getY(i)) + yp(a.getX(i), a.getZ(i))); q.geometry.computeVertexNormals(); g.add(q); };
  inclinar(laje(BP, 0, .6, conc), y => y - .03); inclinar(tapete(BP, conc), () => 0);
  for (const [x, z, y, h] of [[-1, 126.6, 13.4, 3.6], [-.7, 124.2, 13, 3.1]]) g.add(caixa(.13, h, .13, M.preto, x, y + h / 2, z), caixa(.17, .5, .17, M.branco, x, y + h - .1, z)); // pilares da futura varanda
  g.add(tubo(-.2, 11.9, 123.5, .09, 5.2, liso(0x7a6350))); const me = OBJ.mesa(); me.position.set(.9, 13.02, 125.4); me.rotation.y = .3; g.add(me);
  // varal: dois postes em T e os arames
  const V = [[-10.2, 126.1], [-4.3, 125.9]]; for (const [x, z] of V) { const b = altura(x, z); g.add(tubo(x, b - .3, z, .06, 2.1, M.viga), caixa(.07, .07, 1.1, M.viga, x, b + 1.6, z)); } for (const d of [-.45, 0, .45]) g.add(barra([V[0][0], altura(...V[0]) + 1.62, V[0][1] + d], [V[1][0], altura(...V[1]) + 1.62, V[1][1] + d], .012, M.branco));
  // canteiros tomados de mato, capim-preto na beira da calçada, restos de tijolo
  const area = [[-15, 126.3], [-12.1, 119.9], [-5.8, 119.9], [-5.4, 120.6], [-3, 121], [-1.9, 123.4], [-2.3, 125], [-3.4, 125.8], [-3.6, 126.4]];
  espalhar(g, area, 620, 5, { alto: .52, folha: .72, floridas: .09, flores: [0xf4f0e6, 0xf4f0e6, 0xf4f0e6, 0xd8452f, 0xe9d25a], fora: (x, z) => z < 123.9 && Math.abs(x + 5.1 - (z - 120.6) * 1.1) < .75 || (x + 7) ** 2 / 4 + (z - 121.9) ** 2 < 1 }); espalhar(g, [[-13.8, 126.35], [-3.6, 126.35], [-3.6, 126.95], [-13.8, 126.95]], 130, 8, { alto: .34, folha: 0 });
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
  caminhoVelho(g, true); muretaDoCaminho(g, E.x1 + .25, 4.75, false); parreira(g); folhagens(g, [[-2.9, 121], [4.4, 123.2], [3.2, 123.6], [-2.9, 122]], 34, 67);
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
  espalhar(g, [[-2.9, 121.6], [2, 122.2], [1.8, 123], [-2.9, 123]], 110, 12, { alto: .6, folha: .85, flores: [0xf0c53a, 0xf4f0e6, 0xd8452f] });
  for (const [x, z] of [[-5.3, 119.6], [1.2, 121.7], [4.3, 122.8]]) { const b = altura(x, z); g.add(caixa(.08, .6, .08, M.preto, x, b + .3, z), caixa(.1, .1, .1, M.branco, x, b + .55, z)); } // balizadores
  return fundir(g);
}
// Rampa de concreto escovado: corpo cheio até a base, guia baixa e corrimão dos dois lados
function rampa(g, e, base, { lados = [-1, 1], m = mPiso } = {}) {
  for (let i = 1; i < e.length; i++) {
    const [a, b] = [e[i - 1], e[i]], c = Math.hypot(b[0] - a[0], b[1] - a[1]), dy = b[2] - a[2], giro = -Math.atan2(b[1] - a[1], b[0] - a[0]), q = new T.Group();
    const f = new T.Shape([[-.01, base - a[2]], [c + .01, base - a[2]], [c + .01, dy], [-.01, 0]].map(p => new T.Vector2(...p))); q.add(malha(new T.ExtrudeGeometry(f, { depth: LR, bevelEnabled: false }).translate(0, 0, -LR / 2), mPedra));
    const piso = caixa(Math.hypot(c, dy) + .02, .04, LR, m, c / 2, dy / 2 + .012, 0); piso.rotation.z = Math.atan2(dy, c); q.add(piso);
    for (const l of lados) { const z = l * (LR / 2 + .05); q.add(barra([-.01, .03, z], [c + .01, dy + .03, z], .1, M.cimento)); for (const h of [.7, .92]) q.add(barra([0, h, z], [c, dy + h, z], .04, M.preto)); const n = Math.max(1, Math.round(c / 1.3)); for (let k = 0; k <= n; k++) q.add(caixa(.04, .9, .04, M.preto, c * k / n, dy * k / n + .47, z)); }
    q.position.set(a[0], a[2], a[1]); q.rotation.y = giro; g.add(q);
  }
}
function comPiscina() {
  const g = new T.Group(), P = PISCINA, Y = MEIO, furo = ret(P.x0, P.z0, P.x1, P.z1), flores = [0xe98bb0, 0xf4f0e6, 0x8b5fb0, 0xf0c53a], tampa = M.cimento;
  g.add(caixa(6, .4, 1.2, [0, 1, 2, 3, 4, 5].map(i => i === 2 ? mat({ map: rep(lajota(), 5, 1), roughness: .5 }) : M.concreto), .3, 13.88, 127.6));
  // da casa para a piscina: a rampa sai do canto oeste da calçada e desce ao longo dela, com um descanso no meio
  g.add(laje([[-15.5, 125.2], [-13.7, 125.2], [-13.7, 126.4], [-12.6, 126.95], [-12.6, 128.2], [-15.9, 128.2], [-15.7, 127]], 13.95, 1.2, mPiso)); rampa(g, DESCE1, Y - .1, { lados: [1] });
  muro(g, [[-13.6, 126.98], [3.3, 126.98]], () => 13.94, .16, mPedra, tampa); guarda(g, [[-12.5, 127.02], [3.2, 127.02]], 13.97, .95);
  for (let i = 0; i < 16; i++) { const a = -13.5 + i * 1.05, y = naRampa(DESCE1, a + .5) + .28; espalhar(g, ret(a, 126.56, a + 1.05, 126.86), 9, 61 + i, { alto: .36, folha: .8, floridas: .45, flores, y }); }
  // nível da piscina, que segue como terraço coberto até o anexo novo
  g.add(laje(NIVEL, Y + .02, .14, mPiso, furo)); muro(g, [[-12.95, 120.6], [-4.95, 120.6], [-4.95, 123.45], [3.5, 124]], () => Y + .02, .16, mPedra, tampa);
  const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, lx = P.x1 - P.x0, lz = P.z1 - P.z0, yf = Y - P.fundo; g.add(caixa(lx + .3, .1, lz + .3, mAzul, cx, yf - .05, cz)); for (const s of [-1, 1]) g.add(caixa(lx + .3, P.fundo, .15, mAzul, cx, Y - P.fundo / 2, cz + s * (lz / 2 + .075)), caixa(.15, P.fundo, lz, mAzul, cx + s * (lx / 2 + .075), Y - P.fundo / 2, cz), caixa(lx + .6, .06, .3, tampa, cx, Y + .05, cz + s * (lz / 2 + .15)), caixa(.3, .06, lz, tampa, cx + s * (lx / 2 + .15), Y + .05, cz));
  for (let i = 0; i < 4; i++) g.add(caixa(.34, .28 * (4 - i), 1.3, mAzul, P.x1 - .17 - i * .34, yf + .14 * (4 - i), P.z1 - .75));
  const mA = materialAgua(0x49b3c9); mA.opacity = .62; const agua = malhaAgua(furo, mA); agua.position.y = Y - .12;
  // fechamento com portão. Do lado da casa, a guarda acompanha a rampa, por cima dela; a oeste, o gradil que já existe
  const c = 1.1, F = -5; guarda(g, [[-12.85, 120.63], [F, 120.63], [F, 123.55]], Y + .04, c); guarda(g, [[F, 124.55], [F, 125.1]], Y + .04, c); g.add(caixa(.05, c, .05, M.preto, F, Y + c / 2, 125.1));
  const lado = (a, b) => { const n = Math.round((b - a) / .11), y = x => naRampa(DESCE1, x); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; g.add(caixa(i % 12 ? .012 : .045, c, i % 12 ? .012 : .045, M.preto, x, y(x) + c / 2 + .02, 125.16)); } for (const [p, q] of [[a, -13.7], [-13.7, -6.5], [-6.5, -5.3], [-5.3, b]]) if (q > p) for (const h of [.08, c]) g.add(barra([p, y(p) + h, 125.16], [q, y(q) + h, 125.16], .045, M.preto)); }; lado(-15, 1.9);
  const pt = new T.Group(); for (const y of [.08, c - .05]) pt.add(barra([0, y, 0], [.95, y, 0], .04, M.preto)); for (let i = 0; i <= 8; i++) pt.add(caixa(i % 8 ? .018 : .05, c, i % 8 ? .018 : .05, M.preto, i * .119, c / 2, 0)); pt.position.set(F, Y + .06, 124.55); pt.rotation.y = -.55; g.add(pt);
  for (const z of [122.2, 123.4]) { const q = new T.Group(), enc = caixa(.6, .05, .7, mTabua, 0, .5, -.72); enc.rotation.x = .65; q.add(caixa(.6, .05, 1.35, mTabua, 0, .3, .28), enc); for (const s of [-1, 1]) for (const z of [-.3, .8]) q.add(caixa(.05, .3, .05, mTabua, s * .25, .15, z)); q.position.set(-13.35, Y + .02, z); q.rotation.y = Math.PI / 2; q.scale.setScalar(.85); g.add(q); }
  // da piscina para o caminho antigo: rampa em dois lances, com a volta no descanso
  rampa(g, DESCE2, 11.2, { lados: [1] }); rampa(g, DESCE3, 11.2, { lados: [1] }); g.add(laje([[-4.85, 120.75], [-3.6, 120.75], [-3.6, 123.35], [-4.85, 123.35]], 12.17, 1, mPiso)); guarda(g, [[-4.85, 120.72], [-3.6, 120.72]], 12.17, .92); guarda(g, [[-3.6, 120.75], [-1.6, 120.62]], 12.02, .86);
  // entre os dois lances e abaixo do terraço, canteiros baixos no lugar de muro alto
  muro(g, [[-3.5, 122.02], [1.2, 121.9], [4.7, 122.72]], x => x < 1 ? naRampa(DESCE3, Math.min(x, .8)) + .42 : 12.05, .16, mPedra, tampa); espalhar(g, [[1.4, 122.05], [4.6, 122.72], [4.6, 122.78], [1.4, 122.45]], 26, 77, { alto: .34, folha: .8, floridas: .4, flores, y: 11.98 });
  guarda(g, [[-4.8, 123.45], [3.5, 124]], Y + .04, .95);
  espalhar(g, [[-12.1, 119.75], [-5.8, 119.75], [-5.8, 120.45], [-12.5, 120.45]], 120, 33, { alto: .42, folha: .75, floridas: .4, flores });
  // embaixo fica o que já existe, limpo e restaurado: caminho de pedra e tijolo, mureta, parreira. O estrado sobe 35 cm para dar altura sobre a rampa
  caminhoVelho(g, true, true); parreira(g, .35, true); muretaDoCaminho(g, 1.9, 4.75, false);
  // pergolado sobre o terraço, nos dois pilares pretos que já estão de pé
  for (const z of [126.7, 124.2]) g.add(caixa(.13, 3.2, .13, M.preto, -.9, Y + 1.6, z), caixa(4.6, .16, .1, M.preto, 1, Y + 3.2, z)); for (let i = 0; i <= 11; i++) g.add(caixa(.06, .12, 3.5, mTabua, -1.2 + i * .4, Y + 3.33, 125.4));
  const me = OBJ.mesa(); me.position.set(4.1, Y + .02, 125); me.rotation.y = Math.PI / 2; me.scale.setScalar(.75); g.add(me);
  for (const [x, z] of [[-5.3, 119.9], [1.9, 122], [4.6, 122.6]]) { const b = altura(x, z); g.add(caixa(.08, .6, .08, M.preto, x, b + .3, z), caixa(.1, .1, .1, M.branco, x, b + .55, z)); }
  const s = fundir(g); s.add(agua); s.userData.agua = [agua]; return s;
}

export function criarEntreCasas(cena) { // cada versão é montada na primeira vez em que aparece, com o chão dela já no lugar
  const g = new T.Group(), prontas = {}; cena.add(g); g.add(permanente()); let versao = null;
  return { grupo: g, get versao() { return versao; }, get mudas() { return VERSOES[versao].mudas; }, get agua() { return prontas[versao]?.userData.agua ?? []; },
    mostrar(v) { versao = v; prontas[v] ??= g.add(v === 'hoje' ? comoHoje() : v === 'piscina' ? comPiscina() : semPiscina()).children.at(-1); for (const [k, q] of Object.entries(prontas)) q.visible = k === v; } };
}
