/* MLS — GSAP scroll animations + smooth scroll (Lenis). Works on home and product pages. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- footer social links (from js/config.js) ---------- */
  const social = window.MLS_SOCIAL || {};
  $$('[data-social]').forEach((li) => {
    const url = (social[li.dataset.social] || '').trim();
    if (!url) { li.remove(); return; }
    li.querySelector('a').href = url;
  });
  $$('.ft__col').forEach((c) => { if (!c.querySelector('li')) c.remove(); });

  if (!window.gsap || !window.ScrollTrigger || reduce) {
    document.documentElement.style.scrollBehavior = 'smooth';
    return;
  }
  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.06,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.4,
      smoothWheel: true,
      syncTouch: true,
    });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    const norm = (p) => p.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || a.target === '_blank') return;
      const u = new URL(a.href, location.href);
      if (norm(u.pathname) !== norm(location.pathname)) return;
      const hash = u.hash;
      const target = hash === '#top' || hash === '#' ? 0 : $(hash);
      if (target === null || target === undefined) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    });
    // menu open => stop scrolling
    new MutationObserver(() => {
      document.body.classList.contains('menu-open') ? lenis.stop() : lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- helpers ---------- */
  // split into words, each inside an overflow mask (for rise-in headings)
  function splitMask(el) {
    const silver = el.classList.contains('silver');
    const out = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const m = document.createElement('span'); m.className = 'lineclip'; m.style.display = 'inline-block';
            const i = document.createElement('span'); i.textContent = tok; i.style.display = 'inline-block';
            if (silver) i.classList.add('silver');
            m.appendChild(i); frag.appendChild(m); out.push(i);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    if (silver) el.classList.remove('silver');
    return out;
  }
  // split into words for scrubbed opacity
  function splitWords(el) {
    const silver = el.classList.contains('silver');
    const words = [];
    const txt = el.textContent.trim();
    el.textContent = '';
    txt.split(/\s+/).forEach((w, i, arr) => {
      const s = document.createElement('span'); s.className = 'w' + (silver ? ' silver' : ''); s.textContent = w;
      el.appendChild(s); words.push(s);
      if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
    if (silver) el.classList.remove('silver');
    return words;
  }
  function splitChars(el) {
    const txt = el.textContent; const silver = el.classList.contains('silver');
    el.textContent = ''; const out = [];
    [...txt].forEach((c) => {
      const m = document.createElement('span'); m.className = 'lineclip'; m.style.display = 'inline-block';
      const i = document.createElement('span'); i.textContent = c; i.style.display = 'inline-block';
      if (silver) i.classList.add('silver');
      m.appendChild(i); el.appendChild(m); out.push(i);
    });
    if (silver) el.classList.remove('silver');
    return out;
  }
  const unreveal = (sel) => $$(sel).forEach((el) => el.classList.remove('reveal'));
  const riseWords = (el, trigger, start = 'top 85%') => {
    const w = splitMask(el);
    gsap.set(w, { yPercent: 115, rotate: 4 });
    gsap.to(w, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'power4.out', stagger: 0.07,
      scrollTrigger: { trigger: trigger || el, start, once: true } });
  };

  const isHome = !!$('#stage');

  /* =====================================================
     HOME
     ===================================================== */
  if (isHome) {
    // section headings
    $$('.section-head h2').forEach((h) => riseWords(h));
    $$('.section-head .eyebrow, .section-head .lead').forEach((el) =>
      gsap.from(el, { y: 30, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

    // pillars
    gsap.set('.pillar', { y: 80, opacity: 0, rotateX: -12, transformPerspective: 900 });
    ScrollTrigger.batch('.pillar', {
      start: 'top 88%', once: true,
      onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, rotateX: 0, duration: 1.2, ease: 'power3.out', stagger: 0.14 }),
    });

    // glow parallax
    gsap.to('.collection__glow', { yPercent: 35, ease: 'none',
      scrollTrigger: { trigger: '.collection', start: 'top bottom', end: 'bottom top', scrub: true } });

    // collection intro
    const hsTitle = $('.hs__title'); const hsParts = [];
    if (hsTitle) { const w = splitMask(hsTitle); gsap.set(w, { yPercent: 115 }); hsParts.push(w); }
    const introEls = $$('.hs__intro .eyebrow, .hs__intro .lead, .hs__hint');
    gsap.set(introEls, { y: 24, opacity: 0 });
    ScrollTrigger.create({ trigger: '.hs', start: 'top 75%', once: true, onEnter: () => {
      hsParts.forEach((w) => gsap.to(w, { yPercent: 0, duration: 1.3, ease: 'power4.out', stagger: 0.09 }));
      gsap.to(introEls, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.12, delay: 0.25 });
    } });

    const mm = gsap.matchMedia();
    const nowEl = $('#hsNow'), fillEl = $('#hsFill');

    // ---- desktop: pinned horizontal gallery ----
    mm.add('(min-width: 900px)', () => {
      const pin = $('.hs__pin'), track = $('.hs__track');
      const cards = $$('.dcard');
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: () => '+=' + dist() * 1.05, pin: true, scrub: 1.15,
          invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => {
            gsap.set(fillEl, { scaleX: self.progress });
            const mid = window.innerWidth * 0.5; let best = 0, bd = 1e9;
            cards.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
            nowEl.textContent = String(best + 1).padStart(2, '0');
          },
        },
      });
      cards.forEach((card) => {
        const st = { trigger: card, containerAnimation: tween, scrub: true };
        gsap.fromTo(card, { scale: 0.9, opacity: 0.35, rotateY: 10 }, { scale: 1, opacity: 1, rotateY: 0, ease: 'none',
          scrollTrigger: { ...st, start: 'left 105%', end: 'left 55%' } });
        gsap.fromTo($('.dcard__ghost', card), { x: 90 }, { x: -90, ease: 'none',
          scrollTrigger: { ...st, start: 'left right', end: 'right left' } });
        gsap.fromTo($('.tint', card), { x: 36 }, { x: -36, ease: 'none',
          scrollTrigger: { ...st, start: 'left right', end: 'right left' } });
      });
      gsap.from('.hs__end h3', { opacity: 0, x: 60, ease: 'none',
        scrollTrigger: { trigger: '.hs__end', containerAnimation: tween, start: 'left 95%', end: 'left 60%', scrub: true } });
    });

    // ---- mobile: simple reveal ----
    mm.add('(max-width: 899px)', () => {
      gsap.set('.dcard', { y: 70, opacity: 0 });
      ScrollTrigger.batch('.dcard', {
        start: 'top 90%', once: true,
        onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.12 }),
      });
    });

    // marquee with scroll-velocity
    const track = $('.marquee__track');
    if (track) {
      const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 36, repeat: -1 });
      const skew = gsap.quickSetter(track, 'skewX', 'deg');
      ScrollTrigger.create({
        trigger: '.marquee', start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity();
          loop.timeScale(1 + clamp(Math.abs(v) / 350, 0, 6));
          skew(clamp(v / -400, -9, 9));
          gsap.to(loop, { timeScale: 1, duration: 1.4, overwrite: true, delay: 0.1 });
        },
      });
    }
  }

  /* ---------- card hover (spotlight + tilt) ---------- */
  if (fine) {
    $$('.dcard').forEach((card) => {
      const inner = $('.dcard__inner', card);
      card.addEventListener('pointermove', (e) => {
        const r = inner.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
        card.style.setProperty('--px', (px - 0.5) * 2); card.style.setProperty('--py', (py - 0.5) * 2);
        card.style.setProperty('--ry', (px - 0.5) * 8 + 'deg'); card.style.setProperty('--rx', (0.5 - py) * 6 + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        ['--rx', '--ry', '--px', '--py'].forEach((k) => card.style.removeProperty(k));
      });
    });
  }

  /* =====================================================
     PRODUCT PAGES
     ===================================================== */
  if (document.body.classList.contains('pp')) {
    unreveal('.p-info, .p-desc, .pyramid, .tile, .p-story');
    const t = splitChars($('.p-title'));
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.15 });
    gsap.set(t, { yPercent: 115 });
    tl.from('.p-info .eyebrow', { y: 20, opacity: 0, duration: 1 })
      .to(t, { yPercent: 0, duration: 1.4, stagger: 0.07 }, '-=.7')
      .from('.p-headline', { y: 30, opacity: 0, duration: 1.1 }, '-=.9')
      .from('.p-tagline', { y: 20, opacity: 0, duration: 1 }, '-=.8')
      .from('.p-info .row > *', { y: 20, opacity: 0, duration: 1, stagger: 0.1 }, '-=.7')
      .from('.p-visual .tint img', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, 0)
      .from('.swatches i', { scale: 0, duration: 0.8, stagger: 0.08, ease: 'back.out(2)' }, 0.8);

    gsap.to('.p-bigdate', { yPercent: -35, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.p-visual', { yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } });

    // long text: scrubbed word highlight
    const scrubWords = (el, start, end) => {
      const w = splitWords(el);
      gsap.set(w, { opacity: 0.14 });
      gsap.to(w, { opacity: 1, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: el, start, end, scrub: true } });
    };
    scrubWords($('.p-desc__text'), 'top 82%', 'bottom 55%');
    scrubWords($('.p-story blockquote'), 'top 80%', 'bottom 50%');
    gsap.from('.p-desc .eyebrow, .p-story .eyebrow', { opacity: 0, y: 20, duration: 1, scrollTrigger: { trigger: '.p-body', start: 'top 85%', once: true } });
    gsap.from('.p-story .btn', { opacity: 0, y: 30, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.p-story .btn', start: 'top 95%', once: true } });

    // notes pyramid
    gsap.from('.pyramid', { y: 60, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.pyramid', start: 'top 85%', once: true } });
    gsap.from('.tier', { x: 30, opacity: 0, duration: 1, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '.pyramid', start: 'top 80%', once: true } });
    gsap.from('.tier li', { scale: 0.7, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'back.out(1.8)', delay: 0.3, scrollTrigger: { trigger: '.pyramid', start: 'top 78%', once: true } });

    // detail tiles
    gsap.set('.tile', { y: 60, opacity: 0 });
    ScrollTrigger.batch('.tile', { start: 'top 90%', once: true,
      onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.08 }) });

    // other dates
    gsap.from('.nextlink', { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.nextgrid', start: 'top 90%', once: true } });
  }

  /* =====================================================
     FOOTER (all pages)
     ===================================================== */
  if ($('.ft')) {
    const h = $('.ft__cta h2'); if (h) riseWords(h, '.ft__cta', 'top 80%');
    gsap.from('.ft__cta .eyebrow, .ft__cta .btn', { y: 30, opacity: 0, duration: 1.1, stagger: 0.25, ease: 'power3.out',
      scrollTrigger: { trigger: '.ft__cta', start: 'top 80%', once: true } });
    gsap.from('.ft__brand, .ft__col', { y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.ft__grid', start: 'top 90%', once: true } });
    gsap.from('.ft__word span', { yPercent: 105, duration: 1.8, stagger: 0.14, ease: 'power4.out',
      scrollTrigger: { trigger: '.ft__word', start: 'top 95%', once: true } });
  }

  /* ---------- refresh once everything is laid out ---------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
