// O sítio como aparece nas fotos de 24/12/2026: construções próprias, muros, cercas e material de obra.
// Eixos da planta: x para a direita, z para a estrada. Medidas lidas a olho, todas estimadas.
import * as T from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { sitio, altura, aoLongo, comprimento, sorte } from './base.js';
import { reboco_velho, descascada, telha, zinco, lajota, tabuas, tabuasVelhas, reboco, tijolo, pedra, cascalho, folhas, arame, tijoloObra, respingo, veio } from './texturas.js';

export const mat = o => new T.MeshStandardMaterial({ roughness: .9, envMapIntensity: .55, ...o });
export const rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
export const liso = (cor, o = {}) => mat({ color: cor, ...o });
export const M = {
  viga: liso(0x6b4a33), roxo: liso(0x7a5038), escuro: liso(0x15130f), preto: liso(0x24262a, { roughness: .5 }), branco: liso(0xe9ecee), cimento: liso(0xa9a49b), piso: liso(0xa9705a),
  porta: liso(0x5b3b26), cinza: liso(0x625a51), ferro: liso(0x6d6660, { roughness: .6 }), concreto: liso(0xaaa399), terra: mat({ map: rep(cascalho(), 6, 4), color: 0xf0784a }), brita: mat({ map: rep(cascalho(), 9, 5) }), feno: liso(0xb79a55),
  vidro: liso(0x2f3b42, { roughness: .1, envMapIntensity: 1.7 }), tela: liso(0xe4dac4, { side: T.DoubleSide, roughness: .75 }), filo: liso(0xd8cfba, { side: T.DoubleSide, transparent: true, opacity: .42, depthWrite: false }),
  barrado: liso(0x5b4038), aqua: mat({ color: 0xa3c9bd, map: null }), vinho: liso(0x7d3a34), tubo: liso(0x77756c, { roughness: .6, metalness: .3 }), muro: mat({ map: rep(cascalho(), .3, .3), color: 0x8a7d6c }),
  folha: liso(0x4f7a34), copa: liso(0x3c5c2c),
};
export const PINTURA = liso(0xcbd7dd, { roughness: .8 }); // azul-acinzentado claro das fotos IMG_6654 a 6656; a mesma na casa, a pedido do dono em 25/12/2026
export const caixa = (w, h, d, m, x = 0, y = 0, z = 0) => { const a = new T.Mesh(new T.BoxGeometry(w, h, d), m); a.position.set(x, y, z); a.castShadow = a.receiveShadow = true; return a; };
export const malha = (g, m) => { const a = new T.Mesh(g, m); a.castShadow = a.receiveShadow = true; return a; };
// barra entre dois pontos
export function barra(a, b, e, m, e2 = e) { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), o = caixa(e, v.length(), e2, m); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return o; }
// parede plana com vãos. O desenho fica em (u, y) e a espessura em z; eixo 'x' ou 'z' diz para onde u corre.
export function parede(forma, vaos, m, eixo, em, esp = .16) {
  const s = new T.Shape(forma.map(p => new T.Vector2(...p))); for (const v of vaos) s.holes.push(new T.Path(v.map(p => new T.Vector2(...p))));
  const g = new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }).translate(0, 0, -esp / 2); if (eixo === 'z') g.rotateY(-Math.PI / 2);
  const o = malha(g, m); eixo === 'z' ? o.position.x = em : o.position.z = em; return o;
}
export const vao = (u, y, w, h) => [[u - w / 2, y], [u + w / 2, y], [u + w / 2, y + h], [u - w / 2, y + h]];
// água de telhado: do alto (z0, y0) à beira (z1, y1), correndo em x
export function agua(x0, x1, z0, y0, z1, y1, t, passo, cor = 0xffffff) {
  const c = Math.hypot(z1 - z0, y1 - y0), m = mat({ map: rep(t, (x1 - x0) / passo, c / passo), color: cor }), o = malha(new T.BoxGeometry(x1 - x0, .09, c), m);
  o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.rotation.x = Math.atan2(-(y1 - y0), z1 - z0); return o;
}
// Janela sobre a parede: moldura, folhas de correr, peitoril e, se pedir, grade de ferro saliente. eixo: para onde a parede corre; pos: face da parede; s: lado de fora
export function esquadria(g, eixo, pos, s, c, y, l, al, { grade = 0, vaos = [.5], vidro = [0, 1], cor = M.preto, folga = .19 } = {}) {
  const ge = [], bloco = (u, v, n, ul, vl, nl) => (eixo === 'x' ? new T.BoxGeometry(ul, vl, nl).translate(u, v, pos + s * n) : new T.BoxGeometry(nl, vl, ul).translate(pos + s * n, v, u)), e = .06;
  for (const q of [-1, 1]) ge.push(bloco(c + q * (l - e) / 2, y, .02, e, al, .1), bloco(c, y + q * (al - e) / 2, .02, l, e, .1));
  for (const v of vaos) ge.push(bloco(c - l / 2 + l * v, y, .03, e, al, .07)); ge.push(bloco(c, y - al / 2 - .02, .05, l + .1, .04, .16));
  g.add(malha(bloco(c, y, -.02, l - .04, al - .04, .06), M.escuro), malha(bloco(c - l / 2 + l * (vidro[0] + vidro[1]) / 2, y, .02, l * (vidro[1] - vidro[0]) - .04, al - .1, .03), M.vidro));
  if (grade) { const gl = l + folga * 2, ga = al + folga * 1.4, n = Math.round(gl / .125); for (let i = 0; i <= n; i++) ge.push(bloco(c - gl / 2 + gl * i / n, y, grade, .014, ga, .014));
    for (const v of [-.5, -.42, .42, .5]) ge.push(bloco(c, y + ga * v, grade, gl, .022, .02)); for (const q of [-1, 1]) for (const v of [-.42, .42]) ge.push(bloco(c + q * gl * .5, y + ga * v, grade / 2, .02, .02, grade)); }
  g.add(malha(mergeGeometries(ge), cor));
}
// Tábua de beiral com a borda de baixo recortada em ondas, de a até b
function lambrequim(a, b, h, m) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a)), c = v.length(), n = Math.max(1, Math.round(c / .22)), f = new T.Shape(); f.moveTo(0, h); f.lineTo(0, 0); for (let i = 0; i < n; i++) f.quadraticCurveTo(c * (i + .5) / n, -.07, c * (i + 1) / n, 0); f.lineTo(c, h);
  const o = malha(new T.ExtrudeGeometry(f, { depth: .035, bevelEnabled: false, curveSegments: 4 }), m); o.position.set(...a); v.normalize(); const lado = new T.Vector3(-v.z, 0, v.x).normalize(); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v, new T.Vector3().crossVectors(lado, v), lado)); return o;
}
// Manchas de respingo e limo no pé da parede
const mancha = (l, alto) => mat({ map: rep(respingo(), Math.max(1, l / 3), 1), transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const pe = (g, eixo, pos, s, c, y, l, alto) => { const q = new T.PlaneGeometry(l, alto); if (eixo === 'x') { if (s < 0) q.rotateY(Math.PI); } else q.rotateY(s * Math.PI / 2); const o = new T.Mesh(q, mancha(l, alto)); o.position.set(eixo === 'x' ? c : pos + s * .012, y + alto / 2, eixo === 'x' ? pos + s * .012 : c); o.receiveShadow = true; g.add(o); };
const cano = (x, z, y) => caixa(.11, y, .11, M.branco, x, y / 2, z);

// Parede de tábuas em pé, uma a uma, cada qual com largura, cor, prumo e pé próprios. eixo: para onde a parede corre; baixo e alto devolvem a altura em u.
// tons(u, y) escolhe a paleta; furos cortam a tábua em pedaços: { u0, u1, y0(u), y1(u) }
const CINZAS = [0x6f6f70, 0x7d7c7a, 0x62625f, 0x8a8781, 0x757069], PELADAS = [0xb3a898, 0xa39382, 0xc9c1b4, 0x8f7663, 0x9a9890], ROXAS = [0x84614c, 0xa08a70, 0x775444, 0xab9a80, 0x8d6c55], ESCURAS = [0x59595a, 0x66645f, 0x4f4e4d, 0x6e6a63];
let mTabuado; const cc = new T.Color();
function tabuado(g, eixo, pos, u0, u1, baixo, alto, { tons = () => CINZAS, furos = [], semente = 3, esp = .03, larg = .2 } = {}) {
  const r = sorte(semente), P = [], C = [], U = []; mTabuado ??= mat({ map: veio(), vertexColors: true, roughness: .95, side: T.DoubleSide });
  const cortes = [u0]; while (cortes.at(-1) < u1 - larg * .6) cortes.push(Math.min(u1, cortes.at(-1) + larg * (.72 + r() * .6))); cortes[cortes.length - 1] = u1;
  for (const f of furos) for (const x of [f.u0, f.u1]) if (x > u0 && x < u1 && !cortes.some(c => Math.abs(c - x) < 1e-6)) cortes.push(x); cortes.sort((a, b) => a - b);
  const quad = (a, b, c, d, k, v) => { for (const q of [a, b, c, a, c, d]) { P.push(...(eixo === 'x' ? [q[0], q[1], pos + q[2]] : [pos + q[2], q[1], q[0]])); C.push(k.r, k.g, k.b); U.push(v + (q[0] - a[0]) * 1.4 + (q[2] - a[2]) * 1.4, q[1] * .45 + v * 3); } };
  for (let i = 1; i < cortes.length; i++) {
    const a = cortes[i - 1], b = cortes[i], m = (a + b) / 2; if (b - a < .02) continue; const f = .004 + r() * .006, n = (r() - .5) * .022, furo = furos.find(q => m > q.u0 && m < q.u1), v = r() * 9, clar = .84 + r() * .3;
    const peca = (y0a, y0b, y1a, y1b) => { if (Math.max(y1a - y0a, y1b - y0b) < .03) return; const l = tons(m, (y0a + y1a) / 2); cc.set(l[r() * l.length | 0]).multiplyScalar(clar); const A = a + f, B = b - f, e = esp / 2;
      for (const q of [n + e, n - e]) quad([A, y0a, q], [B, y0b, q], [B, y1b, q], [A, y1a, q], cc, v); quad([A, y0a, n - e], [A, y0a, n + e], [A, y1a, n + e], [A, y1a, n - e], cc, v); quad([B, y0b, n - e], [B, y0b, n + e], [B, y1b, n + e], [B, y1b, n - e], cc, v); quad([A, y0a, n - e], [B, y0b, n - e], [B, y0b, n + e], [A, y0a, n + e], cc, v); };
    const pe = baixo(m) + r() * .05; if (furo) { peca(pe, pe, Math.max(pe, furo.y0(a)), Math.max(pe, furo.y0(b))); peca(furo.y1(a), furo.y1(b), alto(a), alto(b)); } else peca(pe, pe, alto(a), alto(b));
  }
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(C, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); ge.computeVertexNormals(); const o = malha(ge, mTabuado); g.add(o); return o;
}

export const MODELOS = {
  // Galpão de tábuas, cumeeira em x, aberto nas duas pontas com portão de cantos chanfrados
  galpaoGrande({ w, d, h }) {
    const g = new T.Group(), a = w / 2, b = d / 2, topo = h + 2.7, mt = mat({ map: rep(tabuasVelhas(), .2, .16), side: T.DoubleSide }), fibro = zinco([190, 180, 162]);
    const empena = [[-b, 0], [b, 0], [b, h], [0, topo], [-b, h]], vz = .1, L2 = 2.85, alt = 3.85, porta = [[vz - L2, .02], [vz + L2, .02], [vz + L2, alt - .9], [vz + L2 - .9, alt], [vz - L2 + .9, alt], [vz - L2, alt - .9]];
    // empena do acesso como na IMG_6622: tábuas cinza nas pontas, descascadas sobre a portinhola, avermelhadas ao lado do portão e uma mistura por cima dele
    const cume = z => topo - Math.abs(z) * (topo - h) / b, tijB = .5, boca = { u0: vz - L2, u1: vz + L2, y0: () => 0, y1: z => alt - Math.max(0, .9 - Math.min(z - vz + L2, vz + L2 - z)) }, P0 = b - 3.75, P1 = b - 1.8, py0 = 1.32, py1 = 2.78, folhaP = { u0: P0, u1: P1, y0: () => py0, y1: () => py1 };
    tabuado(g, 'z', a, -b, b, z => z > vz + L2 ? tijB : .02, cume, { semente: 31, furos: [boca, folhaP], tons: (z, y) => z > P1 ? ESCURAS : z > P0 ? (y > py1 ? PELADAS : CINZAS) : z > vz + L2 ? ROXAS : z > vz - L2 ? [...PELADAS, ...CINZAS, ROXAS[1], ROXAS[4]] : ESCURAS });
    tabuado(g, 'z', -a, -b, b, () => .02, cume, { semente: 37, furos: [boca], tons: z => Math.abs(z - vz) < L2 ? PELADAS : CINZAS });
    for (const s of [-1, 1]) tabuado(g, 'x', s * b, -a, a, () => .45, () => h + .08, { semente: 40 + s, furos: s > 0 ? [{ u0: 2.85, u1: 4.15, y0: () => 1.1, y1: () => 2.3 }] : [], tons: x => (Math.sin(x * 1.7 + s) > .55 ? PELADAS : CINZAS) });
    g.add(caixa(.12, .14, L2 * 2 - 1.7, liso(0xa98f6d), a + .06, alt - .02, vz), caixa(.24, tijB + .1, b - vz - L2, mat({ map: rep(tijolo(), 2.6, .3), color: 0xc98a70 }), a - .02, tijB / 2 - .02, (b + vz + L2) / 2));
    for (const s of [-1, 1]) g.add(caixa(.13, alt - .85, .13, liso(0x7b776f), a - .1, (alt - .85) / 2, vz + s * (L2 + .05)), barra([a - .08, alt - .9, vz + s * (L2 + .03)], [a - .08, alt + .02, vz + s * (L2 - .9)], .1, liso(0x7b776f)));
    g.add(caixa(w + .2, 1.2, d + .2, M.cimento, 0, -.6, 0), caixa(w - .3, .06, d - .3, mat({ map: rep(reboco(), 5, 5), color: 0xb98672 }), 0, .03, 0));
    for (const s of [-1, 1]) g.add(caixa(w + .1, .5, .22, mat({ map: rep(tijolo(), 9, .3) }), 0, .25, s * b));
    g.add(agua(-a - .5, a + .5, 0, topo + .1, b + .7, h - .15, fibro, 2), agua(-a - .5, a + .5, 0, topo + .1, -b - .7, h - .15, fibro, 2), caixa(w + 1, .1, .5, M.cinza, 0, topo + .14, 0));
    // por dentro, pela IMG_6628: nave ao lado de uma parede de tábuas (sul), esteios de tora, tesouras de tora com pendural, baias e feno (norte)
    const r = sorte(7), tora = mat({ map: rep(veio(), 1, 2), color: 0x8f6f52 }), torao = mat({ map: rep(veio(), 1, 1.5), color: 0x9a7b5e }), ripa = liso(0x75573f), baia = liso(0x8a7259), zp = vz - L2 - .25, zs = vz + L2 + .2, yt = 4.05, sobe = (topo - h) / (b + .4), noTelhado = z => topo - .06 - Math.abs(z) * sobe;
    const rolo = (p, q, e, m = tora) => { const v = new T.Vector3(...q).sub(new T.Vector3(...p)), o = malha(new T.CylinderGeometry(e * .88, e, v.length(), 9), m); o.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); g.add(o); };
    tabuado(g, 'x', zs, -a + .1, a - .1, () => .02, () => noTelhado(zs) - .1, { semente: 71, tons: () => PELADAS.concat(CINZAS) }); for (let i = 0; i <= 8; i++) g.add(caixa(.12, noTelhado(zs) - .1, .1, M.viga, -a + .2 + (w - .4) * i / 8, (noTelhado(zs) - .1) / 2, zs - .08));
    for (let i = 0; i < 7; i++) { const x = -a + .35 + (w - .7) * i / 6, k = (r() - .5) * .08; rolo([x, yt + k, zs], [x, yt - k, zp - .3], .115); if (i % 6) rolo([x, 0, zp], [x, yt - .1, zp], .19, torao); else rolo([x, 0, zp], [x, yt - .1, zp], .13, M.viga); const cz = (zs + zp) / 2; rolo([x, yt, 0], [x, topo - .1, 0], .075); // tirante, esteio e pendural
      for (const [z0, z1] of [[0, b - .1], [0, -b + .1]]) rolo([x, noTelhado(z0) - .14, z0], [x, noTelhado(z1) - .14, z1], .085); rolo([x + .1, yt + .05, 1.1], [x + .1, noTelhado(0) - .5, .05], .06); rolo([x + .1, yt + .05, -1.1], [x + .1, noTelhado(0) - .5, -.05], .06); rolo([x, 0, -b + .3], [x, noTelhado(b - .3) - .2, -b + .3], .1, torao); }
    rolo([-a + .2, yt - .22, zp], [a - .2, yt - .22, zp], .1); for (let i = 1; i < 9; i++) for (const q of [-1, 1]) { const z = q * i * .92; if (Math.abs(z) < b) g.add(caixa(w - .3, .05, .07, ripa, 0, noTelhado(z) - .05, z)); } // ripas
    // baias de tábuas entre os esteios, com piso de feno em cima
    for (let i = 0; i < 6; i++) { const x = -a + .35 + (w - .7) * (i + .5) / 6, l = (w - .7) / 6 - .4; for (let q = 0; q < 12; q++) g.add(caixa(l / 12 - .015, 1.15 + r() * .12, .03, q % 3 ? baia : ripa, x - l / 2 + l * (q + .5) / 12, .64, zp + .02)); g.add(caixa(l, .12, .05, M.cinza, x, 1, zp + .06), caixa(l, .12, .05, M.cinza, x, .35, zp + .06)); if (i) g.add(caixa(.05, 1.2, b + zp - .4, mt, x - l / 2 - .2, .62, (zp - b) / 2)); }
    g.add(caixa(w - .6, .08, 3.6, M.viga, 0, 2.15, zp - 1.95)); rolo([-a + .3, 2.1, zp - .1], [a - .3, 2.1, zp - .1], .08);
    { const f = []; for (let i = 0; i < 39; i++) { const o = new T.BoxGeometry(.95, .42, .5).rotateY((r() - .5) * .5).translate(-a + 1.3 + (i % 13) * 1.12, 2.42 + (i / 13 | 0) * .43, zp - .9 - r() * 1.6); f.push(o); } for (let i = 0; i < 9; i++) f.push(new T.IcosahedronGeometry(1, 1).scale(.5 + r() * .3, .2 + r() * .15, .35 + r() * .2).rotateY(r() * 3).translate(-a + 1.5 + i * 1.6, 2.3, zp - .45 - r() * .3)); g.add(malha(mergeGeometries(f.map(o => o.index ? o.toNonIndexed() : o)), liso(0xcdb169, { flatShading: true }))); }
    // lona clara sobre a carga, escadas, tambores, cesto, carrinho e vassoura
    { const p = new T.SphereGeometry(1, 40, 24), q = p.attributes.position, e = (v, k) => Math.sign(v) * Math.abs(v) ** k; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), n = 1 + .035 * Math.sin(x * 9 + y * 5) + .03 * Math.sin(z * 11 - y * 7 + x * 3); q.setXYZ(i, e(x, .55) * 2.1 * n * (1.06 - .1 * y), Math.max(0, e(y, .5) * 2.05 * n - .12 * Math.abs(x)), e(z, .55) * .95 * n * (1.12 - .2 * y)); } p.computeVertexNormals(); const lona = malha(p, liso(0xa3a29c, { roughness: .36, side: T.DoubleSide })); lona.position.set(a - 3, .06, zs - 1.15); g.add(lona); }
    const escada = (p, q, l, m, e) => { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], n = Math.round(Math.hypot(...u) / .32); for (const s of [-1, 1]) g.add(barra([p[0] + s * l, p[1], p[2]], [q[0] + s * l * .85, q[1], q[2]], e, m)); for (let i = 1; i < n; i++) g.add(barra([p[0] - l, p[1] + u[1] * i / n, p[2] + u[2] * i / n], [p[0] + l, p[1] + u[1] * i / n, p[2] + u[2] * i / n], e * .7, m)); };
    escada([a - 5.6, .05, zs - 1.7], [a - 5.6, 3.5, zs - .1], .22, liso(0xb7b5ad, { roughness: .4 }), .06); escada([a - 3.2, .05, zp + 1.1], [a - 3.2, 2.9, zp + .15], .24, liso(0xa08263), .08);
    const tambor = (x, z, k = 1) => { const t = malha(new T.CylinderGeometry(.29, .27, .92, 18), liso(0x1f4f96, { roughness: .45 })); t.position.set(x, .52, z); g.add(t); for (const y of [.3, .74]) { const o = malha(new T.TorusGeometry(.285, .018, 6, 20).rotateX(Math.PI / 2), t.material); o.position.set(x, y, z); g.add(o); } if (k > 1) g.add(caixa(.62, .16, .42, liso(0x9c2a22), x, 1.06, z), caixa(.6, .14, .4, M.branco, x + .04, 1.2, z)); };
    tambor(a - 6.3, zs - 1); tambor(a - 7.6, zs - 1.2, 2); tambor(a - 8.3, zs - 1.1, 2); tambor(-1.6, zp + .55); tambor(-2.3, zp + .5); { const t = malha(new T.CylinderGeometry(.17, .15, .42, 14), M.branco); t.position.set(-.8, .28, zp + .6); g.add(t); }
    { const t = malha(new T.CylinderGeometry(.36, .24, .55, 14, 1, true), liso(0xa3854c, { side: T.DoubleSide })); t.position.set(a - 5.2, .34, zs - 2.35); g.add(t); const c = new T.Group(), fer = liso(0x8a6f5e), u = malha(new T.CylinderGeometry(.52, .28, .32, 4, 1, true).rotateY(.785).scale(1.15, 1, .8), liso(0x8a6f5e, { side: T.DoubleSide })); u.position.y = .55; const ro = malha(new T.CylinderGeometry(.18, .18, .07, 16).rotateX(Math.PI / 2), M.preto); ro.position.set(-.6, .18, 0); c.add(u, caixa(.6, .03, .4, fer, 0, .4, 0), ro); for (const q of [-1, 1]) c.add(barra([-.6, .22, q * .1], [1, .6, q * .3], .035, fer), barra([.35, .4, q * .24], [.42, 0, q * .24], .035, fer)); c.position.set(a - 3.7, .06, zs - 2.9); c.rotation.y = .25; g.add(c); }
    g.add(barra([a - 2.3, .1, zs - 2.6], [a - 3, 1.55, zs - 2.1], .03, M.preto), caixa(.5, .1, .09, liso(0xb0302a), a - 2.3, .1, zs - 2.6), barra([-3.2, 2.9, .4], [-3.2, yt, .4], .015, M.preto), barra([-3.7, 2.8, .4], [-2.7, 2.8, .4], .02, M.preto));
    // portinhola, calha e anexo baixo da frente
    // quatro folhas fechadas com dobradiças; calha com tubo branco que faz a curva no canto; anexo baixo encostado à direita do portão
    tabuado(g, 'z', a + .05, P0, P1, () => py0, () => py1, { semente: 5, larg: .49, esp: .045, tons: () => ESCURAS }); for (const z of [P0 + .13, P1 - .13]) for (const y of [py0 + .25, py1 - .25]) g.add(caixa(.02, .06, .28, M.preto, a + .085, y, z));
    const calha = liso(0xb9bcbd, { roughness: .5 }); for (const s of [-1, 1]) g.add(caixa(w + 1, .13, .14, calha, 0, h - .2, s * (b + .72)));
    g.add(barra([a + .3, h - .28, b + .7], [a + .3, h - .55, b + .55], .11, M.branco), barra([a + .3, h - .55, b + .56], [a + .14, h - .72, b + .12], .1, M.branco), caixa(.1, h - .7, .1, M.branco, a + .13, (h - .7) / 2, b + .1));
    const aw = 1.7, az1 = vz - L2 - .12, az0 = -b + .55, ah = 2.05; tabuado(g, 'z', a + aw, az0, az1, () => .02, () => ah, { semente: 61, tons: z => z > az1 - 1.05 ? PELADAS.slice(1, 5).concat(CINZAS) : ESCURAS }); for (const z of [az0, az1]) tabuado(g, 'x', z, a, a + aw, () => .02, x => ah + (a + aw - x) * .19, { semente: 63 + (z | 0), tons: () => CINZAS });
    g.add(caixa(.05, .07, .9, M.escuro, a + aw + .03, 1.62, az1 - .6)); { const te = caixa(aw + .75, .045, az1 - az0 + .5, mat({ map: rep(zinco([205, 200, 186]), 3, 1) }), a + aw / 2 + .32, ah + .16, (az0 + az1) / 2); te.rotation.z = -.19; g.add(te); }
    { const rp = caixa(2.7, .4, L2 * 2 + .1, mat({ map: rep(reboco(), 2, 2), color: 0xa8826a }), a + 1.25, -.35, vz); rp.rotation.z = -.13; g.add(rp); } // rampa baixa de concreto na boca do portão
    return g;
  },
  // Galpão com frente aberta para o curral (sul) e cobertura baixa adiante
  // Depósito atrás do curral: frente aberta com esteios, virada para o mesmo lado dos dois galpões (dito pelo dono, visto ao fundo no vídeo IMG_6632)
  deposito: q => MODELOS.galpaoAberto({ ...q, sobe: 1.05 }),
  galpaoAberto({ w, d, h, sobe = 1.7 }) {
    const g = new T.Group(), a = w / 2, b = d / 2, topo = h + sobe, mt = mat({ map: rep(tabuasVelhas(), .2, .16), side: T.DoubleSide, color: 0xb9a28e }), fibro = zinco([190, 180, 162]), z0 = b - 2.6;
    g.add(caixa(w + .1, 1, d + .1, M.cimento, 0, -.48, 0), parede([[-b, 0], [z0, 0], [z0, h], [(z0 - b) / 2, topo], [-b, h]], [], mt, 'z', a), parede([[-b, 0], [z0, 0], [z0, h], [(z0 - b) / 2, topo], [-b, h]], [], mt, 'z', -a), parede([[-a, 0], [a, 0], [a, h], [-a, h]], [], mt, 'x', -b), parede([[-a, 0], [a, 0], [a, h], [-a, h]], [0, 1, 2, 3].map(i => vao(-a + w * (i + .5) / 4, .9, w / 4 - .7, 1.5)), mt, 'x', z0));
    const cz = (z0 - b) / 2; g.add(agua(-a - .7, a + .5, cz, topo + .08, z0 + .5, h - .1, fibro, 2), agua(-a - .7, a + .5, cz, topo + .08, -b - .6, h - .1, fibro, 2), agua(-a - .3, a + .3, z0, h - .15, b + .7, h - .75, fibro, 2));
    for (let i = 0; i <= 6; i++) { const x = -a + .1 + (w - .2) * i / 6; g.add(caixa(.16, h - .6, .16, M.viga, x, (h - .6) / 2, b)); } for (const y of [.35, .75, 1.15]) g.add(caixa(w, .16, .05, M.cinza, 0, y, b + .1));
    return g;
  },
  // Casa antiga: dois pisos, enxaimel, empena para o acesso (leste) e varanda para o galpão (norte).
  // Do lado da casa (sul) o telhado desce comprido até uma varanda térrea, como no vídeo IMG_6653
  enxaimel({ w, d, h }) {
    const g = new T.Group(), a = w / 2, b = d / 2, topo = h + d / 2 * .92, y1 = 2.45, r2 = sorte(29), ver = mat({ map: rep(tijolo(.08), .55, .55), color: 0xc4a294 }), cal = mat({ map: rep(tijolo(.6), .55, .55), color: 0xd2c2b2 }), ven = mat({ map: rep(tabuas(), .2, 1.5), color: 0x8a5a3c });
    g.add(caixa(w + .3, 1.4, d + .3, mat({ map: rep(pedra(), 4, .5) }), 0, -.68, 0));
    const hs = 4.45, zq = b * (topo - h) / (topo - hs); for (const s of [-1, 1]) { g.add(parede([[-b, 0], [b, 0], [b, hs], [zq, h], [-b, h]], [], ver, 'z', s * a), parede([[-b, h], [zq, h], [0, topo]], [], mat({ map: rep(tabuas(), .4, .2), color: 0x9a5a50 }), 'z', s * a, .14)); }
    g.add(parede([[-a, 0], [a, 0], [a, h], [-a, h]], [], cal, 'x', -b), parede([[-a, 0], [a, 0], [a, hs], [-a, hs]], [], mat({ map: rep(tijolo(.97), .55, .55), color: 0xa9d6c2 }), 'x', b));
    // madeiramento
    const ex = (s, z) => a * s + s * .1, zs = [-b, -b * .38, b * .3, b];
    for (const s of [-1, 1]) { const x = ex(s); g.add(caixa(.1, .2, d + .2, M.viga, x, y1, 0), caixa(.1, .2, b + zq, M.viga, x, h - .08, (zq - b) / 2)); for (const z of zs) { const t = z === b ? hs - .1 : h; g.add(caixa(.1, t - y1, .2, M.viga, x, (t + y1) / 2, z)); } g.add(barra([x, y1, -b * .5], [x, h - .3, -b * .95], .16, M.viga, .1), barra([x, y1, b * .42], [x, hs - .15, b * .92], .16, M.viga, .1)); for (const z of [-b * .3, b * .16]) g.add(caixa(.12, 1.5, .85, ven, x, y1 + 1.7, z), caixa(.07, .75, .8, M.cimento, x - s * .03, y1 + .5, z)); g.add(caixa(.12, .8, .6, M.vidro, x, 1.4, -b * .2)); }
    { const z = -b - .1; for (const y of [y1, h - .08]) g.add(caixa(w + .2, .2, .1, M.viga, 0, y, z)); for (let i = 0; i <= 4; i++) g.add(caixa(.2, h - y1, .1, M.viga, -a + w * i / 4, (h + y1) / 2, z)); for (let i = 0; i < 5; i++) g.add(caixa(.8, 1.65, .12, ven, -a + w * (i + .5) / 5, y1 + 1.55, z)); }
    g.add(barra([a, y1, -b - .1], [a - 1.1, h - .2, -b - .1], .16, M.viga, .1), barra([-a, y1, -b - .1], [-a + 1.1, h - .2, -b - .1], .16, M.viga, .1));
    g.add(agua(-a - .5, a + .5, 0, topo + .1, b, hs + .1, telha(), 1.6, 0x8c9c97), agua(-a - .5, a + .5, 0, topo + .1, -b - .6, h - .4, telha(), 1.6, 0x8fa8a6), caixa(w + 1, .14, .3, mat({ map: rep(telha(), 4, .1), color: 0x8fa8a6 }), 0, topo + .12, 0));
    // lado da casa: varanda térrea com mureta vermelha descascada, três degraus, e o volume cor de vinho no canto do acesso
    const vinho = mat({ map: rep(reboco(), .5, .5), color: 0x8f5f5c }), F = .56, zv = b + 2.5, ye = 2.95, velha = mat({ map: rep(descascada(), .6, 1) }), base = mat({ map: rep(pedra(), .5, 1), color: 0xb0624f }), deg = liso(0xb4584a), galv = liso(0xb9c0c2, { roughness: .45, metalness: .35 }), viga = liso(0x5c3f35);
    g.add(agua(-a - .5, a + .5, b - .05, hs + .13, zv + .45, ye, telha(), 1.6, 0x8c9c97), caixa(w + 1, .13, .13, galv, 0, ye - .08, zv + .52), caixa(w + .6, .16, .12, viga, 0, ye - .2, zv)); // beiral baixo com calha
    g.add(caixa(2.2, 3.5, 1.9, vinho, a - 1.1, 1.2, b + .95), caixa(.06, .7, .8, M.vidro, a + .02, 2, b + .95), caixa(w - 2.2, F + .3, 2.5, base, -1.1, (F - .3) / 2, b + 1.25), caixa(w - 2.2, .05, 2.5, liso(0xa8674e), -1.1, F, b + 1.25));
    const x0 = -a + .64, xd = x0 + 1.6, xf = a - 2.25, seg = (p, q) => g.add(caixa(q - p, .52, .2, base, (p + q) / 2, .18, zv), caixa(q - p, .95, .16, velha, (p + q) / 2, .88, zv)); seg(x0, xd); seg(xd + 1.5, 1.55); seg(2.1, xf); // a mureta encosta no anexo verde
    for (let i = 0; i < 3; i++) g.add(caixa(1.5, .56 - i * .18 + .3, .36, deg, xd + .75, (.56 - i * .18 - .3) / 2, zv + .12 + i * .36));
    for (const x of [xd + .02, xd + 1.55, 1.5, 2.15, xf - .1]) g.add(caixa(.14, ye - F, .14, viga, x, (ye + F) / 2 - .1, zv)); // esteios
    g.add(caixa(1, 2.05, .08, M.escuro, xd + .75, F + 1.02, b + .1)); for (const q of [-.55, .55]) g.add(caixa(.1, 2.15, .12, M.porta, xd + .75 + q, F + 1.05, b + .12)); // porta aberta, escura por dentro
    for (const x of [-.75, 1.6]) { g.add(caixa(1.15, 1.35, .1, M.porta, x, F + 1.45, b + .1), caixa(.95, 1.15, .06, M.vidro, x, F + 1.45, b + .15), caixa(.05, 1.15, .08, M.porta, x, F + 1.45, b + .16)); }
    // varanda do lado do galpão: vai do canto do acesso até o meio da casa (vídeo IMG_6632, fotos IMG_6623 e IMG_6624).
    // A rampa sai pela lateral, voltada para a estrada de acesso, junto do canteiro da empena. Na frente: mureta com três toras, nicho de lenha e parede de reboco. Fora dela a fachada é aberta para o gramado
    const v = 4.03, zv0 = -b - v, xo = -.17, zl = zv0 + 1.7, tr = liso(0x8a6243), pd = mat({ map: rep(pedra(), 2, .5) }), cap = mat({ map: rep(reboco(), .6, .6), color: 0xc9b299 }), sujo = mat({ map: rep(reboco(), .5, .5), color: 0xa98a70 }), lv = a - xo, cv = (a + xo) / 2;
    const yv = z => y1 + .3 - (-b - z) * .13;
    g.add(agua(xo - .25, a + .15, -b, y1 + .3, zv0 - .45, yv(zv0 - .45), zinco([170, 160, 145]), 2), caixa(lv, 1.8, v, pd, cv, -.92, -b - v / 2), caixa(lv, .04, v, M.cimento, cv, 0, -b - v / 2));
    g.add(caixa(.17, yv(-b - .1), .17, M.roxo, a - .1, yv(-b - .1) / 2, -b - .2)); for (const x of [a - .1, 2.5]) g.add(caixa(.17, yv(zv0), .17, M.roxo, x, yv(zv0) / 2, zv0 + .05)); g.add(caixa(lv + .2, .16, .12, M.roxo, cv, yv(zv0) - .1, zv0 + .05));
    g.add(caixa(a - 1.3, .62, .32, cap, (a + 1.5) / 2, .1, zv0), caixa(.32, .62, zl - zv0, pd, a, .1, (zl + zv0) / 2)); for (const y of [.68, 1.02, 1.36]) g.add(caixa(a - 2.5, .11, .11, tr, (a + 2.5) / 2, y, zv0 - .05), caixa(.11, .11, zl - zv0, tr, a, y, (zl + zv0) / 2)); // mureta, com a pedra aparente embaixo
    g.add(caixa(.12, .72, .8, cap, 2.32, .75, zv0 + .3), caixa(.95, .08, .85, M.cimento, 1.9, 1.13, zv0 + .3), caixa(.9, .7, .05, M.escuro, 1.88, .75, zv0 + .65)); // nicho da lenha
    for (let k = 0; k < 15; k++) { const o = new T.Mesh(new T.CylinderGeometry(.065, .065, .5, 7), k % 3 ? tr : M.roxo); o.rotation.x = Math.PI / 2; o.position.set(1.58 + (k % 5) * .15, .48 + Math.floor(k / 5) * .13, zv0 + .3); g.add(o); }
    const xp = 1.43, hr = yv(zv0) - .45; // parede de reboco, suja de terra no pé, que vira a esquina até a casa
    g.add(caixa(xp - xo, hr, .2, cap, (xp + xo) / 2, hr / 2, zv0), caixa(xp - xo + .02, .7, .22, sujo, (xp + xo) / 2, .3, zv0), caixa(.5, hr + .3, .3, cap, .35, hr / 2 + .1, zv0 - .05), caixa(.2, hr, v, cap, xo + .1, hr / 2, -b - v / 2), caixa(.22, .75, v, sujo, xo + .1, .3, -b - v / 2), caixa(.14, yv(zv0), .14, M.roxo, xo + .08, yv(zv0) / 2, zv0 - .02), caixa(.04, 1.2, 1.3, M.tela, xo - .03, hr - .3, zv0 + 1));
    g.add(caixa(1.2, 2, .1, M.porta, a - 1.6, 1, -b - .1), caixa(1.4, 2.05, .06, M.escuro, a - 3.2, 1.03, -b - .1), caixa(1.5, 2.1, .1, M.cinza, -4.75, 1.05, -b - .12), caixa(4.6, .1, 1.1, M.concreto, -3.4, .02, -b - .6));
    { const lr = -b - zl - .1, zr = (-b + zl) / 2, ra = caixa(3.1, .3, lr, liso(0xc4966c), a + 1.45, -.47, zr); ra.rotation.z = -.22; g.add(ra); }
    // escada de três degraus: fecha com o muro menor de um lado e com a árvore do outro
    { const dg = mat({ map: rep(reboco(), .7, .7), color: 0x9b7f6c }); for (let i = 0; i < 3; i++) g.add(caixa(1.7, 1.2, .52 + .02 * i, dg, .08, -.68 - (2 - i) * .22, -9.83 + i * .5)); }
    { const l = []; for (let i = 0; i < 90; i++) { const c = .35 + r2() * .4; l.push(new T.PlaneGeometry(.07, c).translate(0, c / 2, 0).rotateX((r2() - .5) * .3).rotateY(r2() * 6.28).translate(a + .25 + r2() * .45, -.02, -b + .2 + r2() * (d - 1.2))); } g.add(malha(mergeGeometries(l), liso(0x5f7f45, { side: T.DoubleSide })), caixa(.18, .5, d - .9, pd, a + .85, -.18, -.05)); } // espadas-de-são-jorge ao pé da empena
    return g;
  },
  // Casa (cor de pêssego nas fotos, pintada como o anexo novo): cumeeira em x, um piso.
  // Fachadas da frente e do oeste lidas no quadro 19 do vídeo IMG_6605, com a câmera resolvida pela própria casa: u conta do canto oeste, v do canto da frente
  casaPessego({ w, d, h }) {
    const g = new T.Group(), a = w / 2, b = d / 2, aba = .8, incl = .472, topo = h + 2.5 * d / 9.2, p = PINTURA, pi = liso(0x7d3a2e), gra = M.preto, tab = liso(0x7a4a42), forro = mat({ map: rep(tabuas(), .5, 3), color: 0x9a5548 }), u = q => -a + q, v = q => b - q;
    const A0 = 3.2, A1 = 7.35, fu = 1.15; // alpendre: começo, fim e fundo
    g.add(caixa(w + .06, 2.6, d + .06, M.cimento, 0, -1.28, 0), caixa(w, h, d - fu, p, 0, h / 2, -fu / 2), caixa(A0, h, fu, p, u(A0 / 2), h / 2, b - fu / 2), caixa(w - A1, h, fu, p, u((A1 + w) / 2), h / 2, b - fu / 2), caixa(A1 - A0, h - 2.3, fu, p, u((A0 + A1) / 2), (h + 2.3) / 2, b - fu / 2));
    g.add(caixa(A1 - A0, .2, fu + .02, mat({ map: rep(lajota(), 3.4, 1), color: 0xd9b070, roughness: .5 }), u((A0 + A1) / 2), .02, b - fu / 2));
    { const x = u(6.75), z = v(fu); g.add(caixa(1.02, 2.12, .06, liso(0x4b2f24), x, 1.17, z + .02)); for (let i = 0; i < 3; i++) g.add(caixa(.8, .5, .03, M.porta, x, .5 + i * .62, z + .055)); esquadria(g, 'x', z, 1, u(4.95), 1.65, 1.5, 1.2, { grade: .1, folga: .08 }); }
    g.add(caixa(w - 11.2 + .3, .16, 1.15, M.concreto, u((11.2 + w + .3) / 2), -.03, b + .575));
    const calcada = (cw, cd, x, z) => g.add(caixa(cw, .4, cd, [0, 1, 2, 3, 4, 5].map(i => i === 2 ? mat({ map: rep(lajota(), cw / 1.2, cd / 1.2), roughness: .5 }) : pi), x, -.25, z)); // lajota vermelha de uns 30 cm
    calcada(11.2 + 1.15, 1.15, u((11.2 - 1.15) / 2), b + .575); calcada(1.15, d + 1.2, -a - .575, -.6); calcada(10.3, 1.2, -a + 5.15, -b - .6);
    // pé de parede escuro e manchado
    g.add(caixa(w + .03, .16, .04, M.cinza, 0, .04, -b - .005), caixa(.04, .16, d, M.cinza, -a - .005, .04, 0), caixa(A0, .16, .04, M.cinza, u(A0 / 2), .04, b + .005), caixa(11.2 - A1, .16, .04, M.cinza, u((A1 + 11.2) / 2), .04, b + .005));
    pe(g, 'z', -a, -1, 0, 0, d, 1.1); pe(g, 'x', b, 1, u(A0 / 2), 0, A0, .95); pe(g, 'x', b, 1, u((A1 + w) / 2), 0, w - A1, .7); pe(g, 'x', -b, -1, 0, 0, w, .8);
    // empena um dedo para fora da parede, com o encontro marcado, e beiral de madeira com a borda recortada
    const yb = topo - incl * (b + aba);
    for (const s of [-1, 1]) { g.add(parede([[-b, h - .04], [b, h - .04], [b, topo - incl * b], [0, topo], [-b, topo - incl * b]], [], p, 'z', s * (a - .04), .14), caixa(.03, .035, d, tab, s * (a + .04), h - .04, 0));
      for (const q of [-1, 1]) g.add(lambrequim([s * (a + aba), yb - .12, q * (b + aba)], [s * (a + aba), topo - .12, 0], .2, tab)); g.add(lambrequim([-a - aba, yb - .14, s * (b + aba)], [a + aba, yb - .14, s * (b + aba)], .2, tab), caixa(w + 2 * aba, .04, aba + .05, forro, 0, yb - .02, s * (b + aba / 2)));
      g.add(agua(-a - aba, a + aba, 0, topo + .06, s * (b + aba + .06), yb + .04, telha(), 1.6, new T.Color(1.12, 1.42, 1.62)), agua(-a - aba + .03, a + aba - .03, 0, topo - .03, s * (b + aba), yb - .04, tabuas(), 1.2, 0x9a5548)); }
    g.add(caixa(w + 2 * aba, .1, .26, mat({ map: rep(telha(), 4.5, .1), color: new T.Color(1.5, 2, 2.4) }), 0, topo + .12, 0));
    for (const [x, z] of [[u(13.55), v(.85)], [u(14.2), v(1.3)]]) { const y = topo - incl * z, c = malha(new T.CylinderGeometry(.09, .09, 1.3, 14), M.preto), k = malha(new T.CylinderGeometry(.15, .15, .32, 14), M.preto); c.position.set(x, y + .6, z); k.position.set(x, y + 1.35, z); g.add(c, k); } // chaminés
    // janelas com grade: três na frente e duas a oeste
    esquadria(g, 'x', b, 1, u(1.65), 1.71, 1.46, 1.18, { grade: .14 }); esquadria(g, 'x', b, 1, u(9.89), 1.71, 1.5, 1.18, { grade: .14 }); esquadria(g, 'x', b, 1, u(14.2), 1.71, 1.6, 1.18, { grade: .14 });
    esquadria(g, 'z', -a, -1, v(6.97), 1.71, 1.36, 1.18, { grade: .14 }); esquadria(g, 'z', -a, -1, v(2.36), 1.71, 1.4, 1.18, { grade: .14 });
    // aparelhos de ar: grade redonda, suporte e cano
    const ar = (x, y, z, eixo) => { const q = new T.Group(), c = malha(new T.CylinderGeometry(.21, .21, .02, 24).rotateX(Math.PI / 2), M.cinza); c.position.set(-.13, 0, .155); q.add(caixa(.8, .56, .3, M.branco), c, caixa(.03, .03, .42, M.ferro, -.28, -.3, -.05), caixa(.03, .03, .42, M.ferro, .28, -.3, -.05), barra([.4, -.1, -.05], [.62, -.02, -.24], .035, M.branco)); if (eixo === 'z') q.rotation.y = -Math.PI / 2; q.position.set(x, y, z); g.add(q); };
    ar(u(3.35), 2.57, b + .24, 'x'); ar(-a - .24, 2.5, v(1.05), 'z');
    // fundos, lidos na câmera resolvida do vídeo IMG_6653: duas venezianas altas, três janelas com grade e dois aparelhos de ar
    for (const x of [6.15, -2.1]) { g.add(caixa(.95, .5, .1, gra, x, 1.92, -b - .02)); for (let i = 0; i < 4; i++) g.add(caixa(.85, .03, .06, M.ferro, x, 1.74 + i * .12, -b - .08)); }
    for (const [x, l, y, al] of [[3.4, 1.15, 1.35, 1.3], [.9, 1.6, 1.4, 1.3], [-5.55, 1.6, 1.6, 1.2]]) { g.add(caixa(l, al, .1, gra, x, y, -b - .02), caixa(l - .18, al - .18, .14, M.vidro, x, y, -b - .02), caixa(l + .1, .04, .04, gra, x, y - al / 2 + .1, -b - .15), caixa(l + .1, .04, .04, gra, x, y + al / 2 - .1, -b - .15)); for (let i = 0; i * .13 <= l; i++) g.add(caixa(.02, al, .02, gra, x - l / 2 + i * .13, y, -b - .15)); }
    for (const [x, y] of [[-.55, 2.3], [-6.75, 2.4]]) g.add(caixa(.85, .62, .32, M.branco, x, y, -b - .16), caixa(.5, .5, .02, M.ferro, x + .1, y, -b - .33));
    // porta de ferro da empena leste: grade em cima, chapa embaixo
    { const z = v(2.14), x = a; g.add(caixa(.08, 2.12, 1.04, pi, x, 1.06, z), caixa(.1, 2.02, .88, M.escuro, x + .005, 1.03, z), caixa(.05, .86, .86, liso(0xa9acab, { roughness: .4, metalness: .5 }), x + .05, .48, z), caixa(.03, .5, .7, M.escuro, x + .07, .5, z)); for (let i = 0; i <= 7; i++) g.add(caixa(.016, 1.95, .016, M.ferro, x + .085, 1.04, z - .38 + i * .109)); for (const y of [.12, .92, 1.3, 1.95]) g.add(caixa(.02, .03, .84, M.ferro, x + .085, y, z)); }
    return g;
  },
  // Anexo novo em obra: um piso no lado da estrada (sul), dois no lado de baixo (norte).
  // Vãos na escala da porta de baixo, medida pelo dono (1,25 x 2,25 m), com a câmera do vídeo IMG_6619 resolvida por ela.
  branca({ w, d, h, medidas: { portaL = 1.25, portaH = 2.25, desnivel = 2.55 } = {} }) {
    const g = new T.Group(), a = w / 2, b = d / 2, f = -desnivel, br = PINTURA, zt = h + .6, JAN = [[8.56, 1.95], [5.05, 2.1], [1.76, 1.24]], PO = -a + 2.45; // distância ao canto norte e largura
    const be = h - .1, bo = h + .25, lado = y => [[-b, f - .5], [b, f - .5], [b, y], [-b, y]]; // beiral reto de ponta a ponta (dito pelo dono em 26/12/2026); a água cai para o lado do acesso
    g.add(parede(lado(be), [...JAN.map(([v, l]) => vao(-b + v, 1.14, l, 1.15)), vao(-b + 2.03, f + 1.36, 1.93, .97)], br, 'z', a, .2), parede(lado(bo), [], br, 'z', -a, .2));
    g.add(parede([[-a, f - .5], [a, f - .5], [a, be], [-a, bo]], [vao(a - .56 - portaL / 2, f, portaL, portaH), vao(a - 3.43, f + 1.36, 1.6, .86), vao(a - 3.88, .99, .85, .95)], br, 'x', -b, .2));
    g.add(parede([[-a, -.6], [a, -.6], [a, zt], [-a, zt]], [vao(PO, .02, 2.78, 2.1)], br, 'x', b, .22), caixa(.3, zt + .3, .46, br, a - .02, (zt - .3) / 2, b - .1), caixa(w + .14, .05, .32, liso(0xb9bdbf, { roughness: .4, metalness: .4 }), .04, zt + .02, b), caixa(w - .3, .2, d - .3, M.cimento, 0, -.1, 0), caixa(w - .3, .1, d - .3, M.cimento, 0, f - .02, 0));
    // janelas de correr abertas para o lado da estrada; a do canto da frente tem três folhas
    JAN.forEach(([q, l], i) => { esquadria(g, 'z', a + .1, 1, -b + q, 1.715, l, 1.15, { vaos: [[.32, .56], [.36], [.6]][i], vidro: [[0, .56], [0, .36], [0, .6]][i] }); g.add(caixa(.03, .15, .08, M.escuro, a + .09, .62, -b + q)); });
    pe(g, 'z', a + .1, 1, 0, f + .1, d, .9); pe(g, 'x', b + .11, 1, 0, 0, w, .5);
    const mol = (x, y, z, l, al, dx) => { for (const q of [-1, 1]) { g.add(dx ? caixa(.03, al + .24, .12, M.cimento, x, y, z + q * (l / 2 + .06)) : caixa(.22, al + .3, .05, M.cimento, x + q * (l / 2 + .1), y, z)); if (dx) g.add(caixa(.03, .12, l, M.cimento, x, y + q * (al / 2 + .06), z)); } if (!dx) g.add(dx ? caixa(.05, .22, l, M.cimento, x, y + al / 2 + .1, z) : caixa(l, .22, .05, M.cimento, x, y + al / 2 + .1, z)); }; mol(a + .1, f + 1.85, -b + 2.03, 1.93, .97, true); mol(a - .56 - portaL / 2, f + portaH / 2, -b - .11, portaL, portaH, false); mol(a - 3.43, f + 1.8, -b - .11, 1.6, .86, false);
    for (let i = 0; i < 6; i++) g.add(caixa(.85, .09, .1, M.preto, a - 3.88, 1.06 + i * .16, -b)); // veneziana preta
    g.add(parede([[-a, 0], [a, 0], [a, h - .7], [-a, h - .7]], [vao(1.2, 0, .95, 2.1)], br, 'x', -1.2, .12), caixa(.95, 2.1, .05, M.preto, 1.2, 1.05, -1.3), caixa(1.1, 1, .05, M.vidro, -1.2, 1.6, -1.12)); // parede e porta no fundo da sala
    g.add(caixa(2.7, 1.8, .3, br, a - 3.95, f + .45, -b - .16));
    // telhado de uma água, com beiral escuro, caibros à vista e calha do lado do acesso
    const te = new T.Group(), q = (be - bo) / w; te.rotation.y = Math.PI / 2; te.add(agua(-b + .1, b + .08, -a, bo + .16, a + .75, be + .16 + q * .75, zinco([120, 118, 116]), 2), agua(-b + .1, b + .08, -a, bo + .07, a + .7, be + .07 + q * .7, zinco([60, 60, 62]), 2)); g.add(te);
    g.add(caixa(.12, .16, d + .02, M.preto, a + .78, be + .06, -.09)); for (let i = 0; i < 5; i++) g.add(caixa(.6, .12, .09, M.preto, a + .42, be - .03, -b + .5 + i * (d - 1) / 4));
    g.add(caixa(.9, 1.1, .8, br, -a + 1.6, h + .5, -b + .9), cano(a + .12, -b + .12, h - f - .7)); g.children.at(-1).position.y = (h + f) / 2 - .4;
    // portão basculante de madeira levantado e marquise de metal e vidro
    const ba = new T.Group(); ba.add(caixa(2.7, .05, 1.5, mat({ map: rep(tabuas(), 1, .5), color: 0xc98a52 }))); for (const x of [-1.36, 0, 1.36]) ba.add(caixa(.06, .1, 1.56, M.preto, x, 0, 0)); for (const z of [-.76, .76]) ba.add(caixa(2.78, .1, .06, M.preto, 0, 0, z)); ba.position.set(PO, 2.06, b + .35); ba.rotation.x = -.06; g.add(ba);
    for (const s of [-1, 1]) g.add(caixa(.23, 2.33, .3, M.preto, PO + s * 1.5, 1.17, b)); g.add(caixa(3.23, .23, .3, M.preto, PO, 2.22, b)); // moldura preta do vão
    const ma = new T.Group(); for (let i = 0; i <= 4; i++) ma.add(caixa(4.6, i % 4 ? .07 : .12, .08, M.preto, 0, 0, i * .42)); for (const x of [-2.28, 0, 2.28]) ma.add(caixa(.08, .13, 1.75, M.preto, x, 0, .84)); ma.add(caixa(4.6, .02, 1.7, liso(0x5b666c, { transparent: true, opacity: .55, roughness: .15, depthWrite: false }), 0, .06, .84)); ma.position.set(-a + 2.32, 2.9, b + .1); g.add(ma, barra([-a + 4.55, zt - .12, b + .14], [-a + 4.55, 2.95, b + 1.75], .06, M.cinza));
    g.add(caixa(w + .1, 1.1, 3.75, M.concreto, 0, -.53, b + 1.87), caixa(1.8, 2.0, .5, M.cimento, a - 2, f + .55, -b - 1.45), caixa(.7, .55, .04, M.branco, a - 1.75, f + 1.05, -b - 1.72));
    return g;
  },
  // Anexo antigo: reboco verde-água, muito manchado do lado do beco (sul); porta e barrado escuro do lado da varanda (leste); telhado de quatro águas
  anexo({ w, d, h }) {
    const g = new T.Group(), a = w / 2, b = d / 2, par = mat({ map: rep(reboco(), 1, 1), color: 0xaed3c8 }), velho = mat({ map: rep(reboco_velho(), 1, 1) }), escuro = liso(0x6b3034), zp = 1.35, L = .95, alt = 2.05, galv = liso(0x8f9a9e, { roughness: .45, metalness: .35 }), tab = mat({ map: rep(tabuas(), .3, 1), color: 0x7d6a5a });
    g.add(caixa(w - .3, h + .6, d - .06, velho, -.15, h / 2 - .3, 0), parede([[-b, -.6], [b, -.6], [b, h], [-b, h]], [vao(zp, -.02, L, alt)], par, 'z', a - .08, .16));
    for (const [z0, z1] of [[-b, zp - L / 2], [zp + L / 2, b]]) g.add(parede([[z0, -.5], [z1, -.5], [z1, .72 - (z1 + b) * .03], [z0, .72 - (z0 + b) * .03]], [], escuro, 'z', a + .012, .02)); // barrado que acompanha o chão
    g.add(caixa(.05, alt, L, M.escuro, a - .14, alt / 2, zp), caixa(.2, .12, L + .3, par, a, alt + .06, zp)); for (const s of [-1, 1]) g.add(caixa(.2, alt, .12, liso(0xb9b39c), a, alt / 2, zp + s * (L / 2 + .06)));
    g.add(caixa(.02, .5, .3, liso(0xc4c4b4), a + .015, 1.15, b - .5)); for (const q of [-.13, .13]) g.add(caixa(.03, .05, .16, M.escuro, a + .02, 1.15 + q, b - .5)); // caixa embutida na parede
    g.add(caixa(.06, .22, d + .6, tab, a + .42, h - .06, 0), caixa(.13, .13, d + 1, galv, a + .58, h - .1, 0)); // tábua do beiral e calha
    g.add(caixa(1.05, .5, .06, M.escuro, -.6, 1.75, b - .01)); for (let i = 0; i < 4; i++) g.add(caixa(1, .05, .08, M.porta, -.6, 1.58 + i * .12, b + .02)); // veneziana de madeira
    const A = a + .55, B = b + .55, y0 = h - .08, y1 = h + 1.75, topo = .5, pos = [], uv = [], face = (p, eixo) => { for (const q of p) { pos.push(...q); uv.push(q[eixo] / 1.6, Math.hypot(q[1] - y0, A - topo) / 1.6 * ((q[1] - y0) / (y1 - y0))); } };
    const c = [[-A, y0, B], [A, y0, B], [A, y0, -B], [-A, y0, -B]], e = [-topo, y1, 0], f = [topo, y1, 0];
    face([c[0], c[1], f, c[0], f, e], 0); face([c[1], c[2], f], 2); face([c[2], c[3], e, c[2], e, f], 0); face([c[3], c[0], e], 2);
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.computeVertexNormals(); const mt = mat({ map: telha(), color: 0x9a8c84, side: T.DoubleSide }); g.add(malha(ge, mt));
    for (const p of c) g.add(barra(p, p[0] < 0 ? e : f, .14, mt)); for (const [p, q] of [[c[0], c[1]], [c[1], c[2]], [c[2], c[3]], [c[3], c[0]]]) g.add(barra(p, q, .1, M.barrado)); return g;
  },
  // o galinheiro: frente de tábuas com porta em Z entre duas telas, empena larga à frente e base de tijolo (vídeo IMG_6632)
  cabana({ w, d, h }) {
    const g = new T.Group(), a = w / 2, b = d / 2, topo = h + .6, mt = mat({ map: rep(tabuasVelhas(), .3, .28), color: 0xd6c6b4 }), cla = mat({ map: rep(tabuasVelhas(), .35, .3), color: 0xffffff, emissive: 0x3c3a37 }), sa = liso(0x8a7362), por = liso(0xa07a5c);
    const base = mat({ map: rep(tijolo(), 1, 1), color: 0x9a8478 });
    g.add(caixa(w + .06, 1.5, d + .06, base, 0, -.73, 0), caixa(w - .1, .04, d - .1, M.concreto, 0, .04, 0));
    // z positivo fica à esquerda de quem olha a frente
    g.add(parede([[-b, 0], [b, 0], [b, h], [0, topo], [-b, h]], [], mt, 'z', -a), parede([[-a, 0], [a, 0], [a, h], [-a, h]], [], mt, 'x', b), parede([[-a, 0], [a, 0], [a, h], [-a, h]], [], mt, 'x', -b));
    const fr = caixa(.08, h, d, mt, a - .04, h / 2, 0); g.add(fr);
    const janela = (x, z, l, solta) => {
      g.add(caixa(.03, 1.05, l, M.escuro, x + .01, 1.42, z), caixa(.03, .36, l, M.escuro, x + .01, .5, z), caixa(.05, solta ? .95 : .5, l + .06, M.tela, x + .04, solta ? 1.5 : 1.72, z));
      for (const y of [.28, .72, .86, 1.98]) g.add(caixa(.07, .07, l + .14, sa, x + .03, y, z)); for (const s of [-1, 1]) g.add(caixa(.07, 1.74, .07, sa, x + .03, 1.13, z + s * (l / 2 + .04)));
    };
    janela(a, b - .62, .82, true); janela(a, -b + .66, .95, false);
    const pz = .22; g.add(caixa(.05, 1.98, .7, M.escuro, a + .02, 1, pz)); for (const y of [.06, 1, 1.94]) g.add(caixa(.06, .1, .74, por, a + .06, y, pz)); for (const s of [-1, 1]) g.add(caixa(.06, 1.98, .09, por, a + .06, 1, pz + s * .35));
    g.add(barra([a + .07, .1, pz + .3], [a + .07, .95, pz - .3], .09, por, .04), barra([a + .07, 1.05, pz + .3], [a + .07, 1.9, pz - .3], .09, por, .04));
    for (const z of [-b + .06, b - .06]) g.add(caixa(.14, h, .14, sa, a, h / 2, z));
    g.add(caixa(1.3, .95, .04, M.tela, a - .85, 1.5, -b - .05));
    g.add(agua(-a - .4, a + .65, 0, topo + .1, b + .45, h - .2, telha(), 1.6), agua(-a - .4, a + .65, 0, topo + .1, -b - .45, h - .2, telha(), 1.6));
    const em = parede([[-b - .35, h - .52], [b + .35, h - .52], [b + .35, h - .12], [0, topo], [-b - .35, h - .12]], [], cla, 'z', a + .52); g.add(em);
    const ra = caixa(1.9, .14, d - .1, M.concreto, a + .95, -.12, 0); ra.rotation.z = -.13; g.add(ra, caixa(1.7, .9, d - .3, base, a + .85, -.65, 0)); return g;
  },
  // Cobertura clara em arco, comprida em z
  telado({ w, d, h }, fechado = false) {
    const g = new T.Group(), a = w / 2, b = d / 2, n = Math.max(3, Math.round(d / 2.9)), pos = [], ix = [], K = 14;
    for (let j = 0; j <= n * 4; j++) for (let i = 0; i <= K; i++) { const t = i / K * Math.PI, z = -b + d * j / (n * 4), barriga = Math.abs(Math.sin(j / 4 * Math.PI)) * .1; pos.push(-Math.cos(t) * (a + .15), h - .25 + Math.sin(t) * (1.05 - barriga), z); if (i && j) { const q = j * (K + 1) + i; ix.push(q - 1, q, q - K - 2, q, q - K - 1, q - K - 2); } }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setIndex(ix); ge.computeVertexNormals(); g.add(malha(ge, M.tela));
    for (let j = 0; j <= n; j++) for (const x of [-a, a]) g.add(caixa(.14, h, .14, M.cinza, x, h / 2, -b + d * j / n)); for (const x of [-a, a]) g.add(caixa(.1, .1, d, M.cinza, x, h - .25, 0));
    if (fechado) { for (const x of [-a, a]) { g.add(caixa(.02, h - .5, d, M.filo, x, h / 2 + .1, 0), caixa(.2, .5, d + .2, mat({ map: rep(tijolo(), 5, .4) }), x, .1, 0)); } for (const z of [-b, b]) { g.add(caixa(w, h - .3, .02, M.filo, 0, h / 2 + .1, z), caixa(w + .2, .5, .2, mat({ map: rep(tijolo(), 5, .4) }), 0, .1, z)); } }
    const fo = [], r = sorte(d * 7 | 0); for (const x of fechado ? [-a * .55, 0, a * .55] : [-a * .6, a * .05, a * .62]) { g.add(caixa(w * .2, fechado ? .1 : .25, d - 1.2, fechado ? M.viga : M.terra, x, fechado ? .85 : .1, 0)); for (let z = -b + .9; z < b - .8; z += .5) fo.push(new T.IcosahedronGeometry(.24 + r() * .16, 1).scale(1, .8, 1).translate(x + (r() - .5) * .35, fechado ? 1.15 : .4 + r() * .15, z)); }
    g.add(malha(mergeGeometries(fo), M.folha)); return g;
  },
  // Galinheiro: tábuas em pé sobre base de tijolo, telha cerâmica de uma água
  galinheiro({ w, d, h }) {
    const g = new T.Group(), a = w / 2, b = d / 2, mt = mat({ map: rep(tabuasVelhas(), .3, .3), side: T.DoubleSide, color: 0xb8b2aa });
    g.add(caixa(w + .1, .9, d + .1, mat({ map: rep(tijolo(), 2, .7) }), 0, -.05, 0)); for (const s of [-1, 1]) g.add(parede([[-b, .4], [b, .4], [b, h], [-b, h]], s < 0 ? [vao(-.7, 1.2, .9, .7), vao(.7, 1.2, .9, .7)] : [], mt, 'z', s * a, .06), parede([[-a, .4], [a, .4], [a, h], [-a, h]], [], mt, 'x', s * b, .06));
    g.add(agua(-a - .35, a + .35, b + .4, h + .3, -b - .4, h - .05, telha(), 1.6)); return g;
  },
  teladoFechado: o => MODELOS.telado(o, true),
};

