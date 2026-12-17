# Collaudo tutorial + UI, ramo prova-demo, 2026-12-17

Prove: Playwright, clic/tocco veri; desktop 1400x850, telefono 844x390 touch. Schermate in `team/collaudo/2026-12-17/` (`collaudo_*.png` mie; `desktop_*`, `telefono_*`, `hover_*` dello script dello sviluppatore).
Collaudo chiuso in anticipo su richiesta: cio' che non ho fatto e' segnato NON VERIFICABILE.

| Criterio | Esito | Prova / motivo |
|---|---|---|
| C1 bug, sposta prima poi attiva | PASSA (desktop e telefono) | Desktop: mia prova a mano fino al passo 6 con A1 + 2xA2 su Z1 (`collaudo_desktop_move_p05_rifiuto.png`, `..._p06.png`). Al passo 5 senza dado attivo il testo cambia in "Prima attiva il dado..." e toccando Attacco Base compare "Prima premi «Attiva ✊2»...". Telefono: solo con `tools/tests/tutorial_ui_check.js` (clic/tocco veri, passa); non rifatto da me. |
| C1 ordine "giusto" (attiva, poi sposta) | PASSA (desktop) | Mia prova fino al passo 6 e oltre (`collaudo_desktop_activate_p05_carta.png`, `..._p06.png`). Telefono: solo script sviluppatore (passa). |
| C2 uscita sempre presente | PASSA con osservazione | Dopo spostamento+attivazione ho provato: "Annulla movimento", Movimento Tattico, Dado successivo (anche Si/No del modale), A3, "Rimetti in mano", "Chiudi carta", Spazio/Esc/Z/Invio: tutto rifiutato con messaggio, nessuno stato senza comandi (`collaudo_desktop_c2_*.png`). "Salta tutorial" e' sempre presente. Osservazione: con stato forzato via console (impulsi azzerati, non raggiungibile da UI) l'uscita di sicurezza fa passare i dadi ma al Fine Turno il passo 5 blocca di nuovo ("Segui il passo del tutorial"); resta solo "Salta tutorial". Il messaggio dice anche "impulsi finiti" quando in realta' il dado non e' attivo. L'uscita non ha test automatici (nessuna occorrenza in tools/). |
| C3 panoramica | PASSA | Desktop 8 elementi, telefono 7 (Registro assente). Per ogni fumetto getBoundingClientRect: dentro lo schermo, nessuna sovrapposizione con lo spot ne' con l'elemento, testo non tagliato (`collaudo_*_panoramica_N.png`). Indietro (3->2), Avanti, Salta, "Interfaccia" che riapre: ok. Con la panoramica aperta clic su un dado e Spazio/Invio non cambiano fase ne' dadi tenuti. Il testo della Plancia spiega slot, tipi di dado e costo Luce. Il clic sul dado nel telefono l'ho fatto con mouse, non con tap. |
| C4 testi passi 2-14 | PASSA con osservazioni | Verificati sul vivo i passi 2-14 (desktop): «Conferma», «Attiva ✊2/✊1/✊3», «Colpo a Distanza», «Dado successivo», «Continua», «Scarta e prosegui», «Chiudi carta», A1/A2, "Dado attivo · impulsi" esistono. Passi 4 e 5 spiegano che gli impulsi si spendono sulle Azioni e che a impulsi finiti il dado e' consumato. La carta Attacco Base dice "Gratis: 1 Danno a un adiacente" (A1 gratis, coerente col passo 5). Riquadro non tagliato ai passi 4, 5, 7, 12 (misurato scrollHeight e distanza dalla Plancia, desktop; telefono 4 e 5 dallo script sviluppatore, 7 e 12 NON VERIFICATO sul telefono). Osservazioni: passo 9 dice "Lo Scudo ha assorbito il colpo" subito dopo la Parata, prima che il dado di Z2 sia risolto; l'ultimo pulsante e' «Fine turno», non citato; al passo 5 resta visibile "Annulla movimento", che e' rifiutato. |
| C5 motivo azione bloccata | PASSA | Carta aperta a impulsi finiti: sotto A2/A3 compare "impulsi ✊ finiti nel dado attivo" (`collaudo_desktop_activate_p06.png`). Variante "serve un dado ✊ attivo" non provata. |
| C6 hover | PASSA (desktop); telefono NON VERIFICABILE | Base, `?style=b`, `?style=c` letti a occhio (`hover_base.png`, `hover_b.png`, `hover_c.png`): la casella (3,3) sotto il mouse e' piu' chiara; stile c in dither resta leggibile. Evidenziazioni raggiungibile/bersaglio con hover insieme: non provato. Nessun effetto residuo al tocco: non verificato. |
| C7 `node tools/smoke.js` | PASSA | 1532 controlli superati, 0 falliti. |
| C7 `tutorial_ui_check.js` | PASSA | "TUTTO OK" (desktop + telefono + hover, nessun errore console). Salvato in una cartella fuori dal repo. |
| C7 tutorial fino a Soglia (desktop, clic veri) | NON PASSA | Passi 14, 15, 16 raggiunti, ma vedi bug sotto: in alcune partite l'ultimo colpo con una carta lascia l'interfaccia bloccata. |
| C7 un turno della Cripta | NON VERIFICABILE | Non fatto in tempo (smoke ok). |
| C7 nessun errore in console | NON PASSA | Vedi bug. Nessun errore in tutti gli altri passaggi. |

## NON PASSA

### BUG-A: errore e interfaccia bloccata quando l'ultimo Zombie muore per un'Azione di carta (passo 15 -> 16)
Errore: `TypeError: Cannot read properties of null (reading 'def')` in `ui_targeting.js:9 act()` <- `targets()` <- `ui_enemy_panel.js:23 render` <- `app.js refresh` <- `ui_coach.js:24` (`driver.onStep -> UI.refresh`).
Effetto osservato (3 volte su ~8 partite, sempre con l'ultimo colpo dato da una carta: Attacco Strategico o Poderoso; mai quando l'ultimo colpo era un Colpo a Distanza): lo stato diventa SOGLIA/WON ma lo schermo "La Soglia" non appare; il riquadro resta al passo 15/16, l'HUD al turno in corso, compare il banner diag "ERRORE: Uncaught TypeError...". Il giocatore non puo' scegliere la Sosta (passo 16).
Passi per riprodurre (desktop, clic veri; la partita non e' del tutto deterministica, serve ripetere):
1. Menu, «Inizia — Il Risveglio», Salta la panoramica.
2. Eseguire i passi 1-14 come indicati (anche in ordine "attiva, poi sposta").
3. Passo 15 (Turno 3): avvicinarsi a Z3 e ucciderlo con un'Azione di carta (Attacco Poderoso/Strategico/Base su Z3), non con il Colpo a Distanza.
4. Atteso: schermata "La Soglia" e passo 16. Ottenuto: errore in console, nessuna Soglia.
Causa probabile (non verificata): al passaggio di passo la `refresh` viene chiamata con `UI.st.mode` di tipo azione ancora attivo e `G.res.open` gia' nullo.
Nota: lo schermo bloccato non l'ho ripreso in uno screenshot (le prove parallele ne hanno sovrascritto i file).

## Non fatto
Telefono: tutorial passi 7 e 12, tap sul dado durante la panoramica, hover al tocco; un turno della Cripta; stile hover con evidenziazioni attive.
Nel repo ho aggiunto solo le immagini `collaudo_*.png` in `team/collaudo/2026-12-17/` (da non committare se non servono); gli script di prova sono in /tmp.
