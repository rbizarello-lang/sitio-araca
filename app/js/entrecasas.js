// O espaço entre a casa e a casa antiga, em quatro versões: como está hoje, sem piscina, com piscina e com jacuzzi.
// "Hoje" foi lido nas fotos e vídeos de 25/12/2026 e é estimado. As propostas são sugestão, sem projeto.
import * as T from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { altura, aoLongo, comprimento, sorte, dentro, noPerfil, distSegmento } from './base.js';
import { reboco_velho, capim, folhas, intertravado, lajota, pedra, tijolo, tabuas, reboco } from './texturas.js';
import { M, PINTURA, parede, mat, rep, liso, caixa, malha, barra, OBJ } from './atual.js';
import { malhaAgua, materialAgua } from './terreno.js';

// Caminho antigo sob a parreira: reto, paralelo às casas, na mesma linha do beco e do portãozinho (dito pelo dono em 26/12/2026). 1,7 m de largura
const EIXO = 118.3, eixo = () => EIXO, MEIA = .85, LINHA = EIXO + MEIA + .11; // LINHA: a mureta, uma só do beco ao portãozinho
const plano = y => [[0, y]], ret = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// Com piscina: três níveis. Em cima a calçada da casa (13,95), no meio a piscina (12,75), embaixo o caminho antigo (11,35).
// Quem liga os três é a rampa em S já começada na obra: o piso curvo que sai da calçada e termina numa ponta quebrada (IMG_6641, IMG_6665).
// O S continua dali, no traçado que o dono confirmou e riscou na planta, e termina na soleira dos dois degraus velhos, que ficam. Pontos [x, z, y] do eixo do trecho novo.
const MEIO = 12.75, LR = 1.2;
const S_NOVO = [[-1.2, 124.5, 13.7], [-1.86, 123.95], [-2.75, 123.2], [-3.75, 122.5], [-4.55, 121.75], [-5, 120.85], [-5.05, 119.95], [-5.05, 119.3, 12.04]];
const PISCINA = { x0: -13.1, x1: -5.6, z0: 122.4, z1: 125.4, fundo: 1.3 };
const NIVEL = [[-12.9, 120.7], [-6, 120.7], [-5.72, 121.1], [-5.17, 122.16], [-4.45, 122.9], [-4.4, 123.4], [-4.4, 125.8], [-15, 125.8]];
// Concreto já executado do começo da rampa, igual em todas as versões. Lado oeste [x, z, y] medido na IMG_6641 cruzada com o vídeo IMG_6653, até a ponta quebrada; o resto do contorno não aparece nas fotos
const PRONTO = [[-3.51, 127.05, 13.95], [-3.45, 126.78, 13.95], [-3.25, 126.27, 13.94], [-3, 125.97, 13.93], [-2.61, 125.85, 13.92], [-2.3, 125.78, 13.9], [-2.05, 125.7, 13.88], [-1.88, 125.6, 13.86], [-1.76, 125.44, 13.85], [-1.68, 125.23, 13.84], [-1.68, 125.04, 13.82], [-1.81, 124.83, 13.79], [-2, 124.62, 13.74], [-2.22, 124.44, 13.7], [-2.24, 124.29, 13.65], [-2.18, 124.12, 13.6]];
const CURVO = [...PRONTO.map(([x, z]) => [x, z]), [-1.95, 123.88], [-1.3, 123.7], [-.3, 123.47], [.7, 123.47], [1.8, 123.7], [2.7, 124.3], [3.3, 124.6], [3.3, 127.05]];
const COTAS_CURVO = [...PRONTO, [-.7, 124.2, 13.6], [-1.3, 123.7, 13.55], [-.3, 123.47, 13.45], [-1, 126.6, 13.82], [1, 125.4, 13.3], [.7, 123.47, 13.2], [1.8, 123.7, 12.95], [3.3, 124.6, 12.85], [3.3, 127.05, 13.1], [1.2, 127.05, 13.5]];
const noCurvo = (x, z) => { let s = 0, p = 0; for (const [a, b, y] of COTAS_CURVO) { const w = 1 / ((x - a) ** 2 + (z - b) ** 2 + 1e-4) ** 1.5; s += w * y; p += w; } return s / p; };
const faixa = (x0, x1, z0, z1, y, y1 = y) => ({ pts: ret(x0, z0, x1, z1), perfil: [[z0, y - .05], [z1, y1 - .05]], borda: .04 });


// Com jacuzzi: desenho próprio, não é a piscina trocada. A jacuzzi fica no primeiro nível de quem sai da casa (pedidos do dono em 26/12/2026): um terraço rente
// à calçada, de borda reta, com o mesmo gradil da lateral da casa. A jacuzzi fica do lado da rampa, longe das folhas das árvores, e um pequeno orquidário do lado do gradil antigo.
// Dali desce um jardim suave até o gramado do meio. A rampa em S é a mesma da versão com piscina
const TERRACO = 13.92, JAC = { x: -6.5, z: 125.2, m: 1.08, alto: .45 }, ORQ = { x0: -13.2, x1: -10.2, z0: 123.95, z1: 126.05, h: 2.35 };
const BANCO = [[-14.82, 126.9], [-14.82, 125.2], [-14.03, 123.6], [-4.5, 123.6], [-4.15, 125.1], [-3.55, 125.85]];
const CHAO_T = [[-15, 127], [-15, 126.2], [-13.8, 123.95], [-4.85, 123.95], [-4.5, 125.3], [-3.8, 126.15], [-3.4, 126.25], [-3.45, 127]];
const BAIA = [
    { pts: [[-5.7, 119.4], [-4.4, 119.4], [-4.4, 120.9], [-3.8, 121.4], [-2.1, 122.2], [-1.5, 123], [-3.1, 122.9], [-4.7, 122.2], [-5.7, 121.1]], perfil: plano(11.6), borda: .05 }, { pts: [[-4.3, 123], [-3.4, 123.6], [-1.6, 125], [-2.2, 125.6], [-3.3, 125.8], [-4.3, 125.75]], perfil: [[123, 12.7], [124.4, 13.05], [125.8, 13.3]], borda: .3 }, { pts: [[-2.6, 122.5], [-.2, 122.7], [-.2, 123.8], [-1.5, 124.5], [-2.25, 124.1], [-2.6, 123.4]], perfil: plano(12.4), borda: .05 }]; // chão junto da rampa em S

// Ao lado da rampa a terra do jardim da jacuzzi sobe aos poucos, 50 cm por metro, a partir desta linha
const PE_JARDIM = [[-5.75, 121.9], [-5, 122.8], [-4.5, 123.5]], subida = (x, z) => 12.78 + .5 * Math.min(distSegmento(x, z, PE_JARDIM[0], PE_JARDIM[1]), distSegmento(x, z, PE_JARDIM[1], PE_JARDIM[2]));

// Sem piscina: um jardim em declive, da calçada até o gramado do meio, sem muro nem corte. A rampa em S é a mesma
const JARDIM = [[-13.9, 123], [-4.45, 123], [-4.3, 125.75], [-3.5, 126.25], [-3.45, 127], [-15, 127], [-15, 126], [-14.6, 124.75]];

// Proposta de plantio longe da rampa, igual nas três versões: [x, z, altura, raio, espécie do catálogo, giro]. Porte de árvore já formada
const PLANTIO = [
  ...[130.6, 133.1, 135.6, 138.1, 140.6].map((z, i) => [-17.9, z, 3 + (i % 3) * .2, 1.25, 'goiaba-serrana', i]), // quebra o sol da tarde na lateral da casa
  [-10.9, 143.1, 6, 2.2, 'cerejeira', 1], [-6.3, 143, 5.2, 2, 'guabiju', 3], // gramado da frente
  [20.8, 138.4, 5.4, 2.4, 'pata-de-vaca', 2], [21.6, 111.6, 10.5, 3.7, 'ipe-roxo', 1], [20.8, 103, 10, 3.2, 'caroba', 4], // flor ao longo do acesso, fora da linha dos fios
  [-30.4, 145.2, 9.5, 3.4, 'guabiroba', 2], [-41, 134.4, 10, 3.6, 'acoita-cavalo', 5], // sombra para as ovelhas
];
const oval = (x, z, a, b) => Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 6.2832; return [x + Math.cos(t) * a, z + Math.sin(t) * b * (1 + .18 * Math.sin(2 * t + 1))]; });
const CANTEIROS = { ilha: oval(-8.6, 143.1, 4, .95), casa: ret(-12.6, 138.85, -8.9, 139.6), porta: ret(-6.2, 138.85, -3.4, 139.6), gradil: ret(-16.25, 129.2, -15.5, 136.6) };

