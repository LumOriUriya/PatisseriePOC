/* Generic behaviour: i18n, header, hero film + dust, scroll-scrubbed film, vitrine, world rail, order → WhatsApp, motion control. */
(function () {
  var B = window.BRAND, html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = html.lang;
  var motionOn = function () { return html.dataset.motion !== "off"; };

  /* ---------- i18n ---------- */
  function L(o) { return o && typeof o === "object" ? (o[lang] || o.he || o.en) : o; }
  function t(key, vars) {
    var over = B.text && B.text[lang] && B.text[lang][key];
    var s = over || (I18N[lang] && I18N[lang][key]) || I18N.en[key] || "";
    vars = vars || {};
    return s.replace(/\{(\w+)\}/g, function (m, k) {
      if (k in vars) return vars[k];
      if (k === "name") return L(B.name);
      if (k === "address") return L(B.address);
      if (k === "year") return new Date().getFullYear();
      return m;
    });
  }
  function apply() {
    $$("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    $$("[data-th]").forEach(function (el) { el.innerHTML = t(el.dataset.th); });
    $$("[data-ta]").forEach(function (el) {
      el.dataset.ta.split(";").forEach(function (pair) { var p = pair.split(":"); el.setAttribute(p[0], t(p[1])); });
    });
    document.title = L(B.name);
    $("#logoSub").textContent = L(B.logo.sub);
    $("#lang").value = lang;
    $("#rights").textContent = t("rights");
    $$(".step-n").forEach(function (el, i) { el.textContent = (i + 1).toLocaleString(lang === "ar" ? "en-US" : lang); });
    $("#sigPrice").textContent = price(B.signature.price);
    $("#motionLbl").textContent = motionOn() ? t("motionOff") : t("motionOn");
    $("#motionBtn").setAttribute("aria-pressed", motionOn() ? "false" : "true");
    renderGrid(); renderWorld(); renderVisit();
  }
  function price(n) {
    return new Intl.NumberFormat(lang === "ar" ? "en-US" : lang === "he" ? "he-IL" : lang, { style: "currency", currency: "ILS", maximumFractionDigits: 0 }).format(n);
  }
  $("#lang").addEventListener("change", function () {
    lang = this.value; html.lang = lang; html.dir = (lang === "he" || lang === "ar") ? "rtl" : "ltr";
    try { localStorage.setItem("siteLang", lang); } catch (e) {}
    apply(); onScroll();
  });

  // internal links keep ?shop=
  var shop = new URLSearchParams(location.search).get("shop");
  if (shop) $$(".keep-shop").forEach(function (a) { a.href += (a.href.indexOf("?") < 0 ? "?" : "&") + "shop=" + encodeURIComponent(shop); });

  /* ---------- header ---------- */
  var hdr = $("#hdr");
  function hdrState() { hdr.classList.toggle("solid", window.scrollY > window.innerHeight * .6 && !inBuild()); }
  var burger = $("#burger"), drawer = $("#drawer");
  burger.addEventListener("click", function () {
    var o = drawer.classList.toggle("open"); burger.setAttribute("aria-expanded", o);
  });
  function closeDrawer() { drawer.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  $$("#drawer a").forEach(function (a) { a.addEventListener("click", closeDrawer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("open")) { closeDrawer(); burger.focus(); } });

  // rotating announcements (pause on hover/focus and when motion is off)
  var ann = $$("#announce p"), ai = 0, annHold = false;
  $(".promo").addEventListener("mouseenter", function () { annHold = true; });
  $(".promo").addEventListener("mouseleave", function () { annHold = false; });
  setInterval(function () {
    if (!motionOn() || annHold) return;
    ann[ai].classList.remove("on"); ai = (ai + 1) % ann.length; ann[ai].classList.add("on");
  }, 4200);

  /* ---------- hero film ---------- */
  var hv = $("#heroVideo");
  var mobile = matchMedia("(max-width: 700px) and (orientation: portrait)").matches;
  hv.poster = mobile ? B.hero.posterM : B.hero.posterD;
  hv.src = mobile ? B.hero.mobile : B.hero.desktop;
  hv.addEventListener("error", function () { hv.removeAttribute("src"); hv.load(); });
  var atv = $("#atVideo");
  function syncVideos() {
    [hv, atv].forEach(function (v) { if (motionOn()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
  }

  // gold flour dust in the hero, parting around the pointer
  var dc = $("#dust"), dx = dc.getContext("2d"), dots = [], mouse = { x: -999, y: -999 }, DW, DH;
  function dsize() { var r = dc.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); DW = r.width; DH = r.height; dc.width = DW * d; dc.height = DH * d; dx.setTransform(d, 0, 0, d, 0, 0); }
  dsize();
  for (var i = 0; i < 70; i++) dots.push({ x: Math.random() * DW, y: Math.random() * DH, r: .6 + Math.random() * 1.8, vy: -.15 - Math.random() * .35, vx: (Math.random() - .5) * .2, a: .2 + Math.random() * .5 });
  $(".hero").addEventListener("pointermove", function (e) {
    var r = dc.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (motionOn()) hv.style.transform = "scale(1.06) translate(" + ((mouse.x / DW - .5) * -14) + "px," + ((mouse.y / DH - .5) * -10) + "px)";
  });
  $(".hero").addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
  function dustFrame() {
    dx.clearRect(0, 0, DW, DH);
    if (motionOn() && window.scrollY < DH) {
      dots.forEach(function (d) {
        var ddx = d.x - mouse.x, ddy = d.y - mouse.y, dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < 120) { d.x += ddx / dist * 2.2; d.y += ddy / dist * 2.2; }
        d.x += d.vx; d.y += d.vy;
        if (d.y < -10) { d.y = DH + 10; d.x = Math.random() * DW; }
        dx.fillStyle = "rgba(240,214,160," + d.a + ")"; dx.beginPath(); dx.arc(d.x, d.y, d.r, 0, 7); dx.fill();
      });
    }
    requestAnimationFrame(dustFrame);
  }
  requestAnimationFrame(dustFrame);

  /* ---------- the film, scrubbed by scroll (eased so it glides) ---------- */
  var build = $("#build"), steps = $$("#steps li"), fin = $("#buildFinal"), head = $("#filmHead"), dots = $$("#filmDots i");
  function inBuild() { var r = build.getBoundingClientRect(); return r.top <= 0 && r.bottom >= window.innerHeight; }
  function progress() {
    if (!motionOn()) return 1;
    var r = build.getBoundingClientRect(), span = build.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / span));
  }
  var TOTAL = 6 * 2.6 - 5 * .5, cur = 0, animating = false;
  function chapterOf(p) { return Math.max(0, Math.min(5, Math.floor((p * TOTAL - .25) / 2.1))); }
  function paintFilm(p) {
    FILM.draw(p);
    var ch = chapterOf(p), end = p >= .9;
    steps.forEach(function (li, i) {
      var on = motionOn() && i === ch && p > .04 && !end;
      li.classList.toggle("on", on);
      if (motionOn()) li.toggleAttribute("inert", !on); else li.removeAttribute("inert");
    });
    dots.forEach(function (d, i) { d.classList.toggle("on", i <= ch && p > .04); });
    head.classList.toggle("off", motionOn() && p > .04);
    fin.classList.toggle("on", end);
  }
  function loop() {
    var target = progress();
    cur += (target - cur) * (motionOn() ? .16 : 1);
    if (Math.abs(target - cur) < .0004) cur = target;
    paintFilm(cur);
    if (cur !== target && isNear()) requestAnimationFrame(loop); else animating = false;
  }
  function isNear() { var r = build.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }
  var pxEls = $$("[data-px]");
  function parallax() {
    pxEls.forEach(function (el) {
      if (!motionOn()) { el.style.transform = ""; return; }
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = "scale(1.18) translateY(" + (k * -8).toFixed(2) + "%)";
    });
  }
  function onScroll() {
    hdrState(); parallax();
    if (!window.FILM) return;
    if (build.getBoundingClientRect().top < innerHeight * 2.5) FILM.start();
    if (!isNear()) return;
    if (!animating) { animating = true; requestAnimationFrame(loop); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { dsize(); if (window.FILM) { FILM.resize(); paintFilm(cur); } });

  /* ---------- vitrine ---------- */
  var cat = "all";
  function renderGrid() {
    var g = $("#grid"); g.innerHTML = "";
    PRODUCTS.filter(function (p) { return cat === "all" || p.cat === cat; }).forEach(function (p) {
      var li = document.createElement("li"); li.className = "card";
      li.innerHTML = '<div class="card-img"><img src="' + p.img + '" alt="" loading="lazy" />' + (p.seasonal ? '<span class="badge"></span>' : "") + "</div>" +
        '<h3><button type="button" class="card-link"></button></h3><p></p><span class="price"></span>';
      $(".card-link", li).textContent = L(p.name);
      $("p", li).textContent = L(p.desc);
      $(".price", li).textContent = price(p.price);
      if (p.seasonal) $(".badge", li).textContent = t("seasonal");
      $(".card-link", li).addEventListener("click", function () { openDlg(p, this); });
      g.appendChild(li);
    });
    observeReveals();
  }
  $$("#cats button").forEach(function (b) {
    b.addEventListener("click", function () {
      cat = b.dataset.cat;
      $$("#cats button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      renderGrid();
    });
  });

  function wa(text) {
    var n = (B.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(text);
  }
  var dlg = $("#dlg"), opener = null;
  function openDlg(p, from) {
    opener = from;
    $("#dlgImg").src = p.img;
    $("#dlgTitle").textContent = L(p.name);
    $("#dlgDesc").textContent = L(p.desc);
    $("#dlgPrice").textContent = price(p.price);
    $("#dlgOrder").href = wa(t("msgHello") + "\n" + L(p.name) + " · " + price(p.price));
    dlg.showModal();
  }
  $("#dlgX").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { if (opener) opener.focus(); });

  /* ---------- world rail ---------- */
  function renderWorld() {
    var r = $("#rail"); r.innerHTML = "";
    WORLD.forEach(function (w) {
      var li = document.createElement("li");
      li.innerHTML = '<figure><div class="w-img"><img src="' + w.img + '" alt="" loading="lazy" /></div><figcaption><span class="w-c"></span><h3></h3><p></p></figcaption></figure>';
      $(".w-c", li).textContent = L(w.c).split(" · ").reverse().join(html.lang === "ar" ? "، " : ", "); $("h3", li).textContent = L(w.n); $("p", li).textContent = L(w.l);
      r.appendChild(li);
    });
  }
  function railBy(dir) {
    var r = $(".rail-wrap"), step = $("#rail li").offsetWidth + 22;
    var sign = html.dir === "rtl" ? -1 : 1;
    r.scrollBy({ left: dir * step * sign, behavior: motionOn() ? "smooth" : "auto" });
  }
  $("#wPrev").addEventListener("click", function () { railBy(-1); });
  $("#wNext").addEventListener("click", function () { railBy(1); });

  /* ---------- order form → WhatsApp ---------- */
  var fDate = $("#fDate");
  var min = new Date(Date.now() + 48 * 3600 * 1000);
  fDate.min = min.toISOString().slice(0, 10);
  $("#orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(this);
    var lines = [t("msgHello"), t("msgFlavor") + ": " + t(f.get("flavor")), t("msgSize") + ": " + t(f.get("size"))];
    if (f.get("date")) lines.push(t("msgDate") + ": " + f.get("date"));
    if (f.get("note")) lines.push(t("msgNote") + ": " + f.get("note"));
    window.open(wa(lines.join("\n")), "_blank", "noopener");
  });

  /* ---------- visit ---------- */
  function renderVisit() {
    var dl = $("#hours"); dl.innerHTML = "";
    B.hours.forEach(function (h) {
      var dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = L(h.d); dd.textContent = L(h.h); dd.dir = typeof h.h === "string" ? "ltr" : "";
      dl.appendChild(dt); dl.appendChild(dd);
    });
    $("#addr").textContent = L(B.address);
    $("#dirLink").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(B.maps);
    var call = $("#callLink");
    if (B.phone) { call.href = "tel:" + B.phone.replace(/[^\d+]/g, ""); call.hidden = false; $("#phoneDemo").hidden = true; }
    else { call.hidden = true; call.removeAttribute("href"); $("#phoneDemo").hidden = false; }
  }

  /* ---------- reveals + counters ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  function observeReveals() { $$(".reveal:not(.in)").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); }); }
  var counted = false;
  var sio = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting || counted) return; counted = true;
    if (!motionOn()) return;
    $$(".stats .num").forEach(function (el) {
      var to = +el.dataset.to, t0 = performance.now();
      (function f(now) { var k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
    });
  }, { threshold: .4 }) : null;
  if (sio && $(".stats")) sio.observe($(".stats"));

  /* ---------- one motion control ---------- */
  $("#motionBtn").addEventListener("click", function () {
    html.dataset.motion = motionOn() ? "off" : "on";
    try { localStorage.setItem("siteMotion", html.dataset.motion); } catch (e) {}
    $("#motionLbl").textContent = motionOn() ? t("motionOff") : t("motionOn");
    this.setAttribute("aria-pressed", motionOn() ? "false" : "true");
    if (!motionOn()) hv.style.transform = "";
    syncVideos(); parallax(); if (window.FILM) { cur = progress(); FILM.start(); paintFilm(cur); }
  });

  apply();
  syncVideos();
  if (window.FILM) { FILM.resize(); if (!motionOn()) { FILM.start(); cur = 1; } paintFilm(cur); }
  hdrState();
})();
