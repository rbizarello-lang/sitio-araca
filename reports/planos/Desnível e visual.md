# Desnível e visual

## Objetivo

Tornar o desnível do Sítio Araçá legível no JPEG e separar o que é luz, curva e material do que é cota guardada. O exagero vertical 1,5 permanece só no relevo desenhado, com o número impresso na imagem.

## Por que este plano existe

Os stills atuais são um heightfield com path tracing, um único albedo (a foto de satélite), água lisa, copas em bolha e telhados com a foto esticada. O exagero padrão 1,5 multiplica o terreno e não a parede nem a copa, e a faixa lida nos JPEG não diz esse fator. A frase vista na faixa (“Relevo e alturas ainda estimados.”) não é a string do código atual, e não houve OCR para cravar os pixels. Com poucos metros de amplitude, foto oblíqua exagerada não substitui curva, cota pontual e perfil. Este plano é apresentação. Ele não mede o chão e não calcula volume de obra.

## Passos em ordem

1. Esperar o JSON do plano [Precisão e detalhe](Precisão%20e%20detalhe.md), ou trabalhar marcado como superfície atual se o Roger mandar desenhar antes da higiene. Ler a amplitude das cotas que entram na malha. Sem amplitude conhecida, não se escolhe equidistância numérica.
2. Reescrever a faixa para o que o quadro realmente é: data e hora do sol, aviso quando existir cota estimada, e o texto “exagero vertical 1,5, só no relevo”. A célula de 0,2 m entra como resolução de desenho. Não afirmar na legenda a frase dos pixels enquanto o OCR não a confirmar.
3. Calcular curvas a partir do Z sem exagero, em NumPy ou no QGIS 3.40, e drapejá-las no terreno. O intervalo é menor do que o desnível que precisa aparecer, e esse intervalo vai impresso na margem. Nenhuma fonte lida fixa 0,25 m, 0,5 m ou 1 m para este caso; esses valores não são norma e não se adotam por hábito.
4. Cortar um perfil ao longo de um caminho, estrada ou sanga que a planta já tenha: uma versão em escala verdadeira e, ao lado, a mesma linha com o fator 1,5, para o olho comparar. Declividade numérica sai do Z com fator 1. O QGIS avisa que aumentar Z torna a declividade calculada mais íngreme.
5. Colocar cotas pontuais onde a curva fica rara: crista, borda de açude, soleira e piso, usando só Z que a malha realmente tem.
6. Por um véu de hillshade ou de declividade por cima da foto, com transparência, sem substituir o albedo. A luz cartográfica de referência é a padrão da Esri, azimute 315° e altitude 45°. Luz vinda do sul fica de fora deste véu, porque o sombreado pode inverter morro e vale.
7. Manter um segundo quadro com o sol físico que o script já calcula (`sun_position_utc` em −28,39, −53,92). Os dois quadros respondem perguntas diferentes: um é o dia no lugar, o outro é para onde o chão cai. O sol do script não se “corrige” para 315°.
8. Desenhar norte e escala em Python (PIL), no caminho que o guia de saída do forge3d trata como suportado. `NorthArrow`, `ScaleBar`, `Legend` e `MapPlate` estão marcados como Pro na galeria; sem chave, a anotação não depende deles.
9. Diferenciar telhados por material escalar já nomeado no script: cerâmica e fibrocimento como dielétricos rugosos, metal como metálico, laje como dielétrico mais claro, plástico à parte. Os números de rugosidade se escolhem e se testam no render. Esta pesquisa não achou albedo medido para telha, fibrocimento, plástico ou água barrenta no noroeste do Rio Grande do Sul, e não se copia uma tabela inexistente. Textura de fachada fotografada está marcada como não suportada de ponta a ponta.
10. Tratar água só no caminho que a documenta. Gerstner, máscara, espuma e Fresnel estão no `MapScene`, não na página do `hybrid_render_terrain_reference` que o script chama. Máscara explícita do polígono do açude. A heurística de “área baixa e plana” fica de fora. Reflexo muda mais a leitura do que onda alta de mar aberto num tanque pequeno. Refração do fundo não está documentada, e o leito visível não se promete. Furar o DEM com NaN, recurso do 1.40 no `MapScene`, já é mudança de superfície e só entra se o plano de precisão tiver marcado essa célula como sem terreno.
11. Escurecer o encontro parede–chão no caminho que o efeito realmente ocupa: SSAO ou height AO no viewer raster, ou os raios de sombra da cena SDF no path tracer. Os dois não se declaram como o mesmo parâmetro.
12. Se o blob de copa sair, a substituição é um card (planos cruzados ou cartão voltado à câmera) instanciado com `terrain_scatter`. Malha de galho é autoria no BlenderGIS e volta como malha. O forge3d não documenta um módulo de copa.
13. Uma codificação sRGB na ida para JPEG. EXR linear quando o pixel precisar guardar número. Hipsometria, se entrar, usa rampa ordenada; o próprio forge3d 1.40 usa *batlow* no demo VERITAS, com a legenda em metros do DEM, não em metros já multiplicados por 1,5.
14. Deixar `imagem-base.jpg` como está até haver escolha de mapa-base. Ajustar exposição (hoje 1,7), turbidez (hoje 1,6), ganho de albedo (hoje 1,35, teto 0,92), data, hora, quadros e blocos continua dentro dos argumentos que a linha de comando já expõe.

