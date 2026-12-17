// THE LONG NIGHT — terreno (BRIEF 5.5)
// REGOLA voce 41 — Colonna e Braciere hanno punti vita (valori proposti, da provare); il muro (bordo mappa) no.
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  TLN.data = TLN.data || {};

  TLN.data.terrain = {
    column:  { id: 'column',  name: 'Colonna',  blocks: true,  collision: true, onCollision: null, light: false, hp: 4 },
    brazier: { id: 'brazier', name: 'Braciere', blocks: true,  collision: true, onCollision: { status: 'vulnFire', n: 1 }, light: true, hp: 3 },
    trap:    { id: 'trap',    name: 'Trappola', blocks: false, collision: false, onEnter: { direct: 3, remove: true } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
