"""Onde ficam o app e os arquivos de referência.

A pasta do app pode ter outro nome e estar um nível abaixo, como na cópia
"Atualização 26-12-2026/Maquete interativa". Por isso a referência é procurada
nas pastas acima do app, da mais próxima para a mais distante.
"""
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
DADOS = APP / "dados"


def referencia(*opcoes, app=APP):
    """Primeiro arquivo que existir, entre as opções, em até três pastas acima do app."""
    for pasta in list(app.parents)[:3]:
        for opcao in opcoes:
            if (pasta / opcao).is_file():
                return pasta / opcao
    raise SystemExit(f"Não encontrei {' nem '.join(opcoes)} nas pastas acima de {app}. "
                     "Deixe a pasta da maquete dentro da pasta do projeto do sítio.")


def planta():
    """O JSON exportado: a pasta aparece simples no computador e repetida no GitHub."""
    return referencia("sitio-araca-projeto/exportacoes/sitio-araca-dados.json",
                      "sitio-araca-projeto/sitio-araca-projeto/exportacoes/sitio-araca-dados.json")
