// Chão, corte do solo, entorno e água.
import * as T from 'three';
import { sitio, L, P, NX, NZ, DX, DZ, alturas, altura, afastar, sorte, limitar } from './base.js';
import { ondas } from './texturas.js';

export const uChao = { curvas: { value: 0 }, declive: { value: 0 }, mFoto: { value: 0 }, foto: { value: null }, masc: { value: null }, frio: { value: 0 }, refeita: { value: 1 }, faixas: { value: sitio.refeita.map(q => new T.Vector4(...q)) } };
const RUIDO = `float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}`;

export function criarTerreno(cena, tex) {
  const geo = new T.BufferGeometry(), n = NX * NZ, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array((NX - 1) * (NZ - 1) * 6);
  for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) { pos[k * 3] = i * DX - L / 2; pos[k * 3 + 2] = j * DZ - P / 2; uv[k * 2] = i / (NX - 1); uv[k * 2 + 1] = 1 - j / (NZ - 1); }
  for (let j = 0, q = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx.set([a, a + NX, a + 1, a + 1, a + NX, a + NX + 1], q); q += 6; }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(new T.BufferAttribute(idx, 1));

  uChao.foto.value = tex.foto; uChao.masc.value = tex.mascaras;
  const mat = new T.MeshStandardMaterial({ map: tex.solo, roughness: 0.96, metalness: 0, envMapIntensity: 0.5 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uChao);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vN2=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;varying vec3 vN2;uniform float curvas,declive,mFoto,frio,refeita;uniform vec4 faixas[2];uniform sampler2D foto,masc;${RUIDO}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 mk=texture2D(masc,vMapUv).rgb;float dist=length(vViewPosition);
        float g1=nn(vP.xz*3.1),g2=nn(vP.xz*13.),g3=nn(vP.xz*47.);
        float perto=1.-smoothstep(12.,70.,dist);
        diffuseColor.rgb*=mix(1.,.62+.42*g2+.34*g3,perto*.75)*(.86+.28*g1);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.30,.16)*(.8+.5*g1),mk.r*frio*.55);
        diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(foto,vMapUv).rgb,mFoto);
        float dec=length(vN2.xz)/max(vN2.y,.05);
        vec3 rampa=dec<.05?mix(vec3(.90,.90,.74),vec3(.92,.74,.30),dec/.05):dec<.15?mix(vec3(.92,.74,.30),vec3(.76,.30,.11),(dec-.05)/.10):mix(vec3(.76,.30,.11),vec3(.30,.05,.08),min(1.,(dec-.15)/.30));
        diffuseColor.rgb=mix(diffuseColor.rgb,rampa,declive*.88);
        float w1=fwidth(vP.y),c1=1.-smoothstep(.7,1.6,abs(fract(vP.y-.5)-.5)/max(w1,1e-5));
        float w5=w1/5.,c5=1.-smoothstep(1.3,2.6,abs(fract(vP.y/5.-.5)-.5)/max(w5,1e-5));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.98,.95,.84),vec3(.16,.07,.03),declive),curvas*max(c1*.55*smoothstep(.5,.12,w1),c5*.95));
        // faixa da foto refeita por aproximação: hachura leve e contorno tracejado, só de longe
        vec2 fa=abs(vP.xz-(faixas[0].xy+faixas[0].zw)*.5)-(faixas[0].zw-faixas[0].xy)*.5,fb=abs(vP.xz-(faixas[1].xy+faixas[1].zw)*.5)-(faixas[1].zw-faixas[1].xy)*.5;
        float fd=min(max(fa.x,fa.y),max(fb.x,fb.y)),fl=vP.x+vP.z,fh=smoothstep(.36,.42,abs(fract(fl/5.)-.5)),fc=(1.-smoothstep(.45,.75,abs(fd+.6)))*step(.35,fract(fl/4.));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.70),refeita*smoothstep(70.,140.,dist)*(fd<0.?max(fh*.10,fc*.42):0.));`);
  };
  const chao = new T.Mesh(geo, mat); chao.receiveShadow = true; chao.castShadow = true; chao.frustumCulled = false; cena.add(chao);

  // Corte da maquete: terra roxa por cima, basalto alterado embaixo. Perfil ilustrativo.
  const FUNDO = -7, borda = [];
  for (let i = 0; i < NX; i++) borda.push([i, 0]); for (let j = 1; j < NZ; j++) borda.push([NX - 1, j]);
  for (let i = NX - 2; i >= 0; i--) borda.push([i, NZ - 1]); for (let j = NZ - 2; j >= 0; j--) borda.push([0, j]);
  const cg = new T.BufferGeometry(), cp = new Float32Array(borda.length * 6), cd = new Float32Array(borda.length * 2), ci = [];
  for (let k = 0; k < borda.length - 1; k++) ci.push(k * 2, k * 2 + 2, k * 2 + 1, k * 2 + 2, k * 2 + 3, k * 2 + 1);
  cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('prof', new T.BufferAttribute(cd, 1)); cg.setIndex(ci);
  const cm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: T.DoubleSide, envMapIntensity: 0.5 });
  cm.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float prof;varying float vD;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=prof;vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vD;varying vec3 vP;${RUIDO}`)
      .replace('#include <color_fragment>', `float q=vP.x+vP.z;float o=(nn(vec2(q*.09,1.))-.5)*2.2+(nn(vec2(q*.5,vP.y))-.5)*.8;float gr=nn(vec2(q*2.2,vP.y*3.))*.5+nn(vec2(q*9.,vP.y*11.))*.5;
        vec3 c=mix(vec3(.13,.065,.035),vec3(.33,.105,.045),smoothstep(.15,.9,vD+o*.12));c=mix(c,vec3(.44,.175,.08),smoothstep(1.4,4.5,vD+o));
        float b=smoothstep(6.6,7.4,vD+o*1.3);vec3 bas=mix(vec3(.10,.10,.105),vec3(.20,.185,.17),nn(vec2(q*.7,vP.y*.8)));c=mix(c,bas,b);
        diffuseColor.rgb=c*(.72+.55*gr);`);
  };
  const corte = new T.Mesh(cg, cm); corte.receiveShadow = true; cena.add(corte);
  const tampa = new T.Mesh(new T.PlaneGeometry(L, P).rotateX(Math.PI / 2).translate(0, FUNDO, 0), new T.MeshBasicMaterial({ color: 0x14100d })); cena.add(tampa);

  function refazer() {
    for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) {
      const e = alturas[k - (i > 0)], d = alturas[k + (i < NX - 1)], c = alturas[k - (j > 0 ? NX : 0)], b = alturas[k + (j < NZ - 1 ? NX : 0)];
      const x = (e - d) / (2 * DX), z = (c - b) / (2 * DZ), l = 1 / Math.hypot(x, 1, z);
      pos[k * 3 + 1] = alturas[k]; nor[k * 3] = x * l; nor[k * 3 + 1] = l; nor[k * 3 + 2] = z * l;
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    borda.forEach(([i, j], k) => { const x = i * DX - L / 2, z = j * DZ - P / 2, y = alturas[j * NX + i]; cp.set([x, y, z, x, FUNDO, z], k * 6); cd[k * 2] = 0; cd[k * 2 + 1] = y - FUNDO; });
    cg.attributes.position.needsUpdate = cg.attributes.prof.needsUpdate = true; cg.computeVertexNormals();
    if (texAlt) { texAlt.image.data.set(alturas); texAlt.needsUpdate = true; }
  }
  const texAlt = new T.DataTexture(new Float32Array(alturas), NX, NZ, T.RedFormat, T.FloatType); texAlt.needsUpdate = true;
  refazer();
  return { chao, corte, tampa, refazer, texAlt };
}

