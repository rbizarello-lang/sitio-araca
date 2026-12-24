// Catálogo de árvores nativas do Rio Grande do Sul. Só dados; os portes estão em formas.js.
// h: altura adulta [mínima, usual, máxima] em metros, dentro das faixas das fontes. A usual foi escolhida dentro da faixa.
// copa: diâmetro [mínimo, usual, máximo]. As fontes quase nunca informam copa: são ESTIMATIVAS a partir do porte (copaFonte: 'estimada').
// folha: tons para desenhar, também estimados. Fontes que divergem: fica a do estado; C/P (perene ou caduca) entra como 'perene'.
// noroeste: espécie registrada no noroeste do estado (Embrapa, Doc. 525) ou no Alto Uruguai, Missões ou Planalto Médio (guia de mudas).
export const FONTES = {
  mudas: { nome: 'Embrapa, Guia de mudas de árvores nativas', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1157385/1/Guia-de-mudas-Livro-Cpact.pdf' },
  noroeste: { nome: 'Embrapa, Documentos 525, noroeste do Rio Grande do Sul', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1148992/1/CPACT-DOCUMENTOS-525.pdf' },
  sema: { nome: 'Sema-RS, tabela de aplicação de árvores nativas', url: 'https://sema.rs.gov.br/upload/arquivos/202112/01151520-tabela-aplicacao-arvores-rs.pdf' },
  feliz: { nome: 'Catálogo de espécies arbóreas do Parque Municipal de Feliz', url: 'https://www.feliz.rs.gov.br/web/imgs/arquivos/catalogo-cientifico-214-mb.pdf' },
  tapes: { nome: 'Embrapa, Árvores da Serra dos Tapes', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1017892/1/ArvoresdaSerradosTapes1.pdf' },
  cortinas: { nome: 'Embrapa, Documentos 428, cortinas verdes', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1071953/1/Documento4282Incluido.pdf' },
  univates: { nome: 'Univates, espécies nativas para margens de rios', url: 'https://www.univates.br/ppgtecg/media/dissertacoes/produtos_tecnicos/carla_roberta_orlandi.pdf' },
  angico: { nome: 'Embrapa, Espécies Arbóreas Brasileiras: angico-gurucaia', url: 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1137300/1/Especies-Arboreas-Brasileiras-vol-1-Angico-Gurucaia.pdf' },
  timbauva: { nome: 'Embrapa, Espécies Arbóreas Brasileiras: timbaúva', url: 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1140123/1/Especies-Arboreas-Brasileiras-vol-1-Timbauva.pdf' },
  grapia: { nome: 'Embrapa, Espécies Arbóreas Brasileiras: grápia', url: 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1139740/1/Especies-Arboreas-Brasileiras-vol-1-Grapia.pdf' },
  toxTimbauva: { nome: 'Pesquisa Veterinária Brasileira, intoxicação de ovinos por timbaúva', url: 'https://scielo.br/j/pvb/a/zWjw7RBy4fLj4zPkypzyzYF/?lang=en' },
  toxTimbo: { nome: 'Pesquisa Veterinária Brasileira, intoxicação de bovinos por timbó', url: 'https://new.scielo.br/j/pvb/a/QhWRnLgfvzX4wHnGMjSJWsb/?ilang=en' },
  yatay: { nome: 'Wikipedia, Butia yatay', url: 'https://en.wikipedia.org/wiki/Butia_yatay' },
};
const TOM = { escuro: [0x5f7a44, 0x6b864c, 0x546d3d], medio: [0x7c9050, 0x8a9e59, 0x6d8147], claro: [0x9ab35f, 0xa8c06b, 0x8aa254], cinza: [0x9aa98a, 0xa7b596, 0x8b9b7c], brilho: [0x6f934a, 0x7da155, 0x628440], palma: [0x7f9a62, 0x8aa368, 0x748f5a], azulado: [0xa3b79c, 0x97ae92, 0xadc0a4] };
const f = (cor, ...meses) => ({ cor, meses });
// flor.cheia: a florada cobre a copa, quase sem folhas. Sem isso, a flor aparece em pontos entre as folhas.
const cheia = (cor, ...meses) => ({ cor, meses, cheia: true });
const a = (id, nome, cientifico, h, copa, folha, flor, fruto, queda, noroeste, fontes, nota, copaFonte = 'estimada') =>
  ({ id, nome, cientifico, grupo: 'nativa', h, copa, forma: id, folha: TOM[folha], flor, fruto, queda, nota, fonte: FONTES[fontes[0]].url, fontes, noroeste, copaFonte });

export const ARVORES = [
  // sombra e porte grande
  a('araucaria', 'Araucária', 'Araucaria angustifolia', [10, 20, 35], [5, 10, 14], 'escuro', null, f(0x7a4a2a, 4, 5, 6), 'perene', true, ['mudas', 'noroeste', 'tapes'], 'Copa em taça no alto do tronco; os pinhões caem de abril a junho.'),
  a('angico-vermelho', 'Angico-vermelho', 'Parapiptadenia rigida', [7, 18, 30], [6, 11, 16], 'escuro', f(0xe6e2a8, 10, 11, 12, 1), f(0x6a4a30, 5, 6, 7), 'semi', true, ['mudas', 'noroeste', 'angico', 'feliz'], 'Copa alta e ampla, de folhagem miúda.'),
  a('timbauva', 'Timbaúva', 'Enterolobium contortisiliquum', [10, 15, 20], [10, 17, 25], 'claro', f(0xf1ecd2, 10, 11, 12, 1, 2), f(0x2a211c, 6, 7), 'decidua', true, ['mudas', 'noroeste', 'timbauva', 'sema', 'toxTimbauva'], 'Copa em guarda-chuva, até uns 25 m de largura. As vagens caídas intoxicam ovelhas e gado.', 'timbauva (máximo)'),
  a('canafistula', 'Canafístula', 'Peltophorum dubium', [10, 15, 20], [7, 11, 15], 'medio', cheia(0xf0c419, 1, 2, 3, 4), f(0x7a5a38, 4), 'decidua', true, ['mudas', 'noroeste', 'sema'], 'Florada amarela no verão.'),
  a('grapia', 'Grápia', 'Apuleia leiocarpa', [15, 25, 35], [5, 7, 8], 'claro', cheia(0xf4f1e4, 8, 9, 10), f(0xa08a60, 11, 12, 1, 2, 3, 4), 'decidua', true, ['mudas', 'grapia', 'sema'], 'Árvore alta, de copa aplanada e tronco claro.', 'grapia (máximo)'),
  a('cedro', 'Cedro', 'Cedrela fissilis', [10, 18, 25], [6, 10, 14], 'medio', f(0xe9dfc2, 8, 9, 10, 11), f(0x7b5637, 6, 7, 8), 'decidua', true, ['mudas', 'noroeste', 'sema'], 'Folhas grandes e compostas, que caem no inverno.'),
  a('cabreuva', 'Cabreúva', 'Myrocarpus frondosus', [20, 24, 30], [7, 11, 14], 'escuro', f(0xd8dc94, 9, 10), f(0xd8c98a, 11, 12), 'decidua', true, ['noroeste', 'sema'], 'Árvore alta, de casca grossa e cinza.'),
  a('louro-pardo', 'Louro-pardo', 'Cordia trichotoma', [18, 22, 30], [5, 7, 10], 'medio', cheia(0xfbf8ee, 2, 3, 4), f(0xcdbf98, 5, 6, 7), 'decidua', true, ['mudas', 'noroeste', 'sema', 'univates'], 'Copa estreita; as flores brancas ficam pardas ao envelhecer.'),
  a('guajuvira', 'Guajuvira', 'Cordia americana', [10, 15, 25], [6, 9, 13], 'escuro', f(0xfaf7ea, 9, 10, 11), f(0xa59a6c, 1, 2), 'semi', true, ['mudas', 'noroeste', 'sema'], 'Tronco irregular e copa ramificada e tortuosa.'),
  a('canjerana', 'Canjerana', 'Cabralea canjerana', [5, 13, 20], [6, 10, 14], 'medio', f(0xf0efd8, 9, 10), f(0x9b3a2a, 8, 9, 10, 11), 'decidua', true, ['mudas', 'sema'], 'Folhas longas e compostas, reunidas na ponta dos ramos.'),
  a('acoita-cavalo', 'Açoita-cavalo', 'Luehea divaricata', [5, 12, 25], [6, 10, 14], 'medio', f(0xe0a7bd, 12, 1, 2), f(0x7a5e42, 5, 6, 7), 'decidua', true, ['mudas', 'noroeste', 'sema', 'feliz'], 'Tronco tortuoso, comum perto da água; flores rosadas no verão.'),
  a('figueira', 'Figueira-da-folha-graúda', 'Ficus luschnathiana', [12, 15, 26], [10, 17, 24], 'escuro', null, null, 'perene', true, ['mudas', 'sema'], 'Copa muito larga; plante longe de casas e encanamentos.'),
  a('umbu', 'Umbu', 'Phytolacca dioica', [10, 14, 25], [8, 13, 18], 'brilho', f(0xf0efdf, 9, 10, 11), f(0xd9cf86, 1, 2), 'decidua', true, ['mudas', 'sema'], 'Base do tronco enorme e sombra larga.'),
  // floradas
  a('ipe-roxo', 'Ipê-roxo', 'Handroanthus heptaphyllus', [10, 14, 20], [6, 9, 12], 'medio', cheia(0xc45aa8, 6, 7, 8), null, 'decidua', true, ['mudas', 'feliz', 'sema'], 'Floresce sem folhas, no inverno.'),
  a('ipe-amarelo', 'Ipê-amarelo', 'Handroanthus pulcherrimus', [4, 7, 10], [3, 5, 7], 'medio', cheia(0xf6c81c, 8, 9), f(0x8a7a50, 9, 10), 'decidua', false, ['sema'], 'Nativo do estado, com registro na faixa litorânea; floresce sem folhas.'),
  a('caroba', 'Caroba', 'Jacaranda micrantha', [10, 14, 20], [5, 8, 11], 'claro', cheia(0xa078c0, 10, 11, 12), f(0x6e5238, 7, 8, 9), 'decidua', true, ['mudas', 'sema'], 'Parente do jacarandá, de copa leve e flor arroxeada.'),
  a('paineira', 'Paineira', 'Ceiba speciosa', [10, 15, 30], [8, 12, 16], 'claro', cheia(0xe58bb2, 2, 3, 4), f(0xf6f4ee, 7, 8, 9), 'decidua', true, ['mudas', 'feliz', 'sema'], 'Tronco barrigudo com espinhos; a paina branca aparece no inverno.'),
  a('corticeira-do-banhado', 'Corticeira-do-banhado', 'Erythrina crista-galli', [6, 9, 15], [5, 8, 11], 'claro', f(0xd8332c, 10, 11, 12), f(0x4a3526, 3, 4, 5, 6, 7, 8, 9, 10), 'decidua', true, ['mudas', 'noroeste', 'sema'], 'Gosta de solo úmido: boa para a beira dos açudes.'),
  a('corticeira-da-serra', 'Corticeira-da-serra', 'Erythrina falcata', [20, 24, 35], [9, 14, 18], 'medio', cheia(0xe2552a, 6, 7, 8, 9, 10, 11), f(0x4a3526, 9, 10, 11, 12), 'decidua', true, ['noroeste', 'sema', 'feliz'], 'Árvore de grande porte, com flores vermelho-alaranjadas.'),
  a('pata-de-vaca', 'Pata-de-vaca', 'Bauhinia forficata', [4, 6, 10], [4, 6, 8], 'claro', f(0xffffff, 10, 11, 12, 1), f(0x6b4c33, 7, 8), 'semi', true, ['mudas', 'sema'], 'Porte pequeno, com flores brancas grandes.'),
  a('bracatinga', 'Bracatinga', 'Mimosa scabrella', [4, 10, 18], [3, 5, 8], 'cinza', cheia(0xe8c63a, 6, 7, 8), f(0x8a6a48, 11, 12, 1, 2, 3), 'semi', true, ['mudas', 'sema'], 'Floresce amarela no inverno.'),
  a('taruma', 'Tarumã-preto', 'Vitex megapotamica', [5, 11, 25], [5, 8, 12], 'escuro', f(0xa48ac6, 10, 11, 12), f(0x3a2436, 1, 2, 3), 'decidua', true, ['mudas', 'noroeste', 'sema'], 'Flor lilás e fruto escuro comestível.'),
  // frutíferas
  a('pitangueira', 'Pitangueira', 'Eugenia uniflora', [5, 7, 12], [3, 5, 7], 'brilho', f(0xffffff, 8, 9, 10, 11), f(0xd0281f, 10, 11, 12, 1), 'semi', true, ['mudas', 'noroeste', 'feliz', 'sema'], 'Copa globosa, com brotos avermelhados.'),
  a('araca', 'Araçá', 'Psidium cattleianum', [3, 5, 10], [3, 4, 6], 'brilho', f(0xffffff, 9, 10, 11, 12, 1), f(0xe3c53c, 2, 3), 'perene', true, ['mudas', 'noroeste', 'feliz'], 'A árvore que tem o nome do sítio; casca lisa, castanho-alaranjada.'),
  a('jabuticabeira', 'Jabuticabeira', 'Plinia peruviana', [6, 9, 14], [5, 7, 9], 'escuro', f(0xffffff, 8, 9), null, 'perene', true, ['noroeste', 'mudas', 'sema'], 'Copa densa e redonda; o fruto preto nasce no tronco.'),
  a('guabiroba', 'Guabiroba', 'Campomanesia xanthocarpa', [10, 14, 20], [6, 8, 11], 'brilho', f(0xffffff, 9, 10, 11), f(0xeaa92e, 11, 12), 'semi', true, ['mudas', 'noroeste', 'sema'], 'Copa densa e arredondada, com fruto amarelo.'),
  a('cerejeira', 'Cerejeira-do-rio-grande', 'Eugenia involucrata', [5, 9, 15], [3, 5, 8], 'brilho', f(0xffffff, 9, 10, 11), f(0x8c1620, 10, 11, 12), 'decidua', true, ['noroeste', 'mudas', 'sema'], 'Tronco liso e descamante; fruto vermelho-escuro.'),
  a('uvaia', 'Uvaia', 'Eugenia pyriformis', [6, 9, 15], [4, 5, 7], 'cinza', f(0xffffff, 8, 9, 10, 11, 12), f(0xf0a824, 9, 10, 11, 12, 1), 'semi', true, ['mudas', 'noroeste', 'sema'], 'Fruto amarelo e folha fosca.'),
  a('guabiju', 'Guabiju', 'Myrcianthes pungens', [5, 8, 10], [4, 6, 8], 'escuro', f(0xffffff, 10, 11), f(0x3b2140, 1, 2), 'semi', true, ['mudas', 'noroeste', 'sema'], 'Copa globosa e fruto roxo-escuro no verão.'),
  a('sete-capotes', 'Sete-capotes', 'Campomanesia guazumifolia', [6, 8, 10], [4, 6, 8], 'medio', f(0xffffff, 10, 11), f(0x9fb55e, 3, 4, 5), 'decidua', true, ['sema', 'noroeste'], 'Casca que se solta em camadas.'),
  a('goiaba-serrana', 'Goiaba-serrana', 'Feijoa sellowiana', [3, 4, 5], [2.5, 3.5, 5], 'cinza', f(0xd8584f, 9, 10, 11), f(0x7f9a5a, 1, 2, 3), 'perene', true, ['mudas', 'sema'], 'Também chamada feijoa; porte baixo, serve para cerca viva.'),
  a('inga-feijao', 'Ingá-feijão', 'Inga marginata', [5, 9, 15], [5, 8, 11], 'escuro', f(0xffffff, 10, 11, 12, 1, 2), f(0xa9b456, 3, 4, 5), 'perene', true, ['sema', 'noroeste', 'cortinas'], 'Copa densa o ano todo; boa para quebra-vista.'),
  a('butia-yatay', 'Butiá-yatay', 'Butia yatay', [3, 8, 12], [3, 4, 5], 'azulado', null, f(0xe9a23a, 12, 1, 2), 'perene', true, ['noroeste', 'yatay'], 'Palmeira do noroeste gaúcho, com palmar conhecido em Giruá.'),
  a('jeriva', 'Jerivá', 'Syagrus romanzoffiana', [7, 12, 15], [4, 6, 8], 'palma', f(0xe8cc62, 9, 10, 11, 12, 1, 2, 3), f(0xe59a35, 2, 3, 4, 5, 6, 7, 8), 'perene', true, ['mudas', 'sema'], 'Palmeira alta, comum em todo o estado.'),
  // porte médio, cercas-vivas e beira d'água
  a('erva-mate', 'Erva-mate', 'Ilex paraguariensis', [4, 8, 15], [3, 5, 7], 'escuro', f(0xffffff, 8, 9, 10, 11, 12), f(0x7a1f3a, 1, 2, 3, 4, 5), 'perene', true, ['mudas', 'noroeste', 'sema'], 'Folha verde-escura e firme; aceita poda.'),
  a('aroeira-vermelha', 'Aroeira-vermelha', 'Schinus terebinthifolia', [2, 6, 10], [3, 5, 8], 'escuro', f(0xf1ecc8, 9, 10, 11, 12, 1), f(0xd1304a, 1, 2, 3, 4, 5, 6, 7), 'perene', true, ['mudas', 'noroeste', 'sema'], 'Copa redonda com cachos de frutinhos vermelhos.'),
  a('aroeira-salsa', 'Aroeira-salsa', 'Schinus molle', [3, 6, 12], [4, 6, 9], 'cinza', f(0xf3efcf, 8, 9, 10, 11), f(0xb0524c, 12, 1, 2, 3), 'perene', true, ['mudas', 'noroeste', 'sema'], 'Ramos finos pendentes, como um chorão.'),
  a('salseiro', 'Salseiro', 'Salix humboldtiana', [3, 12, 20], [4, 7, 10], 'claro', f(0xc6cc7a, 8, 9, 10, 11), null, 'decidua', false, ['univates', 'cortinas', 'feliz'], 'Árvore de beira d\'água, de ramos pendentes.'),
  a('chal-chal', 'Chal-chal', 'Allophylus edulis', [6, 8, 20], [4, 6, 9], 'claro', f(0xf0f0d8, 9, 10, 11), f(0xd8291e, 11, 12), 'semi', true, ['mudas', 'noroeste', 'sema'], 'Frutinhos vermelhos que atraem aves.'),
  a('camboata-vermelho', 'Camboatá-vermelho', 'Cupania vernalis', [10, 13, 25], [6, 9, 12], 'medio', f(0xf0ecd0, 3, 4, 5), f(0x8a5a3a, 9, 10, 11), 'perene', true, ['feliz', 'noroeste', 'sema'], 'Copa larga e verde o ano todo.'),
  a('cocao', 'Cocão', 'Erythroxylum deciduum', [4, 6, 8], [3, 5, 7], 'medio', f(0xf6f1da, 8, 9, 10), f(0xcf2a22, 10, 11, 12, 1), 'decidua', true, ['mudas', 'noroeste', 'sema'], 'Copa densa, com frutinhos vermelhos na primavera.'),
  a('timbo', 'Timbó', 'Ateleia glazioveana', [8, 13, 20], [4, 6, 9], 'claro', f(0xf2ecce, 11, 12, 1), f(0xbfb27a, 3, 4, 5), 'decidua', true, ['mudas', 'noroeste', 'sema', 'toxTimbo'], 'Copa pequena e alongada. Tóxica para o gado: não plante em pasto.'),
  a('espinheira-santa', 'Espinheira-santa', 'Monteverdia ilicifolia', [2, 4, 12], [2, 3, 5], 'escuro', f(0xe9e6a6, 8, 9, 10), f(0xd8742c, 1, 2, 3), 'perene', true, ['noroeste', 'mudas', 'sema'], 'Arvoreta de folha com pontas espinhosas.'),
  a('pinheiro-bravo', 'Pinheiro-bravo', 'Podocarpus lambertii', [4, 10, 18], [3, 5, 8], 'escuro', null, null, 'perene', true, ['mudas', 'sema'], 'Conífera nativa, de copa densa e folha fina.'),
];
