"""Render do Sítio Araçá a partir do JSON da planta e da imagem de satélite.

Este arquivo é a fachada do pacote `sitio_araca`; a implementação mora nos
módulos ao lado. Use igual ao de antes:

    python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --vista geral --saida geral.jpg

Diagnóstico rápido, sem gravar imagem (sem argumento nenhum ele lê a última
exportação do repositório e a imagem base de `files/`):

    python sitio_forge3d.py --diagnostico
    python sitio_forge3d.py sitio-araca-dados.json imagem-base.jpg --diagnostico

O registo das câmeras é vistas.json, no plano local da planta, em metros.
A superfície usa só cota com fonte "medida", em malha de triângulos, a menos
que se passe --usar-estimadas. Com essa opção, cota estimada e cota sem fonte
entram na mesma malha e a faixa avisa que o relevo usa cota estimada. O campo
fonte não vira "medida". Célula fora do fecho dos pontos usados fica sem dado.
O exagero vertical multiplica só o relevo.
Volume e declividade leem o Z anterior a esse fator.

forge3d entra só na hora de gravar o JPEG. Sem esse pacote, a geometria, a
faixa e o registo continuam importáveis.
"""
import sys

from sitio_araca import *  # noqa: F401,F403
from sitio_araca.caminhos import EXAGERO_PADRAO, RAIZ, VISTAS_PATH
from sitio_araca.cli import main as _cli_main
from sitio_araca.faixa import FONTES, FONTES_NEGRITO, _altura, _quebrar
from sitio_araca.malha import _bary, _circunferencia
from sitio_araca.modelo import INCL, _amostra, _chamfer
from sitio_araca.render import QUADROS_MINIMOS, RelevoBloqueado


def main(argv=None):
    return _cli_main(argv)


if __name__ == "__main__":
    sys.exit(main())
