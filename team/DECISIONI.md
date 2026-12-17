# Decisioni prese (solo da Gianmarco)

- 2026-11-18 · Fine Turno: Rotazione Stati → scarto volontario con Eco → escono le carte a 0° → ruotano le altre (Q1).
- 2026-11-18 · Movimento: ogni passo che parte da una casella adiacente a un nemico costa 2 PM (Q12).
- 2026-11-18 · Carte gratuite giocabili con un dado attivo, ma non mentre una carta è aperta (Q3).
- 2026-11-18 · Amplificazione: +1 una volta per carta, solo sull'attacco (Q6).
- 2026-11-18 · Soglia: i nemici della stanza successiva non si vedono, solo un presagio.
- 2026-11-18 · Blasphemous non è il riferimento visivo; in prova le direzioni B e C.
- 2026-11-20 · Grafica rimandata: le prove B e C non convincono. Il team lavora solo nello stile attuale (bug, UX, bilanciamento). Niente generazioni PixelLab.
- 2026-11-22 · Interfaccia da riscrivere da zero (creativa ma efficace, che esalti il gioco, non standard), poi tutorial più semplice e guidato. Team riorganizzato a batch: stratega (Fable), ricercatore UX, designer, sviluppatori, collaudatore, playtester con profili. Gianmarco approva i mockup prima dello sviluppo.
- 2026-11-22 · Interfaccia: la Luce è una risorsa interiore, non l'illuminazione della scena (niente candela). Niente "miccia" sulla Sequenza. Le carte devono essere vere carte, una mano zoomabile. Lo schema di layout di CLAUDE.md §7 non vincola l'esplorazione. L'interfaccia si valuta anche sul flusso di gioco e sulla funzionalità, non solo sul gusto.
- 2026-12-17 · ~~Voce 32: Veglia e Buio in stand-by, sempre 1 Sosta~~ → superata dalla correzione sotto.
- 2026-12-17 (correzione, playtest della v4) · Voci 32 e 33: la Veglia resta ACCESA come nella v4: tempo limite, Buio −1 PT oltre la Veglia, alla Soglia 2 Soste se la stanza è chiusa in tempo, 1 altrimenti. `runConfig.veglia.enabled = true`; l'interruttore resta per le prove (`?veglia=off`). Il "buio" da mettere in stand-by era l'oscuramento visivo della stanza con la distanza (punto UI 4), non la Veglia.
- 2026-12-17 · Voce 9 APPROVATA con modifica: i nemici comuni dello stesso tipo condividono un solo dado; quando tutti i nemici di quel tipo sono morti, il dado sparisce dalla Sequenza. Da implementare.
- 2026-12-17 · Voce 15 APPROVATA così com'è: Attacco Base, la prima Azione (1 Danno gratuito, una volta) si usa in qualunque finestra libera, anche senza dado.
- 2026-12-17 · Voce 19 (Amplificazione): regola non toccata, la ricontrolla Gianmarco; il team verifica solo cosa fa il codice con Attacco Poderoso pagato con 🔥.
- 2026-12-17 · Testi delle carte e altre regole: non si toccano, li rivede Gianmarco a parte.

## Registro modifiche chiuso — 17/12 (sostituisce le indicazioni di regola precedenti dove sono in conflitto)

Numeri = voci del Registro modifiche (doc "TLN — Riordino del progetto e direzione"). Le "letture applicate" sono scelte del regista dove la decisione lascia un dettaglio aperto: sono implementate in modo isolato e restano **da confermare** (elenco anche in `team/DOMANDE.md`).

**Correzioni**
- [32] Veglia SÌ (tempo limite e candela), con la Sosta in più alla Soglia se chiudi in tempo ([33]); NIENTE −1 PT del Buio: oltre la Veglia non succede nulla.
- [19] Amplificazione: +1 Danno solo se tutti gli impulsi della carta vanno su un solo nemico, e solo con le carte d'attacco (Attacco Base, Tiro Mirato, Attacco Poderoso, Attacco Strategico). *Lettura applicata:* il +1 vale una volta per carta, sull'attacco pagato con 🔥; contano solo gli impulsi spesi in danni; se la carta ha già colpito un altro nemico il +1 non c'è, e dopo il +1 gli attacchi della carta possono andare solo su quel nemico.

