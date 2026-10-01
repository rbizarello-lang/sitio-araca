# Vistas e navegação

## Objetivo

Guardar vistas de ponto que reabrem no mesmo lugar, e deixar explícita a fronteira entre olhar o sítio e publicar a estrada. Edição da planta continua fora do JPEG.

## Por que este plano existe

O script calcula duas câmeras e grava um JPEG. Não há órbita, zoom, caminhada, minimapa, panorama, altura de olho nem escrita de volta no JSON. A vista de construções continua oblíqua, acima dos telhados. Street view, numa estrada interna que esta pesquisa não verificou no Pegman, seria um tour local de esferas, um vídeo equiretangular ou uma câmera sobre splat ou nuvem. Enviar isso ao Street View ou ao Mapillary torna a imagem visível para terceiros. Não há bridge-game nesta máquina. O paralelo de interação é a Maquete 3D em `C:\Users\User\Documents\Projeto arquitetônico\Maquete 3D`: planta ao lado da vista, hora na URL, cenas nomeadas, foto alinhada ao modelo. O X não foi lido (sem CLI `grok`; página pública em 403) e não informa esta escolha.

## Passos em ordem

1. Gravar, ao lado do JSON, um registo de vista separado da geometria. Campos para reabrir uma pose métrica: nome; posição num sistema nomeado (o plano local da planta, ou longitude, latitude e altura se um dia existirem); alvo mais heading, pitch e distância, ou heading, pitch e roll; campo de visão em graus; altura de olho só se o modo for caminhada; identificador opcional do item (açude, construção, árvore); data e hora se a sombra fizer parte da vista. Unidade e referencial viajam com a pose. Os padrões de fov não coincidem (Pannellum 100°, exemplo Cesium 60°, Potree no OpenDroneMap 60°, Marzipano π/4 no padrão da vista retilínea), então o número é obrigatório.
2. Acrescentar um terceiro still de câmera fixa no mesmo script, mesmo formato JPEG, com alvo, distância e fov escritos no registo do passo 1. As duas poses atuais também entram nesse registo: geral, distância 330, fov-y 36°, alvo (2, 4, 4); construções, distância 120, fov-y 40°, alvo (4, 9, 42).
3. Manter a edição na planta externa. O script continua a ler JSON e imagem. Reexportar “Dados completos” é o passo 1 do plano de precisão, não um editor novo.
4. Quando o modelo de interação estiver escolhido, abrir o viewer que o forge3d já descreve (`open_viewer_async`, `set_orbit_camera`, `set_z_scale`, `snapshot`). O exagero do slider altera só o relevo e repete o aviso do plano de desnível. Cenas nomeadas guardam câmera e sol, no gesto das abas do SketchUp, dos keyframes do QGIS e da hora na URL da Maquete 3D. O norte travado é heading 0, face norte ou `northOffset`, e o gesto de órbita só o altera depois de um destrave. Nenhum manual lido usa o rótulo “north lock”; o botão, se existir, senta nesses campos.
5. Caminhada à altura do olho, se for o modo escolhido, grava a altura na vista. O único número de passeio publicado nas fontes é o do SketchUp: 5 pés e 6 polegadas, 1,676 m, editável, conservado na rampa, com colisão ligada por padrão. 1,70 m não é padrão cruzado entre os programas e só entra se ficar escrito no registo. Voo livre (afastar a câmera do chão) é outro gesto, o Fly do módulo Potree no OpenDroneMap ou Page Up e Page Down no QGIS, e serve para ver copa e açude sem fingir que se está a pé.
6. Minimapa, se a interação for escolhida: o desenho dos itens da planta, com o leque ou o retângulo da câmera ativa, no espírito da sincronia entre mapa 2D e vista 3D do QGIS. O minimapa não edita vértice.
7. Panorama privado, só depois da escolha de captura: fotosfera com XMP GPano ou vídeo 360 guardados na gleba, tour em Pannellum ou Marzipano, sem conta. Cada estação guarda URL da imagem, projeção, pose de captura (heading, pitch, roll), vista deixada pelo operador (yaw, pitch, hfov), `northOffset`, `FirstPhotoDate` e `LastPhotoDate`, posição no plano da gleba e altura do tripé. O XMP GPano lido não traz a coordenada do chão. Ligações entre esferas usam `sceneId` e, para não perder o rumo, `sameAzimuth`. Isso é o modelo de dados de posição, orientação e conectividade, guardado localmente.
8. Splat de um galpão ou de um trecho de caminho, só se essa captura for escolhida: vídeo ou fotos em volta desse assunto, visualização no SuperSplat ou no GaussianSplats3D, pose conferida contra a planta. O splat não substitui as cotas. A pose vive no referencial do splat enquanto não houver pontos de controle. Postshot, se for o processador, pede Windows 10 ou posterior e GPU Nvidia de compute capability 7,5 ou superior; a GPU desta máquina não foi inventariada. Polycam descreve vídeo de 15 segundos a 15 minutos, ou 20 a 2000 fotos.
9. Nuvem de um voo, só se o voo for escolhido: ver no Potree, que no fonte `develop` parte em órbita e no tutorial do OpenDroneMap descreve Earth, Fly, Helicopter e Orbit. Sem GCP o produto é visual e medida relativa. A faixa de 1% a 2% e a menção a milímetros estão no tutorial de volume de pilhas com GSD inferior a 1 cm, não numa gleba agrícola. A regra de voo no Brasil não foi lida, e este plano não declara um voo autorizado.
10. Publicar no Street View Studio, na Publish API ou no Mapillary fica fora do arquivo privado. Os termos do Mapillary, desde 15 de fevereiro de 2024, concedem licença mundial por 99 anos. A página do Street View descreve a publicação como global.

