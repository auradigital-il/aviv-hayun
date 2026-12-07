#!/usr/bin/env python3
"""בונה את דפי האתר מתוך חלקים משותפים.
הרצה: python3 _src/build.py  (מתוך תיקיית האתר)
כל דף נמצא ב-_src/pages/<שם>.html. השורה הראשונה בו היא הגדרות:
<!-- title: ... | desc: ... | nav: home|travel|photo|ugc -->
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_src"
PART = lambda n: (SRC / "parts" / f"{n}.html").read_text(encoding="utf-8")

PAGES = {"index": "home", "travel": "travel", "photography": "photo", "ugc": "ugc", "accessibility": "a11y"}

SERVICES = [
    ("travel", "travel.html", "Travel", "מתכננים חופשה?", "assets/img/travel.jpg"),
    ("photo", "photography.html", "Photography", "צריכים צילום?", "assets/img/social.jpg"),
    ("ugc", "ugc.html", "UGC", "יש לכם מותג?", "assets/video/ugc-05.jpg"),
]

def next_block(cur):
    cards = "".join(
        f'''<a class="next__card reveal" href="{href}"><img src="{img}" alt="" loading="lazy"><span class="next__shade"></span><span class="next__txt"><em>{en}</em><b>{he}</b><i>לדף<svg class="ic"><use href="#i-arrow"/></svg></i></span></a>'''
        for key, href, en, he, img in SERVICES if key != cur
    )
    return f'''<section class="section next">
  <div class="wrap">
    <header class="head head--center">
      <p class="script reveal">More from me</p>
      <h2 class="h2 reveal">עוד דברים שאני עושה</h2>
    </header>
    <div class="next__grid">{cards}</div>
  </div>
</section>
'''

def build(name):
    raw = (SRC / "pages" / f"{name}.html").read_text(encoding="utf-8")
    meta_line, body = raw.split("\n", 1)
    meta = dict(
        (k.strip(), v.strip())
        for k, v in (p.split(":", 1) for p in meta_line.strip()[4:-3].split("|"))
    )
    head = PART("head").replace("{{TITLE}}", meta["title"]).replace("{{DESC}}", meta["desc"])
    header = PART("header")
    for key in ("home", "travel", "photo", "ugc"):
        header = header.replace(f'data-nav="{key}"', f'data-nav="{key}"' + (' aria-current="page"' if key == meta["nav"] else ""))
    html = head + header + '<main id="main">\n' + body + PART("footer")
    html = html.replace("{{PAGE}}", meta["nav"]).replace("{{BRANDS}}", PART("brands")).replace("{{NEXT}}", next_block(meta["nav"])).replace("{{REVIEWS}}", PART("reviews"))
    (ROOT / f"{name}.html").write_text(html, encoding="utf-8")
    print("נבנה:", f"{name}.html")

for n in PAGES:
    build(n)
