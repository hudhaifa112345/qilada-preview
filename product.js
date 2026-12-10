/* ============================================================
   QILADA — the piece page (phase 4)
   product.html?p=<key>. Runs from site.js through window.qiladaPage, before the language is applied.
   1 the piece: pictures (swipe on a phone), price, what it includes, engraving and song, add / order / save
   2 the order: who receives it, the engraving and the song, how the deposit is sent, a live summary
   3 "complete the order": the fields are checked here, then an invoice is drawn on the page.
     Nothing is sent anywhere and nothing personal is stored: the visitor sends the invoice to us on WhatsApp themselves.
   Every node is built with createElement/textContent: a name or an address can never inject markup.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, ico, T, fmt } = Q;
  const reduce = Q.reduce;
  const WA = "9647749900735", DEPOSIT = 10000, MAXQ = 5;
  $("#hdr").classList.add("is-on-dark");

  const key = new URLSearchParams(location.search).get("p");
  const p = Q.PRODUCTS.find((x) => x.k === key);
  const tr = (n, ar, en) => { n.dataset.ar = ar; n.dataset.en = en; n.textContent = T(ar, en); return n; };

  /* ---------- an unknown piece: say so, and show the way to the others ---------- */
  if (!p) {
    $("#piece .pwrap").replaceChildren(el("div", { class: "pmissing" }, [
      tr(el("h1", { class: "pinfo__t" }), "ما لكينا هالقطعة", "We could not find this piece"),
      tr(el("p", { class: "pinfo__meta" }), "يمكن الرابط قديم. شوف كل قطعنا من هنا.", "The link may be old. See all our pieces here."),
      el("a", { class: "q-btn", href: "collection.html" }, [tr(el("span"), "شوف كل القطع", "See every piece")])]));
    $("#order").hidden = true;
    renderRelated(null);
    return;
  }

  const cat = Q.CATS.find((c) => c.k === p.cat);
  const nameOf = () => T(p.ar, p.en);
  document.body.dataset.titleAr = `${p.ar} — قلادة`; document.body.dataset.titleEn = `${p.en} — Qilada`;
  document.title = T(document.body.dataset.titleAr, document.body.dataset.titleEn);

  /* ---------- 1. the piece ---------- */
  tr($("#p-title"), p.ar, p.en);
  tr($("#pMeta"), p.mAr, p.mEn);
  tr($("#pDetail"), p.mAr.replace(/^فضة 925 · /, ""), p.mEn.replace(/^Silver 925 · /, ""));
  if (p.note) { const n = $("#pNote"); tr(n, p.note[0], p.note[1]); n.hidden = false; }
  const crumbCat = $("#pCrumbCat");
  crumbCat.href = `collection.html?c=${p.cat}`; tr(crumbCat, cat?.ar || "المجموعات", cat?.en || "Collections");
  tr($("#pCrumbHere"), p.ar, p.en);
  $("#pBack").href = `collection.html?c=${p.cat}`;   // opened from outside: back goes to its collection
  $("#pPrice").replaceChildren(el("b", {}, [fmt(p.price)]), tr(el("span"), "د.ع", "IQD"));
  $("#pAdd").dataset.add = p.k;
  const wish = $("#pWish"); wish.dataset.k = p.k;

  // the pictures: the piece alone, then worn
  const track = $("#pTrack"), dots = $("#pDots");
  const SHOTS = [{ src: `img/p-${p.k}.webp`, cls: "is-pack", ar: "القطعة", en: "The piece" }, { src: `img/e-${p.k}.webp`, cls: "is-worn", ar: "ملبوسة", en: "Worn" }];
  track.append(...SHOTS.map((s, i) => el("figure", { class: `pgal__slide ${s.cls}` }, [
    el("img", { src: s.src, alt: "", width: "720", height: "900", ...(i ? { loading: "lazy" } : { fetchpriority: "high" }), decoding: "async", draggable: "false" }),
    tr(el("figcaption"), s.ar, s.en)])));
  $$("img", track)[0].setAttribute("data-en-alt", p.en); $$("img", track)[0].alt = p.ar;
  dots.append(...SHOTS.map((_, i) => el("i", { class: i ? "" : "is-on" })));
  Q.hscroll(track);
  track.addEventListener("scroll", () => { const i = Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth * 0.8));
    $$("i", dots).forEach((d, j) => d.classList.toggle("is-on", j === Math.min(i, SHOTS.length - 1))); }, { passive: true });

  // engraving and song: typed once, the same in the piece block and in the order form
  const MAXE = 20;
  const clean = (s, n) => s.replace(/[<>{}\[\]\\`]/g, "").replace(/\s+/g, " ").slice(0, n);
  const pairs = [[$("#pEngrave"), $("#oEngrave")], [$("#pSong"), $("#oSong")]];
  const eCount = $("#pEngraveN");
  const syncCount = () => { eCount.textContent = `${$("#pEngrave").value.length}/${MAXE}`; };
  pairs.forEach(([a, b], i) => [a, b].forEach((x) => x.addEventListener("input", () => {
    const v = clean(x.value, i ? 160 : MAXE); if (x.value !== v) x.value = v;
    (x === a ? b : a).value = v; if (!i) { syncCount(); Q.store.set("q-engrave", v.trim()); document.dispatchEvent(new CustomEvent("qilada:engrave")); }
    renderSummary();
  })));
  const savedName = Q.store.get("q-engrave");
  if (typeof savedName === "string" && savedName) pairs[0].forEach((x) => (x.value = clean(savedName, MAXE)));
  syncCount();

  /* ---------- 2. the order: a live summary ---------- */
  let qty = 1;
  const sItem = $("#sItem"), sRows = $("#sRows");
  const money = (n) => el("span", { class: "q-price" }, [el("b", {}, [fmt(n)]), " " + T("د.ع", "IQD")]);
  const row = (dt, dd, cls = "") => el("div", { class: cls }, [el("dt", {}, [dt]), el("dd", {}, [dd])]);
  function renderSummary() {
    const total = p.price * qty;
    const minus = el("button", { class: "q-icon-btn", type: "button", "aria-label": T("أنقص", "Decrease") }, [ico("i-minus", "q-ico q-ico--s")]);
    const plus = el("button", { class: "q-icon-btn", type: "button", "aria-label": T("زيد", "Increase") }, [ico("i-plus", "q-ico q-ico--s")]);
    minus.disabled = qty <= 1; plus.disabled = qty >= MAXQ;
    minus.addEventListener("click", () => { qty = Math.max(1, qty - 1); renderSummary(); $("#sItem .q-stepper button")?.focus(); });
    plus.addEventListener("click", () => { qty = Math.min(MAXQ, qty + 1); renderSummary(); $$("#sItem .q-stepper button")[1]?.focus(); });
    sItem.replaceChildren(
      el("img", { src: `img/p-${p.k}.webp`, alt: "", width: "720", height: "900" }),
      el("div", {}, [el("h4", {}, [nameOf()]), el("p", {}, [T(p.mAr, p.mEn)]),
        el("div", { class: "psum__qty" }, [T("العدد", "Quantity"),
          el("div", { class: "q-stepper", role: "group", "aria-label": T("العدد", "Quantity") }, [minus, el("output", { "aria-live": "polite" }, [el("span", {}, [String(qty)])]), plus])])]));
    const engrave = $("#oEngrave").value.trim(), song = $("#oSong").value.trim();
    sRows.replaceChildren(
      row(T(`السعر${qty > 1 ? ` (${qty} قطع)` : ""}`, `Price${qty > 1 ? ` (${qty} pieces)` : ""}`), money(total)),
      row(T("النقش على العلبة", "Engraving on the box"), engrave || T("بدون", "None")),
      row(T("أغنية QR", "Song QR code"), song ? T("مشمولة", "Included") : T("بدون", "None")),
      row(T("التوصيل", "Delivery"), T("مجاني", "Free")),
      row(T("المجموع", "Total"), money(total), "is-total"),
      row(T("العربون هسه", "Deposit now"), money(DEPOSIT), "is-now"),
      row(T("الباقي عند الاستلام", "On delivery"), money(Math.max(0, total - DEPOSIT))));
  }
  renderSummary();

  /* ---------- 3. checking the fields, then the invoice ---------- */
  const form = $("#pForm"), inv = $("#pInvoice");
  const digits = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  // an Iraqi mobile: 07xxxxxxxxx (11 digits); +964 / 00964 / 964 in front are understood
  const phoneOf = (s) => { let d = digits(s); if (d.startsWith("00964")) d = d.slice(5); else if (d.startsWith("964")) d = d.slice(3); if (d.length === 10 && d[0] === "7") d = "0" + d; return /^07[3-9]\d{8}$/.test(d) ? d : ""; };
  const pretty = (d) => `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  const CHECKS = [
    ["#oName", (v) => v.length >= 2, ["اكتب الاسم الكامل", "Write the full name"]],
    ["#oPhone", (v) => !!phoneOf(v), ["اكتب رقم عراقي صحيح، مثل 0770 123 4567", "Write a valid Iraqi number, like 0770 123 4567"]],
    ["#oGov", (v) => !!v, ["اختار المحافظة", "Choose the governorate"]],
    ["#oAddr", (v) => v.length >= 3, ["اكتب العنوان: المنطقة والشارع", "Write the address: area and street"]],
    ["#oNear", (v) => v.length >= 2, ["اكتب أقرب نقطة دالة حتى يوصلك المندوب بسهولة", "Write a landmark so the courier finds you easily"]],
  ];
  const setErr = (n, errId, msg) => { n.setAttribute("aria-invalid", msg ? "true" : "false"); if (msg) n.setAttribute("aria-describedby", errId); else n.removeAttribute("aria-describedby"); $("#" + errId).textContent = msg || ""; };
  function check(sel, test, msg) { const n = $(sel), ok = test(n.value.trim()); setErr(n, n.id + "-e", ok ? "" : T(...msg)); return ok; }
  CHECKS.forEach(([sel, test, msg]) => $(sel).addEventListener("blur", () => { if ($(sel).value.trim() || $(sel).getAttribute("aria-invalid") === "true") check(sel, test, msg); }));
  CHECKS.forEach(([sel, test, msg]) => $(sel).addEventListener("input", () => { if ($(sel).getAttribute("aria-invalid") === "true") check(sel, test, msg); }));
  $("#oGov").addEventListener("change", () => check(...CHECKS[2]));
  const pays = $(".pays"), payErr = $("#oPay-e");
  const payChosen = () => form.querySelector('input[name="pay"]:checked');
  pays.addEventListener("change", () => { pays.removeAttribute("aria-invalid"); payErr.textContent = ""; });
  const PAYNAME = { mastercard: ["ماستر كارد", "Mastercard"], zaincash: ["زين كاش", "Zain Cash"], asiahawala: ["آسيا حوالة", "Asia Hawala"], athir: ["أثير", "Athir"] };

  let order = null;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = CHECKS.filter(([sel, test, msg]) => !check(sel, test, msg)).map(([sel]) => $(sel));
    if (!payChosen()) { pays.setAttribute("aria-invalid", "true"); payErr.textContent = T("اختار طريقة تحويل العربون", "Choose how you will send the deposit"); bad.push(form.querySelector('input[name="pay"]')); }
    if (bad.length) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: "center", behavior: reduce.matches ? "auto" : "smooth" });
      Q.say(T("كمّل المعلومات المؤشرة بالأحمر", "Complete the details marked in red")); return; }
    const now = new Date(), pad = (n) => String(n).padStart(2, "0");
    order = {
      no: `QL-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${String(Math.floor(1000 + Math.random() * 9000))}`,
      date: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
      name: $("#oName").value.trim(), phone: phoneOf($("#oPhone").value), gov: $("#oGov").value,
      govEn: $("#oGov").selectedOptions[0]?.dataset.en || $("#oGov").value,
      addr: $("#oAddr").value.trim(), near: $("#oNear").value.trim(),
      engrave: $("#oEngrave").value.trim(), song: $("#oSong").value.trim(), pay: payChosen().value, qty,
    };
    renderInvoice(true);
  });

  function waText(o) {
    const total = p.price * o.qty;
    return [
      "طلب جديد من موقع قلادة", `رقم الطلب: ${o.no}`, "",
      `القطعة: ${p.ar}${o.qty > 1 ? ` × ${o.qty}` : ""}`, `السعر: ${fmt(total)} د.ع`,
      `النقش على العلبة: ${o.engrave || "بدون"}`, `الأغنية: ${o.song || "بدون"}`, "",
      `الاسم: ${o.name}`, `الرقم: ${o.phone}`, `المحافظة: ${o.gov}`, `العنوان: ${o.addr}`, `أقرب نقطة دالة: ${o.near}`, "",
      `طريقة تحويل العربون: ${PAYNAME[o.pay][0]}`, `العربون: ${fmt(DEPOSIT)} د.ع`, `الباقي عند الاستلام: ${fmt(Math.max(0, total - DEPOSIT))} د.ع`, "التوصيل: مجاني",
    ].join("\n");
  }
  function renderInvoice(arrive) {
    if (!order) return;
    const o = order, total = p.price * o.qty, pay = T(...PAYNAME[o.pay]);
    const dl = (rows) => el("dl", {}, rows.map(([a, b, cls]) => row(a, b, cls || "")));
    const sec = (h, rows) => el("div", { class: "inv__sec" }, [el("h3", {}, [h]), dl(rows)]);
    const logo = el("img", { src: $(".q-header__logo .logo-dark").getAttribute("src"), alt: T("قلادة", "Qilada"), width: "160", height: "40" });
    const wa = el("a", { class: "q-btn q-btn--block", href: `https://wa.me/${WA}?text=${encodeURIComponent(waText(o))}`, target: "_blank", rel: "noopener noreferrer" },
      [ico("i-whatsapp", "q-ico q-ico--s"), el("span", {}, [T("أرسل الطلب بالواتساب", "Send the order on WhatsApp")])]);
    const print = el("button", { type: "button" }, [ico("i-print", "q-ico q-ico--s"), el("span", {}, [T("اطبع الفاتورة", "Print")])]);
    const edit = el("button", { type: "button" }, [ico("i-edit", "q-ico q-ico--s"), el("span", {}, [T("عدّل", "Edit")])]);
    print.addEventListener("click", () => window.print());
    edit.addEventListener("click", () => { inv.hidden = true; form.hidden = false; order = null; $("#oName").focus({ preventScroll: true });
      $("#order").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" }); });
    inv.replaceChildren(el("article", { class: "inv", "aria-labelledby": "invT" }, [
      el("header", { class: "inv__head" }, [logo,
        el("p", { class: "inv__done" }, [ico("i-check", "q-ico q-ico--s"), T("انسجل طلبك", "Your order is ready")]),
        el("h2", { class: "inv__t", id: "invT" }, [T("فاتورة الطلب", "Order invoice")]),
        el("p", { class: "inv__no" }, [T("رقم الطلب ", "Order no. "), el("b", { dir: "ltr" }, [o.no]), T(` · ${o.date}`, ` · ${o.date}`)])]),
      sec(T("القطعة", "The piece"), [
        [`${nameOf()}${o.qty > 1 ? ` × ${o.qty}` : ""}`, money(total)],
        [T("الخامة", "Metal"), T("فضة عيار 925 · طلاء روديوم", "925 silver · rhodium plating")],
        [T("النقش على العلبة", "Engraving on the box"), o.engrave || T("بدون", "None")],
        [T("الأغنية (QR)", "Song (QR code)"), o.song || T("بدون", "None")],
        [T("العلبة والكيس والكارت", "Box, bag and card"), T("مشمولة", "Included")],
        [T("التوصيل", "Delivery"), T("مجاني", "Free")],
        [T("المجموع", "Total"), money(total), "is-total"]]),
      sec(T("المستلم", "Recipient"), [
        [T("الاسم", "Name"), o.name], [T("الرقم", "Phone"), el("span", { dir: "ltr" }, [pretty(o.phone)])],
        [T("المحافظة", "Governorate"), T(o.gov, o.govEn)], [T("العنوان", "Address"), o.addr], [T("أقرب نقطة دالة", "Landmark"), o.near]]),
      el("div", { class: "inv__now" }, [
        el("b", {}, [T(`المطلوب هسه: عربون ${fmt(DEPOSIT)} د.ع`, `Due now: a ${fmt(DEPOSIT)} IQD deposit`)]),
        el("span", {}, [T(`عن طريق ${pay}. والباقي ${fmt(Math.max(0, total - DEPOSIT))} د.ع تدفعه عند الاستلام.`, `By ${pay}. The remaining ${fmt(Math.max(0, total - DEPOSIT))} IQD is paid on delivery.`)])]),
      el("ol", { class: "inv__steps" }, [
        el("li", {}, [T("اضغط «أرسل الطلب بالواتساب»، والطلب يوصلنا جاهز بكل معلوماته.", "Tap “Send the order on WhatsApp”; it reaches us with every detail.")]),
        el("li", {}, [T(`نرسلك معلومات التحويل على ${pay}، وانت ترسلنا صورة التحويل.`, `We send you the ${pay} transfer details; you send us a photo of the transfer.`)]),
        el("li", {}, [T("أول ما يوصل العربون نثبّت طلبك ونبدي بالنقش، ويوصلك خلال يوم أو يومين.", "Once the deposit arrives we confirm and start the engraving; it reaches you within a day or two.")])]),
      el("div", { class: "inv__acts" }, [wa, el("div", { class: "inv__minor" }, [print, edit])])]));
    form.hidden = true; inv.hidden = false;
    if (arrive) {
      const y = inv.getBoundingClientRect().top + scrollY - ($("#hdr").offsetHeight || 80) - 16;
      window.qiladaLenis ? window.qiladaLenis.scrollTo(y, { duration: .8 }) : scrollTo({ top: y, behavior: reduce.matches ? "auto" : "smooth" });
      inv.focus({ preventScroll: true });
      if (!reduce.matches) inv.firstChild.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
  }

  // "order now": down to the form, the name field ready
  $(".pactions__order").addEventListener("click", () => setTimeout(() => (form.hidden ? inv : $("#oName")).focus({ preventScroll: true }), 700));

  /* ---------- more pieces ---------- */
  renderRelated(p);
  function renderRelated(cur) {
    const row = $("#pRel");
    const list = Q.PRODUCTS.filter((x) => !cur || x.k !== cur.k).sort((a, b) => (cur ? (b.cat === cur.cat) - (a.cat === cur.cat) : 0));
    row.replaceChildren(...list.map((x) => Q.card(x)));
    Q.hscroll(row);
  }

  document.addEventListener("qilada:lang", () => {
    document.title = T(document.body.dataset.titleAr, document.body.dataset.titleEn);
    renderSummary(); if (order) renderInvoice(false);
  });
};
