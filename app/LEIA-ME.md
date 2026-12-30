# Maquete interativa do Sítio Araçá

Aplicativo 3D que roda no navegador, sem instalar nada além de um servidor local.

## Abrir

```
cd app
python -m http.server 8000
```

Depois abra `http://localhost:8000`. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia módulos em `file://`.

## O que dá para fazer

- **Explorar:** girar, aproximar e clicar em um lugar para ver área e origem da medida.
- **Caminhar:** andar pelo terreno na altura dos olhos.
- **Passeio:** visita guiada.
- **Medir:** distância e perfil do terreno.
- **Incluir:** escolher no catálogo (árvores nativas, construções, cercas, objetos), tocar no terreno para colocar e arrastar para mover. Árvores podem ir em linha ou em grupo. Há corte e aterro, desfazer e refazer. O projeto fica salvo no navegador, pode ser copiado como texto e, na versão aberta pelo claude.ai, fica guardado na conta.
- **Girar:** no mouse, o botão esquerdo puxa o terreno e o direito gira em volta do ponto clicado. No toque, um dedo gira; dois dedos movem, aproximam e torcem a vista. Os botões à esquerda giram, mudam o ângulo e trocam o arraste de girar para mover. A bússola pode ser arrastada.
- **Sol e estação, Camadas:** hora, mês, curvas de nível, declividade, foto original e caminho medido.

## O que é estimado

As cotas do relevo são todas estimativas (`fonte=estimada`). Nada aqui serve para locar obra, dimensionar taipa ou definir divisa.
A escala e o norte vêm do ajuste entre o KML do caminho, o traço vermelho de `limites.pdf` e a imagem-base:
0,1253 m/px na largura, 0,1519 m/px na profundidade, norte a 30,9 graus, erro médio quadrático de 3,2 m.
O Galpão 2 está com 16 m de comprimento, valor provisório informado pelo dono (`fonte: informado`), não medido. Pela imagem-base seriam 17,9 m.
Para trocar quando houver trena, mude `alterar.i28.comprimento.m` em `ferramentas/campo-2026-12-24.json` e gere os dados de novo.

## Atualizar os dados

Quando a planta ou as cotas mudarem, na raiz do repositório:

```
pip install numpy scipy pillow
python app/ferramentas/calibrar.py
python app/ferramentas/gerar_dados.py
cd app && node --test
```

A pasta do app pode ter outro nome ou estar um nível abaixo: os programas e os testes procuram `kml/`, `mapas/`, `files/` e a planta exportada nas pastas acima. Fora da pasta do projeto, eles param e dizem o que falta.

`dados/` é gerado por esses programas: não edite à mão. Os testes conferem sol, norte, volta ao KML, volumes e que nenhuma cota estimada seja promovida a medida.

## Levantamentos de campo

`ferramentas/campo-AAAA-MM-DD.json` guarda o que as fotos do chão mudam em relação à planta: o que sai, o que muda e o que entra. `gerar_dados.py` aplica todos em ordem de data.
O de 24/12/2026 veio de fotos e vídeos do dono, com posições e alturas lidas a olho. Não coloque no repositório as fotos, placas de carro, telefones ou coordenadas de placas.

`ferramentas/campo-2026-12-25.json` traz o espaço entre as casas e a lista `medidas`, com margem e origem de cada valor. A única medida informada é o vão da porta de baixo do anexo novo, 1,25 × 2,25 m; o resto é estimado.

## Arquivos

- `js/base.js`: dados, relevo, sol, volumes.
- `js/ceu.js`, `terreno.js`, `plantas.js`, `obras.js`, `texturas.js`, `som.js`: a cena.
- `js/atual.js`: construções, muros, cercas e obra como nas fotos de 24/12/2026, e o canteiro plantado.
- `js/entrecasas.js`: o espaço entre a casa e a casa antiga em quatro versões (hoje; com jacuzzi e orquidário num terraço rente à calçada; com piscina em três níveis; e sem piscina). Com jacuzzi e com piscina usam a mesma rampa em S que já está em obra. O arquivo monta cada uma, com chão, árvores e obras de cada uma. As propostas são sugestão, sem projeto.
- `js/projeto.js`: o que a pessoa incluiu. `js/incluir.js`: o painel, o catálogo e as miniaturas. `js/nuvem.js`: guarda na conta.
- `js/especies.js`, `arvores.js`, `formas.js`: portes genéricos, dados das nativas com fontes e os modelos delas.
- `js/app.js`: modos, painéis e controles.
- `vendor/`: three.js r170 (licença MIT, em `LICENSE-three.txt`).

## Leitura da maquete

- Lugares tem três vistas do sítio todo (Geral, Lado oposto, De cima) e as vistas de perto.
- De cima, os nomes viram números com legenda. Construções e áreas têm número; açudes usam a letra A e o número que já têm.
- "Luz para leitura" (em Sol e estação e na legenda) é uniforme e não segue a hora. Escolher uma hora volta à luz do sol.
- A hachura leve marca o trecho da foto aérea refeito por aproximação (`REFEITA_PX`, em `ferramentas/gerar_dados.py`). A planta só guarda um ponto; o contorno foi estimado pelas texturas repetidas na imagem.

## Corrigir uma medida

As dimensões principais (casa, anexo novo, portão, canteiro, Galpão 2) ficam em `ferramentas/medidas.json`, cada uma com valor, margem, fonte e origem. Troque o valor e a fonte, rode `python3 app/ferramentas/gerar_dados.py` na raiz do repositório e a peça se ajusta na maquete, junto com o que está encostado nela. As que têm `espera` ainda pedem ajuste à mão. `testes/medidas.test.js` confere se cada peça tem o tamanho da sua medida.
