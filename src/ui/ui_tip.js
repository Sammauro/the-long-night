// THE LONG NIGHT — suggerimento unico (#tip): un riquadro di testo vicino a un punto o a un elemento (punti 1, 2, 3, 9).
// show(html, x, y)  oppure  show(html, elemento)  oppure  show(html, {x, y})  — opts: {ttl: ms, sticky: true}
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var timer = null, off = null;

  function el() {
    var t = document.getElementById('tip');
    if (!t) { t = document.createElement('div'); t.id = 'tip'; document.body.appendChild(t); }
    return t;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function show(html, a, b, c) {
    var t = el(), opts = {}, x, y, anchor = null;
    if (typeof a === 'number') { x = a; y = b; opts = c || {}; }
    else if (a && a.nodeType === 1) { anchor = a; opts = b || {}; }
    else if (a && typeof a.x === 'number') { x = a.x; y = a.y; opts = b || {}; }
    else return;
    clearTimeout(timer); if (off) { off(); off = null; }
    t.innerHTML = html;
    t.style.left = '0px'; t.style.top = '0px';
    t.classList.add('on');
    var w = t.offsetWidth, h = t.offsetHeight, W = window.innerWidth, H = window.innerHeight, px, py;
    if (anchor) {
      var r = anchor.getBoundingClientRect();
      px = r.left + r.width / 2 - w / 2;
      py = r.top - h - 8;                       // sopra l'elemento; se non ci sta, sotto
      if (py < 8) py = r.bottom + 8;
    } else if (opts.above) { px = x - w / 2; py = y - h - 8; if (py < 8) py = y + 16; }
    else { px = x + 16; py = y - 8; if (px + w > W - 8) px = x - 16 - w; }
    t.style.left = clamp(px, 8, Math.max(8, W - w - 8)) + 'px';
    t.style.top = clamp(py, 8, Math.max(8, H - h - 8)) + 'px';
    if (opts.ttl) timer = setTimeout(hide, opts.ttl);
    if (opts.sticky) {   // chiuso dal primo tocco successivo (dopo il tocco che l'ha aperto)
      var f = function () { hide(); };
      var id = setTimeout(function () { document.addEventListener('pointerdown', f, true); }, 0);
      off = function () { clearTimeout(id); document.removeEventListener('pointerdown', f, true); };
    }
  }
  function hide() {
    clearTimeout(timer); if (off) { off(); off = null; }
    var t = document.getElementById('tip'); if (t) t.classList.remove('on');
  }
  function isOn() { var t = document.getElementById('tip'); return !!(t && t.classList.contains('on')); }

  UI.tip = { show: show, hide: hide, isOn: isOn };
})(typeof window !== 'undefined' ? window : globalThis);
