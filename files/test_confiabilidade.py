"""Casos extremos de validação, terreno vazio, drenagem, distância e volume.

As grades são sintéticas. Só os testes do fim leem o JSON da planta, sem alterá-lo.
"""
import copy
import json
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cenarios
import sitio_forge3d as sitio
import validacao

RAIZ = Path(__file__).resolve().parent.parent
PLANTA = RAIZ / "sitio-araca-projeto/sitio-araca-projeto/exportacoes/sitio-araca-dados.json"
IMAGEM = RAIZ / "files/imagem-base.jpg"
NAN = float("nan")


def planta():
    """Planta sintética válida, com terreno medido."""
    return {
        "img": {"w": 6, "h": 6},
        "escala": 1.0,
        "nome": "fixture",
        "cotas": [
            {"id": "c1", "x": 0, "y": 0, "z": 0, "fonte": "medida"},
            {"id": "c2", "x": 6, "y": 0, "z": 0, "fonte": "medida"},
            {"id": "c3", "x": 0, "y": 6, "z": 3, "fonte": "medida"},
            {"id": "c4", "x": 6, "y": 6, "z": 3, "fonte": "medida"},
        ],
        "itens": [
            {"id": "a1", "nome": "Tanque", "tipo": "acude", "pts": [[1, 1], [4, 1], [4, 4], [1, 4]], "prof": 1.5},
        ],
    }


# ---------- validação da planta ----------
def test_planta_valida_passa():
    validacao.validar_planta(planta())


@pytest.mark.parametrize("campo,valor", [
    ("y", None), ("z", NAN), ("x", float("inf")), ("z", "alta"), ("z", True),
])
def test_cota_com_coordenada_ruim_e_recusada_pelo_id(campo, valor):
    st = planta()
    st["cotas"][2][campo] = valor
    with pytest.raises(validacao.DadosInvalidos) as erro:
        validacao.validar_planta(st)
    assert "c3" in str(erro.value) and f'"{campo}"' in str(erro.value)


def test_cota_sem_id_e_apontada_pela_posicao():
    st = planta()
    del st["cotas"][1]["id"], st["cotas"][1]["y"]
    with pytest.raises(validacao.DadosInvalidos, match="cota nº 2"):
        validacao.validar_planta(st)


def test_todos_os_problemas_saem_juntos():
    st = planta()
    st["cotas"][0]["z"] = NAN
    st["escala"] = 0
    st["itens"][0]["pts"] = [[1, 1], [2, 2]]
    with pytest.raises(validacao.DadosInvalidos) as erro:
        validacao.validar_planta(st)
    texto = str(erro.value)
    assert "c1" in texto and "escala" in texto and "Tanque" in texto


@pytest.mark.parametrize("mudar,trecho", [
    (lambda s: s.update(escala=-0.1), "escala"),
    (lambda s: s.pop("escala"), "escala"),
    (lambda s: s.pop("img"), "img"),
    (lambda s: s["img"].update(w=0), "img.w"),
    (lambda s: s.update(norte=NAN), "norte"),
    (lambda s: s.update(cotas={}), "cotas"),
    (lambda s: s["itens"][0].update(pts=[[1, 1], [2, NAN], [3, 3]]), "Tanque"),
    (lambda s: s["itens"][0].update(nivel=NAN), "nivel"),
    (lambda s: s["itens"][0].update(prof=-1), "prof"),
    (lambda s: s["itens"][0].pop("id"), "id"),
    (lambda s: s["itens"].append(copy.deepcopy(s["itens"][0])), "repetido"),
    (lambda s: s["cotas"][1].update(id="c1"), "repetido"),
])
def test_planta_invalida_diz_o_que_esta_errado(mudar, trecho):
    st = planta()
    mudar(st)
    with pytest.raises(validacao.DadosInvalidos, match=trecho):
        validacao.validar_planta(st)


def test_campo_opcional_vazio_continua_aceito():
    st = planta()
    st["itens"][0].update(nivel="", prof=None)
    validacao.validar_planta(st)


@pytest.mark.parametrize("resolucao,exagero", [(0, 1), (-1, 1), (NAN, 1), (1, 0), (1, NAN), (50, 1)])
def test_modelo_recusa_parametro_ruim(resolucao, exagero):
    with pytest.raises(validacao.DadosInvalidos):
        sitio.montar_modelo(planta(), resolucao, exagero)


