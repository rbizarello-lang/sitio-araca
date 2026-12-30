// Cada dimensão de ferramentas/medidas.json tem de bater com a peça que ela comanda na maquete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sitio } from '../js/base.js';
const { medidas } = JSON.parse(readFileSync(new URL('../ferramentas/medidas.json', import.meta.url), 'utf8'));
const peca = id => sitio.itens.find(i => i.id === id), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), perto = (a, b, m) => assert.ok(Math.abs(a - b) < .02, `${m.id}: maquete ${a}, medida ${b}`);

test('os dados da maquete foram gerados com as medidas atuais', () => assert.deepEqual(sitio.principais, medidas));
test('toda medida diz valor, margem, fonte e origem', () => {
  for (const m of medidas) {
    assert.ok(m.valor > 0 && m.margem >= 0 && m.origem && m.grupo && m.nome, m.id);
    assert.ok(['estimada', 'informada', 'medida'].includes(m.fonte), m.id); assert.ok(!!m.muda !== !!m.espera, m.id);
  }
});
test('a peça tem o tamanho da medida', () => {
  for (const m of medidas.filter(q => q.muda)) {
    const r = m.muda, it = peca(r.itens[0]), p = it.pts, k = r.eixo === 'x' ? 0 : 1, v = p.map(q => q[k]);
    if (r.tipo === 'lado') perto(it.tipo === 'construcao' ? dist(...(k ? [p[1], p[2]] : [p[0], p[1]])) : Math.max(...v) - Math.min(...v), m.valor, m);
    if (r.tipo === 'trecho') perto(dist(p[r.de], p[r.ate]), m.valor, m);
    if (r.tipo === 'avanco') perto(Math.max(...peca(r.de).pts.map(q => q[1])) - Math.max(...p.map(q => q[1])), m.valor, m);
    if (r.tipo === 'campo') perto(r.campo.split('.').reduce((o, c) => o[c], it), m.valor, m);
    if (r.tipo === 'param') perto(it.medidas[r.campo], m.valor, m);
  }
});
