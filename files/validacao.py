"""Confere a planta e os parâmetros antes de qualquer conta.

Cada mensagem diz qual cota, item ou opção precisa de correção. Nada é
corrigido aqui: dado que falta continua faltando, e estimada não vira medida.
"""
import math
from collections import Counter

FONTES_CONHECIDAS = ("medida", "estimada")
MINIMO_DE_PONTOS = {
    "mata": 3, "lavoura": 3, "pasto": 3, "horta": 3, "pomar": 3, "acude": 3, "construcao": 3,
    "caminho": 2, "cerca": 2, "rede": 2,
}
POSITIVOS = ("altura", "raio", "largura", "espac", "prof")
COTAS_DO_ITEM = ("nivel", "soleira")


class DadosInvalidos(ValueError):
    """A planta ou um parâmetro não serve para a conta."""


def eh_numero(valor):
    """Número finito. Texto, verdadeiro/falso, NaN e infinito não passam."""
    if isinstance(valor, bool):
        return False
    try:
        return math.isfinite(valor)
    except (TypeError, OverflowError):
        return False


def exigir_finito(nome, valor):
    if not eh_numero(valor):
        raise DadosInvalidos(f"{nome} precisa ser um número finito; veio {valor!r}")
    return float(valor)


def exigir_positivo(nome, valor):
    if not eh_numero(valor) or valor <= 0:
        raise DadosInvalidos(f"{nome} precisa ser um número maior que zero; veio {valor!r}")
    return float(valor)


def _vazio(valor):
    return valor is None or valor == ""


def _nome_da_cota(indice, cota):
    ident = cota.get("id") if isinstance(cota, dict) else None
    return f"cota {ident}" if ident else f"cota nº {indice + 1} (sem id)"


def _nome_do_item(indice, item):
    if not isinstance(item, dict):
        return f"item nº {indice + 1}"
    partes = [str(item[c]) for c in ("id", "nome") if item.get(c)]
    return f"item {' '.join(partes)}" if partes else f"item nº {indice + 1}"


def _repetidos(lista):
    ids = [str(e["id"]) for e in lista if isinstance(e, dict) and not _vazio(e.get("id"))]
    return [i for i, n in Counter(ids).items() if n > 1]


def _problemas_da_cota(nome, cota):
    if not isinstance(cota, dict):
        return [f"{nome}: não é um objeto com x, y e z"]
    fonte = cota.get("fonte")
    marca = f", marcada como {fonte}," if fonte else ""
    saida = []
    for eixo in ("x", "y", "z"):
        if _vazio(cota.get(eixo)):
            saida.append(f'{nome}{marca} está sem "{eixo}"')
        elif not eh_numero(cota[eixo]):
            saida.append(f'{nome}{marca} tem "{eixo}" que não é número finito: {cota[eixo]!r}')
    return saida


def _problemas_do_item(nome, item):
    if not isinstance(item, dict):
        return [f"{nome}: não é um objeto"]
    saida = []
    if _vazio(item.get("id")):
        saida.append(f"{nome}: sem id")
    if _vazio(item.get("tipo")):
        saida.append(f"{nome}: sem tipo")
    pts = item.get("pts")
    minimo = MINIMO_DE_PONTOS.get(item.get("tipo"), 1)
    if not isinstance(pts, (list, tuple)) or len(pts) < minimo:
        saida.append(f'{nome}: "pts" precisa de ao menos {minimo} ponto(s)')
    else:
        for i, p in enumerate(pts):
            if not isinstance(p, (list, tuple)) or len(p) != 2 or not all(eh_numero(v) for v in p):
                saida.append(f"{nome}: ponto nº {i + 1} não é um par de números finitos: {p!r}")
    for campo in POSITIVOS:
        if not _vazio(item.get(campo)) and not (eh_numero(item[campo]) and item[campo] > 0):
            saida.append(f'{nome}: "{campo}" precisa ser maior que zero; veio {item[campo]!r}')
    for campo in COTAS_DO_ITEM:
        if not _vazio(item.get(campo)) and not eh_numero(item[campo]):
            saida.append(f'{nome}: "{campo}" não é número finito: {item[campo]!r}')
    return saida


def validar_planta(st):
    """Levanta DadosInvalidos com todos os problemas de uma vez. Não altera a planta."""
    if not isinstance(st, dict):
        raise DadosInvalidos("a planta precisa ser um objeto JSON")
    problemas = []
    img = st.get("img")
    if not isinstance(img, dict):
        problemas.append('falta "img" com w e h, em pixels')
    else:
        for lado in ("w", "h"):
            if not eh_numero(img.get(lado)) or img[lado] <= 0:
                problemas.append(f"img.{lado} precisa ser maior que zero; veio {img.get(lado)!r}")
    if not eh_numero(st.get("escala")) or st["escala"] <= 0:
        problemas.append(f'"escala" (metros por pixel) precisa ser maior que zero; veio {st.get("escala")!r}')
    if st.get("norte") is not None and not eh_numero(st["norte"]):
        problemas.append(f'"norte" não é número finito: {st["norte"]!r}')
    for campo, nomear, conferir in (
        ("cotas", _nome_da_cota, _problemas_da_cota), ("itens", _nome_do_item, _problemas_do_item),
    ):
        lista = st.get(campo)
        if lista is None:
            continue
        if not isinstance(lista, list):
            problemas.append(f'"{campo}" precisa ser uma lista')
            continue
        for i, elemento in enumerate(lista):
            problemas += conferir(nomear(i, elemento), elemento)
        problemas += [f'"{campo}": id repetido {ident}' for ident in _repetidos(lista)]
    if problemas:
        raise DadosInvalidos("Planta com dado inválido:\n- " + "\n- ".join(problemas))
