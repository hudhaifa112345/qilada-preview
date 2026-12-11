/* Qilada seasonal layer — one canvas over the page, one season at a time.
   Usage:
     <script src="seasons.js" defer></script> <script src="winter.js" defer></script>
     <html data-season="winter">   ← the season the site wants (the dashboard will write this value)
     QiladaSeasons.set("winter" | "autumn" | "spring" | "summer" | "off")
   Options on the page:
     data-season-ceiling on the top bar → the snow starts under it and never covers it
     data-season-host on a section      → the snow lives inside that section only, behind its content
       (the section's content needs z-index ≥ 1); it sleeps while the section is off screen
     data-season-toggle on a button     → an on/off button; the visitor's choice is remembered
       (a child with data-season-label gets the text; data-on-text / data-off-text override it)
   A season is a factory registered with QiladaSeasons.register(name, factory):
     factory(env) → { resize(w, h), step(dt, pointer), draw(ctx), destroy?() }
     env = { width, height, dpr, small, top } ; pointer = { x, y, active, touch, vx, vy (px/s), turn (-1..1) }
   The core handles: DPR, resize, pausing when the tab is hidden, pointer + touch,
   and reduced motion (the layer does not run at all). It never blocks clicks. */
(function () {
  const KEY = "q-season-off";
  const registry = new Map(), toggles = new Set();
  let canvas, ctx, season = null, name = "off", raf = 0, last = 0, ceiling = null, host = null, hostOn = true;
  const local = { x: 0, y: 0, active: false, touch: false, vx: 0, vy: 0, turn: 0 };   // the pointer, in the host's own coordinates
  const wanted = document.documentElement.dataset.season || "off";   // what the site asked for
  const pointer = { x: -9999, y: -9999, active: false, touch: false, vx: 0, vy: 0, turn: 0 };   // turn: -1..1, which way the hand is circling
  const env = { width: 0, height: 0, dpr: 1, small: false, top: 0 };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  // the visitor's on/off switch is gone (Huthaifa, 2026-12-11): the snow is part of the house. A choice kept from the old switch is
  // forgotten, so nobody stays without snow because of a button that no longer exists. The dashboard can still set data-season="off".
  try { localStorage.setItem(KEY, "0"); } catch (e) {}
  const userOff = () => false;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "q-season";
    canvas.setAttribute("aria-hidden", "true");
    host = document.querySelector("[data-season-host]");
    Object.assign(canvas.style, { position: host ? "absolute" : "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: host ? "0" : "900", opacity: "0", transition: "opacity .9s ease" });
    requestAnimationFrame(() => requestAnimationFrame(() => { canvas.style.opacity = "1"; }));   // the snow fades in, it never pops in
    (host || document.body).appendChild(canvas);
    ctx = canvas.getContext("2d", { alpha: true });
    ceiling = document.querySelector("[data-season-ceiling]");
    addEventListener("resize", resize, { passive: true });
    if (host) {
      new ResizeObserver(() => resize()).observe(host);
      new IntersectionObserver(([e]) => { hostOn = e.isIntersecting; hostOn ? startLoop() : stopLoop(); }).observe(host);
    }
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    addEventListener("pointercancel", onUp, { passive: true });
    addEventListener("touchmove", onTouch, { passive: true });
    addEventListener("touchend", () => { clearTimeout(release); release = setTimeout(clear, 450); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", onUp, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? stopLoop() : startLoop()));
  }
  function resize() {
    env.dpr = Math.min(devicePixelRatio || 1, 2);
    env.width = host ? host.clientWidth : innerWidth; env.height = host ? host.clientHeight : innerHeight; env.small = innerWidth < 768;
    canvas.width = Math.round(env.width * env.dpr); canvas.height = Math.round(env.height * env.dpr);
    ctx.setTransform(env.dpr, 0, 0, env.dpr, 0, 0);
    season?.resize(env.width, env.height);
  }
  let lastMove = 0;
  function onPointer(e) {   // pointer.vx / vy: smoothed speed in px per second
    const now = performance.now(), dt = Math.max((now - lastMove) / 1000, 1 / 240);
    if (pointer.active && dt < 0.1) {
      const k = 0.3, nx = (e.clientX - pointer.x) / dt, ny = (e.clientY - pointer.y) / dt;
      const a = Math.hypot(pointer.vx, pointer.vy), b = Math.hypot(nx, ny);
      if (a > 60 && b > 60) pointer.turn += (Math.max(-1, Math.min(1, ((pointer.vx * ny - pointer.vy * nx) / (a * b)) * 6)) - pointer.turn) * 0.12;
      pointer.vx += (nx - pointer.vx) * k;
      pointer.vy += (ny - pointer.vy) * k;
    }
    lastMove = now;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; pointer.touch = e.pointerType !== "mouse";
  }
  let release = 0;
  function clear() { pointer.active = false; pointer.x = pointer.y = -9999; pointer.vx = pointer.vy = 0; pointer.turn = 0; }
  function onUp(e) {
    if (e.type === "pointerleave") return clear();
    if (e.pointerType === "mouse") return;
    clearTimeout(release); release = setTimeout(clear, 450);   // a tap keeps stirring for a moment
  }
  function onTouch(e) {   // keeps tracking the finger while the page scrolls (pointer events get cancelled)
    const t = e.touches[0]; if (!t) return;
    clearTimeout(release);
    onPointer({ clientX: t.clientX, clientY: t.clientY, pointerType: "touch" });
  }

  function frame(t) {
    const dt = Math.min((t - last) / 1000, 1 / 20); last = t;   // clamp: no jumps after a stall
    let p = pointer;
    if (host) {   // inside a section: the snow starts under the bar while the section is at the top, and the hand is read in the section's coordinates
      const h = host.getBoundingClientRect(), c = ceiling ? ceiling.getBoundingClientRect().bottom : 0;
      env.top = Math.max(0, Math.min(c - h.top, env.height * 0.4));
      Object.assign(local, pointer); local.x = pointer.x - h.left; local.y = pointer.y - h.top; p = local;
    } else if (ceiling) { const r = ceiling.getBoundingClientRect(); env.top = Math.max(0, Math.min(r.bottom, env.height * 0.4)); }   // read before drawing
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(env.dpr, 0, 0, env.dpr, 0, 0);
    season.step(dt, p); season.draw(ctx);
    const decay = Math.exp(-dt * 7); pointer.vx *= decay; pointer.vy *= decay;   // a still cursor calms down
    raf = requestAnimationFrame(frame);
  }
  function startLoop() { if (!season || raf || document.hidden || !hostOn) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  function paint() {   // keep every bound button in step with the layer
    const on = name !== "off";
    toggles.forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.hidden = reduce.matches;
      const label = b.querySelector("[data-season-label]") || b;
      label.textContent = on ? (b.dataset.onText || "إطفاء الثلج") : (b.dataset.offText || "تشغيل الثلج");
    });
    document.dispatchEvent(new CustomEvent("qilada:season", { detail: { name, on } }));
  }
  function set(next) {
    stopLoop(); season?.destroy?.(); season = null; name = next || "off";
    document.documentElement.dataset.season = name;
    if (canvas) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.hidden = true; }
    if (name !== "off" && !reduce.matches && registry.has(name)) {
      ensureCanvas(); canvas.hidden = false; env.dpr = 0; resize();
      season = registry.get(name)(env); season.resize(env.width, env.height);
      startLoop();
    }
    paint(); return name;
  }
  function toggle() {
    const on = name === "off";
    try { on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, "1"); } catch (e) {}
    return set(on ? (wanted !== "off" ? wanted : [...registry.keys()][0]) : "off");
  }
  reduce.addEventListener?.("change", () => set(reduce.matches || userOff() ? "off" : wanted));

  window.QiladaSeasons = {
    register(n, factory) { registry.set(n, factory); if (wanted === n && !season && !userOff()) set(n); else paint(); },
    set, toggle,
    bindToggle(btn) { if (!btn || toggles.has(btn)) return; toggles.add(btn); btn.addEventListener("click", toggle); paint(); },
    get current() { return name; }, get available() { return [...registry.keys()]; },
  };
  const bindAll = () => document.querySelectorAll("[data-season-toggle]").forEach((b) => QiladaSeasons.bindToggle(b));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindAll); else bindAll();
})();
