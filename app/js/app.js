// Liga a cena, os modos e os painéis.
import * as T from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import * as B from './base.js';
import { criarCeu, tempo, estacao } from './ceu.js';
import { criarTerreno, criarEntorno, criarAcudes, malhaAgua, materialAgua, uChao } from './terreno.js';
import { criarPlantas, amostra, uVento, uForca } from './plantas.js';
import { criarConstrucoes, criarLinhas, criarTraco, criarAnimais, predio, painelSolar, caixaDagua, mJanela } from './obras.js';
import { criarCercas, criarPostes, criarObjetos, criarCanteiro, montarIncluido, noLugar } from './atual.js';
import { VERSOES, criarEntreCasas, aguaEm } from './entrecasas.js';
import { CATALOGO, projeto, carregar, marcar, concluir, desfazer, comPoligono, mudas, novaObra, pontas } from './projeto.js';
import { criarIncluir, criarFotos } from './incluir.js';
import { ligarNuvem, nuvem } from './nuvem.js';
import { som } from './som.js';

const { sitio, L, P, altura, num } = B, $ = s => document.querySelector(s), tela = $('#cena');
const V = (x, y, z) => new T.Vector3(x, y, z), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const celular = matchMedia('(pointer:coarse)').matches, leve = celular || innerWidth < 760, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const passo = (t, p) => { $('#espera-texto').textContent = t; $('#espera-barra').style.width = p + '%'; return new Promise(r => setTimeout(r, 16)); };

let render;
try { render = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' }); }
catch { $('#espera-texto').textContent = 'Este navegador não abriu a parte 3D. Ative a aceleração de hardware ou tente pelo Chrome, Edge ou Safari atual.'; throw new Error('sem WebGL'); }
let nitidez = Math.min(devicePixelRatio, leve ? 1.6 : 1.75);
render.setPixelRatio(nitidez); render.shadowMap.enabled = true; render.shadowMap.type = T.PCFSoftShadowMap; render.toneMapping = T.ACESFilmicToneMapping;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .3, 2600);

const carregarTex = (u, cor = true) => new Promise((ok, erro) => new T.TextureLoader().load(u, t => { if (cor) t.colorSpace = T.SRGBColorSpace; t.anisotropy = render.capabilities.getMaxAnisotropy(); ok(t); }, undefined, erro));
await passo('Abrindo o terreno', 15);
let tex;
try { const [solo, foto, mascaras] = await Promise.all([carregarTex('dados/solo.jpg'), carregarTex('dados/foto.jpg'), carregarTex('dados/mascaras.png', false)]); tex = { solo, foto, mascaras }; }
catch { $('#espera-texto').textContent = 'As imagens do terreno não carregaram. Recarregue a página.'; throw new Error('sem texturas'); }
const ceu = criarCeu(cena, render); ceu.luz.shadow.mapSize.setScalar(leve ? 2048 : 4096);
const terreno = criarTerreno(cena, tex), entorno = criarEntorno(cena), agua = criarAcudes(cena);
await passo('Plantando as matas', 45);
const plantas = criarPlantas(cena, terreno.texAlt, tex.mascaras, leve); entorno.add(plantas.foraG);
await passo('Erguendo as construções', 75);
const construcoes = criarConstrucoes(cena), linhas = criarLinhas(cena), traco = criarTraco(cena), animais = criarAnimais(cena), canteiro = criarCanteiro(cena), gObras = new T.Group(); cena.add(gObras);
linhas.add(criarCercas(cena), ...sitio.itens.filter(i => i.tipo === 'rede' && i.postes).map(i => criarPostes(cena, i))); const objetos = criarObjetos(cena, animais), entre = criarEntreCasas(cena);
const todasMudas = () => [...mudas(), ...entre.mudas];
const foraDoCorte = v => { terreno.corte.visible = terreno.tampa.visible = !v; entorno.visible = v; };

// ---------- tempo ----------
let atual, contas = {}, tiradas = 0;
function mudarTempo(completo = true) {
  atual = ceu.atualizar(completo); mJanela.emissiveIntensity = atual.noite * 2.2; som.hora(atual.noite);
}
function luzLeitura(v) { if (ceu.luzes.leitura === v) return; ceu.luzes.leitura = v; mudarTempo(); const c = $('#luz-l'); if (c) c.checked = v; }
const CHAVE_LUZ = () => `<label class="chave"><span>Luz para leitura<small>Clara e uniforme, sem sombra forte. Não segue a hora</small></span><input type="checkbox" id="luz-l" ${ceu.luzes.leitura ? 'checked' : ''}></label>`;
function mudarEstacao() { const e = estacao(tempo.mes); if (plantas.vestirIncluidas(tempo.mes, e.frio)) plantas.incluir(todasMudas()); uChao.frio.value = e.frio; plantas.estacaoPlantas(e, comPoligono()); }

// ---------- propostas na cena ----------
const TIPO = { mata: 'Mata', lavoura: 'Lavoura', pasto: 'Pasto', horta: 'Horta', pomar: 'Pomar', acude: 'Açude', caminho: 'Caminho', cerca: 'Cerca', rede: 'Rede elétrica', construcao: 'Construção', arvore: 'Árvore', patio: 'Pátio', muro: 'Muro' };
const soltar = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
function montarObra(o, c) { // c: conta do platô ou do lago
  let g;
  if (o.tipo === 'lago') { g = new T.Group(); const m = malhaAgua(B.afastar(B.poligonoObra(o), .6), materialAgua(0x46584a)); m.position.y = c ? c.nivel : altura(o.x, o.z); g.add(m); return g; }
  if (o.tipo === 'painel') g = painelSolar(o); else if (o.tipo === 'caixa') g = caixaDagua(o); else if (o.uso) g = predio({ ...o, fundo: o.plato ? 1.4 : 3 }); else g = montarIncluido(o, pontas(o));
  if (noLugar(o)) return g;
  const e = CATALOGO[o.tipo].solto && !CATALOGO[o.tipo].medida, chao = e || o.w < 3 ? altura(o.x, o.z) : Math.max(...B.poligonoObra(o).map(p => altura(...p)), altura(o.x, o.z)), agua = o.tipo === 'trapiche' ? Math.max(...sitio.itens.filter(i => i.tipo === 'acude' && B.dentro(i.pts, o.x, o.z)).map(i => i.nivelAtual ?? i.nivel), -Infinity) : -Infinity;
  if (e) g.scale.setScalar(o.w / CATALOGO[o.tipo].w);
  g.position.set(o.x, (o.plato && c ? c.piso : Math.max(chao, agua)) + (o.uso || o.modelo ? .12 : 0), o.z); g.rotation.y = o.giro; return g;
}
let chaoAntes = null; const prontas = new Map(); // cada obra só é refeita quando ela ou o chão dela muda
function refazerObras() {
  const ativas = projeto.visivel ? projeto.obras : [], pol = comPoligono(), chao = JSON.stringify(pol.map(o => [o.tipo, o.x, o.z, o.w, o.d, o.h, o.giro, o.plato]));
  const mudouChao = chao !== chaoAntes; if (mudouChao) { chaoAntes = chao; contas = B.moldarTerreno(ativas); terreno.refazer(); }
  const ficam = new Set();
  for (const o of ativas) {
    if (o.tipo === 'arvore') continue; ficam.add(o.id);
    const marcas = noLugar(o) ? Array.from({ length: Math.ceil(o.w / 2) + 1 }, (_, i, k = i / Math.ceil(o.w / 2)) => { const [a, b] = pontas(o); return altura(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k).toFixed(2); }) : [altura(o.x, o.z).toFixed(3), contas[o.id]?.piso, contas[o.id]?.nivel], sig = JSON.stringify([o, marcas]), q = prontas.get(o.id);
    if (q?.sig === sig) { q.g.userData.obra = o; continue; }
    if (q) { gObras.remove(q.g); soltar(q.g); }
    const g = montarObra(o, contas[o.id]); g.userData.obra = o; g.traverse(f => f.userData.dono = g); gObras.add(g); prontas.set(o.id, { sig, g });
  }
  for (const [id, q] of prontas) if (!ficam.has(id)) { gObras.remove(q.g); soltar(q.g); prontas.delete(id); }
  if (mudouChao) { tiradas = plantas.plantar(pol, todasMudas()); plantas.estacaoPlantas(estacao(tempo.mes), pol); } else plantas.incluir(todasMudas());
  ceu.luz.shadow.needsUpdate = true;
}

