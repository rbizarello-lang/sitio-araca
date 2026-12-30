// O que a pessoa inclui na maquete: catálogo, histórico e gravação neste navegador.
import { poligonoObra, distPoligono } from './base.js';
import { especie, especieAntiga } from './especies.js';

export const GRUPOS = { nativas: 'Nativas', arvores: 'Árvores', construcoes: 'Construções', cercas: 'Cercas e caminhos', objetos: 'Objetos', agua: 'Água e energia' };
const predio = (nome, w, d, h, telhado, paredes, uso, mais) => ({ nome, grupo: 'construcoes', w, d, h, telhado, paredes, uso, plato: true, ...mais });
const linha = (nome, estilo, h, mais) => ({ nome, grupo: 'cercas', linha: true, w: 10, d: .3, h, estilo, ...mais });
const objeto = (nome, w, d, h, mais) => ({ nome, grupo: 'objetos', solto: true, w, d, h, ...mais });
export const CATALOGO = {
  arvore: { nome: 'Árvore', grupo: 'arvores', w: 6, d: 6, h: 9, especie: 'copaLarga', arranjo: 'uma', passo: 5 },
  casa: predio('Casa', 12, 8, 3, 'ceramica', 'alvenaria', 'casa'),
  galpao: predio('Galpão', 16, 10, 4.5, 'metal', 'madeira', 'galpao'),
  estufa: predio('Estufa', 20, 7, 2.6, 'plastico', 'aberto', 'estufa'),
  quiosque: predio('Quiosque', 6, 6, 2.6, 'ceramica', 'aberto', 'quiosque'),
  casinha: { nome: 'Casinha de madeira', grupo: 'construcoes', w: 5.6, d: 4.4, h: 2.7, modelo: 'cabana', plato: true },
  galinheiro: { nome: 'Galinheiro', grupo: 'construcoes', w: 3, d: 2.6, h: 2.1, modelo: 'galinheiro', plato: true },
  pergolado: { nome: 'Pergolado', grupo: 'construcoes', w: 5, d: 3.5, h: 2.6, plato: false },
  cercaTabuas: linha('Cerca de tábuas', 'tabuas', 1.4),
  cercaArame: linha('Cerca de arame', 'concreto', 1.5),
  cercaTela: linha('Cerca de tela', 'tela', 1.5),
  muroPedra: linha('Muro de pedra', 'pedra', .9, { alt: [.4, 2.4] }),
  muroTijolo: linha('Muro de tijolo', 'tijolo', 1.2, { alt: [.4, 2.8] }),
  cercaViva: linha('Cerca viva', 'cercaviva', 1.8, { d: 1.2, alt: [.8, 4] }),
  portao: linha('Portão de correr', 'portao', 1.6, { linha: false, w: 8 }),
  caminhoBrita: linha('Caminho de brita', 'brita', .1, { d: 2.5, larg: [.8, 6] }),
  caminhoLajota: linha('Caminho de lajotas', 'lajota', .1, { d: .5 }),
  banco: objeto('Banco', 1.6, .6, .9), mesa: objeto('Mesa com bancos', 2, 1.8, .8), fogo: objeto('Fogo de chão', 2.4, 2.4, .5),
  canteiro: objeto('Canteiro de flores', 4, 1.6, .8, { medida: true }), horta: objeto('Canteiro de horta', 6, 1.2, .5, { medida: true }),
  postinhoLuz: objeto('Poste de luz', .9, .5, 4.2), pedras: objeto('Pedras', 2, 1.6, .8), lenha: objeto('Pilha de lenha', 1.4, 2.6, 1.1),
  ovelha: objeto('Ovelha', 1.3, .6, 1), vaca: objeto('Vaca', 2.4, .8, 1.5), monteTerra: objeto('Monte de terra', 2.4, 2.4, 1), monteBrita: objeto('Monte de brita', 2.7, 2.7, .85),
  lago: { nome: 'Lago', grupo: 'agua', w: 18, d: 12, h: 1.6 },
  trapiche: { nome: 'Trapiche', grupo: 'agua', w: 6, d: 1.6, h: .7 },
  bebedouro: objeto('Bebedouro', 2.2, .9, .6, { grupo: 'agua' }),
  caixa: { nome: "Caixa d'água", grupo: 'agua', w: 2.4, d: 2.4, h: 5 },
  painel: { nome: 'Painel solar', grupo: 'agua', w: 12, d: 4, h: 1.4 },
};
// campos que descrevem o catálogo, não a obra
const SO_CATALOGO = ['nome', 'grupo', 'linha', 'solto', 'medida', 'alt', 'larg'];
const novoId = () => 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export function novaObra(tipo, x, z, mais = {}) {
  const base = Object.fromEntries(Object.entries(CATALOGO[tipo]).filter(([k]) => !SO_CATALOGO.includes(k)));
  const o = { id: novoId(), tipo, nome: CATALOGO[tipo].nome, x, z, giro: 0, ...base, ...mais };
  if (tipo === 'arvore') { const e = especie(o.especie); o.nome = e.nome; o.h = e.h[1]; o.copa = e.copa[1]; o.passo = Math.max(1, Math.round(o.copa * .9 * 2) / 2); medirArvore(o, mais); }
  return o;
}
export function medirArvore(o, { w, d } = {}) { // o contorno acompanha o arranjo
  if (o.arranjo === 'uma') o.w = o.d = o.copa;
  if (o.arranjo === 'linha') { o.w = w ?? o.w; o.d = o.copa; }
  if (o.arranjo === 'grupo') { o.w = w ?? Math.max(o.w, o.passo * 3); o.d = d ?? Math.max(o.d, o.passo * 3); }
}
// trecho reto entre dois pontos, para cercas, caminhos e árvores em linha
export const entre = ([a, b], [c, d]) => ({ x: (a + c) / 2, z: (b + d) / 2, w: Math.hypot(c - a, d - b), giro: -Math.atan2(d - b, c - a) });
export const pontas = o => [-1, 1].map(s => [o.x + s * o.w / 2 * Math.cos(o.giro), o.z - s * o.w / 2 * Math.sin(o.giro)]);

