# Análise: Bridge game e relatório de ferramentas

## Busca ampliada — a pasta continua ausente

1º de outubro de 2026, de manhã, segunda passagem. A frase “Bridge game tem pasta agora” não se confirma nestas raízes. Não há diretório cujo nome seja Bridge game, bridge-game, brige ou brije. Nada foi instalado. `sitio_forge3d.py`, `vistas.json`, `cenarios.py` e os mockups não foram editados. Esta nota não escolhe método de captura, mapa-base, modo de câmera nem a obra que entra primeiro.

As oito raízes existem. A busca por nome foi recursiva, sem o teto de profundidade da passagem anterior, e somou Downloads e OneDrive. Pastas jurídicas entraram só pelo nome; o conteúdo de OPERAÇÕES, PROCESSOS, procuradoria, AGU e Presídio não foi aberto. Nenhum desses caminhos coincidiu com os nomes pedidos.

Comandos, um por raiz:

```
Get-ChildItem -LiteralPath <raiz> -Directory -Recurse -ErrorAction SilentlyContinue
```

O filtro ficou no nome (`bridge`, `brige`, `brije`, `game`, sem distinção de maiúsculas) ou em `CreationTime` / `LastWriteTime` no dia 2026-10-01.

```
dir /s /ad /b "<raiz>"
```

A saída desse `dir` passou por `findstr /i "bridge brige brije game"`.

Raízes:

- `C:\Users\User\Desktop`
- `C:\Users\User\Documents`
- `C:\Users\User\Downloads`
- `C:\Users\User\OneDrive`
- `C:\Users\User\.cursor\projects`
- `C:\Users\User\.claude`
- `C:\Users\User\.codex`
- `C:\Users\User\Claude`

O `findstr` devolveu só homônimos já conhecidos e um plugin de skills: `...\transformers\models\bridgetower`, `C:\Users\User\.codex\.tmp\plugins\plugins\third-bridge` e `C:\Users\User\.codex\.tmp\plugins\plugins\game-studio` (pasta de 26/07/2026, sem README na raiz). Não são o projeto Bridge game. Entre os diretórios criados ou alterados hoje, fora de cache, o único jogo novo em Documentos continua sendo `C:\Users\User\Documents\Dorf`. O nome da pasta não é Bridge game; a seção abaixo já registra que o README o chama de Retalhos. Esta nota não o trata como Bridge game.

Sem essa pasta, não há README, câmera, navegação, cena, simulação nem visual de Bridge game para dizer o que serviria ao Sítio Araçá.

---

1º de outubro de 2026, de manhã. Leitura somente. Nenhuma ferramenta foi instalada. `sitio_forge3d.py`, `vistas.json`, `cenarios.py` e os mockups não foram editados. Esta nota não escolhe método de captura, mapa-base, modo de câmera nem a obra que entra primeiro.

Fonte lida por inteiro: `C:\Users\User\Desktop\Pesquisa-Ferramentas-Sitio-Araca.md` (Grok Bot, 1º de outubro de 2026, 49.478 bytes). Uma cópia com o mesmo hash SHA-256 já está em `reports\Pesquisa-Ferramentas-Sitio-Araca.md`. As citações abaixo apontam para as seções desse markdown.

---

## Onde está a pasta do Bridge game

Não há pasta do projeto. A busca por nome de diretório (`bridge`, `brige`, `brije`, o que cobre “Bridge game” e “bridge-game”) percorreu, em profundidade, estas raízes:

- `C:\Users\User\Desktop`
- `C:\Users\User\Documents`
- `C:\Users\User\.cursor\projects`
- `C:\Users\User\.claude`
- `C:\Users\User\.codex`
- `C:\Users\User\Claude` (a raiz existe; não há subpasta com esses nomes)
- `C:\Users\User\.claude-terminal`

Nenhum caminho com OPERAÇÕES, PROCESSOS, procuradoria ou AGU coincidiu com esses nomes, então nada foi deixado de fora por esse filtro. Pastas jurídicas não foram abertas.

Homônimos, que não são o jogo:

- `C:\Users\User\.codex\.tmp\plugins\plugins\third-bridge` — plugin “Third Bridge”, categoria Finance, da Third Bridge Group (`plugin.json` lido). Não há README de câmera, cena, navegação nem terreno.
- `C:\Users\User\Documents\Anonimizador_Juridico\.venv\Lib\site-packages\transformers\models\bridgetower` — pasta de biblioteca (modelo BridgeTower). O código não foi lido.

