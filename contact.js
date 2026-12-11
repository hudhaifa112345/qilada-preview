/* ============================================================
   QILADA — contact us (phase 4)
   Runs from site.js through window.qiladaPage, before the language is applied.
   - the hours: the week on one line, today marked, and "we are answering now" in the opening (Baghdad time)
   - write to us: a short form; the letter beside it is written as you type; "send" opens WhatsApp with the message ready.
     Nothing typed here is stored or sent by the site: it goes only into the WhatsApp link the visitor opens and sends themself.
     Every value is cleaned, capped, and only ever set with textContent / encodeURIComponent.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { el, T } = Q;
  const reduce = Q.reduce;
  $("#hdr").classList.add("is-on-dark");
  const WA = "9647749900735";

  /* ================= the snow over the opening (same as the other pages) ================= */
  const bootSnow = () => { const L = window.qiladaLater; if (!L || reduce.matches) return;
    L.later(() => L.loadScript("seasons/seasons.js").then(() => L.loadScript("seasons/winter.js")).catch(() => {})); };
  if (document.readyState === "complete") setTimeout(bootSnow, 150); else addEventListener("load", () => setTimeout(bootSnow, 150));

  /* ================= the hours. TO CONFIRM WITH AMMAR: every day, 10 in the morning to 10 at night, Baghdad time ================= */
  const HOURS = { from: 10, to: 22 };
  const DAYS = [["السبت", "Sat"], ["الأحد", "Sun"], ["الاثنين", "Mon"], ["الثلاثاء", "Tue"], ["الأربعاء", "Wed"], ["الخميس", "Thu"], ["الجمعة", "Fri"]];
  const baghdad = () => {   // the hour and the weekday in Baghdad, wherever the visitor is
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Baghdad", hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    return { hour: +get("hour"), day: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(get("weekday")) };
  };
  const span = () => T(`${HOURS.from} ص – ${HOURS.to - 12} م`, `${HOURS.from} am – ${HOURS.to - 12} pm`);
  function hours() {
    const now = baghdad(), open = now.hour >= HOURS.from && now.hour < HOURS.to;
    $("#hoursDays").replaceChildren(...DAYS.map(([ar, en], i) => {
      const li = el("li", {}, [el("span", {}, [T(ar, en)]), el("small", {}, [span()])]);
      if (i === now.day) { li.classList.add("is-today"); li.setAttribute("aria-current", "date"); }
      return li;
    }));
    $("#hoursNote").textContent = T(`كلَّ يوم، من العاشرة صباحاً حتى العاشرة مساءً بتوقيت بغداد.`, `Every day, from 10 in the morning to 10 at night, Baghdad time.`);
    const n = $("#nowOpen");
    n.classList.toggle("is-open", open);
    n.replaceChildren(el("i", { "aria-hidden": "true" }), el("span", {}, [open ? T("فريقنا يردّ الآن", "Our team is answering now")
      : T("نعود إليك من العاشرة صباحاً", "We are back at 10 in the morning")]));
  }
  hours(); setInterval(hours, 60000);

  /* ================= write to us ================= */
  const form = $("#cForm"), nameIn = $("#cName"), phoneIn = $("#cPhone"), orderIn = $("#cOrder"), msgIn = $("#cMsg"), MAX = 600;
  const TOPICS = { piece: ["قطعة", "A piece"], engrave: ["نقش أو طلب خاص", "A name or a special request"], order: ["طلب سابق", "An order I placed"], other: ["أمر آخر", "Something else"] };
  // letters, digits, the usual punctuation and line breaks; no markup, no control characters
  const clean = (s, n) => String(s || "").replace(/[\u0000-\u0009\u000B-\u001F\u007F<>{}\[\]\\`]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").slice(0, n);
  const digits = (s) => String(s || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  const phoneOk = (s) => { const d = digits(s).replace(/^964/, "0"); return !d || /^07\d{9}$/.test(d); };
  const topic = () => $('input[name="topic"]:checked', form)?.value || "piece";

  // arriving from a piece's page (contact.html?p=deer): the topic is that piece, and the message starts with its name
  const qp = new URLSearchParams(location.search).get("p"), fromPiece = Q.PRODUCTS.find((p) => p.k === qp);
  // (this runs before site.js applies the language, so the start follows the language the page is about to take, and follows a switch while untouched)
  const startFor = (en) => (fromPiece ? (en ? `About the ${fromPiece.en}: ` : `عن ${fromPiece.ar}: `) : "");
  if (fromPiece) msgIn.value = startFor((new URLSearchParams(location.search).get("lang") || Q.store.get("q-lang")) === "en");
  document.addEventListener("qilada:lang", (e) => { if (fromPiece && msgIn.value === startFor(e.detail !== "en")) msgIn.value = startFor(e.detail === "en"); });

  function letter() {
    const t = topic(), msg = clean(msgIn.value, MAX).trim(), who = clean(nameIn.value, 40).trim();
    $("#lAbout").textContent = T("بخصوص: ", "About: ") + T(...TOPICS[t]) + (t === "order" && orderIn.value.trim() ? ` · ${clean(orderIn.value, 40).trim()}` : "");
    const body = $("#lBody");
    body.textContent = msg || T("تظهر رسالتك هنا، كما ستصلنا.", "Your message appears here, just as it will reach us.");
    body.classList.toggle("is-empty", !msg);
    $("#lFrom").textContent = who;
    $("#cMsgN").textContent = `${msgIn.value.length} / ${MAX}`;
    $("#fOrder").hidden = t !== "order";
  }
  form.addEventListener("input", (e) => { e.target.closest(".q-field")?.classList.remove("is-invalid"); e.target.removeAttribute("aria-invalid"); letter(); });
  form.addEventListener("change", letter);
  // Arabic-Indic digits are written back as 0-9, so the number reads the same way round in the field and in the message
  phoneIn.addEventListener("blur", () => {
    phoneIn.value = phoneIn.value.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    if (!phoneOk(phoneIn.value)) mark(phoneIn);
  });

  function mark(input) { input.closest(".q-field").classList.add("is-invalid"); input.setAttribute("aria-invalid", "true"); }
  function text() {
    const t = topic(), lines = [T("مرحباً قلادة،", "Hello Qilada,"), T("بخصوص: ", "About: ") + T(...TOPICS[t])];
    if (t === "order" && orderIn.value.trim()) lines.push(T("الطلب: ", "Order: ") + clean(orderIn.value, 40).trim());
    lines.push("", clean(msgIn.value, MAX).trim(), "", T("الاسم: ", "Name: ") + clean(nameIn.value, 40).trim());
    const ph = digits(phoneIn.value).replace(/^964/, "0"); if (ph) lines.push(T("الرقم: ", "Number: ") + ph);
    return lines.join("\n");
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = [];
    if (clean(nameIn.value, 40).trim().length < 2) bad.push(nameIn);
    if (!phoneOk(phoneIn.value)) bad.push(phoneIn);
    if (clean(msgIn.value, MAX).trim().length < 3) bad.push(msgIn);
    if (bad.length) { bad.forEach(mark); bad[0].focus(); Q.say(T("بقي شيءٌ صغير قبل الإرسال.", "One small thing before it can go.")); return; }
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text())}`;
    const w = window.open(url, "_blank");   // ("noopener" here would make open() return null, so the opener is cut by hand)
    if (w) w.opener = null; else location.href = url;   // a blocked new window: open WhatsApp here instead
    const card = $(".cletter"); card.classList.remove("is-sent"); void card.offsetWidth; card.classList.add("is-sent");
    Q.say(T("فُتح واتساب ورسالتك جاهزة فيه.", "WhatsApp is open, your message ready in it."));
  });
  document.addEventListener("qilada:lang", () => { hours(); letter(); });
  letter();
};