// ---------- entre as casas: hoje, proposta, com piscina ----------
let chaoNovo = null; // chão das versões de projeto: grama onde hoje há terra. Só baixa quando alguém abre uma delas
async function vestirChao(novo) {
  if (novo) try { const [solo, mascaras] = await (chaoNovo ??= Promise.all([carregarTex('dados/solo-projeto.jpg'), carregarTex('dados/mascaras-projeto.png', false)])); if (entre.versao !== 'hoje') trocarChao(solo, mascaras); } catch { chaoNovo = null; }
  else trocarChao(tex.solo, tex.mascaras);
}
function trocarChao(solo, mascaras) { terreno.chao.material.map = solo; uChao.masc.value = mascaras; plantas.tMasc.value = mascaras; }
const DE_OBRA = /^(monteTerra|monteBrita|tijolos|lonaBranca|betoneira|tambor)$/;
function trocarVersao(v, calado) {
  if (entre.versao === v) return; B.moldarBase(VERSOES[v].chao); B.moldarTerreno([]); entre.mostrar(v); plantas.semCapim.set(...(v === 'hoje' ? [0, 0, 0, 0] : [-14, 120.4, 3.4, 127])); plantas.semCapim2.set(...(v === 'hoje' ? [0, 0, 0, 0] : [-2.9, 140.6, 11.9, 146.7])); vestirChao(v !== 'hoje'); aplicarCamadas(); chaoAntes = null; refazerObras(); // o que a pessoa incluiu volta por cima do chão novo
  document.querySelectorAll('#versoes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); if (!calado) { escolhido = null; destacar(); dica(VERSOES[v].texto); }
}
document.querySelectorAll('#versoes button').forEach(b => b.onclick = () => trocarVersao(b.dataset.v));
function mostrarVersoes(dist) { // o seletor aparece quando se está perto das casas
  const p = modo === 'caminhar' ? cam.position : orb.target, perto = Math.hypot(p.x + 3, p.z - 124) < (modo === 'caminhar' ? 30 : 24) && dist < 85, ver = perto && ['explorar', 'caminhar'].includes(modo) && !(aberto && leveTela());
  if ($('#versoes').hidden === ver) { $('#versoes').hidden = !ver; document.body.classList.toggle('com-versoes', ver); }
}

// ---------- destaque da seleção ----------
const marca = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .95, side: T.DoubleSide, depthTest: false })); marca.renderOrder = 5; cena.add(marca);
function fita(pts, fechado, larg = .35, alto = .25) {
  const q = [], n = pts.length;
  for (let i = 0; i < (fechado ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n], c = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(c / 1)); for (let j = 0; j < k; j++) q.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); }
  if (fechado) q.push(q[0]); else q.push(pts[n - 1]);
  const pos = [], ix = [];
  q.forEach(([x, z], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * larg / 2, nz = (b[0] - a[0]) / l * larg / 2; for (const s of [1, -1]) { const X = x + nx * s, Z = z + nz * s; pos.push(X, altura(X, Z) + alto, Z); } if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); return g;
}
const circulo = (x, z, r) => Array.from({ length: 32 }, (_, i) => [x + Math.cos(i / 32 * 6.2832) * r, z + Math.sin(i / 32 * 6.2832) * r]);
let escolhido = null, sombraDe = null;
function destacar() {
  marca.geometry.dispose(); let g = null, acima = .25;
  const alvo = inc.colocar ? sombraDe || inc.previa() : projeto.visivel && inc.obra;
  if (alvo) g = fita(B.poligonoObra(alvo), true, B.limitar(distCam() / 160, .12, .5));
  else if (escolhido) { const p = escolhido.pts; const cx = distCam() > 120 ? .8 : .35; g = p.length === 1 ? fita(circulo(...p[0], escolhido.raio || 2), true, cx, acima) : fita(p, !['caminho', 'cerca', 'rede', 'muro'].includes(escolhido.tipo), cx, acima); }
  marca.geometry = g || new T.BufferGeometry(); marca.visible = !!g;
}

// ---------- câmera ----------
const orb = new OrbitControls(cam, tela);
Object.assign(orb, { enableDamping: !calmo, dampingFactor: .08, minDistance: 7, maxDistance: 760, maxPolarAngle: 1.52, zoomToCursor: true, screenSpacePanning: false });
orb.mouseButtons = { LEFT: null, MIDDLE: T.MOUSE.DOLLY, RIGHT: null }; // esquerdo e direito são tratados em "mouse"
const distCam = () => cam.position.distanceTo(orb.target);
let voo = null;
function voar(pos, alvo, dur = 1.6, fim) {
  if (calmo) dur = 0;
  voo = { p0: cam.position.clone(), a0: orb.target.clone(), p1: pos, a1: alvo, t: 0, dur, fim };
  if (!dur) { cam.position.copy(pos); orb.target.copy(alvo); cam.lookAt(alvo); voo = null; fim?.(); }
}
const em = (x, z, dy = 0) => V(x, altura(x, z) + dy, z);
// Vista de um ponto: distância, ângulo na planta (0 olha para o alto da planta) e altura do olhar em graus
function vista(x, z, d, giro = 0, sobe = 35) { const a = giro * Math.PI / 180, e = sobe * Math.PI / 180, t = em(x, z, 1.5); return [t.clone().add(V(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d)), t]; }
const item = n => sitio.itens.find(i => i.nome === n), c = n => B.centro(item(n).pts);
const encaixe = () => Math.max(1, 1.02 / Math.max(.4, cam.aspect));
const vistaGeral = (volta = 0) => cam.aspect < .8 ? vista(0, volta ? 0 : 6, 640 * Math.max(1, .46 / cam.aspect), 16 + volta, 48) : vista(volta ? -8 : 2, volta ? -26 : 14, (volta ? 425 : 405) * encaixe(), 40 + volta, volta ? 38 : 33);
const DO_SITIO = ['Geral', 'Lado oposto', 'De cima']; // o conjunto padrão; as outras vistas são de perto
const VISTAS = {
  Geral: () => vistaGeral(), 'Lado oposto': () => vistaGeral(180), 'De cima': () => cam.aspect < .8 ? vista(0, 26, 570 * Math.max(1, .57 / cam.aspect), 0, 89.9) : vista(0, 14, 500, 0, 89.9),
  Construções: () => vista(-4, 82, 74 * encaixe(), 32, 27), 'Entre as casas': () => vista(-4.5, 123, 27 * encaixe(), 205, 40), Açudes: () => vista(-10, -52, 92 * encaixe(), 24, 27),
  Lavoura: () => vista(...c('Lavoura central'), 62 * encaixe(), -35, 20), Mata: () => vista(2, -112, 100 * encaixe(), -28, 24),
};
let modo = 'explorar';
// ---------- giro e ângulo ----------
// O giro acontece em volta do chão que está no meio da tela, e não de um ponto que ficou para trás.
function pivotar() { const d = cam.getWorldDirection(V(0, 0, 0)); raio.ray.origin.copy(cam.position); raio.ray.direction.copy(d); const h = noChao(); if (h) { const t = h.distanceTo(cam.position); if (t > 4 && t < 700) orb.target.copy(h); } }
const esf = new T.Spherical();
function girarCam(az, sobe) { const o = cam.position.clone().sub(orb.target); esf.setFromVector3(o); esf.theta += az; esf.phi = B.limitar(esf.phi - sobe, .012, orb.maxPolarAngle); cam.position.copy(orb.target).add(o.setFromSpherical(esf)); cam.lookAt(orb.target); }
const gira = { az: 0, sobe: 0, vel: 0, perto: 0 }; // o que falta girar, e o giro contínuo de botão apertado
const INCLINA = [['Rente ao chão', 1.36], ['Inclinada', .92], ['De cima', .012]];
function proximoAngulo() { voo = null; pivotar(); esf.setFromVector3(cam.position.clone().sub(orb.target)); const i = esf.phi > 1.14 ? 1 : esf.phi > .45 ? 2 : 0; gira.sobe = esf.phi - INCLINA[i][1]; dica(INCLINA[i][0]); }
let umDedo = celular ? 'girar' : 'mover'; if (!celular) orb.touches.ONE = T.TOUCH.PAN;
function trocarDedo() { umDedo = umDedo === 'girar' ? 'mover' : 'girar'; const m = umDedo === 'mover'; orb.touches.ONE = m ? T.TOUCH.PAN : T.TOUCH.ROTATE; $('#v-mover').setAttribute('aria-pressed', m); dica(celular ? (m ? 'Um dedo move a maquete.' : 'Um dedo gira a maquete.') : m ? 'Botão esquerdo anda, botão direito gira.' : 'Botão esquerdo gira, botão direito anda.'); }
$('#v-mover').setAttribute('aria-pressed', !celular);
// ---------- mouse ----------
// Andar: o ponto do chão que foi pego fica debaixo do cursor. Girar: a vista roda em volta do ponto clicado.
let mao = null; const quat = new T.Quaternion(), EIXO = V(0, 1, 0), noAr = (x, z) => Math.abs(x) <= L / 2 && Math.abs(z) <= P / 2;
function alvoAdiante(antes) { // o alvo dos outros controles volta para o meio da tela, sem mexer na vista
  const d = cam.getWorldDirection(V(0, 0, 0)); raio.ray.origin.copy(cam.position); raio.ray.direction.copy(d); const h = noChao(); let t = h ? h.distanceTo(cam.position) : antes;
  for (let i = 0; i < 24 && t > 6 && !noAr(cam.position.x + d.x * t, cam.position.z + d.z * t); i++) t *= .85; orb.target.copy(cam.position).addScaledVector(d, Math.max(t, orb.minDistance + .5));
}
function girarEm(p, az, incl) {
  const antes = distCam(), d = cam.getWorldDirection(V(0, 0, 0)), phi = Math.acos(B.limitar(-d.y, -1, 1)), lado = V(1, 0, 0).applyQuaternion(cam.quaternion), o = cam.position.clone().sub(p), novo = B.limitar(phi + incl, .02, orb.maxPolarAngle) - phi;
  const roda = q => { o.applyQuaternion(q); cam.quaternion.premultiply(q); };
  const alto = o.clone().applyQuaternion(quat.setFromAxisAngle(lado, novo)).add(p); if (alto.y > altura(alto.x, alto.z) + 1.4) roda(quat);
  roda(quat.setFromAxisAngle(EIXO, az)); cam.position.copy(p).add(o); cam.updateMatrixWorld(); alvoAdiante(antes);
}
function andarMouse(e) {
  mirar(e); const { origin: o, direction: d } = raio.ray, m = V(0, 0, 0), t = d.y < -.04 ? (mao.p.y - o.y) / d.y : -1;
  if (t > 0) m.copy(mao.p).sub(o).addScaledVector(d, -t).setY(0); else { const f = cam.getWorldDirection(V(0, 0, 0)).setY(0).normalize(), k = distCam() / innerHeight; m.addScaledVector(f, (e.clientY - mao.y) * k * 1.6); m.x += f.z * (e.clientX - mao.x) * k; m.z -= f.x * (e.clientX - mao.x) * k; }
  m.clampLength(0, Math.max(3, distCam() * .35)); cam.position.add(m); orb.target.add(m); cam.updateMatrixWorld();
}
function pegar(e) {
  const acao = (e.button === 2) === (umDedo === 'mover') ? 'girar' : 'andar'; mirar(e); const { origin: o, direction: d } = raio.ray, t = (orb.target.y - o.y) / d.y, h = noChao() || (d.y < -.04 && t > 0 && t < 700 ? o.clone().addScaledVector(d, t) : orb.target.clone()); mao = { acao, p: h.clone(), x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, puxou: false };
}
function puxar(e) {
  if (!mao.puxou) { if (Math.hypot(e.clientX - mao.x0, e.clientY - mao.y0) < 4) return; mao.puxou = true; tela.dataset.mao = mao.acao; $('#pivo').hidden = mao.acao !== 'girar'; }
  if (mao.acao === 'andar') andarMouse(e); else { const k = 4.2 / innerHeight; girarEm(mao.p, -(e.clientX - mao.x) * k, -(e.clientY - mao.y) * k); const q = mao.p.clone().project(cam), r = tela.getBoundingClientRect(); $('#pivo').style.transform = `translate(${(q.x + 1) / 2 * r.width + r.left}px,${(1 - q.y) / 2 * r.height + r.top}px)`; }
  mao.x = e.clientX; mao.y = e.clientY;
}
function largarMouse() { mao = null; delete tela.dataset.mao; $('#pivo').hidden = true; }
tela.addEventListener('contextmenu', e => e.preventDefault());
function segurar(id, comeca, segue) { // toque dá um passo, segurar continua
  const b = $(id); let r; const para = () => { clearTimeout(r); gira.vel = gira.perto = 0; };
  b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); voo = null; pivotar(); r = setTimeout(segue, 320); }); b.addEventListener('pointerup', para); b.addEventListener('pointercancel', para);
  b.addEventListener('click', () => { if (!r || !b.segurou) { voo = null; pivotar(); comeca(); } b.segurou = false; }); const s0 = segue; segue = () => { b.segurou = true; s0(); };
}
const andar = { yaw: 0, pitch: 0, vel: V(0, 0, 0), alt: 1.65 }, teclas = new Set(), joy = { x: 0, y: 0 };
// o galpão grande é aberto nas duas pontas: dá para atravessar pelo corredor
const corredor = (i, x, z) => { if (i.modelo !== 'galpaoGrande') return false; const zs = i.pts.map(p => p[1]), m = (Math.min(...zs) + Math.max(...zs)) / 2; return z > m - 2.4 && z < m + .6; };
const barrado = (x, z) => sitio.itens.some(i => i.tipo === 'construcao' && !corredor(i, x, z) && i.telhado !== 'plastico' && Math.abs(i.pts[0][0] - x) < 40 && (B.dentro(i.pts, x, z) || B.distPoligono(i.pts, x, z) < .4)) || aguaEm(entre.versao, x, z) || sitio.itens.some(i => i.tipo === 'acude' && B.dentro(i.pts, x, z) && altura(x, z) < i.nivelAtual - .35) || comPoligono().some(o => o.uso && !['estufa', 'quiosque'].includes(o.uso) && B.dentro(o.pol, x, z));
function comecarCaminhada(x, z, olhar) {
  [x, z] = [B.limitar(x, -L / 2 + 2, L / 2 - 2), B.limitar(z, -P / 2 + 2, P / 2 - 2)];
  for (let r = 1; barrado(x, z) && r < 60; r++) { const a = r * 2.4; const q = [x + Math.cos(a) * r * .5, z + Math.sin(a) * r * .5]; if (B.dentroDoModelo(...q) && !barrado(...q)) [x, z] = q; }
  const d = olhar ? V(olhar[0] - x, 0, olhar[1] - z) : orb.target.clone().sub(cam.position); andar.yaw = Math.atan2(-d.x, -d.z); andar.pitch = -.04;
  const p = em(x, z, andar.alt), f = V(-Math.sin(andar.yaw), -.04, -Math.cos(andar.yaw)); foraDoCorte(true);
  voar(p, p.clone().addScaledVector(f, 5), 1.8);
}

