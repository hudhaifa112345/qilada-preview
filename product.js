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

  const key = new URLSearchParams(location.search).get("p");
  const p = Q.PRODUCTS.find((x) => x.k === key);
  const tr = (n, ar, en) => { n.dataset.ar = ar; n.dataset.en = en; n.textContent = T(ar, en); return n; };

  /* ---------- an unknown piece: say so, and show the way to the others ---------- */
  if (!p) {
    $("#piece .pwrap").replaceChildren(el("div", { class: "pmissing" }, [
      tr(el("h1", { class: "pinfo__t" }), "ما لكينا هالقطعة", "We could not find this piece"),
      tr(el("p"), "يمكن الرابط قديم. شوف كل قطعنا من هنا.", "The link may be old. See all our pieces here."),
      el("a", { class: "q-btn", href: "collection.html" }, [tr(el("span"), "شوف كل القطع", "See every piece")])]));
    renderRelated(null);
    return;
  }

  document.body.dataset.titleAr = `${p.ar} — قلادة`; document.body.dataset.titleEn = `${p.en} — Qilada`;
  document.title = T(document.body.dataset.titleAr, document.body.dataset.titleEn);

  /* ---------- name, price ---------- */
  tr($("#p-title"), p.ar, p.en);
  if (p.note) { const n = $("#pNote"); tr(n, p.note[0], p.note[1]); n.hidden = false; }
  $("#pPrice").replaceChildren(el("b", {}, [fmt(p.price)]), tr(el("span"), "د.ع", "IQD"));
  $("#pAdd").dataset.add = p.k;
  $("#pWish").dataset.k = p.k;

  /* ---------- the pictures: the piece alone, then worn ---------- */
  const track = $("#pTrack"), dots = $("#pDots");
  const SHOTS = [{ src: `img/p-${p.k}.webp`, cls: "is-pack", ar: "القطعة", en: "The piece", altAr: p.ar, altEn: p.en },
                 { src: `img/e-${p.k}.webp`, cls: "is-worn", ar: "ملبوسة", en: "Worn", altAr: `${p.ar} ملبوسة`, altEn: `${p.en}, worn` }];
  track.append(...SHOTS.map((s, i) => el("figure", { class: `pgal__slide ${s.cls}` }, [
    el("img", { src: s.src, alt: s.altAr, "data-en-alt": s.altEn, width: "720", height: "900", ...(i ? { loading: "lazy" } : { fetchpriority: "high" }), decoding: "async", draggable: "false" }),
    tr(el("figcaption"), s.ar, s.en)])));
  dots.append(...SHOTS.map((_, i) => el("i", { class: i ? "" : "is-on" })));
  Q.hscroll(track);
  track.addEventListener("scroll", () => { const i = Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth * 0.8));
    $$("i", dots).forEach((d, j) => d.classList.toggle("is-on", j === Math.min(i, SHOTS.length - 1))); }, { passive: true });

  /* ---------- this piece's engraving and song: kept with the bag, shown again on the bag page ---------- */
  const MAXE = 20;
  const clean = (s, n) => s.replace(/[<>{}\[\]\\`]/g, "").replace(/\s+/g, " ").slice(0, n);
  const eIn = $("#pEngrave"), sIn = $("#pSong"), lid = $("#pLid"), eCount = $("#pEngraveN");
  const SAMPLE = ["اسم من تحب", "Their name"];
  function paintLid() {
    const v = eIn.value.trim();
    lid.textContent = v || T(...SAMPLE); lid.classList.toggle("is-sample", !v);
    lid.classList.toggle("is-long", (v || T(...SAMPLE)).length > 9);
    eCount.textContent = `${eIn.value.length}/${MAXE}`;
  }
  const saved = Q.bag.pers(p.k);
  eIn.value = saved.engrave; sIn.value = saved.song;
  eIn.addEventListener("input", () => { const v = clean(eIn.value, MAXE); if (eIn.value !== v) eIn.value = v; Q.bag.setPers(p.k, { engrave: v.trim() }); paintLid(); });
  sIn.addEventListener("input", () => { const v = clean(sIn.value, 160); if (sIn.value !== v) sIn.value = v; Q.bag.setPers(p.k, { song: v.trim() }); });
  paintLid();

  // "complete the order": the piece goes into the bag (once), then the bag page asks for the delivery details
  $("#pGo").addEventListener("click", () => { if (!Q.bag.has(p.k)) Q.bag.add(p.k); });

  /* ---------- every detail, once, in one table ---------- */
  const detail = [p.mAr.replace(/^فضة 925 · /, ""), p.mEn.replace(/^Silver 925 · /, "")];
  const SPEC = [
    [["الخامة", "Metal"], ["فضة عيار 925", "925 sterling silver"]],
    [["الطلاء", "Plating"], [p.plate[0].replace("طلاء ", ""), p.plate[1].replace(" plating", "")]],
    ...(/^لون/.test(detail[0]) ? [] : [[["التفاصيل", "Details"], detail]]),   // "golden colour" already says what the plating says
    [["العلبة", "Box"], ["علبة هدية ويا كيس وكارت، والنقش عليها إذا تريد", "A gift box with a bag and a card, engraved if you like"]],
    [["الأغنية", "Song"], ["رمز QR جوه العلبة، يفتح الأغنية اللي تختارها", "A QR code inside the box that opens the song you choose"]],
    [["التجهيز", "Ready in"], ["يوم أو يومين بعد العربون", "One or two days after the deposit"]],
    [["التوصيل", "Delivery"], ["مجاني لكل المحافظات", "Free to every governorate"]],
    [["الدفع", "Payment"], [`عربون ${fmt(Q.bag.DEPOSIT)} د.ع، والباقي عند الاستلام`, `A ${fmt(Q.bag.DEPOSIT)} IQD deposit, the rest on delivery`]],
  ];
  $("#pSpec").replaceChildren(...SPEC.map(([h, d]) => el("tr", {}, [tr(el("th", { scope: "row" }), ...h), tr(el("td"), ...d)])));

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