const CHAVE = 'sitio-araca-projeto-v1', LIMITE = 500;
export const projeto = { obras: [], visivel: true, em: 0, avisar: null };
let passado = [], futuro = [];
export const copia = () => JSON.stringify(projeto.obras);
function gravar() { projeto.em = Date.now(); gravarAqui(); projeto.avisar?.(); }
function gravarAqui() { try { localStorage.setItem(CHAVE, JSON.stringify({ em: projeto.em, obras: projeto.obras })); } catch { /* navegador sem armazenamento */ } }
const campos = { w: [.3, 120], d: [.1, 80], h: [.1, 40], x: [-80, 80], z: [-170, 170], giro: [-7, 7], copa: [.4, 30], passo: [.5, 20] };
const VALE = { telhado: ['ceramica', 'metal', 'fibrocimento', 'plastico'], paredes: ['madeira', 'alvenaria', 'aberto'], arranjo: ['uma', 'linha', 'grupo'] };
export function validar(lista) { // aceita só o que o app entende
  if (!Array.isArray(lista)) throw new Error('lista');
  return lista.slice(0, LIMITE).map(q => {
    let o = q; if (o?.tipo === 'pomar') o = { ...o, tipo: 'arvore', arranjo: 'grupo', especie: 'frutifera', passo: 5, copa: Number(o.h) * .84 || 3.4 };
    const c = Object.hasOwn(CATALOGO, o?.tipo) && CATALOGO[o.tipo]; if (!c) throw new Error('tipo');
    const n = { id: novoId(), tipo: o.tipo, nome: String(o.nome ?? c.nome).slice(0, 60) };
    if (o.tipo === 'arvore') { n.especie = /^[\w-]{1,40}$/.test(o.especie) ? o.especie : especieAntiga(o.esp); o = { copa: o.w, passo: 5, ...o }; }
    for (const [k, [a, b]] of Object.entries(campos)) { if (['copa', 'passo'].includes(k) && o.tipo !== 'arvore') continue; const v = Number(o[k] ?? c[k] ?? 0); if (!Number.isFinite(v)) throw new Error(k); n[k] = Math.min(b, Math.max(a, v)); }
    for (const k of Object.keys(VALE)) if (c[k]) n[k] = VALE[k].includes(o[k]) ? o[k] : c[k];
    for (const k of ['uso', 'estilo', 'modelo']) if (c[k]) n[k] = c[k];
    if ('plato' in c) n.plato = o.plato === undefined ? c.plato : !!o.plato;
    return n;
  });
}
export function carregar() { try { const q = JSON.parse(localStorage.getItem(CHAVE) || '[]'); projeto.obras = validar(Array.isArray(q) ? q : q.obras); projeto.em = Array.isArray(q) ? (q.length ? 1 : 0) : +q.em || 0; } catch { projeto.obras = []; } }
export function receber(obras, em) { const novas = validar(obras); marcar(); projeto.obras = novas; projeto.em = em; gravarAqui(); } // veio de outro aparelho; desfazer traz de volta o que havia aqui
export function marcar() { passado.push(copia()); if (passado.length > 80) passado.shift(); futuro = []; }
export const concluir = gravar;
export function desfazer(volta = true) { const [a, b] = volta ? [passado, futuro] : [futuro, passado]; if (!a.length) return false; b.push(copia()); projeto.obras = JSON.parse(a.pop()); gravar(); return true; }
export const pode = () => [passado.length > 0, futuro.length > 0];
const ocupa = o => o.plato !== undefined || ['lago', 'painel', 'caixa', 'canteiro', 'horta'].includes(o.tipo);
export const comPoligono = () => projeto.visivel ? projeto.obras.filter(ocupa).map(o => ({ ...o, pol: poligonoObra(o), alcance: Math.hypot(o.w, o.d) * .6 + 2 })) : [];
export function contarMudas(o) { return o.arranjo === 'uma' ? 1 : o.arranjo === 'linha' ? Math.floor(o.w / o.passo + .01) + 1 : Math.max(1, Math.floor(o.w / o.passo)) * Math.max(1, Math.floor(o.d / o.passo)); }
export function mudas(obras = projeto.visivel ? projeto.obras : []) { // x, z, altura, raio, espécie, giro
  const l = [];
  for (const o of obras) {
    if (o.tipo !== 'arvore') continue;
    if (o.arranjo === 'uma') { l.push([o.x, o.z, o.h, o.copa / 2, o.especie, o.giro]); continue; }
    const c = Math.cos(o.giro), s = Math.sin(o.giro), emLinha = o.arranjo === 'linha', n = contarMudas(o), nx = emLinha ? n : Math.max(1, Math.floor(o.w / o.passo)), nz = emLinha ? 1 : Math.max(1, Math.floor(o.d / o.passo));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const q = (i * 7 + j * 13) % 10 / 10, t = (i * 3 + j * 7) % 10 / 10, solta = emLinha ? 0 : o.passo * .22, x = (i - (nx - 1) / 2) * o.passo + (q - .45) * solta, z = (j - (nz - 1) / 2) * o.passo + (t - .45) * solta, k = .88 + q * .24;
      l.push([o.x + x * c + z * s, o.z - x * s + z * c, o.h * k, o.copa / 2 * (.9 + t * .2), o.especie, (i * 5 + j * 11) % 6]);
    }
  }
  return l;
}
export { distPoligono };
