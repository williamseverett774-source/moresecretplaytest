// The page's opening while the game downloads: the Airborne logo flies out to its place, the loading bar falls up into it,
// bounces off into its own place under it, and fills. The game then takes it over exactly where it is (AirborneIntro.cs: the
// same sizes and the same moves - change both), drops the bar and flies in through the gap between the B and the O.
// Moved by the browser's own animations, not a script each frame: they keep going while the page is busy starting the game.
(function () {
  // The logo, in its own units (AirborneIntro.LogoTexture)
  var W = 760, H = 414, EM = 168, CAP = 0.7 * EM, ST = 0.125 * EM, SP = 0.14 * EM, CORNER = 0.07 * EM;
  var TOP = 246 + (EM - CAP) / 2, s = ST / 2, mid = CAP * 0.47;
  var PEAKS = "40,262 175,128 243.3,195.8 380,26 520.5,200.5 590,140 730,262 724,262 590,182 520.5,223.5 380,96 243.5,219.8 175,172 46,262";
  var BARW = 330, BARH = 13, REST = 46, FOOT = TOP + CAP;
  var IN = 1.1, BARAT = 0.75, RISE = 0.45, SETTLE = 0.95, ALL = BARAT + RISE + SETTLE;

  function letters() {
    function V(x, y) { return [x, y]; }
    function box(x0, y0, x1, y1) { return [x0, y0, x1, y1]; }
    var aw = 0.43 * EM, rw = 0.4 * EM, nw = 0.41 * EM, ew = 0.33 * EM;
    var foot = V(s * 1.1, CAP + s), tip = V(aw / 2 - s * 0.6, s), by = CAP * 0.68;
    var bx = foot[0] + (tip[0] - foot[0]) * (foot[1] - by) / (foot[1] - tip[1]);
    var stem = [V(s, -s), V(s, CAP + s)];
    var A = { w: aw, l: [foot, tip, V(aw - tip[0], s), V(aw - foot[0], CAP + s), V(tip[0] + s, s), V(aw - tip[0] - s, s), V(bx + s, by), V(aw - bx - s, by)] };
    var I = { w: ST, l: stem };
    var R = { w: rw, l: stem.concat([V(rw * 0.5, mid + s * 0.6), V(rw - s, CAP + s)]), b: [box(s, s, rw - s, mid)] };
    var B = { w: rw, l: stem, b: [box(s, s, rw - s, mid), box(s, mid, rw - s, CAP - s)] };
    var O = { w: rw, b: [box(s, s, rw - s, CAP - s)] };
    var N = { w: nw, l: stem.concat([V(nw - s, -s), V(nw - s, CAP + s), V(s, s * 0.2), V(nw - s, CAP - s * 0.2)]) };
    var E = { w: ew, l: stem.concat([V(0, s), V(ew, s), V(0, mid), V(ew - 0.04 * EM, mid), V(0, CAP - s), V(ew, CAP - s)]) };
    return [A, I, R, B, O, R, N, E];
  }

  function logo() {
    var word = letters(), width = SP, x, out = "", clips = "";
    word.forEach(function (l) { width += l.w + SP; });
    var x0 = (W - width) / 2;
    x = x0 + SP;
    word.forEach(function (l, i) {
      clips += '<clipPath id="al' + i + '"><rect x="0" y="0" width="' + l.w + '" height="' + CAP + '"/></clipPath>';
      out += '<g transform="translate(' + x + ' ' + TOP + ')"><g clip-path="url(#al' + i + ')">';
      for (var k = 0; l.l && k + 1 < l.l.length; k += 2)
        out += '<line x1="' + l.l[k][0] + '" y1="' + l.l[k][1] + '" x2="' + l.l[k + 1][0] + '" y2="' + l.l[k + 1][1] + '"/>';
      (l.b || []).forEach(function (b) {
        out += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + (b[2] - b[0]) + '" height="' + (b[3] - b[1]) + '" rx="' + CORNER + '"/>';
      });
      out += '</g></g>';
      x += l.w + SP;
    });
    // (the mountains, but not behind the word's box)
    clips += '<clipPath id="alm"><rect width="' + W + '" height="246"/></clipPath>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible">' +
      '<defs>' + clips + '</defs><polygon points="' + PEAKS + '" fill="#fff" clip-path="url(#alm)"/>' +
      '<g fill="none" stroke="#fff" stroke-width="' + ST + '" stroke-linecap="square">' + out + '</g></svg>';
  }

  var cover = document.createElement("div"), mark = document.createElement("div"), bar = document.createElement("div"), fill = document.createElement("div");
  cover.id = "airborne-loader";
  cover.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;z-index:5";
  mark.innerHTML = logo();
  mark.style.cssText = "position:absolute;transform-origin:50% 50%";
  bar.style.cssText = "position:absolute;overflow:hidden;background:rgba(255,255,255,0.16)";
  fill.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;background:rgb(107,179,242);transform:translateX(-100%);transition:transform 0.4s linear";
  bar.appendChild(fill); cover.appendChild(mark); cover.appendChild(bar);

  var k = 1, top = 0, sh = 0, moves = [], started = 0;
  function lay() {
    var sw = cover.clientWidth; sh = cover.clientHeight;
    k = Math.min(sw * 0.62, sh) / W;
    top = sh * 0.47 - H * k / 2;
    mark.style.left = (sw - W * k) / 2 + "px"; mark.style.top = top + "px";
    mark.style.width = W * k + "px"; mark.style.height = H * k + "px";
    bar.style.left = (sw - BARW * k) / 2 + "px"; bar.style.top = top + (FOOT + REST) * k + "px";
    bar.style.width = BARW * k + "px"; bar.style.height = BARH * k + "px";
    bar.style.borderRadius = fill.style.borderRadius = BARH * k / 2 + "px";
  }

  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function sizeIn(t) { var u = 1 - Math.min(t / IN, 1); return 1 / (0.08 + 0.92 * (1 - u * u * u)); }
  function barDown(t, from) {
    t -= BARAT;
    if (t < 0) return from;
    if (t < RISE) return from * (1 - t * t / (RISE * RISE));
    t -= RISE;
    return REST * (1 - Math.exp(-5 * t) * Math.cos(11 * t));
  }
  function knock(t) { t -= BARAT + RISE; return t < 0 ? 0 : 11 * Math.exp(-6 * t) * Math.sin(15 * t); }

  function play() {
    var a = [], b = [], n = Math.round(ALL * 60), under = (sh - top) / k - FOOT + 10;
    for (var i = 0; i <= n; i++) {
      var t = ALL * i / n, z = i == n ? 1 : sizeIn(t), up = -(z - 1) * sh * 0.04 - (i == n ? 0 : knock(t)) * k;
      a.push({ transform: "translateY(" + up + "px) scale(" + z + ")", opacity: smooth(t / 0.35) });
      b.push({ transform: "translateY(" + (i == n ? 0 : (barDown(t, under) - REST) * k) + "px)" });
    }
    if (mark.animate) moves = [mark.animate(a, { duration: ALL * 1000 }), bar.animate(b, { duration: ALL * 1000 })];
    started = performance.now();
  }

  // A quiet wind (as the game's own: Ambience.cs), as loud as the game's sounds were left. Browsers keep a page silent till
  // it's been clicked or a key pressed (a few let a page often played have sound at once): it starts then, if it's still up
  var sound = null, air = null;
  function wind() {
    var loud = 1, AC = window.AudioContext || window.webkitAudioContext;
    try { var kept = localStorage.getItem("airborneSound"); if (kept !== null) loud = parseFloat(kept) || 0; } catch (e) {}
    if (!AC || loud <= 0) return;
    try {
      sound = new AC();
      var n = sound.sampleRate * 6, buf = sound.createBuffer(1, n, sound.sampleRate), d = buf.getChannelData(0), a = 0, b = 0, c = 0, i;
      var q = 1 - Math.exp(-2 * Math.PI * 340 / sound.sampleRate), l = 1 - Math.exp(-2 * Math.PI * 60 / sound.sampleRate), most = 0;
      for (i = 0; i < n; i++) {
        a += (Math.random() * 2 - 1 - a) * q; b += (a - b) * q; c += (b - c) * l;
        d[i] = (b - c) * (0.6 + 0.4 * Math.sin(2 * Math.PI * i / n - Math.PI / 2));
        most = Math.max(most, Math.abs(d[i]));
      }
      var edge = sound.sampleRate / 4;
      for (i = 0; i < n; i++) d[i] *= 0.9 / most * Math.min(1, i / edge, (n - 1 - i) / edge);
      var src = sound.createBufferSource();
      air = sound.createGain(); air.gain.value = 0;
      src.buffer = buf; src.loop = true; src.connect(air); air.connect(sound.destination); src.start();
      air.gain.linearRampToValueAtTime(0.022 * loud, sound.currentTime + 1.2);
      if (sound.state != "running") ["pointerdown", "keydown"].forEach(function (e) { window.addEventListener(e, wake); });
    } catch (e) { sound = null; }
  }
  function wake() { if (sound && !gone) sound.resume(); }
  function hush() {
    ["pointerdown", "keydown"].forEach(function (e) { window.removeEventListener(e, wake); });
    if (!sound) return;
    var s = sound; sound = null;
    try { air.gain.cancelScheduledValues(0); air.gain.setTargetAtTime(0, s.currentTime, 0.4); } catch (e) {}
    setTimeout(function () { s.close(); }, 2500);
  }

  var shown = 0, changed = 0, gone = false;
  function progress(p) {
    // (the last of it's the game's own, making the main menu)
    p = Math.max(shown, Math.min(1, p) * 0.8);
    if (p == shown) return;
    shown = p; changed = performance.now();
    fill.style.transform = "translateX(" + (p - 1) * 100 + "%)";
  }
  function away() {
    if (gone) return;
    gone = true;
    window.removeEventListener("resize", lay);
    hush();
    if (cover.parentNode) cover.parentNode.removeChild(cover);
  }

  window.airborneLoader = {
    show: function (where) {
      where.appendChild(cover);
      lay(); play(); wind();
      window.addEventListener("resize", lay);
    },
    progress: progress,
    up: function () { return !gone && started > 0; },
    // The game's drawn the same under it: how full the bar is, and gone - or -1, still coming in
    take: function () {
      if (gone) return shown;
      var now = performance.now();
      if (now - started < ALL * 1000 + 50 || now - changed < 450) return -1;
      requestAnimationFrame(function () { requestAnimationFrame(away); });
      return shown;
    },
    // (a game that never takes it - one built before it could: gone by itself, once it's running)
    giveUp: function (after) { setTimeout(away, after); }
  };
})();
