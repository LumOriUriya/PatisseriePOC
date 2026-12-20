/* Generic behaviour: i18n, header, vitrine, world rail, order → WhatsApp, chat button, motion control. The cake stage lives in stage.js. */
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
      if (k === "address") return isPlaceholder(L(B.address)) ? L(B.city) : L(B.address);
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
    if ($("#chocH1")) $("#chocH1").textContent = L(B.name);
    $("#logoSub").textContent = L(B.logo.sub);
    $("#lang").value = lang;
    $("#rights").textContent = t("rights");
    $$(".step-n").forEach(function (el, i) { el.textContent = (i + 1).toLocaleString(lang === "ar" ? "en-US" : lang); });
    var sig = HOUSE.filter(function (h) { return h.id === "miel"; })[0];
    $("#sigPrice").textContent = price(sig && sig.price != null ? sig.price : B.signature.price);
    $("#motionLbl").textContent = motionOn() ? t("motionOff") : t("motionOn");
    $("#motionBtn").setAttribute("aria-pressed", motionOn() ? "false" : "true");
    $("#chatBtn").href = wa(t("msgHello").replace(/,[^,]*$/, ""));
    renderGrid(); renderWorld(); renderVisit(); renderHouse(); renderContact(); renderDates();
  }
  // products added in the admin without a translation stay Hebrew (lang="he")
  function heOnly(o) { return lang !== "he" && o && typeof o === "object" && !o[lang]; }
  function price(n) {
    return new Intl.NumberFormat(lang === "ar" ? "en-US" : lang === "he" ? "he-IL" : lang, { style: "currency", currency: "ILS", maximumFractionDigits: 0 }).format(n);
  }
  $("#lang").addEventListener("change", function () {
    lang = this.value; html.lang = lang; html.dir = (lang === "he" || lang === "ar") ? "rtl" : "ltr";
    try { localStorage.setItem("siteLang", lang); } catch (e) {}
    apply(); onScroll(); if (window.STAGE) STAGE.refresh();
  });

  // internal links keep ?shop=
  var shop = new URLSearchParams(location.search).get("shop");
  if (shop) $$(".keep-shop").forEach(function (a) { a.href += (a.href.indexOf("?") < 0 ? "?" : "&") + "shop=" + encodeURIComponent(shop); });

  /* ---------- header ---------- */
  var hdr = $("#hdr");
  function hdrState() { var c = $("#cake").getBoundingClientRect(); hdr.classList.toggle("solid", c.bottom < 90); }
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

  var atv = $("#atVideo");
  var atNear = false;   // the atelier film loads only when it comes near the screen
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { atNear = es[0].isIntersecting; syncVideos(); }, { rootMargin: "300px 0px" }).observe(atv);
  function syncVideos() {
    if (motionOn() && atNear) { var p = atv.play(); if (p && p.catch) p.catch(function () {}); } else atv.pause();
  }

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
  function onScroll() { hdrState(); parallax(); }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- vitrine ---------- */
  var cat = "all", showAll = false, FEAT_N = 8;
  // "all" opens with 8 curated items (VITRINE_FEATURED order, then the rest); the others render, and load, only after "show all"
  function vitList() {
    var live = PRODUCTS.filter(function (p) { return !p.hidden; });
    if (cat !== "all") return { show: live.filter(function (p) { return p.cat === cat; }), total: 0 };
    var F = window.VITRINE_FEATURED || [], rank = function (p) { var i = F.indexOf(p.id); return i < 0 ? F.length + live.indexOf(p) : i; };
    var ordered = live.slice().sort(function (a, b) { return rank(a) - rank(b); });
    return { show: showAll ? ordered : ordered.slice(0, FEAT_N), total: ordered.length };
  }
  function renderGrid(focusFrom) {
    var g = $("#grid"); g.innerHTML = "";
    var v = vitList(), more = $("#vitMore");
    v.show.forEach(function (p) {
      var li = document.createElement("li"); li.className = "card reveal";
      li.innerHTML = '<div class="card-img"><img src="' + p.img + '" alt="" loading="lazy" />' + (p.seasonal ? '<span class="badge"></span>' : "") + "</div>" +
        '<h3><button type="button" class="card-link"></button></h3><p></p><span class="price"></span>';
      $(".card-link", li).textContent = L(p.name);
      if (heOnly(p.name)) $(".card-link", li).setAttribute("lang", "he");
      $("p", li).textContent = L(p.desc);
      if (heOnly(p.desc)) $("p", li).setAttribute("lang", "he");
      $(".price", li).textContent = p.price == null ? "" : price(p.price);
      if (p.seasonal) $(".badge", li).textContent = t("seasonal");
      $(".card-link", li).addEventListener("click", function () { openDlg(p, this); });
      g.appendChild(li);
    });
    more.hidden = !(cat === "all" && !showAll && v.total > FEAT_N);
    more.textContent = t("vitAll", { n: v.total });
    observeReveals();
    fillLastRow();
    if (focusFrom != null) { var c = $$(".card-link", g)[focusFrom]; if (c) c.focus(); }
  }
  $("#vitMore").addEventListener("click", function () { showAll = true; renderGrid(FEAT_N); });
  // no orphan row: the last card widens to fill the row, at the same height as its neighbours
  function fillLastRow() {
    var g = $("#grid"), cards = $$(".card", g); if (!cards.length) return;
    cards.forEach(function (c) { c.style.gridColumn = ""; c.classList.remove("wide"); $(".card-img", c).style.height = ""; });
    var cols = getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length, r = cards.length % cols;
    if (cols < 2 || !r) return;
    var last = cards[cards.length - 1], h = $(".card-img", cards[0]).offsetHeight;
    last.style.gridColumn = "span " + (cols - r + 1); last.classList.add("wide");
    $(".card-img", last).style.height = h + "px";
  }
  var fillT = 0;
  window.addEventListener("resize", function () { clearTimeout(fillT); fillT = setTimeout(fillLastRow, 120); });
  $$("#cats button").forEach(function (b) {
    b.addEventListener("click", function () {
      cat = b.dataset.cat; showAll = false;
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
    $("#dlgImg").classList.toggle("fit", !!p.fit);
    $("#dlgTitle").textContent = L(p.name);
    $("#dlgTitle").lang = heOnly(p.name) ? "he" : "";
    $("#dlgDesc").textContent = L(p.desc);
    $("#dlgDesc").lang = heOnly(p.desc) ? "he" : "";
    $("#dlgPrice").textContent = p.price == null ? "" : price(p.price);
    $("#dlgOrder").href = wa(t("msgHello") + "\n" + L(p.name) + (p.price == null ? "" : " · " + price(p.price)));
    dlg.showModal();
  }
  $("#dlgX").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { if (opener) opener.focus(); });

  /* ---------- house collection: labels on the pedestal photo open the cake card ---------- */
  function renderHouse() {
    $$("[data-house]").forEach(function (li) {
      var h = HOUSE.filter(function (x) { return x.id === li.dataset.house; })[0];
      li.hidden = !h; li.innerHTML = "";
      if (!h) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "hl";
      b.innerHTML = '<b lang="fr"></b><span class="hl-n"></span><span class="hl-p"></span>';
      $("b", b).textContent = h.fr || h.id;
      $(".hl-n", b).textContent = L(h.name); if (heOnly(h.name)) $(".hl-n", b).setAttribute("lang", "he");
      $(".hl-p", b).textContent = h.price == null ? "" : price(h.price);
      b.addEventListener("click", function () { openDlg({ img: h.img, fit: !h.uploaded, name: h.name, desc: h.desc, price: h.price }, b); });
      li.appendChild(b);
    });
  }

  /* ---------- footer contact (from the site settings in the admin) ---------- */
  function renderContact() {
    var any = false;
    function set(id, href, text) {
      var a = $(id); a.parentNode.hidden = !href; if (!href) { a.removeAttribute("href"); return; }
      a.href = href; if (text) a.textContent = text; any = true;
    }
    set("#cPhone", B.phone ? "tel:" + B.phone.replace(/[^\d+]/g, "") : "", B.phone);
    set("#cEmail", B.email ? "mailto:" + B.email : "", B.email);
    set("#cInsta", /^https:\/\//.test(B.instagram || "") ? B.instagram : "");
    set("#cFb", /^https:\/\//.test(B.facebook || "") ? B.facebook : "");
    $("#contact").hidden = !any;
  }

  /* ---------- LumOU DB (schema patisserie_poc): products + site settings edited in admin.html ----------
     Read-only REST calls with the public key. Any failure (SQL not run yet, offline) keeps the built-in data in brands.js. */
  var SKEYS = ["phone", "whatsapp", "email", "instagram", "facebook", "address"], CACHE = "brand:patisserie_poc";
  function mergeSettings(d) { if (d) SKEYS.forEach(function (k) { if (d[k]) B[k] = String(d[k]); }); }
  try { mergeSettings(JSON.parse(localStorage.getItem(CACHE) || "null")); } catch (e) {}
  function loadDB() {
    var D = window.DB; if (!D || !window.fetch) return;
    var hd = { apikey: D.key, Authorization: "Bearer " + D.key, "Accept-Profile": D.schema };
    var get = function (q) { return fetch(D.url + "/rest/v1/" + q, { headers: hd }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); };
    var local = {}; PRODUCTS.concat(HOUSE).forEach(function (p) { local[p.id] = p; });
    get("products?select=*&active=eq.true&order=sort.asc,id.asc").then(function (rows) {
      if (!rows || !rows.length) return;
      var tr = function (r, k) { return { he: r[k] || "", en: r[k + "_en"] || "", ru: r[k + "_ru"] || "", ar: r[k + "_ar"] || "" }; };
      var map = function (r) {
        var lp = local[r.slug] || {}, up = (r.images || [])[0];
        return { id: r.slug || "db" + r.id, hidden: !!lp.hidden && !up, cat: r.category, fr: r.label || lp.fr || "", img: up || lp.img || "", uploaded: !!up,
          price: r.price == null ? null : +r.price, seasonal: !!r.seasonal, name: tr(r, "name"), desc: tr(r, "descr") };
      };
      var vit = rows.filter(function (r) { return r.category !== "house"; }).map(map).filter(function (p) { return p.img; });
      var house = rows.filter(function (r) { return r.category === "house"; }).map(map);
      if (vit.length) window.PRODUCTS = PRODUCTS = vit;
      if (house.length) window.HOUSE = HOUSE = house;
      apply();
    }).catch(function () {});
    get("settings?select=data&id=eq.1").then(function (rows) {
      var d = rows && rows[0] && rows[0].data; if (!d) return;
      try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch (e) {}
      mergeSettings(d); apply();
    }).catch(function () {});
  }

  /* ---------- world tour: three 4K photos in an editorial row (no carousel) ---------- */
  function renderWorld() {
    var r = $("#trio"); r.innerHTML = "";
    var shown = WORLD.filter(function (w) { return !w.hidden; }).slice(0, 3), lands = {};
    shown.forEach(function (w) { lands[String(w.c.en || "").split(",").pop().trim()] = 1; });
    $$('[data-t="worldSub"]').forEach(function (el) { el.textContent = t("worldSub", { n: shown.length, c: Object.keys(lands).length }); });
    shown.forEach(function (w) {
      var li = document.createElement("li"), small = w.img.replace("-4k.webp", "-1920.webp");
      li.innerHTML = '<figure><div class="w-img"><img src="' + w.img + '" srcset="' + small + ' 1920w, ' + w.img + ' 3840w" sizes="(max-width: 700px) 100vw, 34vw" width="3840" height="2160" alt="" loading="lazy" decoding="async" /></div><figcaption><span class="w-c"></span><h3></h3><p></p></figcaption></figure>';
      $(".w-c", li).textContent = L(w.c); $("h3", li).textContent = L(w.n); $("p", li).textContent = L(w.l);
      r.appendChild(li);
    });
  }

  /* ---------- section colour per stage: the chrome warms to honey while the vitrine is on screen ---------- */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    html.dataset.tone = es[0].isIntersecting ? "honey" : "";
  }, { rootMargin: "-35% 0px -35% 0px" }).observe($("#vitrine"));

  /* ---------- fresh build: reload once when version.json is newer than this page ---------- */
  var BUILD = 20261220.5;
  if (window.fetch) fetch("version.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (v) {
    var k = "reloaded:" + (v && v.build);
    if (v && +v.build > BUILD && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); location.reload(); }
  }).catch(function () {});

  /* ---------- order form → WhatsApp ---------- */
  // pick-up date: a list of the next 30 days from 48 hours ahead, written in the page language (a native date field shows the browser's yyyy-mm-dd)
  var fDate = $("#fDate");
  function renderDates() {
    var keep = fDate.value, loc = lang === "he" ? "he-IL" : lang === "ar" ? "ar-u-nu-latn" : lang;
    fDate.innerHTML = "";
    var o0 = document.createElement("option"); o0.value = ""; o0.textContent = t("fDatePh"); fDate.appendChild(o0);
    var d0 = new Date(Date.now() + 48 * 3600 * 1000);
    for (var i = 0; i < 30; i++) {
      var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), o = document.createElement("option");
      o.value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      o.textContent = d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" });
      fDate.appendChild(o);
    }
    fDate.value = keep;
  }
  $("#orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(this);
    var lines = [t("msgHello"), t("msgFlavor") + ": " + t(f.get("flavor")), t("msgSize") + ": " + t(f.get("size"))];
    if (f.get("date")) lines.push(t("msgDate") + ": " + fDate.options[fDate.selectedIndex].textContent);
    if (f.get("note")) lines.push(t("msgNote") + ": " + f.get("note"));
    window.open(wa(lines.join("\n")), "_blank", "noopener");
  });

  /* ---------- visit ---------- */
  function isPlaceholder(s) { return !s || /example|sample|placeholder|lorem|הדוגמה|לדוגמה|דוגמא|примерн|образец|المثال|مثال|0{3,}/i.test(String(s)); }
  function renderVisit() {
    var dl = $("#hours"); dl.innerHTML = "";
    B.hours.forEach(function (h) {
      var dt = document.createElement("dt"), dd = document.createElement("dd");
      // times are isolated LTR inside the cell, so the cell itself keeps the page direction and every row aligns the same way
      var v = document.createElement("bdi"); v.textContent = L(h.h); if (typeof h.h === "string") v.dir = "ltr";
      dt.textContent = L(h.d); dd.appendChild(v);
      dl.appendChild(dt); dl.appendChild(dd);
    });
    // a demo never shows a fake street: placeholder addresses are hidden and only the city is shown
    var addr = L(B.address), city = L(B.city);
    $("#addr").textContent = addr && !isPlaceholder(addr) ? addr : (city || "");
    $("#addr").hidden = !$("#addr").textContent;
    $("#dirLink").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(B.maps);
    var call = $("#callLink");
    // no phone yet: the call link is hidden entirely (no placeholder copy on the live site)
    if (B.phone) { call.href = "tel:" + B.phone.replace(/[^\d+]/g, ""); call.hidden = false; }
    else { call.hidden = true; call.removeAttribute("href"); }
  }

  /* ---------- reveals + counters ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  function observeReveals() { $$(".reveal:not(.in)").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); }); }

  /* ---------- one motion control ---------- */
  $("#motionBtn").addEventListener("click", function () {
    html.dataset.motion = motionOn() ? "off" : "on";
    try { localStorage.setItem("siteMotion", html.dataset.motion); } catch (e) {}
    $("#motionLbl").textContent = motionOn() ? t("motionOff") : t("motionOn");
    this.setAttribute("aria-pressed", motionOn() ? "false" : "true");
    syncVideos(); parallax(); if (window.STAGE) STAGE.refresh();
  });

  apply();
  loadDB();
  syncVideos();
  hdrState();
})();
