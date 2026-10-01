# Projetos paralelos e produtos de visualização de sítio

Pesquisa feita em 1º de outubro de 2026. O render atual do Sítio Araçá é um script de linha de comando, `files/sitio_forge3d.py`: altura de terreno por cotas, açudes, construções e copas, cor vinda de imagem de satélite, duas câmeras fixas (`geral` e `construcoes`), exagero vertical padrão 1,5, sol real para Ijuí e saída em JPEG. Não há janela interativa. A biblioteca usada, forge3d, já oferece órbita ao vivo; o script não a usa.

Não há CLI `grok` no PATH desta sessão (`Get-Command` e `where.exe` não acharam). A pasta `C:\Users\User\.grokbot` existe, mas não foi usada para buscar nem para alterar configuração. A busca web desta sessão foi por páginas primárias via HTTP. DuckDuckGo devolveu desafio de bot, o Bing não trouxe fios úteis para as consultas tentadas, e um leitor de páginas do X respondeu 403. Não houve postagem, curtida nem mensagem.

## Há um projeto local bridge-game, brige-game ou código parecido?

### Takeaway
Não há projeto de software chamado bridge-game, brige-game ou bridge game nos diretórios pedidos. O código local mais próximo de uma maquete interativa é a Maquete 3D em `C:\Users\User\Documents\Projeto arquitetônico\Maquete 3D`, um cômodo em Three.js, não um terreno rural.

### Cited Findings
- Busca por nome de pasta e de arquivo (não por conteúdo de documentos), até profundidade 4, nas raízes `C:\Users\User\Documents`, `C:\Users\User\.cursor\projects`, `C:\Users\User\.claude`, `C:\Users\User\.codex`, `C:\Users\User\Claude` e `C:\Users\User\.claude-terminal`. Pastas de operação no Desktop, `PROCESSOS`, procuradoria e autos não foram abertas. O único nome com “bridge” foi `C:\Users\User\.codex\.tmp\plugins\plugins\third-bridge`, um plugin do Codex com `.app.json` e sem README de jogo, câmera ou simulação.
- `C:\Users\User\Claude` não listou conteúdo. Em `.claude-terminal\projects.json` os caminhos nomeados são Projeto modelos, Estagiário, Nexus prumo, NEXUS CURSOR e uma pasta de operações no Desktop, esta última não aberta. Nenhum nome de jogo.
- O render do sítio está em `files/sitio_forge3d.py`. Câmera: dois alvos fixos, distância 330 m ou 120 m, campo de visão 36° ou 40°, sem órbita. Simulação: relevo por spline de cotas, espelho de açude, platô e telhado, copas procedurais, sol UTC para −28,39, −53,92. Saída: uma imagem por execução.
- A Maquete 3D (`skill/maquete-3d-de-fotos/SKILL.md`, lido em 1º de outubro de 2026) é um HTML único com Three.js, em metros e em português. O controle “Hora” (6h–21h) move o sol; no hemisfério sul o sol passa pelo norte; `#hour=19` na URL abre à noite. Há planta cotada ao lado da maquete em corte, móveis para arrastar e girar, troca de cores e opções de layout. Cada foto pode ser registrada com posição, altura, yaw e campo de visão; se os cantos não casam, a instrução é corrigir o contorno, não a câmera.
- `C:\Users\User\Documents\Reordior\README.md` descreve uma mesa de trabalho no navegador, com dados em `localStorage`. Não há câmera, cena 3D nem simulação de terreno. NEXUS, NEXUS CURSOR e NEXUS-guardanapo são projetos de interface e Apps Script, não de terreno. OnScreen Control e LGSwitch são material de monitor. Presidio é anonimização de texto.

### Inferences
- O padrão transferível da Maquete 3D não é o mobiliário. É o trio planta + vista 3D, hora do dia na URL, cenas nomeadas (“como está” contra alternativas) e a regra de alinhar foto ao modelo sem “consertar” a câmera.
- Um plugin chamado third-bridge não é um jogo paralelo e não deve ser tratado como referência de interação.

### Gaps
- A busca foi por nome, até profundidade 4. Um repositório com “bridge” só dentro de um arquivo, mais fundo que isso, não teria aparecido.
- Não li fotos, plantas pessoais nem relatórios da Maquete 3D além do motor e da skill. Não há como dizer, por este levantamento, se aquela maquete já tem um modo de caminhar no chão.

## O que os produtos atuais fazem e o render do sítio ainda não faz?

### Takeaway
O que falta no sítio, e já existe em ferramenta pequena, é navegação ao vivo, cenas salvas, caminhada à altura dos olhos, exagero vertical na hora e foto amarrada a um ponto do modelo. Pipeline de drone, globo e publicação de Street View são outro tamanho de problema.