// ---------- cercas, muros, postes ----------
const nivelDe = (it, z) => { const z0 = it.pts[0][1], z1 = it.pts.at(-1)[1]; return it.nivel[0] + (it.nivel[1] - it.nivel[0]) * Math.min(1, Math.max(0, (z - z0) / (z1 - z0))); };
export function criarCercas(cena, lista = sitio.itens) {
  const g = new T.Group(), grupos = new Map(); cena.add(g);
  const junta = (m, geo) => { if (!grupos.has(m)) grupos.set(m, []); grupos.get(m).push(geo.index ? geo.toNonIndexed() : geo); };
  const trecho = (a, b, h, e, m, ya = 0, yb = ya) => { const [x0, z0] = a, [x1, z1] = b, c = Math.hypot(x1 - x0, z1 - z0), y0 = altura(x0, z0) + ya, y1 = altura(x1, z1) + yb; junta(m, new T.BoxGeometry(Math.hypot(c, y1 - y0) + .02, h, e).rotateZ(Math.atan2(y1 - y0, c)).rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); };
  const mArame = mat({ map: rep(arame(), 1, 1), transparent: true, side: T.DoubleSide, depthWrite: false }), mPe = mat({ map: rep(tabuas(), 1, .5), color: 0xa9735a }), veioDeitado = (() => { const t = rep(veio(), .5, .9); t.rotation = Math.PI / 2; return t; })(), mGasta = mat({ map: veioDeitado, color: 0x8a857c }), mGasta2 = mat({ map: veioDeitado, color: 0x9d8f7e }), mTratada = mat({ map: rep(veio(), .6, .6), color: 0x9a9468 });
  const passos = (pts, p) => { const c = comprimento(pts), n = Math.max(1, Math.round(c / p)); return Array.from({ length: n + 1 }, (_, i) => aoLongo(pts, Math.min(c * i / n, c - 1e-3))); };
  const poste = ([x, z], h, e, m) => junta(m, new T.BoxGeometry(e, h + .5, e).translate(x, altura(x, z) + h / 2 - .25, z));
  for (const it of lista.filter(i => i.tipo === 'cerca' && i.estilo)) {
    if (it.estilo === 'tabuas') { const p = passos(it.pts, 2.4); p.forEach(q => poste(q, 1.45, .17, mGasta)); for (let i = 1; i < p.length; i++) { for (const y of [.3, .62, .94, 1.26]) trecho(p[i - 1], p[i], .17, .05, i % 3 ? mGasta : mGasta2, y); trecho(p[i - 1], p[i], .13, .04, mGasta2, i % 2 ? .3 : 1.26, i % 2 ? 1.26 : .3); } }
    if (it.estilo === 'concreto') { const p = passos(it.pts, 2.1); p.forEach(q => poste(q, 1.55, .13, M.concreto)); for (let i = 1; i < p.length; i++) { trecho(p[i - 1], p[i], .55, .16, M.cimento, .05); for (const y of [.55, .85, 1.15, 1.42]) trecho(p[i - 1], p[i], .018, .018, M.ferro, y); } }
    if (it.estilo === 'galinheiro') { // tela alta em mourões, com uma fiada de tábuas ou alvenaria no pé (vídeos IMG_6632 e IMG_6649)
      const p = passos(it.pts, 2.1), al = it.altura ?? 1.9; p.forEach(q => poste(q, al + .1, .11, M.cinza));
      for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], ya = altura(...a), yb = altura(...b), c = Math.hypot(b[0] - a[0], b[1] - a[1]), q = new T.PlaneGeometry(1, 1), n = q.attributes.position, u = q.attributes.uv;
        for (let k = 0; k < 4; k++) { const t = n.getX(k) + .5, v = n.getY(k) + .5; n.setXYZ(k, a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + v * al, a[1] + (b[1] - a[1]) * t); u.setXY(k, t * c / .28, v * al / .28); } q.computeVertexNormals(); junta(mArame, q);
        if (it.pe) trecho(a, b, it.pe + .2, .1, mPe, it.pe / 2 - .1); }
      continue;
    }
    if (it.estilo === 'tela') { const p = passos(it.pts, 1.9); p.forEach((q, i) => poste(q, 1.45, i === 0 || i === p.length - 1 ? .24 : .07, i === 0 || i === p.length - 1 ? mTratada : M.ferro)); for (let i = 1; i < p.length; i++) { for (const y of [.18, 1.35]) trecho(p[i - 1], p[i], .07, .05, M.ferro, y); for (const y of [.45, .75, 1.05]) trecho(p[i - 1], p[i], .015, .015, M.ferro, y); for (let k = 1; k < 9; k++) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 9, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 9; junta(M.ferro, new T.BoxGeometry(.015, 1.2, .015).translate(x, altura(x, z) + .75, z)); } } }
  }
  // quadro de tubo com tela, de a até b, com o pé em ya e altura h
  const quadro = (a, b, ya, h, e = .05, meio = 0) => {
    const y = p => altura(...p) + ya, cx = Math.hypot(b[0] - a[0], b[1] - a[1]), em = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    trecho(a, b, e, e, M.tubo, ya + e / 2); trecho(a, b, e, e, M.tubo, ya + h - e / 2);
    for (const t of [0, ...Array.from({ length: meio }, (_, i) => (i + 1) / (meio + 1)), 1]) { const p = em(t); junta(M.tubo, new T.BoxGeometry(e, h, e).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(p[0], y(a) + (y(b) - y(a)) * t + h / 2, p[1])); }
    for (let d = .075; d < cx - .04; d += .075) { const t = d / cx, p = em(t); junta(M.ferro, new T.BoxGeometry(.008, h - .06, .008).translate(p[0], y(a) + (y(b) - y(a)) * t + h / 2, p[1])); }
    for (let k = .25; k < h - .1; k += .25) trecho(a, b, .009, .009, M.ferro, ya + k);
  };
  const mLimo = mat({ map: rep(reboco_velho(), 1, 1), color: 0xcfa88e });
  for (const it of lista.filter(i => i.estilo === 'mureta')) {
    let resto = 0; for (let s = 1; s < it.pts.length; s++) {
      const p = passos([it.pts[s - 1], it.pts[s]], 2.4); if (s === 1) poste(p[0], it.base + 1.12, .17, M.concreto);
      for (let i = 1; i < p.length; i++, resto++) {
        const a = p[i - 1], b = p[i], drena = it.vao && resto < 2; // vão para a enxurrada: só a viga de cima encosta
        if (drena) trecho(a, b, .16, .2, mLimo, it.base - .08); else { trecho(a, b, it.base + .6, .24, mLimo, it.base / 2 - .3); trecho(a, b, .05, .27, M.cinza, it.base - .02); }
        if (it.drenos) { const q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; junta(M.escuro, new T.CylinderGeometry(.06, .06, .27, 10).rotateX(Math.PI / 2).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(q[0], altura(...q) + .24, q[1])); }
        poste(b, it.base + 1.12, .17, M.concreto); quadro(a, b, it.base + .04, 1.02, .04, 1);
      }
    }
  }
  for (const it of lista.filter(i => i.estilo === 'portao')) { // batente, vão livre, folha de correr parada na outra ponta
    const [w, f, e] = it.pts, u = [(e[0] - w[0]), (e[1] - w[1])], n = Math.hypot(...u), ux = u[0] / n, uz = u[1] / n, em = (p, d, l = 0) => [p[0] + ux * d - uz * l, p[1] + uz * d + ux * l];
    trecho(em(w, -.2), em(e, .1), .04, .07, M.ferro, .02); // trilho
    quadro(em(f, 0, -.1), em(e, -.12, -.1), .1, it.altura ?? 1.5, .1, 1);
    for (const t of [.18, .82]) { const c = Math.hypot(e[0] - f[0], e[1] - f[1]), q = em(f, c * t, -.1); junta(M.escuro, new T.CylinderGeometry(.07, .07, .06, 12).rotateX(Math.PI / 2).translate(q[0], altura(...q) + .08, q[1])); }
    const placa = (p, r, y) => junta(M.preto, new T.CylinderGeometry(r, r, .025, 5).rotateX(Math.PI / 2).rotateZ(Math.PI).rotateY(-Math.atan2(uz, ux)).translate(p[0], altura(...p) + y, p[1]));
    placa(em(f, 1.15, -.03), .46, .92);
    for (const l of [-.24, .1]) { junta(M.tubo, new T.BoxGeometry(.13, 2.1, .1).translate(...(q => [q[0], altura(...q) + .85, q[1]])(em(e, .02, l)))); junta(M.tubo, new T.BoxGeometry(.12, 1.9, .09).translate(...(q => [q[0], altura(...q) + .75, q[1]])(em(w, 0, l)))); }
    const ped = it.pedestre ? [w[0] - .05, w[1] + .1] : em(w, -.05, .05), fim = it.pedestre || em(w, -1.15, .3); quadro(fim, ped, .12, 1.72, .07); if (!it.pedestre) placa([(ped[0] + fim[0]) / 2, (ped[1] + fim[1]) / 2 + .05], .28, .95);
  }
  const mPedra = mat({ map: rep(pedra(), .5, .5) }), mTij = mat({ map: rep(tijolo(), .8, .8), color: 0xc9b09a }), mObra = mat({ map: rep(tijoloObra(), .42, 1.35) }), mForma = mat({ map: rep(reboco(), .5, .5), color: 0x94785f });
  // pedras de campo grandes e arredondadas, assentadas em massa clara; as de cima passam um pouco da borda
  const mRelva = liso(0x74823a), mMassa = mat({ map: rep(reboco(), 1, 1), color: 0x8f8172 }), tonsP = [0x5f5550, 0x6f5d54, 0x7d6a5e, 0x544c49, 0x86695a, 0x746a63].map(c => liso(c, { roughness: .95 })), rp = sorte(83);
  const pedras = (a, b, ya, yb, gr = 1) => { const c = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / c, uz = (b[1] - a[1]) / c;
    for (const s of [-1, 1]) { const mx = (a[0] + b[0]) / 2 - uz * s * .6, mz = (a[1] + b[1]) / 2 + ux * s * .6, chao = altura(mx, mz) - .12; for (let y = (ya + yb) / 2 - .14, f = 0; y > chao && f < 7; f++) { const al = (.11 + rp() * .09) * gr, dois = rp() < .5 / gr ** 3 ? 2 : 1; for (let k = 0; k < dois; k++) { const t = (k + .25 + rp() * .5) / dois, l = (dois > 1 ? .095 : .16) + rp() * .06, ge = new T.IcosahedronGeometry(1, 1), q = ge.attributes.position, j = rp() * 9; for (let v = 0; v < q.count; v++) { const n = 1 + .13 * Math.sin(q.getX(v) * 3 + j) * Math.cos(q.getY(v) * 4 + j * 2); q.setXYZ(v, q.getX(v) * n, q.getY(v) * n, q.getZ(v)); }
      junta(tonsP[rp() * 6 | 0], ge.scale(l, al * .82, .11).rotateZ((rp() - .5) * .5).rotateY(-Math.atan2(uz, ux)).translate(a[0] + ux * c * t - uz * s * .19, y + (ya - yb) * (.5 - t), a[1] + uz * c * t + ux * s * .19)); } y -= al * 1.62; } }
    const ge = new T.IcosahedronGeometry(1, 1).scale((.13 + rp() * .08) * gr, (.06 + rp() * .05) * gr, .18 + rp() * .05).rotateY(rp() * 3).translate((a[0] + b[0]) / 2, (ya + yb) / 2 - .02 + rp() * .03, (a[1] + b[1]) / 2); junta(tonsP[rp() * 6 | 0], ge); };
  for (const it of lista.filter(i => i.tipo === 'muro')) {
    if (it.estilo === 'cercaviva') { const c = comprimento(it.pts), r = sorte(77), geos = [], mV = mat({ color: 0xffffff, map: folhas('arbusto'), alphaTest: .3, side: T.DoubleSide, vertexColors: false }), nu = [];
      for (let d = 0; d < c; d += .9) { const [x, z] = aoLongo(it.pts, d), y = altura(x, z), h = it.altura * (.85 + r() * .25); nu.push(new T.IcosahedronGeometry(1, 1).scale(.62, h / 2.35, .6).translate(x, y + h / 2 - .1, z)); for (let k = 0; k < 58; k++) { const a = r() * 6.28, t = r() * .7 + .5, yy = .2 + r() * (h - .1); geos.push(new T.PlaneGeometry(t, t).rotateX(r() * 3).rotateY(r() * 6.28).translate(x + Math.cos(a) * .85, y + yy, z + Math.sin(a) * .95)); } }
      const f = malha(mergeGeometries(geos), mV), no = f.geometry.attributes.normal; for (let i = 0; i < no.count; i++) no.setXYZ(i, no.getX(i) * .3, .9, no.getZ(i) * .3); mV.color.set(0x5f7038); g.add(f, malha(mergeGeometries(nu), liso(0x22331b))); continue; }
    if (it.nivel) { // topo em nível próprio, que desce de uma ponta à outra, com o pé enterrado
      const p = passos(it.pts, .35), nv = it.nivel, ac = [0], topo = i => { const d = Math.min(ac.at(-1), ac.at(-1) * i / (p.length - 1)); let k = 1; while (k < ac.length - 1 && ac[k] < d) k++; return nv.length === 2 ? nv[0] + (nv[1] - nv[0]) * i / (p.length - 1) : nv[k - 1] + (nv[k] - nv[k - 1]) * (d - ac[k - 1]) / (ac[k] - ac[k - 1]); };
      for (let k = 1; k < it.pts.length; k++) ac.push(ac[k - 1] + Math.hypot(it.pts[k][0] - it.pts[k - 1][0], it.pts[k][1] - it.pts[k - 1][1])); // nivel com um valor por ponto acompanha o traçado
      for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], c = Math.hypot(b[0] - a[0], b[1] - a[1]) + .06, y = (topo(i - 1) + topo(i)) / 2, pe = Math.min(altura(...a), altura(...b)) - .3, h = Math.max(.4, y - pe), poe = (mt, al, e, yy, incl = 0) => junta(mt, new T.BoxGeometry(c, al, e).rotateZ(incl).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, yy, (a[1] + b[1]) / 2)); if (it.estilo === 'pedra') { const d = topo(i) - topo(i - 1), bl = new T.BoxGeometry(c, h, .4), q = bl.attributes.position; for (let k = 0; k < q.count; k++) if (q.getY(k) > 0) q.setY(k, q.getY(k) - .05 + d * q.getX(k) / c); junta(mMassa, bl.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, y - h / 2, (a[1] + b[1]) / 2)); pedras(a, b, topo(i - 1), topo(i), i < p.length * .45 ? 1.4 : 1); { const nx = -(b[1] - a[1]) / c, nz = (b[0] - a[0]) / c, k = altura((a[0] + b[0]) / 2 + nx * 1.6, (a[1] + b[1]) / 2 + nz * 1.6) > altura((a[0] + b[0]) / 2 - nx * 1.6, (a[1] + b[1]) / 2 - nz * 1.6) ? 1 : -1, bg = new T.BoxGeometry(c + .12, .7, 1), u = bg.attributes.position; for (let v = 0; v < u.count; v++) if (u.getY(v) > 0) u.setY(v, u.getY(v) + d * u.getX(v) / c); junta(mRelva, bg.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2 + nx * k * .62, y - .42, (a[1] + b[1]) / 2 + nz * k * .62)); } continue; } poe(mObra, h - .2, .22, y - .2 - (h - .2) / 2); poe(mForma, .28, .29, y - .1, Math.atan2(topo(i) - topo(i - 1), c)); }
      if (it.estilo === 'pedra') continue; const F = new T.Shape(it.pts.map(([x, z]) => new T.Vector2(x, z))), ge = new T.ShapeGeometry(F), q = ge.attributes.position; // terra dentro, na mesma descida
      for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getY(i); q.setXYZ(i, x, nivelDe(it, z) - .12, z); } ge.index.array.reverse(); ge.computeVertexNormals(); junta(M.terra, ge);
      continue;
    }
    const p = passos(it.pts, .7), m = it.estilo === 'pedra' ? mPedra : mTij; for (let i = 1; i < p.length; i++) { trecho(p[i - 1], p[i], it.altura + .5, it.estilo === 'pedra' ? .5 : .24, m, it.altura / 2 - .25); if (it.estilo === 'tijolo' && it.altura > .3) trecho(p[i - 1], p[i], .12, .27, M.cinza, it.altura); }
  }
  for (const [m, l] of grupos) g.add(malha(mergeGeometries(l), m));
  return g;
}
export function criarPostes(cena, it) {
  const g = new T.Group(); cena.add(g); const topo = it.pts.map(([x, z], i) => { const p = malha(new T.CylinderGeometry(.1, .17, it.altura + .6, 8), i === it.pts.length - 1 ? M.cinza : M.concreto), y = altura(x, z); p.position.set(x, y + it.altura / 2 - .3, z); g.add(p); return new T.Vector3(x, y + it.altura - .25, z); });
  const fio = (a, b, q) => g.add(new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 17 }, (_, k) => { const t = k / 16, v = a.clone().lerp(b, t); v.y -= q * 4 * t * (1 - t); return v; })), new T.LineBasicMaterial({ color: 0x23211f, transparent: true, opacity: .7 })));
  for (let i = 1; i < topo.length; i++) for (const d of [0, -.35]) fio(topo[i - 1].clone().setY(topo[i - 1].y + d), topo[i].clone().setY(topo[i].y + d), .9); return g;
}

