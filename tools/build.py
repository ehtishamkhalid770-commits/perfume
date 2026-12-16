# -*- coding: utf-8 -*-
"""Generates index.html, the 5 product pages and docs/MLS-Creative-Brief.md.
Run from the project root:  python3 tools/build.py"""
import os, re, html
from data import PRODUCTS, ANIMALS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape

def words(t): return len(re.findall(r"[\w'’-]+", t))

# ---------------- checks ----------------
for p in PRODUCTS:
    n = words(p["desc"])
    assert 150 <= n <= 200, (p["date"], n)

PUBLIC_FIELDS = ["headline","tagline","desc","family","personality","occasions","seasons","audience",
                 "bottle","story","seo_title","seo_meta","card","cta"]
for p in PRODUCTS:
    blob = " ".join(str(p[k]) for k in PUBLIC_FIELDS + ["top","heart","base"]).lower()
    for a in ["panther","falcon","serpent","snake","wolf","stag","deer","antler","eagle","cat "]:
        assert a not in blob, (p["date"], a)

# ---------------- shared bits ----------------
FONTS = '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,500;1,300;1,500&family=Manrope:wght@300;400;500;600&display=swap" rel="stylesheet">'''

def fig(p, scale=1, cls=""):
    return (f'<figure class="tint {cls}" style="--accent:{p["accent"]};--s:{scale}">'
            f'<img src="img/bottle-cut.webp" alt="MLS {p["date"]} fragrance bottle" loading="lazy"><i></i></figure>')

def card(p, i):
    notes = "".join(f"<li>{E(n)}</li>" for n in (p["top"][0], p["heart"][0], p["base"][0]))
    return f'''        <article class="dcard" style="--accent:{p["accent"]}">
          <a class="dcard__a" href="{p["slug"]}.html" aria-label="View fragrance {p["date"]}">
            <div class="dcard__inner">
              <div class="dcard__media">
                <span class="dcard__ghost" aria-hidden="true">{p["date"]}</span>
                {fig(p)}
                <span class="dcard__idx">0{i+1}<em> / 05</em></span>
                <span class="chip dcard__chip">{E(p["family"])}</span>
              </div>
              <div class="dcard__info">
                <h3 class="dcard__date silver">{p["date"]}</h3>
                <p class="dcard__tag">{E(p["tagline"])}</p>
                <ul class="dcard__notes">{notes}</ul>
                <span class="dcard__cta"><b>View Fragrance</b><i aria-hidden="true">→</i></span>
              </div>
            </div>
          </a>
        </article>'''

def chip(p):
    return f'          <li><a href="{p["slug"]}.html"><b class="silver">{p["date"]}</b><small>{E(p["family"])}</small><span aria-hidden="true">→</span></a></li>'

FOOTER = '''<footer class="ft">
  <div class="wrap ft__cta">
    <p class="eyebrow">MLS</p>
    <h2 class="silver">Find your date.</h2>
    <a class="btn btn--outline" href="index.html#collection">Discover the dates <span aria-hidden="true">→</span></a>
  </div>
  <div class="wrap ft__grid">
    <div class="ft__brand">
      <div class="ft__logo">MLS</div>
      <p>A niche fragrance house. Five sculptural fragrances, each named by a single date.</p>
    </div>
    <div class="ft__col">
      <h4>Collection</h4>
      <ul>__DATES__</ul>
    </div>
    <div class="ft__col">
      <h4>The House</h4>
      <ul>
        <li><a href="index.html#story">Story</a></li>
        <li><a href="index.html#philosophy">Philosophy</a></li>
        <li><a href="index.html#collection">The Dates</a></li>
      </ul>
    </div>
    <div class="ft__col">
      <h4>Connect</h4>
      <ul>
        <li data-social="instagram"><a href="#" target="_blank" rel="noopener">Instagram</a></li>
        <li data-social="whatsapp"><a href="#" target="_blank" rel="noopener">WhatsApp</a></li>
        <li data-social="email"><a href="#">Email</a></li>
      </ul>
    </div>
  </div>
  <div class="ft__word" aria-hidden="true"><span>M</span><span>L</span><span>S</span></div>
  <div class="wrap ft__bar">
    <small>© 2026 MLS. All rights reserved.</small>
    <small>A date. A scent. An identity.</small>
    <a class="ft__top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
  </div>
</footer>'''.replace("__DATES__", "".join(f'<li><a href="{q["slug"]}.html">{q["date"]}</a></li>' for q in PRODUCTS))

# ---------------- index ----------------
tpl = open(os.path.join(ROOT, "tools", "index.template.html"), encoding="utf-8").read()
marq = "\n".join(f"      <span>{p['date']}</span>" for p in PRODUCTS * 2)
out = (tpl.replace("{{CARDS}}", "\n".join(card(p, i) for i, p in enumerate(PRODUCTS)))
          .replace("{{FOOTER}}", FOOTER)
          .replace("{{CHIPS}}", "\n".join(chip(p) for p in PRODUCTS))
          .replace("{{MARQUEE}}", marq))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(out)

# ---------------- product pages ----------------
def li(items): return "".join(f"<li>{E(i)}</li>" for i in items)

