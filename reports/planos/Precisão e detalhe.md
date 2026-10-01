# Precisão e detalhe

## Objetivo

Fazer o modelo do Sítio Araçá dizer a precisão que as cotas realmente têm, e guardar cada feição com cota, fonte e papel próprios. A grade de 0,2 m continua parâmetro de desenho. Ela deixa de parecer levantamento.

## Por que este plano existe

O script `files/sitio_forge3d.py` interpola todas as cotas numa spline de placa fina, medidas e estimadas com o mesmo peso, e só avisa na legenda quando existe `fonte == "estimada"`. Alturas padrão disparam quando o JSON omite o valor: construção 3 m, mata 12 m, pomar 4 m, árvore 8 m, espelho no mínimo da margem menos 0,3 m. O JSON que produziria esses números não está na pasta. O teto da norma do INCRA lida nesta pesquisa é horizontal e de limite (0,50 m, 3,00 m e 7,50 m), e o desvio-padrão da altitude fica de fora. MDE público de cerca de 30 m descreve a encosta da região, não o talude do sítio. Este plano separa essa higiene do desenho de curvas, da câmera e da tabela de obra.

## Passos em ordem

1. Reexportar da planta o JSON “Dados completos”, pelo caminho que o próprio script documenta (“Mais > Exportar e importar > Dados completos”), e guardá-lo ao lado de `imagem-base.jpg` com o nome que a linha de comando já espera. Sem esse arquivo, escala em metros por pixel, norte, cotas e itens continuam invisíveis. O JPEG não devolve esses vértices.
2. Fixar, num registo junto do script, as versões de `forge3d`, `numpy`, `opencv-python` e `pillow`, e o comando exato das duas vistas já gravadas. O script não declara versão. A 1.40.0 é a release PyPI de 30 de setembro de 2026, e o pacote instalado nesta máquina não foi conferido.
3. Tirar todo ponto `fonte=estimada` da matriz da superfície. Mantê-lo na legenda e numa camada de anotação. Ponto sem `fonte` continua por classificar: entra na superfície só depois de receber `medida`, ou fica de fora com o mesmo tratamento da estimada. Inventar `medida` para calar a legenda falseia o arquivo.
4. Trocar a placa fina por malha de triângulos apoiada só em cota medida. Entre três pontos o terreno é o plano do triângulo. Célula fora do fecho dessas cotas fica sem dado, em vez de um Z cortado pela folga de `max(1 m, 30% da amplitude)`.
5. Acrescentar no JSON linhas de quebra (crista e pé de talude, borda de estrada, crista de açude, fundo de dreno) somente nos vértices que já tenham cota medida. Vértice de linha sem cota não ganha Z interpolado para fechar o barranco.
6. Desenhar o espelho só quando existir `nivel` medido. Sem esse número, o açude permanece polígono, sem o plano “mínimo da spline menos 0,3 m”.
7. Apoiar o platô da construção numa cota de soleira quando esse ponto medido existir. Sem soleira, a pegada fica como volume de vista sobre o terreno medido, e a média da spline nos cantos deixa de achatar o chão.
8. Separar, no arquivo e na vista, a malha de terreno, o volume de construção e a copa procedural. Copa e telhado não voltam para a camada que alguém leria como cota de terreno. O script já distingue o terreno das alturas de vista; o passo é manter essa separação depois da troca da spline.
9. Guardar, em cada cota que já os tenha, método, data e desvio-padrão, no espírito do que o manual do INCRA exige para vértice. Onde esses campos não existem, o arquivo fica sem eles, e a legenda não inventa um sigma.
10. Imprimir na imagem que a célula de `--resolucao` (padrão 0,2 m) é amostragem do desenho, e que o sistema é o plano local da planta (pixel × escala), com o norte usado só no azimute do sol. Esse plano não se apresenta como SIRGAS2000.
11. Afinar só campos que o JSON já prevê: `altura`, `espac`, `telhado`, `raio`, `forma`, inclinação já tabelada no script (cerâmica 0,50, metal 0,22, fibrocimento 0,26). A semente de copa continua `zlib.crc32(id)`.
12. Se um MDE público entrar na cena, entra como camada nomeada com produto, datum vertical e ano: GLO-30 / EGM2008 / aquisição 2010–2015, ou SRTM / EGM96 / 2000, ou AW3D30 / EGM96. Sem costura com as cotas locais.
13. Desenhar APP como polígono à parte, só a partir de curso, nascente ou reservatório que a planta já marque, com a largura do art. 4º da Lei nº 12.651/2012 no atributo (30 m para curso natural com largura menor que 10 m; 50 m de raio em nascente perene). Açude que não barra curso natural não ganha essa faixa sozinho. A faixa fica marcada como hipótese enquanto o CAR real não for importado.

