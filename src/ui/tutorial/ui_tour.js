// THE LONG NIGHT — panoramica dell'interfaccia a riflettore, prima del passo 1 del tutorial (playtest 17/12)
// Un elemento alla volta resta illuminato, con il fumetto accanto. Nessun comando di gioco parte finché è aperta.
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util;

  var T = { open: false, i: 0, steps: [], els: null };

  // Il riquadro della stanza: tutte le caselle visibili sullo schermo
  function gridRect() {
    var G = UI.st.G, sc = TLN.render.scene, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    G.grid.allCells().forEach(function (c) { var p = sc.cellToScreen(c, 0); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    var pad = Math.max(22, (x1 - x0) / 12);
    return { left: x0 - pad, top: y0 - pad * 1.6, right: x1 + pad, bottom: y1 + pad * 0.6 };
  }
  function byId(id) { return function () { var e = u.$(id); return e && e.offsetWidth ? e.getBoundingClientRect() : null; }; }

  // Testi: definizioni dal gioco (HUD, hints.js, Plancia e dice_system.js coverage, ui_selection.js)
  var STEPS = [
    { t: 'La stanza', rect: gridRect, pref: ['left', 'right', 'bottom'],
      x: 'Tu sei l\'Indagatore (in basso); gli Zombie sono i nemici. In Risoluzione le caselle dove puoi muoverti si illuminano, col costo in PM. Su un nemico: passa il mouse o tieni premuto per la scheda.' },
    { t: 'Scheda dell\'Indagatore', rect: byId('hud'), pref: ['right', 'bottom'],
      x: '<b>HP</b>: i punti ferita, a 0 è la Morte. <b>PT</b>: i Punti Terrore, a 0 è la Follia. <b>PM</b>: i punti movimento, 1 per casella (2 se parti accanto a un nemico). <b>Luce</b>: paga il recupero dei dadi negli slot bloccati.' },
    { t: 'Nemici', rect: byId('enemies'), pref: ['left', 'bottom'],
      x: 'Ogni nemico con i suoi HP, gli Scudi e l\'azione che farà con il suo dado. Toccalo per la scheda completa.' },
    { t: 'La Sequenza', rect: byId('seq'), pref: ['top', 'bottom'],
      x: 'I dadi del turno, da sinistra a destra: i tuoi e quelli dei nemici (col ritratto). In Selezione li tieni tutti: tocchi un dado per scartarlo, e gli scartati danno il bonus scritto sotto (✊ +1 PM, 🔥 +1 Luce, 🔮 +1 PT). In Risoluzione si usano in ordine.' },
    { t: 'La Plancia', rect: byId('plancia'), pref: ['top', 'right'],
      x: 'I 4 slot sono il tuo equipaggiamento: ognuno è il posto di un tipo di dado (✊ Vigore, 🔮 Terrore, 🔥 Fuoco) e indica il costo in Luce. Le carte con Cooldown (CD) che giochi si posano qui e coprono uno slot (🔒): per tenere quel dado in Selezione paghi la Luce indicata. Una carta a 0° resta in Plancia e copre lo slot fino alla relativa fase di Fine Turno. «Prossimo turno» dice quali slot saranno bloccati.' },
    { t: 'La Mano', rect: byId('hand'), pref: ['top'],
      x: 'Le tue carte. In alto le Azioni: si pagano con gli impulsi del dado attivo (✊ 🔥 🔮). In basso l\'Eco, che ottieni scartando la carta a Fine Turno. Tocco prolungato o tasto destro: dettaglio della carta.' },
    { t: 'Comandi', rect: byId('side'), pref: ['left', 'top'],
      x: 'Qui vedi le risorse del turno e il pulsante principale: «Conferma» in Selezione, poi «Attiva…» e «Dado successivo» in Risoluzione. Quando apri una carta, le sue Azioni compaiono sopra.' },
    { t: 'Registro', rect: function () { var e = u.$('log-toggle'), c = u.$('log-copy'); if (!e || !e.offsetWidth) return null; var a = e.getBoundingClientRect(), b = c.getBoundingClientRect(); return { left: a.left, top: a.top, right: b.right, bottom: b.bottom }; }, pref: ['bottom', 'right'],
      x: '«Registro» mostra cosa è successo, riga per riga. «Copia» lo copia negli appunti: incollalo quando segnali un problema.' }
  ];

  function el(cls, parent) { var e = u.h('div', cls); (parent || document.body).appendChild(e); return e; }
  function sizeOf(r) { return { left: r.left, top: r.top, w: r.right - r.left, h: r.bottom - r.top }; }

  // Fumetto accanto all'elemento: prima il lato preferito che ci sta per intero, altrimenti quello con più spazio
  function place(bub, r, pref) {
    var vw = window.innerWidth, vh = window.innerHeight, M = 8, G = 10;
    var room = { left: r.left - M - G, right: vw - r.right - M - G, top: r.top - M - G, bottom: vh - r.bottom - M - G };
    var best = null;
    pref.concat(['left', 'right', 'top', 'bottom']).forEach(function (side) {
      var horiz = side === 'left' || side === 'right', availW = horiz ? room[side] : vw - 2 * M, availH = horiz ? vh - 2 * M : room[side];
      var w = Math.min(horiz ? 300 : 360, availW);
      if (w < 150) return;
      bub.style.width = w + 'px'; bub.style.maxHeight = ''; var h = bub.offsetHeight;
      var fits = h <= availH, score = fits ? 1e6 - (pref.indexOf(side) < 0 ? 1 : 0) * 1000 + availH : availH - h;
      if (!best || (fits && !best.fits) || (fits === best.fits && score > best.score)) best = { side: side, w: w, h: h, fits: fits, score: score, availH: availH };
    });
    var s = best, left, top;
    if (!s.fits) { s.h = Math.max(80, s.availH); bub.style.maxHeight = s.h + 'px'; }
    bub.style.width = s.w + 'px';
    if (s.side === 'left') { left = r.left - G - s.w; top = r.top + (r.bottom - r.top) / 2 - s.h / 2; }
    else if (s.side === 'right') { left = r.right + G; top = r.top + (r.bottom - r.top) / 2 - s.h / 2; }
    else { left = r.left + (r.right - r.left) / 2 - s.w / 2; top = s.side === 'top' ? r.top - G - s.h : r.bottom + G; }
    bub.style.left = Math.round(Math.max(M, Math.min(vw - s.w - M, left))) + 'px';
    bub.style.top = Math.round(Math.max(M, Math.min(vh - s.h - M, top))) + 'px';
  }

  function visible() { return STEPS.filter(function (s) { return s.rect(); }); }
  function render() {
    if (!T.open) return;
    var st = T.steps[T.i], r = st.rect(), n = T.steps.length;
    if (!r) { go(1); return; }
    var pad = 4, d = T.els;
    d.spot.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.right - r.left + 2 * pad) + 'px;height:' + (r.bottom - r.top + 2 * pad) + 'px';
    d.bub.innerHTML = '<div class="tr-h"><span class="tr-t">' + st.t + '</span><span class="tr-n">' + (T.i + 1) + '/' + n + '</span></div><p>' + st.x + '</p>';
    var row = u.h('div', 'tr-row');
    var back = u.h('button', 'btn ghost', 'Indietro'); back.disabled = T.i === 0; back.onclick = function () { go(-1); };
    var next = u.h('button', 'btn main', T.i === n - 1 ? 'Inizia (' + n + '/' + n + ')' : 'Avanti (' + (T.i + 1) + '/' + n + ')'); next.onclick = function () { go(1); };
    var skip = u.h('button', 'btn ghost tr-skip', 'Salta la panoramica'); skip.onclick = close;
    row.appendChild(back); row.appendChild(next); d.bub.appendChild(row); d.bub.appendChild(skip);
    place(d.bub, r, st.pref);
  }
  function go(dir) {
    var i = T.i + dir;
    if (i >= T.steps.length) { close(); return; }
    if (i < 0) return;
    T.i = i; render();
  }
  function onKey(e) {
    if (!T.open) return;
    if (e.code === 'Escape') close(); else if (e.code === 'ArrowRight' || e.code === 'Enter') go(1); else if (e.code === 'ArrowLeft') go(-1);
    e.preventDefault(); e.stopImmediatePropagation(); // i comandi di gioco (spazio, esc) non partono
  }
  function open() {
    if (T.open || !UI.st.G) return;
    T.steps = visible(); T.i = 0; T.open = true;
    var wrap = el('tour'); T.els = { wrap: wrap, block: el('tr-block', wrap), spot: el('tr-spot', wrap), bub: el('tr-bub', wrap) };
    document.body.classList.add('touring');
    render();
  }
  function close() {
    if (!T.open) return;
    T.open = false; document.body.classList.remove('touring');
    T.els.wrap.remove(); T.els = null;
    if (UI.refresh) UI.refresh();
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', function () { if (T.open) { var cur = T.steps[T.i]; T.steps = visible(); T.i = Math.max(0, T.steps.indexOf(cur)); render(); } });
  }

  UI.tour = { open: open, close: close, isOpen: function () { return T.open; } };
})(typeof window !== 'undefined' ? window : globalThis);
