import re
import pathlib

p = pathlib.Path(__file__).parent
for name in ["bing.html", "bing2.html", "pix.html"]:
    t = (p / name).read_text(encoding="utf-8", errors="ignore")
    print("====", name, "len", len(t))
    titles = re.findall(r"<h2[^>]*>(.*?)</h2>", t, re.I | re.S)
    print("h2", len(titles))
    for h in titles[:15]:
        h = re.sub("<[^>]+>", "", h)
        h = re.sub(r"\s+", " ", h).strip()
        print(" T:", h[:200])
    cites = re.findall(r"<cite[^>]*>(.*?)</cite>", t, re.I | re.S)
    print("cite", len(cites))
    for c in cites[:15]:
        c = re.sub("<[^>]+>", "", c)
        c = re.sub(r"\s+", " ", c).strip()
        print(" C:", c[:180])
    caps = re.findall(r'class="b_caption"[^>]*>(.*?)</p>', t, re.I | re.S)
    print("cap", len(caps))
    for c in caps[:10]:
        c = re.sub("<[^>]+>", " ", c)
        c = re.sub(r"\s+", " ", c).strip()
        print(" P:", c[:280])
