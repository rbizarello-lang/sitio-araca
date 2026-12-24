// Painel de incluir: catálogo com miniaturas, colocação e ajuste do que foi colocado.
import * as T from 'three';
import * as B from './base.js';
import { CATALOGO, GRUPOS, projeto, marcar, concluir, desfazer, pode, copia, validar, novaObra, medirArvore, contarMudas, entre } from './projeto.js';
import { ESPECIES, especie } from './especies.js';
import { FONTES } from './arvores.js';
import { nuvem } from './nuvem.js';

const { sitio, num, L, P } = B;
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  esq: I('<path d="M5 12a7 7 0 1 0 2.5-5.4M8 2.500 7 7l4.500 1"/>'), dir: I('<path d="M19 12a7 7 0 1 1-2.500-5.400M16 2.500 17 7l-4.500 1"/>'), menos: I('<path d="M5 12h14"/>'), mais: I('<path d="M5 12h14M12 5v14"/>'),
  copia: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'), fora: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
};
// Tudo o que aparece no catálogo: cada espécie é uma entrada de árvore
export const ENTRADAS = [
  ...ESPECIES.map(e => ({ chave: 'arvore:' + e.id, tipo: 'arvore', especie: e.id, nome: e.nome, sub: e.cientifico, grupo: e.grupo === 'nativa' ? 'nativas' : 'arvores', busca: sem(`${e.nome} ${e.cientifico} arvore ${e.grupo === 'nativa' ? 'nativa' : ''}`) })),
  ...Object.entries(CATALOGO).filter(([k]) => k !== 'arvore').map(([k, c]) => ({ chave: k, tipo: k, nome: c.nome, sub: '', grupo: c.grupo, busca: sem(c.nome + ' ' + GRUPOS[c.grupo]) })),
];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
// meses seguidos viram um intervalo, também na virada do ano: 11, 12, 1 é nov a jan
const epoca = l => { const s = new Set(l), ini = l.filter(m => !s.has(m === 1 ? 12 : m - 1)); return s.size > 11 ? 'o ano todo' : ini.map(i => { let f = i; while (s.has(f % 12 + 1)) f = f % 12 + 1; return i === f ? MESES[i - 1] : `${MESES[i - 1]} a ${MESES[f - 1]}`; }).join(', '); };
const perigo = e => /intoxic/i.test(e?.nota || '') ? `<p class="alerta">${esc(e.nota)}</p>` : '';
const porChave = new Map(ENTRADAS.map(e => [e.chave, e]));
const chaveDe = o => o.tipo === 'arvore' ? 'arvore:' + o.especie : o.tipo;

