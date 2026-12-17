// THE LONG NIGHT — pannello comandi: Selezione, Fine Turno, dado attivo, avanzamento (BRIEF 7, 6.3, 6.4)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util;

  function btn(label, cls, fn, disabled, title) {
    var b = u.h('button', 'btn ' + (cls || ''), label);
    b.disabled = !!disabled; if (title) b.title = title;
    b.onclick = function (e) { e.stopPropagation(); fn(); };
    return b;
  }

  var TN = { vigore: 'Vigore ✊', fuoco: 'Fuoco 🔥', terrore: 'Terrore 🔮' };
  // REGOLA voce 42: conti della Selezione (sola lettura sul piano del motore)
  function selCounts(G, plan) {
    var kept = {}, slots = {}, total = 0, usedN = 0;
    G.seq.forEach(function (d) { if (d.kind !== 'ai' && G.sel.keep[d.uid]) kept[d.kind] = (kept[d.kind] || 0) + 1; });
    plan.slots.forEach(function (s) { slots[s.type] = (slots[s.type] || 0) + 1; total++; });
    Object.keys(kept).forEach(function (k) { usedN += kept[k]; });
    var over = Object.keys(kept).filter(function (k) { return kept[k] > (slots[k] || 0); })
      .map(function (k) { return kept[k] + ' ' + TN[k] + ' tenuti, ' + (slots[k] || 0) + ' slot'; });
    return { keptN: usedN, total: total, over: over };
  }
  function selection(G, box) {
    var plan = TLN.engine.dice.selectionPlan(G), p = G.player;
    var g = plan.gains, c = selCounts(G, plan);
    var gl = g.luce ? ' + <b class="gain">' + g.luce + '</b> (scarti)' : '';
    box.appendChild(u.h('div', 'sum sel-sum',
      '<div>Luce <b>' + p.luce + '</b>' + gl + ' − <b>' + plan.cost + '</b> (tenuti) = <b class="' + (plan.luceAfter < 0 ? 'bad' : 'gain') + '">' + plan.luceAfter + '</b></div>' +
      '<div>Slot usati <b class="' + (plan.ok ? '' : 'bad') + '">' + c.keptN + '/' + c.total + '</b> · dagli scarti: <b>+' + g.pm + '</b> PM, <b>+' + g.pt + '</b> PT → PM ' + (p.pm + g.pm) + ', PT ' + (p.pt + g.pt) + '</div>'));
    // REGOLA voce 42: si sceglie cosa SCARTARE; la conferma vale solo se i conti tornano. Il motivo è sempre scritto, a ogni tocco
    var why = '';
    if (!plan.ok) why = 'Non si può andare avanti: troppi dadi per gli slot (' + c.over.join('; ') + '). Scartane ancora o tieni meno dadi.';
    else if (!plan.affordable) why = 'Non si può andare avanti: mancano ' + (-plan.luceAfter) + ' Luce. Scarta ancora un dado (🔥 dà +1 Luce) o tieni meno dadi coperti.';
    var mine = G.seq.filter(function (d) { return d.kind !== 'ai'; });
    var none = mine.length && !mine.some(function (d) { return G.sel.keep[d.uid]; });
    box.appendChild(u.h('div', 'sel-tip', 'Tocca un dado per scartarlo o riprenderlo: sotto ogni dado vedi cosa costa o cosa dà.'));
    box.appendChild(btn(none ? 'Conferma · scarti tutti i dadi' : 'Conferma', 'main', function () { UI.send({ type: 'SEL_CONFIRM' }); }, !!why, why));
    box.appendChild(u.h('div', why ? 'warn sel-why' : 'sel-ok', why || 'I conti tornano: puoi confermare.'));
  }

  function ecoSummary(G) {
    var tot = { pm: 0, luce: 0, shield: 0, counter: 0, rotate: 0, draw: 0, rotateAll: 0 };
    UI.st.staged.forEach(function (s) {
      var c = G.hand.filter(function (h) { return h.uid === s.uid; })[0]; if (!c) return;
      TLN.data.cards.byId[c.id].eco.forEach(function (fx) {
        if (fx.pm) tot.pm += fx.pm; if (fx.luce) tot.luce += fx.luce; if (fx.draw) tot.draw += fx.draw;
        if (fx.status) tot[fx.status] += fx.n; if (fx.rotate) tot.rotate += fx.rotate; if (fx.rotateAll) tot.rotateAll = 1;
      });
    });
    var out = [];
    if (tot.pm) out.push('+' + tot.pm + ' PM'); if (tot.luce) out.push('+' + tot.luce + ' Luce');
    if (tot.shield) out.push('+' + tot.shield + ' Scudo'); if (tot.counter) out.push('+' + tot.counter + ' Contrattacco');
    if (tot.rotate) out.push('ruota ' + tot.rotate + ' CD'); if (tot.rotateAll) out.push('ruota tutte le CD');
    if (tot.draw) out.push('pesca ' + tot.draw);
    return out.length ? out.join(' · ') : 'nessuno scarto';
  }
  function endTurn(G, box) {
    box.appendChild(u.h('div', 'sum', 'Scegli le carte da scartare per il loro Eco.<br>Eco: <b>' + ecoSummary(G) + '</b>'));
    if (UI.st.mode && UI.st.mode.kind === 'ecoRotate') box.appendChild(u.h('div', 'warn', 'Tocca in Plancia la carta da ruotare.'));
    box.appendChild(btn(UI.st.staged.length ? 'Scarta e prosegui' : 'Prosegui senza scartare', 'main', confirmDiscards));
  }
  // Punto 5 (SPEC 17/12): prima di scartare, avvisa se una rotazione CD va persa o è stata assegnata senza scelta del giocatore
  function confirmDiscards() {
    var G = UI.st.G, list = UI.st.staged;
    if (list.length && !(UI.coach && UI.coach.blocking && UI.coach.blocking())) {
      var sim = UI.cards.simulateRotations(G, list);
      var lost = sim.filter(function (r) { return r.lost; });
      if (lost.length) {
        UI.choose(lost.map(function (r) {
          return r.kind === 'all' ? 'Ruota tutte le CD di «' + r.name + '» andrà persa: la Plancia è vuota.' : 'Ruota 1 CD di «' + r.name + '» andrà persa: in Plancia non c\'è nessuna carta da ruotare.';
        }).join('<br>'), [{ label: 'Scarta comunque', cls: 'main', fn: doDiscards }, { label: 'Torna indietro', cls: 'ghost' }]);
        return;
      }
      var auto = sim.map(function (r, i) { r.i = i; return r; }).filter(function (r) { return r.kind === 'one' && r.auto && r.options > 1; });
      if (auto.length) {
        UI.choose(auto.map(function (r) {
          return 'Non hai scelto la carta da ruotare per «' + r.name + '»: ruoterà «' + UI.cards.entryName(G, r.target) + '» (CD ' + r.from + ' → ' + r.to + ').';
        }).join('<br>'), [{ label: 'Va bene', cls: 'main', fn: doDiscards }, { label: 'Scelgo io', cls: 'ghost', fn: function () {
          UI.st.mode = { kind: 'ecoRotate', idx: auto[0].i }; UI.toast('Scegli la carta in Plancia da ruotare.'); UI.refresh();
        } }]);
        return;
      }
    }
    doDiscards();
  }
  function doDiscards() {
    var list = UI.st.staged.slice();
    UI.st.staged = [];
    var i = 0;
    (function next() {
      if (i < list.length) {
        var c = { type: 'ECO_DISCARD', card: list[i].uid }; if (list[i].rotate) c.rotate = list[i].rotate;
        i++;
        var r = UI.st.cmd.execute(c);
        if (!r.ok && !r.filtered) UI.toast(r.error);
        next(); return;
      }
      UI.send({ type: 'ECO_DONE' });
    })();
  }

  function nextLabel(G) {
    var r = G.res, i = r.cursor;
    if (r.active) return 'Dado successivo';
    while (i < G.seq.length && G.seq[i].state !== 'pending') i++;
    if (i >= G.seq.length) return 'Fine turno';
    var d = G.seq[i];
    return d.owner === 'P' ? 'Attiva ' + u.dieText(d) : 'Continua (' + TLN.data.enemies[d.enemyType].name + ' ×' + TLN.engine.dice.members(G, d.enemyType).length + ')';
  }
  function rep(cmd, n) { var o = []; for (var i = 0; i < n; i++) o.push(Object.assign({}, cmd)); return o; }
  function resolution(G, box) {
    var r = G.res, pool = r.pool;
    if (r.active) {
      var d = G.seq[r.cursor];
      var imp = Object.keys(pool).filter(function (k) { return pool[k]; }).map(function (k) { return pool[k] + ' ' + u.ICON[k]; }).join(' + ') || 'nessuno';
      box.appendChild(u.h('div', 'sum', 'Dado attivo ' + u.dieText(d) + ' · impulsi: <b>' + imp + '</b>'));
      var m = u.h('div', 'man'), M = UI.multi, pt = G.player.pt;
      if (pool.forza) m.appendChild(M.row('tactical', pool.forza, function (n) {
        return btn(n > 1 ? 'Movimento Tattico ×' + n + ' · ' + n + ' ✊ → +' + n + ' PM' : 'Movimento Tattico<small>1 ✊ → +1 PM</small>', '', function () { M.sendMany(rep({ type: 'MANEUVER', kind: 'tactical' }, n)); });
      }));
      if (pool.fuoco) m.appendChild(btn('Colpo a Distanza<small>1 🔥 → 1 Danno, gittata 3</small>', '', function () { UI.targeting.start({ kind: 'ranged' }); }));
      if (pool.presagio) {
        // costo reale dal motore (REGOLA BRIEF 5.4): 1 PT per impulso; verso 🔥 il primo della attivazione costa 1 PT in più
        var extra = r.convFire ? 0 : 1;
        var maxOf = function (extraPT) { var k = 1; while (k < pool.presagio && pt - (k + 1 + extraPT) >= 1) k++; return k; };
        // REGOLA voce 20: costo totale esplicito. 1 PT per impulso; verso 🔥 la prima volta con questo dado +1 PT
        var costText = function (to, n) {
          var plus = to === 'fuoco' && extra;
          return n + ' PT' + (plus ? ' + 1 PT (prima conversione in 🔥 di questo dado) = ' + (n + 1) + ' PT' : '');
        };
        var conv = function (to, n) {
          var cost = n + (to === 'fuoco' ? extra : 0), go = function () { M.sendMany(rep({ type: 'MANEUVER', kind: 'convert', to: to }, n)); };
          if (to === 'fuoco' && extra) {
            UI.confirm('🔮→🔥 ×' + n + ': ' + costText(to, n) + '.' + (pt - cost <= 0 ? ' Ti porta a 0 PT: è Follia.' : '') + ' Procedere?', go);
          } else UI.confirmPT(cost, go);
        };
        m.appendChild(M.row('conv:forza', maxOf(0), function (n) {
          return btn('🔮 → ✊' + (n > 1 ? ' ×' + n : '') + '<small>' + costText('forza', n) + '</small>', '', function () { conv('forza', n); });
        }));
        m.appendChild(M.row('conv:fuoco', maxOf(extra), function (n) {
          return btn('🔮 → 🔥' + (n > 1 ? ' ×' + n : '') + '<small>' + costText('fuoco', n) + '</small>', '', function () { conv('fuoco', n); });
        }));
      }
      box.appendChild(m);
    }
    var left = pool.forza + pool.fuoco + pool.presagio;
    var row = u.h('div', 'nav');
    if (r.lastMove) row.appendChild(btn('↶ Annulla movimento', 'ghost', function () { UI.send({ type: 'UNDO_MOVE' }); }));
    if (UI.st.mode) row.appendChild(btn('✕ Annulla scelta', 'ghost', function () { UI.targeting.cancel(); }));
    row.appendChild(btn(nextLabel(G) + ' <kbd>␣</kbd>', 'main', function () { advance(); }));
    var on = UI.st.autoContinue;
    var ab = u.h('button', 'auto-btn' + (on ? ' on' : ''), '⏩'); ab.title = 'Avanza da solo'; ab.setAttribute('aria-pressed', on ? 'true' : 'false'); ab.setAttribute('aria-label', 'Avanza da solo');
    ab.onclick = function (e) { e.stopPropagation(); UI.setAutoAdvance(!UI.st.autoContinue); };
    row.appendChild(ab);
    box.appendChild(row);
    var ac = u.h('label', 'auto auto-opt', '<input type="checkbox"' + (on ? ' checked' : '') + '> <b>Avanza da solo</b><small>passa al dado successivo quando hai speso tutti gli impulsi; fa agire i nemici se non hai PM né carte gratuite</small>');
    ac.querySelector('input').onchange = function (e) { UI.setAutoAdvance(e.target.checked); };
    box.appendChild(ac);
    if (left && r.active) box.appendChild(u.h('div', 'hint-s', 'Impulsi non spesi: andranno persi.'));
  }

  function advance() {
    var G = UI.st.G;
    if (!G || G.phase !== 'RISOLUZIONE' || UI.st.busy) return;
    if (TLN.engine.cardFx.needsChoice(G)) { UI.cards.askReward(); return; }
    var pool = G.res.pool, left = pool.forza + pool.fuoco + pool.presagio;
    if (G.res.active && left && !UI.st.confirmedSkip) {
      UI.confirm('Restano ' + left + ' impulsi: passare al dado successivo?', function () { UI.st.confirmedSkip = true; advance(); });
      return;
    }
    UI.st.confirmedSkip = false;
    UI.send({ type: 'ADVANCE' });
  }

  function render() {
    var G = UI.st.G, box = u.$('controls'); if (!G || !box) return;
    box.innerHTML = '';
    if (G.phase === 'SELEZIONE') selection(G, box);
    else if (G.phase === 'FINE_TURNO') endTurn(G, box);
    else if (G.phase === 'RISOLUZIONE') resolution(G, box);
    var pv = UI.sequence.previewInfo();
    var pb = u.$('preview');
    if (pb) { pb.innerHTML = pv ? pv.text : ''; pb.classList.toggle('on', !!pv); }
  }

  UI.controls = { render: render, advance: advance, btn: btn };
})(typeof window !== 'undefined' ? window : globalThis);
