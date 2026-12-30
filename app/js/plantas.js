// Vegetação: árvores com copa de folhas, lavoura, taboa e capim perto da câmera.
import * as T from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { sitio, L, P, altura, sorte, dentro, area, limitar, distPoligono, afastar } from './base.js';
import { folhas, casca, capim, lavouraTex } from './texturas.js';
import { alturaEntorno } from './terreno.js';
import { FORMA, especie } from './especies.js';
import { FORMAS } from './formas.js';

export const uVento = { value: 0 }, uForca = { value: 1 };
const VENTO = `vec4 oi=instanceMatrix*vec4(0.,0.,0.,1.);float fase=oi.x*.21+oi.z*.17;float am=uForca*.018*position.y*(.6+.4*sin(tVento*.5+fase*.3));
  transformed.x+=sin(tVento*1.5+fase+position.y*.5)*am;transformed.z+=cos(tVento*1.2+fase*1.3+position.x)*am*.7;`;

function materialFolha(tipo, queda = 0) {
  const m = new T.MeshStandardMaterial({ map: folhas(tipo), alphaTest: 0.3, side: T.DoubleSide, roughness: 0.82, vertexColors: true, envMapIntensity: 0.55, alphaToCoverage: true });
  m.userData.queda = { value: queda }; m.userData.limiar = { value: .42 }; m.userData.ponto = { value: new T.Color(1, 1, 1) }; m.userData.pontos = { value: 0 }; // flores ou frutos entre as folhas: cor e quantidade
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tVento: uVento, uForca, queda: m.userData.queda, limiar: m.userData.limiar, ponto: m.userData.ponto, pontos: m.userData.pontos });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cartao;uniform float tVento,uForca,queda,limiar;varying float vLuz;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        ${VENTO}
        float sz=fract(sin(dot(oi.xz,vec2(12.9,78.2)))*43758.5);
        // o miolo (cartao.w = 2) some de perto e quando a árvore perde as folhas
        float miolo=step(1.5,cartao.w),perto=1.-smoothstep(28.,60.,distance((modelMatrix*oi).xyz,cameraPosition));
        float cai=mix(step(cartao.w,queda*step(limiar,sz)),max(perto,step(.3,queda*step(limiar,sz))),miolo);transformed=mix(transformed,cartao.xyz,cai);
        #endif
        vLuz=.55+.45*min(cartao.w,1.);`);
    // copa iluminada como volume: a normal não vira nas costas da folha, e a luz atravessa um pouco
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLuz;uniform vec3 ponto;uniform float pontos;float acaso(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if(pontos>0.){vec2 g=vMapUv*7.,k=floor(g),c=vec2(acaso(k),acaso(k+7.))*.5+.25;if(acaso(k+3.)<pontos)diffuseColor.rgb=mix(diffuseColor.rgb,ponto,1.-smoothstep(.2,.3,distance(fract(g),c)));}`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS>0
        reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.1,1.0,.45)*pow(max(dot(-directionalLights[0].direction,normalize(vViewPosition)),0.),3.)*.10*vLuz;
        #endif`);
  };
  return m;
}
const mCasca = new T.MeshStandardMaterial({ map: casca(), roughness: 1, vertexColors: true, envMapIntensity: 0.4 });

