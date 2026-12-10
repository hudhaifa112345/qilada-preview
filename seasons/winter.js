/* Winter — real snow crystals, seen through a lens with depth.
   Three depths, every flake a six-armed crystal (no dots, no blobs):
     far    small and sharp, slow, many: you read the crystal shape even from far
     mid    the clearest crystals, turning as they fall
     near   a few larger crystals, slightly out of focus and softer, passing faster
   Real air: each flake flutters on its own two rhythms and drag, a slow breeze breathes,
   and now and then a gust sweeps through and settles. Nothing repeats in a fixed pattern.
   The cursor (or finger) is a small tornado: moving, it turns the snow round an eye that follows the hand,
   drawing it gently in, so the whirl stays full (no hole); circling the mouse sets which way it spins.
   When the hand rests the whirl slows and dies down by itself.
   A still cursor leaves the snow alone.
   Snow falls from env.top (under the site's top bar) and never covers the bar.
   Crystals are drawn once per size, at the screen's real pixel size, so they stay crisp. */
(function () {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];

  // ---------- crystal drawing (vector, once per variant and pixel size) ----------
  const TYPES = ["dendrite", "fern", "plate", "capped", "star"];
  function arms(g, fn) { for (let k = 0; k < 6; k++) { g.save(); g.rotate((k * TAU) / 6); fn(); g.restore(); } }
  function hex(g, r) { for (let k = 0; k <= 6; k++) { const a = (k * TAU) / 6; g[k ? "lineTo" : "moveTo"](Math.sin(a) * r, -Math.cos(a) * r); } }
  function branch(g, y, bl, spread) { g.moveTo(0, y); g.lineTo(bl * spread, y - bl * 0.55); g.moveTo(0, y); g.lineTo(-bl * spread, y - bl * 0.55); }
  function shape(g, type, seed, L) {
    let s = seed; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    g.beginPath();
    if (type === "dendrite") {           // stellar dendrite: long branches, the classic flake
      const br = [0.32 + r() * 0.08, 0.55 + r() * 0.08, 0.76 + r() * 0.06], ln = br.map((_, i) => (0.36 - i * 0.09) * (0.85 + r() * 0.3));
      arms(g, () => { g.moveTo(0, 0); g.lineTo(0, -L); br.forEach((at, i) => branch(g, -L * at, L * ln[i], 0.82)); });
    } else if (type === "fern") {        // fernlike: many short side branches
      arms(g, () => { g.moveTo(0, 0); g.lineTo(0, -L); for (let i = 0; i < 5; i++) branch(g, -L * (0.25 + i * 0.15), L * 0.17 * (1 - i * 0.12), 0.87); });
    } else if (type === "plate") {       // sectored plate: a hexagon with ribs
      hex(g, L * 0.92);
      arms(g, () => { g.moveTo(0, 0); g.lineTo(0, -L * 0.92); g.moveTo(-L * 0.2, -L * 0.55); g.lineTo(0, -L * 0.7); g.lineTo(L * 0.2, -L * 0.55); });
    } else if (type === "capped") {      // arms ending in small hexagonal plates
      const at = 0.45 + r() * 0.1;
      arms(g, () => { g.moveTo(0, -L * 0.14); g.lineTo(0, -L * 0.71); branch(g, -L * at, L * 0.18, 0.87); g.save(); g.translate(0, -L * 0.84); hex(g, L * 0.13); g.restore(); });
      hex(g, L * 0.14);
    } else {                              // simple star with a centre plate
      const at = 0.7 + r() * 0.08;
      arms(g, () => { g.moveTo(0, -L * 0.17); g.lineTo(0, -L); branch(g, -L * at, L * 0.2, 0.87); });
      hex(g, L * 0.17);
    }
  }
  const cache = new Map();
  function sprite(type, seed, px, blur) {   // px: crystal diameter in device pixels
    const key = `${type}|${seed}|${px}|${blur}`;
    let c = cache.get(key); if (c) return c;
    const pad = 3 + Math.ceil(blur * 3), L = px / 2;
    c = document.createElement("canvas"); c.width = c.height = px + pad * 2;
    const g = c.getContext("2d"), lw = Math.max(1, px / 19);
    g.translate(c.width / 2, c.height / 2); g.lineCap = "round"; g.lineJoin = "round";
    if (blur) g.filter = `blur(${blur}px)`;
    shape(g, type, seed, L);
    // a fine warm outline under the white, so a crystal reads on the cream page as well as on red
    g.strokeStyle = "rgba(96, 22, 30, 0.42)"; g.lineWidth = lw + 1.5; g.stroke();
    g.strokeStyle = "rgba(255, 255, 255, 0.97)"; g.lineWidth = lw; g.stroke();
    if (type === "plate") { g.beginPath(); hex(g, L * 0.92); g.fillStyle = "rgba(255,255,255,0.22)"; g.fill(); }
    cache.set(key, c); return c;
  }

  // ---------- depth profiles (CSS px, px/s) ----------
  // smaller and sparser than before: the snow is a quiet layer behind the hero's words, never a curtain over buttons
  const DEPTH = {
    far:  { size: [4, 6.5], fall: [52, 80],  sway: [5, 12],  alpha: [0.45, 0.7], spin: [-0.6, 0.6], blur: 0,   weight: 0.7, count: [70, 34] },
    mid:  { size: [7, 11],  fall: [90, 130], sway: [10, 22], alpha: [0.7, 0.9],  spin: [-0.8, 0.8], blur: 0,   weight: 1,   count: [30, 16] },
    near: { size: [13, 18], fall: [150, 200],sway: [16, 30], alpha: [0.35, 0.5], spin: [-0.5, 0.5], blur: 1.4, weight: 0.85, count: [4, 2] },
  };

  QiladaSeasons.register("winter", (env) => {
    let flakes = [], W = 0, H = 0, t = 0, gust = { start: 4, dur: 3, amp: 0 }, vortex = { x: -9999, y: -9999, s: 0, dir: 1 };
    function make(kind, y) {
      const d = DEPTH[kind], size = rnd(...d.size), dpr = env.dpr;
      const px = Math.max(8, Math.round((size * dpr) / 2) * 2);
      const f = { kind, x: rnd(-20, W + 20), y: y ?? rnd(env.top, H), size,
        img: sprite(pick(TYPES), 11 + ((Math.random() * 4) | 0) * 17, px, d.blur ? Math.round(d.blur * dpr * 10) / 10 : 0),
        fall: rnd(...d.fall), sway: rnd(...d.sway), alpha: rnd(...d.alpha), weight: d.weight,
        // two flutter rhythms and a drag rhythm per flake, so no two fall the same way
        p1: rnd(0, TAU), w1: rnd(0.35, 0.9), p2: rnd(0, TAU), w2: rnd(1.1, 2.3), p3: rnd(0, TAU), w3: rnd(0.2, 0.5),
        rot: rnd(0, TAU), spin: rnd(...d.spin), swirl: 0,
        // a gentle 3D tilt: it turns its face but never vanishes edge-on
        axis: rnd(0, TAU), axisDrift: rnd(-0.3, 0.3), tilt: rnd(0, TAU), tiltRate: rnd(0.3, 1.1) * (Math.random() < 0.5 ? -1 : 1),
        vx: 0, vy: 0 };
      f.vy = f.fall; return f;
    }
    function fill() {
      const area = Math.max(0.35, (W * H) / (1440 * 900)), i = env.small ? 1 : 0;
      // the first time, the flakes are already spread over the whole height: the snow is there from the first second, it does not wait to fall in
      const start = flakes.length === 0;
      for (const kind of ["far", "mid", "near"]) {
        const want = Math.max(kind === "near" ? 1 : 4, Math.round(DEPTH[kind].count[i] * (kind === "near" ? Math.min(area, 1.3) : area)));
        const have = flakes.filter((f) => f.kind === kind);
        for (let n = have.length; n < want; n++) flakes.push(make(kind, start ? rnd(env.top, H) : undefined));
        if (have.length > want) { const drop = new Set(have.slice(want)); flakes = flakes.filter((f) => !drop.has(f)); }
      }
      flakes.sort((a, b) => a.size - b.size);   // far first, near last
    }
    function wind() {   // a slow breathing breeze, plus a gust now and then
      let w = Math.sin(t * 0.11) * 9 + Math.sin(t * 0.043 + 1.7) * 6 + Math.sin(t * 0.29 + 0.4) * 2.5;
      if (t > gust.start + gust.dur) gust = { start: t + rnd(6, 14), dur: rnd(2.5, 4.5), amp: rnd(14, 30) * (Math.random() < 0.5 ? -1 : 1) };
      if (t > gust.start) { const u = (t - gust.start) / gust.dur; w += gust.amp * Math.sin(Math.PI * u) ** 2; }
      return w;
    }
    let lastDpr = 0;
    return {
      resize(w, h) {
        W = w; H = h;
        if (lastDpr && lastDpr !== env.dpr) { cache.clear(); flakes = []; }   // pixel density changed: redraw crystals
        lastDpr = env.dpr; fill();
      },
      step(dt, p) {
        t += dt;
        const wd = wind(), top = env.top;
        const R = p.touch ? 230 : 240, R2 = R * R, pv = Math.min(Math.hypot(p.vx, p.vy), 1800);
        // the eye of the whirl follows the hand; it grows with speed and dies down slowly once the hand rests
        if (p.active) { const kk = Math.min(1, dt * 9); vortex.x += (p.x - vortex.x) * kk; vortex.y += (p.y - vortex.y) * kk; }
        if (p.active && pv > 40) {
          vortex.s += (Math.min(1, pv / 1100) - vortex.s) * Math.min(1, dt * 4);
          if (Math.abs(p.turn) > 0.25) vortex.dir = Math.sign(p.turn);
          else if (vortex.s < 0.05) vortex.dir = Math.sign(p.vx || 1) * -1 || 1;
        } else vortex.s *= Math.exp(-dt * (p.active ? 0.7 : 1.8));
        const relax = 1 - Math.exp(-dt * 0.9);   // how fast the air settles after a stir
        for (const f of flakes) {
          if (vortex.s > 0.01) {
            // a tornado, not a blast: each flake is turned round the eye on its circle and drawn in a little,
            // so the whirl stays full of snow instead of opening a hole
            const dx = f.x - vortex.x, dy = f.y - vortex.y, d2 = dx * dx + dy * dy;
            if (d2 < R2 && d2 > 4) {
              const d = Math.sqrt(d2), q = 1 - d / R, fo = q * q * (3 - 2 * q) * f.weight;
              const ang = vortex.dir * vortex.s * 7 * fo * dt, c = Math.cos(ang), sn = Math.sin(ang);
              const shrink = 1 - vortex.s * 0.45 * fo * dt;
              f.x = vortex.x + (dx * c - dy * sn) * shrink;
              f.y = vortex.y + (dx * sn + dy * c) * shrink - vortex.s * 40 * fo * dt;   // and it lifts, like snow caught in a gust
              f.vx += (-dy / d) * vortex.dir * vortex.s * 160 * fo * dt;                // leaving the eye, it keeps the spin and drifts on
              f.vy += (dx / d) * vortex.dir * vortex.s * 160 * fo * dt;
              f.swirl += vortex.dir * vortex.s * 10 * fo * dt;
              if (p.active && pv > 40) { const w = Math.min(1, 2.2 * fo * dt); f.vx += (p.vx * 0.45 - f.vx) * w; f.vy += (p.vy * 0.45 - f.vy) * w; }   // the hand's wake carries snow along
            }
          }
          const drag = 1 + 0.16 * Math.sin(t * f.w3 + f.p3);
          f.vx += (wd * f.weight - f.vx) * relax;
          f.vy += (f.fall * drag - f.vy) * relax;
          const sp = Math.hypot(f.vx, f.vy); if (sp > 1100) { f.vx *= 1100 / sp; f.vy *= 1100 / sp; }
          const flutter = f.sway * (Math.cos(t * f.w1 + f.p1) * 0.75 + Math.cos(t * f.w2 + f.p2) * 0.3);
          f.x += (f.vx + flutter) * dt;
          f.y += f.vy * dt;
          f.swirl *= Math.exp(-dt * 1.4);
          f.rot += (f.spin + f.swirl) * dt;
          f.tilt += (f.tiltRate + Math.abs(f.swirl) * 0.8) * dt;
          f.axis += f.axisDrift * dt;
          const m = f.size * 2;
          if (f.y > H + m) Object.assign(f, make(f.kind, top - m * 0.5), { entered: false });
          else if (f.entered && f.y < top - m * 6) f.y = H + m * 0.5;   // only a flake the wind lifted off the top wraps round
          if (!f.entered && f.y >= top) f.entered = true;
          if (f.x < -m) f.x += W + 2 * m; else if (f.x > W + m) f.x -= W + 2 * m;
        }
      },
      draw(ctx) {
        const dpr = env.dpr, top = env.top;
        ctx.save();
        if (top > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(0, top * dpr, W * dpr, (H - top) * dpr); ctx.clip(); }
        for (const f of flakes) {
          const img = f.img, co = Math.cos(f.rot), si = Math.sin(f.rot);
          // tilt: squash along a slowly turning axis, between 55% and 100%, never flat
          const k = 0.775 + 0.225 * Math.cos(f.tilt), ca = Math.cos(f.axis), sa = Math.sin(f.axis);
          const t11 = ca * ca + k * sa * sa, t22 = sa * sa + k * ca * ca, t12 = ca * sa * (1 - k);
          ctx.globalAlpha = f.alpha * (0.82 + 0.18 * k);
          ctx.setTransform(t11 * co + t12 * si, t12 * co + t22 * si, -t11 * si + t12 * co, -t12 * si + t22 * co, f.x * dpr, f.y * dpr);
          ctx.drawImage(img, -img.width / 2, -img.height / 2);
        }
        ctx.restore();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      },
      destroy() { flakes = []; },
    };
  });
})();
