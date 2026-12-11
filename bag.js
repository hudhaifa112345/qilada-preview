/* ============================================================
   QILADA — the bag page (phase 4): bag.html
   Runs from site.js through window.qiladaPage, before the language is applied.
   1 the pieces in the bag: count, remove, and each piece's engraving and song (the same ones typed on its page)
   2 the delivery details, asked for once here: name, phone, governorate, address, nearest landmark
   3 the account, the button, and how the order goes (the deposit is asked for on WhatsApp)
   4 "complete the order": the fields are checked here, then an invoice is drawn; the visitor sends it to us on WhatsApp.
     Q.saveOrder hands it to the dashboard (phase 7). Nothing personal is stored in the browser.
   Every node is built with createElement/textContent: a name or an address can never inject markup.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, ico, T, fmt } = Q;
  const reduce = Q.reduce;
  const WA = Q.WA, DEPOSIT = Q.bag.DEPOSIT;   // for every piece: the order's deposit is DEPOSIT × pieces
  $("#hdr").classList.add("is-on-dark");
  const byK = (k) => Q.PRODUCTS.find((p) => p.k === k);
  const nameOf = (p) => T(p.ar, p.en);
  const money = (n) => el("span", { class: "q-price" }, [el("b", {}, [fmt(n)]), " " + T("د.ع", "IQD")]);
  const row = (dt, dd, cls = "") => el("div", { class: cls }, [el("dt", {}, [dt]), el("dd", {}, [dd])]);
  const clean = (s, n) => s.replace(/[<>{}\[\]\\`]/g, "").replace(/\s+/g, " ").slice(0, n);

  const form = $("#bForm"), inv = $("#bInvoice"), empty = $("#bEmpty"), items = $("#bItems"), sRows = $("#sRows");

  /* ---------- 1. the pieces ---------- */
  function item([k, q]) {
    const p = byK(k), pers = Q.bag.pers(k);
    const minus = el("button", { class: "q-icon-btn", type: "button", "aria-label": T("أنقص", "Decrease") }, [ico("i-minus", "q-ico q-ico--s")]);
    const plus = el("button", { class: "q-icon-btn", type: "button", "aria-label": T("زِد", "Increase") }, [ico("i-plus", "q-ico q-ico--s")]);
    minus.disabled = q <= 1; plus.disabled = q >= 9;
    minus.addEventListener("click", () => Q.bag.set(k, q - 1));
    plus.addEventListener("click", () => Q.bag.set(k, q + 1));
    const rm = el("button", { class: "bitem__rm", type: "button" }, [T("إزالة", "Remove")]);
    rm.addEventListener("click", () => Q.bag.set(k, 0));
    // the box beside the engraving: the name shows on its lid in silver as it is typed, as on the piece's page
    const lidName = el("span", { class: "ptouch__name" }), plane = el("div", { class: "ptouch__plane" }, [lidName]);
    const boxFig = el("figure", { class: "ptouch__box bitem__box", "aria-hidden": "true" }, [
      el("img", { src: Q.A("img/home/box-sm.webp"), alt: "", width: "700", height: "875", loading: "lazy", decoding: "async", draggable: "false" }), plane]);
    const paintLid = (v) => { const shown = v || T("اسم من تحب", "Their name"); lidName.textContent = shown; lidName.classList.toggle("is-sample", !v);
      lidName.lang = /[\u0600-\u06FF]/.test(shown) ? "ar" : "en"; Q.fitLid(lidName); };
    new ResizeObserver(() => { Q.bendLid(boxFig, plane); paintLid(Q.bag.pers(k).engrave); }).observe(boxFig);
    const field = (id, label, max, val, ph, key, opt) => {
      const inp = el("input", { id, maxlength: String(max), autocomplete: "off", spellcheck: "false", value: val, placeholder: ph });
      inp.addEventListener("input", () => { const v = clean(inp.value, max); if (inp.value !== v) inp.value = v; Q.bag.setPers(k, { [key]: v.trim() }); if (key === "engrave") { paintLid(v.trim()); Q.shine(lidName); } });
      return el("div", { class: "pfield" }, [el("label", { for: id }, [el("span", {}, [label]), ...(opt ? [el("small", {}, [T("اختياري", "Optional")])] : [])]), inp]);
    };
    return el("article", { class: "bitem", "data-k": k }, [
      el("a", { class: "bitem__img", href: Q.link.piece(k) }, [el("img", { src: Q.pack(p), alt: nameOf(p), width: "720", height: "900" })]),
      el("div", { class: "bitem__info" }, [
        el("div", { class: "bitem__top" }, [el("h3", {}, [el("a", { href: Q.link.piece(k) }, [nameOf(p)])]), money(p.price * q)]),
        el("p", { class: "bitem__meta" }, [T(p.mAr, p.mEn)]),
        el("div", { class: "bitem__ctl" }, [el("div", { class: "q-stepper", role: "group", "aria-label": T("العدد", "Quantity") },
          [minus, el("output", { "aria-live": "polite" }, [el("span", {}, [String(q)])]), plus]), rm])]),
      el("div", { class: "bitem__touch" }, [boxFig, el("div", { class: "bitem__fields" }, [
        field(`e-${k}`, T("النقش على العلبة", "Engraving on the box"), 12, pers.engrave, T("اسم أو عبارة", "A name or a phrase"), "engrave", true),
        field(`s-${k}`, T("أغنية بـ QR داخل العلبة", "A song, as a QR code inside the box"), 160, pers.song, T("اسم الأغنية أو رابطها", "Its title or link"), "song", true),
        field(`c-${k}`, T("كلمات بطاقة الإهداء", "The words on the gift card"), 120, pers.card, T("كلمات قصيرة بخطّ اليد", "A few words, by hand"), "card", true)])])]);
  }

  function render() {
    if (order) return;
    const list = Q.bag.list(), n = Q.bag.pieces(), total = Q.bag.total();
    const [nAr, nEn] = Q.countText(n);
    $("#bN").textContent = n ? T(`${nAr} في سلتك`, `${nEn} in your bag`) : "";
    empty.hidden = !!n; form.hidden = !n;
    if (!n) return;
    const focused = document.activeElement?.id;
    items.replaceChildren(...list.map(item));
    if (focused && $("#" + focused)) $("#" + focused).focus();
    sRows.replaceChildren(...account(list, n, total));
    if (firstPaint && !reduce.matches) {   // the first time only: the lines settle in one after another, softly
      firstPaint = false;
      $$(".bacc > *", sRows).forEach((r, i) => r.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
        { duration: 450, delay: 60 + i * 50, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }));
    }
  }
  let firstPaint = true;

  /* the account, said plainly for anyone: each piece and its price (with a small × to take it out), delivery, the total;
     then the total split in two: what you pay now (the deposit, 10,000 for each piece, worked out in front of you)
     and what you pay at the door; a bar shows the split */
  function account(list, n, total) {
    const dep = DEPOSIT * n, rest = Math.max(0, total - dep);
    const line = ([k, q]) => {
      const p = byK(k);
      const x = el("button", { class: "bacc__x", type: "button", "aria-label": T(`إزالة ${p.ar} من السلة`, `Remove ${p.en} from the bag`) }, [ico("i-close", "q-ico")]);
      x.addEventListener("click", () => {
        const r = x.closest(".bacc__line");
        const go = () => { Q.bag.set(k, 0); Q.say(T(`أُزيلت من السلة: ${p.ar}`, `Removed from your bag: ${p.en}`)); };
        if (reduce.matches) return go();
        r.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(12px)" }], { duration: 220, easing: "ease-in", fill: "forwards" }).finished.then(go);
      });
      return el("div", { class: "bacc__line" }, [
        el("img", { src: Q.pack(p), alt: "", width: "720", height: "900", loading: "lazy", decoding: "async" }),
        el("div", { class: "bacc__name" }, [el("b", {}, [nameOf(p)]), el("span", {}, [q > 1 ? T(`${Q.countText(q)[0]} × ${fmt(p.price)}`, `${q} × ${fmt(p.price)}`) : T("قطعة واحدة", "One piece")])]),
        money(p.price * q), x]);
    };
    return [
      el("div", { class: "bacc__lines" }, list.map(line)),
      el("dl", { class: "bacc__rows" }, [row(T("التوصيل", "Delivery"), T("مجاني", "Free")), row(T("المجموع", "Total"), money(total), "is-total")]),
      el("div", { class: "bacc__split" }, [
        el("p", { class: "bacc__split-t" }, [T("كيف يُدفع المجموع؟ على دفعتين:", "How is the total paid? In two parts:")]),
        el("div", { class: "bacc__bar", "aria-hidden": "true" }, [el("i", { style: `inline-size: ${Math.max(4, Math.round(dep / total * 100))}%` })]),
        el("div", { class: "bacc__pay is-now" }, [el("span", { class: "bacc__dot" }),
          el("div", {}, [el("b", {}, [T("الآن: العربون", "Now: the deposit")]),
            el("span", {}, [n > 1 ? T(`${fmt(DEPOSIT)} د.ع لكل قطعة × ${Q.countText(n)[0]}`, `${fmt(DEPOSIT)} IQD a piece × ${n} pieces`) : T(`${fmt(DEPOSIT)} د.ع للقطعة`, `${fmt(DEPOSIT)} IQD for the piece`)])]),
          money(dep)]),
        el("div", { class: "bacc__pay" }, [el("span", { class: "bacc__dot" }),
          el("div", {}, [el("b", {}, [T("عند الاستلام: الباقي", "At the door: the rest")]), el("span", {}, [T("تدفعه للمندوب حين تصلك القطعة", "Paid to the courier when the piece arrives")])]),
          money(rest)])])];
  }
  document.addEventListener("qilada:bag", render);

  /* ---------- 2. checking the fields ---------- */
  const digits = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  // an Iraqi mobile: 07xxxxxxxxx (11 digits); +964 / 00964 / 964 in front are understood
  const phoneOf = (s) => { let d = digits(s); if (d.startsWith("00964")) d = d.slice(5); else if (d.startsWith("964")) d = d.slice(3); if (d.length === 10 && d[0] === "7") d = "0" + d; return /^07[3-9]\d{8}$/.test(d) ? d : ""; };
  const pretty = (d) => `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  const CHECKS = [
    ["#oName", (v) => v.length >= 2, ["اكتب الاسم الكامل", "Write the full name"]],
    ["#oPhone", (v) => !!phoneOf(v), ["اكتب رقماً عراقياً صحيحاً، مثل 0770 123 4567", "Write a valid Iraqi number, like 0770 123 4567"]],
    ["#oGov", (v) => !!v, ["اختر المحافظة", "Choose the governorate"]],
    ["#oAddr", (v) => v.length >= 2, ["اكتب اسم المنطقة", "Write the area"]],
    ["#oNear", (v) => v.length >= 2, ["اكتب أقرب نقطة دالة ليصل إليك المندوب بسهولة", "Write a landmark so the courier finds you easily"]],
  ];
  const setErr = (n, errId, msg) => { n.setAttribute("aria-invalid", msg ? "true" : "false"); if (msg) n.setAttribute("aria-describedby", errId); else n.removeAttribute("aria-describedby"); $("#" + errId).textContent = msg || ""; };
  function check(sel, test, msg) { const n = $(sel), ok = test(n.value.trim()); setErr(n, n.id + "-e", ok ? "" : T(...msg)); return ok; }
  CHECKS.forEach(([sel, test, msg]) => $(sel).addEventListener("blur", () => { if ($(sel).value.trim() || $(sel).getAttribute("aria-invalid") === "true") check(sel, test, msg); }));
  CHECKS.forEach(([sel, test, msg]) => $(sel).addEventListener("input", () => { if ($(sel).getAttribute("aria-invalid") === "true") check(sel, test, msg); }));
  $("#oGov").addEventListener("change", () => check(...CHECKS[2]));

  /* ---------- 3. complete the order → the invoice ---------- */
  let order = null;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = CHECKS.filter(([sel, test, msg]) => !check(sel, test, msg)).map(([sel]) => $(sel));
    if (bad.length) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: "center", behavior: reduce.matches ? "auto" : "smooth" });
      Q.say(T("أكمل المعلومات المشار إليها بالأحمر", "Complete the details marked in red")); return; }
    const now = new Date(), pad = (n) => String(n).padStart(2, "0");
    order = {
      no: `QL-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${String(Math.floor(1000 + Math.random() * 9000))}`,
      date: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
      name: $("#oName").value.trim(), phone: phoneOf($("#oPhone").value), gov: $("#oGov").value,
      govEn: $("#oGov").selectedOptions[0]?.dataset.en || $("#oGov").value,
      addr: $("#oAddr").value.trim(), near: $("#oNear").value.trim(),
      items: Q.bag.list().map(([k, q]) => ({ k, q, price: byK(k).price, ...Q.bag.pers(k) })),
    };
    order.total = order.items.reduce((s, x) => s + x.price * x.q, 0);
    order.deposit = DEPOSIT * order.items.reduce((s, x) => s + x.q, 0);
    Q.saveOrder({ ...order });   // → the dashboard, from phase 7
    renderInvoice(true);
  });

  function waText(o) {
    return [
      "طلب جديد من موقع قلادة", `رقم الطلب: ${o.no}`, "",
      ...o.items.flatMap((x, i) => [`${i + 1}. ${byK(x.k).ar}${x.q > 1 ? ` × ${x.q}` : ""}: ${fmt(x.price * x.q)} د.ع`,
        ...(x.engrave ? [`   النقش على العلبة: ${x.engrave}`] : []), ...(x.song ? [`   الأغنية: ${x.song}`] : []), ...(x.card ? [`   بطاقة الإهداء: ${x.card}`] : [])]), "",
      `الاسم: ${o.name}`, `الرقم: ${o.phone}`, `المحافظة: ${o.gov}`, `المنطقة: ${o.addr}`, `أقرب نقطة دالة: ${o.near}`, "",
      `المجموع: ${fmt(o.total)} د.ع (التوصيل مجاني)`, "",
      `العربون: ${fmt(o.deposit)} د.ع (${fmt(DEPOSIT)} لكل قطعة)، والباقي ${fmt(Math.max(0, o.total - o.deposit))} د.ع عند الاستلام.`,
      "أرجو تثبيت الطلب وإرسال طريقة تحويل العربون.",
    ].join("\n");
  }
  function renderInvoice(arrive) {
    if (!order) return;
    const o = order;
    const dl = (rows) => el("dl", {}, rows.map(([a, b, cls]) => row(a, b, cls || "")));
    const sec = (h, kids) => el("div", { class: "inv__sec" }, [el("h3", {}, [h]), ...kids]);
    const logo = el("img", { src: $(".q-header__logo .logo-dark").getAttribute("src"), alt: T("قلادة", "Qilada"), width: "160", height: "40" });
    const wa = el("a", { class: "q-btn q-btn--block", href: `https://wa.me/${WA}?text=${encodeURIComponent(waText(o))}`, target: "_blank", rel: "noopener noreferrer" },
      [ico("i-whatsapp", "q-ico q-ico--s"), el("span", {}, [T("أرسل الطلب عبر واتساب", "Send the order on WhatsApp")])]);
    wa.addEventListener("click", () => Q.bag.clear());   // sent: the bag starts empty next time
    const print = el("button", { type: "button" }, [ico("i-print", "q-ico q-ico--s"), el("span", {}, [T("اطبع الفاتورة", "Print")])]);
    const edit = el("button", { type: "button" }, [ico("i-edit", "q-ico q-ico--s"), el("span", {}, [T("عدّل", "Edit")])]);
    print.addEventListener("click", () => window.print());
    edit.addEventListener("click", () => { inv.hidden = true; order = null; render(); $("#oName").focus({ preventScroll: true });
      form.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" }); });
    inv.replaceChildren(el("article", { class: "inv", "aria-labelledby": "invT" }, [
      el("header", { class: "inv__head" }, [logo,
        el("p", { class: "inv__done" }, [ico("i-check", "q-ico q-ico--s"), T("طلبك جاهز للإرسال", "Your order is ready to send")]),
        el("h2", { class: "inv__t", id: "invT" }, [T("فاتورة الطلب", "Order invoice")]),
        el("p", { class: "inv__no" }, [T("رقم الطلب ", "Order no. "), el("b", { dir: "ltr" }, [o.no]), ` · ${o.date}`])]),
      sec(T("القطع", "The pieces"), o.items.map((x) => { const p = byK(x.k);
        return el("div", { class: "inv__item" }, [dl([
          [`${nameOf(p)}${x.q > 1 ? ` × ${x.q}` : ""}`, money(x.price * x.q)],
          ...(x.engrave ? [[T("النقش على العلبة", "Engraving"), el("span", { dir: "auto" }, [x.engrave])]] : []),
          ...(x.song ? [[T("الأغنية", "Song"), el("span", { dir: "auto" }, [x.song])]] : []),
          ...(x.card ? [[T("بطاقة الإهداء", "Gift card"), el("span", { dir: "auto" }, [x.card])]] : [])])]); }).concat([dl([
          [T("التوصيل", "Delivery"), T("مجاني", "Free")],
          [T("المجموع", "Total"), money(o.total), "is-total"],
          [T("العربون (الآن)", "Deposit (now)"), money(o.deposit)],
          [T("الباقي عند الاستلام", "At the door"), money(Math.max(0, o.total - o.deposit))]])])),
      sec(T("المستلم", "Recipient"), [dl([
        [T("الاسم", "Name"), o.name], [T("الرقم", "Phone"), el("span", { dir: "ltr" }, [pretty(o.phone)])],
        [T("المحافظة", "Governorate"), T(o.gov, o.govEn)], [T("المنطقة", "Area"), o.addr], [T("أقرب نقطة دالة", "Landmark"), o.near]])]),
      el("div", { class: "inv__now" }, [
        el("b", {}, [T("الخطوة التالية: أرسل الطلب عبر واتساب", "Next: send the order on WhatsApp")]),
        el("span", {}, [T(`يردّ عليك فريق قلادة ويطلب العربون ${fmt(o.deposit)} د.ع (${fmt(DEPOSIT)} لكل قطعة)، والباقي ${fmt(Math.max(0, o.total - o.deposit))} د.ع عند الاستلام.`, `A Qilada team member replies and asks for the ${fmt(o.deposit)} IQD deposit (${fmt(DEPOSIT)} a piece); the remaining ${fmt(Math.max(0, o.total - o.deposit))} IQD is paid on delivery.`)])]),
      el("div", { class: "inv__acts" }, [wa, el("div", { class: "inv__minor" }, [print, edit])])]));
    form.hidden = true; inv.hidden = false;
    if (arrive) {
      const y = inv.getBoundingClientRect().top + scrollY - ($("#hdr").offsetHeight || 80) - 16;
      window.qiladaLenis ? window.qiladaLenis.scrollTo(y, { duration: .6 }) : scrollTo({ top: y, behavior: reduce.matches ? "auto" : "smooth" });
      inv.focus({ preventScroll: true });
      if (!reduce.matches) inv.firstChild.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
  }

  render();
  document.addEventListener("qilada:lang", () => { render(); if (order) renderInvoice(false); });
};
