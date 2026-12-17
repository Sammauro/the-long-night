// THE LONG NIGHT — mano (Azioni sopra, Eco sotto), carta aperta, scarti di Fine Turno (BRIEF 7, 6.5)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util, E = function () { return TLN.engine; };

  function cardEl(def, opts) {
    var el = u.h('div', 'card' + (def.cd ? ' has-cd' : '') + (def.fireSlot ? ' fire' : '') + (opts.cls ? ' ' + opts.cls : ''));
    var acts = (def.preText ? '<p class="pre">' + def.preText + '</p>' : '') +
      def.actions.map(function (a, i) { return '<p class="act a' + i + '">' + a.text + '</p>'; }).join('') +
      (def.postText ? '<p class="pre">' + def.postText + '</p>' : '');
    el.innerHTML = '<div class="hd"><span class="nm">' + def.name + '</span>' + (def.cd ? '<span class="cdb">CD ' + def.cd + '</span>' : '') + '</div>' +
      '<div class="acts">' + acts + '</div><div class="eco"><span>Eco</span> ' + def.ecoText + '</div>';
    return el;
  }

  function playable(G, inst) {
    var def = TLN.data.cards.byId[inst.id];
    if (G.phase !== 'RISOLUZIONE') return false;
    if (def.free) return !G.res.open && E().cardFx.spotAfterClose(G, def) !== null; // Q3
    return !E().check(G, { type: 'OPEN_CARD', card: inst.uid });
  }

  function onCard(inst, el) {
    var G = UI.st.G, def = TLN.data.cards.byId[inst.id];
    if (G.phase === 'FINE_TURNO') { stage(inst, def); return; }
    if (G.phase !== 'RISOLUZIONE') { nope(el, G.phase === 'SELEZIONE' ? 'Ora scegli i dadi: le carte si aprono in Risoluzione.' : null); return; }
    if (def.free) { UI.targeting.start({ kind: 'free', card: inst.uid, free: def.free }); return; }
    UI.send({ type: 'OPEN_CARD', card: inst.uid });
  }

  // carta non utilizzabile adesso: scossa breve + messaggio (BUG-7 del report di gioco 2026-11-20)
  function nope(el, msg) {
    if (el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); }
    if (msg) UI.toast(msg);
  }

  // ── Fine Turno: scelta degli scarti, nell'ordine in cui si toccano ──
  // Plancia simulata (punto 5 della SPEC del 17/12): riproduce rotateEntry (REGOLA BRIEF 3 r.80: solo voci con CD > 0, −1 per volta)
  // dopo ogni scarto già messo in coda. Una sola funzione: se il motore cambia, si aggiorna qui.
  function simulateRotations(G, staged) {
    var cd = {}, out = [];
    E().cards.entries(G).forEach(function (e) { cd[e.pid] = e.cd; });
    function ids() { return Object.keys(cd).filter(function (k) { return cd[k] > 0; }); }
    staged.forEach(function (s) {
      var inst = G.hand.filter(function (h) { return h.uid === s.uid; })[0];
      var def = inst && TLN.data.cards.byId[inst.id], r = { uid: s.uid, name: def ? def.name : '', kind: null, lost: false, options: 0, auto: !!s.auto, target: null };
      out.push(r); if (!def) return;
      def.eco.forEach(function (fx) {
        if (fx.rotate) {
          r.kind = 'one'; r.options = ids().length;
          if (s.auto) s.rotate = ids().sort(function (x, y) { return cd[x] - cd[y]; })[0] || null;   // come defaultRotateTarget, ma sulla Plancia simulata
          r.target = s.rotate;
          if (r.target && cd[r.target] > 0) { r.from = cd[r.target]; r.to = r.from - 1; cd[r.target]--; } else r.lost = true;
        }
        if (fx.rotateAll) { r.kind = 'all'; if (!ids().length) r.lost = true; ids().forEach(function (k) { cd[k]--; }); }
      });
    });
    return out;
  }
  function entryName(G, pid) {
    var e = pid && E().cards.findEntry(G, pid);
    return e ? (e.kind === 'seal' ? 'Sigillo' : TLN.data.cards.byId[e.id].name) : null;
  }
  function stage(inst, def) {
    var st = UI.st, i = st.staged.map(function (s) { return s.uid; }).indexOf(inst.uid);
    if (i >= 0) { st.staged.splice(i, 1); st.mode = null; UI.refresh(); return; }
    var entry = { uid: inst.uid, rotate: null, auto: true };
    st.staged.push(entry);
    if (def.eco.some(function (fx) { return fx.rotate; })) {
      var r = simulateRotations(st.G, st.staged).pop();
      if (r.options > 1) { st.mode = { kind: 'ecoRotate', idx: st.staged.length - 1 }; UI.toast('Tocca la carta in Plancia da ruotare'); }
    }
    UI.refresh();
  }
  function setRotateTarget(pid) {
    var m = UI.st.mode; if (!m || m.kind !== 'ecoRotate') return;
    UI.st.staged[m.idx].rotate = pid; UI.st.staged[m.idx].auto = false;
    UI.st.mode = null; UI.refresh();
  }
  function rotateLabel(G, r) {
    if (!r || !r.kind) return null;
    if (r.kind === 'all') return r.lost ? { t: 'ruota tutte: Plancia vuota, andrà persa', bad: true } : null;
    if (r.lost) return { t: 'ruota: nessuna carta, andrà persa', bad: true };
    return { t: 'ruota: ' + (entryName(G, r.target) || 'Sigillo') + ' (CD ' + r.from + ' → ' + r.to + ')', bad: false };
  }

  function renderHand() {
    var G = UI.st.G, box = u.$('hand'); if (!G || !box) return;
    box.innerHTML = '';
    var sim = G.phase === 'FINE_TURNO' ? simulateRotations(G, UI.st.staged) : [];
    G.hand.forEach(function (inst) {
      var def = TLN.data.cards.byId[inst.id];
      var si = UI.st.staged.map(function (s) { return s.uid; }).indexOf(inst.uid);
      var cls = G.phase === 'FINE_TURNO' ? (si >= 0 ? 'staged' : 'discardable') : playable(G, inst) ? 'playable' : 'idle';
      var el = cardEl(def, { cls: cls });
      if (si >= 0) {
        el.appendChild(u.h('span', 'order', String(si + 1)));
        var lb = rotateLabel(G, sim[si]);
        if (lb) el.appendChild(u.h('span', 'rot-lbl' + (lb.bad ? ' bad' : ''), lb.t));
      }
      el.onclick = function () { if (el._long) { el._long = false; return; } onCard(inst, el); };
      // tocco prolungato (o tasto destro) = dettaglio della carta
      var t = null;
      el.addEventListener('pointerdown', function () { t = setTimeout(function () { el._long = true; showCard(def); }, 450); });
      el.addEventListener('pointerup', function () { clearTimeout(t); });
      el.addEventListener('pointerleave', function () { clearTimeout(t); });
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); clearTimeout(t); el._long = false; showCard(def); });
      UI.kw.hoverCard(el, def);
      box.appendChild(el);
    });
    box.classList.toggle('empty', !G.hand.length);
  }

  // ── carta aperta ──
  function actionState(G, o, i) {
    var a = o.def.actions[i];
    var free = !a.cost || !Object.keys(a.cost).length;
    if (i < o.next || (free && o.usedOnce[i])) return 'used';
    var c = E().cardFx.costOf(G, o.def, a, { x: 1, pay: UI.st.payFire ? 'fuoco' : undefined });
    return c.error ? 'locked' : 'ok';
  }
  // Perché l'Azione è bloccata: il motore dice "Impulsi insufficienti", qui lo si traduce per il giocatore
  function lockReason(G, o, i) {
    var a = o.def.actions[i], c = E().cardFx.costOf(G, o.def, a, { x: 1, pay: UI.st.payFire ? 'fuoco' : undefined });
    var need = a.cost && Object.keys(a.cost).map(function (k) { return u.ICON[k]; })[0];
    if (/mpuls/.test(c.error || '') && need) return G.res.active ? 'impulsi ' + need + ' finiti nel dado attivo' : 'serve un dado ' + need + ' attivo';
    return c.error || '';
  }
  function rep(i, n) { var out = []; for (var k = 0; k < n; k++) out.push({ type: 'USE_ACTION', action: i, pay: UI.st.payFire ? 'fuoco' : undefined }); return out; }
  function renderOpen() {
    var G = UI.st.G, box = u.$('open-card'); if (!G || !box) return;
    var o = G.res && G.res.open;
    box.innerHTML = ''; box.classList.toggle('on', !!o);
    if (!box._kw) { box._kw = true; UI.kw.bindOpen(box); }
    UI.tip.hide();
    if (!o) return;
    var title = u.h('div', 'oc-t', '<span>' + o.def.name + (o.def.baseRange ? ' · gittata ' + o.range : '') + (o.hpDamage ? ' · danni agli HP ' + o.hpDamage : '') + '</span>');
    var info = u.h('button', 'oc-i', 'ⓘ'); info.title = info.ariaLabel = 'Parole chiave';
    info.onclick = function () { showCard(o.def, { amp: G.res.pool.fuoco > 0 }); };
    title.appendChild(info); box.appendChild(title);
    var amp = TLN.data.cards.amplifiable.indexOf(o.def.id) >= 0 && G.res.pool.fuoco > 0;
    var ampAtk = TLN.data.cards.ampAttack.indexOf(o.def.id) >= 0; // REGOLA voce 19: il +1 solo con le carte d'attacco
    var ampMsg = !ampAtk ? 'paga con 🔥 (nessun bonus: il +1 Danno vale solo per Attacco Base, Tiro Mirato, Attacco Poderoso e Attacco Strategico)'
      : o.ampUsed ? 'paga con 🔥 (danno normale: il +1 Fuoco è già usato; ora gli attacchi della carta vanno solo su ' + o.ampTarget + ')'
      : 'paga con 🔥 (+1 Danno Fuoco se TUTTI gli attacchi della carta vanno su un solo nemico; una volta per carta)';
    if (amp) {
      var t = u.h('label', 'amp', '<input type="checkbox"' + (UI.st.payFire ? ' checked' : '') + '> <span class="kw" data-kw="amplif">' + ampMsg + '</span>');
      t.querySelector('input').onchange = function (e) { UI.st.payFire = e.target.checked; UI.refresh(); };
      box.appendChild(t);
    } else UI.st.payFire = false;
    o.def.actions.forEach(function (a, i) {
      var s = actionState(G, o, i);
      var c = s === 'ok' ? E().cardFx.costOf(G, o.def, a, { x: 1, pay: UI.st.payFire ? 'fuoco' : undefined }) : null;
      var viaFire = c && c.payer === 'fuoco' && a.cost && a.cost.forza;
      var multi = s === 'ok' && c.payer && !a.target && ['shield', 'draw', 'jump', 'range'].indexOf(a.kind) >= 0 && !c.pt;
      // REGOLA voce 11 — ×N anche per gli attacchi semplici con bersaglio (stesso nemico, N comandi di fila)
      var multiAtk = s === 'ok' && c.payer && a.kind === 'attack' && !a.push && !c.pt;
      var max = (multi || multiAtk) ? Math.floor(G.res.pool[c.payer] / c.n) : 1;
      var mk = function (n) {
        var ic = c && c.payer ? u.ICON[c.payer] : '';
        var txt = n > 1 && multi ? { shield: n + ' ' + ic + ': +' + n + ' Scudi', draw: n + ' ' + ic + ': pesca ' + n + ' carte', jump: '+' + n + ' PM Salto', range: '+' + n + ' Gittata' }[a.kind] : UI.glossary.markup(a.text);
        var b = u.h('button', 'act-btn ' + s, '<b>A' + (i + 1) + '</b> ' + (n > 1 ? '×' + n + ' · ' : '') + txt + (viaFire ? ' <em class="via">' + (o.ampUsed ? '· paghi 🔥, danno normale, +1 già usato' : a.kind === 'attack' && ampAtk ? '· paghi 🔥, +1 Danno Fuoco se un solo nemico' : '· paghi 🔥, nessun bonus') + '</em>' : ''));
        b.disabled = s !== 'ok';
        b.onclick = function () { if (n > 1 && multi) UI.multi.sendMany(rep(i, n)); else UI.targeting.startAction(i, n); };
        return b;
      };
      box.appendChild((multi || multiAtk) ? UI.multi.row('act:' + o.inst.uid + ':' + i, max, mk) : mk(1));
      if (s === 'locked') box.appendChild(u.h('div', 'act-why', lockReason(G, o, i)));
    });
    var row = u.h('div', 'oc-row');
    row.appendChild(UI.controls.btn('Chiudi carta', '', function () { closeCard(); }));
    if (!o.usedAny && !o.drew) row.appendChild(UI.controls.btn('Rimetti in mano', 'ghost', function () { UI.send({ type: 'CANCEL_CARD' }); }));
    box.appendChild(row);
  }
  // Avviso prima che ADVANCE chiuda una carta aperta con Azioni non gratuite ancora da usare (voce 12)
  function advanceWarning(G) {
    var o = G && G.phase === 'RISOLUZIONE' && G.res && G.res.open;
    if (!o || (UI.coach && UI.coach.blocking && UI.coach.blocking())) return null;
    if (!G.res.active) { // REGOLA voce 15: carta aperta in finestra libera + dado del giocatore successivo = resta aperta, nessun avviso
      var k = G.res.cursor; while (k < G.seq.length && G.seq[k].state !== 'pending') k++;
      if (k < G.seq.length && G.seq[k].owner === 'P') return null;
    }
    var left = [];
    o.def.actions.forEach(function (a, i) { if (i >= o.next && a.cost && Object.keys(a.cost).length) left.push(i + 1); });
    if (!left.length) return null;
    var lab = left.length > 1 ? 'le Azioni A' + left[0] + '–A' + left[left.length - 1] + ' non si potranno più usare' : 'l\'Azione A' + left[0] + ' non si potrà più usare';
    var what = G.res.active ? 'Passare al dado successivo' : 'Attivare il dado';
    return { text: what + ' chiude ' + o.def.name + ': ' + lab + '. ' + (G.res.active ? 'Passare' : 'Attivare') + ' comunque?' };
  }
  function closeCard() {
    if (E().cardFx.needsChoice(UI.st.G)) askReward(); else UI.send({ type: 'CLOSE_CARD' });
  }
  // Attacco Strategico: per ogni danno agli HP, +1 PM oppure +1 Scudo
  function askReward() {
    var n = UI.st.G.res.open.hpDamage, opts = [];
    for (var k = n; k >= 0; k--) (function (k) {
      opts.push({ label: (k ? k + ' PM' : '') + (k && n - k ? ' + ' : '') + (n - k ? (n - k) + ' Scudi' : ''), fn: function () { UI.send({ type: 'CLOSE_CARD', reward: { pm: k } }); } });
    })(k);
    UI.choose('Attacco Strategico: ' + n + ' danni agli HP. Scegli la ricompensa.', opts);
  }

  function showCard(def, opts) { UI.kw.hide(); UI.kw.detail(def, cardEl(def, {}), opts); }
  function render() { renderHand(); renderOpen(); }

  UI.cards = { render: render, cardEl: cardEl, setRotateTarget: setRotateTarget, askReward: askReward, simulateRotations: simulateRotations, entryName: entryName, closeCard: closeCard, advanceWarning: advanceWarning };
})(typeof window !== 'undefined' ? window : globalThis);
