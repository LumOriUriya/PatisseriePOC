/* "Pack it" finale: the cake photo settles, the gold line-art box base rises around it and the lid closes; the ribbon and
   bow draw last. 2D only: one photo + one SVG outline, driven through CSS variables.
   2026-12-22 ("למה זה לא וידאו רגיל פשוט"): no longer tied to the scroll position. The section is an ordinary screen; the
   packing plays once on its own clock (3.6 s) when it comes on screen. Motion off (button or prefers-reduced-motion) = the
   closed box, still. */
(function () {
  var html = document.documentElement, sec = document.getElementById("pack");
  if (!sec) return;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var out = function (t) { return 1 - Math.pow(1 - t, 3); };                  // ease-out cubic
  var motionOn = function () { return html.dataset.motion !== "off"; };
  var DUR = 3600, t0 = 0, done = false;

  function paint(p) {
    var st = sec.style;
    st.setProperty("--settle", out(seg(p, 0, .3)).toFixed(4));
    st.setProperty("--base", out(seg(p, .22, .52)).toFixed(4));
    st.setProperty("--lid", out(seg(p, .5, .8)).toFixed(4));
    st.setProperty("--rib", out(seg(p, .78, .95)).toFixed(4));
    sec.classList.toggle("closed", p > .9);
  }
  function tick(ts) {
    if (!t0) t0 = ts;
    var p = motionOn() ? clamp((ts - t0) / DUR, 0, 1) : 1;
    paint(p);
    if (p < 1) requestAnimationFrame(tick); else done = true;
  }
  function play() { if (done || t0) return; if (!motionOn()) { done = true; paint(1); return; } requestAnimationFrame(tick); }
  new IntersectionObserver(function (es) { if (es[0].isIntersecting && !sec.hidden) play(); }, { threshold: .35 }).observe(sec);
  addEventListener("packrefresh", function () { if (!motionOn()) paint(1); });
  var mb = document.getElementById("motionBtn");
  if (mb) mb.addEventListener("click", function () { setTimeout(function () { if (!motionOn()) { done = true; paint(1); } }, 0); });
  paint(motionOn() ? 0 : 1);
})();
