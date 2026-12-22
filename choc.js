/* Hero switch: the layered MIEL cake (#cake) or the chocolate film (#build); both are plain sections with plain videos (vids.js).
   The choice is remembered; the switch shows only while the visitor is in the opening film. */
(function () {
  var html = document.documentElement;
  var cake = document.getElementById("cake"), build = document.getElementById("build"), sw = document.getElementById("heroSwitch");
  if (!cake || !build || !sw) return;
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
  addEventListener("scroll", place, { passive: true });
  addEventListener("resize", place);
  var langSel = document.getElementById("lang");
  if (langSel) langSel.addEventListener("change", function () { setTimeout(texts, 0); });

  texts();
  setMode(mode, false);
})();
