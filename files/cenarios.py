"""Protótipo de cenários no mesmo grid.

A grade de trabalho é o Z anterior ao exagero vertical. O módulo descreve um
cenário como lista de operações e calcula área molhada, volume abaixo de um
nível e corte/aterro de um platô. Não abre HEC-RAS, não calcula vazão de pico
e não conclui que um açude está licenciado, dispensado ou sujeito a outorga.

A grade sintética dos testes fica em test_fixture_cenarios.py. Este arquivo
não grava dado do sítio.
"""
import copy
import math

import numpy as np

ROTULO_INTERPOLADO = "volume na superfície interpolada"
METODO_MALHA = "malha de triângulos"
PAPEIS = ("baseline", "alternativa", "restricao")
OPS = ("nivel", "altura", "telhado", "acrescentar_item", "retirar_item", "mover_vertice")

# Vizinhança D8: linha, coluna. 0 aponta para cima na grade (linha menor).
_VIZINHOS = ((-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1))


def descrever_cenario(nome, origem, operacoes, papel):
    """Cenário leve: nome, origem e operações. Não copia o JSON de cotas."""
    if papel not in PAPEIS:
        raise ValueError("papel fora de baseline, alternativa, restricao")
    lista = []
    for op in operacoes:
        if op.get("op") not in OPS:
            raise ValueError("operação fora de nivel, altura, telhado ou item")
        lista.append(copy.deepcopy(op))
    return {"nome": nome, "origem": origem, "operacoes": lista, "papel": papel}


def aplicar_operacoes(itens, operacoes):
    """Devolve itens novos. A lista de entrada permanece como estava."""
    novo = copy.deepcopy(itens)
    for op in operacoes:
        tipo = op["op"]
        if tipo == "acrescentar_item":
            novo.append(copy.deepcopy(op["item"]))
            continue
        if tipo == "retirar_item":
            novo = [it for it in novo if it.get("id") != op["id"]]
            continue
        alvo = next(it for it in novo if it.get("id") == op["id"])
        if tipo == "nivel":
            alvo["nivel"] = op["valor"]
        elif tipo == "altura":
            alvo["altura"] = op["valor"]
        elif tipo == "telhado":
            alvo["telhado"] = op["valor"]
        elif tipo == "mover_vertice":
            alvo["pts"][op["indice"]] = list(op["pts"])
    return novo


def ressalva_volume(existe_cota_estimada, metodo=METODO_MALHA):
    """O rótulo pedido só entra enquanto houver cota estimada no arquivo."""
    if existe_cota_estimada:
        return {"rotulo": ROTULO_INTERPOLADO, "metodo": metodo}
    return {"rotulo": None, "metodo": metodo}


def area_e_volume_abaixo(Z, nivel, mascara, area_celula):
    """Volume (nivel − Z) × área onde Z é finito, está abaixo do nível e na máscara.

    Z é cota antes do exagero. Célula sem dado não entra. Sem nível medido,
    o chamador não deve inventar margem menos 0,3 m: se nivel for None, a conta para.
    """
    if nivel is None:
        return {"area_molhada_m2": None, "volume_m3": None, "celulas": 0, "motivo": "sem nivel"}
    Z = np.asarray(Z, dtype=float)
    mascara = np.asarray(mascara, dtype=bool)
    dentro = mascara & np.isfinite(Z) & (Z < float(nivel))
    area = float(np.count_nonzero(dentro) * area_celula)
    volume = float(np.sum((float(nivel) - Z[dentro]) * area_celula)) if np.any(dentro) else 0.0
    return {"area_molhada_m2": area, "volume_m3": volume, "celulas": int(np.count_nonzero(dentro))}


