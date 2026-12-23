// Propostas de obra: catálogo, histórico e gravação neste navegador.
import { poligonoObra, distPoligono } from './base.js';

const S = d => `<svg viewBox="0 0 34 28">${d}</svg>`;
export const CATALOGO = {
  casa: { nome: 'Casa', w: 12, d: 8, h: 3, telhado: 'ceramica', paredes: 'alvenaria', uso: 'casa', plato: true, ico: S('<path d="M4 13 17 4l13 9M7 11.500V24h20V11.500M15 24v-7h4v7"/>') },
  galpao: { nome: 'Galpão', w: 16, d: 10, h: 4.5, telhado: 'metal', paredes: 'madeira', uso: 'galpao', plato: true, ico: S('<path d="M3 12 17 5l14 7v12H3zM11 24v-9h12v9M11 18h12"/>') },
  estufa: { nome: 'Estufa', w: 20, d: 7, h: 2.6, telhado: 'plastico', paredes: 'aberto', uso: 'estufa', plato: true, ico: S('<path d="M3 24V15a14 11 0 0 1 28 0v9zM10 24V6.500M17 24V4M24 24V6.500"/>') },
  quiosque: { nome: 'Quiosque', w: 6, d: 6, h: 2.6, telhado: 'ceramica', paredes: 'aberto', uso: 'quiosque', plato: true, ico: S('<path d="M3 13 17 4l14 9zM7 13v11M27 13v11M17 13v11"/>') },
  lago: { nome: 'Lago', w: 18, d: 12, h: 1.6, ico: S('<path d="M3 15c0-5 8-8 15-8s13 3 13 7-6 8-14 8S3 20 3 15zM10 14q3-2 6 0t6 0M13 18q2-1.500 4 0t4 0"/>') },
  painel: { nome: 'Painel solar', w: 12, d: 4, h: 1.4, ico: S('<path d="M8 6h22l-4 13H4zM15 6l-3.500 13M22.500 6 19 19M6 12.500h22M15 19v5"/>') },
  caixa: { nome: "Caixa d'água", w: 2.4, d: 2.4, h: 5, ico: S('<path d="M11 4h12l1 9H10zM12 13v11M22 13v11M12 18h10"/>') },
  pomar: { nome: 'Pomar', w: 20, d: 20, h: 4, esp: 5, passo: 5, ico: S('<circle cx="9" cy="10" r="5"/><circle cx="25" cy="10" r="5"/><path d="M9 15v9M25 15v9M17 13v11"/><circle cx="17" cy="8" r="5"/>') },
  arvore: { nome: 'Árvore', w: 6, d: 6, h: 9, esp: 0, ico: S('<path d="M17 24V13M17 17l5-4"/><path d="M8 11a6 6 0 0 1 5-7 7 7 0 0 1 11 2 5 5 0 0 1 0 10H12a5 5 0 0 1-4-5z"/>') },
};
for (const c of Object.values(CATALOGO)) c.ico = c.ico.replace(/(\d)\.500/g, '$1.5');
const CHAVE = 'sitio-araca-projeto-v1';
export const projeto = { obras: [], visivel: true };
let passado = [], futuro = [];
export const copia = () => JSON.stringify(projeto.obras);
function gravar() { try { localStorage.setItem(CHAVE, copia()); } catch { /* navegador sem armazenamento */ } }
const campos = { w: [1, 80], d: [1, 80], h: [.5, 25], x: [-80, 80], z: [-170, 170], giro: [-7, 7] };
export function validar(lista) { // aceita só o que o app entende
  if (!Array.isArray(lista)) throw new Error('lista');
  return lista.slice(0, 200).map((o, i) => {
    const c = CATALOGO[o?.tipo]; if (!c) throw new Error('tipo');
    const n = { id: 'o' + i + '-' + Math.random().toString(36).slice(2, 7), tipo: o.tipo, nome: String(o.nome ?? c.nome).slice(0, 60) };
    for (const [k, [a, b]] of Object.entries(campos)) { const v = Number(o[k] ?? c[k] ?? 0); if (!Number.isFinite(v)) throw new Error(k); n[k] = Math.min(b, Math.max(a, v)); }
    for (const k of ['telhado', 'paredes', 'uso']) if (c[k]) n[k] = ['ceramica', 'metal', 'fibrocimento', 'plastico', 'madeira', 'alvenaria', 'aberto', 'casa', 'galpao', 'estufa', 'quiosque'].includes(o[k]) ? o[k] : c[k];
    if ('plato' in c) n.plato = o.plato !== false; if ('esp' in c) n.esp = [0, 1, 2, 3, 4, 5, 7].includes(o.esp) ? o.esp : c.esp;
    return n;
  });
}
export function carregar() { try { projeto.obras = validar(JSON.parse(localStorage.getItem(CHAVE) || '[]')); } catch { projeto.obras = []; } }
export function marcar() { passado.push(copia()); if (passado.length > 80) passado.shift(); futuro = []; }
export const concluir = gravar;
export function desfazer(volta = true) { const [a, b] = volta ? [passado, futuro] : [futuro, passado]; if (!a.length) return false; b.push(copia()); projeto.obras = JSON.parse(a.pop()); gravar(); return true; }
export const pode = () => [passado.length > 0, futuro.length > 0];
export const comPoligono = () => projeto.visivel ? projeto.obras.filter(o => o.tipo !== 'arvore' && o.tipo !== 'pomar').map(o => ({ ...o, pol: poligonoObra(o), alcance: Math.hypot(o.w, o.d) * .6 + 2 })) : [];
export function mudas() {
  const l = [];
  if (projeto.visivel) for (const o of projeto.obras) {
    if (o.tipo === 'arvore') l.push([o.x, o.z, o.h, o.w / 2, o.esp, o.x * 3 % 6]);
    if (o.tipo === 'pomar') { const c = Math.cos(o.giro), s = Math.sin(o.giro), nx = Math.max(1, Math.floor(o.w / 5)), nz = Math.max(1, Math.floor(o.d / 5)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (i - (nx - 1) / 2) * 5, z = (j - (nz - 1) / 2) * 5; l.push([o.x + x * c + z * s, o.z - x * s + z * c, o.h * (.85 + (i * 7 + j * 3) % 5 * .06), o.h * .42, 5, (i * 5 + j * 11) % 6]); } }
  }
  return l;
}
export { distPoligono };
