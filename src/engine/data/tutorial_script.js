// THE LONG NIGHT — Stanza 0, script del tutorial (BRIEF 9.1)
// Dadi: 'vigore:2' = d6 Vigore su faccia 2 · 'ai:zombie:1' = dado IA del TIPO Zombie (uno solo per tutti gli Zombie, voce 9) con faccia 1.
// I passi guidati sono letti da input/tutorial_driver.js:
//   allow: comandi ammessi (gli altri sono bloccati) · done: condizione che chiude il passo.
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  TLN.data = TLN.data || {};

  TLN.data.tutorialScript = {
    roomId: 'r0',
    seed: 20261116,
    scriptedTurns: 3,
    // Mano iniziale, poi cima del mazzo nell'ordine; il resto è mescolato.
    openingHand: ['ab', 'pa', 'sc', 'ds', 'af'],
    deckTop: ['ab', 'pa', 'as'],
    draws: { 1: ['ab', 'pa', 'sc', 'ds', 'af'], 2: ['ab', 'pa', 'as'] },
    sequences: {
      1: ['vigore:2', 'fuoco:1', 'fuoco:2', 'terrore:3', 'vigore:1', 'ai:zombie:1'],
      2: ['vigore:3', 'terrore:2', 'ai:zombie:1', 'fuoco:2', 'fuoco:2', 'vigore:1'],
      3: ['vigore:2', 'fuoco:2', 'fuoco:1', 'ai:zombie:2', 'terrore:1', 'vigore:2']
    },
    // Movimento fissato: turno 1, Z2 percorre R5E4 → R4E4 → R3E4
    forcedPaths: { '1:Z2': [[4, 4], [3, 4]] },
    steps: [
      { id: 1, text: 'Questa è la Sequenza, la fila di dadi in alto: i dadi tuoi e dei nemici si risolvono da sinistra a destra. Tocca un dado con il teschio ☠ per vedere cosa faranno i nemici: gli Zombie hanno un solo dado in comune e tutti fanno la stessa azione.',
        phase: 'SELEZIONE', allow: [{ type: 'INSPECT_DIE', ai: true }], done: { cmd: 'INSPECT_DIE' } },
      { id: 2, text: 'All\'inizio tieni tutti i dadi; per ogni dado, sotto c\'è il bonus che dà se lo scarti. Tocca i dadi che si illuminano per scartarli: 🔥1 (hai un solo slot Fuoco) e il Terrore, che scartato dà +1 PT. Restano ✊2, ✊1 e 🔥2.',
        allow: [{ type: 'SEL_TOGGLE' }, { type: 'INSPECT_DIE' }], done: { keep: ['vigore:2', 'vigore:1', 'fuoco:2'] } },
      { id: 3, text: 'Hai scartato il Terrore (+1 PT) e un 🔥 (+1 Luce). Premi «Conferma» in basso a destra.',
        allow: [{ type: 'SEL_CONFIRM' }, { type: 'SEL_TOGGLE' }, { type: 'INSPECT_DIE' }], done: { phase: 'RISOLUZIONE' }, keepLocked: ['vigore:2', 'vigore:1', 'fuoco:2'] },
      { id: 4, text: 'Hai 2 PM: tocca la casella evidenziata per spostarti accanto allo Zombie. Poi premi «Attiva ✊2» (basso a destra): i suoi impulsi si leggono in «Dado attivo · impulsi». Ogni Azione di carta o manovra li spende; finiti, il dado è consumato e passa il successivo.',
        allow: [{ type: 'ADVANCE', untilActive: 0 }, { type: 'MOVE', to: [2, 4] }, { type: 'INSPECT_DIE' }], done: { playerAt: [2, 4] }, highlight: [2, 4] },
      { id: 5, text: 'Tocca Attacco Base nella mano: si apre il riquadro a destra. Premi A1 (gratis) e tocca lo Zombie evidenziato; poi A2 (spende 1 ✊ del dado) e di nuovo lo Zombie, due volte.', textInactive: 'Prima attiva il dado ✊2: premi «Attiva ✊2» in basso a destra. I suoi 2 ✊ pagano le Azioni delle carte. Poi tocca Attacco Base nella mano.', needActiveMsg: 'Prima premi «Attiva ✊2» in basso a destra: senza dado attivo non hai ✊ per le Azioni.',
        allow: [{ type: 'ADVANCE', untilActive: 0 }, { type: 'OPEN_CARD', card: 'ab', needActive: true }, { type: 'USE_ACTION', target: 'Z1' }, { type: 'INSPECT_DIE' }], done: { dead: 'Z1' } },
      { id: 6, text: 'Z1 è caduto prima del dado degli Zombie: la sua azione non ci sarà. Gli altri Zombie, invece, agiranno comunque: il dado è uno solo per tutti e sparisce dalla Sequenza solo quando muore l\'ultimo Zombie. Premi il pulsante grande in basso a destra («Dado successivo», poi «Attiva 🔥2») per passare al tuo dado Fuoco.',
        allow: [{ type: 'ADVANCE' }, { type: 'CLOSE_CARD' }, { type: 'INSPECT_DIE' }], done: { activeKind: 'fuoco' } },
      { id: 7, text: 'Colpo a Distanza: premi «Colpo a Distanza» (basso a destra, 1 🔥 → 1 danno, gittata 3) e tocca Z2. Ripetilo con il secondo 🔥: gli impulsi rimasti si leggono in «Dado attivo».',
        allow: [{ type: 'MANEUVER', kind: 'ranged', target: 'Z2' }, { type: 'INSPECT_DIE' }], done: { hp: ['Z2', 3] } },
      { id: 8, text: 'Il prossimo dado è quello degli Zombie rimasti: Z2 sta per colpirti (Z3 si avvicinerà). Attiva il tuo dado ✊ (pulsante in basso a destra), tocca Parata nella mano e premi A1: spende 1 ✊ e dà +1 Scudo.',
        allow: [{ type: 'ADVANCE', untilActiveKind: 'vigore' }, { type: 'OPEN_CARD', card: 'pa' }, { type: 'USE_ACTION', action: 0 }, { type: 'INSPECT_DIE' }], done: { playerShield: 1 } },
      { id: 9, text: 'Ora lo Zombie colpirà e lo Scudo assorbirà il colpo. Premi il pulsante in basso a destra («Dado successivo» o «Continua») finché il turno finisce.',
        allow: [{ type: 'ADVANCE' }, { type: 'CLOSE_CARD' }, { type: 'INSPECT_DIE' }], done: { phase: 'FINE_TURNO', turn: 2 } },
      { id: 10, text: 'Fine Turno: prima di pescare puoi scartare carte per il loro Eco (la riga in basso sulla carta). Tocca Scatto: +2 PM. Poi premi «Scarta e prosegui».',
        allow: [{ type: 'ECO_DISCARD', card: 'sc' }, { type: 'INSPECT_DIE' }], done: { discarded: 'sc' } },
      { id: 11, text: 'Selezione: tocca i dadi che si illuminano per scartarli e tenere ✊3, ✊1 e un 🔥2, poi premi «Conferma».',
        allow: [{ type: 'ECO_DONE' }, { type: 'SEL_TOGGLE' }, { type: 'SEL_CONFIRM' }, { type: 'INSPECT_DIE' }], done: { phase: 'RISOLUZIONE' }, keepLocked: ['vigore:3', 'vigore:1', 'fuoco:2'] },
      { id: 12, text: 'Premi «Attiva ✊3», tocca Diniego Sismico nella mano e premi A1, poi tocca Z2. Z2 è già contro la colonna: scegli «Impatto 3 punti». Nessun danno gratis: ogni ✊ speso nell\'impatto fa 1 danno a Z2 e 1 alla colonna, che ha punti vita e può rompersi. Z2 cade.', textInactive: 'Prima attiva il dado ✊3: premi «Attiva ✊3» in basso a destra. Poi tocca Diniego Sismico nella mano e premi A1.', needActiveMsg: 'Prima premi «Attiva ✊3» in basso a destra: senza dado attivo non hai ✊ per l\'Azione.',
        allow: [{ type: 'ADVANCE', untilActive: 0 }, { type: 'OPEN_CARD', card: 'ds', needActive: true }, { type: 'USE_ACTION', target: 'Z2' }, { type: 'INSPECT_DIE' }], done: { dead: 'Z2' }, highlight: [4, 5] },
      { id: 13, text: 'Diniego Sismico ha Cooldown 1: premi «Chiudi carta» (riquadro a destra) e la carta si posa sulla Plancia, coprendo lo Slot 1 fino alla relativa fase di Fine Turno (quando la ruoti). Al prossimo turno uno dei tuoi d6 sarà bloccato.',
        allow: [{ type: 'CLOSE_CARD' }, { type: 'INSPECT_DIE' }], done: { planciaHas: 'ds' }, freeAfter: true },
      { id: 14, text: 'Lo Slot 1 è coperto: un ✊ è gratis, l\'altro costa 2 Luce. Scarta i dadi che si illuminano (i 🔥 e il Terrore: gli scarti ti danno la Luce che serve) e tieni i due ✊2; la Luce si paga da sola. Poi premi «Conferma».',
        phase: 'SELEZIONE', turn: 3, allow: [{ type: 'SEL_TOGGLE' }, { type: 'SEL_CONFIRM' }, { type: 'INSPECT_DIE' }], done: { phase: 'RISOLUZIONE' }, keepLocked: ['vigore:2', 'vigore:2'] },
      { id: 15, text: 'Ora tocca a te. Elimina l\'ultimo Zombie: attiva un dado, apri una carta o usa una manovra; ti muovi toccando le caselle evidenziate.', free: true, done: { phase: 'WON' } },
      { id: 16, text: 'Mazzo e Plancia si azzerano. HP e PT restano. Scegli una Sosta.', at: 'SOGLIA', free: true, done: { cmd: 'SOGLIA_CHOOSE' } }
    ],
    // Verifica attesa (BRIEF 9.1), usata da tools/smoke.js
    expect: {
      endTurn1: { dead: ['Z1'], hp: { Z2: 3 }, at: { Z2: [3, 4] }, playerHp: 10, pm: 1, luce: 1, pt: 7 },
      afterStep12: { dead: ['Z2'], impulsesLeft: 0, columnHp: 1 },
      step14: { luceAtLeast: 3, planciaStd: [{ card: 'ds', cd: 0 }] }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
