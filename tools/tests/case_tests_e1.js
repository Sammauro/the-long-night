// Casi mirati delle voci 26 e 39 (Registro modifiche 17/12): IA e trappole, Carica Furiosa
var H = require('./helpers');

module.exports = function (TLN, check, section) {
  var E = TLN.engine, S = E.state;
  function ex(G, c) { var r = E.execute(G, c); if (!r.ok) console.log('    (rifiutato ' + c.type + ': ' + r.error + ')'); return r; }

  section('Voce 39 — Carica Furiosa: da 3 caselle in su la somma dei dadi, sotto il più alto');
  [[3, 5], [2, 3], [1, 3], [4, 5]].forEach(function (cs) {
    var dist = cs[0], want = cs[1];
    var G = H.custom(TLN, { player: [1, 1], enemies: [{ type: 'zombie', at: [8, 6] }] });
    G.seq = [{ uid: 'b', kind: 'vigore', owner: 'P', value: 3, bonus: 0, state: 'pending' }, { uid: 'c', kind: 'vigore', owner: 'P', value: 2, bonus: 0, state: 'pending' }];
    var line = E.freeCards.chargeLine(G, 5, 5), end = line[dist - 1];
    var z = S.unitById(G, 'Z1');
    z.pos = G.grid.neighbors(end).filter(function (c) { return S.isFree(G, c) && !line.some(function (l) { return E.hex.same(l, c); }); })[0];
    ex(G, { type: 'FREE_CARD', card: H.give(TLN, G, 'cu'), dice: ['b', 'c'], dir: 5, dist: dist, target: 'Z1' });
    check(z.hp === 6 - want, 'Carica da ' + dist + ' caselle con dadi 3+2: danno ' + (6 - z.hp) + ' (atteso ' + want + ')');
  });

  section('Voce 26 — i nemici evitano le trappole, salvo per attaccare');
  function room(trapAt, enemyHp) {
    var G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [4, 2], hp: enemyHp }], terrain: [{ type: 'trap', at: trapAt }] });
    return G;
  }
  var pick = function (a) { return a[0]; };
  // Zombie a 3 caselle: la linea diretta passa per la trappola; il giro lungo costa troppo per attaccare ma la trappola non uccide
  var G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [4, 2] }], terrain: [{ type: 'trap', at: [3, 2] }, { type: 'trap', at: [2, 2] }] });
  var z = S.unitById(G, 'Z1'), pth = E.ai.planApproach(G, z, pick) || [];
  check(!pth.some(function (c) { return S.hasTrap(G, c); }) || (G.grid.distance(pth[pth.length - 1], G.player.pos) <= 1), 'senza bisogno di attaccare il percorso evita le trappole (' + JSON.stringify(pth) + ')');
  // Trappola che uccide: evitata anche per attaccare
  G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [3, 2], hp: 3 }], terrain: [{ type: 'trap', at: [2, 2] }, { type: 'trap', at: [2, 1] }, { type: 'trap', at: [2, 3] }] });
  z = S.unitById(G, 'Z1'); pth = E.ai.planApproach(G, z, pick) || [];
  check(!pth.some(function (c) { return S.hasTrap(G, c); }), 'trappola letale (HP 3 ≤ 3): sempre evitata');
  // Trappola non letale ma attraversarla permette di attaccare: la attraversa
  G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [3, 2] }], terrain: [{ type: 'trap', at: [2, 2] }, { type: 'trap', at: [2, 1] }, { type: 'trap', at: [2, 3] }] });
  z = S.unitById(G, 'Z1'); pth = E.ai.planApproach(G, z, pick) || [];
  check(pth.length > 0 && G.grid.distance(pth[pth.length - 1], G.player.pos) <= 1, 'trappola non letale e unica via per attaccare: attraversata (' + JSON.stringify(pth) + ')');
  // Correzione 17/12: la trappola fa Danni Diretti, gli Scudi non contano per valutare se è letale
  G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [3, 2], hp: 3 }], terrain: [{ type: 'trap', at: [2, 2] }, { type: 'trap', at: [2, 1] }, { type: 'trap', at: [2, 3] }] });
  z = S.unitById(G, 'Z1'); S.addStatus(G, z, 'shield', 2, 'prova');
  pth = E.ai.planApproach(G, z, pick) || [];
  check(!pth.some(function (c) { return S.hasTrap(G, c); }), 'trappola letale anche con 2 Scudi (HP 3 ≤ 3, gli Scudi non contano): evitata');
  // Voce 41 (17/12): terreno accidentato 2 PM a piedi, nessun costo in più con il PM Salto
  G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [6, 6] }] });
  var rc = G.grid.neighbors([1, 2]).filter(function (c) { return S.isFree(G, c); })[0];
  G.terrain[rc[0] + ',' + rc[1]] = { type: 'rough', at: rc.slice() };
  G.player.pm = 1; G.player.jump = 0;
  check(!E.resolution.reachable(G)[rc[0] + ',' + rc[1]], 'terreno accidentato: con 1 PM non ci entri (costa 2)');
  G.player.pm = 0; G.player.jump = 1;
  check(!!E.resolution.reachable(G)[rc[0] + ',' + rc[1]], 'terreno accidentato: con 1 PM Salto ci entri (nessun costo in più)');
  // Nessuna trappola in mezzo: percorso invariato
  G = H.custom(TLN, { player: [1, 2], enemies: [{ type: 'zombie', at: [4, 2] }] });
  z = S.unitById(G, 'Z1');
  check((E.ai.planApproach(G, z, pick) || []).length === 2, 'senza trappole: percorso normale (2 passi)');
};