// ---------- modos ----------
const dica = t => { const d = $('#dica'); d.textContent = t; d.classList.toggle('some', !t); clearTimeout(dica.r); if (t) dica.r = setTimeout(() => d.classList.add('some'), 9000); };
const DICAS = {
  explorar: celular ? 'Um dedo gira. Dois dedos movem, aproximam e torcem a vista. Toque em algo para saber o que é.' : 'Botão esquerdo: puxe para andar. Botão direito: gire em volta do ponto clicado. Role para aproximar.',
  caminhar: celular ? 'Use a alavanca para andar e arraste a tela para olhar. Toque no chão para ir até lá.' : 'W A S D ou setas para andar, Shift para correr. Arraste para olhar. Clique no chão para ir até lá.',
  medir: 'Clique no terreno para marcar pontos. Dois pontos dão a distância e o perfil. Três ou mais dão a área.', projetar: '',
};
function mudarModo(m, opc = {}) {
  if (modo === 'passeio' && m !== 'passeio') pararPasseio();
  const antes = modo; modo = m; escolhido = null; sombraDe = null; inc.sair(); document.body.dataset.modo = m;
  document.querySelectorAll('#modos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m));
  orb.enabled = m !== 'caminhar'; $('#alavanca').hidden = !(m === 'caminhar' && celular); cam.fov = m === 'caminhar' ? 62 : 42; enquadrar();
  tela.classList.toggle('mira', m === 'medir'); limparMedida(m === 'medir'); destacar();
  if (m === 'caminhar') { fecharPainel(); let t = orb.target; if (!opc.em) opc.em = distCam() > 140 ? [12, 134] : [t.x, t.z]; comecarCaminhada(...opc.em, distCam() > 140 ? [8, 96] : null); }
  else if (antes === 'caminhar') { foraDoCorte(camadas.entorno); const p = cam.position, f = V(-Math.sin(andar.yaw), 0, -Math.cos(andar.yaw)), t = p.clone().addScaledVector(f, 10); t.y = altura(t.x, t.z); orb.target.copy(t); voar(t.clone().addScaledVector(f, -38).add(V(0, 26, 0)), t, 1.4); }
  if (m === 'passeio') { fecharPainel(); comecarPasseio(); } else if (m === 'projetar') { abrirPainel('projetar'); } else if (m === 'medir') { abrirPainel('medir'); } else if (m === 'explorar' && ['projetar', 'medir', 'item'].includes(aberto)) fecharPainel();
  dica(DICAS[m] || '');
}

// ---------- passeio guiado ----------
const PARADAS = [
  ['O sítio inteiro', 'A estrada passa na parte alta. O terreno desce uns 15 metros até a mata, pelas cotas estimadas.', () => VISTAS.Geral()],
  ['Chegada', 'O portão, a casa e o anexo novo em obra, como estavam no Natal de 2026. A casa aparece com a pintura proposta, da cor do anexo.', () => vista(8, 134, 34, 28, 17)],
  ['Entre as casas', 'A calçada, a horta em declive e o anexo antigo. O chão desce uns 2,4 metros, pela estimativa das fotos. Perto dali aparece um seletor com três propostas: com jacuzzi, com piscina e sem piscina. As duas primeiras seguem a rampa em S que já está em obra.', () => vista(-4.5, 123, 27 * encaixe(), 205, 40)],
  ['Casa antiga e galpões', 'A casa de madeira e tijolo, o galpão de tábuas aberto nas duas pontas e o curral.', () => vista(-2, 97, 44, 52, 20)],
  ['Estufa, horta e gramado', 'A cobertura clara, os canteiros de terra vermelha e os butiás na beira do gramado.', () => vista(31, 86, 40, -24, 20)],
  ['Açudes do meio', 'Três açudes em degrau. A cor da água veio da foto.', () => vista(-20, 30, 56, 34, 24)],
  ['Lavoura central', 'A cultura muda com o mês escolhido em Sol e estação: soja no verão, trigo no inverno.', () => vista(...c('Lavoura central'), 60, -48, 18)],
  ['Açude maior', 'O espelho d\'água maior do sítio encosta na mata.', () => vista(...c('Açude 2'), 50, 30, 20)],
  ['Mata do fundo', 'O ponto mais baixo. Se houver um córrego aqui, muda o que pode ser construído por perto. Vale conferir no local.', () => vista(-4, -128, 84, -20, 22)],
];
let parada = 0, relogio = null, tocando = true;
// Pontos fixos para comparar Hoje, Jacuzzi, Piscina e Sem piscina: não dependem do chão de cada versão
const COMPARAR = {
  'Do alto': () => { const e = encaixe(); return [V(-5.2 - 5 * e, 13 + 21 * e, 123 - 15 * e), V(-5.2, 13, 123)]; },
  'De baixo': () => { const e = encaixe(); return [V(-.5 + 1.4 * e, 14.2 + 2.6 * e, 122.2 - 3.4 * e), V(-7.2, 13, 123.6)]; },
  'Da calçada': () => [V(-3.5, 15.75, 127.5), V(-8.6, 13, 122.4)],
};
function pararPasseio() { clearTimeout(relogio); relogio = null; $('#legenda').hidden = true; foraDoCorte(camadas.entorno); }
function comecarPasseio() { foraDoCorte(true); tocando = !calmo; irParada(0); }
function irParada(i) {
  parada = (i + PARADAS.length) % PARADAS.length; const [t, d, v] = PARADAS[parada], l = $('#legenda'); clearTimeout(relogio); l.hidden = false;
  l.innerHTML = `<h2>${esc(t)}</h2><p>${esc(d)}</p><div class="linha"><button class="bt" id="ps-a">Anterior</button><button class="bt" id="ps-t">${tocando ? 'Pausar' : 'Continuar'}</button><button class="bt forte" id="ps-p">Próxima</button><button class="bt" id="ps-c">Caminhar aqui</button></div>`;
  const [p, a] = v(); voar(p, a, 3.4);
  if (tocando) relogio = setTimeout(() => irParada(parada + 1), 10500);
  $('#ps-a').onclick = () => irParada(parada - 1); $('#ps-p').onclick = () => irParada(parada + 1); $('#ps-t').onclick = () => { tocando = !tocando; irParada(parada); }; $('#ps-c').onclick = () => mudarModo('caminhar', { em: [a.x, a.z] });
}

// ---------- escolher com o clique ----------
const raio = new T.Raycaster(), ponto = new T.Vector2();
function mirar(e) { const r = tela.getBoundingClientRect(); ponto.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); raio.setFromCamera(ponto, cam); }
function noChao() { // marcha pelo relevo
  const o = raio.ray.origin, d = raio.ray.direction; let t = 0, ant = 0;
  for (let i = 0; i < 1500; i++) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (B.dentroDoModelo(x, z)) { const f = y - altura(x, z); if (f < 0) { let a = ant, b = t; for (let k = 0; k < 16; k++) { const m = (a + b) / 2; o.y + d.y * m < altura(o.x + d.x * m, o.z + d.z * m) ? b = m : a = m; } return V(o.x + d.x * b, o.y + d.y * b, o.z + d.z * b); } ant = t; t += Math.max(.15, f * .4); } else { ant = t; t += d.y < 0 && y > 30 ? Math.max(.6, (y - 30) * .5) : .8; } if (t > 1500) break; }
  return null;
}
function alvoDe(grupo) { if (!grupo.visible) return null; const h = raio.intersectObject(grupo, true)[0]; return h && { d: h.distance, g: h.object.userData.dono }; }
const PRIOR = { arvore: 0, construcao: 1, acude: 2, horta: 3, pomar: 4, cerca: 5, caminho: 5, lavoura: 6, pasto: 7, mata: 8 };
function itemEm(x, z) {
  return sitio.itens.filter(i => !i.so || i.so === entre.versao).filter(i => i.tipo === 'arvore' ? Math.hypot(i.pts[0][0] - x, i.pts[0][1] - z) < i.raio : i.tipo === 'caminho' ? i.pts.some((p, k) => k && B.distSegmento(x, z, i.pts[k - 1], p) < i.largura / 2) : ['cerca', 'rede'].includes(i.tipo) ? i.pts.some((p, k) => k && B.distSegmento(x, z, i.pts[k - 1], p) < .8) : B.dentro(i.pts, x, z)).sort((a, b) => (PRIOR[a.tipo] ?? 9) - (PRIOR[b.tipo] ?? 9))[0];
}
// árvore incluída por onde o olhar passa: compara a mira com o eixo de cada uma
function arvoreNaMira() {
  const o = raio.ray.origin, d = raio.ray.direction, h2 = d.x * d.x + d.z * d.z; let melhor = null, perto = Infinity; if (h2 < 1e-6) return null;
  projeto.obras.forEach(q => { if (q.tipo !== 'arvore' || !projeto.visivel) return; for (const [x, z, h, r] of mudas([q])) { const t = ((x - o.x) * d.x + (z - o.z) * d.z) / h2, y = o.y + d.y * t - altura(x, z); if (t > 0 && t < perto && y > -.5 && y < h && Math.hypot(o.x + d.x * t - x, o.z + d.z * t - z) < r * .85) { perto = t; melhor = q; } } });
  return melhor;
}
function obraNaMira(h) {
  const g = alvoDe(gObras), a = arvoreNaMira(); if (!projeto.visivel) return null;
  return a || g?.g.userData.obra || h && projeto.obras.findLast(o => B.dentro(B.poligonoObra(o), h.x, h.z)) || null;
}
let baixo = null, arrasto = null, ultimoToque = null; const dedos = new Map(); let torcao = null;
const angulo = () => { const [a, b] = [...dedos.values()]; return Math.atan2(b.y - a.y, b.x - a.x); };
tela.addEventListener('pointerdown', e => {
  baixo = { x: e.clientX, y: e.clientY, t: performance.now(), n: (baixo?.solto === false ? 2 : 1), solto: false }; dica('');
  if (e.pointerType === 'touch') { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); torcao = dedos.size === 2 ? { a: angulo(), soma: 0 } : null; if (dedos.size > 1 && arrasto && !arrasto.moveu) { arrasto = null; orb.enabled = true; } }
  if (modo === 'caminhar') return;
  voo = null; pivotar();
  if (modo === 'projetar' && inc.obra && !inc.colocar && e.button === 0 && e.isPrimary) {
    mirar(e); const h = noChao(), o = inc.obra;
    if (obraNaMira(h) === o || h && B.dentro(B.poligonoObra(o), h.x, h.z)) { arrasto = { dx: o.x - h?.x || 0, dz: o.z - h?.z || 0, moveu: false }; orb.enabled = false; tela.setPointerCapture(e.pointerId); }
  }
  if (e.pointerType === 'mouse' && !arrasto && (e.button === 0 || e.button === 2)) { pegar(e); tela.setPointerCapture(e.pointerId); }
});
tela.addEventListener('pointermove', e => {
  if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (torcao && dedos.size === 2 && modo !== 'caminhar' && !arrasto) { let a = angulo(), d = a - torcao.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; torcao.a = a; torcao.soma += d; if (torcao.pegou) girarCam(d, 0); else if (Math.abs(torcao.soma) > .1) torcao.pegou = true; } }
  if (mao) { if (!e.buttons) largarMouse(); else puxar(e); return; }
  if (arrasto) {
    if (!e.isPrimary || !arrasto.moveu && Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y) < 6) return; if (!arrasto.moveu) { marcar(); arrasto.moveu = true; }
    mirar(e); const h = noChao(), o = inc.obra; if (!h) return; o.x = B.limitar(h.x + arrasto.dx, -L / 2, L / 2); o.z = B.limitar(h.z + arrasto.dz, -P / 2, P / 2);
    if (o.tipo === 'arvore') { plantas.incluir(todasMudas()); ceu.luz.shadow.needsUpdate = true; } else if (o.plato || o.tipo === 'lago') { const g = prontas.get(o.id)?.g; if (g && o.tipo !== 'lago') g.position.set(o.x, altura(o.x, o.z) + .2, o.z); } else refazerObras();
    destacar(); return;
  }
  if (inc.colocar && e.pointerType === 'mouse' && !e.buttons) { mirar(e); const h = noChao(); sombraDe = h ? inc.previa(h.x, h.z) : null; destacar(); }
  if (modo === 'caminhar' && baixo && !baixo.solto && e.isPrimary) { andar.yaw += (e.movementX || 0) * .0042; andar.pitch = B.limitar(andar.pitch + (e.movementY || 0) * .0036, -1.2, 1.1); }
});
const solta = e => {
  dedos.delete(e.pointerId); torcao = null; if (mao) largarMouse(); if (!baixo) return; const curto = Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y) < 7 && performance.now() - baixo.t < 500 && baixo.n === 1; baixo.solto = true;
  if (arrasto) { const m = arrasto.moveu; arrasto = null; orb.enabled = true; if (m) { concluir(); refazerObras(); destacar(); abrirPainel('projetar'); } nuvem.soltar?.(); if (m || !curto) return; }
  if (e.type === 'pointerup' && curto && e.button === 0) clicar(e);
};
tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
function clicar(e) {
  mirar(e); const h = noChao();
  if (modo === 'medir') { if (h) { medida.push([h.x, h.z]); desenharMedida(); } return; }
  if (modo === 'projetar') {
    sombraDe = null; if (inc.colocar) { if (h) inc.por(h.x, h.z); return; }
    inc.obra = obraNaMira(h); inc.trocar = null; destacar(); abrirPainel('projetar'); return;
  }
  if (modo === 'caminhar') { if (h && h.distanceTo(cam.position) < 160 && !barrado(h.x, h.z)) { const p = V(h.x, h.y + andar.alt, h.z), d = B.limitar(h.distanceTo(cam.position) / 9, .6, 5), f = olhar(); voar(p, p.clone().add(f.multiplyScalar(5)), d); } return; }
  const dois = ultimoToque && performance.now() - ultimoToque.t < 340 && Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 32; ultimoToque = dois ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  if (dois && h) { const d = cam.position.clone().sub(h).multiplyScalar(Math.max(.45, 14 / Math.max(14, h.distanceTo(cam.position)))); voar(h.clone().add(d), h, .7); return; } // dois toques: chegar perto
  const g = alvoDe(construcoes), dc = h ? h.distanceTo(cam.position) : Infinity;
  escolher(g && g.d < dc + .5 ? g.g.userData.item : h ? itemEm(h.x, h.z) : null, h);
}
function escolher(it, onde) { escolhido = it || null; pontoClicado = onde; destacar(); if (it) abrirPainel('item'); else if (aberto === 'item') fecharPainel(); }
let pontoClicado = null;
const irAte = it => { const [x, z] = B.centro(it.pts), s = it.pts.length > 1 ? Math.max(...it.pts.map(p => Math.hypot(p[0] - x, p[1] - z))) : it.raio || 4, d = B.limitar(s * 2.9 * encaixe(), 24, 300); const [p, a] = vista(x, z, d, 32, 34); voar(p, a); };

