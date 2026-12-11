/* ============================================================
   QILADA — site chrome (phase 4)
   What every page shares, lifted from the approved components board:
   header, menu + search + bag + wishlist drawers, toast, language, touch feedback, smooth scroll.
   Load at the end of <body>, after the page markup:  <script src="site.js"></script>
   The page talks to it through window.Qilada (products, el(), card(), say(), openDrawer(), isEn()).
   Every node is built with createElement/textContent: product data from a future CMS can never inject markup.
   ============================================================ */
(() => {
  /* a refresh always opens on the first screen: the browser does not bring back the old scroll position,
     and a section link left in the address (#collections) is dropped on reload */
  try { history.scrollRestoration = "manual"; } catch (e) {}
  const nav = performance.getEntriesByType?.("navigation")[0];
  // coming back (the back button, ours or the browser's): the page opens where the visitor left it, not at the top
  const here = "q-y:" + location.pathname + location.search;
  const kept = (() => { try { return +sessionStorage.getItem(here); } catch { return 0; } })();
  addEventListener("pagehide", () => { try { sessionStorage.setItem(here, String(Math.round(scrollY))); } catch {} });
  if (nav?.type === "back_forward" && kept > 0) {
    const back = () => scrollTo(0, kept);
    back(); addEventListener("load", () => { back(); setTimeout(back, 120); }, { once: true });
  } else if (nav?.type === "reload" || nav?.type === "back_forward" || !location.hash) {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    scrollTo(0, 0); addEventListener("load", () => scrollTo(0, 0), { once: true });
  }
  // "back": to the page the visitor came from, at the place they were; opened from outside, to the link's own page
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-back]"); if (!b) return;
    let ours = false; try { ours = !!document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).href !== location.href; } catch {}
    if (ours && history.length > 1) { e.preventDefault(); history.back(); }
  });
  // in-page links scroll without writing #section into the address, so a later refresh still starts at the top
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || a.getAttribute("href").length < 2) return;
    const t = document.querySelector(a.getAttribute("href")); if (!t) return;
    e.preventDefault();
    // the fixed header's real height (it changes with the screen), so it never covers a section's title
    const go = () => { const off = -((document.querySelector("#hdr")?.offsetHeight || 80) + 8);
      if (window.qiladaLenis) window.qiladaLenis.scrollTo(t, { offset: off }); else t.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" }); };
    a.closest("dialog") ? setTimeout(go, 360) : go();   // from the menu: once the drawer has closed and the page can scroll again
  });
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const tempo = () => (window.QiladaMotion ? QiladaMotion.tempo : 1);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
                  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep it for this visit only */ } } };

  /* ---------- the real site or the design preview ----------
     The real site (Astro, phase 6) puts its data in <script id="q-data">: the catalogue from the database, the WhatsApp number,
     the deposit, the page's language and its routes. The design preview (GitHub Pages) has none, and keeps the sample below
     and its .html files. Every link and picture path goes through these helpers, so the same file serves both. */
  const SERVED = (() => { try { return JSON.parse(document.getElementById("q-data")?.textContent || "null"); } catch { return null; } })();
  const A = (p) => (SERVED ? "/" + p : p);   // an asset: absolute on the real site (its pages sit in folders), relative in the preview
  const LP = SERVED?.lang === "en" ? "/en" : "";
  const link = {
    home: () => (SERVED ? LP || "/" : "home.html"),
    collection: (k) => (SERVED ? `${LP}/collections${k && k !== "all" ? "/" + k : ""}` : k && k !== "all" ? `collection.html?c=${k}` : "collection.html"),
    piece: (k) => (SERVED ? `${LP}/p/${k}` : `product.html?p=${k}`),
    bag: () => (SERVED ? `${LP}/bag` : "bag.html"),
  };
  // which page this is, and the piece or collection it shows ("" on the collection page = every piece)
  const PAGE = SERVED?.page || ({ "": "home", "index.html": "home", "home.html": "home", "collection.html": "collection", "product.html": "product", "bag.html": "bag", "story.html": "story", "contact.html": "contact", "message.html": "message" })[location.pathname.split("/").pop()] || "";
  const PAGE_KEY = SERVED ? SERVED.slug || "" : new URLSearchParams(location.search).get(PAGE === "product" ? "p" : "c") || "";

  /* ---------- sample catalogue (fake until the client sends the real one). Prices 59,000 to 69,000 for now (Huthaifa, 2026-12-11).
     plate: each piece's own plating (not every piece is rhodium); to be confirmed piece by piece with the client ---------- */
  const PRODUCTS = SERVED?.products || [
    { k: "deer", ar: "قلادة الغزال", en: "Deer necklace", mAr: "فضة 925 · لون ذهبي", mEn: "Silver 925 · golden finish", price: 65000, plate: ["طلاء ذهبي", "Gold plating"], cat: "necklaces" },
    { k: "sun", ar: "قلادة شمس اللؤلؤ", en: "Pearl sun necklace", mAr: "فضة 925 · لؤلؤ", mEn: "Silver 925 · pearl", price: 69000, plate: ["طلاء ذهبي", "Gold plating"], cat: "necklaces", note: ["جديد", "New"] },
    { k: "infinity", ar: "قلادة اللانهاية", en: "Infinity necklace", mAr: "فضة 925 · لون ذهبي", mEn: "Silver 925 · golden finish", price: 59000, plate: ["طلاء ذهبي", "Gold plating"], cat: "necklaces" },
    { k: "ring", ar: "خاتم الربيع", en: "Spring ring", mAr: "فضة 925 · حجر أخضر", mEn: "Silver 925 · green stone", price: 69000, plate: ["طلاء روديوم", "Rhodium plating"], cat: "rings", note: ["قطعة أخيرة", "Last piece"] },
    { k: "bird", ar: "قلادة طير الغصن", en: "Branch bird necklace", mAr: "فضة 925 · مينا ملوّنة", mEn: "Silver 925 · enamel", price: 65000, plate: ["طلاء روديوم", "Rhodium plating"], cat: "necklaces" },
    { k: "butterfly", ar: "سوار الفراشة", en: "Butterfly bracelet", mAr: "فضة 925 · زركون", mEn: "Silver 925 · zircon", price: 62000, plate: ["طلاء ذهبي", "Gold plating"], cat: "bracelets" },
  ];
  /* the collections: one list for every page (home strip, collection page, menu). lAr/lEn: the short line; iAr/iEn: the collection page's opening line */
  // 2026-12-11: a collection with no piece yet is shown nowhere (no "soon"): the slider, the chips and the menu show only what can be bought
  const CATS = (SERVED?.cats || [
    { k: "necklaces", img: "cat-necklaces", ar: "قلادات", en: "Necklaces", lAr: "قلوب، وفراشات، وشموس، وأسماء.", lEn: "Hearts, butterflies, suns and names.",
      iAr: "قلادات فضة عيار 925 بأشكال ناعمة، تُلبس كل يوم، وتليق هديةً.", iEn: "925 silver necklaces in soft shapes, to wear every day or to give." },
    { k: "rings", img: "cat-rings", ar: "خواتم", en: "Rings", lAr: "للخطوبة والزواج، أو هديةً لعزيز.", lEn: "For the engagement, the wedding, or a gift.",
      iAr: "خواتم فضة للخطوبة والزواج، أو هديةً لشخصٍ عزيز عليك.", iEn: "Silver rings for the engagement and the wedding, or a gift for someone dear." },
    { k: "earrings", img: "cat-earrings", ar: "أقراط", en: "Earrings", lAr: "صغيرة وخفيفة، تُلبس كل يوم.", lEn: "Small and light, for every day.",
      iAr: "أقراط فضة صغيرة وخفيفة، تُلبس من الصباح حتى المساء.", iEn: "Small, light silver earrings, to wear from morning to night." },
    { k: "bracelets", img: "cat-bracelets", ar: "أساور", en: "Bracelets", lAr: "أساور ناعمة مرصّعة بالزركون.", lEn: "Fine bracelets with zircon.",
      iAr: "أساور فضة ناعمة، يلمع فيها الزركون.", iEn: "Fine silver bracelets, with zircon that catches the light." },
    { k: "gifts", img: "cat-gifts", ar: "هدايا جاهزة", en: "Gift sets", lAr: "قطعة مع علبتها وبطاقتها.", lEn: "A piece, its box and a card.",
      iAr: "قطعة مع علبتها وبطاقتها، جاهزة للإهداء.", iEn: "A piece with its box and a card, ready to give." },
  ]).filter((c) => PRODUCTS.some((p) => p.cat === c.k));
  // how many pieces, said the way people say it; a collection still empty in the sample says "soon", never "0"
  const countText = (n) => (n ? [n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتين" : n <= 10 ? `${n} قطع` : `${n} قطعة`, `${n} piece${n > 1 ? "s" : ""}`] : ["قريباً", "Soon"]);
  const ORDER_URL = link.bag();   // the bag page: the delivery details are asked for there, once, for every piece
  const DEPOSIT = SERVED?.deposit ?? 10000;   // for every piece (Huthaifa, 2026-12-11): 3 pieces = 30,000
  const fmt = (n) => n.toLocaleString("en-US");
  const isEn = () => document.documentElement.lang === "en";
  const T = (ar, en) => (isEn() ? en : ar);
  const byK = (k) => PRODUCTS.find((p) => p.k === k);
  const name = (p) => T(p.ar, p.en);
  // a piece's two photos: from the database on the real site, the sample files in the preview
  const pack = (p) => p?.img || A(`img/p-${p?.k}.webp`), worn = (p) => p?.worn || A(`img/e-${p?.k}.webp`);
  const catImg = (c) => c.src || A(`img/home/${c.img}.webp`);

  const el = (tag, attrs = {}, kids = []) => { const n = document.createElement(tag); for (const [a, v] of Object.entries(attrs)) n.setAttribute(a, v); n.append(...kids); return n; };
  const ico = (id, cls = "q-ico") => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", cls); s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#" + id); s.append(u); return s; };
  const priceNode = (n) => el("span", { class: "q-price" }, [el("b", {}, [fmt(n)]), " " + T("د.ع", "IQD")]);

  /* a product card (phase 3 .q-card): packshot, worn photo on hover/tap, heart, add to bag */
  function card(p, { worn: wornSrc = worn(p), href = link.piece(p.k) } = {}) {
    const kids = [
      el("div", { class: "q-card__media" }, [el("img", { class: "is-pack", src: pack(p), alt: p.ar, "data-en-alt": p.en, loading: "lazy", width: "720", height: "900" }),
                                              el("img", { class: "is-worn", src: wornSrc, alt: `${p.ar} ملبوسة`, "data-en-alt": `${p.en}, worn`, loading: "lazy", width: "720", height: "900" })]),
      el("div", { class: "q-card__body" }, [
        el("h3", { class: "q-card__name" }, [el("a", { href, "data-en": p.en }, [p.ar])]),
        el("p", { class: "q-card__meta", "data-en": p.mEn }, [p.mAr]),
        el("p", { class: "q-price" }, [el("b", {}, [fmt(p.price)]), " ", el("span", { "data-en": "IQD" }, ["د.ع"])]),
        el("button", { class: "q-link q-card__add", type: "button", "data-add": p.k, "data-en": "Add to bag" }, ["أضف للسلة"]),
      ]),
    ];
    if (p.note) kids.unshift(el("span", { class: "q-card__note", "data-en": p.note[1] }, [p.note[0]]));
    const wish = el("button", { class: "q-icon-btn q-wish", type: "button", "data-k": p.k, "aria-pressed": String(wishSet.has(p.k)), "aria-label": "احفظ " + p.ar, "data-en-label": "Save " + p.en }, [ico("i-heart")]);
    return el("article", { class: "q-card", "data-k": p.k }, [...kids, wish]);
  }

  /* ---------- toast ---------- */
  const toast = $("#toast"); let toastT;
  function say(text) { toast.textContent = text; toast.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-on"), 2600 * tempo()); }

  /* ---------- header: a hairline once the page moves under it ---------- */
  const hdr = $("#hdr");
  const onScroll = () => hdr.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- drawers on <dialog>: the browser traps and returns focus ---------- */
  /* while a drawer is open the page under it stands still: a scroll on the menu never moves the page behind it
     (on a phone that also kept the browser bar from folding, which resized the drawer and made it shake) */
  const lockPage = () => document.documentElement.classList.toggle("q-locked", !!document.querySelector("dialog.q-drawer[open]"));
  function openDrawer(id) {
    const d = document.getElementById(id); if (!d || d.open) return;
    d.showModal(); d.scrollLeft = d.scrollTop = 0; window.qiladaLenis?.stop(); lockPage();
    // the browser puts the focus on the first button (the ×) and rings it in a square; the panel itself takes the focus instead,
    // so nothing is ringed on opening. The ring still shows the moment the visitor moves with the keyboard (Tab).
    const panel = $(".q-drawer__panel", d); if (panel) { panel.tabIndex = -1; panel.focus({ preventScroll: true }); }
    d.dispatchEvent(new Event("qilada:open"));
    // slide in on the next frames; a timer backs the frames up (a busy or background tab may hold frames back), and once the
    // slide's time is over the drawer is pinned to its open state (is-settled), so it is never left half-way, cut off at the edge
    let opened = false;
    const go = () => { if (opened || !d.open) return; opened = true; d.classList.add("is-open");
      clearTimeout(d._settle); d._settle = setTimeout(() => { if (d.classList.contains("is-open")) d.classList.add("is-settled"); }, 1600 * tempo()); };
    requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 120);
  }
  function closeDrawer(d) {
    if (!d || !d.open || d.classList.contains("is-closing")) return;
    clearTimeout(d._settle); d.classList.remove("is-open", "is-settled"); d.classList.add("is-closing");
    let fired = false;
    const done = () => { if (fired) return; fired = true; d.classList.remove("is-closing"); d.close(); window.qiladaLenis?.start(); };
    const panel = $(".q-drawer__panel", d);
    panel.addEventListener("transitionend", (e) => { if (e.target === panel) done(); });
    setTimeout(done, 600 * tempo());
  }
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]"); if (o) { openDrawer(o.dataset.open); return; }
    const c = e.target.closest("[data-close], [data-close-link]"); if (c) closeDrawer(c.closest("dialog"));
  });
  // search lives inside the menu: the menu steps aside at once and the next panel takes its place
  document.addEventListener("click", (e) => { const g = e.target.closest("[data-menu-go]"); if (!g) return;
    const m = $("#menu"); clearTimeout(m._settle); m.classList.remove("is-open", "is-closing", "is-settled"); m.close(); openDrawer(g.dataset.menuGo); });
  $$("dialog.q-drawer").forEach((d) => d.addEventListener("cancel", (e) => { e.preventDefault(); closeDrawer(d); }));
  $$("dialog.q-drawer").forEach((d) => d.addEventListener("close", lockPage));

  /* ---------- the bag (kept for the visit and the next one) ---------- */
  const cart = new Map((store.get("q-bag") || []).filter(([k]) => byK(k)));
  const wishSet = new Set((store.get("q-wish") || []).filter((k) => byK(k)));
  const count = $("#bagCount");
  const total = () => [...cart].reduce((s, [k, q]) => s + byK(k).price * q, 0);
  const pieces = () => [...cart.values()].reduce((s, q) => s + q, 0);
  let editing = false;

  function stepper(k, q) {
    const out = el("output", { "aria-live": "polite" }, [el("span", {}, [String(q)])]);
    const b = (d, icon, ar, en) => { const x = el("button", { class: "q-icon-btn", type: "button", "aria-label": T(ar, en) }, [ico(icon, "q-ico q-ico--s")]);
      x.addEventListener("click", () => setQty(k, Math.max(1, (cart.get(k) || 0) + d), d)); return x; };
    // the stepper never takes a piece out: at one piece − is faded and shut; only «شيلها» removes it
    const minus = b(-1, "i-minus", "أنقص", "Decrease"), plus = b(1, "i-plus", "زِد", "Increase");
    if (q <= 1) { minus.disabled = true; minus.title = T("أقلّ عددٍ قطعة واحدة؛ ولإزالتها اختر «إزالة»", "One piece is the least. To take it out, press Remove"); }
    if (q >= 9) plus.disabled = true;
    return el("div", { class: "q-stepper", role: "group", "aria-label": T("العدد", "Quantity") }, [minus, out, plus]);
  }
  function lineItem(k, q) {
    const p = byK(k);
    const rm = el("button", { class: "q-remove", type: "button" }, [T("إزالة", "Remove")]);
    rm.addEventListener("click", () => { rm.closest(".q-line-item").classList.add("is-leaving"); setTimeout(() => setQty(k, 0), 260 * tempo()); });
    return el("div", { class: "q-line-item", "data-k": k }, [
      el("div", { class: "q-card__media" }, [el("img", { class: "is-pack", src: pack(p), alt: name(p) })]),
      el("div", { class: "q-line-info" }, [
        el("div", { class: "q-line-top" }, [el("h3", {}, [name(p)]), priceNode(p.price * q)]),
        el("p", {}, [T(p.mAr, p.mEn)]),
        ...(pers(k).engrave ? [el("p", { class: "q-line-eng" }, [T("النقش: ", "Engraving: "), el("b", { dir: "auto" }, [pers(k).engrave])])] : []),
        el("p", { class: "q-line-qty" }, [T(`العدد: ${q}`, `Quantity: ${q}`)]),
        el("div", { class: "q-line-ctl" }, [stepper(k, q), rm])]),
    ]);
  }
  function emptyState(icon, ar, en) {
    return el("div", { class: "q-empty" }, [ico(icon), el("p", {}, [T(ar, en)]),
      browseLink()]);
  }
  /* "see the pieces" always leads to the collection; on the collection itself it only closes the drawer */
  function browseLink() {
    const a = el("a", { class: "q-btn q-btn--ghost", href: link.collection(), "data-close-link": "" }, [el("span", {}, [T("تصفّح القطع", "See the pieces")])]);
    a.addEventListener("click", (e) => { if (PAGE === "collection" && !PAGE_KEY) e.preventDefault(); });
    return a;
  }
  /* each piece's own touch: the name or phrase engraved on its box, and the song for its QR code.
     Typed on the piece's page or in the bag, kept with the bag on this device only (never sent anywhere by the site) */
  const persAll = (() => { const v = store.get("q-pers"); return v && typeof v === "object" ? v : {}; })();
  const clip = (s, n) => (typeof s === "string" ? s.replace(/[<>{}\[\]\\`]/g, "").replace(/\s+/g, " ").slice(0, n) : "");
  const pers = (k) => ({ engrave: clip(persAll[k]?.engrave, 12), song: clip(persAll[k]?.song, 160), card: clip(persAll[k]?.card, 120), occ: clip(persAll[k]?.occ, 12) });
  function setPers(k, v) { persAll[k] = { ...pers(k), ...v }; store.set("q-pers", persAll); }
  function renderBag() {
    const n = pieces();
    count.textContent = n || ""; $("#bagN").textContent = n ? `(${n})` : ""; const bm = $("#bagMenuN"); if (bm) bm.textContent = n || "";
    const body = $("#bagBody"), foot = $("#bagFoot");
    if (!n) {
      editing = false; body.classList.remove("is-editing");
      body.replaceChildren(emptyState("i-bag", "سلتك فارغة. القطعة التي تحبها تنتظرك في المجموعات.", "Your bag is empty. The piece you love is waiting in the collections."));
      foot.replaceChildren(); foot.hidden = true; return;
    }
    foot.hidden = false; body.classList.toggle("is-editing", editing);
    const edit = el("button", { class: "q-edit", type: "button", "aria-pressed": String(editing) },
      [...(editing ? [ico("i-check", "q-ico q-ico--s")] : []), el("span", {}, [editing ? T("تمّ", "Done") : T("تعديل الطلب", "Edit the order")])]);
    edit.addEventListener("click", () => { editing = !editing; renderBag(); $("#bagBody .q-edit")?.focus(); });
    body.replaceChildren(
      el("div", { class: "q-bag-head" }, [el("span", {}, [isEn() ? `${n} ${n > 1 ? "pieces" : "piece"}` : `${n} ${n > 1 ? "قطع" : "قطعة"}`]), edit]),
      ...[...cart].map(([k, q]) => lineItem(k, q)),
      el("div", { class: "q-bag-sum" }, [
        el("div", { class: "q-row is-muted" }, [el("span", {}, [T("التوصيل", "Delivery")]), el("span", {}, [T("مجاني إلى كل المحافظات", "Free, every governorate")])])]),
      el("p", { class: "q-bag-note" }, [ico("i-gift", "q-ico q-ico--s"), el("span", {}, [T("تُكتب في صفحة السلة: النقش والأغنية لكل قطعة، ومعلومات التوصيل.", "Each piece's engraving and song, and the delivery details, go in on the bag page.")])]));
    foot.replaceChildren(
      el("div", { class: "q-row q-bag-total" }, [el("span", {}, [T("المجموع", "Total")]), priceNode(total())]),
      el("div", { class: "q-row is-muted" }, [el("span", {}, [T(`العربون (${fmt(DEPOSIT)} لكل قطعة)`, `Deposit (${fmt(DEPOSIT)} a piece)`)]), priceNode(DEPOSIT * n)]),
      el("a", { class: "q-btn q-btn--block", href: ORDER_URL }, [el("span", {}, [T("أتمم الطلب", "Complete the order")])]));
    document.dispatchEvent(new Event("qilada:bag"));
  }
  function setQty(k, q, dir = 0) {
    q = Math.max(0, Math.min(9, q));
    if (q) cart.set(k, q); else cart.delete(k);
    store.set("q-bag", [...cart]); renderBag();
    if (dir && q && !reduce.matches) { const s = $(`#bagBody [data-k="${k}"] output span`);
      s?.animate([{ transform: `translateY(${dir * 60}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320 * tempo(), easing: "cubic-bezier(0.16,1,0.3,1)" }); }
  }
  const busy = (btn, ms) => { btn.setAttribute("aria-busy", "true"); return new Promise((r) => setTimeout(() => { btn.removeAttribute("aria-busy"); r(); }, ms * tempo())); };
  const bump = (c) => { c.classList.remove("is-bump"); void c.offsetWidth; c.classList.add("is-bump"); };
  /* add to bag: the bag does not open. The piece itself, on a small cream tile with a gold hairline (like a framed packshot),
     rises out of the button, swings in an arc to the bag icon, shrinks as it goes and sinks into it; a gold ring opens
     around the icon as it lands, the icon gives one soft bump and the count goes up.
     Inside a drawer (wishlist) the icon is under the drawer, so there the bag just bumps. Reduced motion: no flight. */
  function flyToBag(from, k) {
    const to = $("#bagBtn");
    if (reduce.matches || !to || from.closest("dialog")) return Promise.resolve();
    const a = from.getBoundingClientRect(), z = to.getBoundingClientRect();
    if (!z.width) return Promise.resolve();
    const S = 72, x0 = a.left + a.width / 2 - S / 2, y0 = a.top + a.height / 2 - S / 2, x1 = z.left + z.width / 2 - S / 2, y1 = z.top + z.height / 2 - S / 2;
    const tile = el("div", { class: "q-fly", "aria-hidden": "true" }, [el("img", { src: pack(byK(k)), alt: "", width: "720", height: "900" })]);
    document.body.append(tile);
    // a quadratic arc: it rises first, then swings across into the icon (the icon sits at the top, so the arc never leaves the screen)
    const cx = x0 + (x1 - x0) * .15, cy = Math.max(8, y1 + (y0 - y1) * .1);
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const u = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // ease-in-out (cubic) along the path
      const x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      // it opens out of the button (0.4 → 1), holds, then sinks into the icon (→ 0.22)
      const sc = t < .16 ? .4 + .6 * (1 - Math.pow(1 - t / .16, 3)) : 1 - .78 * Math.pow((t - .16) / .84, 1.6);
      const tilt = Math.sin(Math.min(1, t / .85) * Math.PI) * -8;
      return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`, opacity: t < .06 ? t / .06 : t > .92 ? (1 - t) / .08 : 1 };
    });
    const land = () => {
      tile.remove();
      const r = z.width * 1.1, ring = el("span", { class: "q-fly-ring", "aria-hidden": "true",
        style: `left:${z.left + z.width / 2 - r / 2}px;top:${z.top + z.height / 2 - r / 2}px;width:${r}px;height:${r}px` });
      document.body.append(ring);
      ring.animate([{ transform: "scale(.5)", opacity: .9 }, { transform: "scale(1.6)", opacity: 0 }], { duration: 560 * tempo(), easing: "cubic-bezier(0.16, 1, 0.3, 1)" })
        .finished.then(() => ring.remove(), () => ring.remove());
      to.animate([{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], { duration: 420 * tempo(), easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    };
    return tile.animate(frames, { duration: 680 * tempo(), easing: "linear" }).finished.then(land, land);
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-add]"); if (!b || b.getAttribute("aria-busy") === "true") return;
    e.preventDefault();
    const k = b.dataset.add;
    // a piece the dashboard marked sold out stays on show, but does not go into the bag
    if (byK(k)?.soldOut) { say(T(`نفدت هذه القطعة: ${byK(k).ar}`, `This piece has sold out: ${byK(k).en}`)); return; }
    await busy(b, 220);
    await flyToBag(b, k);
    setQty(k, (cart.get(k) || 0) + 1); bump(count);
    say(T(`أُضيفت إلى السلة: ${byK(k).ar}`, `Added to your bag: ${byK(k).en}`));
  });

  /* ---------- wishlist ---------- */
  function syncHearts() { $$(".q-wish[data-k]").forEach((w) => w.setAttribute("aria-pressed", String(wishSet.has(w.dataset.k)))); }
  const WA_NO = SERVED?.wa || "9647749900735";
  function renderWish() {
    const n = wishSet.size;
    $("#wishCount").textContent = n || ""; $("#wishN").textContent = n ? `(${n})` : ""; const wm = $("#wishMenuN"); if (wm) wm.textContent = n || "";
    const body = $("#wishBody"), panel = body.closest(".q-drawer__panel");
    let foot = $("#wishFoot"); if (!foot) { foot = el("div", { class: "q-drawer__foot q-wish-foot", id: "wishFoot" }); panel.append(foot); }
    if (!n) { body.replaceChildren(emptyState("i-heart", "لم تحفظ شيئاً بعد؛ القلب على أي قطعة يحفظها هنا.", "Nothing saved yet. Tap the heart on any piece to keep it here."));
      foot.replaceChildren(); foot.hidden = true; return; }
    body.replaceChildren(...[...wishSet].map((k) => { const p = byK(k), href = link.piece(k);
      // remove: a small quiet ×, kept apart from "add to bag" so it is not pressed by mistake
      const rm = el("button", { class: "q-wish-rm", type: "button", "aria-label": T(`أزل ${p.ar} من المفضلة`, `Remove ${p.en} from your wishlist`) }, [ico("i-close", "q-ico q-ico--s")]);
      rm.addEventListener("click", () => { wishSet.delete(k); store.set("q-wish", [...wishSet]); syncHearts(); renderWish(); say(T("أُزيلت من المفضلة", "Removed from your wishlist")); });
      // the picture and the name open the piece (to see it, or to set its engraving and song)
      return el("div", { class: "q-line-item q-wish-item" }, [
        el("a", { class: "q-card__media q-wish-media", href, tabindex: "-1", "aria-hidden": "true" }, [el("img", { class: "is-pack", src: pack(p), alt: "", width: "720", height: "900", loading: "lazy" })]),
        el("div", { class: "q-line-info" }, [el("div", { class: "q-line-top" }, [el("h3", {}, [el("a", { class: "q-wish-name", href }, [name(p)])]), rm]),
          el("p", {}, [T(p.mAr, p.mEn)]), priceNode(p.price),
          el("button", { class: "q-btn q-btn--ghost q-wish-add", type: "button", "data-add": k }, [el("span", {}, [T("أضف للسلة", "Add to bag")])])])]); }));
    // a quiet word with the team: WhatsApp opens with the saved pieces already named
    const list = [...wishSet].map((k) => "• " + name(byK(k))).join("\n");
    const text = [T("مرحباً قلادة،", "Hello Qilada,"), T(n > 1 ? "أتردّد بين هذه القطع في مفضلتي، وأودّ رأيكم:" : "أودّ رأيكم في هذه القطعة من مفضلتي:", n > 1 ? "I can't decide between these pieces in my wishlist, and would like your advice:" : "I would like your advice on this piece from my wishlist:"), "", list].join("\n");
    foot.hidden = false;
    foot.replaceChildren(el("a", { class: "q-wish-ask", href: `https://wa.me/${WA_NO}?text=${encodeURIComponent(text)}`, target: "_blank", rel: "noopener noreferrer" }, [
      ico("i-whatsapp", "q-ico q-ico--s"),
      el("span", {}, [el("b", {}, [n > 1 ? T("متردّدٌ بين قطعتين؟", "Torn between two pieces?") : T("تودّ رأياً قبل أن تختار؟", "Would you like a second opinion?")]), " ",
        T("استشر فريقنا عبر واتساب", "Ask our team on WhatsApp")]),
      ico("i-arrow", "q-ico q-ico--s q-ico--dir")]));
  }
  document.addEventListener("click", (e) => {
    const w = e.target.closest(".q-wish"); if (!w) return;
    const k = w.dataset.k, on = !wishSet.has(k); on ? wishSet.add(k) : wishSet.delete(k);
    store.set("q-wish", [...wishSet]); syncHearts(); renderWish(); bump($("#wishCount"));
    say(on ? T("حُفظت في المفضلة", "Saved to your wishlist") : T("أُزيلت من المفضلة", "Removed from your wishlist"));
  });

  /* ---------- the menu: the collections open in place under one name; each shows how many pieces it holds; the page you are on is marked ---------- */
  const acc = $("[data-menu-acc]"), sub = $("#menuCats");
  function setAcc(open) { if (!acc) return; acc.setAttribute("aria-expanded", String(open)); sub.classList.toggle("is-open", open); }
  acc?.addEventListener("click", () => setAcc(acc.getAttribute("aria-expanded") !== "true"));
  // the five small pictures load once the menu opens (not with every page), so they are there before the collections unfold
  $("#menu")?.addEventListener("qilada:open", () => $$("#menuCats img[loading=lazy]").forEach((i) => { i.loading = "eager"; }), { once: true });
  function menuCounts() {
    $$("[data-cat-count]").forEach((n) => { const c = PRODUCTS.filter((p) => p.cat === n.dataset.catCount).length;
      n.textContent = countText(c)[isEn() ? 1 : 0]; const li = n.closest("li"); if (li) li.hidden = !c; });
  }
  (() => {
    const page = location.pathname.split("/").pop() || "index.html", c = PAGE_KEY || "all";
    const trim = (x) => x.replace(/\/$/, "") || "/";
    $$("#menu a[href]").forEach((a) => {
      const u = new URL(a.getAttribute("href"), location.href);
      if (u.hash) return;
      if (SERVED) { if (trim(u.pathname) !== trim(location.pathname)) return; }   // the real site: the path names the collection
      else {
        if ((u.pathname.split("/").pop() || "index.html") !== page) return;
        if (a.dataset.menuCat && a.dataset.menuCat !== c) return;
      }
      a.setAttribute("aria-current", "page");
    });
    if (PAGE === "collection") setAcc(true);   // on the collection page the collections stand open
  })();
  menuCounts();

  /* ---------- touch: show on a tap what the mouse shows on hover ---------- */
  const coarse = matchMedia("(hover: none), (pointer: coarse)");
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const b = e.target.closest(".q-btn, .q-link, .q-icon-btn, .q-edit, .q-menu-cats a, .q-menu-list a, .q-menu-list button, .q-menu-search, [data-press]"); if (!b) return;
    b.classList.add("is-pressed");
    const off = () => setTimeout(() => b.classList.remove("is-pressed"), 380 * tempo());
    addEventListener("pointerup", off, { once: true }); addEventListener("pointercancel", off, { once: true });
  }, { passive: true });
  // a tap on a piece opens its page straight away; while the finger rests on it, the worn picture shows (no "first tap previews" step)
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const c = e.target.closest(".q-card"); if (!c || e.target.closest("button")) return;
    c.classList.add("is-touched");
    const off = () => setTimeout(() => c.classList.remove("is-touched"), 260 * tempo());
    addEventListener("pointerup", off, { once: true }); addEventListener("pointercancel", off, { once: true });
  }, { passive: true });
  // the whole card is one link: a tap anywhere on it (picture included) opens the piece
  document.addEventListener("click", (e) => {
    const c = e.target.closest(".q-card"); if (!c || e.defaultPrevented || e.target.closest("a, button")) return;
    const a = c.querySelector(".q-card__name a"); if (a && a.getAttribute("href") !== "#") location.href = a.href;
  });

  /* ---------- search: normalised Arabic (أ إ آ → ا، ة → ه، ى → ي، no "ال"), English too ---------- */
  const CAT = { necklaces: ["قلادات", "necklace"], rings: ["خواتم", "ring"], bracelets: ["أساور", "bracelet"], earrings: ["أقراط", "earring"] };
  const TAGS = { bird: "طير عصفور غصن bird branch enamel", ring: "ربيع اخضر زمرد spring green", infinity: "لانهايه حب infinity love", deer: "غزال غزالتي deer gazelle ghazal",
    sun: "شمس لولو لؤلؤ sun pearl", butterfly: "فراشه زركون butterfly zircon" };
  const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[ً-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").trim();
  const hay = Object.fromEntries(PRODUCTS.map((p) => [p.k, norm([p.ar, p.en, p.mAr, p.mEn, ...(CAT[p.cat] || []), p.tags || TAGS[p.k] || "", "فضه silver"].join(" ")).replace(/(^|\s)ال/g, "$1")]));
  const qIn = $("#q"), qRes = $("#qResults"), qCount = $("#qCount");
  function runSearch() {
    const raw = qIn.value.trim(), terms = norm(raw).split(/\s+/).filter(Boolean).map((w) => w.replace(/^ال/, ""));
    const hits = terms.length ? PRODUCTS.filter((p) => terms.every((w) => hay[p.k].includes(w))) : PRODUCTS;
    qRes.replaceChildren(...hits.map((p) => el("article", { class: "q-hit" }, [
      el("div", { class: "q-card__media" }, [el("img", { class: "is-pack", src: pack(p), alt: "" })]),
      el("div", {}, [el("h3", {}, [name(p)]), el("p", {}, [T(p.mAr, p.mEn)])]),
      el("div", {}, [priceNode(p.price), el("button", { class: "q-link q-card__add", type: "button", "data-add": p.k }, [T("أضف للسلة", "Add to bag")])])])));
    if (!terms.length) qCount.textContent = T("كل القطع", "Every piece");
    else if (hits.length) qCount.textContent = isEn() ? `${hits.length} piece${hits.length > 1 ? "s" : ""} for “${raw}”` : `${hits.length} ${hits.length > 2 && hits.length < 11 ? "قطع" : "قطعة"} لـ «${raw}»`;
    else qCount.textContent = T(`لم نجد شيئاً لـ «${raw}». جرّب: قلادة، خاتم، أو لؤلؤ.`, `Nothing for “${raw}”. Try necklace, ring or pearl.`);
    if (!reduce.matches) [...qRes.children].forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
      { duration: 320 * tempo(), delay: i * 35 * tempo(), easing: "cubic-bezier(0.16,1,0.3,1)", fill: "backwards" }));
  }
  let qT; qIn.addEventListener("input", () => { clearTimeout(qT); qT = setTimeout(runSearch, 120); });
  $$("[data-q]").forEach((b) => b.addEventListener("click", () => { qIn.value = isEn() ? b.dataset.en : b.dataset.q; runSearch(); qIn.focus(); }));
  $("#search").addEventListener("qilada:open", () => { runSearch(); setTimeout(() => qIn.focus(), 60); });
  addEventListener("keydown", (e) => { if (e.key === "/" && !e.target.closest("input, textarea, select, [contenteditable]")) { e.preventDefault(); openDrawer("search"); } });

  /* ---------- header: links hide behind ☰ if they would come within 40px of the logo ---------- */
  function fitNav() {
    const nav = $("nav", hdr); if (!nav) return; hdr.classList.remove("is-compact");
    if (getComputedStyle(nav).display === "none") return;
    const logo = $(".q-header__logo", hdr).getBoundingClientRect(), n = nav.getBoundingClientRect();
    if (getComputedStyle(hdr).direction === "rtl" ? n.left < logo.right + 40 : n.right > logo.left - 40) hdr.classList.add("is-compact");
  }

  /* ---------- language: the copy lives in data-en; the choice is remembered ---------- */
  const lang = $(".q-lang"), mark = $("i", lang);
  function placeMark() { const b = $("[aria-pressed=true]", lang), r = b.getBoundingClientRect(), l = lang.getBoundingClientRect(); if (!l.width) return;
    mark.style.inlineSize = r.width + "px"; mark.style.transform = `translateX(${r.left - l.left - 3}px)`; }
  function setLang(l, remember = true) {
    const h = document.documentElement; h.lang = l; h.dir = l === "en" ? "ltr" : "rtl"; h.dataset.view = l;
    $$("[data-en]").forEach((n) => { if (n.dataset.ar == null) n.dataset.ar = n.textContent; n.textContent = l === "en" ? n.dataset.en : n.dataset.ar; });
    $$("[data-en-label]").forEach((n) => { if (n.dataset.arLabel == null) n.dataset.arLabel = n.getAttribute("aria-label"); n.setAttribute("aria-label", l === "en" ? n.dataset.enLabel : n.dataset.arLabel); });
    $$("[data-en-placeholder]").forEach((n) => { if (n.dataset.arPh == null) n.dataset.arPh = n.placeholder; n.placeholder = l === "en" ? n.dataset.enPlaceholder : n.dataset.arPh; });
    $$("[data-en-alt]").forEach((n) => { if (n.dataset.arAlt == null) n.dataset.arAlt = n.alt; n.alt = l === "en" ? n.dataset.enAlt : n.dataset.arAlt; });
    if (document.body.dataset.titleEn) { document.body.dataset.titleAr ??= document.title; document.title = l === "en" ? document.body.dataset.titleEn : document.body.dataset.titleAr; }
    $$("button", lang).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    if (remember) store.set("q-lang", l);
    renderBag(); renderWish(); menuCounts(); if ($("#search").open) runSearch();
    document.dispatchEvent(new CustomEvent("qilada:lang", { detail: l }));
    requestAnimationFrame(() => { placeMark(); fitNav(); });
  }
  const phone = matchMedia("(max-width: 599px)");
  function placeLang() { (phone.matches ? $("#langMenu") : $("#langTop")).append(lang); requestAnimationFrame(placeMark); }
  phone.addEventListener("change", placeLang); placeLang();
  $("#menu").addEventListener("qilada:open", () => requestAnimationFrame(() => requestAnimationFrame(placeMark)));
  lang.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]"); if (!b) return;
    // the real site: each language has its own address (/ and /en/), so the other language is the same page at its own address
    // (read from the address now, not at load: the collection page changes its address in place)
    if (SERVED) {
      if (b.dataset.lang === SERVED.lang) return;
      const path = location.pathname, to = b.dataset.lang === "en" ? "/en" + (path === "/" ? "/" : path) : path.replace(/^\/en(?=\/|$)/, "") || "/";
      store.set("q-lang", b.dataset.lang); location.href = to + location.search + location.hash; return;
    }
    setLang(b.dataset.lang);
  });
  addEventListener("resize", () => { placeMark(); fitNav(); });
  document.fonts.ready.then(() => { placeMark(); fitNav(); });

  /* ---------- smooth scroll ---------- */
  // Lenis is loaded only after the page is up (and never on touch screens, where it does nothing): the first paint waits for no one
  function startLenis() {
    if (!window.Lenis || reduce.matches || window.qiladaLenis) return;
    window.qiladaLenis = new Lenis({ autoRaf: true, lerp: 0.1, wheelMultiplier: 1, stopInertiaOnNavigate: true });
    window.qiladaLenis.on("scroll", onScroll);   // the header follows the smooth scroll too
  }
  const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 600));
  // a page's relative path (seasons/…) resolves through A(), so it works from any folder of the real site
  const loadScript = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = /^(https?:|\/)/.test(src) ? src : A(src); s.async = true; s.onload = ok; s.onerror = no; document.head.append(s); });
  function bootLenis() {
    if (window.Lenis) return startLenis();
    if (reduce.matches || coarse.matches) return;
    later(() => loadScript(document.body.dataset.lenisSrc || A("vendor/lenis.min.js")).then(startLenis, () => {}));
  }
  if (document.readyState === "complete") bootLenis(); else addEventListener("load", bootLenis);
  window.qiladaLater = { later, loadScript };

  /* ---------- a sideways row (tabs, cards): it moves sideways only, from anywhere on it, pictures included ----------
     finger: the browser's own swipe (pictures are never dragged out); trackpad: a sideways swipe moves the row, up/down keeps scrolling the page;
     mouse: drag it like a finger, and a drag never opens the card under it */
  function hscroll(row) {
    if (!row || row.dataset.hscroll) return; row.dataset.hscroll = "1";
    const noDrag = () => row.querySelectorAll("img, a").forEach((n) => n.setAttribute("draggable", "false"));
    noDrag(); new MutationObserver(noDrag).observe(row, { childList: true, subtree: true });
    row.addEventListener("dragstart", (e) => e.preventDefault());
    row.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || row.scrollWidth <= row.clientWidth) return;
      e.preventDefault(); e.stopPropagation(); row.scrollLeft += e.deltaX;
    }, { passive: false, capture: true });
    let d = null;
    row.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button || row.scrollWidth <= row.clientWidth) return; d = { x: e.clientX, s: row.scrollLeft, moved: false }; });
    addEventListener("pointermove", (e) => { if (!d) return; const dx = e.clientX - d.x;
      if (Math.abs(dx) > 5) { d.moved = true; row.classList.add("is-dragging"); } if (d.moved) row.scrollLeft = d.s - dx; });
    addEventListener("pointerup", () => { if (!d) return; const moved = d.moved; d = null; row.classList.remove("is-dragging");
      if (moved) row.addEventListener("click", (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, { capture: true, once: true }); });
    if ("hnav" in row.dataset) hnav(row);
  }
  // arrows + progress bar under a sideways row, so it is plain there is more and how to get to it
  function hnav(row) {
    const btn = (dir, ar, en) => el("button", { class: "slider__btn", type: "button", "aria-label": ar, "data-en-label": en, "aria-controls": row.id },
      [ico("i-chevron", "q-ico q-ico--s" + (dir > 0 ? " is-next" : ""))]);
    const prev = btn(-1, "السابق", "Previous"), next = btn(1, "التالي", "Next"), fill = el("i", {});
    const ui = el("div", { class: "slider__ui" }, [prev, el("div", { class: "slider__bar", "aria-hidden": "true" }, [fill]), next]);
    row.after(ui);
    const rtl = () => getComputedStyle(row).direction === "rtl";
    const step = () => { const c = row.firstElementChild; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 16) : row.clientWidth * .8; };
    const sync = () => {
      const max = row.scrollWidth - row.clientWidth, pos = Math.abs(row.scrollLeft), p = max > 0 ? pos / max : 1;
      ui.hidden = max <= 2;
      fill.style.transform = `scaleX(${Math.max(.1, Math.min(1, row.clientWidth / row.scrollWidth + p * (1 - row.clientWidth / row.scrollWidth)))})`;
      prev.disabled = pos <= 2; next.disabled = pos >= max - 2;
    };
    const go = (dir) => row.scrollBy({ left: dir * (rtl() ? -1 : 1) * step(), behavior: reduce.matches ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1)); next.addEventListener("click", () => go(1));
    row.addEventListener("scroll", sync, { passive: true });
    new ResizeObserver(sync).observe(row); new MutationObserver(() => requestAnimationFrame(sync)).observe(row, { childList: true });
    document.addEventListener("qilada:lang", () => requestAnimationFrame(sync));
    sync();
  }

  /* ---------- the real box photo (img/home/box*.webp, 1100 x 1375): a flat 400 x 400 plane bent onto its lid ----------
     The lid's top face, corner by corner (far-left, far-right, near-right, near-left), in the photo's own pixels.
     square -> quad is a projective map, written as a CSS matrix3d, so the name follows the lid's turn and its depth.
     The photo must be drawn at its full width (it may be cropped at the bottom, never at the sides or the top). */
  const LID = [395, 128, 985, 268, 830, 700, 212, 528], LID_P = 400;
  function bendLid(photo, plane) {
    const k = photo.clientWidth / 1100; if (!k) return;
    const [x0, y0, x1, y1, x2, y2, x3, y3] = LID.map((v) => v * k), P = LID_P;
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
    const m = [(x1 - x0 + g * x1) / P, (y1 - y0 + g * y1) / P, 0, g / P, (x3 - x0 + h * x3) / P, (y3 - y0 + h * y3) / P, 0, h / P, 0, 0, 1, 0, x0, y0, 0, 1];
    plane.style.transform = `matrix3d(${m.map((v) => +v.toFixed(8)).join(",")})`;
    plane.classList.add("is-set");
  }
  // one print size for every name, like the printer's stamp; only a name too long for the lid is set smaller
  const LID_SIZE = { ar: 112, en: 104 };
  function fitLid(name) {
    const size = LID_SIZE[name.lang] || LID_SIZE.ar;
    name.style.setProperty("--fs", `${size}px`);
    const w = name.scrollWidth - 2 * parseFloat(getComputedStyle(name).paddingLeft);   // the letters alone, not the padding around them
    if (w > LID_P * 0.86) name.style.setProperty("--fs", `${Math.floor(size * LID_P * 0.86 / w)}px`);
  }

  /* ---------- orders → the dashboard ----------
     Huthaifa (2026-12-11): the customer's details may leave the page only to Qilada's own dashboard (and the WhatsApp message the customer sends).
     The dashboard and its database come in phases 5, 7 and 8; until then this does nothing, and nothing personal is stored in the browser.
     Phase 7: POST the order to the server here (HTTPS, validated again on the server, rate-limited). */
  function saveOrder(order) { return Promise.resolve({ saved: false, order }); }

  // the bag page reads and changes the same bag the drawer shows
  const bag = { list: () => [...cart], add: (k) => setQty(k, (cart.get(k) || 0) + 1), set: (k, q) => setQty(k, q), has: (k) => cart.has(k),
    total, pieces, deposit: () => DEPOSIT * pieces(), pers, setPers, clear: () => { cart.clear(); store.set("q-bag", []); renderBag(); }, DEPOSIT };

  // the silver foil on a lid catches the light once: after the customer stops typing (wait), or at once for a picked name
  function shine(n, wait = 420) {
    clearTimeout(n._shine);
    n._shine = setTimeout(() => { n.classList.remove("is-shine"); void n.offsetWidth; n.classList.add("is-shine"); }, wait);
  }

  window.Qilada = { SERVED, A, link, PAGE, PAGE_KEY, pack, worn, catImg, WA: WA_NO, PRODUCTS, CATS, countText, hscroll, bendLid, fitLid, saveOrder, shine, bag, el, ico, fmt, card, say, openDrawer, closeDrawer, isEn, T, priceNode, syncHearts, setLang, reduce, store };
  // the page builds its own content first (window.qiladaPage, defined before this file), then the language is applied to all of it
  window.qiladaPage?.(window.Qilada);

  const qs = new URLSearchParams(location.search);
  // the real site's address decides the language (the server already wrote the page in it); the preview remembers the choice
  const startLang = SERVED ? SERVED.lang : qs.get("lang") || store.get("q-lang");
  if (startLang === "en") setLang("en", !SERVED && !!qs.get("lang")); else { renderBag(); renderWish(); }
  requestAnimationFrame(() => { placeMark(); fitNav(); });
  if (["search", "bag", "menu", "wishD"].includes(qs.get("open"))) addEventListener("load", () => openDrawer(qs.get("open")));
})();