def test_modelo_valida_a_planta():
    st = planta()
    st["cotas"][0]["z"] = NAN
    with pytest.raises(validacao.DadosInvalidos, match="c1"):
        sitio.montar_modelo(st, 1.0, 1.0)


# ---------- linha de comando ----------
def gravar(tmp_path, st):
    p = tmp_path / "planta.json"
    p.write_text(json.dumps(st), encoding="utf-8")
    return str(p)


@pytest.mark.parametrize("opcao", [
    ["--resolucao", "0"], ["--resolucao", "nan"], ["--exagero", "-1"], ["--largura", "0"],
    ["--quadros", "0"], ["--blocos", "-2"], ["--data", "2026-13-01"], ["--hora", "25:00"],
])
def test_argumento_ruim_para_antes_da_conta(tmp_path, capsys, opcao):
    with pytest.raises(SystemExit):
        sitio.main([gravar(tmp_path, planta()), str(IMAGEM), *opcao])
    assert opcao[0] in capsys.readouterr().err


def test_json_quebrado_ou_ausente_tem_mensagem(tmp_path):
    ruim = tmp_path / "ruim.json"
    ruim.write_text("{", encoding="utf-8")
    with pytest.raises(SystemExit, match="não é um JSON"):
        sitio.main([str(ruim), str(IMAGEM)])
    with pytest.raises(SystemExit, match="não encontrado"):
        sitio.main([str(tmp_path / "nada.json"), str(IMAGEM)])


def test_dado_invalido_sai_com_o_elemento(tmp_path):
    st = planta()
    del st["cotas"][3]["z"]
    with pytest.raises(SystemExit, match="c4"):
        sitio.main([gravar(tmp_path, st), str(IMAGEM)])


# ---------- terreno vazio ----------
def test_so_estimadas_para_e_explica(tmp_path):
    st = planta()
    for c in st["cotas"]:
        c["fonte"] = "estimada"
    saida = tmp_path / "quadro.jpg"
    with pytest.raises(SystemExit) as erro:
        sitio.main([gravar(tmp_path, st), str(IMAGEM), "--saida", str(saida)])
    texto = str(erro.value)
    assert "4 estimadas" in texto and "0 medidas" in texto and "--usar-estimadas" in texto
    assert not saida.exists()


def test_cotas_alinhadas_tem_motivo_proprio():
    st = planta()
    st["cotas"] = [{"x": i, "y": i, "z": 1, "fonte": "medida"} for i in range(4)]
    modelo = sitio.montar_modelo(st, 1.0, 1.0)
    with pytest.raises(sitio.TerrenoVazio, match="mesma linha"):
        sitio.exigir_terreno(modelo["Z"], st["cotas"])


def test_medida_vence_estimada_no_mesmo_ponto():
    cotas = [{"x": 0, "y": 0, "z": 50, "fonte": "estimada"}] + planta()["cotas"]
    X, Y = np.meshgrid([0.5, 1.5], [0.5, 1.5])
    Z, anotacoes = sitio.superficie_das_cotas(cotas, 1.0, X, Y, usar_estimadas=True)
    assert abs(float(Z[0, 0]) - 0.25) < 1e-6
    assert [a["fonte"] for a in anotacoes] == ["estimada"]


# ---------- açudes sem nível ----------
def test_acude_sem_nivel_aparece_no_diagnostico():
    st = planta()
    st["itens"].append({"id": "a2", "nome": "Com nível", "tipo": "acude", "pts": [[1, 1], [2, 1], [2, 2]], "nivel": 1})
    antes = copy.deepcopy(st)
    d = sitio.diagnostico(st)
    assert [a["id"] for a in d["acudes_sem_nivel"]] == ["a1"]
    assert d["acudes_sem_nivel"][0]["prof"] == 1.5
    assert st == antes


def test_faixa_avisa_dos_acudes_sem_nivel():
    linhas = sitio.linhas_faixa("f", None, "2026-01-01", "12:00", 1, 1, 0, 0, n_sem_nivel=8)
    assert "8 açudes sem nível informado: espelho não desenhado." in linhas
    um = sitio.linhas_faixa("f", None, "2026-01-01", "12:00", 1, 1, 0, 0, n_sem_nivel=1)
    assert "1 açude sem nível informado: espelho não desenhado." in um


