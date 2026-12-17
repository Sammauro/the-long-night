// THE LONG NIGHT — danni, stati, spinte, trappole (BRIEF 6.6, 6.8, 5.5; decisioni D7, D8)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var E = TLN.engine = TLN.engine || {};
  var S = E.state, hex = E.hex;

  // BRIEF 6.6 — calcolo puro (non modifica nulla): Vulnerabilità → Scudi → HP
  function damageCalc(u, amount, o) {
    o = o || {};
    if (o.direct) return { final: amount, absorbed: 0, hpLoss: Math.min(amount, Math.max(0, u.hp)), mult: 1 };
    var marks = S.statusCount(u, o.dtype === 'fire' ? 'vulnFire' : 'vuln');
    var mult = Math.pow(2, marks);
    var final = amount * mult;
    var absorbed = Math.min(S.statusCount(u, 'shield'), final);
    var rest = final - absorbed;
    return { final: final, absorbed: absorbed, hpLoss: Math.min(rest, Math.max(0, u.hp)), mult: mult };
  }

  // BRIEF 6.6 — applica un danno. o: { dtype: 'normal'|'fire', direct, source (unità), attack, cause }
  function damage(G, u, amount, o) {
    o = o || {};
    if (!u.alive || G.over || amount <= 0) return { final: 0, absorbed: 0, hpLoss: 0 };
    var c = damageCalc(u, amount, o);
    if (c.absorbed) S.consumeStatus(u, 'shield', c.absorbed);
    G.bus.emit('DAMAGE', {
      target: u.id, source: o.source ? o.source.id : null, amount: amount, final: c.final,
      absorbed: c.absorbed, hpLoss: c.hpLoss, dtype: o.dtype || 'normal', direct: !!o.direct, cause: o.cause || null
    });
    if (c.absorbed && u.kind === 'enemy' && TLN.data.enemies[u.type].armor) {
      G.bus.emit('ARMOR_ABSORB', { unit: u.id, absorbed: c.absorbed });
    }
    if (u.kind === 'player') {
      if (c.hpLoss) S.changeRes(G, 'hp', -c.hpLoss, o.cause || 'danno');
      else S.checkOutcome(G);
      // Contrattacco: per ogni segnalino, la fonte subisce lo stesso danno (normale)
      // REGOLA voce 25 — durante l'azione di un nemico il Contrattacco è rinviato alla fine dell'azione (dopo movimenti e spinte)
      // e vale solo se quel nemico è ancora adiacente al giocatore (flushCounter, chiamato da ai_opponent.act).
      if (o.attack && o.source && o.source.alive && c.hpLoss > 0 && !G.over) {
        if (G.counterQueue) G.counterQueue.push({ source: o.source, loss: c.hpLoss });
        else counterHit(G, u, o.source, c.hpLoss);
      }
    } else {
      u.hp -= c.hpLoss;
      if (u.hp <= 0) {
        u.hp = 0; u.alive = false;
        G.bus.emit('DIED', { unit: u.id, at: u.pos.slice(), cause: o.cause || null });
        if (E.dice && u.kind === 'enemy') E.dice.pruneGroup(G, u.type); // REGOLA voce 9
      }
      S.checkOutcome(G);
    }
    return c;
  }

  function counterHit(G, p, source, loss) {
    var n = S.statusCount(p, 'counter');
    for (var i = 0; i < n && source.alive && !G.over; i++) {
      damage(G, source, loss, { dtype: 'normal', source: p, cause: 'Contrattacco' });
    }
  }
  // REGOLA voce 25 — fine dell'azione del nemico: i Contrattacchi in coda scattano solo se la fonte è adiacente al giocatore
  function flushCounter(G) {
    var q = G.counterQueue; G.counterQueue = null;
    (q || []).forEach(function (h) {
      if (h.source.alive && !G.over && G.grid.distance(h.source.pos, G.player.pos) <= 1) counterHit(G, G.player, h.source, h.loss);
    });
  }

  function heal(G, u, n, cause) {
    if (!u.alive || n <= 0) return 0;
    var before = u.hp;
    if (u.kind === 'player') return S.changeRes(G, 'hp', n, cause);
    u.hp = Math.min(u.hpMax, u.hp + n);
    if (u.hp !== before) G.bus.emit('HEAL', { unit: u.id, amount: u.hp - before, cause: cause || null });
    return u.hp - before;
  }

  // BRIEF 5.5 — entrare in una casella. how: walk | push | distort | charge (attivano le trappole), fly | jump (no)
  function enterCell(G, u, c, how) {
    var from = u.pos;
    u.pos = c.slice();
    G.bus.emit('MOVE', { unit: u.id, from: from.slice(), to: c.slice(), how: how });
    var trig = how !== 'fly' && how !== 'jump' && S.hasTrap(G, c);
    if (trig) {
      delete G.terrain[hex.key(c)];
      G.bus.emit('TRAP', { unit: u.id, at: c.slice() });
      damage(G, u, TLN.data.terrain.trap.onEnter.direct, { direct: true, cause: 'Trappola' });
    }
    return trig;
  }
  function moveAlong(G, u, path, how) {
    var triggered = false;
    for (var i = 0; i < path.length; i++) {
      if (!u.alive || G.over) break;
      var how_i = typeof how === 'function' ? how(i) : how;
      if (enterCell(G, u, path[i], how_i)) triggered = true;
    }
    return triggered;
  }

  // BRIEF 6.8 — le tre caselle di allontanamento (anche fuori griglia: muro, D7)
  function pushOptions(G, srcPos, target) {
    var d0 = G.grid.distance(srcPos, target.pos);
    return G.grid.neighbors(target.pos, true).filter(function (n) {
      return G.grid.distance(srcPos, n) > d0;
    }).map(function (n) {
      var st = !G.grid.inGrid(n) ? 'wall' : (S.unitAt(G, n) || S.blocking(G, n)) ? 'occupied' : 'free';
      return { cell: n, status: st };
    });
  }
  // Spinta di un nemico: direzione opposta alla fonte, in linea retta
  function pushStraight(G, srcPos, target) {
    var d = G.grid.dirBetween(srcPos, target.pos);
    if (d < 0) return null;
    return G.grid.step(target.pos, d);
  }

  // REGOLA voce 41 — danno a Colonna/Braciere: a 0 PV l'ostacolo sparisce e la casella diventa libera
  function terrainDamage(G, ter, n, cause) {
    if (!ter || !ter.hp || n <= 0) return 0;
    var k = hex.key(ter.at), lost = Math.min(n, ter.hp);
    ter.hp -= lost;
    G.bus.emit('TERRAIN_DAMAGE', { type: ter.type, at: ter.at.slice(), amount: lost, hp: ter.hp, cause: cause || null });
    if (ter.hp <= 0) {
      G.terrain[k] = { type: 'rough', at: ter.at.slice() }; // REGOLA voce 41: restano le macerie (2 PM per entrarci)
      G.bus.emit('TERRAIN_DESTROYED', { type: ter.type, at: ter.at.slice(), cause: cause || null });
    }
    return lost;
  }

  // REGOLA voce 18/41 — cosa c'è nella casella cell che fermerebbe un'unità (null = libera: la trappola non ferma)
  function obstacleAt(G, cell) {
    if (!G.grid.inGrid(cell)) return { kind: 'wall' };
    var un = S.unitAt(G, cell);
    if (un) return { kind: 'unit', unit: un };
    var ter = S.terrainAt(G, cell);
    if (ter && TLN.data.terrain[ter.type].blocks) return { kind: 'terrain', ter: ter };
    return null;
  }

  // REGOLA voce 41 — Collisione di `points` punti di `target` contro la casella cell (BRIEF 6.8):
  // danno al bersaglio e a ciò contro cui sbatte (unità, Colonna, Braciere; il muro no). Il Braciere dà Vulnerabilità Fuoco.
  function collide(G, source, target, cell, points) {
    if (!target.alive || G.over || points < 1) return;
    var ob = obstacleAt(G, cell);
    if (!ob) return;
    var hitUnit = ob.kind === 'unit' ? ob.unit : null, ter = ob.kind === 'terrain' ? ob.ter : null;
    G.bus.emit('COLLISION', { target: target.id, against: hitUnit ? hitUnit.id : (ter ? ter.type : 'wall'), at: cell.slice(), points: points });
    damage(G, target, points, { dtype: 'normal', source: source, cause: 'Collisione' });
    if (hitUnit && hitUnit.alive && !G.over) damage(G, hitUnit, points, { dtype: 'normal', source: source, cause: 'Collisione' });
    if (ter) {
      var oc = TLN.data.terrain[ter.type].onCollision, tt = ter.type;
      terrainDamage(G, ter, points, 'Collisione');
      if (oc && target.alive && !G.over) S.addStatus(G, target, oc.status, oc.n, TLN.data.terrain[tt].name);
    }
  }

  // BRIEF 6.8 — Spingi 1 verso la casella cell (libera: entra; occupata o muro: Collisione di 1 punto)
  function push(G, source, target, cell) {
    if (!target.alive || G.over) return;
    var free = G.grid.inGrid(cell) && S.isFree(G, cell);
    G.bus.emit('PUSH', { source: source ? source.id : null, target: target.id, to: cell.slice(), collision: !free });
    if (free) { enterCell(G, target, cell, 'push'); return; }
    collide(G, source, target, cell, 1);
  }

  // REGOLA voce 40 — la linea di spinta lontano da `from`: caselle libere percorribili (max n) e l'ostacolo che le segue
  function pushLine(G, from, target, n) {
    var d = G.grid.dirBetween(from, target.pos), cells = [], at = target.pos.slice();
    if (d < 0) return { cells: cells, next: null, obstacle: null, dir: -1 };
    for (var i = 0; i < n; i++) {
      var nx = G.grid.step(at, d);
      if (obstacleAt(G, nx)) return { cells: cells, next: nx, obstacle: obstacleAt(G, nx), dir: d };
      cells.push(nx); at = nx;
    }
    var after = G.grid.step(at, d);
    return { cells: cells, next: after, obstacle: obstacleAt(G, after), dir: d, full: true };
  }
  // REGOLA voce 40 — Diniego Sismico: spinge `n` caselle in linea retta; poi `impact` punti di Collisione se c'è un ostacolo
  function shove(G, source, target, n, impact) {
    var ln = pushLine(G, source.pos, target, n);
    G.bus.emit('PUSH', { source: source.id, target: target.id, to: (ln.cells.length ? ln.cells[ln.cells.length - 1] : target.pos).slice(), collision: false, n: n });
    for (var i = 0; i < ln.cells.length && target.alive && !G.over; i++) enterCell(G, target, ln.cells[i], 'push');
    if (impact > 0 && target.alive && !G.over && ln.next && ln.obstacle) collide(G, source, target, ln.next, impact);
  }

  E.combat = { flushCounter: flushCounter,
    damageCalc: damageCalc, damage: damage, heal: heal, enterCell: enterCell, moveAlong: moveAlong,
    pushOptions: pushOptions, pushStraight: pushStraight, push: push, collide: collide, terrainDamage: terrainDamage,
    obstacleAt: obstacleAt, pushLine: pushLine, shove: shove
  };
})(typeof window !== 'undefined' ? window : globalThis);
