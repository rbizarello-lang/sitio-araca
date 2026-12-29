"""Cotas: fonte, confiança, pré-checagem e superfície interpolada.

Regra da maquete: só cota com `fonte="medida"` entra na superfície por padrão.
`--usar-estimadas` é opt-in e a faixa do quadro tem de dizer que o relevo é
estimado. O campo `fonte` nunca é reescrito.
"""
import numpy as np

from .malha import area_do_fecho, malha_de_pontos, triangulos_delaunay

# Rótulo de cada origem, como aparece na planta.
ROTULO_FONTE = {
    "medida": "medida no local",
    "gps": "GPS do celular",
    "mapa": "tirada de mapa",
    "foto": "altitude de foto",
    "estimada": "estimada",
    None: "sem fonte",
}

# Confiança declarada, não calculada. É um aviso de origem, não uma incerteza em metros.
CONFIANCA = {
    "medida": "alta",
    "gps": "média",
    "mapa": "média",
    "foto": "baixa",
    "estimada": "nenhuma",
    None: "nenhuma",
}

# No mesmo ponto vale a origem mais confiável, não a que veio antes na lista.
_ORDEM_CONFIANCA = ("alta", "média", "baixa", "nenhuma")

FONTES_REAIS = ("medida", "gps", "mapa", "foto")


def normalizar_fonte(fonte):
    """String vazia e ausência viram `None` (sem fonte informada)."""
    if fonte is None:
        return None
    texto = str(fonte).strip()
    return texto or None


def confianca_da_fonte(fonte):
    return CONFIANCA.get(normalizar_fonte(fonte), "nenhuma")


def separar_cotas(cotas, usar_estimadas=False):
    """Medida entra na superfície. Sem a opção, estimada e ponto sem fonte ficam na anotação.

    Com usar_estimadas, estimada e ponto sem fonte entram na superfície junto
    com a medida. O campo fonte não é reescrito. Estimada não vira medida.
    """
    medidas = []
    anotacoes = []
    for indice, cota in enumerate(cotas or []):
        eh_dict = isinstance(cota, dict)
        fonte = normalizar_fonte(cota.get("fonte")) if eh_dict else None
        tem_xyz = eh_dict and all(cota.get(eixo) is not None for eixo in ("x", "y", "z"))
        if fonte == "medida" or (usar_estimadas and tem_xyz):
            medidas.append(cota)
            continue
        if fonte == "estimada":
            motivo = "estimada"
        elif fonte in FONTES_REAIS:
            motivo = f"fonte {fonte}, fora da superfície"
        else:
            motivo = "sem fonte"
        anotacoes.append({
            "indice": indice,
            "fonte": fonte,
            "confianca": confianca_da_fonte(fonte),
            "motivo": motivo,
            "x": cota.get("x") if eh_dict else None,
            "y": cota.get("y") if eh_dict else None,
            "z": cota.get("z") if eh_dict else None,
        })
    return medidas, anotacoes


def resumo_cotas(cotas):
    """Contagem por origem. `na_superficie_padrao` é o que o render usa sem opt-in."""
    cotas = list(cotas or [])
    por_fonte = {chave: 0 for chave in ("medida", "gps", "mapa", "foto", "estimada")}
    sem_fonte = 0
    com_xyz = 0
    for cota in cotas:
        fonte = normalizar_fonte(cota.get("fonte") if isinstance(cota, dict) else None)
        if fonte in por_fonte:
            por_fonte[fonte] += 1
        else:
            # fonte desconhecida (texto livre) conta como sem fonte, sem virar medida
            sem_fonte += 1
        if _xyz(cota) is not None:
            com_xyz += 1
    return {
        "total": len(cotas),
        "por_fonte": por_fonte,
        "medidas": por_fonte["medida"],
        "estimadas": por_fonte["estimada"],
        "sem_fonte": sem_fonte,
        "na_superficie_padrao": por_fonte["medida"],
        "na_superficie_com_estimadas": com_xyz,
    }


