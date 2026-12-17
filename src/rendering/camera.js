// THE LONG NIGHT — camera ortografica inclinata, fissa, con respiro e scossa (BRIEF 8.1)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var R = TLN.render = TLN.render || {};

  var st = { shake: 0, base: null, pan: { x: 0, z: 0 }, wpp: 0.02, anim: null, tilt: 1, listeners: [] };
  var LIM = { x: 6, z: 7 };   // la griglia non esce mai del tutto dallo schermo

  function create(ctx) {
    var cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
    var th = R.theme.camera, a = th.tilt * Math.PI / 180;
    st.base = new THREE.Vector3(0, Math.sin(a) * th.distance, Math.cos(a) * th.distance); st.tilt = a;
    cam.position.copy(st.base);
    cam.lookAt(0, 0, 0);
    R.scene.onUpdate(function (dt, t) {
      var b = th.breathe;
      var br = Math.sin(t * b.speed * Math.PI * 2) * b.amp;
      st.shake = Math.max(0, st.shake - dt * th.shake.decay * st.shake - dt * 0.05);
      var sx = (Math.random() - 0.5) * st.shake, sy = (Math.random() - 0.5) * st.shake;
      if (st.anim) {   // ricentra: 250 ms ease-out
        var an = st.anim; an.t += dt; var k = Math.min(1, an.t / 0.25), e = 1 - Math.pow(1 - k, 3);
        st.pan.x = an.x0 * (1 - e); st.pan.z = an.z0 * (1 - e);
        if (k >= 1) st.anim = null;
        changed();
      }
      cam.position.set(st.base.x + sx + br * 0.6 + st.pan.x, st.base.y + sy + br, st.base.z + st.pan.z);
      cam.lookAt(st.pan.x + sx * 0.5, br * 0.5, st.pan.z);
      cam.updateMatrixWorld();
    });
    return cam;
  }

  // Inquadra la griglia nello spazio lasciato libero dall'interfaccia
  function fit(ctx) {
    var cam = ctx.camera; if (!cam || !ctx.w) return;
    var th = R.theme.camera, m = th.margin;
    var narrow = ctx.w < 900, low = ctx.h <= 520;
    var side = low ? 0.215 : narrow ? m.side * 0.7 : m.side, bottom = low ? 0.42 : m.bottom, top = m.top;
    var a = th.tilt * Math.PI / 180;
    var boardW = Math.sqrt(3) * 6.6, boardD = 1.5 * 8 + 1.2;
    var projH = boardD * Math.sin(a) + 2.4 * Math.cos(a);
    var availW = ctx.w * (1 - 2 * side), availH = ctx.h * (1 - top - bottom);
    var wpp = Math.max(boardW / availW, projH / availH);
    st.wpp = wpp;
    var yb = ctx.h * top + availH / 2;
    cam.left = -ctx.w / 2 * wpp; cam.right = ctx.w / 2 * wpp;
    cam.top = yb * wpp; cam.bottom = -(ctx.h - yb) * wpp;
    cam.updateProjectionMatrix();
  }

  function shake(k) { st.shake = Math.max(st.shake, R.theme.camera.shake.amp * (k || 1)); }

  // ── spostamento della mappa (punto 6) ──
  function changed() { st.listeners.forEach(function (f) { f(); }); }
  function clamp(v, m) { return Math.max(-m, Math.min(m, v)); }
  // dxPx, dyPx: di quanto si è trascinata la mappa sullo schermo
  function panBy(dxPx, dyPx) {
    st.anim = null;
    st.pan.x = clamp(st.pan.x - dxPx * st.wpp, LIM.x);
    st.pan.z = clamp(st.pan.z - dyPx * st.wpp / Math.sin(st.tilt), LIM.z);
    changed();
  }
  function recenter(animated) {
    if (animated && isPanned()) { st.anim = { t: 0, x0: st.pan.x, z0: st.pan.z }; return; }
    st.anim = null; st.pan.x = 0; st.pan.z = 0; changed();
  }
  function isPanned() { return Math.hypot(st.pan.x, st.pan.z) > 0.3; }
  function onChange(fn) { st.listeners.push(fn); }

  R.camera = { create: create, fit: fit, shake: shake, panBy: panBy, recenter: recenter, isPanned: isPanned, onChange: onChange };
})(typeof window !== 'undefined' ? window : globalThis);
