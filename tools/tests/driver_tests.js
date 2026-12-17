// M6 — il driver del tutorial lascia passare solo il comando atteso e avanza fino alla Soglia
var path = require('path'), fs = require('fs'), vm = require('vm');
module.exports = function (TLN, check, section) {
  var root = path.join(__dirname, '..', '..');
  ['src/input/command_bus.js', 'src/input/tutorial_driver.js'].forEach(function (f) {
    if (!TLN.input || !TLN.input.createTutorialDriver) vm.runInThisContext('(function(globalThis){' + fs.readFileSync(path.join(root, f), 'utf8') + '})')({ TLN: TLN });
  });
  if (!TLN.input.createCommandBus) vm.runInThisContext('(function(globalThis){' + fs.readFileSync(path.join(root, 'src/input/command_bus.js'), 'utf8') + '})')({ TLN: TLN });
  var E = TLN.engine, S = E.state, T = TLN.data.tutorialScript;
  // REGOLA voce 42: tutti i dadi partono tenuti; per tenere solo i dadi indicati si scartano gli altri
  function keepOnly(x, Gx, tokens) {
    var used = {}, want = {};
    tokens.forEach(function (tok) { var p = tok.split(':'); var d = Gx.seq.filter(function (y) { return y.kind === p[0] && y.value === +p[1] && !used[y.uid]; })[0]; used[d.uid] = true; want[d.uid] = true; });
    Gx.seq.forEach(function (d) { if (d.kind !== 'ai' && !!Gx.sel.keep[d.uid] !== !!want[d.uid]) x({ type: 'SEL_TOGGLE', die: d.uid }); });
  }
  section('Driver del tutorial');
  var run = E.run.createRun({ seed: 5, start: 'r0' }), G = run.game;
  var bus = TLN.input.createCommandBus();
  ['SEL_TOGGLE', 'SEL_CONFIRM', 'INSPECT_DIE', 'ECO_DISCARD', 'ECO_DONE', 'OPEN_CARD', 'USE_ACTION', 'CLOSE_CARD', 'CANCEL_CARD', 'FREE_CARD', 'MOVE', 'UNDO_MOVE', 'MANEUVER', 'ADVANCE', 'SOGLIA_CHOOSE']
    .forEach(function (t) { bus.register(t, function (c) { return E.run.execute(run, c); }); });
  var drv = TLN.input.createTutorialDriver(run, bus, T);
  function ex(c) { return bus.execute(c); }
  function die(tok, n) { var p = tok.split(':'); return G.seq.filter(function (d) { return d.kind === p[0] && d.value === +p[1]; })[n || 0].uid; }
  function card(id) { return G.hand.filter(function (h) { return h.id === id; })[0].uid; }
  check(!ex({ type: 'SEL_CONFIRM' }).ok, 'passo 1: la conferma è bloccata');
  ex({ type: 'INSPECT_DIE', die: G.seq.filter(function (d) { return d.kind === 'ai'; })[0].uid });
  check(drv.step().id === 2, 'toccare un teschio porta al passo 2');
  keepOnly(ex, G, ['vigore:2', 'vigore:1', 'fuoco:2']);
  check(drv.step().id === 3, 'tenuti i tre dadi: passo 3');
  ex({ type: 'SEL_CONFIRM' }); ex({ type: 'ADVANCE' });
  check(!ex({ type: 'MOVE', to: [2, 3] }).ok, 'passo 4: movimento in un\'altra casella bloccato');
  ex({ type: 'MOVE', to: [2, 4] });
  ex({ type: 'OPEN_CARD', card: card('ab') });
  ex({ type: 'USE_ACTION', action: 0, target: 'Z1' }); ex({ type: 'USE_ACTION', action: 1, target: 'Z1' }); ex({ type: 'USE_ACTION', action: 1, target: 'Z1' });
  check(drv.step().id === 6, 'Z1 caduto: passo 6');
  for (var i = 0; i < 4 && drv.step().id === 6; i++) ex({ type: 'ADVANCE' });
  ex({ type: 'MANEUVER', kind: 'ranged', target: 'Z2' }); ex({ type: 'MANEUVER', kind: 'ranged', target: 'Z2' });
  for (i = 0; i < 4 && !(G.res.active && G.seq[G.res.cursor].kind === 'vigore'); i++) ex({ type: 'ADVANCE' });
  ex({ type: 'OPEN_CARD', card: card('pa') }); ex({ type: 'USE_ACTION', action: 0 });
  for (i = 0; i < 6 && G.phase !== 'FINE_TURNO'; i++) ex({ type: 'ADVANCE' });
  check(drv.step().id === 10, 'fine turno 1: passo 10 (' + drv.step().id + ')');
  check(!ex({ type: 'ECO_DISCARD', card: card('ds') }).ok, 'passo 10: scartare un\'altra carta è bloccato');
  ex({ type: 'ECO_DISCARD', card: card('sc') }); ex({ type: 'ECO_DONE' });
  check(!ex({ type: 'SEL_CONFIRM' }).ok, 'passo 11: conferma bloccata finché i dadi non sono quelli indicati');
  keepOnly(ex, G, ['vigore:3', 'vigore:1', 'fuoco:2']);
  ex({ type: 'SEL_CONFIRM' }); ex({ type: 'ADVANCE' });
  ex({ type: 'OPEN_CARD', card: card('ds') });
  check(!ex({ type: 'USE_ACTION', action: 0, target: 'Z2', push: [4, 4] }).ok, 'passo 12: spinta nella casella sbagliata bloccata');
  ex({ type: 'USE_ACTION', action: 0, target: 'Z2', push: [4, 5] }); ex({ type: 'USE_ACTION', action: 0, target: 'Z2', push: [4, 5] });
  ex({ type: 'CLOSE_CARD' });
  for (i = 0; i < 12 && G.phase !== 'SELEZIONE'; i++) { if (G.phase === 'FINE_TURNO') ex({ type: 'ECO_DONE' }); else ex({ type: 'ADVANCE' }); }
  check(drv.step().id === 14 && G.turn === 3, 'turno 3 in Selezione: passo 14');
  check(!ex({ type: 'SEL_CONFIRM' }).ok, 'passo 14: con tutti i dadi tenuti la conferma è bloccata');
  keepOnly(ex, G, ['vigore:2']); // scarta un ✊ e tutto il resto: tiene un solo ✊
  check(!ex({ type: 'SEL_CONFIRM' }).ok, 'passo 14: serve tenere entrambi i ✊');
  keepOnly(ex, G, ['vigore:2', 'vigore:2']); ex({ type: 'SEL_CONFIRM' });
  check(drv.step().id === 15, 'passo 15: gioco libero');
  S.aliveEnemies(G).forEach(function (e) { E.combat.damage(G, e, 99, { direct: true }); });
  E.run.sync(run); drv.check();
  check(run.phase === 'SOGLIA' && drv.step().id === 16, 'stanza vinta: passo 16 alla Soglia');
  ex({ type: 'SOGLIA_CHOOSE', rests: ['bendarsi'] });
  check(!drv.active && run.game.room.id === 'r1', 'dopo la Soglia il tutorial è finito e si entra nella Cripta');

  // Blocco al passo 5 (playtest 17/12): ci si sposta su [2,4] PRIMA di attivare il dado ✊2
  section('Driver del tutorial: spostarsi prima di attivare il dado');
  (function () {
    var run2 = E.run.createRun({ seed: 5, start: 'r0' }), G2 = run2.game, bus2 = TLN.input.createCommandBus();
    ['SEL_TOGGLE', 'SEL_CONFIRM', 'INSPECT_DIE', 'ECO_DISCARD', 'ECO_DONE', 'OPEN_CARD', 'USE_ACTION', 'CLOSE_CARD', 'CANCEL_CARD', 'FREE_CARD', 'MOVE', 'UNDO_MOVE', 'MANEUVER', 'ADVANCE', 'SOGLIA_CHOOSE']
      .forEach(function (t) { bus2.register(t, function (c) { return E.run.execute(run2, c); }); });
    var d2 = TLN.input.createTutorialDriver(run2, bus2, T);
    function x(c) { return bus2.execute(c); }
    function dd(tok) { var p = tok.split(':'); return G2.seq.filter(function (d) { return d.kind === p[0] && d.value === +p[1]; })[0].uid; }
    function cd(id) { return G2.hand.filter(function (h) { return h.id === id; })[0].uid; }
    x({ type: 'INSPECT_DIE', die: G2.seq.filter(function (d) { return d.kind === 'ai'; })[0].uid });
    keepOnly(x, G2, ['vigore:2', 'vigore:1', 'fuoco:2']);
    x({ type: 'SEL_CONFIRM' });
    check(d2.step().id === 4 && !G2.res.active, 'passo 4: il dado ✊2 non è ancora attivo');
    x({ type: 'MOVE', to: [2, 4] });
    check(d2.step().id === 5 && !G2.res.active, 'spostati senza attivare: passo 5 con dado non attivo');
    check(/Prima attiva/.test(d2.text()), 'passo 5: il testo dice di attivare prima il dado');
    var r = x({ type: 'OPEN_CARD', card: cd('ab') });
    check(!r.ok && /Attiva/.test(r.error), 'passo 5: aprire Attacco Base a dado non attivo è rifiutato con il motivo (' + r.error + ')');
    check(x({ type: 'ADVANCE' }).ok && G2.res.active, 'passo 5: ADVANCE attiva il dado ✊2');
    check(!/Prima attiva/.test(d2.text()), 'passo 5: a dado attivo il testo cambia');
    check(!x({ type: 'ADVANCE' }).ok, 'passo 5: a dado attivo ADVANCE non è ammesso');
    check(x({ type: 'OPEN_CARD', card: cd('ab') }).ok, 'passo 5: Attacco Base si apre a dado attivo');
    x({ type: 'USE_ACTION', action: 0, target: 'Z1' }); x({ type: 'USE_ACTION', action: 1, target: 'Z1' }); x({ type: 'USE_ACTION', action: 1, target: 'Z1' });
    check(!S.unitById(G2, 'Z1').alive && d2.step().id === 6, 'Z1 muore e il tutorial arriva al passo 6');
  })();
  section('Driver del tutorial: uscita di sicurezza dal blocco');
  (function () {
    // carta aperta, A1 usata, nessun impulso e nessuna azione ammessa eseguibile: ADVANCE/CLOSE_CARD non devono restare rifiutati
    var run3 = E.run.createRun({ seed: 5, start: 'r0' }), G3 = run3.game, bus3 = TLN.input.createCommandBus();
    ['SEL_TOGGLE', 'SEL_CONFIRM', 'INSPECT_DIE', 'OPEN_CARD', 'USE_ACTION', 'CLOSE_CARD', 'MOVE', 'ADVANCE']
      .forEach(function (t) { bus3.register(t, function (c) { return E.run.execute(run3, c); }); });
    var d3 = TLN.input.createTutorialDriver(run3, bus3, T), warned = 0;
    d3.onWarn(function () { warned++; });
    function x(c) { return bus3.execute(c); }
    function dd(tok) { var p = tok.split(':'); return G3.seq.filter(function (d) { return d.kind === p[0] && d.value === +p[1]; })[0].uid; }
    x({ type: 'INSPECT_DIE', die: G3.seq.filter(function (d) { return d.kind === 'ai'; })[0].uid });
    keepOnly(x, G3, ['vigore:2', 'vigore:1', 'fuoco:2']);
    x({ type: 'SEL_CONFIRM' }); x({ type: 'MOVE', to: [2, 4] }); x({ type: 'ADVANCE' });
    x({ type: 'OPEN_CARD', card: G3.hand.filter(function (h) { return h.id === 'ab'; })[0].uid });
    x({ type: 'USE_ACTION', action: 0, target: 'Z1' }); x({ type: 'USE_ACTION', action: 1, target: 'Z1' }); // Z1 a 1 HP, pool vuoto
    G3.res.pool.forza = 0;
    check(!x({ type: 'USE_ACTION', action: 1, target: 'Z1' }).ok, 'senza impulsi A2 è rifiutata dal motore');
    check(x({ type: 'CLOSE_CARD' }).ok && warned === 1, 'blocco: CLOSE_CARD ammesso come uscita, con avviso (' + warned + ')');
  })();
};
