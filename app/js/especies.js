// Árvores que dá para incluir: portes genéricos daqui e o catálogo de nativas, de arvores.js.
import { ARVORES } from './arvores.js';

// Portes que plantas.js sabe desenhar. O número é o modelo usado na vegetação de hoje.
export const FORMA = { copaLarga: 0, copaAlta: 1, araucaria: 2, ipe: 3, jeriva: 4, frutifera: 5, arbusto: 6, eucalipto: 7, butia: 8, cipreste: 9, seca: 10, ligustro: 11, bananeira: 12, sombra: 13, jerivaNovo: 14 };
const g = (id, nome, h, copa, folha, mais = {}) => ({ id, nome, cientifico: '', grupo: 'generica', forma: id, h, copa, folha, flor: null, fruto: null, queda: 'perene', nota: '', ...mais });
export const GENERICAS = [
  g('sombra', 'Árvore de sombra', [5, 9, 16], [5, 10, 18], [0x808d4e, 0x8a9656, 0x748147]),
  g('copaLarga', 'Copa larga', [4, 9, 18], [3, 6, 14], [0x838f4e, 0x949f58, 0x727e46]),
  g('copaAlta', 'Copa alta', [5, 11, 22], [2.5, 5, 10], [0x7c8a4f, 0x8d9856, 0x6c7a47]),
  g('ligustro', 'Copa redonda', [3, 7, 12], [3, 7, 12], [0x75844a, 0x808e52, 0x697843]),
  g('frutifera', 'Frutífera', [2, 4, 8], [1.5, 3.4, 7], [0x72954f, 0x7f9f56, 0x678a49], { fruto: { cor: 0xe08a2c, meses: [5, 6, 7, 8] } }),
  g('bananeira', 'Bananeira', [2, 3.2, 5], [2, 3.6, 5], [0x9cc460, 0xaed070, 0x8cb654]),
  g('cipreste', 'Cipreste em coluna', [2, 7, 14], [.5, 1.2, 3], [0x55623f, 0x5e6b47, 0x4c5939]),
  g('eucalipto', 'Eucalipto', [8, 20, 35], [3, 6.6, 12], [0xa4ba8a, 0xb0c496, 0x96ae7e]),
  g('arbusto', 'Arbusto', [.5, 1.6, 3.5], [.6, 1.8, 4], [0x7d9853, 0x8fa65e, 0x6c874a]),
];
export const ESPECIES = [...ARVORES, ...GENERICAS];
const porId = new Map(ESPECIES.map(e => [e.id, e]));
export const especie = id => porId.get(id) ?? porId.get('copaLarga');
// projetos guardados antes do catálogo usavam número
const ANTIGO = { 0: 'copaLarga', 1: 'copaAlta', 2: 'araucaria', 3: 'ipe-roxo', 4: 'jeriva', 5: 'frutifera', 7: 'eucalipto' };
export const especieAntiga = n => porId.has(ANTIGO[n]) ? ANTIGO[n] : 'copaLarga';
