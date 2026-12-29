# Plano de execução

> **Atualizado em 28/12/2026.** O JSON da planta já está no repositório, em `sitio-araca-projeto/sitio-araca-projeto/exportacoes/sitio-araca-dados.json`: 48 elementos e 30 cotas, todas estimadas. O que segue abaixo de "O que esta rodada faz" é o registro da rodada de 01/10/2026. Para usar o projeto hoje, veja o `README.md` da raiz.

## Situação atual

- Feito: JSON da planta recebido e contado (0 cotas medidas, 30 estimadas); imagens com `--usar-estimadas` em `renders/`; conferência dos dados antes da conta; aviso quando o terreno fica vazio.
- Em revisão: maquete interativa no navegador (PR 1).
- Falta medir: um comprimento conhecido com trena, para decidir a escala; ao menos três cotas do terreno; o nível da água dos açudes. Sem isso, os cenários em relevo medido não rodam.

Base: `Pesquisa-Ferramentas-Sitio-Araca.md` (Grok Bot, 1º de outubro de 2026).
Esta rodada executa a fase 0 e a parte da fase 1 que não é QGIS.
O QGIS, o conector QGIS MCP, o georreferenciamento de `imagem-base.jpg`, as curvas do IEDE-RS e as camadas de CAR e SIGEF estão em outro chat. Esta rodada não instala nem configura nada disso.

## O que esta rodada faz

1. Git só neste computador, sem publicar. O script original de 196 linhas sai do `files.zip` para `files/sitio_forge3d_original.py`. O zip permanece.
2. Opção `--usar-estimadas` no `sitio_forge3d.py`. Sem a opção, cota estimada e cota sem fonte continuam fora da superfície. Com a opção, entram no relevo e a faixa diz que o relevo é estimado. O campo `fonte` não vira `medida`.
3. Instalar o forge3d num ambiente do projeto e rodar `device_probe()` na Radeon RX 580. Sem o JSON da planta não há render novo do sítio.
4. Skill do projeto `maquete-sitio-araca`, com o lugar dos dados, a regra de separar medido e estimado, e a vista sem exagero.
5. Pasta `kml/` com o que salvar no Google Earth Pro. O polígono do sítio não é desenhado a partir do PDF.

## O que fica para depois

Estas etapas do relatório existem e não rodam agora. Falta dado, ou a escolha ainda está aberta.

- ~~Exportar de novo o JSON “Dados completos” e contar cota medida e cota estimada.~~ Feito: 30 cotas, todas estimadas. O terreno real continua fora até haver cota medida.
- Desenhar limite, açudes, construções, estradas e matas no Google Earth Pro e salvar KML. Isso é desenho sobre a foto, não levantamento.
- Voo de drone, WebODM, Brush, SuperSplat e tour 360.
- Blender, obras e o `cenarios.py` em relevo medido.
- GPS RTK, IBGE-PPP e site 3D próprio.

## Decisões que continuam abertas

Método de captura. Mapa-base. Órbita, caminhada ou câmera fixa. Qual obra entra primeiro.

## Critério de pronto desta rodada

O original está ao lado do script atual, o git local guarda esse estado, `--usar-estimadas` existe e o teste sintético passa, o resultado do `device_probe()` está escrito, e a skill está na pasta do projeto. Nenhum JPEG novo do sítio é produzido sem o JSON.