Conferência extra, porque uma pasta de jogo em Documentos foi gravada hoje (1º/10, 08:21): `C:\Users\User\Documents\Dorf`. O `README.md` e o `package.json` chamam o projeto de **Retalhos**, puzzle hexagonal em Three.js. O nome não é Bridge game, brige nem brije. Esta nota não trata o Retalhos como o paralelo do sítio.

Sem a pasta pedida, não há README, câmera, cena, simulação nem visual de Bridge game para reaproveitar. A frase da madrugada em `reports\Melhorias do Sítio Araçá.md` e em `reports\planos\Vistas e navegação.md` — não havia bridge-game nesta máquina — continua verdadeira nesta busca. O paralelo de interação que esses textos já citam segue sendo a Maquete 3D.

---

## O que a Maquete 3D já mostra, à parte do Bridge game

Lido nesta manhã: `C:\Users\User\Documents\Projeto arquitetônico\Maquete 3D\CLAUDE.md`.

É a maquete da sala de estar e jantar, em metros, num HTML que carrega Three.js. A fonte dos dados é `maquete/config.js` (contorno, móveis, cores, layouts, câmeras das fotos). O `index.html` é gerado por `skill/maquete-3d-de-fotos/build.py`. Há planta ao lado da vista, hora do dia, layouts nomeados (“Como está hoje” e outra opção) e câmeras alinhadas a fotos (`ROOM.snapPhoto`, fov 75° estimado no estado de 29/09/2026). O norte está tomado como o topo da planta, ainda por conferir com bússola (`SUN.north`).

Isso serve ao sítio como gesto já existente na máquina: guardar uma cena nomeada, pôr a planta ao lado da vista e corrigir o contorno quando a foto não encaixa. A escala é outra: um cômodo com móveis, não o terreno do sítio. O relatório do Grok, seção 1.4 e seção 3.6, aponta a skill `maquete-3d-de-fotos` para as casas do sítio. Esta nota registra o apontamento e não decide usá-la.

---

## O que o relatório do Grok acrescenta além dos quatro planos

Os quatro planos já separam superfície, desenho do relevo, câmera e cálculo de alternativas. O markdown do Grok repete esse mapa na seção 1.3 e acrescenta o seguinte.

**Estado da máquina e do disco (seção 1.4 e seção 1.3).** Windows 11, Ryzen 5, 24 GB de RAM, AMD Radeon RX 580, cerca de 655 GB livres. Instalados: Python 3.14, Node 24, Git, Google Earth Pro 7.3.7. Não instalados, segundo o relatório: QGIS, Blender, forge3d e OpenCV. O `sitio_forge3d.py` no disco tem **700 linhas**. O inventário de `reports\Melhorias do Sítio Araçá.md` ainda descreve o script de **196 linhas**; essa contagem é a do original que o Grok diz sobreviver só dentro de `files.zip` (seção 1.3).

**O JSON da planta continua ausente (seção 1.1).** O Grok diz ter procurado em Documentos, Área de Trabalho, Downloads e pastas de IAs. Sem esse arquivo, o script não tem o sítio. Risco escrito na seção 1.4: se a planta tiver só cotas “estimadas”, a versão nova, que usa no relevo só fonte “medida”, pode gerar terreno vazio. Os stills antigos dizem que o relevo ainda era estimado. A mensagem pronta da seção 6 pede uma opção para usar estimadas com aviso. Isso é proposta do relatório, não tarefa executada aqui.

**Prazo do Google Earth Pro para computador (resumo e seção 3.1).** O download deixaria de existir em 25/06/2027; a cópia já instalada continuaria. O relatório pede salvar desenhos em KML e não desinstalar o programa. Os quatro planos tratavam os PDF como imagem sem coordenada; a data de descontinuação não estava neles.

**Fontes nomeadas do Rio Grande do Sul (seção 3.1 e seção 3.5).** Curvas de 20 m e pontos de altitude do IEDE-RS na Base Cartográfica 1:50.000, com a ressalva de que a 1:25.000 não cobre Ijuí e de que 20 m não descrevem o desnível fino do sítio. CAR, SIGEF, MapBiomas, Embrapa GeoInfo, Copernicus Browser, outorga da SEMA-RS / SIOUT e Emater para microaçude. O plano de cenários já citava APP e outorga; o relatório traz os portais e a frase de que a maquete não substitui licença nem georreferenciamento oficial (seção 3.5).

**WebODM separado do OpenDroneMap em 2026 (seção 3.2).** Instaladores em webodm.org. O plano de vistas ainda fala em OpenDroneMap e Potree. O relatório descreve ortofoto, modelo de relevo e malha como entrada depois levada ao QGIS e ao forge3d, e lembra RBAC 100 / SARPAS com a marca “(Confirme as regras atuais antes de voar)”.