def resumo_em_texto(resumo):
    """Frase curta para faixa, painel e diagnóstico."""
    p = resumo["por_fonte"]
    partes = [
        f"{resumo['total']} cota" + ("s" if resumo["total"] != 1 else ""),
        f"{p['medida']} medida" + ("s" if p["medida"] != 1 else ""),
    ]
    for chave, rotulo in (("gps", "GPS"), ("mapa", "de mapa"), ("foto", "de foto")):
        if p[chave]:
            partes.append(f"{p[chave]} {rotulo}")
    if p["estimada"]:
        partes.append(f"{p['estimada']} estimada" + ("s" if p["estimada"] != 1 else ""))
    if resumo["sem_fonte"]:
        partes.append(f"{resumo['sem_fonte']} sem fonte")
    return ", ".join(partes)


def resumo_por_origem(resumo):
    """Contagem compacta por origem, para diagnóstico e mensagens de bloqueio."""
    p = resumo["por_fonte"]
    partes = [
        f"medida {p['medida']}",
        f"GPS {p['gps']}",
        f"mapa {p['mapa']}",
        f"foto {p['foto']}",
        f"estimada {p['estimada']}",
    ]
    if resumo["sem_fonte"]:
        partes.append(f"sem fonte {resumo['sem_fonte']}")
    return " · ".join(partes)


def _xyz(cota):
    """(x, y, z) em float, ou None se faltar coordenada numérica."""
    if not isinstance(cota, dict):
        return None
    try:
        x, y, z = float(cota["x"]), float(cota["y"]), float(cota["z"])
    except (KeyError, TypeError, ValueError):
        return None
    if not all(np.isfinite(v) for v in (x, y, z)):
        return None
    return x, y, z


def superficie_das_cotas(cotas, escala, X, Y, usar_estimadas=False):
    """Z em metros, antes do exagero. Sem a opção, só pontos com fonte medida.

    Com usar_estimadas, a malha também leva cota estimada e cota sem fonte.
    Célula fora do fecho desses pontos continua sem dado. A fonte não é reescrita.
    Cota com coordenada inválida fica anotada e não derruba a execução.
    """
    medidas, anotacoes = separar_cotas(cotas, usar_estimadas=usar_estimadas)
    validas = []
    for cota in medidas:
        ponto = _xyz(cota)
        if ponto is None:
            anotacoes.append({
                "indice": None,
                "fonte": normalizar_fonte(cota.get("fonte")) if isinstance(cota, dict) else None,
                "confianca": confianca_da_fonte(cota.get("fonte") if isinstance(cota, dict) else None),
                "motivo": "coordenada inválida, fora da malha",
                "x": cota.get("x") if isinstance(cota, dict) else None,
                "y": cota.get("y") if isinstance(cota, dict) else None,
                "z": cota.get("z") if isinstance(cota, dict) else None,
            })
            continue
        validas.append((cota, ponto))
    # A ordenação é estável: entre origens de mesma confiança, fica a primeira da lista.
    validas.sort(key=lambda par: _ORDEM_CONFIANCA.index(confianca_da_fonte(par[0].get("fonte"))))
    if not validas:
        return np.full(X.shape, np.nan), anotacoes
    xy = np.array([[p[0] * escala, p[1] * escala] for _, p in validas], dtype=float)
    z = np.array([p[2] for _, p in validas], dtype=float)
    # Repetição de XY: o ponto que sobra continua anotado, sem virar medida nova.
    _, unicos = np.unique(np.round(xy, 6), axis=0, return_index=True)
    if len(unicos) < len(validas):
        fora = sorted(set(range(len(validas))) - set(int(i) for i in unicos))
        for i in fora:
            cota = validas[i][0]
            anotacoes.append({
                "indice": None,
                "fonte": normalizar_fonte(cota.get("fonte")),
                "confianca": confianca_da_fonte(cota.get("fonte")),
                "motivo": "xy repetido, fora da malha",
                "x": cota.get("x"),
                "y": cota.get("y"),
                "z": cota.get("z"),
            })
    return malha_de_pontos(xy, z, X, Y), anotacoes


def acudes_sem_nivel(itens):
    """Açudes desenhados na planta sem o nível da água. O nível não é deduzido da foto nem da profundidade."""
    return [
        {"id": it.get("id"), "nome": it.get("nome"), "prof": it.get("prof")}
        for it in itens or []
        if it.get("tipo") == "acude" and it.get("pts") and it.get("nivel") in (None, "")
    ]


