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
  function src(i) { return "seq/" + set + "/" + String(i + 1).padStart(3, "0") + ".webp?v=2"; }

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

  // chapter 03 frames (64-102) are graded offline: the magenta / bright red backdrop is shifted to oxblood so it belongs to the brown film
  // hard cuts between chapters: the source crossfades (chocolate into a magenta strawberry, strawberry into cocoa) read as slime,
  // so each crossfade frame shows the last clean frame before it or the first clean frame after it (1-based frame numbers)
  // [first, last, cut point]: the cut lands where the chapter caption changes (choc.js chapterOf), so picture and words switch together
  var CUTS = [[35, 39, 36], [65, 69, 68], [97, 102, 99], [128, 133, 130], [161, 165, 162]];
  function frameFor(i) {
    var n = i + 1;
    for (var k = 0; k < CUTS.length; k++) {
      var c = CUTS[k];
      if (n >= c[0] && n <= c[1]) { n = n < c[2] ? c[0] - 1 : c[1] + 1; break; }
    }
    // phones: the portrait cut of chapter 02 (frames 40-64) is a brown smear with a pale blob, so chapters 01-02 share the
    // falling-chocolate shot (frames 1-34) played at half speed instead
    if (set === "m" && n <= 64) n = 1 + Math.round((n - 1) * 33 / 63);
    // phones: chapter 05 "the cut" (frames 130-161) opens and closes on a soft cocoa blur, so it plays only the sharp
    // knife-in-the-cake stretch (138-152); draw() frames it on the knife edge
    if (set === "m" && n >= 130 && n <= 161) n = 138 + Math.round((n - 130) * 14 / 31);
    // the film ends on its sharpest frame of the finished cake (189) instead of the softer dusting frames after it
    if (n > SHARPEST) n = SHARPEST;
    return n - 1;
  }
  var SHARPEST = 189;
  // horizontal focus per frame (object-position x): phones look at the knife edge during the cut
  function focusX(i) { var n = i + 1; return set === "m" && n >= 138 && n <= 152 ? 0.7 : 0.5; }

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
    var idx = frameFor(Math.min(COUNT - 1, Math.max(0, Math.round(p * (COUNT - 1)))));
    var im = nearest(idx);
    if (!im) return;
    if (idx === lastIdx && !force) return;
    lastIdx = idx;
    // object-fit: cover
    var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, H / ih);
    var dw = iw * s, dh = ih * s;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.drawImage(im, (W - dw) * focusX(idx), (H - dh) / 2, dw, dh);
  }

  window.FILM = { draw: draw, resize: resize, start: start, chapters: 6 };
})();
