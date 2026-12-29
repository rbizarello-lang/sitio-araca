"""Teste de unidade com grade sintética.

Esta grade não é o Sítio Araçá, não é levantamento e não é gravada como dado do sítio.
"""
import copy
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cenarios
import sitio_forge3d as sitio


def test_vistas():
    _, por_nome = sitio.carregar_vistas()
    geral = por_nome["geral"]
    constr = por_nome["construcoes"]
    plana = por_nome["geral sem exagero"]
    assert geral["alvo"] == [2, 4, 4] and geral["distancia"] == 330 and geral["fov_y"] == 36
    assert constr["alvo"] == [4, 9, 42] and constr["distancia"] == 120 and constr["fov_y"] == 40
    assert plana["alvo"] == geral["alvo"]
    assert plana["distancia"] == geral["distancia"]
    assert plana["fov_y"] == geral["fov_y"]
    assert plana["direcao"] == geral["direcao"]
    assert plana["exagero_vertical"] == 1.0
    for vista in (geral, constr, plana):
        assert vista["sistema"] == "plano local da planta"
        assert vista["unidade"] == "metro"
    assert sitio.exagero_efetivo(geral, None) == 1.5
    assert sitio.exagero_efetivo(plana, None) == 1.0
    assert sitio.exagero_efetivo(plana, 2) == 2


def test_faixa():
    linhas = sitio.linhas_faixa("Sítio Araçá", "Ijuí (RS)", "2026-09-28", "15:00", 1.5, 0.2, 1, 1)
    texto = " ".join(linhas)
    assert "Sol de 2026-09-28 às 15:00" in texto
    assert "Exagero vertical 1.5, só no relevo." in texto
    assert "resolução de desenho, não acurácia" in texto
    assert "plano local da planta" in texto
    assert "não SIRGAS2000" in texto
    assert "Relevo ainda estimado." in texto
    assert "Cotas sem fonte ficam fora da superfície." in texto
    assert "Relevo e alturas ainda estimados" not in texto
    assert "Sem barra de escala métrica" in texto
    quadro = sitio.compor_faixa(
        __import__("PIL").Image.new("RGB", (320, 180), (180, 190, 170)),
        linhas, None, False,
    )
    assert quadro.size[1] > 180


def test_malha_exclui_cota_nao_medida():
    cotas = [
        {"x": 0, "y": 0, "z": 0, "fonte": "medida"},
        {"x": 4, "y": 0, "z": 0, "fonte": "medida"},
        {"x": 0, "y": 4, "z": 4, "fonte": "medida"},
        {"x": 1, "y": 1, "z": 99, "fonte": "estimada"},
        {"x": 2, "y": 0.5, "z": 50},
    ]
    antes = copy.deepcopy(cotas)
    xs = np.array([0.5, 3.5])
    ys = np.array([0.5, 3.5])
    X, Y = np.meshgrid(xs, ys)
    Z, anotacoes = sitio.superficie_das_cotas(cotas, 1.0, X, Y)
    assert cotas == antes
    assert Z[0, 0] == np.float64(Z[0, 0]) and abs(Z[0, 0] - 0.5) < 1e-6
    assert np.isnan(Z[1, 1])
    motivos = {a["motivo"] for a in anotacoes}
    assert motivos == {"estimada", "sem fonte"}
    assert all(a["fonte"] != "medida" for a in anotacoes)
    vazio, _ = sitio.superficie_das_cotas(cotas[:2], 1.0, X, Y)
    assert np.isnan(vazio).all()


def test_terreno_separado_do_volume_de_vista():
    """Grade mínima em memória. Não representa o sítio."""
    st = {
        "img": {"w": 6, "h": 6},
        "escala": 1.0,
        "nome": "fixture",
        "cotas": [
            {"x": 0, "y": 0, "z": 0, "fonte": "medida"},
            {"x": 6, "y": 0, "z": 0, "fonte": "medida"},
            {"x": 0, "y": 6, "z": 0, "fonte": "medida"},
            {"x": 6, "y": 6, "z": 0, "fonte": "medida"},
            {"x": 3, "y": 3, "z": 40, "fonte": "estimada"},
        ],
        "itens": [
            {"tipo": "acude", "id": "tanque-fixture", "pts": [[1, 1], [4, 1], [4, 4], [1, 4]]},
            {
                "tipo": "construcao",
                "id": "bloco-fixture",
                "pts": [[0.2, 0.2], [1.5, 0.2], [1.5, 1.5], [0.2, 1.5]],
                "altura": 3,
                "telhado": "laje",
            },
        ],
    }
    sem_nivel = sitio.montar_modelo(st, 1.0, 2.0)
    assert np.nanmax(np.abs(sem_nivel["Z"])) < 1e-6
    assert abs(float(sem_nivel["DSM"][2, 2])) < 1e-5
    st["itens"][0]["nivel"] = 2
    com_nivel = sitio.montar_modelo(st, 1.0, 2.0)
    assert np.nanmax(np.abs(com_nivel["Z"])) < 1e-6
    assert abs(float(com_nivel["DSM"][2, 2]) - 4.0) < 1e-4
    assert abs(float(com_nivel["DSM"][0, 0]) - 3.12) < 1e-3
    assert abs(float(com_nivel["Z"][0, 0])) < 1e-6


