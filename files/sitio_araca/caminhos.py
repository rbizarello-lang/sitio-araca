"""Caminhos e constantes do pacote.

`RAIZ` é a pasta `files/`, onde ficam `vistas.json` e `imagem-base.jpg`.
`PROJETO` é a raiz do repositório, de onde sai o JSON exportado pela planta.
"""
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PROJETO = RAIZ.parent
VISTAS_PATH = RAIZ / "vistas.json"
EXAGERO_PADRAO = 1.5

# padrões da linha de comando: dá para rodar o diagnóstico sem argumento nenhum
DADOS_PADRAO = PROJETO / "sitio-araca-projeto" / "exportacoes" / "sitio-araca-dados.json"
DADOS_ALTERNATIVOS = (PROJETO / "sitio-araca-projeto" / "forge3d" / "sitio-araca-dados.json",
                      RAIZ / "versoes-importadas.json")
IMAGEM_PADRAO = RAIZ / "imagem-base.jpg"


def estado_padrao():
    """Primeiro JSON de planta que existir, na ordem de preferência."""
    for caminho in (DADOS_PADRAO, *DADOS_ALTERNATIVOS):
        if caminho.is_file():
            return caminho
    return DADOS_PADRAO


def imagem_padrao():
    for nome in ("imagem-base.jpg", "imagem-base.png"):
        caminho = RAIZ / nome
        if caminho.is_file():
            return caminho
    return IMAGEM_PADRAO