# ---------- distância ----------
def forca_bruta(mask, res):
    alvo = np.argwhere(mask)
    ii, jj = np.indices(mask.shape)
    return np.sqrt(((ii[..., None] - alvo[:, 0]) ** 2 + (jj[..., None] - alvo[:, 1]) ** 2).min(-1)) * res


@pytest.mark.parametrize("semente", range(5))
def test_distancia_e_euclidiana(semente):
    rng = np.random.default_rng(semente)
    mask = rng.random((23, 31)) < 0.02
    mask[3, 4] = True
    assert np.allclose(sitio.distancia_ate(mask, 0.5), forca_bruta(mask, 0.5), atol=1e-9)


def test_distancia_nao_depende_do_opencv(monkeypatch):
    mask = np.zeros((41, 41), bool)
    mask[20, 20] = True
    com = sitio.distancia_ate(mask, 1.0)
    monkeypatch.setitem(sys.modules, "cv2", None)
    sem = sitio.distancia_ate(mask, 1.0)
    assert np.array_equal(com, sem)
    assert abs(sem[0, 0] - 20 * np.sqrt(2)) < 1e-9


def test_distancia_confere_com_opencv_exato():
    cv2 = pytest.importorskip("cv2")
    mask = np.random.default_rng(1).random((60, 45)) < 0.01
    mask[0, 0] = True
    ref = cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    assert np.allclose(sitio.distancia_ate(mask, 1.0), ref, atol=1e-3)


def test_distancia_sem_alvo_e_infinita():
    assert np.isinf(sitio.distancia_ate(np.zeros((3, 4)), 1.0)).all()


# ---------- drenagem ----------
def cone():
    """Superfície 5 x 5 que desce para a direita."""
    return np.tile(np.array([4.0, 3, 2, 1, 0]), (5, 1))


def comparar(A, B):
    return cenarios.comparar_descida(cenarios.direcao_maior_descida(A, 1.0), cenarios.direcao_maior_descida(B, 1.0))


def test_celula_que_passa_a_reter_agua_e_contada():
    B = cone()
    B[2, 2] = -5
    d = comparar(cone(), B)
    assert d["passou_a_reter"] == 1 and d["deixou_de_reter"] == 0
    assert d["mudou_direcao"] > 0
    volta = comparar(B, cone())
    assert volta["deixou_de_reter"] == 1 and volta["passou_a_reter"] == 0


def test_rampa_virada_so_muda_direcao_no_interior():
    d = comparar(cone(), cone()[:, ::-1])
    assert d["passou_a_reter"] == d["deixou_de_reter"] == 0
    # as três colunas do meio viram; as duas pontas trocam entre descer e ficar na borda
    assert d["mudou_direcao"] == 15 and d["mudou_na_borda"] == 10


def test_falta_de_dado_nao_vira_mudanca():
    B = cone()
    B[0, 0] = NAN
    d = comparar(cone(), B)
    assert d["sem_dado"] == 1
    assert d["alteradas"] == 0
    assert cenarios.direcao_maior_descida(B, 1.0)[0, 0] == cenarios.SEM_DADO


def test_cenario_igual_nao_altera_nada():
    d = comparar(cone(), cone())
    assert d["alteradas"] == 0 and d["celulas_comparadas"] == 25


def test_grades_diferentes_sao_recusadas():
    with pytest.raises(ValueError, match="coincidem"):
        cenarios.comparar_descida(np.zeros((2, 2)), np.zeros((3, 3)))


# ---------- volume ----------
def test_volume_registra_integracao_resolucao_e_cobertura():
    Z = np.array([[0.0, NAN], [0.0, 2.0]])
    agua = cenarios.area_e_volume_abaixo(Z, 1.0, np.ones((2, 2), bool), 0.25)
    assert agua["volume_m3"] == 0.5
    assert agua["celulas_sem_dado"] == 1
    corte = cenarios.plato(Z, np.ones((2, 2), bool), 1.0, 0.25)
    assert corte["celulas_sem_dado"] == 1
    t = cenarios.tabela_cenario(corte, agua, None, None, True)
    assert t["interpolacao_terreno"] == cenarios.INTERPOLACAO_TERRENO
    assert t["integracao_volume"] == cenarios.INTEGRACAO_VOLUME
    assert "triângulos" not in t["integracao_volume"]
    assert t["area_celula_m2"] == 0.25
    assert t["celulas_sem_dado_agua"] == 1 and t["celulas_sem_dado_corte"] == 1


