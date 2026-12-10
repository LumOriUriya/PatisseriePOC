/* Scroll-scrubbed film: real macro footage cut into a frame sequence (seq/d for landscape, seq/m for portrait).
   FILM.draw(p) shows the frame for progress p (0..1), using the nearest loaded frame while the rest stream in. */
(function () {
  var cv = document.getElementById("film");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var COUNT = 197;
  var set = null, frames = [], W = 0, H = 0, DPR = 1, started = false, loaded = 0, lastIdx = -1, lastP = 0;
  var loadBar = document.querySelector("#filmLoad i");

  function pickSet() { return (innerWidth / innerHeight < 0.9) ? "m" : "d"; }
  function src(i) { return "seq/" + set + "/" + String(i + 1).padStart(3, "0") + ".webp"; }

  function start() {
    var s = pickSet();
    if (started && s === set) return;
    set = s; started = true; frames = new Array(COUNT); loaded = 0; lastIdx = -1;
    // coarse pass first (every 8th frame) so scrubbing works at once, then fill in
    var order = [];
    for (var step = 8; step >= 1; step = step === 8 ? 4 : step === 4 ? 2 : step === 2 ? 1 : 0) {
      for (var i = 0; i < COUNT; i += step) if (order.indexOf(i) < 0) order.push(i);
      if (step === 1) break;
    }
    var mySet = set, q = order.slice(), active = 0;
    function next() {
      while (active < 6 && q.length) {
        (function (i) {
          var im = new Image(); active++;
          im.decoding = "async";
          im.onload = function () { if (mySet !== set) return; frames[i] = im; loaded++; active--; if (loadBar) loadBar.style.transform = "scaleX(" + loaded / COUNT + ")"; if (loaded === COUNT && loadBar) loadBar.parentNode.classList.add("done"); if (Math.abs(i - lastIdx) < 10 || lastIdx < 0) draw(lastP, true); next(); };
          im.onerror = function () { active--; next(); };
          im.src = src(i);
        })(q.shift());
      }
    }
    next();
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    var b = cv.getBoundingClientRect();
    W = Math.max(1, b.width); H = Math.max(1, b.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    if (started) start();
    lastIdx = -1;
  }

  function nearest(i) {
    if (frames[i]) return frames[i];
    for (var d = 1; d < COUNT; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  }

  function draw(p, force) {
    if (!started) start();
    if (!W) resize();
    lastP = p;
    var idx = Math.min(COUNT - 1, Math.max(0, Math.round(p * (COUNT - 1))));
    var im = nearest(idx);
    if (!im) return;
    if (idx === lastIdx && !force) return;
    lastIdx = idx;
    // object-fit: cover
    var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, H / ih);
    var dw = iw * s, dh = ih * s;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  window.FILM = { draw: draw, resize: resize, start: start, chapters: 6 };
})();
