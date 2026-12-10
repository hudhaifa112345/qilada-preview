/* ============================================================
   QILADA — home page (phase 4, version 2)
   Runs from site.js through window.qiladaPage, before the language is applied, so every node built here is translated too.
   1 hero: the rug weaves itself, then pointer/touch depth + a lamp over the rug
   2 sections slider: swipe, drag, arrows, progress; a sideways trackpad swipe moves it, an up/down one scrolls the page
   3 the box: the typed name appears on the lid; drag turns the box; "open" lifts the lid
   4 the pieces grid
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T } = Q;
  const reduce = Q.reduce;
  const tempo = () => (window.QiladaMotion ? QiladaMotion.tempo : 1);
  const rtl = () => document.documentElement.dir !== "ltr";

  /* ================= 1. HERO ================= */
  const hero = $("#hero"), hdr = $("#hdr");
  // the header is see-through over the rug, solid once the rug has gone by
  new IntersectionObserver(([e]) => hdr.classList.toggle("is-on-dark", e.isIntersecting), { rootMargin: "-70px 0px 0px 0px" }).observe(hero);

  const weave = () => hero.classList.add("is-woven");
  if (document.documentElement.classList.contains("q-sig-on")) {
    document.addEventListener("qilada:signature-done", () => { weave(); $$("[data-hero]").forEach((n) => window.QiladaMotion?.replay(n)); }, { once: true });
  } else requestAnimationFrame(weave);

  // depth: every [data-depth] layer follows the pointer (or the finger) by its own amount, eased toward the target
  const layers = $$("[data-depth]", hero).map((n) => ({ n, d: parseFloat(n.dataset.depth) }));
  const lamp = $(".hero__lamp", hero);
  let tx = 0, ty = 0, x = 0, y = 0, lx = 50, ly = 40, tlx = 50, tly = 40, active = false, idle = 0, raf = 0, last = 0;
  function frame(t) {
    raf = 0;
    const dt = Math.min(64, t - (last || t)); last = t;
    if (!active) { idle += dt / 1000; tx = Math.sin(idle * 0.5) * 0.35; ty = Math.cos(idle * 0.4) * 0.25; }   // a slow breath when nobody touches it
    x += (tx - x) * 0.08; y += (ty - y) * 0.08; lx += (tlx - lx) * 0.12; ly += (tly - ly) * 0.12;
    const w = hero.clientWidth, h = hero.clientHeight;
    layers.forEach(({ n, d }) => { n.style.translate = `${(x * d * w).toFixed(1)}px ${(y * d * h).toFixed(1)}px`; });
    lamp.style.translate = `${lx}% ${ly}%`;
    if (heroVisible) raf = requestAnimationFrame(frame);
  }
  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (heroVisible && !raf && !reduce.matches) raf = requestAnimationFrame(frame); }).observe(hero);
  function aim(cx, cy) {
    const r = hero.getBoundingClientRect();
    tx = ((cx - r.left) / r.width - 0.5) * 2; ty = ((cy - r.top) / r.height - 0.5) * 2;
    tlx = ((cx - r.left) / r.width) * 100 - 50; tly = ((cy - r.top) / r.height) * 100 - 50;
    active = true; clearTimeout(aim.t); aim.t = setTimeout(() => { active = false; }, 2400);
  }
  if (!reduce.matches) {
    hero.addEventListener("pointermove", (e) => aim(e.clientX, e.clientY), { passive: true });
    hero.addEventListener("pointerdown", (e) => aim(e.clientX, e.clientY), { passive: true });
    raf = requestAnimationFrame(frame);
  }

  /* ================= 2. SECTIONS SLIDER ================= */
  const CATS = [
    { k: "necklaces", img: "cat-necklaces", ar: "قلادات", en: "Necklaces", nAr: "8 قطع", nEn: "8 pieces", lAr: "أسماء، أجنحة، غزال وشموس صغيرة.", lEn: "Names, wings, a deer and small suns.", href: "#pieces" },
    { k: "rings", img: "cat-rings", ar: "خواتم", en: "Rings", nAr: "4 قطع", nEn: "4 pieces", lAr: "للخطوبة والزفاف، وللوعد.", lEn: "For the engagement, the wedding and the promise.", href: "#pieces" },
    { k: "earrings", img: "cat-earrings", ar: "أقراط", en: "Earrings", nAr: "قطعتين", nEn: "2 pieces", lAr: "قطع صغيرة تلمع ويا الضحكة.", lEn: "Small pieces that catch a smile.", href: "#pieces" },
    { k: "bracelets", img: "cat-bracelets", ar: "أساور", en: "Bracelets", nAr: "3 قطع", nEn: "3 pieces", lAr: "لليد اللي تمسك يدك.", lEn: "For the hand that holds yours.", href: "#pieces" },
    { k: "gifts", img: "cat-gifts", ar: "هدايا جاهزة", en: "Gift sets", nAr: "3 أطقم", nEn: "3 sets", lAr: "قطعة وعلبة وكارت، جاهزة تنهدى.", lEn: "A piece, a box and a card, ready to give.", href: "#box" },
    { k: "story", img: "cat-story", ar: "قصتنا", en: "Our story", nAr: "من 2025", nEn: "Since 2025", lAr: "من غرفة صغيرة إلى كل العراق.", lEn: "From a small room to all of Iraq.", href: "#story" },
  ];
  const slider = $("#catSlider"), track = $("#catTrack"), bar = $("#catBar"), countEl = $("#catCount");
  track.append(...CATS.map((c) => el("a", { class: "cat", href: c.href, draggable: "false" }, [
    el("figure", { class: "cat__media" }, [el("div", { class: "arch" }, [el("img", { src: `img/home/${c.img}.webp`, alt: "", width: "800", height: "1000", loading: "lazy", draggable: "false" })])]),
    el("div", { class: "cat__body" }, [
      el("div", { class: "cat__top" }, [el("h3", { "data-en": c.en }, [c.ar]), el("span", { class: "cat__n", "data-en": c.nEn }, [c.nAr])]),
      el("p", { "data-en": c.lEn }, [c.lAr]),
      el("span", { class: "cat__go" }, [el("span", { "data-en": c.k === "story" ? "Read" : "Enter" }, [c.k === "story" ? "اقرأ" : "ادخل"]), Q.ico("i-arrow", "q-ico q-ico--s q-ico--dir")]),
    ]),
  ])));
  const cards = () => $$(".cat", track);
  const stepW = () => (cards()[1]?.getBoundingClientRect().left !== undefined ? Math.abs(cards()[1].getBoundingClientRect().left - cards()[0].getBoundingClientRect().left) : 300);
  function sync() {
    const max = slider.scrollWidth - slider.clientWidth, pos = Math.abs(slider.scrollLeft), p = max > 0 ? pos / max : 0;
    bar.style.transform = `scaleX(${Math.max(0.08, p)})`;
    const i = Math.min(CATS.length, Math.round(pos / stepW()) + 1);
    countEl.textContent = `${i} / ${CATS.length}`;
    $$("[data-slide]").forEach((b) => { b.disabled = (+b.dataset.slide < 0 && pos < 4) || (+b.dataset.slide > 0 && pos > max - 4); });
  }
  const go = (dir) => slider.scrollBy({ left: dir * (rtl() ? -1 : 1) * stepW(), behavior: reduce.matches ? "auto" : "smooth" });
  $$("[data-slide]").forEach((b) => b.addEventListener("click", () => go(+b.dataset.slide)));
  slider.addEventListener("scroll", sync, { passive: true });
  addEventListener("resize", sync); document.addEventListener("qilada:lang", () => requestAnimationFrame(sync)); requestAnimationFrame(sync);
  slider.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go((e.key === "ArrowLeft") === rtl() ? 1 : -1); } });
  // trackpad: a sideways swipe moves the slider; an up/down swipe is left alone, so the page keeps scrolling over the pictures
  slider.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); e.stopPropagation(); slider.scrollLeft += e.deltaX;
  }, { passive: false, capture: true });
  // a mouse can drag it like a finger; a click that was a drag does not open the card
  let drag = null;
  slider.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; drag = { x: e.clientX, s: slider.scrollLeft, moved: false }; });
  addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) { drag.moved = true; slider.classList.add("is-dragging"); } slider.scrollLeft = drag.s - dx; });
  addEventListener("pointerup", () => { if (!drag) return; const moved = drag.moved; drag = null; slider.classList.remove("is-dragging");
    if (moved) { slider.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }); } });

  /* ================= 3. THE BOX ================= */
  const box = $("#box3d"), stage = $("#stage"), lidName = $("#lidName"), input = $("#boxName"), count = $("#boxCount"), openBtn = $("#boxOpen");
  const chips = $$(".boxlab__names button");
  const hasArabic = (s) => /[؀-ۿ]/.test(s);
  let sample = "غزالتي";
  function paint(v, fx) {
    const clean = v.replace(/[\u0000-\u001F\u007F<>]/g, "").trim(), shown = clean || sample;
    lidName.textContent = shown;
    lidName.lang = hasArabic(shown) ? "ar" : "en";
    lidName.style.setProperty("--len", String(Math.max(3, [...shown].length)));
    lidName.classList.toggle("is-sample", !clean);
    if (fx && !reduce.matches) lidName.animate([{ opacity: 0, filter: "blur(6px)", transform: "translateY(6%) scale(.96)" }, { opacity: 1, filter: "blur(0)", transform: "none" }],
      { duration: 700 * tempo(), easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }
  chips.forEach((b) => b.addEventListener("click", () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    sample = b.dataset.name; input.value = ""; count.textContent = "0/20"; Q.store.set("q-engrave", ""); paint("", true);
  }));
  let saveT;
  input.addEventListener("input", () => {
    count.textContent = `${input.value.length}/20`;
    if (input.value.trim()) chips.forEach((x) => x.setAttribute("aria-pressed", "false"));
    paint(input.value, false);
    clearTimeout(saveT); saveT = setTimeout(() => Q.store.set("q-engrave", input.value.trim()), 300);   // the order form picks it up later
  });
  const saved = Q.store.get("q-engrave");
  if (typeof saved === "string" && saved) { input.value = saved.slice(0, 20); count.textContent = `${input.value.length}/20`; chips.forEach((x) => x.setAttribute("aria-pressed", "false")); paint(input.value, false); }

  function setOpen(on) {
    box.classList.toggle("is-open", on); openBtn.setAttribute("aria-pressed", String(on));
    $("span", openBtn).textContent = on ? T("سدّ العلبة", "Close the box") : T("افتح العلبة", "Open the box");
    $("span", openBtn).dataset.ar = on ? "سدّ العلبة" : "افتح العلبة"; $("span", openBtn).dataset.en = on ? "Close the box" : "Open the box";
  }
  openBtn.addEventListener("click", () => setOpen(!box.classList.contains("is-open")));
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); setOpen(true); } });

  // turn the box: drag (mouse or finger, sideways only, so a vertical swipe still scrolls the page); otherwise it sways slowly
  let ry = -28, try_ = -28, rdrag = null, sway = 0, bRaf = 0, bLast = 0, boxVisible = false;
  function boxFrame(t) {
    bRaf = 0; const dt = Math.min(64, t - (bLast || t)); bLast = t;
    if (!rdrag) { sway += dt / 1000; try_ = -28 + Math.sin(sway * 0.6) * 10; }
    ry += (try_ - ry) * 0.1;
    box.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    if (boxVisible) bRaf = requestAnimationFrame(boxFrame);
  }
  new IntersectionObserver(([e]) => { boxVisible = e.isIntersecting; if (boxVisible && !bRaf && !reduce.matches) bRaf = requestAnimationFrame(boxFrame); }).observe(stage);
  let turned = false;
  stage.addEventListener("pointerdown", (e) => { rdrag = { x: e.clientX, r: try_ }; turned = false; });
  stage.addEventListener("pointermove", (e) => { if (!rdrag) return; const dx = e.clientX - rdrag.x; if (Math.abs(dx) > 5) turned = true; try_ = rdrag.r + dx * 0.45; });
  const endDrag = () => { if (rdrag) { sway = Math.asin(Math.max(-1, Math.min(1, (try_ + 28) / 10))) / 0.6 || 0; rdrag = null; } };
  stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag); stage.addEventListener("pointerleave", endDrag);
  stage.addEventListener("click", () => { if (!turned) setOpen(!box.classList.contains("is-open")); });   // a tap on the box opens it too

  /* ================= 4. PIECES ================= */
  $("#pieceGrid").append(...["deer", "sun", "infinity", "ring", "bird", "butterfly"].map((k) => Q.card(Q.PRODUCTS.find((p) => p.k === k))));

  /* the snow switch in the menu speaks both languages */
  const snow = $(".snow-toggle");
  if (snow) {
    const snowText = () => { snow.dataset.onText = T("أطفئ الثلج", "Turn the snow off"); snow.dataset.offText = T("شغّل الثلج", "Turn the snow on");
      $("[data-season-label]", snow).textContent = snow.getAttribute("aria-pressed") === "false" ? snow.dataset.offText : snow.dataset.onText; };
    document.addEventListener("qilada:lang", snowText); snowText();
  }
};