export const VERSOES = {
  hoje: { nome: 'Hoje', texto: 'Como está nas fotos de 25 de dezembro de 2026. Tamanhos e desníveis são estimados.', chao: [], mudas: [
    [-14.2, 123.6, 3.6, 1.9, 'bananeira', 1], [-13.4, 121.9, 3.2, 1.8, 'bananeira', 4], [-7.6, 120.3, 1.7, 1.5, 'arbusto', 2], [-10.8, 120.4, 1.3, 1, 'arbusto', 5], [-12.6, 124.8, 1.2, .8, 'arbusto', 3], [-1.4, 121.8, 1.6, .9, 'arbusto', 0], [-13.7, 125.6, 1.5, .9, 'arbusto', 1], [2.6, 123.2, 5, 2.6, 'butia-yatay', 1]] },
  proposta: { nome: 'Sem piscina', texto: 'Sugestão: jardim em declive suave, sem muro novo, da calçada da casa até um gramado com bancos à sombra de frutíferas nativas. A rampa em S é a mesma. Na frente, piso intertravado e pergolado de alumínio. Precisa de medição e projeto.', chao: [
    { pts: NIVEL, perfil: plano(MEIO), borda: .05 }, faixa(-12.3, -6.05, 119.4, 120.7, 12, 12.3), { pts: JARDIM, perfil: [[123, 12.78], [126.85, 13.9]], borda: .05 }, ...BAIA], mudas: [
    [-12.4, 124.6, 4.2, 1.6, 'jabuticabeira', 1], [-8.3, 125.0, 3.4, 1.4, 'araca', 3], [-12.3, 121.6, 3.2, 1.2, 'goiaba-serrana', 5], [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], ...PLANTIO, [2.6, 123.2, 5, 2.6, 'butia-yatay', 1], [-2.75, 124.85, 2.4, .9, 'pitangueira', 2]] },
  piscina: { nome: 'Com piscina', texto: 'Sugestão em três níveis: casa, piscina 1,2 m abaixo e casa antiga 1,4 m abaixo dela. A rampa em S já começada na obra continua até os dois degraus antigos, que ficam. Na frente, piso intertravado e pergolado de alumínio. Precisa de medição, projeto e sondagem do solo.', chao: [
    faixa(-15.1, -3.3, 126.4, 127, 13.55), faixa(-15.1, -3.3, 125.8, 126.4, 13.15), { pts: NIVEL, perfil: plano(MEIO - .06), borda: .05 }, faixa(-12.3, -6.05, 119.4, 120.7, 12, 12.3),
    ...BAIA, { pts: ret(PISCINA.x0 - .3, PISCINA.z0 - .3, PISCINA.x1 + .3, PISCINA.z1 + .3), perfil: plano(MEIO - 1.6), borda: .05 }], mudas: [
    [-14.6, 121.9, 3.2, 1.1, 'jabuticabeira', 1], [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], ...PLANTIO, [2.6, 123.2, 5, 2.6, 'butia-yatay', 1], [-2.75, 124.85, 2.4, .9, 'pitangueira', 2]] },
  jacuzzi: { nome: 'Com jacuzzi', texto: 'Sugestão: terraço rente à calçada da casa, com jacuzzi num deck de madeira, um pequeno orquidário e o mesmo gradil da lateral da casa. Dele desce um jardim suave até um gramado com o varal de roupa. A rampa em S é a mesma. Na frente, piso intertravado e pergolado de alumínio. Precisa de medição e projeto.', chao: [
    { pts: NIVEL, perfil: plano(MEIO), borda: .05 }, { pts: [[-13.3, 121.9], ...PE_JARDIM, [-4.3, 125.8], [-14.9, 125.8]], perfil: [[121.9, 12.78], [122.9, 13.3], [123.45, 13.52]], borda: .04, teto: subida }, faixa(-12.3, -6.05, 119.4, 120.7, 12, 12.3), ...BAIA,
    { pts: CHAO_T, perfil: plano(TERRACO), borda: .04 }, { pts: ret(JAC.x - JAC.m, JAC.z - JAC.m, JAC.x + JAC.m, JAC.z + JAC.m), perfil: plano(TERRACO - .75), borda: .05 }], mudas: [
    [-20.2, 124.2, 8.5, 2.9, 'ipe-amarelo', 1], ...PLANTIO, [2.6, 123.2, 5, 2.6, 'butia-yatay', 1], [-2.75, 124.85, 2.4, .9, 'pitangueira', 2], [-12.7, 121.6, 2.6, .9, 'araca', 3]] },
};
const noRet = (x, z, x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
export const aguaEm = (v, x, z) => v === 'piscina' ? noRet(x, z, PISCINA.x0, PISCINA.x1, PISCINA.z0, PISCINA.z1) : v === 'jacuzzi' && noRet(x, z, JAC.x - JAC.m, JAC.x + JAC.m, JAC.z - JAC.m, JAC.z + JAC.m);

// ---------- peças ----------
const mPedra = mat({ map: rep(pedra(), .5, .5) }), mGrama = mat({ color: 0x7d9a45, map: rep(capim(), 1, 1) }), mVelho = mat({ map: rep(pedra(), .35, .5), color: 0x9a8f7c }), mFerrugem = liso(0x5f3a30, { roughness: .7 });
const mLimo = mat({ map: rep(reboco_velho(), .45, .7), color: 0x9c8a76 }), mPiso = mat({ map: rep(lajota(true), .62, .62), roughness: .8 }), mLajota = mat({ map: rep(lajota(), 1, 1), roughness: .5 }), mAzul = liso(0x7fc7d6, { roughness: .35 }), mTabua = mat({ map: rep(tabuas(), .5, .5), color: 0xb98f63 });
const mFolha = mat({ map: folhas('arbusto'), alphaTest: .35, side: T.DoubleSide, color: 0x9ab865 }), mCapim = mat({ map: capim(), alphaTest: .4, side: T.DoubleSide, color: 0x9fb65c }), mParra = mat({ map: folhas('videira'), alphaTest: .4, side: T.DoubleSide, color: 0xb4d06f });
const petalas = {}, mPetala = c => petalas[c] ??= mat({ map: folhas('petalas'), alphaTest: .4, side: T.DoubleSide, color: c });
mGrama.map = null;
const mSeixo = liso(0x978d7e, { flatShading: true });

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
// Voluta em S entre duas barras (IMG_6642 e IMG_6656): enrola em cima junto de uma barra e embaixo junto da outra. Espelhada a cada vão, forma os corações
function voluta(g, a, b, y0, y1, vira) {
  const c = Math.hypot(b[0] - a[0], b[1] - a[1]), q = c * .25, p = [], meia = (cu, cy, s) => { for (let k = 0; k <= 7; k++) { const t = (-60 + k * 38) * Math.PI / 180, e = q * (.45 + .55 * k / 7); p.push([cu + s * Math.cos(t) * e, cy + s * Math.sin(t) * e]); } };
  meia(q, y1 - q, 1); const n = p.length; meia(c - q, y0 + q, -1); const pts = [...p.slice(0, n), ...p.slice(n).reverse()].map(([u, y]) => { const t = (vira ? c - u : u) / c; return new T.Vector3(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t); });
  g.add(malha(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 22, .006, 4), mFerrugem));
}
// Gradil antigo de ferro, com pontas de lança e volutas
function gradil(g, pts, pe, h = 1, passo = .15) {
  for (let s = 1; s < pts.length; s++) {
    const [a, b] = [pts[s - 1], pts[s]], c = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(c / passo), giro = -Math.atan2(b[1] - a[1], b[0] - a[0]), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i <= n; i++) { const [x, z] = P(i / n), y = pe(x, z), m = i % 12 === 0; g.add(caixa(m ? .05 : .016, h + (m ? .1 : 0), m ? .05 : .016, mFerrugem, x, y + h / 2, z)); if (!m) { const l = losango(x, y + h + .04, z); l.rotation.y = giro; g.add(l); } if (i < n) voluta(g, P(i / n), P((i + 1) / n), y + h * .56, y + h * .82, i % 2); }
    for (let k = 0; k < Math.ceil(c / 1.8); k++) { const q = Math.ceil(c / 1.8), p0 = P(k / q), p1 = P((k + 1) / q); for (const y of [.08, h * .52, h - .06]) g.add(barra([p0[0], pe(...p0) + y, p0[1]], [p1[0], pe(...p1) + y, p1[1]], .022, mFerrugem)); }
  }
}
// Mato, moitas e flores espalhados num polígono
function espalhar(g, pts, n, semente, { alto = .5, folha = .5, flores = null, floridas = .55, m1 = mFolha, y = null, fora = null } = {}) {
  const r = sorte(semente), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), a = [], b = [], f = new Map(), x0 = Math.min(...xs), z0 = Math.min(...zs), lx = Math.max(...xs) - x0, lz = Math.max(...zs) - z0;
  for (let i = 0, k = 0; i < n && k < n * 8; k++) {
    const x = x0 + r() * lx, z = z0 + r() * lz; if (!dentro(pts, x, z) || fora?.(x, z)) continue; i++; const h = alto * (.5 + r() * .9), l = h * (.9 + r() * .6), e = r() < folha ? a : b, yy = y ?? altura(x, z);
    for (let q = 0; q < 3; q++) e.push(new T.PlaneGeometry(l, h).translate(0, h * .46, 0).rotateX((r() - .5) * .5).rotateY(q * 1.05 + r()).translate(x, yy, z));
    if (flores && r() < floridas) { const c = flores[Math.floor(2 + 1.6 * Math.sin(x * 1.15 + semente) + 1.6 * Math.cos(z * 1.5 + x * .4) + 9 * flores.length) % flores.length]; if (!f.has(c)) f.set(c, []); for (let q = 0; q < 5; q++) { const e = .075 + r() * .05; f.get(c).push(new T.PlaneGeometry(e, e).rotateX(-.9 + (r() - .5) * .9).rotateY(r() * 6.28).translate(x + (r() - .5) * l * .8, yy + h * (.72 + r() * .3), z + (r() - .5) * l * .8)); } } // a cor muda por mancha, não de planta em planta
  }
  const cima = q => { const no = q.attributes.normal; for (let i = 0; i < no.count; i++) no.setXYZ(i, no.getX(i) * .3, .95, no.getZ(i) * .3); return q; };
  if (a.length) g.add(malha(cima(mergeGeometries(a)), m1)); if (b.length) g.add(malha(cima(mergeGeometries(b)), mCapim)); for (const [c, l] of f) g.add(malha(cima(mergeGeometries(l)), mPetala(c)));
}
const tubo = (x, y, z, r, h, m) => { const q = malha(new T.CylinderGeometry(r, r, h, 12), m); q.position.set(x, y + h / 2, z); return q; };