def page(p, idx):
    others = [q for q in PRODUCTS if q is not p]
    swatches = "".join(f'<i style="background:{c}"></i>' for _, c in p["palette"])
    nxt = "".join(f'<a class="glass nextlink" href="{q["slug"]}.html"><b class="silver">{q["date"]}</b><small>{E(q["family"])}</small></a>' for q in others)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(p["seo_title"])}</title>
<meta name="description" content="{E(p["seo_meta"])}">
<meta name="theme-color" content="#050507">
<meta property="og:title" content="{E(p["seo_title"])}">
<meta property="og:description" content="{E(p["seo_meta"])}">
<meta property="og:image" content="img/bottle.webp">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="css/style.css">
</head>
<body class="pp" style="--accent:{p["accent"]}">
<header class="topbar" id="topbar">
  <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
  <nav class="topbar__l" aria-label="Primary">
    <a href="index.html#story">Story</a>
    <a href="index.html#philosophy">Philosophy</a>
  </nav>
  <a class="topbar__logo" href="index.html#top" aria-label="MLS home"><img src="img/mls-logo-white.png" alt="MLS"></a>
  <nav class="topbar__r" aria-label="Collection">
    <a href="index.html#collection">The Dates</a>
    <a class="topbar__btn" href="index.html#collection">Discover</a>
  </nav>
</header>
<div class="menu" id="menu" aria-hidden="true">
  <a href="index.html#story">Story</a>
  <a href="index.html#philosophy">Philosophy</a>
  <a href="index.html#collection">The Dates</a>
  <p>A date. A scent. An identity.</p>
</div>

<main>
<section class="p-hero">
  <span class="p-bigdate silver" aria-hidden="true">{p["date"]}</span>
  <div class="p-hero__grid wrap">
    <div class="p-visual glass tilt reveal">
      {fig(p, 1, "tint--big")}
      <div class="swatches" aria-hidden="true">{swatches}</div>
    </div>
    <div class="p-info reveal">
      <p class="eyebrow">MLS · Eau de Parfum · {E(p["family"])}</p>
      <h1 class="silver p-title">{p["date"]}</h1>
      <h2 class="p-headline">{E(p["headline"])}</h2>
      <p class="p-tagline">{E(p["tagline"])}</p>
      <div class="row">
        <a class="btn btn--silver" data-order="{p["date"]}" href="#details">{E(p["cta"])}</a>
        <a class="btn btn--ghost" href="index.html#collection">← All dates</a>
      </div>
    </div>
  </div>
</section>

<section class="wrap p-body">
  <div class="p-desc reveal">
    <p class="eyebrow">The Fragrance</p>
    <p class="p-desc__text">{E(p["desc"])}</p>
  </div>
  <aside class="pyramid glass reveal">
    <p class="eyebrow">Notes</p>
    <div class="tier"><small>Top</small><ul>{li(p["top"])}</ul></div>
    <div class="tier"><small>Heart</small><ul>{li(p["heart"])}</ul></div>
    <div class="tier"><small>Base</small><ul>{li(p["base"])}</ul></div>
  </aside>
</section>

<section class="wrap p-details" id="details">
  <div class="tiles">
    <div class="tile glass reveal"><small>Fragrance family</small><p>{E(p["family"])}</p></div>
    <div class="tile glass reveal"><small>Personality</small><p>{E(p["personality"])}</p></div>
    <div class="tile glass reveal"><small>Occasions</small><p>{E(p["occasions"])}</p></div>
    <div class="tile glass reveal"><small>Seasons</small><p>{E(p["seasons"])}</p></div>
    <div class="tile glass reveal"><small>Suggested audience</small><p>{E(p["audience"])}</p></div>
    <div class="tile glass reveal"><small>Bottle design</small><p>{E(p["bottle"])}</p></div>
    <div class="tile glass reveal"><small>Longevity</small><p class="muted">Awaiting product testing</p></div>
    <div class="tile glass reveal"><small>Projection</small><p class="muted">Awaiting product testing</p></div>
  </div>
</section>

<section class="wrap p-story reveal">
  <p class="eyebrow">The Story</p>
  <blockquote class="silver">{E(p["story"])}</blockquote>
  <a class="btn btn--silver" data-order="{p["date"]}" href="#details">{E(p["cta"])}</a>
</section>

<section class="wrap p-next">
  <p class="eyebrow">Other dates</p>
  <div class="nextgrid">{nxt}</div>
</section>
</main>

