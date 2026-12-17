# Playtest del 17/12: 9 interventi sull'interfaccia (specifica per lo sviluppatore)

*Designer UX/UI, 17/12/2026. Ramo `prova-demo`. Interventi piccoli sull'interfaccia di oggi. Non è un rifacimento: niente concetti nuovi, nessuna regola o testo di carta modificato.*

File toccati: `src/ui/**`, `src/input/input_handler.js`, `src/rendering/{camera,unit_renderer,props,style,theme}.js`, `style_ui.css`, `style_mobile.css`, `index.html` (solo nuovi contenitori). `src/engine/**` **non si tocca** (unica eccezione possibile: nessuna).

Schermate dello stato attuale, cioè i problemi, in `shots/`:
- `attuale_desktop_cripta_luce0_scheda.png`: con Luce 0 gli zombie sono sagome nere e le colonne quasi invisibili. La scheda di Z5 sta nel pannello di destra e sulla mappa non c'è modo di capire quale zombie sia Z5.
- `attuale_desktop_sala_custode.png` e `attuale_telefono_sala_custode.png`: Scudi e stati appaiono solo come emoji minuscole nell'HUD e nell'elenco nemici, e sulla mappa non ci sono. I due "funghi" arancioni accanto agli zombie sono i **Bracieri** (R5E2, R5E5): ciotola e brace viste dall'alto.

> **Bloccante esterno (non fa parte dei 9 punti):** con il dado condiviso per tipo della voce 9, oggi in lavorazione in `dice_system.js` e `resolution.js`, la Sequenza mostra "null" sotto i dadi IA, la ✕ da "morto" sui dadi vivi e il pulsante "Continua (null)". `ui_sequence.js` (`dieEl`, `previewInfo`) e `ui_selection.js` (`nextLabel`) leggono ancora `d.owner`, che va sostituito con `d.enemyType` più i membri vivi (`TLN.engine.dice.members`). Va sistemato **prima** dei punti 2 e 9, che mostrano l'intento del nemico.

---

## Ordine di implementazione consigliato

| # | Punto | Stima | Perché in questa posizione |
|---|---|---|---|
| 1 | **5**: avviso sulla rotazione persa | S | Isolato, poco rischio, riguarda solo la Fine Turno |
| 2 | **8**: avanzamento automatico | S | Isolato. Esiste già metà del meccanismo (`UI.afterPlay`) |
| 3 | **4**: visibilità a distanza | S | Solo rendering, indipendente; rende possibili le schermate di collaudo degli altri punti |
| 4 | **G**: glossario condiviso (base di 1, 2, 3, 9) | S | Un solo posto per tutti i testi: si fa una volta sola |
| 5 | **1**: parole chiave accanto alla carta | M | Usa G |
| 6 | **2**: stati visibili e spiegati, targhette sulla mappa | M | Usa G. Crea lo strato delle targhette che segue le unità, riusato da 9 |
| 7 | **3**: suggerimento sugli elementi della mappa | S | Usa G e lo stesso componente suggerimento di 2 |
| 8 | **9**: scheda del nemico sopra il nemico | M | Usa G, la posizione su schermo di 2 e la voce 9 sistemata |
| 9 | **6**: spostare e ricentrare la mappa | M | Tocca input e camera: va collaudato insieme a tutto ciò che è ancorato alla mappa (etichette, targhette, scheda) |
| 10 | **7**: più impulsi in una volta | M | Logica di invio a catena. Va fatto dopo la verifica della voce 19 (Amplificazione), che ne cambia l'esito sugli attacchi |

Totale indicativo: 4 S + 5 M + G (S).

---

## G. Glossario condiviso (prerequisito di 1, 2, 3, 9)

**Nuovo file** `src/ui/ui_glossary.js` (in `manifest.js` dopo `ui_common.js`). Contiene **solo testi e corrispondenze**, nessuna logica di gioco. Esporta:
- `UI.glossary.entries`: `{ id, title, text, src, match }`, dove `match` è la RegExp che trova la parola nei testi delle carte;
- `UI.glossary.find(text)`: gli id trovati, nell'ordine in cui compaiono e senza doppioni;
- `UI.glossary.forCard(def)`: cerca in `preText`, nel testo delle Azioni, in `postText` ed `ecoText`, e aggiunge le voci implicite (sotto).
- `UI.tip`: un unico componente suggerimento (`#tip`, nuovo `<div>` in `index.html`) con `show(html, x, y | el)`, `hide()`, il posizionamento che resta dentro lo schermo e una larghezza massima di 260 px. Lo usano i punti 1, 2, 3 e 9.

I testi sono **esatti**: riprendono le fonti indicate e non vanno riscritti.

