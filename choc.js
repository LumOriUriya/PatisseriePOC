/* Hero switch: the layered MIEL cake (stage.js, #cake) or the chocolate film (film.js, #build).
   The choice is remembered; the switch shows only while the visitor is in the opening film. */
(function () {
  var html = document.documentElement;
  var cake = document.getElementById("cake"), build = document.getElementById("build"), sw = document.getElementById("heroSwitch");
  if (!cake || !build || !sw || !window.FILM) return;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var motionOn = function () { return html.dataset.motion !== "off"; };
  var TXT = {
    he: { group: "בחירת הסרט בפתיחה", cake: "עוגת שכבות", choc: "סרט שוקולד", finT: "עוגת שכבות שוקולד באבקת קקאו", finD: "10–12 מנות, להזמנה 48 שעות מראש", finBtn: "להזמין את העוגה הזו" },
    en: { group: "Choose the opening film", cake: "Layered cake", choc: "Chocolate film", finT: "Layered chocolate cake, dusted with cocoa", finD: "Serves 10–12, order 48 hours ahead", finBtn: "Order this cake" },
    ru: { group: "Выбор вступительного фильма", cake: "Слоёный торт", choc: "Шоколад", finT: "Слоёный шоколадный торт в какао", finD: "10–12 порций, заказ за 48 часов", finBtn: "Заказать этот торт" },
    ar: { group: "اختيار فيلم الافتتاح", cake: "كعكة الطبقات", choc: "فيلم الشوكولاتة", finT: "كعكة شوكولاتة بطبقات مع رشّة كاكاو", finD: "10–12 حصة، اطلبوا قبل 48 ساعة", finBtn: "اطلبوا هذه الكعكة" }
  };
  function tx(k) { var d = TXT[html.lang] || TXT.en; return d[k]; }
  function texts() {
    sw.setAttribute("aria-label", tx("group"));
    $$("button", sw).forEach(function (b) { b.textContent = tx(b.dataset.mode); });
    $$("[data-choc]", build).forEach(function (el) { el.textContent = tx(el.dataset.choc); });
    var sp = document.getElementById("sigPrice");
    document.getElementById("chocPrice").textContent = sp ? sp.textContent : "";
  }

  /* ---------- the chocolate film, scrubbed by scroll (eased) ---------- */
  var steps = $$("#steps li"), fin = document.getElementById("buildFinal"), head = document.getElementById("filmHead"), dots = $$("#filmDots i");
  var TOTAL = 6 * 2.6 - 5 * 0.5, cur = 0, animating = false;
  function progress() {
    if (!motionOn()) return 1;
    var r = build.getBoundingClientRect(), span = build.offsetHeight - innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function chapterOf(p) { return Math.max(0, Math.min(5, Math.floor((p * TOTAL - 0.25) / 2.1))); }
  function paint(p) {
    FILM.draw(p);
    var ch = chapterOf(p), end = p >= 0.9;
    steps.forEach(function (li, i) {
      var on = motionOn() && i === ch && p > 0.04 && !end;
      li.classList.toggle("on", on);
      if (motionOn()) li.toggleAttribute("inert", !on); else li.removeAttribute("inert");
    });
    dots.forEach(function (d, i) { d.classList.toggle("on", i <= ch && p > 0.04); });
    head.classList.toggle("off", motionOn() && p > 0.04);
    fin.classList.toggle("on", end);
  }
  function near() { var r = build.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  // time-based glide; once the scroll rests (0.25 s) the film plays its living hold (FILM.idle) until the visitor moves on
  var lastT = 0, restAt = 0;
  function loop(ts) {
    var target = progress(), dt = lastT ? Math.min(64, ts - lastT) : 16; lastT = ts;
    cur += (target - cur) * (motionOn() ? 1 - Math.exp(-dt / 100) : 1);
    if (Math.abs(target - cur) < 0.0004) cur = target;
    if (cur !== target) { restAt = 0; paint(cur); }
    else {
      if (!restAt) { restAt = ts; paint(cur); }
      if (motionOn() && ts - restAt > 250) FILM.idle(ts);
    }
    if (near() && !build.hidden && !document.hidden && (cur !== target || motionOn())) requestAnimationFrame(loop);
    else { animating = false; lastT = 0; restAt = 0; }
  }

  /* ---------- the switch ---------- */
  var mode = "cake";
  try { if (localStorage.getItem("heroMode") === "choc") mode = "choc"; } catch (e) {}
  function active() { return mode === "choc" ? build : cake; }
  function place() {
    var a = active(), end = a.offsetTop + (a.offsetHeight - innerHeight) * 0.85;
    sw.classList.toggle("away", scrollY > end);
    html.classList.toggle("sw-on", scrollY <= end);   // phones lift the chat button above the switch while it shows
  }
  function setMode(m, fromUser) {
    var wasIn = scrollY < active().offsetTop + active().offsetHeight;
    mode = m;
    cake.hidden = m !== "cake"; build.hidden = m !== "choc";
    var pack = document.getElementById("pack"); if (pack) pack.hidden = m !== "cake";   // the "pack it" finale belongs to the cake
    html.classList.toggle("choc", m === "choc");                                        // section colour: the chrome shifts to cocoa
    window.dispatchEvent(new Event("packrefresh"));
    $$("button", sw).forEach(function (b) {
      b.setAttribute("aria-checked", String(b.dataset.mode === m));
      b.tabIndex = b.dataset.mode === m ? 0 : -1;
    });
    try { localStorage.setItem("heroMode", m); } catch (e) {}
    if (fromUser && wasIn) scrollTo(0, active().offsetTop);
    if (m === "choc") { FILM.resize(); FILM.start(); cur = progress(); paint(cur); if (!animating) { animating = true; requestAnimationFrame(loop); } }
    else if (window.STAGE && STAGE.refresh) STAGE.refresh();
    window.dispatchEvent(new Event("resize"));
    place();
  }
  $$("button", sw).forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.dataset.mode, true); });
    b.addEventListener("keydown", function (e) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(e.key) < 0) return;
      e.preventDefault();
      var next = mode === "cake" ? "choc" : "cake";
      setMode(next, true);
      sw.querySelector('[data-mode="' + next + '"]').focus();
    });
  });
  // links to the cake section follow whichever film is showing
  $$('a[href="#cake"]').forEach(function (a) {
    a.addEventListener("click", function (e) { if (mode === "choc") { e.preventDefault(); build.scrollIntoView(); } });
  });
  addEventListener("scroll", function () {
    place();
    if (mode !== "choc") return;
    if (build.getBoundingClientRect().top < innerHeight * 2.5) FILM.start();
    if (near() && !animating) { animating = true; requestAnimationFrame(loop); }
  }, { passive: true });
  addEventListener("resize", function () { if (mode === "choc") { FILM.resize(); paint(cur); } place(); });
  var langSel = document.getElementById("lang");
  if (langSel) langSel.addEventListener("change", function () { setTimeout(texts, 0); });
  var mb = document.getElementById("motionBtn");
  if (mb) mb.addEventListener("click", function () { if (mode === "choc") { FILM.start(); cur = progress(); paint(cur); } });

  texts();
  setMode(mode, false);
})();
