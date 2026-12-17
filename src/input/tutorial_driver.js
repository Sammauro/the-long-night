// THE LONG NIGHT — guida della Stanza 0: lascia passare solo il comando atteso a ogni passo (BRIEF 9.1)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  TLN.input = TLN.input || {};

  function same(a, b) { return !!a && !!b && a[0] === b[0] && a[1] === b[1]; }

  // run: la run in corso · cmdBus: il bus dei comandi · script: TLN.data.tutorialScript
  function createDriver(run, cmdBus, script) {
    var S = TLN.engine.state;
    var d = { index: 0, active: true, lastCmd: null, listeners: [], warnings: [], warnListeners: [] };
    var steps = script.steps;
    function G() { return run.game; }
    function step() { return d.active ? steps[d.index] : null; }

    function dieTokens(keep) {
      return G().seq.filter(function (x) { return keep[x.uid]; }).map(function (x) { return x.kind + ':' + x.value; }).sort().join(',');
    }
    function keepIs(tokens) { return dieTokens(G().sel.keep) === tokens.slice().sort().join(','); }
    function hasKept(tokens) {
      var kept = G().seq.filter(function (x) { return G().sel.keep[x.uid]; }).map(function (x) { return x.kind + ':' + x.value; });
      return tokens.every(function (t) { var i = kept.indexOf(t); if (i < 0) return false; kept.splice(i, 1); return true; });
    }
    // Il passo è "in attesa" finché non arriva il suo momento (fase/turno, Soglia)
    function due(s) {
      if (!s) return false;
      if (d.latch === d.index) return true; // un passo iniziato resta attivo finché non è completato
      var ok = dueNow(s);
      if (ok) d.latch = d.index;
      return ok;
    }
    function dueNow(s) {
      if (s.at === 'SOGLIA') return run.phase === 'SOGLIA';
      if (run.phase !== 'COMBAT') return false;
      if (s.turn && G().turn !== s.turn) return false;
      if (s.phase && G().phase !== s.phase) return false;
      return true;
    }
    function done(s) {
      var c = s.done, g = G();
      if (c.cmd) return d.lastCmd === c.cmd;
      if (c.keep) return keepIs(c.keep);
      if (c.phase === 'WON') return run.history.some(function (h) { return h.room === script.roomId && h.result === 'win'; });
      if (c.phase) return g.phase === c.phase && (!c.turn || g.turn === c.turn);
      if (c.playerAt) return same(g.player.pos, c.playerAt);
      if (c.dead) return !S.unitById(g, c.dead).alive;
      if (c.activeKind) return g.res && g.res.active && g.seq[g.res.cursor].kind === c.activeKind;
      if (c.hp) return S.unitById(g, c.hp[0]).hp <= c.hp[1];
      if (c.playerShield) return S.statusCount(g.player, 'shield') >= c.playerShield;
      if (c.discarded) return g.ecoDiscarded.indexOf(c.discarded) >= 0;
      if (c.planciaHas) return TLN.engine.cards.entries(g).some(function (e) { return e.id === c.planciaHas; });
      return false;
    }
    // Il comando corrisponde a una delle voci "allow" del passo?
    function matches(cmd, a) {
      var g = G();
      if (a.type !== cmd.type) return false;
      if (a.ai && !g.seq.some(function (x) { return x.uid === cmd.die && x.kind === 'ai'; })) return false;
      if (a.card) {
        var h = g.hand.filter(function (x) { return x.uid === cmd.card; })[0];
        if (!h || h.id !== a.card) return false;
      }
      if (a.target && cmd.target !== a.target) return false;
      if (a.push && !same(cmd.push, a.push)) return false;
      if (a.to && !same(cmd.to, a.to)) return false;
      if (a.kind && cmd.kind !== a.kind) return false;
      if (a.action != null && cmd.action !== a.action) return false;
      if (a.untilActive != null && (g.res.active || g.res.cursor > a.untilActive)) return false;
      if (a.untilActiveKind && g.res.active && g.seq[g.res.cursor].kind === a.untilActiveKind) return false;
      if (a.needActive && !g.res.active) return false; // la carta si apre solo con il dado attivo (altrimenti gli impulsi non ci sono)
      return true;
    }
    // Il comando di questa voce "allow" sarebbe accettato dal motore adesso? (serve a riconoscere un blocco)
    function feasible(a) {
      var g = G(), E = TLN.engine, cands = [];
      if (a.type === 'OPEN_CARD') {
        var h = g.hand.filter(function (x) { return x.id === a.card; })[0];
        if (h) cands.push({ type: 'OPEN_CARD', card: h.uid });
      } else if (a.type === 'USE_ACTION') {
        for (var i = 0; i < 3; i++) cands.push({ type: 'USE_ACTION', action: a.action != null ? a.action : i, target: a.target, push: a.push, n: 0, impact: 1 });
      } else if (a.type === 'MANEUVER') cands.push({ type: 'MANEUVER', kind: a.kind, target: a.target });
      else if (a.type === 'MOVE') cands.push({ type: 'MOVE', to: a.to });
      else if (a.type === 'ADVANCE' || a.type === 'CLOSE_CARD' || a.type === 'ECO_DONE') cands.push({ type: a.type });
      else return false; // INSPECT_DIE, SEL_*: non fanno progredire il passo
      return cands.some(function (c) { return matches(c, a) && !E.check(g, c); });
    }
    // Blocco: in Risoluzione nessun comando ammesso dal passo può più andare avanti (es. Azione senza impulsi)
    function stuck(s) {
      var g = G();
      if (run.phase !== 'COMBAT' || g.phase !== 'RISOLUZIONE' || !g.res) return false;
      return !(s.allow || []).some(feasible);
    }
    function guided() { var s = step(); return !!s && due(s) && !s.free; }

    function filter(cmd) {
      var s = step();
      if (!s || !due(s) || s.free) return null;
      if (cmd.type === 'SEL_CONFIRM' && s.keepLocked && !keepIs(s.keepLocked)) return 'Scarta i dadi che si illuminano: devono restare solo quelli indicati';
      if (cmd.type === 'SEL_CONFIRM' && s.keepRequired && !hasKept(s.keepRequired)) return 'Tieni entrambi i dadi ✊';
      if ((s.allow || []).some(function (a) { return matches(cmd, a); })) return null;
      // carta aperta troppo presto: dì cosa fare, invece del generico "segui il passo"
      if (s.needActiveMsg && cmd.type === 'OPEN_CARD' && !G().res.active && (s.allow || []).some(function (a) {
        return a.needActive && a.type === 'OPEN_CARD' && matches(cmd, { type: a.type, card: a.card });
      })) return s.needActiveMsg;
      // uscita di sicurezza: il passo non ha più nulla di eseguibile, il giocatore non resta bloccato
      if ((cmd.type === 'ADVANCE' || cmd.type === 'CLOSE_CARD' || cmd.type === 'CANCEL_CARD') && stuck(s)) {
        var msg = 'Il passo ' + s.id + ' non può più proseguire (impulsi finiti): puoi chiudere la carta e passare avanti.';
        d.warnings.push({ step: s.id, msg: msg }); d.warnListeners.forEach(function (fn) { fn(msg, s); });
        return null;
      }
      return 'Segui il passo del tutorial';
    }
    function check() {
      var moved = false;
      while (d.active) {
        var s = step();
        var byCmd = s.done.cmd && d.lastCmd === s.done.cmd;
        if (!byCmd && (!due(s) || !done(s))) break;
        d.index++; moved = true; d.lastCmd = null;
        if (d.index >= steps.length) d.active = false;
      }
      if (moved) d.listeners.forEach(function (fn) { fn(step()); });
    }
    var off = cmdBus.addFilter(filter);
    cmdBus.onExecuted(function (cmd, res) {
      if (!d.active || !res.ok) return;
      d.lastCmd = cmd.type;
      check();
    });

    d.step = step;
    d.due = function () { return due(step()); };
    d.guided = guided;
    d.check = check;
    d.onStep = function (fn) { d.listeners.push(fn); };
    d.onWarn = function (fn) { d.warnListeners.push(fn); };
    // Testo del passo: se ha una variante "dado non ancora attivo", usa quella finché il dado non è attivo
    d.text = function () { var s = step(), g = G(); return s ? (s.textInactive && g.res && !g.res.active && g.phase === 'RISOLUZIONE' ? s.textInactive : s.text) : ''; };
    d.stop = function () { d.active = false; off(); };
    d.total = steps.length;
    return d;
  }

  TLN.input.createTutorialDriver = createDriver;
})(typeof window !== 'undefined' ? window : globalThis);
