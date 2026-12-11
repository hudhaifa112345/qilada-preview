/* ============================================================
   QILADA — our story (phase 4)
   Runs from site.js through window.qiladaPage, before the language is applied.
   The visitor writes one name at the start; it walks through every chapter:
     the box they print it on (2), the swans' promise (4), the card and the last button (6).
   The name stays in this tab only (sessionStorage), is cleaned to letters, and is only ever set with textContent.
   Every scene works without the pointer: the lamp has a switch, the hold button answers the keyboard,
   the swans have a real slider, and the Iraq necklace follows the scroll.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T } = Q;
  const reduce = Q.reduce;
  const tempo = () => (window.QiladaMotion ? QiladaMotion.tempo : 1);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  $("#hdr").classList.add("is-on-dark");
  // a light tap in the hand on phones that allow it, only after the visitor has touched the page
  const buzz = (p) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch {} };

  /* ================= the name ================= */
  const KEY = "q-story-name", MAX = 12;
  const QUICK = [["أمي", "Mum"], ["أبوي", "Dad"], ["حبيبتي", "Love"], ["أختي", "Sis"], ["جدتي", "Grandma"]];
  const clean = (s) => (typeof s === "string" ? s.replace(/[^\p{L}\p{M}ـ ]/gu, "").replace(/\s+/g, " ").trimStart().slice(0, MAX) : "");
  let name = (() => { try { return clean(sessionStorage.getItem(KEY) || "").trim(); } catch { return ""; } })();
  const keep = () => { try { sessionStorage.setItem(KEY, name); } catch {} };
  const input = $("#sname-in"), quick = $("#snameQuick");
  quick.append(...QUICK.map(([ar, en]) => el("button", { type: "button", class: "sname__chip", "data-ar-name": ar, "data-en-name": en, "aria-pressed": "false" }, [el("span", { "data-en": en }, [ar])])));
  // a ready name follows the language (أمي ↔ Mum); a typed name stays as typed
  const twin = (v) => QUICK.find((q) => q.includes(v));
  const shown = () => { const t = twin(name); return t ? t[Q.isEn() ? 1 : 0] : name; };
  const bdi = (s) => el("bdi", {}, [s]);

  function paintName() {
    const n = shown();
    $$(".sname__chip", quick).forEach((b) => b.setAttribute("aria-pressed", String(!!name && (name === b.dataset.arName || name === b.dataset.enName))));
    // 2: the ask above the hold button
    $("#firstAsk").replaceChildren(...(n
      ? (Q.isEn() ? ["Your turn: press and hold, and we print “", bdi(n), "” on the box."] : ["هسه دورك: اضغط وطوّل، ونطبع «", bdi(n), "» على العلبة."])
      : [T("هسه دورك: اضغط وطوّل، ونطبع الاسم على العلبة.", "Your turn: press and hold, and we print the name on the box.")]));
    lid.set(n || T("أمي", "Mum"));
    // 6: their chapter
    $("#t-yours").replaceChildren(...(n
      ? (Q.isEn() ? ["Our story ends here. ", el("em", {}, [bdi(n)]), "’s begins."] : ["قصتنا وصلت لهنا. قصة ", el("em", {}, [bdi(n)]), " تبدي من هنا."])
      : [T("قصتنا وصلت لهنا. وقصتك تبدي من هنا.", "Our story ends here. Yours begins.")]));
    $("#cardTo").replaceChildren(...(n ? [T("إلى ", "To "), bdi(n), T("،", ",")] : [T("إليك،", "To you,")]));
    $("#yoursGoT").replaceChildren(...(n ? [T("اختر قطعة لـ", "Choose a piece for "), bdi(n)] : [T("اختر قطعتك", "Choose your piece")]));
    if (swans.met) swans.say();
  }
  function go(to) {
    const t = $(to); if (!t) return;
    const off = -(($("#hdr")?.offsetHeight || 80));
    if (window.qiladaLenis) window.qiladaLenis.scrollTo(t, { offset: off, duration: 1.4 }); else scrollTo({ top: t.getBoundingClientRect().top + scrollY + off, behavior: reduce.matches ? "auto" : "smooth" });
  }
  input.addEventListener("input", () => { const v = clean(input.value); if (v !== input.value) input.value = v; });
  quick.addEventListener("click", (e) => { const b = e.target.closest(".sname__chip"); if (!b) return;
    input.value = Q.isEn() ? b.dataset.enName : b.dataset.arName; name = b.dataset.arName; keep(); paintName(); });
  $("#sname").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = clean(input.value).trim();
    if (!v) { const f = $("#sname"); f.classList.remove("is-shake"); void f.offsetWidth; f.classList.add("is-shake"); input.focus();
      Q.say(T("اكتب اسم، أو اضغط «كمّل بلا اسم».", "Write a name, or press “Go on without a name”.")); return; }
    const t = twin(v); name = t ? t[0] : v; keep(); paintName(); input.blur();
    Q.say(T(`${shown()} ويانا بالقصة`, `${shown()} is with us now`));
    setTimeout(() => go("#s-room"), 250);
  });
  $("#snameSkip").addEventListener("click", () => { name = ""; input.value = ""; keep(); paintName(); go("#s-room"); });
  $("#nameAgain").addEventListener("click", () => { go("#s-open"); setTimeout(() => input.focus({ preventScroll: true }), 900); });
  if (name) input.value = shown();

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
  const DARK = new Set(["s-open", "s-room", "s-iraq", "s-yours"]);
  const desk = matchMedia("(min-width: 1100px)");
  function railSync() {
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? clamp(scrollY / max) : 0;
    fill.style.transform = desk.matches ? `scaleY(${p})` : `scaleX(${p})`;
    const mid = innerHeight * .45; let cur = 0;
    chapters.forEach((c, i) => { if (c && c.getBoundingClientRect().top <= mid) cur = i; });
    links.forEach((a, i) => (i === cur ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")));
    // the beads change dress over the dark chapters (the rail sits over the page at mid height)
    const rr = rail.getBoundingClientRect(), under = document.elementsFromPoint(rr.left + rr.width / 2, innerHeight / 2).map((n) => n.closest("main > section")).find(Boolean);
    rail.classList.toggle("is-dark", !!under && DARK.has(under.id));
  }

  /* ================= 1. the room: the visitor's hand is the lamp ================= */
  const room = $("#room"), lampBtn = $("#lampBtn");
  const sk = $(".sk__swan");
  sk.setAttribute("d", PARTS.neck); sk.setAttribute("transform", "translate(28 40) scale(.19)"); sk.setAttribute("vector-effect", "non-scaling-stroke");
  const lamp = { x: .5, y: .45, tx: .5, ty: .45, moved: 0, user: false, seen: false, raf: 0, t0: performance.now() };
  function lampAim(cx, cy) {
    const r = room.getBoundingClientRect(); if (!r.width) return;
    const x = clamp((cx - r.left) / r.width), y = clamp((cy - r.top) / r.height);
    lamp.moved += Math.hypot(x - lamp.tx, y - lamp.ty); lamp.tx = x; lamp.ty = y; lamp.user = true;
    if (lamp.moved > .6) room.classList.add("is-found");
    wakeLamp();
  }
  room.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") lampAim(e.clientX, e.clientY); });
  room.addEventListener("pointerdown", (e) => lampAim(e.clientX, e.clientY));
  room.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) lampAim(t.clientX, t.clientY); }, { passive: true });
  room.addEventListener("touchstart", (e) => { const t = e.touches[0]; if (t) lampAim(t.clientX, t.clientY); }, { passive: true });
  function lampFrame(now) {
    lamp.raf = 0;
    if (!lamp.seen || room.classList.contains("is-lit")) return;
    // nobody holding it: the lamp wanders slowly over the desk, so the room is alive on a phone too
    if (!lamp.user && !reduce.matches) { const s = (now - lamp.t0) / 1000 / tempo(); lamp.tx = .5 + .3 * Math.sin(s * .55); lamp.ty = .48 + .26 * Math.sin(s * .37 + 1.2); }
    lamp.x = lerp(lamp.x, lamp.tx, .12); lamp.y = lerp(lamp.y, lamp.ty, .12);
    room.style.setProperty("--x", (lamp.x * 100).toFixed(2) + "%"); room.style.setProperty("--y", (lamp.y * 100).toFixed(2) + "%");
    if (!lamp.user || Math.abs(lamp.x - lamp.tx) + Math.abs(lamp.y - lamp.ty) > .001) wakeLamp();
  }
  const wakeLamp = () => { if (!lamp.raf && !(reduce.matches && !lamp.user)) lamp.raf = requestAnimationFrame(lampFrame); };
  new IntersectionObserver(([e]) => { lamp.seen = e.isIntersecting; if (lamp.seen) { wakeLamp(); drawSketch(); } }, { threshold: .15 }).observe(room);
  function setLit(on) {
    room.classList.toggle("is-lit", on); lampBtn.setAttribute("aria-pressed", String(on));
    const s = $("span", lampBtn); s.dataset.ar = on ? "اطفي الضوء" : "شعّل الضوء"; s.dataset.en = on ? "Dim the light" : "Turn the light on"; s.textContent = T(s.dataset.ar, s.dataset.en);
    if (!on) wakeLamp();
  }
  lampBtn.addEventListener("click", () => setLit(!room.classList.contains("is-lit")));
  if (reduce.matches) setLit(true);
  // the sketches draw themselves the first time the room is seen, like a pen on the page
  let sketched = false;
  function drawSketch() {
    if (sketched || reduce.matches) return; sketched = true;
    $$(".sk > *", room).forEach((p, i) => { p.setAttribute("pathLength", "1"); p.style.strokeDasharray = "1";
      p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: (i ? 1100 : 2600) * tempo(), delay: (300 + i * 350) * tempo(), easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "backwards" }); });
  }

  /* ================= 2. the first piece: press and hold, the name is printed on the real box ================= */
  const photo = $(".sfirst__box"), plane = $("#firstPlane"), lidName = $("#firstName"), hold = $("#holdBtn"), holdT = $("#holdT"), done = $("#firstDone");
  const lid = {
    set(n) { lidName.textContent = n; lidName.lang = /[؀-ۿ]/.test(n) ? "ar" : "en"; Q.fitLid(lidName); },
  };
  const bend = () => Q.bendLid(photo, plane);
  new ResizeObserver(bend).observe(photo);
  document.fonts.ready.then(() => Q.fitLid(lidName));
  const HOLD = 1500, DRAIN = 700;
  let ink = 0, holding = false, last = 0, raf = 0, printed = false;
  const paintInk = () => { const v = ink.toFixed(1); lidName.style.setProperty("--ink", v); hold.style.setProperty("--ink", v); };
  function inkFrame(now) {
    raf = 0; const dt = Math.min(64, now - last) / tempo(); last = now;
    if (holding) ink = Math.min(100, ink + dt / HOLD * 100); else if (!printed) ink = Math.max(0, ink - dt / DRAIN * 100);
    paintInk();
    if (ink >= 100 && !printed) return finishPrint();
    if (holding || (!printed && ink > 0)) raf = requestAnimationFrame(inkFrame);
  }
  const loop = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(inkFrame); } };
  function finishPrint() {
    printed = true; holding = false; hold.classList.remove("is-holding"); hold.classList.add("is-done");
    holdT.dataset.ar = "انطبع، عيدها"; holdT.dataset.en = "Printed, again"; holdT.textContent = T(holdT.dataset.ar, holdT.dataset.en);
    doneText();
    buzz(18);
    if (!reduce.matches) photo.animate([{ transform: "scale(1)" }, { transform: "scale(1.015)" }, { transform: "scale(1)" }], { duration: 520 * tempo(), easing: "cubic-bezier(0.16,1,0.3,1)" });
  }
  function doneText() {
    holdT.textContent = T(holdT.dataset.ar, holdT.dataset.en);
    const n = lidName.textContent;
    done.replaceChildren(...(Q.isEn() ? ["“", bdi(n), "” is printed. That is how we print every box."] : ["انطبع «", bdi(n), "». هيچ بالضبط نطبع كل علبة."]));
  }
  function startHold() {
    if (printed) {   // a second press starts over: the lid comes clean, then prints again
      printed = false; ink = 0; paintInk(); hold.classList.remove("is-done"); done.textContent = "";
      holdT.dataset.ar = "اضغط وطوّل"; holdT.dataset.en = "Press and hold"; holdT.textContent = T(holdT.dataset.ar, holdT.dataset.en);
    }
    holding = true; hold.classList.add("is-holding"); loop();
  }
  const stopHold = () => { if (!holding) return; holding = false; hold.classList.remove("is-holding"); loop(); };
  hold.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch {} startHold(); });
  hold.addEventListener("pointerup", stopHold); hold.addEventListener("pointercancel", stopHold); hold.addEventListener("lostpointercapture", stopHold);
  hold.addEventListener("contextmenu", (e) => e.preventDefault());
  hold.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); startHold(); } });
  hold.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); stopHold(); } });
  hold.addEventListener("click", (e) => e.preventDefault());
  if (reduce.matches) { hold.addEventListener("click", () => { if (!printed) { ink = 100; paintInk(); finishPrint(); } }); }

  /* ================= 3. all of Iraq: nineteen governorates, one thread, then a necklace ================= */
  // each governorate at its capital (lat, lon), in the order the thread passes: north to south, Baghdad in the middle
  const GOV = [
    ["دهوك", "Duhok", 36.87, 42.99], ["نينوى", "Nineveh", 36.34, 43.13], ["أربيل", "Erbil", 36.19, 44.01], ["السليمانية", "Sulaymaniyah", 35.56, 45.44],
    ["حلبجة", "Halabja", 35.18, 45.99], ["كركوك", "Kirkuk", 35.47, 44.39], ["صلاح الدين", "Salah al-Din", 34.6, 43.68], ["ديالى", "Diyala", 33.75, 44.64],
    ["الأنبار", "Anbar", 33.42, 43.3], ["بغداد", "Baghdad", 33.31, 44.36], ["كربلاء", "Karbala", 32.62, 44.02], ["بابل", "Babylon", 32.48, 44.42],
    ["النجف", "Najaf", 32.03, 44.35], ["القادسية", "Qadisiyah", 31.99, 44.92], ["المثنى", "Muthanna", 31.31, 45.28], ["ذي قار", "Dhi Qar", 31.04, 46.26],
    ["البصرة", "Basra", 30.51, 47.78], ["ميسان", "Maysan", 31.84, 47.15], ["واسط", "Wasit", 32.51, 45.82],
  ];
  const BAGHDAD = 9, K = 128, COS = Math.cos(33.6 * Math.PI / 180);
  const MAP = GOV.map(([, , la, lo]) => [500 + (lo - 45.385) * COS * K, 95 + (36.95 - la) * K]);
  // the necklace: the beads hang on a curve under two clasp threads, Baghdad at the bottom with the swan pendant
  const NECK = GOV.map((_, i) => { const a = Math.PI - (.1 * Math.PI + i * (.8 * Math.PI / 18)); return [500 + 360 * Math.cos(a), 150 + 560 * Math.sin(a)]; });
  const iraq = $("#s-iraq"), thread = $("#iraqThread"), clasp = $("#iraqClasp"), beadsG = $("#iraqBeads"), pend = $("#iraqPendant"), nOut = $("#iraqN"), cityOut = $("#iraqCity");
  const beads = GOV.map(([ar, en], i) => {
    const [x, y] = MAP[i], left = x > 560 || (x > 470 && i % 2);
    const t = svg("text", { "text-anchor": "middle", dy: "0" }); t.textContent = ar; t.dataset.ar = ar; t.dataset.en = en;
    const g = svg("g", { class: "siraq__bead" + (i === BAGHDAD ? " is-capital" : "") });
    g.append(svg("circle", { r: "7" }), t); beadsG.append(g);
    return { g, c: g.firstChild, t, side: left ? 1 : -1 };
  });
  markInto(pend, "", ["neck", "wing", "moon", "eye"]);
  const pendInner = pend.firstElementChild;
  let iraqP = -1;
  function iraqSync() {
    const r = iraq.getBoundingClientRect(), span = r.height - innerHeight;
    const p = span > 0 ? clamp(-r.top / span) : 1;
    if (Math.abs(p - iraqP) < .0005) return; iraqP = p;
    const draw = clamp((p - .05) / .5), morph = easeIO(clamp((p - .6) / .26)), pendIn = clamp((p - .84) / .1);
    const pos = MAP.map(([x, y], i) => [lerp(x, NECK[i][0], morph), lerp(y, NECK[i][1], morph)]);
    // the thread runs through the beads lit so far, its tip between the last and the next
    const reach = draw * (GOV.length - 1), whole = Math.floor(reach), frac = reach - whole;
    const pts = pos.slice(0, whole + 1);
    if (whole < GOV.length - 1) pts.push([lerp(pos[whole][0], pos[whole + 1][0], frac), lerp(pos[whole][1], pos[whole + 1][1], frac)]);
    thread.setAttribute("d", draw > 0 ? "M" + pts.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L") : "");
    const lit = draw > 0 ? Math.min(GOV.length, whole + 1 + (frac > .98 ? 1 : 0)) : 0;
    beads.forEach((b, i) => {
      const [x, y] = pos[i], on = i < lit;
      b.g.classList.toggle("is-on", on);
      b.c.setAttribute("cx", x.toFixed(1)); b.c.setAttribute("cy", y.toFixed(1));
      b.c.setAttribute("r", (lerp(i === BAGHDAD ? 11 : 8.5, i === BAGHDAD ? 16 : 12, morph)).toFixed(1));
      b.t.setAttribute("x", (x + b.side * 0).toFixed(1)); b.t.setAttribute("y", (y - 20).toFixed(1));
      b.t.style.opacity = String((i === lit - 1 ? 1 : on ? (i === BAGHDAD ? .9 : .42) : .2) * clamp(1 - morph * 2.5));
    });
    const last = lit ? GOV[lit - 1] : null;
    nOut.textContent = String(lit);
    cityOut.textContent = morph > .4 ? T("محافظة، خيط واحد", "governorates, one thread") : last ? T(last[0], last[1]) : "";
    // the clasp threads rise from the two end beads as the necklace forms
    const a = pos[0], z = pos[GOV.length - 1];
    clasp.setAttribute("d", `M${a[0].toFixed(1)} ${a[1].toFixed(1)}C${(a[0] - 30).toFixed(1)} ${(a[1] - 90).toFixed(1)} 330 60 400 30M${z[0].toFixed(1)} ${z[1].toFixed(1)}C${(z[0] + 30).toFixed(1)} ${(z[1] - 90).toFixed(1)} 670 60 600 30`);
    clasp.style.opacity = String(morph);
    const [bx, by] = pos[BAGHDAD], s = .15;
    pendInner.setAttribute("transform", `translate(${(bx - MW * s / 2).toFixed(1)} ${(by + 18).toFixed(1)}) scale(${s})`);
    pend.style.opacity = String(pendIn);
    iraq.classList.toggle("is-going", p > .02);
    iraq.classList.toggle("is-done", pendIn > .6);
  }
  document.addEventListener("qilada:lang", () => { beads.forEach((b) => { b.t.textContent = T(b.t.dataset.ar, b.t.dataset.en); }); iraqP = -1; iraqSync(); });

  /* ================= 4. the swans: bring them together and they draw a heart ================= */
  const stage = $("#swanStage"), range = $("#swanRange"), sec = $("#s-swans"), metOut = $("#swanMet");
  const L = $("#swanL"), R = $("#swanR");
  markInto(L, `translate(${MW} 0) scale(-1 1)`); markInto(R, `translate(${MW} 0)`);   // as in the signature: the two necks meet at the bottom and their heads make the heart's two lobes
  $("#heartGlow").setAttribute("d", "M588 990C210 780 -40 540 30 300C90 70 420 10 588 230C756 10 1086 70 1146 300C1216 540 966 780 588 990Z");
  const GAP = 290;
  const swans = {
    d: 0, met: false,
    set(v, from) {
      this.d = clamp(v);
      const o = (1 - this.d), tilt = 9 * o;
      L.setAttribute("transform", `translate(${(-GAP * o).toFixed(1)} 0) rotate(${(-tilt).toFixed(2)} ${MW / 2} 900)`);
      R.setAttribute("transform", `translate(${(GAP * o).toFixed(1)} 0) rotate(${tilt.toFixed(2)} ${MW * 1.5} 900)`);
      if (from !== "range") range.value = String(Math.round(this.d * 100));
      range.style.setProperty("--v", Math.round(this.d * 100) + "%");
      range.setAttribute("aria-valuetext", this.d >= .97 ? T("التقتا", "Together") : T(`${Math.round(this.d * 100)}٪`, `${Math.round(this.d * 100)}%`));
      if (this.d >= .97 && !this.met) this.meet(); else if (this.d < .8 && this.met) { this.met = false; sec.classList.remove("is-met"); metOut.textContent = ""; }
    },
    meet() {
      this.met = true; sec.classList.add("is-met"); this.say();
      if (this.d < 1) this.glide(1);
      buzz([12, 60, 18]);
    },
    say() {
      const n = shown();
      metOut.replaceChildren(...(n ? (Q.isEn() ? ["Our heart, and our promise to ", bdi(n), "."] : ["هذا قلبنا، وهذا وعدنا لـ", bdi(n), "."]) : [T("هذا قلبنا، وهذا وعدنا.", "Our heart, and our promise.")]));
    },
    glide(to, ms = 500) {
      if (reduce.matches) return this.set(to);
      const from = this.d, t0 = performance.now();
      const step = (now) => { const t = clamp((now - t0) / (ms * tempo())); this.set(lerp(from, to, 1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    },
  };
  swans.set(0);
  range.addEventListener("input", () => swans.set(+range.value / 100, "range"));
  // drag on the stage: whichever swan you take, moving it toward the other brings them closer
  let drag = null;
  stage.addEventListener("pointerdown", (e) => { if (e.button) return; const r = stage.getBoundingClientRect();
    drag = { x: e.clientX, d: swans.d, side: e.clientX < r.left + r.width / 2 ? 1 : -1, w: r.width * .38, id: e.pointerId }; stage.classList.add("is-drag"); nudged = true; });
  addEventListener("pointermove", (e) => { if (!drag || e.pointerId !== drag.id) return; swans.set(drag.d + (e.clientX - drag.x) * drag.side / drag.w); });
  const endDrag = () => { if (!drag) return; drag = null; stage.classList.remove("is-drag"); };
  addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);
  // the first time the stage is seen, the swans lean toward each other once and back: an invitation to finish the move
  let nudged = false;
  new IntersectionObserver(([e]) => { if (!e.isIntersecting || nudged || reduce.matches) return; nudged = true;
    setTimeout(() => { if (swans.d === 0) { swans.glide(.22, 700); setTimeout(() => { if (!drag && swans.d <= .23) swans.glide(0, 800); }, 850 * tempo()); } }, 500);
  }, { threshold: .6 }).observe(stage);

  /* ================= one frame loop for everything that follows the scroll ================= */
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; railSync(); iraqSync(); }); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", () => { iraqP = -1; onScroll(); });
  addEventListener("load", () => window.qiladaLenis?.on("scroll", onScroll));
  setTimeout(() => window.qiladaLenis?.on("scroll", onScroll), 3000);
  desk.addEventListener("change", onScroll);

  paintName();
  document.addEventListener("qilada:lang", () => { if (name) input.value = shown(); paintName(); if (printed) doneText(); onScroll(); });
  onScroll();
};
