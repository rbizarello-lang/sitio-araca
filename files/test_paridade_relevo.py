"""Paridade entre o relevo da planta (JS) e a malha do Python.

Num plano, a spline de placa fina da planta e a interpolação linear por
triângulos têm de devolver o mesmo Z. É o único caso em que as duas
implementações precisam concordar exatamente; fora dele, os métodos divergem
de propósito (a planta suaviza, o render triangula).

Requer Node.js. Sem node, ou sem o código-fonte da planta (que não está no
GitHub), o teste é marcado como pulado e não falha.
"""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import sitio_forge3d as sitio
from sitio_araca.caminhos import estado_padrao

HARNESS = AQUI / "paridade_relevo.js"
CANDIDATOS_JS = [
    AQUI.parent / "sitio-araca-projeto" / "fonte" / "js" / "03-relevo.js",
]


def _achar_relevo_js():
    for caminho in CANDIDATOS_JS:
        if caminho.is_file():
            return caminho
    return None


def _rodar_js(relevo_js, estado, pontos, w=100, h=100):
    with tempfile.TemporaryDirectory() as tmp:
        entrada = Path(tmp) / "entrada.json"
        entrada.write_text(json.dumps({
            "st": estado, "W": w, "H": h, "pontos": [[float(x), float(y)] for x, y in pontos],
        }), encoding="utf-8")
        saida = subprocess.run(
            ["node", str(HARNESS), str(relevo_js), str(entrada)],
            check=True, capture_output=True, text=True, encoding="utf-8",
        )
    return json.loads(saida.stdout)


def _plano():
    """Cotas em pixels, escala 1 m/px, sobre o plano z = 0,3x − 0,2y + 12."""
    xy = [(0, 0), (70, 0), (100, 40), (70, 100), (0, 100), (-20, 40)]
    cotas = [{"id": f"c{i}", "x": x, "y": y, "z": 0.3 * x - 0.2 * y + 12, "fonte": "medida"}
             for i, (x, y) in enumerate(xy)]
    return cotas, xy


def test_paridade_num_plano():
    relevo_js = _achar_relevo_js()
    if relevo_js is None:
        raise unittest.SkipTest("03-relevo.js não encontrado")
    if shutil.which("node") is None:
        raise unittest.SkipTest("node não instalado")
    cotas, _ = _plano()
    estado = {"escala": 1.0, "cotas": cotas, "norte": 0}
    amostras = [(x, y) for x in (5, 25, 45, 65) for y in (5, 25, 45, 65)]
    amostras += [(10, 60), (55, 15), (75, 70)]

    xy = np.array([[c["x"], c["y"]] for c in cotas], dtype=float)
    z = np.array([c["z"] for c in cotas], dtype=float)
    py = np.array([
        float(sitio.malha_de_pontos(xy, z, np.array([[p[0]]]), np.array([[p[1]]]))[0, 0])
        for p in amostras
    ])

    js = _rodar_js(relevo_js, estado, amostras)
    assert js["n"] == len(cotas)
    assert abs(js["zmin"] - z.min()) < 1e-9
    assert abs(js["zmax"] - z.max()) < 1e-9
    erro = np.abs(np.array(js["valores"], dtype=float) - py)
    assert float(erro.max()) < 0.01, f"plano divergiu em {erro.max():.4f} m"


def test_paridade_com_estado_real_sem_gravar_nada():
    """Com o JSON real, confere que a planta lê as mesmas 30 cotas e o mesmo envelope."""
    relevo_js = _achar_relevo_js()
    if relevo_js is None or shutil.which("node") is None:
        raise unittest.SkipTest("falta node ou a fonte da planta")
    exportacoes = estado_padrao()
    if not exportacoes.is_file():
        raise unittest.SkipTest("exportação não encontrada")
    st = json.loads(exportacoes.read_text(encoding="utf-8"))
    st = st.get("dados", st)
    cotas = st["cotas"]
    amostras = [(float(c["x"]), float(c["y"])) for c in cotas[:6]]
    js = _rodar_js(relevo_js, {"escala": st["escala"], "cotas": cotas}, amostras,
                   w=st["img"]["w"], h=st["img"]["h"])
    zs = np.array([float(c["z"]) for c in cotas])
    assert js["n"] == len(cotas)
    assert abs(js["zmin"] - zs.min()) < 1e-9
    assert abs(js["zmax"] - zs.max()) < 1e-9
    assert all(np.isfinite(v) for v in js["valores"])
    assert all(zs.min() - 10 <= v <= zs.max() + 10 for v in js["valores"])
    assert all(c["fonte"] == "estimada" for c in cotas)


def main():
    try:
        test_paridade_num_plano()
        test_paridade_com_estado_real_sem_gravar_nada()
    except unittest.SkipTest as motivo:
        print("paridade pulada:", motivo)
    else:
        print("paridade ok")


if __name__ == "__main__":
    main()