// ---------- material de obra, lenha, animais ----------
const ovelha = cor => { const e = (x, y, z, a, b, c) => new T.SphereGeometry(1, 10, 8).scale(a, b, c).translate(x, y, z), g = new T.Group(); g.add(malha(mergeGeometries([e(0, .62, 0, .5, .3, .27), e(.42, .72, 0, .2, .22, .18)]), liso(cor)), malha(mergeGeometries([e(.66, .78, 0, .17, .1, .09), ...[[.28, .13], [.28, -.13], [-.3, .13], [-.3, -.13]].map(([x, z]) => new T.CylinderGeometry(.035, .03, .42, 5).translate(x, .2, z))]), liso(cor === 0x2a2422 ? 0x1c1817 : 0x6d5a48))); return g; };
const monte = (m, w, h) => { const g = new T.SphereGeometry(1, 24, 10, 0, 6.2832, 0, 1.57), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); p.setXYZ(i, x * w, Math.pow(y, 1.5) * h * (.9 + .15 * Math.sin(x * 9 + z * 7)) - .05, z * w); } g.computeVertexNormals(); return malha(g, m); };
export const OBJ = {
  // pilha comprida de varas e tábuas finas cinzentas, com sobras espalhadas ao lado (IMG_6622)
  varas() { const r = sorte(15), P = [], cores = [0xb4a692, 0x9d9183, 0x8c7d6d, 0xc4b8a4, 0x7d7064], poe = (ge, k) => { const q = ge.index ? ge.toNonIndexed() : ge, n = q.attributes.position.count, c = cc.set(cores[k % 5]).multiplyScalar(.85 + r() * .3), C = []; for (let i = 0; i < n; i++) C.push(c.r, c.g, c.b); q.setAttribute('color', new T.Float32BufferAttribute(C, 3)); P.push(q); };
    for (let i = 0; i < 95; i++) { const y = .06 + (i / 95) * 1.45, c = 2.6 + r() * 1.5, ra = .035 + r() * .045, m = (1.6 - y) * .62; const ge = i % 4 ? new T.CylinderGeometry(ra, ra * 1.25, c, 7) : new T.BoxGeometry(.16, c, .035).rotateY(r() * 3); poe(ge.rotateX(Math.PI / 2).rotateX((r() - .5) * .16).rotateY((r() - .5) * .3).translate((r() - .5) * 2 * m, y, (r() - .5) * .9), r() * 5 | 0); }
    for (let i = 0; i < 26; i++) { const c = .7 + r() * 1.3; poe(new T.BoxGeometry(.08 + r() * .14, .03, c).rotateX((r() - .5) * .25).rotateY(.35 + (r() - .5) * 1.1).translate((r() - .3) * 1.3, .05 + r() * .3 * (1 - i / 40), -2.1 - r() * 1.7), r() * 5 | 0); }
    return malha(mergeGeometries(P), mat({ map: null, vertexColors: true })); },
  lenha() { const r = sorte(9), l = []; for (let i = 0; i < 46; i++) { const c = 1.6 + r() * 1.2, y = .1 + r() * r() * 1.0; l.push(new T.CylinderGeometry(.06 + r() * .05, .06 + r() * .06, c, 6).rotateX(Math.PI / 2).rotateY((r() - .5) * .4).translate((r() - .5) * 1.1 * (1.2 - y), y, (r() - .5) * 1.6)); } return malha(mergeGeometries(l), liso(0x8d7a66)); },
  monteTerra: () => monte(M.terra, 1.2, 1.05), monteBrita: () => monte(M.brita, 1.35, .85), lonaBranca: () => monte(liso(0xdedbd4, { roughness: .6 }), 1.7, .95),
  tijolos() { const g = caixa(1.3, 1.15, 2, mat({ map: rep(tijolo(), .9, 1), color: 0xe6a27c }), 0, .57, 0); return g; },
  entradaLuz() { const g = new T.Group(); g.add(caixa(1.1, 1.6, .45, M.cimento, 0, .8, 0), caixa(.5, .45, .06, M.branco, 0, 1.2, .24)); return g; },
  postinhoLuz() { const g = new T.Group(); g.add(caixa(.09, 4.2, .09, M.ferro, 0, 2.1, 0), caixa(.9, .06, .06, M.ferro, -.4, 4.2, 0), caixa(.4, .1, .2, M.branco, -.9, 4.2, 0), caixa(.5, .65, .4, M.branco, .4, .32, .1)); return g; },
  ganso() { const g = malha(mergeGeometries([new T.SphereGeometry(1, 10, 8).scale(.28, .16, .16).translate(0, .12, 0), new T.CylinderGeometry(.035, .05, .34, 6).translate(.2, .34, 0), new T.SphereGeometry(.065, 8, 6).translate(.23, .53, 0)]), M.branco); g.userData.nado = true; return g; },
  betoneira() { const g = new T.Group(), t = malha(new T.SphereGeometry(.5, 12, 9).scale(.85, 1.1, .85), M.escuro); t.position.y = .95; g.add(t, caixa(1.2, .08, .5, M.ferro, 0, .4, 0)); for (const s of [-1, 1]) { const r = malha(new T.CylinderGeometry(.2, .2, .1, 14).rotateX(Math.PI / 2), M.escuro); r.position.set(-.4, .2, s * .32); g.add(r); } return g; },
  tambor() { const t = malha(new T.CylinderGeometry(.29, .29, .88, 16), liso(0x2a5a96, { roughness: .5 })), g = new T.Group(); t.position.y = .44; g.add(t); return g; },
  anel() { const g = malha(new T.TorusGeometry(.34, .06, 6, 20).rotateX(Math.PI / 2), M.concreto); g.position.y = .05; const o = new T.Group(); o.add(g); return o; },
  lajota: () => { const o = new T.Group(); o.add(caixa(.44, .03, .46, liso(0xa8694a), 0, .012, 0)); return o; },
  escada() { const o = new T.Group(); for (let i = 0; i < 3; i++) o.add(caixa(1.3, .3 * (i + 1), .4, M.cimento, 0, .15 * (i + 1), .4 - i * .4)); return o; },
  toco() { const t = malha(new T.CylinderGeometry(.3, .38, 1.5, 12), liso(0x5a4a3e)), o = new T.Group(); t.position.y = .7; o.add(t); return o; },
  // embarcadouro: arrimo de alvenaria com um painel de tábuas de cada lado e, no vão, a rampa que entra em ângulo reto e desce para o curral (vídeo IMG_6632)
  // x corre ao longo do arrimo, z positivo olha para o pátio, onde o caminhão encosta
  embarcadouro() {
    const o = new T.Group(), base = mat({ map: rep(reboco(), .7, .7), color: 0x86705f }), tij = mat({ map: rep(tijolo(), .8, .8), color: 0x8f7264 }), t = mat({ map: rep(veio(), .35, .8), color: 0x7d786f }), S = 1.2, F = 3.9, larg = 1.24;
    o.add(caixa(1.95, S + .5, .26, tij, -1.72, S / 2 - .25, 0), caixa(1.95, .2, .3, base, -1.72, S - .1, 0), caixa(1.95, .2, .3, base, -1.72, .35, 0), caixa(1.95, S + .15, .26, base, 1.72, (S - .35) / 2 - .25, -.05));
    o.add(caixa(1.5, S + .5, .42, base, 0, S / 2 - .25, .02), caixa(1.62, .2, .52, base, 0, S - .1, .03));
    for (const [x, h, e] of [[-2.68, 3.7, .11], [-.74, 3.05, .17], [.74, 3.05, .15], [2.68, 3.4, .12]]) o.add(caixa(e, h, e, t, x, h / 2, .1));
    for (const y of [1.52, 2.0, 2.48]) o.add(caixa(1.98, .16, .05, t, -1.72, y, .2)); for (const y of [1.3, 1.68, 2.08, 2.48]) o.add(caixa(1.98, .16, .05, t, 1.72, y, .2));
    // corredor: piso inclinado e guardas de tábuas que descem junto
    const piso = new T.BoxGeometry(larg, 1, F), q = piso.attributes.position; for (let k = 0; k < q.count; k++) { const z = q.getZ(k) - F / 2 - .15, f = -(z + .15) / F, c = S - .05 + (.08 - S + .05) * f; q.setXYZ(k, q.getX(k), q.getY(k) > 0 ? c : -.4, z); } piso.computeVertexNormals(); const pm = new T.Mesh(piso, base); pm.castShadow = pm.receiveShadow = true; o.add(pm);
    for (const s of [-1, 1]) { const x = s * (larg / 2 + .08); for (const y of [.28, .62, .96, 1.3]) o.add(barra([x, S + y, -.1], [x, .1 + y, -F - .15], .05, t, .16)); for (const f of [.5, 1]) { const y = S + (.1 - S) * f; o.add(caixa(.12, y + 1.75, .12, t, x + s * .07, (y + 1.45) / 2, -.15 - F * f)); } }
    return o;
  },
// Corredor coberto entre o Galpão 1 e o Depósito: telha baixa de zinco sobre esteios, aberto dos lados
  corredorCoberto() {
    const o = new T.Group(), c = 4.95, z = zinco([190, 184, 172]);
    for (let i = 0; i < 5; i++) for (const l of [-1, 1]) o.add(caixa(.14, 2.6, .14, M.viga, -c + .25 + (2 * c - .5) * i / 4, .95, l * 1.45));
    for (const l of [-1, 1]) o.add(caixa(2 * c, .12, .08, M.viga, 0, 2.2, l * 1.45), agua(-c, c, 0, 2.62, l * 1.8, 2.26, z, 2));
    return o;
  },
  esterco() { const o = new T.Group(), t = mat({ map: rep(tijolo(), 2, .5) }); o.add(caixa(5.4, 1.4, .2, t, 0, .2, -1.7), caixa(.2, 1.4, 3.4, t, 2.6, .2, 0), caixa(.2, 1.4, 3.4, t, -2.6, .2, 0), caixa(5, .24, 3.2, M.feno, 0, .12, 0)); return o; },
  banco() { const o = new T.Group(); for (const z of [-.12, .06, .24]) o.add(caixa(1.6, .05, .15, M.viga, 0, .45, z)); for (const y of [.65, .82]) o.add(caixa(1.6, .13, .04, M.viga, 0, y, -.24)); for (const x of [-.65, .65]) o.add(caixa(.07, .45, .45, M.ferro, x, .22, .06), caixa(.07, .9, .06, M.ferro, x, .45, -.22)); return o; },
  mesa() { const o = new T.Group(); o.add(caixa(2, .07, .85, M.viga, 0, .76, 0)); for (const z of [-.72, .72]) o.add(caixa(2, .06, .3, M.viga, 0, .45, z)); for (const x of [-.7, .7]) o.add(caixa(.1, .06, 1.6, M.viga, x, .4, 0), barra([x, 0, -.6], [x, .74, -.2], .09, M.viga), barra([x, 0, .6], [x, .74, .2], .09, M.viga)); return o; },
  fogo() { const o = new T.Group(), r = sorte(4), p = [], l = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; p.push(new T.IcosahedronGeometry(.17 + r() * .07, 1).scale(1.1, .8, 1).translate(Math.cos(a) * .95, .1, Math.sin(a) * .95)); } for (let i = 0; i < 6; i++) l.push(new T.CylinderGeometry(.05, .06, 1, 6).rotateZ(1.05).translate(.3, .24, 0).rotateY(i * 1.047)); const c = malha(new T.CylinderGeometry(.85, .85, .04, 24), M.escuro); c.position.y = .02; o.add(c, malha(mergeGeometries(p), liso(0x7d776e, { flatShading: true })), malha(mergeGeometries(l), M.roxo)); return o; },
  pedras() { const r = sorte(6), p = []; for (let i = 0; i < 6; i++) { const t = .25 + r() * .4; p.push(new T.IcosahedronGeometry(t, 1).scale(1.2, .75, 1).rotateY(r() * 6).translate((r() - .5) * 1.4, t * .4, (r() - .5) * 1.1)); } return malha(mergeGeometries(p), liso(0x7b746b, { flatShading: true })); },
  bebedouro() { const o = new T.Group(); o.add(caixa(2.2, .12, .9, M.concreto, 0, .06, 0)); for (const z of [-.4, .4]) o.add(caixa(2.2, .55, .1, M.concreto, 0, .3, z)); for (const x of [-1.05, 1.05]) o.add(caixa(.1, .55, .9, M.concreto, x, .3, 0)); o.add(caixa(2, .02, .7, liso(0x4e6a70, { roughness: .08, envMapIntensity: 1.6 }), 0, .47, 0)); return o; },
  vaca() { const e = (x, y, z, a, b, c) => new T.SphereGeometry(1, 12, 9).scale(a, b, c).translate(x, y, z), o = new T.Group(); o.add(malha(mergeGeometries([e(0, .98, 0, .82, .38, .33), e(.62, 1.05, 0, .32, .33, .25), e(1.08, 1.22, 0, .27, .15, .14), ...[[.6, .17], [.6, -.17], [-.6, .17], [-.6, -.17]].map(([x, z]) => new T.CylinderGeometry(.075, .055, .8, 7).translate(x, .4, z)), new T.CylinderGeometry(.02, .03, .7, 5).translate(-.83, .85, 0)]), liso(0x7a4526)), malha(mergeGeometries([e(1.28, 1.17, 0, .09, .09, .1), new T.ConeGeometry(.03, .18, 5).translate(1, 1.42, .1), new T.ConeGeometry(.03, .18, 5).translate(1, 1.42, -.1)]), liso(0xd9c9b2))); return o; },
  ovelha: () => ovelha(0xcdb596), ovelhaMarrom: () => ovelha(0x7a4a30), ovelhaPreta: () => ovelha(0x2a2422),
};
export function criarObjetos(cena, animais) {
  const g = new T.Group(); cena.add(g); const tanque = sitio.itens.find(i => i.nome === 'Tanque');
  for (const [k, x, z, giro, esc] of sitio.objetos ?? []) { const o = OBJ[k](); o.name = k; o.scale.setScalar(esc); o.rotation.y = giro; o.position.set(x, k === 'ganso' ? tanque.nivel : altura(x, z), z); (/ovelha|ganso/.test(k) ? animais : g).add(o); }
  return g;
}
// Como o canteiro pode ficar: flores e folhagens. Espécies ilustrativas, o dono ainda não disse quais.
export function criarCanteiro(cena) {
  const it = sitio.itens.find(i => i.nome === 'Canteiro do muro curvo'), muro = sitio.itens.find(i => i.nome === 'Muro curvo'), g = new T.Group(); g.visible = false; cena.add(g); if (!it || !muro) return g;
  const r = sorte(88), meio = k => { const q = it.pts.map(p => p[k]); return (Math.min(...q) + Math.max(...q)) / 2; }, [cx, cz] = [meio(0), meio(1)], lote = new Map(), poe = (cor, ge) => { if (!lote.has(cor)) lote.set(cor, []); lote.get(cor).push(ge.index ? ge.toNonIndexed() : ge); };
  poe(0x6d3d29, new T.CylinderGeometry(1.05, 1.15, .5, 24).scale(1, 1, 1.85).rotateX(-(muro.nivel[0] - muro.nivel[1]) / 5).translate(cx, nivelDe(muro, cz) - .2, cz));
  for (let i = 0; i < 110; i++) { const a = r() * 6.283, q = Math.sqrt(r()), x = cx + Math.cos(a) * q * 1.05, z = cz + Math.sin(a) * q * 1.95, y = nivelDe(muro, z) + .02, alto = (1 - q) * .75;
    if (i % 3) { for (let k = 0; k < 5; k++) { const h = .35 + alto + r() * .25, b = k * 1.26 + r(); poe([0x4d7f36, 0x6d9a42, 0x5a2f3d][i % 7 === 0 ? 2 : i % 2], new T.ConeGeometry(.06, h, 4).translate(0, h / 2, 0).rotateZ(.55).rotateY(b).translate(x, y, z)); } } else { const c = [0xd8452f, 0xf0c53a, 0xe98bb0, 0xf4f0e6, 0x8b5fb0][i / 3 % 5 | 0], h = .3 + alto * .7 + r() * .15; poe(0x5b8a3c, new T.IcosahedronGeometry(.16, 0).translate(x, y + h * .5, z)); for (let k = 0; k < 4; k++) poe(c, new T.IcosahedronGeometry(.055 + r() * .03, 0).translate(x + (r() - .5) * .3, y + h * .5 + .12 + r() * .1, z + (r() - .5) * .3)); } }
  for (const [c, l] of lote) g.add(malha(mergeGeometries(l), liso(c, { flatShading: true }))); return g;
}