## Skills necessárias

NumPy ou QGIS 3.40 para curva, declividade, aspecto e hillshade, com fator Z 1 na conta e 1,5 só na cópia de apresentação. Leitura da API do forge3d para não misturar `hybrid_render_terrain_reference` com `MapScene`. PIL para faixa, escala e norte. Teste visual de material escalar, sem banco de rugosidade pronto. BlenderGIS só no passo 12, se o card não bastar.

## Conexões com os outros planos

Depende da malha e do rótulo de fonte do plano [Precisão e detalhe](Precisão%20e%20detalhe.md). A equidistância do passo 3 usa a amplitude que aquele plano torna visível. O Z que este plano exagera na câmera é o mesmo Z que [Cenários comparáveis](Cenários%20comparáveis.md) precisa sem o fator: volume, descida da água e máscara de sombra leem a cota crua. [Vistas e navegação](Vistas%20e%20navegação.md) pode apontar as duas câmeras já existentes para o quadro com sol físico e para o véu de relevo; órbita e caminhada continuam decisão daquele plano. Um slider de exagero, se a interação for escolhida, altera só o relevo, como `--exagero` já faz, e repete o aviso na imagem.

## Ferramentas

O script atual e o JSON. NumPy, Pillow e, se a curva for conferida fora do render, QGIS 3.40. forge3d no caminho que cada efeito documenta: path tracer para o still que o sítio já produz; `MapScene` só quando o passo da água for de fato esse caminho. BlenderGIS (Blender 2.83 ou mais novo, no README do projeto) apenas para malha que o scatter não modela. CloudCompare ou Potree entram se existir LAS de levantamento, o que este plano não produz. Cesium e three.js ficam de fora: o forge3d declara paridade de globo e de browser streamed como non-goal, e eles não leem o desnível deste JPEG melhor do que curva e hillshade.

## Publicações e fontes