## Skills necessárias

Para os passos 1 e 2, o mesmo Python do script de câmera fixa. Para o passo 4, a API de viewer do forge3d e o precedente local da Maquete 3D (`skill/maquete-3d-de-fotos/SKILL.md` na pasta da Maquete 3D): planta ao lado, hora, cena nomeada, contorno corrigido quando a foto não encaixa. Para o passo 7, Pannellum ou Marzipano e o XMP GPano. Para o passo 8, um viewer de splat (SuperSplat, GaussianSplats3D ou Spark). Não há skill de bridge-game para reutilizar. O plugin third-bridge achado na busca por nome de pasta não é referência de câmera.

## Conexões com os outros planos

O registo de vista aponta para o plano local definido em [Precisão e detalhe](Precisão%20e%20detalhe.md). Coordenada geográfica na pose espera a amarração SIRGAS, que aquele plano deixa bloqueada. Data e hora da sombra reutilizam o sol do script e os dois quadros de [Desnível e visual](Desnível%20e%20visual.md): um com sol físico, outro com véu de relevo. O exagero na janela, se existir, não altera o Z que [Cenários comparáveis](Cenários%20comparáveis.md) usa na tabela. Um percurso de câmera ao longo da cerca pode ilustrar um cenário; ele não substitui a tabela de corte, aterro e área molhada. Panorama publicado não é entrada dos outros três planos.

## Ferramentas

