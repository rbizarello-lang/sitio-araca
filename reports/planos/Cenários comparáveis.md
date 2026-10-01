# Cenários comparáveis

## Objetivo

Comparar alternativas de obra no Sítio Araçá com a mesma grade, a mesma câmera e a mesma data de sol, e com uma tabela de quantidades ao lado da imagem. O número é volume na superfície interpolada enquanto houver cota estimada.

## Por que este plano existe

O script tem um estado só. Entre execuções mudam luz, exagero, resolução e enquadramento. Não há cenário nomeado, corte e aterro, vazão nem antes e depois. Render bonito e relevo exagerado 1,5 não dizem onde construir. As contas que mudam a decisão, no relevo de base e sem o fator de desenho, são estas: para onde a água desce, quanto o espelho ocupa, quanto terra entra e sai de um platô, e que fachada ou fileira fica na sombra numa data e hora reais. HEC-RAS e manual de açude do Semiárido ficam de fora dos dois conjuntos, o mínimo e o maior. Isto não é projeto de engenharia nem peça para protocolo.

## Passos em ordem

1. Fixar a grade de trabalho como o Z anterior ao exagero, mesma origem e mesma célula em todos os ensaios. O padrão atual do script é 0,2 m por célula. Volume usa essa cota. O JPEG com fator 1,5 ilustra e não entra na soma.
2. Guardar a base imutável (o JSON de cotas e itens) e um cenário leve: nome, cenário de origem e uma lista de operações (mudar `nivel`, mover vértice, trocar `altura` ou `telhado`, acrescentar ou retirar item). A grade e o sol se resolvem de novo a partir da base já alterada por essa lista. Cópias integrais do JSON a cada ensaio ficam de fora, porque uma cota editada sem querer muda a base.
3. Nível do açude. Entrada: `nivel` alternativo e o polígono. Saída: área molhada, volume abaixo do plano `(nivel − Z) × área da célula` só onde Z está abaixo do nível e dentro da máscara, e se o plano passa a cobrir célula de pomar, construção ou fora do polígono. Sem `nivel` medido, o ensaio não inventa “margem menos 0,3 m” para cubar água. Sangradouro não se desenha: o campo não existe.
4. Platô da construção. Entrada: cota do platô (a média que o código já usa, ou um número escrito no cenário) e o polígono. Segunda grade coincidente, igual à base fora da obra e igual à cota de projeto dentro. `ΔZ = Z_terreno − Z_projeto`. Positivo é corte, negativo é aterro, saldo é corte menos aterro. A tabela diz se a transição de 3 m do desenho entrou na conta. Se houver cota `estimada` na base, o rótulo é “volume na superfície interpolada”, com o método (spline recortada ou malha de triângulos, o que o plano de precisão tiver deixado ativo).
5. Caminho da água. Direção de maior descida e acumulação de células sobre Z sem exagero, no espírito do `r.watershed`. Construção e aterro do cenário entram como barreira ou como nova superfície. Saída: para onde a descida aponta a partir da construção, do pomar e do entorno do açude, e quantas células mudaram de direção em relação à base. Sem vazão em litros por segundo. Sem coeficiente de escoamento e sem intensidade de chuva de Ijuí, que esta pesquisa não recuperou.
6. Sol e sombra. Quatro instantes bastam: um par de manhã de inverno e um par de tarde de verão, com o sol de `sun_position_utc` (−28,39, −53,92), sobre o DSM de relevo, telhado e copa, na mesma câmera. A saída que se compara é a máscara do que está na sombra. A imagem com traçado de raios ilustra e não substitui a máscara. A elevação não se recalcula à mão em paralelo à função do script; a folha da NOAA lida traz equações aproximadas, e o sinal da latitude sul não foi reextraído para uma conta concorrente.
7. Tabela do cenário, no próprio objeto do passo 2: corte em m³, aterro em m³, saldo, área molhada, volume abaixo do nível, indicador de células com descida alterada, nome da máscara de sombra, e a ressalva de superfície interpolada quando couber. Antes e depois visual: duas imagens com a mesma vista, a mesma data e a mesma hora, mais um raster de ΔZ só na zona da obra.
8. Marcar, sem concluir regularidade, três perguntas quando o polígono existir na planta: área do espelho acima ou abaixo de 1 hectare (limiar do § 4º do art. 4º da Lei nº 12.651/2012); se o açude represa curso que o dono indica como natural (aí a faixa é a da licença, não um número fixo); distância de construção, pomar ou caminho novo a curso e a nascente perene marcados pelo dono (30 m e 50 m são os números do art. 4º para esses casos). Declividade acima de 45° acende o inciso V nessa superfície; vazio significa que o critério não acendeu na malha interpolada. A Reserva Legal de 20% fora da Amazônia Legal não se planta por conta do render: o polígono certo é o do CAR, quando for importado.
9. Separar três papéis na sobreposição: baseline, alternativa nomeada e restrição (polígono do CAR ou faixa hipotética com o atributo de hipótese). A faixa legal não entra na geometria do açude, para que desligar a hipótese não desfaça a obra.

