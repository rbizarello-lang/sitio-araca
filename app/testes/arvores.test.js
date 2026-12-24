// O catálogo de nativas precisa estar completo e coerente: o app confia nesses campos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARVORES, FONTES } from '../js/arvores.js';

// formas.js importa three pelo mapa do navegador; aqui basta conferir os nomes
const formas = readFileSync(new URL('../js/formas.js', import.meta.url), 'utf8').split('export const FORMAS')[1];
const cor = c => Number.isInteger(c) && c >= 0 && c <= 0xffffff;

test('ids únicos, sem acento, e toda árvore tem porte próprio', () => {
  assert.equal(new Set(ARVORES.map(a => a.id)).size, ARVORES.length);
  assert.equal(new Set(ARVORES.map(a => a.cientifico)).size, ARVORES.length);
  for (const a of ARVORES) { assert.match(a.id, /^[a-z-]+$/); assert.match(formas, new RegExp(`['\\s]${a.forma}[':,]`), a.forma); }
});
test('altura e copa em ordem, meses e cores válidos', () => {
  for (const a of ARVORES) {
    for (const k of ['h', 'copa']) assert.ok(a[k].length === 3 && a[k][0] > 0 && a[k][0] <= a[k][1] && a[k][1] <= a[k][2], `${a.id} ${k}`);
    assert.ok(a.folha.length === 3 && a.folha.every(cor), a.id);
    for (const x of [a.flor, a.fruto]) if (x) assert.ok(cor(x.cor) && x.meses.length && x.meses.every(m => m >= 1 && m <= 12) && new Set(x.meses).size === x.meses.length, a.id);
    assert.ok(['perene', 'semi', 'decidua'].includes(a.queda), a.id);
  }
});
test('toda espécie cita fonte conhecida e diz de onde veio a copa', () => {
  for (const a of ARVORES) { assert.ok(a.fontes.length && a.fontes.every(f => FONTES[f]), a.id); assert.match(a.fonte, /^https:/); assert.ok(a.copaFonte, a.id); assert.ok(a.nota.length < 110, a.id); }
});
