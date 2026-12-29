"""Caminhos e constantes do pacote.

`RAIZ` é a pasta `files/`, onde ficam `vistas.json` e `imagem-base.jpg`.
`PROJETO` é a raiz do repositório, de onde sai o JSON exportado pela planta.
"""
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PROJETO = RAIZ.parent
VISTAS_PATH = RAIZ / "vistas.json"
EXAGERO_PADRAO = 1.5

# Padrões da linha de comando: dá para rodar o diagnóstico sem argumento nenhum.
# No computador a pasta do pacote é simples; no GitHub ela veio repetida.
_PACOTE = Path("sitio-araca-projeto")
_DADOS = Path("exportacoes") / "sitio-araca-dados.json"
CANDIDATOS_DADOS = (
    _PACOTE / _DADOS,
    _PACOTE / _PACOTE / _DADOS,
    _PACOTE / "forge3d" / "sitio-araca-dados.json",
)
IMAGEM_PADRAO = RAIZ / "imagem-base.jpg"


def estado_padrao(projeto=PROJETO):
    """Primeiro JSON de planta que existir, na ordem de preferência."""
    candidatos = [Path(projeto) / c for c in CANDIDATOS_DADOS]
    return next((c for c in candidatos if c.is_file()), candidatos[0])


def imagem_padrao():
    for nome in ("imagem-base.jpg", "imagem-base.png"):
        caminho = RAIZ / nome
        if caminho.is_file():
            return caminho
    return IMAGEM_PADRAO
