// M2 — casi mirati (BRIEF 11, M2)
var H = require('./helpers');

module.exports = function (TLN, check, section) {
  var E = TLN.engine, S = E.state;
  function ex(G, c) { var r = E.execute(G, c); if (!r.ok) console.log('    (rifiutato ' + c.type + ': ' + r.error + ')'); return r; }
  function hpOf(G, id) { return S.unitById(G, id).hp; }

  section('Collisione (voci 40, 41): colonna, bordo, unità, Braciere, trappola');
  var G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], terrain: [{ type: 'column', at: [4, 5] }], pool: { forza: 3 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  check(!!E.check(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 1 }), 'Diniego: spinta di 1 contro colonna adiacente rifiutata (bloccata)');
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 0, impact: 3 });
  check(hpOf(G, 'Z1') === 3 && G.ofType('COLLISION').length === 1 && G.terrain['4,5'].hp === 1, 'colonna: Z1 a ' + hpOf(G, 'Z1') + ' HP (3), colonna a ' + G.terrain['4,5'].hp + ' (1)');
  check(E.hex.same(S.unitById(G, 'Z1').pos, [3, 4]) && G.res.pool.forza === 0, 'colonna: il bersaglio resta dov\'è, 3 ✊ spesi');
  check(!G.ofType('DAMAGE').some(function (d) { return d.data.cause === 'Diniego Sismico'; }), 'Diniego: nessun danno gratis');

  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4], hp: 2 }], terrain: [{ type: 'column', at: [4, 5] }], pool: { forza: 4 } });
  G.terrain['4,5'].hp = 2;
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 0, impact: 2 });
  check(!S.unitById(G, 'Z1').alive && G.terrain['4,5'] && G.terrain['4,5'].type === 'rough' && G.ofType('TERRAIN_DESTROYED').length === 1 && S.isFree(G, [4, 5]), 'colonna a 0 PV: sparisce, resta terreno accidentato libero, evento TERRAIN_DESTROYED');

  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], pool: { forza: 3 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  var ln = E.combat.pushLine(G, G.player.pos, S.unitById(G, 'Z1'), 2);
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 2 });
  check(E.hex.same(S.unitById(G, 'Z1').pos, ln.cells[1]) && hpOf(G, 'Z1') === 6, 'Diniego: spinta di 2 caselle in linea retta, nessun danno');

  G = H.custom(TLN, { player: [2, 5], enemies: [{ type: 'zombie', at: [2, 6] }], pool: { forza: 3 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 0, impact: 2 });
  check(hpOf(G, 'Z1') === 4, 'bordo: Collisione contro il muro (nessun PV), Z1 a ' + hpOf(G, 'Z1'));

  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }, { type: 'zombie', at: [4, 5] }], pool: { forza: 2 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 0, impact: 2 });
  check(hpOf(G, 'Z1') === 4 && hpOf(G, 'Z2') === 4, 'unità: Z1 ' + hpOf(G, 'Z1') + ' (4), Z2 ' + hpOf(G, 'Z2') + ' (4)');

  G = H.custom(TLN, { player: [4, 3], enemies: [{ type: 'zombie', at: [4, 4] }], terrain: [{ type: 'brazier', at: [4, 5] }], pool: { forza: 1 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 0, impact: 1 });
  check(S.statusCount(S.unitById(G, 'Z1'), 'vulnFire') === 1 && G.terrain['4,5'].hp === 2, 'Collisione contro Braciere → Vulnerabilità Fuoco e Braciere a 2 PV');

  G = H.custom(TLN, { player: [4, 3], enemies: [{ type: 'zombie', at: [4, 4] }], terrain: [{ type: 'trap', at: [4, 5] }], pool: { forza: 1 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ds') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 1 });
  check(hpOf(G, 'Z1') === 3 && !S.hasTrap(G, [4, 5]), 'spinta su trappola: 3 Diretti, trappola rimossa (HP ' + hpOf(G, 'Z1') + ')');
  // Attacco Poderoso spinge ancora 1 e la Collisione colpisce anche la colonna
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], terrain: [{ type: 'column', at: [4, 5] }], pool: { forza: 1 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ap') });
  ex(G, { type: 'USE_ACTION', action: 1, target: 'Z1', push: [4, 5] });
  check(hpOf(G, 'Z1') === 5 && G.terrain['4,5'].hp === 3, 'Spingi 1 contro colonna: 1 danno a entrambi');

  section('Distorsione con Collisione (voce 18)');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [4, 3] }], terrain: [{ type: 'column', at: [4, 5] }], pool: { presagio: 4 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'di') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', path: [[4, 4]], impact: 2 });
  check(hpOf(G, 'Z1') === 4 && G.terrain['4,5'].hp === 2 && G.res.pool.presagio === 1 && E.hex.same(S.unitById(G, 'Z1').pos, [4, 4]),
    'Distorsione + impatto 2: Z1 a ' + hpOf(G, 'Z1') + ' (4), colonna a ' + (G.terrain['4,5'] && G.terrain['4,5'].hp) + ' (2), 🔮 rimasti ' + G.res.pool.presagio + ' (1)');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [4, 3] }], terrain: [{ type: 'column', at: [4, 5] }], pool: { presagio: 4 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'di') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', path: [[4, 4]] });
  check(hpOf(G, 'Z1') === 6 && G.terrain['4,5'].hp === 4, 'Distorsione senza impatto scelto: nessun danno');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [4, 4] }], pool: { presagio: 3 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'di') });
  var free1 = G.grid.neighbors(S.unitById(G, 'Z1').pos).filter(function (c) { return S.isFree(G, c); })[0];
  check(!!E.check(G, { type: 'USE_ACTION', action: 0, target: 'Z1', path: [free1], impact: 1 }), 'Distorsione: impatto rifiutato se la casella dopo il percorso è libera');

  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'sussurratore', at: [7, 2] }, { type: 'zombie', at: [8, 6] }], terrain: [{ type: 'trap', at: [5, 2] }], pool: { presagio: 3 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'di') });
  var pt0 = G.player.pt;
  ex(G, { type: 'USE_ACTION', action: 0, target: 'S1', path: [[6, 2], [5, 2]] });
  check(!S.unitById(G, 'S1').alive && G.player.pt === pt0 - 1 && G.res.pool.presagio === 1, 'Distorsione su trappola: Sussurratore ucciso, 2 🔮 + 1 PT');

  section('Vulnerabilità prima degli Scudi; Danno Diretto');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], pool: { forza: 1 } });
  var z = S.unitById(G, 'Z1');
  S.addStatus(G, z, 'vuln', 1); S.addStatus(G, z, 'shield', 1);
  E.combat.damage(G, z, 1, { source: G.player });
  check(z.hp === 5, 'Vuln ×2 poi Scudo: 1 → 2 − 1 = 1 agli HP (HP ' + z.hp + ')');
  S.addStatus(G, z, 'shield', 2);
  E.combat.damage(G, z, 2, { direct: true });
  check(z.hp === 3 && S.statusCount(z, 'shield') === 2, 'Danno Diretto ignora Scudi e Vulnerabilità');
  E.combat.damage(G, z, 1, { dtype: 'fire' });
  check(z.hp === 3, 'Vulnerabilità generica non vale per il Fuoco (assorbito dagli Scudi)');

  section('Contrattacco');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }] });
  S.addStatus(G, G.player, 'counter', 1);
  E.ai.act(G, S.unitById(G, 'Z1'), { actionId: 'orda', value: 1 });
  check(G.player.hp === 9 && hpOf(G, 'Z1') === 5, 'Contrattacco: Z1 subisce lo stesso danno (HP ' + hpOf(G, 'Z1') + ')');

  // REGOLA voce 25 — Contrattacco a fine azione, solo se il nemico è ancora adiacente
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'custode', at: [3, 4] }] });
  S.addStatus(G, G.player, 'counter', 1);
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'maglio', value: 1 });
  check(G.grid.distance(S.unitById(G, 'C1').pos, G.player.pos) > 1 && G.ofType('DAMAGE').every(function (d) { return d.data.cause !== 'Contrattacco'; }),
    'voce 25: il Maglio ti spinge via, il Custode non è più a portata: niente Contrattacco');
  G = H.custom(TLN, { player: [0, 4], enemies: [{ type: 'custode', at: [1, 4] }] });
  S.addStatus(G, G.player, 'counter', 1);
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'maglio', value: 1 });
  check(G.grid.distance(S.unitById(G, 'C1').pos, G.player.pos) <= 1 && G.ofType('DAMAGE').some(function (d) { return d.data.cause === 'Contrattacco'; }),
    'voce 25: se resta adiacente (spinta contro il muro) il Contrattacco scatta a fine azione');

  section('Voce 9 — un dado per tipo');
  var run = E.run.createRun({ seed: 9, start: 'r1', only: true, noScript: true });
  G = run.game;
  var aiDice = G.seq.filter(function (d) { return d.kind === 'ai'; });
  check(aiDice.length === 1 && aiDice[0].enemyType === 'zombie' && G.seq.length === 6, 'Cripta: 5 Zombie, UN solo dado Zombie in Sequenza (' + aiDice.length + ' dadi IA, ' + G.seq.length + ' totali)');
  var run3 = E.run.createRun({ seed: 3, start: 'r3', only: true, noScript: true });
  var types3 = {}; S.aliveEnemies(run3.game).forEach(function (e) { types3[e.type] = true; });
  check(run3.game.seq.filter(function (d) { return d.kind === 'ai'; }).length === Object.keys(types3).length, 'Sala: un dado IA per ogni tipo presente');
  var diceIdx = [];
  for (var sd = 1; sd <= 40; sd++) { var rr = E.run.createRun({ seed: sd, start: 'r1', only: true, noScript: true }); diceIdx.push(rr.game.seq.map(function (d) { return d.kind; }).indexOf('ai')); }
  check(Math.max.apply(null, diceIdx) > Math.min.apply(null, diceIdx), 'il dado di tipo è mescolato nella Sequenza (posizione varia)');

  function groupGame(spec) {
    var g = H.custom(TLN, spec);
    g.seq = [{ uid: 'dz', kind: 'ai', owner: null, enemyType: 'zombie', value: spec.value || 1, bonus: 0, state: 'pending', actionId: TLN.data.enemies.zombie.d4[spec.value || 1] }];
    g.res.cursor = 0;
    return g;
  }
  var zs = [{ type: 'zombie', at: [3, 4] }, { type: 'zombie', at: [2, 6] }, { type: 'zombie', at: [4, 3] }];
  G = groupGame({ player: [2, 4], enemies: zs });
  ex(G, { type: 'ADVANCE' });
  var acts = G.ofType('AI_ACTION');
  check(acts.length === 3 && acts.map(function (a) { return a.data.enemy; }).join() === 'Z1,Z2,Z3' && acts.every(function (a) { return a.data.value === 1; }),
    'il dado di tipo attiva tutti gli Zombie vivi, in ordine di schieramento, con la stessa faccia (' + acts.map(function (a) { return a.data.enemy; }).join() + ')');
  check(G.seq[0].state === 'resolved' && G.res.cursor === 1, 'il dado di tipo si risolve una volta sola');

  G = groupGame({ player: [2, 4], enemies: zs });
  E.combat.damage(G, S.unitById(G, 'Z1'), 99, { direct: true });
  check(G.seq.length === 1 && G.seq[0].state === 'pending', 'morto uno Zombie, il dado resta (ne restano vivi altri)');
  ex(G, { type: 'ADVANCE' });
  acts = G.ofType('AI_ACTION');
  check(acts.map(function (a) { return a.data.enemy; }).join() === 'Z2,Z3', 'uno Zombie morto prima del dado non si attiva, gli altri sì (' + acts.map(function (a) { return a.data.enemy; }).join() + ')');

  G = groupGame({ player: [2, 4], enemies: zs });
  S.addStatus(G, S.unitById(G, 'Z2'), 'stun', 1);
  ex(G, { type: 'ADVANCE' });
  acts = G.ofType('AI_ACTION');
  check(acts.map(function (a) { return a.data.enemy; }).join() === 'Z1,Z3' && G.ofType('STUN_SKIP').length === 1 && S.statusCount(S.unitById(G, 'Z2'), 'stun') === 0,
    'Stordito salta solo l\'attivazione di quello Zombie (agiscono ' + acts.map(function (a) { return a.data.enemy; }).join() + ')');

  G = groupGame({ player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4], hp: 1 }, { type: 'zombie', at: [2, 6] }, { type: 'zombie', at: [4, 3] }] });
  S.addStatus(G, G.player, 'counter', 1);
  ex(G, { type: 'ADVANCE' });
  acts = G.ofType('AI_ACTION');
  check(!S.unitById(G, 'Z1').alive && acts.map(function (a) { return a.data.enemy; }).join() === 'Z1,Z2,Z3', 'uno Zombie che muore durante l\'attivazione del gruppo: gli altri proseguono');

  G = groupGame({ player: [2, 4], enemies: zs });
  E.combat.damage(G, S.unitById(G, 'Z1'), 99, { direct: true });
  E.combat.damage(G, S.unitById(G, 'Z2'), 99, { direct: true });
  check(G.seq.length === 1 && !G.ofType('DIE_OFF').length, 'finché ne resta uno vivo il dado non sparisce');
  E.combat.damage(G, S.unitById(G, 'Z3'), 99, { direct: true });
  check(G.seq.length === 0 && G.ofType('DIE_OFF').length === 1 && G.ofType('DIE_OFF')[0].data.group === 'zombie', 'morto l\'ultimo Zombie il dado di tipo sparisce dalla Sequenza (evento DIE_OFF di gruppo)');

  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }, { type: 'sussurratore', at: [2, 7] }] });
  G.seq = [{ uid: 'dz', kind: 'ai', owner: null, enemyType: 'zombie', value: 1, bonus: 0, state: 'pending', actionId: 'orda' },
    { uid: 'ds', kind: 'ai', owner: null, enemyType: 'sussurratore', value: 1, bonus: 0, state: 'pending', actionId: 'sussurro' }];
  E.combat.damage(G, S.unitById(G, 'Z1'), 99, { direct: true });
  check(G.seq.length === 1 && G.seq[0].enemyType === 'sussurratore', 'la fine di un tipo non tocca i dadi degli altri tipi');

  section('Corazza');
  run = E.run.createRun({ seed: 3, start: 'r3', only: true, noScript: true });
  G = run.game;
  var cu = S.unitById(G, 'C1');
  check(S.statusCount(cu, 'shield') === 2, 'Custode a 2 Scudi dal turno 1');
  S.consumeStatus(cu, 'shield', 1);
  E.ai.applyArmor(G);
  check(S.statusCount(cu, 'shield') === 2, 'Corazza ricarica fino a 2');
  S.addStatus(G, cu, 'shield', 3);
  E.ai.applyArmor(G);
  check(S.statusCount(cu, 'shield') === 5, 'Corazza non toglie Scudi in eccesso');

  section('Sigillo');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'custode', at: [6, 3] }] });
  G.player.luce = 2;
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'sigillo', value: 3 });
  check(G.plancia.std.length === 1 && G.plancia.std[0].kind === 'seal' && G.plancia.std[0].cd === 1, 'Sigillo con Plancia libera: CD 1');
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'sigillo', value: 3 });
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'sigillo', value: 3 });
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'sigillo', value: 3 });
  check(G.plancia.std.length === 3 && G.player.luce === 1, 'Sigillo con Plancia piena: −1 Luce');
  check(E.dice.coverage(G)[1] && E.dice.coverage(G)[2] && E.dice.coverage(G)[3], 'tre Sigilli coprono i tre slot standard');
  E.cards.cdRotation(G); E.cards.cdRotation(G);
  check(G.plancia.std.length === 0 && G.discard.length === 0, 'il Sigillo esce dopo due Rotazioni e non va negli scarti');

  section('Veglia superata (voce 32)');
  run = E.run.createRun({ seed: 5, start: 'r1', only: true, noScript: true, veglia: true });
  G = run.game;
  G.turn = 6; var ptB = G.player.pt;
  E.turn.startTurn(G);
  check(G.player.pt === ptB, 'turno 7 oltre Veglia 6 (Veglia accesa): nessun −1 PT, non succede nulla');

  section('Veglia spenta (interruttore, ?veglia=off)');
  run = E.run.createRun({ seed: 5, start: 'r1', noScript: true, veglia: false });
  G = run.game;
  check(TLN.data.rooms.list.filter(function (r) { return r.id === 'r1'; })[0].veglia === 6, 'i dati della stanza conservano la Veglia 6');
  check(G.room.veglia === null, 'Veglia spenta: la stanza non ha candela');
  G.turn = 6; ptB = G.player.pt;
  var buio = 0; run.bus.on && run.bus.on('BUIO', function () { buio++; });
  E.turn.startTurn(G);
  check(G.player.pt === ptB && !buio, 'Veglia spenta: al turno 7 nessun Buio e nessun −1 PT');
  S.aliveEnemies(G).forEach(function (e) { E.combat.damage(G, e, 99, { direct: true }); });
  E.run.sync(run);
  check(run.phase === 'SOGLIA' && run.restsAllowed === 1, 'Veglia spenta: alla Soglia sempre 1 Sosta (' + run.restsAllowed + ')');

  section('PT senza tetto alla Soglia (voce 37)');
  run = E.run.createRun({ seed: 6, start: 'r1', noScript: true, veglia: true }); // Veglia accesa: 2 Soste se chiusa in tempo
  run.game.player.pt = 9;
  S.aliveEnemies(run.game).forEach(function (e) { E.combat.damage(run.game, e, 99, { direct: true }); });
  E.run.execute(run, { type: 'ADVANCE' });
  check(run.phase === 'SOGLIA' && run.restsAllowed === 2, 'stanza chiusa entro la Veglia: 2 Soste');
  var r = E.run.execute(run, { type: 'SOGLIA_CHOOSE', rests: ['bendarsi'] });
  check(!r.ok, 'servono esattamente 2 Soste diverse');
  E.run.execute(run, { type: 'SOGLIA_CHOOSE', rests: ['bendarsi', 'lanterna'] });
  check(run.game.room.id === 'r2' && run.game.player.pt === 9 && run.game.player.luce === 2 && run.game.player.pm === 2, 'nuova stanza: PT 9 (nessun tetto), Luce 2 (Lanterna), PM 2');

  require('./case_tests2')(TLN, check, section);
};
