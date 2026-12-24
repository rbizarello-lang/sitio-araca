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
- **Projetar:** testar obras e plantios, com corte e aterro, desfazer e refazer. O projeto fica salvo só no navegador e pode ser copiado como texto.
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

`dados/` é gerado por esses programas: não edite à mão. Os testes conferem sol, norte, volta ao KML, volumes e que nenhuma cota estimada seja promovida a medida.

## Levantamentos de campo

`ferramentas/campo-AAAA-MM-DD.json` guarda o que as fotos do chão mudam em relação à planta: o que sai, o que muda e o que entra. `gerar_dados.py` aplica todos em ordem de data.
O de 24/12/2026 veio de fotos e vídeos do dono, com posições e alturas lidas a olho. Não coloque no repositório as fotos, placas de carro, telefones ou coordenadas de placas.

## Arquivos

- `js/base.js`: dados, relevo, sol, volumes.
- `js/ceu.js`, `terreno.js`, `plantas.js`, `obras.js`, `texturas.js`, `som.js`: a cena.
- `js/atual.js`: construções, muros, cercas e obra como nas fotos de 24/12/2026, e o canteiro plantado.
- `js/projeto.js`: obras propostas.
- `js/app.js`: modos, painéis e controles.
- `vendor/`: three.js r170 (licença MIT, em `LICENSE-three.txt`).
