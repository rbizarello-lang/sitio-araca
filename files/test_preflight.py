"""Pré-checagem de cotas, superfície sem cota medida e distância até a borda.

Toda grade aqui é sintética. Nenhum dado do Sítio Araçá é gravado.
"""
import copy
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sitio_forge3d as sitio
from sitio_araca.modelo import distancia_ate_borda


def _estado(cotas, escala=1.0, w=100, h=100):
    return {"img": {"w": w, "h": h}, "escala": escala, "nome": "fixture", "cotas": cotas}


def _plano_medido():
    return [
        {"id": "a", "x": 10, "y": 10, "z": 10.0, "fonte": "medida"},
        {"id": "b", "x": 90, "y": 10, "z": 14.0, "fonte": "medida"},
        {"id": "c", "x": 10, "y": 90, "z": 6.0, "fonte": "medida"},
        {"id": "d", "x": 90, "y": 90, "z": 10.0, "fonte": "medida"},
    ]


def test_preflight_recusa_tudo_estimado():
    cotas = [{"x": 10, "y": 10, "z": 0, "fonte": "estimada"},
             {"x": 90, "y": 10, "z": 1, "fonte": "estimada"},
             {"x": 10, "y": 90, "z": 2, "fonte": "estimada"}]
    antes = copy.deepcopy(cotas)
    rel = sitio.preflight_cotas(cotas, img_w=100, img_h=100, escala=1.0)
    assert rel["ok"] is False
    assert rel["pontos_usados"] == 0
    assert any("--usar-estimadas" in b for b in rel["bloqueios"])
    assert cotas == antes
    com = sitio.preflight_cotas(cotas, img_w=100, img_h=100, escala=1.0, usar_estimadas=True)
    assert com["ok"] is True
    assert com["pontos_usados"] == 3
    assert com["resumo"]["medidas"] == 0
    assert any("estimado" in a for a in com["avisos"])
    assert cotas == antes
    assert all(c["fonte"] == "estimada" for c in cotas)


def test_preflight_exige_tres_pontos():
    cotas = _plano_medido()[:2]
    rel = sitio.preflight_cotas(cotas, img_w=100, img_h=100, escala=1.0)
    assert rel["ok"] is False
    assert "3 cotas" in rel["bloqueios"][0]
    tres = sitio.preflight_cotas(_plano_medido()[:3], img_w=100, img_h=100, escala=1.0)
    assert tres["ok"] is True
    assert tres["triangulos"] == 1


def test_preflight_recusa_pontos_alinhados():
    cotas = [
        {"x": 10, "y": 10, "z": 0, "fonte": "medida"},
        {"x": 50, "y": 50, "z": 1, "fonte": "medida"},
        {"x": 90, "y": 90, "z": 2, "fonte": "medida"},
    ]
    rel = sitio.preflight_cotas(cotas, img_w=100, img_h=100, escala=1.0)
    assert rel["ok"] is False
    assert any("alinhadas" in b for b in rel["bloqueios"])


def test_preflight_xy_repetido_e_coordenada_invalida():
    cotas = _plano_medido() + [
        {"x": 10, "y": 10, "z": 99, "fonte": "medida"},
        {"x": 50, "y": 50, "z": None, "fonte": "medida"},
    ]
    rel = sitio.preflight_cotas(cotas, img_w=100, img_h=100, escala=1.0)
    assert rel["ok"] is True
    assert any("repetem o mesmo XY" in a for a in rel["avisos"])
    assert any("coordenada inválida" in a for a in rel["avisos"])
    assert rel["pontos_usados"] == 4


def test_preflight_escala_invalida_bloqueia():
    rel = sitio.preflight_cotas(_plano_medido(), img_w=100, img_h=100, escala=0)
    assert rel["ok"] is False
    assert any("escala" in b for b in rel["bloqueios"])


def test_superficie_ignora_coordenada_invalida_sem_derrubar():
    cotas = _plano_medido() + [{"x": 50, "y": 50, "z": "abc", "fonte": "medida"}]
    xs = np.array([20.0, 40.0])
    ys = np.array([20.0, 40.0])
    X, Y = np.meshgrid(xs, ys)
    Z, anotacoes = sitio.superficie_das_cotas(cotas, 1.0, X, Y)
    assert np.isfinite(Z).any()
    assert any(a["motivo"] == "coordenada inválida, fora da malha" for a in anotacoes)
    assert cotas[-1]["fonte"] == "medida"


def test_sem_cota_medida_a_grade_fica_sem_dado():
    st = _estado([{"x": 10, "y": 10, "z": 0, "fonte": "estimada"},
                  {"x": 90, "y": 10, "z": 1, "fonte": "estimada"},
                  {"x": 10, "y": 90, "z": 2, "fonte": "estimada"}])
    sem = sitio.montar_modelo(st, 1.0, 1.5)
    assert np.isnan(sem["DSM"]).all()
    com = sitio.montar_modelo(st, 1.0, 1.5, usar_estimadas=True)
    assert np.isfinite(com["DSM"]).any()
    assert com["resumo"]["medidas"] == 0
    assert st["cotas"][0]["fonte"] == "estimada"