const V = (x, y, z) => new T.Vector3(x, y, z);
function galho(a, b, r0, r1, cor = [1, 1, 1], lados = 6) {
  const d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length(), lados, 1, true);
  g.applyMatrix4(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)));
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * d.length() * .6);
  return pintar(g, cor);
}
function pintar(g, cor) { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(cor, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }

// Cartões de folha espalhados por lóbulos. Normal aponta para fora do lóbulo.
function copa(lobos, n, tam, r, sombra = .45) {
  const pos = [], nor = [], uv = [], cor = [], car = [], ix = [], total = lobos.reduce((s, l) => s + l[3] * l[4], 0);
  const cartoes = [];
  const ymin = Math.min(...lobos.map(l => l[1] - l[4])), ymax = Math.max(...lobos.map(l => l[1] + l[4]));
  for (const l of lobos) for (let i = 0, k = Math.max(3, Math.round(n * l[3] * l[4] / total)); i < k; i++) {
    const a = r() * 6.283, c = r() * 2 - 1, s = Math.sqrt(1 - c * c), d = V(Math.cos(a) * s, c, Math.sin(a) * s), f = .62 + .42 * Math.sqrt(r());
    cartoes.push([V(l[0] + d.x * l[3] * f, l[1] + d.y * l[4] * f, l[2] + d.z * l[3] * f), d, f]);
  }
  for (let i = cartoes.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[cartoes[i], cartoes[j]] = [cartoes[j], cartoes[i]]; }
  const e = new T.Euler(), q = new T.Quaternion();
  cartoes.forEach(([p, d, f], k) => {
    const t = tam * (.75 + r() * .5), alto = (p.y - ymin) / (ymax - ymin), w = r(), claro = (sombra + (1 - sombra) * (.35 * f + .65 * alto)) * (.95 + r() * .22);
    q.setFromEuler(e.set(r() * 6.28, r() * 6.28, r() * 6.28));
    const nrm = d.clone().multiplyScalar(.75).add(V(p.x * .12, .45, p.z * .12)).normalize();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const v = V(x * t / 2, y * t / 2, 0).applyQuaternion(q).add(p); pos.push(v.x, v.y, v.z); nor.push(nrm.x, nrm.y, nrm.z); uv.push((x + 1) / 2, (y + 1) / 2); cor.push(claro, claro, claro); car.push(p.x, p.y, p.z, w);
    }
    ix.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  return montar(pos, nor, uv, cor, car, ix);
}
// Miolo opaco dos lóbulos, para a copa não ficar vazada de longe
function miolo(g, lobos, r, k = .5) {
  const l = lobos.map(l => { const e = new T.IcosahedronGeometry(1, 1), p = e.attributes.position, n = p.count, u = new Float32Array(n * 2).fill(.5), c = new Float32Array(n * 3), q = new Float32Array(n * 4); const nn = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = k * (.86 + .2 * Math.sin(x * 5 + l[0]) * Math.cos(z * 6 + l[1])); nn.set([x, y * .8 + .35, z], i * 3); p.setXYZ(i, l[0] + x * l[3] * f, l[1] + y * l[4] * f, l[2] + z * l[3] * f); const v = .16 + .20 * (y * .5 + .5); c.set([v, v, v], i * 3); q.set([l[0], l[1], l[2], 2], i * 4); }
    e.setAttribute('uv', new T.BufferAttribute(u, 2)); e.setAttribute('color', new T.BufferAttribute(c, 3)); e.setAttribute('cartao', new T.BufferAttribute(q, 4)); e.setAttribute('normal', new T.BufferAttribute(nn, 3)); e.setIndex(Array.from({ length: n }, (_, i) => i)); return e; });
  return mergeGeometries([...l, g]);
}
function montar(pos, nor, uv, cor, car, ix) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.setAttribute('cartao', new T.Float32BufferAttribute(car, 4)); g.setIndex(ix); return g;
}
// Copa de palmeira-leque: pecíolo e folha redonda de pontas soltas; as mais velhas secam e caem junto do tronco
function leques(topo, n, r) {
  const pos = [], nor = [], uv = [], cor = [], car = [], ix = [], p = (v, c) => { pos.push(v.x, v.y, v.z); nor.push(v.x * .3, .8, v.z * .3); uv.push(.42, .52); cor.push(...c); car.push(0, topo, 0, 1); return pos.length / 3 - 1; };
  for (let k = 0; k < n; k++) {
    const a = k * 2.4 + r() * .4, el = 1.35 - k / n * 2.5, seca = k > n * .78, c = seca ? [.95, .62, .42] : [.75 - k / n * .2, .78 - k / n * .2, .7 - k / n * .2], d = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), l = V(-Math.sin(a), 0, Math.cos(a)), o = V(0, topo - (seca ? .35 : 0), 0), b = o.clone().addScaledVector(d, .75), e = .025, S = 15, raio = .85 + r() * .2;
    ix.push(p(o.clone().addScaledVector(l, -e), c), p(o.clone().addScaledVector(l, e), c), p(b, c)); const m = p(b, c);
    for (let i = 0; i < S; i++) { const ang = q => (q / S - .5) * 4.3, na = (q, t, cai) => b.clone().addScaledVector(d, Math.cos(ang(q)) * t).addScaledVector(l, Math.sin(ang(q)) * t).add(V(0, -cai, 0)), u = p(na(i, raio * .62, .04), c), v = p(na(i + 1, raio * .62, .04), c), w = p(na(i + .5, raio, .16 + r() * .14), c); ix.push(m, u, v, u, w, v); }
  }
  return montar(pos, nor, uv, cor, car, ix);
}
// Copa de palmeira: folha com nervura arqueada e folíolos caídos dos dois lados. alto: inclinação da folha mais nova, em radianos.
function palmas(topo, n, comp, r, larg = .15, alto = 1.45, curva = 1.9) {
  const pos = [], nor = [], uv = [], cor = [], car = [], ix = [], S = 7;
  for (let k = 0; k < n; k++) {
    const a = k * 2.4 + r() * .5, c = comp * (.85 + r() * .25), ca = Math.cos(a), sa = Math.sin(a), b0 = pos.length / 3; let el = alto - (k / n) * 1.55 + (r() - .5) * .2, d = .08, y = topo;
    for (let i = 0; i <= S; i++) {
      const t = i / S, m = c * larg * Math.sin(Math.PI * (.16 + .8 * t)) + .02, v = (.62 + .38 * t) * (1 - .28 * k / n);
      for (const q of [-1, 0, 1]) { pos.push(ca * d - sa * m * q, y - Math.abs(q) * m * .55, sa * d + ca * m * q); nor.push(ca * .35 - sa * q * .3, .85, sa * .35 + ca * q * .3); uv.push((q + 1) / 2, 1 - t); cor.push(v, v, v); car.push(0, topo, 0, 1); }
      if (i) for (const q of [0, 1]) { const e = b0 + i * 3 + q; ix.push(e - 3, e - 2, e, e, e - 2, e + 1); }
      d += Math.cos(el) * c / S; y += Math.sin(el) * c / S; el -= curva / S * (.6 + t);
    }
  }
  return montar(pos, nor, uv, cor, car, ix);
}