def corte_aterro(Z_terreno, Z_projeto, mascara, area_celula, transicao_3m_entrou=False):
    """ΔZ = Z_terreno − Z_projeto. Positivo é corte, negativo é aterro.

    As duas grades precisam coincidir. Célula sem dado em qualquer uma fica de fora.
    A transição de 3 m do desenho só entra se o chamador disser que entrou.
    """
    A = np.asarray(Z_terreno, dtype=float)
    B = np.asarray(Z_projeto, dtype=float)
    if A.shape != B.shape:
        raise ValueError("grades de corte e aterro não coincidem")
    mascara = np.asarray(mascara, dtype=bool)
    uso = mascara & np.isfinite(A) & np.isfinite(B)
    dz = np.zeros(A.shape, dtype=float)
    dz[uso] = A[uso] - B[uso]
    corte = float(np.sum(dz[dz > 0]) * area_celula)
    aterro = float(np.sum(-dz[dz < 0]) * area_celula)
    return {
        "corte_m3": corte,
        "aterro_m3": aterro,
        "saldo_m3": corte - aterro,
        "transicao_3m_entrou": bool(transicao_3m_entrou),
        "delta_z": dz,
    }


def plato(Z_terreno, mascara, cota_plato, area_celula):
    """Segunda grade igual à base fora da máscara e igual à cota de projeto dentro.

    Onde o terreno é nodata, o projeto também fica sem dado: não se inventa solo.
    """
    Z = np.asarray(Z_terreno, dtype=float)
    mascara = np.asarray(mascara, dtype=bool)
    projeto = Z.copy()
    chao = mascara & np.isfinite(Z)
    projeto[chao] = float(cota_plato)
    conta = corte_aterro(Z, projeto, mascara, area_celula, transicao_3m_entrou=False)
    conta["Z_projeto"] = projeto
    return conta


def declividade_graus(Z, cell_m):
    """Declividade em graus a partir de Z com fator 1. O exagero de desenho não entra."""
    Z = np.asarray(Z, dtype=float)
    gy, gx = np.gradient(Z, float(cell_m))
    return np.degrees(np.arctan(np.hypot(gx, gy)))


def direcao_maior_descida(Z, cell_m):
    """Direção D8 de maior descida. Sem vazão, sem coeficiente e sem chuva.

    O código é o índice em _VIZINHOS, ou −1 quando não há vizinho mais baixo.
    """
    Z = np.asarray(Z, dtype=float)
    ny, nx = Z.shape
    direcao = np.full(Z.shape, -1, dtype=np.int8)
    dist = [cell_m if k % 2 == 0 else cell_m * math.sqrt(2) for k in range(8)]
    for i in range(ny):
        for j in range(nx):
            if not np.isfinite(Z[i, j]):
                continue
            melhor = 0.0
            escolha = -1
            for k, ((di, dj), passo) in enumerate(zip(_VIZINHOS, dist)):
                ni, nj = i + di, j + dj
                if not (0 <= ni < ny and 0 <= nj < nx) or not np.isfinite(Z[ni, nj]):
                    continue
                queda = (Z[ni, nj] - Z[i, j]) / passo
                if queda < melhor:
                    melhor = queda
                    escolha = k
            direcao[i, j] = escolha
    return direcao


def acumulacao_celulas(Z, direcao):
    """Contagem de células a montante, no espírito de uma acumulação D8. Não é l/s."""
    Z = np.asarray(Z, dtype=float)
    ny, nx = Z.shape
    acc = np.ones(Z.shape, dtype=np.int32)
    acc[~np.isfinite(Z)] = 0
    ordem = np.argsort(np.where(np.isfinite(Z), Z, -np.inf), axis=None)[::-1]
    for flat in ordem:
        i, j = divmod(int(flat), nx)
        k = int(direcao[i, j])
        if k < 0 or not np.isfinite(Z[i, j]):
            continue
        di, dj = _VIZINHOS[k]
        ni, nj = i + di, j + dj
        if 0 <= ni < ny and 0 <= nj < nx and np.isfinite(Z[ni, nj]):
            acc[ni, nj] += acc[i, j]
    return acc


def celulas_descida_alterada(direcao_base, direcao_cenario):
    A = np.asarray(direcao_base)
    B = np.asarray(direcao_cenario)
    ambas = (A >= 0) & (B >= 0)
    return int(np.count_nonzero(ambas & (A != B)))