// ---------- o que existe em todas as versões ----------
// Lajes irregulares do beco, com plantas nas juntas
function pedrasDoBeco(g, de, ate) {
  const r = sorte(43); for (let x = de; x < ate; x += .62) { const z = 118.77, q = caixa(.5 + r() * .12, .05, .42 + r() * .14, r() < .6 ? M.cimento : liso(0xa5694f), x, altura(x, z) + .015, z + (r() - .5) * .14); q.rotation.y = (r() - .5) * .5; g.add(q); }
}
const mTijoloVelho = mat({ map: rep(tijolo(.35), .5, .5), color: 0xd9bf98 }), mLaje = liso(0x7f776c), mMusgo = liso(0x7c7a4c), mTerra = liso(0x96563a), mRustico = liso(0x8b7758), mBarro = mat({ map: rep(reboco(), .5, .5), color: 0xa27a62 }), mLajeV = mat({ map: rep(reboco(), .6, .6), color: 0xb98672 });
// Caminho antigo de pedra e tijolo sob a parreira, com musgo (IMG_6653, 9 a 11 s)
function caminhoVelho(g, limpo = false) {
  const r = sorte(47), y = (x, z) => altura(x, z), P = (x, l) => [x, eixo(x) + l];
  g.add(tapete([P(-5.7, -MEIA), P(5, -MEIA), P(5, MEIA), P(-5.7, MEIA)], limpo ? mat({ map: rep(tijolo(.35), .5, .5), color: 0xffd9bd }) : mTijoloVelho, { dy: .05 }));
  for (let x = -5.5; x < -2.3; x += .56) for (const l of [-.55, 0, .55]) { const z = eixo(x) + l + (r() - .5) * .08, q = caixa(.54 + r() * .02, .05, .53 + r() * .03, mLajeV, x + (r() - .5) * .1, y(x, z) + .05, z); q.rotation.y = (r() - .5) * .05; g.add(q); }
  if (limpo) return; for (let i = 0; i < 130; i++) { const x = -5.5 + r() * 10.3, q = malha(new T.CircleGeometry(.03 + r() * .07, 7).rotateX(-Math.PI / 2), r() < .75 ? mMusgo : mTerra), z = eixo(x) + (r() - .5) * 1.6; q.scale.x = 1.7; q.position.set(x, y(x, z) + .082, z); g.add(q); }
  espalhar(g, [P(-5.6, -1.5), P(4.6, -1.5), P(4.6, -.75), P(-5.6, -.75)], 170, 49, { alto: .16, folha: .7 }); espalhar(g, [P(-5.6, .55), P(4.6, .55), P(4.6, MEIA), P(-5.6, MEIA)], 60, 50, { alto: .13, folha: .8 });
}
// Mureta do lado da casa, que baixa de 0,65 m para 0,3 m até o portãozinho, com tijolos soltos por cima (IMG_6653 e IMG_6665)
function muretaDoCaminho(g, de, ate = 4.75, solta = true) {
  const r = sorte(53), h = x => .65 - (x + 5.6) / 10.4 * .35, z = () => LINHA; muro(g, [[de, z(de)], [ate, z(ate)]], x => 11.35 + h(x), .22, mBarro);
  for (let x = de + .14; x < ate; x += .27) { if (r() < .1) continue; const q = caixa(.24, .09, .2, solta && r() < .25 ? mLaje : liso([0xb0654a, 0xa8765a, 0x94573f][x * 7 & 1]), x, 11.4 + h(x) + .035, z(x) + (solta ? (r() - .5) * .07 : 0)); q.rotation.y = (solta ? (r() - .5) * .35 : 0); g.add(q); }
}
// Os dois degraus velhos e a soleira, no fim da linha do beco: ficam em "Hoje" e na proposta com piscina
function degraus(g) {
  const q = new T.Group(), T0 = [[.62, 0, 1.12, .22], [.17, .1, 1.05, .45]]; for (const [z, x, w, y] of T0) q.add(caixa(w, .1, .46, mLajeV, x, y - .05, -z), caixa(w - .08, y, .4, mVelho, x, y / 2 - .06, -z)); q.add(caixa(1.15, .07, .75, mLajeV, .1, .645, .5)); q.add(caixa(1.2, .72, .22, mBarro, .02, .26, .2)); for (let i = 0; i < 5; i++) q.add(caixa(.2, .09, .12, liso([0xb0654a, 0xa8765a][i % 2]), -.36 + i * .23, .62, .08)); q.position.set(-5, 11.35, LINHA - .1); g.add(q);
}
// Parreira de esteios roliços com pé de cimento
function parreira(g) {
  const r = sorte(41), px = [-3.2, -.65, 1.9, 4.5], pz = () => 117, Y = 13.62, L = 2.6, esteio = mat({ map: rep(tabuas(), .3, .3), color: 0xffe9b8 });
  for (const x of px) for (const l of [0, L]) { const z = pz(x) + l, b = altura(x, z); g.add(tubo(x, b - .2, z, .08, Y - b + .2, esteio), tubo(x, b - .1, z, .13, .28, M.branco)); }
  const rolo = (a, b, e) => { const q = malha(new T.CylinderGeometry(e, e, Math.hypot(b[0] - a[0], b[2] - a[2]), 8).rotateZ(Math.PI / 2), esteio); q.position.set((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2); q.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); g.add(q); };
  for (const l of [0, .65, 1.3, 1.95, L]) rolo([-4.35, Y + .06, pz(-4.35) + l], [4.85, Y + .06, pz(4.85) + l], l % L ? .03 : .065); for (const x of px) rolo([x, Y - .04, pz(x) - .25], [x, Y - .04, pz(x) + L + .25], .07);
  const parra = []; for (let i = 0; i < 700; i++) { const x = -4.5 + r() * 9.35, z = pz(x) + r() * (L + .4) - .2, t = .32 + r() * .28, cai = r() < .2 ? r() * .6 : 0; parra.push(new T.PlaneGeometry(t, t).rotateX(-1.2 + (r() - .5) * 1.4).rotateY(r() * 6.28).translate(x, Y + .12 + r() * .28 - cai, z)); } const no = mergeGeometries(parra), nn = no.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, nn.getX(i) * .4, .9, nn.getZ(i) * .4); g.add(malha(no, mParra));
  for (const [x, l] of [[-3.05, 2.7], [-.35, .05], [2.2, .05]]) { const z = pz(x) + l, b = altura(x, z), p = [[x, b, z], [x + .16, b + .7, z + .1], [x - .05, b + 1.4, z + .02], [x + .22, Y, z + .2]]; for (let i = 1; i < 4; i++) g.add(barra(p[i - 1], p[i], .05, liso(0x54412f))); } // troncos torcidos
  const uva = [liso(0x4d2c58, { roughness: .45 }), liso(0x86994a, { roughness: .45 })], bagas = [[], []]; for (let i = 0; i < 16; i++) { const x = -4.1 + i * .55 + r() * .3, z = pz(x) + .3 + r() * 2, y = Y - .06 - r() * .06; for (let k = 0; k < 20; k++) { const h = k / 20, e = .055 * (1 - h * .8), a = k * 2.4; bagas[i % 3 ? 0 : 1].push(new T.SphereGeometry(.0165, 7, 5).translate(x + Math.cos(a) * e, y - h * .19, z + Math.sin(a) * e)); } } bagas.forEach((l, i) => g.add(malha(mergeGeometries(l), uva[i]))); // cachos
}
// Folhagem de folhas largas e prateadas (maranta) e touceiras de dracena, do lado de cima da mureta
function folhagens(g, pts, n, semente) {
  const r = sorte(semente), prata = [], verde = [], xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  for (let i = 0, k = 0; i < n && k < n * 9; k++) { const x = Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + r() * (Math.max(...zs) - Math.min(...zs)); if (!dentro(pts, x, z)) continue; i++; const b = altura(x, z), dr = r() < .3;
    for (let q = 0; q < (dr ? 16 : 7); q++) { const a = r() * 6.28, c = dr ? .75 + r() * .4 : .34 + r() * .14, f = new T.CircleGeometry(.5, 14).scale(dr ? .09 : .36 * c / .4, c, 1).translate(0, c * .5, 0).rotateX(dr ? .35 + r() * .5 : .75 + r() * .45).rotateY(a).translate(x + Math.sin(a) * .06, b + (dr ? .15 + r() * .5 : .12 + r() * .4), z + Math.cos(a) * .06); (dr ? verde : prata).push(f); } }
  if (prata.length) g.add(malha(mergeGeometries(prata), liso(0x8fae92, { side: T.DoubleSide, roughness: .6 }))); if (verde.length) g.add(malha(mergeGeometries(verde), liso(0x476f35, { side: T.DoubleSide, roughness: .6 })));
}
// reta e paralela à parede da casa, como disse o dono e mostram os vídeos IMG_6605 e IMG_6643; só dobra depois do canto dos fundos, rumo ao anexo antigo
const CERCA_X = -15.1, MURETA_O = [[CERCA_X, 132.4], [CERCA_X, 126], [-14.85, 124.75], [-12.2, 119.5]], FRENTE_O = [[CERCA_X, 137], [CERCA_X, 133.85]];
function permanente() {
  const g = new T.Group(), r = sorte(41);
  // mureta de baixo e beco de pedra na frente do anexo antigo
  muro(g, [[-12.2, LINHA], [-5.6, LINHA]], () => 12.02, .24, mVelho, mat({ map: rep(tijolo(), .6, .1), color: 0xb9a893 }));
  pedrasDoBeco(g, -12, -5.7);
  // mureta oeste com gradil, da quebra perto dos ciprestes até o canto do anexo antigo
  const topoO = (x, z) => z > 126.9 ? 14.18 + (z - 127) * .012 : 12.35 + (z - 119.5) * .244; for (const l of [MURETA_O, FRENTE_O]) { muro(g, l, topoO, .2, mLimo, mLimo); gradil(g, l, (x, z) => topoO(x, z) + .05); }
  // portão de ferro cinza entre o pilar velho e o trecho da frente
  { const fe = liso(0x6d7476), y = altura(CERCA_X, 133.3) + .06; for (const z of [132.84, 133.76]) g.add(caixa(.05, 1.65, .05, fe, CERCA_X, y + .82, z)); for (const h of [.08, .85, 1.6]) g.add(caixa(.035, .035, .92, fe, CERCA_X, y + h, 133.3)); for (let i = 1; i < 9; i++) g.add(caixa(.014, 1.55, .014, fe, CERCA_X, y + .82, 132.84 + i * .102)); }
  g.add(caixa(.36, 1.5, .42, mLimo, CERCA_X, 14.1, 132.56));
  // portãozinho de ferro com volutas, pilar antigo e mureta clara até o anexo novo
  const X = 5, z0 = EIXO - .5, z1 = EIXO + .5, y = altura(X, EIXO); for (const z of [z0, z1]) g.add(caixa(.06, 2.1, .06, mFerrugem, X, y + 1, z)); for (const h of [.06, .82, 1.72]) g.add(barra([X, y + h, z0], [X, y + h, z1], .035, mFerrugem));
  for (let i = 1; i < 8; i++) { const z = z0 + (z1 - z0) * i / 8; g.add(caixa(.016, 1.75, .016, mFerrugem, X, y + .9, z)); const l = losango(X, y + 1.83, z, .045); l.rotation.y = Math.PI / 2; g.add(l); } for (let i = 0; i < 8; i++) voluta(g, [X, z0 + (z1 - z0) * i / 8], [X, z0 + (z1 - z0) * (i + 1) / 8], y + 1.14, y + 1.5, i % 2); for (let i = 0; i < 11; i++) { const z = z0 + (z1 - z0) * (i + .5) / 11; g.add(caixa(.012, .8, .012, mFerrugem, X, y + .42, z)); const l = losango(X, y + .88, z, .03); l.rotation.y = Math.PI / 2; g.add(l); }
  // ao norte do portãozinho: pilar rosado em degrau e muro velho escuro com plantas; ao sul: a mureta clara do anexo novo; soleira de tijolo
  const rosa = mat({ map: rep(reboco(), .4, .8), color: 0xc48f86 }); g.add(caixa(.42, 1.75, .5, rosa, X, y + .6, z0 - .3), caixa(.36, 1.35, .5, rosa, X, y + .4, z0 - .75), caixa(.3, 1.5, .6, mVelho, X, y + .45, z0 - 1.25), caixa(.36, .07, .65, M.cimento, X, y + 1.23, z0 - 1.25));
  g.add(parede([[z1 + .05, y - .3], [124.15, y - .3], [124.15, y + 1.65], [122.65, y + 1.15], [z1 + .05, y + 1.05]], [], PINTURA, 'z', X, .22), caixa(.5, 1.05, 1.1, PINTURA, X + .3, y + .3, z1 + .6)); for (let i = 0; i < 9; i++) g.add(caixa(.24, .07, .1, liso(0xa8614a), X + .12, y + .03, z0 + .06 + i * .11));
  espalhar(g, ret(4.1, 119.5, 4.8, 121.8), 26, 57, { alto: .8, folha: .9 });
  const vaso = (x, z, e) => { const q = malha(new T.CylinderGeometry(.24, .16, .42, 14), liso(0x9c5637)); q.scale.setScalar(e); q.position.set(x, altura(x, z) + .21 * e, z); g.add(q); }; vaso(4.4, 117.1, .8);
  // moitas ao lado da passagem de brita
  espalhar(g, [[5.4, 116], [5.4, 117.3], [6.3, 117.9], [7.3, 119.2], [8.2, 119], [7, 116]], 80, 52, { alto: .95, folha: .85 });
  // terreirinho de cimento vermelho entre a casinha, os degraus da varanda e o caminho
  g.add(tapete([[-6.45, 116.75], [-4.95, 116.75], [-4.9, 118.2], [-5.4, 118.35], [-6.45, 118.35]], liso(0xa05c48), { dy: .05 }));
  espalhar(g, [[-3.2, 116.7], [2.6, 116.7], [2.6, 117.35], [-3.2, 117.35]], 70, 59, { alto: .5, folha: .75 }); // samambaias ao pé da mureta da varanda
  // arbusto grande de folha fina na quina da casinha, junto do beco
  espalhar(g, [[-7.5, 119.6], [-6.7, 119.6], [-6.7, 120], [-7.5, 120.1]], 14, 61, { alto: .8, folha: .3 });
  // pitaias em mourões velhos com anel de concreto
  for (const [x, z] of [[-20.4, 132.2], [-20.5, 129], [-20.6, 125.8]]) { const b = altura(x, z), an = OBJ.anel(); an.scale.setScalar(1.45); an.position.set(x, b, z); g.add(an, tubo(x, b - .3, z, .13, 1.95, liso(0x7d7468))); for (let i = 0; i < 9; i++) { const a = r() * 6.28, h = .5 + r() * 1.1; g.add(barra([x + Math.cos(a) * .13, b + h, z + Math.sin(a) * .13], [x + Math.cos(a) * (.3 + r() * .3), b + h + .45 * (r() - .2), z + Math.sin(a) * (.3 + r() * .3)], .05, liso(0xb4c84a), .03)); } }
  return fundir(g);
}

