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
  eIn.addEventListener("input", () => { const v = clean(eIn.value, MAXE); if (eIn.value !== v) eIn.value = v; Q.bag.setPers(p.k, { engrave: v.trim() }); paintLid(); });
  sIn.addEventListener("input", () => { const v = clean(sIn.value, 160); if (sIn.value !== v) sIn.value = v; Q.bag.setPers(p.k, { song: v.trim() }); });
  paintLid();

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
