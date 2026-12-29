"""Roda os testes do repositório de uma vez.

    python files/rodar_testes.py                # todos
    python files/rodar_testes.py test_build     # um módulo só

Varre `files/` e `sitio-araca-projeto/fonte/` atrás de `test_*.py`, importa cada
módulo e chama cada função `test_*`. Uma exceção vira falha com rastro completo;
no fim o código de saída é 1 se algo falhou.

Módulo que importa o pytest é entregue a ele. Sem o pytest instalado, esse
módulo é pulado, e o resumo diz isso.
"""
import importlib
import inspect
import sys
import traceback
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTAS = [RAIZ / "files", RAIZ / "sitio-araca-projeto" / "fonte"]


def pastas_existentes():
    return [p for p in PASTAS if p.is_dir()]


def caminhos_de_teste():
    """(pasta, nome do módulo) de cada test_*.py, em ordem estável."""
    vistos = set()
    for pasta in pastas_existentes():
        for arquivo in sorted(pasta.glob("test_*.py")):
            if arquivo.stem in vistos:
                continue
            vistos.add(arquivo.stem)
            yield pasta, arquivo.stem


def _usa_pytest(arquivo):
    return any(linha.strip() == "import pytest" for linha in arquivo.read_text(encoding="utf-8").splitlines())


def _rodar_no_pytest(arquivo):
    """True se passou, False se falhou, None se o pytest não está instalado."""
    try:
        import pytest
    except ImportError:
        return None
    return pytest.main([str(arquivo), "-q"]) == 0


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    alvo = argv[0] if argv else None
    if alvo and alvo.endswith(".py"):
        alvo = alvo[:-3]

    for pasta in pastas_existentes():
        texto = str(pasta)
        if texto not in sys.path:
            sys.path.insert(0, texto)

    rodados = 0
    falhas = 0
    pulados = 0
    for pasta, nome in caminhos_de_teste():
        if alvo and nome != alvo:
            continue
        rodados += 1
        arquivo = pasta / f"{nome}.py"
        if _usa_pytest(arquivo):
            passou = _rodar_no_pytest(arquivo)
            if passou is None:
                pulados += 1
                print(f"PULADO {nome}: precisa do pytest (pip install pytest)")
            elif not passou:
                falhas += 1
                print(f"FALHA {nome}")
            continue
        try:
            modulo = importlib.import_module(nome)
        except Exception:
            falhas += 1
            print(f"FALHA ao importar {nome} ({pasta.name})")
            traceback.print_exc()
            continue
        testes = [(n, f) for n, f in inspect.getmembers(modulo, inspect.isfunction)
                  if n.startswith("test_")]
        if not testes:
            print(f"--    {nome}: nenhum teste")
            continue
        for nome_fn, fn in testes:
            try:
                fn()
            except unittest.SkipTest as motivo:
                pulados += 1
                print(f"PULADO {nome}.{nome_fn}: {motivo}")
            except Exception:
                falhas += 1
                print(f"FALHA {nome}.{nome_fn}")
                traceback.print_exc()
            else:
                print(f"ok    {nome}.{nome_fn}")

    if alvo and rodados == 0:
        print(f"nenhum módulo chamado {alvo}")
        return 2
    print()
    resumo = f"{falhas} falha(s)" if falhas else "nenhuma falha" if pulados else "todos os testes passaram"
    print(resumo + (f", {pulados} pulado(s)" if pulados else ""))
    return 1 if falhas else 0


if __name__ == "__main__":
    sys.exit(main())
