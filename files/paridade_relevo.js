/* Roda o relevo da planta (03-relevo.js) fora do navegador e imprime valores.
 *
 * Uso:
 *   node paridade_relevo.js caminho/03-relevo.js entrada.json
 *
 * A entrada é {"st": <estado mínimo>, "W": px, "H": px, "pontos": [[x,y],...]}
 * e a saída é {"n","zmin","zmax","valores"}. Serve ao teste de paridade entre
 * a spline da planta e a malha de triângulos do Python: num plano, as duas
 * têm de dar o mesmo número.
 */
const fs = require('fs');
const vm = require('vm');

const [arquivo, entrada] = process.argv.slice(2);
if (!arquivo || !entrada) {
  process.stderr.write('uso: node paridade_relevo.js 03-relevo.js entrada.json\n');
  process.exit(2);
}

const dados = JSON.parse(fs.readFileSync(entrada, 'utf8'));
const prelúdio = [
  'const st = ' + JSON.stringify(dados.st) + ';',
  'const W = ' + Number(dados.W) + ', H = ' + Number(dados.H) + ';',
  'const ui = { intervalo: 0 };',
  'const clamp = (v, a, b) => Math.max(a, Math.min(b, v));',
  'const r1 = v => Math.round(v * 10) / 10;',
  'const nf = (v, d) => (d == null ? String(v) : v.toFixed(d));',
  '',
].join('\n');
const remate = [
  '',
  'const m = Relevo.modelo();',
  'const pontos = ' + JSON.stringify(dados.pontos) + ';',
  'JSON.stringify({ n: m.n, zmin: m.zmin, zmax: m.zmax, valores: pontos.map(p => m.f(p[0], p[1])) });',
].join('\n');

const codigo = prelúdio + fs.readFileSync(arquivo, 'utf8') + remate;
const saida = vm.runInNewContext(codigo, { console, JSON, Math, Float32Array, Float64Array, Uint8Array, Map });
process.stdout.write(saida);