## Skills necessárias

NumPy na grade que o script já monta. A fórmula área da célula vezes diferença de cota, e a leitura de que as duas superfícies de corte e aterro compartilham origem, linhas, colunas e célula. Noção de direção de drenagem (D8 ou fluxo múltiplo) suficiente para um mapa de acumulação de células, sem montar modelo hidráulico. Leitura da Lei nº 12.651/2012 e da moldura de outorga da SEMA para escrever hipótese no atributo, sem carimbo de regularidade. O sol continua o do script.

## Conexões com os outros planos

A grade honesta vem de [Precisão e detalhe](Precisão%20e%20detalhe.md). Enquanto a spline ainda incluir cota estimada, a tabela deste plano repete o rótulo de superfície interpolada. Trocar spline por triângulos muda o volume com as mesmas cotas; o método escrito na tabela acompanha essa troca. [Desnível e visual](Desnível%20e%20visual.md) pode mostrar o par antes e depois e o raster de ΔZ, com o exagero 1,5 só na cópia de apresentação. Curva e hillshade daquele plano não cubam terra. [Vistas e navegação](Vistas%20e%20navegação.md) fornece a câmera estável do passo 7; uma órbita, se for escolhida, não substitui a tabela. Sombra de fileira de pomar só muda o plantio se a direção da fileira for uma escolha à parte, hoje inexistente no item `pomar` além de `espac` e `altura`.

## Ferramentas

A grade em memória e NumPy. O protótipo mínimo não abre projeto QGIS nem HEC-RAS. QGIS 3.40 (“Raster surface volume”) e GRASS (`r.volume`, `r.watershed`) são o lugar da conferência quando a saída precisar ser mapa fora do render. ArcGIS Pro documenta a fórmula usada aqui e não é instalação exigida. HEC-RAS entra só com calha, rugosidade e condição de contorno, que o conjunto mínimo não tem.

## Publicações e fontes

