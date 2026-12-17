// THE LONG NIGHT — puntamento: caselle raggiungibili, bersagli, spinte, cono, percorsi, carte gratuite (BRIEF 7)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util, E = function () { return TLN.engine; }, S = function () { return TLN.engine.state; };
  var key = function (c) { return c[0] + ',' + c[1]; };

  function G() { return UI.st.G; }
  // la carta può chiudersi da sola (vittoria, autoClose): una modalità 'action' senza carta aperta non vale più
  function act() { var m = UI.st.mode, o = G() && G().res && G().res.open; return m && m.kind === 'action' && o ? o.def.actions[m.i] : null; }
  function payOpt() { return UI.st.payFire ? 'fuoco' : undefined; }
  function enemies() { return S().aliveEnemies(G()); }
  function legal(cmd) { return !E().check(G(), cmd); }

  // ── avvio delle modalità ──
  function start(mode) { UI.st.mode = mode; UI.refresh(); }
  function cancel() { UI.st.mode = null; UI.refresh(); }
  function startAction(i, n) {
    var a = G().res.open.def.actions[i];
    if (!a.target && a.kind !== 'cone') { UI.send({ type: 'USE_ACTION', action: i, pay: payOpt() }); return; }
    start({ kind: 'action', i: i, step: a.kind === 'cone' ? 'cone' : 'target', path: [], n: n || 1 }); // n: impulsi in una volta (voce 11)
  }

  // Bersagli validi per la modalità corrente
  function targets() {
    var m = UI.st.mode, g = G();
    if (!m) return [];
    if (m.kind === 'ranged') return enemies().filter(function (e) { return legal({ type: 'MANEUVER', kind: 'ranged', target: e.id }); });
    if (m.kind === 'action' && m.step === 'target') {
      var a = act(); if (!a) return [];
      return enemies().filter(function (e) {
        var c = { type: 'USE_ACTION', action: m.i, target: e.id, pay: payOpt(), x: 1 };
        if (a.kind === 'distort') { var n = g.grid.neighbors(e.pos).filter(function (x) { return S().isFree(g, x); })[0]; if (!n) return false; c.path = [n]; }
        if (a.kind === 'shove') return legal(Object.assign({}, c, { n: 1 })) || legal(Object.assign({}, c, { n: 0, impact: 1 })); // REGOLA voce 40
        return legal(c);
      });
    }
    return [];
  }
  function pushCells() {
    var m = UI.st.mode; if (!m || m.step !== 'push') return [];
    return E().combat.pushOptions(G(), G().player.pos, S().unitById(G(), m.target));
  }
  // Celle-muro della spinta: fuori griglia, quindi non cliccabili sulla scena; l'interfaccia le offre come pulsanti nella barra del modo (BUG-1)
  function wallButtons() {
    var g = G(), m = UI.st.mode; if (!g || !m || m.step !== 'push') return [];
    var t = S().unitById(g, m.target), sc = TLN.render.scene, t0 = sc.cellToScreen(t.pos, 0);
    var walls = pushCells().filter(function (o) { return o.status === 'wall'; });
    return walls.map(function (o) {
      var s = sc.cellToScreen(o.cell, 0), a = Math.atan2(s.y - t0.y, s.x - t0.x) * 180 / Math.PI;
      var arrow = ['→', '↘', '↙', '←', '↖', '↗'][((Math.round(a / 60) % 6) + 6) % 6];
      return { cell: o.cell, label: 'Collisione col muro' + (walls.length > 1 ? ' ' + arrow : '') };
    });
  }
  function coneDirFor(cell) {
    var g = G(), best = -1;
    for (var d = 0; d < 6; d++) if (g.grid.cone(g.player.pos, d, 3).some(function (c) { return c[0] === cell[0] && c[1] === cell[1]; })) {
      if (best < 0 || g.grid.distance(cell, g.grid.step(g.player.pos, d)) < g.grid.distance(cell, g.grid.step(g.player.pos, best))) best = d;
    }
    return best;
  }
  function chargeLines() {
    var m = UI.st.mode, g = G(), out = [];
    var a = E().freeCards.seqDie(g, m.dice[0]), b = E().freeCards.seqDie(g, m.dice[1]);
    var sum = E().dice.impulses(a) + E().dice.impulses(b);
    for (var d = 0; d < 6; d++) E().freeCards.chargeLine(g, d, sum).forEach(function (c, i) { out.push({ cell: c, dir: d, dist: i + 1 }); });
    return out;
  }

  // REGOLA voce 18 — la casella (in griglia) contro cui il nemico sbatterebbe dopo il percorso, se è un ostacolo
  function impactCell(m) {
    var g = G(), t = S().unitById(g, m.target); if (!m.path.length) return null;
    var last = m.path[m.path.length - 1], before = m.path.length > 1 ? m.path[m.path.length - 2] : t.pos;
    var nx = g.grid.step(last, g.grid.dirBetween(before, last));
    if (nx[0] === t.pos[0] && nx[1] === t.pos[1]) return null;
    return E().combat.obstacleAt(g, nx) ? nx : null;
  }
  function obstacleName(g, cell) {
    var ob = E().combat.obstacleAt(g, cell); if (!ob) return '';
    return ob.kind === 'wall' ? 'il muro' : ob.kind === 'unit' ? u.unitName(ob.unit.id) : TLN.data.terrain[ob.ter.type].name;
  }
  // REGOLA voce 40 — linea di spinta del bersaglio con tutti gli impulsi disponibili (per l'anteprima e le scelte)
  function shoveInfo(targetId) {
    var g = G(), t = S().unitById(g, targetId), pool = g.res.pool[UI.st.payFire ? 'fuoco' : 'forza'];
    return { t: t, pool: pool, line: E().combat.pushLine(g, g.player.pos, t, pool) };
  }
  function pickShove() {
    var m = UI.st.mode, g = G(), si = shoveInfo(m.target), t = si.t, pool = si.pool, cells = si.line.cells.length;
    var blockedNow = !!E().combat.pushLine(g, g.player.pos, t, 0).obstacle;
    var send = function (n, imp) { UI.send({ type: 'USE_ACTION', action: m.i, target: m.target, n: n, impact: imp, pay: payOpt() }); };
    var impactStep = function (n) {
      var ln = E().combat.pushLine(g, g.player.pos, t, n), left = pool - n;
      if (!ln.obstacle || left < 1) { send(n, 0); return; }
      var against = obstacleName(g, ln.next), opts = [];
      for (var k = (n === 0 ? 1 : 0); k <= left; k++) (function (k) {
        opts.push({ label: k === 0 ? 'Nessun impatto' : 'Impatto ' + k + ' ' + (k === 1 ? 'punto' : 'punti') + ': ' + k + (k === 1 ? ' danno' : ' danni') + ' a ' + u.unitName(t.id) + ' e a ' + against, cls: k ? 'main' : '', fn: function () { send(n, k); } });
      })(k);
      opts.push({ label: 'Annulla', cls: 'ghost', fn: cancel });
      UI.choose('Diniego Sismico: ' + u.unitName(t.id) + ' sbatte contro ' + against + '. Quanti ✊ spendi nell\'impatto? (restano ' + left + ')', opts);
    };
    if (blockedNow && cells === 0) { impactStep(0); return; }
    var opts = [];
    for (var n = blockedNow ? 0 : 1; n <= cells; n++) (function (n) {
      opts.push({ label: n === 0 ? 'Non spingere (solo impatto)' : 'Spingi di ' + n + ' ' + (n === 1 ? 'casella' : 'caselle'), cls: 'main', fn: function () { impactStep(n); } });
    })(n);
    opts.push({ label: 'Annulla', cls: 'ghost', fn: cancel });
    UI.choose('Diniego Sismico: di quante caselle spingi ' + u.unitName(t.id) + '? (' + pool + ' ✊ disponibili, linea retta lontano da te)', opts);
  }

  // ── evidenziazioni sulla griglia ──
  function highlights() {
    var g = G(), m = UI.st.mode, list = [], labels = [];
    if (!g) return { list: list, labels: labels };
    if (g.phase === 'RISOLUZIONE' && !m) {
      var reach = E().resolution.reachable(g);
      Object.keys(reach).forEach(function (k) { var r = reach[k]; list.push({ cell: r.cell, kind: r.trap ? 'danger' : 'reach' }); labels.push({ cell: r.cell, text: (r.pm ? r.pm : '') + (r.jump ? '⤴' + r.jump : ''), cls: 'cost' }); });
    }
    targets().forEach(function (e) { list.push({ cell: e.pos, kind: 'target' }); });
    pushCells().forEach(function (o) {
      if (o.status !== 'wall') list.push({ cell: o.cell, kind: 'push' });
      labels.push({ cell: o.cell, text: o.status === 'free' ? 'spingi' : 'Collisione', cls: o.status === 'free' ? 'push' : 'coll' });
    });
    if (m && m.step === 'cone' && m.dir != null) G().grid.cone(g.player.pos, m.dir, 3).forEach(function (c) { list.push({ cell: c, kind: 'cone' }); });
    if (m && m.step === 'shove') { // REGOLA voce 40 — anteprima della linea di spinta (numerata) e dell'ostacolo
      var sl = shoveInfo(m.target);
      sl.line.cells.forEach(function (c, i) { list.push({ cell: c, kind: 'path' }); labels.push({ cell: c, text: String(i + 1), cls: 'cost' }); });
      if (sl.line.obstacle && sl.line.next && g.grid.inGrid(sl.line.next)) { list.push({ cell: sl.line.next, kind: 'danger' }); labels.push({ cell: sl.line.next, text: 'ostacolo', cls: 'coll' }); }
    }
    if (m && m.step === 'path') {
      var ic = impactCell(m); // REGOLA voce 18
      if (m.path.length && ic) { list.push({ cell: ic, kind: 'danger' }); labels.push({ cell: ic, text: 'impatto', cls: 'coll' }); }
      m.path.forEach(function (c, i) { list.push({ cell: c, kind: 'path' }); labels.push({ cell: c, text: String(i + 1), cls: 'cost' }); });
      if (m.path.length < g.res.pool.presagio) pathNext().forEach(function (c) { list.push({ cell: c, kind: 'reach' }); });
    }
    if (m && m.kind === 'free' && m.step === 'dir') chargeLines().forEach(function (l) { list.push({ cell: l.cell, kind: 'reach' }); labels.push({ cell: l.cell, text: String(l.dist), cls: 'cost' }); });
    var se = UI.st.selectedEnemy && S().unitById(g, UI.st.selectedEnemy);
    if (se && se.alive) list.push({ cell: se.pos, kind: 'select' });   // la scheda aperta evidenzia la casella del nemico
    var pv = UI.sequence.previewInfo();
    if (pv && pv.members) {
      pv.members.forEach(function (m) {
        if (m.pv.stunned) { list.push({ cell: m.enemy.pos, kind: 'select' }); return; }
        list.push({ cell: m.enemy.pos, kind: 'select' });
        m.pv.path.forEach(function (c) { list.push({ cell: c, kind: 'path' }); });
        if (m.pv.reach && (m.pv.dmg || m.pv.ptLoss || m.pv.steal)) list.push({ cell: g.player.pos, kind: 'danger' });
      });
    }
    return { list: list, labels: labels };
  }
  function pathNext() {
    var m = UI.st.mode, g = G(), t = S().unitById(g, m.target), end = m.path.length ? m.path[m.path.length - 1] : t.pos;
    return g.grid.neighbors(end).filter(function (c) {
      var o = S().unitAt(g, c);
      return !S().blocking(g, c) && (!o || o === t) && !(c[0] === t.pos[0] && c[1] === t.pos[1]) && !m.path.some(function (x) { return x[0] === c[0] && x[1] === c[1]; });
    });
  }

  // ── clic su casella / unità / dado ──
  function onCell(c) {
    var g = G(), m = UI.st.mode; if (!g || UI.st.busy) return;
    var unit = S().unitAt(g, c);
    if (!m) {
      // scheda del nemico: clic o tocco breve la aprono e la chiudono (punto 9)
      if (unit && unit.kind === 'enemy') { UI.enemySheet.toggle(unit.id); return; }
      if (UI.st.selectedEnemy) {
        UI.st.selectedEnemy = null; UI.refresh();
        if (UI.st.touch) return;   // sul telefono il tocco altrove chiude soltanto, senza muovere
      }
      if (g.phase === 'RISOLUZIONE' && E().resolution.reachable(g)[key(c)]) {
        if (E().cardFx.needsChoice(g)) { UI.cards.askReward(); return; }
        UI.send({ type: 'MOVE', to: c });
      }
      return;
    }
    if (unit && unit.kind === 'enemy' && (m.kind === 'ranged' || m.step === 'target')) { onUnit(unit.id); return; }
    if (m.step === 'push') {
      var o = pushCells().filter(function (x) { return x.cell[0] === c[0] && x.cell[1] === c[1]; })[0];
      if (o) UI.send({ type: 'USE_ACTION', action: m.i, target: m.target, push: c, pay: payOpt() });
      return;
    }
    if (m.step === 'cone') {
      var d = coneDirFor(c); if (d < 0) return;
      if (m.dir === d || !UI.st.touch) UI.send({ type: 'USE_ACTION', action: m.i, dir: d }); else { m.dir = d; UI.refresh(); }
      return;
    }
    if (m.step === 'path') {
      if (!pathNext().some(function (x) { return x[0] === c[0] && x[1] === c[1]; })) return;
      if (m.path.length >= g.res.pool.presagio) return;
      m.path.push(c); UI.refresh();
      return;
    }
    if (m.kind === 'free' && m.step === 'dir') {
      var l = chargeLines().filter(function (x) { return x.cell[0] === c[0] && x.cell[1] === c[1]; })[0]; if (!l) return;
      var end = l.cell, adj = enemies().filter(function (e) { return g.grid.distance(e.pos, end) === 1; });
      var send = function (t) { UI.send({ type: 'FREE_CARD', card: m.card, dice: m.dice, dir: l.dir, dist: l.dist, target: t }); };
      if (adj.length > 1) UI.choose('Chi colpisci alla fine della Carica?', adj.map(function (e) { return { label: u.unitName(e.id), fn: function () { send(e.id); } }; }));
      else send(adj[0] ? adj[0].id : undefined);
    }
  }
  function onUnit(id) {
    var m = UI.st.mode, g = G();
    if (!m) { UI.enemySheet.toggle(id); return; }
    if (!targets().some(function (e) { return e.id === id; })) return;
    if (m.kind === 'ranged') { UI.send({ type: 'MANEUVER', kind: 'ranged', target: id }); return; }
    var a = act();
    if (a.kind === 'shove') { m.target = id; m.step = 'shove'; UI.refresh(); pickShove(); return; }
    if (a.push) { m.target = id; m.step = 'push'; UI.refresh(); return; }
    if (a.kind === 'distort') { m.target = id; m.step = 'path'; m.path = []; UI.refresh(); return; }
    if (a.kind === 'direct') {
      var n = g.res.pool.presagio, opts = [];
      for (var x = 1; x <= n; x++) (function (x) { opts.push({ label: x + ' 🔮 + ' + x + ' PT → ' + x + ' Danni', fn: function () { UI.confirmPT(x, function () { UI.send({ type: 'USE_ACTION', action: m.i, target: id, x: x }); }); } }); })(x);
      opts.push({ label: 'Annulla', cls: 'ghost', fn: cancel });
      UI.choose('Profondità Mente su ' + u.unitName(id), opts);
      return;
    }
    // REGOLA voce 11 — ×N: N comandi di fila sullo stesso nemico
    if (m.n > 1) {
      var many = []; for (var q = 0; q < m.n; q++) many.push({ type: 'USE_ACTION', action: m.i, target: id, pay: payOpt() });
      UI.multi.sendMany(many); return;
    }
    UI.send({ type: 'USE_ACTION', action: m.i, target: id, pay: payOpt() });
  }
  // REGOLA voce 18 — dopo il percorso: se il nemico finisce contro un ostacolo e restano 🔮, scegli i punti d'impatto
  function confirmPath() {
    var m = UI.st.mode; if (!m || !m.path.length) return;
    var send = function (imp) { UI.confirmPT(1, function () { UI.send({ type: 'USE_ACTION', action: m.i, target: m.target, path: m.path, impact: imp }); }); };
    var ic = impactCell(m), left = G().res.pool.presagio - m.path.length;
    if (!ic || left < 1) { send(0); return; }
    var against = obstacleName(G(), ic), tn = u.unitName(m.target), opts = [];
    // REGOLA voce 18 (17/12) — il danno dell'impatto è pari ai 🔮 rimasti: o nessun impatto, o tutti
    opts.push({ label: 'Nessun impatto', fn: function () { send(0); } });
    opts.push({ label: 'Impatto: tutti i ' + left + ' 🔮 rimasti → ' + left + (left === 1 ? ' danno' : ' danni') + ' a ' + tn + ' e a ' + against, cls: 'main', fn: function () { send(left); } });
    opts.push({ label: 'Annulla', cls: 'ghost', fn: cancel });
    UI.choose('Distorsione: ' + tn + ' finisce contro ' + against + '. Spendi i ' + left + ' 🔮 rimasti nell\'impatto?', opts);
  }

  function wantsDie(d) {
    var m = UI.st.mode; if (!m || m.kind !== 'free' || d.owner !== 'P' || d.state !== 'pending') return false;
    if (m.free === 'infuse') return d.kind !== 'terrore';
    if (m.free === 'fate') return true;
    if (m.free === 'charge') {
      if (m.step === 'dir') return false;
      var pairs = E().freeCards.chargePairs(G());
      if (!m.first) return pairs.some(function (p) { return p[0] === d.uid || p[1] === d.uid; });
      return pairs.some(function (p) { return (p[0] === m.first && p[1] === d.uid) || (p[1] === m.first && p[0] === d.uid); });
    }
    return false;
  }
  function onDie(d) {
    var m = UI.st.mode;
    if (m.free === 'infuse') { UI.send({ type: 'FREE_CARD', card: m.card, die: d.uid }); return; }
    if (m.free === 'fate') {
      var faces = TLN.data.dice.types[d.infused ? d.baseKind : d.kind].faces.filter(function (f, i, a) { return a.indexOf(f) === i; });
      UI.choose('Manipolazione Destino (1 PT): faccia per ' + u.dieText(d), faces.map(function (f) {
        return { label: String(f), fn: function () { UI.confirmPT(1, function () { UI.send({ type: 'FREE_CARD', card: m.card, die: d.uid, face: f }); }); } };
      }).concat([{ label: 'Annulla', cls: 'ghost', fn: cancel }]));
      return;
    }
    if (m.free === 'charge') {
      if (!m.first) { m.first = d.uid; UI.refresh(); return; }
      var idx = function (uid) { return G().seq.map(function (x) { return x.uid; }).indexOf(uid); };
      m.dice = idx(m.first) < idx(d.uid) ? [m.first, d.uid] : [d.uid, m.first];
      m.step = 'dir'; UI.refresh();
    }
  }

  function instructions() {
    var m = UI.st.mode; if (!m) return null;
    if (m.kind === 'ranged') return 'Colpo a Distanza: scegli un nemico entro 3 caselle.';
    if (m.kind === 'ecoRotate') return 'Scegli la carta in Plancia da ruotare.';
    if (m.kind === 'free') {
      if (m.free === 'infuse') return 'Infusione Elementale: tocca un tuo dado non-Terrore non risolto.';
      if (m.free === 'fate') return 'Manipolazione Destino: tocca un tuo dado non risolto.';
      if (m.step === 'dir') return 'Carica Furiosa: tocca la casella d\'arrivo su una delle sei linee.';
      return m.first ? 'Carica Furiosa: tocca il secondo dado, adiacente al primo.' : 'Carica Furiosa: tocca due tuoi dadi adiacenti nella Sequenza.';
    }
    if (m.step === 'shove') return 'Diniego Sismico: scegli quante caselle spingere e quanti ✊ spendere nell\'impatto.';
    if (m.step === 'push') return 'Scegli dove spingere (Collisione se occupata o muro).';
    if (m.step === 'cone') return UI.st.touch ? 'Tocca una casella per orientare il cono, tocca di nuovo per confermare.' : 'Muovi il puntatore per orientare il cono, clic per confermare.';
    if (m.step === 'path') return 'Distorsione: traccia il percorso, una casella alla volta (' + m.path.length + '/' + G().res.pool.presagio + '). Se finisce contro un ostacolo, potrai spendere i 🔮 rimasti nell\'impatto.';
    return 'Scegli il bersaglio.';
  }
  function onHover(c) {
    var m = UI.st.mode;
    if (m && m.step === 'cone' && c) { var d = coneDirFor(c); if (d >= 0 && d !== m.dir) { m.dir = d; UI.refreshGrid(); } }
  }

  UI.targeting = { start: start, cancel: cancel, startAction: startAction, highlights: highlights, onCell: onCell, onUnit: onUnit, wallButtons: wallButtons,
    wantsDie: wantsDie, onDie: onDie, instructions: instructions, onHover: onHover, confirmPath: confirmPath, targets: targets };
})(typeof window !== 'undefined' ? window : globalThis);
