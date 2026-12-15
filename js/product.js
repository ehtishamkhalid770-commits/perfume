(() => {
  'use strict';
  const $$ = (s) => [...document.querySelectorAll(s)];
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reveal
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: 0.15 });
  $$('.reveal').forEach((el) => io.observe(el));

  // order links
  const base = (window.MLS_ORDER_LINK || '').trim();
  if (base) {
    $$('[data-order]').forEach((a) => {
      const d = a.dataset.order;
      a.href = base.endsWith('=') ? base + encodeURIComponent('I am interested in MLS ' + d) : base + d.replace('.', '-');
      a.target = '_blank'; a.rel = 'noopener';
    });
  }

  // glass tilt
  if (fine && !still) {
    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (!el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 8}deg) rotateY(${(px - 0.5) * 10}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
})();