**Cambiate**
- [9] Un dado comune per tipo di nemico; sparisce quando i nemici di quel tipo sono tutti morti (con un dado per nemico Carica Furiosa diventa inusabile). Già implementata il 17/12 con le letture in `team/DOMANDE.md`.
- [37] I PT restano anche sopra 6 all'ingresso in stanza (niente tetto).
- [26] I nemici evitano le trappole, tranne quando attraversarle permette loro di attaccare; se la trappola li ucciderebbe, la evitano sempre.
- [18] Distorsione genera Collisione: muovi il nemico verso l'ostacolo, poi il giocatore decide se spendere i punti rimasti nell'impatto. *Lettura applicata:* ogni punto speso nell'impatto = 1 danno da Collisione (a chi è spostato e, per la [41], a ciò contro cui sbatte).

**Approvate con nota**
- [15] Ok (Attacco Base: 1 Danno gratuito, una volta, anche senza dado). Ma se usi prima il danno gratuito e poi attivi il dado, la carta NON deve essere scartata (bug): una carta aperta in finestra libera resta aperta quando attivi il dado.
- [11] Ok (Azioni "1 X:" ripetibili finché il dado ha impulsi), e si possono selezionare più impulsi alla volta.
- [24] Per ora nessuna linea di vista.
- [7] Testo: la carta a 0° resta in Plancia e copre lo slot "fino alla relativa fase di Fine Turno".
- [20] Ok (Conversione Oscura in 🔥: 1 PT per impulso + 1 PT una volta), ma va resa chiara in gioco.
- [30] Ok; il Braciere fa anche Collisione, e va spiegato in gioco.
- [25] Il Contrattacco vale solo se il nemico è a portata dopo lo spostamento. *Lettura applicata:* a portata = adiacente al giocatore alla fine dell'azione del nemico (spinte comprese).
- [38] Da strutturare meglio: dopo il tutorial, suggerimenti in base a carte e dadi scelti; spiegare anche le manovre base.

**Approvate così:** 1, 2, 3, 4, 5, 6, 8, 10, 12, 13, 14, 16, 17, 21, 22, 23, 27, 28, 29, 31, 33, 34, 35, 36.

**Nuove regole**
- [39] Carica Furiosa: fai tutto il danno dei dadi (somma degli impulsi dei due dadi) se percorri almeno 3 caselle in linea retta prima di ingaggiare il nemico. *Lettura applicata:* sotto le 3 caselle resta la regola di prima (danno = caselle percorse).
- [40] Diniego Sismico: nessun danno gratis; prima scegli quanti impulsi usare, poi si fa il movimento. *Lettura applicata:* N ✊ = il nemico è spinto di N caselle in linea retta lontano da te, nessun danno diretto; se sbatte contro un ostacolo, Collisione con i punti rimasti come nella [18].
- [41] Collisione: prende danno anche ciò contro cui si sbatte, se ha punti vita. Colonne e Bracieri hanno punti vita (valori proposti, **da provare**: Colonna 4 HP, Braciere 3 HP); a 0 HP l'ostacolo sparisce e la casella diventa libera.
- [42] Selezione: si sceglie cosa scartare, non cosa tenere; gli scarti generano la Luce per confermare la Sequenza; se non basta, si scarta fino a pareggiare i costi. *Lettura applicata:* economia degli scarti invariata (🔥 → +1 Luce, ✊ → +1 PM, 🔮 → +1 PT); la conferma è bloccata finché la Luce non copre i dadi tenuti negli slot coperti.
- [43] Revisione dei testi di tutte le carte: la fa Gianmarco in un altro momento; il team NON tocca i testi delle carte (anche dove ora non corrispondono più alla regola: elenco in `team/DOMANDE.md`).
- Il canone (cartella `canone/`) lo prepara un'altra sessione: il team non tocca `docs/` né crea `canone/`.

## Risposte ai "da chiarire" — 17/12 (valgono per canone e demo; sostituiscono le letture applicate dove sono in conflitto)

