#!/usr/bin/env python3
"""Compose les paysages du carnet : app/vendor/paysages/*.webp

    python3 app/tools/paysages/paysages.py [taille] [dossier] [filtre]

Chaque image est calculée (rendu.c), aucune n'est une photo ni ne représente un lieu précis.
Le nom dit le paysage puis le climat : cote-s1 = côte, sud. s sud, n nord, t tropiques, a aride.
"""
import subprocess, sys, pathlib, tempfile, os
from PIL import Image, ImageEnhance
import numpy as np
rng = np.random.default_rng(7)
HERE = pathlib.Path(__file__).resolve().parent
MATIN = "sun=ffcfa6 skh=e4d8cf mist=d6d0cc skz=6f9cbc"
SOIR = "sun=ffb27c skh=e8c7ae mist=d9bfae skz=7d92ad"
CLAIR = "sun=ffe6c4 skh=d3dde0 mist=ccd8dc skz=4f8ab0"
GRIS = "sun=e9e4da skh=cfd4d6 mist=c6cdd0 skz=93a5b1"
SUD = "grass=767a48 soil=b09a6a rock=a39478 tree=3a4a2a"
NORD = "grass=5f6f42 soil=7f7a5a rock=77736c tree=2b3a2a"
TROP = "grass=4c6b35 soil=8d8257 rock=6f695c tree=27431f water=0b5a60"
P = {
# côtes
"cote-s1": f"type=cote seed=5 wl=0 amp=.09 x=.60 pos=.5 alt=.05 y=.05 fog=.4 az=1.5 el=.38 water=0c5060 {SUD} {CLAIR}",
"cote-s2": f"type=cote seed=14 wl=0 amp=.08 x=.62 pos=.5 alt=.03 y=.2 fog=.55 az=1.2 el=.2 water=0d4456 {SUD} {SOIR}",
"cote-s3": f"type=cote seed=23 wl=0 amp=.07 x=.38 pos=.5 alt=.045 y=.4 fog=.4 az=-1.4 el=.45 water=0a5a66 forest=1 {SUD} {CLAIR}",
"cote-s4": f"type=cote seed=31 wl=0 amp=.10 x=.61 pos=.5 alt=.02 y=.6 fog=.7 az=.9 el=.16 water=113f52 {SUD} {MATIN}",
"cote-n1": f"type=cote seed=44 wl=0 amp=.10 x=.61 pos=.5 alt=.05 y=.1 fog=.8 az=1.3 el=.3 water=16404a {NORD} {GRIS}",
"cote-n2": f"type=cote seed=52 wl=0 amp=.12 x=.36 pos=.5 alt=.04 y=.35 fog=.5 az=-1.3 el=.3 water=17404c {NORD} {MATIN}",
"cote-n3": f"type=cote seed=63 wl=0 amp=.08 x=.62 pos=.5 alt=.06 y=.7 fog=.55 az=1.6 el=.3 water=1a4a52 {NORD} {CLAIR}",
"cote-t1": f"type=cote seed=71 wl=0 amp=.10 x=.61 pos=.5 alt=.04 y=.3 fog=.6 az=1.4 el=.45 forest=1 {TROP} {CLAIR}",
"cote-t2": f"type=cote seed=82 wl=0 amp=.12 x=.345 pos=.5 alt=.03 y=.5 fog=.55 az=-1.3 el=.28 forest=1 {TROP} {SOIR}",
# îles
"ile-s1": f"type=ile seed=2 wl=0 amp=.13 dist=.35 alt=.02 fog=.4 az=1.2 el=.3 water=0c4a5c {SUD} {CLAIR}",
"ile-s2": f"type=ile seed=15 wl=0 amp=.10 dist=.42 alt=.015 fog=.6 az=.8 el=.14 water=12405a {SUD} {SOIR}",
"ile-s3": f"type=ile seed=26 wl=0 amp=.08 dist=.33 alt=.035 fog=.45 az=-1.3 el=.35 water=0a5a68 pos=.45 {SUD} {CLAIR}",
"ile-n1": f"type=ile seed=37 wl=0 amp=.15 dist=.38 alt=.02 fog=.6 az=1.0 el=.22 water=1a414c {NORD} {GRIS}",
"ile-n2": f"type=ile seed=48 wl=0 amp=.17 dist=.36 alt=.02 fog=.7 az=-.9 el=.16 water=17404e {NORD} {MATIN}",
"ile-t1": f"type=ile seed=59 wl=0 amp=.10 dist=.38 alt=.018 fog=.6 az=1.3 el=.42 forest=1 {TROP} {CLAIR}",
"ile-t2": f"type=ile seed=60 wl=0 amp=.09 dist=.34 alt=.02 fog=.8 az=.7 el=.12 forest=1 {TROP} {SOIR}",
"mer-1": f"type=ile seed=21 amp=0 wl=0 alt=.02 fog=1.2 az=.2 el=.09 water=1a3c50 {SOIR}",
"mer-2": f"type=ile seed=22 amp=0 wl=0 alt=.03 fog=.7 az=-.9 el=.35 water=0e4a5a {CLAIR}",
# montagnes
"mont-1": f"type=montagne seed=3 amp=.10 alt=.035 snow=.058 az=1.1 el=.22 fog=.5 auto=2 {NORD} {CLAIR}",
"mont-2": f"type=montagne seed=13 amp=.11 alt=.03 snow=.062 az=-1.3 el=.22 fog=.45 auto=2 {NORD} {MATIN}",
"mont-3": f"type=montagne seed=24 amp=.10 alt=.03 snow=.05 az=1.3 el=.2 fog=.45 auto=2 {NORD} {SOIR}",
"mont-4": f"type=montagne seed=35 amp=.09 alt=.03 az=1.3 el=.3 fog=.6 auto=2 {SUD} {CLAIR}",
"mont-5": f"type=montagne seed=46 amp=.09 alt=.03 az=-1.2 el=.26 fog=.55 auto=2 {SUD} {MATIN}",
"mont-6": f"type=montagne seed=57 amp=.11 alt=.03 snow=.04 az=1.4 el=.26 fog=.45 auto=2 {NORD} {CLAIR}",
"mont-7": f"type=montagne seed=68 amp=.08 alt=.03 az=1.2 el=.26 fog=.5 forest=2 auto=2 {NORD} {MATIN}",
"mont-8": f"type=montagne seed=79 amp=.09 alt=.03 az=1.4 el=.3 fog=.6 forest=1 auto=2 {TROP} {MATIN}",
# lacs
"lac-1": f"type=lac seed=5 amp=.10 wl=-.012 alt=.006 snow=.065 fog=.6 az=1.0 el=.25 auto=1 wave=.35 water=0f3c48 {NORD} {CLAIR}",
"lac-2": f"type=lac seed=16 amp=.09 wl=-.01 alt=.008 fog=.5 az=-.9 el=.24 auto=1 wave=.3 forest=2 water=123b48 {NORD} {MATIN}",
"lac-3": f"type=lac seed=27 amp=.09 wl=-.01 alt=.006 fog=.45 az=1.2 el=.26 auto=1 wave=.35 forest=1 water=0f4652 {SUD} {SOIR}",
# grand nord
"nord-1": f"type=nord seed=9 amp=.11 wl=-.005 snow=.018 alt=.006 fog=.4 az=1 el=.17 auto=1 wave=.4 water=123848 {NORD} {MATIN}",
"nord-2": f"type=nord seed=19 amp=.12 wl=-.008 snow=.03 alt=.007 fog=.8 az=-1.1 el=.1 auto=1 wave=.4 water=163a4a {NORD} sun=f2b9a8 skh=d8c9d0 mist=cbc4cf skz=7f93b3",
"nord-3": f"type=nord seed=29 amp=.10 wl=-.008 snow=.01 alt=.01 fog=.7 az=1.3 el=.2 auto=1 wave=.5 water=123f50 {NORD} {GRIS}",
# volcans
"volc-1": f"type=volcan seed=6 amp=.13 dist=.55 alt=.035 fog=.5 az=1 el=.28 auto=0 {TROP} {MATIN}",
"volc-2": f"type=volcan seed=17 amp=.12 dist=.6 alt=.05 fog=.6 az=-1.2 el=.25 grass=6e6350 soil=8a6a50 rock=57504b {CLAIR}",
"volc-3": f"type=volcan seed=28 amp=.14 dist=.5 alt=.03 wl=.0 fog=.7 az=1.1 el=.16 water=14404e grass=5a5a40 soil=6c5a4a rock=4f4946 {SOIR}",
"volc-4": f"type=volcan seed=39 amp=.13 dist=.6 alt=.045 snow=.07 fog=.5 az=1.2 el=.24 {NORD} {MATIN}",
"mont-9": f"type=montagne seed=91 amp=.10 alt=.03 snow=.03 az=-1.4 el=.24 fog=.45 auto=2 {NORD} {MATIN}",
"cote-s5": f"type=cote seed=93 wl=0 amp=.06 x=.62 pos=.5 alt=.035 y=.8 fog=.5 az=1.4 el=.24 forest=1 water=0d4b5c {SUD} {MATIN}",
"cote-s6": f"type=cote seed=104 wl=0 amp=.09 x=.37 pos=.5 alt=.05 y=.15 fog=.45 az=-1.5 el=.3 water=0c5262 {SUD} {CLAIR}",
# campagnes
"camp-1": f"type=campagne seed=7 amp=.07 alt=.05 fields=1 fog=.55 az=1.0 el=.2 auto=2 {SUD} {SOIR}",
"camp-2": f"type=campagne seed=18 amp=.06 alt=.05 fields=1 fog=.45 az=-.9 el=.24 auto=2 {SUD} {MATIN}",
"camp-3": f"type=campagne seed=29 amp=.08 alt=.05 fields=1 fog=.5 az=1.4 el=.35 auto=2 {NORD} {CLAIR}",
"camp-4": f"type=campagne seed=40 amp=.07 alt=.05 fields=1 fog=.5 az=1.3 el=.24 auto=2 {NORD} {MATIN}",
"camp-5": f"type=campagne seed=51 amp=.09 alt=.05 fields=1 fog=.5 az=-1.3 el=.25 auto=2 {TROP} {CLAIR}",
"camp-6": f"type=campagne seed=62 amp=.06 alt=.05 fields=1 fog=.45 az=1.5 el=.24 auto=2 {SUD} {CLAIR}",
"camp-7": f"type=campagne seed=73 amp=.08 alt=.05 fields=1 fog=.55 az=-1.4 el=.2 auto=2 {NORD} {SOIR}",
# forêts
"foret-1": f"type=foret seed=8 amp=.10 alt=.035 forest=2 fog=.55 az=1.3 el=.26 auto=2 {NORD} {MATIN}",
"foret-2": f"type=foret seed=20 amp=.09 alt=.03 forest=2 fog=.5 az=-1.1 el=.25 auto=2 {NORD} {GRIS}",
"foret-3": f"type=foret seed=33 amp=.10 alt=.03 forest=1 fog=.6 az=1.4 el=.32 auto=2 {TROP} {MATIN}",
"foret-4": f"type=foret seed=44 amp=.11 alt=.03 forest=1 fog=.8 az=-1.2 el=.3 auto=2 {TROP} {CLAIR}",
# déserts, savanes
"des-1": f"type=desert seed=1 amp=.05 alt=.03 az=1.4 el=.2 fog=.5 grass=c98f5c soil=d19a66 rock=bd8453 {CLAIR}",
"des-2": f"type=desert seed=16 amp=.045 alt=.02 az=-1.2 el=.2 fog=.45 auto=2 grass=d3a878 soil=d9b48a rock=c4966a {MATIN}",
"des-3": f"type=desert seed=34 amp=.05 alt=.035 az=1.4 el=.17 fog=.7 auto=2 grass=bf7f56 soil=c98c60 rock=a96e4b {SOIR}",
"des-4": f"type=montagne seed=81 amp=.08 alt=.03 az=1.3 el=.2 fog=.6 auto=2 grass=b98863 soil=c59a72 rock=a5755a {SOIR}",
"sav-1": f"type=savane seed=10 amp=.05 alt=.03 forest=3 fog=.7 az=1.1 el=.16 grass=a98f52 soil=bfa263 tree=46502c {SOIR}",
"sav-2": f"type=savane seed=22 amp=.05 alt=.035 forest=3 fog=.6 az=-1 el=.18 grass=a58a50 soil=b89c60 tree=434c2c {MATIN}",
# villes
"ville-s1": f"arc=1 x=-.6 y=-2.5 alt=1.65 pitch=.02 fov=.6 az=1.25 el=.55 grass=ead9bd rock=d9b48a soil=cbb08c water=0e4c5c {CLAIR}",
"ville-s2": f"arc=1 x=-.3 y=-1.2 alt=1.6 pitch=.03 fov=.6 az=1.0 el=.35 grass=d9a27c rock=c98d66 soil=b98c68 water=1a4456 {SOIR}",
"ville-s3": f"arc=2 x=.1 y=-2.2 alt=1.5 pitch=.14 fov=.6 az=2.2 el=.7 grass=f0ece2 rock=e9e4d8 soil=d8cfbf water=0e4c5c skz=3f7fae skh=bcd3dd sun=ffe9cc mist=ccd8dc",
"ville-s4": f"arc=2 x=.1 y=-2.4 alt=1.5 pitch=.13 fov=.62 az=-2.1 el=.45 grass=e6c9a4 rock=dcb68c soil=c9ac86 {SOIR}",
"ville-s5": f"arc=3 x=0 y=-3.2 alt=1.6 pitch=.06 fov=.62 az=1.9 el=.6 grass=e3d2b4 rock=d9c29c soil=cfbb98 water=0d5560 {CLAIR}",
"ville-a1": f"arc=3 x=0 y=-3.2 alt=1.6 pitch=.06 fov=.62 az=1.9 el=.6 grass=c97a56 rock=b9694a soil=c48f6a water=0d5560 skz=4f86ae skh=cbd8dc mist=ccd8dc",
"ville-a2": f"arc=1 x=-.6 y=-2.2 alt=1.6 pitch=.02 fov=.6 az=1.15 el=.5 grass=c98562 rock=b06f50 soil=b98a68 water=124a58 {CLAIR}",
"ville-n1": f"type=ville seed=11 city=1 alt=.026 grass=e0cda8 rock=a8674a soil=8d8172 fog=.9 az=1.1 el=.22 {MATIN}",
"ville-n2": f"type=ville seed=21 city=1 alt=.028 grass=d9d2c4 rock=6f7378 soil=8d8a84 fog=1 az=-1 el=.18 {GRIS}",
"ville-n3": f"type=ville seed=31 city=1 alt=.026 grass=e3cfae rock=b3755a soil=8d8172 fog=.8 az=-1.2 el=.25 {SOIR}",
"ville-n4": f"arc=1 x=-.6 y=-2.5 alt=1.65 pitch=.02 fov=.6 az=1.2 el=.42 grass=cfc8ba rock=a79f92 soil=a8a093 water=1d434e {MATIN}",
"ville-n5": f"arc=2 x=.1 y=-2.3 alt=1.5 pitch=.13 fov=.62 az=2.1 el=.5 grass=c9a78f rock=b98f78 soil=b5a694 {CLAIR}",
"ville-g1": f"arc=4 seed=12 x=0 y=0 alt=1.0 pitch=.06 fov=.5 az=1.1 el=.2 pos=.2 fog=1 wave=1 grass=b9b2aa rock=a39d97 soil=9a948c water=1b3f50 {MATIN}",
"ville-g3": f"arc=4 seed=77 x=0 y=0 alt=1.2 pitch=.05 fov=.46 az=1.5 el=.35 pos=.4 fog=.7 wave=.9 grass=c4c0ba rock=a39d97 soil=9a948c water=164a5c {CLAIR}",
"ville-g2": f"arc=4 seed=45 x=0 y=0 alt=1.6 pitch=.03 fov=.52 az=-.9 el=.14 pos=-.5 fog=1.2 wave=1.2 grass=b5aaa4 rock=a39d97 soil=9a948c water=1d3a50 {SOIR}",
}
def main():
    size = int(sys.argv[1]) if len(sys.argv) > 1 else 840
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE.parent.parent / "vendor" / "paysages"
    only = sys.argv[3] if len(sys.argv) > 3 else ""
    out.mkdir(parents=True, exist_ok=True); tmp = pathlib.Path(tempfile.mkdtemp())
    subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", str(HERE / "rendu.c"), "-o", str(tmp / "rendu"), "-lm"], check=True)
    for name, args in P.items():
        if only and not any(o in name for o in only.split(",")): continue
        subprocess.run([str(tmp / "rendu"), f"s={size}", f"aa={1 if size < 500 else 2}", f"out={tmp / 'o.ppm'}", *args.split()], check=True)
        im = np.asarray(Image.open(tmp / "o.ppm")).astype("int16")
        im = np.clip(im + rng.integers(-2, 3, im.shape[:2])[..., None], 0, 255).astype("uint8")  # un grain léger, contre les bandes du ciel
        g = im.astype("float32"); lo, hi = np.percentile(g.mean(2), [1, 99.5]); lo *= .55  # étalonnage : contraste et couleur
        im = ImageEnhance.Color(Image.fromarray(((g - lo) * min(1.25, 246 / (hi - lo + 1e-3))).clip(0, 255).astype("uint8"))).enhance(.92 if "arc=" in args else 1.22)
        im.save(out / f"{name}.webp", quality=82, method=6); print(name, os.path.getsize(out / f"{name}.webp") // 1024, "Ko", flush=True)
def couleurs(out):
    import json
    c = {f.stem: "#%02x%02x%02x" % tuple(np.asarray(Image.open(f).convert("RGB")).reshape(-1, 3).mean(0).astype(int)) for f in sorted(out.glob("*.webp"))}
    (out / "couleurs.json").write_text(json.dumps(c))
if __name__ == "__main__":
    main(); couleurs(HERE.parent.parent / "vendor" / "paysages")
