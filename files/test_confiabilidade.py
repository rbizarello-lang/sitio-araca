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
import rodar_testes
import sitio_forge3d as sitio
from sitio_araca import caminhos, modelo, render, validacao

RAIZ = Path(__file__).resolve().parent.parent
PLANTA = caminhos.estado_padrao()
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
    ["--altura", "x"], ["--lat", "95"], ["--lon", "nan"], ["--quadros", "0"], ["--blocos", "-2"], ["--data", "2026-13-01"], ["--hora", "25:00"],
])
def test_argumento_ruim_para_antes_da_conta(tmp_path, capsys, opcao):
    with pytest.raises(SystemExit):
        sitio.main([gravar(tmp_path, planta()), str(IMAGEM), *opcao])
    assert opcao[0] in capsys.readouterr().err


def rodar(capsys, *argumentos):
    """Código de saída e o que foi para a tela de erro."""
    codigo = sitio.main([str(a) for a in argumentos])
    return codigo, capsys.readouterr().err


def test_json_quebrado_ou_ausente_tem_mensagem(tmp_path, capsys):
    ruim = tmp_path / "ruim.json"
    ruim.write_text("{", encoding="utf-8")
    codigo, texto = rodar(capsys, ruim, IMAGEM)
    assert codigo == 2 and "não é válido" in texto
    codigo, texto = rodar(capsys, tmp_path / "nada.json", IMAGEM)
    assert codigo == 2 and "não encontrado" in texto


@pytest.mark.parametrize("extra", [[], ["--diagnostico"]])
def test_dado_invalido_sai_com_o_elemento(tmp_path, capsys, extra):
    st = planta()
    del st["cotas"][3]["z"]
    codigo, texto = rodar(capsys, gravar(tmp_path, st), IMAGEM, *extra)
    assert codigo == 2 and "c4" in texto


def test_renderizar_valida_a_planta(tmp_path):
    st = planta()
    st["itens"][0]["pts"] = [[1, 1]]
    _, vistas = sitio.carregar_vistas()
    with pytest.raises(validacao.DadosInvalidos, match="Tanque"):
        sitio.renderizar(st, IMAGEM, vistas["geral"], 10, 10, 1.0, 1.0, "2026-01-01", "12:00", 64, 1,
                         tmp_path / "q.jpg")


# ---------- terreno vazio ----------
def test_so_estimadas_para_e_explica(tmp_path, capsys):
    st = planta()
    for c in st["cotas"]:
        c["fonte"] = "estimada"
    saida = tmp_path / "quadro.jpg"
    codigo, texto = rodar(capsys, gravar(tmp_path, st), IMAGEM, "--saida", saida)
    assert codigo == 2
    assert "4 estimadas" in texto and "0 medida" in texto and "--usar-estimadas" in texto
    assert not saida.exists()


def test_medida_vence_estimada_no_mesmo_ponto():
    cotas = [{"x": 0, "y": 0, "z": 50, "fonte": "estimada"}] + planta()["cotas"]
    X, Y = np.meshgrid([0.5, 1.5], [0.5, 1.5])
    Z, anotacoes = sitio.superficie_das_cotas(cotas, 1.0, X, Y, usar_estimadas=True)
    assert abs(float(Z[0, 0]) - 0.25) < 1e-6
    assert [a["fonte"] for a in anotacoes] == ["estimada"]


@pytest.mark.parametrize("melhor,pior", [("medida", "gps"), ("gps", "foto"), ("mapa", "estimada"), ("foto", None)])
def test_no_mesmo_ponto_vale_a_origem_mais_confiavel(melhor, pior):
    cotas = planta()["cotas"]
    cotas[0]["fonte"] = melhor
    cotas = [{"x": 0, "y": 0, "z": 50, "fonte": pior}] + cotas
    antes = copy.deepcopy(cotas)
    X, Y = np.meshgrid([0.5, 1.5], [0.5, 1.5])
    Z, _ = sitio.superficie_das_cotas(cotas, 1.0, X, Y, usar_estimadas=True)
    assert abs(float(Z[0, 0]) - 0.25) < 1e-6
    assert cotas == antes


# ---------- açudes sem nível ----------
def test_acude_sem_nivel_aparece_no_diagnostico():
    st = planta()
    st["itens"].append({"id": "a2", "nome": "Com nível", "tipo": "acude", "pts": [[1, 1], [2, 1], [2, 2]], "nivel": 1})
    antes = copy.deepcopy(st)
    d = sitio.diagnostico_relevo(st)
    assert [a["id"] for a in d["acudes_sem_nivel"]] == ["a1"]
    assert d["acudes_sem_nivel"][0]["prof"] == 1.5
    assert st == antes
    texto = sitio.formatar_diagnostico(d)
    assert "1 açude sem nível" in texto and "Tanque" in texto and "Com nível" not in texto


def test_faixa_avisa_dos_acudes_sem_nivel():
    linhas = sitio.linhas_faixa("f", None, "2026-01-01", "12:00", 1, 1, 0, 0, n_sem_nivel=8)
    assert "8 açudes sem nível informado: espelho não desenhado." in linhas
    um = sitio.linhas_faixa("f", None, "2026-01-01", "12:00", 1, 1, 0, 0, n_sem_nivel=1)
    assert "1 açude sem nível informado: espelho não desenhado." in um