Sem decisão de interação: `sitio_forge3d.py` e um JSON de vistas. Com a escolha de órbita: o viewer descrito no README do forge3d. Com a escolha de panorama local: Pannellum ou Marzipano Tool. Com a escolha de splat pequeno: Polycam ou Postshot para gerar, SuperSplat (https://superspl.at/editor) ou GaussianSplats3D para ver. Com a escolha de nuvem: OpenDroneMap e o Potree embutido no desktop. QGIS 3.44 se a planta passar a viver lá e a vista 3D for gravada no projeto. SketchUp é a referência de cena e de Walk, não uma instalação exigida por este plano. Cesium entra só se a pose precisar de `flyTo` em coordenada geográfica já amarrada. Pix4Dmapper é campanha com ponto de controle, fora da escala de um ajuste de câmera.

Ficam de fora por falta de página útil nesta pesquisa: DroneDeploy (a página pedida respondeu 404 e a ajuda 403), Luma (404 e ligação fechada), Twinmotion (casca sem o texto das ferramentas), o controle atual de exagero do Google Earth (a ajuda pedida veio sem o parágrafo), Photo Sphere Viewer e o viewer da Autodesk.

## Publicações e fontes

- [Cesium Camera](https://cesium.com/learn/cesiumjs/ref-doc/Camera.html) — posição, heading, pitch, roll, `lookAt`, `flyTo`. Heading 0 é norte no exemplo; pitch −90 olha para baixo.
- [SketchUp, Creating Scenes](https://help.sketchup.com/en/sketchup/creating-scenes) e [Walking through a Model](https://help.sketchup.com/en/sketchup/walking-through-a-model), páginas atualizadas em 29 de setembro de 2026 — cena com câmera e sombra; olho a 5' 6".
- [QGIS 3.44, 3D Map View](https://docs.qgis.org/3.44/en/docs/user_manual/map_views/3d_map_view.html) — vistas nomeadas, sincronia com o mapa 2D, keyframes.
- [Pannellum, configuração](https://pannellum.org/documentation/reference/) e [API](https://pannellum.org/documentation/api/) — yaw, pitch, hfov; hotspot `scene`; `sameAzimuth`.
- [Photo Sphere XMP Metadata](https://developers.google.com/streetview/spherical-metadata), página atualizada em 9 de outubro de 2024.
- [Marzipano](https://www.marzipano.net/docs.html) e [RectilinearView](https://www.marzipano.net/reference/RectilinearView.html) — vista em radianos; ferramenta sem conta. A manutenção do projeto em 2026 não foi verificada.
- [Street View Publish API](https://developers.google.com/streetview/publish/) e [página de contribuição](https://www.google.com/streetview/contribute/).
- [Mapillary Terms of Use](https://www.mapillary.com/terms) — licença por 99 anos, vigente desde 15 de fevereiro de 2024.
- [README forge3d](https://github.com/milos-agathon/forge3d/blob/main/README.md) — órbita, `set_z_scale`, snapshot.
- [GaussianSplats3D](https://github.com/mkkellogg/GaussianSplats3D), [SuperSplat](https://github.com/playcanvas/supersplat), [Spark](https://github.com/sparkjsdev/spark), [Polycam](https://poly.cam/tools/gaussian-splatting), [Postshot](https://www.jawset.com/).
- [OpenDroneMap, tutorial Potree](https://docs.opendronemap.org/tutorials/#navigation) e [expected accuracy](https://docs.opendronemap.org/tutorials/#expected-accuracy).
- [CesiumJS CHANGES.md](https://github.com/CesiumGS/cesium/blob/main/CHANGES.md) — 1.145 em 2 de setembro de 2026 corrige exagero vertical de modelo que já tinha escala; 1.144 e 1.135 tratam Gaussian splat como glTF.
- Skill local da Maquete 3D: `C:\Users\User\Documents\Projeto arquitetônico\Maquete 3D\skill\maquete-3d-de-fotos\SKILL.md`, lida em 1º de outubro de 2026. Não foram lidas fotos nem plantas pessoais dessa maquete, e não se afirma que ela já tenha caminhada no chão.

## Conectores

Nenhum conector da sessão (Gmail, Outlook, Calendar, Drive, GitHub, Composio, 1Password) executa vista ou navegação. A Publish API do Street View é um canal de publicação no Google Maps; ela permanece no bloco bloqueado e não se autentica agora. O Marzipano Tool e o Pannellum correm sem conta. O editor ao vivo do SuperSplat é uma página (https://superspl.at/editor), usada só se o splat pequeno for escolhido.

## O que executar sem decisão do Roger

Os passos 1 e 2. O registo da câmera e um terceiro still fixo usam o script atual. O passo 3 também: a edição permanece na planta externa, e reexportar o JSON não cria um editor nesta pasta. Documentar, no registo, os campos que um panorama local precisaria não dispara a captura.

## O que fica bloqueado até ele escolher

O modelo de interação: órbita, caminhada, voo livre, planta clicável, minimapa ao vivo, abas de cena. A auditoria local é clara: esses modos não existem pela metade. O README do forge3d mostrar `set_orbit_camera` não escolhe o produto no lugar do Roger. Os passos 4, 5 e 6 esperam essa escolha.

Captura nova: foto 360, vídeo equiretangular, splat de um galpão ou de um trecho, voo processado no OpenDroneMap. Os passos 7, 8 e 9 esperam essa escolha, e o passo 9 espera também a questão de autorização de voo, que esta pesquisa não resolveu.

Publicação. Street View Studio, Publish API e Mapillary ficam parados. O arquivo privado não sobe ao mapa mundial por arrasto.

Construir um editor de vértices nesta pasta, ou abandonar a planta externa. Isso é outra escolha de interação, distinta da câmera.

Altura de olho “padrão 1,70 m”. Esse número não está nas fontes. Se a caminhada for escolhida, a altura publicada de referência é 1,676 m, e qualquer outro valor tem de ficar escrito na vista.
