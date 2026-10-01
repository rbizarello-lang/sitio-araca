# Sítio Araçá — projeto da planta

Planta editável do Sítio Araçá (Ijuí, RS), com relevo, vista 3D, exportações e renders com o forge3d.
Pacote gerado em 1º de outubro de 2026. A planta incluída é a mesma que está publicada no Claude.

## O que tem em cada pasta

**planta/**
`sitio-araca-planta.html` é a planta completa num arquivo só: desenho editável, relevo, 3D, fotos e exportação.
No link do Claude, o botão Salvar grava novas versões. Aberto direto num navegador, tudo funciona, menos o Salvar;
nesse caso, guarde o trabalho com Mais › Exportar e importar › Dados completos e importe de volta depois.
A vista 3D e a leitura de GPS das fotos carregam bibliotecas da internet (three.js 0.147 e exifr 7.1.3).

**exportacoes/**
Gerados pela própria planta, a partir do traçado atual.
- `planta-satelite.jpg` e `planta-desenho.png`: a planta com carimbo, escala gráfica, norte e legenda, prontas para imprimir.
- `sitio-araca-dados.json`: cópia de segurança completa. Dá para importar de volta na planta.
- `sitio-araca-camadas-locais.geojson`: as camadas para o QGIS, em metros locais (x para a direita, y para cima, origem no canto superior esquerdo da imagem). Depois de configurar a localização na planta, a exportação passa a sair em coordenadas GPS.

**renders-forge3d/**
As duas imagens com path tracing (vista geral e construções), com sol real de 28/09 às 15h.

**forge3d/**
Script para refazer os renders no computador, com a imagem base e os dados já no lugar:

```
pip install forge3d numpy opencv-python pillow
python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --vista geral --saida geral.jpg
python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --vista construcoes --largura 1350 --altura 1080 --saida construcoes.jpg
```

Opções úteis: `--data 2026-12-21 --hora 17:30` muda o sol; `--exagero 1` mostra o relevo sem exagero;
`--quadros` controla a qualidade. Com placa de vídeo, leva segundos; só com processador, alguns minutos por imagem.
Quando a planta ganhar cotas reais ou medidas novas, exporte os dados de novo e rode outra vez.

**fonte/**
Código-fonte da planta.
- `head.html`, `style.css` e `js/` (dez partes, juntadas em ordem): a aplicação.
- `data.py` define o traçado inicial (48 elementos e 30 cotas estimadas) e gera `estado_inicial.json`.
- `build.py` monta a planta em `planta/sitio-araca-planta.html`. Com `--estado arquivo.json`, embute um estado exportado.
- `preparar_imagem.py` limpa a captura original e gera a imagem base (precisa de `opencv-contrib-python`).

Para refazer tudo do zero:

```
cd fonte
python3 preparar_imagem.py
python3 data.py
python3 build.py
```

Esses comandos reproduzem byte a byte os arquivos publicados.

**imagens/**
- `originais/`: as capturas do Mapas da Apple e do Google Maps.
- `imagem-base.png`: a imagem base limpa, sem compressão (1170 × 2106 px).

## O que ainda é estimativa

- Escala: cerca de 10 cm por pixel, deduzida do tamanho típico dos galpões. A imagem cobre uns 117 × 211 m.
- Norte: 31° no sentido horário a partir do topo da imagem, lido da bússola da captura.
- Relevo: as 30 cotas são um palpite (0 m no ponto mais baixo, cerca de 15 m de desnível), supondo que a água desce da estrada para a mata pelos açudes.
- Nomes das construções: provisórios.
- Faixa à direita da imagem, onde ficavam os botões do app: reconstruída por aproximação.

## Detalhes técnicos

- As coordenadas dos elementos estão em pixels da imagem base (origem no canto superior esquerdo, y para baixo). Metros = pixels × escala.
- O estado fica dentro do próprio HTML, no bloco `script#dados`. O Salvar publica uma página nova com esse bloco atualizado.
- Alterações feitas e não salvas ficam só no aparelho onde foram feitas.
- Os scripts de teste usados durante o desenvolvimento não fazem parte do pacote.
