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

## Aperte

- **Stile definitivo:** rimandato. Quando si riprende: prima 3–4 immagini di riferimento scelte da Gianmarco, poi obiettivo dell'art director, poi nuove prove.
- **Difficoltà:** la demo risulta più facile dell'obiettivo (run completa 70% su 500 run, sia slot demo sia rev11, contro ~52%, stanze di 5–6 turni contro 6–7).
