# Aiuti alle regole dopo il tutorial (17/12/2026)

Scopo: quando il gioco lascia libero il giocatore (dal passo 15 in poi e nelle stanze successive) l'interfaccia spiega una volta sola le regole mai viste, nel momento in cui servono. Ogni testo descrive solo ciò che fa il codice. I suggerimenti usano la coda esistente di `ui_coach.js` (uno alla volta), restano «visti» in localStorage (`tln_hints_seen`, azzerabili con `?hints=reset`) e non compaiono nei passi guidati 1–14.

## Cosa spiegano già tutorial e suggerimenti esistenti
Tutorial (16 passi): Sequenza e dadi nemici, tenere/scartare dadi e bonus di scarto (Terrore +1 PT), Selezione e Luce per slot coperto, attivare un dado e impulsi, aprire una carta e Azioni (gratuita e a ✊), Colpo a Distanza, Scudo con Parata, Fine Turno ed Eco, Collisione con Diniego Sismico, Cooldown e Plancia. Suggerimenti esistenti: Sussurratore/Coro/PT, Falena e Luce, Sigillo, Corazza, ultima Veglia, dado bloccato, Plancia piena, Profondità Mente/Distorsione.

## Tabella
| Regola (nel codice) | Dove è spiegata oggi | Nuovo suggerimento | Condizione di attivazione |
|---|---|---|---|
| Amplificazione: carte Vigore pagabili con 🔥, +1 Fuoco una volta per carta (`amplifiable`, `costOf` pay 'fuoco') | Solo la casella «paga con 🔥» sulla carta aperta | `ampFire` | dado attivo con 🔥 > 0 e una carta Vigore (amplificabile) in mano o aperta |
| Carte Fuoco solo con impulsi 🔥 (`cost.fuoco`) | Motivo sotto l'Azione bloccata | `fireOnly` | carta con famiglia Fuoco in mano e nessun dado 🔥 attivo, in Risoluzione |
| Carta Fuoco: slot Fuoco se libero, altrimenti posto standard (`spotFor`) | Nessuna | `fireSpot` | evento PLANCIA «place» di una carta con `fireSlot` |
| Conversione Oscura: 1 🔮 + 1 PT → ✊ o 🔥, +1 PT la prima volta in 🔥 per dado | Nessuna (solo la manovra) | `convertDark` | dado attivo con 🔮 > 0 |
| Movimento Tattico: 1 ✊ → +1 PM | Nessuna | `tacticalMove` | dado attivo con ✊ > 0, 0 PM e 0 PM Salto |
| PM Salto: attraversano caselle occupate, niente trappole, si perdono a fine turno | Nessuna | `jumpPM` | evento RESOURCE «jump» con delta positivo |
| Carte gratuite nella finestra libera (`free`) | Anteprima della carta | `freeCards` | nessun dado attivo e nessuna carta aperta, con in mano una carta gratuita giocabile |
| Contrattacco: l'attaccante subisce lo stesso danno, normale, per segno | Testo Eco della carta | `counter` | evento STATUS +counter sul giocatore |
| Vulnerabilità (generica/Fuoco): x2 per segno, prima degli Scudi, non sui Diretti | Nessuna | `vuln` | evento STATUS +vuln o +vulnFire (su chiunque) |
| Stordito: il nemico salta il suo prossimo dado | Nessuna | `stunned` | evento STATUS +stun su un nemico |
| Trappola: 3 Danni Diretti a chi entra (cammina, spinto, spostato), poi sparisce | Nessuna | `trap` | evento TRAP |
| Manovre base: Colpo a Distanza (1 🔥 → 1 Danno, gittata 3) | Tutorial passo 7 | `rangedShot` (voce 38) | dado attivo con 🔥 > 0, dopo il tutorial |
| Conversione Oscura quando tieni un dado Terrore | Nessuna | `convertDark` anche da evento (voce 38/20), costo totale scritto sul pulsante e in conferma | SELECTION_CONFIRMED con un dado 🔮 tenuto, oppure dado 🔮 attivo |
| Carte Terrore: costo in 🔮 e PT | Testo della carta | `terrorPay` | dado 🔮 attivo con carta Terrore in mano o aperta |
| Meccaniche di Attacco Poderoso, Attacco Strategico, Cono di Fuoco, Tiro Mirato | Testo della carta | `cardPoderoso`, `cardStrategico`, `cardCone`, `cardRange` | carta aperta per la prima volta |
| Collisione contro Braciere / Colonna (danno anche all'ostacolo, HP da `terrain.js`) | Tutorial passo 12 (solo colonna) | `collisionBrazier`, `collisionColumn` (voci 30, 41) | evento COLLISION con `against` = brazier / column |
| Collisione, Eco, rotazione CD, slot coperti e Luce, Scudo, Colpo a Distanza | Tutorial 2, 7, 8, 10, 12–14 e suggerimento `slotCovered` | nessuno (già spiegati) | — |
| Dado Terrore scartato +1 PT | Tutorial passo 3 | nessuno | — |

## Disaccordi codice / regolamento (non risolti, in `team/DOMANDE.md`)
- Amplificazione: il regolamento §6.4 parla di +1 danno per Azione d'attacco su un solo bersaglio; il codice lo dà una volta per carta. I testi seguono il codice.

## Implementazione
Condizioni pure in `TLN.data.hintConditions` (`src/engine/data/hints.js`: `state(G)` ed `event(ev)`), testate in `tools/tests/case_tests2.js`. L'interfaccia le legge in `ui_coach.js` (`hintsAllowed`: fuori dal tutorial, oppure dal passo libero 15).
