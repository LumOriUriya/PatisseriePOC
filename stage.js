/* The layered cake stage: one real photograph of the house entremet, cut into its layers.
   Scroll assembles → shines → separates it into an exploded view with labelled layers (apricots fly out)
   → holds → reassembles to the final card. Layers only ever close up from the photo, never open wider,
   so nothing hidden in the photo is ever revealed. Motion off = the exploded view, still, with every label. */
(function () {
  var html = document.documentElement;
  var stage = document.getElementById("cake"), sticky = stage && stage.querySelector(".cake-sticky");
  if (!stage) return;
  var cv = document.getElementById("cakeCanvas"), cx = cv.getContext("2d");
  var heroEl = document.getElementById("cakeHero"), titleEl = document.getElementById("cakeTitle");
  var heroCta = heroEl.querySelector(".hero-cta");
  var finEl = document.getElementById("cakeFinal"), labels = [].slice.call(document.querySelectorAll("#cakeLabels li"));
  var motionOn = function () { return html.dataset.motion !== "off"; };

  // stage coordinates = the photo at 0.6 scale (1051 × 1402)
  var LAY = [[243, 113, 565, 314], [219, 401, 581, 241], [256, 618, 541, 167], [251, 761, 547, 202], [216, 942, 580, 199], [230, 1118, 593, 167]];
  var ASM = [528, 422, 328, 228, 119, 0];               // how far each layer moves down to sit on the next
  var ANCHOR = [311, 508, 683, 843, 1023];              // label height on each food layer (exploded)
  var EXP = { x0: 210, x1: 816, y0: 105, y1: 1290 }, ASB = { x0: 214, x1: 822, y0: 636, y1: 1290 };
  var imgs = [], apricot = new Image(), ready = 0, started = false, T0 = performance.now();
  var shineC = document.createElement("canvas"), shineX = shineC.getContext("2d");
  // living hold (2026-12-20): while the cake stands assembled it plays real footage of itself (AI video image-to-video from
  // this exact assembled still: a light sweep over the honey glaze, honey running down, gold leaf sparkling), eased back
  // to frame 0 = the still. Drawn only inside the cake's own silhouette (img/cake/clip-mask.png), so the street behind
  // never changes. Box in stage coords: x 88, y 533, 860 square. Motion off never downloads it.
  var CLIP = { x: 88, y: 533, s: 860 }, CV = "1", clipA = 0, clipSet = "", clipGo = false, clipWd = 0, clipT = 0;
  var clipV = document.createElement("video"), clipMask = new Image(), clipC = document.createElement("canvas"), clipX = clipC.getContext("2d");
  clipV.muted = true; clipV.defaultMuted = true; clipV.loop = true; clipV.playsInline = true; clipV.preload = "none";
  clipV.setAttribute("muted", ""); clipV.setAttribute("playsinline", ""); clipV.setAttribute("aria-hidden", "true"); clipV.tabIndex = -1;
  clipV.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
  clipV.addEventListener("playing", function () { clipGo = true; });
  document.body.appendChild(clipV);
  function clipSrc() {
    if (!motionOn()) return;
    var st = window.innerWidth <= 900 ? "m" : "d"; if (st === clipSet) return;
    clipSet = st; clipGo = false; clipV.src = "video/cake-" + st + ".mp4?v=" + CV; clipV.preload = "auto";
    if (!clipMask.src) clipMask.src = "img/cake/clip-mask.png?v=" + CV;
  }

  function start() {
    if (started) return; started = true;
    LAY.forEach(function (_, k) {
      var im = new Image(); im.decoding = "async";
      im.onload = function () { ready++; if (ready === LAY.length) { stage.classList.add("ready"); paint(cur); } };
      im.src = "img/cake/l" + k + ".webp"; imgs[k] = im;
    });
    apricot.src = "img/cake/apricot.webp";
    clipSrc();
  }

  var W = 0, H = 0, DPR = 1;
  function resize() {
    var r = sticky.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + "px"; cv.style.height = H + "px";
  }

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  // burst: three apricot halves leave the crown on one shared arc, always toward the side away from the labels
  // [angle for LTR (labels on the right, so they fly left), reach, scale, spin]
  var BURST = [[-168, 420, .95, -30], [-156, 360, .85, 20], [-144, 300, .8, -15]];

  function layout(e, pFin) {
    var wide = W >= 1100 && H >= 600, rtl = html.dir === "rtl";
    var hdr = 104;
    var heroBox = heroEl.getBoundingClientRect(), titleBox = titleEl.getBoundingClientRect(), sBox = sticky.getBoundingClientRect();
    var heroOn = !motionOn() ? 1 : clamp(1 - seg(cur, .03, .1), 0, 1);
    var topTitle = titleBox.bottom - sBox.top + 18;
    var top = wide ? lerp(hdr + 24, topTitle, 1 - heroOn) : lerp(heroBox.bottom - sBox.top + 16, topTitle, 1 - heroOn);
    // hold 3: on wide screens with motion the title, price and CTA sit beside the cake (the cake moves to the other side);
    // everywhere else they sit under it, and the cake is fitted above the card's measured top, so nothing ever covers the cake
    var side = wide && motionOn();
    var finTop = finEl.offsetTop || (H - 200);
    var bottomReserve = side ? 36 : lerp(wide ? 36 : 64, Math.max(wide ? 36 : 64, H - finTop + 14), pFin);
    if (wide && motionOn()) bottomReserve += 64 * heroOn;       // the large opening cake stays clear of the cake/chocolate switch
    var availH = Math.max(160, H - top - bottomReserve);
    var labelCol = wide ? Math.min(340, W * .26) : Math.max(118, W * .33), GAP = 30;
    // opening hold on wide screens (2026-12-20): the cake (playing its real footage) is shown large, not shrunk, so the
    // hero reads as video at first sight; it settles to the build size as the visitor scrolls
    var cakeW = wide ? W * lerp(.42, .5, motionOn() ? heroOn : 0) : lerp(W * .84, W - labelCol - GAP - 16, e);
    var box = { x0: lerp(ASB.x0, EXP.x0, e), x1: lerp(ASB.x1, EXP.x1, e), y0: lerp(ASB.y0, EXP.y0, e), y1: lerp(ASB.y1, EXP.y1, e) };
    var bw = box.x1 - box.x0, bh = box.y1 - box.y0;
    var s = Math.min(availH / bh, cakeW / bw) * 1 * (side ? lerp(1, .9, pFin) : 1);
    var cxT;
    if (wide) cxT = W / 2 + (rtl ? 1 : -1) * W * .06 * e + (rtl ? -1 : 1) * W * (motionOn() ? .145 : .02) * heroOn + (side ? (rtl ? -1 : 1) * W * .13 * pFin : 0);
    else { var half = (W - labelCol - GAP - 16) / 2; cxT = rtl ? lerp(W / 2, W - 8 - half, e) : lerp(W / 2, 8 + half, e); }
    var cyT = top + availH / 2;
    return { s: s, ox: cxT - (box.x0 + bw / 2) * s, oy: cyT - (box.y0 + bh / 2) * s, wide: wide, rtl: rtl, labelCol: labelCol, side: side };
  }

  var cur = 0;
  function paint(p) {
    if (!W) resize();
    var still = !motionOn();
    if (still) p = .66;
    var e = ease(seg(p, .2, .5)) * (1 - ease(seg(p, .78, .92)));   // 0 assembled → 1 exploded → 0
    var pFin = still ? 1 : seg(p, .9, .97);
    finEl.classList.toggle("side", W >= 1100 && H >= 600 && motionOn());
    // the exploded view breathes: the layers close up 3.5% and open again (never wider than the photo) on a 5 s cycle (labels follow their layers)
    var now0 = (performance.now() - T0) / 1000;
    if (!still && e > .6) e = e - .035 * e * (.5 - .5 * Math.cos(now0 * 2 * Math.PI / 5));
    var L = layout(Math.min(1, e), pFin);
    // living hold: the cake never freezes. While assembled (opening and order holds) it floats 2.5 px on a slow breath;
    // at every hold a light sweep crosses the honey glaze every 5.5 s. Time-based, so it runs while the visitor idles.
    var now = (performance.now() - T0) / 1000, idle = still ? 0 : 1;
    // the clip takes the assembled holds (opening and order), outside the scroll-driven shine
    var wantClip = !still && !stage.hidden && e < .01 && (p < .1 || p > .9) && !document.hidden;
    if (wantClip) {
      clipSrc();
      if (clipV.paused && now - clipWd > .7) { clipWd = now; if (clipA === 0) { try { clipV.currentTime = 0; } catch (er) {} } var pr = clipV.play(); if (pr && pr.catch) pr.catch(function () {}); }
      if (!clipGo && !clipV.paused && clipV.readyState >= 3 && clipV.currentTime > 0) clipGo = true;
    }
    var clipOn = wantClip && clipGo && clipV.readyState >= 2 && clipMask.complete && clipMask.naturalWidth > 0;
    var dtc = clipT ? Math.min(.1, now - clipT) : 0; clipT = now;
    clipA = clamp(clipA + (clipOn ? 1 : -1) * dtc / .45, 0, 1);
    if (!wantClip && clipA === 0 && !clipV.paused) { clipV.pause(); clipGo = false; }
    L.oy += idle * (1 - e) * (1 - clipA) * 2.5 * Math.sin(now * 2 * Math.PI / 6.4);   // no code breath under the footage
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.clearRect(0, 0, W, H);
    if (ready < LAY.length) return;

    // floor glow + shadow under the base
    var b = LAY[5], fx = L.ox + (b[0] + b[2] / 2) * L.s, fy = L.oy + (b[1] + b[3] * .78) * L.s;
    var g = cx.createRadialGradient(fx, fy, 0, fx, fy, b[2] * .7 * L.s);
    g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    cx.save(); cx.translate(fx, fy); cx.scale(1, .22); cx.translate(-fx, -fy);
    cx.fillStyle = g; cx.beginPath(); cx.arc(fx, fy, b[2] * .7 * L.s, 0, 7); cx.fill(); cx.restore();
    // soft contact shadow right under the board, so the cake sits on something
    var cy2 = L.oy + (b[1] + b[3] * .9) * L.s, rx = b[2] * .5 * L.s;
    var g2 = cx.createRadialGradient(fx, cy2, 0, fx, cy2, rx);
    g2.addColorStop(0, "rgba(0,0,0,.7)"); g2.addColorStop(.6, "rgba(0,0,0,.35)"); g2.addColorStop(1, "rgba(0,0,0,0)");
    cx.save(); cx.translate(fx, cy2); cx.scale(1, .09); cx.translate(-fx, -cy2);
    cx.fillStyle = g2; cx.beginPath(); cx.arc(fx, cy2, rx, 0, 7); cx.fill(); cx.restore();

    // layers, bottom first; each sits ASM[k]·(1-e) lower than in the photo
    var shine = seg(p, .1, .22), lift = 0;
    if (!(shine > 0 && shine < 1) && idle && clipA === 0) { var ph = (now % 4) / 2.6; shine = ph < 1 ? ph : 0; }
    for (var k = LAY.length - 1; k >= 0; k--) {
      var l = LAY[k], dy = ASM[k] * (1 - e);
      var x = L.ox + l[0] * L.s, y = L.oy + (l[1] + dy) * L.s, w = l[2] * L.s, h = l[3] * L.s;
      if (k === 0 && shine > 0 && shine < 1 && !still) {
        drawShine(imgs[0], shine); cx.drawImage(shineC, x, y, w, h);
      } else cx.drawImage(imgs[k], x, y, w, h);
    }

    if (clipA > 0) {                                 // the footage, cut to the cake's silhouette, over the drawn layers
      var cs = CLIP.s * L.s, cw = Math.min(1080, Math.round(cs * DPR));
      if (clipC.width !== cw) { clipC.width = clipC.height = cw; }
      clipX.globalCompositeOperation = "source-over"; clipX.clearRect(0, 0, cw, cw);
      clipX.drawImage(clipV, 0, 0, cw, cw);
      clipX.globalCompositeOperation = "destination-in"; clipX.drawImage(clipMask, 0, 0, cw, cw);
      cx.globalAlpha = clipA; cx.drawImage(clipC, L.ox + CLIP.x * L.s, L.oy + CLIP.y * L.s, cs, cs); cx.globalAlpha = 1;
    }

    // apricot burst
    var bt = seg(p, .3, .62);
    if (bt > 0 && bt < 1 && apricot.complete && !still) {
      var c0x = 525, c0y = 205 + ASM[0] * (1 - e), sB = sticky.getBoundingClientRect();
      // rectangles the fruit must never cross: the section title and every label (screen coords relative to the stage)
      var keepOut = [titleEl].concat(labels).map(function (el) { var r = el.getBoundingClientRect(); return { x0: r.left - sB.left - 12, x1: r.right - sB.left + 12, y0: r.top - sB.top - 12, y1: r.bottom - sB.top + 12 }; });
      BURST.forEach(function (q, i) {
        var t = clamp(bt * 1.15 - i * .04, 0, 1), te = 1 - Math.pow(1 - t, 3);
        var a = (L.rtl ? 180 - q[0] : q[0]) * Math.PI / 180, R = q[1] * te;
        var px = c0x + Math.cos(a) * R * 1.25, py = c0y + Math.sin(a) * R * .7 + 420 * t * t;
        var out = seg(t, .62, 1), sc = q[2] * (.35 + .65 * te) * (1 - out), al = Math.min(1, t * 5) * (1 - seg(out, .6, 1));
        if (sc <= .02) return;
        var sw = apricot.width * sc * L.s, sh = apricot.height * sc * L.s;
        var ax = L.ox + px * L.s, ay0 = L.oy + py * L.s, hr = Math.max(sw, sh) / 2;
        if (keepOut.some(function (k) { return ax + hr > k.x0 && ax - hr < k.x1 && ay0 + hr > k.y0 && ay0 - hr < k.y1; })) return;
        cx.save(); cx.globalAlpha = al;
        cx.translate(L.ox + px * L.s, L.oy + py * L.s); cx.rotate((q[3] + 160 * te * (i % 2 ? 1 : -1)) * Math.PI / 180);
        cx.drawImage(apricot, -sw / 2, -sh / 2, sw, sh); cx.restore();
      });
    }

    // leader lines + labels
    var labelX = L.wide ? (L.rtl ? L.ox + EXP.x0 * L.s - 48 : L.ox + EXP.x1 * L.s + 48) : (L.rtl ? 8 + L.labelCol : W - L.labelCol - 8);
    cx.lineWidth = 1;
    labels.forEach(function (li, i) {
      var vis = still ? 1 : clamp((e - .3 - i * .11) / .2, 0, 1);
      var l = LAY[i], ay = L.oy + (ANCHOR[i] + ASM[i] * (1 - e)) * L.s;
      var edge = L.rtl ? L.ox + (l[0] + 8) * L.s : L.ox + (l[0] + l[2] - 8) * L.s;
      var endX = L.rtl ? labelX + 4 : labelX - 10;
      if (vis > 0) {
        var gx = edge + (endX - edge) * vis;
        cx.strokeStyle = "rgba(214,178,120," + (.85 * vis) + ")";
        cx.beginPath(); cx.moveTo(edge, ay + .5); cx.lineTo(gx, ay + .5); cx.stroke();
        cx.fillStyle = "rgba(214,178,120," + vis + ")";
        cx.beginPath(); cx.arc(edge, ay + .5, 2.2, 0, 7); cx.fill();
      }
      li.style.opacity = vis;
      li.style.transform = "translate(" + (L.rtl ? labelX - W : labelX) + "px," + (ay - (L.wide ? 13 : 9)) + "px)";
      li.style.width = (L.wide ? 300 : L.labelCol) + "px";
      li.classList.toggle("on", vis > .5);
    });

    heroEl.style.opacity = still ? 1 : clamp(1 - seg(p, .03, .075), 0, 1);
    heroCta.toggleAttribute("inert", !still && p > .075);   // the h1 stays in the a11y tree (axe page-has-heading-one); only its links leave the tab order
    titleEl.style.opacity = still ? 0 : seg(p, .085, .14) * (L.side ? 1 - pFin : 1);
    finEl.classList.toggle("on", still || pFin > .4);
    if (!still) finEl.toggleAttribute("inert", pFin <= .4); else finEl.removeAttribute("inert");
  }

  function drawShine(img, t) {
    if (shineC.width !== img.naturalWidth) { shineC.width = img.naturalWidth; shineC.height = img.naturalHeight; }
    var w = shineC.width, h = shineC.height;
    shineX.globalCompositeOperation = "source-over"; shineX.clearRect(0, 0, w, h); shineX.drawImage(img, 0, 0);
    shineX.globalCompositeOperation = "source-atop";
    var x = -w * .4 + t * w * 1.8;
    var g = shineX.createLinearGradient(x - w * .22, 0, x + w * .22, h * .35);
    g.addColorStop(0, "rgba(255,236,190,0)"); g.addColorStop(.5, "rgba(255,240,205,.38)"); g.addColorStop(1, "rgba(255,236,190,0)");
    shineX.fillStyle = g; shineX.fillRect(0, 0, w, h);
  }

  function progress() {
    var r = stage.getBoundingClientRect(), span = stage.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  var target = 0, raf = 0;
  // one rAF clock while the stage is on screen: time-based scroll glide + the living hold (glaze light, breath)
  var inView = true, lastT = 0;
  function loop(ts) {
    raf = 0;
    var dt = lastT ? Math.min(64, ts - lastT) : 16; lastT = ts;
    cur += (target - cur) * (1 - Math.exp(-dt / 90));
    if (Math.abs(target - cur) < .0005) cur = target;
    paint(cur);
    if (cur !== target || (inView && motionOn() && !stage.hidden && !document.hidden)) raf = requestAnimationFrame(loop);
    else lastT = 0;
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
    inView = en[0].isIntersecting;
    if (inView && !raf) raf = requestAnimationFrame(loop);
  }).observe(stage);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && inView && !raf) raf = requestAnimationFrame(loop); });
  var mbtn = document.getElementById("motionBtn");
  if (mbtn) mbtn.addEventListener("click", function () { setTimeout(function () { if (!raf) raf = requestAnimationFrame(loop); paint(cur); }, 0); });
  function onScroll() {
    var r = stage.getBoundingClientRect();
    if (r.bottom < -200 || r.top > window.innerHeight * 2) return;
    start();
    target = progress();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { resize(); paint(cur); });
  window.STAGE = { clip: function () { return { a: +clipA.toFixed(2), t: +clipV.currentTime.toFixed(2), playing: !clipV.paused && clipGo }; }, refresh: function () { resize(); cur = target = progress(); paint(cur); if (!raf) raf = requestAnimationFrame(loop); } };
  start(); resize(); target = cur = progress(); paint(cur);
})();