| id | Titolo | Testo | Fonte |
|---|---|---|---|
| `gratis` | Gratis | Non costa impulsi. Si usa una volta sola per carta. L'Azione gratuita di Attacco Base si usa in qualunque finestra libera, anche senza dado attivo. | DECISIONI voce 15; BRIEF §3 r.82; `card_effects.js` `usedOnce` |
| `finestra` | Finestra libera | Prima del primo dado, tra un dado e l'altro, dopo l'ultimo. Puoi muoverti, giocare carte gratuite e usare l'Azione gratuita di Attacco Base. | BRIEF §6.4 |
| `scudo` | Scudo | Ogni Scudo assorbe 1 Danno, per forza, prima degli HP. Non ferma i Danni Diretti. | Regole §6.2; BRIEF §6.6 |
| `contrattacco` | Contrattacco | Per ogni segnalino: quando un attacco nemico ti toglie HP, chi ti ha colpito subisce lo stesso danno (normale, assorbibile). Non si consuma; scade con la Rotazione Stati. Non vale sul danno da Collisione. | BRIEF §6.6; DEMO Q8 |
| `vuln` | Vulnerabile | I danni non elementali subiti sono raddoppiati (×2 per segnalino), prima degli Scudi. Non vale sui Danni Fuoco né sui Danni Diretti. | Regole §6.2, §6.1 |
| `vulnFire` | Vulnerabilità Fuoco | I Danni Fuoco subiti sono raddoppiati (×2 per segnalino), prima degli Scudi. Non vale sui Danni Diretti. | Regole §6.2 |
| `stun` | Stordito | Nemico: salta la sua prossima attivazione; lo stato si consuma. Tu: salti il tuo prossimo dado nella Sequenza, i suoi impulsi sono persi. | BRIEF §5.4; Regole §6.2 |
| `spingi` | Spingi | Allontani il bersaglio di 1 casella: scegli tu una delle tre caselle più lontane da te. Se è occupata o è il muro: Collisione. | BRIEF §6.8, D7 |
| `collisione` | Collisione | Il bersaglio spinto resta dov'è e subisce 1 Danno. Se ha urtato un'unità, anche quella subisce 1 Danno. Contro un Braciere riceve anche Vulnerabilità Fuoco. | BRIEF §6.8 |
| `gittata` | Gittata | Il bersaglio deve essere entro quel numero di caselle. Non serve linea di vista. | BRIEF D8 |
| `diretto` | Danni Diretti | Vanno dritti agli HP: ignorano Scudi e Vulnerabilità. | BRIEF §6.6; Regole §6.1 |
| `fuocoDanno` | Danni Fuoco | Raddoppiati dalla Vulnerabilità Fuoco, non dalla Vulnerabilità generica. | Regole §6.2 |
| `salto` | PM Salto | Un passo pagato con PM Salto attraversa una casella occupata (nemico, ostacolo, trappola) senza effetti. Non puoi fermarti su una casella occupata. I PM Salto non usati si perdono a fine turno. | BRIEF §6.7 |
| `pesca` | Pesca | Prendi carte dalla cima del mazzo. Se il mazzo è vuoto, la pesca fallisce. Le carte pescate in Risoluzione si giocano subito. | Regole §4.1; BRIEF §6.5 |
| `ruota` | Ruota 1 CD | Una carta o un Sigillo in Plancia scende di 1 CD e libera prima il suo slot. Scegli quale toccandolo in Plancia. | BRIEF §3 r.80, §5.4 (Sigillo) |
| `ruotaTutte` | Ruota tutte le CD | Tutte le carte e i Sigilli in Plancia scendono di 1 CD. | BRIEF §3 r.80; `cards.js` `md` |
| `cd` | CD | Dopo l'uso la carta resta in Plancia per quel numero di turni (ruotata di 90° per ogni CD) e copre uno slot. | Regole §4.2; BRIEF §6.3 |
| `eco` | Eco | L'effetto che ottieni scartando la carta a Fine Turno invece di giocarla. | Regole §4.1 |
| `cono` | Cono | 9 caselle davanti a te, in una delle 6 direzioni: 2 + 3 + 4 fino a gittata 3. | BRIEF §5.3 (Cono) |
| `trappola` | Trappola | Vedi il punto 3, testo "Trappola". | BRIEF §5.5 |
| `cartaFuoco` | Carta Fuoco | Le sue Azioni si pagano con 🔥. In Plancia va nello slot Fuoco se è libero, altrimenti in un posto standard. | BRIEF §6.5; `cards.js` (`fireSlot`, costi 🔥) |
| `amplif` | Amplificazione Elementale | Le Azioni di questa carta si possono pagare anche con 🔥: l'attacco diventa Fuoco e fa +1 Danno, una volta per carta. | BRIEF §5.3; DEMO Q6, Q16. **Testo provvisorio: da confermare da Gianmarco dopo la voce 19** |
| `x` | X | **testo da fornire da Gianmarco** (non c'è una definizione generale del costo X: quanti impulsi si possono scegliere e da quale dado) | (nessuna) |
| `corazza` | Corazza | A ogni Lancio, se ha meno di 2 Scudi, li riporta a 2. | BRIEF §5.4 |
| `volo` | Volo | Si sposta ignorando unità e ostacoli sul tragitto. Non attiva le trappole. | BRIEF §5.4 (Falena) |
| `sigillo` | Sigillo | Occupa uno slot come una carta in Cooldown. Un Eco che ruota le carte lo toglie prima. | `hints.js` `firstSeal` |
| `dadoTipo` | Dado condiviso | I nemici comuni dello stesso tipo condividono un solo dado; quando muoiono tutti, il dado sparisce dalla Sequenza. | DECISIONI voce 9 |

Corrispondenze (`match`, senza distinzione tra maiuscole e minuscole se non indicato): `gratis` → `/\bGratis\b/`; `finestra` → `/finestra libera/`; `scudo` → `/Scud[oi]/`; `contrattacco` → `/Contrattacco/`; `vulnFire` → `/Vulnerabilità Fuoco/` (va cercata **prima** di `vuln`, e il tratto trovato non si usa più per `vuln`); `vuln` → `/Vulnerabil(e|ità)/`; `stun` → `/Stordi(sci|to)/`; `spingi` → `/Spingi|spinge/`; `collisione` → `/Collisione/`; `gittata` → `/[Gg]ittata/`; `diretto` → `/Dann[oi] Dirett[oi]/`; `fuocoDanno` → `/Dann[oi] Fuoco/`; `salto` → `/PM Salto/`; `pesca` → `/[Pp]esca/`; `ruotaTutte` → `/Ruota tutte/` (prima di `ruota`); `ruota` → `/Ruota 1/`; `cono` → `/\bcono\b/`; `trappola` → `/[Tt]rappol/`.

Voci implicite in `forCard(def)`: `spingi` aggiunge `collisione`; `def.cd > 0` aggiunge `cd`; `def.fireSlot` aggiunge `cartaFuoco`; una carta in `TLN.data.cards.amplifiable` aggiunge `amplif` **solo sulla carta aperta e solo se il dado attivo ha 🔥**; una carta con `'X'` nel costo aggiunge `x`. `eco` non si aggiunge in automatico (la parola "Eco" è già sulla carta): compare solo nel dettaglio (tocco prolungato).

Al massimo **4** voci per carta, nell'ordine del testo. Le implicite vanno in coda.

Criteri: nessun testo del glossario compare scritto direttamente in altri file UI (`grep` sui titoli dà solo `ui_glossary.js`); nei test Node `UI.glossary.forCard(byId.ds)` restituisce `['spingi','ruota','collisione','cd']` ("Ruota 1 CD" è nell'Eco) e `forCard(byId.pa)` restituisce `['scudo','pesca','contrattacco']`.

---

## Punto 1: le parole chiave accanto alla carta, come in Magic

**Oggi:** `ui_cards.js` → `cardEl(def)` stampa il testo della carta così com'è. Sul telefono il testo delle Azioni è nascosto (`style_mobile.css`: `.card .acts{display:none}`). Il tocco prolungato (450 ms) o il tasto destro aprono `showCard(def)` (modale `#modal`, `.card-detail`) con la carta ingrandita e nient'altro. La carta aperta (`renderOpen`) mostra le Azioni come pulsanti. Nessuna parola chiave è spiegata da nessuna parte.

**Desktop**
- **Mano**: dopo 300 ms col puntatore sopra una carta compare una colonna di riquadri `kw-pop`, uno per voce di `forCard(def)`, accanto alla carta: a destra, oppure a sinistra se a destra mancano 260 px. È allineata in basso al bordo superiore della carta sollevata. Sparisce quando il puntatore esce dalla carta. I riquadri non intercettano il puntatore (`pointer-events:none`).
- **Carta aperta** (`#open-card`): nel testo dei pulsanti le parole chiave sono sottolineate a puntini (`<span class="kw" data-kw="id">`). Col puntatore sopra la parola compare il riquadro di quella sola voce, tramite `UI.tip`. Il clic sul pulsante resta com'è.
- **Dettaglio** (tasto destro): la modale mostra la carta ingrandita e, alla sua destra, la colonna con **tutte** le voci di `forCard(def)` più `eco`, senza il limite di 4.

**Telefono** (nessun passaggio del mouse)
- **Mano**: il tocco prolungato che esiste già (450 ms) apre il dettaglio con la carta ingrandita (220 px) e la colonna delle voci affiancata (larga 240 px, fino a 86vh, scorre dentro). A 844×390 ci stanno insieme (220 + 12 + 240 px). Un tocco ovunque chiude, come oggi.
- **Carta aperta**: sulla riga del titolo, un pulsante `ⓘ` da 44×44 px apre lo stesso dettaglio. Le parole sottolineate restano solo come segnale visivo, perché toccarle attiverebbe il pulsante.
- **Fine Turno**: è il momento in cui si leggono gli Eco ("Ruota 1 CD"), e il tocco prolungato apre il dettaglio anche qui. Oggi funziona già: va solo verificato.

**Aspetto** (stile di oggi, nessuna estetica nuova): fondo `var(--bg-panel)`, bordo sinistro di 3 px `var(--gold)`, titolo in grassetto `var(--gold)` a 13 px (12 px sul telefono), testo `var(--text)` a 12 px (desktop 13 px), interlinea 1.3. Compare con dissolvenza di 120 ms.

**Criteri di accettazione**
1. Desktop, puntatore 300 ms su Parata in mano: compaiono "Scudo", "Pesca" e "Contrattacco" con i testi esatti del glossario, accanto alla carta e senza uscire dallo schermo, anche con la carta più a destra.
2. Desktop, Diniego Sismico: "Spingi", "Ruota 1 CD" (dall'Eco), "Collisione" e "CD" (implicite).
3. Telefono 844×390, tocco prolungato su Distorsione: la carta ingrandita e la colonna sono entrambe intere e leggibili (testo ≥ 12 px). Compaiono "Trappola", "Pesca", "CD" e "X" (con "testo da fornire" finché Gianmarco non lo dà).
4. Carta aperta Attacco Base con un 🔥 attivo: la voce "Amplificazione Elementale" c'è; senza 🔥 nel dado attivo non c'è.
5. I riquadri non coprono mai il pulsante principale di `#controls` durante la Risoluzione. Se lo coprirebbero, vanno dall'altro lato.

**Rischi:** i riquadri sopra la mano possono coprire la Sequenza sul desktop basso (meno di 900 px di altezza): in quel caso si allineano in alto e si accorciano. Il testo di "Amplificazione" cambia con la voce 19.

---

## Punto 2: stati più visibili, con un riquadro che spiega l'icona

**Oggi**
- HUD: `ui_hud.js` → `render()` crea `<span class="st" title="Scudo">🛡2</span>`, emoji a 13 px (10 px sul telefono). La spiegazione esiste solo come `title`, cioè al passaggio del mouse, e non dice cosa fa lo stato.
- Nemici: `ui_enemy_panel.js` → `statuses(e)` fa lo stesso nella riga dell'elenco, a 9 px sul telefono.
- **Mappa: nessun indicatore** di HP, stati o sigla (Z1, Z2…). Quando uno stato si aggiunge, `ui_common.js` → `HANDLERS.STATUS` mostra per un attimo l'etichetta `fx.label` "+🛡 Scudo", che poi sparisce.
- Dati: `TLN.engine.state.STATUS_KINDS` e `u.status[k] = [Turno Attuale, Prossimo Turno]`. Alla Fine Turno `rotateStatus` fa scadere l'indice 1 e sposta l'indice 0 in 1.

**2a. Targhette sulla mappa** (nuovo `#unit-plates`, `<div>` in `index.html` subito dopo `#cell-labels`, z-index 4)
- Una targhetta per ogni unità viva, giocatore compreso, centrata sotto i piedi, nel bordo inferiore della sua casella: `TLN.render.scene.toScreen(worldPos.x, topY, worldPos.z)` + 10 px.
- Il riposizionamento si fa **a ogni fotogramma** con `TLN.render.scene.onUpdate`, così le targhette seguono i movimenti animati e lo spostamento della mappa (punto 6). Il contenuto invece si aggiorna in `UI.refresh()`.
- Contenuto, da sinistra a destra:
  - sigla (`Z1`; per il giocatore niente sigla), 12 px, `var(--text)`;
  - barra HP di 34×5 px, con `4/6` a 12 px;
  - gettoni di stato: icona `u.STATUS_ICON` più numero, alti 20 px (18 sul telefono), con bordo e fondo del colore dello stato: Scudo `var(--blue)`, Vulnerabile `var(--red)`, Vulnerabilità Fuoco `var(--fuoco)`, Stordito `var(--gold)`, Contrattacco `#9a7fd0`;
  - per il Custode un gettone fisso `Corazza 2` in grigio, quando gli Scudi vengono dalla Corazza. Basta mostrarlo sempre accanto agli Scudi.
- Al massimo 3 gettoni; oltre, `+n`.
- Le targhette dei nemici sotto la sagoma scura (punto 4) restano a piena luminosità: sono interfaccia.
- **Quando cambia uno stato** (`STATUS` con delta > 0; `DAMAGE` con `absorbed` > 0 per lo Scudo che si consuma; Rotazione Stati) il gettone pulsa: scala 1 → 1.35 → 1 in 400 ms. Se uno stato va a 0, il gettone si dissolve in 300 ms.
- Interazione:
  - **desktop**: la targhetta accetta il puntatore. Col puntatore su un gettone, dopo 200 ms, `UI.tip` mostra il riquadro di quello stato (2c). Il clic sulla targhetta vale come clic sull'unità (`UI.targeting.onCell(unit.pos)`).
  - **telefono**: `pointer-events:none`. Il tocco passa al canvas e apre la scheda del nemico (punto 9), che contiene le stesse spiegazioni.

**2b. HUD e elenco nemici**
- HUD: gli stati diventano gettoni come sulla mappa, alti 24 px. Sul desktop c'è anche il nome breve ("🛡 2 Scudi", "↩ 1 Contrattacco"); sul telefono solo icona e numero, a 12 px, con area di tocco di 44×44 px (padding o `::before` trasparente).
  - Desktop: puntatore sopra il gettone → riquadro (2c).
  - Telefono: tocco sul gettone → riquadro ancorato al gettone; un altro tocco ovunque lo chiude.
  - Il `title` attuale si toglie.
- Elenco nemici (`statuses(e)`): gli stessi gettoni a 18 px. Sul desktop, puntatore sopra → riquadro. Sul telefono l'elenco resta com'è: il tocco sulla riga apre la scheda (punto 9).
- `PM Salto` nell'HUD (`+1 Salto`): stesso riquadro con il testo `salto` del glossario.

**2c. Testo del riquadro di uno stato** (esatto)
```
<Titolo dal glossario> ×<totale>
<testo del glossario; per Stordito solo la frase "Nemico: …" oppure "Tu: …" secondo l'unità>
<se status[k][1] > 0>Di questi, <status[k][1]> scadono alla prossima Fine Turno.
```
La terza riga riprende la rotazione delle Regole §6.2 e `rotateStatus`. Contrattacco non ha la terza riga, perché il suo testo dice già "scade con la Rotazione Stati".

**Criteri di accettazione**
1. `?seed=7&room=r3`, poi dalla console `TLN.engine.state.addStatus(G, G.player, 'shield', 2)` e `refresh`: sotto l'Indagatore la targhetta mostra 🛡2 su fondo blu, leggibile a 844×390.
2. Ogni nemico vivo ha la targhetta con sigla e HP. Quando il nemico si muove, la targhetta lo segue durante l'animazione, senza scatti a fine movimento.
3. Desktop: puntatore sul gettone 🛡 dell'HUD → "Scudo ×2 / Ogni Scudo assorbe 1 Danno, per forza, prima degli HP. Non ferma i Danni Diretti."
4. Telefono: tocco sul gettone dell'HUD → stesso riquadro, ancorato al gettone e dentro lo schermo; un tocco altrove lo chiude.
5. Uno zombie che riceve Incassare: il gettone 🛡2 compare e pulsa.
6. Testo ≥ 12 px ovunque sul telefono (verifica con `getComputedStyle`).

**Rischi**
- Con nemici su righe adiacenti la targhetta di una fila può coprire i piedi della fila dietro. Si mitiga con targhetta stretta (≤ 90 px) e opacità 0.9.
- Le prestazioni sono trascurabili (≤ 6 unità, un `transform` per fotogramma).
- Le targhette non devono finire nelle schermate del tutorial che puntano a celle precise: vanno verificate con `ui_coach.js`.

---

## Punto 3: dire cos'è un elemento della mappa (trappola, colonna, "funghi")

**Oggi:** `input_handler.js` → `pointermove` chiama `TLN.render.hexes.setHover(c)` (una tinta sulla casella) e `UI.targeting.onHover(c)` (solo per il cono). Nessuna informazione. Il terreno sta in `G.terrain["r,e"] = {type, at}` e quando una trappola scatta lo cancella (`combat_resolver.js`). Le definizioni sono in `src/engine/data/terrain.js` e BRIEF §5.5.

Nella Sala del Custode (r3) i **"funghi" sono i due Bracieri** (`props.js` → `brazier()`: un piede stretto, la ciotola larga e la brace arancione, che dall'alto sembrano un cappello di fungo). Il suggerimento risolve l'equivoco col nome giusto. La forma non si cambia, perché la grafica è sospesa (DECISIONI 20/11).

**Comportamento**
- **Desktop**: puntatore fermo per 250 ms su una casella con terreno (`G.terrain[key]`) e **senza unità** → `UI.tip` vicino al puntatore (+16 px, −8 px, dentro lo schermo). Sparisce quando il puntatore esce dalla casella. Il terreno normale, cioè la casella vuota, non mostra nulla. Le caselle con unità sono gestite dai punti 2 e 9.
- **Telefono**: tocco prolungato (500 ms) su una casella con terreno → riquadro ancorato sopra la casella (`cellToScreen(c, 1.2)`), che resta 4 s o fino al tocco successivo. Il tocco prolungato **non** esegue l'azione della casella (oggi `pointerup` dopo `down.long` non fa nulla: va bene così). Va aggiunto in `input_handler.js` → `longT`: se non c'è un'unità e c'è terreno, `UI.tip`.
- Durante un puntamento (spinta, Distorsione) il suggerimento compare lo stesso: aiuta a scegliere.

**Testi esatti** (BRIEF §5.5, §6.8; il 3 della trappola viene da `terrain.trap.onEnter.direct`):
- **Colonna**: "Ostacolo: blocca il movimento. Un'unità spinta contro la Colonna subisce Collisione."
- **Braciere**: "Ostacolo come la Colonna. Un'unità spinta contro il Braciere subisce Collisione e riceve Vulnerabilità Fuoco. Fa luce."
- **Trappola**: "Si attraversa. Chi ci entra (a piedi, spinto o con Distorsione) subisce 3 Danni Diretti; poi la trappola sparisce. Non scatta con il Volo né con i PM Salto."

Titolo del riquadro = `TLN.data.terrain[type].name`. Questi tre testi stanno in `ui_glossary.js` (voci `terr_column`, `terr_brazier`, `terr_trap`).

**Criteri**
1. `?seed=7&room=r3`, desktop: puntatore su R5E2 → "Braciere" con il testo esatto; su R3E4 → "Trappola"; su una casella vuota → niente.
2. La Cripta: puntatore su R4E5 → "Colonna".
3. Telefono: tocco prolungato su R3E4 → riquadro "Trappola" sopra la casella, e il personaggio **non** si muove.
4. Dopo che la trappola è scattata, la casella non mostra più il riquadro.

**Rischi:** il tocco prolungato sulla casella entra in conflitto con il trascinamento della mappa (punto 6): il prolungato va annullato appena il dito si sposta di più di 12 px, cosa che oggi **non** succede.

---

## Punto 4: visibilità. Nemici, colonne, trappole e Bracieri sempre visibili

**Oggi** l'oscuramento con la distanza viene da tre meccanismi:
1. **Luci** (`lights.js` e `theme.lights`): ambiente, emisfero e luna sono deboli (0.18 / 0.22 / 0.22, ×0.45 al Buio della Veglia). La lanterna (`theme.lantern.curve(luce)`) ha raggio 4.2 + 1.25·Luce. Esagoni, colonne, ferro dei Bracieri e piastre delle trappole usano `MeshStandardMaterial`, quindi fuori dalla lanterna diventano quasi neri.
2. **Sagoma dei nemici** (`unit_renderer.js` → `update`): `b = clamp(1 − (dist − sight)/1.6, 0.06, 1)`, con `sight = 2.2 + 0.85·Luce`, e i Bracieri illuminano per 3 caselle. Il colore dello sprite va da `theme.sprite.darkTint` (0x101016) al bianco secondo `b`. Lo sprite `glow` (gli **occhi**) non viene tinto: è "l'effetto occhi", **da tenere**.
3. **Stile C** (`style.js`): i livelli di colore del dithering dipendono dalla Luce (`levelsFor`: 3 + 0.75·Luce, **2.2 al Buio**); `bodyUpdate` scurisce le figure con `0.15 + 0.85·b`. **Stile B** usa lo stesso percorso degli sprite dello stile base.

**Cambio** (un solo interruttore in `theme.js`, che rimette in stand-by l'oscuramento senza cancellarlo):
```
visibility: { fade: false, unitFloor: 0.6, propEmissive: 0.35, trapMinGlow: 0.65 }
```
Con `?buio=on` si torna a `fade: true` (comportamento di oggi) per i confronti. Il parametro si legge in `style.js`, che legge già `location.search`.
- `unit_renderer.js` → `update`: con `fade:false`, `b = Math.max(theme.visibility.unitFloor, b)`. Il nemico lontano resta riconoscibile (tipo, colore, postura), un po' più scuro, con gli occhi accesi. Il giocatore non cambia.
- `props.js`: la Colonna (`column`) e il ferro del Braciere (`brazier`) prendono `emissive: colore del materiale, emissiveIntensity: propEmissive`; la piastra della trappola prende `emissive: theme.trap.plate, emissiveIntensity: propEmissive`. Il glifo della trappola (`update`) passa a un'opacità minima di `trapMinGlow`: oggi va da 0.05 a 0.85, diventa da 0.65 a 0.95. La brace del Braciere è già `MeshBasic` e resta così.
- Esagoni (terreno normale): **invariati**. L'atmosfera resta, e le caselle raggiungibili sono già evidenziate in modo additivo.
- `lights.js`: nessun cambiamento. La lanterna resta legata alla Luce e il Buio della **Veglia** (−1 PT, `darkScale`) resta: è una regola attiva (DECISIONI 17/12). Con i minimi sopra, al Buio gli elementi restano comunque visibili.
- **Stile B**: nessun intervento dedicato, perché eredita il minimo dagli sprite.
- **Stile C**: in `levelsFor`, con `fade:false`, `lv = Math.max(3, lv)` anche al Buio; `bodyUpdate` eredita il minimo tramite `b`.
- Stili B e C solo "non si rompono" (DECISIONI 20/11: si lavora nello stile attuale).

**Criteri**
1. `?seed=7`, salta il tutorial (La Cripta), poi dalla console `G.player.luce=0; TLN.render.lights.setLuce(null,0,true)`. Tutti e 5 gli zombie hanno colori riconoscibili (verde, stracci) e occhi accesi. `TLN.render.units.view('Z5').sprite.material.color.getHSL({}).l >= 0.55`. Le due colonne si distinguono dal pavimento e il glifo della trappola si vede.
2. Lo stesso con `&buio=on`: aspetto identico a `shots/attuale_desktop_cripta_luce0_scheda.png`.
3. Buio della Veglia attivo (`TLN.render.lights.setDark(null,true)`): il criterio 1 vale ancora.
4. `?style=b` e `?style=c` con Luce 0: nemici e colonne visibili, nessun errore in console.

**Rischi:** l'emissione delle colonne sotto la luce del Braciere può dare colonne "piatte". Basta abbassare `propEmissive` (0.25–0.4), un solo numero da tarare a occhio con Gianmarco. Il minimo 0.6 è una proposta: se Gianmarco vuole i nemici **sempre a piena luce**, si mette `unitFloor: 1` e restano comunque gli occhi.

---

## Punto 5: avviso se scarto e la rotazione CD va persa

**Oggi** (`ui_cards.js` → `stage`, `setRotateTarget`; `ui_selection.js` → `endTurn`, `confirmDiscards`; motore `card_system.js` → `applyEco`, `defaultRotateTarget`, `rotateEntry`):
- Quando una carta con Eco "Ruota 1 CD" viene scelta per lo scarto, l'interfaccia mette **in silenzio** come bersaglio quella con il CD più basso (`defaultRotateTarget`). Se le carte ruotabili sono più di una, compare il messaggio "Tocca la carta in Plancia da ruotare", ma "Scarta e prosegui" funziona anche senza scelta.
- La rotazione **si perde davvero** in due casi, senza nessun avviso:
  - **(a)** non c'è nessuna carta o Sigillo in Plancia con CD > 0 (Plancia vuota, o solo voci a CD 0 che stanno per uscire): `rotateEntry` restituisce false;
  - **(c)** due Eco di rotazione puntano alla stessa voce a CD 1: la prima la porta a 0 e la seconda va a vuoto. Succede anche con la scelta automatica, perché `defaultRotateTarget` viene calcolato al momento della scelta, non dopo gli scarti precedenti.
- Nel caso **(b)**, più bersagli e nessuna scelta, la rotazione non si perde ma va su una carta che il giocatore non ha scelto e non sa quale sia.
- Manipolazione Destino ("Ruota tutte le CD") con la Plancia vuota non fa nulla, anche qui senza avviso.

**Cambio** (solo interfaccia):
- In `stage`, i bersagli si calcolano su una **Plancia simulata**: CD attuali meno le rotazioni già messe in coda in `st.staged`. Contano solo le voci che risultano ancora > 0.
- Sotto ogni carta scelta per lo scarto con Eco di rotazione compare un'etichetta (12 px), uno di questi tre testi esatti:
  - `ruota: <nome carta o "Sigillo"> (CD n → n−1)` (colore `var(--blue)`), se il bersaglio è stato scelto o assegnato;
  - `ruota: nessuna carta, andrà persa` (colore `#ff6a5a`), nei casi (a) e (c);
  - per Manipolazione Destino con la Plancia vuota: `ruota tutte: Plancia vuota, andrà persa`.
- La scelta automatica resta, ma si distingue da quella del giocatore: `entry.auto = true` finché il giocatore non tocca una carta in Plancia.
- **Al clic su "Scarta e prosegui"** (`confirmDiscards`), prima di inviare qualsiasi comando:
  - se c'è almeno una rotazione persa, (a) o (c), si apre `UI.choose` con il titolo **"Ruota 1 CD di «Scatto» andrà persa: in Plancia non c'è nessuna carta da ruotare."** e i pulsanti **"Scarta comunque"** (`main`) e **"Torna indietro"** (`ghost`). Con più carte, una riga per carta;
  - altrimenti, se c'è almeno una scelta automatica tra più bersagli possibili (b): **"Non hai scelto la carta da ruotare per «Scatto»: ruoterà «Diniego Sismico» (CD 1 → 0)."** con i pulsanti **"Va bene"** (`main`) e **"Scelgo io"** (`ghost`). "Scelgo io" rimette `st.mode = {kind:'ecoRotate', idx}` per quella voce e mostra la barra "Scegli la carta in Plancia da ruotare.";
  - con un solo bersaglio possibile nessuna domanda: l'etichetta basta.
- La regola non cambia: si può sempre scartare per gli altri effetti dell'Eco (PM, Luce).

**Telefono:** stessa finestra (`#modal`, pulsanti ≥ 44 px di altezza). Le etichette sotto le carte, alte 86 px in mano, vanno sopra la carta sollevata (`.card.staged`), a 12 px.

**Criteri**
1. Plancia vuota, Fine Turno, scelgo Scatto: sotto la carta compare "ruota: nessuna carta, andrà persa". "Scarta e prosegui" apre la finestra con "Scarta comunque" / "Torna indietro"; "Torna indietro" non scarta nulla.
2. In Plancia Diniego Sismico (CD 1) e Attacco Poderoso (CD 2); scelgo Scatto senza toccare la Plancia: etichetta "ruota: Diniego Sismico (CD 1 → 0)". Alla conferma, la finestra "Non hai scelto…"; con "Scelgo io" tocco Attacco Poderoso e l'etichetta diventa "ruota: Attacco Poderoso (CD 2 → 1)".
3. In Plancia una sola voce a CD 1; scelgo Scatto e Tiro Mirato: la seconda etichetta dice "andrà persa" e la finestra lo segnala.
4. Durante il tutorial (`UI.coach.blocking()`) la finestra non compare se il passo guidato prevede lo scarto: va verificato su `tutorial_script.js`.

**Rischi:** la simulazione deve riprodurre `rotateEntry` (CD > 0, −1). Se il motore cambia, l'avviso sbaglia. Va tenuta in una sola funzione `simulateRotations(G, staged)` in `ui_cards.js`.

---

## Punto 6: spostare e ricentrare la mappa

**Oggi:** `camera.js` usa una camera ortografica fissa (`create`: `st.base`, respiro e scossa; `fit`: inquadra la griglia nello spazio lasciato dall'interfaccia). Non c'è modo di spostarla. `input_handler.js`: in `pointerup`, se il puntatore si è spostato di più di 12 px il tocco viene ignorato; il tocco prolungato di 500 ms parte anche se il dito si muove (difetto).

**Cambio**
- `camera.js`: si aggiunge `st.pan = {x:0, z:0}` (unità di mondo). In `create`: `cam.position = base + (pan.x, 0, pan.z)`, `cam.lookAt(pan.x + sx·0.5, br·0.5, pan.z)`. Nuove funzioni:
  - `panBy(dxPx, dyPx)`: `pan.x −= dx·wpp`; `pan.z −= dy·wpp / sin(tilt)`, dove `wpp` è il numero di unità di mondo per pixel salvato da `fit`;
  - `recenter(animated)`: riporta `pan` a 0 in 250 ms ease-out;
  - `isPanned()`: vero se |pan| > 0.3.
  - Limiti: |pan.x| ≤ 6, |pan.z| ≤ 7, cioè circa mezza griglia, così la griglia non esce mai del tutto.
- `scene.loadRoom` chiama `recenter(false)`: a ogni nuova stanza la mappa riparte centrata.
- `input_handler.js`:
  - `pointerdown` sul canvas inizia un possibile trascinamento. Al primo `pointermove` con spostamento > 12 px: `drag = true`, si **annulla il tocco prolungato** (`clearTimeout(longT)`) e da lì ogni movimento chiama `panBy`. `pointerup` dopo un trascinamento non fa clic (come oggi). Serve `setPointerCapture` per non perdere il trascinamento fuori dal canvas.
  - Desktop: trascinamento con il tasto sinistro. Col cono attivo (`mode.step==='cone'`) il passaggio del mouse orienta il cono come prima e solo il trascinamento sposta. Frecce della tastiera: 40 px a pressione, solo se non c'è un campo di testo attivo. Tasto **C** ricentra.
  - Telefono: trascinamento con un dito. Il pizzico per lo zoom **non** è richiesto: lo zoom del browser è già bloccato dal viewport (`user-scalable=no` in `index.html`), ma sul canvas va aggiunto `touch-action:none`, che oggi non c'è in nessun CSS, altrimenti il trascinamento fa scorrere la pagina.
- Pulsante **ricentra**: nuovo `#recenter` (44×44 px, `position:fixed`, in alto al centro dell'area della mappa: `top:8px; left:50%`), icona `⌖`, sul desktop con la scritta "Centra". Compare **solo** quando `isPanned()` (dissolvenza di 150 ms). Al tocco `recenter(true)`. `title`/`aria-label`: "Ricentra la mappa".
- Tutto ciò che è ancorato alla mappa deve seguire:
  - `#cell-labels` (`app.js` → `refreshGrid`): da richiamare durante lo spostamento, al massimo una volta per fotogramma;
  - le etichette `fx` si riposizionano già a ogni fotogramma (`fx.js`);
  - targhette (punto 2) e scheda (punto 9): a ogni fotogramma;
  - i pulsanti "Collisione col muro" (`wallButtons`) usano `cellToScreen` solo per la freccia: sono corretti.

**Criteri**
1. Desktop: trascino la mappa di 200 px a destra → la griglia si sposta, i numeri di costo PM restano sulle caselle giuste, compare "Centra"; al clic la mappa torna centrata in circa ¼ s e il pulsante sparisce.
2. Dopo lo spostamento, il clic su una casella raggiungibile muove il personaggio **in quella casella** (la selezione segue la camera).
3. Telefono: trascino con un dito → la mappa si sposta e **non** si apre nessuna scheda o suggerimento. Un tocco breve funziona come prima.
4. Non riesco a portare la griglia completamente fuori dallo schermo.
5. Passaggio alla stanza successiva: mappa centrata.
6. La scossa (danno al giocatore) e il respiro funzionano anche con la mappa spostata.

**Rischi**
- Il conflitto tra tocco, tocco prolungato e trascinamento sul telefono è il punto delicato. Va collaudato su un dispositivo vero, non solo con l'emulazione.
- Il tutorial evidenzia celle precise: se il giocatore sposta la mappa resta corretto, perché tutto usa `cellToScreen`, ma va verificato.

---

## Punto 7: scegliere più impulsi in una volta

**Oggi** (`ui_selection.js` → `resolution`; `ui_cards.js` → `renderOpen`; `ui_targeting.js` → `startAction`, `onUnit`, `confirmPath`):

| Azione | Costo | Come si sceglie oggi |
|---|---|---|
| Profondità Mente (`pm`) | X 🔮 + X PT | Si sceglie il bersaglio, poi una finestra con le opzioni 1…n (`onUnit`, `kind:'direct'`). **È già "più impulsi insieme".** |
| Distorsione (`di`) | X 🔮 + 1 PT | Si traccia il percorso una casella alla volta; X = lunghezza del percorso; "Conferma (n 🔮 + 1 PT)" nella barra. **Già multiplo.** |
| Cono di Fuoco (`cf`) | 2 🔥 fissi | Un solo uso paga 2 🔥: nessuna scelta. |
| Movimento Tattico (manovra) | 1 ✊ → +1 PM | **Un tocco per impulso** (con ✊3 servono tre tocchi). |
| Conversione Oscura (manovra) | 1 🔮 + 1 PT → 1 ✊ o 🔥 (il primo verso 🔥 rende 1 PT) | **Un tocco per impulso.** |
| Colpo a Distanza (manovra) | 1 🔥 → 1 Danno, gittata 3 | Un bersaglio per tocco. |
| Azioni da 1 impulso ripetibili | Parata A1 (+1 Scudo), Parata A2 / Attacco Base A3 (pesca 1), Scatto A1 (+1 PM Salto), Tiro Mirato A1 (+1 Gittata) | **Un tocco per impulso** (il motore permette di ripetere un'Azione a pagamento: `o.next = c.action`). |
| Attacchi da 1 impulso ripetibili | Attacco Base A2, Tiro Mirato A2, Attacco Strategico, Attacco Poderoso A1, Attacco di Fuoco A1/A2 | Per ogni impulso: tocco sull'Azione, poi sul bersaglio. |
| Attacchi con spinta | Diniego Sismico, Attacco Poderoso A2 | Per ogni impulso: Azione, bersaglio, casella di spinta. |

Il fastidio di Gianmarco è nelle righe "un tocco per impulso". Le Azioni a costo X funzionano già, e restano come sono.

**Cambio** (nessun comando nuovo: l'interfaccia invia **N comandi uguali di fila**, esattamente come N tocchi):
- Sui pulsanti **senza bersaglio** (Movimento Tattico, Conversione Oscura, Parata A1/A2, Attacco Base A3, Scatto A1, Tiro Mirato A1) compare a destra un selettore di quantità `×N`, solo quando il massimo è ≥ 2. Massimo = impulsi del tipo pagante nel dado attivo, diviso il costo. Per la Conversione Oscura il massimo è limitato anche dai PT: non si propone una quantità che porti a 0 PT senza la conferma di `UI.confirmPT`.
  - Desktop: `−` / `+` (28 px) attorno al numero; rotella del mouse sul selettore.
  - Telefono: il selettore è **un solo bottone di 44×44 px** che a ogni tocco passa da 1 a 2, …, al massimo, e di nuovo a 1.
  - Il pulsante principale mostra l'effetto totale, testi esatti:
    - Movimento Tattico: `Movimento Tattico ×3 · 3 ✊ → +3 PM`
    - Conversione verso ✊: `🔮 → ✊ ×2 · 2 PT`
    - Conversione verso 🔥: `🔮 → 🔥 ×2 · <N − (convFire ? 0 : 1)> PT`. La prima conversione verso 🔥 di un'attivazione rende 1 PT, come dice già il pulsante attuale ("gratis (1 PT, +1 PT)").
    - Parata A1: `A1 ×2 · 2 ✊: +2 Scudi`; pesca: `×2 · 2 ✊: pesca 2 carte`; Scatto: `×2 · +2 PM Salto`; Tiro Mirato A1: `×2 · +2 Gittata`.
  - Valore iniziale del selettore: **1**, perché il gesto di oggi non deve cambiare. Il valore torna a 1 a ogni nuovo dado.
- Sugli **attacchi con un solo bersaglio** senza spinta (Attacco Base A2, Tiro Mirato A2, Attacco Strategico, Attacco Poderoso A1, Attacco di Fuoco A1/A2, Colpo a Distanza): stesso selettore. Si sceglie N, poi il bersaglio; l'interfaccia invia N comandi sullo stesso bersaglio e **si ferma** se il bersaglio muore o se un comando viene rifiutato. Gli impulsi non usati restano nel dado. Testo del pulsante: `A2 ×2 · 2 ✊: 1 Danno ×2 a un adiacente`.
- **Gli attacchi con spinta** (Diniego Sismico, Attacco Poderoso A2) restano **senza selettore**, perché ogni spinta cambia le posizioni e richiede una scelta.
- **Profondità Mente**: resta com'è (finestra 1…n). Unico ritocco: i pulsanti della finestra diventano `X = 1 · 1 🔮 + 1 PT → 1 Danno Diretto` e così via.
- Implementazione dell'invio: stesso schema di `confirmDiscards` in `ui_selection.js`. Un ciclo su `st.cmd.execute(cmd)` che si ferma al primo `!r.ok`, poi **un solo** `UI.play()`: gli eventi si accodano e si vedono in sequenza. Non si usa `UI.send` N volte, perché con `st.busy` viene bloccato ("Attendi").
- La conferma per i PT (`UI.confirmPT`) si chiede **una volta** sul totale.

**Criteri**
1. ✊3 attivo, Movimento Tattico `×3` → +3 PM con un solo tocco del pulsante e un solo `+3 PM` animato. Il registro mostra 3 righe come oggi.
2. 🔮4 attivo con 5 PT, conversione verso 🔥 `×2`: costo mostrato "1 PT"; dopo, PT = 4 e 🔥 = 2.
3. Parata aperta con ✊2, A1 `×2` → +2 Scudi.
4. Attacco Base aperto con ✊3 contro uno zombie a 2 HP senza Scudi, A2 `×3`: lo zombie muore al secondo colpo e resta 1 ✊ nel dado.
5. Diniego Sismico: il selettore non c'è.
6. Il selettore non compare quando il massimo è 1.
7. Telefono: il selettore è un bottone da 44 px e il testo del pulsante resta ≥ 12 px; con ×3 il pulsante va a capo senza uscire da `#side`.

**Rischi**
- **Voce 19**: oggi il motore applica l'Amplificazione (+1, danno Fuoco) solo al **primo** attacco pagato con 🔥 della carta (`card_effects.js`: `amp = … && !o.ampUsed`); i successivi pagati con 🔥 tornano danno normale. L'invio a catena riproduce esattamente i tocchi singoli, ma rende il comportamento più evidente. **Non va implementato sugli attacchi finché Gianmarco non chiude la voce 19.** La parte senza bersaglio si può fare subito.
- Attacco Strategico: la ricompensa si calcola alla chiusura sul totale, quindi è compatibile.

---

## Punto 8: opzione per passare da soli al dado successivo

**Oggi**
- `ui_common.js` → `st.autoContinue: true`, solo in memoria, quindi si perde a ogni ricarica.
- `ui_selection.js` → `resolution` mostra la casella "continua da solo se non ho PM né carte gratuite", **nascosta sul telefono** (`style_mobile.css`: `.auto{display:none}`).
- `app.js` → `UI.afterPlay`:
  - in finestra libera, se il dado successivo è del giocatore e non ci sono opzioni gratuite (`hasFreeOptions`), lo attiva dopo 120 ms, sempre e senza opzione;
  - se è un dado IA, con `autoContinue` lo fa agire dopo 650 ms.
- **Manca proprio** quello che chiede Gianmarco: quando il dado attivo ha speso tutti gli impulsi resta attivo, e serve "Dado successivo ␣" (`ADVANCE` → `deactivate`).

**Cambio**
- Un'unica opzione **"Avanza da solo"**, che sostituisce la casella di oggi e la estende. Si salva in `localStorage['tln_auto_advance']` (`'on'`/`'off'`), con `try/catch` come `tln_hints_seen` in `ui_coach.js`, e si legge all'avvio in `ui_common.js`. **Valore predefinito: acceso**, perché oggi `autoContinue` è già `true`; se Gianmarco lo preferisce spento basta cambiare una costante.
- Con l'opzione accesa, oltre a ciò che fa oggi per i dadi IA, `UI.afterPlay` **chiude il dado attivo** (`ADVANCE`) quando valgono **tutte** queste condizioni:
  - `G.phase === 'RISOLUZIONE'`, `G.res.active` e impulsi rimasti `forza + fuoco + presagio === 0`;
  - **nessuna carta aperta** (`!G.res.open`): anche a impulsi finiti una carta aperta può avere un'Azione gratuita o una scelta in chiusura, e chiuderla resta una decisione del giocatore;
  - nessuna scelta pendente: `!TLN.engine.cardFx.needsChoice(G)` (Attacco Strategico), `!st.mode` (puntamento in corso), finestra `#modal` non aperta, panoramica non aperta (`UI.tour.isOpen()`);
  - **non nel tutorial**: `!(UI.coach && UI.coach.state.driver && UI.coach.state.driver.active)`. Dopo "Salta il tutorial" il driver non è attivo e l'opzione vale;
  - `!st.busy`, `!G.over`, `!G.res.lastMove` (un "Annulla movimento" disponibile non si toglie da solo).
- Con impulsi rimasti **non scatta mai**, anche se nessuna Azione è pagabile: si sprecherebbero impulsi senza che il giocatore lo decida. Lì resta la conferma di oggi ("Restano n impulsi: passare al dado successivo?").
- Ritardo di **700 ms**. Intanto il pulsante principale mostra un riempimento da sinistra a destra (CSS `transition: background-size .7s linear`). **Qualunque** `pointerdown` o tasto premuto annulla quel singolo avanzamento: l'opzione resta accesa e il giocatore prosegue a mano. Dopo la chiusura del dado vale la logica di finestra libera che esiste già: se ci sono PM o carte gratuite il gioco si ferma lì.
- **Desktop**: casella in `#controls` con l'etichetta **"Avanza da solo"** e sotto, a 11 px, "passa al dado successivo quando hai speso tutti gli impulsi; fa agire i nemici se non hai PM né carte gratuite".
- **Telefono**: la casella diventa un pulsante di 44×44 px nella riga `.nav`, accanto al pulsante principale, con l'icona `⏩` e lo stato visibile (acceso: bordo `var(--gold)`, spento: grigio e barrato). `aria-pressed` e `title` = "Avanza da solo". Si toglie `.auto{display:none}`.

**Criteri**
1. Opzione accesa, ✊2 attivo, Movimento Tattico due volte → dopo ~0,7 s il dado si chiude da solo e la Sequenza passa al successivo.
2. Come sopra, ma tocco la mappa entro 0,7 s → il dado resta attivo.
3. Impulsi a 0 con una carta aperta → non avanza.
4. Opzione spenta → comportamento identico a oggi per i dadi IA (non agiscono da soli) e il dado attivo resta attivo.
5. Ricarico la pagina → l'opzione mantiene lo stato.
6. Nel tutorial guidato non avanza mai da solo.
7. Sul telefono il pulsante ⏩ è visibile in Risoluzione e cambia stato al tocco.

**Rischi:** l'avanzamento automatico subito dopo l'ultimo impulso speso su un attacco mortale può sovrapporsi all'animazione di vittoria. Lo evita la condizione `!st.busy`, perché parte solo a coda di eventi vuota.

---

## Punto 9: scheda del nemico sopra il nemico

**Oggi**
- `ui_enemy_panel.js` → `render` disegna `#enemy-sheet` **sotto l'elenco nel pannello destro** (desktop). Sul telefono la mette al centro dello schermo con fondo scuro (`style_mobile.css`, `box-shadow 100vmax`).
- Si apre con:
  - clic sul nemico in mappa (desktop, `ui_targeting.js` → `onCell`);
  - tocco prolungato in mappa (telefono, `input_handler.js`);
  - clic o tocco sulla riga dell'elenco.
- Contenuto: nome e sigla, HP, Mov, Gittata, Volo, Corazza, tabella d4.
- **Mancano**: gli stati, l'azione di questo turno e un legame visivo con il nemico in mappa (nessuna sigla in mappa: vedi `shots/attuale_desktop_cripta_luce0_scheda.png`).

**Cambio**
- `#enemy-sheet` diventa un **riquadro ancorato al nemico**:
  - posizione da `cellToScreen(e.pos, 1.4)` (altezza della testa), aggiornata a ogni fotogramma come le targhette;
  - si apre a destra del nemico se questo sta nella metà sinistra dello schermo, altrimenti a sinistra, con un triangolino di 8 px verso il nemico;
  - in verticale è centrato sul nemico e tenuto fra 8 px dall'alto e il bordo superiore di `#seq-row`, così non copre mai la Sequenza.
  - Larghezza 260 px sul desktop, 240 sul telefono. Altezza massima 60vh sul desktop, `calc(100vh − 120px)` sul telefono. Scorre dentro.
  - Nessun fondo scuro: la mappa resta visibile.
- La casella del nemico prende l'evidenziazione `select` (oro) finché la scheda è aperta, tramite `UI.targeting.highlights` con `st.selectedEnemy`. La riga corrispondente dell'elenco resta `.sel`.
- **Contenuto**, in quest'ordine:
  1. ritratto, `Zombie Z5` e ✕ (44×44 px sul telefono);
  2. barra HP `4/6`;
  3. riga caratteristiche: `Mov 2 · Gittata 3 · Volo · Corazza 2`, dove Volo e Corazza sono sottolineati con il riquadro del glossario (desktop: puntatore; telefono: tocco);
  4. **stati**: per ogni stato una riga con gettone e testo del riquadro 2c già scritto (non serve un altro tocco);
  5. **Questo turno**: se il dado del suo tipo è in Sequenza, `⚄ <faccia> · <icona> <nome azione>: <testo>` con fondo `#2a1515`. Se il nemico è Stordito: `Stordito: salta la sua attivazione.`;
  6. la tabella d4 di oggi, con **evidenziata** la riga della faccia uscita;
  7. per i nemici comuni (non il Custode), su una riga a 11 px, il testo `dadoTipo` del glossario.
- **Apertura e chiusura**
  - Desktop: clic sul nemico (senza puntamento in corso) apre o chiude la scheda; clic sulla riga dell'elenco apre la scheda **sul nemico in mappa**. Chiusura: ✕, Esc, clic sullo stesso nemico, oppure clic altrove sulla mappa, che chiude **ed** esegue normalmente il clic (es. un movimento).
  - Telefono: **tocco breve** sul nemico senza puntamento in corso apre la scheda. Oggi quel tocco non fa nulla (`if (!UI.st.touch)`), quindi la modifica è sicura. Durante un puntamento il tocco breve sceglie il bersaglio come oggi e il tocco prolungato apre la scheda. Chiusura: ✕ o tocco altrove, che sul telefono **chiude soltanto** e non muove, per evitare movimenti involontari.
  - Si chiude da sola se il nemico muore o se cambia la stanza.
- L'elenco nemici del pannello destro **resta** (panoramica di HP e intenti), senza la scheda sotto.

**Criteri**
1. Desktop, La Cripta: clic su Z5 in mappa → la scheda compare accanto a Z5 con il triangolino verso di lui, e la casella di Z5 è evidenziata in oro. Nel pannello destro non ci sono più schede.
2. Clic sulla riga "Zombie Z2" dell'elenco → la scheda si apre accanto a Z2 in mappa.
3. Lo zombie con Incassare uscito: la scheda mostra "Questo turno: ⚄ 4 · 🛡 Incassare: Fermo. +2 Scudi." e la riga 4 della tabella è evidenziata.
4. Zombie con 🛡2: la sezione stati contiene il testo esatto dello Scudo.
5. Telefono: tocco breve su uno zombie → la scheda si apre accanto, dentro lo schermo, senza coprire la Sequenza; tocco su una casella vuota → si chiude e il personaggio **non** si muove.
6. Nemico che si muove mentre la scheda è aperta → la scheda lo segue.
7. Testo ≥ 12 px sul telefono, ✕ ≥ 44 px.

**Rischi**
- Sul telefono una scheda di 240 px accanto a un nemico al centro può coprire il personaggio. È accettabile (si chiude con un tocco), ma va guardato nelle schermate di collaudo.
- Dipende dalla correzione della voce 9 nella Sequenza (bloccante esterno in cima).

---

## Riepilogo per il collaudatore

- Prove: `?seed=7` → "Salta il tutorial — La Cripta" (punti 1, 2, 4, 5, 6, 7, 8, 9) e `?seed=7&room=r3` (punti 3, 4 con i Bracieri, 9 con Custode e Falene).
- Viste: desktop 1400×850 e telefono 844×390 con tocco (`hasTouch`).
- Per ogni punto: i criteri numerati sopra, più "nessun errore in console" e "testo ≥ 12 px / bersagli ≥ 44 px sul telefono".
- Il tutorial (`?seed=7` senza saltarlo) va ripercorso per intero almeno una volta dopo i punti 6, 8 e 9, che toccano gli input.

## Testi da fornire o confermare da Gianmarco

1. **X** (costo variabile): nessuna definizione generale nelle fonti.
2. **Amplificazione Elementale**: testo provvisorio preso da BRIEF §5.3 e DEMO Q6/Q16, da confermare dopo la voce 19.
3. **Scelte di taratura**, non testi: il minimo di luminosità dei nemici al punto 4 (0.6 o 1) e il valore predefinito di "Avanza da solo" al punto 8 (proposto: acceso).
