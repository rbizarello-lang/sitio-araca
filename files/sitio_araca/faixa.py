"""Faixa do quadro: textos, norte e composição em PIL."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

from .cotas import aviso_acudes_sem_nivel, resumo_em_texto

FONTES = [
    os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arial.ttf"),
    "DejaVuSans.ttf",
    "Arial.ttf",
    "arial.ttf",
    "Helvetica.ttc",
]
FONTES_NEGRITO = [
    os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"),
    "DejaVuSans-Bold.ttf",
    "Arial Bold.ttf",
    "arialbd.ttf",
    "Helvetica.ttc",
]


def linhas_faixa(nome, local, data, hora, exagero, resolucao, n_estimada, n_sem_fonte,
                 usar_estimadas=False, resumo=None, n_sem_nivel=0):
    """Faixa do quadro. Não afirma o texto lido nos JPEG antigos.

    `resumo` é o dicionário de `resumo_cotas`; quando vem, a faixa mostra a
    contagem por origem e diz que só cota medida entra na superfície.
    """
    titulo = (nome or "Sítio") + (", " + local if local else "")
    linhas = [
        titulo,
        f"Sol de {data} às {hora} (hora local, UTC−3).",
        f"Exagero vertical {exagero:g}, só no relevo.",
        f"Célula de {resolucao:g} m: resolução de desenho, não acurácia de levantamento.",
        "Quadro no plano local da planta (pixel × escala), não SIRGAS2000.",
        "Sem barra de escala métrica: o quadro é perspectiva.",
    ]
    if usar_estimadas:
        linhas.append("O relevo usa cota estimada.")
    else:
        if n_estimada:
            linhas.append("Relevo ainda estimado.")
        if n_sem_fonte:
            linhas.append("Cotas sem fonte ficam fora da superfície.")
    if resumo is not None:
        linhas.append("Cotas: " + resumo_em_texto(resumo) + ".")
        if resumo["medidas"] == 0:
            linhas.append("Nenhuma cota medida: o relevo é hipótese, não levantamento.")
        elif not usar_estimadas:
            outras = sum(resumo["por_fonte"][k] for k in ("gps", "mapa", "foto"))
            if outras:
                linhas.append("Só cota medida entra na superfície; as de GPS, mapa e foto ficam anotadas.")
    if n_sem_nivel:
        linhas.append(aviso_acudes_sem_nivel(n_sem_nivel))
    return linhas


def fonte(nomes, tam):
    for nome in nomes:
        try:
            return ImageFont.truetype(nome, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def desenhar_norte(base, norte_graus, norte_informado):
    """Marca de norte em PIL. Sem o campo, a marca não aponta um rumo."""
    draw = ImageDraw.Draw(base)
    f = fonte(FONTES_NEGRITO, 18)
    f2 = fonte(FONTES, 13)
    x0, y0 = base.size[0] - 168, 16
    draw.rounded_rectangle((x0, y0, x0 + 152, y0 + 78), radius=8, fill=(248, 250, 248), outline=(38, 50, 44))
    cx, cy = x0 + 28, y0 + 36
    draw.ellipse((cx - 16, cy - 16, cx + 16, cy + 16), outline=(38, 50, 44), width=2)
    if norte_informado:
        ang = math.radians(float(norte_graus))
        dx, dy = math.sin(ang), -math.cos(ang)
        draw.line((cx - dx * 8, cy - dy * 8, cx + dx * 14, cy + dy * 14), fill=(38, 50, 44), width=2)
        draw.text((x0 + 52, y0 + 14), "N", fill=(38, 50, 44), font=f)
        draw.text((x0 + 52, y0 + 40), f"{float(norte_graus):g}° plano local", fill=(80, 94, 86), font=f2)
    else:
        draw.text((cx - 6, cy - 10), "N", fill=(38, 50, 44), font=f)
        draw.text((x0 + 52, y0 + 28), "ângulo ausente", fill=(80, 94, 86), font=f2)
    return base


def compor_faixa(quadro, linhas, norte_graus, norte_informado):
    rgb = quadro.convert("RGB") if quadro.mode != "RGB" else quadro
    desenhar_norte(rgb, norte_graus, norte_informado)
    W, H = rgb.size
    t1 = max(14, int(W * 0.018))
    t2 = max(12, int(W * 0.014))
    f1 = fonte(FONTES_NEGRITO, t1)
    f2 = fonte(FONTES, t2)
    margem = int(W * 0.026)
    largura_texto = W - 2 * margem
    envolvidas = []
    for i, linha in enumerate(linhas):
        fonte_linha = f1 if i == 0 else f2
        envolvidas.append((fonte_linha, _quebrar(linha, fonte_linha, largura_texto)))
    altura_linhas = 0
    for fonte_linha, partes in envolvidas:
        for parte in partes:
            altura_linhas += _altura(fonte_linha, parte) + 4
    faixa = altura_linhas + 28
    final = Image.new("RGB", (W, H + faixa), (238, 242, 238))
    final.paste(rgb, (0, 0))
    dr = ImageDraw.Draw(final)
    y = H + 14
    for i, (fonte_linha, partes) in enumerate(envolvidas):
        cor = (38, 50, 44) if i == 0 else (80, 94, 86)
        for parte in partes:
            dr.text((margem, y), parte, fill=cor, font=fonte_linha)
            y += _altura(fonte_linha, parte) + 4
    return final


def _quebrar(texto, fonte_linha, largura):
    palavras = texto.split()
    if not palavras:
        return [""]
    linhas = []
    atual = palavras[0]
    for palavra in palavras[1:]:
        candidato = atual + " " + palavra
        if fonte_linha.getlength(candidato) <= largura:
            atual = candidato
        else:
            linhas.append(atual)
            atual = palavra
    linhas.append(atual)
    return linhas


def _altura(fonte_linha, texto):
    caixa = fonte_linha.getbbox(texto or "Ag")
    return caixa[3] - caixa[1]
