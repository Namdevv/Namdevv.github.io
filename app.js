/* Scroll-driven 2.5D stage. Everything on screen is a pure function of scroll progress p (0..1). */
(function () {
  "use strict";

  var qs = new URLSearchParams(location.search);
  var SHOT = qs.get("screenshot") === "1";
  var REDUCED = qs.get("reducedMotion") === "1" ||
    (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (SHOT) document.documentElement.classList.add("shot");
  var FINE = window.matchMedia && matchMedia("(pointer: fine)").matches && !REDUCED && !SHOT;

  /* ---------- Timeline ---------- */
  // Transitions between scene a and scene b over p in [s, e].
  var TRANS = [
    { a: 0, b: 1, s: 0.10, e: 0.16, kind: "tiltDown", wipe: "slab" },
    { a: 1, b: 2, s: 0.28, e: 0.34, kind: "trackLeft", wipe: "column" },
    { a: 2, b: 3, s: 0.48, e: 0.54, kind: "doors" },
    { a: 3, b: 4, s: 0.67, e: 0.73, kind: "trackLeft", wipe: "girder" },
    { a: 4, b: 5, s: 0.85, e: 0.91, kind: "tiltUp", wipe: "slab" }
  ];
  var N = 6;
  var BEAT_IDS = ["beat-cover", "beat-about", "beat-experience", "beat-work", "beat-skills", "beat-contact"];

  function enterOf(i) { return i === 0 ? 0 : TRANS[i - 1].s; }
  function exitOf(i) { return i === N - 1 ? 1 : TRANS[i].e; }
  function restMid(i) {
    var a = i === 0 ? 0 : TRANS[i - 1].e, b = i === N - 1 ? 1 : TRANS[i].s;
    return i === 0 ? 0 : i === N - 1 ? 0.97 : (a + b) / 2;
  }

  /* ---------- Helpers ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- DOM ---------- */
  var scenes = $$(".scene").map(function (el) {
    return {
      el: el,
      scene: $(".plane--scene", el),
      mid: $(".plane--mid", el),
      near: $(".plane--near", el),
      near2: el.querySelectorAll(".plane--near")[1] || null,
      on: false
    };
  });
  var wipes = {};
  $$(".wipe").forEach(function (el) { wipes[el.dataset.wipe] = { el: el, frame: $(".frame", el), img: $("img", el), on: false }; });
  var beats = BEAT_IDS.map(function (id) { return document.getElementById(id); });
  var coverTitle = $(".cover-title-wrap");
  var chrome = document.getElementById("chrome");
  var loader = document.getElementById("stage-loader");

  /* ---------- Geometry ---------- */
  var W = 0, H = 0, FW = 0, FH = 0;
  function measure() {
    W = window.innerWidth; H = window.innerHeight;
    FW = 1.1 * Math.max(W, H * 16 / 9); FH = FW * 9 / 16;
    // Portrait screens see only a slice of each 16:9 frame; data-mpan (fraction of frame
    // width, + = show more of the right side) slides that slice toward the subject.
    var slack = Math.max(0, (FW - W) / 2);
    $$(".scene[data-mpan] > .frame").forEach(function (f) {
      var want = -parseFloat(f.parentNode.dataset.mpan) * FW;
      f.style.transform = W < H ? "translate3d(" + clamp(want, -slack, slack).toFixed(1) + "px,0,0)" : "";
    });
  }
  measure();

  /* ---------- Pointer parallax ---------- */
  var mx = 0, my = 0, tmx = 0, tmy = 0;
  if (FINE) {
    window.addEventListener("pointermove", function (e) {
      tmx = (e.clientX / W) * 2 - 1; tmy = (e.clientY / H) * 2 - 1;
    }, { passive: true });
  }

  /* ---------- Scene state helpers ---------- */
  function setOn(obj, on) {
    if (obj.on === on) return;
    obj.on = on;
    obj.el.classList.toggle("is-on", on);
    var planes = obj.el.querySelectorAll(".plane");
    for (var i = 0; i < planes.length; i++) {
      if (on && planes[i].dataset.src && !planes[i].getAttribute("src")) planes[i].src = planes[i].dataset.src;
      planes[i].style.willChange = on ? "transform" : "auto";
      if (!on) planes[i].style.filter = "none";
    }
    if (!on) { obj.el.style.transform = ""; obj.el.style.clipPath = ""; }
  }

  function planeT(img, tx, ty, s) {
    if (img && img.dataset.ty) ty += parseFloat(img.dataset.ty) * FH;
    if (img && img.dataset.tx) tx += parseFloat(img.dataset.tx) * FW;
    if (img && img.dataset.s) s *= parseFloat(img.dataset.s);
    if (img) img.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
  }

  /* ---------- Render ---------- */
  function render(p) {
    var i, t, tr;
    var sceneTf = [], sceneClip = [], sceneVis = [];
    for (i = 0; i < N; i++) { sceneTf[i] = ""; sceneClip[i] = ""; sceneVis[i] = p >= enterOf(i) && p <= exitOf(i); }
    var wipeState = {};

    for (var k = 0; k < TRANS.length; k++) {
      tr = TRANS[k];
      if (p < tr.s || p > tr.e) continue;
      t = (p - tr.s) / (tr.e - tr.s);

      if (REDUCED) {
        sceneVis[tr.a] = t < 0.5; sceneVis[tr.b] = t >= 0.5;
        continue;
      }
      // Ease the camera move so props accelerate in and settle out instead of moving linearly
      if (tr.kind !== "doors") t = t * t * (3 - 2 * t);
      if (tr.kind === "tiltDown" || tr.kind === "tiltUp") {
        var half = 0.17 * FH, S = 0.22 * H, down = tr.kind === "tiltDown";
        var yc = down ? (H + half) - t * (H + 2 * half) : -half + t * (H + 2 * half);
        var aY = (down ? -1 : 1) * t * S, bY = (down ? 1 : -1) * (1 - t) * S;
        sceneTf[tr.a] = "translate3d(0," + aY.toFixed(1) + "px,0)";
        sceneTf[tr.b] = "translate3d(0," + bY.toFixed(1) + "px,0)";
        var local = yc - bY;
        sceneClip[tr.b] = down ? "inset(" + Math.max(0, local).toFixed(1) + "px 0 0 0)"
                               : "inset(0 0 " + Math.max(0, H - local).toFixed(1) + "px 0)";
        if (t === 0) sceneVis[tr.b] = false;
        wipeState[tr.wipe] = "translate3d(0," + (yc - H / 2).toFixed(1) + "px,0)";
      } else if (tr.kind === "trackLeft") {
        var hx = 0.17 * FW, Sx = 0.12 * W;
        var xc = (W + hx) - t * (W + 2 * hx);
        var aX = -t * Sx, bX = (1 - t) * Sx;
        sceneTf[tr.a] = "translate3d(" + aX.toFixed(1) + "px,0,0)";
        sceneTf[tr.b] = "translate3d(" + bX.toFixed(1) + "px,0,0)";
        sceneClip[tr.b] = "inset(0 0 0 " + Math.max(0, xc - bX).toFixed(1) + "px)";
        if (t === 0) sceneVis[tr.b] = false;
        wipeState[tr.wipe] = "translate3d(" + (xc - W / 2).toFixed(1) + "px,0,0)";
      } else if (tr.kind === "doors") {
        var closing = t < 0.5;
        var c = closing ? ease(t / 0.5) : 1 - ease((t - 0.5) / 0.5);
        var off = (1 - c) * (W / 2 + 24);
        wipeState["door-left"] = "translate3d(" + (-off + 1).toFixed(1) + "px,0,0)";
        wipeState["door-right"] = "translate3d(" + (off - 1).toFixed(1) + "px,0,0)";
        sceneVis[tr.a] = closing; sceneVis[tr.b] = !closing;
        sceneTf[tr.a] = "scale(" + (1 + 0.05 * t).toFixed(4) + ")";
        sceneTf[tr.b] = "scale(" + (1.05 - 0.05 * t).toFixed(4) + ")";
      }
    }

    // Scenes + their planes
    for (i = 0; i < N; i++) {
      var sc = scenes[i];
      setOn(sc, sceneVis[i]);
      if (!sceneVis[i]) continue;
      sc.el.style.transform = sceneTf[i];
      sc.el.style.clipPath = sceneClip[i];
      var en = enterOf(i), ex = exitOf(i);
      var u = clamp((p - en) / (ex - en), 0, 1);
      var d = u - 0.5;
      var amp = REDUCED ? 0 : 1;
      planeT(sc.scene, mx * 6 * amp, (-d * 0.012 * FH + my * 4) * amp, 1 + 0.03 * u * amp);
      planeT(sc.mid, -mx * 12 * amp, (-d * 0.035 * FH - my * 6) * amp, 1.03 + 0.06 * u * amp);
      planeT(sc.near, -mx * 26 * amp, (-d * 0.06 * FH - my * 12) * amp, 1.05 + 0.13 * u * amp);
      planeT(sc.near2, -mx * 30 * amp, (-d * 0.07 * FH - my * 14) * amp, 1.06 + 0.15 * u * amp);
    }

    // Wipe props
    for (var key in wipes) {
      var w = wipes[key], tf = wipeState[key];
      setOn(w, !!tf);
      if (tf) w.frame.style.transform = tf;
    }

    // Cover title drifts up and fades at its own depth
    if (coverTitle) {
      var ct = ramp(p, 0.015, 0.1);
      coverTitle.style.opacity = (1 - ct).toFixed(3);
      coverTitle.style.transform = REDUCED ? "" : "translate3d(0," + (-ct * 0.12 * H).toFixed(1) + "px,0)";
    }

    // Copy beats
    for (i = 0; i < N; i++) {
      var a = 1;
      if (i === 0) a = 1 - ramp(p, 0.025, 0.085);
      else {
        var pin = TRANS[i - 1]; var len = pin.e - pin.s;
        a = ramp(p, pin.s + 0.65 * len, pin.e + 0.004);
        if (i < N - 1) { var po = TRANS[i]; a = Math.min(a, 1 - ramp(p, po.s - 0.004, po.s + 0.18 * (po.e - po.s))); }
      }
      if (i === N - 1 && p >= TRANS[N - 2].e) a = 1;
      var b = beats[i];
      b.style.opacity = a.toFixed(3);
      b.style.transform = REDUCED ? "" : "translate3d(0," + ((1 - a) * 18).toFixed(1) + "px,0)";
      var live = a > 0.02;
      if (b.classList.contains("is-live") !== live) {
        b.classList.toggle("is-live", live);
        if (live) b.removeAttribute("inert"); else b.setAttribute("inert", "");
      }
    }

    // Corner chrome
    var showChrome = p > 0.02;
    if (chrome.classList.contains("is-on") !== showChrome) {
      chrome.classList.toggle("is-on", showChrome);
      if (showChrome) chrome.removeAttribute("inert"); else chrome.setAttribute("inert", "");
    }
  }

  /* ---------- Scroll loop ---------- */
  var cur = 0, target = 0, last = -1, lastMx = 0, lastMy = 0;
  function readTarget() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    target = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
  }
  function frame() {
    readTarget();
    if (SHOT || REDUCED) cur = target;
    else { cur += (target - cur) * 0.075; if (Math.abs(target - cur) < 0.00002) cur = target; }
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    if (cur !== last || Math.abs(mx - lastMx) > 0.0005 || Math.abs(my - lastMy) > 0.0005) {
      render(cur); last = cur; lastMx = mx; lastMy = my;
    }
    requestAnimationFrame(frame);
  }

  function jumpTo(p, smooth) {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: p * max, behavior: smooth && !REDUCED ? "smooth" : "auto" });
  }

  /* ---------- Content: roles + dialogs ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var rolesEl = document.getElementById("roles");
  var roleDialog = document.getElementById("role-dialog");
  var roleBody = document.getElementById("role-body");
  if (rolesEl && window.EXPERIENCE) {
    rolesEl.innerHTML = EXPERIENCE.map(function (r, idx) {
      return '<li><button class="role-btn" type="button" data-role="' + idx + '">' +
        '<span class="when">' + esc(r.date) + '</span>' +
        '<span class="what">' + esc(r.role) + '<span>' + esc(r.org) + '</span></span>' +
        '<span class="more" aria-hidden="true">Details</span></button></li>';
    }).join("");
    rolesEl.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-role]");
      if (!btn) return;
      var r = EXPERIENCE[+btn.dataset.role];
      roleBody.innerHTML =
        '<h2 id="role-title">' + esc(r.role) + '</h2>' +
        '<p class="meta">' + esc(r.org) + ' &middot; ' + esc(r.date) + '</p>' +
        '<p class="product">' + esc(r.product) + '</p>' +
        '<ul class="tags">' + r.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul>' +
        '<ul class="points">' + r.points.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul>' +
        r.images.map(function (src) { return '<figure><img src="' + esc(src) + '" alt="' + esc(r.product) + '" loading="lazy" /></figure>'; }).join("");
      roleDialog.showModal();
    });
  }
  $$("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () { var d = document.getElementById(b.dataset.open); if (d) d.showModal(); });
  });
  $$("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  });
  $$("[data-jump]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); jumpTo(+a.dataset.jump, true); });
  });
  $$('a[href^="#beat-"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var idx = BEAT_IDS.indexOf(a.getAttribute("href").slice(1));
      if (idx < 0) return;
      e.preventDefault(); jumpTo(restMid(idx), true);
    });
  });
  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Image loading ---------- */
  function promote(img) { if (img.dataset.src && !img.getAttribute("src")) img.src = img.dataset.src; }
  function settled(img) {
    return new Promise(function (res) {
      if (!img.getAttribute("src") || (img.complete && img.naturalWidth > 0)) return res();
      var done = function () { img.removeEventListener("load", done); img.removeEventListener("error", done); res(); };
      img.addEventListener("load", done); img.addEventListener("error", done);
      setTimeout(done, 15000);
    });
  }
  function hideLoader() {
    if (SHOT) loader.style.display = "none";
    else loader.classList.add("is-done");
  }

  /* ---------- Boot ---------- */
  window.addEventListener("resize", function () { measure(); last = -1; }, { passive: true });

  var pParam = qs.get("p");
  var startP = pParam !== null ? clamp(parseFloat(pParam) || 0, 0, 1) : null;

  function boot() {
    measure();
    if (startP !== null) { jumpTo(startP, false); readTarget(); cur = target; }
    render(cur); last = cur;
    requestAnimationFrame(frame);

    var allImgs = $$(".stage img");
    if (SHOT) {
      allImgs.forEach(promote);
      var visible = allImgs.filter(function (img) {
        var host = img.closest(".scene, .wipe"); return host && host.classList.contains("is-on");
      });
      loader.style.display = "none";
      Promise.all(visible.map(settled).concat([document.fonts ? document.fonts.ready : Promise.resolve()]))
        .then(function () {
          render(cur);
          requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.id = "screenshot-ready"; }); });
        });
      return;
    }

    var first = $$(".scene[data-scene='0'] img");
    var timeout = new Promise(function (r) { setTimeout(r, 8000); });
    Promise.race([Promise.all(first.map(settled)), timeout]).then(function () {
      hideLoader();
      // Warm-load and decode the rest in scroll order
      var rest = allImgs.filter(function (img) { return img.dataset.src && !img.getAttribute("src"); });
      (function next(j) {
        if (j >= rest.length) return;
        var img = rest[j]; promote(img);
        settled(img).then(function () {
          var dec = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
          dec.then(function () { next(j + 1); });
        });
      })(0);
    });
    // Deep links that land mid-story need their layers immediately
    if (startP !== null) allImgs.forEach(function (img) {
      var host = img.closest(".scene, .wipe"); if (host && host.classList.contains("is-on")) promote(img);
    });
  }

  if ("scrollRestoration" in history && startP !== null) history.scrollRestoration = "manual";
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