def test_fixture_usar_estimadas():
    """Grade sintética nomeada como fixture. Não é dado do sítio e não é gravada."""
    cotas = [
        {"x": 0, "y": 0, "z": 0, "fonte": "medida"},
        {"x": 4, "y": 0, "z": 0, "fonte": "medida"},
        {"x": 0, "y": 4, "z": 0, "fonte": "medida"},
        {"x": 2, "y": 2, "z": 20, "fonte": "estimada"},
        {"x": 1, "y": 1, "z": 8},
    ]
    antes = copy.deepcopy(cotas)
    xs = np.array([1.0, 2.0, 3.0])
    ys = np.array([1.0, 2.0, 3.0])
    X, Y = np.meshgrid(xs, ys)
    sem, anot_sem = sitio.superficie_das_cotas(cotas, 1.0, X, Y)
    assert cotas == antes
    assert abs(float(sem[0, 0]) - 0.0) < 1e-6
    assert abs(float(sem[1, 1]) - 0.0) < 1e-6
    assert np.isnan(sem[2, 2])
    assert {a["motivo"] for a in anot_sem} == {"estimada", "sem fonte"}
    assert cotas[3]["fonte"] == "estimada"
    assert "fonte" not in cotas[4]
    com, anot_com = sitio.superficie_das_cotas(cotas, 1.0, X, Y, usar_estimadas=True)
    assert cotas == antes
    assert abs(float(com[0, 0]) - 8.0) < 1e-6
    assert abs(float(com[1, 1]) - 20.0) < 1e-6
    assert np.isnan(com[2, 2])
    assert all(a["fonte"] != "medida" for a in anot_com)
    assert not any(a["z"] in (8, 20) for a in anot_com)
    assert cotas[3]["fonte"] == "estimada"
    assert "fonte" not in cotas[4]
    faixa_sem = " ".join(sitio.linhas_faixa("fixture", None, "2026-01-01", "12:00", 1.0, 1.0, 1, 1))
    faixa_com = " ".join(sitio.linhas_faixa(
        "fixture", None, "2026-01-01", "12:00", 1.0, 1.0, 0, 0, usar_estimadas=True,
    ))
    assert "Relevo ainda estimado." in faixa_sem
    assert "O relevo usa cota estimada." not in faixa_sem
    assert "O relevo usa cota estimada." in faixa_com
    assert "Cotas sem fonte ficam fora da superfície." not in faixa_com


def test_cenario_na_grade_sintetica():
    Z = np.array([[0.0, 0.0], [0.0, 2.0]])
    mascara = np.ones_like(Z, dtype=bool)
    agua = cenarios.area_e_volume_abaixo(Z, 1.0, mascara, 1.0)
    assert agua["area_molhada_m2"] == 3.0
    assert abs(agua["volume_m3"] - 3.0) < 1e-9
    sem = cenarios.area_e_volume_abaixo(Z, None, mascara, 1.0)
    assert sem["volume_m3"] is None
    corte = cenarios.plato(np.array([[2.0, 0.0]]), np.array([[True, False]]), 0.5, 1.0)
    assert abs(corte["corte_m3"] - 1.5) < 1e-9
    assert corte["aterro_m3"] == 0.0
    assert corte["transicao_3m_entrou"] is False
    aterro = cenarios.plato(np.array([[0.0]]), np.array([[True]]), 1.0, 1.0)
    assert aterro["corte_m3"] == 0.0 and abs(aterro["aterro_m3"] - 1.0) < 1e-9
    assert cenarios.plato(np.array([[np.nan]]), np.array([[True]]), 1.0, 1.0)["corte_m3"] == 0.0
    base = [{"id": "t", "tipo": "acude", "nivel": 1, "pts": [[0, 0]]}]
    original = copy.deepcopy(base)
    cenario = cenarios.descrever_cenario(
        "fixture-nivel", "fixture-base",
        [{"op": "nivel", "id": "t", "valor": 9}],
        "alternativa",
    )
    novo = cenarios.aplicar_operacoes(base, cenario["operacoes"])
    assert base == original and novo[0]["nivel"] == 9
    tabela = cenarios.tabela_cenario(corte, agua, None, None, True)
    assert tabela["ressalva"] == "volume na superfície interpolada"
    assert cenarios.tabela_cenario(corte, agua, None, None, False)["ressalva"] is None
    rampa = np.array([[2.0, 1.0, 0.0]])
    direcao = cenarios.direcao_maior_descida(rampa, 1.0)
    assert list(direcao[0, :2]) == [2, 2]
    assert direcao[0, 2] == -1
    acc = cenarios.acumulacao_celulas(rampa, direcao)
    assert acc[0, 2] == 3
    sombra = cenarios.mascara_sombra(np.array([[0.0, 10.0]]), 0.0, 45.0, 1.0)
    assert bool(sombra[0, 0]) and not bool(sombra[0, 1])
    decl = cenarios.declividade_graus(np.array([[0.0, 0.0], [1.0, 1.0]]), 1.0)
    assert abs(float(decl[0, 0]) - 45.0) < 1.0
    hip = cenarios.hipoteses_legais()
    assert hip["conclui_regularidade"] is False
    texto = str(hip)
    assert "licenciado" not in texto and "dispensado" not in texto
    try:
        cenarios.descrever_cenario("x", "y", [{"op": "vazao"}], "alternativa")
        raise AssertionError("vazão não deveria entrar")
    except ValueError:
        pass


def main():
    test_vistas()
    test_faixa()
    test_malha_exclui_cota_nao_medida()
    test_fixture_usar_estimadas()
    test_terreno_separado_do_volume_de_vista()
    test_cenario_na_grade_sintetica()
    print("fixture ok")


if __name__ == "__main__":
    main()
