// THE LONG NIGHT — scegliere più impulsi in una volta per le Azioni senza bersaglio (punto 7 della SPEC del 17/12)
// Nessun comando nuovo: l'interfaccia invia N comandi uguali di fila, come N tocchi (REGOLA BRIEF 6.4: un impulso per volta).
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util;
  var qty = {}, sig = null;

  // il valore torna a 1 a ogni nuovo dado (o nuova carta aperta)
  function sync() {
    var G = UI.st.G, r = G && G.res; if (!r) return;
    var s = r.cursor + ':' + r.active + ':' + (r.open ? r.open.inst.uid : '');
    if (s !== sig) { sig = s; qty = {}; }
  }
  function get(key, max) { return Math.max(1, Math.min(qty[key] || 1, max)); }
  function off() { return UI.coach && UI.coach.blocking && UI.coach.blocking(); }   // mai durante i passi guidati

  // Selettore ×N: desktop − / + e rotella; telefono un solo bottone da 44 px che cicla 1..max
  function selector(key, max) {
    var n = get(key, max);
    function set(v) { qty[key] = v; UI.refresh(); }
    var coarse = UI.st.touch || (root.matchMedia && root.matchMedia('(hover: none)').matches);
    if (coarse) {
      var b = u.h('button', 'qty-btn', '×' + n); b.title = 'Quantità';
      b.onclick = function (e) { e.stopPropagation(); set(n >= max ? 1 : n + 1); };
      return b;
    }
    var w = u.h('span', 'qty'), mi = u.h('button', '', '−'), pl = u.h('button', '', '+');
    mi.disabled = n <= 1; pl.disabled = n >= max;
    mi.onclick = function (e) { e.stopPropagation(); set(n - 1); }; pl.onclick = function (e) { e.stopPropagation(); set(n + 1); };
    w.appendChild(mi); w.appendChild(u.h('b', '', String(n))); w.appendChild(pl);
    w.addEventListener('wheel', function (e) { e.preventDefault(); set(Math.max(1, Math.min(max, n + (e.deltaY < 0 ? 1 : -1)))); }, { passive: false });
    return w;
  }
  // Pulsante + selettore (se il massimo è almeno 2). make(n) restituisce il pulsante per la quantità n.
  function row(key, max, make) {
    sync();
    if (max < 2 || off()) return make(1);
    var n = get(key, max), wrap = u.h('div', 'mrow');
    wrap.appendChild(make(n)); wrap.appendChild(selector(key, max));
    return wrap;
  }

  // N comandi di fila, poi un solo UI.play(): gli eventi si accodano e si vedono in sequenza (come confirmDiscards)
  function sendMany(cmds) {
    var st = UI.st;
    if (st.busy) return UI.toast('Attendi');
    if (UI.tour && UI.tour.isOpen()) return;
    for (var i = 0; i < cmds.length; i++) {
      var r = st.cmd.execute(cmds[i]);
      if (!r.ok) { if (!r.filtered) UI.toast(r.error); else if (UI.coach) UI.coach.flash(r.error); break; }
      st.mode = null;
    }
    UI.play();
  }
  function reset() { qty = {}; }

  UI.multi = { row: row, sendMany: sendMany, get: get, reset: reset, sync: sync };
})(typeof window !== 'undefined' ? window : globalThis);
