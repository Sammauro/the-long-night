// THE LONG NIGHT — suggerimenti contestuali (BRIEF 9.2). Ognuno compare una volta sola.
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  TLN.data = TLN.data || {};

  TLN.data.hints = [
    { id: 'firstWhisper',   text: 'Il Sussurratore non tocca i tuoi HP: consuma i PT. A 0 PT è Follia. Scartare il dado Terrore ti ridà 1 PT.' },
    { id: 'firstChoir',     text: 'Più Sussurratori, più forte il Coro. Abbattine uno per spezzarlo.' },
    { id: 'terrorCard',     text: 'Profondità Mente colpisce ovunque. Distorsione può trascinare un nemico su una trappola.' },
    { id: 'lightStolen',    text: 'La Falena mangia la tua Luce. Se non ne hai, morde.' },
    { id: 'firstSeal',      text: 'Il Sigillo occupa uno slot come una carta in Cooldown. Un Eco che ruota le carte lo toglie prima.' },
    { id: 'armorAbsorb',    text: 'La Corazza del Custode torna a 2 ogni turno. Danni Diretti e Vulnerabilità la superano.' },
    { id: 'lastVeglia',     text: 'La candela sta finendo. Se la stanza non è libera entro questo turno, alla Soglia avrai una sola Sosta.' },
    { id: 'slotCovered',    text: 'Dado bloccato: paga Luce, aspetta, oppure scarta una carta con Eco di rotazione.' },
    { id: 'planciaFull',    text: 'Plancia piena: questo turno puoi giocare solo carte senza Cooldown.' },
    // Aiuti dopo il tutorial (team/design/aiuti_regole_2026-12-17.md): scattano la prima volta che la regola serve
    { id: 'ampFire',        text: 'Hai impulsi 🔥: le carte Vigore si pagano anche con 🔥. Spunta «paga con 🔥» sulla carta aperta (se gli ✊ non bastano ma i 🔥 sì, lo fa da solo). Con Attacco Base, Tiro Mirato, Attacco Poderoso e Attacco Strategico il primo attacco pagato con 🔥 fa 1 danno in più (tipo Fuoco), ma solo se tutti gli attacchi della carta vanno su un solo nemico; il +1 vale una volta per carta. Le altre carte Vigore si pagano con 🔥 senza bonus.' },
    { id: 'fireOnly',       text: 'Le carte Fuoco si pagano solo con impulsi 🔥: serve un dado Fuoco attivo, oppure un 🔮 convertito in 🔥 con la Conversione Oscura. Gli ✊ non bastano.' },
    { id: 'fireSpot',       text: 'Una carta Fuoco con Cooldown va nello slot Fuoco se è libero; se è occupato prende un posto standard della Plancia (massimo 3).' },
    { id: 'convertDark',    text: 'Conversione Oscura (dado Terrore attivo): 1 🔮 + 1 PT → 1 impulso ✊ o 🔥. Verso 🔥, la prima conversione di quel dado costa 1 PT in più: per esempio 🔮→🔥 ×2 = 2 PT + 1 PT = 3 PT. Il costo totale è scritto sul pulsante; per la prima conversione in 🔥 ti chiediamo conferma prima di pagare. I 🔮 non convertiti servono solo a Profondità Mente e Distorsione.' },
    { id: 'tacticalMove',   text: 'Movimento Tattico (manovra base, dado ✊ attivo): 1 ✊ → +1 PM, senza aprire carte. Lo trovi tra le manovre in basso a destra; puoi ripeterlo finché hai ✊.' },
    { id: 'jumpPM',         text: 'I PM Salto si spendono come i PM, ma attraversano le caselle occupate e non fanno scattare le trappole. Quelli non usati si perdono a fine turno.' },
    { id: 'freeCards',      text: 'Le carte gratuite (Infusione Elementale, Carica Furiosa, Manipolazione Destino) non spendono impulsi: si giocano toccandole quando nessun dado è attivo e nessuna carta è aperta, cioè tra un dado e l\'altro.' },
    { id: 'counter',        text: 'Contrattacco: quando un attacco nemico ti toglie HP, chi ti ha colpito subisce lo stesso danno (normale). Ogni segno conta e non si consuma.' },
    { id: 'vuln',           text: 'Vulnerabile: ogni segno raddoppia i danni del suo tipo prima degli Scudi (generica: danni non Fuoco; Fuoco: solo danni Fuoco). I Danni Diretti non raddoppiano.' },
    { id: 'stunned',        text: 'Stordito: il nemico salta la sua prossima attivazione; gli altri nemici del suo tipo, che usano lo stesso dado, agiscono comunque.' },
    { id: 'trap',           text: 'La Trappola infligge 3 Danni Diretti a chi vi entra camminando, spinto o spostato (non a chi salta), poi sparisce.' },
    // Voce 38/30/41: manovre base, carte con meccanica mai spiegata, Collisione contro Braciere e Colonna. {hp:tipo} = punti vita letti da terrain.js
    { id: 'rangedShot',     text: 'Colpo a Distanza (manovra base, dado 🔥 attivo): 1 🔥 → 1 Danno a un nemico entro gittata 3. Premi la manovra in basso a destra, poi tocca il bersaglio. Non serve nessuna carta.' },
    { id: 'terrorPay',      text: 'Profondità Mente e Distorsione si pagano con gli impulsi 🔮 del dado Terrore attivo e con PT (X 🔮 + X PT per Profondità Mente, X 🔮 + 1 PT per Distorsione). Il numero X lo scegli tu, fino ai 🔮 che hai.' },
    { id: 'cardPoderoso',   text: 'Attacco Poderoso: 2 Danni, oppure Stordisci + Spingi 1, ma usarla ti rende Vulnerabile (ogni segno raddoppia i danni che subisci). Ha Cooldown 2.' },
    { id: 'cardStrategico', text: 'Attacco Strategico: 1 Danno per ✊. Quando chiudi la carta, per ogni danno inflitto agli HP ricevi +1 PM oppure +1 Scudo, a tua scelta. Ha Cooldown 2.' },
    { id: 'cardCone',       text: 'Cono di Fuoco: 2 🔥 → 2 Danni Fuoco a ogni nemico dentro il cono (gittata 3). Scegli la direzione del cono prima di confermare. Va nello slot Fuoco se è libero.' },
    { id: 'cardRange',      text: 'Tiro Mirato: gittata 2 di base; ogni ✊ speso in «+1 Gittata» la allunga prima di colpire, poi 1 ✊ per ogni Danno in gittata.' },
    { id: 'collisionBrazier', text: 'Il Braciere fa Collisione: chi ci sbatte subisce il danno e prende Vulnerabilità Fuoco; anche il Braciere subisce il danno ({hp:brazier} HP), a 0 sparisce.' },
    { id: 'collisionColumn',  text: 'La Colonna fa Collisione: chi ci sbatte subisce il danno; anche la Colonna subisce il danno ({hp:column} HP), a 0 sparisce e la casella si libera.' }
  ];

  // Condizioni di attivazione, pure sullo stato: le usa l'interfaccia (ui_coach) e i test
  var H = TLN.data.hintConditions = {};
  function cardsIn(G) {
    var list = G.hand.map(function (h) { return TLN.data.cards.byId[h.id]; });
    if (G.res && G.res.open) list.push(G.res.open.def);
    return list;
  }
  // Suggerimenti che dipendono dallo stato (fase Risoluzione)
  H.state = function (G) {
    var out = [];
    if (!G || G.phase !== 'RISOLUZIONE' || !G.res) return out;
    var r = G.res, pool = r.pool, cards = cardsIn(G), amp = TLN.data.cards.amplifiable;
    if (r.active && pool.fuoco > 0 && cards.some(function (d) { return amp.indexOf(d.id) >= 0; })) out.push('ampFire');
    if (G.hand.some(function (h) { return TLN.data.cards.byId[h.id].family === 'fuoco'; }) && !(r.active && pool.fuoco > 0)) out.push('fireOnly');
    if (r.active && pool.presagio > 0) out.push('convertDark');
    // REGOLA voce 38: manovre base e carte con meccanica non spiegata, quando servono
    if (r.active && pool.fuoco > 0) out.push('rangedShot');
    if (r.active && pool.presagio > 0 && cards.some(function (d) { return d.family === 'terrore'; })) out.push('terrorPay');
    if (r.open) { var oid = r.open.def.id; var byCard = { ap: 'cardPoderoso', as: 'cardStrategico', cf: 'cardCone', tm: 'cardRange' }; if (byCard[oid]) out.push(byCard[oid]); }
    if (r.active && pool.forza > 0 && G.player.pm === 0 && !G.player.jump) out.push('tacticalMove');
    if (!r.active && !r.open && G.hand.some(function (h) { var d = TLN.data.cards.byId[h.id]; return d.free && TLN.engine.cardFx.spotAfterClose(G, d) !== null; })) out.push('freeCards');
    return out;
  };
  // Suggerimenti che dipendono da un evento del motore
  H.event = function (ev) {
    var d = ev.data || {};
    if (ev.type === 'PLANCIA' && d.op === 'place' && TLN.data.cards.byId[d.card] && TLN.data.cards.byId[d.card].fireSlot) return 'fireSpot';
    if (ev.type === 'RESOURCE' && d.res === 'jump' && d.delta > 0) return 'jumpPM';
    if (ev.type === 'TRAP') return 'trap';
    // REGOLA voce 30/41: Collisione contro Braciere o Colonna
    if (ev.type === 'COLLISION' && d.against === 'brazier') return 'collisionBrazier';
    if (ev.type === 'COLLISION' && d.against === 'column') return 'collisionColumn';
    // REGOLA voce 38: primo dado Terrore tenuto in Selezione → Conversione Oscura
    if (ev.type === 'SELECTION_CONFIRMED' && (d.kept || []).some(function (x) { return x.kind === 'terrore'; })) return 'convertDark';
    if (ev.type === 'STATUS' && d.delta > 0) {
      if (d.status === 'counter' && d.unit === 'P') return 'counter';
      if (d.status === 'vuln' || d.status === 'vulnFire') return 'vuln';
      if (d.status === 'stun' && d.unit !== 'P') return 'stunned';
    }
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