**Limite da placa AMD (seção 3.2).** O relatório afasta Postshot (NVIDIA), RealityScan 2.2 (AMD só de gerações novas) e LichtFeld (incerto, aparentemente NVIDIA). O plano de vistas ainda cita Postshot e Polycam como geradores de splat. Brush e SuperSplat são apresentados como caminho gratuito compatível com AMD, com a frase “não testei no seu PC”.

**forge3d no X e áreas sem dado (seção 3.3 e seção 4).** O relatório atribui ao autor, em 30/09/2026, que basta um adaptador WebGPU e o teste `forge3d.device_probe()`, e cita a versão 1.39 com áreas sem dado e exportação OBJ/STL. A pesquisa da madrugada tinha deixado o X por ler (403, sem CLI `grok`). A seção 4 deste markdown afirma ter conferido posts via fxtwitter. Esta análise não reabriu o X.

**Conectores e uma ordem sugerida (seções 3.6, 5 e 6).** QGIS MCP (nkarasiak), dois Blender MCP com aviso de que executam código, Mapbox MCP, Playwright MCP, skill “maquete-sitio-araca” e git local. A seção 5 ordena git e JSON, depois Earth/QGIS/forge3d, depois drone, depois Blender e `cenarios.py`, depois site 3D. A seção 6 cola um pedido pronto para o Cursor instalar e georreferenciar. Essa ordem empurra mapa-base e instalação. Esta nota não a adota.

**Apoio externo ao que `cenarios.py` já calcula (seção 3.4).** SunCalc, Global Solar Atlas, PVGIS (cobertura do Brasil marcada como incerta), INMET e ANA HidroWeb. O script do sítio já posiciona o sol; o plano de cenários já pede para não recalcular a elevação à mão em paralelo à função do script.

---

## Cada ferramenta, numa linha

“Acrescenta” significa entrada, vista ou autoria ao lado do `sitio_forge3d.py`. “Substitui o viewer” significa outro lugar para olhar o sítio, sem apagar o cálculo do script. Nenhuma linha abaixo é uma escolha.

