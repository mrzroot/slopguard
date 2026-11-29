// Hero motion for slopguard: a list of AI-suggested package names swept by a scanner; real ones get a tick, hallucinated ones are struck out in red. Pointer peeks a row's verdict, a click pastes a fresh suggestion list and scans it fast.
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  hero.style.position = 'relative';
  hero.style.isolation = 'isolate';
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, t = 0;
  const color = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // --- subject-specific state and drawing ---
  const N = 9;
  let rows = [], scanY = 0, fast = 0;
  const make = () => { // each name looks like "word-word"; ~1 in 4 does not exist on the registry
    rows = Array.from({ length: N }, () => ({ w: 0.4 + Math.random() * 0.5, seg: 0.3 + Math.random() * 0.4, bad: Math.random() < 0.25, seen: false }));
    scanY = 0;
  };
  make(); scanY = N * 0.6; // start mid-scan so the first (or reduced-motion) frame already shows verdicts

  function draw() {
    const accent = color('--accent', '#f2b84b'), alt = color('--accent2', '#d9822b'), bad = color('--bad', '#f87171'), ok = color('--ok', accent), muted = color('--muted', '#b6a897');
    ctx.clearRect(0, 0, w, h);
    scanY += fast > 0 ? 0.2 : 0.035; if (fast > 0) fast--;
    if (scanY > N + 3) make();
    const rh = Math.min(h / (N + 1), 20), lw = Math.min(w * 0.3, 220), x0 = w - lw - 40, y0 = (h - rh * N) / 2, bh = rh * 0.4;
    const peek = pointer.inside ? Math.floor((pointer.y * h - y0) / rh) : -1;
    ctx.lineWidth = 1.5;
    rows.forEach((r, i) => {
      if (scanY > i + 0.5) r.seen = true;
      const y = y0 + i * rh + rh * 0.3, show = r.seen || i === peek, flag = show && r.bad, a = lw * r.w * r.seg, b = lw * r.w * (1 - r.seg);
      ctx.globalAlpha = flag ? 0.45 : show ? (i === peek ? 0.36 : 0.22) : 0.13;
      ctx.fillStyle = flag ? bad : show ? accent : muted;
      ctx.fillRect(x0, y, a, bh); ctx.fillRect(x0 + a + 5, y, b, bh);
      if (!show) return;
      const cx = x0 + lw + 18, cy = y + bh / 2;
      ctx.strokeStyle = flag ? bad : ok; ctx.beginPath();
      if (flag) { // strike-through + cross: hallucinated package (slopsquatting bait)
        ctx.moveTo(x0 - 4, cy); ctx.lineTo(x0 + a + b + 9, cy);
        ctx.moveTo(cx - 4, cy - 4); ctx.lineTo(cx + 4, cy + 4); ctx.moveTo(cx + 4, cy - 4); ctx.lineTo(cx - 4, cy + 4);
      } else { ctx.moveTo(cx - 4, cy); ctx.lineTo(cx - 1, cy + 3); ctx.lineTo(cx + 5, cy - 4); }
      ctx.stroke();
    });
    ctx.fillStyle = alt; ctx.globalAlpha = 0.32; // scanner beam
    ctx.fillRect(x0 - 10, y0 + Math.min(scanY, N) * rh, lw + 40, 1.5);
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    t++; draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; pointer.inside = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  hero.addEventListener('pointerdown', () => { make(); fast = 60; if (reduced.matches) { scanY = N; draw(); } });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { draw(); start(); });
  resize(); start();
})();