// O começo da rampa em S: encosta na calçada quase no mesmo nível e desce em curva até a ponta, com a laje reta ao lado (IMG_6641, IMG_6653, IMG_6665)
function pisoCurvo(g, conc) {
  g.add(laje([[-3, 126.8], [3.3, 126.8], [3.3, 128.2], [-3, 128.2]], 14.03, 1.2, conc)); // laje no nível da calçada
  const inclinar = (q, dy) => { const a = q.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, dy(a.getY(i)) + noCurvo(a.getX(i), a.getZ(i))); q.geometry.computeVertexNormals(); g.add(q); };
  inclinar(laje(CURVO, 0, .9, conc), y => y - .04); inclinar(tapete(CURVO, conc), () => 0);
}

// ---------- hoje ----------
function comoHoje() {
  const g = new T.Group(), conc = mat({ color: 0xc9b292, map: null });
  caminhoVelho(g); muretaDoCaminho(g, -4.4); parreira(g);
  // dois degraus velhos de laje avermelhada e a soleira de tijolo, na altura do topo da mureta (IMG_6665, 2 a 4 s)
  degraus(g);
  espalhar(g, [[-4.4, 119.3], [-4.1, 119.4], [-4.3, 120], [-4.6, 119.9]], 9, 73, { alto: .2, folha: .8 });
  // trilha de terra, que sobe da abertura da mureta até o piso curvo
  const tri = [[-5.05, 119.6], [-5, 120.6], [-4.4, 121.5], [-3.2, 122.4], [-2.1, 123.1], [-1.5, 123.75]]; for (let i = 0; i < 5; i++) { const [a, b] = [tri[i], tri[i + 1]], n = k => { const p = tri[Math.max(0, k - 1)], q = tri[Math.min(5, k + 1)], c = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / c * .36, (q[0] - p[0]) / c * .36]; }, [u, v] = [n(i), n(i + 1)]; g.add(tapete([[a[0] - u[0], a[1] - u[1]], [b[0] - v[0], b[1] - v[1]], [b[0] + v[0], b[1] + v[1]], [a[0] + u[0], a[1] + u[1]]], mTerra, { dy: .05 })); }
  folhagens(g, [[-3.6, 119.5], [4.4, 119.5], [4.4, 121.2], [-2.6, 120.9]], 52, 67); espalhar(g, [[-4.1, 120.3], [-2.6, 121], [4.4, 121.3], [3.2, 124], [-.4, 123.1], [-3.3, 121.8]], 170, 81, { alto: .42, folha: .35 });
  espalhar(g, [[-8.8, 121.2], [-5.7, 121], [-5.4, 122.6], [-8.8, 122.8]], 26, 79, { alto: .3, folha: .9 }); // horta rala, com a terra vermelha à vista
  // cavaletes com varas e tábuas, grade enferrujada, restos encostados na quina do beco
  const cav = (x, z, c, giro, m) => { const q = new T.Group(), b = altura(x, z); for (const s of [-1, 1]) for (const l of [-.3, .3]) q.add(barra([s * c * .4, 0, l], [s * c * .4, .82, l * .3], .06, M.viga)); for (let i = 0; i < 5; i++) q.add(caixa(c + (i % 3) * .2, .04, .06 + (i % 2) * .08, m, 0, .86 + (i % 2) * .05, -.2 + i * .1)); q.position.set(x, b, z); q.rotation.y = giro; g.add(q); }; cav(-1.95, 117.05, 1.8, 0, mTabua); cav(1.2, 117, 2.3, -.05, mRustico);
  { const q = new T.Group(); for (let i = 0; i < 9; i++) q.add(caixa(.018, 1.1, .018, mFerrugem, -.4 + i * .1, .55, 0), caixa(.82, .018, .018, mFerrugem, 0, .08 + i * .12, 0)); q.position.set(3, altura(3, 117.2), 117.2); q.rotation.set(-.35, -.9, 0); g.add(q); }
  for (const [x, l, m] of [[-6.75, .22, mTabua], [-7.05, .16, M.viga], [-7.5, .26, mRustico]]) g.add(barra([x, 11.2, 118.9], [x - .1, 12.95, 118.5], .04, m, l)); g.add(tubo(-6.15, 11.8, 119.5, .06, 1.2, M.viga), caixa(.16, .9, .05, liso(0x4d6650), -5.85, 12.4, 119.4));
  const cavalete = (x, z, giro) => { const q = new T.Group(); for (const s of [-1, 1]) { for (const l of [-1, 1]) q.add(barra([s * .5, 0, l * .38], [s * .5, 1, l * .06], .13, mRustico, .04)); q.add(caixa(.05, .1, .7, mTabua, s * .5, .16, 0)); } q.add(caixa(1.25, .14, .05, mRustico, 0, .98, .06), caixa(1.1, .1, .04, mTabua, 0, .42, .25), caixa(1.1, .1, .04, mTabua, 0, .16, -.34)); q.position.set(x, altura(x, z) - .03, z); q.rotation.y = giro; g.add(q); }; cavalete(-5.7, 122.1, .5); cavalete(-1.2, 122.7, -.5); // cavaletes dos dois lados da trilha
  { const q = malha(new T.CylinderGeometry(.17, .17, .5, 14, 1, true), liso(0x8a5a50, { side: T.DoubleSide })); q.rotation.set(Math.PI / 2, 0, .3); q.position.set(-3.7, altura(-3.7, 126) + .14, 126); g.add(q); } // manilha na beira da calçada
  { const x = .9, z = 123.2, b = altura(x, z), q = malha(new T.CylinderGeometry(.3, .2, .5, 14), liso(0x9c5637)); q.position.set(x, b + .4, z); g.add(q, caixa(.4, .16, .4, M.cimento, x, b + .08, z)); } // vaso de barro
  pisoCurvo(g, conc);
  for (const [x, z, y, h] of [[-1, 126.6, 13.75, 3.25], [-.7, 124.2, 13.5, 2.6]]) g.add(caixa(.13, h, .13, M.preto, x, y + h / 2, z), caixa(.17, .5, .17, M.branco, x, y + h - .1, z)); // pilares da futura varanda
  g.add(tubo(-.2, 11.9, 123.5, .09, 5.2, liso(0x7a6350))); const me = OBJ.mesa(); me.position.set(.9, noCurvo(.9, 125.4) + .02, 125.4); me.rotation.y = .3; g.add(me);
  // varal: dois postes em T e os arames
  const V = [[-10.2, 126.1], [-4.3, 125.9]]; for (const [x, z] of V) { const b = altura(x, z); g.add(tubo(x, b - .3, z, .06, 2.1, M.viga), caixa(.07, .07, 1.1, M.viga, x, b + 1.6, z)); } for (const d of [-.45, 0, .45]) g.add(barra([V[0][0], altura(...V[0]) + 1.62, V[0][1] + d], [V[1][0], altura(...V[1]) + 1.62, V[1][1] + d], .012, M.branco));
  // canteiros tomados de mato, capim-preto na beira da calçada, restos de tijolo
  const area = [[-15, 126.3], [-12.1, 119.5], [-5.75, 119.5], [-5.6, 120.6], [-4, 121.9], [-1.9, 123.4], [-2.3, 125], [-3.4, 125.8], [-3.6, 126.4]];
  espalhar(g, area, 620, 5, { alto: .52, folha: .72, floridas: .09, flores: [0xf4f0e6, 0xf4f0e6, 0xf4f0e6, 0xd8452f, 0xe9d25a], fora: (x, z) => z < 123.9 && Math.abs(x + 5 - Math.max(0, z - 120.6) * 1.15) < .6 || (x + 7) ** 2 / 4 + (z - 121.9) ** 2 < 1 }); espalhar(g, [[-13.8, 126.35], [-3.6, 126.35], [-3.6, 126.95], [-13.8, 126.95]], 130, 8, { alto: .34, folha: 0 });
  const r = sorte(23); for (let i = 0; i < 26; i++) { const x = -11 + r() * 9.5, z = 120.2 + r() * 4, q = caixa(.24, .06, .12, liso([0xb5613d, 0xa9a49b, 0x8a6a4a][i % 3]), x, altura(x, z) + .03, z); q.rotation.set(r() * .5, r() * 6, r() * .4); g.add(q); } g.add(barra([-9.4, 12.9, 122.8], [-6.2, 13.05, 123], .1, liso(0x9b9080)));
  return fundir(g);
}

