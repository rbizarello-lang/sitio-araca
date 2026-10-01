"""Quatro instantes de sol no marcador do sítio. Não calcula máscara: não há relevo medido."""
import json
from datetime import datetime
from pathlib import Path

import forge3d

LAT = -28.452738888888888
LON = -53.87703611111111
# hora local UTC-3. O par da manhã é inverno; o par da tarde é verão.
INSTANTES = [
    ("manha de inverno, instante 1", "2026-06-21 08:00"),
    ("manha de inverno, instante 2", "2026-06-21 10:00"),
    ("tarde de verao, instante 1", "2026-12-21 14:00"),
    ("tarde de verao, instante 2", "2026-12-21 16:00"),
]


def ler(sol):
    az = getattr(sol, "azimuth", None)
    el = getattr(sol, "elevation", None)
    if az is None:
        az, el = sol["azimuth"], sol["elevation"]
    return float(az), float(el)


saida = []
for nome, texto in INSTANTES:
    local = datetime.strptime(texto, "%Y-%m-%d %H:%M")
    utc = local.replace(hour=local.hour + 3)
    sol = forge3d.sun_position_utc(LAT, LON, utc.year, utc.month, utc.day, utc.hour, utc.minute)
    az, el = ler(sol)
    saida.append({
        "nome": nome,
        "hora_local": texto,
        "fuso": "UTC-3",
        "azimute_graus": round(az, 2),
        "elevacao_graus": round(el, 2),
    })

destino = Path(__file__).with_name("sol-sombra.json")
destino.write_text(json.dumps({
    "latitude": LAT,
    "longitude": LON,
    "fonte": "forge3d.sun_position_utc",
    "aviso": "Horas escolhidas para formar os dois pares. A máscara de sombra do sítio não foi calculada: não há superfície medida.",
    "instantes": saida,
}, ensure_ascii=False, indent=2), encoding="utf-8")
print(destino)
for item in saida:
    print(item["nome"], item["azimute_graus"], item["elevacao_graus"])
