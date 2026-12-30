"""Aplica as dimensões de medidas.json às peças da planta. Usado por gerar_dados.py."""
import json
from pathlib import Path


def ler():
    return json.loads((Path(__file__).parent / "medidas.json").read_text(encoding="utf-8"))["medidas"]


def extensao(it, eixo):
    """Tamanho da peça no eixo. Nas construções de quatro cantos, mede a própria parede, que pode estar um pouco girada."""
    k, p = "xz".index(eixo), it["pts"]
    if it["tipo"] == "construcao" and len(p) == 4:
        a, b = (p[0], p[1]) if eixo == "x" else (p[1], p[2])
        return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5
    v = [q[k] for q in p]
    return max(v) - min(v)


def mover(it, dx, dz):
    it["pts"] = [[round(x + dx, 3), round(z + dz, 3)] for x, z in it["pts"]]


def aplicar(itens, medidas):
    por = {i["id"]: i for i in itens}
    for m in medidas:
        r, v = m.get("muda"), m["valor"]
        if not r:
            continue
        pecas, dx, dz = [por[i] for i in r["itens"]], 0.0, 0.0
        if r["tipo"] == "lado":
            k = "xz".index(r["eixo"])
            lados = [q[k] for q in pecas[0]["pts"]]
            fixo = {"min": min(lados), "max": max(lados), "meio": (min(lados) + max(lados)) / 2}[r["fixo"]]
            f = v / extensao(pecas[0], r["eixo"])
            for p in pecas:
                p["pts"] = [[round(fixo + (c - fixo) * f, 3) if j == k else c for j, c in enumerate(q)] for q in p["pts"]]
            solto = max(lados) if r["fixo"] == "min" else min(lados)
            anda = (solto - fixo) * (f - 1)
            dx, dz = (anda, 0.0) if k == 0 else (0.0, anda)
        elif r["tipo"] == "trecho":
            p = pecas[0]
            a, b = p["pts"][r["de"]], p["pts"][r["ate"]]
            c = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5
            dx, dz = (b[0] - a[0]) * (v / c - 1), (b[1] - a[1]) * (v / c - 1)
            p["pts"][r["ate"]] = [round(b[0] + dx, 3), round(b[1] + dz, 3)]
            if r["ate"] == 0 and "pedestre" in p:
                p["pedestre"] = [round(p["pedestre"][0] + dx, 3), round(p["pedestre"][1] + dz, 3)]
        elif r["tipo"] == "avanco":  # a frente da peça fica v metros atrás da frente da peça "de"
            dz = max(q[1] for q in por[r["de"]]["pts"]) - v - max(q[1] for q in pecas[0]["pts"])
            mover(pecas[0], 0, dz)
        elif r["tipo"] == "campo":
            alvo, *resto = r["campo"].split(".")
            if resto:
                pecas[0][alvo][resto[0]] = v
            else:
                pecas[0][alvo] = v
        elif r["tipo"] == "param":
            pecas[0].setdefault("medidas", {})[r["campo"]] = v
        else:
            raise ValueError(f"tipo desconhecido em {m['id']}: {r['tipo']}")
        if abs(dx) > 1e-6 or abs(dz) > 1e-6:
            for i in r.get("leva", []):
                mover(por[i], dx, dz)
    return itens
