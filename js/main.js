(() => {
  'use strict';

  /* ================= CONFIG ================= */
  const FRAME_COUNT = 96;                       // frames/f_001.webp ... f_096.webp
  const framePath = (i) => `frames/f_${String(i + 1).padStart(3, '0')}.webp`;

  // scroll progress (0-1) -> frame number (0-based). Edit to retime the animation.
  const STOPS = [
    [0.00, 0], [0.10, 20], [0.20, 32], [0.32, 48], [0.45, 58],
    [0.60, 72], [0.75, 86], [0.88, 94], [1.00, 95],
  ];

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ================= ELEMENTS ================= */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const canvas = $('#scene');
  const ctx = canvas.getContext('2d');
  const stage = $('#stage');
  const loader = $('#loader');
  const progressBar = $('#progressBar');
  const dots = $$('#dots li');
  const dotsWrap = $('#dots');

  const images = new Array(FRAME_COUNT);
  let W = 0, H = 0, DPR = 1, portrait = false;
  let target = 0, current = 0, dirty = true, ready = false;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  /* ================= PRELOAD ================= */
  document.body.classList.add('is-loading');
  let loaded = 0;
  const pctEl = $('#loaderPct'), barEl = $('#loaderBar');

  function tick() {
    loaded++;
    const p = Math.round((loaded / FRAME_COUNT) * 100);
    pctEl.textContent = p;
    barEl.style.width = p + '%';
    if (loaded === FRAME_COUNT) finish();
  }

  function loadFrame(i) {
    return new Promise((res) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const done = () => { images[i] = img; tick(); res(); };
        if (img.decode) img.decode().then(done, done);
        else done();
      };
      img.onerror = () => { tick(); res(); };
      img.src = framePath(i);
    });
  }

  async function preload() {
    await loadFrame(0);                    // first frame ASAP
    resize();
    dirty = true;
    const rest = [];
    for (let i = 1; i < FRAME_COUNT; i++) rest.push(i);
    const pool = 8;                        // parallel downloads
    const workers = Array.from({ length: pool }, async () => {
      while (rest.length) await loadFrame(rest.shift());
    });
    await Promise.all(workers);
  }

  function finish() {
    setTimeout(() => {
      ready = true;
      loader.classList.add('done');
      document.body.classList.remove('is-loading');
      dirty = true;
      onScroll();
    }, 500);
  }

  /* ================= CANVAS ================= */
  let stageTop = 0, stageHeight = 1, maxDocScroll = 1;
  function measure() {
    const r = stage.getBoundingClientRect();
    stageTop = r.top + window.scrollY;
    stageHeight = Math.max(1, r.height - H);
    maxDocScroll = Math.max(1, document.documentElement.scrollHeight - H);
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    portrait = W / H < 0.9;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    measure();
    dirty = true;
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  function frameFromProgress(p) {
    for (let i = 1; i < STOPS.length; i++) {
      if (p <= STOPS[i][0]) {
        const [p0, f0] = STOPS[i - 1], [p1, f1] = STOPS[i];
        const t = (p - p0) / (p1 - p0);
        return f0 + (f1 - f0) * t;
      }
    }
    return STOPS[STOPS.length - 1][1];
  }

  function draw(frame) {
    const a = Math.floor(frame);
    const b = Math.min(a + 1, FRAME_COUNT - 1);
    const frac = frame - a;
    const imgA = images[a] || images[0];
    if (!imgA) return;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const iw = imgA.naturalWidth, ih = imgA.naturalHeight;
    let dw, dh, dx, dy;

    if (!portrait) {
      // preserve full bottle height (cap to base) cleanly below the navbar on wide viewports
      const fitH = (H / ih) * 0.98;
      const cover = Math.max(W / iw, H / ih) * 1.02;
      const s = Math.min(cover, fitH * 1.04);
      dw = iw * s; dh = ih * s;
      const navOffset = Math.min(34, H * 0.042);
      dx = (W - dw) / 2 - mouse.x * 14;
      dy = (H - dh) / 2 + navOffset - mouse.y * 10;
    } else {
      // phones: bottle in the upper area, camera pans right when the mist appears
      const s = Math.min((W * 2.0) / iw, (H * 0.62) / ih * 1.5);
      dw = iw * s; dh = ih * s;
      const pan = smooth(clamp((frame - 52) / 16, 0, 1));
      const focusX = 0.5 + 0.13 * pan;
      dx = W / 2 - dw * focusX;
      dy = H * 0.39 - dh / 2;
    }

    ctx.globalAlpha = 1;
    ctx.drawImage(imgA, dx, dy, dw, dh);
    if (frac > 0.01 && images[b]) {
      ctx.globalAlpha = frac;
      ctx.drawImage(images[b], dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    if (portrait) {
      // soften the top / bottom edge of the picture into the page
      ctx.globalCompositeOperation = 'destination-out';
      let g = ctx.createLinearGradient(0, dy, 0, dy + dh * 0.16);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, dy, W, dh * 0.16);
      g = ctx.createLinearGradient(0, dy + dh * 0.82, 0, dy + dh);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = g; ctx.fillRect(0, dy + dh * 0.82, W, dh * 0.18);
      ctx.globalCompositeOperation = 'source-over';
    } else {
      // seamlessly blend any visible frame edge into the dark studio background
      ctx.globalCompositeOperation = 'destination-out';
      if (dy > 0) {
        const g = ctx.createLinearGradient(0, dy, 0, dy + dh * 0.1);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(dx, dy, dw, dh * 0.1);
      }
      if (dy + dh < H) {
        const g = ctx.createLinearGradient(0, dy + dh * 0.9, 0, dy + dh);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = g; ctx.fillRect(dx, dy + dh * 0.9, dw, dh * 0.1);
      }
      if (dx > 0) {
        const g = ctx.createLinearGradient(dx, 0, dx + dw * 0.08, 0);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(dx, dy, dw * 0.08, dh);
      }
      if (dx + dw < W) {
        const g = ctx.createLinearGradient(dx + dw * 0.92, 0, dx + dw, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = g; ctx.fillRect(dx + dw * 0.92, dy, dw * 0.08, dh);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  /* ================= SCROLL ================= */
  let scrollP = 0, lastScrollY = -1;
  function onScroll() {
    const sy = window.scrollY;
    if (sy === lastScrollY) return;
    lastScrollY = sy;
    const stageRelTop = stageTop - sy;
    const stageRelBottom = stageRelTop + stageHeight + H;
    scrollP = clamp(-stageRelTop / stageHeight, 0, 1);
    target = frameFromProgress(scrollP);
    progressBar.style.transform = `scaleX(${clamp(sy / maxDocScroll, 0, 1)})`;
    dotsWrap.classList.toggle('hide', stageRelBottom < H * 0.6 || stageRelTop > H * 0.5);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    onScroll();

    const k = reduceMotion ? 1 : 1 - Math.pow(0.00025, dt);   // velvety time-based easing synced with Lenis
    const diff = target - current;
    if (Math.abs(diff) > 0.001) { current += diff * k; dirty = true; } else if (current !== target) { current = target; dirty = true; }

    if (finePointer && !portrait && !reduceMotion) {
      const mk = 1 - Math.pow(0.002, dt);
      mouse.x += (mouse.tx - mouse.x) * mk;
      mouse.y += (mouse.ty - mouse.y) * mk;
      if (Math.abs(mouse.tx - mouse.x) > 0.001 || Math.abs(mouse.ty - mouse.y) > 0.001) dirty = true;
    }

    if (dirty && images[0]) { draw(current); dirty = false; }
    requestAnimationFrame(loop);
  }

  /* ================= INTERACTIONS ================= */
  // reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('in', e.isIntersecting));
  }, { threshold: 0.28 });
  $$('.reveal').forEach((el) => io.observe(el));

  // side dots
  const panelObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const i = +e.target.dataset.i;
        dots.forEach((d, n) => d.classList.toggle('on', n === i));
      }
    });
  }, { threshold: 0.5 });
  $$('.panel').forEach((p) => panelObs.observe(p));

  // mouse parallax + glass tilt
  if (finePointer && !reduceMotion) {
    window.addEventListener('pointermove', (e) => {
      mouse.tx = (e.clientX / W - 0.5) * 2;
      mouse.ty = (e.clientY / H - 0.5) * 2;
    }, { passive: true });

    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (!el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', px * 100 + '%');
        el.style.setProperty('--my', py * 100 + '%');
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 9}deg) rotateY(${(px - 0.5) * 11}deg) translateZ(0)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ================= INIT ================= */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', () => { measure(); lastScrollY = -1; onScroll(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { measure(); lastScrollY = -1; onScroll(); });
  }
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { measure(); lastScrollY = -1; onScroll(); }).observe(document.body);
  }
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); lastScrollY = -1; onScroll(); }, 80); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  resize();
  lastScrollY = -1;
  onScroll();
  preload();
  requestAnimationFrame(loop);

  // test hook
  window.__mls = { setFrame: (f) => { current = target = f; dirty = true; }, FRAME_COUNT };
})();