// ---------- medir ----------
let medida = []; const gMed = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xfff3c9, depthTest: false, side: T.DoubleSide })); gMed.renderOrder = 6; cena.add(gMed);
function limparMedida(manter) { medida = []; if (typeof desenharMedida === 'function') desenharMedida(!manter); }
function desenharMedida(quieto) { gMed.geometry.dispose(); gMed.geometry = medida.length > 1 ? fita(medida, false, distCam() > 130 ? .8 : .3, .3) : medida.length ? fita(circulo(...medida[0], .7), true, .3, .3) : new T.BufferGeometry(); if (!quieto && modo === 'medir') abrirPainel('medir'); }
function perfilSVG(pts) {
  const c = B.comprimento(pts), n = 90, y = Array.from({ length: n + 1 }, (_, i) => altura(...B.aoLongo(pts, c * i / n))), a = Math.min(...y), b = Math.max(...y, a + .5), W = 296, H = 140, X = i => 34 + i / n * (W - 42), Y = v => 14 + (b - v) / (b - a) * (H - 40), d = y.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg class="perfil" viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil do terreno, de ${num(y[0], 1)} a ${num(y[n], 1)} metros"><path d="${d}L${X(n)} ${H - 24}L34 ${H - 24}z" fill="var(--terra)" opacity=".22"/><path d="${d}" fill="none" stroke="var(--terra)" stroke-width="2.5"/><text x="29" y="${Y(b) + 4}" text-anchor="end">${num(b, 1)}</text><text x="29" y="${Y(a) + 4}" text-anchor="end">${num(a, 1)}</text><text x="34" y="${H - 6}">0</text><text x="${W - 8}" y="${H - 6}" text-anchor="end">${num(c, 0)} m</text></svg>`;
}

