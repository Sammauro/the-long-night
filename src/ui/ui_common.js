// THE LONG NIGHT — stato dell'interfaccia, invio comandi, riproduzione degli eventi (BRIEF 4, 7)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};

  // Punto 8 (SPEC 17/12): "Avanza da solo", salvato in localStorage; predefinito: acceso (costante AUTO_DEFAULT)
  var AUTO_KEY = 'tln_auto_advance', AUTO_DEFAULT = true;
  function loadAuto() {
    try { var v = localStorage.getItem(AUTO_KEY); return v === 'on' ? true : v === 'off' ? false : AUTO_DEFAULT; } catch (e) { return AUTO_DEFAULT; }
  }
  function setAutoAdvance(on) {
    UI.st.autoContinue = !!on;
    try { localStorage.setItem(AUTO_KEY, on ? 'on' : 'off'); } catch (e) { /* storage non disponibile: vale solo per la sessione */ }
    if (UI.cancelAutoAdvance) UI.cancelAutoAdvance();
    UI.refresh && UI.refresh();
  }

  var st = UI.st = {
    run: null, G: null, bus: null, cmd: null,
    mode: null,            // modalità di puntamento (ui_targeting.js)
    preview: null,         // uid del dado IA in anteprima
    staged: [],            // Fine Turno: carte scelte per lo scarto [{uid, rotate}]
    busy: false, fast: false, queue: [],
    autoContinue: loadAuto(), selectedEnemy: null, payFire: false
  };

  // ── helper DOM ──
  function $(id) { return document.getElementById(id); }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  var ICON = { forza: '✊', fuoco: '🔥', presagio: '🔮', vigore: '✊', terrore: '🔮' };
  var STATUS_NAME = { shield: 'Scudo', vuln: 'Vulnerabile', vulnFire: 'Vuln. Fuoco', stun: 'Stordito', counter: 'Contrattacco' };
  var STATUS_ICON = { shield: '🛡', vuln: '💢', vulnFire: '🔥💢', stun: '💫', counter: '↩' };
  function unitName(id) {
    if (id === 'P') return 'Indagatore';
    var u = st.G && TLN.engine.state.unitById(st.G, id);
    return u ? TLN.data.enemies[u.type].name + ' ' + id.slice(1) : id;
  }
  function dieText(d) { return d.kind === 'ai' ? '☠' + d.value : ICON[d.kind] + (d.value + (d.bonus || 0)); }

  // ── comandi ──
  function send(cmd, opts) {
    if (st.busy) return { ok: false, error: 'Attendi' };
    if (UI.tour && UI.tour.isOpen()) return { ok: false, error: 'Chiudi la panoramica' };
    // ADVANCE chiude da solo la carta aperta (voce 12): prima di perdere Azioni non gratuite, conferma
    if (cmd.type === 'ADVANCE' && !(opts && opts.confirmed) && UI.cards && UI.cards.advanceWarning) {
      var w = UI.cards.advanceWarning(st.G);
      if (w) {
        UI.choose(w.text, [{ label: 'Attiva comunque', cls: 'main', fn: function () { send(cmd, Object.assign({}, opts, { confirmed: true })); } }, { label: 'Resta sulla carta', cls: 'ghost' }]);
        return { ok: false, error: 'In attesa di conferma', pending: true };
      }
    }
    var r = st.cmd.execute(cmd);
    if (!r.ok) {
      if (!r.filtered) UI.toast(r.error); else if (UI.coach) UI.coach.flash(r.error);
      UI.refresh();
      return r;
    }
    if (!opts || !opts.keepMode) st.mode = null;
    play();
    return r;
  }
  UI.send = send; UI.setAutoAdvance = setAutoAdvance;

  // ── riproduzione degli eventi: il motore li ha già prodotti, qui li mostriamo con i loro tempi ──
  function wait(s) { return st.fast ? 0 : s; }
  function cellOf(id) { var u = TLN.engine.state.unitById(st.G, id); return u ? u.pos : null; }
  var R = function () { return TLN.render; };
  var HANDLERS = {
    MOVE: function (d) { return d.how === 'undo' ? (R().units.moveTo(d.unit, d.to, 0.01), 0) : wait(R().units.moveTo(d.unit, d.to, d.how === 'push' ? 0.12 : R().theme.moveStepTime)); },
    AI_ACTION: function (d) { UI.banner(unitName(d.enemy) + ' — ' + d.name); return wait(0.45); },
    DAMAGE: function (d) {
      var t = 0, at = cellOf(d.target);
      if (d.source && d.source !== d.target && d.cause !== 'Collisione' && d.cause !== 'Contrattacco') { var sc = cellOf(d.source); if (sc) t = R().units.lunge(d.source, at) * 0.5; }
      R().units.hit(d.target);
      if (at) {
        if (d.hpLoss) R().fx.label(at, '−' + d.hpLoss, d.dtype === 'fire' ? 'fire' : 'dmg');
        if (d.absorbed) { R().fx.label(at, '🛡' + d.absorbed, 'shield'); UI.status.pulse(d.target, 'shield'); }
        if (!d.hpLoss && !d.absorbed) R().fx.label(at, '0', 'shield');
      }
      if (d.target === 'P' && d.hpLoss) R().camera.shake(1);
      return wait(0.28 + t);
    },
    HEAL: function (d) { var at = cellOf(d.unit); if (at) R().fx.label(at, '+' + d.amount, 'heal'); return wait(0.2); },
    DIED: function (d) { return wait(R().units.die(d.unit) * 0.6); },
    TRAP: function (d) { R().props.removeTrap(d.at); R().fx.label(d.at, 'Trappola!', 'dmg'); return wait(0.2); },
    COLLISION: function (d) { var at = cellOf(d.target); if (at) R().fx.label(at, 'Collisione', 'dmg'); R().camera.shake(0.6); return wait(0.15); },
    TERRAIN_DAMAGE: function (d) { R().fx.label(d.at, '−' + d.amount + ' ' + (TLN.data.terrain[d.type].name), 'dmg'); return 0; },
    TERRAIN_DESTROYED: function (d) { R().props.removeProp(d.at); R().fx.label(d.at, TLN.data.terrain[d.type].name + ' distrutto', 'dmg'); R().camera.shake(0.8); return wait(0.3); },
    RESOURCE: function (d) {
      var P = st.G.player;
      if (d.res === 'pt' && d.delta < 0) R().fx.label(P.pos, d.delta + ' PT', 'pt');
      if (d.res === 'pt' && d.delta > 0 && d.cause !== 'Scarto dado') R().fx.label(P.pos, '+' + d.delta + ' PT', 'pt');
      if (d.res === 'luce') { R().lights.setLuce(null, d.value); if (d.cause !== 'Scarto dado' && d.cause !== 'Recupero slot') R().fx.label(P.pos, (d.delta > 0 ? '+' : '') + d.delta + ' Luce', 'luce'); }
      return 0;
    },
    STATUS: function (d) { var at = cellOf(d.unit); if (at && d.delta > 0) { R().fx.label(at, '+' + (STATUS_ICON[d.status] || '') + ' ' + STATUS_NAME[d.status], 'shield'); UI.status.pulse(d.unit, d.status); } return wait(0.1); },
    STATUS_ROTATED: function () { UI.status.pulseAll(); return 0; },
    CONE: function (d) { R().hexes.setHighlights(d.cells.map(function (c) { return { cell: c, kind: 'cone' }; })); return wait(0.35); },
    TURN_START: function (d) { UI.banner('Turno ' + d.turn); return 0; },
    ROOM_WON: function () { R().shell.setDoorOpen(true); UI.banner('La stanza è libera'); return wait(0.6); },
    DEFEAT: function (d) { UI.banner(d.result === 'death' ? 'Morte' : 'Follia'); return wait(0.8); },
    STUN_SKIP: function (d) { UI.banner(unitName(d.enemy) + ' è stordito'); return wait(0.4); },
    DIE_OFF: function (d) { UI.banner(d.group ? 'Il dado degli ' + TLN.data.enemies[d.group].name + ' sparisce' : 'Il dado di ' + unitName(d.enemy) + ' si spegne'); return wait(0.35); },
    SEAL: function () { UI.banner('Un Sigillo copre uno slot'); return wait(0.4); },
    LIGHT_STOLEN: function () { return wait(0.15); }
  };

  function play() {
    if (st.busy) return;
    st.busy = true;
    document.body.classList.add('busy');
    R().hexes.setHighlights([]);
    (function step() {
      if (!st.queue.length) {
        st.busy = false; st.fast = false;
        document.body.classList.remove('busy');
        if (st.G && st.run.game === st.G) R().units.sync(st.G);
        UI.refresh();
        UI.afterPlay && UI.afterPlay();
        return;
      }
      var ev = st.queue.shift(), fn = HANDLERS[ev.type], t = 0;
      try { t = fn ? fn(ev.data) || 0 : 0; } catch (e) { console.error(e); }
      if (t > 0) setTimeout(step, t * 1000); else step();
    })();
  }
  UI.play = play;

  function toast(msg) {
    var el = $('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    // durata legata alla lunghezza: i messaggi lunghi restano il tempo di leggerli (minimo 1,8 s)
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, Math.max(1800, String(msg).length * 60));
  }
  function banner(msg) {
    var el = $('banner'); if (!el) return;
    el.textContent = msg; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  }
  UI.toast = toast; UI.banner = banner;

  // ── finestre di scelta ──
  function choose(title, options) {
    var m = $('modal'); if (!m) return;
    m.innerHTML = '';
    var box = h('div', 'mbox', '<div class="mt">' + title + '</div>');
    var row = h('div', 'mopts');
    options.forEach(function (o) {
      var b = h('button', 'btn ' + (o.cls || ''), o.label);
      b.onclick = function () { m.classList.remove('on'); if (o.fn) o.fn(); };
      row.appendChild(b);
    });
    box.appendChild(row); m.appendChild(box); m.classList.add('on');
  }
  function confirm(msg, yes) { choose(msg, [{ label: 'Sì', cls: 'main', fn: yes }, { label: 'No', cls: 'ghost' }]); }
  // BRIEF 6.1 — un pagamento in PT che porterebbe a 0 è consentito ma chiede conferma
  function confirmPT(n, fn) {
    if (st.G.player.pt - n <= 0) confirm('Pagare ' + n + ' PT ti porta a 0: è Follia. Procedere?', fn); else fn();
  }
  UI.choose = choose; UI.confirm = confirm; UI.confirmPT = confirmPT;

  UI.util = { $: $, h: h, esc: esc, ICON: ICON, STATUS_NAME: STATUS_NAME, STATUS_ICON: STATUS_ICON, unitName: unitName, dieText: dieText };
})(typeof window !== 'undefined' ? window : globalThis);
