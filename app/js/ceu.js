// Céu, sol, estações e luz.
import * as T from 'three';
import { sol, direcaoSol, limitar, suave } from './base.js';

export const tempo = { mes: 12, dia: 24, hora: 9.6 };
const mistura = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);

export function criarCeu(cena, render) {
  const u = { zenite: { value: new T.Color() }, horizonte: { value: new T.Color() }, base: { value: new T.Color() }, dir: { value: new T.Vector3() }, corSol: { value: new T.Color() }, noite: { value: 0 }, t: { value: 0 }, nuvem: { value: 1 } };
  const mat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 zenite,horizonte,base,dir,corSol;uniform float noite,t,nuvem;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=v.y;
        vec3 c=mix(horizonte,zenite,pow(clamp(y,0.,1.),.55));c=mix(c,base,smoothstep(0.,-.35,y));
        float s=max(dot(v,dir),0.);c+=corSol*(pow(s,6.)*.10+pow(s,60.)*.28)*(1.-noite);c+=corSol*smoothstep(.9994,.9998,s)*6.*step(0.,y+.02);
        if(y>.02){vec2 p=v.xz/(y+.12)*1.1+t*.004;float k=smoothstep(.50,.78,fbm(p))*smoothstep(.02,.22,y)*nuvem;
          vec3 cn=mix(mix(horizonte,vec3(1.),.65),horizonte*.72,smoothstep(.45,.85,fbm(p*1.7+3.)));c=mix(c,cn*mix(1.,.12,noite),k*.8);
          vec2 q=floor(v.xz/(y+.4)*190.);float e=step(.9965,h(q));c+=e*noite*(1.-k)*(.4+.6*h(q+3.));}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const geo = new T.SphereGeometry(1, 40, 24), domo = new T.Mesh(geo, mat);
  domo.frustumCulled = false; domo.renderOrder = -10; cena.add(domo);
  cena.fog = new T.Fog(0xffffff, 260, 1100);

  const luz = new T.DirectionalLight(0xffffff, 3);
  luz.castShadow = true;
  Object.assign(luz.shadow, { bias: -0.0006, normalBias: 0.09, radius: 2.4 });
  luz.shadow.autoUpdate = false;
  const hemi = new T.HemisphereLight(0xffffff, 0x777755, 1);
  cena.add(luz, luz.target, hemi);

  const cenaAmb = new T.Scene(), domoAmb = new T.Mesh(geo, mat); domoAmb.frustumCulled = false; cenaAmb.add(domoAmb);
  const pmrem = new T.PMREMGenerator(render);
  let amb = null, foco = { x: 0, z: 0, r: 178 };

  // Luz para leitura: clara, uniforme e quase sem sombra, igual a qualquer hora.
  function lerNeutra(s, comAmbiente) {
    u.zenite.value.set(0xc9d3d6); u.horizonte.value.set(0xe6eae6); u.base.value.set(0xdfe3da); u.corSol.value.set(0x000000); u.dir.value.set(-.35, .85, -.4).normalize(); u.noite.value = 0; cena.fog.color.copy(u.horizonte.value);
    luz.color.set(0xffffff); luz.intensity = 1.7; luz.target.position.set(foco.x, 6, foco.z); luz.position.copy(luz.target.position).addScaledVector(u.dir.value, 260);
    const c = luz.shadow.camera; c.left = c.bottom = -foco.r; c.right = c.top = foco.r; c.near = 20; c.far = 520; c.updateProjectionMatrix(); luz.shadow.needsUpdate = true;
    hemi.color.set(0xffffff); hemi.groundColor.set(0xb4b0a0); hemi.intensity = 2.6;
    if (comAmbiente) { u.nuvem.value = 0; const alvo = pmrem.fromScene(cenaAmb, 0, 0.1, 10); amb?.dispose(); amb = alvo; cena.environment = alvo.texture; }
    u.nuvem.value = 0; cena.environmentIntensity = .55; render.toneMappingExposure = .92;
    return { ...s, noite: 0, dia: 1 };
  }

  const luzes = { leitura: false };
  function atualizar(comAmbiente = true) {
    if (luzes.leitura) return lerNeutra(sol(tempo.mes, tempo.dia, tempo.hora), comAmbiente);
    u.nuvem.value = 1;
    const s = sol(tempo.mes, tempo.dia, tempo.hora), e = s.elevacao, d = direcaoSol(s);
    const dia = suave((e + 5) / 13), alto = suave((e - 2) / 26), noite = 1 - suave((e + 9) / 9);
    u.zenite.value.copy(mistura(0x0a1322, mistura(0x4a6286, 0x2b69b8, alto), dia));
    u.horizonte.value.copy(mistura(0x1a2a40, mistura(0xe3a077, 0xc3d9ea, alto), dia));
    u.base.value.copy(mistura(0x141d28, mistura(0xc49c80, 0xe3e6dc, alto), dia));
    u.corSol.value.copy(mistura(0xff8a48, 0xfff1d6, alto));
    u.dir.value.set(...d); u.noite.value = noite;
    cena.fog.color.copy(u.horizonte.value);
    const lua = e < -4, v = lua ? new T.Vector3(-0.45, 0.72, 0.35).normalize() : new T.Vector3(...d);
    if (!lua && v.y < 0.05) { v.y = 0.05; v.normalize(); }
    luz.color.copy(lua ? new T.Color(0x8fb0e0) : mistura(0xff9a5c, 0xfff0da, suave((e - 1) / 24)));
    luz.intensity = lua ? 1.5 : 4.1 * suave((e + 3) / 13);
    luz.target.position.set(foco.x, 6, foco.z);
    luz.position.copy(luz.target.position).addScaledVector(v, 260);
    const c = luz.shadow.camera; c.left = c.bottom = -foco.r; c.right = c.top = foco.r; c.near = 20; c.far = 520; c.updateProjectionMatrix();
    luz.shadow.needsUpdate = true;
    hemi.color.copy(mistura(0x4c6590, mistura(0xd8b9a4, 0xd6e6f2, alto), dia));
    hemi.groundColor.copy(mistura(0x1b2422, 0x7d7452, dia));
    hemi.intensity = 1.5 - 0.35 * dia + 0.9 * dia * (1 - alto);
    if (comAmbiente) { u.nuvem.value = 0.6; const alvo = pmrem.fromScene(cenaAmb, 0, 0.1, 10); u.nuvem.value = 1; amb?.dispose(); amb = alvo; cena.environment = alvo.texture; }
    cena.environmentIntensity = 0.45;
    render.toneMappingExposure = 0.86 + 0.25 * noite + 0.22 * dia * (1 - alto);
    return { ...s, noite, dia };
  }
  // A sombra acompanha o que a câmera vê: perto fica nítida, longe cobre o sítio todo.
  function focarSombra(x, z, dist) {
    const r = dist > 150 ? 178 : dist > 60 ? 90 : 42, g = r / 5;
    if (r !== foco.r || Math.hypot(x - foco.x, z - foco.z) > g) {
      foco = r === 178 ? { x: 0, z: 0, r } : { x: Math.round(x / g) * g, z: Math.round(z / g) * g, r };
      atualizar(false);
    }
  }
  return { atualizar, focarSombra, luz, u, luzes };
}

// Estação do ano: cores e folhagem. Ilustrativo, ainda sem inventário de espécies.
export function estacao(mes) {
  const frio = [0, 0, .1, .3, .6, .9, 1, .9, .55, .2, .05, 0][mes - 1];
  const cultura = [['soja', .9], ['soja', 1], ['palha', .3], ['palha', .2], ['nua', 0], ['trigo', .3], ['trigo', .55], ['trigo', .8], ['trigo', .95], ['trigoMaduro', 1], ['soja', .25], ['soja', .55]][mes - 1];
  return { frio, cultura: cultura[0], porte: cultura[1], florIpe: [0, 0, 0, 0, 0, .35, .9, 1, .6, 0, 0, 0][mes - 1], fruta: [0, 0, 0, .4, .8, 1, 1, .9, .5, 0, 0, 0][mes - 1] };
}