export function criarIncluir({ refazer, destacar, abrir, dica, mostrar, contas, tiradas, centro, foto, celular, tela }) {
  const S = { obra: null, colocar: null, trocar: null, grupo: ENTRADAS.some(e => e.grupo === 'nativas') ? 'nativas' : 'arvores', busca: '', perto: false, mais: !celular };
  const tudo = () => { refazer(); destacar(); abrir(); };
  const pequeno = v => Math.round(v * 10) / 10;

  // ---------- colocar ----------
  function pegar(chave) {
    const e = porChave.get(chave);
    if (S.trocar) { const o = S.trocar; S.trocar = null; S.obra = o; if (e.tipo === 'arvore') { marcar(); const q = especie(e.especie); Object.assign(o, { especie: e.especie, nome: q.nome, h: q.h[1], copa: q.copa[1] }); medirArvore(o, o); concluir(); } tela.classList.remove('mira'); return tudo(); }
    S.obra = null; S.colocar = { ...e, arranjo: 'uma', de: null, n: 0 }; tela.classList.add('mira'); dica(''); destacar(); abrir(); $('#painel').scrollTop = 0;
  }
  const emDois = c => CATALOGO[c.tipo].linha || c.arranjo === 'linha';
  const repete = c => c.tipo === 'arvore' || CATALOGO[c.tipo].solto || CATALOGO[c.tipo].linha;
  function por(x, z) {
    const c = S.colocar; x = B.limitar(x, -L / 2, L / 2); z = B.limitar(z, -P / 2, P / 2); let mais = {};
    if (c.tipo === 'arvore') mais = { especie: c.especie, arranjo: c.arranjo };
    if (emDois(c)) {
      if (!c.de) { c.de = [x, z]; destacar(); return abrir(); }
      const t = entre(c.de, [x, z]); if (t.w < .5) return; Object.assign(mais, t);
    }
    marcar(); const o = novaObra(c.tipo, x, z, mais);
    if (c.tipo === 'arvore' && c.arranjo === 'uma') o.giro = Math.round(Math.random() * 62) / 10;
    projeto.obras.push(o); projeto.visivel = true; c.n++; c.ultima = o; c.de = CATALOGO[c.tipo].linha ? [x, z] : null; concluir();
    if (!repete(c)) { S.obra = o; largar(); dica(celular ? 'Arraste com o dedo para mudar de lugar.' : 'Arraste para mudar de lugar.'); }
    tudo();
  }
  function largar() { S.colocar = null; tela.classList.remove('mira'); }
  function previa(x, z) { // contorno de onde vai cair
    const c = S.colocar; if (!c) return null; if (c.de && x !== undefined) { const t = entre(c.de, [x, z]); return { ...t, d: .6 }; }
    if (x === undefined) return c.de ? { x: c.de[0], z: c.de[1], w: .8, d: .8, giro: 0 } : null;
    if (emDois(c)) return { x, z, w: .8, d: .8, giro: 0 };
    const o = novaObra(c.tipo, x, z, c.tipo === 'arvore' ? { especie: c.especie, arranjo: c.arranjo } : {}); return o;
  }

  // ---------- telas ----------
  const historico = () => { const [a, b] = pode(), t = projeto.obras.length; return `<div class="linha"><button class="bt" id="ds" ${a ? '' : 'disabled'}>Desfazer</button><button class="bt" id="rf" ${b ? '' : 'disabled'}>Refazer</button>${t ? `<button class="bt" id="ver" aria-pressed="${projeto.visivel}">${projeto.visivel ? 'Com projeto' : 'Como é hoje'}</button>` : ''}</div>`; };
  const ligaHistorico = () => { const volta = q => () => { desfazer(q); S.obra = null; if (S.colocar) S.colocar.de = null; tudo(); }; $('#ds').onclick = volta(true); $('#rf').onclick = volta(false); if ($('#ver')) $('#ver').onclick = () => { projeto.visivel = !projeto.visivel; S.obra = null; tudo(); }; };
  const figura = chave => `<img data-foto="${chave}" alt="" src="${foto(chave) || VAZIA}">`;

  function telaColocar() {
    const c = S.colocar, toque = celular ? 'Toque' : 'Clique', dois = emDois(c), frase = dois ? (c.de ? `${toque} onde termina.` : `${toque} onde começa.`) : c.n ? `${toque} de novo para pôr outra unidade.` : `${toque} no terreno, no lugar escolhido.`;
    return { html: `<div class="cabeca">${figura(c.chave)}<div><h2>${esc(c.nome)}</h2>${c.sub ? `<p class="cient">${esc(c.sub)}</p>` : ''}<p>${frase}</p></div></div>${c.especie ? perigo(especie(c.especie)) : ''}${c.tipo === 'arvore' ? `<div class="seg" role="group" aria-label="Como plantar">${[['uma', 'Uma'], ['linha', 'Em linha'], ['grupo', 'Em grupo']].map(([k, t]) => `<button data-ar="${k}" aria-pressed="${c.arranjo === k}">${t}</button>`).join('')}</div>` : ''}<div class="linha"><button class="bt" id="pc">Pôr no centro</button>${c.n ? '<button class="bt" id="ds">Desfazer</button>' : ''}<button class="bt" id="tr">Voltar</button>${c.n ? '<button class="bt forte" id="pr">Pronto</button>' : ''}</div>`, liga() {
      document.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { c.arranjo = b.dataset.ar; c.de = null; destacar(); abrir(); });
      $('#pc').onclick = () => por(...centro()); $('#tr').onclick = () => { largar(); tudo(); };
      if (c.n) { $('#ds').onclick = () => { desfazer(); c.n--; c.de = null; tudo(); }; $('#pr').onclick = () => { S.obra = projeto.obras.find(o => o.id === c.ultima.id) || null; largar(); tudo(); }; }
    } };
  }

  function telaObra() {
    const o = S.obra, c = CATALOGO[o.tipo], arv = o.tipo === 'arvore', e = arv && especie(o.especie), k = contas()[o.id], pol = B.poligonoObra(o), av = [], linha = c.linha || arv && o.arranjo === 'linha', grau = v => Math.round(v * 180 / Math.PI);
    if (!B.dentro(sitio.traco, o.x, o.z) || !linha && pol.some(p => !B.dentro(sitio.traco, ...p))) av.push('Está fora ou em cima do traço medido no Google Earth.');
    if (!arv && !c.linha) { const bate = sitio.itens.find(i => ['construcao', 'acude'].includes(i.tipo) && !(o.tipo === 'trapiche' && i.tipo === 'acude') && (pol.some(p => B.dentro(i.pts, ...p)) || i.pts.some(p => B.dentro(pol, ...p)))); if (bate) av.push(`Encosta em ${bate.nome}.`); }
    if (o.plato === false && c.plato && B.inclinacao(o.x, o.z, Math.max(2, o.w / 2)) > .08) av.push('O chão aqui é inclinado. Um platô ajudaria.');
    if (o.tipo === 'lago') av.push('Represar água pode exigir licença e outorga. Consulte antes de cavar.');
    const n = arv ? contarMudas(o) : 0, f = [arv && e.flor ? ['Flor', epoca(e.flor.meses)] : null, arv && e.fruto ? ['Fruto', epoca(e.fruto.meses)] : null, arv && o.arranjo !== 'uma' ? ['Mudas', num(n)] : null, c.uso || c.modelo || ['lago', 'painel', 'canteiro', 'horta'].includes(o.tipo) ? ['Área', num(o.tipo === 'lago' ? Math.abs(B.area(pol)) : o.w * o.d) + ' m²'] : null, k ? ['Corte e aterro', `${num(k.corte)} e ${num(k.aterro)} m³`] : null, o.tipo === 'lago' && k ? ['Água', num(k.volume) + ' m³'] : null, o.tipo === 'painel' ? ['Placas', num(Math.max(1, Math.round(o.w / 1.15)) * Math.max(1, Math.round(o.d / 2.3)))] : null].filter(Boolean);
    const m = v => num(+v, 1) + ' m', fx = (id, t, v, a, b, p, txt) => `<label class="campo"><span>${t}<output id="${id}-v">${txt}</output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${p}" value="${v}"></label>`, campos = [];
    if (arv) { campos.push(['ob-h', 'Altura', 'h', e.h[0], e.h[2], .1], ['ob-copa', 'Largura da copa', 'copa', e.copa[0], e.copa[2], .1]); if (o.arranjo !== 'uma') campos.push(['ob-w', 'Comprimento', 'w', 2, 120, .5], ['ob-passo', 'Distância entre mudas', 'passo', .5, 15, .5]); if (o.arranjo === 'grupo') campos.push(['ob-d', 'Largura', 'd', 2, 80, .5]); }
    else if (c.solto && !c.medida) campos.push(['ob-tam', 'Tamanho', 'w', pequeno(c.w * .5), pequeno(c.w * 2.5), .1]);
    else { const um = o.tipo === 'caixa'; campos.push(['ob-w', um ? 'Diâmetro' : 'Comprimento', 'w', um ? 1 : 1, c.linha ? 120 : 50, .5]); if (!c.linha && !c.estilo && !um) campos.push(['ob-d', 'Largura', 'd', .6, 40, .2]); if (c.larg) campos.push(['ob-d', 'Largura', 'd', ...c.larg, .1]); if (c.alt) campos.push(['ob-h', 'Altura', 'h', ...c.alt, .1]); if (!c.estilo && !c.medida) campos.push(['ob-h', o.tipo === 'lago' ? 'Profundidade' : 'Altura', 'h', .5, 9, .1]); }
    const gira = !(arv && o.arranjo === 'uma');
    const rapido = [gira && ['ob-ge', 'Girar à esquerda', ICO.esq, 'Girar'], gira && ['ob-gd', 'Girar à direita', ICO.dir, 'Girar'], ['ob-m', 'Diminuir', ICO.menos, 'Menor'], ['ob-M', 'Aumentar', ICO.mais, 'Maior'], ['ob-c', 'Duplicar', ICO.copia, 'Duplicar'], ['ob-x', 'Excluir', ICO.fora, 'Excluir']].filter(Boolean);
    return { html: `<div class="cabeca">${figura(chaveDe(o))}<div><h2>${esc(o.nome)}</h2>${arv && e.cientifico ? `<p class="cient">${esc(e.cientifico)}</p>` : ''}<p>Arraste na maquete para mudar de lugar.</p></div></div>
      <div class="rapido">${rapido.map(([id, t, i, r]) => `<button id="${id}" aria-label="${t}">${i}${r}</button>`).join('')}</div>${av.map(t => `<p class="alerta">${esc(t)}</p>`).join('')}${arv ? perigo(e) : ''}
      <details id="ob-mais" ${S.mais ? 'open' : ''}><summary>Medidas e detalhes</summary>${arv && e.nota && !perigo(e) ? `<p>${esc(e.nota)}</p>` : ''}<label class="campo"><span>Nome</span><input type="text" id="ob-n" maxlength="60" value="${esc(o.nome)}"></label>${campos.map(([id, t, q, a, b, p]) => fx(id, t, o[q], a, b, p, m(o[q]))).join('')}${gira ? fx('ob-g', 'Giro', grau(o.giro), -180, 180, 5, grau(o.giro) + '°') : ''}
      ${o.uso && o.uso !== 'estufa' ? `<select id="ob-t" aria-label="Telhado">${[['ceramica', 'Telhado de cerâmica'], ['metal', 'Telhado de metal'], ['fibrocimento', 'Telhado de fibrocimento']].map(([x, y]) => `<option value="${x}" ${x === o.telhado ? 'selected' : ''}>${y}</option>`).join('')}</select>` : ''}${c.plato !== undefined && c.plato ? `<label class="chave"><span>Aplainar o terreno<small>Corta e aterra até nivelar</small></span><input type="checkbox" id="ob-p" ${o.plato ? 'checked' : ''}></label>` : ''}${arv && e.fontes ? `<p class="leve">Altura adulta segundo ${e.fontes.filter(k => FONTES[k]).slice(0, 2).map(k => `<a href="${esc(FONTES[k].url)}" target="_blank" rel="noopener">${esc(FONTES[k].nome)}</a>`).join(' e ')}. ${e.copaFonte === 'estimada' ? 'A largura da copa é estimada.' : ''}</p>` : ''}${f.length ? `<dl>${f.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}</details>
      <div class="linha">${arv ? '<button class="bt" id="ob-e">Trocar espécie</button>' : ''}<button class="bt" id="ds" ${pode()[0] ? '' : 'disabled'}>Desfazer</button><button class="bt" id="rf" ${pode()[1] ? '' : 'disabled'}>Refazer</button><button class="bt forte" id="ob-ok">Pronto</button></div>`, liga() {
      ligaHistorico(); let guardou = false; const antes = () => { if (!guardou) { marcar(); guardou = true; } }, faz = fn => () => { marcar(); fn(); concluir(); tudo(); };
      const ajeita = () => { if (arv) medirArvore(o, o); else if (o.tipo === 'caixa') o.d = o.w; else if (c.solto && !c.medida) { o.d = c.d * o.w / c.w; o.h = c.h * o.w / c.w; } };
      for (const [id, , q] of [...campos, ...(gira ? [['ob-g', '', 'giro']] : [])]) { const el = $('#' + id); el.oninput = () => { antes(); o[q] = q === 'giro' ? el.value * Math.PI / 180 : +el.value; ajeita(); $(`#${id}-v`).textContent = q === 'giro' ? el.value + '°' : m(el.value); refazer(); destacar(); }; el.onchange = () => { concluir(); abrir(); }; }
      for (const [id, q, fn] of [['#ob-t', 'telhado', x => x.value], ['#ob-p', 'plato', x => x.checked], ['#ob-n', 'nome', x => x.value.trim() || c.nome]]) if ($(id)) $(id).onchange = x => { antes(); o[q] = fn(x.target); concluir(); tudo(); };
      const vira = g => faz(() => { o.giro += g; if (o.giro > Math.PI) o.giro -= 2 * Math.PI; if (o.giro < -Math.PI) o.giro += 2 * Math.PI; });
      if (gira) { $('#ob-ge').onclick = vira(Math.PI / 12); $('#ob-gd').onclick = vira(-Math.PI / 12); }
      const escala = k => faz(() => { if (arv) { o.h = pequeno(B.limitar(o.h * k, e.h[0], e.h[2])); o.copa = pequeno(B.limitar(o.copa * k, e.copa[0], e.copa[2])); } else { o.w = Math.max(.5, pequeno(o.w * k)); if (!c.estilo) o.d = Math.max(.3, pequeno(o.d * k)); } ajeita(); });
      $('#ob-m').onclick = escala(1 / 1.12); $('#ob-M').onclick = escala(1.12);
      $('#ob-c').onclick = faz(() => { const a = B.limitar(o.x + Math.max(1.5, linha ? 3 : o.w * 1.05), -L / 2, L / 2); S.obra = { ...o, id: novaObra(o.tipo, 0, 0).id, x: a }; projeto.obras.push(S.obra); }); $('#ob-x').onclick = faz(() => { projeto.obras = projeto.obras.filter(q => q !== o); S.obra = null; });
      $('#ob-ok').onclick = () => { S.obra = null; destacar(); abrir(); }; $('#ob-mais').ontoggle = x => { S.mais = x.target.open; }; if (arv) $('#ob-e').onclick = () => { S.trocar = o; S.obra = null; abrir(); };
    } };
  }

  function telaCatalogo() {
    const q = sem(S.busca.trim()), grupos = Object.keys(GRUPOS).filter(g => ENTRADAS.some(e => e.grupo === g) && (!S.trocar || ['nativas', 'arvores'].includes(g))); if (!grupos.includes(S.grupo)) S.grupo = grupos[0];
    const lista = () => { const q = sem(S.busca.trim()); return ENTRADAS.filter(e => (q ? e.busca.includes(q) : e.grupo === S.grupo && !(S.perto && e.grupo === 'nativas' && !especie(e.especie).noroeste)) && (!S.trocar || e.tipo === 'arvore')); };
    const grade = () => lista().map(e => `<button id="ct-${e.chave.replace(':', '-')}" data-c="${e.chave}">${figura(e.chave)}<span>${esc(e.nome)}</span>${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</button>`).join('') || '<p>Nada com esse nome no catálogo.</p>';
    const t = projeto.obras.length, soma = Object.values(contas()).reduce((s, k) => [s[0] + k.corte, s[1] + k.aterro], [0, 0]);
    const guardado = { local: 'Fica guardado só neste navegador. Para levar a outro aparelho, copie o texto e cole lá.', ligando: 'Procurando o projeto guardado na sua conta.', salvo: 'Guardado na sua conta. Abre igual no celular e no computador.', salvando: 'Guardando na sua conta.', falhou: 'Não deu para guardar na sua conta agora. O projeto está neste navegador.' }[nuvem.estado];
    return { html: `<h2>${S.trocar ? 'Trocar por qual?' : 'Incluir na maquete'}</h2><input type="search" id="bc" placeholder="Buscar no catálogo" aria-label="Buscar no catálogo" value="${esc(S.busca)}"><div class="abas" role="group" aria-label="Grupos">${grupos.map(g => `<button data-g="${g}" aria-pressed="${!q && g === S.grupo}">${GRUPOS[g]}</button>`).join('')}</div><label class="chave" id="so-perto" ${!q && S.grupo === 'nativas' ? '' : 'hidden'}><span>Só as do noroeste do estado</span><input type="checkbox" ${S.perto ? 'checked' : ''}></label><div class="catalogo" id="ct">${grade()}</div>${S.trocar ? '<div class="linha"><button class="bt" id="tv">Voltar</button></div>' : `${t ? `<h3>Já incluído</h3><ul class="lista" id="obras">${projeto.obras.map((o, i) => `<li><button data-i="${i}">${esc(o.nome)}<small>${o.tipo === 'arvore' ? (o.arranjo === 'uma' ? num(o.h, 1) + ' m' : contarMudas(o) + ' mudas') : CATALOGO[o.tipo].linha ? num(o.w, 1) + ' m' : `${num(o.w, 1)} × ${num(o.d, 1)} m`}</small></button></li>`).join('')}</ul>${projeto.visivel && (soma[0] + soma[1] > .5 || tiradas()) ? `<dl><dt>Corte e aterro</dt><dd>${num(soma[0])} e ${num(soma[1])} m³</dd><dt>Árvores no caminho</dt><dd>${num(tiradas())}</dd></dl>` : ''}` : ''}${historico()}<details id="levar"><summary>Guardar ou levar</summary><p class="leve" id="nuvem">${guardado}</p><textarea id="cod" aria-label="Texto do projeto" placeholder="Cole aqui um projeto copiado"></textarea><div class="linha"><button class="bt" id="cp" ${t ? '' : 'disabled'}>Copiar projeto</button><button class="bt" id="ab">Abrir o colado</button></div><p id="cod-r" role="status"></p></details>`}`, liga() {
      const pinta = () => { document.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', !S.busca.trim() && b.dataset.g === S.grupo)); $('#ct').innerHTML = grade(); $('#so-perto').hidden = !!S.busca.trim() || S.grupo !== 'nativas'; }; $('#so-perto input').onchange = e => { S.perto = e.target.checked; pinta(); };
      $('#bc').oninput = e => { S.busca = e.target.value; pinta(); }; document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.grupo = b.dataset.g; S.busca = $('#bc').value = ''; pinta(); });
      $('#ct').onclick = e => { const b = e.target.closest('[data-c]'); if (b) pegar(b.dataset.c); };
      if (S.trocar) { $('#tv').onclick = () => { S.obra = S.trocar; S.trocar = null; tudo(); }; return; }
      ligaHistorico();
      if (t) $('#obras').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!projeto.visivel) { projeto.visivel = true; refazer(); } S.obra = projeto.obras[b.dataset.i]; destacar(); mostrar(S.obra); abrir(); $('#painel').scrollTop = 0; };
      $('#cp').onclick = async () => { const s = JSON.stringify(projeto.obras.map(({ id, ...o }) => o)); $('#cod').value = s; try { await navigator.clipboard.writeText(s); $('#cod-r').textContent = 'Projeto copiado.'; } catch { $('#cod').select(); $('#cod-r').textContent = 'Selecione o texto acima e copie.'; } };
      $('#ab').onclick = () => { try { const n = validar(JSON.parse($('#cod').value)); marcar(); projeto.obras = n; S.obra = null; concluir(); tudo(); $('#levar').open = true; $('#cod-r').textContent = `Projeto aberto, com ${n.length} ${n.length === 1 ? 'item' : 'itens'}.`; } catch { $('#cod-r').textContent = 'Esse texto não é um projeto copiado daqui. Copie de novo, inteiro.'; } };
    } };
  }
  return Object.assign(S, { tela: () => S.colocar ? telaColocar() : S.obra && projeto.visivel ? telaObra() : telaCatalogo(), por, previa, largar, sair() { S.obra = S.trocar = null; largar(); } });
}
const VAZIA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