def mascara_sombra(DSM, azimute_graus, elevacao_graus, cell_m, passos=32):
    """Máscara geométrica. O azimute e a elevação vêm de fora; esta função não calcula o sol.

    Convenção do script: azimute 0 aponta para a direita da grade e 90 para baixo.
    A máscara não substitui um quadro com traçado de raios.
    """
    DSM = np.asarray(DSM, dtype=float)
    sombra = np.zeros(DSM.shape, dtype=bool)
    if elevacao_graus >= 89 or not np.isfinite(DSM).any():
        return sombra
    az = math.radians(float(azimute_graus))
    dcol = math.cos(az)
    drow = math.sin(az)
    subida = math.tan(math.radians(float(elevacao_graus)))
    ny, nx = DSM.shape
    ii, jj = np.indices(DSM.shape)
    altura0 = DSM
    for passo in range(1, passos + 1):
        dist = passo * float(cell_m)
        ri = np.rint(ii + drow * passo).astype(int)
        rj = np.rint(jj + dcol * passo).astype(int)
        dentro = (ri >= 0) & (ri < ny) & (rj >= 0) & (rj < nx)
        if not np.any(dentro):
            break
        viz = np.full(DSM.shape, np.nan)
        viz[dentro] = DSM[ri[dentro], rj[dentro]]
        raio = altura0 + dist * subida
        bloqueia = dentro & np.isfinite(viz) & np.isfinite(altura0) & (viz > raio + 1e-9)
        sombra |= bloqueia
    return sombra


def tabela_cenario(corte, agua, celulas_alteradas, nome_mascara, existe_cota_estimada, metodo=METODO_MALHA):
    """Colunas do plano: corte, aterro, saldo, área molhada, volume, descida, sombra, ressalva."""
    ressalva = ressalva_volume(existe_cota_estimada, metodo)
    return {
        "corte_m3": corte["corte_m3"],
        "aterro_m3": corte["aterro_m3"],
        "saldo_m3": corte["saldo_m3"],
        "area_molhada_m2": agua["area_molhada_m2"],
        "volume_abaixo_nivel_m3": agua["volume_m3"],
        "celulas_descida_alterada": celulas_alteradas,
        "mascara_sombra": nome_mascara,
        "ressalva": ressalva["rotulo"],
        "metodo": ressalva["metodo"],
        "transicao_3m_entrou": corte["transicao_3m_entrou"],
    }


def hipoteses_legais(area_espelho_m2=None, declividade_max_graus=None):
    """Perguntas em aberto. Nenhuma resposta afirma licença, dispensa ou outorga devida."""
    if area_espelho_m2 is None:
        espelho = None
    else:
        espelho = "acima de 1 hectare" if area_espelho_m2 > 10000 else "não acima de 1 hectare"
    if declividade_max_graus is None:
        decl = None
    else:
        decl = "acendeu na malha" if declividade_max_graus > 45 else "não acendeu na malha"
    return {
        "papel": "hipótese",
        "conclui_regularidade": False,
        "perguntas": [
            {
                "tema": "espelho e 1 hectare",
                "texto": "A área do espelho fica acima ou abaixo de 1 hectare, limiar do § 4º do art. 4º da Lei nº 12.651/2012?",
                "leitura": espelho,
            },
            {
                "tema": "curso natural",
                "texto": "O açude represa curso que o dono indica como natural? Se indicar, a faixa é a da licença, não um número fixo.",
                "leitura": None,
            },
            {
                "tema": "distância a curso e nascente",
                "texto": "Qual a distância de construção, pomar ou caminho novo a curso e a nascente perene marcados pelo dono? 30 m e 50 m são os números do art. 4º para esses casos.",
                "leitura": None,
            },
            {
                "tema": "declividade acima de 45 graus",
                "texto": "A declividade passa de 45° nesta superfície? Vazio significa que o critério não foi avaliado.",
                "leitura": decl,
            },
        ],
    }
