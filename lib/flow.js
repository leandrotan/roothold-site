// @ts-nocheck
// Subtle background for About: slow currents of thin lines, like roots or contour lines drifting.
function rhFlow(cv) {
  const ctx = cv.getContext('2d');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, raf = 0, visible = true, lines = [];
  const seed = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lines = []; const n = Math.max(24, Math.round(h / 22));
    for (let i = 0; i < n; i++) lines.push({ y: (i + 0.5) / n, a: 18 + Math.random() * 26, f1: 0.0016 + Math.random() * 0.0016, f2: 0.004 + Math.random() * 0.004, p: Math.random() * 6.28, s: 0.12 + Math.random() * 0.18, c: i % 5 === 0 ? '63,187,120' : i % 7 === 0 ? '175,198,233' : '242,243,244' });
  };
  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    for (const L of lines) {
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 14) {
        const y = L.y * h + Math.sin(x * L.f1 + t * L.s + L.p) * L.a + Math.sin(x * L.f2 - t * L.s * 0.6 + L.p * 2) * L.a * 0.35;
        x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(' + L.c + ',' + (L.c === '242,243,244' ? 0.075 : 0.2) + ')'; ctx.lineWidth = 1; ctx.stroke();
    }
    // a few slow points of light travelling along the coloured currents
    for (let k = 0; k < lines.length; k += 5) { const L = lines[k]; const x = ((t * 22 * L.s * 4 + L.p * 200) % (w + 200)) - 100; const y = L.y * h + Math.sin(x * L.f1 + t * L.s + L.p) * L.a + Math.sin(x * L.f2 - t * L.s * 0.6 + L.p * 2) * L.a * 0.35; const g = ctx.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, 'rgba(' + L.c + ',.35)'); g.addColorStop(1, 'rgba(' + L.c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); }
    // fade toward the text on the left and at top/bottom
    const v = ctx.createLinearGradient(0, 0, w, 0); v.addColorStop(0, 'rgba(14,16,18,.85)'); v.addColorStop(0.45, 'rgba(14,16,18,.35)'); v.addColorStop(1, 'rgba(14,16,18,0)'); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    const e = ctx.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(14,16,18,1)'); e.addColorStop(0.12, 'rgba(14,16,18,0)'); e.addColorStop(0.88, 'rgba(14,16,18,0)'); e.addColorStop(1, 'rgba(14,16,18,1)'); ctx.fillStyle = e; ctx.fillRect(0, 0, w, h);
  };
  const loop = (ts) => { if (visible) draw(ts / 1000); raf = requestAnimationFrame(loop); };
  const start = () => { cancelAnimationFrame(raf); seed(); if (mq.matches) draw(3); else raf = requestAnimationFrame(loop); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; }) : null; io && io.observe(cv);
  mq.addEventListener('change', start); window.addEventListener('resize', start);
  start();
  return () => { cancelAnimationFrame(raf); io && io.disconnect(); mq.removeEventListener('change', start); window.removeEventListener('resize', start); };
}

export default rhFlow;
