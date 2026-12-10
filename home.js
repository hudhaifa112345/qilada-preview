/* ============================================================
   QILADA — home page (phase 4, version 3)
   Runs from site.js through window.qiladaPage, before the language is applied, so every node built here is translated too.
   1 hero: the rug weaves itself; a slow depth that follows the pointer or the finger
   2 collections strip: swipe, drag, arrows, progress; a sideways trackpad swipe moves it, an up/down one scrolls the page
   3 the box: the typed name appears on the lid of the real box
   4 the pieces grid
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el } = Q;
  const reduce = Q.reduce;
  const rtl = () => document.documentElement.dir !== "ltr";

  /* ================= 1. HERO ================= */
  const hero = $("#hero"), hdr = $("#hdr");
  // the bar stays in its dark dress the whole way down: see-through over the hero, deep red as soon as the page moves.
  // It never turns cream over the cream sections, so its links are never light words on a light ground mid-fade.
  hdr.classList.add("is-on-dark");
  const weave = () => hero.classList.add("is-woven");
  if (document.documentElement.classList.contains("q-sig-on")) {
    document.addEventListener("qilada:signature-done", () => { weave(); $$("[data-hero]").forEach((n) => window.QiladaMotion?.replay(n)); }, { once: true });
  } else requestAnimationFrame(weave);

  const layers = $$("[data-depth]", hero).map((n) => ({ n, d: parseFloat(n.dataset.depth) }));
  const lamp = $(".hero__lamp", hero);
  // the depth follows the hand, then the loop stops: no frame is drawn while nothing moves
  let tx = 0, ty = 0, x = 0, y = 0, lx = 0, ly = 0, tlx = 0, tly = 0, raf = 0, hw = 1, hh = 1;
  function frame() {
    raf = 0;
    x += (tx - x) * 0.08; y += (ty - y) * 0.08; lx += (tlx - lx) * 0.12; ly += (tly - ly) * 0.12;
    layers.forEach(({ n, d }) => { n.style.translate = `${(x * d * hw).toFixed(1)}px ${(y * d * hh).toFixed(1)}px`; });
    lamp.style.translate = `${lx.toFixed(1)}% ${ly.toFixed(1)}%`;
    if (Math.abs(tx - x) + Math.abs(ty - y) + (Math.abs(tlx - lx) + Math.abs(tly - ly)) * 0.01 > 0.002) raf = requestAnimationFrame(frame);
  }
  if (!reduce.matches && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect(); hw = r.width; hh = r.height;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tlx = tx * 50; tly = ty * 50;
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
  }

  /* ================= 2. COLLECTIONS STRIP ================= */
  const CATS = [
    { img: "cat-necklaces", ar: "قلادات", en: "Necklaces", nAr: "8 قطع", nEn: "8 pieces", lAr: "أسماء، قلوب، أجنحة وشموس صغيرة.", lEn: "Names, hearts, wings and small suns." },
    { img: "cat-rings", ar: "خواتم", en: "Rings", nAr: "4 قطع", nEn: "4 pieces", lAr: "للخطوبة والزفاف، وللوعد.", lEn: "For the engagement and the promise." },
    { img: "cat-earrings", ar: "أقراط", en: "Earrings", nAr: "قطعتين", nEn: "2 pieces", lAr: "قطع صغيرة تلمع ويا الضحكة.", lEn: "Small pieces that catch a smile." },
    { img: "cat-bracelets", ar: "أساور", en: "Bracelets", nAr: "3 قطع", nEn: "3 pieces", lAr: "لليد اللي تمسك يدك.", lEn: "For the hand that holds yours." },
    { img: "cat-gifts", ar: "هدايا جاهزة", en: "Gift sets", nAr: "3 أطقم", nEn: "3 sets", lAr: "قطعة وعلبة وكارت، جاهزة تنهدى.", lEn: "A piece, its box and a card." },
  ];
  const slider = $("#catSlider"), track = $("#catTrack"), bar = $("#catBar");
  track.append(...CATS.map((c) => el("a", { class: "cat", href: "#pieces", "data-cat": c.img.replace("cat-", ""), draggable: "false" }, [
    el("div", { class: "cat__media" }, [el("img", { src: `img/home/${c.img}.webp`, alt: "", width: "800", height: "1000", loading: "lazy", draggable: "false" })]),
    el("div", { class: "cat__row" }, [el("h3", { "data-en": c.en }, [c.ar]), el("span", { class: "cat__n", "data-en": c.nEn }, [c.nAr])]),
    el("p", { "data-en": c.lEn }, [c.lAr]),
  ])));
  const stepW = () => { const cs = $$(".cat", track); return cs.length > 1 ? Math.abs(cs[1].getBoundingClientRect().left - cs[0].getBoundingClientRect().left) : 280; };
  function sync() {
    const max = slider.scrollWidth - slider.clientWidth, pos = Math.abs(slider.scrollLeft), p = max > 0 ? pos / max : 0;
    bar.style.transform = `scaleX(${Math.max(0.1, p)})`;
    $$("[data-slide]").forEach((b) => { b.disabled = (+b.dataset.slide < 0 && pos < 4) || (+b.dataset.slide > 0 && pos > max - 4); });
  }
  const go = (dir) => slider.scrollBy({ left: dir * (rtl() ? -1 : 1) * stepW(), behavior: reduce.matches ? "auto" : "smooth" });
  $$("[data-slide]").forEach((b) => b.addEventListener("click", () => go(+b.dataset.slide)));
  slider.addEventListener("scroll", sync, { passive: true });
  // a new language turns the strip around: it starts again from its first card, so "previous" is the one at rest, never the other way round
  addEventListener("resize", sync); requestAnimationFrame(sync);
  document.addEventListener("qilada:lang", () => { slider.scrollLeft = 0; requestAnimationFrame(() => { slider.scrollLeft = 0; sync(); }); });
  slider.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go((e.key === "ArrowLeft") === rtl() ? 1 : -1); } });
  // trackpad: only a sideways swipe moves the strip; up and down keeps scrolling the page over the pictures
  slider.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); e.stopPropagation(); slider.scrollLeft += e.deltaX;
  }, { passive: false, capture: true });
  // a mouse can drag it like a finger; a drag never opens a card
  let drag = null;
  slider.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; drag = { x: e.clientX, s: slider.scrollLeft, moved: false }; });
  addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) { drag.moved = true; slider.classList.add("is-dragging"); } slider.scrollLeft = drag.s - dx; });
  addEventListener("pointerup", () => { if (!drag) return; const moved = drag.moved; drag = null; slider.classList.remove("is-dragging");
    if (moved) slider.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }); });

  /* ================= 3. THE BOX: the typed name, printed on the real lid, in its perspective ================= */
  const lidName = $("#lidName"), plane = $("#lidPlane"), input = $("#boxName"), count = $("#boxCount"), photo = $(".boxtry__photo");
  const MAX = 12;
  // names to try in one tap, each with its English twin: switching the language swaps a chosen name for its twin
  const QUICK = [["فاطمة", "Fatima"], ["زينب", "Zainab"], ["شمس", "Shams"], ["غزالتي", "Layla"]];
  const sample = () => (Q.isEn() ? "Layla" : "زينب");   // the faint name on an empty lid, in the page's language
  const quick = $("#boxQuick");
  quick.append(...QUICK.map(([ar, en]) => el("button", { type: "button", class: "boxtry__chip", "data-ar-name": ar, "data-en-name": en, "aria-pressed": "false" }, [el("span", { "data-en": en }, [ar])])));
  // the lid's top face in box.webp (1100 x 1375 px), corner by corner: far-left, far-right, near-right, near-left
  const LID = [395, 128, 985, 268, 830, 700, 212, 528];
  const P = 400;   // the plane is 400 x 400 css px before it is bent
  // square -> quad (a projective map), written as a CSS matrix3d
  function bend() {
    const k = photo.clientWidth / 1100; if (!k) return;
    const [x0, y0, x1, y1, x2, y2, x3, y3] = LID.map((v) => v * k);
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
    const m = [(x1 - x0 + g * x1) / P, (y1 - y0 + g * y1) / P, 0, g / P, (x3 - x0 + h * x3) / P, (y3 - y0 + h * y3) / P, 0, h / P, 0, 0, 1, 0, x0, y0, 0, 1];
    plane.style.transform = `matrix3d(${m.map((v) => +v.toFixed(8)).join(",")})`;
    plane.classList.add("is-set");
  }
  new ResizeObserver(bend).observe(photo);
  // one name, one word: letters only, no spaces, no digits or symbols
  const clean = (s) => s.replace(/[^\p{L}\p{M}ـ]/gu, "").slice(0, MAX);
  // one print size for every name, like the printer's stamp; only a name too long for the lid is set smaller
  // Thuluth draws small inside its em, so Arabic is set larger than English to print at the same visual size
  const SIZE = { ar: 170, en: 104 }, ROOM = P * 0.86;
  function fit() {
    const size = SIZE[lidName.lang] || SIZE.ar;
    lidName.style.setProperty("--fs", `${size}px`);
    const w = lidName.scrollWidth - 2 * parseFloat(getComputedStyle(lidName).paddingLeft);   // the letters alone, not the padding around them
    if (w > ROOM) lidName.style.setProperty("--fs", `${Math.floor(size * ROOM / w)}px`);
  }
  function paint() {
    const v = clean(input.value), shown = v || sample();
    if (input.value !== v) { const end = input.selectionEnd; input.value = v; try { input.setSelectionRange(Math.min(end, v.length), Math.min(end, v.length)); } catch {} }
    lidName.textContent = shown;
    lidName.lang = /[؀-ۿ]/.test(shown) ? "ar" : "en";
    fit();
    count.textContent = `${v.length}/${MAX}`;
    lidName.classList.toggle("is-sample", !v);
    $$(".boxtry__chip", quick).forEach((b) => b.setAttribute("aria-pressed", String(!!v && (v === b.dataset.arName || v === b.dataset.enName))));
  }
  function pick(name) { input.value = name; paint(); clearTimeout(saveT); save(); }
  quick.addEventListener("click", (e) => { const b = e.target.closest(".boxtry__chip"); if (b) pick(Q.isEn() ? b.dataset.enName : b.dataset.arName); });
  // a ready name follows the language; a name the customer typed stays as typed
  document.addEventListener("qilada:lang", () => {
    const v = clean(input.value), twin = QUICK.find((q) => q.includes(v));
    if (v && twin) { input.value = twin[Q.isEn() ? 1 : 0]; save(); }
    paint();
  });
  document.fonts.ready.then(fit);
  let saveT;
  const save = () => { Q.store.set("q-engrave", clean(input.value)); document.dispatchEvent(new CustomEvent("qilada:engrave")); };   // the bag shows it
  input.addEventListener("input", () => { paint(); clearTimeout(saveT); saveT = setTimeout(save, 300); });   // the order form picks it up later
  input.addEventListener("keydown", (e) => { if (e.key === " ") e.preventDefault(); if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
  // when the keyboard opens, lift the page so the field sits under the header and the lid shows below it: the name is seen as it is typed
  input.addEventListener("focus", () => {
    if (!matchMedia("(max-width: 999px)").matches) return;
    const lift = () => { const y = input.closest(".boxtry__field").getBoundingClientRect().top + scrollY - (hdr.offsetHeight + 12);
      window.qiladaLenis ? window.qiladaLenis.scrollTo(y, { duration: .6 }) : scrollTo({ top: y, behavior: reduce.matches ? "auto" : "smooth" }); };
    setTimeout(lift, 280); setTimeout(lift, 650);   // twice: some phones resize the view after the keyboard finishes opening
  });
  // the action: keep the name, then go and choose the piece
  $("#boxGo").addEventListener("click", (e) => {
    const v = clean(input.value);
    if (!v) { e.preventDefault(); input.focus(); Q.say(Q.T("اكتب الاسم أول", "Write the name first")); return; }
    clearTimeout(saveT); save();
    Q.say(Q.T(`انحفظ الاسم: ${v}`, `Name kept: ${v}`));
  });
  const saved = Q.store.get("q-engrave");
  if (typeof saved === "string" && saved) input.value = clean(saved);
  paint();

  /* ================= 4. PIECES ================= */
  // the grid opens on the most gifted; a collection card (or a chip, or a menu/footer link) narrows it to that collection
  const grid = $("#pieceGrid"), filt = $("#pieceFilter"), empty = $("#pieceEmpty");
  const GIFTED = ["deer", "sun", "infinity", "ring", "bird", "butterfly"];
  const cards = Object.fromEntries(Q.PRODUCTS.map((p) => [p.k, Q.card(p)]));
  const chip = (k, ar, en) => el("button", { type: "button", class: "pfilter__chip", "data-filter": k, "aria-pressed": "false" }, [el("span", { "data-en": en }, [ar])]);
  filt.append(chip("all", "الأكثر إهداءً", "Most gifted"), ...CATS.map((c) => chip(c.img.replace("cat-", ""), c.ar, c.en)));
  const pTitle = $("#t-pieces"), pSub = $("#pieces .sec__sub");
  const TITLE = { ar: pTitle.textContent, en: pTitle.dataset.en }, SUB = { ar: pSub.textContent, en: pSub.dataset.en };
  let current = "";
  function showCat(k, animate = true) {
    if (k === current) return; current = k;
    const list = k === "all" ? GIFTED.map((g) => cards[g]) : Q.PRODUCTS.filter((p) => p.cat === k).map((p) => cards[p.k]);
    grid.replaceChildren(...list);
    grid.hidden = !list.length; empty.hidden = !!list.length;
    $$("[data-filter]", filt).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === k)));
    const on = $(`[data-filter="${k}"]`, filt);   // on a phone the row scrolls: bring the chosen word into view, without moving the page
    if (on && filt.scrollWidth > filt.clientWidth) { const a = on.getBoundingClientRect(), b = filt.getBoundingClientRect();
      filt.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: animate && !reduce.matches ? "smooth" : "auto" }); }
    Q.syncHearts?.();   // a card that was off the page while its heart changed elsewhere
    // the heading speaks of what is shown: the most gifted, or the chosen collection and its line
    const c = CATS.find((x) => x.img === "cat-" + k);
    [[pTitle, c ? c.ar : TITLE.ar, c ? c.en : TITLE.en], [pSub, c ? c.lAr : SUB.ar, c ? c.lEn : SUB.en]].forEach(([n, ar, en]) => {
      n.dataset.ar = ar; n.dataset.en = en; n.textContent = Q.T(ar, en); });
    if (animate && !reduce.matches) (list.length ? list : [empty]).forEach((n, i) => n.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
      { duration: 650, delay: 60 * i, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }));
  }
  showCat("all", false);
  filt.addEventListener("click", (e) => { const b = e.target.closest("[data-filter]"); if (b) showCat(b.dataset.filter); });
  // a link with data-cat filters the grid while site.js scrolls to #pieces; a drag on the strip stops its click before it gets here
  document.addEventListener("click", (e) => { const a = e.target.closest?.("a[data-cat]"); if (a) showCat(a.dataset.cat); });

  /* the winter snow: loaded last, once the page is up and the phone is idle, so it never slows the first view */
  const bootSnow = () => { const L = window.qiladaLater; if (!L || reduce.matches) return;
    L.later(() => L.loadScript("seasons/seasons.js").then(() => L.loadScript("seasons/winter.js")).then(() => document.querySelectorAll("[data-season-toggle]").forEach((b) => window.QiladaSeasons?.bindToggle(b))).catch(() => {})); };
  if (document.readyState === "complete") setTimeout(bootSnow, 150); else addEventListener("load", () => setTimeout(bootSnow, 150));

  /* the snow switch in the menu speaks both languages */
  const snow = $(".snow-toggle");
  if (snow) {
    const snowText = () => { snow.dataset.onText = Q.T("أطفئ الثلج", "Turn the snow off"); snow.dataset.offText = Q.T("شغّل الثلج", "Turn the snow on");
      $("[data-season-label]", snow).textContent = snow.getAttribute("aria-pressed") === "false" ? snow.dataset.offText : snow.dataset.onText; };
    document.addEventListener("qilada:lang", snowText); snowText();
  }
};