def aviso_acudes_sem_nivel(quantos):
    return f"{quantos} açude{'s' if quantos != 1 else ''} sem nível informado: espelho não desenhado."


def norte_do_arquivo(st):
    if isinstance(st, dict) and "norte" in st and st["norte"] is not None:
        return float(st["norte"]), True
    return 0.0, False


def preflight_cotas(cotas, img_w=None, img_h=None, escala=None, usar_estimadas=False):
    """Diz, antes de qualquer render, se a superfície é possível e o que foi descartado.

    Devolve bloqueios (impedem o render) e avisos (não impedem, mas mudam a leitura).
    Não altera a lista de cotas e não promove fonte.
    """
    resumo = resumo_cotas(cotas)
    medidas, anotacoes = separar_cotas(cotas, usar_estimadas=usar_estimadas)
    bloqueios = []
    avisos = []

    if not (cotas or []):
        bloqueios.append("o arquivo não tem nenhuma cota de altitude.")
        return _fechar_preflight(resumo, [], anotacoes, bloqueios, avisos, usar_estimadas)

    try:
        escala_num = float(escala)
    except (TypeError, ValueError):
        escala_num = float("nan")
    if not np.isfinite(escala_num) or escala_num <= 0:
        bloqueios.append("a escala da planta está ausente ou inválida; sem ela não há metro para a malha.")

    pontos = []
    invalidas = 0
    for cota in medidas:
        ponto = _xyz(cota)
        if ponto is None:
            invalidas += 1
            continue
        pontos.append(ponto)
    if invalidas:
        avisos.append(f"{invalidas} cota(s) com coordenada inválida ficaram fora da malha.")

    xy = np.array([[p[0], p[1]] for p in pontos], dtype=float) if pontos else np.zeros((0, 2))
    unicos_xy = len(np.unique(np.round(xy, 6), axis=0)) if len(xy) else 0
    repetidas = len(pontos) - unicos_xy
    if repetidas:
        avisos.append(f"{repetidas} cota(s) repetem o mesmo XY e não criam ponto novo.")

    if len(pontos) < 3:
        quantas = len(pontos)
        dica = ""
        if not usar_estimadas and (resumo["estimadas"] or resumo["sem_fonte"] or resumo["por_fonte"]["gps"]
                                   or resumo["por_fonte"]["mapa"] or resumo["por_fonte"]["foto"]):
            dica = " Para ver o relevo estimado, rode com --usar-estimadas (a faixa avisa)."
        if quantas == 0:
            bloqueios.append(
                f"nenhuma cota entra na superfície: 0 utilizáveis de {resumo['total']} cotas.{dica}"
            )
        else:
            bloqueios.append(
                f"a superfície precisa de 3 cotas ou mais; só {quantas} de {resumo['total']} "
                f"entram na malha.{dica}"
            )
    else:
        tris = triangulos_delaunay(np.array([[p[0] * escala_num, p[1] * escala_num] for p in pontos]))
        if len(tris) == 0:
            bloqueios.append(
                "as cotas utilizáveis estão alinhadas (ou coincidentes); não formam triângulo, "
                "então não há plano de terreno."
            )

    if img_w and img_h:
        fora = sum(1 for p in pontos if p[0] < 0 or p[1] < 0 or p[0] > float(img_w) or p[1] > float(img_h))
        if fora:
            avisos.append(f"{fora} cota(s) usadas caem fora da imagem; a malha continua, mas o quadro corta.")
    if pontos:
        amplitude = max(p[2] for p in pontos) - min(p[2] for p in pontos)
        if amplitude <= 1e-9:
            avisos.append("todas as cotas usadas têm a mesma altitude: o relevo sai plano.")
    if resumo["medidas"] == 0:
        if usar_estimadas:
            avisos.append(
                "nenhuma cota com fonte \"medida\": o relevo em uso é estimado e a faixa avisa."
            )
        else:
            avisos.append("nenhuma cota com fonte \"medida\": o relevo é hipótese, não levantamento.")

    return _fechar_preflight(resumo, pontos, anotacoes, bloqueios, avisos, usar_estimadas,
                             escala=escala_num, img_w=img_w, img_h=img_h)


