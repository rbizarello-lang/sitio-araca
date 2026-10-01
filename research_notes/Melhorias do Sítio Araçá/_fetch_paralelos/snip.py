import pathlib, re
base = pathlib.Path(__file__).parent
root = base.parent.parent / "_fetch"

def show(path, needles, window=180):
    print("\n####", path.name, path.stat().st_size)
    t = path.read_text(encoding="utf-8", errors="ignore")
    low = t.lower()
    for n in needles:
        i = low.find(n.lower())
        print(f"-- {n}: {i}")
        if i >= 0:
            frag = t[max(0, i-80): i+window]
            frag = re.sub(r"\s+", " ", frag)
            print(frag[:320])

show(base / "cesium_changes.md", ["vertical exaggeration", "terrain exaggeration", "1.135", "2026-"], 220)
# first changelog heading
t = (base / "cesium_changes.md").read_text(encoding="utf-8", errors="ignore")
print("CESIUM HEAD", t[:500].replace("\n", " | "))

show(base / "gsplat_readme.md", ["orbit", "Keyboard", "focal"], 240)
show(base / "streetview.html", ["360", "private", "contribute", "publish"], 160)
show(base / "sketchup_scenes.html", ["Last updated", "Camera Location", "Shadow Settings"], 160)
walk = root / "sketchup_walk.html"
if walk.exists():
    show(walk, ["Last updated", "Walk", "collision"], 180)
poly = root / "polycam.html"
if poly.exists():
    show(poly, ["15s to 15m", "Virtual Walkthrough", "orbiting"], 200)