- [9] Nella demo del 22/11 c'era un dado per ogni nemico vivo; la regola decisa è un dado comune per tipo. Le letture di dettaglio (posizione in Sequenza, stessa faccia per tutti, Stordito solo su quel nemico) restano **da provare**. Nessuna compensazione della difficoltà per ora.
- [39] "Tutto il danno" = somma dei due dadi.
- [40] Se l'Azione non ha alcun danno gratis va bene così; prima si sceglie quanti impulsi usare, poi si fa il movimento.
- [41] Valori di danno e punti vita di Colonne e Bracieri proposti dal team, **da provare** (Colonna 4 PV, Braciere 3 PV, 1 danno per punto d'impatto a entrambi). Distrutti spariscono e al loro posto resta **terreno accidentato** (2 PM per entrarci). Un Braciere distrutto NON lascia al buio. Le fonti di luce sono un tema separato, da gestire più avanti.
- [18] Il danno dell'impatto è pari ai 🔮 rimasti; vale contro bordo, unità e ostacoli.
- [19] Il +1 vale se si usano tutti i 🔥 disponibili fino al passaggio al dado successivo; è uno per dado. Tutte le azioni fisiche si possono pagare con 🔥, ma solo quelle che fanno danno d'attacco diretto danno il +1. (Sostituisce "una volta per carta, un solo nemico".)
- [42] Gli scarti li sceglie il giocatore; il gioco fa i calcoli e lascia andare avanti solo se i conti tornano. Interfaccia: mostrare quanto si spende e quanto si guadagna per ogni dado, selezionato o no, e spiegare perché non si può andare avanti.
- [26] Se la trappola lo ucciderebbe, il nemico non potrebbe attaccare, quindi non ci passa.
- [25] "A portata" = adiacente, in questa demo.
- [12/15] La finestra del danno gratuito è una particolarità della demo e vale solo per Attacco Base (l'unica carta con un effetto usabile senza dado).
- [11] Un clic ripete la stessa Azione con più impulsi; se ne usi solo una parte, puoi fare un'altra Azione, sempre aggregando gli impulsi.
- [32] Oltre la Veglia non succede nient'altro: si perde solo la Sosta in più. Togliere ogni suggerimento "al Buio perderai 1 PT".
- [Eco Pesca 1] La mano arriva a 6: la carta pescata dall'Eco si aggiunge oltre la pesca fino a 5.
- [24] Niente linea di vista per ora.
- [20] È un problema di interfaccia; la regola resta.
- [38] Tutorial: valgono le indicazioni già date.

- [39] **Chiusa (17/12):** sotto le 3 caselle in linea retta il danno è pari al più alto dei due dadi; da 3 caselle in su, la somma dei due dadi. Implementata in `card_effects_free.js`.

**Altre risposte (17/12, dopo la chiusura della [39])**
- [19] Restano entrambe le condizioni: tutti i 🔥 disponibili usati fino al passaggio di dado E tutti gli attacchi di quel dado sullo stesso nemico. Diniego Sismico NON prende il +1. Con l'Amplificazione il danno diventa di tipo Fuoco. Implementata: il +1 va sull'attacco che spende l'ultimo 🔥 del dado.
- [40] Impulsi divisi tra caselle di spinta in linea retta e punti d'impatto, come la Distorsione (già così).
- [41] Colonne e Bracieri prendono danno solo dalle Collisioni; PV Colonna 4, Braciere 3 (**da provare**). Il terreno accidentato vale anche per i nemici; partendo accanto a un nemico entrarci costa 2 PM (vale il costo più alto, non si sommano); il PM Salto lo attraversa senza costo in più.
- Correzione (a): le trappole fanno Danni Diretti, che ignorano gli Scudi; il nemico valuta se la trappola è mortale senza contare gli Scudi (HP ≤ danno della trappola).
- Correzione (b): l'eccezione "la carta resta aperta quando attivi il dado" vale solo per Attacco Base (già così).

## Aperte

- **Stile definitivo:** rimandato. Quando si riprende: prima 3–4 immagini di riferimento scelte da Gianmarco, poi obiettivo dell'art director, poi nuove prove.
- **Difficoltà:** la demo risulta più facile dell'obiettivo (run completa 70% su 500 run, sia slot demo sia rev11, contro ~52%, stanze di 5–6 turni contro 6–7).
