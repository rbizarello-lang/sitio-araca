"""Monta os quadros de mockup a partir dos stills e de imagem-base.jpg.

Não lê a faixa antiga por OCR, não desenha curva de nível e não inventa metro cúbico.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[1]
FILES = RAIZ / "files"
SAIDA = RAIZ / "mockups"
sys.path.insert(0, str(FILES))
import sitio_forge3d as sitio

INK = (38, 50, 44)
MUTED = (80, 94, 86)
PAPER = (244, 242, 236)
BANNER = (38, 50, 44)
WHITE = (252, 252, 250)
LINE = (186, 192, 186)
SCHEM = (226, 228, 224)
NOTE = (236, 232, 220)


def fonte(negrito, tam):
    return sitio.fonte(sitio.FONTES_NEGRITO if negrito else sitio.FONTES, tam)


def cortar_faixa_antiga(im):
    """Corta a faixa clara do rodapé pela variação da linha, sem ler o texto."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    var = a.var(axis=(1, 2))
    h = a.shape[0]
    candidatos = np.where((np.arange(h) > int(h * 0.75)) & (var < 5))[0]
    if len(candidatos) == 0:
        return im
    return im.crop((0, 0, im.width, int(candidatos[0])))


def ajustar_largura(im, largura):
    novo_h = max(1, int(im.height * largura / im.width))
    return im.resize((largura, novo_h), Image.Resampling.LANCZOS)


def caixa(draw, xy, texto, fonte_txt, fill, ink, margem=10):
    x0, y0, x1, y1 = xy
    draw.rounded_rectangle(xy, radius=8, fill=fill, outline=LINE)
    y = y0 + margem
    for linha in texto.split("\n"):
        draw.text((x0 + margem, y), linha, fill=ink, font=fonte_txt)
        y += sitio._altura(fonte_txt, linha) + 4
    return y1


def esquema_sem_exagero(largura, altura):
    im = Image.new("RGB", (largura, altura), SCHEM)
    dr = ImageDraw.Draw(im)
    f1 = fonte(True, 22)
    f2 = fonte(False, 16)
    dr.rounded_rectangle((24, 24, largura - 24, altura - 24), radius=12, outline=INK, width=2)
    dr.text((40, 40), "Esquema, não é render", fill=INK, font=f1)
    linhas = [
        "geral sem exagero",
        "mesmo alvo (2, 4, 4)",
        "mesma distância 330 m",
        "mesmo fov-y 36°",
        "mesma direção da vista geral",
        "fator vertical 1,0, só no relevo",
        "não é outro lugar",
        "sem re-render do modelo",
    ]
    y = 88
    for linha in linhas:
        dr.text((40, y), linha, fill=MUTED, font=f2)
        y += 28
    return im


def faixa_do_still(still, linhas):
    return sitio.compor_faixa(still.convert("RGB"), linhas, None, False)


def linhas_do_mockup():
    linhas = sitio.linhas_faixa("Sítio Araçá", "Ijuí (RS)", "2026-09-28", "15:00", 1.5, 0.2, 0, 0)
    linhas += [
        "Data e hora são o padrão da linha de comando, não uma leitura da faixa antiga.",
        "MOCKUP, não é levantamento.",
        "Curvas de nível esperam o JSON. Sem barra métrica: o quadro é perspectiva e o plano da planta não está no arquivo.",
        "A marca N não é rumo medido: o campo norte não está no arquivo.",
        "O aviso de cota estimada só entra se o JSON trouxer essa fonte. Sem o arquivo, a faixa não afirma nem nega.",
    ]
    return linhas


def mockup_geral(geral, satelite):
    foto = ajustar_largura(cortar_faixa_antiga(geral), 760)
    quadro = faixa_do_still(foto, linhas_do_mockup())
    thumb = satelite.copy()
    thumb.thumbnail((220, 420), Image.Resampling.LANCZOS)
    margem = 28
    topo = 78
    nota_h = 92
    w = margem + quadro.width + 24 + max(thumb.width, 240) + margem
    h = topo + max(quadro.height, thumb.height + nota_h + 16) + margem
    board = Image.new("RGB", (w, h), PAPER)
    dr = ImageDraw.Draw(board)
    dr.rectangle((0, 0, w, 64), fill=BANNER)
    dr.text((margem, 18), "MOCKUP — não é levantamento", fill=WHITE, font=fonte(True, 22))
    board.paste(quadro, (margem, topo))
    x = margem + quadro.width + 24
    dr.text((x, topo), "imagem-base.jpg", fill=INK, font=fonte(True, 16))
    board.paste(thumb, (x, topo + 28))
    caixa(
        dr,
        (x, topo + 36 + thumb.height, x + max(thumb.width, 240), topo + 36 + thumb.height + nota_h),
        "Albedo dos stills.\nNão é ortofoto medida\nnem planta cotada.",
        fonte(False, 15),
        NOTE,
        INK,
    )
    board.save(SAIDA / "mockup-geral-faixa.png", optimize=True)