// Cada modelo: altura e raio nominais, tronco e folhas.
function modelo(esp, sem) {
  const r = sorte(sem * 101 + esp * 7 + 3), tr = [], lob = [];
  const tronco = (h, e, cor, ab = .04) => { let a = V(0, -.3, 0); for (let i = 1; i <= 4; i++) { const b = V((r() - .5) * h * ab, h * i / 4, (r() - .5) * h * ab); tr.push(galho(a, b, e * (1 - (i - 1) * .17), e * (1 - i * .17), cor)); a = b; } return a; };
  if (esp === 0 || esp === 3 || esp === 1) {
    const H = 10, R = esp === 1 ? 2.3 : 3.2, h0 = esp === 1 ? 4.6 : 3.2, topo = tronco(h0, .2, esp === 3 ? [.85, .78, .7] : [1, .95, .85]);
    const n = esp === 1 ? 7 : 8;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + r(), q = i / (n - 1), d = R * .62 * Math.sin(Math.PI * (.22 + .62 * (1 - q))) * (.8 + r() * .35), y = h0 + .6 + (H - h0 - 1.7) * q, s = R * (.62 - .16 * q) * (.85 + r() * .3), c = V(Math.cos(a) * d, y, Math.sin(a) * d);
      lob.push([c.x, c.y, c.z, s, s * .82]); tr.push(galho(topo.clone().setY(h0 * (.72 + .28 * q)), c, .085, .03));
    }
    return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, esp === 3 ? 160 : 210, 1.5, r), lob, r) };
  }
  if (esp === 7) { const H = 20, R = 3.3, topo = tronco(17, .26, [1.5, 1.42, 1.25], .025); for (let i = 0; i < 11; i++) { const a = i * 2.4, y = 9.5 + i * .95, d = 1.7 * (1 - i / 16), c = V(Math.cos(a) * d, y, Math.sin(a) * d); lob.push([c.x, y, c.z, 1.25, 1.0]); tr.push(galho(V(topo.x * y / 17, y - 1.4, topo.z * y / 17), c, .06, .02, [1.3, 1.2, 1.1])); } return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 150, 1.45, r, .5), lob, r) }; }
  if (esp === 2) {
    const H = 14, R = 3.6; tronco(12.6, .27, [.8, .7, .62], .01);
    for (let k = 0; k < 5; k++) { const y = 9 + k * 1.05, c = 3.3 - Math.abs(k - 2.2) * .5, m = 7; for (let i = 0; i < m; i++) { const a = i / m * 6.283 + k * .5, p = V(Math.cos(a) * c, y + .75 + r() * .3, Math.sin(a) * c); tr.push(galho(V(0, y, 0), p, .055, .03, [.7, .62, .55], 4)); lob.push([p.x, p.y + .12, p.z, .62, .34], [p.x * .72, p.y - .02, p.z * .72, .45, .26]); } }
    return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 230, 1.0, r, .5), lob, r) };
  }
  if (esp === 4) { const H = 9, R = 3; tronco(7.2, .15, [1.25, 1.2, 1.12], .012); return { H, R, tr, folha: palmas(7.1, 24, 3.1, r, .17, 1.4, 2.0) }; }
  if (esp === 8) { const H = 4, R = 2.4; tr.push(galho(V(0, -.2, 0), V(0, 2.1, 0), .24, .3, [.62, .56, .5], 9)); return { H, R, tr, folha: palmas(2.0, 30, 2.5, r, .12, 1.45, 2.3) }; } // butiá: tronco grosso e folha arqueada
  if (esp === 9) { const H = 8, R = .7; tronco(7, .09, [.8, .7, .6], .004); for (let i = 0; i < 15; i++) { const y = .7 + i * .5, s = .62 * Math.sin(Math.PI * Math.min(1, .28 + (1 - i / 15) * .62)); lob.push([(r() - .5) * .1, y, (r() - .5) * .1, s, .62]); } return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 900, .5, r, .6), lob, r, .85) }; } // cipreste em coluna
  if (esp === 10) { // árvore meio seca, com tufos agarrados nos galhos
    const H = 9, R = 4.2, ramo = (a, d, c, e, n) => { const b = a.clone().addScaledVector(d, c); tr.push(galho(a, b, e, e * .62, [.95, .9, .84], n > 2 ? 7 : 4)); if (n) for (let k = 0; k < (n > 2 ? 3 : 2); k++) ramo(b, d.clone().add(V((r() - .5) * 1.5, r() * .7 - .05, (r() - .5) * 1.5)).normalize(), c * (.62 + r() * .2), e * .6, n - 1); else if (r() < .2) lob.push([b.x, b.y, b.z, .5, .4]); };
    ramo(V(0, -.2, 0), V(.12, 1, .05).normalize(), 2.6, .24, 4); ramo(V(.1, .3, 0), V(-.5, 1, .2).normalize(), 2.4, .19, 3); if (!lob.length) lob.push([1, 5, 0, .5, .4]); return { H, R, tr, folha: copa(lob, 170, .7, r, .5) };
  }
  if (esp === 11) { // ligustro e parecidas: vários troncos desde o chão, copa redonda e fechada
    const H = 7, R = 3.4; for (let i = 0; i < 5; i++) { const a = i * 1.256 + r() * .4, c = V(Math.cos(a) * 1.25, 3.7, Math.sin(a) * 1.25), m = V(Math.cos(a) * .42, 1.5, Math.sin(a) * .42); tr.push(galho(V(Math.cos(a) * .2, -.2, Math.sin(a) * .2), m, .17, .13, [1.1, 1.02, .92], 7), galho(m, c, .13, .07, [1.1, 1.02, .92])); lob.push([Math.cos(a) * 1.75, 4.3 + r() * .4, Math.sin(a) * 1.75, 1.45, 1.05]); }
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5; lob.push([Math.cos(a) * .95, 5.5, Math.sin(a) * .95, 1.4, 1.05]); } lob.push([0, 5.9, 0, 1.2, .95]);
    return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 420, .85, r, .5), lob, r, .62) };
  }
  if (esp === 13) { // copa larga vista de perto: galhos baixos e folhagem miúda
    const H = 9, R = 5, topo = tronco(1.7, .3, [.72, .66, .6], .06);
    for (let i = 0; i < 15; i++) { const u = (i + .5) / 15, a = i * 2.4 + r() * .4, el = Math.asin(1 - u * 1.12), d = 3.5 * Math.cos(el), y = 4.9 + 2.7 * Math.sin(el), s = 1.45 + r() * .4, c = V(Math.cos(a) * d, y, Math.sin(a) * d); lob.push([c.x, c.y, c.z, s, s * .82]); const m = topo.clone().lerp(c, .5).add(V(0, .25, 0)); if (i % 2 === 0) tr.push(galho(topo, m, .15, .09, [.72, .66, .6]), galho(m, c, .09, .03, [.72, .66, .6])); }
    lob.push([0, 5.4, 0, 2.2, 1.7]); return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 980, .95, r, .5), lob, r, .7) };
  }
  if (esp === 14) { const H = 5.4, R = 2.8; tr.push(galho(V(0, -.2, 0), V(.05, 1.5, 0), .24, .19, [1.2, 1.16, 1.08], 9), galho(V(.05, 1.5, 0), V(.05, 2.7, 0), .19, .26, [.8, .72, .62], 9)); return { H, R, tr, folha: palmas(2.6, 26, 3.0, r, .16, 1.5, 1.75) }; } // jerivá novo: estipe curto, copa grande
  if (esp === 15) { const H = 11.6, R = 1.6; for (let i = 0; i < 6; i++) tr.push(galho(V(0, i ? i * 1.8 : -.2, 0), V(0, (i + 1) * 1.8, 0), .17 + (i % 2) * .02 + (i > 3 ? .08 : 0), .17 + (i > 3 ? .09 : 0), [.72, .64, .55], 9)); return { H, R, tr, folha: leques(10.8, 30, r) }; } // palmeira-leque, vista atrás da horta
  if (esp === 12) { const H = 3.2, R = 1.8; for (let i = 0; i < 3; i++) { const a = i * 2.1; tr.push(galho(V(Math.cos(a) * .4, -.2, Math.sin(a) * .4), V(Math.cos(a) * .55, 1.7, Math.sin(a) * .55), .13, .1, [.9, 1.1, .6], 7)); } return { H, R, tr, folha: palmas(1.6, 12, 2.1, r, .2, 1.4, 1.7) }; } // bananeira
  if (esp === 5) { const H = 4, R = 1.7; const topo = tronco(1.1, .09, [.9, .85, .75]); for (let i = 0; i < 6; i++) { const a = i * 1.05, c = V(Math.cos(a) * .62, 1.7 + (i % 3) * .55, Math.sin(a) * .62); lob.push([c.x, c.y, c.z, .85, .8]); tr.push(galho(topo, c, .04, .02)); } lob.push([0, 3, 0, .8, .75]); return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 100, .8, r, .42), lob, r) }; }
  const H = 2, R = 1.1; for (let i = 0; i < 4; i++) { const a = i * 1.7; lob.push([Math.cos(a) * .4, .75 + r() * .5, Math.sin(a) * .4, .62, .6]); } tr.push(galho(V(0, -.2, 0), V(0, .9, 0), .05, .02)); return { H, R, tr, fixo: lob.length * 80, folha: miolo(copa(lob, 26, .85, r, .4), lob, r) };
}