### Cited Findings
- O README do forge3d (lido em 1º de outubro de 2026 em https://github.com/milos-agathon/forge3d) descreve `open_viewer_async()`, `set_z_scale()`, `set_orbit_camera()` e `snapshot()`. O exemplo de sessenta segundos abre uma janela para orbitar. A mesma página descreve path tracing, água e reflexos, nuvens, sombras de contato, nuvem de pontos LAZ/COPC/EPT, 3D Tiles, legenda, barra de escala e seta de norte. Uma série temporal entra como laço em Python: buscar o campo, avançar o relógio, gravar o quadro. O script do sítio chama `hybrid_render_terrain_reference` em blocos e grava um JPEG; não abre essa janela nem compõe legenda ou escala.
- SketchUp, “Creating Scenes”, atualizado em 29 de setembro de 2026 (https://help.sketchup.com/en/sketchup/creating-scenes): cada cena guarda ponto de vista, distância de zoom e campo de visão, geometria oculta, etiquetas visíveis, planos de corte ativos, estilo e névoa, sombras (hora e data), ambiente (posição do sol e céu) e eixos. As cenas viram abas no topo da janela.
- SketchUp, “Walking through a Model”, atualizado em 29 de setembro de 2026 (https://help.sketchup.com/en/sketchup/walking-through-a-model): Position Camera coloca o olho acima de um ponto (padrão 5' 6", altura editável); Look Around gira a cabeça; Walk desloca a câmera, sobe e desce rampas mantendo a altura do olho, com colisão ligada por padrão. Alt desliga a colisão no Windows.
- Manual atual do QGIS, vista de mapa 3D, lido em 1º de outubro de 2026 (https://docs.qgis.org/latest/en/docs/user_manual/map_views/3d_map_view.html): a escala vertical exagera o relevo; o terreno é uma pirâmide de azulejos que detalha quando a câmera se aproxima. Luz direcional tem azimute e altitude. Há sombra, Eye Dome Lighting, sincronia entre a câmera 3D e o mapa 2D, e corte. Navegação: inclinar, girar, deslocar no plano, mudar altitude (Page Up/Page Down), olhar em volta com Ctrl e exportar animação por keyframes.
- Pix4Dmapper, página de produto lida em 1º de outubro de 2026 (https://www.pix4d.com/product/pix4dmapper): a partir de fotos de drone gera ortomosaico georreferenciado, modelo de superfície e nuvem de pontos. O rayCloud liga cada ponto da reconstrução à foto original para verificar e corrigir. Dá para limitar a área, inserir pontos de controle no solo e editar nuvem, MDS, malha e ortomosaico. A nuvem colorida sai em `.las`, `.laz`, `.ply` e `.xyz`.
- Polycam, ferramenta de Gaussian splat, lida em 1º de outubro de 2026 (https://poly.cam/tools/gaussian-splatting): o passo de captura pede um vídeo lento e estável de 15 segundos a 15 minutos, ou 20 a 2000 fotos circulando o assunto em várias alturas. O site também lista “Virtual Walkthrough”, “Drone / Aerial” e um visualizador de splat na web. A página não traz data de publicação.
- CesiumJS, changelog em https://github.com/CesiumGS/cesium/blob/main/CHANGES.md, lido em 1º de outubro de 2026: a versão 1.145 (2 de setembro de 2026) corrige exagero vertical de modelos e tilesets que já tinham escala, para exagerar na mesma proporção que o resto da cena. A 1.144 (1º de agosto de 2026) corrige carga de Gaussian splat comprimido em SPZ segundo `KHR_gaussian_splatting_compression_spz_2`. A 1.135 (3 de novembro de 2025) troca a extensão antiga `KHR_spz_gaussian_splats_compression` pelas extensões glTF atuais de Gaussian splatting. A 1.113 (2 de janeiro de 2024) aplica exagero vertical ao mesmo tempo em terreno e em `Cesium3DTileset`. `Globe.terrainExaggeration` entrou na 1.83 (1º de julho de 2021).
- GaussianSplats3D, README lido em 1º de outubro de 2026 (https://github.com/mkkellogg/GaussianSplats3D): clique esquerdo define o foco; arrastar com o esquerdo orbita; arrastar com o direito desloca câmera e foco. A tecla `I` mostra posição da câmera, ponto de mirada e vetor “up”.
- Google Street View, página lida em 1º de outubro de 2026 (https://www.google.com/streetview/): o título público é explorar o Street View e acrescentar imagens 360 próprias ao Google Maps. Há link para https://www.google.com/streetview/contribute/. A página não diz o que acontece em terra particular.
- SuperSplat, README citado a partir da página do projeto (https://github.com/playcanvas/supersplat): editor no navegador para inspecionar, editar, otimizar e publicar Gaussian splats, com versão ao vivo em https://superspl.at/editor. Não substitui o modelo de terreno; serve para limpar um splat pequeno.

### Inferences
- O buraco mais barato de fechar é de interação, não de sensor: o forge3d que o sítio já importa tem órbita, escala vertical e snapshot. O script só usa o render headless de duas vistas.
- Cena nomeada (SketchUp), keyframe (QGIS) e `#hour=` (Maquete 3D) são o mesmo gesto: guardar um estado de câmera e de sol e voltar a ele.
- rayCloud e o teste de foto da Maquete 3D resolvem a mesma dúvida: a imagem original precisa continuar amarrada ao ponto 3D, senão o modelo “bonito” não se confere.
- Pix4D e o modo drone da Polycam pressupõem um voo e uma nuvem densa. O sítio hoje interpola cotas e pinta com satélite. Trocar isso por fotogrametria completa é outro projeto, não um ajuste de câmera.

### Gaps
- `https://www.dronedeploy.com/product/walk` respondeu 404. A ajuda da DroneDeploy respondeu 403. Não há, nestas notas, uma função nomeada da DroneDeploy com fonte primária.
- `https://lumalabs.ai/capture` respondeu 404 e a documentação de captura da Luma fechou a conexão. Não descrevo o produto.
- A página de ferramentas de apresentação do Twinmotion veio como casca de site, sem o texto das ferramentas. Não descrevo o Twinmotion.
- A página de ajuda do Google Earth pedida (`support.google.com/earth/answer/148177`) veio como aplicativo, sem o parágrafo de exagero de elevação. Não afirmo o valor padrão nem o controle atual do Google Earth.
- O manual “latest” do QGIS não traz, na seção lida, uma data de revisão. O conteúdo é o que estava publicado em 1º de outubro de 2026.
- A página da Polycam não tem data editorial. O texto do passo de captura é o que estava no HTML nessa data.

## O que se diz em 2025–2026 na web e no X sobre esses fluxos?

### Takeaway
O que está datado em 2025–2026, em fonte primária, é o Cesium tratando exagero vertical e Gaussian splat como manutenção corrente, e o SketchUp ainda documentando cena e caminhada em setembro de 2026. Não consegui ler conversa pública no X.

### Cited Findings
- CesiumJS 1.135, 3 de novembro de 2025: o changelog troca o suporte à extensão antiga de splat comprimido pelas extensões glTF mais novas de Gaussian splatting (https://github.com/CesiumGS/cesium/blob/main/CHANGES.md).
- CesiumJS 1.144, 1º de agosto de 2026: correção de leitura do payload SPZ de Gaussian splat, para não reutilizar cache errado quando o buffer muda (mesmo changelog).
- CesiumJS 1.145, 2 de setembro de 2026: correção do exagero vertical para modelos e tilesets que já tinham fator de escala (mesmo changelog).
- CesiumJS 1.146, 1º de outubro de 2026: o changelog anuncia o pacote `@cesium/core`. Não é uma função de sítio; mostra que o projeto segue ativo nesta data (mesmo changelog).
- SketchUp atualizou “Creating Scenes” e “Walking through a Model” em 29 de setembro de 2026 (https://help.sketchup.com/en/sketchup/creating-scenes e https://help.sketchup.com/en/sketchup/walking-through-a-model).
- O README do forge3d, lido em 1º de outubro de 2026, usa como exemplo de tempo uma animação de fumaça na Califórnia no verão de 2025, quadro a quadro, a partir de campos de previsão, com a mesma câmera (https://github.com/milos-agathon/forge3d).
- Street View, página de produto sem data de artigo, lida em 1º de outubro de 2026, convida a publicar 360 no Google Maps (https://www.google.com/streetview/). Isso é o oposto de um passeio privado: a imagem entra no mapa público.

### Inferences
- Em 2026 o exagero vertical não é um slider esquecido. O Cesium ainda corrige o caso em que o objeto já tinha escala e o relevo exagerado não acompanhavam. Num sítio com cotas pequenas, o mesmo conflito aparece se árvores e telhados forem alturas reais e o solo for multiplicado por 1,5, como o script já faz só no relevo.
- Gaussian splat, no Cesium de 2025–2026, entra como extensão glTF, não como um visualizador à parte. Para um sítio só, isso importa se um dia um splat de um galpão ou de um caminho tiver de sentar no mesmo terreno. Não implica reconstruir o sítio inteiro como splat.
- Não há, nestas notas, citação do que pessoas estão escrevendo no X. A ausência de fio não é evidência de que o assunto esfriou.

### Gaps
- Não há CLI `grok` utilizável, e o pedido de página do X via leitor HTTP voltou 403. Não li posts, datas nem autores no X. Não invento essa conversa.
- DuckDuckGo (consultas “gaussian splat farm 2025” e “terrain exaggeration site model 2026”) devolveu página de desafio, sem resultados.
- Bing, na mesma data, não devolveu artigos ou fios sobre splat rural nem sobre Street View em terra particular; a segunda consulta caiu em páginas genéricas de mapa e de dicionário.
- Não achei uma página primária de 2025 ou 2026 que diga, com data, como o Street View trata estrada interna de propriedade rural. A página lida não usa a palavra “private”.
- Termos da Mapillary (data efetiva 15 de fevereiro de 2024, anterior à janela pedida) não foram recitados aqui porque a página local não foi reaberta nesta passagem para cravar a URL canônica.

## Quais padrões cabem num sítio só, e quais estão fora de escala?

### Takeaway
Cabe copiar órbita, cenas com sol e hora, caminhada à altura do olho, planta ao lado do 3D, exagero só do relevo com aviso, e foto local conferida contra o modelo. Não cabe globo, fotogrametria de obra, publicação de 360 nem um splat do sítio inteiro no lugar das cotas.

### Cited Findings
- O script já separa exagero do relevo (`--exagero`, padrão 1,5) das alturas de construção e de copa, e avisa na legenda quando a cota é estimada (`files/sitio_forge3d.py`). O changelog do Cesium de 2 de setembro de 2026 trata exatamente o desencontro entre escala do objeto e exagero da cena (https://github.com/CesiumGS/cesium/blob/main/CHANGES.md).
- SketchUp guarda, por cena, câmera e sombra com data e hora, em abas (https://help.sketchup.com/en/sketchup/creating-scenes, 29 de setembro de 2026). A caminhada mantém a altura do olho e colide com parede (https://help.sketchup.com/en/sketchup/walking-through-a-model, mesma data).
- QGIS deixa inclinar, girar, olhar e subir a câmera sem trocar de ferramenta de processamento, e exporta uma animação curta por keyframes (https://docs.qgis.org/latest/en/docs/user_manual/map_views/3d_map_view.html, lido em 1º de outubro de 2026).
- A Maquete 3D guarda a hora na URL, põe a planta ao lado do corte e recusa câmera chutada quando a foto não encaixa (`skill/maquete-3d-de-fotos/SKILL.md`).
- forge3d já orbita, aplica `set_z_scale` e grava quadro em laço (https://github.com/milos-agathon/forge3d). A galeria da mesma página é Lyon com prédios LOD2, Egito, França, Península Ibérica e densidade populacional da Turquia. Isso é cartografia de região, não de um sítio.
- Pix4Dmapper parte de levantamento por imagem, ponto de controle e edição de MDS (https://www.pix4d.com/product/pix4dmapper). Polycam pede órbita de fotos ou um vídeo de até 15 minutos em volta de um assunto (https://poly.cam/tools/gaussian-splatting).
- Publicar 360 no Street View, como a página do produto descreve, coloca a imagem no Google Maps (https://www.google.com/streetview/).

### Inferences
- Em escala de um sítio: duas ou três cenas salvas (geral, construções, olho no pátio); controle de hora reusando o sol que o script já calcula; slider de exagero com o mesmo recorte de hoje (só o relevo); barra de escala e norte, que o forge3d já compõe; meia dúzia de fotos do chão alinhadas como na maquete, sem subir ao mapa público; um splat só de um galpão ou de um trecho de caminho, conferido contra a planta, não no lugar do terreno inteiro.
- Fora de escala: streaming de terreno mundial e 3D Tiles de cidade (Cesium e a galeria regional do forge3d); malha e ortomosaico de campanha de drone com GCP (Pix4D); caminhada com colisão de cidade; captura 360 publicada; trocar as cotas por um splat único do imóvel, porque a captura documentada da Polycam é uma volta em torno de um assunto, não um levantamento de gleba.

### Gaps
- Não medi o tamanho do sítio nem o número de cotas nesta pesquisa. “Um splat do caminho cabe” é inferência a partir do tipo de captura da Polycam, não um teste com as fotos do Araçá.
- Não há fonte primária, nestas notas, para DroneDeploy, Luma, Twinmotion nem para o controle atual de exagero no Google Earth. Esses nomes ficam de fora da lista do que copiar.
- Não há fala datada de usuário no X para confirmar se quem modela sítio rural prefere exagero, splat ou foto 360. A recomendação acima sai dos manuais e do código local, não de uma enquete.
