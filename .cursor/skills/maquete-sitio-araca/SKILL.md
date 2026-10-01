---
name: maquete-sitio-araca
description: |-
  Protege a maquete do Sítio Araçá: quais arquivos editar, cota fonte=medida, exagero vertical só no relevo, plano local da planta e o que não decidir.
  Use quando o trabalho for a maquete do Sítio Araçá, o script sitio_forge3d.py, cotas, vistas ou cenários desse sítio.
---

# Maquete Sítio Araçá

Pasta do projeto: raiz deste repositório.

Arquivos:

- `files/sitio_forge3d.py` — atual
- `files/sitio_forge3d_original.py` — cópia do zip, não editar
- `files/vistas.json`
- `files/cenarios.py`
- `files/imagem-base.jpg`
- `kml/` — KML futuro

Sem o JSON Dados completos não há render do sítio e não se reconstrói cota a partir do JPEG.

Default: só cota `fonte=medida` entra na superfície. `--usar-estimadas` é opt-in e a faixa tem de dizer que o relevo é estimado. Nunca gravar `fonte=medida` em cota que não foi medida.

Exagero vertical só no relevo. A vista "geral sem exagero" repete a câmera geral com fator 1. Volume e declividade leem o Z antes do exagero.

O quadro é o plano local da planta (pixel vezes escala), não SIRGAS2000. EPSG:31982 (SIRGAS 2000 / UTM 22S) é o sistema para quando houver amarração. O projeto ainda não está amarrado.

QGIS, QGIS MCP, IEDE, CAR e SIGEF estão em outro chat. Esta skill não manda instalá-los.

KML do Google Earth Pro é desenho sobre a foto, não levantamento. Não publicar panorama no Street View nem no Mapillary.

Não decidir por Roger: método de captura, mapa-base, órbita ou caminhada, qual obra entra primeiro.
