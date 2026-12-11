/* ============================================================
   QILADA — the piece page (phase 4)
   product.html?p=<key>. Runs from site.js through window.qiladaPage, before the language is applied.
   The piece: pictures (swipe on a phone), name, price, its engraving (seen on the box lid as it is typed) and song,
   add to bag / save, a small card to "complete the order" on the bag page, and one table with every detail.
   The delivery details are asked for once, on the bag page (bag.html), for every piece in the bag.
   Every node is built with createElement/textContent: nothing typed can inject markup.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T, fmt } = Q;
  $("#hdr").classList.add("is-on-dark");

  const key = Q.PAGE_KEY;
  const p = Q.PRODUCTS.find((x) => x.k === key);
  const tr = (n, ar, en) => { n.dataset.ar = ar; n.dataset.en = en; n.textContent = T(ar, en); return n; };

  /* ---------- an unknown piece: say so, and show the way to the others ---------- */
  if (!p) {
    $("#piece .pwrap").replaceChildren(el("div", { class: "pmissing" }, [
      tr(el("h1", { class: "pinfo__t" }), "لم نجد هذه القطعة", "We could not find this piece"),
      tr(el("p"), "ربما صار الرابط قديماً؛ قطعنا كلّها من هنا.", "The link may be old. See all our pieces here."),
      el("a", { class: "q-btn", href: Q.link.collection() }, [tr(el("span"), "القطع كلّها", "See every piece")])]));
    renderRelated(null);
    return;
  }

  document.body.dataset.titleAr = `${p.ar} — قلادة`; document.body.dataset.titleEn = `${p.en} — Qilada`;
  document.title = T(document.body.dataset.titleAr, document.body.dataset.titleEn);

  /* ---------- where you are: home / the piece's collection / the piece ---------- */
  const cat = Q.CATS.find((c) => c.k === p.cat);
  const crumb = (href, ar, en) => el("li", {}, [href ? tr(el("a", { href }), ar, en) : tr(el("span", { "aria-current": "page" }), ar, en)]);
  $("#pCrumb").replaceChildren(crumb(Q.link.home(), "الرئيسية", "Home"), ...(cat ? [crumb(Q.link.collection(cat.k), cat.ar, cat.en)] : []), crumb(null, p.ar, p.en));

  /* ---------- name, price, and the metal in one short line ---------- */
  tr($("#p-title"), p.ar, p.en);
  tr($("#pMat"), `فضة عيار 925 · ${p.plate[0]}`, `925 sterling silver · ${p.plate[1]}`);
  if (p.note) { const n = $("#pNote"); tr(n, p.note[0], p.note[1]); n.hidden = false; }
  $("#pPrice").replaceChildren(el("b", {}, [fmt(p.price)]), tr(el("span"), "د.ع", "IQD"));
  $("#pAdd").dataset.add = p.k;
  $("#pWish").dataset.k = p.k; Q.syncHearts();   // the key arrives after site.js marked the hearts: mark this one too, so a saved piece still shows saved after a refresh

  /* ---------- the pictures: the piece alone, then worn ---------- */
  const track = $("#pTrack"), dots = $("#pDots");
  // the real site: every photo the dashboard holds for the piece, in its order; the preview: the piece alone, then worn
  const ROLE = { packshot: ["is-pack", "القطعة", "The piece"], on_model: ["is-worn", "ملبوسة", "Worn"], detail: ["is-detail", "تفصيل", "Detail"],
                 packaging: ["is-box", "في علبتها", "In its box"], editorial: ["is-mood", "", ""] };
  const SHOTS = p.media?.length
    ? p.media.map((m) => { const [cls, ar, en] = ROLE[m.role] || ROLE.packshot;
        return { src: m.src, cls, ar: ar || p.ar, en: en || p.en, altAr: m.altAr || p.ar, altEn: m.altEn || p.en }; })
    : [{ src: Q.pack(p), cls: "is-pack", ar: "القطعة", en: "The piece", altAr: p.ar, altEn: p.en },
       { src: Q.worn(p), cls: "is-worn", ar: "ملبوسة", en: "Worn", altAr: `${p.ar} ملبوسة`, altEn: `${p.en}, worn` }];
  track.append(...SHOTS.map((s, i) => el("figure", { class: `pgal__slide ${s.cls}` }, [
    el("img", { src: s.src, alt: s.altAr, "data-en-alt": s.altEn, width: "720", height: "900", ...(i ? { loading: "lazy" } : { fetchpriority: "high" }), decoding: "async", draggable: "false" }),
    tr(el("figcaption"), s.ar, s.en)])));
  dots.append(...SHOTS.map((_, i) => el("i", { class: i ? "" : "is-on" })));
  // a laptop shows one large picture and the others small under it; a phone swipes them (the small ones are hidden there)
  const thumbs = $("#pThumbs");
  thumbs.append(...SHOTS.map((s, i) => el("button", { type: "button", class: `pgal__thumb ${s.cls}`, "aria-pressed": String(!i), "aria-label": s.ar, "data-en-label": s.en },
    [el("img", { src: s.src, alt: "", width: "720", height: "900", loading: "lazy", decoding: "async", draggable: "false" })])));
  const show = (i) => {
    $$(".pgal__slide", track).forEach((n, j) => n.classList.toggle("is-on", j === i));
    $$(".pgal__thumb", thumbs).forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
  };
  thumbs.addEventListener("click", (e) => { const b = e.target.closest(".pgal__thumb"); if (b) show($$(".pgal__thumb", thumbs).indexOf(b)); });
  show(0);
  Q.hscroll(track);
  track.addEventListener("scroll", () => { const i = Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth * 0.8));
    $$("i", dots).forEach((d, j) => d.classList.toggle("is-on", j === Math.min(i, SHOTS.length - 1))); }, { passive: true });

  /* ---------- this piece's engraving and song: kept with the bag, shown again on the bag page ----------
     The engraving is printed in matte silver on the lid (the same print as the home page box) of the real box photo, in the lid's own perspective (Q.bendLid).
     12 letters at most, the same as the box on the home page, so the name always sits whole on the lid. */
  const MAXE = 12;
  const clean = (s, n) => s.replace(/[<>{}\[\]\\`]/g, "").replace(/\s+/g, " ").slice(0, n);
  const eIn = $("#pEngrave"), sIn = $("#pSong"), lid = $("#pLid"), eCount = $("#pEngraveN");
  const boxPhoto = $(".ptouch__box"), plane = $("#pPlane");
  new ResizeObserver(() => Q.bendLid(boxPhoto, plane)).observe(boxPhoto);
  const SAMPLE = ["اسم من تحب", "Their name"];
  function paintLid() {
    const v = eIn.value.trim(), shown = v || T(...SAMPLE);
    lid.textContent = shown; lid.classList.toggle("is-sample", !v);
    lid.lang = /[\u0600-\u06FF]/.test(shown) ? "ar" : "en";
    Q.fitLid(lid);
    eCount.textContent = `${eIn.value.length}/${MAXE}`;
  }
  document.fonts.ready.then(paintLid);
  const saved = Q.bag.pers(p.k);
  eIn.value = saved.engrave; sIn.value = saved.song;
  eIn.addEventListener("input", () => { const v = clean(eIn.value, MAXE); if (eIn.value !== v) eIn.value = v; Q.bag.setPers(p.k, { engrave: v.trim() }); paintLid(); Q.shine(lid); });
  sIn.addEventListener("input", () => { const v = clean(sIn.value, 160); if (sIn.value !== v) sIn.value = v; Q.bag.setPers(p.k, { song: v.trim() }); paintQr(); });
  paintLid();

  /* ---------- the gift card: the occasion suggests the words, the song is a real QR code ----------
     The words stay editable and are kept with the bag (like the engraving). The QR holds only the song: its link as typed,
     or a YouTube search for its title. Built as SVG rects with createElementNS: nothing typed becomes markup. */
  const OCC = [
    ["birthday", "عيد ميلاد", "Birthday", "كلّ عامٍ وأنت بخير، وكلّ أيامك أجمل.", "Happy birthday; may every day be lovelier than the last."],
    ["anniv", "ذكرى", "Anniversary", "عامٌ آخر معك، وما زال القلب كما كان.", "Another year with you, and the heart is just as it was."],
    ["engage", "خطوبة", "Engagement", "إلى بداية العمر معك.", "To the beginning of a life with you."],
    ["grad", "تخرّج", "Graduation", "مبارك تخرّجك؛ هذا أوّل الطريق، والقادم أجمل.", "Congratulations; this is only the start, and the best is ahead."],
    ["sorry", "اعتذار", "Apology", "لم أجد كلمةً تكفي، فاخترت هذه.", "I could not find the words, so I chose this."],
    ["none", "بلا مناسبة", "Just because", "تفصيلٌ صغير، يحمل حبّاً كبيراً.", "A small detail, carrying a great love."],
  ];
  const cIn = $("#pCard"), cN = $("#pCardN"), gMsg = $("#gMsg"), gQr = $("#gQr"), gCap = $("#gCap"), occ = $("#pOcc");
  let occK = Q.bag.pers(p.k).occ || "";
  occ.append(...OCC.map(([k, ar, en]) => tr(el("button", { type: "button", class: "pgift__chip", "data-occ": k, "aria-pressed": String(k === occK) }), ar, en)));
  cIn.value = Q.bag.pers(p.k).card || "";
  const suggested = () => OCC.some((o) => cIn.value === o[3] || cIn.value === o[4]);
  function paintCard() {
    cN.textContent = `${cIn.value.length}/120`;
    const v = cIn.value.trim();
    gMsg.textContent = v || T("كلماتك هنا، بخطّ اليد.", "Your words here, by hand.");
    gMsg.classList.toggle("is-sample", !v);
    gMsg.dir = "auto";
  }
  occ.addEventListener("click", (e) => {
    const b = e.target.closest("[data-occ]"); if (!b) return;
    occK = b.dataset.occ; const o = OCC.find((x) => x[0] === occK);
    $$("[data-occ]", occ).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (!cIn.value.trim() || suggested()) cIn.value = T(o[3], o[4]);   // never overwrite words the customer wrote
    Q.bag.setPers(p.k, { occ: occK, card: cIn.value.trim() }); paintCard();
  });
  cIn.addEventListener("input", () => { const v = cIn.value.replace(/[<>{}\[\]\\`]/g, "").slice(0, 120); if (cIn.value !== v) cIn.value = v; Q.bag.setPers(p.k, { card: v.trim() }); paintCard(); });

  const songUrl = (s) => (/^https?:\/\/\S+$/i.test(s) ? s : "https://www.youtube.com/results?search_query=" + encodeURIComponent(s));
  function paintQr() {
    const s = sIn.value.trim(), NS = "http://www.w3.org/2000/svg";
    gQr.classList.toggle("is-sample", !s);
    tr(gCap, s ? "الأغنية، في رمزٍ داخل العلبة" : "تُضاف الأغنية رمزاً هنا، إن شئت", s ? "The song, as a code inside the box" : "A song goes here as a code, if you like");
    if (typeof window.qrcode !== "function") return;
    const qr = window.qrcode(0, "M"); qr.addData(s ? songUrl(s) : "https://www.instagram.com/qilada.iq"); qr.make();
    const n = qr.getModuleCount(), svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `-2 -2 ${n + 4} ${n + 4}`); svg.setAttribute("shape-rendering", "crispEdges");
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) {
      const r = document.createElementNS(NS, "rect"); r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", 1); r.setAttribute("height", 1); svg.append(r);
    }
    gQr.replaceChildren(svg);
    if (s) { gQr.classList.remove("is-new"); void gQr.offsetWidth; gQr.classList.add("is-new"); }
  }
  let qrT; sIn.addEventListener("input", () => { clearTimeout(qrT); qrT = setTimeout(paintQr, 350); });
  paintCard(); paintQr();
  document.addEventListener("qilada:lang", () => {
    const o = OCC.find((x) => x[0] === occK);
    if (o && suggested()) { cIn.value = T(o[3], o[4]); Q.bag.setPers(p.k, { card: cIn.value }); }
    paintCard(); paintQr();
  });

  /* ---------- when will it arrive: the governorate → the expected day (a day to prepare it; then Baghdad one day, the rest two) ---------- */
  const GOVS = [["بغداد", "Baghdad"], ["البصرة", "Basra"], ["نينوى", "Nineveh"], ["أربيل", "Erbil"], ["السليمانية", "Sulaymaniyah"], ["دهوك", "Duhok"], ["حلبجة", "Halabja"],
    ["كركوك", "Kirkuk"], ["الأنبار", "Anbar"], ["ديالى", "Diyala"], ["صلاح الدين", "Salahuddin"], ["بابل", "Babylon"], ["كربلاء", "Karbala"], ["النجف", "Najaf"],
    ["واسط", "Wasit"], ["الديوانية", "Diwaniyah"], ["ميسان", "Maysan"], ["ذي قار", "Dhi Qar"], ["المثنى", "Muthanna"]];
  const gov = $("#pGov"), when = $("#pWhen");
  gov.append(...GOVS.map(([ar, en]) => tr(el("option", { value: ar }), ar, en)));
  function paintWhen() {
    if (!gov.value) { when.textContent = ""; return; }
    // a day to prepare it, then one day to Baghdad and two to the rest
    const days = gov.value === "بغداد" ? 2 : 3, d = new Date(Date.now() + days * 864e5);
    const day = d.toLocaleDateString(Q.isEn() ? "en-GB" : "ar-IQ-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });
    when.textContent = Q.isEn() ? `Ordered today, it should reach you around ${day}.` : `إن طُلبت اليوم، فالمتوقَّع أن تصلك نحو ${day}.`;
  }
  gov.addEventListener("change", paintWhen);
  document.addEventListener("qilada:lang", paintWhen);

  /* ---------- the chain's length on the body: necklaces only ---------- */
  if (p.cat === "necklaces") {
    $("#pFitD").hidden = false;
    const LEN = [[40, 66, "عند قاعدة العنق، قريبةً منه.", "At the base of the neck, close to it."],
                 [45, 86, "على عظمة الترقوة، وهو الطول الأكثر اختياراً.", "On the collarbone: the length most people choose."],
                 [50, 112, "تحت الترقوة بقليل، فتظهر الحلية فوق الثياب.", "Just below the collarbone, so the pendant shows over clothes."]];
    const chain = $("#pFitChain"), drop = $("#pFitDrop"), btns = $("#pFitBtns"), out = $("#pFitOut");
    let cur = 86, raf;
    const shape = (b) => { const c = 46 + (b - 46) * 1.33; chain.setAttribute("d", `M101 46 C101 ${c} 139 ${c} 139 46`); drop.setAttribute("cy", b); };
    function go(i) {
      const [cm, b, ar, en] = LEN[i];
      $$("button", btns).forEach((x, j) => x.setAttribute("aria-pressed", String(j === i)));
      tr(out, `${cm} سم: ${ar}`, `${cm} cm: ${en}`);
      cancelAnimationFrame(raf);
      if (Q.reduce.matches) { cur = b; shape(b); return; }
      const from = cur, t0 = performance.now(), D = 520 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--q-tempo")) || 1);
      const step = (t) => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4); cur = from + (b - from) * e; shape(cur); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    btns.append(...LEN.map(([cm], i) => { const b = tr(el("button", { type: "button", class: "pgift__chip" }), `${cm} سم`, `${cm} cm`); b.addEventListener("click", () => go(i)); return b; }));
    go(1);
  }

  // "complete the order": the piece goes into the bag (once), then the bag page asks for the delivery details
  $("#pGo").addEventListener("click", () => { if (!Q.bag.has(p.k)) Q.bag.add(p.k); });

  /* ---------- every detail, once, in one table ---------- */
  const detail = [p.mAr.replace(/^فضة 925 · /, ""), p.mEn.replace(/^Silver 925 · /, "")];
  const ROWS = (list) => list.map(([h, d]) => el("tr", {}, [tr(el("th", { scope: "row" }), ...h), tr(el("td"), ...d)]));
  $("#pSpec").replaceChildren(...ROWS([
    [["الخامة", "Metal"], ["فضة عيار 925", "925 sterling silver"]],
    [["الطلاء", "Plating"], [p.plate[0].replace("طلاء ", ""), p.plate[1].replace(" plating", "")]],
    ...(/^لون/.test(detail[0]) ? [] : [[["التفاصيل", "Details"], detail]]),   // "golden colour" already says what the plating says
    [["العلبة", "Box"], ["علبة هدية مع كيس وبطاقة، والنقش عليها إن شئت", "A gift box with a bag and a card, engraved if you like"]],
    [["الأغنية", "Song"], ["رمز QR داخل العلبة، يفتح الأغنية التي تختارها", "A QR code inside the box that opens the song you choose"]],
  ]));
  $("#pShip").replaceChildren(...ROWS([
    [["التجهيز", "Ready in"], ["يوم أو يومين بعد العربون", "One or two days after the deposit"]],
    [["التوصيل", "Delivery"], ["مجاني إلى كل المحافظات", "Free to every governorate"]],
    [["الدفع", "Payment"], [`عربون ${fmt(Q.bag.DEPOSIT)} د.ع لكل قطعة، والباقي عند الاستلام`, `A ${fmt(Q.bag.DEPOSIT)} IQD deposit for each piece, the rest on delivery`]],
  ]));

  /* ---------- more pieces ---------- */
  renderRelated(p);
  function renderRelated(cur) {
    const row = $("#pRel");
    const list = Q.PRODUCTS.filter((x) => !cur || x.k !== cur.k).sort((a, b) => (cur ? (b.cat === cur.cat) - (a.cat === cur.cat) : 0));
    row.replaceChildren(...list.map((x) => Q.card(x)));
    Q.hscroll(row);
  }

  document.addEventListener("qilada:lang", () => { document.title = T(document.body.dataset.titleAr, document.body.dataset.titleEn); paintLid(); });
};