## Skills necessárias

Python e NumPy, para substituir a spline por triangulação e para mascarar nodata. Leitura do JSON que o script já consome (`cotas` com `fonte`, `itens` com tipo, `nivel`, `altura`, `telhado`, escala e norte). Noção de referencial suficiente para não fundir plano local, SIRGAS2000, Imbituba, EGM96 e EGM2008. O trecho sem captura não pede credencial de georreferenciamento. O trecho de limite certificável, se um dia for feito, segue o Manual Técnico de Posicionamento e guarda RINEX, caderneta e relatório.

## Conexões com os outros planos

Este plano entrega a superfície que os outros três devem ler. [Desnível e visual](Desnível%20e%20visual.md) drapejá curva e perfil em cima dessa malha e imprime o exagero 1,5 sem gravá-lo na cota. [Vistas e navegação](Vistas%20e%20navegação.md) aponta a câmera para o mesmo plano local; uma pose em SIRGAS só existe depois do passo de amarração, que está bloqueado. [Cenários comparáveis](Cenários%20comparáveis.md) soma volume na grade de Z sem exagero e mantém o rótulo “superfície interpolada” enquanto houver cota estimada. Trocar a foto de base é decisão do plano de visual, e aqui só se registra que o albedo atual não é geometria de cerca nem de telhado.

## Ferramentas

`files/sitio_forge3d.py`, o JSON reexportado e `imagem-base.jpg`. NumPy para a malha. A planta externa que já exporta “Dados completos”, enquanto ela existir. QGIS ou um raster nomeado só se o passo 12 for ativado, como contexto, com o datum no nome da camada. O forge3d publicado (PyPI 1.40.0, 30 de setembro de 2026) não precisa mudar de motor para esta higiene.

## Publicações e fontes

