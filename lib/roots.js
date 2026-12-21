// @ts-nocheck
// Partner program background: a green root (Roothold) and a blue root (the partner) grow from opposite sides,
// twist together, and branch out to clients that light up. Loops slowly.
function rhRoots(cv) {
  const ctx = cv.getContext('2d');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const G = '63,187,120', B = '175,198,233', W = '242,243,244';
  let w = 0, h = 0, raf = 0, visible = true, branches = [], M = [0, 0], C = [0, 0];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const seed = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = w < 760;
    M = [w * (narrow ? 0.62 : 0.8), h * (narrow ? 0.32 : 0.25)]; C = [w * (narrow ? 0.62 : 0.8), h + 20];
    branches = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i - (n - 1) / 2) * 0.4 + rnd(-0.08, 0.08), len = Math.min(h * 0.2, w * 0.15) * rnd(0.7, 1.15);
      const pts = [M.slice()]; let x = M[0], y = M[1], a = ang;
      for (let k = 1; k <= 18; k++) { a += rnd(-0.12, 0.12); x += Math.cos(a) * len / 18; y += Math.sin(a) * len / 18; pts.push([x, y]); }
      const subs = []; for (let s = 0; s < 2; s++) { const at = Math.floor(rnd(6, 14)); const sa = a + (s ? 0.7 : -0.7) + rnd(-0.2, 0.2); const sl = len * rnd(0.18, 0.3); const sp = [pts[at].slice()]; let sx = pts[at][0], sy = pts[at][1]; for (let k = 1; k <= 6; k++) { sx += Math.cos(sa) * sl / 6; sy += Math.sin(sa) * sl / 6; sp.push([sx, sy]); } subs.push({ at: at / 18, pts: sp }); }
      branches.push({ pts, subs, c: i % 2 ? B : G, delay: i * 0.035 });
    }
  };
  const strand = (s, sign, t) => {
    // shared midline C -> M, opposite starting offsets that close in, twisting around each other
    const x0 = C[0] + (M[0] - C[0]) * s, y0 = C[1] + (M[1] - C[1]) * s;
    const spread = Math.min(w * 0.16, 220) * Math.pow(1 - s, 1.8);
    const twist = Math.sin(s * Math.PI * 4 + t * 0.6) * 26 * Math.sin(s * Math.PI);
    return [x0 + sign * (spread + twist), y0];
  };
  const pathPart = (pts, f, ctxStroke) => { const n = pts.length - 1, end = f * n; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= Math.floor(end); i++) ctx.lineTo(pts[i][0], pts[i][1]); const i0 = Math.floor(end); if (i0 < n) { const r = end - i0; ctx.lineTo(pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * r, pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * r); } ctx.stroke(); };
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    const cyc = 16, p = (t % cyc) / cyc;
    const grow = ease(p / 0.42), bgrow = ease((p - 0.4) / 0.32), fade = p > 0.9 ? 1 - (p - 0.9) / 0.1 : 1;
    ctx.lineCap = 'round';
    // the two roots
    for (const [sign, col] of [[-1, G], [1, B]]) {
      const pts = []; for (let k = 0; k <= 60; k++) pts.push(strand(k / 60, sign, t));
      ctx.strokeStyle = 'rgba(' + col + ',' + 0.12 * fade + ')'; ctx.lineWidth = 7; pathPart(pts, grow);
      ctx.strokeStyle = 'rgba(' + col + ',' + 0.75 * fade + ')'; ctx.lineWidth = 1.6; pathPart(pts, grow);
      if (grow < 1) { const k = Math.floor(grow * 60); const q = pts[k]; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 14); g.addColorStop(0, 'rgba(' + col + ',.9)'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 14, 0, 7); ctx.fill(); }
    }
    // meeting point
    if (grow >= 1) { const pu = 0.5 + 0.5 * Math.sin(t * 3); const g = ctx.createRadialGradient(M[0], M[1], 0, M[0], M[1], 30 + pu * 10); g.addColorStop(0, 'rgba(242,243,244,' + 0.5 * fade + ')'); g.addColorStop(0.4, 'rgba(63,187,120,' + 0.25 * fade + ')'); g.addColorStop(1, 'rgba(63,187,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(M[0], M[1], 40, 0, 7); ctx.fill(); }
    // branches out to clients
    for (const b of branches) {
      const f = ease((bgrow - b.delay) / (1 - 0.25)); if (f <= 0) continue;
      ctx.strokeStyle = 'rgba(' + W + ',' + 0.35 * fade + ')'; ctx.lineWidth = 1.1; pathPart(b.pts, f);
      for (const s of b.subs) { const sf = ease((f - s.at) / (1 - s.at)); if (sf > 0) { ctx.strokeStyle = 'rgba(' + W + ',' + 0.2 * fade + ')'; ctx.lineWidth = 0.8; pathPart(s.pts, sf); } }
      if (f >= 1) { const e = b.pts[b.pts.length - 1]; const pu = 0.5 + 0.5 * Math.sin(t * 2.2 + b.delay * 40);
        const g = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], 18); g.addColorStop(0, 'rgba(' + b.c + ',' + (0.55 + pu * 0.3) * fade + ')'); g.addColorStop(1, 'rgba(' + b.c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e[0], e[1], 18, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(242,243,244,' + fade + ')'; ctx.beginPath(); ctx.arc(e[0], e[1], 2.6, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(' + b.c + ',' + 0.5 * pu * fade + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(e[0], e[1], 6 + pu * 6, 0, 7); ctx.stroke();
        // a pulse travelling from the meeting point to the client
        const k = ((t * 0.5 + b.delay * 10) % 1); const idx = k * (b.pts.length - 1), i0 = Math.floor(idx), r = idx - i0; const q0 = b.pts[i0], q1 = b.pts[Math.min(i0 + 1, b.pts.length - 1)]; const px = q0[0] + (q1[0] - q0[0]) * r, py = q0[1] + (q1[1] - q0[1]) * r;
        const pg = ctx.createRadialGradient(px, py, 0, px, py, 8); pg.addColorStop(0, 'rgba(' + b.c + ',' + 0.9 * fade + ')'); pg.addColorStop(1, 'rgba(' + b.c + ',0)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill(); }
    }
    // keep the copy readable on the left, blend top and bottom
    const v = ctx.createLinearGradient(0, 0, w, 0); v.addColorStop(0, 'rgba(14,16,18,.92)'); v.addColorStop(0.5, 'rgba(14,16,18,.45)'); v.addColorStop(0.62, 'rgba(14,16,18,0)'); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    const e = ctx.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(14,16,18,1)'); e.addColorStop(0.1, 'rgba(14,16,18,0)'); e.addColorStop(0.9, 'rgba(14,16,18,0)'); e.addColorStop(1, 'rgba(14,16,18,.6)'); ctx.fillStyle = e; ctx.fillRect(0, 0, w, h);
  };
  const loop = (ts) => { if (visible) draw(ts / 1000); raf = requestAnimationFrame(loop); };
  const start = () => { cancelAnimationFrame(raf); seed(); if (mq.matches) draw(12); else raf = requestAnimationFrame(loop); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; }) : null; io && io.observe(cv);
  mq.addEventListener('change', start); window.addEventListener('resize', start);
  start();
  return () => { cancelAnimationFrame(raf); io && io.disconnect(); mq.removeEventListener('change', start); window.removeEventListener('resize', start); };
}

export default rhRoots;