def rotulo_vista(nome, vista):
    return (
        f"{nome}\n"
        f"distância {vista['distancia']:g} m · fov-y {vista['fov_y']:g}°\n"
        f"alvo {tuple(vista['alvo'])}\n"
        f"{vista['sistema']} · {vista['unidade']}"
    )


def mockup_vistas(geral, constr):
    _, por_nome = sitio.carregar_vistas()
    g = ajustar_largura(cortar_faixa_antiga(geral), 420)
    c = ajustar_largura(cortar_faixa_antiga(constr), 420)
    altura_foto = max(g.height, c.height)
    esquema = esquema_sem_exagero(420, altura_foto)
    # alinhar alturas colando em fundo
    def moldura(im):
        base = Image.new("RGB", (420, altura_foto), (232, 234, 230))
        y = (altura_foto - im.height) // 2
        base.paste(im, (0, y))
        return base

    paineis = [moldura(g), moldura(c), esquema]
    rotulos = [
        rotulo_vista("geral", por_nome["geral"]),
        rotulo_vista("construções", por_nome["construcoes"]),
        "geral sem exagero\nmesmo enquadramento da vista geral\nfator 1,0 em vez de 1,5\nesquema, não é render",
    ]
    margem = 24
    gap = 16
    rotulo_h = 110
    w = margem * 2 + 420 * 3 + gap * 2
    h = 64 + 36 + altura_foto + 12 + rotulo_h + 88
    board = Image.new("RGB", (w, h), PAPER)
    dr = ImageDraw.Draw(board)
    dr.rectangle((0, 0, w, 64), fill=BANNER)
    dr.text((margem, 18), "MOCKUP — não é levantamento", fill=WHITE, font=fonte(True, 22))
    y = 80
    f = fonte(False, 15)
    for i, painel in enumerate(paineis):
        x = margem + i * (420 + gap)
        board.paste(painel, (x, y))
        caixa(dr, (x, y + altura_foto + 12, x + 420, y + altura_foto + 12 + rotulo_h), rotulos[i], f, WHITE, INK)
    nota = (
        "As duas fotos são os stills já gravados, com a faixa antiga cortada e sem leitura do texto. "
        "O terceiro painel repete a câmera geral e só troca o exagero vertical. Não há JPEG novo."
    )
    partes = sitio._quebrar(nota, f, w - 2 * margem)
    yy = h - 72
    for parte in partes:
        dr.text((margem, yy), parte, fill=MUTED, font=f)
        yy += 20
    board.save(SAIDA / "mockup-vistas.png", optimize=True)


def desenhar_tabela(draw, x, y, largura, titulo, headers, rows, f_titulo, f_cab, f_cel):
    draw.text((x, y), titulo, fill=INK, font=f_titulo)
    y += sitio._altura(f_titulo, titulo) + 8
    n = len(headers)
    col = largura // n
    altura_cab = 44
    draw.rectangle((x, y, x + largura, y + altura_cab), fill=BANNER)
    for i, cab in enumerate(headers):
        linhas = sitio._quebrar(cab, f_cab, col - 8)
        yy = y + 4
        for linha in linhas[:2]:
            draw.text((x + i * col + 4, yy), linha, fill=WHITE, font=f_cab)
            yy += 16
    y += altura_cab
    for r, row in enumerate(rows):
        fundo = WHITE if r % 2 == 0 else NOTE
        draw.rectangle((x, y, x + largura, y + 32), fill=fundo, outline=LINE)
        for i, cel in enumerate(row):
            draw.text((x + i * col + 4, y + 8), cel, fill=INK, font=f_cel)
        y += 32
    return y + 16


