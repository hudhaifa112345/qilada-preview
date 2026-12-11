/* ============================================================
   QILADA — our story (phase 4, round 2: an editorial story, not games)
   Runs from site.js through window.qiladaPage, before the language is applied.
   The visitor writes one name on a gift card at the start; it walks through the story:
     the box in the first piece (2), the swans' promise (4), the letter and the last link (6).
   The name stays in this tab only (sessionStorage), is cleaned to letters, and is only ever set with textContent.
   Nothing here asks the visitor to play: the room's light, the map and the swans all follow the scroll,
   the name prints itself when the box is seen, and the signature draws once. Reduced motion shows every end state.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T } = Q;
  const reduce = Q.reduce;
  const tempo = () => (window.QiladaMotion ? QiladaMotion.tempo : 1);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  $("#hdr").classList.add("is-on-dark");
  const once = (node, fn, threshold = .45) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold }); io.observe(node); };

  /* ================= the name ================= */
  const KEY = "q-story-name", MAX = 12;
  const QUICK = [["أمي", "Mum"], ["حبيبتي", "Love"], ["أختي", "Sis"], ["جدتي", "Grandma"]];   // the page is for women's jewellery for now
  const clean = (s) => (typeof s === "string" ? s.replace(/[^\p{L}\p{M}ـ ]/gu, "").replace(/\s+/g, " ").trimStart().slice(0, MAX) : "");
  let name = (() => { try { return clean(sessionStorage.getItem(KEY) || "").trim(); } catch { return ""; } })();
  const keep = () => { try { sessionStorage.setItem(KEY, name); } catch {} };
  const input = $("#sname-in"), quick = $("#snameQuick");
  quick.append(...QUICK.map(([ar, en]) => el("button", { type: "button", class: "sname__chip", "data-ar-name": ar, "data-en-name": en, "aria-pressed": "false" }, [el("span", { "data-en": en }, [ar])])));
  // a ready name follows the language (أمي ↔ Mum); a typed name stays as typed
  const twin = (v) => QUICK.find((q) => q.includes(v));
  const shown = () => { const t = twin(name); return t ? t[Q.isEn() ? 1 : 0] : name; };
  const bdi = (s) => el("bdi", /[\u0686\u06AF\u067E\u06A4\u0698]/.test(s) ? { class: "q-ext" } : {}, [s]);   // چ گ پ ڤ ژ: set in Najwa, which has them
  /* the name, spoken to the man reading (Arabic only; English stays as typed). One rule for the whole page:
       kin and endearment words: "my" becomes "your":  أمي → أمك، حبيبتي → حبيبتك، زيونتي → زيونتك، غزالتي → غزالتك
       a proper name ending in the loving ـتي goes back to the name itself:  فاطمتي → فاطمة، سارتي → سارة، نورتي → نورة
       plain names stay as they are: علي، مي، ليلى، هدى، فاطمة.
       The page always puts the name after a preposition or in a construct (لأجل أمك، حكاية فاطمة), so the grammar holds for any name. */
  const KIN = { "أمي": "أمك", "امي": "أمك", "يمه": "أمك", "يمّه": "أمك", "أبي": "والدك", "ابي": "والدك", "أبوي": "والدك", "ابوي": "والدك",
    "حبيبي": "حبيبك", "أخي": "أخوك", "اخي": "أخوك", "أخوي": "أخوك", "اخوي": "أخوك", "جدي": "جدك", "زوجي": "زوجك", "ابني": "ابنك", "عمي": "عمك", "خالي": "خالك",
    "صديقي": "صديقك", "عمري": "عمرك", "روحي": "روحك", "قلبي": "قلبك", "عيوني": "عيونك", "حبي": "حبك", "ملاكي": "ملاكك", "قمري": "قمرك", "دنيتي": "دنيتك" };
  // words that end in ـتي and mean "my …": they take "your" (ـتك)
  const DEAR = new Set(["حبيبتي", "أختي", "اختي", "جدتي", "زوجتي", "ابنتي", "بنتي", "خالتي", "عمتي", "صديقتي", "حبوبتي", "بيبيتي", "زيونتي", "غزالتي", "حياتي",
    "أميرتي", "اميرتي", "ملكتي", "نجمتي", "وردتي", "غاليتي", "حلوتي", "بنوتي", "غناتي", "شمعتي", "دنيتي", "عزيزتي", "حبيبتي", "قطتي", "فراشتي", "ضحكتي", "فرحتي", "نبضتي", "جنتي", "كنزتي"]);
  const OWN_TI = new Set(["كيتي", "هايتي", "بتي", "ستي"]);   // names whose ـتي is their own
  const toYour = (n) => KIN[n] || (DEAR.has(n) ? n.slice(0, -1) + "ك" : !OWN_TI.has(n) && /^[\u0621-\u064A]{2,}تي$/.test(n) ? n.slice(0, -2) + "ة" : n);
  const toHim = () => { const n = shown(); return n && !Q.isEn() ? toYour(n) : n; };

  function paintName() {
    const n = toHim();
    $$(".sname__chip", quick).forEach((b) => b.setAttribute("aria-pressed", String(!!name && (name === b.dataset.arName || name === b.dataset.enName))));
    // 2: the box opens for their person
    $("#firstAsk").replaceChildren(...(n
      ? (Q.isEn() ? ["And today, picture this box being opened for ", bdi(n), "."] : ["واليوم، تخيّل هذه العلبة وهي تُفتح لأجل ", bdi(n), "."])
      : [T("واليوم، تخيّل هذه العلبة وهي تُفتح لأجل من تحب.", "And today, picture this box being opened for the one you love.")]));
    // 6: their chapter
    $("#t-yours").replaceChildren(...(n
      ? (Q.isEn() ? ["Our story ends here. ", el("em", {}, [bdi(n)]), "’s begins."] : ["هنا تنتهي حكايتنا، ومن هنا تبدأ حكاية ", el("em", {}, [bdi(n)]), "."])
      : [T("هنا تنتهي حكايتنا، ومن هنا تبدأ حكايتك.", "Our story ends here. Yours begins.")]));
    $("#cardTo").replaceChildren(...(n ? [T("لأجل ", "For "), bdi(n), T("،", ",")] : [T("لأجلك،", "For you,")]));
    $("#yoursGoT").replaceChildren(...(n ? [T("اختر قطعة لأجل ", "Choose a piece for "), bdi(n)] : [T("اختر قطعتك", "Choose your piece")]));
    if (swans.met) swans.say();
  }
  function go(to) {
    const t = $(to); if (!t) return;
    const off = -(($("#hdr")?.offsetHeight || 80));
    if (window.qiladaLenis) window.qiladaLenis.scrollTo(t, { offset: off, duration: 1.6 }); else scrollTo({ top: t.getBoundingClientRect().top + scrollY + off, behavior: reduce.matches ? "auto" : "smooth" });
  }
  const card = $("#sname");
  const written = () => card.classList.toggle("is-written", !!input.value.trim());
  input.addEventListener("input", () => { const v = clean(input.value); if (v !== input.value) input.value = v; input.classList.toggle("q-ext", /[\u0686\u06AF\u067E\u06A4\u0698]/.test(v)); written(); });
  quick.addEventListener("click", (e) => { const b = e.target.closest(".sname__chip"); if (!b) return;
    input.value = Q.isEn() ? b.dataset.enName : b.dataset.arName; name = b.dataset.arName; keep(); paintName(); written(); });
  $("#sname").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = clean(input.value).trim();
    if (!v) { const f = $("#sname"); f.classList.remove("is-shake"); void f.offsetWidth; f.classList.add("is-shake"); input.focus();
      Q.say(T("اكتب اسماً، أو اختر «المتابعة دون اسم».", "Write a name, or choose “Continue without a name”.")); return; }
    const t = twin(v); name = t ? t[0] : v; keep(); paintName(); input.blur();
    Q.say(T(`${toHim()} معنا في الحكاية`, `${toHim()} is with us now`));
    setTimeout(() => go("#s-room"), 250);
  });
  $("#snameSkip").addEventListener("click", () => { name = ""; input.value = ""; keep(); paintName(); written(); go("#s-room"); });
  $("#nameAgain").addEventListener("click", () => { go("#s-open"); setTimeout(() => input.focus({ preventScroll: true }), 1000); });
  if (name) input.value = shown();
  written();

  /* ================= the swan mark (the same paths as the signature motion), viewBox 0 0 588.53 1000 ================= */
  const MW = 588.53;
  const PARTS = {
    neck: "M70.07 878.37C70.61 876.95 68.92 868.12 65.91 856.63C63.88 848.91 62.94 844.06 61.51 834.03C60.82 829.2 60.17 824.96 60.07 824.61C59.53 822.85 58.16 806.33 57.73 796.57C54.03 711.27 86.96 622.41 152.33 541.3C172 516.89 197.11 490.3 226.04 463.27C245.97 444.64 251.45 439.55 253.92 437.37C255.34 436.13 259.76 432.1 263.76 428.41C267.76 424.72 272.54 420.41 274.38 418.82C278.1 415.63 287.24 407.42 292.14 402.88C293.88 401.26 296.91 398.6 298.87 396.98C300.83 395.35 302.71 393.68 303.06 393.26C303.4 392.84 306.97 389.56 310.99 385.97C318.31 379.43 322.67 375.33 337.74 360.86C346.02 352.89 365.42 332.72 368.77 328.59C369.79 327.32 371.63 325.18 372.86 323.83C386.12 309.26 407.23 278.42 416.25 260.42C433.31 226.4 440.96 194.06 440.24 158.97C438.85 91.2 406.7 37.97 353.08 14.67C281.8 -16.32 187.72 3.3 127.31 61.74C80.85 106.69 55.49 172.5 60.87 234.2C64.34 273.95 78.98 311.68 104.12 345.67C112.25 356.65 114.1 356.26 111.14 344.17C108.66 334.02 105.02 316.26 104.22 310.38C96.54 253.76 110.26 199.43 144.34 151.53C149.83 143.81 151.29 142.04 160.18 132.27C213.75 73.46 307.28 62.95 343.91 111.63C363.61 137.8 367.35 178.67 353.83 219.97C346.27 243.05 329.23 272.18 310.93 293.28C309.71 294.69 307.01 297.8 304.94 300.18C295.44 311.12 258.15 348.88 244.22 361.67C240.34 365.23 233.42 371.72 228.84 376.1C224.27 380.47 218.89 385.54 216.9 387.35C214.9 389.17 209.5 394.26 204.89 398.66C194.58 408.49 180.32 421.83 173.18 428.33C170.24 431 164.61 436.26 160.66 440.02C156.72 443.77 149.05 451.07 143.61 456.24C118.16 480.48 92.07 507.31 79.72 521.94C77.89 524.11 75.11 527.4 73.53 529.26C44.92 563.13 24.1 599.45 11.47 637.51C-0.75 674.33 -3.31 710.97 3.81 746.97C11.04 783.51 25.87 819.22 47.01 850.98C57.04 866.06 65.45 877.26 67.72 878.58C68.79 879.21 69.78 879.11 70.07 878.37Z",
    wing: "M359.98 999.12C370.22 998.32 388.81 995.68 396.62 993.92C407.37 991.49 406.61 990.1 391.38 984.26C387.35 982.72 382.26 980.62 380.08 979.6C377.89 978.57 373.56 976.61 370.45 975.23C321.28 953.38 277.01 918 252.06 880.61C207.21 813.42 206.05 729.33 248.64 633.53C250.08 630.31 251.96 626.07 252.82 624.11C257.93 612.59 269.43 590.9 277.23 578.07C279.54 574.27 282.97 568.62 284.86 565.51C289.33 558.13 298.85 543.49 301.59 539.77C302.77 538.15 305.28 534.58 307.15 531.81C311.94 524.78 316.67 518.09 322.5 510.16C330.91 498.7 345.01 480.38 351.59 472.37C354.05 469.38 357.18 465.52 358.55 463.79C359.91 462.07 364.33 456.9 368.36 452.31C372.38 447.72 377.16 442.26 378.97 440.17C397.65 418.6 443.37 373.45 463.79 356.42C479.82 343.06 484.25 338.65 482.42 337.95C481.43 337.57 477.09 339.27 472.16 341.97C446.66 355.96 429.53 366.34 414.82 376.71C412.63 378.25 407.17 382.08 402.68 385.21C389.78 394.21 380.1 401.41 371.14 408.66C369.49 409.99 366.27 412.53 363.99 414.31C358.6 418.5 345.16 429.77 341.14 433.48C339.41 435.07 336.87 437.32 335.49 438.47C318.91 452.31 271.5 499.01 256.38 516.37C254.77 518.23 250.82 522.65 247.59 526.2C244.37 529.75 239.76 534.99 237.34 537.85C234.92 540.71 231.65 544.47 230.08 546.22C221.76 555.42 201.85 580.73 190.69 596.27C127.23 684.64 104.29 761.5 120.8 830.4C125.13 848.49 134.7 872.32 143.17 886.14C144.37 888.1 146.29 891.3 147.43 893.26C158.08 911.52 176.59 933.16 193.34 946.94C241.05 986.17 297.87 1003.97 359.98 999.12Z",
    moon: "M424.92 899.95C468.55 895.68 512.59 874.1 545.05 841.08C563.31 822.51 573.04 808.19 584.3 783.31C588.29 774.49 589.12 771.63 587.97 770.67C587.01 769.88 586.07 770.55 582.62 774.49C556.44 804.4 521.57 824.76 486.81 830.43C462.49 834.4 438.83 831.89 415.45 822.86C389.28 812.75 368.2 791.33 357.25 763.71C342.98 727.71 344.8 679.92 362.27 632.06C368.23 615.74 379.36 593.33 387.86 580.53C396.4 567.67 394.39 566.32 382.38 576.83C349.14 605.92 321.9 641.1 307.62 673.39C289.32 714.75 284.12 763.19 293.91 801.15C299.79 823.95 310.73 845.19 325.27 862.08C343.24 882.93 369.56 896.58 397.45 899.53C399.98 899.8 402.43 900.07 402.89 900.14C405.09 900.46 421.09 900.33 424.92 899.95Z",
    eye: "M185.52 270.17C215.7 262.35 250.85 216.02 251.87 182.71C252.24 170.7 249.74 165.05 242.57 161.7C238.84 159.96 230.42 159.98 225.41 161.75C198.08 171.36 169.64 205.71 161.96 238.38C156.47 261.74 166.39 275.13 185.52 270.17Z",
  };
  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(attrs)) n.setAttribute(a, v); return n; };
  const markInto = (g, transform, parts = Object.keys(PARTS)) => { const inner = svg("g", { transform }); parts.forEach((k) => inner.append(svg("path", { d: PARTS[k], class: "m-" + k }))); g.append(inner); return inner; };

  /* ================= 0. the snow over the opening (same as the other pages) ================= */
  const bootSnow = () => { const L = window.qiladaLater; if (!L || reduce.matches) return;
    L.later(() => L.loadScript("seasons/seasons.js").then(() => L.loadScript("seasons/winter.js")).then(() => $$("[data-season-toggle]").forEach((b) => window.QiladaSeasons?.bindToggle(b))).catch(() => {})); };
  if (document.readyState === "complete") setTimeout(bootSnow, 150); else addEventListener("load", () => setTimeout(bootSnow, 150));
  const snow = $(".snow-toggle");
  if (snow) {
    const snowText = () => { snow.dataset.onText = T("أطفئ الثلج", "Turn the snow off"); snow.dataset.offText = T("شغّل الثلج", "Turn the snow on");
      $("[data-season-label]", snow).textContent = snow.getAttribute("aria-pressed") === "false" ? snow.dataset.offText : snow.dataset.onText; };
    document.addEventListener("qilada:lang", snowText); snowText();
  }

  /* ================= the thread: which chapter you are in, how far along ================= */
  const rail = $("#srail"), fill = $("#srailFill"), links = $$("a", rail);
  const chapters = links.map((a) => $(a.getAttribute("href")));
  const DARK = new Set(["s-open", "s-room", "s-iraq", "s-promise"]);
  const desk = matchMedia("(min-width: 1100px)");
  function railSync() {
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? clamp(scrollY / max) : 0;
    fill.style.transform = desk.matches ? `scaleY(${p})` : `scaleX(${p})`;
    const mid = innerHeight * .45; let cur = 0;
    chapters.forEach((c, i) => { if (c && c.getBoundingClientRect().top <= mid) cur = i; });
    links.forEach((a, i) => (i === cur ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")));
    const rr = rail.getBoundingClientRect(), under = document.elementsFromPoint(rr.left + rr.width / 2, innerHeight / 2).map((n) => n.closest("main > section")).find(Boolean);
    rail.classList.toggle("is-dark", !!under && DARK.has(under.id));
  }

  /* ================= 1. the room: a cinematic light that comes up with the scroll ================= */

  /* ================= 1. the room: from the drawing to the piece, with the scroll ================= */
  const draw = $("#sdraw");
  function drawSync() {
    const r = draw.getBoundingClientRect(); if (!r.height) return;
    // starts when the picture is a third into the screen, done when its middle passes the middle
    const p = reduce.matches ? 1 : clamp((innerHeight * .62 - r.top) / (r.height * .75));
    draw.style.setProperty("--wipe", easeIO(p).toFixed(3));
  }

  /* ================= 2. the first piece: the name prints itself on the real box, once, when it is seen ================= */
  const photo = $(".sfirst__box"), plane = $("#firstPlane"), lidName = $("#firstName");
  const lid = { set(n) { lidName.textContent = n; lidName.lang = /[؀-ۿ]/.test(n) ? "ar" : "en"; Q.fitLid(lidName); } };
  const bend = () => Q.bendLid(photo, plane);
  new ResizeObserver(bend).observe(photo);
  lid.set(T("أمي", "Mum"));   // the first piece carried a mother's name: the box says so, whatever name the visitor wrote
  document.fonts.ready.then(() => Q.fitLid(lidName));
  document.addEventListener("qilada:lang", () => lid.set(T("أمي", "Mum")));
  const ink = (v) => lidName.style.setProperty("--ink", v.toFixed(1));
  ink(reduce.matches ? 100 : 0);
  once(photo, () => {
    if (reduce.matches) return ink(100);
    const t0 = performance.now(), ms = 1500 * tempo();
    const step = (now) => { const t = clamp((now - t0 - 120 * tempo()) / ms); ink(100 * easeIO(t)); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, .15);

  /* ================= 3. all of Iraq: from Baghdad out to every governorate ================= */
  // each governorate at its capital (lat, lon)
  const GOV = [
    ["دهوك", "Duhok", 36.87, 42.99], ["نينوى", "Nineveh", 36.34, 43.13], ["أربيل", "Erbil", 36.19, 44.01], ["السليمانية", "Sulaymaniyah", 35.56, 45.44],
    ["حلبجة", "Halabja", 35.18, 45.99], ["كركوك", "Kirkuk", 35.47, 44.39], ["صلاح الدين", "Salah al-Din", 34.6, 43.68], ["ديالى", "Diyala", 33.75, 44.64],
    ["الأنبار", "Anbar", 33.42, 43.3], ["بغداد", "Baghdad", 33.31, 44.36], ["كربلاء", "Karbala", 32.62, 44.02], ["بابل", "Babylon", 32.48, 44.42],
    ["النجف", "Najaf", 32.03, 44.35], ["القادسية", "Qadisiyah", 31.99, 44.92], ["المثنى", "Muthanna", 31.31, 45.28], ["ذي قار", "Dhi Qar", 31.04, 46.26],
    ["البصرة", "Basra", 30.51, 47.78], ["ميسان", "Maysan", 31.84, 47.15], ["واسط", "Wasit", 32.51, 45.82],
  ];
  const BAGHDAD = 9;
  const iraq = $("#s-iraq"), map = $("#iraqMap"), govG = $("#iraqGovs"), stageI = $(".siraq__stage", iraq);
  const VB = map.getAttribute("viewBox"), VW = map.viewBox.baseVal.width;
  const govs = [];
  $$(".siraq__gov", govG).forEach((p) => { govs[+p.dataset.g] = p; });
  // the country's edge stays in the base map, behind the pieces: the fills cover its inner half, so only the outer line shows
  const edge = svg("g", { class: "siraq__edge", "aria-hidden": "true" });
  govs.forEach((p) => edge.append(svg("path", { d: p.getAttribute("d") })));
  map.append(edge); govG.remove();
  const C = (i) => [+govs[i].dataset.cx, +govs[i].dataset.cy];
  const NUDGE = { 4: [-58, 4], 3: [-6, 4], 10: [-6, 4], 9: [0, -58], 2: [0, 8] };   // names that sit better a little off the centre
  const [BX, BY] = C(BAGHDAD);
  const far = (i) => Math.hypot(C(i)[0] - BX, C(i)[1] - BY);
  const SEQ = [BAGHDAD, ...GOV.map((_, i) => i).filter((i) => i !== BAGHDAD).sort((a, b) => far(a) - far(b))];   // nearest first
  // every governorate is its own layer (its border, its land and its name), so the GPU moves it: nothing is redrawn while it travels
  const pieces = [], names = [];
  GOV.forEach((g, i) => {
    const piece = svg("svg", { class: "siraq__piece" + (i === BAGHDAD ? " is-capital" : ""), viewBox: VB, "data-g": String(i), "aria-hidden": "true" });
    const p = govs[i]; p.removeAttribute("class"); p.setAttribute("class", "siraq__gov");
    p.setAttribute("tabindex", "0"); p.setAttribute("role", "button"); p.setAttribute("aria-label", T(g[0], g[1]));
    const [dx, dy] = NUDGE[i] || [0, 0];
    const t = svg("text", { x: (C(i)[0] + dx).toFixed(0), y: (C(i)[1] + dy).toFixed(0) });
    t.textContent = T(g[0], g[1]);
    piece.append(p, t); stageI.append(piece);
    pieces[i] = piece; names[i] = t;
  });
  // Baghdad is too small to hold its name: the name sits in a small framed label above it, with a hairline down to it
  const badge = svg("rect", { class: "siraq__badge", rx: "3" }), tick = svg("path", { class: "siraq__tick" });
  pieces[BAGHDAD].insertBefore(tick, names[BAGHDAD]); pieces[BAGHDAD].insertBefore(badge, names[BAGHDAD]);
  const layoutBadge = () => {
    const b = names[BAGHDAD].getBBox(); if (!b.width) return;
    const padX = b.height * .5, padY = b.height * .22;
    badge.setAttribute("x", (b.x - padX).toFixed(1)); badge.setAttribute("y", (b.y - padY).toFixed(1));
    badge.setAttribute("width", (b.width + 2 * padX).toFixed(1)); badge.setAttribute("height", (b.height + 2 * padY).toFixed(1));
    const [cx, cy] = C(BAGHDAD);
    tick.setAttribute("d", `M${cx} ${(b.y + b.height + padY).toFixed(1)}V${cy - 6}`);
  };
  document.fonts.ready.then(layoutBadge);
  stageI.setAttribute("role", "img"); stageI.setAttribute("aria-labelledby", "iraqCap");

  // as the page comes down (the section holds still): Baghdad first, then every governorate glides into its place from beyond it, nearest first
  let px = 1, iraqP = -1;
  const measureIraq = () => { px = stageI.getBoundingClientRect().width / VW; iraqP = -1; layoutBadge(); };
  function iraqSync() {
    const r = iraq.getBoundingClientRect(), span = r.height - innerHeight;
    const p = reduce.matches ? 1 : span > 0 ? clamp(-r.top / span) : 1;
    if (Math.abs(p - iraqP) < .0004) return; iraqP = p;
    SEQ.forEach((i, k) => {
      const e = easeOut(clamp((p - .03 - k * .03) / .24));
      const [cx, cy] = C(i), f = (1 - e) * .55 * px;
      const s = i === BAGHDAD ? .55 + .45 * e : .9 + .1 * e;
      pieces[i].style.transform = `translate3d(${((cx - BX) * f).toFixed(1)}px,${((cy - BY) * f).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      pieces[i].style.opacity = e.toFixed(3);
    });
    iraq.classList.toggle("is-done", p > .86);
  }
  measureIraq();

  // point at or tap any governorate: it lights whole, and its name with it
  let hot = -1, pinned = -1;
  const paintHot = () => { const h = hot >= 0 ? hot : pinned; pieces.forEach((pc, i) => pc.classList.toggle("is-hot", i === h)); };
  const gOf = (e) => { const t = e.target.closest("[data-g]"); return t ? +t.dataset.g : -1; };
  stageI.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") { hot = gOf(e); paintHot(); } });
  stageI.addEventListener("pointerout", (e) => { if (e.pointerType === "mouse" && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".siraq__piece"))) { hot = -1; paintHot(); } });
  stageI.addEventListener("focusin", (e) => { hot = gOf(e); paintHot(); });
  stageI.addEventListener("focusout", () => { hot = -1; paintHot(); });
  stageI.addEventListener("click", (e) => { const i = gOf(e); if (i < 0) return; pinned = pinned === i ? -1 : i; paintHot(); });
  stageI.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".siraq__gov")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
  document.addEventListener("qilada:lang", () => { GOV.forEach((g, i) => { govs[i].setAttribute("aria-label", T(g[0], g[1])); names[i].textContent = T(g[0], g[1]); }); layoutBadge(); });

  /* ================= 4. the swans: they come together as the page comes down, and draw a heart ================= */
  const stage = $("#swanStage"), sec = $("#s-swans"), metOut = $("#swanMet");
  const L = $("#swanL"), R = $("#swanR");
  markInto(L, `translate(${MW} 0) scale(-1 1)`); markInto(R, `translate(${MW} 0)`);   // as in the signature: the two necks meet at the bottom and their heads make the heart's two lobes
  $("#heartGlow").setAttribute("d", "M588 990C210 780 -40 540 30 300C90 70 420 10 588 230C756 10 1086 70 1146 300C1216 540 966 780 588 990Z");
  const GAP = 290;
  const swans = {
    d: -1, met: false, k: 1,
    set(v) {
      v = clamp(v); if (Math.abs(v - this.d) < .001) return; this.d = v;
      const o = 1 - easeIO(v), tilt = 9 * o;
      const px = GAP * o * this.k;
      L.style.transform = `translate3d(${(-px).toFixed(2)}px,0,0) rotate(${(-tilt).toFixed(3)}deg)`;
      R.style.transform = `translate3d(${px.toFixed(2)}px,0,0) rotate(${tilt.toFixed(3)}deg)`;
      if (v >= .995 && !this.met) { this.met = true; sec.classList.add("is-met"); this.say(); }
      else if (v < .8 && this.met) { this.met = false; sec.classList.remove("is-met"); metOut.textContent = ""; }
    },
    say() {
      const n = toHim();
      metOut.replaceChildren(...(n ? (Q.isEn() ? ["Our heart, and our promise to ", bdi(n), "."] : ["هذا قلبنا، وهذا وعدنا لأجل ", bdi(n), "."]) : [T("هذا قلبنا، وهذا وعدنا.", "Our heart, and our promise.")]));
    },
  };
  function swanSync() {
    const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    // the section is pinned: the words and the swans stay on screen, and the two meet within the first half of the pin
    swans.set(reduce.matches ? 1 : span > 0 ? clamp(-r.top / span) / .5 : 1);
  }

  /* ================= 6. the signature draws once ================= */
  once($("#sign"), () => {
    const pen = $(".ssign__pen"), slash = $(".ssign__slash");
    if (reduce.matches) { pen.style.strokeDashoffset = "0"; slash.style.strokeDashoffset = "0"; return; }
    pen.animate([{ strokeDashoffset: Q.isEn() ? -1 : 1 }, { strokeDashoffset: 0 }], { duration: 1500 * tempo(), delay: 150, easing: "cubic-bezier(.5, .05, .45, 1)", fill: "forwards" });
    slash.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380 * tempo(), delay: 1600 * tempo(), easing: "cubic-bezier(.7, 0, .3, 1)", fill: "forwards" });
  }, .25);

  /* ================= one frame loop for everything that follows the scroll ================= */
  let ticking = false;
  const sync = () => { railSync(); drawSync(); iraqSync(); swanSync(); };
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; sync(); }); };
  const measure = () => { swans.k = stage.getBoundingClientRect().width / 1777; swans.d = -1; measureIraq(); };
  addEventListener("scroll", () => { if (!hooked) onScroll(); }, { passive: true });
  addEventListener("resize", () => { measure(); onScroll(); });
  measure();
  let hooked = false;
  const hook = () => { if (hooked || !window.qiladaLenis) return; hooked = true; window.qiladaLenis.on("scroll", sync); };
  addEventListener("load", hook); setTimeout(hook, 1500); setTimeout(hook, 4000);
  desk.addEventListener("change", onScroll);

  paintName();
  document.addEventListener("qilada:lang", () => { if (name) input.value = shown(); written(); paintName(); onScroll(); });
  onScroll();
};
