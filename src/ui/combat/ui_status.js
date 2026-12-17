// THE LONG NIGHT — gettoni di stato (punto 2): targhette sotto le unità in mappa, gettoni in HUD e nell'elenco nemici, riquadro che spiega lo stato
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util, S = function () { return TLN.engine.state; };
  var plates = {}, prev = {}, pending = {}, ghostT = null;
  var PLURAL = { shield: 'Scudi' }, GLOS = { shield: 'scudo', vuln: 'vuln', vulnFire: 'vulnFire', stun: 'stun', counter: 'contrattacco' };

  function unitOf(id) { return UI.st.G && S().unitById(UI.st.G, id); }

  // ── riquadro dello stato (testo esatto della specifica 2c) ──
  function tipHtml(kind, unit) {
    var e = UI.glossary.get(GLOS[kind]), n = S().statusCount(unit, kind), text = e.text;
    if (kind === 'stun') {
      var parts = text.split(' Tu: ');
      text = unit.kind === 'player' ? 'Tu: ' + parts[1] : parts[0];
    }
    var next = unit.status[kind][1];
    return '<b class="tp-t">' + e.title + ' ×' + n + '</b><span class="tp-x">' + text + '</span>' +
      (next > 0 && kind !== 'counter' ? '<span class="tp-x tp-sub">Di questi, ' + next + ' scadono alla prossima Fine Turno.</span>' : '');
  }

  // ── gettone: icona e numero; opts.name = anche il nome breve (HUD desktop) ──
  function token(kind, unit, opts) {
    opts = opts || {};
    var n = S().statusCount(unit, kind), nm = n > 1 && PLURAL[kind] ? PLURAL[kind] : u.STATUS_NAME[kind];
    return '<span class="stk k-' + kind + (opts.cls ? ' ' + opts.cls : '') + '" data-k="' + kind + '" data-u="' + unit.id + '"><i>' + u.STATUS_ICON[kind] + '</i><b>' + n + '</b>' + (opts.name ? '<em class="nm"> ' + nm + '</em>' : '') + '</span>';
  }
  function kinds(unit) { return S().STATUS_KINDS.filter(function (k) { return S().statusCount(unit, k); }); }
  function tokens(unit, opts) { return kinds(unit).map(function (k) { return token(k, unit, opts); }).join(''); }

  // ── targhette ──
  function plateHtml(unit) {
    var def = unit.kind === 'enemy' ? TLN.data.enemies[unit.type] : null, ks = kinds(unit), out = [], hp = Math.max(0, unit.hp);
    ks.slice(0, 3).forEach(function (k) { out.push(token(k, unit)); });
    var extra = ks.length > 3 ? '<span class="stk more">+' + (ks.length - 3) + '</span>' : '';
    var armor = def && def.armor && S().statusCount(unit, 'shield') ? '<span class="stk k-armor">Corazza ' + def.armor + '</span>' : '';
    return '<div class="pl-top">' + (unit.kind === 'enemy' ? '<span class="pl-id">' + unit.id + '</span>' : '') +
      '<span class="bar hp"><i style="width:' + Math.min(100, hp / unit.hpMax * 100) + '%"></i></span><span class="pl-hp">' + hp + '/' + unit.hpMax + '</span></div>' +
      (out.length || armor ? '<div class="pl-st">' + out.join('') + extra + armor + '</div>' : '');
  }
  function render() {
    var G = UI.st.G, box = document.getElementById('unit-plates'); if (!G || !box) return;
    var now = {}, live = [G.player].concat(G.enemies).filter(function (x) { return x.alive; });
    var alive = {};
    live.forEach(function (unit) {
      alive[unit.id] = true;
      var el = plates[unit.id];
      if (!el) { el = plates[unit.id] = document.createElement('div'); el.className = 'plate' + (unit.kind === 'player' ? ' me' : ''); el.dataset.u = unit.id; box.appendChild(el);
        el.addEventListener('click', function () { var un = unitOf(el.dataset.u); if (un && UI.targeting) UI.targeting.onCell(un.pos); }); }
      el.innerHTML = plateHtml(unit);
      kinds(unit).forEach(function (k) { now[unit.id + '|' + k] = true; });
    });
    Object.keys(plates).forEach(function (id) { if (!alive[id]) { plates[id].remove(); delete plates[id]; } });
    // uno stato arrivato a 0: il gettone si dissolve in 300 ms
    Object.keys(prev).forEach(function (key) {
      if (now[key]) return;
      var id = key.split('|')[0], k = key.split('|')[1], el = plates[id], unit = unitOf(id);
      if (!el || !unit) return;
      var row = el.querySelector('.pl-st') || el.appendChild(document.createElement('div'));
      row.className = 'pl-st';
      row.insertAdjacentHTML('afterbegin', '<span class="stk k-' + k + ' gone"><i>' + u.STATUS_ICON[k] + '</i><b>0</b></span>');
      clearTimeout(ghostT); ghostT = setTimeout(function () { var g = box.querySelectorAll('.gone'); for (var i = 0; i < g.length; i++) g[i].remove(); }, 320);
    });
    prev = now;
    Object.keys(pending).forEach(function (key) { applyPulse(key); });
    pending = {};
  }
  function applyPulse(key) {
    var id = key.split('|')[0], k = key.split('|')[1], el = plates[id] && plates[id].querySelector('.stk.k-' + k);
    if (!el) return false;
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    return true;
  }
  // Un gettone pulsa quando lo stato cambia (chiamato dagli eventi in ui_common.js)
  function pulse(unitId, kind) {
    var key = unitId + '|' + kind;
    if (!applyPulse(key)) pending[key] = true;   // gettone non ancora disegnato: pulsa alla prossima riga
  }
  function pulseAll() { Object.keys(prev).forEach(function (key) { applyPulse(key); }); }

  function place() {
    var R = TLN.render, sc = R && R.scene;
    if (!sc || !sc.ctx.camera || !UI.st.G) return;
    Object.keys(plates).forEach(function (id) {
      var wp = R.units.worldPos(id), el = plates[id];
      if (!wp) { el.style.display = 'none'; return; }
      var s = sc.toScreen(wp.x, wp.y, wp.z);
      el.style.display = '';
      el.style.transform = 'translate(' + Math.round(s.x) + 'px,' + Math.round(s.y + 10) + 'px) translateX(-50%)';
    });
  }
  function reset() { Object.keys(plates).forEach(function (id) { plates[id].remove(); delete plates[id]; }); prev = {}; pending = {}; }

  // ── riquadro sul gettone: puntatore (200 ms) sul desktop, tocco sull'HUD sul telefono ──
  var hoverT = null;
  function tokenAt(e) { return e.target && e.target.closest && e.target.closest('.stk[data-k]'); }
  function showFor(el, sticky) {
    var unit = unitOf(el.dataset.u); if (!unit || !S().statusCount(unit, el.dataset.k)) return;
    UI.tip.show(tipHtml(el.dataset.k, unit), el, { sticky: sticky });
  }
  function init() {
    if (init.done) return; init.done = true;
    TLN.render.scene.onUpdate(place);
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch') return;
      var el = tokenAt(e), sal = e.target.closest && e.target.closest('[data-salto]');
      clearTimeout(hoverT);
      if (el) hoverT = setTimeout(function () { showFor(el, false); }, 200);
      else if (sal) hoverT = setTimeout(function () { UI.tip.show(UI.glossary.html('salto'), sal); }, 200);
    });
    document.addEventListener('pointerout', function (e) {
      if (e.pointerType === 'touch') return;
      if (tokenAt(e) || (e.target.closest && e.target.closest('[data-salto]'))) { clearTimeout(hoverT); UI.tip.hide(); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      var el = tokenAt(e), sal = e.target.closest && e.target.closest('[data-salto]');
      if (el && el.closest('#hud')) showFor(el, true);
      else if (sal) UI.tip.show(UI.glossary.html('salto'), sal, { sticky: true });
    }, true);
  }

  UI.status = { tipHtml: tipHtml, token: token, tokens: tokens, render: render, pulse: pulse, pulseAll: pulseAll, init: init, reset: reset, place: place };
})(typeof window !== 'undefined' ? window : globalThis);
