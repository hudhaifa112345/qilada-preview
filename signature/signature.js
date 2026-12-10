/* Qilada signature motion (built by tools/build_signature.py from the mark SVG — edit the template, not the output).
   Story, in four beats, about 3.2s, first visit only:
     1. draw   — two swans draw themselves in a fine cream line, facing each other
     2. heart  — their necks fill in: together they are a heart (the identity's "two swans = a heart")
     3. stay   — one swan lets go and fades; the other glides to the centre and becomes the solid Qilada mark
     4. name   — "QILADA" settles under it, then the red curtain lifts
   Page setup:
     <script>try{if(!localStorage.getItem('q-sig-seen'))document.documentElement.classList.add('q-sig-on')}catch(e){}</script>  (in <head>)
     <div class="q-sig" aria-hidden="true"></div>  (first thing in <body>)
     signature.css + signature.js (defer)
   Reduced motion: no drawing or movement; the finished mark and name fade in, hold, fade out.
   Only opacity, transform, filter, fill-opacity and stroke-dashoffset animate. */
(function () {
  const KEY = "q-sig-seen";
  const root = document.documentElement;
  const PARTS = {"neck": "M70.07 878.37C70.61 876.95 68.92 868.12 65.91 856.63C63.88 848.91 62.94 844.06 61.51 834.03C60.82 829.2 60.17 824.96 60.07 824.61C59.53 822.85 58.16 806.33 57.73 796.57C54.03 711.27 86.96 622.41 152.33 541.3C172 516.89 197.11 490.3 226.04 463.27C245.97 444.64 251.45 439.55 253.92 437.37C255.34 436.13 259.76 432.1 263.76 428.41C267.76 424.72 272.54 420.41 274.38 418.82C278.1 415.63 287.24 407.42 292.14 402.88C293.88 401.26 296.91 398.6 298.87 396.98C300.83 395.35 302.71 393.68 303.06 393.26C303.4 392.84 306.97 389.56 310.99 385.97C318.31 379.43 322.67 375.33 337.74 360.86C346.02 352.89 365.42 332.72 368.77 328.59C369.79 327.32 371.63 325.18 372.86 323.83C386.12 309.26 407.23 278.42 416.25 260.42C433.31 226.4 440.96 194.06 440.24 158.97C438.85 91.2 406.7 37.97 353.08 14.67C281.8 -16.32 187.72 3.3 127.31 61.74C80.85 106.69 55.49 172.5 60.87 234.2C64.34 273.95 78.98 311.68 104.12 345.67C112.25 356.65 114.1 356.26 111.14 344.17C108.66 334.02 105.02 316.26 104.22 310.38C96.54 253.76 110.26 199.43 144.34 151.53C149.83 143.81 151.29 142.04 160.18 132.27C213.75 73.46 307.28 62.95 343.91 111.63C363.61 137.8 367.35 178.67 353.83 219.97C346.27 243.05 329.23 272.18 310.93 293.28C309.71 294.69 307.01 297.8 304.94 300.18C295.44 311.12 258.15 348.88 244.22 361.67C240.34 365.23 233.42 371.72 228.84 376.1C224.27 380.47 218.89 385.54 216.9 387.35C214.9 389.17 209.5 394.26 204.89 398.66C194.58 408.49 180.32 421.83 173.18 428.33C170.24 431 164.61 436.26 160.66 440.02C156.72 443.77 149.05 451.07 143.61 456.24C118.16 480.48 92.07 507.31 79.72 521.94C77.89 524.11 75.11 527.4 73.53 529.26C44.92 563.13 24.1 599.45 11.47 637.51C-0.75 674.33 -3.31 710.97 3.81 746.97C11.04 783.51 25.87 819.22 47.01 850.98C57.04 866.06 65.45 877.26 67.72 878.58C68.79 879.21 69.78 879.11 70.07 878.37Z", "wing": "M359.98 999.12C370.22 998.32 388.81 995.68 396.62 993.92C407.37 991.49 406.61 990.1 391.38 984.26C387.35 982.72 382.26 980.62 380.08 979.6C377.89 978.57 373.56 976.61 370.45 975.23C321.28 953.38 277.01 918 252.06 880.61C207.21 813.42 206.05 729.33 248.64 633.53C250.08 630.31 251.96 626.07 252.82 624.11C257.93 612.59 269.43 590.9 277.23 578.07C279.54 574.27 282.97 568.62 284.86 565.51C289.33 558.13 298.85 543.49 301.59 539.77C302.77 538.15 305.28 534.58 307.15 531.81C311.94 524.78 316.67 518.09 322.5 510.16C330.91 498.7 345.01 480.38 351.59 472.37C354.05 469.38 357.18 465.52 358.55 463.79C359.91 462.07 364.33 456.9 368.36 452.31C372.38 447.72 377.16 442.26 378.97 440.17C397.65 418.6 443.37 373.45 463.79 356.42C479.82 343.06 484.25 338.65 482.42 337.95C481.43 337.57 477.09 339.27 472.16 341.97C446.66 355.96 429.53 366.34 414.82 376.71C412.63 378.25 407.17 382.08 402.68 385.21C389.78 394.21 380.1 401.41 371.14 408.66C369.49 409.99 366.27 412.53 363.99 414.31C358.6 418.5 345.16 429.77 341.14 433.48C339.41 435.07 336.87 437.32 335.49 438.47C318.91 452.31 271.5 499.01 256.38 516.37C254.77 518.23 250.82 522.65 247.59 526.2C244.37 529.75 239.76 534.99 237.34 537.85C234.92 540.71 231.65 544.47 230.08 546.22C221.76 555.42 201.85 580.73 190.69 596.27C127.23 684.64 104.29 761.5 120.8 830.4C125.13 848.49 134.7 872.32 143.17 886.14C144.37 888.1 146.29 891.3 147.43 893.26C158.08 911.52 176.59 933.16 193.34 946.94C241.05 986.17 297.87 1003.97 359.98 999.12Z", "moon": "M424.92 899.95C468.55 895.68 512.59 874.1 545.05 841.08C563.31 822.51 573.04 808.19 584.3 783.31C588.29 774.49 589.12 771.63 587.97 770.67C587.01 769.88 586.07 770.55 582.62 774.49C556.44 804.4 521.57 824.76 486.81 830.43C462.49 834.4 438.83 831.89 415.45 822.86C389.28 812.75 368.2 791.33 357.25 763.71C342.98 727.71 344.8 679.92 362.27 632.06C368.23 615.74 379.36 593.33 387.86 580.53C396.4 567.67 394.39 566.32 382.38 576.83C349.14 605.92 321.9 641.1 307.62 673.39C289.32 714.75 284.12 763.19 293.91 801.15C299.79 823.95 310.73 845.19 325.27 862.08C343.24 882.93 369.56 896.58 397.45 899.53C399.98 899.8 402.43 900.07 402.89 900.14C405.09 900.46 421.09 900.33 424.92 899.95Z", "eye": "M185.52 270.17C215.7 262.35 250.85 216.02 251.87 182.71C252.24 170.7 249.74 165.05 242.57 161.7C238.84 159.96 230.42 159.98 225.41 161.75C198.08 171.36 169.64 205.71 161.96 238.38C156.47 261.74 166.39 275.13 185.52 270.17Z"};          // the mark, split: neck, wing, moon, eye (viewBox 0 0 588.53 1000)
  const MW = 588.53;                 // mark width in SVG units
  const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
  const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";
  const DRAW = "cubic-bezier(0.45, 0, 0.2, 1)";   // a pen: settles in, then glides

  function swan(cls, mirrored) {
    const inner = mirrored ? `translate(${MW} 0) scale(-1 1)` : `translate(${MW} 0)`;
    const p = Object.entries(PARTS).map(([k, d]) => `<path class="q-sig__${k}" d="${d}"/>`).join("");
    return `<g class="q-sig__swan ${cls}"><g transform="${inner}">${p}</g></g>`;
  }
  function build(el) {
    el.innerHTML =
      `<div class="q-sig__stage">` +
        `<svg class="q-sig__art" viewBox="-20 -40 ${MW * 2 + 40} 1080" aria-hidden="true">${swan("is-left", true)}${swan("is-right", false)}</svg>` +
        `<p class="q-sig__name">QILADA</p>` +
      `</div>` +
      `<button class="q-sig__skip" type="button">Skip · تخطي</button>`;
  }

  function finish(el) {
    root.classList.remove("q-sig-on");
    el.hidden = true; el.innerHTML = "";
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    document.dispatchEvent(new CustomEvent("qilada:signature-done"));
  }

  function play(el) {
    build(el);
    const $ = (s) => el.querySelector(s), $$ = (s) => el.querySelectorAll(s);
    const left = $(".is-left"), right = $(".is-right"), stage = $(".q-sig__stage"), name = $(".q-sig__name");
    const anims = [];
    const go = (node, frames, opts) => { const a = node.animate(frames, { fill: "both", ...opts }); anims.push(a); return a; };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const centre = -MW / 2;   // moves the right swan from beside the axis to the middle

    if (reduce) {
      left.style.display = "none";
      right.style.transform = `translateX(${centre}px)`;
      $$(".is-right path").forEach((p) => { p.style.fillOpacity = 1; p.style.strokeOpacity = 0; });
      go(stage, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease" });
      go(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1100, easing: "ease" })
        .finished.then(() => finish(el), () => {});
      return () => anims.forEach((a) => a.finish());
    }

    // 1. draw: both swans at once, part by part, like one hand drawing
    const timing = { neck: [150, 1000], wing: [430, 820], moon: [640, 700], eye: [1080, 260] };
    $$(".q-sig__swan path").forEach((p) => {
      const kind = p.getAttribute("class").replace("q-sig__", "");
      const [delay, duration] = timing[kind];
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len} ${len}`;
      go(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration, delay, easing: DRAW });
    });

    // 2. heart: the two necks fill together and the heart reads on its own for a moment
    $$(".q-sig__neck, .q-sig__eye").forEach((p) =>
      go(p, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 420, delay: 1250, easing: EASE_OUT }));

    // 3. stay: the mirrored swan lets go; the other glides to the centre and becomes solid
    go(left, [
      { opacity: 1, transform: "translateX(0)", filter: "blur(0px)" },
      { opacity: 0, transform: `translateX(${-MW * 0.18}px)`, filter: "blur(6px)" },
    ], { duration: 620, delay: 1850, easing: EASE_OUT });
    go(right, [{ transform: "translateX(0)" }, { transform: `translateX(${centre}px)` }],
      { duration: 760, delay: 1900, easing: EASE_IN_OUT });
    $$(".is-right .q-sig__wing, .is-right .q-sig__moon").forEach((p, i) =>
      go(p, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 460, delay: 2180 + i * 70, easing: EASE_OUT }));
    $$(".is-right path").forEach((p) =>
      go(p, [{ strokeOpacity: 1 }, { strokeOpacity: 0 }], { duration: 400, delay: 2350, easing: "ease" }));

    // 4. name, then the curtain lifts
    go(name, [
      { opacity: 0, letterSpacing: "0.9em", transform: "translateY(6px)" },
      { opacity: 1, letterSpacing: "0.6em", transform: "translateY(0)" },
    ], { duration: 700, delay: 2450, easing: EASE_OUT });
    go(stage, [{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-2%) scale(0.97)" }],
      { duration: 520, delay: 3250, easing: EASE_IN_OUT });
    go(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 3300, easing: EASE_OUT })
      .finished.then(() => finish(el), () => {});

    return () => anims.forEach((a) => a.finish());   // skip jumps to the end
  }

  function start() {
    const el = document.querySelector(".q-sig");
    if (!el || !root.classList.contains("q-sig-on")) return;
    el.hidden = false; el.style.opacity = "";
    const skip = play(el);
    el.querySelector(".q-sig__skip").addEventListener("click", skip);
    const onKey = (e) => { if (e.key === "Escape") { skip(); removeEventListener("keydown", onKey); } };
    addEventListener("keydown", onKey);
  }

  window.QiladaSignature = {
    parts: PARTS, width: MW,   // reused by the board to draw the mark elsewhere
    replay() {
      try { localStorage.removeItem(KEY); } catch (e) {}
      const el = document.querySelector(".q-sig");
      el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      root.classList.add("q-sig-on");
      start();
    },
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