- [NTGIR, 3ª edição (2013)](https://sigef.incra.gov.br/static/documentos/norma_tecnica_georreferenciamento_imoveis_rurais_3ed.pdf) — σP planimétrico; 0,50 m, 3,00 m e 7,50 m; altitude fora da precisão posicional.
- [Manual Técnico de Posicionamento, 1ª edição (2013)](https://sigef.incra.gov.br/static/documentos/manual_tecnico_posicionamento_1ed.pdf) — métodos admitidos, inclusive RTK e PPP, sem centímetro publicado; imagem proibida para marco e para cerca.
- [R.PR IBGE nº 1/2005](https://geoftp.ibge.gov.br/metodos_e_outros_documentos_de_referencia/normas/rpr_01_25fev2005.pdf) — SIRGAS2000, GRS80, época 2000,4, Imbituba.
- [Decreto nº 89.817/1984](https://www.planalto.gov.br/ccivil_03/decreto/1980-1989/d89817.htm) — PEC; Classe A planimétrica 0,5 mm na escala da carta.
- [Copernicus DEM Product Handbook v5.0](https://dataspace.copernicus.eu/sites/default/files/media/files/2024-06/geo1988-copernicusdem-spe-002_producthandbook_i5.0.pdf) — GLO-30 cerca de 30,9 m; vertical absoluta menor que 4 m a 90%; EGM2008.
- [SRTM Collection User Guide (2015)](https://lpdaac.usgs.gov/documents/179/SRTM_User_Guide_V3.pdf) — resolução espacial real estimada em 50 a 80 m; EGM96.
- [INPE — Topodata](https://data.inpe.br/dados/topodata/) — escala compatível 1:100.000; SRTM é superfície, não terreno.
- [JAXA AW3D30 v4.1](https://www.eorc.jaxa.jp/ALOS/en/dataset/aw3d30/data/aw3d30v4.1_product_e_1.0.pdf) — produto gratuito cerca de 30 m; EGM96.
- [Lei nº 12.651/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12651.htm) — faixas do art. 4º.
- [geoftp — ondulação geoidal](https://geoftp.ibge.gov.br/modelos_digitais_de_superficie/modelo_de_ondulacao_geoidal/) — pastas MAPGEO2015 e hgeoHNOR2020 visíveis em 1º de outubro de 2026; o índice não traz o erro do modelo.
- Contrato local: [sitio_forge3d.py](../../files/sitio_forge3d.py).

Não entram como número deste plano: centímetro de fabricante de RTK, tolerâncias da NBR 13133:1994 e da NBR 14166:1998 (textos não obtidos), classes RMSE da ASPRS (o PDF não abriu), RMSE vertical oficial de LiDAR ou de drone em sítio brasileiro, erro do SRTM em metros (a especificação histórica não estava no guia de 2015), resolução da coleção MapBiomas, e a diferença entre EGM2008, EGM96 e Imbituba em Ijuí.

## Conectores

Nenhum conector desta sessão entra no trabalho. Gmail, Outlook, Google Calendar, Google Drive, GitHub, Composio e 1Password não são caminho de execução nas notas. As fontes são os PDF oficiais já ligados acima e os arquivos locais. SIGEF, PPP do IBGE e NTRIP da RBMC são serviços públicos descritos no manual de 2013; a estação mais próxima de Ijuí não foi conferida em outubro de 2026, e ligar esses serviços é parte do bloco que espera o método de captura.

## O que executar sem decisão do Roger

Os passos 1 a 13, na medida em que o dado já existe. Reexportar o JSON é execução, não produto novo, desde que a planta que gerou os stills ainda exporte. Afinar altura, espaçamento, telhado, raio e forma já previstos no JSON também. Imprimir “célula não é acurácia” e “plano local” também. Um MDE público, se for usado, entra só como camada de contexto nomeada.

Se a planta não estiver mais disponível, o passo 1 para. Nesse caso ninguém reconstrói cotas a partir do JPEG nem preenche `fonte=medida` para destravar os passos 3 a 7.

## O que fica bloqueado até ele escolher

O método de captura: continuar com cota estimada, ou medir por ocupação direta (RTK ou PPP no SGB, ou estação total a partir de base GNSS), até a precisão que o uso pedir. O único teto oficial lido para limite artificial é 0,50 m na horizontal, e ele não cobre a altitude. Marco de divisa e cerca de limite, se a certificação for o objetivo, não saem de imagem.

Medir linhas de quebra que ainda não têm Z. Sem esses pontos a malha de triângulos fica honesta e pobre.

Amarrar o plano da planta ao SIRGAS2000 e escolher a altitude: elipsoidal, ou ortométrica de Imbituba via hgeoHNOR2020 ou MAPGEO2015. Sem essa escolha não há fusão com Copernicus (EGM2008) nem com SRTM (EGM96).

Fotogrametria de drone ou LiDAR, se o objetivo for densidade de terreno e copa medida. O manual de 2013 admite os dois para vértice que não seja marco nem cerca, desde que a precisão posicional da norma seja demonstrada com pontos de controle e relatório. Esta pesquisa não achou o centímetro típico desses métodos em sítio. O relatório de controle é que passaria a ser o número do Araçá.

Inventar tipos que o script não tem — cerca, estrada, dreno, estufa, veículo — como geometria nova, ou trocar a copa procedural por modelo medido. Isso é escopo. A cerca pode ser traço na planta com atributo “medido” ou “copiado da imagem”; o volume 3D correspondente espera a escolha.

Ortofoto no lugar do albedo de satélite. Essa troca é a decisão de mapa-base, tratada no plano de desnível e visual.