{FOOTER}
<script src="js/config.js"></script>
<script src="js/vendor/gsap.min.js"></script>
<script src="js/vendor/ScrollTrigger.min.js"></script>
<script src="js/vendor/lenis.min.js"></script>
<script src="js/nav.js"></script>
<script src="js/product.js"></script>
<script src="js/animations.js"></script>
</body>
</html>
'''

for i, p in enumerate(PRODUCTS):
    open(os.path.join(ROOT, f'{p["slug"]}.html'), "w", encoding="utf-8").write(page(p, i))

# ---------------- internal creative brief ----------------
def prompts(p):
    base = (f'Luxury niche perfume photography. Bottle: {p["render_bottle"]}. Glass is premium and realistic with accurate reflections; '
            f'metal is polished and brushed. The bottle carries the number "{p["date"]}" engraved cleanly and the MLS logo in navy blue on a diamond outline, exactly as supplied (do not redraw the logo). ')
    return [
     ("Main product hero", base + f'Centered hero composition on a reflective dark studio surface, {p["light"]}, colour palette {", ".join(n for n,_ in p["palette"])}. The bottle is the clear hero. Ultra-sharp, 85mm lens, high-end editorial look. Aspect 4:5.'),
     ("Animal-inspired campaign", base + f'Scene: {p["env"]}. The animal is only a subtle, atmospheric silhouette, never dominating; the bottle stays sharp in the foreground. {p["light"]}. Cinematic luxury fashion-campaign mood: {p["mood"]}. Aspect 16:9.'),
     ("Close-up bottle and cap", base + f'Macro close-up of the cap, collar and the architectural cutout, showing polished and brushed metal texture, glass thickness and refractions. Shallow depth of field, {p["light"]}. Aspect 1:1.'),
     ("Ingredients and notes", f'Luxury still-life flat lay: {p["ingredients"]}, arranged around the bottle ({p["render_bottle"]}) on dark stone. Palette {", ".join(n for n,_ in p["palette"])}. {p["light"]}. Editorial, minimal, premium. Aspect 4:5.'),
     ("Luxury lifestyle", base + f'Lifestyle advertisement: {p["lifestyle"]}. The bottle is clearly visible and remains the hero. Cinematic, high-end fashion-campaign photography, {p["light"]}. Space for the date "{p["date"]}" in large type. Aspect 3:2.'),
    ]

md = []
md.append("""# MLS — Internal Creative Brief (NOT for publication)

> This file contains the animal-inspired creative references. Animal names must never appear in product names, titles, navigation, URLs or product cards. This folder is excluded from deployment via `.vercelignore`.

## A. Brand Foundation

**Brand:** MLS — *A Date. A Scent. An Identity.*

**Philosophy.** MLS is a niche fragrance house built on restraint. A perfume should be remembered the way a meaningful day is remembered: by a date, a feeling, a presence. Each fragrance carries only its date as a name, and a complete character beneath it.

**Positioning.** Premium niche perfumery · architectural fragrance design · contemporary luxury · artistic, unconventional product identities · international appeal. Personality: mysterious, refined, confident, minimalist, artistic, exclusive, timeless.

**Collection introduction — "Every Date Holds a Different Identity."** Five dates, five characters, one design language. The customer remembers the fragrance by its date, recognises it by its visual identity and associates it with a distinct olfactory experience. The dates are creative identities, never manufacturing or expiry dates.

**Visual identity.** Silver, graphite and black as the house palette; each date adds one accent. Cinematic, low-key editorial photography. Glass and metal rendered realistically. The bottle is always the hero; the animal is an atmosphere, never a subject. Logo: the supplied navy-blue MLS lettering inside the diamond outline, never redrawn.

**Packaging direction.** Matte graphite rigid box with a diamond-outline MLS mark in navy; interior in brushed-silver card with a die-cut cradle echoing each bottle's cutout. The date is embossed large on the lid, with the date's accent colour only on a thin inner ribbon. Minimal copy, no illustrations of animals. Presentation in a collectible, display-worthy format.

**Notice.** All fragrances are proposed concepts, not verified formulations. Longevity and projection are marked *awaiting product testing*; no laboratory, certification or performance claims are made.

---
""")
for p in PRODUCTS:
    md.append(f"## {p['date']}  ·  slug: `{p['slug']}`\n")
    md.append(f"- **Internal animal reference:** {p['animal']} — {p['mood']}\n- **Fragrance family:** {p['family']}\n- **Notes:** Top — {', '.join(p['top'])} · Heart — {', '.join(p['heart'])} · Base — {', '.join(p['base'])}\n- **Headline:** {p['headline']}\n- **Tagline:** {p['tagline']}\n- **CTA:** {p['cta']}\n- **Colour palette:** " + ", ".join(f"{n} {c}" for n,c in p['palette']) + f"\n- **Bottle direction:** {p['bottle']}\n- **SEO title:** {p['seo_title']}\n- **Meta description:** {p['seo_meta']}\n- **Card description:** {p['card']}\n- **Personality:** {p['personality']}\n- **Occasions:** {p['occasions']}\n- **Seasons:** {p['seasons']}\n- **Audience:** {p['audience']}\n- **Emotional story:** {p['story']}\n\n**Product description ({words(p['desc'])} words)**\n\n{p['desc']}\n\n**Photography concept.** {p['env'].capitalize()}; {p['light']}.\n\n**Image-generation prompts**\n")
    for k,(name,pr) in enumerate(prompts(p),1):
        md.append(f"{k}. **{name}:** {pr}\n")
    md.append("\n---\n")
os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
open(os.path.join(ROOT, "docs", "MLS-Creative-Brief.md"), "w", encoding="utf-8").write("\n".join(md))
print("built", len(PRODUCTS), "pages; desc words:", [words(p["desc"]) for p in PRODUCTS])