def test_arquivo_de_anotacoes_lista_os_acudes_sem_nivel(tmp_path):
    st = planta()
    saida = tmp_path / "quadro.jpg"
    render._gravar_anotacoes(saida, sitio.montar_modelo(st, 1.0, 1.0), st, "2026-01-01", "12:00", 1.0, 1.0,
                             False, "geral", (10, 10))
    gravado = json.loads(saida.with_suffix(".anotacoes.json").read_text(encoding="utf-8"))
    assert [a["id"] for a in gravado["acudes_sem_nivel"]] == ["a1"]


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
    assert np.allclose(modelo.distancia_ate_mascara(mask, 0.5), forca_bruta(mask, 0.5), atol=1e-9)


def test_distancia_nao_depende_do_opencv(monkeypatch):
    mask = np.zeros((41, 41), bool)
    mask[20, 20] = True
    com = modelo.distancia_ate_mascara(mask, 1.0)
    monkeypatch.setitem(sys.modules, "cv2", None)
    sem = modelo.distancia_ate_mascara(mask, 1.0)
    assert np.array_equal(com, sem)
    assert abs(sem[0, 0] - 20 * np.sqrt(2)) < 1e-9


def test_distancia_confere_com_opencv_exato():
    cv2 = pytest.importorskip("cv2")
    mask = np.random.default_rng(1).random((60, 45)) < 0.01
    mask[0, 0] = True
    ref = cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    assert np.allclose(modelo.distancia_ate_mascara(mask, 1.0), ref, atol=1e-3)


def test_distancia_com_limite_e_a_exata_cortada():
    mask = np.random.default_rng(3).random((40, 50)) < 0.01
    mask[5, 5] = True
    assert np.allclose(modelo.distancia_ate_mascara(mask, 0.5, limite_m=2.2), np.minimum(forca_bruta(mask, 0.5), 2.2))


@pytest.mark.parametrize("limite", [None, 3.0])
def test_distancia_ate_borda_e_exata_dentro_e_fora(limite):
    ii, jj = np.indices((50, 60))
    mask = np.abs(ii - 24) + np.abs(jj - 30) < 15  # losango: a borda inclinada expõe a aproximação
    certo = np.where(mask, forca_bruta(~mask, 0.5), forca_bruta(mask, 0.5))
    if limite:
        certo = np.minimum(certo, limite)
    assert np.allclose(modelo.distancia_ate_borda(mask, 0.5, limite_m=limite), certo, atol=1e-5)


def test_distancia_sem_alvo_e_infinita():
    assert np.isinf(modelo.distancia_ate_mascara(np.zeros((3, 4)), 1.0)).all()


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
    d = sitio.diagnostico_relevo(st)
    assert d["resumo"]["medidas"] == 0 and d["resumo"]["estimadas"] == 30
    assert len(d["acudes_sem_nivel"]) == 8


def test_planta_do_sitio_para_sem_a_opcao():
    st = ler_planta()
    assert not sitio.diagnostico_relevo(st)["ok"]
    assert sitio.diagnostico_relevo(st, usar_estimadas=True)["ok"]


def test_diagnostico_sem_argumento_acha_a_planta_e_dispensa_forge3d(monkeypatch, capsys):
    monkeypatch.setitem(sys.modules, "forge3d", None)
    assert sitio.main(["--diagnostico"]) == 2
    texto = capsys.readouterr().out
    assert "30 estimadas" in texto and "Açude 1" in texto and "render bloqueado" in texto


@pytest.mark.parametrize("pasta", ["sitio-araca-projeto", "sitio-araca-projeto/sitio-araca-projeto"])
def test_acha_a_planta_nas_duas_organizacoes(tmp_path, pasta):
    """No computador a pasta é simples; no GitHub ela veio repetida."""
    arquivo = tmp_path / pasta / "exportacoes" / "sitio-araca-dados.json"
    arquivo.parent.mkdir(parents=True)
    arquivo.write_text("{}", encoding="utf-8")
    assert caminhos.estado_padrao(tmp_path) == arquivo


# ---------- rodar_testes.py ----------
def test_rodar_testes_conta_pulado_e_falha(tmp_path, monkeypatch, capsys):
    (tmp_path / "test_exemplo_a.py").write_text(
        "import unittest\ndef test_pula():\n    raise unittest.SkipTest('falta X')\ndef test_ok():\n    pass\n")
    (tmp_path / "test_exemplo_b.py").write_text("import pytest\ndef test_com_fixture(tmp_path):\n    assert False\n")
    monkeypatch.setattr(rodar_testes, "PASTAS", [tmp_path])
    monkeypatch.syspath_prepend(str(tmp_path))
    assert rodar_testes.main(["test_exemplo_a"]) == 0
    texto = capsys.readouterr().out
    assert "falta X" in texto and "1 pulado" in texto
    assert rodar_testes.main(["test_exemplo_b"]) == 1
    monkeypatch.setitem(sys.modules, "pytest", None)
    capsys.readouterr()
    assert rodar_testes.main(["test_exemplo_b"]) == 0
    texto = capsys.readouterr().out
    assert "pip install pytest" in texto and "todos os testes passaram" not in texto
