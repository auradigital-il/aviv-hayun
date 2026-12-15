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

PAGES = {"index": "home", "travel": "travel", "photography": "photo", "ugc": "ugc", "accessibility": "a11y", "about": "about", "terms": "legal", "privacy": "legal", "guides": "guides"}

BASE = "https://avivhayun.co.il/"

# מאמרים: (קובץ, קטגוריה באנגלית, כותרת לכרטיס, תקציר, תמונה, דקות קריאה)
ARTICLES = [
    ("guide-travel-agent", "Travel tips", "סוכנת נסיעות או להזמין לבד? מה באמת יוצא משתלם", "מה סוכנת נסיעות פרטית עושה בשבילכם, כמה זה עולה, ומתי באמת עדיף להזמין לבד.", "assets/img/travel.jpg", 6),
    ("guide-dubai", "Dubai guide", "חופשה בדובאי: מתי לטוס, איפה לישון ומה לא לפספס", "המדריך שלי לדובאי: העונה הנכונה, האזורים הכי טובים למלון, ורשימת דברים שאני שולחת ללקוחות.", "assets/img/rec-dubai.jpg", 7),
    ("guide-ugc", "For brands", "מה זה UGC? ככה מותגים מקבלים תוכן שנראה כמו המלצה", "מה זה תוכן UGC, למה הוא עובד יותר טוב מפרסומת רגילה, ואיך עובדים עם יוצרת תוכן.", "assets/video/ugc-05.jpg", 6),
    ("guide-crete", "Crete guide", "חופשה בכרתים: מתי לטוס, איזה אזור לבחור ומה לא לפספס", "אלונדה, חאניה או רתימנו? איך בוחרים אזור, אילו חופים חובה לראות וכמה ימים צריך.", "assets/img/rec-crete.jpg", 7),
    ("guide-budapest", "Budapest guide", "סופ\"ש בבודפשט: איפה לישון, מה לעשות ומתי לטוס", "באיזה רובע לישון, המרחצאות, שייט על הדנובה ומה עוד שווה בסופ\"ש אחד.", "assets/img/rec-budapest.jpg", 6),
    ("guide-business-content", "For businesses", "צילום תוכן לעסק: איך מתכוננים ומה מקבלים", "איך מכינים את העסק ליום צילום, אילו סרטונים עובדים ומה מקבלים בסוף.", "assets/video/business-01.jpg", 6),
    ("guide-wedding-content", "Weddings", "צלמת תוכן לחתונה: מה זה, כמה זה עולה ומה לבדוק", "למה כל כך הרבה זוגות לוקחים היום צלמת תוכן, מה מקבלים, ואיך בוחרים חבילה.", "assets/video/weddings-03.jpg", 6),
    ("guide-bucharest", "Bucharest guide", "חופשה בבוקרשט: מה לעשות, איפה לבלות ומתי לטוס", "הספא הענק Therme, העיר העתיקה, חיי הלילה וכמה לילות צריך.", "assets/img/rec-bucharest.jpg", 6),
    ("guide-choose-hotel", "Travel tips", "איך בוחרים מלון בחו\"ל: 8 דברים לבדוק לפני שמזמינים", "מיקום, ביקורות, מה כלול במחיר ולמי המלון באמת מתאים.", "assets/img/rec-dubai.jpg", 5),
    ("guide-save-vacation", "Travel tips", "איך חוסכים בחופשה בחו\"ל: 9 טיפים מסוכנת נסיעות", "מתי לטוס, מה לבדוק בכרטיס, איפה לישון ועל מה לא לחסוך.", "assets/img/social.jpg", 5),
]
for a in ARTICLES:
    PAGES[a[0]] = "guides"

def card(a):
    slug, cat, h, teaser, img, mins = a
    return f'''<a class="gcard reveal" href="{slug}.html"><div class="gcard__img"><img src="{img}" alt="" loading="lazy"></div><div class="gcard__body"><p class="gcard__cat">{cat}</p><h3>{h}</h3><p>{teaser}</p><span class="gcard__go">לקריאה · {mins} דקות<svg class="ic"><use href="#i-arrow"/></svg></span></div></a>'''

def related(cur):
    cards = "".join(card(a) for a in [x for x in ARTICLES if x[0] != cur][-3:])
    return f'''<section class="section section--tint">
  <div class="wrap">
    <header class="head head--center">
      <p class="script reveal">Keep reading</p>
      <h2 class="h2 reveal">עוד מאמרים</h2>
    </header>
    <div class="glist glist--3">{cards}</div>
  </div>
</section>
'''


SERVICES = [
    ("travel", "travel.html", "Travel", "מתכננים חופשה?", "assets/img/travel.jpg"),
    ("photo", "photography.html", "Photography", "צריכים צילום?", "assets/img/photo-door.jpg"),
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
    head = PART("head").replace("{{CANON}}", BASE + ("" if name == "index" else name)).replace("{{TITLE}}", meta["title"]).replace("{{DESC}}", meta["desc"])
    header = PART("header")
    for key in ("home", "travel", "photo", "ugc", "about"):
        header = header.replace(f'data-nav="{key}"', f'data-nav="{key}"' + (' aria-current="page"' if key == meta["nav"] else ""))
    html = head + header + '<main id="main">\n' + body + PART("footer")
    html = html.replace("{{PAGE}}", meta["nav"]).replace("{{BRANDS}}", PART("brands")).replace("{{NEXT}}", next_block(meta["nav"])).replace("{{REVIEWS_TRAVEL}}", PART("reviews-travel")).replace("{{REVIEWS_WEDDING}}", PART("reviews-wedding")).replace("{{REVIEWS}}", PART("reviews")).replace("{{GUIDES}}", "".join(card(a) for a in ARTICLES)).replace("{{RELATED}}", related(name))
    (ROOT / f"{name}.html").write_text(html, encoding="utf-8")
    print("נבנה:", f"{name}.html")

for n in PAGES:
    build(n)

# מפת אתר לגוגל
urls = ["" if n == "index" else n for n in PAGES]
(ROOT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{BASE}{u}</loc><lastmod>2026-12-15</lastmod></url>\n" for u in urls)
    + "</urlset>\n", encoding="utf-8")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")
print("נבנו: sitemap.xml, robots.txt")
