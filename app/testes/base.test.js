// Contas que não podem errar em silêncio: sol, relevo, água e movimento de terra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as B from '../js/base.js';

test('sol confere com os quatro instantes calculados pelo forge3d', () => {
  const ref = JSON.parse(readFileSync(new URL('../../mapas/sol-sombra.json', import.meta.url)));
  for (const i of ref.instantes) {
    const [, mes, dia, h, m] = i.hora_local.match(/-(\d+)-(\d+) (\d+):(\d+)/).map(Number), s = B.sol(mes, dia, h + m / 60, ref.latitude, ref.longitude);
    assert.ok(Math.abs(s.azimute - i.azimute_graus) < 0.3, `${i.nome}: azimute ${s.azimute}`);
    assert.ok(Math.abs(s.elevacao - i.elevacao_graus) < 0.3, `${i.nome}: elevação ${s.elevacao}`);
  }
});
test('sol do meio-dia fica ao norte na cena', () => {
  const [x, , z] = B.direcaoSol({ azimute: 0, elevacao: 0 });
  assert.ok(Math.abs(x - Math.sin(B.NORTE)) < 1e-9 && z < 0);
});
test('posição no mundo volta aos vértices do caminho medido', () => {
  const kml = readFileSync(new URL('../../kml/medida-do-caminho.kml', import.meta.url), 'utf8').match(/<coordinates>([\s\S]*?)<\/coordinates>/)[1].trim().split(/\s+/).map(t => t.split(',').map(Number));
  B.sitio.traco.forEach(([x, z], i) => { const [lat, lon] = B.paraGeo(x, z); assert.ok(Math.abs(lat - kml[i][1]) < 2e-6 && Math.abs(lon - kml[i][0]) < 2e-6, `vértice ${i}`); });
});
test('nenhuma cota estimada virou medida e o relevo passa perto delas', () => {
  assert.ok(B.sitio.cotas.every(c => c[3] === 'estimada'));
  const dentroDeObra = (x, z) => B.sitio.itens.some(i => ['acude', 'construcao'].includes(i.tipo) && (B.dentro(i.pts, x, z) || B.distPoligono(i.pts, x, z) < 4.5));
  for (const [x, z, h] of B.sitio.cotas) if (!dentroDeObra(x, z)) assert.ok(Math.abs(B.altura(x, z) - h) < 0.8, `cota ${h} deu ${B.altura(x, z)}`);
});
test('açudes seguram água e o volume cresce com o nível', () => {
  for (const a of B.sitio.itens.filter(i => i.tipo === 'acude')) { const cheio = B.aguaNoNivel(a.pts, a.nivel), baixo = B.aguaNoNivel(a.pts, a.nivel - 0.5); assert.ok(cheio.volume > baixo.volume && cheio.area > Math.abs(B.area(a.pts)) * 0.8, a.nome); }
});
test('platô não cria nem some com terra, e desfaz por completo', () => {
  const o = { id: 'a', tipo: 'casa', x: 26, z: 44, w: 14, d: 9, h: 3, giro: 0.4, plato: true }, antes = B.altura(26, 44), k = B.moldarTerreno([o]).a;
  let soma = 0; for (let i = 0; i < B.alturas.length; i++) soma += (B.alturaBase[i] - B.alturas[i]) * B.DX * B.DZ;
  assert.ok(Math.abs(soma - (k.corte - k.aterro)) < 0.05); assert.ok(Math.abs(B.altura(26, 44) - k.piso) < 1e-4);
  B.moldarTerreno([]); assert.equal(B.altura(26, 44), antes);
});
test('área e afastamento', () => {
  const q = [[0, 0], [10, 0], [10, 5], [0, 5]];
  assert.equal(Math.abs(B.area(q)), 50); assert.ok(Math.abs(Math.abs(B.area(B.afastar(q, 1))) - 84) < 1e-6); assert.deepEqual(B.centro(q), [5, 2.5]);
});
test('valor informado pelo dono não vira medida e define o comprimento', () => {
  const g = B.sitio.itens.find(i => i.nome === 'Galpão 2');
  assert.equal(g.comprimento.fonte, 'informado'); assert.ok(Math.abs(Math.hypot(g.pts[1][0] - g.pts[0][0], g.pts[1][1] - g.pts[0][1]) - g.comprimento.m) < 0.05);
});
