/* ============================================================
   QILADA — contact us + write your question (phase 4). One file for contact.html and message.html.
   Runs from site.js through window.qiladaPage, before the language is applied.
   message.html: the visitor's name and message only; "send" opens WhatsApp with the message ready.
   Nothing typed is stored or sent by the site: it goes only into the WhatsApp link the visitor opens and sends themself.
   Every value is cleaned, capped, and only ever set with textContent / encodeURIComponent.
   ============================================================ */
window.qiladaPage = (Q) => {
  const $ = (s, r = document) => r.querySelector(s);
  const { T } = Q;
  $("#hdr").classList.add("is-on-dark");
  const WA = "9647749900735", MAX = 600;

  /* the snow over the opening (same as the other pages) */
  const bootSnow = () => { const L = window.qiladaLater; if (!L || Q.reduce.matches) return;
    L.later(() => L.loadScript("seasons/seasons.js").then(() => L.loadScript("seasons/winter.js")).catch(() => {})); };
  if (document.readyState === "complete") setTimeout(bootSnow, 150); else addEventListener("load", () => setTimeout(bootSnow, 150));

  /* ================= write your question (message.html) ================= */
  const form = $("#mForm"); if (!form) return;
  const nameIn = $("#mName"), msgIn = $("#mMsg");
  // letters, digits, the usual punctuation and line breaks; no markup, no control characters
  const clean = (s, n) => String(s || "").replace(/[\u0000-\u0009\u000B-\u001F\u007F<>{}\[\]\\`]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").slice(0, n);
  const counter = () => { $("#mMsgN").textContent = `${msgIn.value.length} / ${MAX}`; };
  const mark = (input) => { input.closest(".q-field").classList.add("is-invalid"); input.setAttribute("aria-invalid", "true"); };
  form.addEventListener("input", (e) => { e.target.closest(".q-field")?.classList.remove("is-invalid"); e.target.removeAttribute("aria-invalid"); counter(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const who = clean(nameIn.value, 40).trim(), msg = clean(msgIn.value, MAX).trim(), bad = [];
    if (who.length < 2) bad.push(nameIn);
    if (msg.length < 3) bad.push(msgIn);
    if (bad.length) { bad.forEach(mark); bad[0].focus(); return; }
    const text = [T("مرحباً قلادة،", "Hello Qilada,"), "", msg, "", T("الاسم: ", "Name: ") + who].join("\n");
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
    const w = window.open(url, "_blank");   // ("noopener" here would make open() return null, so the opener is cut by hand)
    if (w) w.opener = null; else location.href = url;   // a blocked new window: open WhatsApp here instead
    Q.say(T("فُتح واتساب ورسالتك جاهزة فيه.", "WhatsApp is open, your message ready in it."));
  });
  counter();
};