- [How Cut Fill works](https://pro.arcgis.com/en/pro-app/latest/tool-reference/3d-analyst/how-cut-fill-works.htm) e [Cut Fill](https://pro.arcgis.com/en/pro-app/latest/tool-reference/3d-analyst/cut-fill.htm) — `Vol = área × ΔZ`; grades coincidentes; o exemplo 10 m × 10 m × 3 m = 300 m³ é da documentação, não medição do sítio.
- [Surface Volume](https://pro.arcgis.com/en/pro-app/latest/tool-reference/3d-analyst/surface-volume.htm) — volume entre superfície e plano; o relatório pode acumular ensaios.
- [Raster surface volume, QGIS 3.40](https://docs.qgis.org/3.40/en/docs/user_manual/processing_algs/qgis/rasteranalysis.html) — soma abaixo de um nível de base.
- [r.watershed](https://grass.osgeo.org/grass-stable/manuals/r.watershed.html) e [r.volume](https://grass.osgeo.org/grass-stable/manuals/r.volume.html) — acumulação de células; volume dentro de máscara.
- [HEC-RAS](https://www.hec.usace.army.mil/software/hec-ras/) — o que o programa faz, e por que fica fora do mínimo.
- [NOAA Solar Calculator](https://gml.noaa.gov/grad/solcalc/) e [equações aproximadas](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) — definição de azimute e elevação; a elevação do sítio continua saindo de `sun_position_utc`.
- [Lei nº 12.651/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12651.htm) — art. 4º, Reserva Legal de 20% fora da Amazônia Legal, CAR, ressalvas de 2008. Onde a compilação diz “vide” ADC 42 ou ADI, o acórdão não foi lido.
- [Lei nº 9.433/1997](https://www.planalto.gov.br/ccivil_03/leis/l9433.htm) — outorga e o conceito de uso insignificante, remetido a regulamento.
- [Outorga, SEMA-RS](https://www.sema.rs.gov.br/outorga-de-uso-da-agua) — aponta o Decreto estadual nº 58.058, de 11 de março de 2025. O corpo do decreto não veio no HTML.
- [Lei estadual nº 10.350/1994, PDF da AL-RS](http://www.al.rs.gov.br/filerepository/repLegis/arquivos/10.350.pdf) — art. 29. Não se conferiu linha a linha com emendas posteriores.
- Contrato local: [sitio_forge3d.py](../../files/sitio_forge3d.py).

A ilustração de sensibilidade, não erro do Araçá: viés uniforme de 0,5 m em 1 hectare (10.000 m²) desloca o volume em 5.000 m³. Não há RMSE nem densidade de cotas do sítio para converter isso em faixa medida. Não se publicou porcentual máximo de rampa: a página da FAO consultada nas notas trata de fechamento de estrada, não de greide de acesso, e o número não se inventa. A mínima de julho de 9,4°C na Wikipédia de Ijuí é dado municipal com fonte fraca, não medição do Araçá, e não entra na tabela.

## Conectores

Nenhum. CAR, SEMA e INCRA, quando o Roger quiser o conjunto maior, são portais públicos e documentos do imóvel, não Gmail, Drive ou Outlook. Nada se autentica agora para puxar o recibo do CAR ou o decreto.

## O que executar sem decisão do Roger

Os passos 1 a 7 e o 9, como protótipo no JSON e na grade, com o rótulo de superfície interpolada sempre que houver cota estimada. Os cinco ensaios — nível, platô, descida da água, sombra em dois pares de data e hora, tabela — usam campos que o programa já lê. O passo 8 escreve as perguntas legais como atributo de hipótese, sem concluir que o açude está regular, dispensado de outorga ou sujeito a ela. A ordem desses cinco ensaios é a que o JSON sustenta. Ela não é a prioridade da propriedade.

Dois cenários podem ordenar certo (este nível alcança o pomar, aquele não) e ainda assim errar o metro cúbico. A tabela não se apresenta como quantidade de obra.

## O que fica bloqueado até ele escolher

O que é o baseline: o chão de hoje, ou o estado desejado já desenhado na planta. Sem isso, antes e depois compara alvos trocados.

Qual obra vem primeiro. O script não tem essa prioridade.

Tratar metro cúbico como quantidade de obra. Isso espera cotas com `fonte` de medição, não estimada, no plano de precisão.

Crista, sangradouro e se o açude barra curso natural. Sem esse desenho não há faixa de licença nem volume útil acima de um descarregador.

Polígonos reais do CAR (APP, Reserva Legal, consolidado, remanescente), para sobrepor sem redesenhar a lei.

O texto do Decreto nº 58.058/2025, ou resposta do Departamento de Recursos Hídricos, antes de marcar outorga como dispensada ou devida. O limiar numérico de uso insignificante no Rio Grande do Sul em 2026 não foi lido.

O módulo fiscal de Ijuí na tabela do INCRA, antes de qualquer conta de 4 módulos fiscais ou dos 5 m e 8 m do art. 61-A. Esses metros são de recomposição de faixa já consolidada, não de obra nova, e o módulo não foi obtido.

Intensidade de chuva e coeficiente de escoamento, se um dia for preciso uma vazão. Até lá, acumulação de células.

Eixo de caminho e o greide aceito. Não há porcentual de rampa recomendado por fonte nestas notas.

Direção da fileira do pomar, se a máscara de sombra for usada para mudar o plantio e não só para ver a copa.

HEC-RAS, balanço hídrico de açude do Semiárido e o render exagerado lido como medida. Ficam fora do protótipo e fora do conjunto maior.