// ---------- painéis ----------
let aberto = null, sobeDia = null;
const camadas = { plantas: true, construcoes: true, agua: true, linhas: true, animais: true, nomes: true, objetos: true, canteiro: false, traco: false, curvas: false, declive: false, foto: false, refeita: true, entorno: false };
const LINHAS = [['plantas', 'Vegetação', 'Espécies ilustrativas, sem inventário'], ['construcoes', 'Construções'], ['agua', 'Água dos açudes'], ['objetos', 'Material de obra'], ['canteiro', 'Canteiro plantado', 'Como pode ficar. Espécies ilustrativas'], ['linhas', 'Cercas, muros e rede elétrica'], ['animais', 'Animais no pasto', 'Quantidade ilustrativa'], ['nomes', 'Nomes na maquete'], ['entorno', 'Paisagem em volta', 'Ilustrativa, não é a vizinhança real']];
const ANALISE = [['traco', 'Traço medido no Google Earth', 'De 27/09/2026. Não é a divisa oficial'], ['curvas', 'Curvas de nível', 'A cada 1 m, reforço a cada 5 m'], ['declive', 'Declividade', 'Claro é plano, vinho passa de 45%'], ['foto', 'Foto de satélite no chão'], ['refeita', 'Trecho refeito da foto', 'Hachura leve onde a imagem foi completada por aproximação']];
function aplicarCamadas() { const k = camadas; plantas.grupo.visible = k.plantas; construcoes.visible = k.construcoes; agua.grupo.visible = k.agua; linhas.visible = k.linhas; objetos.visible = k.objetos; entre.grupo.visible = k.construcoes; canteiro.visible = k.canteiro || entre.versao !== 'hoje'; objetos.children.forEach(o => { if (DE_OBRA.test(o.name)) o.visible = entre.versao === 'hoje'; if (o.position.x > 8.9 && o.position.x < 11.4 && o.position.z > 134.4 && o.position.z < 139.4) o.visible = !canteiro.visible; }); animais.visible = k.animais; traco.visible = k.traco; uChao.curvas.value = +k.curvas; uChao.declive.value = +k.declive; uChao.mFoto.value = +k.foto; uChao.refeita.value = +k.refeita; if (!['caminhar', 'passeio'].includes(modo)) foraDoCorte(k.entorno); ceu.luz.shadow.needsUpdate = true; }
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], hm = h => `${Math.floor(h + 1e-6)}h${String(Math.floor((h % 1) * 60 + .01)).padStart(2, '0')}`;
const faixa = (id, nome, v, a, b, p, txt) => `<label class="campo"><span>${nome}<output id="${id}-v">${txt}</output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${p}" value="${v}"></label>`;
const fatos = l => `<dl>${l.filter(Boolean).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
const chaves = l => l.map(([k, n, s]) => `<label class="chave"><span>${n}${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" id="cm-${k}" ${camadas[k] ? 'checked' : ''}></label>`).join('');
const m2 = a => a >= 10000 ? num(a / 10000, 2) + ' ha' : num(a) + ' m²';

const REFEITO = 'Na faixa hachurada, a leste da casa, os botões do aplicativo de mapas cobriam a foto aérea. A imagem ali foi completada por aproximação. O pomar e as árvores vêm das fotos do chão, mas a posição deles é menos certa.';
const noRefeito = i => { const [x, z] = B.centro(i.pts); return sitio.refeita.some(([a, b, c, d]) => x > a && x < c && z > b && z < d); };
// Dimensões principais, de ferramentas/medidas.json, por grupo
const gruposDeMedidas = () => [...new Set(sitio.principais.map(m => m.grupo))].map(t => `<h4>${esc(t)}</h4><dl class="medidas">${sitio.principais.filter(m => m.grupo === t).map(m => `<dt title="${esc(m.origem)}">${esc(m.nome)}</dt><dd>${num(m.valor, 2).replace(/,?0+$/, '')} m<small>${m.margem ? '± ' + num(m.margem, 2).replace(/,?0+$/, '') + ' m, ' : ''}${esc(m.fonte)}</small></dd>`).join('')}</dl>`).join('');
const TELAS = {
  legenda() {
    const linha = r => `<li><button data-id="${r.i.id}"${escolhido === r.i ? ' aria-current="true"' : ''}><b class="n ${r.k}">${r.n}</b><span>${esc(r.i.nome)}</span></button></li>`;
    return { html: `<h2>Legenda</h2>${CHAVE_LUZ()}${[['c', 'Construções'], ['a', 'Água'], ['v', 'Plantio, pasto e mata']].map(([k, t]) => `<h3>${t}</h3><ul class="lista numerada">${NUM.filter(r => r.k === k).map(linha).join('')}</ul>`).join('')}<h3>Trecho refeito da foto</h3><p><i class="hachura"></i>${REFEITO}</p>`, liga() {
      $('#luz-l').onchange = e => luzLeitura(e.target.checked);
      document.querySelectorAll('.numerada').forEach(u => u.onclick = e => { const b = e.target.closest('button'); if (!b) return; const it = sitio.itens.find(i => i.id === b.dataset.id); escolhido = escolhido === it ? null : it; pontoClicado = null; destacar(); if (escolhido && leveTela()) { const [x, z] = B.centro(it.pts), d = V(x - orb.target.x, 0, z - orb.target.z); voar(cam.position.clone().add(d), orb.target.clone().add(d), .7); } document.querySelectorAll('.numerada button').forEach(q => q.toggleAttribute('aria-current', q.dataset.id === escolhido?.id)); });
    } };
  },
  lugares() {
    return { html: `<h2>Lugares</h2>${[['O sítio todo', DO_SITIO, 'tres'], ['De perto', Object.keys(VISTAS).filter(n => !DO_SITIO.includes(n)), '']].map(([t, l, k]) => `<h3>${t}</h3><div class="vistas ${k}">${l.map(n => `<button class="bt" id="vs-${Object.keys(VISTAS).indexOf(n)}">${n}</button>`).join('')}</div>`).join('')}<h3>Comparar as versões do mesmo ponto</h3><div class="vistas tres">${Object.keys(COMPARAR).map(n => `<button class="bt" data-par="${n}">${n}</button>`).join('')}</div><input type="search" id="busca" placeholder="Procurar açude, galpão, mata" aria-label="Procurar lugar"><ul class="lista" id="achados"></ul>`, liga() {
      document.querySelectorAll('[data-par]').forEach(b => b.onclick = () => { if (modo !== 'explorar') mudarModo('explorar'); const [p, a] = COMPARAR[b.dataset.par](); voar(p, a, 1.6); if (leveTela()) fecharPainel(); dica('Troque a versão embaixo: a vista fica no mesmo ponto.'); });
      Object.entries(VISTAS).forEach(([n, f], i) => $('#vs-' + i).onclick = () => { if (modo !== 'explorar') mudarModo('explorar'); const [p, a] = f(); voar(p, a, 1.6, n === 'De cima' && !leveTela() ? () => abrirPainel('legenda') : undefined); });
      const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), lista = sitio.itens.filter(i => i.nome !== 'Árvore' && !['Jerivá', 'Butiá', 'Cipreste', 'Cipreste novo', 'Arbusto', 'Árvore do pasto'].includes(i.nome)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt', { numeric: true }));
      const mostra = () => { const q = sem($('#busca').value.trim()), r = lista.filter(i => sem(i.nome + ' ' + TIPO[i.tipo]).includes(q)); $('#achados').innerHTML = r.map(i => `<li><button data-id="${i.id}">${esc(i.nome)}<small>${i.pts.length > 2 && !['caminho', 'rede', 'cerca', 'muro'].includes(i.tipo) ? m2(Math.abs(B.area(i.pts))) : ''}</small></button></li>`).join('') || '<li class="leve">Nada com esse nome na planta.</li>'; };
      $('#busca').oninput = mostra; mostra(); $('#achados').onclick = e => { const b = e.target.closest('button'); if (!b) return; const it = sitio.itens.find(i => i.id === b.dataset.id); if (modo !== 'explorar') mudarModo('explorar'); irAte(it); escolher(it); };
    } };
  },
  sol() {
    const [n, p] = B.nascerPor(tempo.mes, tempo.dia);
    return { html: `<h2>Sol e estação</h2>${CHAVE_LUZ()}${faixa('hora', 'Hora', tempo.hora, 0, 23.75, .25, hm(tempo.hora))}${faixa('mes', 'Mês', tempo.mes, 1, 12, 1, MESES[tempo.mes - 1])}<div class="linha"><button class="bt forte" id="dia">${sobeDia ? 'Parar' : 'Passar o dia'}</button></div><div class="linha"><button class="bt" data-t="6,9">Manhã de inverno</button><button class="bt" data-t="12,16">Tarde de verão</button><button class="bt" data-t="9,17.75">Fim de tarde</button><button class="bt" data-t="10,21">Noite</button></div><dl id="solinfo"></dl><p class="leve">Posição do sol calculada para o lugar do sítio, no dia 21 do mês. As cores da vegetação e a cultura da lavoura são ilustrativas.</p>
      <label class="chave"><span>Som ambiente<small>Vento, pássaros e grilos</small></span><input type="checkbox" id="som" ${som.ligado ? 'checked' : ''}></label>${faixa('vento', 'Vento', uForca.value, 0, 3, .1, num(uForca.value, 1))}`, liga() {
      const info = () => { const [a, b] = B.nascerPor(tempo.mes, tempo.dia), r = $('#solinfo'); if (!r) return; const pontos = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'][Math.round(atual.azimute / 45) % 8]; r.innerHTML = [['Nasce', hm(a)], ['Se põe', hm(b)], atual.elevacao > 0 ? ['Sol agora', `${num(atual.elevacao)}° de altura, a ${pontos}`] : ['Sol agora', 'abaixo do horizonte'], atual.elevacao > 1 ? ['Sombra de 1 m', num(1 / Math.tan(atual.elevacao * Math.PI / 180), 1) + ' m'] : null].filter(Boolean).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join(''); };
      const poe = () => { $('#hora').value = tempo.hora; $('#hora-v').textContent = hm(tempo.hora); $('#mes').value = tempo.mes; $('#mes-v').textContent = MESES[tempo.mes - 1]; info(); };
      $('#luz-l').onchange = e => { if (e.target.checked && sobeDia) { sobeDia = null; $('#dia').textContent = 'Passar o dia'; } luzLeitura(e.target.checked); info(); };
      $('#hora').oninput = e => { luzLeitura(false); tempo.hora = +e.target.value; mudarTempo(); poe(); }; $('#mes').oninput = e => { tempo.mes = +e.target.value; mudarTempo(); mudarEstacao(); poe(); };
      document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { luzLeitura(false); [tempo.mes, tempo.hora] = b.dataset.t.split(',').map(Number); mudarTempo(); mudarEstacao(); poe(); });
      $('#dia').onclick = () => { luzLeitura(false); sobeDia = sobeDia ? null : poe; if (sobeDia && (tempo.hora < 5 || tempo.hora > 19)) tempo.hora = 5.5; $('#dia').textContent = sobeDia ? 'Parar' : 'Passar o dia'; };
      if (sobeDia) sobeDia = poe; $('#som').onchange = e => som.ligar(e.target.checked, atual.noite); $('#vento').oninput = e => { uForca.value = +e.target.value; $('#vento-v').textContent = num(uForca.value, 1); }; info();
    } };
  },
  camadas() { return { html: `<h2>Camadas</h2>${chaves(LINHAS)}<h3>Para analisar</h3>${chaves(ANALISE)}`, liga() { for (const [k] of [...LINHAS, ...ANALISE]) $('#cm-' + k).onchange = e => { camadas[k] = e.target.checked; aplicarCamadas(); }; } }; },
  dados() {
    const k = sitio.calibracao, est = sitio.cotas.filter(q => q[3] === 'estimada').length;
    return { html: `<h2>O que é medido e o que é estimado</h2><p>Nada nesta maquete foi medido em campo ainda. Serve para estudar ideias, não para obra nem documento.</p>${fatos([['Cotas estimadas', `${est} de ${sitio.cotas.length}`], ['Modelo', `${num(L)} × ${num(P)} m`], ['Escala na largura', num(k.escala_x_m_px, 3) + ' m/px'], ['Escala na profundidade', num(k.escala_y_m_px, 3) + ' m/px'], ['Norte', num(k.norte_graus, 1) + '° da planta'], ['Erro médio na foto', num(k.erro_medio_quadratico_m, 1) + ' m']])}<h3>Escala corrigida</h3><p>A planta usava 0,10 m por pixel. Ao comparar com o traço do Google Earth, o sítio saiu cerca de 25% mais largo e 50% mais comprido. A imagem da planta foi capturada inclinada.</p><h3>Trecho refeito da foto</h3><p>${REFEITO}</p><h3>Dimensões principais</h3><p>Cada uma comanda a sua peça na maquete. Quando houver trena, o valor muda e a peça se ajusta.</p>${gruposDeMedidas()}<h3>Em volta das casas</h3><p>Lido nas fotos e vídeos de 25/12/2026. Tudo estimado, com a dúvida ao lado.</p><dl class="medidas">${sitio.medidas.map(([n, v, e, c]) => `<dt title="${esc(c)}">${esc(n)}</dt><dd>${esc(v)}<small>${/m$|%$/.test(e) ? '± ' : ''}${esc(e)}</small></dd>`).join('')}</dl><h3>Atualizado com fotos</h3><p>Construções, cercas, árvores e a obra seguem fotos e vídeos de 24 e 25/12/2026. Posições e alturas foram lidas a olho.</p>`, liga() { } };
  },
  item() {
    const it = escolhido; if (!it) return null; const a = it.pts.length > 2 && !['caminho', 'cerca', 'rede', 'muro'].includes(it.tipo) ? Math.abs(B.area(it.pts)) : 0, [x, z] = pontoClicado ? [pontoClicado.x, pontoClicado.z] : B.centro(it.pts), g = B.paraGeo(x, z), ag = it.tipo === 'acude' ? B.aguaNoNivel(it.pts, it.nivelAtual) : null, q = it.pts.length === 4 && it.tipo === 'construcao' ? it.pts : null, lado = (i, j) => Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1]);
    const f = [['Tipo', TIPO[it.tipo]], a && !ag ? ['Área', m2(a)] : null, q ? ['Medidas', `${num(lado(0, 1), 1)} × ${num(lado(1, 2), 1)} m`] : null, ['caminho', 'cerca', 'rede', 'muro'].includes(it.tipo) ? ['Comprimento', num(B.comprimento(it.pts)) + ' m'] : null, it.altura ? [it.tipo === 'construcao' ? 'Altura da parede' : 'Altura', num(it.altura, 1) + ' m'] : null, it.telhado ? ['Telhado', { ceramica: 'cerâmica', metal: 'metal', fibrocimento: 'fibrocimento', plastico: 'plástico' }[it.telhado]] : null, ag ? null : ['Cota do terreno', num(altura(x, z), 1) + ' m'], a > 60 && !ag ? ['Declividade no ponto', num(B.inclinacao(x, z) * 100) + '%'] : null, ['Posição', `${num(g[0], 5)}, ${num(g[1], 5)}`]];
    return { html: `<h2>${esc(it.nome)}</h2>${it.notas ? `<p>${esc(it.notas)}</p>` : ''}${it.comprimento ? `<p>${esc(it.comprimento.nota)}</p>` : ''}${noRefeito(it) ? '<p class="leve">Fica no trecho da foto aérea refeito por aproximação. A posição é menos certa.</p>' : ''}${ag ? `<dl id="ag"></dl>${faixa('nivel', 'Nível da água', it.nivelAtual - it.nivel, -(it.prof || 1.5), .3, .05, '')}<p class="leve" id="ag-t"></p>` : ''}${fatos(f)}<div class="linha"><button class="bt" id="ir">Aproximar</button><button class="bt" id="pe">Caminhar até aqui</button></div><p class="leve">Medidas estimadas, nenhuma tirada em campo.</p>`, liga() {
      $('#ir').onclick = () => irAte(it); $('#pe').onclick = () => { const [cx, cz] = B.centro(it.pts), r = it.pts.length > 2 ? Math.max(...it.pts.map(p => Math.hypot(p[0] - cx, p[1] - cz))) + 5 : 6; const e = [cx + r * .5, cz + r * .85]; mudarModo('caminhar', { em: e }); comecarCaminhada(...e, [cx, cz]); };
      if (ag) { const poe = () => { const w = B.aguaNoNivel(it.pts, it.nivelAtual), d = it.nivelAtual - it.nivel; $('#nivel-v').textContent = Math.abs(d) < .02 ? 'como na foto aérea' : (d > 0 ? '+' : '−') + num(Math.abs(d), 2) + ' m'; $('#ag').innerHTML = `<dt>Espelho d'água</dt><dd>${m2(w.area)}</dd><dt>Volume</dt><dd>${num(w.volume)} m³</dd>`; $('#ag-t').textContent = d >= .28 ? 'Neste nível a água chega na crista e começa a passar por cima.' : 'Fundo suposto: profundidade de ' + num(it.prof, 1) + ' m, a conferir com vara graduada.'; }; $('#nivel').oninput = e => { agua.nivel(it, it.nivel + +e.target.value); poe(); }; poe(); }
    } };
  },
  medir() {
    const n = medida.length; if (!n) return { html: `<h2>Medir</h2><p>Marque o primeiro ponto no terreno.</p>`, liga() { } };
    const c = B.comprimento(medida), k = Math.max(1, Math.round(c)), pts = Array.from({ length: k + 1 }, (_, i) => B.aoLongo(medida, c * i / k)), real = n > 1 ? pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], altura(...p) - altura(...pts[i])), 0) : 0, dh = altura(...medida[n - 1]) - altura(...medida[0]);
    return { html: `<h2>Medir</h2>${n < 2 ? `<p>Cota do ponto: <b>${num(altura(...medida[0]), 1)} m</b>. Marque o próximo.</p>` : fatos([['Distância em planta', num(c, 1) + ' m'], ['Seguindo o terreno', num(real, 1) + ' m'], ['Desnível', (dh >= 0 ? '+' : '−') + num(Math.abs(dh), 1) + ' m'], ['Inclinação média', num(Math.abs(dh) / c * 100, 1) + '%'], n > 2 ? ['Área fechada', m2(Math.abs(B.area(medida)))] : null]) + perfilSVG(medida)}<div class="linha"><button class="bt" id="md-v">Tirar último</button><button class="bt" id="md-l">Limpar</button></div><p class="leve">Relevo estimado: use a distância com folga de uns 4 m e o desnível só como ideia.</p>`, liga() { $('#md-v').onclick = () => { medida.pop(); desenharMedida(); }; $('#md-l').onclick = () => { medida = []; desenharMedida(); }; } };
  },
  projetar: () => inc.tela(),
};
function abrirPainel(n) { document.querySelector('#painel').classList.toggle('curto', n === 'projetar' && !!(inc.colocar || inc.obra)); const t = TELAS[n](); if (!t) return fecharPainel(); const mesmo = aberto === n, y = $('#painel').scrollTop; aberto = n; $('#painel').hidden = false; $('#conteudo').innerHTML = t.html; t.liga(); $('#painel').scrollTop = mesmo ? y : 0; document.querySelectorAll('#ferramentas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.painel === n)); }
function fecharPainel() { aberto = null; $('#painel').hidden = true; document.querySelectorAll('#ferramentas button').forEach(b => b.setAttribute('aria-pressed', false)); }
document.querySelectorAll('#ferramentas button').forEach(b => b.onclick = () => aberto === b.dataset.painel ? fecharPainel() : abrirPainel(b.dataset.painel));
document.querySelectorAll('#modos button').forEach(b => b.onclick = () => mudarModo(modo === b.dataset.modo ? 'explorar' : b.dataset.modo));
$('#b-dados').onclick = () => abrirPainel('dados');
$('#fechar').onclick = () => { if (aberto === 'projetar' && (inc.colocar || inc.obra || inc.trocar)) { inc.sair(); destacar(); return abrirPainel('projetar'); } if (['projetar', 'medir'].includes(aberto)) return mudarModo('explorar'); if (['item', 'legenda'].includes(aberto)) { escolhido = null; destacar(); } fecharPainel(); };
$('#v-esq').title = $('#v-dir').title = 'Segure para girar sem parar';
segurar('#v-esq', () => { gira.az -= Math.PI / 6; }, () => { gira.vel = -.9; }); segurar('#v-dir', () => { gira.az += Math.PI / 6; }, () => { gira.vel = .9; });
segurar('#v-perto', () => { voar(orb.target.clone().add(cam.position.clone().sub(orb.target).multiplyScalar(Math.max(.62, 8 / distCam()))), orb.target.clone(), .35); }, () => { gira.perto = distCam() > 9 ? 1.1 : 0; }); segurar('#v-longe', () => { voar(orb.target.clone().add(cam.position.clone().sub(orb.target).multiplyScalar(Math.min(1.6, 600 / distCam()))), orb.target.clone(), .35); }, () => { gira.perto = -1; });
$('#v-angulo').onclick = proximoAngulo; $('#v-mover').onclick = trocarDedo;
{ // a bússola gira a vista quando arrastada, e volta ao norte com um toque
  const b = $('#bussola'), ang = e => { const r = b.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }; let a = null, soma = 0;
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); a = ang(e); soma = 0; if (modo !== 'caminhar') { voo = null; pivotar(); } };
  b.onpointermove = e => { if (a === null) return; const n = ang(e); let d = n - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a = n; soma += Math.abs(d); if (soma > .15) modo === 'caminhar' ? andar.yaw += d : girarCam(d, 0); };
  b.onpointerup = b.onpointercancel = () => { a = null; };
  const norte = () => { if (modo === 'caminhar') { andar.yaw = -B.NORTE; return; } const o = cam.position.clone().sub(orb.target), r = Math.hypot(o.x, o.z); voar(orb.target.clone().add(V(-Math.sin(B.NORTE) * r, o.y, Math.cos(B.NORTE) * r)), orb.target.clone(), 1); };
  b.onclick = () => { if (soma <= .15) norte(); soma = 0; };
}
const emCampo = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
addEventListener('keydown', e => { if (emCampo(e) || e.ctrlKey || e.metaKey) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && modo === 'projetar' && !emCampo(e)) { e.preventDefault(); desfazer(!e.shiftKey); inc.obra = null; refazerObras(); destacar(); abrirPainel('projetar'); } return; } if (e.key === 'Escape' && modo === 'projetar' && (inc.colocar || inc.obra)) { inc.sair(); destacar(); return abrirPainel('projetar'); } if (e.key === 'Escape') return aberto && modo === 'explorar' ? $('#fechar').click() : mudarModo('explorar'); if ((e.key === 'Delete' || e.key === 'Backspace') && inc.obra) return $('#ob-x')?.click(); teclas.add(e.key.toLowerCase()); if (e.key.startsWith('Arrow') && e.target === tela) e.preventDefault(); });
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => teclas.clear());
{ const a = $('#alavanca'), i = a.firstElementChild, mexe = e => { const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, k = Math.max(1, Math.hypot(x, y)); joy.x = x / k; joy.y = y / k; i.style.transform = `translate(${joy.x * 34}px,${joy.y * 34}px)`; }, para = () => { joy.x = joy.y = 0; i.style.transform = ''; }; a.onpointerdown = e => { a.setPointerCapture(e.pointerId); mexe(e); }; a.onpointermove = e => a.hasPointerCapture(e.pointerId) && mexe(e); a.onpointerup = a.onpointercancel = para; }

