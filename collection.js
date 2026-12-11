/* ============================================================
   QILADA — the collection page (phase 4)
   Runs from site.js through window.qiladaPage, before the language is applied.
   collection.html?c=<key> opens one collection; no ?c (or an unknown one) shows every piece.
   The tabs, the menu's collection links and the "other collections" cards switch in place (no reload):
   the address follows (back and forward work), the heading, the count and the pieces change together.
   Text is built with createElement/textContent only: names from a future CMS can carry no markup.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T } = Q;
  const reduce = Q.reduce;
  $("#hdr").classList.add("is-on-dark");   // the header keeps its dark dress over the wine band and all the way down

  // every piece, as its own entry in the tabs; its picture is the house bag from the home page
  const ALL = { k: "all", img: "hero-sm", ar: "كل القطع", en: "Every piece",
    lAr: "كل قطعنا، من فضة عيار 925.", lEn: "All our pieces, in 925 silver.",
    iAr: "كل قطعنا من فضة عيار 925، وتصلك كل قطعة في علبتها.", iEn: "All our pieces are 925 silver, and each comes in its box." };
  const LIST = [ALL, ...Q.CATS];
  const byKey = (k) => LIST.find((c) => c.k === k) || ALL;
  const piecesOf = (c) => (c.k === "all" ? Q.PRODUCTS : Q.PRODUCTS.filter((p) => p.cat === c.k));
  const GIFTED = ["deer", "sun", "infinity", "ring", "bird", "butterfly"];   // most gifted first (sample order)
  const SORTS = {
    gifted: (a, b) => GIFTED.indexOf(a.k) - GIFTED.indexOf(b.k),
    new: (a, b) => (b.note?.[1] === "New") - (a.note?.[1] === "New") || GIFTED.indexOf(a.k) - GIFTED.indexOf(b.k),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };

  // a node built after the language was set speaks the page's language too: same data-en contract as site.js
  const tr = (n, ar, en) => { n.dataset.ar = ar; n.dataset.en = en; n.textContent = T(ar, en); return n; };
  function localize(root) {
    $$("[data-en]", root).forEach((n) => { if (n.dataset.ar == null) n.dataset.ar = n.textContent; n.textContent = T(n.dataset.ar, n.dataset.en); });
    $$("[data-en-label]", root).forEach((n) => { if (n.dataset.arLabel == null) n.dataset.arLabel = n.getAttribute("aria-label"); n.setAttribute("aria-label", T(n.dataset.arLabel, n.dataset.enLabel)); });
  }
  const url = (k) => (k === "all" ? "collection.html" : `collection.html?c=${k}`);

  /* ---------- the tabs: built once, each with its count ---------- */
  const tabs = $("#ctabs");
  tabs.append(...LIST.map((c) => { const n = piecesOf(c).length;
    return el("a", { class: "ctab", href: url(c.k), "data-c": c.k }, [el("span", { "data-en": c.en }, [c.ar]),
      n ? el("small", { "aria-hidden": "true" }, [String(n)]) : el("small", { class: "is-soon", "data-en": "Soon" }, ["قريباً"])]); }));

  Q.hscroll(tabs);

  /* ---------- the other collections ---------- */
  const other = $("#c-other");
  Q.hscroll(other);
  function renderOther(cur) {
    other.replaceChildren(...LIST.filter((c) => c.k !== cur.k).map((c) => { const [nAr, nEn] = Q.countText(piecesOf(c).length);
      return el("a", { class: "ocard", href: url(c.k), "data-c": c.k }, [
        el("div", { class: "ocard__media" }, [el("img", { src: `img/home/${c.img}.webp`, alt: c.ar, "data-en-alt": c.en, width: "800", height: "1000", loading: "lazy", decoding: "async" })]),
        el("div", { class: "ocard__row" }, [el("h3", { "data-en": c.en }, [c.ar]), el("span", { class: "ocard__n", "data-en": nEn }, [nAr])])]); }));
  }

  /* ---------- the page for one collection ---------- */
  const title = $("#c-title"), intro = $("#c-intro"), count = $("#c-count"), nLine = $("#c-n"), here = $("#crumbHere"), crumbAll = $("#crumbAll");
  const grid = $("#c-grid"), empty = $("#c-empty"), sortSel = $("#c-sort");
  const cards = Object.fromEntries(Q.PRODUCTS.map((p) => [p.k, Q.card(p)]));
  let cur = null, sort = "gifted";

  function editorial(c) {   // the collection's worn picture, with its line
    return el("figure", { class: "cedit" }, [
      el("img", { src: `img/home/${c.img}.webp`, alt: `مجموعة ${c.ar}، ملبوسة`, "data-en-alt": `The ${c.en} collection, worn`, width: "800", height: "1000", loading: "lazy", decoding: "async" }),
      el("figcaption", {}, [tr(el("q"), c.lAr, c.lEn), tr(el("span"), c.k === "all" ? "قلادة" : `مجموعة ${c.ar}`, c.k === "all" ? "Qilada" : `The ${c.en} collection`)])]);
  }
  function emptyState(c) {
    const others = Q.CATS.filter((x) => x.k !== c.k && piecesOf(x).length);
    return [
      el("figure", { class: "cempty__photo" }, [el("img", { src: `img/home/${c.img}.webp`, alt: `مجموعة ${c.ar}`, "data-en-alt": `The ${c.en} collection`, width: "800", height: "1000", loading: "lazy", decoding: "async" })]),
      el("div", { class: "cempty__text" }, [
        tr(el("h2", { class: "cempty__t" }), `${c.ar} تُضاف قريباً`, `${c.en}, coming soon`),
        tr(el("p"), "تُضاف قطع هذه المجموعة مع اكتمال الموقع. اسألنا عنها عبر واتساب، ونرسل إليك صورها وأسعارها.", "The pieces of this collection arrive with the full site. Ask us about them on WhatsApp, and we will send you their pictures and prices."),
        el("a", { class: "q-btn", href: "https://wa.me/9647749900735", target: "_blank", rel: "noopener noreferrer" }, [Q.ico("i-whatsapp", "q-ico q-ico--s"), tr(el("span"), "اسألنا عبر واتساب", "Ask on WhatsApp")]),
        el("div", { class: "cempty__go" }, others.map((x) => tr(el("a", { href: url(x.k), "data-c": x.k }), `${x.ar}`, `See ${x.en.toLowerCase()}`)))])];
  }

  function show(k, { animate = true, push = false } = {}) {
    const c = byKey(k);
    const same = cur && cur.k === c.k; cur = c;
    const list = piecesOf(c).slice().sort(SORTS[sort]);
    const [nAr, nEn] = Q.countText(list.length);

    tr(title, c.ar, c.en); tr(intro, c.iAr, c.iEn); tr(count, nAr, nEn);
    tr(nLine, list.length ? nAr : "تُضاف قريباً", list.length ? nEn : "Coming soon");
    const mark = (n, on) => (on ? n.setAttribute("aria-current", "page") : n.removeAttribute("aria-current"));
    $$(".ctab", tabs).forEach((a) => mark(a, a.dataset.c === c.k));
    // where you are: Home · Collections · Necklaces (on "every piece", Collections is the last step)
    here.parentElement.hidden = c.k === "all"; mark(crumbAll, c.k === "all");
    if (c.k !== "all") tr(here, c.ar, c.en);
    document.body.dataset.titleAr = `${c.ar} — قلادة`; document.body.dataset.titleEn = `${c.en} — Qilada`;
    document.title = T(document.body.dataset.titleAr, document.body.dataset.titleEn);
    $(".csort").hidden = list.length < 2;

    // the pieces, with the worn picture after the second one (or after the last, in a short collection)
    const nodes = list.map((p) => cards[p.k]);
    if (list.length) { const e = editorial(c), n = list.length;
      e.dataset.two = n % 2 ? "1" : "full";                        // phone, 2 columns
      e.dataset.three = ["full", "2", "1"][n % 3];                 // 3 columns
      nodes.splice(Math.min(2, nodes.length), 0, e); }
    grid.replaceChildren(...nodes); grid.hidden = !list.length;
    empty.replaceChildren(...(list.length ? [] : emptyState(c))); empty.hidden = !!list.length;
    localize(grid); localize(empty);
    Q.syncHearts?.();
    if (!same) { renderOther(c); localize(other); }

    // the chosen tab comes into view on a phone, without moving the page
    const on = $(`.ctab[data-c="${c.k}"]`, tabs);
    if (on && tabs.scrollWidth > tabs.clientWidth) { const a = on.getBoundingClientRect(), b = tabs.getBoundingClientRect();
      tabs.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: animate && !reduce.matches ? "smooth" : "auto" }); }
    if (push) history.replaceState({ c: c.k }, "", url(c.k));   // replace, not push: "back" always returns to the page the visitor came from

    if (animate && !reduce.matches) {
      (list.length ? [...grid.children] : [...empty.children]).forEach((n, i) => n.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
        { duration: 650, delay: 55 * i, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }));
      if (!same) [title, intro].forEach((n, i) => n.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
        { duration: 600, delay: 80 * i, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }));
    }
  }

  // any link to a collection, from the tabs, the menu, the empty state or the other collections: switch in place, then bring the pieces up
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="collection.html"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const k = new URL(a.href, location.href).searchParams.get("c") || "all";
    const inDrawer = a.closest("dialog");
    if (inDrawer) Q.closeDrawer(inDrawer);
    if (k === cur.k) return;
    // another collection opens like a new page: from its beginning (its name, then its pieces), never where the last one was left
    const open = () => { show(k, { push: true }); window.qiladaLenis ? window.qiladaLenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0); };
    inDrawer ? setTimeout(open, 450) : open();
  });
  addEventListener("popstate", () => show(new URLSearchParams(location.search).get("c") || "all"));
  sortSel.addEventListener("change", () => { sort = sortSel.value in SORTS ? sortSel.value : "gifted"; show(cur.k); });

  show(new URLSearchParams(location.search).get("c") || "all", { animate: false });

  /* the winter snow over the opening band, loaded last (same as the home page) */
  const bootSnow = () => { const L = window.qiladaLater; if (!L || reduce.matches) return;
    L.later(() => L.loadScript("seasons/seasons.js").then(() => L.loadScript("seasons/winter.js")).then(() => $$("[data-season-toggle]").forEach((b) => window.QiladaSeasons?.bindToggle(b))).catch(() => {})); };
  if (document.readyState === "complete") setTimeout(bootSnow, 150); else addEventListener("load", () => setTimeout(bootSnow, 150));
  const snow = $(".snow-toggle");
  if (snow) {
    const snowText = () => { snow.dataset.onText = T("أطفئ الثلج", "Turn the snow off"); snow.dataset.offText = T("شغّل الثلج", "Turn the snow on");
      $("[data-season-label]", snow).textContent = snow.getAttribute("aria-pressed") === "false" ? snow.dataset.offText : snow.dataset.onText; };
    document.addEventListener("qilada:lang", snowText); snowText();
  }
  document.addEventListener("qilada:lang", () => { const k = cur.k; cur = null; show(k, { animate: false }); });
};