| Ferramenta (seção) | No Sítio Araçá | Plano | Perante o forge3d | Decisão que continuaria aberta se entrasse em uso |
|---|---|---|---|---|
| Google Earth Pro, KML (3.1) | Desenha limite, açude, casa, estrada e mata com coordenada e área | Precisão e detalhe | Acrescenta arquivo de entrada | Mapa-base |
| QGIS, Georreferenciador, QuickMapServices, Profile Tool (3.1) | Amarra a foto, mede em metros, perfil do terreno, camadas oficiais | Precisão e detalhe; o perfil também Desnível e visual | Acrescenta | Mapa-base |
| Qgis2threejs (3.1 e 3.3) | Página 3D no navegador a partir do QGIS | Vistas e navegação | Acrescenta um viewer | Órbita, caminhada ou câmera fixa |
| IEDE-RS, curvas de 20 m (3.1) | Contexto de altitude em Ijuí; o próprio texto diz que não resolve o desnível fino | Desnível e visual | Acrescenta contexto | Método de captura, se essas curvas fossem tratadas como o relevo do sítio |
| Esri Wayback (3.1) | Imagens antigas, inclusive a data-marco de 22/07/2008 | Precisão e detalhe; Cenários comparáveis | Acrescenta | Nenhuma das quatro, para uma consulta; mapa-base, se a imagem antiga virasse a base |
| OpenTopography / Topodata (3.1) | Relevo de satélite do entorno, pixel cerca de 30 m | Desnível e visual | Acrescenta contexto | Método de captura, se virasse o relevo do sítio |
| BDGEx (3.1) | Carta 1:50.000; o relatório marca o site como incerto | Precisão e detalhe | Acrescenta, se o site abrir | Mapa-base |
| WebODM (3.2) | Ortofoto, relevo e malha a partir de fotos de drone | Precisão e detalhe; Desnível e visual | Acrescenta dados que o script poderia ler | Método de captura |
| Brush (3.2) | 3D com cara de foto a partir de fotos, citado como compatível com AMD | Desnível e visual; Vistas e navegação | Acrescenta outro tipo de modelo | Método de captura e o modo de câmera, se o passeio nesse modelo for a vista |
| SuperSplat (3.2) | Ver, recortar e publicar esse 3D no navegador | Vistas e navegação | Acrescenta um viewer | Órbita, caminhada ou câmera fixa |
| Pannellum ou Marzipano (3.2) | Tour local de fotos 360° | Vistas e navegação | Acrescenta | Órbita, caminhada ou câmera fixa |
| Mapillary (3.2) | O relatório avisa que as fotos ficam públicas | Vistas e navegação | Acrescenta publicação | A decisão de publicar, que o plano de vistas já separa do passeio local |
| Postshot, RealityScan, LichtFeld (3.2) | O relatório diz que não cabem na RX 580, ou marca incerteza | Vistas e navegação | Não entram no lugar do script por esse limite de hardware afirmado | Continua aberta a escolha de câmera entre os caminhos que o relatório considera possíveis |
| Polycam (3.2) | Escaneia cômodo ou construção, não o sítio inteiro | Desnível e visual | Acrescenta, na escala da Maquete 3D | Qual obra, se o objeto for uma construção nova |
| GPS RTK, IBGE-PPP ou topógrafo (3.2) | Pontos de controle e posição oficial | Precisão e detalhe | Acrescenta medição | Método de captura |
| forge3d, inclusive `device_probe` e a janela de órbita (3.3) | É o motor que o script já chama na hora do JPEG | Vistas e navegação; Desnível e visual | É o próprio | Abrir a janela de órbita depende de órbita, caminhada ou câmera fixa |
| Blender e BlenderGIS (3.3 e 3.4) | Terreno, ortofoto, árvores, casas, sol e vídeo | Desnível e visual; Cenários comparáveis | Acrescenta autoria de malha | Qual obra entra primeiro, quando o uso for modelar uma obra |
| three.js, Cesium ou Potree (3.3) | Site 3D com camadas e passeio; a seção 5 chama isso de fase 4 | Vistas e navegação | Substitui o viewer, se passar a ser o lugar de olhar o sítio | Órbita, caminhada ou câmera fixa; Cesium ainda pede mapa já em coordenada geográfica |
| SketchUp Free ou Sweet Home 3D (3.4) | Desenho de casa, com exportação OBJ/DAE | Cenários comparáveis | Acrescenta | Qual obra entra primeiro |
| FreeCAD e Bonsai (3.4) | BIM em IFC, o formato que o relatório associa à Ficha da sala | Cenários comparáveis | Acrescenta | Qual obra entra primeiro, e só no caso em que a obra vira projeto técnico |
| SunCalc, atlas solar, PVGIS, INMET, ANA (3.4) | Sol, chuva e vazão ao lado dos números do `cenarios.py` | Cenários comparáveis | Acrescenta série externa; o sol do script já existe | Qual obra, quando o dado for outorga ou açude |
| CAR (3.5) | Limite declarado, APP, Reserva Legal, vegetação | Precisão e detalhe; Cenários comparáveis | Acrescenta | Mapa-base, se o polígono do CAR for o limite usado |
| SIGEF (3.5) | Perímetro certificado, se o imóvel tiver certificação | Precisão e detalhe | Acrescenta | Mapa-base, no mesmo sentido |
| MapBiomas (3.5) | Uso da terra desde 1985, pixel de 30 m | Precisão e detalhe | Acrescenta história | Nenhuma das quatro para uma consulta |
| Embrapa GeoInfo, Copernicus Browser, outorga, Emater (3.5) | Solo, imagem frequente, água e caminho de microaçude | Cenários comparáveis | Acrescenta | Qual obra entra primeiro, para outorga e Emater |
| QGIS MCP (3.6) | O Cursor comanda o QGIS | Precisão e detalhe; Desnível e visual | Acrescenta operação | Mapa-base, no fluxo que a seção 6 descreve |
| Blender MCP (3.6) | O Cursor monta malha no Blender; o relatório avisa que o conector executa código | Cenários comparáveis | Acrescenta | Qual obra entra primeiro, quando houver uma obra para desenhar |
| Mapbox MCP (3.6) | Área e faixa no próprio PC | Precisão e detalhe; Cenários comparáveis | Acrescenta conta que o QGIS também faria | Mapa-base, se a faixa for desenhada no limite real |
| Playwright MCP (3.6) | Abre portais e testa página 3D | Nenhum dos quatro como produto do sítio | Acrescenta automação | Nenhuma |
| Skill “maquete-sitio-araca” e git (3.6 e 3.7) | Receita de coordenadas e histórico local do projeto | Transversal aos quatro | Acrescenta guarda; não desenha o sítio | Nenhuma das quatro; o git não escolhe produto |

---

## Sobreposições e conflitos

