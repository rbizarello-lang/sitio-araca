# Probe forge3d

1º de outubro de 2026. Teste só de instalação e de adaptador, no `.venv` do projeto. Nenhum render do sítio foi executado. `files/sitio_forge3d.py` não foi editado.

## Python do venv

O ambiente foi criado com o Python já presente no PC, sem alterar o Python global.

- Executável: `C:\Users\User\Documents\Projeto Sítio Araçá\.venv\Scripts\python.exe`
- Versão: `3.14.6 (tags/v3.14.6:c63aec6, Jun 10 2026, 10:26:10) [MSC v.1944 64 bit (AMD64)]`

## Instalação

`pip install --only-binary=:all: forge3d` concluiu sem compilação.

Wheel usado: `forge3d-1.40.0-cp310-abi3-win_amd64.whl`.

Versão importada: `1.40.0`.

Não houve erro de pip.

## Saída literal do probe

Comando equivalente:

```python
import forge3d
print(getattr(forge3d, '__version__', 'sem versão'))
print(forge3d.device_probe())
```

Saída:

```text
1.40.0
{'status': 'ok', 'name': 'AMD Radeon RX 580 2048SP', 'vendor': 4098, 'device': 28639, 'device_type': 'DiscreteGpu', 'backend': 'Vulkan', 'driver': 'AMD proprietary driver', 'driver_info': '26.5.2 (AMD proprietary shader compiler)', 'software_fallback': False}
```

`device_probe` existe e está documentado como teste de adaptador que não levanta exceção. O dicionário acima é a saída desse teste. O nome do adaptador é o que o probe devolveu: `AMD Radeon RX 580 2048SP`. `software_fallback` veio `False`. Isso não é um quadro renderizado do sítio.

## Render do sítio

> Atualização de 28/12/2026: o JSON da planta já está no repositório e há imagens em `renders/`, feitas com cotas estimadas. O parágrafo abaixo vale para 01/10/2026.

Continua impossível por falta do JSON da planta. Não há arquivo de dados da planta neste projeto (nenhum `*dados*.json`; em `files/` só estão `versoes-importadas.json` e `vistas.json`). Nenhum JPEG novo foi gerado.
