// @ts-nocheck
// Roothold hero globe v2 — real continents, atmosphere, travelling arcs, orbit, stars.
function rhGlobe(cv, opts) {
  opts = opts || {};
  const ctx = cv.getContext('2d');
  const MASK = '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000007f800ffe0000000000000000000000000000000000017ff3fffffe00000000000004000000000000000000061df0ffffff0000f8000000003c000000000000000030027c3ffffff80002000000000060000000000000000038afc007ffff00000000030007ffc001d80000000000e88b7b003fffe000000000c003ffffec00000080180009fc33fc00fffa00000380041dffffffeffc80100fffbfe725d8f00fff800001ff000edfffffffffffdfe0ffffffffff87c1ff8000007ffebffdfffffffffffff31fffffffffd1f80fc01e000f9ebfffffffffffffffff00fffffffff8034078000003e7fffffffffffffffffff01fdffffffe01e0038000007e7ffffffffffffffff2f0007807ffffe01e4000000007e3ffffffffffffff82200001001fffff80fe000000182c7fffffffffffffe00f000080007fffff9ff8000003820ffffffffffffffc00e000000007fffff9ffc000006cfffffffffffffffffc08000000003ffffffffc000000dfffffffffffffffff4000000000017ffffff460000007fffffffffffffffff400000000000fffffffc10000007ffffffffffffffffe400000000000fffffff600000007f7f97cffffffffffc000000000000ffffffe00000007f19f03cffffffffff8c00000000000ffffffc00000003c26f7fe7ffffffffe0800000000000ffffff000000007c02dffe7fffffff8408000000000007fffff0000000018740ffe7fffffffe630000000000003fffff000000001fe022ffffffffffc4f0000000000001ffffc000000003ff000ffffffffffc180000000000000ffff8000000007ffef7ffffffffffe0000000000000003fc04000000007ffffffdffffffffe0000000000000005f80400000001fffffefe7fffffffc0000000000000002f80000000001fffffe7f41ffffffc0000000000000000780c00000003ffffff7ff07fffff20000000000000000786100000007ffffffbfe07fcff0000000000000000003cc020000003ffffff9fe03f07e8000000000000000000fc000000003ffffff9f801e07f02000000000000000000f000000007ffffffde001c01f020000000000000000003000000003ffffffe8001c01f8200000000000000000010f0000003fffffff3000c013008000000000000000000aff000001fffffffe000a0120000000000000000000001ff800000fffffffe00020000080000000000000000001fff00000687ffffc000002c1800000000000000000001fff80000001ffff800000143800000000000000000003fff80000001ffff000000187a00000000000000000003fffe0000003fffe0000000c7818000000000000000003ffffc000001fffc00000006762b800000000000000007fffff000000fffc000000020101e00000000000000003fffff800000fffc00000001c001f08000000000000001fffff000000fffc000000000880d02000000000000001ffffe0000007ffc000000000000000000000000000000ffffe000000fffc20000000001c400000000000000000ffffe000000fffc2000000000fc6004000000000000003fffc000000fff8e000000001fe6000000000000000001fffc000000fff0e000000001ffe000000000000000001fffc0000007ff0c00000000ffff808000000000000001fff00000007ff0c00000001ffff800000000000000001ffc00000007fe0800000001ffffc00000000000000001ffc00000003fc0000000001ffffe00000000000000003ff800000003fc0000000001ffffe00000000000000003ff800000001f80000000000ffffe00000000000000003ff000000001f00000000000f07fc00000000000000003f8000000000000000000000801f800800000000000007fc000000000000000000000000f800400000000000007e00000000000000000000000000000600000000000007a00000000000000000000000003000c00000000000003c0000000000000000000000000100180000000000000780000000000000000000000000000300000000000000780000000000000000000000000000000000000000000f00000000000000000800000000000000000000000000e000000000000000000000000000000000000000000007000000000000000000000000000000000000000000003000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000c00000000000001e00020ff9ffe000000000000000000c0000000000013fff87fffffffff00000000000000003e00000001ffffffff3fffffffffffc000000000038400f000001ffffffffffffffffffffffe000000ffff4ffffc000007ffffffffffffffffffffff800001ffffffffe000001ffffffffffffffffffffffff00004fffffffffe00070fffffffffffffffffffffffff000000fffffffffe0080ffffffffffffffffffffffffc000007fffffffffffffffffffffffffffffffffffffff80ff803ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';
  const MW = 180, MH = 90;
  const isLand = (lat, lon) => { let x = Math.floor((lon + 180) / 2), y = Math.floor((90 - lat) / 2); x = (x % MW + MW) % MW; y = Math.max(0, Math.min(MH - 1, y)); const i = y * MW + x; const h = parseInt(MASK[i >> 2], 16); return (h >> (3 - (i & 3))) & 1; };
  const G = '63,187,120', B = '175,198,233', W = '242,243,244';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ll = (lat, lon) => { const p = lat * Math.PI / 180, l = lon * Math.PI / 180; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
  const CITIES = [[40.7,-74],[37.8,-122.4],[30.3,-97.7],[43.7,-79.4],[19.4,-99.1],[-34.6,-58.4],[-23.5,-46.6],[51.5,-0.1],[40.4,-3.7],[50.1,8.7],[25.2,55.3],[19.1,72.9],[1.35,103.8],[35.7,139.7],[37.6,127],[-33.9,151.2],[6.5,3.4],[-26.2,28]].map(c => ll(c[0], c[1]));
  const slerp = (a, b, f) => { const d = Math.acos(Math.max(-1, Math.min(1, a[0]*b[0] + a[1]*b[1] + a[2]*b[2]))); if (d < 1e-4) return a; const s = Math.sin(d), k1 = Math.sin((1 - f) * d) / s, k2 = Math.sin(f * d) / s; return [a[0]*k1 + b[0]*k2, a[1]*k1 + b[1]*k2, a[2]*k1 + b[2]*k2]; };
  let land = [], sea = [], arcs = [], stars = [], grat = [], w = 0, h = 0, mx = 0.5, my = 0.5, raf = 0, visible = true;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  function seed() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    land = []; sea = []; const N = 16000;
    for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; const p = [Math.cos(a) * r, y, Math.sin(a) * r]; const lat = Math.asin(y) * 180 / Math.PI, lon = Math.atan2(-p[2], p[0]) * 180 / Math.PI; (isLand(lat, lon) ? land : sea).push(p); }
    arcs = []; for (let i = 0; i < 16; i++) { let a = Math.floor(rnd(0, CITIES.length)), b = Math.floor(rnd(0, CITIES.length)); if (a === b) b = (b + 5) % CITIES.length; const tips = []; for (let k = 0; k < 5; k++) tips.push([rnd(-1, 1), rnd(0.2, 1)]); arcs.push({ a: CITIES[a], b: CITIES[b], s: rnd(0, 6), sp: rnd(0.22, 0.34), c: i % 3 ? G : B, tips }); }
    stars = []; for (let i = 0; i < 140; i++) stars.push({ x: Math.random(), y: Math.random(), r: rnd(0.3, 1.2), p: rnd(0, 7), v: rnd(0.002, 0.008) });
    grat = []; for (let la = -60; la <= 60; la += 30) { const ring = []; for (let lo = -180; lo <= 180; lo += 6) ring.push(ll(la, lo)); grat.push(ring); }
    for (let lo = -180; lo < 180; lo += 30) { const ring = []; for (let la = -90; la <= 90; la += 6) ring.push(ll(la, lo)); grat.push(ring); }
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const narrow = w < 760;
    const R = narrow ? Math.min(h * 0.3, w * 0.42) : Math.min(h * 0.4, w * 0.24);
    const cx = narrow ? w * 0.68 : w * 0.75, cy = narrow ? h * 0.78 : h * 0.55;
    // stars
    for (const s of stars) { const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.2 + s.p)); ctx.fillStyle = 'rgba(' + W + ',' + a + ')'; const sx = ((s.x + t * s.v * 0.2) % 1) * w; ctx.fillRect(sx, s.y * h, s.r, s.r); }
    const ry = (opts.phase || 0) - t * 0.1 + (mx - 0.5) * 0.7, rx = 0.55 + (my - 0.5) * 0.25;
    const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
    const pr = (p, s) => { s = s || 1; const X = p[0]*s, Y = p[1]*s, Z = p[2]*s; const x1 = X*cY + Z*sY, z1 = -X*sY + Z*cY; const y1 = Y*cX - z1*sX, z2 = Y*sX + z1*cX; return [cx + x1*R, cy - y1*R, z2]; };
    // two moons: ROOTVEIL (green) and Rootnia (blue), each on its own tilted orbit
    const MOONS = [{ name: 'ROOTVEIL', c: G, r: 1.3, inc: 0.4, tilt: -1.05, sp: 0.32, ph: 0.6, size: 0.075 }, { name: 'ROOTNIA', c: B, r: 1.42, inc: -0.45, tilt: 0.9, sp: 0.21, ph: 3.4, size: 0.06 }];
    const mpos = (m, th) => { const x = m.r * Math.cos(th), y0 = m.r * Math.sin(th) * Math.sin(m.inc), z = m.r * Math.sin(th) * Math.cos(m.inc); const ct = Math.cos(m.tilt), st = Math.sin(m.tilt); return [x * ct - y0 * st, x * st + y0 * ct, z]; };
    const drawMoons = (front) => { for (const m of MOONS) {
        ctx.beginPath(); let pen = false; for (let k = 0; k <= 120; k++) { const p3 = mpos(m, k / 120 * Math.PI * 2); const vis = front ? p3[2] >= 0 : p3[2] < 0; if (!vis) { pen = false; continue; } const X = cx + p3[0] * R, Y = cy - p3[1] * R; pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true; }
        ctx.strokeStyle = 'rgba(' + m.c + ',' + (front ? 0.28 : 0.1) + ')'; ctx.lineWidth = 1; ctx.stroke();
        const p3 = mpos(m, t * m.sp + m.ph); if ((p3[2] >= 0) !== front) continue;
        const X = cx + p3[0] * R, Y = cy - p3[1] * R, rr = R * m.size * (0.85 + 0.15 * (p3[2] / m.r + 1) / 2);
        const halo = ctx.createRadialGradient(X, Y, rr * 0.8, X, Y, rr * 3.2); halo.addColorStop(0, 'rgba(' + m.c + ',.35)'); halo.addColorStop(1, 'rgba(' + m.c + ',0)'); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(X, Y, rr * 3.2, 0, 7); ctx.fill();
        const sph = ctx.createRadialGradient(X - rr * 0.4, Y - rr * 0.45, rr * 0.1, X, Y, rr); sph.addColorStop(0, 'rgba(255,255,255,.95)'); sph.addColorStop(0.35, 'rgba(' + m.c + ',.95)'); sph.addColorStop(1, 'rgba(10,14,16,.95)'); ctx.fillStyle = sph; ctx.beginPath(); ctx.arc(X, Y, rr, 0, 7); ctx.fill();
        ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace'; ctx.fillStyle = 'rgba(242,243,244,' + (front ? 0.85 : 0.35) + ')'; ctx.fillText(m.name, X + rr + 8, Y + 4);
      } };
    const drawMoonsBack = () => drawMoons(false);
    drawMoonsBack();
    // atmosphere glow
    const atm = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.45); atm.addColorStop(0, 'rgba(63,187,120,.22)'); atm.addColorStop(0.35, 'rgba(110,170,200,.10)'); atm.addColorStop(1, 'rgba(175,198,233,0)');
    ctx.fillStyle = atm; ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, 7); ctx.fill();
    // body with light from top-left
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); body.addColorStop(0, 'rgba(30,44,52,.95)'); body.addColorStop(0.7, 'rgba(14,20,24,.96)'); body.addColorStop(1, 'rgba(8,10,12,.98)');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    // graticule
    ctx.lineWidth = 0.6;
    for (const ring of grat) { ctx.beginPath(); let pen = false; for (const p of ring) { const q = pr(p); if (q[2] < 0) { pen = false; continue; } pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; } ctx.strokeStyle = 'rgba(175,198,233,.07)'; ctx.stroke(); }
    // light band: a great circle that wraps the sphere and turns around it
    const ba = t * 0.45, bt = 0.35; const bn = [Math.cos(ba), Math.sin(bt) * 0.6, Math.sin(ba)]; const bl = Math.hypot(bn[0], bn[1], bn[2]); bn[0] /= bl; bn[1] /= bl; bn[2] /= bl;
    const band = (q) => { const wx = (q[0] - cx) / R, wy = (cy - q[1]) / R, wz = q[2]; return Math.max(0, 1 - Math.abs(wx * bn[0] + wy * bn[1] + wz * bn[2]) / 0.17); };
    // sea + land dots
    for (let si = 0; si < sea.length; si += 2) { const p = sea[si]; const q = pr(p); if (q[2] < 0) continue; if ((p[0] * 997 + p[1] * 991) % 2 > 1) continue; const lb = band(q); ctx.fillStyle = lb > 0.3 ? 'rgba(' + G + ',' + (0.12 + lb * 0.35) + ')' : 'rgba(175,198,233,' + (0.06 + q[2] * 0.1) + ')'; ctx.fillRect(q[0], q[1], 1, 1); }
    for (const p of land) { const q = pr(p); if (q[2] < 0) continue; const lit = band(q); const a = 0.45 + q[2] * 0.5 + lit * 0.5; ctx.fillStyle = lit > 0.15 ? 'rgba(' + G + ',' + Math.min(1, 0.55 + lit * 0.45) + ')' : 'rgba(' + W + ',' + a + ')'; const s = 1.5 + q[2] * 0.9 + lit * 0.8; ctx.fillRect(q[0] - s / 2, q[1] - s / 2, s, s); }
    // rim light
    const rim = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.02); rim.addColorStop(0, 'rgba(175,198,233,0)'); rim.addColorStop(0.85, 'rgba(175,198,233,.16)'); rim.addColorStop(1, 'rgba(175,198,233,0)');
    ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, 7); ctx.fill();
    // arcs with travelling comet head
    const drawArcs = () => { for (const ar of arcs) { const k = (t * ar.sp + ar.s) % 3; if (k > 1.9) continue; const prog = Math.min(1, k), fade = k > 1.3 ? 1 - (k - 1.3) / 0.6 : 1; const pts = []; const n = 60;
        for (let i = 0; i <= n * prog; i++) { const f = i / n; pts.push([pr(slerp(ar.a, ar.b, f), 1 + Math.sin(f * Math.PI) * 0.22), f]); }
        for (let i = 1; i < pts.length; i++) { const q0 = pts[i - 1][0], q1 = pts[i][0]; if (q0[2] < -0.15 || q1[2] < -0.15) continue; const tail = prog < 1 ? Math.max(0, 1 - (prog - pts[i][1]) * 3) : 0.35; ctx.strokeStyle = 'rgba(' + ar.c + ',' + (0.15 + 0.75 * tail) * fade + ')'; ctx.lineWidth = 0.8 + tail * 1.2; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); }
        if (prog < 1 && pts.length) { const q = pts[pts.length - 1][0]; if (q[2] > -0.15) { const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 10); g.addColorStop(0, 'rgba(' + ar.c + ',1)'); g.addColorStop(1, 'rgba(' + ar.c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 10, 0, 7); ctx.fill(); } }
        if (k >= 1) { const q = pr(ar.b); if (q[2] > 0) { const gk = Math.min(1, (k - 1) / 0.35) * fade; for (const tp of ar.tips) { ctx.strokeStyle = 'rgba(' + ar.c + ',' + 0.7 * gk + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + tp[0] * 7, q[1] + tp[1] * 8, q[0] + tp[0] * 16 * gk, q[1] + tp[1] * 18 * gk); ctx.stroke(); } const rr = 4 + (k - 1) * 30; ctx.strokeStyle = 'rgba(' + ar.c + ',' + Math.max(0, 0.6 - (k - 1)) * fade + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, 7); ctx.stroke(); } } } };
    drawArcs();
    // cities
    for (const c of CITIES) { const q = pr(c); if (q[2] < 0.05) continue; const pu = 0.5 + 0.5 * Math.sin(t * 2.4 + q[0] * 0.05); ctx.fillStyle = 'rgba(242,243,244,' + (0.6 + q[2] * 0.4) + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], 1.8, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(' + G + ',' + 0.45 * pu + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], 3 + pu * 4, 0, 7); ctx.stroke(); }
    drawMoons(true);
    // left veil for copy
    if (!narrow) { const v = ctx.createLinearGradient(0, 0, w * 0.55, 0); v.addColorStop(0, 'rgba(8,9,10,.92)'); v.addColorStop(1, 'rgba(8,9,10,0)'); ctx.fillStyle = v; ctx.fillRect(0, 0, w * 0.55, h); }
  }
  const loop = (ts) => { if (visible) draw(ts / 1000); raf = requestAnimationFrame(loop); };
  const start = () => { cancelAnimationFrame(raf); seed(); if (mq.matches) draw(6); else raf = requestAnimationFrame(loop); };
  const host = opts.host || cv.parentElement;
  const onMove = (e) => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null; io && io.observe(cv);
  host.addEventListener('mousemove', onMove); mq.addEventListener('change', start); window.addEventListener('resize', start);
  start();
  return () => { cancelAnimationFrame(raf); io && io.disconnect(); host.removeEventListener('mousemove', onMove); mq.removeEventListener('change', start); window.removeEventListener('resize', start); };
}

export default rhGlobe;
