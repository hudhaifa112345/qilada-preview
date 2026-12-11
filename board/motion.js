/* ============================================================
   QILADA — motion (phase 3)
   One small layer for every page: scroll reveals, replay, and a tempo switch for review.
   Load it in <head> WITHOUT defer, after tokens.css:  <script src="motion.js"></script>
   It marks <html class="q-motion"> at once, so content is only hidden when this script runs.

   Markup:
     data-reveal="rise"     the element rises 28px and fades in
     data-reveal="lines"    a heading or statement rises line by line out of a mask
     data-reveal="curtain"  a picture opens from the bottom like a curtain and settles from a slight zoom
     data-reveal="draw"     the ◇ divider: the two lines draw out from the diamond
     data-reveal="stagger"  the children arrive one after another (lists, product grids)
     data-reveal="fade"     opacity only
     data-reveal-delay="150"  extra delay in ms (choreography inside a section: heading → text → picture)

   API:  QiladaMotion.replay(el)   QiladaMotion.replayAll(scope)   QiladaMotion.setTempo(4)   QiladaMotion.reveal(el)
   Only transform, opacity, clip-path and filter move. Reduced motion: fades only, no travel.
   ============================================================ */
(() => {
  const root = document.documentElement;
  root.classList.add("q-motion");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const E = { expo: "cubic-bezier(0.16, 1, 0.3, 1)", out: "cubic-bezier(0.23, 1, 0.32, 1)", inout: "cubic-bezier(0.77, 0, 0.175, 1)" };
  const D = { reveal: 620, line: 700, open: 820, item: 50, lineStep: 70 };
  const DELAY = 0.65;   // 2026-12-11: authored data-reveal-delay values are scaled down so sections arrive sooner (motion stays as visible, just quicker)
  let tempo = 1;
  const t = (ms) => ms * tempo;
  const rise = () => (reduce.matches ? 0 : 28);

  const run = new WeakMap();   // el -> its animations, so replay can cancel them
  const keep = (el, a) => { (run.get(el) || run.set(el, []).get(el)).push(a); return a; };
  const go = (el, node, frames, opts) => keep(el, node.animate(frames, { fill: "backwards", ...opts }));

  /* split a heading into lines (by words, so Arabic shaping is never broken), animate, then put the text back */
  function splitLines(el) {
    if (el.dataset.qOriginal == null) el.dataset.qOriginal = el.innerHTML;
    // text only, built with DOM nodes (never innerHTML from text): a heading from the CMS can carry no markup in here
    const words = el.textContent.trim().split(/\s+/);
    const span = (cls, text) => { const s = document.createElement("span"); s.className = cls; if (text != null) s.textContent = text; return s; };
    el.replaceChildren(...words.flatMap((w, i) => (i ? [" ", span("q-w", w)] : [span("q-w", w)])));
    const lines = [];
    let top = null;
    el.querySelectorAll(".q-w").forEach((w) => {
      if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    const inner = lines.map((l) => span("q-line-in", l.join(" ")));
    el.replaceChildren(...inner.flatMap((n, i) => { const o = span("q-line"); o.append(n); return i ? [" ", o] : [o]; }));
    return inner;
  }
  function restore(el) { if (el.dataset.qOriginal != null) { el.innerHTML = el.dataset.qOriginal; delete el.dataset.qOriginal; } }

  const recipes = {
    rise(el, d) {
      go(el, el, [{ opacity: 0, transform: `translateY(${rise()}px)` }, { opacity: 1, transform: "none" }], { duration: t(D.reveal), delay: t(d), easing: E.expo });
    },
    fade(el, d) {
      go(el, el, [{ opacity: 0 }, { opacity: 1 }], { duration: t(D.reveal * 0.8), delay: t(d), easing: E.out });
    },
    lines(el, d) {
      if (reduce.matches) return recipes.fade(el, d);
      const parts = splitLines(el);
      const anims = parts.map((p, i) => go(el, p, [{ transform: "translateY(110%)", opacity: 0 }, { transform: "none", opacity: 1, offset: 1 }],
        { duration: t(D.line), delay: t(d + i * D.lineStep), easing: E.expo }));
      Promise.all(anims.map((a) => a.finished)).then(() => restore(el), () => {});
    },
    curtain(el, d) {
      if (reduce.matches) return recipes.fade(el, d);
      const img = el.querySelector("img, video");
      // the curtain never opens on an empty frame: it waits for the picture (at most 1.2 s), and stays closed meanwhile
      const open = () => {
        go(el, el, [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], { duration: t(D.open), delay: t(d), easing: E.inout });
        if (img) go(el, img, [{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: t(D.open + 280), delay: t(d), easing: E.expo });
      };
      if (!img || img.tagName !== "IMG" || img.complete) return open();
      el.style.clipPath = "inset(0 0 100% 0)"; el.style.opacity = "1";
      const go2 = () => { if (go2.done) return; go2.done = true; el.style.clipPath = ""; el.style.opacity = ""; open(); };
      img.loading = "eager";
      (img.decode ? img.decode() : Promise.reject()).then(go2, () => img.addEventListener("load", go2, { once: true }));
      setTimeout(go2, 900);
    },
    draw(el, d) {
      if (reduce.matches) return recipes.fade(el, d);
      const s = getComputedStyle(el).direction === "rtl" ? -1 : 1;
      const dia = el.querySelector("span");
      if (dia) go(el, dia, [{ transform: "rotate(-135deg) scale(.4)", opacity: 0 }, { transform: "rotate(45deg) scale(1)", opacity: 1 }], { duration: t(D.reveal), delay: t(d), easing: E.expo });
      ["::before", "::after"].forEach((pe, i) => {
        try {
          // each line grows outward from the diamond
          const origin = (i === 0) === (s === 1) ? "right" : "left";
          keep(el, el.animate([{ transform: "scaleX(0)", transformOrigin: origin }, { transform: "scaleX(1)", transformOrigin: origin }],
            { duration: t(D.reveal), delay: t(d + 160), easing: E.expo, fill: "backwards", pseudoElement: pe }));
        } catch (e) {}
      });
    },
    stagger(el, d) {
      [...el.children].forEach((c, i) => go(el, c, [{ opacity: 0, transform: `translateY(${rise()}px)` }, { opacity: 1, transform: "none" }],
        { duration: t(D.reveal), delay: t(d + i * D.item), easing: E.expo }));
    },
  };

  function reveal(el) {
    const kind = el.dataset.reveal || "rise";
    const d = +(el.dataset.revealDelay || 0) * DELAY;
    el.classList.add("q-in");
    (recipes[kind] || recipes.rise)(el, d);
    // a safety: if the browser is not painting frames (a tab opened in the background, a slow phone, a screenshot tool),
    // the animations would hold the words hidden until the next scroll. Whatever has not finished in time is set to its end at once.
    const all = run.get(el) || [];
    const latest = all.reduce((m, a) => Math.max(m, (a.effect?.getTiming().delay || 0) + (+a.effect?.getTiming().duration || 0)), 0);
    setTimeout(() => (run.get(el) || []).forEach((a) => { if (a.playState !== "finished" && a.playState !== "idle") a.finish(); }), latest + 250);
  }
  function cancel(el) { (run.get(el) || []).forEach((a) => a.cancel()); run.set(el, []); restore(el); }
  function replay(el) { cancel(el); el.classList.remove("q-in"); void el.offsetWidth; reveal(el); }
  function replayAll(scope = document) { scope.querySelectorAll("[data-reveal]").forEach(replay); }

  function setTempo(n) {
    tempo = n;
    root.style.setProperty("--q-tempo", n);
    document.getAnimations().forEach((a) => { a.playbackRate = 1 / n; });
    document.dispatchEvent(new CustomEvent("qilada:tempo", { detail: { tempo: n } }));
  }

  // an element starts as soon as it shows at the bottom edge: nothing waits half-hidden for an extra scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); reveal(e.target); } }),
    { rootMargin: "0px 0px 0px 0px", threshold: 0 });
  function watch(scope = document) {
    scope.querySelectorAll("[data-reveal]:not(.q-in)").forEach((n) => {
      if (n.hasAttribute("data-hero")) reveal(n);   // the first screen is played whole at once, wherever its parts fall
      else io.observe(n);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => watch()); else watch();

  window.QiladaMotion = { reveal, replay, replayAll, setTempo, watch, get tempo() { return tempo; } };
})();