// ---------- propostas ----------
// Frente da casa: piso intertravado no lugar da brita e pergolado de alumínio (pedido do dono em 26/12/2026). Tamanho, cor e posição são sugestão
const FRENTE = [[-2.9, 138.7], [8.9, 138.7], [9.4, 137.95], [11.2, 139.2], [12, 141.8], [11.9, 146.7], [7.6, 146.3], [3.4, 145.4], [-2.9, 144.7]];
const PERGOLA = { x0: -2.4, x1: 2.4, z0: 138.9, z1: 141.5, y: 16.75 }; // paralelo à casa e fora da frente da garagem, a pedido do dono
function frente(g) {
  const alu = liso(0x4a4d50, { roughness: .38, metalness: .55 }), { x0, x1, z0, z1, y } = PERGOLA, guia = [...FRENTE, FRENTE[0]];
  g.add(tapete(FRENTE, mat({ map: intertravado(), roughness: .85 }), { dy: .07, esc: .8 }));
  for (let i = 1; i < guia.length; i++) { const p = emPassos([guia[i - 1], guia[i]], .8); for (let k = 1; k < p.length; k++) g.add(barra([p[k - 1][0], altura(...p[k - 1]) + .05, p[k - 1][1]], [p[k][0], altura(...p[k]) + .05, p[k][1]], .1, M.cimento)); } // guia de concreto
  for (const x of [x0, x1]) for (const z of [z0, z1]) { const b = altura(x, z); g.add(caixa(.12, y - b + .1, .12, alu, x, (y + b - .1) / 2, z), caixa(.24, .03, .24, alu, x, b + .09, z)); }
  for (const z of [z0, z1]) g.add(caixa(x1 - x0 + .12, .2, .08, alu, (x0 + x1) / 2, y, z)); for (const x of [x0, (x0 + x1) / 2, x1]) g.add(caixa(.08, .2, z1 - z0 + .12, alu, x, y, (z0 + z1) / 2));
  const n = Math.round((z1 - z0) / .24); for (let i = 1; i < n; i++) { const q = caixa(x1 - x0, .15, .035, alu, (x0 + x1) / 2, y + .02, z0 + (z1 - z0) * i / n); q.rotation.x = .5; g.add(q); } // lâminas inclinadas
  canteirosNativos(g);
}
function canteirosNativos(g) { // espécies de sol e de meia-sombra do livro da Embrapa sobre ornamentais do Pampa; as cores seguem as flores delas
  const terra = liso(0x59402e), pedra = liso(0x978d7e, { flatShading: true }), r = sorte(29), C = CANTEIROS;
  for (const pts of Object.values(C)) { g.add(tapete(pts, terra, { dy: .05 })); const p = emPassos([...pts, pts[0]], .34); for (const [x, z] of p) { const q = malha(new T.DodecahedronGeometry(.1 + r() * .035, 0).scale(1.3, .8, 1), pedra); q.position.set(x, altura(x, z) + .06, z); q.rotation.y = r() * 6; g.add(q); } }
  espalhar(g, C.ilha, 380, 81, { alto: .22, folha: .9, floridas: .5, flores: [0x6f78c8, 0xf0c53a, 0xf0c53a] }); for (const [q, n, k] of [[C.casa, 75, 82], [C.porta, 56, 84]]) espalhar(g, q, n, k, { alto: .42, folha: .7, floridas: .55, flores: [0xf4f0e6, 0xb48fd0, 0xe0673a] }); espalhar(g, C.gradil, 120, 83, { alto: .3, folha: .85, floridas: .55, flores: [0xf0c53a, 0xf4f0e6] });
}
function semPiscina() {
  const g = new T.Group(), r = sorte(47), copa = [[-12.4, 124.6], [-8.3, 125], [-12.3, 121.6]]; comRampa(g);
  const verde = liso(0x6f7f3a), grama = [[-12.75, 120.95], [-6.05, 120.95], [-5.6, 121.6], [-5.1, 122.4], [-4.6, 123], [-4.4, 125.7], [-3.6, 126.3], [-3.55, 127], [-14.9, 127], [-14.85, 125.9], [-14.4, 124.6]];
  g.add(tapete(grama, verde, { dy: .015 })); for (const [k, a, b] of [[41, -14.9, -11.4], [42, -11.4, -8], [43, -8, -3.6]]) espalhar(g, ret(a, 120.95, b, 126.95), 900, k, { alto: .075, folha: 0, fora: (x, z) => !dentro(grama, x, z) });
  // duas faixas de plantas seguem a curva de nível, seguras por uma fileira baixa de pedras do lugar
  const onda = (z, k) => x => z + .16 * Math.sin(x * .8 + k);
  for (const [f, x0, x1, k, flores] of [[onda(124, 0), -13.9, -4.9, 51, [0xf4f0e6, 0x8b5fb0]], [onda(125.95, 1.6), -14.5, -4.3, 52, [0xe98bb0, 0xf0c53a]]]) {
    for (let x = x0; x < x1; x += .3 + r() * .08) { const z = f(x) - .06, q = malha(new T.DodecahedronGeometry(.15 + r() * .06, 0).scale(1.25, .8, .95), mSeixo); q.position.set(x, altura(x, z) + .05, z); q.rotation.y = r() * 6; g.add(q); }
    const xs = Array.from({ length: 13 }, (_, i) => x0 + (x1 - x0) * i / 12); espalhar(g, [...xs.map(x => [x, f(x) + .12]), ...xs.reverse().map(x => [x, f(x) + .62])], 125, k, { alto: .34, folha: .8, floridas: .5, flores });
  }
  // pé das árvores com cobertura de folhas e roda de pedras
  for (const [x, z] of copa) { g.add(tapete(Array.from({ length: 16 }, (_, i) => [x + Math.cos(i / 16 * 6.283) * .5, z + Math.sin(i / 16 * 6.283) * .5]), liso(0x5b4532), { dy: .035 })); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, u = x + Math.cos(a) * .55, w = z + Math.sin(a) * .55, q = malha(new T.DodecahedronGeometry(.1 + r() * .03, 0).scale(1.2, .8, 1), mSeixo); q.position.set(u, altura(u, w) + .04, w); q.rotation.y = a; g.add(q); } }
  // passos de pedra da rampa até a roda de bancos, no plano
  for (let i = 0; i < 4; i++) { const x = -6.15 - i * .56, z = 121.95, q = OBJ.lajota(); q.position.set(x, MEIO, z); g.add(q); }
  const C = [-9.3, 122], roda = Array.from({ length: 28 }, (_, i) => [C[0] + Math.cos(i / 28 * 6.283) * 1.35, C[1] + Math.sin(i / 28 * 6.283) * .98]); g.add(laje(roda, MEIO + .05, .12, mPiso));
  for (const [x, z, a] of [[-9.3, 122.72, Math.PI], [-10.45, 121.75, Math.PI / 2]]) { const b = OBJ.banco(); b.position.set(x, MEIO + .05, z); b.rotation.y = a; g.add(b); }
  g.add(tubo(-9.15, MEIO + .05, 121.75, .05, .42, M.viga), tubo(-9.15, MEIO + .45, 121.75, .32, .05, mTabua)); // mesinha
  espalhar(g, [[-12.6, 120.85], [-6.3, 120.85], [-6.6, 121.1], [-12.7, 121.1]], 80, 66, { alto: .3, folha: .8, floridas: .5, flores: FLORES, y: MEIO });
  for (const [x, z] of [[-6.3, 122.4], [-11.2, 122.7], [-10.4, 126.6], [-5.4, 125.2]]) { const y = altura(x, z); g.add(caixa(.07, .5, .07, M.preto, x, y + .25, z), caixa(.09, .09, .09, M.branco, x, y + .5, z)); } // luz baixa
  return fundir(g);
}
// Rampa curva de concreto: passa pelos pontos do eixo, com corpo cheio até a base e guia baixa nas bordas
function eixoCurvo(pts, n = 72) {
  const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), p = c.getSpacedPoints(n), t = p.map((_, i) => c.getTangentAt(i / n));
  const marcas = pts.filter(q => q.length > 2).map(q => { let m = 0, d = 9; p.forEach((v, i) => { const e = Math.hypot(v.x - q[0], v.z - q[1]); if (e < d) { d = e; m = i; } }); return [m, q[2]]; });
  return p.map((v, i) => ({ x: v.x, z: v.z, y: noPerfil(marcas, i), nx: -t[i].z, nz: t[i].x }));
}
function fita(g, e, larg, base, m, lado, guia) {
  const pos = [], par = [], quad = (l, a, b, c, d) => l.push(...a, ...b, ...c, ...c, ...b, ...d), P = (q, l, y) => [q.x + q.nx * l, y, q.z + q.nz * l], h = larg / 2;
  for (let i = 1; i < e.length; i++) { const [a, b] = [e[i - 1], e[i]]; quad(pos, P(a, -h, a.y), P(a, h, a.y), P(b, -h, b.y), P(b, h, b.y)); quad(par, P(a, h, a.y), P(a, h, base), P(b, h, b.y), P(b, h, base)); quad(par, P(a, -h, base), P(a, -h, a.y), P(b, -h, base), P(b, -h, b.y)); }
  const mesh = (l, mt) => { const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(l, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(Array.from({ length: l.length / 3 }, (_, i) => [l[i * 3] + l[i * 3 + 2], l[i * 3 + 1]]).flat(), 2)); o.computeVertexNormals(); g.add(malha(o, mt)); };
  mesh(pos, m); mesh(par, lado); for (const l of [-1, 1]) for (let i = 1; i < e.length; i++) { const [a, b] = [e[i - 1], e[i]]; if (guia(a, l)) g.add(barra(P(a, l * (h - .04), a.y + .03), P(b, l * (h - .04), b.y + .03), .08, M.cimento)); }
}
const FLORES = [0xe98bb0, 0xf4f0e6, 0x8b5fb0, 0xf0c53a];
// O que as três propostas têm em comum: a rampa em S, a mureta de baixo, o caminho antigo restaurado, a parreira e o pergolado do piso curvo
function comRampa(g) {
  const Y = MEIO, flores = FLORES, tampa = M.cimento, conc = mat({ color: 0xd3c2a8, map: null });
  // a rampa em S: o trecho que já existe, limpo, e a continuação até o caminho antigo
  pisoCurvo(g, conc); const S = eixoCurvo(S_NOVO); fita(g, S, LR, 11.1, conc, mPedra, (q, l) => q.x < -2.3 && !(q.x < -3.9 && q.z > 121.4 && dentro([[-9, 121.5], [-4.3, 121.5], [-4.3, 123.5], [-9, 123.5]], q.x + q.nx * l, q.z + q.nz * l))); degraus(g);
  // sem grade, a pedido do dono (26/12/2026): só uma mureta de 45 cm na borda de baixo, onde há desnível
  muro(g, [[-12.85, 120.7], [-6, 120.7], [-5.72, 121.1], [-5.48, 121.56]], () => Y + .43, .2, mPedra, tampa);
  // canteiros: talude até o muro do beco, a baía do S e a encosta entre a rampa e a mureta do caminho, com o butiá no lugar
  espalhar(g, [[-12, 119.45], [-6, 119.45], [-6.1, 120.55], [-12.4, 120.55]], 130, 33, { alto: .42, folha: .75, floridas: .4, flores }); espalhar(g, [[-4.3, 123.3], [-3.3, 123.8], [-2.5, 124.5], [-2, 125.1], [-2.3, 125.6], [-3.3, 125.8], [-4.3, 125.75]], 70, 71, { alto: .4, folha: .75, floridas: .4, flores });
  espalhar(g, [[-4.25, 119.5], [4.5, 119.5], [4.5, 122.6], [3.2, 124.2], [-.4, 123.2], [-1, 122.5], [-3.7, 121.2], [-4.25, 120.6]], 260, 75, { alto: .4, folha: .75, floridas: .35, flores }); folhagens(g, [[-3.4, 119.6], [4.4, 119.6], [4.4, 121.4], [-1, 121.6], [-3.4, 120.8]], 46, 67);
  // embaixo fica o que já existe, limpo e restaurado: caminho de pedra e tijolo, mureta e parreira
  caminhoVelho(g, true); parreira(g); muretaDoCaminho(g, -4.4, 4.75, false);
  // pergolado sobre o piso que já existe, nos dois pilares pretos que já estão de pé
  for (const [x, z, y] of [[-1, 126.6, 13.75], [-.7, 124.2, 13.5]]) g.add(caixa(.13, 16.2 - y, .13, M.preto, x, (16.2 + y) / 2, z), caixa(4.6, .16, .1, M.preto, 1, 16.2, z)); for (let i = 0; i <= 11; i++) g.add(caixa(.06, .12, 3.5, mTabua, -1.2 + i * .4, 16.33, 125.4));
  const me = OBJ.mesa(); me.position.set(1.7, noCurvo(1.7, 125.3) + .02, 125.3); me.rotation.y = .1; g.add(me);
  for (const [x, z] of [[-4.2, 119.7], [-3.4, 121.2], [4.2, 119.7]]) { const b = altura(x, z); g.add(caixa(.08, .6, .08, M.preto, x, b + .3, z), caixa(.1, .1, .1, M.branco, x, b + .55, z)); }
  frente(g);
}
function comPiscina() {
  const g = new T.Group(), P = PISCINA, Y = MEIO, furo = ret(P.x0, P.z0, P.x1, P.z1), flores = FLORES, tampa = M.cimento; comRampa(g);
  // da casa para a piscina: três muretas de 40 cm com canteiros, sem muro alto
  for (const [z, y] of [[126.95, 13.93], [126.4, 13.57], [125.8, 13.17]]) muro(g, [[-14.98, z], [-3.3, z]], () => y, .2, mPedra, tampa);
  for (const [z0, z1, y, k] of [[126.5, 126.85, 13.5, 0], [125.9, 126.3, 13.1, 1]]) espalhar(g, ret(-14.85, z0, -3.4, z1), 104, 61 + k, { alto: .34, folha: .8, floridas: .45, flores, y });
  // nível da piscina
  g.add(laje(NIVEL, Y + .02, .14, mPiso, furo));
  const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, lx = P.x1 - P.x0, lz = P.z1 - P.z0, yf = Y - P.fundo; g.add(caixa(lx + .3, .1, lz + .3, mAzul, cx, yf - .05, cz)); for (const s of [-1, 1]) g.add(caixa(lx + .3, P.fundo, .15, mAzul, cx, Y - P.fundo / 2, cz + s * (lz / 2 + .075)), caixa(.15, P.fundo, lz, mAzul, cx + s * (lx / 2 + .075), Y - P.fundo / 2, cz), caixa(lx + .6, .06, .3, tampa, cx, Y + .05, cz + s * (lz / 2 + .15)), caixa(.3, .06, lz, tampa, cx + s * (lx / 2 + .15), Y + .05, cz));
  for (let i = 0; i < 4; i++) g.add(caixa(.34, .28 * (4 - i), 1.3, mAzul, P.x1 - .17 - i * .34, yf + .14 * (4 - i), P.z1 - .75));
  const mA = materialAgua(0x49b3c9); mA.opacity = .62; const agua = malhaAgua(furo, mA); agua.position.y = Y - .12;
  for (const x of [-11.3, -9.1]) { const q = new T.Group(), enc = caixa(.6, .05, .7, mTabua, 0, .5, -.72); enc.rotation.x = .65; q.add(caixa(.6, .05, 1.35, mTabua, 0, .3, .28), enc); for (const s of [-1, 1]) for (const z of [-.3, .8]) q.add(caixa(.05, .3, .05, mTabua, s * .25, .15, z)); q.position.set(x, Y + .02, 121.45); q.rotation.y = -Math.PI / 2; g.add(q); }
  const om = malha(new T.ConeGeometry(1.1, .36, 8, 1, true), liso(0xf1ead9, { side: T.DoubleSide })); om.position.set(-10.2, Y + 2.3, 121.5); g.add(om, tubo(-10.2, Y, 121.5, .03, 2.35, M.viga));
  // chuveiro na ponta da casa antiga, vasos com capim, toalhas, luz baixa e a tampa da casa de máquinas enterrada
  g.add(caixa(.9, .05, .9, mTabua, -12.3, Y + .04, 121.3), caixa(.1, 2.2, .1, mTabua, -12.65, Y + 1.1, 121.3), barra([-12.65, Y + 2.1, 121.3], [-12.25, Y + 2.1, 121.3], .03, M.preto), malha(new T.CylinderGeometry(.1, .1, .03, 14).translate(-12.25, Y + 2.07, 121.3), M.preto));
  for (const [x, z] of [[-5.15, 124.9], [-5.15, 123.7], [-13.75, 125.3]]) { g.add(malha(new T.CylinderGeometry(.24, .17, .46, 16).translate(x, Y + .25, z), liso(0x9a5a3c))); espalhar(g, ret(x - .16, z - .16, x + .16, z + .16), 9, Math.round(-x * 10 + z), { alto: .5, folha: .3, y: Y + .44 }); }
  for (const [x, c] of [[-11.45, 0xf4f0e6], [-9.25, 0x9cc3cf]]) g.add(caixa(.5, .025, .62, liso(c), x, Y + .36, 121.45));
  for (const [x, z] of [[-6.1, 121], [-8.2, 120.95], [-12.4, 120.95], [-5, 125.5]]) g.add(caixa(.07, .5, .07, M.preto, x, Y + .27, z), caixa(.09, .09, .09, M.branco, x, Y + .52, z));
  g.add(caixa(.8, .03, .8, liso(0x6d7072), -14.05, Y + .04, 124.2)); g.add(caixa(.16, .02, .03, M.preto, -14.05, Y + .06, 123.95));
  const s = fundir(g); s.add(agua); s.userData.agua = [agua]; return s;
}
// Pequeno orquidário aberto: quatro pés de metal grafite, cobertura de ripas que dá meia-sombra, bancada em três degraus, vasos pendurados e um tronco com epífitas
function orquidario(g, Y) {
  const { x0, x1, z0, z1, h } = ORQ, r = sorte(97), alu = liso(0x4a4d50, { roughness: .4, metalness: .5 }), barro = liso(0xa8593c), folha = liso(0x5d8a3c, { side: T.DoubleSide, roughness: .55 }), haste = liso(0x6f7f3a), xaxim = liso(0x4f3b2b), miolo = liso(0xe8b93a);
  const petala = [0xb56fc0, 0xf3ecf2, 0xe58fb8, 0xf2c62e, 0x8d3f9a].map(c => liso(c, { side: T.DoubleSide, roughness: .6 })), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  g.add(tapete(ret(x0, z0, x1, z1), mat({ map: rep(tijolo(.35), .5, .5), color: 0xffd9bd }), { y: Y + .035 }));
  for (const x of [x0 + .06, x1 - .06]) for (const z of [z0 + .06, z1 - .06]) g.add(caixa(.08, h, .08, alu, x, Y + h / 2, z)); for (const z of [z0 + .06, z1 - .06]) g.add(caixa(x1 - x0 + .2, .12, .06, alu, cx, Y + h, z));
  for (let x = x0 - .05; x <= x1 + .06; x += .125) g.add(caixa(.065, .03, z1 - z0 + .35, mTabua, x, Y + h + .08, cz)); // ripas a cada 12 cm
  const orquidea = (x, y, z, { cor, t = 1, vaso = true }) => {
    const o = new T.Group(); if (vaso) { const v = malha(new T.CylinderGeometry(.085, .06, .13, 12), barro); v.position.y = .065; o.add(v); } const b = vaso ? .12 : 0;
    for (let i = 0; i < 6; i++) { const f = malha(new T.CircleGeometry(.5, 8).scale(.065, .3, 1).translate(0, .13, 0).rotateX(.35 + r() * .6).rotateY(i * 1.05 + r() * .5), folha); f.position.y = b; o.add(f); }
    for (let k = 0; k < 2; k++) { const a = r() * 6.28, dx = Math.cos(a), dz = Math.sin(a), P = [[0, b, 0], [dx * .05, b + .2, dz * .05], [dx * .13, b + .34, dz * .13], [dx * .25, b + .38, dz * .25]]; for (let i = 1; i < 4; i++) o.add(barra(P[i - 1], P[i], .01, haste)); 
      for (let i = 0; i < 4; i++) { const u = .35 + i * .2, w = new T.Group(); for (let q = 0; q < 5; q++) w.add(malha(new T.CircleGeometry(.5, 7).scale(q % 2 ? .042 : .034, .07, 1).translate(0, .036, 0).rotateZ(q * 1.2566), petala[cor])); const c = malha(new T.SphereGeometry(.013, 6, 4), miolo); c.position.z = .008; w.add(c); w.position.set(dx * u * .25, b + .2 + Math.min(u, .75) * .24, dz * u * .25); w.rotation.set(-.15, r() * 1.2 - .6 + (i % 2) * Math.PI * .15, 0); o.add(w); } }
    o.position.set(x, y, z); o.scale.setScalar(t); g.add(o); };
  // bancada em três degraus do lado do vale
  for (let k = 0; k < 3; k++) { const z = z0 + .24 + k * .27, y = .95 - k * .28; for (let i = 0; i < 3; i++) g.add(caixa(x1 - x0 - .5, .03, .07, mTabua, cx, Y + y, z - .08 + i * .08)); for (const x of [x0 + .35, cx, x1 - .35]) g.add(caixa(.05, y, .05, alu, x, Y + y / 2, z)); for (let i = 0; i < 7; i++) orquidea(x0 + .45 + i * .35 + (k % 2) * .08, Y + y + .015, z, { cor: (i * 2 + k) % 5, t: 1 + r() * .25 }); }
  // vasos pendurados nas ripas, junto da frente
  for (let i = 0; i < 5; i++) { const x = x0 + .45 + i * .52, y = Y + 1.62 + (i % 2) * .16; g.add(barra([x, y + .1, z1 - .3], [x, Y + h + .06, z1 - .3], .008, alu)); const c = malha(new T.CylinderGeometry(.11, .07, .1, 10), xaxim); c.position.set(x, y + .04, z1 - .3); g.add(c); orquidea(x, y + .08, z1 - .3, { cor: (i + 3) % 5, t: 1.05, vaso: false }); }
  // tronco com epífitas do lado do gradil antigo, com samambaias ao pé
  const tx = x0 + .4, tz = z1 - .55; g.add(tubo(tx, Y, tz, .11, 1.75, xaxim)); for (let i = 0; i < 5; i++) { const a = -1 + i * .75, y = Y + .5 + i * .26; orquidea(tx + Math.cos(a) * .13, y, tz + Math.sin(a) * .13, { cor: i % 5, t: .85, vaso: false }); }
  espalhar(g, ret(x0 + .12, z1 - .95, x0 + .75, z1 - .15), 12, 99, { alto: .28, folha: .7, y: Y + .03 });
}
function comJacuzzi() {
  const g = new T.Group(), Y = TERRACO, J = JAC, r = sorte(91), z1 = 126.8; comRampa(g);
  // mureta de 43 cm na borda reta do terraço e, sobre ela, o gradil de ferro igual ao da lateral da casa, com 1 m
  const topo = () => Y + .43; muro(g, BANCO, topo, .3, mPedra, M.cimento); gradil(g, BANCO, () => Y + .48, 1, .11); // barras a cada 11 cm, mais juntas que no antigo, por causa da queda
  const piso = [...BANCO, [-3.25, 126.27], [-3.45, 127.05], [-14.95, 127.05]], buraco = ret(J.x - J.m, J.z - J.m, J.x + J.m, J.z + J.m);
  g.add(tapete(piso, liso(0x6f7f3a), { y: Y + .012, furo: buraco })); for (const [k, a, b] of [[71, -15.2, -12], [72, -12, -9.1]]) espalhar(g, ret(Math.max(a, -14.85), 123.85, b, 126.95), 480, k, { alto: .075, folha: 0, y: Y, fora: (x, z) => noRet(x, z, ORQ.x0, ORQ.x1, ORQ.z0, ORQ.z1) || x < -11.6 - (z - 119.5) * .507 });
  // jardim em declive entre o terraço e o gramado do meio: moitas junto da mureta, forrações floridas embaixo
  espalhar(g, [[-13.9, 123.4], [-13.4, 122.5], [-5, 122.5], [-4.75, 123.4]], 150, 62, { alto: .4, folha: .85, floridas: .35, flores: [0xf4f0e6, 0x8b5fb0] }); espalhar(g, [[-13.4, 122.5], [-13.1, 121.95], [-5.7, 121.95], [-5.3, 122.5]], 150, 61, { alto: .24, folha: .8, floridas: .6, flores: FLORES });
  for (let i = 0; i < 9; i++) { const x = -13 + i * .9 + r() * .4, z = 122.1 + r() * 1; const q = malha(new T.DodecahedronGeometry(.15 + r() * .14, 0).scale(1.3, .75, 1), mVelho); q.position.set(x, altura(x, z) + .04, z); q.rotation.y = r() * 6; g.add(q); }
  // gramado do meio: entrada pela rampa, passos de pedra e o varal de roupa
  for (let i = 0; i < 6; i++) { const x = -5.5 - i * .6, z = 121.95 - Math.min(i, 2) * .1, q = OBJ.lajota(); q.position.set(x, altura(x, z) + .025, z); g.add(q); }
  { const V = [[-11.9, 121.4], [-7.2, 121.4]], y = MEIO + 1.75, cores = [0xf4f0e6, 0x9cc3cf, 0xf4f0e6, 0xd98f6c, 0x6f8fae, 0xf0dca0, 0xf4f0e6]; for (const [x, z] of V) g.add(tubo(x, MEIO - .3, z, .05, 2.1, M.viga), caixa(.07, .07, 1, M.viga, x, y, z)); for (const d of [-.42, 0, .42]) g.add(barra([V[0][0], y + .04, V[0][1] + d], [V[1][0], y + .04, V[1][1] + d], .012, M.branco));
    cores.forEach((c, i) => { const l = i % 3 ? .42 : .85, h = i % 3 ? .55 : 1.05, q = caixa(l, h, .015, liso(c), -11.4 + i * .62, y + .03 - h / 2, 121.4 + [-.42, 0, .42][i % 3]); q.rotation.x = .04 * (i % 2 ? 1 : -1); g.add(q); }); }
  espalhar(g, [[-12.6, 120.85], [-6.3, 120.85], [-6.6, 121.1], [-12.7, 121.1]], 80, 66, { alto: .3, folha: .8, floridas: .5, flores: FLORES, y: MEIO });
  // deck de réguas rente à calçada, com o recorte da jacuzzi; a leste acompanha a mureta
  const x0 = -8.95, aba = J.m + .02; for (let z = 123.85; z < z1; z += .15) { const x1 = z < 125.1 ? -4.7 + (z - 123.6) * .233 : Math.min(-3.75, -4.35 + (z - 125.1) * .8), tab = (a, b) => g.add(caixa(b - a, .06, .144, mTabua, (a + b) / 2, Y + .03, z)); if (Math.abs(z - J.z) < aba) { tab(x0, J.x - aba); tab(J.x + aba, x1); } else tab(x0, x1); } g.add(caixa(.05, .1, 3, mTabua, x0 - .02, Y + .02, 125.3));
  // jacuzzi de cantos redondos, 45 cm acima do deck: dá para sentar na borda e passar as pernas
  const forma = m => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, c = Math.cos(a), k = Math.sin(a), e = 2 / 5; return [J.x + Math.sign(c) * Math.abs(c) ** e * m, J.z + Math.sign(k) * Math.abs(k) ** e * m]; });
  const branco = liso(0xf3f2ee, { roughness: .25 }), casco = liso(0xcfe6ea, { roughness: .3 }), dentroJ = forma(J.m - .2);
  g.add(laje(ret(J.x - J.m - .12, J.z - J.m - .12, J.x + J.m + .12, J.z + J.m + .12), Y + .062, .05, mTabua, forma(J.m - .06)), laje(forma(J.m), Y + J.alto - .05, J.alto + .1, mTabua, forma(J.m - .06)), laje(forma(J.m + .03), Y + J.alto, .06, branco, dentroJ), laje(forma(J.m - .07), Y + J.alto - .05, .95, casco, dentroJ), laje(forma(J.m - .1), Y - .45, .08, casco), laje(forma(J.m - .15), Y, .45, casco, forma(J.m - .56)));
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = caixa(.3, .06, .11, liso(0x3f4a50), J.x + sx * .75, Y + J.alto + .02, J.z + sz * .75); q.rotation.y = sx * sz * Math.PI / 4; g.add(q); } // encostos de cabeça
  for (let i = 0; i < 150; i++) { const [cx, cz] = [[.42, .35], [-.4, .42], [.38, -.42], [-.42, -.36]][i % 4], a = r() * 6.28, d = r() * .3, q = malha(new T.SphereGeometry(.008 + r() * .016, 8, 4).scale(1, .4, 1), branco); q.position.set(J.x + cx + Math.cos(a) * d, Y + J.alto - .13, J.z + cz + Math.sin(a) * d); g.add(q); } // borbulhas
  g.add(caixa(.36, .2, .95, mTabua, J.x - J.m - .22, Y + .16, J.z)); // degrau para entrar na água
  const mA = materialAgua(0x49b3c9); mA.opacity = .6; const agua = malhaAgua(dentroJ, mA); agua.position.y = Y + J.alto - .13;
  // painel de ripas do lado da casa antiga, com cabide para toalhas
  for (const x of [-8.6, -7.1, -5.6]) g.add(caixa(.09, 1.85, .09, M.preto, x, Y + .92, 123.82)); for (let i = 0; i < 11; i++) g.add(caixa(3.1, .1, .03, mTabua, -7.1, Y + .2 + i * .16, 123.87)); g.add(caixa(.5, .7, .04, branco, -8, Y + 1.3, 123.93), caixa(.4, .62, .04, liso(0x9cc3cf), -7.4, Y + 1.32, 123.93));
  orquidario(g, Y);
  for (const [x, z] of [[-10.2, 126.55], [-9.65, 126.55]]) { const q = OBJ.lajota(); q.position.set(x + .4, Y + .02, z - 1.4); g.add(q); }
  for (const [x, z, y] of [[-9.2, 123.95, Y], [-9.3, 126.7, Y], [-5.9, 121.35, MEIO], [-12, 121, MEIO]]) g.add(caixa(.07, .5, .07, M.preto, x, y + .25, z), caixa(.09, .09, .09, M.branco, x, y + .5, z)); // luz baixa
  const s = fundir(g); s.add(agua); s.userData.agua = [agua]; return s;
}

export function criarEntreCasas(cena) { // cada versão é montada na primeira vez em que aparece, com o chão dela já no lugar
  const g = new T.Group(), prontas = {}; cena.add(g); g.add(permanente()); let versao = null;
  return { grupo: g, get versao() { return versao; }, get mudas() { return VERSOES[versao].mudas; }, get agua() { return prontas[versao]?.userData.agua ?? []; },
    mostrar(v) { versao = v; prontas[v] ??= g.add(v === 'hoje' ? comoHoje() : v === 'piscina' ? comPiscina() : v === 'jacuzzi' ? comJacuzzi() : semPiscina()).children.at(-1); for (const [k, q] of Object.entries(prontas)) q.visible = k === v; } };
}

// Para a planta cotada (ferramentas/planta-cotada.mjs), que desenha com os mesmos números da maquete
export const DESENHO = { PRONTO, CURVO, S_NOVO, LR, TERRACO, MEIO, JAC, ORQ, BANCO, NIVEL, LINHA, EIXO, MEIA, MURETA_O, noCurvo, eixoCurvo, PLANTIO, CANTEIROS, FRENTE, PERGOLA };