**Com o `sitio_forge3d.py` e o `vistas.json`.** O docstring do script diz que o forge3d entra na gravação do JPEG, que a superfície usa só cota “medida” e que as câmeras estão no plano local da planta, em metros. O `vistas.json` confirma três poses fixas (“geral”, “construções”, “geral sem exagero”), sem órbita. O relatório, seção 3.3, descreve também a janela interativa de órbita da biblioteca. Usar essa janela, o Qgis2threejs, o SuperSplat, um tour 360 ou um site em three.js/Cesium são formas diferentes de cumprir o plano de vistas. A seção 5 chama o site 3D de fase final. Conviver com o JPEG atual é acréscimo; tornar um desses o único lugar de ver o sítio substitui o viewer e depende da decisão de câmera, que segue aberta.

KML do Earth, QGIS em SIRGAS 2000 / UTM 22S (EPSG:31982, seção 3.1) e limite de CAR ou SIGEF (seção 3.5) mudam o sistema em que as câmeras estão escritas hoje (“plano local da planta”). Isso cruza a decisão de mapa-base. As poses do `vistas.json` não foram convertidas.

WebODM e GPS (seção 3.2) trocariam a origem das cotas. O script continuaria desenhando. Isso cruza a decisão de método de captura. As curvas de 20 m do IEDE e os DEM de 30 m, no próprio relatório, não substituem essa medição.

Blender, SketchUp e Sweet Home 3D (seção 3.4) desenham a obra fora das caixas paramétricas do script (altura padrão, telhado escalar). OBJ/STL citado na seção 3.3 é uma ponte possível entre os dois. Modelar uma obra cruza “qual obra entra primeiro”.

SunCalc (seção 3.4) e o sol já calculado no script respondem à mesma pergunta de sombra. O plano de cenários já separa a tabela numérica da imagem ilustrativa.

A seção 1.4 e o código atual concordam num conflito com os stills antigos: relevo só com cota medida pode esvaziar a maquete se a planta for quase toda estimada. A opção pedida na seção 6 não foi criada.

**Com a Maquete 3D.** Os dois usam Three.js no sentido largo: a Maquete de fato (`CLAUDE.md`); o sítio, só se alguém seguir a seção 3.3 do relatório. A Maquete guarda layout e hora no `config.js` e regenera o HTML. O sítio guarda pose no `vistas.json` e grava JPEG. Planta ao lado, cena nomeada e foto que manda no contorno são o gesto transferível já escrito no plano de vistas. Arrastar móvel, fov de foto de sala e norte “topo da planta” não descrevem açude nem grade de terreno.

A skill `maquete-3d-de-fotos` (seção 3.6 do relatório) e o Polycam (seção 3.2) ocupam o mesmo nicho: construção vista de perto. Nenhum dos dois lê o relevo do sítio. FreeCAD/Bonsai (seção 3.4) aproximam-se da Ficha da sala em IFC, outro cômodo do projeto arquitetônico, não do script de terreno.

O plugin Third Bridge e o modelo BridgeTower não entram nessa sobreposição.

---

## Decisões que seguem adiadas

Nenhuma das quatro foi fechada por esta leitura.

1. **Método de captura.** Drone e WebODM, GPS ou topógrafo, desenho no Earth, curvas do IEDE só como contexto e DEM de satélite continuam alternativas nomeadas no relatório (seções 3.1 e 3.2). Esta nota não indica qual medir primeiro.
2. **Mapa-base.** `imagem-base.jpg` no plano local, KML, foto georreferenciada no QGIS, ortofoto, CAR e SIGEF continuam fontes possíveis (seções 1.1, 3.1 e 3.5). O `vistas.json` permanece no plano local da planta.
3. **Órbita, caminhada ou câmera fixa.** O disco hoje tem câmera fixa em três poses. Viewer do forge3d, Qgis2threejs, SuperSplat, tour 360, Maquete 3D e site three.js/Cesium são modos citados (seções 3.2 e 3.3 e o plano de vistas). Esta nota não escolhe o modo.
4. **Qual obra entra primeiro.** Açude, casa, galpão ou outra peça seguem em aberto. Blender, SketchUp, Sweet Home 3D, Emater e outorga (seções 3.4 e 3.5) só ganham objeto depois dessa escolha.

Ficam também fora desta nota, porque o relatório as propõe e o pedido foi postergar escolha de produto: instalar QGIS, Blender ou forge3d; criar a skill; colocar a pasta no git; executar o texto da seção 6; tratar as curvas de 20 m ou o DEM de 30 m como relevo do sítio.

Pendência prática que não é uma dessas quatro decisões: o JSON “Dados completos” da planta ainda não está na pasta do projeto (seção 1.1).
