# MLS ARGENT — Scroll-driven 3D Perfume Website

Silver glass (glassmorphism) landing page. 96 frames scroll ke saath canvas par play hote hain.
Pure static site: **no build step, no npm** — Vercel par seedha chalti hai.

## MLS date collection
- 5 fragrances, named only by date: 17.09, 08.04, 26.11, 12.06, 03.02 (pages: `17-09.html` etc., URLs `/17-09`).
- Content (copy, notes, SEO, prompts) lives in `tools/data.py`. After editing: `python3 tools/build.py` regenerates `index.html`, the 5 product pages and `docs/MLS-Creative-Brief.md`.
- `docs/MLS-Creative-Brief.md` holds the internal animal references + AI image prompts. It is NOT deployed (see `.vercelignore`).
- Button links ("Enter 17.09" ...): set `window.MLS_ORDER_LINK` in `js/config.js` (WhatsApp / store link).

## Folder structure
```
index.html        # page content / text
css/style.css     # silver glass theme
js/main.js        # frame scrubbing, parallax, tilt
frames/           # f_001.webp ... f_096.webp (animation frames)
img/bottle.webp   # product card image
vercel.json       # caching headers
```

## Local run
```
python3 -m http.server 8000
```
phir browser mein http://localhost:8000 kholein. (File ko double-click karke na kholein, frames server ke bina load nahi hongi.)

## GitHub + Vercel
1. GitHub par naya repo banayein (e.g. `mls-perfume`).
2. Is folder ke andar:
   ```
   git init
   git add .
   git commit -m "MLS Argent website"
   git branch -M main
   git remote add origin https://github.com/<username>/mls-perfume.git
   git push -u origin main
   ```
3. vercel.com → **Add New → Project** → GitHub repo import karein.
4. Framework Preset: **Other**. Build Command aur Output Directory **khali** chhodein. **Deploy** dabayein.

## Customize
- Brand / text / prices: `index.html`
- Animation timing (kaunsa frame kab chale): `js/main.js` mein `STOPS`
- Colors: `css/style.css` ke top par `:root` variables
- Naye frames: `frames/` mein `f_001.webp ...` naam se replace karein aur `FRAME_COUNT` update karein.
