# Sítio Araçá (Ijuí/RS): o que existe hoje e as ferramentas para deixar a maquete fiel ao sítio real

*Pesquisa feita em 1º de outubro de 2026 pelo Grok Bot, a pedido do Roger.*
*Li a pasta do projeto e as conversas do Cursor sem alterar nada no computador.*

---

## Resumo em 1 minuto

- **O que é o projeto:** uma **maquete digital 3D do Sítio Araçá**, montada a partir de imagens de satélite do Google Earth e de uma "planta" desenhada noutra ferramenta. Nela aparecem açudes, casas, galpões, mata, pomar e árvores. Um programa em Python, o `sitio_forge3d.py`, transforma essa planta em imagens 3D vistas de cima, em ângulo.
- **O que o Grok fez ontem à noite:** trabalhou no Cursor das 00:15 às 01:23 (horário de Brasília, 1º/10) com o modelo **grok-4.7**. Usou 8 "ajudantes" (subagentes) e entregou:
  - 6 notas de pesquisa e 1 relatório com 4 planos;
  - uma reescrita do programa principal, mais 2 programas novos (cálculo de cenários e um teste);
  - 3 imagens de demonstração (mockups) e 1 painel visual (canvas).
  - **Ficou faltando:** nenhum dado real do sítio foi processado, nenhuma imagem 3D nova foi gerada e a busca no X não funcionou.
- **O maior problema hoje:** o arquivo de dados da planta (o JSON "Dados completos") **não está no computador**. Sem ele, os programas não têm de onde tirar o sítio.
- **As melhores próximas ferramentas** (tudo grátis):
  1. Google Earth Pro para desenhar o limite e salvar o arquivo agora;
  2. **QGIS**, com o conector **QGIS MCP** para o Cursor comandar o QGIS;
  3. dados oficiais: CAR, SIGEF e curvas de nível do IEDE-RS;
  4. **voo de drone + WebODM**, que é o que mais aumenta a fidelidade;
  5. **Brush e SuperSplat**, para um 3D com cara de foto;
  6. **Blender + BlenderGIS + Blender MCP**, para desenhar as obras futuras.
- **Alerta:** o **Google Earth Pro para computador deixa de ser baixável em 25/06/2027**. O que já está instalado continua funcionando, mas convém salvar os desenhos em KML desde já.

---

## 1) O que é o projeto

### 1.1 Onde fica e o que tem na pasta

A pasta é **`C:\Users\User\Documents\Projeto Sítio Araçá`**. Encontrei também os históricos do Cursor ligados a ela, em `C:\Users\User\.cursor\projects\c-Users-User-Documents-Projeto-S-tio-Ara`.

**Arquivos que já existiam antes de ontem**

| Arquivo | O que é | O que mostra |
|---|---|---|
| `1.pdf` (27/09/2026) | Impressão do **Google Earth Pro** (imagem Airbus 2026), escala de 40 m | Vista de perto da sede: casas e galpões, 2 a 3 açudes, estufa ou canteiros, pomar em fileiras, estrada de chão ao sul e uma linha vermelha de limite. A legenda é a padrão do Google Earth ("Mapa sem título", um ponto chamado "FLORICULTURA Espaço das Plantas" e "Medida do caminho"). |
| `limites.pdf` (27/09/2026) | Outra impressão do Google Earth Pro, escala de 100 m | Vista mais ampla, com um **polígono vermelho irregular**, que deve ser o limite do sítio, além de estrada a leste e manchas de mata. **Atenção:** é só uma imagem. Não contém coordenadas nem a área em hectares. |
| `files.zip` (01/10, 00:04) | Pacote baixado de outra ferramenta (provavelmente outra IA na web; **não confirmado**) | Traz o programa original `sitio_forge3d.py` (196 linhas), a foto de satélite vista de cima `imagem-base.jpg` (1170×2106 pixels, com uns 5 ou 6 açudes, mata, lavoura, galpões e pomar) e duas imagens 3D prontas. |
| `files/sitio-araca-forge3d-geral.jpg` e `...-construcoes.jpg` | As duas imagens 3D ("renders") | Maquete vista em ângulo: árvores como "bolhas" verdes, telhados em bloco e a faixa *"Sítio Araçá, Ijuí (RS). Render com forge3d. Relevo e alturas ainda estimados."* |

**Como o programa original funciona.** Ele lê um arquivo de dados exportado de uma **"planta"**, pelo menu *"Mais > Exportar e importar > Dados completos"*. Esse arquivo traz:

- pontos de altura (cotas), cada um marcado como "medida" ou "estimada";
- os itens do sítio: açude, construção, mata, pomar e árvore;
- escala, direção do norte e tamanho da imagem.

Com isso o programa monta o relevo e os objetos e gera as imagens. Ele usa a biblioteca **forge3d**, que desenha terreno em 3D pela placa de vídeo.

> **Ponto crítico:** o arquivo "Dados completos" (JSON) e a própria "planta" **não estão no computador**. Procurei em Documentos, Área de Trabalho, Downloads e nas pastas de IAs, sem resultado. Também não estão instalados no PC o forge3d e o OpenCV, que o programa exige. Ou seja, as duas imagens 3D foram geradas **fora do seu computador**, provavelmente na mesma ferramenta onde a planta foi desenhada. Preciso que você me diga qual é essa ferramenta.

### 1.2 As conversas do Cursor

Para essa pasta existe **uma conversa principal**, chamada "Project improvement suggestions", e **8 subconversas** (os ajudantes que ela disparou). Os dados técnicos:

- **Modelo:** **grok-4.7**, em modo *Max* e raciocínio "alto", com permissão para agir sem pedir aprovação.
- **Quando:** de **01/10/2026, 00:15 às 01:23** (horário de Brasília). É a noite de 30/09 para 01/10, que você chamou de "ontem".
- **Seu pedido, em resumo:** avaliar e sugerir melhorias em 7 pontos:
  1. precisão;
  2. detalhamento;
  3. visual;
  4. desnível (relevo);
  5. edição e visualização (*point view* / *street view*);
  6. navegação;
  7. projetos e simulações.

  Você também pediu para disparar vários agentes, consolidar tudo em planos e relatórios, executar o que não dependesse de decisão sua, montar mockups, aprender com projetos paralelos (você citou o "bridge-game") e pesquisar a fundo, inclusive no X.

### 1.3 O que o Grok fez, passo a passo