// ---------- nomes ----------
const rot = $('#rotulos'), ROT = sitio.itens.filter(i => !['arvore', 'cerca', 'rede', 'muro', 'patio'].includes(i.tipo)).map(i => { const s = document.createElement('span'); s.textContent = i.nome; rot.append(s); const [x, z] = B.centro(i.pts), a = Math.abs(B.area(i.pts)); return { s, i, x, z, y: { mata: (i.altura || 0) + 1, construcao: (i.altura || 0) + 3.2, pomar: 5 }[i.tipo] || 1.4, peso: i.tipo === 'construcao' ? 300 + a : i.tipo === 'acude' ? 500 + a : a / 4 }; }).sort((a, b) => b.peso - a.peso), aux = V(0, 0, 0);
// Na vista de cima os nomes viram números, com a legenda no painel. Açudes usam a letra A e o número que já têm.
const NUM = (() => { let n = 0; const dos = k => ROT.filter(r => (r.i.tipo === 'construcao' ? 'c' : r.i.tipo === 'acude' ? 'a' : 'v') === k); return ['c', 'a', 'v'].flatMap(k => dos(k).sort((p, q) => k === 'a' ? p.i.nome.localeCompare(q.i.nome, 'pt', { numeric: true }) : q.z - p.z).map(r => { r.k = k; r.n = k === 'a' ? (/^Açude (\d+)$/.exec(r.i.nome) ? 'A' + RegExp.$1 : 'T') : String(++n); return r; })); })();
const grupoNome = r => r.i.tipo === 'construcao' || r.i.tipo === 'acude';
let deCima = false, botoes = []; // nenhum nome fica atrás de um botão
const livre = (X, Y, w) => !botoes.some(b => X + w / 2 > b.left - 4 && X - w / 2 < b.right + 4 && Y + 11 > b.top && Y - 11 < b.bottom);
function mudarCima(v) { deCima = v; rot.classList.toggle('numeros', v); for (const r of ROT) { r.s.textContent = v ? r.n : r.i.nome; r.s.className = v ? 'n ' + r.k : ''; r.sobe = 0; r.s.style.removeProperty('--h'); } if (!v && aberto === 'legenda') { escolhido = null; destacar(); fecharPainel(); } }
function nomes() {
  const dc = distCam(), cima = ['explorar', 'medir'].includes(modo) && dc > 170 && cam.position.y - orb.target.y > dc * .985; if (cima !== deCima) mudarCima(cima);
  const bl = !(cima && modo === 'explorar' && camadas.nomes && !aberto); if ($('#b-legenda').hidden !== bl) $('#b-legenda').hidden = bl;
  if (quadros % 30 === 0) botoes = ['#ferramentas', '#topo h1', '#b-dados', '#giro', '#versoes', '#modos', '#bussola', '#painel'].map(q => $(q)).filter(e => e && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width);
  const ver = camadas.nomes && modo !== 'medir', W = innerWidth, H = innerHeight, tomado = [], geral = modo !== 'caminhar' && dc > 260, lim = modo === 'caminhar' ? 70 : 520; rot.style.opacity = ver ? 1 : 0; if (!ver) return;
  const poe = (r, X, Y, ok) => { if (ok) r.s.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`; if (r.ok !== ok) { r.s.style.visibility = ok ? 'visible' : 'hidden'; r.ok = ok; } };
  const naTela = r => { aux.set(r.x, altura(r.x, r.z) + (cima ? 0 : r.y), r.z); const d = aux.distanceTo(cam.position); aux.project(cam); return [(aux.x + 1) / 2 * W, (1 - aux.y) / 2 * H, d, aux.z < 1]; };
  if (cima) { // números que se encostam se afastam um pouco
    const q = NUM.map(r => { const [X, Y] = naTela(r); return { r, X, Y }; });
    for (let v = 0; v < 12; v++) for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) { const a = q[i], b = q[j], dx = b.X - a.X, dy = b.Y - a.Y, d = Math.hypot(dx, dy) || .01, f = (23 - d) / 2; if (f > 0) { a.X -= dx / d * f; a.Y -= dy / d * f; b.X += dx / d * f; b.Y += dy / d * f; } }
    q.forEach(({ r, X, Y }) => { r.s.classList.toggle('sel', escolhido === r.i); poe(r, X, Y, X > 6 && X < W - 6 && Y > 6 && Y < H - 70); }); return;
  }
  rot.classList.toggle('longe', geral); const letra = geral && leveTela() ? 6.6 : 7.4, ordem = geral ? [...ROT.filter(r => r.i.tipo === 'construcao'), ...ROT.filter(r => r.i.tipo === 'acude'), ...ROT.filter(r => !grupoNome(r))] : ROT;
  for (const r of ordem) {
    const [X, Y0, d, frente] = naTela(r), w = r.i.nome.length * letra + 12, minimo = grupoNome(r) ? (geral ? 1200 : r.i.tipo === 'construcao' ? 190 : 300) : lim;
    const cabe = Y => X > w / 2 - 4 && X < W - w / 2 + 4 && Y > 14 && Y < H - 30 && livre(X, Y, w) && !tomado.some(t => Math.abs(t[0] - X) < (t[2] + w) / 2 && Math.abs(t[1] - Y) < (t[3] + 18) / 2) && !tomado.some(t => Y < Y0 && Math.abs(t[0] - X) < t[2] / 2 + 3 && t[1] > Y && t[1] - t[3] / 2 < Y0);
    let sobe = 0, ok = frente && d < (geral && grupoNome(r) ? minimo : Math.min(lim, minimo));
    if (ok) { const op = geral && grupoNome(r) ? [r.sobe || 0, 0, 20, 40, 60, 80, 100] : [0]; sobe = op.find(k => cabe(Y0 - k)); ok = sobe !== undefined; }
    if (ok) { tomado.push([X, Y0 - sobe, w, 18]); if (sobe) tomado.push([X, Y0 - sobe / 2, 4, sobe]); if (r.sobe !== sobe) { r.sobe = sobe; r.s.style.setProperty('--h', sobe ? sobe - 7 + 'px' : '0px'); } }
    poe(r, X, Y0 - (sobe || 0), ok);
  }
}
$('#b-legenda').onclick = () => abrirPainel('legenda');

// ---------- quadro a quadro ----------
let desvio = 0; // com o painel aberto, o centro da vista vai para a área livre
function enquadrar() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; Math.abs(desvio) > .5 ? (leveTela() ? cam.setViewOffset(w, h, 0, desvio, w, h) : cam.setViewOffset(w, h, desvio, 0, w, h)) : cam.clearViewOffset(); cam.updateProjectionMatrix(); }
const leveTela = () => innerWidth <= 760;
function ajustar() { render.setSize(innerWidth, innerHeight, false); enquadrar(); }
addEventListener('resize', ajustar);
const olhar = () => V(-Math.sin(andar.yaw) * Math.cos(andar.pitch), Math.sin(andar.pitch), -Math.cos(andar.yaw) * Math.cos(andar.pitch));
const suavizar = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let ultimo = 0, lentos = 0, quadros = 0;
function quadro(agora, dtFixo) {
  const dt = dtFixo ?? Math.min(.1, (agora - ultimo) / 1000); ultimo = agora; uVento.value += dt; ceu.u.t.value += calmo ? 0 : dt;
  for (const m of [...agua.lista, ...entre.agua, ...gObras.children.flatMap(g => g.children).filter(q => q.material?.normalMap)]) m.material.normalMap?.offset.set(uVento.value * .011, uVento.value * .007);
  if (sobeDia) { tempo.hora = (tempo.hora + dt * 1.1) % 24; if (tempo.hora > 20.5) tempo.hora = 5; mudarTempo(quadros % 6 === 0); if (quadros % 4 === 0 && aberto === 'sol') sobeDia(); if (aberto !== 'sol') sobeDia = null; }
  if (voo) {
    voo.t += dt / voo.dur; const k = suavizar(Math.min(1, voo.t)); cam.position.lerpVectors(voo.p0, voo.p1, k); orb.target.lerpVectors(voo.a0, voo.a1, k); const arco = Math.sin(Math.PI * k) * Math.min(24, voo.p0.distanceTo(voo.p1) * .12); if (modo !== 'caminhar') cam.position.y += arco; const mn = altura(cam.position.x, cam.position.z) + 1.4; if (cam.position.y < mn) cam.position.y = mn; cam.lookAt(orb.target);
    if (voo.t >= 1) { const f = voo.fim; voo = null; f?.(); }
  } else if (modo === 'caminhar') {
    const t = k => teclas.has(k), fr = (t('w') || t('arrowup')) - (t('s') || t('arrowdown')) - joy.y, la = (t('d') || t('arrowright')) - (t('a') || t('arrowleft')) + joy.x, v = (t('shift') ? 6.5 : 2.6) * Math.min(1, Math.hypot(fr, la)), n = Math.hypot(fr, la) || 1;
    const dx = (-Math.sin(andar.yaw) * fr + Math.cos(andar.yaw) * la) / n * v, dz = (-Math.cos(andar.yaw) * fr - Math.sin(andar.yaw) * la) / n * v; andar.vel.lerp(aux.set(dx, 0, dz), 1 - Math.exp(-dt * 9));
    const p = cam.position, nx = B.limitar(p.x + andar.vel.x * dt, -L / 2 + .6, L / 2 - .6), nz = B.limitar(p.z + andar.vel.z * dt, -P / 2 + .6, P / 2 - .6); if (!barrado(nx, p.z)) p.x = nx; if (!barrado(p.x, nz)) p.z = nz;
    const vel = Math.hypot(andar.vel.x, andar.vel.z), y = altura(p.x, p.z) + andar.alt + (calmo ? 0 : Math.sin(uVento.value * 8.5) * .025 * Math.min(1, vel / 2.6)); p.y += (y - p.y) * (1 - Math.exp(-dt * 12)); orb.target.copy(p).addScaledVector(olhar(), 5); cam.lookAt(orb.target);
  } else {
    const t = k => teclas.has(k), fr = (t('arrowup') || t('w')) - (t('arrowdown') || t('s')), la = (t('arrowright') || t('d')) - (t('arrowleft') || t('a')); if (fr || la) { const f = orb.target.clone().sub(cam.position).setY(0).normalize(), v = distCam() * .7 * dt, m = V(f.x * fr - f.z * la, 0, f.z * fr + f.x * la).multiplyScalar(v); cam.position.add(m); orb.target.add(m); }
    if (t('+') || t('=')) cam.position.lerp(orb.target, dt * 1.2); if (t('-')) cam.position.lerp(orb.target, -dt * 1.2); if (t('q') || t('e')) girarCam((t('e') - t('q')) * 1.1 * dt, 0);
    if (gira.vel) girarCam(gira.vel * dt, 0); if (gira.perto) cam.position.lerp(orb.target, 1 - Math.exp(-gira.perto * dt)); if (gira.az || gira.sobe) { const k = calmo ? 1 : 1 - Math.exp(-dt * 8), a = Math.abs(gira.az) < .002 ? gira.az : gira.az * k, b = Math.abs(gira.sobe) < .002 ? gira.sobe : gira.sobe * k; girarCam(a, b); gira.az -= a; gira.sobe -= b; }
    const q = orb.target, fx = B.limitar(q.x, -L / 2, L / 2) - q.x, fz = B.limitar(q.z, -P / 2, P / 2) - q.z; if (!mao || mao.acao === 'andar') { q.x += fx; q.z += fz; cam.position.x += fx; cam.position.z += fz; } const y = altura(q.x, q.z); if (y - q.y > 14) { cam.position.y += y - q.y; q.y = y; } orb.update(); const mn = altura(cam.position.x, cam.position.z) + 1.3; if (B.dentroDoModelo(cam.position.x, cam.position.z) && cam.position.y < mn) cam.position.y = mn;
  }
  const quer = !aberto ? 0 : leveTela() ? innerHeight * .2 : 172; if (Math.abs(quer - desvio) > .5) { desvio += (quer - desvio) * (dtFixo || calmo ? 1 : 1 - Math.exp(-dt * 7)); enquadrar(); }
  const dir = cam.getWorldDirection(aux).clone(), dist = modo === 'caminhar' ? 24 : distCam(); ceu.focarSombra(modo === 'caminhar' ? cam.position.x + dir.x * 16 : orb.target.x, modo === 'caminhar' ? cam.position.z + dir.z * 16 : orb.target.z, dist);
  const fc = plantas.relvaFoco, l = modo === 'caminhar' ? 12 : 0; fc.set((modo === 'caminhar' ? cam.position.x : orb.target.x) + dir.x * l, B.limitar((78 - dist) / 34, 0, 1), (modo === 'caminhar' ? cam.position.z : orb.target.z) + dir.z * l);
  cena.fog.near = entorno.visible ? 90 : 500; cena.fog.far = entorno.visible ? 850 : 2400; document.getElementById('agulha').setAttribute('transform', `rotate(${(Math.atan2(dir.x, -dir.z) * -1 + B.NORTE) * 180 / Math.PI})`);
  nomes(); mostrarVersoes(dist); fotos.tirar(); render.render(cena, cam); quadros++;
  if (!dtFixo && !voo && quadros > 30) { lentos = dt > .045 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 45 && nitidez > .8) { nitidez = Math.max(.75, nitidez * .8); render.setPixelRatio(nitidez); lentos = 0; } }
}

await passo('Acendendo o sol', 92);
const fotos = criarFotos(render, cena, chave => { const [tipo, esp] = chave.split(':'); return tipo === 'arvore' ? amostra(esp, tempo.mes) : montarObra(novaObra(tipo, 24, 112)); });
const inc = criarIncluir({ refazer: refazerObras, destacar, abrir: () => modo === 'projetar' && abrirPainel('projetar'), dica, contas: () => contas, tiradas: () => tiradas, centro: () => [orb.target.x, orb.target.z], foto: fotos.foto, celular, tela,
  mostrar: o => { const [p, a] = vista(o.x, o.z, B.limitar(Math.max(o.w, o.d, o.h) * 3.2, 22, 170) * encaixe(), 32, 32); voar(p, a); } });
ajustar(); carregar(); mudarTempo(); trocarVersao('hoje', true); mudarEstacao(); aplicarCamadas();
{ const [p, a] = VISTAS.Geral(); cam.position.copy(p); orb.target.copy(a); cam.lookAt(a); }
mudarModo('explorar'); if (innerWidth > 1000) abrirPainel('lugares');
window.maquete = { trocarVersao, entre, quadro, mudarModo, abrirPainel, VISTAS, COMPARAR, luzLeitura, voar, cam, orb, tempo, mudarTempo, mudarEstacao, camadas, aplicarCamadas, projeto, refazerObras, render, vista, irAte, item, escolher, get modo() { return modo; }, get contas() { return contas; }, get tiradas() { return tiradas; }, comecarCaminhada, PARADAS, irParada, andar, inc, girarCam, gira, dedo: () => umDedo };
ligarNuvem(mudou => { if (mudou) { inc.obra = null; refazerObras(); destacar(); } if (mudou && modo === 'projetar') abrirPainel('projetar'); else if ($('#nuvem') && nuvem.estado === 'salvo') $('#nuvem').textContent = 'Guardado na sua conta. Abre igual no celular e no computador.'; }, () => !!arrasto);
const teste = location.hash === '#teste'; quadro(performance.now(), .016); $('#espera').classList.add('fim'); setTimeout(() => $('#espera').remove(), 900);
if (!teste) render.setAnimationLoop(t => quadro(t));
