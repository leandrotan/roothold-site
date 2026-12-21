// @ts-nocheck
// Subtle background for Learn: a slow knowledge network. Points drift, links form between near ones, and pulses of light travel along them.
function rhNet(cv) {
  const ctx = cv.getContext('2d');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, raf = 0, visible = true, nodes = [], pulses = [], last = 0;
  const seed = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (w * h) / 11000)); nodes = []; pulses = [];
    for (let i = 0; i < n; i++) nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, r: 1 + Math.random() * 1.6, p: Math.random() * 6.28, hub: Math.random() < 0.12 });
  };
  const D = 175;
  const draw = (t, dt) => {
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) { n.x += n.vx * dt * 0.06; n.y += n.vy * dt * 0.06; if (n.x < -20) n.x = w + 20; if (n.x > w + 20) n.x = -20; if (n.y < -20) n.y = h + 20; if (n.y > h + 20) n.y = -20; }
    const links = [];
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < D) { links.push([a, b, d]); ctx.strokeStyle = 'rgba(175,198,233,' + (1 - d / D) * 0.3 + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
    if (links.length && Math.random() < 0.05 && pulses.length < 8) { const l = links[Math.floor(Math.random() * links.length)]; pulses.push({ a: l[0], b: l[1], k: 0, c: Math.random() < 0.6 ? '175,198,233' : '63,187,120' }); }
    pulses = pulses.filter(p => p.k < 1); for (const p of pulses) { p.k += dt / 1400; const x = p.a.x + (p.b.x - p.a.x) * p.k, y = p.a.y + (p.b.y - p.a.y) * p.k; const g = ctx.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, 'rgba(' + p.c + ',.8)'); g.addColorStop(1, 'rgba(' + p.c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); }
    for (const n of nodes) { const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + n.p); if (n.hub) { const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 12); g.addColorStop(0, 'rgba(175,198,233,' + (0.25 + tw * 0.25) + ')'); g.addColorStop(1, 'rgba(175,198,233,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, 12, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(242,243,244,' + (0.25 + tw * 0.35) + ')'; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill(); }
    const v = ctx.createLinearGradient(0, 0, w, 0); v.addColorStop(0, 'rgba(8,9,10,.88)'); v.addColorStop(0.5, 'rgba(8,9,10,.3)'); v.addColorStop(1, 'rgba(8,9,10,0)'); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    const e = ctx.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(8,9,10,1)'); e.addColorStop(0.12, 'rgba(8,9,10,0)'); e.addColorStop(0.88, 'rgba(8,9,10,0)'); e.addColorStop(1, 'rgba(8,9,10,1)'); ctx.fillStyle = e; ctx.fillRect(0, 0, w, h);
  };
  const loop = (ts) => { const dt = Math.min(64, ts - (last || ts)); last = ts; if (visible) draw(ts / 1000, dt); raf = requestAnimationFrame(loop); };
  const start = () => { cancelAnimationFrame(raf); seed(); last = 0; if (mq.matches) draw(2, 0); else raf = requestAnimationFrame(loop); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; }) : null; io && io.observe(cv);
  mq.addEventListener('change', start); window.addEventListener('resize', start);
  start();
  return () => { cancelAnimationFrame(raf); io && io.disconnect(); mq.removeEventListener('change', start); window.removeEventListener('resize', start); };
}

export default rhNet;