def test_renderizar_recusa_quadros_baixos_antes_de_importar_forge3d():
    st = _estado(_plano_medido())
    try:
        sitio.renderizar(st, "nao-existe.jpg", {"alvo": [0, 0, 0], "direcao": [0, 1, 0],
                                               "distancia": 10, "fov_y": 40},
                         100, 100, 1.0, 1.5, "2026-01-01", "12:00", 8, 1, "saida.jpg")
    except ValueError as exc:
        assert "quadros" in str(exc)
    else:
        raise AssertionError("quadros 8 deveria falhar antes do render")


def test_renderizar_bloqueia_sem_cota_medida():
    st = _estado([{"x": 10, "y": 10, "z": 0, "fonte": "estimada"},
                  {"x": 90, "y": 10, "z": 1, "fonte": "estimada"},
                  {"x": 10, "y": 90, "z": 2, "fonte": "estimada"}])
    try:
        sitio.renderizar(st, "nao-existe.jpg", {"alvo": [0, 0, 0], "direcao": [0, 1, 0],
                                               "distancia": 10, "fov_y": 40},
                         100, 100, 1.0, 1.5, "2026-01-01", "12:00", 96, 1, "saida.jpg")
    except sitio.RelevoBloqueado as exc:
        assert "--usar-estimadas" in str(exc)
    else:
        raise AssertionError("sem cota medida deveria bloquear")


def test_distancia_ate_borda_satura_e_respeita_dentro_fora():
    m = np.zeros((41, 41), dtype=bool)
    m[18:23, 18:23] = True
    d = distancia_ate_borda(m, 1.0, limite_m=4.0)
    # Dentro do bloco: centro a duas células da borda, mais uma pela convenção antiga.
    assert abs(float(d[20, 20]) - 3.0) < 1e-6
    # Fora, colado ao bloco: uma célula.
    assert abs(float(d[20, 23]) - 1.0) < 1e-6
    # Longe: satura no limite, sem varrer a imagem inteira.
    assert abs(float(d[0, 0]) - 4.0) < 1e-6
    assert abs(float(d[20, 16]) - 2.0) < 1e-6

def test_distancia_ate_borda_casos_vazios():
    vazia = np.zeros((5, 5), dtype=bool)
    assert np.all(distancia_ate_borda(vazia, 1.0, limite_m=2.0) == 2.0)
    cheia = np.ones((5, 5), dtype=bool)
    assert np.all(distancia_ate_borda(cheia, 1.0, limite_m=2.0) == 2.0)


def test_faixa_traz_contagem_por_origem():
    resumo = sitio.resumo_cotas([
        {"x": 0, "y": 0, "z": 1, "fonte": "estimada"},
        {"x": 1, "y": 0, "z": 1, "fonte": "gps"},
        {"x": 2, "y": 0, "z": 1},
    ])
    linhas = sitio.linhas_faixa("fixture", None, "2026-01-01", "12:00", 1.5, 0.2, 1, 1, resumo=resumo)
    texto = " ".join(linhas)
    assert "Cotas: 3 cotas" in texto
    assert "Nenhuma cota medida" in texto
    assert "Relevo ainda estimado." in texto
    assert "Cotas sem fonte ficam fora da superfície." in texto


def test_diagnostico_real_nao_promove_fonte():
    cotas = [{"x": 10, "y": 10, "z": 0, "fonte": "estimada"},
             {"x": 90, "y": 10, "z": 1, "fonte": "estimada"},
             {"x": 10, "y": 90, "z": 2, "fonte": "estimada"}]
    diag = sitio.diagnostico_relevo(_estado(cotas))
    assert diag["ok"] is False
    assert diag["resumo"]["estimadas"] == 3
    texto = sitio.formatar_diagnostico(diag)
    assert "render bloqueado" in texto
    assert "--usar-estimadas" in texto
    assert all(c["fonte"] == "estimada" for c in cotas)


def main():
    test_preflight_recusa_tudo_estimado()
    test_preflight_exige_tres_pontos()
    test_preflight_recusa_pontos_alinhados()
    test_preflight_xy_repetido_e_coordenada_invalida()
    test_preflight_escala_invalida_bloqueia()
    test_superficie_ignora_coordenada_invalida_sem_derrubar()
    test_sem_cota_medida_a_grade_fica_sem_dado()
    test_renderizar_recusa_quadros_baixos_antes_de_importar_forge3d()
    test_renderizar_bloqueia_sem_cota_medida()
    test_distancia_ate_borda_satura_e_respeita_dentro_fora()
    test_distancia_ate_borda_casos_vazios()
    test_faixa_traz_contagem_por_origem()
    test_diagnostico_real_nao_promove_fonte()
    print("preflight ok")


if __name__ == "__main__":
    main()
