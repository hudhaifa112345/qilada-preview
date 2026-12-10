/* ============================================================
   QILADA — home page (phase 4)
   Runs from site.js through window.qiladaPage, before the language is applied, so every node built here is translated too.
   Builds: the run of pieces, the stitched-name lid (the page's one live thing), the memories field, the collections index.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T } = Q;
  const tempo = () => (window.QiladaMotion ? QiladaMotion.tempo : 1);

  /* ---------- the hero waits for the swans (first visit), then plays its own entrance ---------- */
  document.addEventListener("qilada:signature-done", () => $$("[data-hero]").forEach((n) => window.QiladaMotion?.replay(n)));

  /* ---------- 2. the run: six pieces at one height, the new one lifted ---------- */
  const run = $("#run");
  const order = ["sun", "deer", "infinity", "ring", "bird", "butterfly"];
  order.forEach((k, i) => {
    const p = Q.PRODUCTS.find((x) => x.k === k);
    const c = Q.card(p);
    if (i === 0) {   // the lifted frame: the worn photograph, larger, standing above the row
      c.classList.add("is-lifted");
      const media = $(".q-card__media", c);
      media.replaceChildren(el("img", { class: "is-still", src: "img/home/lift-sun.webp", alt: "", width: "1000", height: "1250", loading: "lazy" }));
    }
    run.append(c);
  });
  // the run reveals frame by frame as it enters
  run.setAttribute("data-reveal", "stagger");
  // two arrows move the run one frame at a time (a mouse has no sideways wheel)
  const arrow = (dir, ar, en) => el("button", { class: "q-icon-btn", type: "button", "aria-label": ar, "data-en-label": en, "data-step": String(dir) }, [Q.ico("i-chevron", "q-ico q-ico--s q-ico--dir")]);
  const prev = arrow(-1, "القطعة السابقة", "Previous piece"), next = arrow(1, "القطعة التالية", "Next piece");
  prev.querySelector("svg").style.transform = "scaleX(-1)";
  $(".pieces__side").append(el("div", { class: "pieces__nav" }, [prev, next]));
  const sign = () => (getComputedStyle(run).direction === "rtl" ? -1 : 1);
  const step = () => ($(".q-card:not(.is-lifted)", run)?.getBoundingClientRect().width || 240) + 6;
  [prev, next].forEach((b) => b.addEventListener("click", () => run.scrollBy({ left: +b.dataset.step * sign() * step() * 2, behavior: Q.reduce.matches ? "auto" : "smooth" })));
  const ends = () => { const max = run.scrollWidth - run.clientWidth, x = Math.abs(run.scrollLeft);
    prev.disabled = x < 4; next.disabled = x > max - 4; };
  run.addEventListener("scroll", ends, { passive: true }); addEventListener("resize", ends); requestAnimationFrame(ends);

  /* ---------- 3. the stitched name ----------
     Typing updates the lid at once (no animation on every key). Choosing one of the real names
     changes the photograph to that box and stitches the name in, in reading order. */
  const input = $("#g-name"), lid = $("#g-lid"), shot = $("#g-shot"), countEl = $("#g-count");
  const ALT = { "g-zainab": ["علبة كريمية واسم «زينب» مطرّز على غطاها، يمها قلادة اللانهاية", "A cream box with «Zainab» stitched on the lid, beside the infinity necklace"],
    "g-ghazal": ["علبة كريمية واسم «غزالتي» مطرّز على غطاها، يمها قلادة الغزال", "A cream box with «Ghazalati» stitched on the lid, beside the deer necklace"],
    "g-fatima": ["قلادة الجناحين الذهبية واسم «فاطمة» منقوش بوسطها", "The gold wings pendant with «Fatima» engraved at its heart"],
    "g-shams": ["قلادة الجناحين الفضية واسم «شمس» منقوش بوسطها", "The silver wings pendant with «Shams» engraved at its heart"] };
  const hasArabic = (s) => /[؀-ۿ]/.test(s);
  let sample = "غزالتي", currentShot = "g-ghazal";
  function paintLid(text, stitch) {
    const v = text.replace(/[\u0000-\u001F\u007F]/g, "").trim();
    const shown = v || sample;
    lid.textContent = shown;
    lid.lang = hasArabic(shown) ? "ar" : "en";
    lid.classList.toggle("is-sample", !v);
    lid.classList.toggle("is-long", shown.length > 9);
    if (stitch && !Q.reduce.matches) {
      // a needle runs across the lid in reading order
      const from = getComputedStyle(lid).direction === "rtl" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
      lid.animate([{ clipPath: from, opacity: .2 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }], { duration: 1100 * tempo(), easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
    }
  }
  function setShot(key) {
    if (key === currentShot) return; currentShot = key;
    const next = new Image(); next.src = `img/home/${key}.webp`;
    const swap = () => {
      shot.src = next.src; shot.alt = T(...ALT[key]); shot.dataset.arAlt = ALT[key][0]; shot.dataset.enAlt = ALT[key][1];
      if (!Q.reduce.matches) shot.animate([{ opacity: 0, transform: "scale(1.06)", filter: "blur(6px)" }, { opacity: 1, transform: "scale(1)", filter: "blur(0)" }], { duration: 900 * tempo(), easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    };
    next.decode ? next.decode().then(swap, swap) : (next.onload = swap);
  }
  const chips = $$(".gift__names button");
  chips.forEach((b) => b.addEventListener("click", () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    sample = b.dataset.name; input.value = ""; countEl.textContent = "0/20";
    Q.store.set("q-engrave", "");
    paintLid("", true); setShot(b.dataset.shot);
  }));
  let typingT;
  input.addEventListener("input", () => {
    countEl.textContent = `${input.value.length}/20`;
    if (input.value.trim()) chips.forEach((x) => x.setAttribute("aria-pressed", "false"));
    paintLid(input.value, false);
    clearTimeout(typingT); typingT = setTimeout(() => Q.store.set("q-engrave", input.value.trim()), 300);   // the order form picks it up later
  });
  input.addEventListener("change", () => { if (input.value.trim()) paintLid(input.value, true); });
  const saved = Q.store.get("q-engrave");
  if (typeof saved === "string" && saved) { input.value = saved.slice(0, 20); countEl.textContent = `${input.value.length}/20`; chips.forEach((x) => x.setAttribute("aria-pressed", "false")); paintLid(input.value, false); }
  // stitch the sample in the first time the lid is seen
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => paintLid(input.value, true), 650 * tempo()); } }, { threshold: .6 }).observe($(".gift__lid"));

  /* ---------- 4. memories: small photographs gathered round the heading, drifting at their own rates ---------- */
  const MEM = [  // x, y in % of the field, width in px, drift rate
    ["m-gen", 6, 6, 196, .10], ["m-wedding", 30, 0, 168, .05], ["m-sunset", 77, 4, 184, .12], ["m-eye", 88, 42, 160, .07],
    ["m-proposal", 70, 74, 196, .09], ["m-couple", 40, 80, 172, .04], ["m-smile", 2, 66, 176, .11], ["m-bird", 14, 36, 150, .06]];
  const field = $("#memField");
  const memImgs = MEM.map(([k, x, y, w, r], i) => {
    const im = el("img", { src: `img/home/${k}.webp`, alt: "", width: "440", height: "489", loading: "lazy", "data-rate": String(r), class: i > 4 ? "is-wide-only" : "" });
    im.style.cssText = `--x:${x}%;--y:${y}%;--w:${w}px`;
    return im;
  });
  field.append(...memImgs);
  const memSec = $("#memories");
  let memTick = false;
  const small = matchMedia("(max-width: 699px)");
  function drift() {
    memTick = false;
    if (small.matches) { memImgs.forEach((im) => { im.style.translate = ""; }); return; }   // a phone keeps the pictures still: the cluster is too tight to drift
    const r = memSec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (innerHeight - r.top) / (innerHeight + r.height) - .5;   // −.5 → .5 while the band passes
    memImgs.forEach((im) => { im.style.translate = `0 ${(-p * parseFloat(im.dataset.rate) * 320).toFixed(1)}px`; });
  }
  if (!Q.reduce.matches) { addEventListener("scroll", () => { if (!memTick) { memTick = true; requestAnimationFrame(drift); } }, { passive: true }); drift(); }
  // the photographs arrive one after another the first time
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect();
    if (Q.reduce.matches) return;
    memImgs.forEach((im, i) => im.animate([{ opacity: 0, transform: "translateY(32px) scale(.96)" }, { opacity: 1, transform: "none" }],
      { duration: 1000 * tempo(), delay: (120 + i * 90) * tempo(), easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" })); }, { threshold: .25 }).observe(memSec);

  /* ---------- 5. the collections index: names in one size; the picture comes to the name you point at ---------- */
  const IDX = [
    { g: ["قلادات", "Necklaces"], sum: ["أسماء، أجنحة، غزال وشموس صغيرة.", "Names, wings, a deer and small suns."], items: [
      ["قلادة الغزال", "Deer necklace", "img/e-deer.webp", "غزال صغير، لكل وحدة تسمّيها أهلها «غزالتي».", "A small deer; every girl's family calls her «Ghazalati»."],
      ["شمس اللؤلؤ", "Pearl sun", "img/home/lift-sun.webp", "لؤلؤة وحدة بقلب شمس من الفضة.", "One pearl at the heart of a silver sun."],
      ["اللانهاية", "Infinity", "img/e-infinity.webp", "خط واحد ما يخلص، لحب ما يخلص.", "One line that never ends, for a love that doesn't."],
      ["الجناحان بالاسم", "Wings with a name", "img/home/g-fatima.webp", "جناحان يحضنون اسم اللي تحبه.", "Two wings holding the name you love."],
      ["طير الغصن", "Branch bird", "img/e-bird.webp", "طير ملوّن على غصن من الفضة.", "A painted bird on a silver branch."],
      ["القلب المزدوج", "Double heart", "img/home/x-double.webp", "قلبان متداخلان، لاثنين ما ينفصلون.", "Two hearts linked, for two who stay together."],
      ["اسمك بين النخيل", "A name among palms", "img/home/x-palms.webp", "الاسم بالذهب، على رقبة تشبه بغداد.", "A name in gold, worn like Baghdad."],
      ["قلب التطريز", "Embroidered heart", "img/home/x-jacket.webp", "قلب أحمر صغير على تطريز عراقي.", "A small red heart over Iraqi embroidery."]] },
    { g: ["خواتم", "Rings"], sum: ["للخطوبة والزفاف، وللوعد.", "For the engagement, the wedding and the promise."], items: [
      ["خاتم الربيع", "Spring ring", "img/e-ring.webp", "حجر أخضر مثل أول ورقة بالربيع.", "A green stone like spring's first leaf."],
      ["الحجر الأخضر", "Green stone", "img/home/x-ringwall.webp", "حجر أخضر يمسك ضوء الشمس.", "A green stone that holds the sunlight."],
      ["خاتم الخطوبة", "Engagement ring", "img/home/m-proposal.webp", "للسؤال اللي ينتظر جواب «إي».", "For the question that waits for a yes."],
      ["محبس الزفاف", "Wedding band", "img/home/m-wedding.webp", "محبسان، ليد بيد.", "Two bands, hand in hand."]] },
    { g: ["أقراط", "Earrings"], sum: ["قطع صغيرة تلمع ويا الضحكة.", "Small pieces that catch a smile."], items: [
      ["الشمس الصفراء", "Yellow sun", "img/home/x-earring.webp", "حجر أصفر بإطار من الفضة.", "A yellow stone in a silver frame."],
      ["ضحكة اللؤلؤ", "Pearl smile", "img/home/m-smile.webp", "قرط وقلادة، طقم ليوم ما يتنسى.", "Earrings and pendant, a set for a day to remember."]] },
    { g: ["أساور", "Bracelets"], sum: ["لليد اللي تمسك يدك.", "For the hand that holds yours."], items: [
      ["سوار الفراشة", "Butterfly bracelet", "img/e-butterfly.webp", "فراشة من الزركون على المعصم.", "A zircon butterfly on the wrist."],
      ["شجرة الشتاء", "Winter tree", "img/home/x-tree.webp", "سوار ناعم لهدايا آخر السنة.", "A fine bracelet for the year's last gifts."],
      ["الثنائي", "The pair", "img/home/x-couple.webp", "سواران متطابقان، لاثنين.", "Two matching bracelets, for two."]] },
  ];
  const cols = $("#indexCols"), peekA = $("#peekA"), peekB = $("#peekB"), peekCap = $("#peekCap");
  let front = peekA, current = null;
  function peek(item) {
    if (current === item) return; current = item;
    const back = front === peekA ? peekB : peekA;
    back.src = item[2];
    const show = () => { back.classList.add("is-on"); front.classList.remove("is-on"); front = back; };
    back.decode ? back.decode().then(show, show) : show();
    peekCap.textContent = T(item[3], item[4]); peekCap.dataset.ar = item[3]; peekCap.dataset.en = item[4];
    $$(".index__col a").forEach((a) => a.classList.toggle("is-on", a._item === item));
  }
  cols.append(...IDX.map((grp) => el("div", { class: "index__col" }, [
    el("h3", { "data-en": grp.g[1] }, [grp.g[0]]),
    el("ul", {}, grp.items.map((it) => { const a = el("a", { href: "#pieces", "data-en": it[1] }, [it[0]]); a._item = it;
      a.addEventListener("pointerenter", () => peek(it)); a.addEventListener("focus", () => peek(it)); return el("li", {}, [a]); })),
    el("p", { class: "index__sum", "data-en": grp.sum[1] }, [grp.sum[0]]),
  ])));
  peekA.classList.add("is-on"); peek(IDX[0].items[0]);

  /* ---------- the snow switch in the menu speaks both languages ---------- */
  const snow = $(".snow-toggle");
  const snowText = () => {
    snow.dataset.onText = T("أطفئ الثلج", "Turn the snow off"); snow.dataset.offText = T("شغّل الثلج", "Turn the snow on");
    $("[data-season-label]", snow).textContent = snow.getAttribute("aria-pressed") === "false" ? snow.dataset.offText : snow.dataset.onText;
  };
  document.addEventListener("qilada:lang", snowText);
  snowText();
};