def test_tabela_recusa_resolucoes_diferentes():
    Z = np.zeros((2, 2))
    m = np.ones((2, 2), bool)
    with pytest.raises(ValueError, match="resolução"):
        cenarios.tabela_cenario(cenarios.plato(Z, m, 1.0, 1.0), cenarios.area_e_volume_abaixo(Z, 1.0, m, 0.25), None, None, True)


def test_volume_converge_ao_valor_exato():
    """Cunha de 10 x 10 m, de 0 a 1 m de fundo: 50 m³."""
    for lado in (1.0, 0.1):
        n = int(10 / lado)
        Z = np.tile((np.arange(n) + 0.5) * lado / 10, (n, 1))
        v = cenarios.area_e_volume_abaixo(Z, 1.0, np.ones((n, n), bool), lado ** 2)["volume_m3"]
        assert abs(v - 50) < 1e-6


@pytest.mark.parametrize("chamar", [
    lambda Z, m: cenarios.area_e_volume_abaixo(Z, 1.0, m, 0),
    lambda Z, m: cenarios.area_e_volume_abaixo(Z, 1.0, m, NAN),
    lambda Z, m: cenarios.area_e_volume_abaixo(Z, NAN, m, 1),
    lambda Z, m: cenarios.area_e_volume_abaixo(Z, 1.0, m[:1], 1),
    lambda Z, m: cenarios.corte_aterro(Z, Z, m, -1),
    lambda Z, m: cenarios.plato(Z, m, NAN, 1),
    lambda Z, m: cenarios.declividade_graus(Z, 0),
    lambda Z, m: cenarios.direcao_maior_descida(Z, -1),
    lambda Z, m: cenarios.mascara_sombra(Z, 0, 45, 0),
    lambda Z, m: cenarios.mascara_sombra(Z, NAN, 45, 1),
])
def test_conta_recusa_parametro_ruim(chamar):
    with pytest.raises(ValueError):
        chamar(np.zeros((3, 3)), np.ones((3, 3), bool))


@pytest.mark.parametrize("op", [
    {"op": "nivel", "id": "nao-existe", "valor": 1}, {"op": "retirar_item", "id": "nao-existe"},
])
def test_operacao_em_item_inexistente_diz_qual(op):
    with pytest.raises(ValueError, match="nao-existe"):
        cenarios.aplicar_operacoes([{"id": "t"}], [op])


# ---------- a planta do repositório ----------
def ler_planta():
    return json.loads(PLANTA.read_text(encoding="utf-8"))["dados"]


def test_planta_do_sitio_e_valida_e_continua_estimada():
    st = ler_planta()
    validacao.validar_planta(st)
    d = sitio.diagnostico(st)
    assert d["cotas"] == {"medidas": 0, "estimadas": 30, "sem_fonte": 0}
    assert len(d["acudes_sem_nivel"]) == 8


def test_planta_do_sitio_para_sem_a_opcao():
    st = ler_planta()
    modelo = sitio.montar_modelo(st, 1.0, 1.0)
    with pytest.raises(sitio.TerrenoVazio):
        sitio.exigir_terreno(modelo["Z"], st["cotas"])
    com = sitio.montar_modelo(st, 1.0, 1.0, usar_estimadas=True)
    sitio.exigir_terreno(com["Z"], st["cotas"], usar_estimadas=True)


def test_conferir_mostra_o_diagnostico_sem_forge3d(monkeypatch, capsys):
    monkeypatch.setitem(sys.modules, "forge3d", None)
    sitio.main([str(PLANTA), "--conferir"])
    texto = capsys.readouterr().out
    assert "0 medidas, 30 estimadas" in texto
    assert "Açude 1" in texto and "Terreno vazio" in texto
