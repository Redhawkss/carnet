#!/usr/bin/env python3
"""Assemble le carnet en une page : dist/index.html (+ la bibliothèque PDF et les polices à côté).

    python3 app/tools/build.py

L'ordre des scripts compte : ils partagent un seul bloc de portée.
"""
import pathlib, shutil

APP = pathlib.Path(__file__).resolve().parent.parent
SRC, DIST = APP / "src", APP / "dist"
ORDER = ["0-geo.js", "0-core.js", "1-voyage-rever.js", "2-choisir-preparer-partir.js",
         "3-reglages-sauvegarde.js", "4-reservations-jour-carte.js", "5-rever-recherche-prix-pdf.js", "6-explorer.js", "9-boot.js"]

def main():
    page = (SRC / "page.html").read_text(encoding="utf-8")
    assert page.rstrip().replace("\n", "").endswith("<script>{"), "page.html doit se terminer par <script> puis {"
    body = "".join((SRC / f).read_text(encoding="utf-8") for f in ORDER)
    def data(name):
        text = "\n".join(l for l in (SRC / name).read_text(encoding="utf-8").splitlines() if l and not l.startswith("#"))
        assert not set("`\\$") & set(text), name + " : pas d'accent grave, de barre oblique inverse ni de $"
        return text
    page += f"\n/* the catalogue: app/src/atlas.txt and pays.txt */\nconst ATLAS_TXT=`{data('atlas.txt')}`;\nconst PAYS_TXT=`{data('pays.txt')}`;\n/* the landscapes and their mean colour, shown while they load */\nconst PLATES={(APP / 'vendor' / 'paysages' / 'couleurs.json').read_text()};\n"
    DIST.mkdir(exist_ok=True)
    (DIST / "index.html").write_text(page + body, encoding="utf-8")
    shutil.copy(APP / "vendor" / "jspdf.umd.min.js", DIST / "jspdf.umd.min.js")
    for d in ("fonts", "paysages"):
        shutil.copytree(APP / "vendor" / d, DIST / d, dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.json"))
    print(f"dist/index.html : {len(page + body) // 1024} Ko")

if __name__ == "__main__":
    main()
