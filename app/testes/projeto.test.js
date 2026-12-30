import test from 'node:test';
import assert from 'node:assert/strict';
import { validar, novaObra, contarMudas, entre, pontas, mudas } from '../js/projeto.js';
import { especie } from '../js/especies.js';

test('dois toques viram uma linha e voltam às mesmas pontas', () => {
  const o = novaObra('cercaArame', 0, 0, entre([3, 4], [-8, 15])), [a, b] = pontas(o), perto = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < .01;
  assert.ok(perto(a, [3, 4]) && perto(b, [-8, 15]) || perto(b, [3, 4]) && perto(a, [-8, 15]));
});
test('projeto antigo com pomar abre como árvores em grupo', () => {
  const [o] = validar([{ tipo: 'pomar', x: 0, z: 0, w: 20, d: 12, h: 3, giro: 0, esp: 5, passo: 4 }]);
  assert.equal(o.tipo, 'arvore'); assert.equal(o.arranjo, 'grupo'); assert.ok(contarMudas(o) > 1); assert.equal(mudas([o]).length, contarMudas(o));
});
test('texto estranho não entra no projeto', () => {
  assert.throws(() => validar([{ tipo: 'naoexiste', x: 0, z: 0 }])); assert.throws(() => validar([{ tipo: 'casa', x: 'a', z: 0 }])); assert.throws(() => validar('casa'));
  assert.ok(especie(validar([{ tipo: 'arvore', especie: '__proto__', x: 1, z: 1 }])[0].especie).h);
});