// Miniaturas tiradas do próprio modelo 3D, uma por quadro, só do que está à vista.
export function criarFotos(render, cena, montar) {
  const S = 128, prontas = new Map(), fila = [], estudio = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 400), papel = document.createElement('canvas'), sol = new T.DirectionalLight(0xfff1d8, 3.2); papel.width = papel.height = S;
  estudio.background = new T.Color(0xcfd9bd); sol.position.set(4, 7, 6); estudio.add(sol, new T.HemisphereLight(0xe4eefc, 0x8a7a5a, 1.5));
  return {
    foto(chave) { if (!prontas.has(chave) && !fila.includes(chave)) fila.push(chave); return prontas.get(chave); },
    tirar() {
      if (!fila.length) return; const p = document.querySelector('#painel').getBoundingClientRect(); // só o que está à vista no painel
      const i = fila.findIndex(k => { const b = document.querySelector(`[data-foto="${CSS.escape(k)}"]`)?.getBoundingClientRect(); return b && b.width && b.bottom > p.top && b.top < p.bottom + 80; }); if (i < 0) return; const chave = fila.splice(i, 1)[0];
      const g = montar(chave), cx = new T.Box3().setFromObject(g), c = cx.getCenter(new T.Vector3()), t = cx.getSize(new T.Vector3()), raio = Math.max(.4, Math.hypot(t.x, t.y, t.z) / 2), dist = raio / Math.sin(14 * Math.PI / 180) * .96;
      cam.position.set(c.x + dist * .62, c.y + dist * .3, c.z + dist * .72); cam.lookAt(c); estudio.environment = cena.environment; estudio.add(g);
      const el = render.domElement, r = render.getPixelRatio(), s = Math.min(S, Math.floor(Math.min(el.width, el.height) / r)); render.setScissorTest(true); render.setViewport(0, 0, s, s); render.setScissor(0, 0, s, s); render.render(estudio, cam);
      papel.getContext('2d').drawImage(el, 0, el.height - Math.round(s * r), Math.round(s * r), Math.round(s * r), 0, 0, S, S); prontas.set(chave, papel.toDataURL('image/jpeg', .85));
      render.setScissorTest(false); render.setViewport(0, 0, el.width / r, el.height / r); estudio.remove(g); g.userData.solta?.();
      document.querySelectorAll(`[data-foto="${CSS.escape(chave)}"]`).forEach(i => { i.src = prontas.get(chave); });
    },
  };
}
