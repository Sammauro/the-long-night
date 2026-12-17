// M2 — casi mirati, seconda parte: carte, manovre, Selezione, nemici
var H = require('./helpers');

module.exports = function (TLN, check, section) {
  var E = TLN.engine, S = E.state;
  function ex(G, c) { var r = E.execute(G, c); if (!r.ok) console.log('    (rifiutato ' + c.type + ': ' + r.error + ')'); return r; }
  function hpOf(G, id) { return S.unitById(G, id).hp; }

  section('Cono: 9 caselle, 6 orientamenti');
  var grid = E.hex.createGrid(20, 20);
  for (var d = 0; d < 6; d++) check(grid.cone([10, 10], d, 3).length === 9, 'cono orientamento ' + d);

  section('Attacco Base, Amplificazione Elementale');
  var G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], pool: { forza: 1, fuoco: 1 } });
  var ab = H.give(TLN, G, 'ab');
  ex(G, { type: 'OPEN_CARD', card: ab });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1' });
  check(!E.execute(G, { type: 'USE_ACTION', action: 0, target: 'Z1' }).ok, 'Azione gratuita usabile una volta');
  ex(G, { type: 'USE_ACTION', action: 1, target: 'Z1', pay: 'fuoco' });
  check(hpOf(G, 'Z1') === 3 && G.ofType('DAMAGE').slice(-1)[0].data.dtype === 'fire', 'ab A2 pagata con 🔥: 2 Danni Fuoco');
  check(!E.execute(G, { type: 'USE_ACTION', action: 0, target: 'Z1' }).ok, 'non si torna a un\'Azione precedente');
  ex(G, { type: 'USE_ACTION', action: 2 });
  check(G.hand.length === 1, 'ab A3: pesca 1');

  // Amplificazione: +1 una volta per attivazione della carta, non per impulso
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], pool: { fuoco: 2 } });
  ab = H.give(TLN, G, 'ab');
  ex(G, { type: 'OPEN_CARD', card: ab });
  ex(G, { type: 'USE_ACTION', action: 1, target: 'Z1', pay: 'fuoco' });
  ex(G, { type: 'USE_ACTION', action: 1, target: 'Z1', pay: 'fuoco' });
  check(hpOf(G, 'Z1') === 3, 'Amplificazione: 2 🔥 su ab = 2 + 1 danni, +1 una sola volta (HP ' + hpOf(G, 'Z1') + ')');

  section('Manovre base e Conversione Oscura');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [3, 2] }], pool: { presagio: 3 } });
  var pt = G.player.pt;
  ex(G, { type: 'MANEUVER', kind: 'convert', to: 'fuoco' });
  ex(G, { type: 'MANEUVER', kind: 'convert', to: 'fuoco' });
  check(G.player.pt === pt - 3 && G.res.pool.fuoco === 2, 'conversione in 🔥: 1 PT per impulso + 1 PT una sola volta (PT ' + G.player.pt + ')');
  ex(G, { type: 'MANEUVER', kind: 'ranged', target: 'Z1' });
  check(hpOf(G, 'Z1') === 5, 'Colpo a Distanza: 1 Danno Fuoco');
  ex(G, { type: 'MANEUVER', kind: 'convert', to: 'forza' });
  var pm = G.player.pm;
  ex(G, { type: 'MANEUVER', kind: 'tactical' });
  check(G.player.pm === pm + 1, 'Movimento Tattico: +1 PM');

  section('Movimento: ogni passo da adiacente costa 2 (Q12); PM Salto');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], terrain: [{ type: 'column', at: [2, 3] }] });
  G.player.pm = 2;
  var reach = E.resolution.reachable(G);
  check(reach['1,4'] && reach['1,4'].pm === 2 && !reach['1,2'] && !reach['2,6'], 'da adiacente: 1 casella con 2 PM');
  G.player.pm = 4;
  reach = E.resolution.reachable(G);
  check(reach['2,5'] && reach['2,5'].pm === 2 && reach['2,6'] && reach['2,6'].pm === 4, 'Q12: ogni passo che parte adiacente a un nemico costa 2 PM (2,6 = ' + (reach['2,6'] && reach['2,6'].pm) + ')');
  G.player.pm = 0; G.player.jump = 3;
  reach = E.resolution.reachable(G);
  check(!!reach['2,2'] && !reach['2,3'], 'PM Salto attraversa la colonna ma non ci si ferma');
  ex(G, { type: 'MOVE', to: [2, 2] });
  check(G.player.jump === 0, 'PM Salto spesi');
  ex(G, { type: 'UNDO_MOVE' });
  check(E.hex.same(G.player.pos, [2, 4]) && G.player.jump === 3, 'annulla movimento');

  section('Selezione: costi');
  var run = E.run.createRun({ seed: 12, start: 'r1', only: true, noScript: true });
  G = run.game;
  var vig = G.seq.filter(function (x) { return x.kind === 'vigore'; });
  E.cards.addSeal(G);
  vig.forEach(function (x) { G.sel.keep[x.uid] = true; });
  var plan = E.dice.selectionPlan(G);
  check(plan.cost === 2, 'slot 1 coperto: secondo ✊ costa 2 Luce (costo ' + plan.cost + ')');
  check(!plan.affordable || G.player.luce + plan.gains.luce >= 2, 'conferma valida solo con Luce sufficiente');
  var fu = G.seq.filter(function (x) { return x.kind === 'fuoco'; });
  fu.forEach(function (x) { G.sel.keep[x.uid] = true; });
  check(!E.dice.selectionPlan(G).ok, 'due d4 Fuoco con un solo slot: non valido');

  section('Carte gratuite');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }] });
  G.seq = [{ uid: 'a', kind: 'vigore', owner: 'P', value: 2, bonus: 0, state: 'pending' }, { uid: 'b', kind: 'terrore', owner: 'P', value: 1, bonus: 0, state: 'pending' }, { uid: 'c', kind: 'vigore', owner: 'P', value: 1, bonus: 0, state: 'pending' }];
  ex(G, { type: 'FREE_CARD', card: H.give(TLN, G, 'ie'), die: 'a' });
  check(G.seq[0].kind === 'fuoco' && G.seq[0].bonus === 1 && G.plancia.fire, 'Infusione: dado Fuoco +1, carta nello slot Fuoco');
  check(!E.execute(G, { type: 'FREE_CARD', card: H.give(TLN, G, 'md'), die: 'b', face: 5 }).ok, 'Manipolazione: faccia inesistente rifiutata');
  var md = G.hand.filter(function (h) { return h.id === 'md'; })[0].uid;
  ex(G, { type: 'FREE_CARD', card: md, die: 'b', face: 4 });
  check(G.seq[1].value === 4, 'Manipolazione Destino: dado sulla faccia scelta');
  ex(G, { type: 'FREE_CARD', card: H.give(TLN, G, 'cu'), dice: ['b', 'c'], dir: 5, dist: 4 });
  check(G.seq[1].state === 'consumed' && E.hex.same(G.player.pos, [5, 3]), 'Carica Furiosa: 4 caselle in linea retta (' + G.player.pos + ')');

  // Q3: carte gratuite anche con un dado attivo, ma non con una carta aperta
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }] });
  G.seq = [{ uid: 'x', kind: 'vigore', owner: 'P', value: 2, bonus: 0, state: 'active' }, { uid: 'a', kind: 'vigore', owner: 'P', value: 2, bonus: 0, state: 'pending' }];
  G.res.active = true; G.res.cursor = 0; G.res.open = { fake: true };
  var ie2 = H.give(TLN, G, 'ie');
  check(!E.execute(G, { type: 'FREE_CARD', card: ie2, die: 'a' }).ok, 'Q3: carta gratuita rifiutata mentre una carta è aperta');
  G.res.open = null;
  check(E.execute(G, { type: 'FREE_CARD', card: ie2, die: 'a' }).ok && G.seq[1].kind === 'fuoco', 'Q3: carta gratuita giocabile con un dado attivo e nessuna carta aperta');
  check(!E.execute(G, { type: 'FREE_CARD', card: H.give(TLN, G, 'md'), die: 'x', face: 3 }).ok, 'Q3: il dado attivo non è un bersaglio (non è "non risolto")');

  section('Attacco Poderoso, Attacco Strategico, Scatto');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], pool: { forza: 3 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ap') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1' });
  ex(G, { type: 'USE_ACTION', action: 1, target: 'Z1' });
  check(S.statusCount(G.player, 'vuln') === 1 && S.statusCount(S.unitById(G, 'Z1'), 'stun') === 1, 'ap: Vulnerabile una volta, bersaglio Stordito');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], pool: { forza: 2 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'as') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1' });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1' });
  check(!E.execute(G, { type: 'ADVANCE' }).ok, 'as: serve la scelta prima di chiudere');
  var pm0 = G.player.pm;
  ex(G, { type: 'CLOSE_CARD', reward: { pm: 1 } });
  check(G.player.pm === pm0 + 1 && S.statusCount(G.player, 'shield') === 1, 'as: 2 danni agli HP → +1 PM e +1 Scudo');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { forza: 1 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'sc') });
  check(G.hand.length === 1 && !E.execute(G, { type: 'CANCEL_CARD' }).ok, 'Scatto pesca all\'attivazione e non si annulla più');
  ex(G, { type: 'USE_ACTION', action: 0 });
  check(G.player.jump === 1, 'Scatto: +1 PM Salto');

  section('Nemici');
  G = H.custom(TLN, { player: [4, 3], enemies: [{ type: 'falena', at: [8, 3] }] });
  G.player.luce = 1;
  E.ai.act(G, S.unitById(G, 'F1'), { actionId: 'frenesia', value: 3 });
  check(G.player.luce === 0 && G.player.hp === 9 && G.grid.distance(S.unitById(G, 'F1').pos, [4, 3]) === 1, 'Frenesia: ruba 1 Luce e 1 Danno');
  E.ai.act(G, S.unitById(G, 'F1'), { actionId: 'divorare', value: 1 });
  check(G.player.hp === 8, 'Divorare senza Luce: 1 Danno');
  G = H.custom(TLN, { player: [1, 3], enemies: [{ type: 'sussurratore', at: [3, 3] }, { type: 'sussurratore', at: [8, 6] }] });
  var p0 = G.player.pt;
  E.ai.act(G, S.unitById(G, 'S1'), { actionId: 'coro', value: 3 });
  check(G.player.pt === p0 - 2, 'Coro con un altro Sussurratore vivo: −2 PT');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4], hp: 4 }] });
  E.ai.act(G, S.unitById(G, 'Z1'), { actionId: 'morso', value: 3 });
  check(G.player.hp === 8 && hpOf(G, 'Z1') === 6, 'Morso: 2 Danni, cura 2');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'custode', at: [3, 4] }], terrain: [{ type: 'column', at: [1, 3] }] });
  E.ai.act(G, S.unitById(G, 'C1'), { actionId: 'maglio', value: 1 });
  check(G.player.hp === 6 && E.hex.same(G.player.pos, [2, 4]), 'Maglio: 3 Danni + spinta contro la colonna (Collisione)');

  section('Fine stanza e sconfitta');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4], hp: 1 }], pool: { forza: 1 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ab') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1' });
  check(G.phase === 'WON' && G.over.result === 'win', 'ultimo nemico morto: la stanza finisce subito');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { presagio: 2 } });
  G.player.pt = 1;
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'pm') });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', x: 1 });
  check(G.over && G.over.result === 'madness', 'pagare PT fino a 0 è consentito ed è Follia');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }] });
  G.deck = [];
  E.cards.draw(G, 1);
  check(G.ofType('DRAW_FAIL').length === 1, 'pesca da mazzo vuoto fallisce');

  section('Eco');
  G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }] });
  G.phase = 'FINE_TURNO';
  var dsI = { uid: 'x1', id: 'ds' }; E.cards.place(G, dsI);
  G.deck = G.deck.filter(function (c) { return c.id !== 'ds'; });
  var scU = H.give(TLN, G, 'sc');
  ex(G, { type: 'ECO_DISCARD', card: scU, rotate: G.plancia.std[0].pid });
  check(G.player.pm === 4 && G.plancia.std[0].cd === 0, 'Eco Scatto: +2 PM, ruota ds a 0');

  // ── Fuori dal tutorial: Azione gratuita, poi ADVANCE chiude la carta (voci 12 e 15, regola NON cambiata) ──
  section('ADVANCE chiude la carta aperta in finestra libera (voce 12)');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }, { type: 'zombie', at: [8, 6] }] });
  G.seq = [{ uid: 'dx', kind: 'vigore', owner: 'P', value: 3, bonus: 0, state: 'pending' }]; G.res.cursor = 0;
  ab = H.give(TLN, G, 'ab');
  ex(G, { type: 'OPEN_CARD', card: ab });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1' });
  ex(G, { type: 'ADVANCE' });
  check(G.res.active && G.res.open && G.res.open.inst.uid === ab && G.discard.length === 0, 'voce 15: attivando il dado la carta aperta in finestra libera RESTA aperta (non scartata)');
  ex(G, { type: 'USE_ACTION', action: 1, target: 'Z1' });
  check(hpOf(G, 'Z1') === 4, 'voce 15: dopo il danno gratuito e il dado, A2 (1 ✊) usabile (HP ' + hpOf(G, 'Z1') + ')');
  G.seq.push({ uid: 'dy', kind: 'vigore', owner: 'P', value: 1, bonus: 0, state: 'pending' });
  ex(G, { type: 'ADVANCE' }); // chiude il dado attivo, poi un dado ulteriore
  ex(G, { type: 'ADVANCE' });
  check(G.res.active && !G.res.open && G.discard.length + G.plancia.std.length === 1, 'voce 15: passando a un dado ulteriore la carta si chiude da sola');

  // ── Eco "Pesca 1" e Preparazione (domanda di regola, comportamento attuale fissato) ──
  section('Eco Pesca 1 + Preparazione fino a 5');
  function handAfterEco(discardId) {
    var g = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }] });
    g.phase = 'FINE_TURNO'; g.hand = []; g.turn = 2;
    ['ab', 'pa', 'sc', 'tm'].forEach(function (id) { H.give(TLN, g, id); });
    var u = H.give(TLN, g, discardId);
    ex(g, { type: 'ECO_DISCARD', card: u });
    ex(g, { type: 'ECO_DONE' });
    return g.hand.length;
  }
  check(handAfterEco('di') === handAfterEco('pa'), 'Eco Pesca 1 (Distorsione) non dà una carta in più alla mano di 5: la Preparazione pesca solo fino a 5');

  // ── Voce 19 (17/12): +1 solo se tutti gli attacchi della carta vanno su un solo nemico, e solo con le carte d'attacco ──
  section('Amplificazione (voce 19): un solo nemico, solo carte d\'attacco');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }, { type: 'zombie', at: [2, 3] }], pool: { fuoco: 2 } });
  var ap = H.give(TLN, G, 'ap');
  ex(G, { type: 'OPEN_CARD', card: ap });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', pay: 'fuoco' });
  check(hpOf(G, 'Z1') === 3 && G.ofType('DAMAGE')[0].data.dtype === 'fire', 'ap con 🔥 su Z1: 2 + 1 danni Fuoco (HP ' + hpOf(G, 'Z1') + ')');
  var r19 = E.execute(G, { type: 'USE_ACTION', action: 0, target: 'Z2', pay: 'fuoco' });
  check(!r19.ok && /Amplificazione/.test(r19.error) && hpOf(G, 'Z2') === 6, 'dopo il +1 il motore rifiuta un altro bersaglio con un messaggio chiaro');
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', pay: 'fuoco' });
  check(hpOf(G, 'Z1') === 1 && G.ofType('DAMAGE')[1].data.dtype === 'normal', 'secondo colpo sullo stesso nemico: normale, +1 una sola volta');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }, { type: 'zombie', at: [2, 3] }], pool: { forza: 1, fuoco: 1 } });
  ap = H.give(TLN, G, 'ap');
  ex(G, { type: 'OPEN_CARD', card: ap });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z2' });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', pay: 'fuoco' });
  check(hpOf(G, 'Z2') === 4 && hpOf(G, 'Z1') === 4 && G.ofType('DAMAGE')[1].data.dtype === 'normal', 'già colpito un altro nemico: niente +1 (2 danni normali)');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [3, 4] }], terrain: [{ type: 'column', at: [4, 5] }], pool: { fuoco: 1 } });
  var pa19 = H.give(TLN, G, 'ds');
  ex(G, { type: 'OPEN_CARD', card: pa19 });
  ex(G, { type: 'USE_ACTION', action: 0, target: 'Z1', n: 0, impact: 1, pay: 'fuoco' }); // voce 40: impatto 1 contro la colonna
  check(hpOf(G, 'Z1') === 5 && G.ofType('DAMAGE')[0].data.amount === 1 && G.ofType('DAMAGE')[0].data.dtype === 'normal', 'carta non d\'attacco (Diniego): pagabile con 🔥 ma senza +1');

  // ── Condizioni dei suggerimenti sulle regole mai spiegate ──
  section('Aiuti alle regole: condizioni di attivazione');
  var HC = TLN.data.hintConditions;
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { fuoco: 1 } });
  H.give(TLN, G, 'ab');
  check(HC.state(G).indexOf('ampFire') >= 0, 'dado 🔥 attivo + carta Vigore in mano → ampFire');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }] });
  H.give(TLN, G, 'af');
  check(HC.state(G).indexOf('fireOnly') >= 0 && HC.state(G).indexOf('ampFire') < 0, 'carta Fuoco in mano senza 🔥 → fireOnly');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { presagio: 1 } });
  check(HC.state(G).indexOf('convertDark') >= 0, 'dado Terrore attivo → convertDark');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { forza: 1 } });
  G.player.pm = 0;
  check(HC.state(G).indexOf('tacticalMove') >= 0, 'dado ✊ attivo senza PM → tacticalMove');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }] });
  H.give(TLN, G, 'ie');
  check(HC.state(G).indexOf('freeCards') >= 0, 'carta gratuita in finestra libera → freeCards');
  G.phase = 'SELEZIONE';
  check(HC.state(G).length === 0, 'fuori dalla Risoluzione nessun aiuto di stato');
  check(HC.event({ type: 'TRAP', data: {} }) === 'trap' && HC.event({ type: 'STATUS', data: { unit: 'Z1', status: 'stun', delta: 1 } }) === 'stunned' &&
    HC.event({ type: 'STATUS', data: { unit: 'P', status: 'counter', delta: 1 } }) === 'counter' && HC.event({ type: 'RESOURCE', data: { res: 'jump', delta: 1 } }) === 'jumpPM' &&
    HC.event({ type: 'PLANCIA', data: { op: 'place', card: 'af' } }) === 'fireSpot' && HC.event({ type: 'PLANCIA', data: { op: 'place', card: 'ab' } }) === null, 'condizioni da evento');
  // REGOLA voce 38: manovre base, carte con meccanica non spiegata, Collisione contro Braciere/Colonna
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { fuoco: 1 } });
  check(HC.state(G).indexOf('rangedShot') >= 0, 'dado 🔥 attivo → rangedShot');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { presagio: 1 } });
  H.give(TLN, G, 'di');
  check(HC.state(G).indexOf('terrorPay') >= 0, 'dado Terrore attivo + carta Terrore in mano → terrorPay');
  G = H.custom(TLN, { player: [2, 4], enemies: [{ type: 'zombie', at: [8, 6] }], pool: { forza: 2 } });
  ex(G, { type: 'OPEN_CARD', card: H.give(TLN, G, 'ap') });
  check(HC.state(G).indexOf('cardPoderoso') >= 0, 'Attacco Poderoso aperto → cardPoderoso');
  check(HC.event({ type: 'COLLISION', data: { against: 'brazier' } }) === 'collisionBrazier' && HC.event({ type: 'COLLISION', data: { against: 'column' } }) === 'collisionColumn' &&
    HC.event({ type: 'COLLISION', data: { against: 'wall' } }) === null, 'Collisione contro Braciere/Colonna → suggerimento dedicato, contro il muro nessuno');
  check(HC.event({ type: 'SELECTION_CONFIRMED', data: { kept: [{ kind: 'terrore' }] } }) === 'convertDark' && HC.event({ type: 'SELECTION_CONFIRMED', data: { kept: [{ kind: 'vigore' }] } }) === null, 'primo dado Terrore tenuto → convertDark');

  // REGOLA voce 42: Selezione per scarti
  section('Selezione per scarti (voce 42)');
  var run42 = E.run.createRun({ seed: 12, start: 'r1', only: true, noScript: true }), G42 = run42.game;
  var mine42 = G42.seq.filter(function (d) { return d.kind !== 'ai'; });
  check(mine42.every(function (d) { return G42.sel.keep[d.uid]; }), 'a inizio Selezione tutti i dadi del giocatore sono tenuti');
  var plan42 = E.dice.selectionPlan(G42);
  check(!plan42.ok && !E.check(G42, { type: 'SEL_CONFIRM' }) === false, 'con tutti i dadi tenuti (più dadi che slot) la conferma è bloccata');
  mine42.forEach(function (d) { ex(G42, { type: 'SEL_TOGGLE', die: d.uid }); });
  check(mine42.every(function (d) { return !G42.sel.keep[d.uid]; }) && E.dice.selectionPlan(G42).gains.pt >= 0, 'toccando i dadi si scartano; scartarli tutti è valido');
  var luceBefore = G42.player.luce, nF = mine42.filter(function (d) { return d.kind === 'fuoco'; }).length;
  ex(G42, { type: 'SEL_CONFIRM' });
  check(G42.phase === 'RISOLUZIONE' && G42.player.luce === luceBefore + nF, 'scarti: ogni 🔥 scartato dà +1 Luce (' + luceBefore + ' → ' + G42.player.luce + ')');
  var run43 = E.run.createRun({ seed: 12, start: 'r1', only: true, noScript: true }), G43 = run43.game;
  E.cards.addSeal(G43); G43.player.luce = 0;
  var f43 = G43.seq.filter(function (d) { return d.kind === 'vigore'; });
  G43.seq.forEach(function (d) { if (d.kind !== 'ai' && d.kind !== 'vigore') G43.sel.keep[d.uid] = false; });
  G43.equip = G43.equip.map(function (q) { return Object.assign({}, q, { cost: 9 }); });
  var chk = E.check(G43, { type: 'SEL_CONFIRM' });
  check(chk && /scarta ancora/.test(chk) && /Mancano \d+ Luce/.test(chk), 'Luce insufficiente: il motore dice quanta Luce manca e di scartare ancora (' + chk + ')');
  TLN.data.hints.forEach(function (h) { check(typeof h.text === 'string' && h.text.length > 10, 'testo del suggerimento ' + h.id); });
};