- [QGIS 3.40, raster terrain analysis](https://docs.qgis.org/3.40/en/docs/user_manual/processing_algs/qgis/rasterterrainanalysis.html) — declividade, aspecto, hillshade, fator Z.
- [How Hillshade works (Esri)](https://pro.arcgis.com/en/pro-app/latest/tool-reference/3d-analyst/how-hillshade-works.htm) — azimute padrão 315°, altitude 45°.
- [Light direction (reliefshading.com)](https://www.reliefshading.com/design/light-direction/) — luz do sul pode inverter o relevo.
- [Curva de nível](https://pt.wikipedia.org/wiki/Curva_de_n%C3%ADvel) — equidistância impressa na margem da carta.
- [PyPI forge3d 1.40.0](https://pypi.org/project/forge3d/) e [CHANGELOG](https://github.com/milos-agathon/forge3d/blob/main/CHANGELOG.md) — 1.37 documenta o path tracer de referência; 1.40 documenta centros de material e NaN como buraco no `MapScene`.
- [feature_map.md](https://github.com/milos-agathon/forge3d/blob/main/docs/guides/feature_map.md) — núcleo aberto e Pro.
- [building_support_matrix.md](https://github.com/milos-agathon/forge3d/blob/main/docs/guides/building_support_matrix.md) — PBR escalar suportado; fachada texturizada não.
- [Plano de água e contato no MapScene](https://github.com/milos-agathon/forge3d/blob/main/docs/3d-map-rendering-quality-blender-outmatch-plan.md) — Gerstner, Fresnel, SSAO nesse caminho.
- [color-management.md](https://github.com/milos-agathon/forge3d/blob/main/docs/guides/color-management.md) — sRGB uma vez; EXR linear. A página lida não menciona JPEG.
- [output_and_integration.md](https://github.com/milos-agathon/forge3d/blob/main/docs/guides/output_and_integration.md) — anotação em PIL depois do quadro.
- [Scientific colour maps](https://www.fabiocrameri.ch/colourmaps/) — *batlow*, a paleta que o demo 1.40 usa.
- [README BlenderGIS](https://github.com/domlysz/BlenderGIS/blob/master/README.md).
- Contrato local: [sitio_forge3d.py](../../files/sitio_forge3d.py); stills [geral](../../files/sitio-araca-forge3d-geral.jpg) e [construções](../../files/sitio-araca-forge3d-construcoes.jpg).

Não entram: intervalos de quadrícula do USGS (a FAQ respondeu 403), equidistância “de norma” para sítio com poucos metros, cores de corte e aterro de CAD, e a lista fechada dos 18 presets de telhado com os nomes brasileiros cerâmica ou fibrocimento. `contour_overlay_demo.py` está no changelog e não está no catálogo atual de exemplos; o estado em outubro de 2026 ficou por verificar. O plano interno de julho de 2026 ainda marca path tracing como adiado; valem o changelog e o README.

## Conectores

Nenhum. A documentação do forge3d, do QGIS e da Esri é página pública. Não há conector de Gmail, Drive, Outlook, GitHub ou 1Password que este desenho precise. Chave Pro do forge3d, se um dia existir, é licença do Roger, não um conector para ligar no lugar da anotação em PIL.

## O que executar sem decisão do Roger

Os passos 2 e 4 a 9 e o 14, assim que houver grade: faixa honesta, perfil nas duas escalas, véu de hillshade, sol físico num quadro e luz de noroeste no outro, norte e escala em PIL, materiais escalares testados no render, e os argumentos que a CLI já expõe (exposição, turbidez, ganho, data, hora, quadros, blocos, tamanho, exagero). O passo 3 executa assim que a amplitude das cotas for conhecida, com o intervalo impresso e menor do que essa amplitude. O passo 11 executa no caminho de render que o efeito documenta, sem afirmar que o path tracer atual já tem SSAO. O passo 12 executa com card se a copa deixar de ser blob; a malha botânica no Blender espera que o card tenha sido insuficiente, e não espera uma escolha de produto além disso, porque o tipo de objeto continua árvore.

## O que fica bloqueado até ele escolher

A imagem de base. Seguir com `imagem-base.jpg` ou substituí-la por ortofoto, outro ano ou base cadastral é decisão de mapa-base. O script tem uma fonte de cor.

A equidistância, enquanto a amplitude for desconhecida. Sem o JSON não há número honesto de intervalo, e não se adota 0,5 m por conta própria.

Furar o açude com NaN, ou colorir corte e aterro. Isso muda superfície ou exige a segunda grade do plano de cenários.

Prometer leito de açude visível, fachada fotográfica PBR e copa botânica como padrão do motor. O primeiro não está documentado; o segundo está marcado como não suportado; o terceiro é malha de fora.