const TOM = { 0: [0x838f4e, 0x949f58, 0x727e46], 1: [0x7c8a4f, 0x8d9856, 0x6c7a47], 2: [0x6d9470, 0x789e78, 0x648a68], 3: [0x9ab864, 0xaac472, 0x8aab5c], 4: [0x7f9a62, 0x8aa368, 0x748f5a], 5: [0x72954f, 0x7f9f56, 0x678a49], 6: [0x7d9853, 0x8fa65e, 0x6c874a], 7: [0xa4ba8a, 0xb0c496, 0x96ae7e], 8: [0xa3b79c, 0x97ae92, 0xadc0a4], 9: [0x55623f, 0x5e6b47, 0x4c5939], 10: [0x9aa07a, 0x8d9470, 0xa6a985], 11: [0x75844a, 0x808e52, 0x697843], 12: [0x9cc460, 0xaed070, 0x8cb654], 13: [0x808d4e, 0x8a9656, 0x748147], 14: [0x7f9a62, 0x8aa368, 0x748f5a], 15: [0x8fa878, 0x9ab283, 0x849d6d] };
const TEXTURA = ['folha', 'folha', 'agulha', 'folha', 'palma', 'folha', 'arbusto', 'folha', 'palma', 'agulha', 'arbusto', 'folha', 'banana', 'folha', 'palma', 'banana'];
const moldes = new Map();
function molde(forma, v) { // porte de uma espécie do catálogo, feito uma vez só
  const k = forma + v; if (moldes.has(k)) return moldes.get(k);
  const n = FORMA[forma] ?? 0, m = FORMAS[forma] ? FORMAS[forma]({ V, galho, copa, miolo, palmas }, sorte(v * 101 + 17), v) : { ...modelo(n, v), material: TEXTURA[n] };
  const q = { ...m, tronco: mergeGeometries(m.tr) }; moldes.set(k, q); return q;
}
function vestir(e, material, mes, frio = 0) { // folha, flor e fruto do mês
  const flor = e.flor?.meses.includes(mes), cheia = flor && e.flor.cheia, fruta = !flor && e.fruto?.meses.includes(mes);
  const m = materialFolha(cheia ? 'florada' : material, flor ? 0 : { decidua: .9, semi: .45 }[e.queda] * frio || 0); m.userData.limiar.value = -1;
  if (flor && !cheia || fruta) { m.userData.ponto.value.set((flor ? e.flor : e.fruto).cor); m.userData.pontos.value = flor ? .34 : .16; }
  const tons = e.folha.map(c => new T.Color(c)); if (cheia) tons.forEach((c, i) => c.set(e.flor.cor).multiplyScalar(1.15 + i * .1));
  return { m, tons };
}
export function amostra(id, mes) { // uma árvore solta, para a miniatura
  const e = especie(id), q = molde(e.forma, 0), { m, tons } = vestir(e, q.material, mes), g = new T.Group(), s = new T.Vector3(e.copa[1] / 2 / q.R, e.h[1] / q.H, e.copa[1] / 2 / q.R);
  m.color.copy(tons[0]); g.add(new T.Mesh(q.folha, m), new T.Mesh(q.tronco, mCasca)); g.scale.copy(s); g.userData.solta = () => m.dispose(); return g;
}

