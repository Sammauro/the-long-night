# THE LONG NIGHT — CLAUDE.md
*v2.0 · 17/12/2026*

The Long Night (TLN) è un gioco tattico a turni su griglia esagonale, con dadi e carte. Leggi questo file prima di qualunque lavoro.

## 1. Il canone

Le regole del gioco stanno **solo** in `canone/`:

| File | Cosa contiene |
|---|---|
| `canone/DECISIONI.md` | Il registro: una riga per ogni regola decisa, con stato e nota di Gianmarco. |
| `canone/regolamento.md` | Il regolamento corrente, scritto dal registro. Cita le voci; marca **[in implementazione]** ciò che il codice non fa ancora; elenca le ambiguità in "Da chiarire". |
| `canone/visione.md` | Emozioni target, dinamiche attese, matrice emozione → dinamica → meccaniche → narrativa → misura. La scrive Gianmarco. |
| `canone/STATO.md` | Dove siamo, prossime azioni e scadenze. |

Tutto il resto (`docs/archivio/`, `docs/BRIEF_demo_claudecode.md`, `DEMO.md`, `team/`) è storia o lavoro in corso, non canone. Se contraddice il canone, vale il canone.

## 2. Regole per chi lavora qui

1. **Nessun cambio di regola senza una riga in `canone/DECISIONI.md` approvata da Gianmarco.** Proponi la riga, non applicarla. Dopo l'approvazione aggiorni registro, regolamento e, se serve, i dati in `src/engine/data/`.
2. **Gianmarco guida l'emotion design.** Gli agenti non propongono esperienze target né emozioni: lavorano sulle righe che lui scrive in `canone/visione.md`.
3. **Non interpretare.** Se una regola è ambigua, aggiungila a "Da chiarire" in `canone/regolamento.md` e chiedi.
4. Ogni funzione che implementa una regola cita la voce del registro: `// VOCE 12`.

## 3. Dove sta cosa

| Percorso | Contenuto |
|---|---|
| `canone/` | Il canone (sopra). |
| `src/engine/` | Motore di gioco puro, senza grafica. `src/engine/data/` = tutti i numeri e i testi di gioco (carte, dadi, nemici, stanze, run). |
| `src/input/`, `src/rendering/`, `src/ui/` | Comandi, scena 2.5D (Three.js), interfaccia. |
| `src/balancing/`, `tools/` | Registro di partita, test (`node tools/smoke.js`), agenti di bilanciamento. |
| `index.html`, `style*.css`, `vendor/`, `assets/` | Pagina della demo e risorse. |
| `.claude/agents/` | Agenti del progetto (design, narrativa, verifica, regolamento, sviluppo, test). |
| `studi/` | Proposte e verifiche degli agenti del canone (game-designer, narrative-designer, custode-esperienza, avvocato-del-diavolo, guardiano-canone, revisore-regolamento). Non sono canone. |
| `stampa/` | Print & play e schede rapide, generati da `src/engine/data/` e dal regolamento. |
| `team/` | Lavoro del team di agenti della demo (piani, story, design, playtest). |
| `DEMO.md`, `TEAM.md` | Diario della demo digitale e istruzioni del team. |
| `docs/BRIEF_demo_claudecode.md` | Brief della demo digitale: i commenti del codice citano le sue sezioni (`// BRIEF 6.6`). |
| `docs/archivio/` | Regolamenti, proposte e brief superati. Solo consultazione. |
| `docs/mockups/` | Mockup e VTT di playtest. |
| `_archive/` | Codice vecchio. |

## 4. Regole tecniche

- Vanilla JavaScript con script classici e namespace `TLN`; Three.js r128 da CDN con copia locale in `vendor/`; nessun bundler, nessun font esterno. Tutta la casualità del motore passa da `src/engine/rng.js`.
- `src/engine/` non importa mai nulla da `rendering/` o `ui/`.
- Nessun numero di gioco nel codice di logica: tutto in `src/engine/data/`.
- File di codice oltre 250 righe: segnala e spezza.
- Lavora su un ramo; niente merge su `main` senza Gianmarco.
