# Auditoria do estado atual do Projeto Sítio Araçá

Auditoria interna dos arquivos locais em `C:\Users\User\Documents\Projeto Sítio Araçá`, em 1º de outubro de 2026. Não houve consulta à web. Os símbolos do forge3d foram lidos só na chamada local. Nenhum arquivo do projeto, PDF, imagem ou git foi alterado. A pasta `reports` está vazia. Não há pasta `.git` na listagem do diretório.

O pedido fala em sete eixos e, na mesma frase, pede também projetos/simulações. Os sete eixos auditados são precisão, detalhe, visuais, desnível, edição, vista de ponto / street view e navegação. Projetos/simulações entra como oitavo bloco, com os mesmos quatro campos, para o redator não perder o item.

## O que existe hoje na pasta do projeto?

### Takeaway

O projeto local não é um aplicativo. É um script de linha de comando que monta um relevo sintético e grava um JPEG, mais dois stills já renderizados, a foto de satélite usada como cor, um ZIP idêntico a esses quatro arquivos, e dois PDFs de uma página que são impressões do Google Earth (imagem Airbus, 2026) com legenda quase vazia. O JSON da planta, de onde saem cotas, escala e objetos, não está na pasta.

### Cited Findings

- Inventário em 1º/10/2026: `1.pdf` (5 751 901 bytes, 27/09/2026 20:36:33), `limites.pdf` (11 431 739 bytes, 27/09/2026 20:35:26), `files.zip` (1 125 231 bytes, 01/10/2026 00:04:44), `files\sitio_forge3d.py` (12 877 bytes), `files\imagem-base.jpg` (492 975 bytes), `files\sitio-araca-forge3d-geral.jpg` (274 987 bytes), `files\sitio-araca-forge3d-construcoes.jpg` (383 601 bytes). `reports` e o restante de `research_notes` não tinham outros arquivos. — [listagem do diretório](../../files/sitio_forge3d.py)
- O ZIP contém exatamente esses quatro arquivos de `files\`, sem PDF e sem JSON. SHA-256 dos quatro coincide byte a byte com as cópias em `files\` (prefixos `5b1f68295dad376a`, `b4fe2fcf3916fc77`, `f16a118c0b87a377`, `35e412d09d2d6a62`). — [files.zip](../../files.zip)
- `sitio_forge3d.py` tem 196 linhas. Docstring: render realista com forge3d, “no estilo de um levantamento por drone”, cor da imagem de satélite, path tracing e sol real. Uso documentado: `python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --vista geral --saida geral.jpg`. O JSON “vem da planta: Mais > Exportar e importar > Dados completos (JSON)”. Dependências citadas, sem versão: `forge3d`, `numpy`, `opencv-python`, `pillow`. — [sitio_forge3d.py](../../files/sitio_forge3d.py)
- Não há `sitio-araca-dados.json` na pasta nem no ZIP. O script só roda se esse arquivo for passado na linha de comando. — [sitio_forge3d.py](../../files/sitio_forge3d.py)
- `imagem-base.jpg` mede 1170×2106 px, RGB. É uma vista nadir de satélite: açudes, mata, lavoura, pomar em fileiras e um núcleo de telhados na parte de baixo. Não tem legenda, escala, norte nem texto legível. — [imagem-base.jpg](../../files/imagem-base.jpg)
- `sitio-araca-forge3d-geral.jpg` mede 1080×1426 px. É uma maquete oblíqua do mesmo sítio, com faixa de legenda. Título lido na imagem: “Sítio Araçá, Ijuí (RS)”. Segunda linha lida na imagem: “Render com forge3d. Relevo e alturas ainda estimados.” Copas são volumes escuros e lisos; telhados são extrusões com a foto por cima; açudes ficam planos. — [sitio-araca-forge3d-geral.jpg](../../files/sitio-araca-forge3d-geral.jpg)
- `sitio-araca-forge3d-construcoes.jpg` mede 1350×1156 px. Mesma legenda lida na imagem. Enquadramento mais baixo, ainda oblíquo, sobre os galpões e um pomar em grade. Não é vista ao nível do chão. — [sitio-araca-forge3d-construcoes.jpg](../../files/sitio-araca-forge3d-construcoes.jpg)
- A legenda que o script atual gravaria é outra: `"Render com forge3d, sol de " + data + " às " + hora + "."` e, se alguma cota tiver `fonte == "estimada"`, acrescenta `" Relevo ainda estimado."` A frase “alturas ainda estimados” não aparece no código. — [sitio_forge3d.py, linha 194](../../files/sitio_forge3d.py)
- `1.pdf`: 1 página, 842×595 pt (A4 deitado), 177 caracteres de texto, 4 imagens, 3 linhas, 7 retângulos, 2 curvas. Metadados: Creator `kh_pro`, Producer `Qt 5.5.1`, CreationDate `D:20260927233632` (27/09/2026 23:36:32). A imagem de página ocupa a folha inteira e tem 7017×4958 px. — [1.pdf](../../1.pdf)
- `limites.pdf`: mesma estrutura de página e o mesmo tamanho de raster (7017×4958). CreationDate `D:20260927233522` (27/09/2026 23:35:22), cerca de 70 segundos antes de `1.pdf`. 178 caracteres. — [limites.pdf](../../limites.pdf)
- Texto extraível, igual nos dois PDFs, salvo a escala: “Mapa sem título”; “Legenda”; “FLORICULTURA”; “Espaço das Plantas”; “Escreva uma descrição para seu mapa.”; “Medida do caminho”; “Image © 2026 Airbus”. Escala escrita: “40 m” em `1.pdf` e “100 m” em `limites.pdf`. Há um “N” de norte (extraído em dobro, “NN”). — [1.pdf](../../1.pdf); [limites.pdf](../../limites.pdf)
- A barra gráfica coincidente com o rótulo de escala é um retângulo: em `1.pdf`, largura 232,87 pt (x 608,38–841,25); em `limites.pdf`, largura 139,27 pt (x 701,98–841,25). O rótulo fica centrado nesse retângulo. — [1.pdf](../../1.pdf); [limites.pdf](../../limites.pdf)
- Ícones de legenda são duas imagens pequenas no canto superior direito (cerca de 14×16 e 16×16 px de origem), alinhadas a “FLORICULTURA” e a “Medida do caminho”. — [1.pdf](../../1.pdf)
- Na leitura visual das páginas, o raster traz a marca Google Earth, a foto Airbus, um ponto de legenda azul “FLORICULTURA” e um caminho “Espaço das Plantas”. `1.pdf` é um recorte próximo da sede (açudes, telhados, canteiros, linhas vermelhas). `limites.pdf` é um recorte largo com um polígono vermelho irregular em torno do núcleo do sítio, estrada ao longo do lado leste e a escala de 100 m. O polígono não existe como coordenada: só como pixels. — [1.pdf](../../1.pdf); [limites.pdf](../../limites.pdf)
- Chamadas forge3d no script, sem outra definição local: `f3d.sun_position_utc(-28.39, -53.92, ano, mês, dia, hora, minuto)` e `f3d.hybrid_render_terrain_reference(...)`. O sol é lido como atributo ou como dicionário (`azimuth`, `elevation`). O retorno usado tem as chaves `rgba` e `depth`. — [sitio_forge3d.py, linhas 153–168](../../files/sitio_forge3d.py)

### Inferences

- Os dois PDFs são impressões do Google Earth (creator `kh_pro`, marca Google Earth no raster, imagem Airbus 2026), não uma planta cadastral nem um levantamento. A legenda só nomeia um ponto e um caminho; o título e a descrição continuam o texto padrão (“Mapa sem título”, “Escreva uma descrição para seu mapa.”).
- Se o retângulo medido for a própria barra de escala, o quadro de `1.pdf` cobre cerca de 145 m × 102 m (40 m / 232,87 pt × 842 pt e × 595 pt) e o de `limites.pdf` cerca de 605 m × 427 m (100 m / 139,27 pt). A resolução do raster impresso seria cerca de 2,1 cm/px e 8,6 cm/px, respectivamente. Isso descreve o zoom da impressão, não o GSD nativo da Airbus nem a escala de `imagem-base.jpg`.
- O polígono vermelho de `limites.pdf` é o candidato visual ao limite do sítio, e o nome do arquivo reforça isso. Sem vértices, a área não é calculável. As linhas vermelhas podem ser o caminho “Espaço das Plantas”, que é o único caminho da legenda.
- Os JPEG 3D foram gerados com dados cuja `nome`/`local` produziram “Sítio Araçá, Ijuí (RS)”. Esse JSON não foi arquivado aqui. A legenda visível afirma que o relevo ainda é estimado; o script só imprime aviso de estimativa quando existe cota com `fonte == "estimada"`.
- A vista geral (1080×1426) fecha com o padrão do script se a faixa da legenda for `round(largura × 0,07)` = 76 px sobre 1350 px de quadro (1350+76=1426). O código atual usa `int()`, que daria 75 px e 1425 px de altura. A vista de construções (1350×1156) não é o quadro padrão 1080×1350: com faixa de 94 px (`int(1350×0,07)`), o quadro renderizado teria 1350×1062. Os stills correspondem às duas opções `--vista`, mas não foram necessariamente produzidos pela linha de legenda que está no arquivo hoje.
- O comentário “estilo de um levantamento por drone” descreve a aparência desejada. O modelo é uma superfície interpolada mais extrusões, não um DSM de drone.

### Gaps

- Não há o JSON. Ficam desconhecidos: número de cotas, quais são `estimada`, valores de Z, `escala` (metros por pixel), `norte`, lista de açudes, construções, matas, pomares e árvores, e a área do modelo.
- Não houve OCR independente da faixa dos JPEG. A leitura visual da legenda (“Relevo e alturas ainda estimados.”) contradiz a string atual do script (“sol de {data} às {hora}” e “Relevo ainda estimado.”). As duas fontes estão registradas; a frase exata nos pixels não foi confirmada por OCR.
- A área e o perímetro do traço vermelho não são recuperáveis: o limite está só no raster.
- A documentação da API forge3d não foi consultada. O contrato usado é o do próprio script (argumentos passados e chaves lidas).
- A planta que exporta o JSON (“Mais > Exportar e importar”) não está nesta pasta. Não dá para ver o editor que produziu os dados.

## Como funcionam hoje os eixos pedidos?

### Takeaway

Os oito itens se reduzem a um gerador de stills. Precisão, detalhe, visual e desnível existem como parâmetros e geometria procedural dentro de `sitio_forge3d.py`. Edição, vista de rua, navegação e simulação de projetos não existem neste repositório: no máximo dois enquadramentos prontos e um sol com data e hora.

### Cited Findings

#### 1. Precisão

- O que existe: grade regular em metros e interpolação das cotas por spline de placa fina (thin plate spline), com termo linear e regularização na diagonal. O Z de cada célula é limitado a `[zmin − folga, zmax + folga]`. A cor da foto é reamostrada para a grade (`INTER_AREA`). Há um campo `fonte` nas cotas: se alguma for `"estimada"`, a legenda avisa. — [sitio_forge3d.py, linhas 23–54 e 192–194](../../files/sitio_forge3d.py)
- Limite quantitativo: célula padrão `--resolucao` 0,2 m. `folga = max(1, (zmax − zmin) × 0,3)` metros, depois o corte. Regularização `média(|U|) × 1e-7 + 1e-9`. O zero do modelo é `Zref = Z.min()` da grade já cortada: a altitude absoluta some; só resta diferença para a célula mais baixa. Sem o JSON não há RMSE, espaçamento das cotas nem `escala`. — [sitio_forge3d.py, linhas 34–54](../../files/sitio_forge3d.py)
- Lacuna: a precisão horizontal real depende de `escala` e do espaçamento das cotas, que não estão arquivados. A precisão vertical é a da interpolação, não a de um levantamento. O aviso de “estimada” é binário (existe ou não), sem contagem nem mapa do que foi medido.
- Decisão do Roger: afinar a grade, a regularização ou o recorte, e trazer o JSON que o próprio script já espera, não exige decisão de produto. Fixar uma meta (por exemplo centímetros de altimetria) e o método de captura exige decisão.

#### 2. Detalhe

- O que existe: quatro famílias de objeto no JSON. Açude vira espelho plano. Construção vira platô, parede e telhado (inclinação por tipo, cumeeira no eixo curto se o polígono tem 4 vértices). Mata, pomar e árvore viram copas analíticas, com semente `zlib.crc32(id)`. Tipos de copa no código: `alta`, `araucaria`, `redonda`, `conica`, `frutifera`. — [sitio_forge3d.py, linhas 63–137](../../files/sitio_forge3d.py)
- Limite quantitativo: açude sem `nivel` usa o mínimo da spline na margem menos 0,3 m; talude externo de 2,2 m com lábio de 0,35 m. Construção: altura padrão 3 m; telhado padrão `metal`; espessura mínima de telhado 0,12 m; transição do platô em 3 m (smoothstep). Inclinações: cerâmica 0,50, metal 0,22, fibrocimento 0,26; plástico é parábola com altura `min(meia-largura × 0,9, 2,4)` m; laje ou planta que não tem 4 pontos fica no +0,12 m. Mata: altura padrão 12 m, sub-bosque até `0,55 × altura` com alcance de 7 m, árvores a cada 4,8 m, 6% araucária, 11% copa alta, raio 2,3–4,0 m (araucária 3,0–4,4 m). Pomar: espaçamento `max(1,5, espac ou 5)` m, altura padrão 4 m, raio de copa no máximo 2,3 m. Árvore isolada: raio 3 m e altura 8 m se faltarem. Copas não entram em construção nem em água. — [sitio_forge3d.py, linhas 67–136](../../files/sitio_forge3d.py)
- Lacuna: os stills mostram galpões como blocos com a foto esticada, copas como bolhas escuras e o pomar como grade regular. Não há muro, estrada, estufa, cerca ou veículo como geometria; o que aparece disso está só nos pixels da foto. Não dá para contar objetos sem o JSON.
- Decisão do Roger: mudar números já previstos (altura, `espac`, `telhado`, `raio`, `forma`) não exige decisão. Inventar novos tipos de objeto ou trocar a copa procedural por modelo medido exige decisão de escopo.

#### 3. Visuais

- O que existe: um heightfield com path tracing em blocos, uma textura de albedo (a foto, sem material por classe), céu em gradiente 128×256, sol astronômico e composição final com fundo claro, silhueta e sombra projetada. Dois presets de câmera. Saída JPEG. Os stills confirmam esse visual: relevo contínuo, água lisa, telhado com textura fotográfica, copas sem galho. — [sitio_forge3d.py, linhas 139–195](../../files/sitio_forge3d.py); [geral](../../files/sitio-araca-forge3d-geral.jpg); [construções](../../files/sitio-araca-forge3d-construcoes.jpg)
- Limite quantitativo: sRGB para linear com o trecho 0,04045 / 12,92 e gama 2,4; ganho 1,35; albedo cortado em 0,92; alfa opaco; amostragem `bilinear`. Câmera: exposição 1,7; `up` (0, 1, 0). Vista `geral`: alvo (2, 4, 4), direção (0,26, 0,86, 1) normalizada, distância 330, fov-y 36°. Vista `construcoes`: alvo (4, 9, 42), direção (0,95, 0,95, 0,75), distância 120, fov-y 40°. Quadro padrão 1080×1350, aspecto `largura/altura`. Céu: abaixo do meio do gradiente, mistura (0,18, 0,34, 0,78)–(0,78, 0,84, 0,93); acima, cor fixa (0,36, 0,34, 0,30). Sol em (−28,39, −53,92); hora local UTC−3 convertida com `+3 h`; data padrão 2026-09-28, hora 15:00. Azimute usado: `(az + norte − 90) mod 360`, com `norte` do JSON ou 0. Intensidade do sol 3,2; ambiente 0,9; turbidez 1,6. Quadros padrão 96, mínimo = máximo, então o `variance_threshold` 0,05 não encerra antes. Blocos padrão 2×2. `earth_model='flat'`, `refraction_model='none'`. JPEG qualidade 93. Faixa da legenda `max(40, int(largura × 0,07))` px. — [sitio_forge3d.py, linhas 22–27 e 139–195](../../files/sitio_forge3d.py)
- Lacuna: um único albedo para terra, telhado, água e copa. Água e telha não têm material próprio. O sol não anima; cada execução é um still. Não há névoa, sombra de nuvem nem horário interativo. A foto-base (1170×2106) é a única cor do modelo 3D; os PDFs são outra imagem, com interface do Google Earth, e não alimentam o script.
- Decisão do Roger: ajustar exposição, turbidez, ganho, data, hora, quadros e os dois presets é trabalho no script atual. Trocar a imagem de base (ortofoto de drone, outro ano Airbus, mapa cadastral) é decisão de mapa-base.

#### 4. Desnível

- O que existe: o relevo é a spline das cotas. O exagero vertical multiplica só o relevo em relação a `Zref`. Altura de parede, telhado e copa entra depois, em metros sem exagero. Açude e platô da construção são cotas de terreno já exageradas. A legenda dos stills diz que o relevo ainda é estimado. — [sitio_forge3d.py, linhas 38–95 e 194](../../files/sitio_forge3d.py); [geral](../../files/sitio-araca-forge3d-geral.jpg)
- Limite quantitativo: `--exagero` padrão 1,5. Comentário do argumento: “exagero vertical só do relevo”. `Zref` é o mínimo da grade, não um RN. Folga de corte: pelo menos 1 m, ou 30% da amplitude das cotas. Desnível d’água implícito: 0,3 m abaixo da margem interpolada, se não houver `nivel`. Não há perfil, curva de nível, seta de queda nem cota desenhada na imagem. — [sitio_forge3d.py, linhas 24–25 e 46–75](../../files/sitio_forge3d.py)
- Lacuna: com exagero 1,5, um desnível de terreno de 1 m vira 1,5 m na cena, mas uma parede de 3 m continua 3 m. O still mistura as duas escalas. Sem o JSON, a amplitude real das cotas é desconhecida. Não há medição de campo neste repositório que substitua a estimativa.
- Decisão do Roger: mudar o exagero, desenhar perfil ou rotular desnível no mesmo modelo não exige decisão. Passar de cota estimada para cota medida (GPS, estação, drone, curva oficial) exige decisão de captura.

#### 5. Edição

- O que existe: o script só lê JSON e imagem e grava um JPEG. Não há interface, seleção, undo, nem escrita de volta no JSON. O docstring aponta a edição para uma planta externa: “Mais > Exportar e importar > Dados completos (JSON)”. Essa planta não está na pasta. — [sitio_forge3d.py, linhas 1–13 e 19–30](../../files/sitio_forge3d.py)
- Limite quantitativo: não há ferramenta de edição aqui, então não há snap, tolerância nem grade de desenho. Os únicos “editores” são os argumentos da linha de comando (vista, tamanho, resolução, exagero, data, hora, quadros, blocos, arquivo de saída).
- Lacuna: alterar um açude, um telhado ou uma cota exige outro programa e um novo render. Os PDF não são editáveis como vetor de limite; o traço vermelho está rasterizado.
- Decisão do Roger: reexportar o JSON da planta que já produziu estes stills é execução, não produto novo. Construir um editor nesta pasta, ou abandonar a planta externa, é decisão de modelo de interação.

#### 6. Vista de ponto / street view

- O que existe: dois stills oblíquos, nomeados `geral` e `construcoes`. A câmera é um dicionário (`origin`, `look_at`, `up`, `fov_y`, `aspect`, `exposure`) calculado uma vez. Não há ponto clicável, panorama, 360° nem altura de olho. A imagem de construções continua acima dos telhados. — [sitio_forge3d.py, linhas 145–149](../../files/sitio_forge3d.py); [construções](../../files/sitio-araca-forge3d-construcoes.jpg)
- Limite quantitativo: só as duas câmeras citadas no eixo Visuais (distâncias 330 m e 120 m, fov 36° e 40°, alvos fixos em coordenadas do modelo). Não há altura de observador (1,6–1,8 m) nem campo de visão de rua. O alvo da vista de construções usa o terceiro componente 42, com `up` em Y; o script não documenta qual eixo da câmera é a altitude do heightfield.
- Lacuna: não existe street view nem “soltar um ponto e olhar”. Os PDF são nadir com interface, também estáticos.
- Decisão do Roger: gerar um terceiro still com outro alvo, no mesmo script, não exige decisão. Vista ao nível do chão, foto 360 ou street view exige decisão de interação (e, se a foto for nova, de captura).

#### 7. Navegação

- O que existe: nenhuma. O render percorre blocos de pixels e termina em `final.save`. Não há órbita, zoom, caminhada, minimapa, rota nem link entre a planta e o 3D. Os PDF também são página única, sem marcador interno. — [sitio_forge3d.py, linhas 158–195](../../files/sitio_forge3d.py); [1.pdf](../../1.pdf)
- Limite quantitativo: tempo citado só na docstring (“segundos” com GPU, “alguns minutos” só com CPU), sem medida nesta pasta. Quadros fixos em 96. Não há taxa de quadros de navegação porque não há navegação.
- Lacuna: o usuário não se move pelo sítio. Cada ângulo é uma execução nova do script.
- Decisão do Roger: navegação (órbita, caminhar, planta clicável) é decisão de modelo de interação. Não há um modo incompleto para só “terminar”.

#### Projetos e simulações (item pedido junto com os sete)

- O que existe: um estado só. O que muda entre execuções, se alguém rodar de novo, é luz (data e hora), exagero, resolução e o enquadramento. Não há camada de projeto, alternativa de plantio, nível d’água cênico, corte/aterro nem antes/depois. — [sitio_forge3d.py, linhas 19–27 e 145–167](../../files/sitio_forge3d.py)
- Limite quantitativo: uma data (padrão 2026-09-28) e uma hora (padrão 15:00, UTC−3). O sol é uma direção e uma elevação, com intensidade fixa 3,2 e turbidez 1,6. Não há passo de tempo, cenário nomeado nem grandeza de obra (volume, vazão, número de mudas além do que já está no pomar/mata).
- Lacuna: não dá para comparar um projeto com o sítio atual. Os stills são o estado estimado, não uma simulação de intervenção.
- Decisão do Roger: o que simular (só o sol, nível dos açudes, plantio, terrapleno, obra) é decisão de escopo. O script não tem um gancho de cenário pela metade.

### Inferences

- O pipeline real é: planta externa → JSON (ausente) + `imagem-base.jpg` → heightfield procedural → dois JPEG. Os PDF do Google Earth são material de contexto (limites e sede), paralelos ao render, não entrada do script.
- A estimativa não está só na legenda. Alturas padrão (construção 3 m, mata 12 m, pomar 4 m, árvore 8 m) e o nível d’água “margem − 0,3 m” disparam quando o JSON não traz o valor. Isso é estimativa embutida, mesmo sem `fonte == "estimada"`.
- Misturar exagero 1,5 no terreno com metros reais na parede faz o desnível parecer mais forte que a altura das casas. Os stills não separam as duas escalas na legenda.
- `variance_threshold=0,05` com `min_frames=max_frames=96` significa que a qualidade do path tracing para nos 96 quadros, não quando a variância cai. Subir `--quadros` é o único controle de ruído já exposto.

### Gaps

- Sem o JSON, não se sabe quanto do detalhe visto nos JPEG veio de medida e quanto veio de padrão (3 m, 12 m, 4 m, 8 m, metal, nível −0,3 m).
- Não há como testar se `sun_position_utc` e `hybrid_render_terrain_reference` aceitam exatamente esses argumentos na versão instalada: o forge3d não está documentado nesta pasta e não foi consultado fora dela.
- Não há registro do comando que gerou os dois JPEG (vista de construções não usa o tamanho padrão). A diferença de 1 px na altura da vista geral em relação a `int(largura×0,07)` fica sem log de build.

## Quais limites quantitativos já estão no código, e o que depende de decisão?

### Takeaway

Os limites já numéricos estão todos em `sitio_forge3d.py` e nos tamanhos medidos dos arquivos. Dá para fechar depois, sem decisão de produto, o que for só calibrar ou completar esse render em lote. Exige decisão o método de captura do relevo, qual mapa-base vale, como a pessoa interage, e o que uma simulação deveria calcular.

### Cited Findings

Limites já escritos no código ou medidos nos arquivos:

- Grade: 0,2 m/célula (`--resolucao`). Quadro padrão: 1080×1350 px, mais faixa de legenda. Still geral medido: 1080×1426. Still construções medido: 1350×1156. Foto-base: 1170×2106. — [sitio_forge3d.py, linhas 22–24](../../files/sitio_forge3d.py); [JPEG e JPG base](../../files/imagem-base.jpg)
- Exagero vertical padrão: 1,5, aplicado a `(Z − Z.min())`, não à altura de parede, telhado ou copa. Folga da spline: `max(1 m, 30% da amplitude das cotas)`. Regularização: `1e-7 × média(|U|) + 1e-9`. — [sitio_forge3d.py, linhas 24–25 e 43–54](../../files/sitio_forge3d.py)
- Cota estimada: só o teste `fonte == "estimada"`. Não há outro rótulo de qualidade no código. — [sitio_forge3d.py, linha 192](../../files/sitio_forge3d.py)
- Açude: −0,3 m se faltar `nivel`; talude 2,2 m; lábio 0,35 m. Construção: altura 3 m; telhado `metal` 0,22 (cerâmica 0,50, fibrocimento 0,26); laje/não quadrilátero +0,12 m; plástico até 2,4 m; blend do platô 3 m. — [sitio_forge3d.py, linhas 67–93](../../files/sitio_forge3d.py)
- Vegetação: mata a cada 4,8 m, altura 12 m, 6% araucária; pomar a cada 5 m (mínimo 1,5 m), altura 4 m, copa ≤ 2,3 m; árvore isolada raio 3 m e altura 8 m. Semente estável por `id`. — [sitio_forge3d.py, linhas 112–136](../../files/sitio_forge3d.py)
- Câmeras: geral distância 330, fov 36°, alvo (2, 4, 4); construções distância 120, fov 40°, alvo (4, 9, 42). Exposição 1,7. — [sitio_forge3d.py, linhas 146–149](../../files/sitio_forge3d.py)
- Sol: latitude −28,39, longitude −53,92, fuso tratado como UTC−3, padrão 28/09/2026 15:00 local (18:00 UTC). Intensidade 3,2, ambiente 0,9, turbidez 1,6, 96 quadros, blocos 2, Terra plana, sem refração. Albedo ganho 1,35 e teto 0,92. JPEG qualidade 93. — [sitio_forge3d.py, linhas 25–27 e 141–167 e 195](../../files/sitio_forge3d.py)
- PDFs: uma página A4 deitada cada; escalas rotuladas 40 m e 100 m; raster 7017×4958; datas de criação 27/09/2026 23:36:32 e 23:35:22. — [1.pdf](../../1.pdf); [limites.pdf](../../limites.pdf)

O que fecha depois sem decisão de produto, porque já está implicado por este script:

- Reexportar e guardar o JSON “Dados completos”, para a precisão e o detalhe deixarem de ser invisíveis.
- Fixar versões das quatro bibliotecas e o comando exato das duas vistas, para o still bater com o código (a legenda e a altura de 1426 px hoje não batem com a string e com `int()`).
- Variar o que a CLI já expõe: célula, exagero, data, hora, quadros, blocos, tamanho.
- Ajustar constantes já internas (intensidade, turbidez, exposição, ganho do albedo, talude de 2,2 m, blend de 3 m, tabela de telhado, espaçamento de copa) mantendo o mesmo tipo de objeto.
- Acrescentar outro still de câmera fixa no mesmo modelo, no mesmo formato JPEG.
- Desenhar, no mesmo heightfield, perfil ou número de desnível, sem trocar a fonte das cotas.

O que exige decisão do Roger:

- Captura: continuar com cota e altura estimadas, ou medir (método e meta de erro). O código já distingue `fonte == "estimada"`, mas não escolhe o método.
- Mapa-base: seguir com este recorte de satélite (`imagem-base.jpg`, e nos PDF a Airbus 2026 via Google Earth) ou substituir por ortofoto, outro ano ou base cadastral. O script não tem segunda fonte de cor.
- Interação: ficar no render em lote e na planta externa, ou ter editor, órbita, vista ao nível do olho ou street view. Nenhum desses modos existe aqui para ser só “completado”.
- Escopo de simulação: o que um projeto calcularia (luz, nível dos açudes, plantio, terrapleno, obra). Hoje não há cenário.

### Inferences

- A decisão de captura é a que destrava precisão e desnível ao mesmo tempo. Sem ela, mudar a célula de 0,2 m só refina a interpolação do que já é estimado.
- A decisão de mapa-base é independente da de interação: dá para trocar `imagem-base.jpg` e continuar gerando JPEG. A decisão de street view ou navegação não se resolve trocando a foto.
- Os PDF de 27/09/2026 e o sol padrão de 28/09/2026 15:00 estão no dia seguinte à impressão do mapa. Isso alinha o material num fim de setembro de 2026, mas os JPEG lidos não mostram essa data na legenda.

### Gaps

- Não há meta numérica de precisão declarada por Roger nestes arquivos (nem cm, nem classe de levantamento). O 0,2 m é tamanho de célula, não erro máximo.
- Não há, na pasta, a escolha já feita de mapa-base além do fato de os arquivos atuais serem Airbus/Google Earth mais um JPEG nadir. Não dá para saber se isso foi decisão ou só o material à mão.
- Volume de corte, área do polígono, número de mudas e cotas medidas continuam impossíveis de calcular com o que está arquivado.
