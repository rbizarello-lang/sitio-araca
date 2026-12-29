"""Linha de comando do render e do diagnóstico de relevo."""
import argparse
import datetime
import json
import sys
from pathlib import Path

from .caminhos import estado_padrao, imagem_padrao
from .cotas import diagnostico_relevo, formatar_diagnostico, preflight_cotas
from .render import (
    QUADROS_MINIMOS,
    RelevoBloqueado,
    carregar_vistas,
    exagero_efetivo,
    renderizar,
)
from .validacao import exigir_finito, exigir_positivo, validar_planta


def _positivo(tipo):
    def ler(texto):
        try:
            valor = tipo(texto)
            exigir_positivo("o valor", valor)
        except ValueError:
            raise argparse.ArgumentTypeError(f"precisa ser um número maior que zero; veio {texto!r}")
        return valor
    return ler


def _graus(limite):
    def ler(texto):
        try:
            valor = exigir_finito("o valor", float(texto))
        except ValueError:
            valor = None
        if valor is None or abs(valor) > limite:
            raise argparse.ArgumentTypeError(f"precisa ficar entre -{limite} e {limite} graus; veio {texto!r}")
        return valor
    return ler


def _no_formato(formato, exemplo):
    def ler(texto):
        try:
            datetime.datetime.strptime(texto, formato)
        except ValueError:
            raise argparse.ArgumentTypeError(f"use uma data ou hora real, como {exemplo}; veio {texto!r}")
        return texto
    return ler


def construir_parser(por_nome):
    ap = argparse.ArgumentParser(
        description="Render do Sítio Araçá a partir do JSON da planta e da imagem de satélite.",
    )
    ap.add_argument("dados", nargs="?", default=str(estado_padrao()),
                    help="JSON exportado pela planta (padrão: a última exportação do repositório)")
    ap.add_argument("imagem", nargs="?", default=str(imagem_padrao()),
                    help="imagem base em JPEG/PNG (padrão: files/imagem-base.jpg)")
    ap.add_argument("--vista", choices=sorted(por_nome), default="geral")
    ap.add_argument("--largura", type=_positivo(int), default=1080)
    ap.add_argument("--altura", type=_positivo(int), default=1350)
    ap.add_argument("--resolucao", type=_positivo(float), default=0.2, help="metros por célula do desenho, não acurácia")
    ap.add_argument("--exagero", type=_positivo(float), default=None, help="só do relevo; omissão usa 1,5, ou o fator gravado na vista")
    ap.add_argument("--data", type=_no_formato("%Y-%m-%d", "2026-09-28"), default="2026-09-28")
    ap.add_argument("--hora", type=_no_formato("%H:%M", "15:00"), default="15:00", help="hora local (UTC-3)")
    ap.add_argument("--quadros", type=_positivo(int), default=96, help=f"amostras por pixel; mínimo {QUADROS_MINIMOS}")
    ap.add_argument("--blocos", type=_positivo(int), default=2)
    ap.add_argument("--saida", default="sitio-forge3d.jpg")
    ap.add_argument("--lat", type=_graus(90), default=-28.39, help="latitude do sítio, para o sol")
    ap.add_argument("--lon", type=_graus(180), default=-53.92, help="longitude do sítio, para o sol")
    ap.add_argument(
        "--usar-estimadas",
        action="store_true",
        help="inclui cota estimada e cota sem fonte na malha; a faixa avisa",
    )
    ap.add_argument(
        "--diagnostico",
        action="store_true",
        help="só relata o que o render conseguiria fazer, sem gravar imagem",
    )
    return ap


def _ler_estado(caminho):
    arquivo = Path(caminho)
    if not arquivo.is_file():
        raise FileNotFoundError(f"JSON da planta não encontrado: {arquivo}")
    try:
        bruto = json.loads(arquivo.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise ValueError(f"o JSON da planta não é válido ({exc.lineno}:{exc.colno}): {exc.msg}") from exc
    st = bruto.get("dados", bruto) if isinstance(bruto, dict) else bruto
    if not isinstance(st, dict) or "cotas" not in st:
        raise ValueError("o arquivo não parece ser uma exportação da planta: falta a lista de cotas.")
    validar_planta(st)
    return st


def _avisar(avisos):
    for aviso in avisos:
        print("aviso:", aviso, file=sys.stderr)


def main(argv=None):
    registo, por_nome = carregar_vistas()
    ap = construir_parser(por_nome)
    a = ap.parse_args(argv)
    vista = por_nome[a.vista]
    if vista.get("sistema") != "plano local da planta":
        print("a vista não está no plano local da planta", file=sys.stderr)
        return 2
    try:
        st = _ler_estado(a.dados)
    except (OSError, ValueError) as exc:
        print(f"erro: {exc}", file=sys.stderr)
        return 2

    if a.diagnostico:
        diag = diagnostico_relevo(st, usar_estimadas=a.usar_estimadas)
        print(formatar_diagnostico(diag))
        return 0 if diag["ok"] else 2

    rel = preflight_cotas(
        st.get("cotas") or [], img_w=(st.get("img") or {}).get("w"),
        img_h=(st.get("img") or {}).get("h"), escala=st.get("escala"),
        usar_estimadas=a.usar_estimadas,
    )
    _avisar(rel["avisos"])
    if not rel["ok"]:
        print(formatar_diagnostico(diagnostico_relevo(st, usar_estimadas=a.usar_estimadas)), file=sys.stderr)
        for b in rel["bloqueios"]:
            print("BLOQUEIO:", b, file=sys.stderr)
        return 2

    exagero = exagero_efetivo(vista, a.exagero)
    try:
        renderizar(
            st, a.imagem, vista, a.largura, a.altura, a.resolucao, exagero,
            a.data, a.hora, a.quadros, a.blocos, a.saida,
            usar_estimadas=a.usar_estimadas, lat=a.lat, lon=a.lon, vista_nome=a.vista,
        )
    except ModuleNotFoundError as exc:
        if exc.name == "forge3d":
            print(
                "forge3d não está instalado; a geometria e a faixa seguem no módulo, sem JPEG novo.\n"
                "instale com: pip install forge3d",
                file=sys.stderr,
            )
            return 2
        raise
    except (RelevoBloqueado, FileNotFoundError, ValueError, RuntimeError) as exc:
        print(f"erro: {exc}", file=sys.stderr)
        return 2
    return 0