export function criarPlantas(cena, texAlt, texMasc, leve) {
  const grupo = new T.Group(), dentroMata = new T.Group(); cena.add(grupo, dentroMata); grupo.add(dentroMata);
  const mats = { folha: materialFolha('folha'), arbusto: materialFolha('arbusto'), agulha: materialFolha('agulha'), palma: materialFolha('palma'), fruta: materialFolha('fruta'), flor: materialFolha('flor') };
  const matDe = [mats.folha, mats.folha, mats.agulha, materialFolha('folha'), mats.palma, materialFolha('folha'), mats.arbusto, mats.folha, mats.palma, mats.agulha, materialFolha('arbusto'), materialFolha('folha'), materialFolha('banana'), mats.folha, mats.palma, materialFolha('banana')];
  const lotes = [], bruta = [...sitio.vegetacao];
  // vizinhança ilustrativa: manchas de árvore além da borda
  const r = sorte(12), fora = [];
  for (let i = 0; i < (leve ? 260 : 620); i++) { const a = r() * 6.28, d = 14 + r() ** 1.4 * 330, x = Math.cos(a) * (L / 2 + d), z = Math.sin(a) * (P / 2 + d); if (Math.abs(x) < L / 2 + 6 && Math.abs(z) < P / 2 + 6) continue; if (z > P / 2 - 6 && z < P / 2 + 14) continue; if (Math.sin(x * .028) + Math.sin(z * .021 + 2) < .15 && r() > .06) continue; const h = 8 + r() * 6; fora.push([x, z, h, h * .3, r() < .6 ? 0 : 1, r() * 6]); }
  for (let i = 0; i < (leve ? 40 : 110); i++) { const q = r(); fora.push([L / 2 + 14 + q * 60, 20 + r() * 110, 6 + r() * 6, 2.6 + r(), r() < .6 ? 0 : 1, r() * 6]); }
  for (let i = 0; i < 12; i++) fora.push([L / 2 + 34 + r() * 26, 58 + r() * 22, 17 + r() * 5, 3.6, 7, r() * 6]); // eucaliptos vistos a leste
  for (let i = 0; i < 13; i++) fora.push([12 - i * 7, P / 2 + 15 + r() * 4, 11 + r() * 4, 3, 1, r() * 6]); // árvores altas do outro lado da estrada
  for (let esp = 0; esp < 16; esp++) for (let v = 0; v < (leve ? 2 : 3); v++) {
    const mod = modelo(esp, v), tr = mergeGeometries(mod.tr), da = bruta.filter((p, i) => p[4] === esp && i % (leve ? 2 : 3) === v), df = fora.filter((p, i) => p[4] === esp && i % (leve ? 2 : 3) === v);
    if (leve) { const f = (mod.fixo || 0) * 3; mod.folha.setDrawRange(0, f + Math.round((mod.folha.index.count - f) / 6 * .8) * 6); }
    const fz = (lista, extra) => {
      const n = lista.length + extra; if (!n) return null;
      const a = new T.InstancedMesh(mod.folha, matDe[esp], n), b = new T.InstancedMesh(tr, mCasca, n);
      for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = m === a ? !leve : true; m.frustumCulled = false; }
      return { esp, H: mod.H, R: mod.R, lista, a, b, v };
    };
    const l = fz(da, 0), f = fz(df, 0);
    if (l) { lotes.push(l); grupo.add(l.a, l.b); } if (f) { f.fora = true; lotes.push(f); f.a.castShadow = f.b.castShadow = false; }
  }
  const foraG = new T.Group(); lotes.filter(l => l.fora).forEach(l => foraG.add(l.a, l.b));

  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Vector3(), O = new T.Vector3(), Y = V(0, 1, 0), C = new T.Color();
  function plantar(obras = [], extras) { // refaz posições; esconde o que está debaixo de obra
    const livres = obras.filter(o => o.pol);
    let tiradas = 0;
    for (const l of lotes) {
      const todos = l.lista;
      let n = 0;
      for (const [x, z, h, raio, , giro] of todos) {
        if (!l.fora && livres.some(o => Math.hypot(o.x - x, o.z - z) < o.alcance && (dentro(o.pol, x, z) || distPoligono(o.pol, x, z) < 1.1))) { if (l.esp !== 6) tiradas++; continue; }
        M.compose(O.set(x, (l.fora ? alturaEntorno(x, z) : altura(x, z)) - .05, z), Q.setFromAxisAngle(Y, giro), E.set(raio / l.R, h / l.H, raio / l.R));
        const s = Math.abs(Math.sin(x * 12.9 + z * 78.2)); C.set(TOM[l.esp][s * 3 | 0]).multiplyScalar(.92 + s * .3 % .3);
        l.a.setMatrixAt(n, M); l.b.setMatrixAt(n, M); l.a.setColorAt(n, C); n++;
        if (n >= l.a.instanceMatrix.count) break;
      }
      l.a.count = l.b.count = n; l.a.instanceMatrix.needsUpdate = l.b.instanceMatrix.needsUpdate = true; if (l.a.instanceColor) l.a.instanceColor.needsUpdate = true;
    }
    if (extras) incluir(extras);
    return tiradas;
  }
  // árvores incluídas pela pessoa: um lote por espécie e variante, que cresce quando precisa
  const incluidas = new Map(), gInc = new T.Group(); grupo.add(gInc); let mes = 12, frio = 0;
  function incluir(extras) {
    for (const l of incluidas.values()) l.n = 0;
    const contagem = new Map(); extras.forEach((e, i) => { const k = e[4] + '|' + i % 2; contagem.set(k, (contagem.get(k) || 0) + 1); });
    for (const [k, n] of contagem) {
      let l = incluidas.get(k); if (l && l.cabe >= n) continue;
      if (l) { gInc.remove(l.a, l.b); l.a.dispose(); l.b.dispose(); }
      const [id, v] = k.split('|'), e = especie(id), q = molde(e.forma, +v), cabe = Math.max(8, 2 ** Math.ceil(Math.log2(n))), r = vestir(e, q.material, mes, frio);
      l = { e, q, cabe, n: 0, tons: r.tons, a: new T.InstancedMesh(q.folha, r.m, cabe), b: new T.InstancedMesh(q.tronco, mCasca, cabe) };
      for (const m of [l.a, l.b]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } if (leve) l.a.receiveShadow = false; gInc.add(l.a, l.b); incluidas.set(k, l);
    }
    extras.forEach(([x, z, h, raio, id, giro], i) => { const l = incluidas.get(id + '|' + i % 2); M.compose(O.set(x, altura(x, z) - .05, z), Q.setFromAxisAngle(Y, giro), E.set(raio / l.q.R, h / l.q.H, raio / l.q.R)); C.copy(l.tons[i % l.tons.length]); l.a.setMatrixAt(l.n, M); l.b.setMatrixAt(l.n, M); l.a.setColorAt(l.n++, C); });
    for (const l of incluidas.values()) { l.a.count = l.b.count = l.n; l.a.visible = l.b.visible = l.n > 0; l.a.instanceMatrix.needsUpdate = l.b.instanceMatrix.needsUpdate = true; if (l.a.instanceColor) l.a.instanceColor.needsUpdate = true; }
  }
  function vestirIncluidas(m, f) { // troca de estação
    if (m === mes && f === frio) return false; mes = m; frio = f;
    for (const l of incluidas.values()) { const r = vestir(l.e, l.q.material, mes, frio); l.a.material.dispose(); l.a.material = r.m; l.tons = r.tons; }
    return true;
  }

  // lavoura em linha
  const cult = new T.Group(); grupo.add(cult);
  const cruz = (w, h, n = 2) => mergeGeometries(Array.from({ length: n }, (_, i) => new T.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(i * Math.PI / n + .3)));
  const gCult = cruz(.95, .8), nc = gCult.attributes.normal; for (let i = 0; i < nc.count; i++) nc.setXYZ(i, 0, 1, 0);
  const pes = [], rl = sorte(5);
  for (const it of sitio.itens.filter(i => i.tipo === 'lavoura')) { const xs = it.pts.map(p => p[0]), zs = it.pts.map(p => p[1]), px = leve ? 1.1 : .72, pz = leve ? 1.25 : .9; for (let z = Math.min(...zs); z < Math.max(...zs); z += pz) for (let x = Math.min(...xs); x < Math.max(...xs); x += px) if (dentro(it.pts, x, z) && Math.abs(x) < L / 2 - .5) pes.push([x + (rl() - .5) * .2, z + (rl() - .5) * .12, rl()]); }
  const mCult = new T.MeshStandardMaterial({ alphaTest: .4, side: T.DoubleSide, roughness: .9, envMapIntensity: .5, map: lavouraTex('soja') });
  mCult.onBeforeCompile = s => { Object.assign(s.uniforms, { tVento: uVento, uForca }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tVento,uForca;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec4 oi=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(tVento*2.+oi.x*.35+oi.z*.2)*.09*uForca*position.y;\n#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  const mPes = new T.InstancedMesh(gCult, mCult, pes.length); mPes.receiveShadow = true; mPes.frustumCulled = false; cult.add(mPes);
  let est = null;
  function plantarLavoura(e, obras = []) {
    est = e; const porte = e.porte, soja = e.cultura === 'soja', livres = obras.filter(o => o.pol);
    mCult.map = lavouraTex(soja ? 'soja' : 'trigo'); mCult.needsUpdate = true;
    mCult.color.set(soja ? 0x7fa04c : e.cultura === 'trigoMaduro' ? 0xd6bd83 : e.cultura === 'palha' ? 0xc2a878 : 0x86a852);
    mPes.visible = e.cultura !== 'nua'; if (!mPes.visible) return;
    let n = 0;
    for (const [x, z, k] of pes) { if (livres.some(o => Math.hypot(o.x - x, o.z - z) < o.alcance && dentro(o.pol, x, z))) continue; const h = Math.max(.18, porte * (soja ? 1 : 1.15)) * (.8 + k * .4); M.compose(O.set(x, altura(x, z) - .03, z), Q.setFromAxisAngle(Y, k * 6.28), E.set(soja ? .5 + porte * .6 : .95, h, soja ? .5 + porte * .6 : .95)); mPes.setMatrixAt(n++, M); }
    mPes.count = n; mPes.instanceMatrix.needsUpdate = true;
  }

  // taboa e capim alto na beira dos açudes
  const gT = cruz(1.1, 1.5, 3), nt = gT.attributes.normal; for (let i = 0; i < nt.count; i++) nt.setXYZ(i, 0, 1, 0);
  const beira = [], rb = sorte(31);
  for (const it of sitio.itens.filter(i => i.tipo === 'acude')) { const p = afastar(it.pts, .5); p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < c; d += .55) { if (Math.sin(d * .35 + i * 2.1 + it.pts.length) < -.15) continue; const t = d / c, o = (rb() - .5) * 1.1; beira.push([a[0] + (b[0] - a[0]) * t + o, a[1] + (b[1] - a[1]) * t + (rb() - .5) * 1.1, rb(), it.nome === 'Tanque' ? .42 : 1]); } }); }
  const mT = new T.MeshStandardMaterial({ map: capim(), alphaTest: .4, side: T.DoubleSide, color: 0x8fa352, roughness: .9, envMapIntensity: .5 }); mT.onBeforeCompile = mCult.onBeforeCompile;
  const iT = new T.InstancedMesh(gT, mT, beira.length); iT.receiveShadow = true; iT.castShadow = false; iT.frustumCulled = false; grupo.add(iT);
  beira.forEach(([x, z, k, b], i) => iT.setMatrixAt(i, M.compose(O.set(x, altura(x, z) - .05, z), Q.setFromAxisAngle(Y, k * 6), E.set(.7 + k * .5, (.5 + k * .75) * b, .7 + k * .5))));

  // capim que acompanha a câmera; altura e lugar saem de textura, sem custo no processador
  const nCap = leve ? 7000 : 26000, RAIO = 30, gC = cruz(.62, .42, 2), nn = gC.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
  const ig = new T.InstancedBufferGeometry(); ig.index = gC.index; for (const k of ['position', 'normal', 'uv']) ig.setAttribute(k, gC.attributes[k]);
  const s4 = new Float32Array(nCap * 4), rc = sorte(2); for (let i = 0; i < s4.length; i++) s4[i] = rc(); ig.setAttribute('sorteio', new T.InstancedBufferAttribute(s4, 4)); ig.instanceCount = nCap;
  const uC = { foco: { value: new T.Vector3() }, tAlt: { value: texAlt }, tMasc: { value: texMasc }, semCapim: { value: new T.Vector4() }, semCapim2: { value: new T.Vector4() } }; // semCapim: retângulo x0, z0, x1, z1 com piso, onde o capim não nasce
  const mC = new T.MeshStandardMaterial({ map: capim(), alphaTest: .42, side: T.DoubleSide, color: 0xa6b95a, roughness: .9, envMapIntensity: .6 });
  mC.onBeforeCompile = s => {
    Object.assign(s.uniforms, uC, { tVento: uVento, uForca });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 sorteio;uniform vec3 foco;uniform vec4 semCapim,semCapim2;uniform sampler2D tAlt,tMasc;uniform float tVento,uForca;varying float vTom;
      float alt(vec2 p){vec2 g=(p/vec2(${L.toFixed(3)},${P.toFixed(3)})+.5)*vec2(textureSize(tAlt,0)-1);ivec2 i=ivec2(floor(g));vec2 f=g-vec2(i);return mix(mix(texelFetch(tAlt,i,0).r,texelFetch(tAlt,i+ivec2(1,0),0).r,f.x),mix(texelFetch(tAlt,i+ivec2(0,1),0).r,texelFetch(tAlt,i+ivec2(1,1),0).r,f.x),f.y);}`)
      .replace('#include <begin_vertex>', `vec2 c=sorteio.xy*${(RAIO * 2).toFixed(1)};c=foco.xz+mod(c-foco.xz,${(RAIO * 2).toFixed(1)})-${RAIO.toFixed(1)};
        vec2 q=c/vec2(${L.toFixed(3)},${P.toFixed(3)})+.5;float d=length(c-foco.xz);vec3 mm=texture2D(tMasc,vec2(q.x,1.-q.y)).rgb;
        float baixo=1.-step(.4,mm.r);float k=step(sorteio.z,mix(mm.r*.95,smoothstep(.18,.33,mm.r),baixo)+mm.g*.12)*mix(1.,.34,baixo)*(1.-smoothstep(${(RAIO * .6).toFixed(1)},${RAIO.toFixed(1)},d))*step(0.,min(min(q.x,q.y),min(1.-q.x,1.-q.y)))*foco.y;if(c.x>semCapim.x&&c.y>semCapim.y&&c.x<semCapim.z&&c.y<semCapim.w||c.x>semCapim2.x&&c.y>semCapim2.y&&c.x<semCapim2.z&&c.y<semCapim2.w)k=0.;
        float a=sorteio.w*6.283;vec3 transformed=position*k*(.55+.9*fract(sorteio.w*7.3));transformed.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*transformed.xz;
        transformed.x+=sin(tVento*2.2+c.x*.6+c.y*.4)*.10*uForca*transformed.y;transformed+=vec3(c.x,alt(c)-.02,c.y);vTom=fract(sorteio.w*3.7);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTom;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=.72+.5*vTom;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  const relva = new T.Mesh(ig, mC); relva.frustumCulled = false; relva.receiveShadow = true; grupo.add(relva);

  function estacaoPlantas(e, obras) {
    for (const k of ['folha', 'arbusto']) mats[k].userData.queda.value = e.frio * .45;
    const flor = e.florIpe > .3;
    for (const l of lotes) { if (l.esp === 3) { l.a.material = flor ? mats.flor : matDe[3]; l.a.material.userData.queda.value = flor ? 0 : e.frio * .8; l.a.material.color.set(flor ? 0xffffff : 0xffffff); } if (l.esp === 5) l.a.material = e.fruta > .4 ? mats.fruta : matDe[5]; }
    mats.flor.color.setRGB(2.1, 1.25, 2.0);
    mats.folha.color.set(0xffffff).lerp(new T.Color(0xd9c79a), e.frio * .4);
    mC.color.set(0xa6b95a).lerp(new T.Color(0xc0aa6c), e.frio * .7); mT.color.set(0x8fa352).lerp(new T.Color(0xc4ad72), e.frio * .75);
    plantarLavoura(e, obras);
  }
  return { grupo, foraG, plantar, incluir, vestirIncluidas, estacaoPlantas, relvaFoco: uC.foco.value, semCapim: uC.semCapim.value, semCapim2: uC.semCapim2.value, tMasc: uC.tMasc, total: bruta.filter(p => p[4] !== 6).length };
}