def mockup_cenarios(geral, constr, satelite):
    margem = 28
    largura = 1280
    f_titulo = fonte(True, 18)
    f_cab = fonte(True, 12)
    f_cel = fonte(False, 14)
    f_nota = fonte(False, 15)
    blocos = []
    # pré-cálculo de altura aproximada: desenhamos num canvas alto e cortamos
    board = Image.new("RGB", (largura, 1680), PAPER)
    dr = ImageDraw.Draw(board)
    dr.rectangle((0, 0, largura, 64), fill=BANNER)
    dr.text((margem, 18), "MOCKUP — não é levantamento", fill=WHITE, font=fonte(True, 22))
    y = 80
    intro = (
        "Cinco ensaios do plano de cenários. As células dizem sem JSON: não há metro cúbico, "
        "área molhada nem máscara de sombra do sítio. A folha não afirma outorga nem açude licenciado."
    )
    for parte in sitio._quebrar(intro, f_nota, largura - 2 * margem):
        dr.text((margem, y), parte, fill=MUTED, font=f_nota)
        y += 20
    y += 8
    util = largura - 2 * margem
    y = desenhar_tabela(
        dr, margem, y, util, "1. Nível do açude",
        ["nível alternativo", "área molhada", "volume abaixo do nível", "cobre pomar, construção ou fora"],
        [["sem JSON", "sem JSON", "sem JSON", "sem JSON"]],
        f_titulo, f_cab, f_cel,
    )
    y = desenhar_tabela(
        dr, margem, y, util, "2. Platô da construção",
        ["cota do platô", "corte (m3)", "aterro (m3)", "saldo", "transição de 3 m entrou"],
        [["sem JSON", "sem JSON", "sem JSON", "sem JSON", "sem JSON"]],
        f_titulo, f_cab, f_cel,
    )
    y = desenhar_tabela(
        dr, margem, y, util, "3. Descida da água — sem vazão em litros por segundo",
        ["desde a construção", "desde o pomar", "entorno do açude", "células com descida alterada"],
        [["sem JSON", "sem JSON", "sem JSON", "sem JSON"]],
        f_titulo, f_cab, f_cel,
    )
    y = desenhar_tabela(
        dr, margem, y, util, "4. Sombra — horários não inventados",
        ["instante", "máscara"],
        [
            ["manhã de inverno, instante 1", "sem JSON"],
            ["manhã de inverno, instante 2", "sem JSON"],
            ["tarde de verão, instante 1", "sem JSON"],
            ["tarde de verão, instante 2", "sem JSON"],
        ],
        f_titulo, f_cab, f_cel,
    )
    y = desenhar_tabela(
        dr, margem, y, util, "5. Tabela do cenário",
        ["corte (m3)", "aterro (m3)", "saldo", "área molhada", "volume abaixo", "descida alterada", "máscara", "ressalva"],
        [["sem JSON", "sem JSON", "sem JSON", "sem JSON", "sem JSON", "sem JSON", "sem JSON", "sem JSON"]],
        f_titulo, f_cab, f_cel,
    )
    nota = (
        "Quando o arquivo tiver cota estimada, a ressalva da tabela passa a ser "
        "\"volume na superfície interpolada\". Aqui a célula continua sem JSON. "
        "Antes e depois visual pediriam a mesma vista, a mesma data e a mesma hora; esse par não foi renderizado."
    )
    for parte in sitio._quebrar(nota, f_nota, util):
        dr.text((margem, y), parte, fill=MUTED, font=f_nota)
        y += 20
    y += 12
    thumbs = []
    for im, legenda in (
        (cortar_faixa_antiga(geral), "still geral"),
        (cortar_faixa_antiga(constr), "still construções"),
        (satelite, "imagem-base.jpg"),
    ):
        t = im.copy()
        t.thumbnail((180, 120), Image.Resampling.LANCZOS)
        thumbs.append((t, legenda))
    x = margem
    for t, legenda in thumbs:
        board.paste(t, (x, y))
        dr.text((x, y + t.height + 4), legenda, fill=MUTED, font=fonte(False, 13))
        x += 200
    y += 150
    dr.text((margem, y), "Fontes visuais da folha. Os números não saem destas imagens.", fill=MUTED, font=f_nota)
    y += 28
    board = board.crop((0, 0, largura, y + 16))
    board.save(SAIDA / "mockup-cenarios.png", optimize=True)


def main():
    SAIDA.mkdir(exist_ok=True)
    geral = Image.open(FILES / "sitio-araca-forge3d-geral.jpg")
    constr = Image.open(FILES / "sitio-araca-forge3d-construcoes.jpg")
    satelite = Image.open(FILES / "imagem-base.jpg")
    mockup_geral(geral, satelite)
    mockup_vistas(geral, constr)
    mockup_cenarios(geral, constr, satelite)
    print("mockups ok")


if __name__ == "__main__":
    main()
