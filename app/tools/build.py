#!/usr/bin/env python3
"""Assemble le carnet en une page : dist/index.html (+ la bibliothèque PDF et les polices à côté).

    python3 app/tools/build.py

L'ordre des scripts compte : ils partagent un seul bloc de portée.
"""
import pathlib, shutil

APP = pathlib.Path(__file__).resolve().parent.parent
SRC, DIST = APP / "src", APP / "dist"
ORDER = ["0-geo.js", "0-core.js", "1-voyage-rever.js", "2-choisir-preparer-partir.js",
         "3-reglages-sauvegarde.js", "4-reservations-jour-carte.js", "5-rever-recherche-prix-pdf.js", "9-boot.js"]

def main():
    page = (SRC / "page.html").read_text(encoding="utf-8")
    assert page.rstrip().replace("\n", "").endswith("<script>{"), "page.html doit se terminer par <script> puis {"
    body = "".join((SRC / f).read_text(encoding="utf-8") for f in ORDER)
    DIST.mkdir(exist_ok=True)
    (DIST / "index.html").write_text(page + body, encoding="utf-8")
    shutil.copy(APP / "vendor" / "jspdf.umd.min.js", DIST / "jspdf.umd.min.js")
    shutil.copytree(APP / "vendor" / "fonts", DIST / "fonts", dirs_exist_ok=True)
    print(f"dist/index.html : {len(page + body) // 1024} Ko")

if __name__ == "__main__":
    main()
