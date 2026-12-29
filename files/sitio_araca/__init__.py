"""Motor da maquete do Sítio Araçá.

O pacote separa o que antes vivia num arquivo único:

- `caminhos`: raiz do pacote de arquivos e o registo de vistas.
- `validacao`: confere a planta e os parâmetros, com o nome do elemento errado.
- `cotas`: separação por fonte, resumo, pré-checagem e superfície.
- `malha`: triangulação de Delaunay, interpolação e grade.
- `modelo`: terreno, açudes, construções, copas e DSM.
- `faixa`: textos e composição da faixa do quadro.
- `render`: câmera, sol e chamada ao forge3d.
- `cli`: linha de comando e diagnósticos.

`files/sitio_forge3d.py` reexporta estes nomes para não quebrar chamadas antigas.

Invariantes que o pacote não relaxa:

- só cota com `fonte="medida"` entra na superfície, salvo `usar_estimadas=True`;
- o campo `fonte` nunca é reescrito;
- exagero vertical multiplica só o desenho; Z de cálculo fica em fator 1;
- fora do fecho das cotas usadas a célula fica NaN (sem dado), não zero.
"""
from .caminhos import EXAGERO_PADRAO, RAIZ, VISTAS_PATH
from .cli import main
from .cotas import (
    CONFIANCA,
    ROTULO_FONTE,
    confianca_da_fonte,
    diagnostico_relevo,
    formatar_diagnostico,
    norte_do_arquivo,
    preflight_cotas,
    resumo_cotas,
    resumo_em_texto,
    resumo_por_origem,
    separar_cotas,
    superficie_das_cotas,
)
from .faixa import compor_faixa, desenhar_norte, fonte, linhas_faixa
from .malha import (
    area_do_fecho,
    grade_da_imagem,
    malha_de_pontos,
    triangulos_delaunay,
)
from .modelo import distancia_ate_borda, distancia_ate_mascara, mascara_poligono, montar_modelo
from .render import (
    _compor_fundo,
    carregar_vistas,
    exagero_efetivo,
    pose_camera,
    renderizar,
)
from .validacao import DadosInvalidos, validar_planta

__all__ = [
    "CONFIANCA",
    "DadosInvalidos",
    "EXAGERO_PADRAO",
    "RAIZ",
    "ROTULO_FONTE",
    "VISTAS_PATH",
    "_compor_fundo",
    "area_do_fecho",
    "carregar_vistas",
    "compor_faixa",
    "confianca_da_fonte",
    "desenhar_norte",
    "diagnostico_relevo",
    "distancia_ate_borda",
    "distancia_ate_mascara",
    "exagero_efetivo",
    "formatar_diagnostico",
    "fonte",
    "grade_da_imagem",
    "linhas_faixa",
    "main",
    "malha_de_pontos",
    "mascara_poligono",
    "montar_modelo",
    "norte_do_arquivo",
    "pose_camera",
    "preflight_cotas",
    "renderizar",
    "resumo_cotas",
    "resumo_em_texto",
    "resumo_por_origem",
    "separar_cotas",
    "superficie_das_cotas",
    "triangulos_delaunay",
    "validar_planta",
]