// Colinas e lavouras em volta, para o horizonte não ser um vazio. Não é levantamento da vizinhança.
export function alturaEntorno(x, z) {
  const bx = limitar(x, -L / 2, L / 2), bz = limitar(z, -P / 2, P / 2), d = Math.hypot(x - bx, z - bz), k = Math.min(1, d / 260);
  return altura(bx, bz) * (1 - k * 0.6) + k * (9 * Math.sin(x * 0.0071 + 1) + 11 * Math.sin(z * 0.0056 + x * 0.002) + 9);
}
export function criarEntorno(cena) {
  const per = [], N = 40, R = 30, v = [], c = [], ix = [];
  for (let i = 0; i < N; i++) per.push([-L / 2 + L * i / N, -P / 2]); for (let i = 0; i < N; i++) per.push([L / 2, -P / 2 + P * i / N]);
  for (let i = 0; i < N; i++) per.push([L / 2 - L * i / N, P / 2]); for (let i = 0; i <= N; i++) per.push([-L / 2, P / 2 - P * i / N]);
  const cores = [0x7f9150, 0x9aa05c, 0x6f8a48, 0xa3764f, 0xb5a468, 0x5f7a40].map(h => new T.Color(h)), r = sorte(77), sem = Array.from({ length: 80 }, () => [(r() - .5) * 2000, (r() - .5) * 2000, cores[r() * 6 | 0]]);
  for (let a = 0; a < per.length; a++) for (let b = 0; b <= R; b++) {
    const [px, pz] = per[a], l = Math.hypot(px, pz), d = 1000 * (b / R) ** 2.2, x = px + px / l * d, z = pz + pz / l * d;
    v.push(x, alturaEntorno(x, z) - (b ? 0 : 0.02), z);
    let m = 1e9, k = 0; for (const s of sem) { const q = Math.abs(s[0] - x) + Math.abs(s[1] - z) * 0.7; if (q < m) { m = q; k = s[2]; } }
    const f = Math.min(1, d / 24); c.push(...new T.Color(0x82944f).lerp(k, f).toArray());
    if (a < per.length - 1 && b < R) { const q = a * (R + 1) + b; ix.push(q, q + R + 1, q + 1, q + 1, q + R + 1, q + R + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, envMapIntensity: 0.5 })); m.receiveShadow = true;
  const grupo = new T.Group(); grupo.add(m); grupo.visible = false; cena.add(grupo); return grupo;
}

export function materialAgua(cor) {
  const n = ondas().clone(); n.needsUpdate = true;
  const m = new T.MeshStandardMaterial({ color: cor, roughness: 0.09, metalness: 0, normalMap: n, normalScale: new T.Vector2(0.10, 0.10), envMapIntensity: 1.35, transparent: true, opacity: 0.94 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);diffuseColor.a=mix(.86,1.,fr);\n#include <opaque_fragment>`); };
  return m;
}
export function malhaAgua(pts, mat) {
  const f = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z))), g = new T.ShapeGeometry(f).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 7, p.getZ(i) / 7);
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 1; return m;
}
export function criarAcudes(cena) {
  const grupo = new T.Group(); cena.add(grupo);
  const lista = sitio.itens.filter(i => i.tipo === 'acude').map(it => {
    const c = new T.Color().setRGB(...it.cor.map(v => v / 255), T.SRGBColorSpace).multiplyScalar(0.8), m = malhaAgua(afastar(it.pts, 0.75), materialAgua(c));
    m.position.y = it.nivel; m.userData.item = it; it.nivelAtual = it.nivel; grupo.add(m); return m;
  });
  return { grupo, lista, nivel(it, y) { it.nivelAtual = y; lista.find(m => m.userData.item === it).position.y = y; } };
}