1. **Disparou 8 ajudantes**, todos com o grok-4.7: auditoria do estado atual; precisão e detalhamento; visual e desnível; vistas e navegação; projetos e simulações; referências e projetos paralelos; redação dos planos; execução e mockups.
2. **Escreveu 6 notas de pesquisa** (pasta `research_notes\Melhorias do Sítio Araçá\`) e **um relatório** (`reports\Melhorias do Sítio Araçá.md`) com **4 planos**:
   - **Precisão e detalhe.** Fala das normas do INCRA para georreferenciamento (erro máximo de 0,50 m, 3,00 m ou 7,50 m, conforme o tipo de limite). Diz que os modelos de relevo gratuitos de satélite (SRTM, Copernicus, Topodata), com pixel de cerca de 30 m, **são grosseiros demais** para um sítio. A conclusão é que o certo é medir no local: drone ou GPS de precisão.
   - **Desnível e visual.** Propõe não exagerar a altura sem avisar, gerar sempre uma versão sem exagero e mostrar o que é medido e o que é estimado.
   - **Vistas e navegação.** Propõe um arquivo de câmeras (`vistas.json`) com vistas "geral", "construções" e "geral sem exagero", e no futuro um passeio em 3D.
   - **Cenários comparáveis.** Propõe simular obras (por exemplo, um açude novo) calculando área alagada, volume, corte e aterro, caminho da água da chuva e sombra. Cita regras ambientais: APP de 30 m ou 50 m (Lei 12.651/2012), Reserva Legal de 20% e outorga de água da SEMA-RS.
3. **Mexeu no código, sem cópia de segurança organizada:**
   - **Reescreveu `files\sitio_forge3d.py`**, que passou de 196 para 700 linhas. A versão original só existe agora dentro do `files.zip`.
   - A nova versão **só usa no relevo os pontos marcados como "medida"**. Os pontos "estimados" viram apenas anotação, e fora da área com pontos medidos o terreno fica vazio. Ela também lê as vistas do `vistas.json` e desenha uma faixa com legenda e o norte.
   - Criou **`cenarios.py`** (cálculos de área alagada, volume, corte e aterro, caminho da água e sombra) e **`test_fixture_cenarios.py`**, um teste com dados inventados que passou.
   - Criou `vistas.json` e `versoes-importadas.json`. Este último registra que o PC tem numpy e pillow, mas **não tem forge3d nem OpenCV**.
4. **Gerou 3 mockups** (`mockups\mockup-geral-faixa.png`, `mockup-vistas.png`, `mockup-cenarios.png`) e um painel visual no Cursor (`planos-sitio-araca.canvas.tsx`). São **apenas desenhos de como ficaria**: todos dizem "sem JSON" e não têm nenhum número real do sítio.
5. **O que não conseguiu:**
   - não achou o JSON da planta;
   - não gerou nenhuma imagem 3D nova;
   - não leu o X (o acesso foi bloqueado);
   - não achou o projeto "bridge-game" (ele também não existe no PC).

### 1.4 Situação atual e riscos

- **Risco 1, que pode surpreender:** as imagens originais dizem "relevo e alturas **ainda estimados**". Se a sua planta tiver só ou quase só pontos "estimados", o **novo** programa vai gerar um **terreno vazio ou quase vazio**. A ideia do Grok é boa (não fingir precisão), mas na prática pode "quebrar" a maquete. Vale testar com o JSON real e, se for o caso, ter uma opção para usar as estimativas **marcando-as como estimadas**.
- **Risco 2:** o projeto **não tem controle de versões (git)**. O original só sobreviveu porque estava no zip.
- **Risco 3:** os relatórios são **muito técnicos e densos**. Na prática, eles se resumem a 4 decisões que dependem de você:
  - como medir o terreno (drone, GPS ou topógrafo);
  - qual mapa usar de base;
  - como quer navegar (girar em volta, caminhar ou editar);
  - qual obra simular primeiro.
- **Seu computador:**
  - Windows 11, Ryzen 5, 24 GB de RAM e **placa de vídeo AMD Radeon RX 580**. Não é NVIDIA, e isso **elimina algumas ferramentas** que exigem NVIDIA (ver a seção 3);
  - cerca de 655 GB livres;
  - já instalados: Python 3.14, Node 24, Git e **Google Earth Pro 7.3.7**;
  - **não instalados:** QGIS e Blender.
- **Projeto parecido que você já tem:** `Documentos\Projeto arquitetônico\Maquete 3D`, uma maquete 3D de um cômodo feita a partir de fotos, com a habilidade (skill) "maquete-3d-de-fotos". Essa experiência pode ser reaproveitada para as construções do sítio.

---

## 2) Objetivo e lacunas

**Objetivo (nas suas palavras):** ser o mais fiel possível ao sítio real e permitir visualizar os projetos futuros.

**O que falta para chegar lá:**

| Lacuna | Por que importa | Como resolver (seção 3) |
|---|---|---|
| **Sem o JSON da planta** | Os programas não têm o que desenhar | Achar ou exportar de novo na ferramenta da planta |
| **Sem coordenadas reais**: os PDFs são só imagem | Sem elas, nada "encaixa" no mapa, não dá para medir área nem usar dados oficiais | Desenhar o limite no Google Earth Pro e salvar em KML; georreferenciar a `imagem-base.jpg` no QGIS |
| **Relevo estimado**, sem alturas medidas | O desnível, a água e os açudes dependem disso | Curto prazo: curvas do IEDE-RS (só contexto). Para valer: **drone + WebODM** ou GPS RTK / topógrafo |
| **Construções e árvores genéricas** | "Bolhas" e caixas não parecem o sítio | Fotos no chão e de drone, *Gaussian splatting* (3D com cara de foto) e modelos no Blender |
| **Dados oficiais não consultados** (CAR, SIGEF) | Dão o limite "oficial", APP e Reserva Legal | Consultar com o CPF ou gov.br do proprietário |
| **Sem ferramenta de projeto** para obras futuras | Visualizar a casa, o galpão ou o açude novo | Blender (+ conector MCP), SketchUp Free ou Sweet Home 3D |
| **Sem versionamento** | Risco de perder trabalho | Git local, com um comando |
| **Sem navegação** (só fotos fixas) | Você quer "andar" pelo sítio | Visualizador forge3d, Qgis2threejs, SuperSplat ou Cesium |

---

## 3) Ferramentas recomendadas

**Como ler as fichas:**

- **Prioridade:** 🟢 **Essencial** (fazer agora), 🟡 **Desejável** (próximos meses), ⚪ **Depois**.
- **Dificuldade:** Fácil / Média / Difícil, pensando em quem não programa e com a ajuda do Cursor.
- **Local?** indica se roda no seu computador ou na internet.
- Todos os links foram abertos e conferidos em 01/10/2026. Onde há dúvida, está escrito **(incerto)**.

### 3.1 Dados do terreno e mapas

**🟢 Google Earth Pro (já instalado)**
- **O que é:** o programa de mapas do Google que você já usou para fazer os PDFs.
- **Por que serve:** é o jeito mais rápido de **desenhar o limite do sítio, os açudes, as casas e as estradas com coordenadas reais**. Mostra a área em hectares e a altitude e tem imagens antigas (histórico). Salvando como **KML**, qualquer outra ferramenta abre o arquivo.
- **Custo:** grátis. **Dificuldade:** fácil. **Local?** Sim.
- **Atenção:** o Google anunciou que o **Google Earth Pro para computador não poderá mais ser baixado a partir de 25/06/2027**. O que já está instalado continua funcionando. **Não desinstale**, e salve tudo em KML.
- **Links:**
  - versões: https://www.google.com/earth/about/versions/
  - medir distância e área: https://support.google.com/earth/answer/148134
  - salvar e abrir KML: https://support.google.com/earth/answer/148150
  - notícia do encerramento: https://tecnoblog.net/noticias/baixe-enquanto-da-google-earth-pro-para-desktop-sera-descontinuado
- **Como o Cursor usa:** não há conector. Você desenha e salva o `.kml` na pasta do projeto, e o Cursor lê e converte o arquivo para os outros programas.

**🟢 QGIS (programa de mapas profissional, livre)**
- **O que é:** o principal programa gratuito de mapas e geografia do mundo.
- **Por que serve:** é o "centro" do projeto fiel. Com ele dá para:
  - abrir o KML do limite;
  - **georreferenciar a `imagem-base.jpg`** (amarrar a foto às coordenadas reais);
  - carregar CAR, SIGEF e curvas de nível;
  - medir áreas e distâncias de verdade;
  - fazer perfis do terreno;
  - exportar tudo para o 3D.
- **Custo:** grátis. **Dificuldade:** média (com o conector abaixo, fica bem mais fácil). **Local?** Sim, roda bem no seu PC.
- **Link:** https://qgis.org/download/
- **Sistema de coordenadas recomendado para Ijuí:** **SIRGAS 2000 / UTM zona 22S (EPSG:31982)**, https://epsg.io/31982. É o padrão brasileiro e mede em metros.
- **Plugins (complementos) úteis:**
  - **Georreferenciador** (já vem junto): https://docs.qgis.org/latest/en/docs/user_manual/working_with_raster/georeferencer.html
  - **QuickMapServices** (mapas de fundo, satélite): https://plugins.qgis.org/plugins/quick_map_services/
  - **Profile Tool** (perfil do terreno, ou seja, o desnível ao longo de uma linha): https://plugins.qgis.org/plugins/profiletool/
  - **Qgis2threejs** (gera uma **maquete 3D que abre no navegador**): https://plugins.qgis.org/plugins/Qgis2threejs/
- **Como o Cursor usa:** pelo **QGIS MCP** (seção 3.6): o Cursor passa a "comandar" o QGIS por você.

**🟢 IEDE-RS (dados oficiais do Rio Grande do Sul): curvas de nível e pontos de altitude**
- **O que é:** o portal de dados geográficos do governo do RS.
- **Por que serve:** tem a **Base Cartográfica 1:50.000**, com **curvas de nível a cada 20 m** e **pontos de altitude**, e ela **cobre Ijuí**. Conferi numa área de cerca de 4 km ao redor de Ijuí: curvas de 260 a 380 m e pontos cotados de 376 e 386 m.
- **Limite importante:** curvas a cada 20 m servem para **contexto** (a altitude geral e para onde o terreno cai), **não** para o desnível fino dentro do sítio. A base mais detalhada (1:25.000) **não cobre Ijuí**, só a região de Porto Alegre.
- **Custo:** grátis. **Dificuldade:** média (abre direto no QGIS). **Local?** Os dados vêm da internet e são usados no PC.
- **Links:**
  - portal: https://iede.rs.gov.br/
  - dados geoespaciais da SEMA: https://www.sema.rs.gov.br/si-dados-geoespaciais
- **Como o Cursor usa:** pelo QGIS MCP, ou com um pequeno programa que baixa as curvas do serviço `BASE50` do IEDE.

**🟡 Esri World Imagery Wayback (fotos de satélite antigas)**
- **O que é:** um arquivo com várias datas de imagens de satélite.
- **Por que serve:** mostra como o sítio era em anos anteriores (açudes, mata). Isso ajuda a conferir a situação em **22/07/2008**, a data-marco do Código Florestal para APP e Reserva Legal.
- **Custo:** grátis. **Dificuldade:** fácil. **Local?** No navegador.
- **Link:** https://livingatlas.arcgis.com/wayback/

**🟡 Modelos de relevo de satélite (OpenTopography, Topodata/INPE)**
- **O que é:** mapas de altitude de todo o planeta, com pixel de cerca de 30 m.
- **Por que serve:** só para o **entorno** (a paisagem ao redor, horizonte e morros). Para o sítio são grosseiros demais, e o Grok concluiu o mesmo.
- **Custo:** grátis. O OpenTopography exige uma chave gratuita.
- **Dificuldade:** média. **Local?** Download e uso no PC.
- **Links:**
  - OpenTopography (API): https://portal.opentopography.org/apidocs/
  - chave gratuita: https://www.opentopography.org/blog/introducing-api-keys-access-opentopography-global-datasets
  - Topodata/INPE: https://data.inpe.br/dados/topodata/
- **Como o Cursor usa:** por API ou script; o BlenderGIS também baixa esses dados direto.

**⚪ Folhas topográficas do Exército (BDGEx)** **(incerto)**
- **O que é:** cartas oficiais 1:50.000 da DSG/Exército. A folha de Ijuí não está no servidor do IBGE (conferi), então a fonte provável é esta.
- **Link:** https://geoportal.eb.mil.br/portal/index.php/bdgex/acesso-ao-bdgex. Achei pela busca, mas o site não abriu no meu teste; tente pelo navegador.

### 3.2 Fotos e drone: o que mais aumenta a fidelidade

**🟡 (o mais importante dos "desejáveis") Voo de drone + WebODM**
- **O que é:** com um drone comum, você tira centenas de fotos do sítio de cima. O **WebODM** junta essas fotos e gera:
  - uma **ortofoto**, que é uma foto aérea do sítio inteiro, nítida e em escala, com detalhe de poucos centímetros;
  - um **modelo de relevo** detalhado;
  - uma **nuvem de pontos e um modelo 3D com textura**.
- **Por que serve:** é **o passo que mais aproxima a maquete do sítio real**. Resolve ao mesmo tempo o relevo (desnível) e o visual (árvores e telhados reais).
- **Custo:** o WebODM é **grátis e livre**. O drone pode ser seu, emprestado ou contratado de um piloto da região.
- **Dificuldade:** média (o voo pode ser automático, em grade, por aplicativo). **Local?** Sim. Roda no seu PC com 24 GB de RAM (a documentação pede 4 GB no mínimo e 16 GB no ideal).
- **Atenção à confusão de nomes:** em 2026 o **WebODM se separou do OpenDroneMap**. Os instaladores oficiais atualizados e gratuitos estão em webodm.org.
- **Links:**
  - download: https://webodm.org/download
  - comunicado da separação: https://webodm.org/blog/announcement/
  - documentação: https://docs.webodm.org/installation/
  - código: https://github.com/WebODM/WebODM
  - motor ODM: https://docs.opendronemap.org/
- **Precisão em escala real:** sem pontos de controle, o modelo fica com **formato e desnível relativos bons**, mas a posição absoluta pode errar alguns metros. Para cravar a posição, veja o GPS RTK (⚪, abaixo).
- **Regras de voo:** em junho de 2026 o **RBAC 100** substituiu o antigo RBAC-E 94 (Resolução ANAC nº 805, de 15/06/2026: https://pergamum.anac.gov.br/pergamum/vinculos/RA2026-0805.pdf). Pelo que encontrei, drones com mais de 250 g precisam de cadastro na ANAC (SISANT), e o voo pode exigir pedido no **SARPAS** do DECEA (https://servicos.decea.mil.br/sarpas/). **(Confirme as regras atuais antes de voar; não conferi todos os detalhes.)**
- **Como o Cursor usa:** o Cursor pode montar o projeto de voo, organizar as fotos e, depois do processamento, **levar a ortofoto e o relevo para o QGIS e o forge3d** (o programa atual aceita imagem e relevo).

**🟡 Brush: "Gaussian splatting" (3D com cara de foto), grátis e compatível com a sua placa AMD**
- **O que é:** técnica nova que transforma fotos ou vídeo em um **3D fotorrealista** em que dá para "passear".
- **Por que serve:** ótimo para a **sede, as casas, os galpões e a floricultura**, onde fidelidade visual importa. O Brush é **gratuito, livre e funciona em placas AMD** e no Windows, então roda na sua RX 580 (**não testei no seu PC**).
- **Custo:** grátis. **Dificuldade:** média para difícil (precisa preparar as fotos antes, no formato COLMAP). **Local?** Sim.
- **Links:**
  - código: https://github.com/ArthurBrussee/brush
  - demonstração no navegador: https://arthurbrussee.github.io/brush-demo

**🟡 SuperSplat: ver e editar o 3D fotorrealista no navegador**
- **O que é:** editor gratuito e livre (licença MIT) para limpar, recortar e publicar esses modelos 3D.
- **Por que serve:** permite "andar" pelo sítio no celular ou no PC e **compartilhar com a família** por um link.
- **Custo:** grátis. **Dificuldade:** fácil. **Local?** No navegador.
- **Links:** https://superspl.at/editor e https://github.com/playcanvas/supersplat

**🟡 Tour em fotos 360° (Pannellum ou Marzipano)**
- **O que é:** visualizadores gratuitos de fotos 360°, ou seja, o seu próprio "Street View" do sítio, sem publicar nada.
- **Por que serve:** atende o pedido de *point view / street view*. Com uma câmera 360 ou o celular, dá para tirar fotos em pontos marcados no mapa e navegar entre elas.
- **Custo:** grátis. **Dificuldade:** fácil para média. **Local?** Sim, num arquivo no PC.
- **Links:** https://pannellum.org/ e https://www.marzipano.net/
- **Observação:** o **Mapillary** (https://www.mapillary.com/) publica as fotos abertamente para todos. Só use se quiser tornar as fotos públicas.

**Não recomendo para o seu PC:**
- **Postshot** (https://www.jawset.com/shop/pricing/): exige placa **NVIDIA**.
- **RealityScan** (https://www.realityscan.com/download): a versão 2.2 só aceita AMD das gerações novas (RDNA3/RDNA4); a sua RX 580 é mais antiga.
- **LichtFeld Studio** (https://lichtfeld.io/): **(incerto)**, parece exigir NVIDIA.
- **Polycam** (https://poly.cam/) é um aplicativo de celular com plano grátis limitado (o pago custa cerca de US$ 150/ano). Serve para escanear um cômodo ou uma construção, não o sítio inteiro.

**⚪ GPS de precisão (RTK) + IBGE-PPP, ou topógrafo**
- **O que é:** receptor GPS que mede posição e altura com erro de centímetros. O **IBGE-PPP** é um serviço gratuito do IBGE que corrige as medidas no sistema oficial SIRGAS 2000.
- **Por que serve:** com uns 5 a 10 **pontos de controle** marcados no chão antes do voo, o modelo do drone fica **na posição exata**. É também o caminho para um levantamento oficial, se um dia precisar.
- **Custo:** o receptor é caro. Um exemplo é o Emlid Reach RX (https://emlid.com/reachrx/), que **já foi descontinuado**; a própria página indica a geração nova. Muitas vezes **compensa contratar um topógrafo ou agrimensor** da região por um dia.
- **Link do IBGE-PPP:** https://www.ibge.gov.br/geociencias/informacoes-sobre-posicionamento-geodesico/servicos-para-posicionamento-geodesico/16334-servico-online-para-pos-processamento-de-dados-gnss-ibge-ppp.html

### 3.3 Modelagem 3D e visualização

**🟢 forge3d (a biblioteca que o projeto já usa)**
- **O que é:** biblioteca em Python que desenha terreno 3D pela placa de vídeo. Tem também uma janela interativa para **girar a câmera em volta**, o modo "órbita".
- **Por que serve:** é o motor atual do projeto. A versão nova (1.39/1.40) trouxe **áreas "sem dados" reais**, combinando com a ideia do Grok de não inventar relevo, e exporta modelos 3D (OBJ/STL).
- **Na sua placa AMD:** o autor explicou no X (30/09/2026) que **não precisa de placa especial**, basta um adaptador WebGPU funcionando, e que o comando `forge3d.device_probe()` testa isso. **Ainda não foi testado no seu PC.**
- **Custo:** grátis. **Dificuldade:** média (o Cursor faz por você). **Local?** Sim.
- **Links:**
  - código: https://github.com/milos-agathon/forge3d
  - instalação: https://pypi.org/project/forge3d/
  - documentação: https://milos-agathon.github.io/forge3d/
- **Como o Cursor usa:** instala com `pip install forge3d`, roda `device_probe()` e depois o `sitio_forge3d.py`.

**🟡 Blender + BlenderGIS**
- **O que é:** o **Blender** é o programa 3D gratuito mais usado no mundo. O **BlenderGIS** é um complemento que importa para dentro dele mapas, relevo, limites e até prédios do OpenStreetMap.
- **Por que serve:** é onde a maquete pode ficar **bonita e detalhada**: árvores reais, casas com telhado certo, luz do sol na hora e no dia que você escolher, vídeos de sobrevoo. E é **ótimo para os projetos futuros** (seção 3.4).
- **Custo:** grátis. **Dificuldade:** difícil sozinho, média com o Blender MCP. **Local?** Sim (sua placa roda o Blender; os efeitos mais pesados ficam mais lentos).
- **Links:**
  - Blender: https://www.blender.org/download/
  - versão 5.2 LTS: https://www.blender.org/download/releases/5-2/
  - BlenderGIS: https://github.com/domlysz/BlenderGIS
- **Modelos prontos e gratuitos:** árvores e objetos em https://polyhaven.com/models; árvores geradas por código em https://github.com/dgreenheck/ez-tree

**🟡 Qgis2threejs (maquete 3D no navegador, direto do QGIS)**
- Gera, a partir do QGIS, uma página com o terreno, a foto e os desenhos em 3D, que dá para **girar e compartilhar**. É o caminho mais curto até uma "navegação" simples.
- **Link:** https://plugins.qgis.org/plugins/Qgis2threejs/

**⚪ Visualizador web próprio (three.js, Cesium, Potree)**
- **O que é:** bibliotecas para montar um site 3D próprio do sítio, com camadas que ligam e desligam ("hoje" e "com o açude novo"), passeio a pé e medição.
- **Por que serve:** seria o "produto final". O **three.js** é o mesmo que a sua *Maquete 3D* do cômodo já usa.
- **Custo:**
  - three.js e Potree: grátis;
  - Cesium ion: grátis para uso pessoal e não comercial, até 5 GB.
- **Dificuldade:** difícil (é trabalho de programação, que o Cursor faria).
- **Links:**
  - https://threejs.org/
  - https://cesium.com/platform/cesiumjs/
  - preços do Cesium: https://cesium.com/platform/cesium-ion/pricing/
  - Potree (nuvens de pontos): https://potree.github.io/
  - para os modelos fotorrealistas: https://github.com/mkkellogg/GaussianSplats3D e https://sparkjs.dev/

### 3.4 Projetos futuros (arquitetura, paisagismo, obras)

**🟡 Blender + Blender MCP (o Cursor desenha no Blender por você)**
- **Por que serve:** você descreve ("um galpão de 10×20 m aqui, telhado de duas águas") e o Cursor monta o modelo dentro da maquete do sítio. Depois é só gerar imagens ou vídeo comparando o "antes" e o "depois".
- Detalhes do conector na seção 3.6.

**🟡 SketchUp Free ou Sweet Home 3D (mais simples para casas)**
- **SketchUp Free:** desenho 3D no navegador, fácil, popular entre arquitetos. Grátis para uso pessoal, com recursos limitados. https://sketchup.trimble.com/en/plans-and-pricing/sketchup-free
- **Sweet Home 3D:** para **plantas de casa e móveis**, muito fácil, grátis e local. https://www.sweethome3d.com/
- **Como o Cursor usa:** não há conector; os modelos exportados (OBJ, DAE) podem ser levados para o Blender ou para o visualizador web.

**⚪ FreeCAD e Bonsai (BIM, projeto técnico)**
- Só se o projeto da casa ou do galpão virar projeto técnico de verdade. São gratuitos e trabalham com o formato IFC, o mesmo do seu arquivo `Ficha da sala`.
- **Links:** https://www.freecad.org/ e https://bonsaibim.org/

**Simulações que o projeto já tem em código** (o `cenarios.py` do Grok)
- Área alagada e volume de um açude, corte e aterro, caminho da água da chuva e sombra.
- **Só vão dar números confiáveis com relevo medido**: drone ou topografia.
- **Ferramentas de apoio:**
  - sol e sombra por data e hora: SunCalc, https://www.suncalc.org/
  - potencial de energia solar: Global Solar Atlas, https://globalsolaratlas.info/, e PVGIS, https://re.jrc.ec.europa.eu/pvg_tools/en/ (cobertura do Brasil **incerta**)
  - chuva e clima: INMET, https://portal.inmet.gov.br/, e séries históricas em https://bdmep.inmet.gov.br/
  - rios e vazões: ANA HidroWeb, https://www.snirh.gov.br/hidroweb/

### 3.5 Dados ambientais e rurais oficiais

**🟢 CAR (Cadastro Ambiental Rural)**
- **O que é:** o cadastro ambiental obrigatório dos imóveis rurais. Tem o **limite do imóvel, APP, Reserva Legal e vegetação** desenhados.
- **Por que serve:** se o sítio já tem CAR, ali está um **limite com coordenadas**, melhor que o PDF. Atenção: o CAR é **declarado pelo próprio dono** e pode ter erros. Um tutorial da SEMA-RS de agosto de 2024 diz que, no RS, a análise ainda não estava prevista.
- **Custo:** grátis. **Dificuldade:** fácil para média. **Local?** Download e uso no QGIS.
- **Links:**
  - https://www.car.gov.br/
  - consulta pública: https://consultapublica.car.gov.br/publico/imoveis/index
  - tutorial da SEMA-RS para baixar o CAR por município: https://sema.rs.gov.br/upload/arquivos/202408/02143526-tutorial-shapes-car-por-municipio.pdf
- **Novidade:** em abril de 2026 foi anunciada uma parceria MGI/SFB/Google para dar ao CAR imagens de 2008 de melhor resolução (post do Serviço Florestal no X, seção 4).

**🟢 SIGEF/INCRA (limite oficial georreferenciado)**
- **O que é:** o sistema do INCRA com os limites **certificados** dos imóveis.
- **Por que serve:** se o sítio for certificado, você baixa **as coordenadas oficiais do perímetro**. É o melhor limite possível.
- **Custo:** grátis (exige conta gov.br nível prata ou ouro). **Dificuldade:** fácil.
- **Links:**
  - consultar parcelas: https://www.gov.br/pt-br/servicos/consultar-parcelas-certificadas
  - baixar as coordenadas: https://www.gov.br/pt-br/servicos/obter-coordenadas-e-baixar-os-arquivos-dos-imoveis-ruras-certificados
  - dados abertos: https://dados.gov.br/dados/conjuntos-dados/acervo-fundiario
- **Observação:** um post no X afirma que o georreferenciamento passou a ser exigido também para imóveis com menos de 25 ha a partir de 20/11/2025. Pelo que sei, a exigência vale quando há mudança na matrícula, como venda ou desmembramento. **(Confirme com o cartório ou um agrimensor.)**

**🟡 MapBiomas (uso da terra desde 1985)**
- Mapas anuais de mata, lavoura, pasto e água, com pixel de 30 m, de 1985 a 2024 (Coleção 10). Bom para contar **a história do sítio** e conferir a mata.
- **Links:** https://brasil.mapbiomas.org/ e https://plataforma.brasil.mapbiomas.org/
- **Grátis, fácil.**

**🟡 Outras fontes oficiais**
- **Embrapa GeoInfo** (solos, aptidão agrícola): https://geoinfo.dados.embrapa.br/
- **Copernicus Browser** (imagens Sentinel-2 grátis a cada poucos dias, para acompanhar a vegetação e a água): https://browser.dataspace.copernicus.eu/
- **Outorga de água (SEMA-RS e SIOUT):** necessária para alguns açudes e poços. https://www.sema.rs.gov.br/outorga-de-uso-da-agua e https://siout.rs.gov.br/
- **Emater/RS:** faz projetos de **microaçudes e cisternas** e encaminha outorga e licença. É o caminho natural antes de construir um açude novo. https://www.rs.gov.br/carta-de-servicos/servicos?servico=1177

> **Importante:** a maquete serve para **visualizar e planejar**. Ela **não substitui** projeto técnico, licença ambiental nem georreferenciamento oficial. Para obras em APP, açudes e barragens, procure a Emater, um engenheiro ou um agrimensor.

### 3.6 Conectores (MCP) e habilidades (skills) para o Cursor

*Um **conector MCP** é uma "tomada" que deixa o Cursor comandar outro programa (QGIS, Blender) por você. Uma **skill** é uma "receita" escrita que ensina o Cursor a fazer uma tarefa sempre do mesmo jeito.*

*Documentação do Cursor:*
- *MCP: https://cursor.com/docs/mcp*
- *skills: https://cursor.com/docs/skills*
- *regras: https://cursor.com/docs/rules*

**🟢 QGIS MCP (nkarasiak)**
- **O que é:** um plugin para o QGIS mais um conector para o Cursor. Tem cerca de 125 comandos: abrir camadas, editar, medir, rodar análises, gerar mapas. Funciona com QGIS 3.28 a 4.x e cita o Cursor como compatível.
- **Por que serve:** você pede em português ("abra o KML do limite, calcule a área em hectares, faça a faixa de 30 m em volta dos açudes") e o Cursor faz no QGIS.
- **Custo:** grátis. **Dificuldade:** média para instalar (o Cursor pode guiar). Exige o programa **uv**: https://docs.astral.sh/uv/
- **Local?** Sim.
- **Links:**
  - https://github.com/nkarasiak/qgis-mcp
  - plugin: https://plugins.qgis.org/plugins/qgis_mcp_plugin/
  - versão antiga e mais simples: https://github.com/jjsantos01/qgis_mcp
- **Configuração no Cursor:** comando `uvx`, com os argumentos `--from https://github.com/nkarasiak/qgis-mcp/archive/refs/heads/main.zip qgis-mcp-server`.

**🟡 Blender MCP (duas opções)**
- **"MCP for Blender" (comunidade):** tem instalador que configura o Cursor sozinho e acesso a modelos gratuitos do Poly Haven. Tem também uma parte **paga opcional** (gerar modelos 3D por IA).
  - https://github.com/ahujasid/blender-mcp (redireciona para "mcp-for-blender")
  - https://www.mcp-for-blender.com/
- **Oficial do Blender Lab:** exige Blender 5.1 ou mais novo. https://www.blender.org/lab/mcp-server/
- **⚠️ Segurança:** os dois executam código dentro do Blender sem proteção. Use só com projetos seus e confira o que o Cursor vai fazer.
- **Custo:** grátis. **Dificuldade:** média. **Local?** Sim.

**🟡 Mapbox MCP**
- **O que é:** conector com ferramentas de geometria que rodam no próprio PC (área, distância, faixas em volta de linhas e polígonos).
- **Por que serve:** contas rápidas de área e faixas de APP sem abrir o QGIS.
- **Custo:** exige conta Mapbox gratuita e um token. **Dificuldade:** média.
- **Link:** https://github.com/mapbox/mcp-server

**🟡 Playwright MCP (navegador controlado pelo Cursor)**
- Permite ao Cursor abrir sites (CAR, IEDE, Wayback) e testar o visualizador 3D web. O seu Cursor já tem um navegador interno parecido (cursor-ide-browser).
- **Link:** https://github.com/microsoft/playwright-mcp

**🟢 Skills e regras próprias do projeto (criar)**
- **"maquete-sitio-araca":** uma receita fixa com:
  - onde ficam os dados;
  - o sistema de coordenadas (EPSG:31982);
  - como rodar o render;
  - a regra de **sempre separar o que é medido do que é estimado**;
  - a regra de **sempre gerar a versão sem exagero de altura**.
- **Reaproveitar a skill `maquete-3d-de-fotos`** do seu *Projeto arquitetônico* para modelar as casas do sítio a partir de fotos.
- **Regra de segurança:** "antes de alterar qualquer arquivo, faça commit no git".
- **Já conectados no seu Cursor:** Google Drive (útil para guardar fotos do drone) e GitHub (backup do projeto, se quiser).

### 3.7 Outros

- **🟢 Git (já instalado):** controle de versões, uma "máquina do tempo" do projeto. Evita que um agente apague o trabalho anterior, como quase aconteceu ontem com o script original. **Grátis, fácil** (o Cursor faz). Não precisa publicar nada na internet.
- **🟡 Câmera 360 ou celular:** para o tour 360 e para as fotos dos modelos 3D fotorrealistas.

---

## 4) O que encontrei no X (Twitter)

*Todos os posts foram conferidos um a um. As datas estão convertidas para o horário de Brasília quando faz diferença.*

**Google Earth Pro vai acabar (impacta você diretamente)**
- Tecnoblog (09/07/2026): "Baixe enquanto dá: Google Earth Pro para desktop será descontinuado". https://x.com/Tecnoblog/status/2075282598201311669
- MacMagazine (10/07/2026): mesma notícia. https://x.com/MacMagazine/status/2075543326317539472
- Carlos Grohmann, em português (21/07/2026): "Google Earth vai acabar!!", sugerindo alternativas livres e citando WebODM e OpenDroneMap. https://x.com/CarlosGrohmann/status/2079712069788557629

**forge3d (o motor do seu projeto)**
- O autor, Milos Popovic (30/09/2026): "Você não precisa de uma GPU especial. Só precisa de um adaptador WebGPU/wgpu funcionando… rode `forge3d.device_probe()`". Isso **importa para a sua placa AMD**. https://x.com/milos_gis/status/2105380912573653311
- forge3d 1.39.0 (28/09/2026): rótulos, elevação por faixas e **áreas sem dados**. https://x.com/milos_gis/status/2104590700138332435
- forge3d exporta OBJ/STL: https://x.com/milos_gis/status/2104812800015315197
- Exemplo de sobrevoo de montanha feito com forge3d, com explicação de como foi feito: https://x.com/bdgroves/status/2105060931634118739
- Outro post do autor: https://x.com/milos_gis/status/2105397494452461927

**QGIS comandado por IA (MCP)**
- Franz Pucha (18/06/2026, 696 curtidas): um MCP para QGIS fez sozinho uma análise multicritério e aplicou as cores do mapa. https://x.com/franzpc/status/2067743564138979359
- GeoInnova (26/05/2026): "Claude já pode se conectar ao QGIS com o QGIS MCP: carregar camadas, aplicar estilos, rodar geoprocessos". https://x.com/GeoInnovaASL/status/2059201122011623923
- Mais posts da GeoInnova: https://x.com/GeoInnovaASL/status/2054113095664996606
- Plugin do QGIS criado com Claude Code + QGIS MCP: https://x.com/yokatsuki/status/2100837557332316401
- Outro exemplo: https://x.com/madoka55537/status/2096923273040982062
- Plugins de QGIS mais populares (inclui Profile Tool e QuickMapServices): https://x.com/MappingGIS/status/2018296307870224894
- Fluxo QGIS → Qgis2threejs → three.js para 3D na web: https://x.com/maptheclouds/status/2038662542608802099

**Drone e WebODM**
- WebODM se separou do OpenDroneMap: https://x.com/ZorosDrone/status/2103954145921397224
- WebODM gera mapas georreferenciados, nuvens de pontos e modelos 3D a partir de fotos aéreas: https://x.com/tom_doerr/status/2078738323435114832
- Ortofoto com ODM: https://x.com/geowgs84/status/2095029971953791002
- Mapa de propriedade agrícola com QGIS + WebODM: https://x.com/nanroku7388/status/2081349081038008733
- Fazenda como "gêmeo digital" para ver **por onde a água corre e onde empoça**, uma ideia diretamente aplicável aos seus açudes: https://x.com/RiverinePlains/status/2103605715877142761

**3D fotorrealista (Gaussian splatting)**
- Brush, ferramenta grátis e livre (11/05/2026, 1.381 curtidas): https://x.com/alexfredo87/status/2053940212099670333
- Postshot ficou pago; Brush como alternativa: https://x.com/metaseq3d/status/2001191029266125153
- SuperSplat 3.0 (14/09/2026), mais leve no navegador: https://x.com/NarenBao/status/2099502867480510845
- SuperSplat grátis comparado ao Matterport, que custa US$ 70/mês: https://x.com/realarmaansidhu/status/2043867960528212301
- Exemplo de SuperSplat: https://x.com/willeastcott/status/2105240994711228814
- Comparação de visualizadores no navegador: https://x.com/lyzzz97/status/2103848630583250983
- CesiumJS com níveis de detalhe para modelos grandes: https://x.com/CesiumJS/status/2052490489144787217
- Drone 360 versus drone comum para esse tipo de 3D: https://x.com/GabRoXR/status/2067984246464246075
- 3D feito a partir de vídeo de drone FPV: https://x.com/nishantchandna_/status/2092845737075982780

**Blender MCP**
- Anúncio original do Blender MCP (março de 2025): https://x.com/sidahuj/status/1899460492999184534
- Post dizendo que o MCP é recurso oficial do Blender 5.2: https://x.com/pawelfilip/status/2105592547875938385. **Correção:** o site do Blender diz que é um complemento do *Blender Lab*, não algo embutido no programa.

**Brasil: regularização rural**
- Georreferenciamento (SIGEF) para imóveis com menos de 25 ha a partir de 20/11/2025. É afirmação do post; confirme. https://x.com/DRONEShowLA/status/1898099063855128693
- Parceria MGI/SFB/Google com imagens de 2008 de alta resolução para o CAR (02/04/2026): https://x.com/florestalbrasil/status/2039803715637363044

---

## 5) Plano sugerido, passo a passo

### Fase 0: proteger e organizar (hoje; 30 minutos, com o Cursor)
1. **Colocar o projeto no git** (só local, nada publicado), guardando também o script original do `files.zip` como "versão original".
2. **Descobrir onde está a "planta"** e **exportar de novo o JSON "Dados completos"**, salvando-o na pasta do projeto.
3. Rodar o programa novo com esse JSON e **ver se o terreno sai vazio** (risco 1 da seção 1.4). Se sair, pedir ao Cursor uma opção para usar os pontos estimados **com aviso visível**.

### Fase 1: coordenadas reais (esta semana; grátis)
4. No **Google Earth Pro**, desenhar e salvar em **KML**:
   - o limite;
   - os açudes;
   - as construções;
   - as estradas;
   - as matas.

   Anote também a área que o programa mostra.
5. **Instalar o QGIS** e o **QGIS MCP** no Cursor.
6. No QGIS, abrir o KML, **georreferenciar a `imagem-base.jpg`** em SIRGAS 2000 / UTM 22S e trazer as curvas de nível do IEDE-RS, só como contexto.
7. **Consultar CAR e SIGEF** do sítio. Se existirem, usar o limite oficial.
8. **Instalar o forge3d** no PC, testar a placa com `device_probe()` e gerar **o primeiro render no seu computador**, já com coordenadas reais.

### Fase 2: fidelidade de verdade (próximos 1 a 3 meses)
9. **Voo de drone** sobre o sítio inteiro, com seu drone, emprestado ou contratado, respeitando as regras da ANAC e do DECEA.
10. Processar no **WebODM**, que gera a ortofoto, o relevo detalhado e o modelo 3D, e trocar a `imagem-base.jpg` e as cotas estimadas por esses dados.
11. Fotos de perto da sede e dos galpões (com o celular ou o drone em órbita) → **Brush** → **SuperSplat** para um passeio fotorrealista.
12. Opcional: tour 360 com **Pannellum** em pontos marcados no mapa.

### Fase 3: projetos futuros (depois do relevo medido)
13. **Blender + BlenderGIS + Blender MCP**: importar o terreno e a ortofoto e modelar as obras planejadas.
14. Rodar o **`cenarios.py`** (área alagada, volume, corte e aterro, caminho da água e sombra) sobre o relevo **medido**.
15. Montar comparações **"hoje × com a obra"** (imagens, vídeo ou página 3D).
16. Antes de construir: conversar com a **Emater/RS** (açude e outorga) e com um profissional.

### Fase 4: depois
17. Pontos de controle com **GPS RTK + IBGE-PPP** ou topógrafo, para precisão de centímetros.
18. **Site 3D próprio** do sítio (three.js ou Cesium), com camadas que ligam e desligam e passeio a pé.

---

## 6) Mensagem pronta para enviar ao Cursor

> *Cole no chat do Cursor, dentro da pasta "Projeto Sítio Araçá", **depois de revisar**. Ela pede só as fases 0 e 1 e manda perguntar antes de instalar qualquer coisa.*

```
Olá! Vamos continuar o projeto Sítio Araçá. Leia antes o arquivo
"reports/Melhorias do Sítio Araçá.md" e a pasta "research_notes".
Não sou programador: explique em português simples, um passo por vez.

Regras para esta sessão:
- Antes de alterar qualquer arquivo, coloque a pasta no git (só local,
  sem publicar nada) e faça um commit. Salve também o sitio_forge3d.py
  ORIGINAL que está dentro de files.zip, como arquivo separado
  (ex.: files/sitio_forge3d_original.py), para eu poder comparar.
- Peça minha confirmação antes de instalar qualquer programa.
- Nunca apague arquivos meus.

Tarefas:
1. Vou colocar na pasta o JSON "Dados completos" exportado da planta.
   Quando eu avisar, rode o sitio_forge3d.py novo com ele e me diga
   quantas cotas são "medida" e quantas são "estimada". Se o terreno
   ficar vazio porque quase tudo é estimado, crie uma opção
   (por exemplo --usar-estimadas) que use as estimadas no relevo,
   mas deixando claro na faixa da imagem que o relevo é estimado.
2. Me guie para instalar o forge3d (pip install forge3d) e rode
   forge3d.device_probe() para testar minha placa AMD RX 580.
   Gere as vistas "geral", "construções" e "geral sem exagero".
3. Me guie para instalar o QGIS e o plugin QGIS MCP (nkarasiak), e
   configurar o MCP no Cursor (uvx --from
   https://github.com/nkarasiak/qgis-mcp/archive/refs/heads/main.zip
   qgis-mcp-server). Depois:
   a) abra o KML do limite que vou salvar do Google Earth Pro;
   b) calcule a área em hectares (SIRGAS 2000 / UTM 22S, EPSG:31982);
   c) me ajude a georreferenciar files/imagem-base.jpg;
   d) traga as curvas de nível 1:50.000 do IEDE-RS só como contexto.
4. Crie uma skill "maquete-sitio-araca" com: onde ficam os dados,
   o sistema de coordenadas, como gerar os renders, e as regras
   "separar medido de estimado" e "sempre gerar versão sem exagero".
5. No fim, me entregue um resumo curto: o que foi feito, o que
   ficou pendente e quais decisões são minhas.
```

---

## 7) Fontes

**Lidas no seu computador (somente leitura):**
- `C:\Users\User\Documents\Projeto Sítio Araçá\`:
  - `1.pdf`, `limites.pdf`, `files.zip`;
  - `files\` (scripts, imagens, `vistas.json`, `versoes-importadas.json`);
  - `mockups\`, `reports\` e `research_notes\`.
- Banco de conversas do Cursor (`state.vscdb`): conversa `cc58d9b7-51a2-4c9d-821c-0623a183dae3` ("Project improvement suggestions"), modelo grok-4.7, de 01/10/2026 00:15 a 01:23, e suas 8 subconversas.
- `C:\Users\User\.cursor\projects\c-Users-User-Documents-Projeto-S-tio-Ara\`: transcrições, canvas e lista de conectores.
- `C:\Users\User\Documents\Projeto arquitetônico\` (projeto paralelo, *Maquete 3D*).

**Na internet (conferidas em 01/10/2026):**
- Google Earth Pro:
  - https://www.google.com/earth/about/versions/
  - https://support.google.com/earth/answer/148134
  - https://support.google.com/earth/answer/148150
  - https://tecnoblog.net/noticias/baixe-enquanto-da-google-earth-pro-para-desktop-sera-descontinuado
- QGIS:
  - https://qgis.org/download/
  - https://docs.qgis.org/latest/en/docs/user_manual/working_with_raster/georeferencer.html
  - https://plugins.qgis.org/plugins/quick_map_services/
  - https://plugins.qgis.org/plugins/profiletool/
  - https://plugins.qgis.org/plugins/Qgis2threejs/
- Coordenadas: https://epsg.io/31982
- RS:
  - https://iede.rs.gov.br/
  - https://www.sema.rs.gov.br/si-dados-geoespaciais
  - https://www.sema.rs.gov.br/outorga-de-uso-da-agua
  - https://siout.rs.gov.br/
  - https://www.rs.gov.br/carta-de-servicos/servicos?servico=1177
- Imagens e relevo:
  - https://livingatlas.arcgis.com/wayback/
  - https://portal.opentopography.org/apidocs/
  - https://www.opentopography.org/blog/introducing-api-keys-access-opentopography-global-datasets
  - https://data.inpe.br/dados/topodata/
  - https://browser.dataspace.copernicus.eu/
  - https://geoportal.eb.mil.br/portal/index.php/bdgex/acesso-ao-bdgex (não abriu no teste)
- Rural e ambiental:
  - https://www.car.gov.br/
  - https://consultapublica.car.gov.br/publico/imoveis/index
  - https://sema.rs.gov.br/upload/arquivos/202408/02143526-tutorial-shapes-car-por-municipio.pdf
  - https://www.gov.br/pt-br/servicos/consultar-parcelas-certificadas
  - https://www.gov.br/pt-br/servicos/obter-coordenadas-e-baixar-os-arquivos-dos-imoveis-ruras-certificados
  - https://dados.gov.br/dados/conjuntos-dados/acervo-fundiario
  - https://brasil.mapbiomas.org/
  - https://plataforma.brasil.mapbiomas.org/
  - https://geoinfo.dados.embrapa.br/
- Clima e sol:
  - https://portal.inmet.gov.br/
  - https://bdmep.inmet.gov.br/
  - https://www.snirh.gov.br/hidroweb/
  - https://www.suncalc.org/
  - https://globalsolaratlas.info/
  - https://re.jrc.ec.europa.eu/pvg_tools/en/
- GNSS:
  - https://www.ibge.gov.br/geociencias/informacoes-sobre-posicionamento-geodesico/servicos-para-posicionamento-geodesico/16334-servico-online-para-pos-processamento-de-dados-gnss-ibge-ppp.html
  - https://emlid.com/reachrx/
- Drone:
  - https://webodm.org/download
  - https://webodm.org/blog/announcement/
  - https://docs.webodm.org/installation/
  - https://github.com/WebODM/WebODM
  - https://www.opendronemap.org/
  - https://docs.opendronemap.org/
  - https://pergamum.anac.gov.br/pergamum/vinculos/RA2026-0805.pdf
  - https://servicos.decea.mil.br/sarpas/
- 3D fotorrealista:
  - https://github.com/ArthurBrussee/brush
  - https://arthurbrussee.github.io/brush-demo
  - https://superspl.at/editor
  - https://github.com/playcanvas/supersplat
  - https://www.jawset.com/shop/pricing/
  - https://www.realityscan.com/download
  - https://lichtfeld.io/
  - https://poly.cam/
  - https://github.com/mkkellogg/GaussianSplats3D
  - https://sparkjs.dev/
- Tour 360:
  - https://pannellum.org/
  - https://www.marzipano.net/
  - https://www.mapillary.com/
- 3D e visualização:
  - https://github.com/milos-agathon/forge3d
  - https://pypi.org/project/forge3d/
  - https://milos-agathon.github.io/forge3d/
  - https://www.blender.org/download/
  - https://www.blender.org/download/releases/5-2/
  - https://github.com/domlysz/BlenderGIS
  - https://polyhaven.com/models
  - https://github.com/dgreenheck/ez-tree
  - https://threejs.org/
  - https://cesium.com/platform/cesiumjs/
  - https://cesium.com/platform/cesium-ion/pricing/
  - https://potree.github.io/
- Projeto:
  - https://sketchup.trimble.com/en/plans-and-pricing/sketchup-free
  - https://www.sweethome3d.com/
  - https://www.freecad.org/
  - https://bonsaibim.org/
- MCP e Cursor:
  - https://github.com/nkarasiak/qgis-mcp
  - https://plugins.qgis.org/plugins/qgis_mcp_plugin/
  - https://github.com/jjsantos01/qgis_mcp
  - https://docs.astral.sh/uv/
  - https://www.blender.org/lab/mcp-server/
  - https://github.com/ahujasid/blender-mcp
  - https://www.mcp-for-blender.com/
  - https://github.com/mapbox/mcp-server
  - https://github.com/microsoft/playwright-mcp
  - https://cursor.com/docs/mcp
  - https://cursor.com/docs/skills
  - https://cursor.com/docs/rules
- X: os links estão listados na seção 4 (conferidos pela API pública do fxtwitter, que espelha o X).

**Incertezas assumidas:**
- a origem da "planta" e do `files.zip`;
- se a coordenada usada no script (−28,39 / −53,92) é o sítio ou o centro de Ijuí;
- os detalhes atuais das regras da ANAC e do DECEA para drones;
- se o forge3d e o Brush funcionam de fato na RX 580 (só deve ser testado no PC);
- a cobertura do PVGIS no Brasil;
- o acesso ao BDGEx;
- a regra de georreferenciamento para menos de 25 ha.
