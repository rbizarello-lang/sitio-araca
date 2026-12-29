# Sítio Araçá

Planta, maquete e estudos do Sítio Araçá, em Ijuí (RS).

**Nada aqui foi medido em campo.** As 30 cotas do relevo, a escala e o norte da planta são estimativas. Serve para estudar ideias, não para obra, divisa, licença nem compra de material.

## Comece por aqui

**A versão atual do sítio é a maquete interativa**, que abre no navegador. O código está na pasta `app/` do [PR 1](https://github.com/rbizarello-lang/sitio-araca/pull/1), ainda fora da `master`. Ela parte da planta abaixo e acrescenta o que as fotos de dezembro de 2026 mostraram.

O que está na `master` é a base: a planta de outubro e o programa que gera imagens a partir dela.

## Qual arquivo usar na base

| O quê | Arquivo |
|---|---|
| **Planta, versão principal** | `sitio-araca-projeto/sitio-araca-projeto/exportacoes/sitio-araca-dados.json` |
| Imagem aérea da planta | `files/imagem-base.jpg` (1170 × 2106 px) |
| Programa que gera a imagem 3D | `files/sitio_forge3d.py`, com o código em `files/sitio_araca/` |
| Contas de cenário (água, corte e aterro, descida) | `files/cenarios.py` |
| Conferência dos dados | `files/sitio_araca/validacao.py` |
| Câmeras das vistas | `files/vistas.json` |
| Imagens atuais | `renders/` |

Não use como fonte:

- `files/sitio_forge3d_original.py` e `files.zip`: o programa de 01/10/2026, guardado como veio.
- `files/sitio-araca-forge3d-*.jpg`: imagens daquele programa antigo.
- `sitio-araca-projeto/.../sitio-araca-camadas-locais.geojson`: cópia da planta para o QGIS, em metros locais. Se a planta mudar, exporte de novo.

## Reproduzir

Precisa de Python 3.11 ou mais novo. Na raiz do repositório:

```
pip install -r requirements.txt
```

**1. Conferir a planta.** Não precisa de placa de vídeo:

```
python files/sitio_forge3d.py --diagnostico
```

Mostra quantas cotas são medidas, o que falta e quais açudes não têm nível. Hoje termina em "render bloqueado", porque não há cota medida. Sem indicar arquivo, o programa usa a planta e a imagem aérea da tabela acima.

**2. Gerar a imagem.** Hoje só funciona com a opção de estimadas, porque não há cota medida:

```
python files/sitio_forge3d.py --usar-estimadas --vista geral --saida geral.jpg
```

Sem `--usar-estimadas`, o programa para e explica quais cotas faltam. Outras vistas: `construcoes` e `"geral sem exagero"`. Se o programa disser que não convergiu, aumente `--quadros` (o mínimo é 32; use 64 ou mais). O forge3d precisa de placa de vídeo ou, no Linux, do pacote `mesa-vulkan-drivers`.

**3. Rodar os testes:**

```
python files/rodar_testes.py
```

Dois testes comparam este programa com o código-fonte da planta. Ele não está no GitHub, então aqui os dois aparecem como pulados. Na pasta completa do computador, eles rodam.

## O que é estimado

| Dado | Valor na planta | Situação |
|---|---|---|
| Escala | 0,1 m por pixel | estimada pelo tamanho típico de galpões |
| Cotas do relevo | 30, de 0 a 14,5 m | todas estimadas |
| Norte | 31° | lido da bússola da captura |
| Nível da água dos 8 açudes | ausente | sem ele, o programa não desenha o espelho nem calcula volume |
| Profundidade dos açudes | 1,2 a 2 m | sem origem registrada |
| Georreferência | ausente | a planta está em metros locais |
| Faixa à direita da imagem | refeita por aproximação | os botões do aplicativo de mapas a cobriam |

### Duas escalas em uso

A planta diz 0,1 m por pixel. A maquete do PR 1 usa outra, tirada do ajuste entre a imagem e o traço feito no Google Earth: **0,1253 na largura e 0,1519 na profundidade**, com erro médio de 3,2 m. Essa também é estimada.

Não é detalhe. Pela segunda escala, o recorte passa de 117 × 211 m para 147 × 320 m, e toda área fica cerca de 1,9 vez maior. O valor do JSON não foi trocado: quem decide é uma medida de trena. Até lá, não compare áreas e distâncias deste programa com as da maquete interativa.

## Regras dos dados

- `fonte: "medida"` só entra em cota que alguém mediu. Estimada nunca vira medida.
- Quando houver mais de uma cota no mesmo ponto, vale a de origem mais confiável: medida, depois GPS ou mapa, depois foto, depois estimada.
- O nível e o fundo de açude não são deduzidos da foto.
- O exagero vertical muda só o desenho. Volume e declividade usam a cota sem exagero.
- O volume tem duas contas: o terreno é uma malha de triângulos entre as cotas; o volume é a soma, célula a célula, da altura × área. O resultado traz o tamanho da célula e quantas ficaram sem dado.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `files/` | programas, testes e imagem aérea |
| `sitio-araca-projeto/` | planta exportada. O `LEIAME.md` de lá descreve o pacote completo; aqui só estão ele e `exportacoes/` |
| `renders/` | imagens do programa atual, com as cotas estimadas |
| `mapas/`, `kml/` | traços do Google Earth, contexto do IEDE-RS, sol e sombra |
| `mockups/` | ideias de apresentação |
| `reports/`, `research_notes/` | relatórios datados. Valem como histórico; os de 01/10/2026 dizem que faltava o JSON da planta, que hoje está no repositório |
| `fotos/` | lugar das fotos do chão |
