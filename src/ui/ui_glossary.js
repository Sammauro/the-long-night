// THE LONG NIGHT — glossario condiviso: SOLO testi e corrispondenze (nessuna logica di gioco).
// Fonti: docs/regole_v0041a.md, docs/BRIEF_demo_claudecode.md, DEMO.md, team/DECISIONI.md, hints.js.
// Lo usano le parole chiave sulle carte (punto 1), i gettoni di stato (2), gli elementi della mappa (3) e la scheda nemico (9).
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};

  // L'ordine conta: vulnFire prima di vuln, ruotaTutte prima di ruota (il tratto trovato non si riusa).
  var entries = [
    { id: 'gratis', title: 'Gratis', match: /\bGratis\b/i,
      text: 'Non costa impulsi. Si usa una volta sola per carta. L\'Azione gratuita di Attacco Base si usa in qualunque finestra libera, anche senza dado attivo.' },
    { id: 'finestra', title: 'Finestra libera', match: /finestra libera/i,
      text: 'Prima del primo dado, tra un dado e l\'altro, dopo l\'ultimo. Puoi muoverti, giocare carte gratuite e usare l\'Azione gratuita di Attacco Base.' },
    { id: 'scudo', title: 'Scudo', match: /Scud[oi]/i,
      text: 'Ogni Scudo assorbe 1 Danno, per forza, prima degli HP. Non ferma i Danni Diretti.' },
    { id: 'contrattacco', title: 'Contrattacco', match: /Contrattacco/i,
      text: 'Per ogni segnalino: quando un attacco nemico ti toglie HP, chi ti ha colpito subisce lo stesso danno (normale, assorbibile). Non si consuma; scade con la Rotazione Stati. Non vale sul danno da Collisione.' },
    { id: 'vulnFire', title: 'Vulnerabilità Fuoco', match: /Vulnerabilità Fuoco/i,
      text: 'I Danni Fuoco subiti sono raddoppiati (×2 per segnalino), prima degli Scudi. Non vale sui Danni Diretti.' },
    { id: 'vuln', title: 'Vulnerabile', match: /Vulnerabil(e|ità)/i,
      text: 'I danni non elementali subiti sono raddoppiati (×2 per segnalino), prima degli Scudi. Non vale sui Danni Fuoco né sui Danni Diretti.' },
    { id: 'stun', title: 'Stordito', match: /Stordi(sci|to)/i,
      text: 'Nemico: salta la sua prossima attivazione; lo stato si consuma. Tu: salti il tuo prossimo dado nella Sequenza, i suoi impulsi sono persi.' },
    { id: 'spingi', title: 'Spingi', match: /Spingi|spinge/i,
      text: 'Allontani il bersaglio di 1 casella: scegli tu una delle tre caselle più lontane da te. Se è occupata o è il muro: Collisione.' },
    { id: 'collisione', title: 'Collisione', match: /Collisione/i,
      text: 'Il bersaglio spinto resta dov\'è e subisce 1 Danno. Se ha urtato un\'unità, anche quella subisce 1 Danno. Contro un Braciere riceve anche Vulnerabilità Fuoco.' },
    { id: 'gittata', title: 'Gittata', match: /[Gg]ittata/,
      text: 'Il bersaglio deve essere entro quel numero di caselle. Non serve linea di vista.' },
    { id: 'diretto', title: 'Danni Diretti', match: /Dann[oi] Dirett[oi]/i,
      text: 'Vanno dritti agli HP: ignorano Scudi e Vulnerabilità.' },
    { id: 'fuocoDanno', title: 'Danni Fuoco', match: /Dann[oi] Fuoco/i,
      text: 'Raddoppiati dalla Vulnerabilità Fuoco, non dalla Vulnerabilità generica.' },
    { id: 'salto', title: 'PM Salto', match: /PM Salto/i,
      text: 'Un passo pagato con PM Salto attraversa una casella occupata (nemico, ostacolo, trappola) senza effetti. Non puoi fermarti su una casella occupata. I PM Salto non usati si perdono a fine turno.' },
    { id: 'pesca', title: 'Pesca', match: /[Pp]esca/,
      text: 'Prendi carte dalla cima del mazzo. Se il mazzo è vuoto, la pesca fallisce. Le carte pescate in Risoluzione si giocano subito.' },
    { id: 'ruotaTutte', title: 'Ruota tutte le CD', match: /Ruota tutte/i,
      text: 'Tutte le carte e i Sigilli in Plancia scendono di 1 CD.' },
    { id: 'ruota', title: 'Ruota 1 CD', match: /Ruota 1/i,
      text: 'Una carta o un Sigillo in Plancia scende di 1 CD e libera prima il suo slot. Scegli quale toccandolo in Plancia.' },
    { id: 'cono', title: 'Cono', match: /\bcono\b/i,
      text: '9 caselle davanti a te, in una delle 6 direzioni: 2 + 3 + 4 fino a gittata 3.' },
    { id: 'trappola', title: 'Trappola', match: /[Tt]rappol/,
      text: 'Si attraversa. Chi ci entra (a piedi, spinto o con Distorsione) subisce 3 Danni Diretti; poi la trappola sparisce. Non scatta con il Volo né con i PM Salto.' }
  ];
  // Voci senza corrispondenza nel testo: implicite o usate da altre parti dell'interfaccia
  var extra = [
    { id: 'cd', title: 'CD', text: 'Dopo l\'uso la carta resta in Plancia per quel numero di turni (ruotata di 90° per ogni CD) e copre uno slot.' },
    { id: 'eco', title: 'Eco', text: 'L\'effetto che ottieni scartando la carta a Fine Turno invece di giocarla.' },
    { id: 'cartaFuoco', title: 'Carta Fuoco', text: 'Le sue Azioni si pagano con 🔥. In Plancia va nello slot Fuoco se è libero, altrimenti in un posto standard.' },
    // Testo provvisorio: da confermare da Gianmarco dopo la voce 19
    { id: 'amplif', title: 'Amplificazione Elementale', text: 'Le Azioni ✊ di queste carte si possono pagare anche con 🔥. Un solo +1 Danno (tipo Fuoco) per dado: va sull\'attacco che spende l\'ultimo 🔥 del dado, se tutti gli attacchi di quel dado vanno sullo stesso nemico; quell\'attacco diventa di tipo Fuoco. I 🔥 spesi in altre Azioni contano per arrivare a zero. Diniego Sismico non prende il +1 (voce 19).' },
    { id: 'x', title: 'X', text: 'definizione in arrivo' },
    { id: 'corazza', title: 'Corazza', text: 'A ogni Lancio, se ha meno di 2 Scudi, li riporta a 2.' },
    { id: 'volo', title: 'Volo', text: 'Si sposta ignorando unità e ostacoli sul tragitto. Non attiva le trappole.' },
    { id: 'sigillo', title: 'Sigillo', text: 'Occupa uno slot come una carta in Cooldown. Un Eco che ruota le carte lo toglie prima.' },
    { id: 'dadoTipo', title: 'Dado condiviso', text: 'I nemici comuni dello stesso tipo condividono un solo dado; quando muoiono tutti, il dado sparisce dalla Sequenza.' }
  ];
  var byId = {};
  entries.concat(extra).forEach(function (e) { byId[e.id] = e; });

  // Elementi della mappa (punto 3). Il titolo viene da TLN.data.terrain[type].name.
  var TERRAIN = {
    column: 'Ostacolo: blocca il movimento. Un\'unità spinta contro la Colonna subisce Collisione. Distrutta, lascia terreno accidentato (2 PM per entrarci).',
    brazier: 'Ostacolo come la Colonna. Un\'unità spinta contro il Braciere subisce Collisione e riceve Vulnerabilità Fuoco. Fa luce. Distrutto, lascia terreno accidentato e la sua luce resta.',
    rough: 'Terreno accidentato: entrarci costa 2 PM. Non blocca e non fa danno. Resta al posto di una Colonna o un Braciere distrutti.',
    trap: 'Si attraversa. Chi ci entra (a piedi, spinto o con Distorsione) subisce 3 Danni Diretti; poi la trappola sparisce. Non scatta con il Volo né con i PM Salto.'
  };
  function terrain(type) {
    var d = TLN.data && TLN.data.terrain && TLN.data.terrain[type];
    return TERRAIN[type] ? { id: 'terr_' + type, title: d ? d.name : type, text: TERRAIN[type] } : null;
  }

  // Trova le parole chiave: [{id, from, to}] ordinate per posizione, senza sovrapposizioni
  function scan(text) {
    var taken = [], found = [];
    text = String(text || '');
    entries.forEach(function (e) {
      var re = new RegExp(e.match.source, 'gi'), m;
      while ((m = re.exec(text))) {
        var a = m.index, b = a + m[0].length;
        if (!m[0].length) { re.lastIndex++; continue; }
        if (taken.some(function (t) { return a < t[1] && b > t[0]; })) continue;
        taken.push([a, b]); found.push({ id: e.id, from: a, to: b });
      }
    });
    return found.sort(function (x, y) { return x.from - y.from; });
  }
  function find(text) {
    var out = [];
    scan(text).forEach(function (f) { if (out.indexOf(f.id) < 0) out.push(f.id); });
    return out;
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  // HTML con le parole chiave sottolineate: <span class="kw" data-kw="id">
  function markup(text) {
    text = String(text || '');
    var out = '', pos = 0;
    scan(text).forEach(function (f) {
      out += esc(text.slice(pos, f.from)) + '<span class="kw" data-kw="' + f.id + '">' + esc(text.slice(f.from, f.to)) + '</span>';
      pos = f.to;
    });
    return out + esc(text.slice(pos));
  }
  function cardText(def) {
    return [def.preText || ''].concat(def.actions.map(function (a) { return a.text; }), [def.postText || '', def.ecoText || '']).join(' \n ');
  }
  function hasX(def) {
    return def.actions.some(function (a) { return a.cost && Object.keys(a.cost).some(function (k) { return a.cost[k] === 'X'; }); });
  }
  // Voci di una carta: nell'ordine del testo, poi le implicite; max 4 salvo opts.all.
  // opts.amp: aggiunge Amplificazione (solo carta aperta con 🔥 attivo); opts.eco: aggiunge Eco (solo dettaglio).
  function forCard(def, opts) {
    opts = opts || {};
    var ids = find(cardText(def));
    function add(id) { if (ids.indexOf(id) < 0) ids.push(id); }
    if (ids.indexOf('spingi') >= 0) add('collisione');
    if (def.cd > 0) add('cd');
    if (def.fireSlot) add('cartaFuoco');
    if (opts.amp && TLN.data.cards.amplifiable.indexOf(def.id) >= 0) add('amplif');
    if (hasX(def)) add('x');
    if (opts.eco) add('eco');
    return opts.all ? ids : ids.slice(0, 4);
  }
  function get(id) { return byId[id] || null; }
  function html(id) {
    var e = byId[id]; if (!e) return '';
    return '<b class="tp-t">' + esc(e.title) + '</b><span class="tp-x">' + esc(e.text) + '</span>';
  }

  UI.glossary = { entries: entries.concat(extra), get: get, find: find, scan: scan, markup: markup, forCard: forCard, terrain: terrain, html: html };
})(typeof window !== 'undefined' ? window : globalThis);