// ---------- o que a pessoa inclui ----------
// Objetos com largura e comprimento próprios
const MEDIDOS = {
  canteiro({ w, d }) { const g = new T.Group(), r = sorte(w * 10 + d | 0), f = new Map(), poe = (c, q) => (f.has(c) || f.set(c, []), f.get(c).push(q)); g.add(caixa(w, .24, d, mat({ map: rep(tijolo(), w / 2, .2) }), 0, .06, 0), caixa(w - .2, .1, d - .2, M.terra, 0, .17, 0));
    for (let i = 0, n = Math.min(400, w * d * 9); i < n; i++) { const x = (r() - .5) * (w - .4), z = (r() - .5) * (d - .4), h = .22 + r() * .3; poe(0x5b8a3c, new T.IcosahedronGeometry(.15, 0).translate(x, .2 + h * .5, z)); if (i % 2) poe([0xd8452f, 0xf0c53a, 0xe98bb0, 0xf4f0e6, 0x8b5fb0][i % 5], new T.IcosahedronGeometry(.075, 0).translate(x + (r() - .5) * .2, .28 + h * .7, z + (r() - .5) * .2)); }
    for (const [c, l] of f) g.add(malha(mergeGeometries(l), liso(c, { flatShading: true }))); return g; },
  horta({ w, d }) { const g = new T.Group(), r = sorte(w * 7 + d | 0), l = []; g.add(caixa(w, .24, d, M.terra, 0, .08, 0)); for (const z of [-d / 2, d / 2]) g.add(caixa(w, .28, .06, M.viga, 0, .1, z)); for (const x of [-w / 2, w / 2]) g.add(caixa(.06, .28, d, M.viga, x, .1, 0));
    for (let x = -w / 2 + .3; x < w / 2 - .1; x += .42) for (let z = -d / 2 + .28; z < d / 2 - .1; z += .42) l.push(new T.IcosahedronGeometry(.15 + r() * .06, 1).scale(1, .75, 1).translate(x, .3, z)); if (l.length) g.add(malha(mergeGeometries(l), liso(0x77a043, { flatShading: true }))); return g; },
  pergolado({ w, d, h }) { const g = new T.Group(); for (const x of [-w / 2 + .1, w / 2 - .1]) for (const z of [-d / 2 + .1, d / 2 - .1]) g.add(caixa(.16, h + .5, .16, M.viga, x, h / 2 - .25, z)); for (const z of [-d / 2 + .1, d / 2 - .1]) g.add(caixa(w + .5, .2, .1, M.viga, 0, h, z)); for (let i = 0, n = Math.max(3, Math.round(w / .5)); i <= n; i++) g.add(caixa(.06, .16, d + .6, M.viga, -w / 2 + w * i / n, h + .17, 0)); return g; },
  trapiche({ w, d, h }) { const g = new T.Group(), n = Math.max(2, Math.round(w / .22)); for (let i = 0; i < n; i++) g.add(caixa(w / n - .025, .05, d, M.viga, -w / 2 + w * (i + .5) / n, h, 0)); for (const z of [-d / 2 + .15, d / 2 - .15]) { g.add(caixa(w, .14, .08, M.roxo, 0, h - .1, z)); for (let x = -w / 2 + .2; x <= w / 2; x += Math.max(1.4, (w - .4) / 3)) g.add(caixa(.14, h + 1.8, .14, M.roxo, x, h / 2 - .75, z)); } return g; },
};
// Faixa que acompanha o chão
function faixaNoChao([a, b], larg, m) { const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))), c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / c * larg / 2, nz = (b[0] - a[0]) / c * larg / 2, pos = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n; for (let k = 0; k <= 4; k++) { const s = 1 - k / 2, x = a[0] + (b[0] - a[0]) * t + nx * s, z = a[1] + (b[1] - a[1]) * t + nz * s; pos.push(x, altura(x, z) + .05, z); uv.push(k / 4 * larg / 2, t * c / 2); if (i && k) { const q = i * 5 + k; ix.push(q - 6, q - 5, q - 1, q - 1, q - 5, q); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.receiveShadow = true; return o; }
const mBritaChao = mat({ map: cascalho(), side: T.DoubleSide });
// Cercas, muros e caminhos já saem no lugar; o resto sai na origem, para quem chamou posicionar.
export const noLugar = o => !!o.estilo;
export function montarIncluido(o, pontas) {
  if (o.estilo) {
    if (o.estilo === 'brita') { const g = new T.Group(); g.add(faixaNoChao(pontas, o.d, mBritaChao)); return g; }
    if (o.estilo === 'lajota') { const g = new T.Group(), n = Math.max(1, Math.round(o.w / .72)); for (let i = 0; i < n; i++) { const [x, z] = aoLongo(pontas, o.w * (i + .5) / n), q = OBJ.lajota(); q.position.set(x, altura(x, z) + .01, z); q.rotation.y = o.giro + Math.sin(i * 7) * .06; g.add(q); } return g; }
    const pts = o.estilo === 'portao' ? [pontas[0], aoLongo(pontas, o.w * .45), pontas[1]] : pontas;
    return criarCercas(new T.Group(), [{ tipo: ['pedra', 'tijolo', 'cercaviva'].includes(o.estilo) ? 'muro' : 'cerca', estilo: o.estilo, altura: o.h, pts }]);
  }
  if (o.modelo) return MODELOS[o.modelo](o);
  if (MEDIDOS[o.tipo]) return MEDIDOS[o.tipo](o);
  const g = new T.Group(), q = OBJ[o.tipo](); g.add(q); return g;
}
