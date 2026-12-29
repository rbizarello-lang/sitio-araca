---
name: maquete-sitio-araca
description: |-
  Protege a maquete do Sítio Araçá: quais arquivos editar, cota fonte=medida, exagero vertical só no relevo, plano local da planta e o que não decidir.
  Use quando o trabalho for a maquete do Sítio Araçá, o script sitio_forge3d.py, cotas, vistas ou cenários desse sítio.
---

# Maquete Sítio Araçá

Pasta do projeto: raiz deste repositório.

Arquivos:

- `files/sitio_forge3d.py` — entrada do programa atual
- `files/sitio_araca/` — o código dele: cotas, malha, modelo, faixa, render, linha de comando
- `files/sitio_forge3d_original.py` — cópia do zip, não editar
- `files/vistas.json`
- `files/cenarios.py`
- `files/sitio_araca/validacao.py` — confere a planta e as opções antes da conta
- `files/imagem-base.jpg`
- `kml/` — KML. `delimitacao-esboco.kml` é o traço vermelho da foto, não levantamento
- `mapas/delimitacao-esboco.geojson` — o mesmo traço, linha aberta, sem área em hectares
- `mapas/sol-sombra.json` — quatro instantes de sol no marcador
- `fotos/` — fotos de chão dos próximos dias, quando existirem

O JSON da planta está em `sitio-araca-projeto/sitio-araca-projeto/exportacoes/sitio-araca-dados.json`. São 30 cotas, todas `fonte=estimada`, de 0 m a 14,5 m. Escala 0,1 m por pixel, `escalaFonte=estimada`. Norte 31°, lido da captura. `georef` é nulo. Os 8 açudes não têm `nivel`. Sem cota medida, o render padrão para e diz quais cotas faltam; `--diagnostico` mostra o diagnóstico sem gerar imagem. Não promover essas cotas a `fonte=medida`. O `sitio_forge3d.py` dentro desse pacote é o script original; não substitui `files/sitio_forge3d.py`.

Default: só cota `fonte=medida` entra na superfície. `--usar-estimadas` é opt-in e a faixa tem de dizer que o relevo é estimado. Nunca gravar `fonte=medida` em cota que não foi medida.

Exagero vertical só no relevo. A vista "geral sem exagero" repete a câmera geral com fator 1. Volume e declividade leem o Z antes do exagero.

O quadro é o plano local da planta (pixel vezes escala), não SIRGAS2000. EPSG:31982 (SIRGAS 2000 / UTM 22S) é o sistema para quando houver amarração. O projeto ainda não está amarrado.

QGIS, QGIS MCP, IEDE, CAR e SIGEF estão em outro chat. Esta skill não manda instalá-los.

KML do Google Earth Pro é desenho sobre a foto, não levantamento. Não publicar panorama no Street View nem no Mapillary.

Já decidido: câmeras fixas; o primeiro cenário é sombra de inverno e verão, ainda sem máscara enquanto não houver superfície medida; o voo de drone e o WebODM ficam por último. Não instalar o WebODM agora. Não esperar o desenho dele no Earth nem as fotos de chão para seguir com o que a web já permite.
