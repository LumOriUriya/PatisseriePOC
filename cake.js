/* The signature entremet, drawn on canvas and assembled layer by layer as the visitor scrolls.
   Original procedural drawing (no images). CAKE.draw(p) with p in 0..1; p = 1 is the finished cake. */
(function () {
  var cv = document.getElementById("cake");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1;

  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  // layers bottom → top: [height factor, side colors (light, mid, dark), top color, texture]
  var LAYERS = [
    { h: .12, c: ["#e3b26a", "#c98d43", "#8a5a26"], top: "#d9a45c", tex: "crumb", r: 1.02 },
    { h: .19, c: ["#f3dc9c", "#e2c27a", "#a88748"], top: "#f0d690", tex: "sponge" },
    { h: .10, c: ["#d63d55", "#a3243b", "#5e0f20"], top: "#b72b45", tex: "seeds" },
    { h: .30, c: ["#fff8ec", "#f1e4cc", "#bfae92"], top: "#fbf2e2", tex: "smooth" },
    { h: .11, c: ["#6b3a26", "#4a2416", "#22100a"], top: "#55301f", tex: "smooth" }
  ];
  var N = 8; // 5 layers + glaze + finish + box

  var tex = {};
  function makeTextures() {
    var r = rnd(7);
    ["crumb", "sponge", "seeds"].forEach(function (k) {
      var c = document.createElement("canvas"); c.width = 512; c.height = 128;
      var x = c.getContext("2d");
      for (var i = 0; i < (k === "seeds" ? 160 : 900); i++) {
        var px = r() * 512, py = r() * 128;
        if (k === "crumb") { x.fillStyle = r() > .5 ? "rgba(120,70,25,.35)" : "rgba(255,230,170,.35)"; x.beginPath(); x.arc(px, py, .6 + r() * 1.8, 0, 7); x.fill(); }
        if (k === "sponge") { x.fillStyle = "rgba(140,105,45," + (.15 + r() * .25) + ")"; x.beginPath(); x.ellipse(px, py, .8 + r() * 2.4, .6 + r() * 1.4, 0, 0, 7); x.fill(); }
        if (k === "seeds") { x.fillStyle = "rgba(255,210,180,.55)"; x.beginPath(); x.ellipse(px, py, 1.6, 1, r() * 3, 0, 7); x.fill(); }
      }
      tex[k] = ctx.createPattern(c, "repeat");
    });
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    var b = cv.getBoundingClientRect();
    W = Math.max(1, b.width); H = Math.max(1, b.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    makeTextures();
  }

  function ease(t) { t = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - t, 3); }
  function bounce(t) { // falls, lands, tiny squash
    t = Math.min(1, Math.max(0, t));
    if (t < .7) return ease(t / .7);
    var u = (t - .7) / .3; return 1 + Math.sin(u * Math.PI) * .035 * (1 - u);
  }

  // cylinder side + top. y = bottom center line, h = height, R = radius, k = ellipse ratio
  function cylinder(cx, y, R, h, k, L, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    var g = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
    g.addColorStop(0, L.c[2]); g.addColorStop(.28, L.c[1]); g.addColorStop(.5, L.c[0]); g.addColorStop(.72, L.c[1]); g.addColorStop(1, L.c[2]);
    ctx.beginPath();
    ctx.moveTo(cx - R, y - h);
    ctx.lineTo(cx - R, y);
    ctx.ellipse(cx, y, R, R * k, 0, Math.PI, 0, true);
    ctx.lineTo(cx + R, y - h);
    ctx.ellipse(cx, y - h, R, R * k, 0, 0, Math.PI, false);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    if (L.tex && tex[L.tex]) { ctx.save(); ctx.clip(); ctx.fillStyle = tex[L.tex]; ctx.globalAlpha = alpha * .9; ctx.translate(cx - R, y - h); ctx.fillRect(0, -R * k, R * 2, h + R * k * 2); ctx.restore(); }
    // soft vertical shading inside the side for depth
    var sh = ctx.createLinearGradient(0, y - h, 0, y + R * k);
    sh.addColorStop(0, "rgba(255,255,255,.10)"); sh.addColorStop(1, "rgba(0,0,0,.18)");
    ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(cx - R, y - h); ctx.lineTo(cx - R, y); ctx.ellipse(cx, y, R, R * k, 0, Math.PI, 0, true); ctx.lineTo(cx + R, y - h); ctx.ellipse(cx, y - h, R, R * k, 0, 0, Math.PI, false); ctx.fill();
    // top
    var tg = ctx.createRadialGradient(cx - R * .3, y - h - R * k * .4, R * .1, cx, y - h, R);
    tg.addColorStop(0, shade(L.top, 18)); tg.addColorStop(1, shade(L.top, -18));
    ctx.beginPath(); ctx.ellipse(cx, y - h, R, R * k, 0, 0, Math.PI * 2); ctx.fillStyle = tg; ctx.fill();
    if (L.tex && tex[L.tex]) { ctx.save(); ctx.clip(); ctx.fillStyle = tex[L.tex]; ctx.globalAlpha = alpha * .6; ctx.fillRect(cx - R, y - h - R * k, R * 2, R * k * 2); ctx.restore(); }
    ctx.restore();
  }

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function plate(cx, y, R, k) {
    // shadow
    var s = ctx.createRadialGradient(cx, y + R * k * .5, R * .2, cx, y + R * k * .5, Math.min(R * 1.7, W / 2 - 2));
    s.addColorStop(0, "rgba(0,0,0,.45)"); s.addColorStop(1, "rgba(0,0,0,0)"); var SR = Math.min(R * 1.7, W / 2 - 2);
    ctx.fillStyle = s; ctx.beginPath(); ctx.ellipse(cx, y + R * k * .55, SR, R * k * 1.7, 0, 0, 7); ctx.fill();
    // porcelain rim
    ctx.beginPath(); ctx.ellipse(cx, y + 6, R * 1.42, R * k * 1.42, 0, 0, 7); ctx.fillStyle = "#cbbfb0"; ctx.fill();
    var g = ctx.createLinearGradient(cx - R * 1.4, 0, cx + R * 1.4, 0);
    g.addColorStop(0, "#d9cfc2"); g.addColorStop(.45, "#fffdf8"); g.addColorStop(1, "#cfc4b6");
    ctx.beginPath(); ctx.ellipse(cx, y, R * 1.4, R * k * 1.4, 0, 0, 7); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, y + 2, R * 1.1, R * k * 1.1, 0, 0, 7); ctx.strokeStyle = "rgba(160,140,120,.35)"; ctx.lineWidth = 1; ctx.stroke();
    // gold hairline
    ctx.beginPath(); ctx.ellipse(cx, y, R * 1.36, R * k * 1.36, 0, 0, 7); ctx.strokeStyle = "rgba(201,164,106,.8)"; ctx.lineWidth = 1.2; ctx.stroke();
  }

  var DRIPS = (function () { var r = rnd(11), a = []; for (var i = 0; i < 15; i++) a.push({ th: .08 + i / 14 * (Math.PI - .16) + (r() - .5) * .12, len: Math.pow(r(), 1.6) * .62 + .06, w: .026 + r() * .024 }); return a; })();

  function glaze(cx, topY, R, k, t, bodyH) {
    if (t <= 0) return;
    var Rg = R * 1.012;
    var spread = ease(Math.min(1, t / .45));
    // glossy top (pours from center outward)
    ctx.save();
    var gr = ctx.createRadialGradient(cx - R * .25, topY - R * k * .35, 2, cx, topY, Rg);
    gr.addColorStop(0, "#d2465f"); gr.addColorStop(.55, "#8f1730"); gr.addColorStop(1, "#4c0716");
    ctx.beginPath(); ctx.ellipse(cx, topY, Rg * spread, Rg * k * spread, 0, 0, 7); ctx.fillStyle = gr; ctx.fill();
    // drips + rim band once it reaches the edge
    var d = ease((t - .35) / .65);
    if (d > 0) {
      var band = 8 + 6 * d;
      ctx.beginPath(); ctx.moveTo(cx - Rg, topY); ctx.ellipse(cx, topY, Rg, Rg * k, 0, Math.PI, 0, true);
      ctx.lineTo(cx + Rg, topY + band); ctx.ellipse(cx, topY + band, Rg, Rg * k, 0, 0, Math.PI, false); ctx.closePath();
      var bg = ctx.createLinearGradient(cx - Rg, 0, cx + Rg, 0);
      bg.addColorStop(0, "#3d0510"); bg.addColorStop(.3, "#8a1630"); bg.addColorStop(.48, "#cf4a63"); bg.addColorStop(.7, "#7b1129"); bg.addColorStop(1, "#3d0510");
      ctx.fillStyle = bg; ctx.fill();
      DRIPS.forEach(function (dp) {
        var x = cx + Rg * Math.cos(dp.th), y0 = topY + Rg * k * Math.sin(dp.th) + band - 2;
        var L = dp.len * bodyH * d, w = Rg * dp.w * (0.6 + 0.4 * Math.sin(dp.th));
        var sideLight = Math.sin(dp.th);
        ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x - w * .85, y0 + L); ctx.arc(x, y0 + L, w * .85, Math.PI, 0, true); ctx.lineTo(x + w, y0); ctx.closePath();
        ctx.fillStyle = sideLight > .7 ? "#9a1b36" : "#5e0b1d"; ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - w * .3, y0 + L * .5, w * .18, L * .35, 0, 0, 7); ctx.fillStyle = "rgba(255,190,200," + (.25 * sideLight) + ")"; ctx.fill();
      });
    }
    // specular highlight on top
    ctx.globalAlpha = .55 * spread;
    ctx.beginPath(); ctx.ellipse(cx - R * .32, topY - R * k * .32, R * .32 * spread, R * k * .12 * spread, -.12, 0, 7);
    var hl = ctx.createRadialGradient(cx - R * .32, topY - R * k * .32, 1, cx - R * .32, topY - R * k * .32, R * .32);
    hl.addColorStop(0, "rgba(255,255,255,.9)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl; ctx.fill();
    ctx.restore();
  }

  // raspberry lying on its side: a domed cone of drupelets with a hollow end facing the viewer
  var RB = (function () { var r = rnd(5), a = []; for (var i = 0; i < 26; i++) a.push([r(), r()]); return a; })();
  function raspberry(x, y, s, a, tilt) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(tilt || 0);
    var sh = ctx.createRadialGradient(0, s * .7, 1, 0, s * .7, s * 1.2); sh.addColorStop(0, "rgba(40,0,8,.55)"); sh.addColorStop(1, "rgba(40,0,8,0)");
    ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(0, s * .72, s * 1.2, s * .38, 0, 0, 7); ctx.fill();
    var body = ctx.createRadialGradient(-s * .3, -s * .35, s * .1, 0, 0, s * 1.05);
    body.addColorStop(0, "#e2405e"); body.addColorStop(.6, "#a3123a"); body.addColorStop(1, "#4f0418");
    ctx.beginPath(); ctx.ellipse(0, 0, s * .92, s * .8, 0, 0, 7); ctx.fillStyle = body; ctx.fill();
    // drupelets: rings around the dome, smaller toward the rim
    for (var ring = 0; ring < 3; ring++) {
      var rr = (ring + .6) / 3.2, cnt = 5 + ring * 5;
      for (var i = 0; i < cnt; i++) {
        var an = i / cnt * Math.PI * 2 + ring * .5, px = Math.cos(an) * s * .8 * rr, py = Math.sin(an) * s * .7 * rr - s * .05;
        var d = s * (.3 - ring * .055);
        var g = ctx.createRadialGradient(px - d * .35, py - d * .4, d * .05, px, py, d);
        g.addColorStop(0, "#ff9aad"); g.addColorStop(.35, "#e0294f"); g.addColorStop(1, "#7a0a26");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, d, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(px - d * .35, py - d * .4, d * .16, 0, 7); ctx.fill();
      }
    }
    // hollow end
    ctx.fillStyle = "#5a0417"; ctx.beginPath(); ctx.ellipse(0, -s * .02, s * .16, s * .12, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  function macaron(x, y, s, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
    function shell(oy, top) {
      var g = ctx.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, "#d9c4a4"); g.addColorStop(.45, "#fbf0dc"); g.addColorStop(1, "#cbb38f");
      ctx.beginPath(); ctx.ellipse(0, oy, s, s * .34, 0, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, oy - s * .1, s * .96, s * .3, 0, 0, 7); ctx.fillStyle = top ? "#fff6e6" : g; ctx.fill();
      // feet
      ctx.fillStyle = "rgba(200,170,130,.9)"; for (var i = -8; i <= 8; i++) { ctx.beginPath(); ctx.arc(i / 8 * s * .95, oy + s * .2 * Math.sqrt(1 - Math.pow(i / 8, 2)), s * .045, 0, 7); ctx.fill(); }
    }
    shell(0, false);
    ctx.beginPath(); ctx.ellipse(0, -s * .2, s * .9, s * .28, 0, 0, 7); ctx.fillStyle = "#f6e7c8"; ctx.fill();
    shell(-s * .38, true);
    ctx.restore();
  }

  function gold(x, y, s, rot, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    var g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, "#fff1b8"); g.addColorStop(.5, "#d8a93c"); g.addColorStop(1, "#8c6416");
    ctx.beginPath(); ctx.moveTo(-s, -s * .2); ctx.lineTo(-s * .2, -s * .9); ctx.lineTo(s * .7, -s * .5); ctx.lineTo(s, s * .3); ctx.lineTo(s * .1, s * .8); ctx.lineTo(-s * .8, s * .5); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
  }


  /* ---------- floating ingredients: drift past the cake with parallax depth, each tied to its step ---------- */
  function almond(x, y, s, rot, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    var g = ctx.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, "#5a3115"); g.addColorStop(.45, "#b0743c"); g.addColorStop(1, "#4a280f");
    ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.bezierCurveTo(s * .9, -s * .6, s * .8, s * .8, 0, s); ctx.bezierCurveTo(-s * .8, s * .8, -s * .9, -s * .6, 0, -s * 1.3);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(40,18,6,.45)"; ctx.lineWidth = Math.max(.6, s * .06); for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * s * .25, -s * .9); ctx.quadraticCurveTo(i * s * .45, 0, i * s * .2, s * .8); ctx.stroke(); }
    ctx.restore();
  }
  function shard(x, y, s, rot, a, white) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-s, -s * .5); ctx.lineTo(s * .3, -s * .9); ctx.lineTo(s, -s * .1); ctx.lineTo(s * .5, s * .8); ctx.lineTo(-s * .7, s * .6); ctx.closePath();
    var g = ctx.createLinearGradient(-s, -s, s, s);
    if (white) { g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#d8d2c8"); } else { g.addColorStop(0, "#6b3b25"); g.addColorStop(.5, "#2e150b"); g.addColorStop(1, "#140803"); }
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = white ? "rgba(255,255,255,.8)" : "rgba(255,210,170,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s, -s * .5); ctx.lineTo(s * .3, -s * .9); ctx.stroke();
    ctx.restore();
  }
  function vanilla(x, y, s, rot, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.lineCap = "round"; ctx.strokeStyle = "#2a160c"; ctx.lineWidth = s * .32;
    ctx.beginPath(); ctx.moveTo(-s * 2.4, 0); ctx.quadraticCurveTo(0, -s * .7, s * 2.4, s * .2); ctx.stroke();
    ctx.strokeStyle = "rgba(160,110,70,.5)"; ctx.lineWidth = s * .08;
    ctx.beginPath(); ctx.moveTo(-s * 2.2, -s * .08); ctx.quadraticCurveTo(0, -s * .78, s * 2.2, s * .1); ctx.stroke();
    // a vanilla flower
    ctx.translate(s * 2.4, s * .2); ctx.fillStyle = "#f6edd0";
    for (var i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.ellipse(s * .45, 0, s * .45, s * .2, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#e7c45a"; ctx.beginPath(); ctx.arc(0, 0, s * .16, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drop(x, y, s, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
    var g = ctx.createRadialGradient(-s * .3, -s * .2, 1, 0, 0, s * 1.2); g.addColorStop(0, "#ff8fa3"); g.addColorStop(.4, "#c0304e"); g.addColorStop(1, "#4c0716");
    ctx.beginPath(); ctx.moveTo(0, -s * 1.6); ctx.bezierCurveTo(s * .9, -s * .3, s, s * .9, 0, s); ctx.bezierCurveTo(-s, s * .9, -s * .9, -s * .3, 0, -s * 1.6);
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
  }
  function salt(x, y, s, rot, a) {
    ctx.save(); ctx.globalAlpha = a * .9; ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "#fbf7f0"; ctx.beginPath(); ctx.moveTo(-s, -s * .3); ctx.lineTo(0, -s); ctx.lineTo(s, -s * .2); ctx.lineTo(s * .4, s * .8); ctx.lineTo(-s * .8, s * .5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  var FLOAT = (function () {
    var r = rnd(23), a = [];
    var kinds = ["salt", "almond", "rasp", "vanilla", "choc", "drop", "gold"];
    kinds.forEach(function (k, step) {
      var n = k === "vanilla" ? 3 : k === "salt" || k === "gold" ? 7 : 5;
      for (var i = 0; i < n; i++) {
        var side = i % 2 ? 1 : -1, z = .55 + r() * 1.0;
        a.push({ k: k, step: step, z: z, side: side, xo: .55 + r() * .45, yo: r(), rot: r() * 6, spin: (r() - .5) * 2, s: (k === "salt" ? 7 : k === "gold" ? 9 : k === "vanilla" ? 13 : 17) * z });
      }
    });
    return a.sort(function (p, q) { return p.z - q.z; });
  })();
  function floaters(p, cx, cy, R, front) {
    var seg = 1 / N;
    FLOAT.forEach(function (f) {
      if ((f.z > 1.15) !== front) return;
      var c = (f.step + .5) * seg, d = (p - c) / seg;           // -1..1 around its own step
      if (d < -1.6 || d > 1.6) return;
      var a = Math.max(0, 1 - Math.abs(d) / 1.6) * (front ? .9 : .75);
      var x = cx + f.side * (R * 1.25 + f.xo * Math.max(40, W / 2 - R * 1.25 - 20)) * (front ? 1 : .92);
      x = Math.max(12, Math.min(W - 12, x));
      var y = cy + (f.yo - .5) * H * .7 - d * H * .32 * f.z;     // drift upward as you scroll, faster when nearer
      var rot = f.rot + d * f.spin;
      if (f.k === "almond") almond(x, y, f.s, rot, a);
      else if (f.k === "rasp") raspberry(x, y, f.s, a, rot * .3);
      else if (f.k === "vanilla") vanilla(x, y, f.s, rot * .4, a);
      else if (f.k === "choc") shard(x, y, f.s, rot, a, f.side > 0 && f.z < .8);
      else if (f.k === "drop") drop(x, y, f.s * .7, a);
      else if (f.k === "gold") gold(x, y, f.s, rot, a);
      else salt(x, y, f.s, rot, a);
    });
  }

  /* ---------- the box: back rises behind, window front rises in front, lid floats down with a ribbon ---------- */
  function boxGeom(cx, baseY, R, k, cakeH) {
    var bw = Math.min(R * 3.05, W * .9), bh = cakeH + R * .75, yb = baseY + R * k * 1.65, D = bw * k * .62, inset = bw * .07;
    return { x0: cx - bw / 2, x1: cx + bw / 2, yb: yb, bh: bh, D: D, inset: inset, cx: cx };
  }
  function boxBack(g, e) {
    if (e <= 0) return;
    var h = g.bh * e, bx0 = g.x0 + g.inset, bx1 = g.x1 - g.inset, byb = g.yb - g.D;
    ctx.save();
    // back wall
    var bgc = ctx.createLinearGradient(0, byb - h, 0, byb); bgc.addColorStop(0, "#efe3d0"); bgc.addColorStop(1, "#cdbb9f");
    ctx.fillStyle = bgc; ctx.fillRect(bx0, byb - h, bx1 - bx0, h);
    // side walls (inner faces)
    ctx.fillStyle = "#dccab0";
    ctx.beginPath(); ctx.moveTo(g.x0, g.yb); ctx.lineTo(bx0, byb); ctx.lineTo(bx0, byb - h); ctx.lineTo(g.x0, g.yb - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c9b597";
    ctx.beginPath(); ctx.moveTo(g.x1, g.yb); ctx.lineTo(bx1, byb); ctx.lineTo(bx1, byb - h); ctx.lineTo(g.x1, g.yb - h); ctx.closePath(); ctx.fill();
    // floor
    ctx.fillStyle = "#bfa988"; ctx.beginPath(); ctx.moveTo(g.x0, g.yb); ctx.lineTo(bx0, byb); ctx.lineTo(bx1, byb); ctx.lineTo(g.x1, g.yb); ctx.closePath(); ctx.globalAlpha = e; ctx.fill();
    // gold hairline on the rim
    ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(201,164,106,.9)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(g.x0, g.yb - h); ctx.lineTo(bx0, byb - h); ctx.lineTo(bx1, byb - h); ctx.lineTo(g.x1, g.yb - h); ctx.stroke();
    ctx.restore();
  }
  function boxFront(g, e) {
    if (e <= 0) return;
    var h = g.bh * e, top = g.yb - h, w = g.x1 - g.x0;
    ctx.save();
    var fg = ctx.createLinearGradient(g.x0, 0, g.x1, 0); fg.addColorStop(0, "#e9dcc6"); fg.addColorStop(.5, "#fbf5ea"); fg.addColorStop(1, "#e2d3ba");
    // frame with a window (even-odd)
    var wx0 = g.x0 + w * .1, wx1 = g.x1 - w * .1, wy0 = top + h * .16, wy1 = g.yb - h * .2;
    ctx.beginPath(); ctx.rect(g.x0, top, w, h);
    if (wy1 > wy0) ctx.rect(wx0, wy0, wx1 - wx0, wy1 - wy0);
    ctx.fillStyle = fg; ctx.fill("evenodd");
    if (wy1 > wy0) {
      // acetate glare
      ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
      ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.beginPath(); ctx.moveTo(wx0 + (wx1 - wx0) * .15, wy1); ctx.lineTo(wx0 + (wx1 - wx0) * .32, wy1); ctx.lineTo(wx0 + (wx1 - wx0) * .52, wy0); ctx.lineTo(wx0 + (wx1 - wx0) * .35, wy0); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(201,164,106,.95)"; ctx.lineWidth = 1.2; ctx.strokeRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
    }
    // wordmark on the front
    ctx.fillStyle = "#6e5428"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var fs = Math.max(10, h * .1); ctx.font = "500 " + fs + "px 'Cormorant Garamond', serif";
    if ("letterSpacing" in ctx) ctx.letterSpacing = (fs * .35) + "px";
    if (h > 40) ctx.fillText("MIEL", g.cx + fs * .17, g.yb - h * .1);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.strokeStyle = "rgba(201,164,106,.95)"; ctx.lineWidth = 1.2; ctx.strokeRect(g.x0 + .5, top + .5, w - 1, h - 1);
    ctx.restore();
  }
  function lid(g, e, bob) {
    if (e <= 0) return;
    var lift = g.bh * .55 + (1 - e) * H * .75 + bob;
    var x0 = g.x0 - 6, x1 = g.x1 + 6, bx0 = g.x0 + g.inset - 4, bx1 = g.x1 - g.inset + 4;
    var yf = g.yb - g.bh - lift, yback = yf - g.D, rim = g.bh * .16;
    ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.6);
    // shadow cast on the cake area
    // top face
    var tg = ctx.createLinearGradient(0, yback, 0, yf); tg.addColorStop(0, "#f3e9d8"); tg.addColorStop(1, "#fffaf1");
    ctx.beginPath(); ctx.moveTo(x0, yf); ctx.lineTo(bx0, yback); ctx.lineTo(bx1, yback); ctx.lineTo(x1, yf); ctx.closePath(); ctx.fillStyle = tg; ctx.fill();
    // front rim
    var fg = ctx.createLinearGradient(x0, 0, x1, 0); fg.addColorStop(0, "#e2d3ba"); fg.addColorStop(.5, "#f8f0e2"); fg.addColorStop(1, "#dccbb0");
    ctx.fillStyle = fg; ctx.fillRect(x0, yf, x1 - x0, rim);
    ctx.strokeStyle = "rgba(201,164,106,.95)"; ctx.lineWidth = 1.2; ctx.strokeRect(x0 + .5, yf + .5, x1 - x0 - 1, rim - 1);
    // ribbon: front band + cross on top
    var rw = (x1 - x0) * .07, mx = g.cx;
    var rg = ctx.createLinearGradient(mx - rw, 0, mx + rw, 0); rg.addColorStop(0, "#6d0f25"); rg.addColorStop(.5, "#c43553"); rg.addColorStop(1, "#6d0f25");
    ctx.fillStyle = rg; ctx.fillRect(mx - rw / 2, yf, rw, rim);
    ctx.beginPath(); ctx.moveTo(mx - rw / 2, yf); ctx.lineTo(mx - rw * .4, yback); ctx.lineTo(mx + rw * .4, yback); ctx.lineTo(mx + rw / 2, yf); ctx.closePath(); ctx.fill();
    var ym = (yf + yback) / 2, hb = rw * .45;
    ctx.fillStyle = "#a3243b";
    ctx.beginPath(); ctx.moveTo((x0 + bx0) / 2, ym - hb); ctx.lineTo((x1 + bx1) / 2, ym - hb); ctx.lineTo((x1 + bx1) / 2, ym + hb); ctx.lineTo((x0 + bx0) / 2, ym + hb); ctx.closePath(); ctx.fill();
    // bow
    var bs = rw * 1.5;
    ctx.save(); ctx.translate(mx, ym);
    [-1, 1].forEach(function (sd) {
      var lg = ctx.createRadialGradient(sd * bs * .6, -bs * .2, 1, sd * bs * .7, 0, bs); lg.addColorStop(0, "#e0566f"); lg.addColorStop(1, "#7a1029");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(sd * bs * .75, -bs * .15, bs * .8, bs * .42, sd * -.35, 0, 7); ctx.fill();
      ctx.fillStyle = "#8c1530"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * bs * .5, bs * 1.1); ctx.lineTo(sd * bs * .9, bs * .95); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#b52a47"; ctx.beginPath(); ctx.ellipse(0, -bs * .05, bs * .26, bs * .22, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  var crumbs = [];
  function burst(cx, y, R, k) {
    if (document.documentElement.dataset.motion === "off") return;
    var r = Math.random;
    for (var i = 0; i < 26; i++) { var a = r() * Math.PI * 2; crumbs.push({ x: cx + Math.cos(a) * R, y: y + Math.sin(a) * R * k, vx: Math.cos(a) * (1 + r() * 2.5), vy: -1.5 - r() * 2.5, life: 1, s: 1 + r() * 2 }); }
  }

  var landed = [];
  var last = -1;

  function draw(p, rotation) {
    if (!W) resize();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var R = Math.min(W * .31, H * .36);
    var k = .3;
    var bodyH = R * 1.02;
    var cx = W / 2, baseY = H * .5 + bodyH * .55 + R * k * .6;
    var seg = 1 / N;


    var cakeH = bodyH * .82;
    var bx = (p - 7 * seg) / seg, bg = boxGeom(cx, baseY, R, k, cakeH);
    floaters(p, cx, baseY - cakeH * .5, R, false);
    boxBack(bg, ease(bx / .45));
    plate(cx, baseY, R, k);

    var y = baseY, topY = baseY, done = 0;
    for (var i = 0; i < LAYERS.length; i++) {
      var L = LAYERS[i], h = L.h * bodyH, t = (p - i * seg) / (seg * .9);
      if (t <= 0) { landed[i] = false; break; }
      var b = bounce(t);
      var drop = (1 - Math.min(1, b)) * (H * .7);
      var squash = b > 1 ? (b - 1) : 0;
      var hh = h * (1 - squash * 2.2), RR = R * (L.r || 1) * (1 + squash);
      var a = Math.min(1, t * 2.5);
      cylinder(cx, y - drop, RR, hh, k, L, a);
      if (t >= .7 && !landed[i]) { landed[i] = true; burst(cx, y - hh, R, k); }
      if (t < .7) landed[i] = false;
      y -= h; topY = y;
      if (t < 1) break;
      done++;
    }

    // glaze
    var tg = (p - 5 * seg) / (seg * .95);
    if (tg > 0 && done === LAYERS.length) {
      // pour stream from above
      if (tg < .5) {
        ctx.save(); var sw = R * .07 * (1 - tg * 1.6);
        if (sw > 0) { var sg = ctx.createLinearGradient(cx - sw, 0, cx + sw, 0); sg.addColorStop(0, "#5e0b1d"); sg.addColorStop(.5, "#d2465f"); sg.addColorStop(1, "#5e0b1d"); ctx.fillStyle = sg; ctx.fillRect(cx - sw, 0, sw * 2, topY); }
        ctx.restore();
      }
      glaze(cx, topY, R, k, tg, baseY - topY);
    }

    // finish: toppings, rotating slowly around the top
    var tf = (p - 6 * seg) / (seg * .8);
    if (tf > 0 && tg >= 1) {
      var items = [];
      var rot = rotation || 0;
      for (var j = 0; j < 9; j++) {
        var ang = Math.PI * .95 + j / 8 * Math.PI * 1.1 + rot;
        items.push({ type: "r", ang: ang, d: .74, s: R * .085, i: j });
      }
      items.push({ type: "m", ang: rot + .4, d: .08, s: R * .2, i: 9 });
      for (var q = 0; q < 6; q++) items.push({ type: "g", ang: rot + q * 1.1 + 2, d: .35 + (q % 3) * .12, s: R * .03, i: 10 + q });
      items.forEach(function (it) { it.x = cx + Math.cos(it.ang) * R * it.d; it.y = topY + Math.sin(it.ang) * R * k * it.d; });
      items.sort(function (a, b) { return a.y - b.y; });
      items.forEach(function (it) {
        var lt = ease((tf - it.i * .045) / .45);
        if (lt <= 0) return;
        var fall = (1 - lt) * H * .35;
        if (it.type === "r") raspberry(it.x, it.y - it.s * .55 - fall, it.s, lt, (it.i % 3 - 1) * .35);
        if (it.type === "m") macaron(it.x, it.y - it.s * .25 - fall, it.s, lt);
        if (it.type === "g") gold(it.x, it.y - fall, it.s, it.ang * 2, lt);
      });
    }

    boxFront(bg, ease((bx - .2) / .45));
    lid(bg, ease((bx - .45) / .5), Math.sin((rotation || 0) * 8) * 4);
    floaters(p, cx, baseY - cakeH * .5, R, true);

    // crumbs
    crumbs = crumbs.filter(function (c) { return c.life > 0; });
    crumbs.forEach(function (c) {
      c.x += c.vx; c.y += c.vy; c.vy += .18; c.life -= .025;
      ctx.fillStyle = "rgba(230,190,120," + c.life + ")"; ctx.beginPath(); ctx.arc(c.x, c.y, c.s, 0, 7); ctx.fill();
    });
    last = p;
    return crumbs.length > 0;
  }

  window.CAKE = { draw: draw, resize: resize, steps: N };
})();
