/* "Pack it" finale: after the cake hold the cake photo settles, the gold line-art box base rises around it and the lid
   closes; the ribbon and bow draw last. 2D only: one photo + one SVG outline, driven by the scroll through CSS variables.
   Motion off (button or prefers-reduced-motion) = the closed box, still. */
(function () {
  var html = document.documentElement, sec = document.getElementById("pack");
  if (!sec) return;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var out = function (t) { return 1 - Math.pow(1 - t, 3); };                  // ease-out cubic
  var motionOn = function () { return html.dataset.motion !== "off"; };
  var cur = 0, target = 0, raf = 0;

  function progress() {
    if (!motionOn()) return 1;
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 1;
  }
  function paint(p) {
    var st = sec.style;
    st.setProperty("--settle", out(seg(p, 0, .3)).toFixed(4));
    st.setProperty("--base", out(seg(p, .22, .52)).toFixed(4));
    st.setProperty("--lid", out(seg(p, .5, .8)).toFixed(4));
    st.setProperty("--rib", out(seg(p, .78, .95)).toFixed(4));
    sec.classList.toggle("closed", p > .9);
  }
  function loop() {
    raf = 0;
    cur += (target - cur) * (motionOn() ? .2 : 1);
    if (Math.abs(target - cur) < .0005) cur = target;
    paint(cur);
    if (cur !== target) raf = requestAnimationFrame(loop);
  }
  function update() {
    if (sec.hidden) return;
    var r = sec.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight * 1.5) { if (!motionOn()) { cur = target = 1; paint(1); } return; }
    target = progress();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  addEventListener("packrefresh", function () { cur = target = progress(); paint(cur); });
  var mb = document.getElementById("motionBtn");
  if (mb) mb.addEventListener("click", function () { setTimeout(function () { cur = target = progress(); paint(cur); }, 0); });
  cur = target = progress(); paint(cur);
})();
