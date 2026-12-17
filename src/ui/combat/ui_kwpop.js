// THE LONG NIGHT — parole chiave accanto alla carta (punto 1): colonna di riquadri sulla mano, parole sottolineate sulla carta aperta, colonna nel dettaglio
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var G = function () { return UI.glossary; };
  var timer = null, tipT = null;

  function col(ids) {
    return ids.map(function (id) { return '<div class="kw-pop">' + G().html(id) + '</div>'; }).join('');
  }
  function colEl() {
    var c = document.getElementById('kw-col');
    if (!c) { c = document.createElement('div'); c.id = 'kw-col'; document.body.appendChild(c); }
    return c;
  }
  function intersects(a, b) { return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom); }

  // La colonna sta accanto alla carta: a destra, o a sinistra se mancano 260 px; il bordo inferiore è il bordo superiore della carta sollevata.
  function showCol(cardEl, ids) {
    if (!ids.length) return;
    var c = colEl(), W = window.innerWidth, H = window.innerHeight, r = cardEl.getBoundingClientRect();
    c.innerHTML = col(ids); c.style.maxHeight = ''; c.style.left = '0px'; c.style.top = '0px'; c.classList.add('on');
    var w = c.offsetWidth, h = c.offsetHeight, top = Math.max(8, r.top - 4 - h);
    if (top + h > r.top - 4) { c.style.maxHeight = Math.max(60, r.top - 12) + 'px'; h = c.offsetHeight; top = Math.max(8, r.top - 4 - h); }
    var btn = document.querySelector('#controls .btn.main'), br = btn && btn.getBoundingClientRect();
    var sides = [r.right + 8, r.left - 8 - w];
    if (r.right + 8 + w > W - 4) sides.reverse();
    var left = sides[0];
    for (var i = 0; i < 2; i++) {
      left = Math.max(4, Math.min(W - w - 4, sides[i]));
      if (!br || !intersects({ left: left, right: left + w, top: top, bottom: top + h }, br)) break;
    }
    if (br && intersects({ left: left, right: left + w, top: top, bottom: top + h }, br)) top = Math.max(8, br.top - 4 - h);
    c.style.left = left + 'px'; c.style.top = top + 'px';
  }
  function hideCol() { clearTimeout(timer); var c = document.getElementById('kw-col'); if (c) c.classList.remove('on'); }

  // Mano, desktop: dopo 300 ms col puntatore sopra la carta (non al tocco: lì c'è il tocco prolungato)
  function hoverCard(el, def) {
    el.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      clearTimeout(timer);
      timer = setTimeout(function () { showCol(el, G().forCard(def)); }, 300);
    });
    el.addEventListener('pointerleave', hideCol);
    el.addEventListener('pointerdown', hideCol);
  }

  // Carta aperta: il riquadro di una sola voce sulla parola sottolineata (desktop; tramite elementFromPoint perché i pulsanti disabilitati non ricevono eventi)
  function bindOpen(box) {
    var cur = null;
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var t = document.elementFromPoint(e.clientX, e.clientY), k = t && t.closest && t.closest('.kw');
      if (k === cur) return;
      cur = k; clearTimeout(tipT);
      if (!k) { UI.tip.hide(); return; }
      tipT = setTimeout(function () { UI.tip.show(G().html(k.dataset.kw), k); }, 150);
    });
    box.addEventListener('pointerleave', function () { cur = null; clearTimeout(tipT); UI.tip.hide(); });
  }

  // Dettaglio (tasto destro o tocco prolungato): carta ingrandita + tutte le voci
  function detail(def, cardEl, opts) {
    var m = document.getElementById('modal'); m.innerHTML = '';
    var box = document.createElement('div'); box.className = 'mbox card-detail';
    box.appendChild(cardEl);
    var ids = G().forCard(def, { all: true, eco: true, amp: !!(opts && opts.amp) });
    var c = document.createElement('div'); c.className = 'kw-detail'; c.innerHTML = col(ids);
    box.appendChild(c);
    m.appendChild(box); m.classList.add('on');
    // il rilascio del tocco prolungato non deve chiudere subito il dettaglio
    var t0 = Date.now();
    m.onclick = function () { if (Date.now() - t0 < 350) return; m.classList.remove('on'); m.onclick = null; };
  }

  UI.kw = { hoverCard: hoverCard, bindOpen: bindOpen, detail: detail, hide: hideCol, showCol: showCol };
})(typeof window !== 'undefined' ? window : globalThis);