def _fechar_preflight(resumo, pontos, anotacoes, bloqueios, avisos, usar_estimadas,
                      escala=None, img_w=None, img_h=None):
    xy = np.array([[p[0] * (escala or 1.0), p[1] * (escala or 1.0)] for p in pontos], dtype=float)
    tris = triangulos_delaunay(xy) if len(xy) >= 3 else np.zeros((0, 3), dtype=np.int32)
    area = area_do_fecho(xy) if len(xy) >= 3 else 0.0
    if img_w and img_h and escala and area:
        area_img = float(img_w) * float(img_h) * escala * escala
        cobertura = area / area_img if area_img > 0 else 0.0
        if cobertura < 0.4 and not bloqueios:
            avisos.append(
                f"a malha cobre cerca de {cobertura * 100:.0f}% da imagem; "
                "fora do fecho das cotas o quadro fica num plano na cota mínima."
            )
    return {
        "ok": not bloqueios,
        "usar_estimadas": bool(usar_estimadas),
        "resumo": resumo,
        "pontos_usados": int(len(np.unique(np.round(xy, 6), axis=0))) if len(xy) else 0,
        "triangulos": int(len(tris)),
        "area_m2": float(area),
        "bloqueios": bloqueios,
        "avisos": avisos,
        "anotacoes": anotacoes,
    }


def diagnostico_relevo(st, usar_estimadas=False):
    """Retrato do que o render conseguiria fazer com este estado. Não grava arquivo."""
    st = st or {}
    img = st.get("img") or {}
    largura, altura = img.get("w"), img.get("h")
    escala = st.get("escala")
    rel = preflight_cotas(
        st.get("cotas") or [], img_w=largura, img_h=altura, escala=escala,
        usar_estimadas=usar_estimadas,
    )
    norte, informado = norte_do_arquivo(st)
    sem_nivel = acudes_sem_nivel(st.get("itens"))
    rel.update({
        "acudes_sem_nivel": sem_nivel,
        "nome": st.get("nome"),
        "local": st.get("local"),
        "img": [largura, altura],
        "escala": escala,
        "escala_fonte": st.get("escalaFonte"),
        "norte": norte,
        "norte_informado": informado,
    })
    return rel


def formatar_diagnostico(diag):
    """Texto de terminal. Diz o que impede o render e o que apenas limita a leitura."""
    def milhar(valor):
        return f"{float(valor):,.0f}".replace(",", ".")

    linhas = []
    nome = diag.get("nome") or "Sítio"
    local = diag.get("local")
    linhas.append(f"{nome}" + (f" — {local}" if local else ""))
    if diag.get("img") and diag["img"][0]:
        w, h = diag["img"]
        linhas.append(f"imagem {int(w)} × {int(h)} px")
    if diag.get("escala"):
        metros = f"{float(diag['escala']) * 100:.1f} cm/px"
        fonte = diag.get("escala_fonte") or "sem fonte"
        linhas.append(f"escala {metros} ({fonte})")
    if diag.get("img") and diag.get("escala") and diag["img"][0]:
        w, h = diag["img"]
        area = float(w) * float(h) * float(diag["escala"]) ** 2
        linhas.append(f"área da imagem {milhar(area)} m²")
    if diag.get("norte_informado"):
        linhas.append(f"norte {diag['norte']:g}° no plano local")
    else:
        linhas.append("norte não informado")
    linhas.append("cotas: " + resumo_em_texto(diag["resumo"]))
    linhas.append("origens: " + resumo_por_origem(diag["resumo"]))
    linhas.append(
        f"malha: {diag['pontos_usados']} ponto(s), {diag['triangulos']} triângulo(s), "
        f"{milhar(diag['area_m2'])} m² de fecho"
    )
    if diag["ok"]:
        linhas.append("situação: render possível" + (" (relevo estimado)" if diag["usar_estimadas"] else ""))
    else:
        linhas.append("situação: render bloqueado")
    for b in diag["bloqueios"]:
        linhas.append("BLOQUEIO: " + b)
    for a in diag["avisos"]:
        linhas.append("aviso: " + a)
    if diag["acudes_sem_nivel"]:
        nomes = ", ".join(str(a["nome"] or a["id"]) for a in diag["acudes_sem_nivel"])
        linhas.append(f"aviso: {aviso_acudes_sem_nivel(len(diag['acudes_sem_nivel']))} São: {nomes}")
    return "\n".join(linhas)
