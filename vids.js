/* Plain videos (2026-12-22, client: "למה זה לא וידאו רגיל פשוט"): every moving picture on the page is an ordinary muted
   looping <video> with a poster, never tied to the scroll position and never drawn onto a canvas.
   - the opening cake (data-hero) autoplays;
   - every other video[data-d] starts downloading a screen ahead (one shared IntersectionObserver sets preload="auto"),
     plays on entry and pauses on exit;
   - phones (<= 900 px) get the 720 px files (data-m, poster data-pm);
   - motion off (button or prefers-reduced-motion): no autoplay, the posters show. */
(function () {
  var html = document.documentElement;
  var motionOn = function () { return html.dataset.motion !== "off"; };
  var phone = matchMedia("(max-width: 900px)");
  var vids = [].slice.call(document.querySelectorAll("video[data-d]")), want = [];

  function setSrc(v) {
    var s = phone.matches ? v.getAttribute("data-m") : v.getAttribute("data-d");
    var p = phone.matches ? v.getAttribute("data-pm") : v.getAttribute("data-pd");
    if (p && v.getAttribute("poster") !== p) v.setAttribute("poster", p);
    if (v.getAttribute("data-on") === s) return false;
    v.setAttribute("data-on", s); v.src = s; return true;
  }
  function warm(v) { if (!motionOn()) return; v.preload = "auto"; if (setSrc(v)) v.load(); }
  // play() before the first frames are buffered fires "waiting" (a visible stall): start once the browser can play through
  function start(v) {
    if (!motionOn() || want.indexOf(v) < 0) return;
    if (v.readyState < 3) { if (!v._wait) { v._wait = 1; v.addEventListener("canplay", function () { v._wait = 0; start(v); }, { once: true }); } return; }
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  vids.forEach(function (v) {
    v.muted = true; v.defaultMuted = true;
    if (v.hasAttribute("data-hero")) { v.autoplay = motionOn(); setSrc(v); }
    else { var p = phone.matches ? v.getAttribute("data-pm") : null; if (p) v.setAttribute("poster", p); }
  });
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) warm(e.target); }); }, { rootMargin: "100% 0px" });
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target, i = want.indexOf(v);
      if (e.isIntersecting) { if (i < 0) want.push(v); warm(v); start(v); }
      else { if (i >= 0) want.splice(i, 1); v.pause(); }
    });
  }, { threshold: 0.1 });
  vids.forEach(function (v) { near.observe(v); seen.observe(v); });

  function sync() {
    vids.forEach(function (v) {
      if (v.hasAttribute("data-hero")) v.autoplay = motionOn();
      if (motionOn()) { if (want.indexOf(v) >= 0) { warm(v); start(v); } } else v.pause();
    });
  }
  if (phone.addEventListener) phone.addEventListener("change", function () { vids.forEach(function (v) { if (v.getAttribute("data-on") && setSrc(v)) { v.load(); start(v); } }); });
  var mb = document.getElementById("motionBtn");
  if (mb) mb.addEventListener("click", function () { setTimeout(sync, 0); });
  window.VIDS = { sync: sync, state: function () { return vids.map(function (v) { return { src: v.currentSrc, t: +v.currentTime.toFixed(2), playing: !v.paused }; }); } };
})();
