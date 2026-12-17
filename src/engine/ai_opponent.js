// THE LONG NIGHT — movimento e azioni dei nemici (BRIEF 5.4, 6.9)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var E = TLN.engine = TLN.engine || {};
  var S = E.state, C = E.combat, hex = E.hex;

  function first(arr) { return arr[0]; }
  function enemyDef(e) { return TLN.data.enemies[e.type]; }

  var TRAP_DMG = function () { return TLN.data.terrain.trap.onEnter.direct; };
  function anyTrap(G) { return Object.keys(G.terrain).some(function (k) { return G.terrain[k].type === 'trap'; }); }
  function crossesTrap(G, path) { return path.some(function (c) { return S.hasTrap(G, c); }); }

  // REGOLA voce 26 — i nemici evitano le trappole, tranne quando attraversarle permette loro di attaccare in questa
  // attivazione; se la trappola li ucciderebbe (HP ≤ danno: Danni Diretti, gli Scudi non contano) la evitano sempre. Vale per i percorsi dell'IA.
  function planApproach(G, e, choose) {
    if (!anyTrap(G)) return planApproachRaw(G, e, choose, false);
    var def = enemyDef(e), range = def.range || 1;
    var reaches = function (path) { return !!path && G.grid.distance(path.length ? path[path.length - 1] : e.pos, G.player.pos) <= range; };
    var safe = planApproachRaw(G, e, choose, true);
    if (reaches(safe)) return safe;
    var deadly = e.hp <= TRAP_DMG(); // correzione 17/12: la trappola fa Danni Diretti, gli Scudi non contano
    var direct = planApproachRaw(G, e, choose, false);
    if (direct && crossesTrap(G, direct) && reaches(direct) && !deadly) return direct;
    if (safe) return safe;
    if (!direct) return null;
    var cut = [];
    for (var i = 0; i < direct.length && !S.hasTrap(G, direct[i]); i++) cut.push(direct[i]);
    return cut; // nessuna via senza trappole: si ferma davanti alla prima
  }

  // BRIEF 6.9 — percorso più breve verso una casella valida; parità risolte con choose (rng o primo)
  function planApproachRaw(G, e, choose, avoidTraps) {
    var def = enemyDef(e), p = G.player.pos, range = def.range || 1;
    if (G.grid.distance(e.pos, p) <= range) return [];
    // REGOLA voce 41 — percorso di costo minimo: il terreno accidentato costa 2 (come per il giocatore); senza macerie equivale al percorso più breve
    var dist = {}, start = hex.key(e.pos), queue = [{ c: e.pos, d: 0 }], found = [];
    dist[start] = 0;
    while (queue.length) {
      var bi = 0;
      for (var qi = 1; qi < queue.length; qi++) if (queue[qi].d < queue[bi].d) bi = qi;
      var item = queue.splice(bi, 1)[0], cur = item.c;
      if (item.d > dist[hex.key(cur)]) continue;
      G.grid.neighbors(cur).forEach(function (n) {
        var k = hex.key(n);
        if (!S.isFree(G, n) || (avoidTraps && S.hasTrap(G, n))) return;
        var nd = item.d + S.enterCost(G, n);
        if (dist[k] != null && dist[k] <= nd) return;
        if (dist[k] == null) found.push(n);
        dist[k] = nd;
        queue.push({ c: n, d: nd });
      });
    }
    var gd = Infinity, goals = [];
    found.forEach(function (n) { if (G.grid.distance(n, p) <= range) gd = Math.min(gd, dist[hex.key(n)]); });
    found.forEach(function (n) { if (G.grid.distance(n, p) <= range && dist[hex.key(n)] === gd) goals.push(n); });
    if (!goals.length) return null; // nessun percorso: non si muove
    var path = [choose(goals)];
    while (dist[hex.key(path[0])] > S.enterCost(G, path[0])) {
      var d = dist[hex.key(path[0])], ec = S.enterCost(G, path[0]);
      var prev = G.grid.neighbors(path[0]).filter(function (n) { var dn = dist[hex.key(n)]; return dn != null && dn === d - ec && (hex.key(n) === start || S.isFree(G, n)); });
      path.unshift(choose(prev));
    }
    var out = [], spent = 0;
    for (var pi = 0; pi < path.length; pi++) { spent += S.enterCost(G, path[pi]); if (spent > def.mov) break; out.push(path[pi]); }
    return out;
  }

  // BRIEF 6.9 — "si allontana di N": ogni passo su una casella libera che aumenta la distanza
  function planRetreat(G, e, n, choose, fly) {
    var p = G.player.pos, pos = e.pos, path = [];
    for (var i = 0; i < n; i++) {
      var d0 = G.grid.distance(pos, p), best = -1, cands = [];
      G.grid.neighbors(pos).forEach(function (c) {
        if (!S.isFree(G, c) || path.some(function (x) { return hex.same(x, c); })) return;
        if (S.hasTrap(G, c)) return; // REGOLA voce 26: nel ritirarsi non attaccano, quindi evitano le trappole
        var d = G.grid.distance(c, p);
        if (d <= d0) return;
        if (d > best) { best = d; cands = [c]; } else if (d === best) cands.push(c);
      });
      if (!cands.length) break;
      pos = choose(cands); path.push(pos);
    }
    return path;
  }

  // BRIEF 5.4 — Volo: casella libera entro mov, la più vicina tra quelle adiacenti al giocatore
  function planFly(G, e, choose) {
    var def = enemyDef(e), p = G.player.pos;
    if (G.grid.distance(e.pos, p) === 1) return null;
    var cands = G.grid.allCells().filter(function (c) {
      return S.isFree(G, c) && !S.hasTrap(G, c) && G.grid.distance(e.pos, c) <= def.mov;
    });
    var adj = cands.filter(function (c) { return G.grid.distance(c, p) === 1; });
    var pool, best = Infinity;
    if (adj.length) {
      adj.forEach(function (c) { best = Math.min(best, G.grid.distance(e.pos, c)); });
      pool = adj.filter(function (c) { return G.grid.distance(e.pos, c) === best; });
    } else {
      var d0 = G.grid.distance(e.pos, p);
      cands.forEach(function (c) { best = Math.min(best, G.grid.distance(c, p)); });
      if (best >= d0) return null;
      pool = cands.filter(function (c) { return G.grid.distance(c, p) === best; });
    }
    return pool.length ? choose(pool) : null;
  }

  function otherZombiesAdjacent(G, e, at) {
    return S.aliveEnemies(G).filter(function (z) {
      return z !== e && z.type === 'zombie' && G.grid.distance(z.pos, G.player.pos) === 1;
    }).length;
  }
  function otherAlive(G, e) {
    return S.aliveEnemies(G).filter(function (z) { return z !== e && z.type === e.type; }).length;
  }

  // Anteprima per l'interfaccia (BRIEF 7): percorso previsto e danno che farebbe adesso. Non modifica nulla.
  function preview(G, e, actionId) {
    var def = enemyDef(e), act = def.actions[actionId], out = { action: actionId, name: act.name, path: [], end: e.pos, reach: false };
    if (act.move === 'approach') out.path = planApproach(G, e, first) || [];
    else if (act.move === 'fly') { var f = planFly(G, e, first); out.path = f ? [f] : []; out.flight = true; }
    else if (act.retreat) out.path = planRetreat(G, e, act.retreat, first, !!def.fly);
    if (out.path.length) out.end = out.path[out.path.length - 1];
    var d = G.grid.distance(out.end, G.player.pos);
    out.reach = d <= (def.range || 1);
    if (act.ptLoss) out.ptLoss = out.reach ? act.ptLoss + (act.choirBonus ? act.choirBonus * otherAlive(G, e) : 0) : 0;
    var raw = 0;
    if (out.reach && act.dmg != null) {
      raw = act.dmg + (act.hordeBonus ? act.hordeBonus * otherZombiesAdjacent(G, e) : 0);
      if (act.stealLight) { out.steal = G.player.luce > 0 ? act.stealLight : 0; if (!G.player.luce) raw = act.dmgNoLight; }
    }
    if (raw) { var dc = C.damageCalc(G.player, raw, {}); out.raw = raw; out.dmg = dc.hpLoss; out.absorbed = dc.absorbed; }
    if (act.seal) out.seal = G.plancia.std.length < TLN.data.equipment.standardSpots ? 'sigillo' : 'luce';
    if (act.shield) out.shield = act.shield;
    if (act.push && out.reach) out.push = true;
    return out;
  }

  // REGOLA voce 9 — anteprima del dado di tipo: i nemici vivi del tipo in ordine di schieramento. Ognuno è calcolato
  // dopo aver spostato (solo qui, poi si ripristina) i precedenti dove andranno, così occupazione e bonus Orda sono giusti.
  function previewGroup(G, type, actionId) {
    var list = E.dice.members(G, type), out = [], moved = [], p = G.player;
    var save = { shield: p.status.shield.slice(), hp: p.hp };
    try {
      list.forEach(function (e) {
        if (S.statusCount(e, 'stun') > 0) { out.push({ enemy: e.id, stunned: true }); return; }
        var pv = preview(G, e, actionId);
        pv.enemy = e.id;
        out.push(pv);
        moved.push({ e: e, pos: e.pos });
        e.pos = pv.end.slice();
        if (pv.absorbed) S.consumeStatus(p, 'shield', pv.absorbed); // colpi precedenti: Scudi e HP residui
        if (pv.dmg) p.hp = Math.max(0, p.hp - pv.dmg);
      });
    } finally {
      moved.forEach(function (m) { m.e.pos = m.pos; });
      p.status.shield = save.shield; p.hp = save.hp;
    }
    return out;
  }

  // BRIEF 6.4 — il nemico legato al dado esegue la sua azione
  function act(G, e, die) {
    G.counterQueue = []; // REGOLA voce 25: il Contrattacco si applica a fine azione
    try { actInner(G, e, die); } finally { C.flushCounter(G); }
  }
  function actInner(G, e, die) {
    var def = enemyDef(e), a = def.actions[die.actionId], p = G.player, pick = G.rng.pick;
    G.bus.emit('AI_ACTION', { enemy: e.id, type: e.type, action: die.actionId, name: a.name, value: die.value });
    if (a.move === 'approach') {
      var forced = G.script && G.script.forcedPaths && G.script.forcedPaths[G.turn + ':' + e.id];
      // Il percorso fissato dallo script vale solo se è ancora percorribile
      var okForced = forced && forced.every(function (c, i) {
        return S.isFree(G, c) && G.grid.distance(i ? forced[i - 1] : e.pos, c) === 1;
      });
      var path = okForced ? forced.map(function (c) { return c.slice(); }) : planApproach(G, e, pick);
      if (path && path.length) C.moveAlong(G, e, path, 'walk');
    } else if (a.move === 'fly') {
      var dest = planFly(G, e, pick);
      if (dest) C.enterCell(G, e, dest, 'fly');
    }
    if (!e.alive || G.over) return;
    if (a.retreat) C.moveAlong(G, e, planRetreat(G, e, a.retreat, pick, !!def.fly), def.fly ? 'fly' : 'walk');
    if (!e.alive || G.over) return;
    if (a.shield) S.addStatus(G, e, 'shield', a.shield, a.name);
    var reach = G.grid.distance(e.pos, p.pos) <= (def.range || 1);
    if (a.ptLoss && reach) {
      var loss = a.ptLoss + (a.choirBonus ? a.choirBonus * otherAlive(G, e) : 0);
      G.bus.emit(a.choirBonus ? 'CHOIR' : 'WHISPER', { enemy: e.id, loss: loss });
      S.changeRes(G, 'pt', -loss, a.name); // non è danno (BRIEF 5.4)
    }
    if (a.stealLight != null && reach) {
      var dmg = a.dmg;
      if (p.luce > 0) { S.changeRes(G, 'luce', -a.stealLight, a.name); G.bus.emit('LIGHT_STOLEN', { enemy: e.id }); }
      else dmg = a.dmgNoLight;
      if (dmg && !G.over) C.damage(G, p, dmg, { source: e, attack: true, cause: a.name });
    } else if (a.dmg && reach) {
      var raw = a.dmg + (a.hordeBonus ? a.hordeBonus * otherZombiesAdjacent(G, e) : 0);
      var r = C.damage(G, p, raw, { source: e, attack: true, cause: a.name });
      if (a.lifesteal && r.hpLoss && e.alive) C.heal(G, e, r.hpLoss, a.name);
      if (a.push && p.alive && !G.over) {
        var cell = C.pushStraight(G, e.pos, p);
        if (cell) C.push(G, e, p, cell);
      }
    }
    if (a.seal) {
      if (E.cards.addSeal(G)) G.bus.emit('SEAL', { enemy: e.id });
      else if (p.luce > 0) S.changeRes(G, 'luce', -1, a.name);
    }
  }

  // BRIEF 5.4 — Corazza: nel Lancio, Scudi (Turno Attuale) fino ad arrivare al valore di Corazza
  function applyArmor(G) {
    S.aliveEnemies(G).forEach(function (e) {
      var armor = enemyDef(e).armor;
      if (!armor) return;
      var have = S.statusCount(e, 'shield');
      if (have < armor) S.addStatus(G, e, 'shield', armor - have, 'Corazza');
    });
  }

  E.ai = { planApproach: planApproach, planRetreat: planRetreat, planFly: planFly, preview: preview, previewGroup: previewGroup, act: act, applyArmor: applyArmor };
})(typeof window !== 'undefined' ? window : globalThis);
