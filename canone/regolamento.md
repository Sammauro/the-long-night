# THE LONG NIGHT — Regolamento

*Regolamento corrente · canone v0.0.5 · 17/12/2026*

> **Come leggere questo documento.**
> - Ogni regola che ha una voce nel registro la cita così: **(voce 12)**. Il registro è `canone/DECISIONI.md`.
> - **[in implementazione]** = regola decisa da Gianmarco che la demo digitale non fa ancora così. Vale la regola scritta qui. Marcatori aggiornati al ramo `prova-demo` del 17/12 (commit 3b17556).
> - **[da provare]** = dettaglio applicato in prova: vale finché le partite non dicono altro.
> - Dove il registro cambia la demo, vale il registro. Le ambiguità non risolte sono elencate in fondo, in **Da chiarire**: qui il testo non sceglie.
> - Fonti: registro del 17/12 e risposte di Gianmarco dello stesso giorno, `src/engine/data/`, `docs/BRIEF_demo_claudecode.md` (§3, §5, §6), `DEMO.md`, `team/DECISIONI.md`.

---

## 1. Panoramica

The Long Night è un gioco tattico a turni per un giocatore, su una griglia di esagoni. Guidi l'**Indagatore** attraverso una notte di quattro stanze piene di non-morti e di cose peggiori. Arrivare all'alba vuol dire vincere.

Ogni turno tiri una manciata di dadi e quelli dei nemici, e tutti insieme formano una fila: la **Sequenza**. I dadi si risolvono da sinistra a destra, i tuoi e quelli dei nemici mescolati. Sai sempre cosa faranno i nemici e quando: il gioco sta nello sfruttare i tuoi dadi, prima che tocchi a loro, con le carte che hai in mano.

Le carte sono il tuo arsenale. Le più forti, dopo l'uso, restano a riposo su una **Plancia** e coprono i posti dei tuoi dadi: per usare quei dadi lo stesso devi pagare **Luce**. Ogni carta può anche essere scartata a fine turno per un effetto minore, l'**Eco**.

Perdi se finisci gli **HP** (Morte) o i **PT**, i Punti Terrore (Follia).

---

## 2. Componenti

- **Griglia** di 6 × 8 esagoni a punta in alto (§5.13).
- **Indagatore**: la tua pedina.
- **Nemici**: Zombie, Sussurratore, Falena Cinerea, Custode della Soglia (§5.11).
- **Terreno**: Colonne, Bracieri, Trappole (§5.10).
- **Bag** dei tuoi dadi: 2 d6 Vigore, 2 d4 Fuoco, 1 d8 Terrore (§5.2).
- **Dadi dei nemici**: d4, uno per ogni tipo di nemico in campo (voce 9).
- **Mazzo** di 16 carte (voce 10) (§6).
- **Plancia**: 3 posti standard e 1 posto Fuoco per le carte a riposo; sopra stanno i 4 slot dell'Equipaggiamento (§5.3).
- **Segnalini**: HP, PT, PM, PM Salto, Luce, Scudo, Vulnerabilità (generica e Fuoco), Stordito, Contrattacco, Sigillo.

---

## 3. Preparazione

### 3.1 Inizio della notte (run)
- HP 10 (massimo 10), PT 6.
- Le stanze si giocano in quest'ordine: Stanza 0 (tutorial) → Soglia → La Cripta → Soglia → Il Corridoio dei Sussurri → Soglia → La Sala del Custode → alba (voce 31). Si può partire dalla Cripta saltando il tutorial.

### 3.2 Inizio di ogni stanza
1. Disponi Indagatore, nemici e terreno come nella mappa della stanza (§5.13). L'ordine in cui i nemici sono elencati è il loro **ordine di schieramento** (Z1, Z2, …).
2. Mescola le 16 carte: è il mazzo. Mano, scarti, Plancia e stati sono vuoti (voce 35).
3. PM = 2 (voce 35). Luce = 0, o 2 se alla Soglia hai scelto "Alimentare la lanterna" (voci 33, 36).
4. HP e PT sono quelli con cui hai finito la stanza prima, più le Soste (voce 36). I PT **non** vengono riportati a 6, anche se sono più di 6 (voce 37).
5. Inizia il turno 1. La mano si pesca nella Preparazione del turno 1.

---

## 4. Il turno

Ogni turno ha 5 fasi, in quest'ordine (voce 1). Vedi i dadi prima di decidere cosa scartare.

| Fase | Cosa succede |
|---|---|
| 1. **Lancio** | Si tirano tutti i dadi (tuoi e dei nemici) e si dispongono a caso in fila: la Sequenza. |
| 2. **Fine Turno** | Rotazione Stati → Scarto ed Eco → escono le carte a 0° → ruotano le altre (voce 2). **Si salta al turno 1 di ogni stanza** (voce 3). |
| 3. **Preparazione** | Peschi fino ad avere 5 carte, poi rimescoli (voce 4). |
| 4. **Selezione** | Scegli quali dadi scartare; gli scarti danno risorse; paghi Luce per i dadi che finiscono su slot coperti (voce 42). |
| 5. **Risoluzione** | La Sequenza si risolve da sinistra a destra. |

### 4.1 Lancio
1. Il contatore dei turni sale di 1.
2. I nemici con Corazza la ripristinano (§5.11).
3. Tiri i 5 dadi della Bag e un d4 per ogni **tipo** di nemico che ha almeno un nemico vivo (voce 9).
4. Tutti i dadi vanno in fila in ordine casuale: è la **Sequenza Vincolata**. L'ordine non cambia per tutto il turno, salvo carte che lo dicono.
5. Ogni d4 indica l'azione che faranno i nemici del suo tipo (§5.11).

Vedi subito tutti i risultati e tutte le intenzioni dei nemici.

> Oltre la Veglia **non** si perde più 1 PT a ogni Lancio: il Buio è tolto (voce 32).

### 4.2 Fine Turno
1. **Rotazione Stati**, per ogni unità: i segnalini "Prossimo Turno" scadono; quelli "Turno Attuale" passano a "Prossimo Turno".
2. **Scarto ed Eco**: scegli quali carte scartare dalla mano (anche nessuna) e in che ordine. Ogni carta scartata dà subito il suo Eco, nell'ordine scelto. Le carte pescate con un Eco "Pesca 1" non contano nel limite della Preparazione (voce 44, §4.3).
3. **Escono le carte a 0°**: le carte (e i Sigilli) in Plancia con riposo residuo 0 escono. Le carte vanno negli scarti, i Sigilli spariscono.
4. **Ruotano le altre**: tutte le carte rimaste in Plancia scendono di 1 (ruotano di 90° verso la posizione dritta).

Così un Eco che ruota una carta può portarla a 0° e farla uscire nello stesso turno, liberando lo slot per la Selezione.

### 4.3 Preparazione
1. Peschi dalla cima del mazzo fino ad avere 5 carte in mano. Se il mazzo finisce, la pesca si ferma.
   - Una carta pescata con un Eco "Pesca 1" in questa Fine Turno **non conta** nelle 5: la mano arriva a 6 (voce 44) **[in implementazione]**. Nella demo oggi conta, e la mano resta a 5.
2. Poi, se ci sono scarti, mazzo e scarti si mescolano insieme e formano il nuovo mazzo (voce 4). Se non ci sono scarti non si mescola nulla.

### 4.4 Selezione
Vedi §5.4.

### 4.5 Risoluzione
Vedi §5.5.

---

## 5. Regole nel dettaglio

### 5.1 Risorse dell'Indagatore

| Risorsa | Inizio | Regole |
|---|---|---|
| **HP** (Punti Vita) | 10 | Massimo 10. A 0: Morte, la notte finisce. |
| **PT** (Punti Terrore) | 6 | In combattimento non hanno tetto. Si spendono come costo di alcune Azioni. A 0: Follia, la notte finisce. Un pagamento che porterebbe i PT a 0 è permesso (la demo chiede conferma). |
| **PM** (Punti Movimento) | 2 a inizio stanza | 1 PM = 1 passo. Quelli non spesi restano da un turno all'altro nella stessa stanza. |
| **PM Salto** | 0 | Come i PM, ma attraversano caselle occupate (§5.7). Quelli non usati si perdono a fine turno. |
| **Luce** | 0 a inizio stanza | Paga il recupero dei dadi su slot coperti (§5.4). Resta da un turno all'altro nella stessa stanza. |

### 5.2 I dadi

| Dado | Quanti | Impulso | Facce | Se lo scarti in Selezione |
|---|---|---|---|---|
| d6 Vigore | 2 | ✊ Forza | 1, 1, 2, 2, 2, 3 | +1 PM |
| d4 Fuoco | 2 | 🔥 Fuoco | 1, 1, 2, 2 | +1 Luce |
| d8 Terrore | 1 | 🔮 Presagio | 1, 1, 2, 2, 2, 3, 3, 4 | +1 PT |
| d4 dei nemici | 1 per tipo di nemico vivo (voce 9) | — | 1, 2, 3, 4 | — |

Il numero sulla faccia è il numero di **impulsi** che il dado mette a disposizione quando si risolve.

### 5.3 Equipaggiamento, slot e Plancia

L'Equipaggiamento ha 4 slot, uno per dado. Ordine della demo (voce 6):

| Slot | Tipo | Dado | Ordine di copertura | Costo di recupero |
|---|---|---|---|---|
| 1 | Standard | d6 Vigore | 1° | 2 Luce |
| 2 | Standard | d8 Terrore | 2° | 1 Luce |
| 3 | Standard | d6 Vigore | 3° | 2 Luce |
| 4 | Esclusivo Fuoco | d4 Fuoco | indipendente | 1 Luce |

L'ordine rev.11 resta selezionabile (voce 6): Slot 1 d8 Terrore (2 Luce), Slot 2 d6 Vigore (1 Luce), Slot 3 d6 Vigore (2 Luce), Slot 4 invariato.

**Plancia.** Le carte con riposo (CD) 1 o più, dopo l'uso, vanno in Plancia ruotate: 90° per CD 1, 180° per CD 2. Ci sono 3 posti standard e 1 posto Fuoco.
- Una carta Fuoco va da sola nel posto Fuoco se è libero, altrimenti in un posto standard (voce 8). Le altre carte usano solo i posti standard.
- Se non c'è un posto adatto libero, non puoi aprire carte con CD 1 o più. Le carte CD 0 non vanno in Plancia: dopo l'uso vanno negli scarti.
- Una carta arrivata a 0° resta in Plancia e copre il suo slot fino alla Fine Turno in cui esce (voce 7).

**Copertura degli slot.** Se in Plancia ci sono *k* carte (o Sigilli) nei posti standard, sono coperti i primi *k* slot standard nell'ordine di copertura. Lo slot Fuoco è coperto se nel posto Fuoco c'è una carta.

### 5.4 Selezione

Si sceglie cosa **scartare**, non cosa tenere (voce 42). Gli scarti li sceglie il giocatore; ogni dado scartato dà la sua risorsa (§5.2), e la Luce degli scarti serve a pagare i dadi rimasti su slot coperti. Il gioco fa i conti e lascia confermare la Sequenza solo se tornano.

**Interfaccia (voce 42) [in implementazione]:** per ogni dado, scartato o no, la demo mostra quanto si spende e quanto si guadagna; se non si può confermare, spiega perché.

Regole di conto:
- Di ogni tipo puoi tenere al massimo tanti dadi quanti sono gli slot di quel tipo. Con 2 d4 Fuoco e 1 slot Fuoco, almeno un d4 si scarta sempre.
- Un dado tenuto occupa uno slot del suo tipo: prima quelli scoperti (gratis), poi quelli coperti, dal meno caro, pagando il costo di recupero in Luce. Il pagamento non fa uscire la carta dalla Plancia.
- Le risorse degli scarti sono disponibili subito e possono pagare i recuperi dello stesso turno.
- Puoi cambiare idea fino alla conferma. Alla conferma i dadi scartati escono dalla Sequenza.

### 5.5 Risoluzione

I dadi si risolvono uno alla volta, da sinistra a destra.

**Finestra libera**: prima del primo dado, tra un dado e l'altro, dopo l'ultimo. In una finestra libera puoi:
- muoverti spendendo PM;
- giocare le carte gratuite (Infusione Elementale, Manipolazione Destino, Carica Furiosa);
- usare l'Azione gratuita di Attacco Base (voce 15).

**Tuo dado attivo**: il dado mette a disposizione i suoi impulsi. Puoi spenderli sulle Azioni delle carte e sulle manovre base, in qualunque combinazione, e intanto muoverti. Gli impulsi non spesi si perdono quando passi al dado successivo.
- **Niente somme tra dadi**: il costo di una singola Azione si paga con gli impulsi di un solo dado.
- Le carte gratuite si possono giocare anche con un dado attivo, ma non mentre una carta è aperta (voce 14).

**Dado dei nemici**: i nemici del tipo di quel dado eseguono l'azione indicata (§5.11). Non puoi intervenire mentre agiscono.

**Manovre base** (sempre disponibili, senza carte):

| Manovra | Dado | Costo | Effetto |
|---|---|---|---|
| Movimento Tattico | Vigore | 1 ✊ | +1 PM |
| Colpo a Distanza | Fuoco | 1 🔥 | 1 Danno Fuoco a un bersaglio entro 3 |
| Conversione Oscura | Terrore | 1 🔮 + 1 PT per impulso | 1 impulso ✊ oppure 🔥 |

**Conversione Oscura in 🔥** (voce 20): costa 1 PT per impulso, più 1 PT una volta sola per attivazione del dado. Gli impulsi convertiti valgono per carte e manovre del tipo scelto. La regola resta; quello che non si capiva nella demo è un problema d'interfaccia (voce 20).

**Vittoria nella stanza** (voce 5): appena muore l'ultimo nemico la stanza finisce; i dadi rimasti in Sequenza si scartano senza effetto.

### 5.6 Carte

**Struttura di una carta**: nome, copie, CD (riposo: 0, 1 o 2), eventuale slot Fuoco, Azioni in ordine dall'alto in basso, Eco.

**Aprire una carta.** Dalla mano. Se le sue Azioni costano impulsi, serve un dado attivo che li fornisca. Se ha CD 1 o più, serve un posto libero in Plancia (§5.3).

**Usare le Azioni** (voce 11):
- Le Azioni si usano dall'alto in basso. Un'Azione si può saltare; non si torna a una precedente.
- Le Azioni "1 X: effetto" si ripetono finché il dado ha impulsi del tipo giusto.
- Le Azioni senza costo si usano una volta.
- **Più impulsi alla volta** (voce 11): con un solo gesto ripeti la stessa Azione spendendo più impulsi. Se ne usi solo una parte, con quelli rimasti del dado puoi fare un'altra Azione, sempre spendendone più alla volta.

**Chiudere una carta.** La chiudi tu, oppure si chiude da sola quando ti muovi, apri un'altra carta o passi al dado successivo (voce 12). Chiusa, va negli scarti (CD 0) o in Plancia (CD 1 o più).
- **Eccezione, solo per Attacco Base (voci 12 e 15):** se hai aperto Attacco Base e usato prima il danno gratuito, attivare il dado successivo non chiude né scarta la carta. È una particolarità della demo: Attacco Base è l'unica carta con un effetto usabile senza dado. **[in implementazione]**: nella demo oggi l'eccezione vale per qualunque carta aperta in finestra libera.

**Annullare una carta.** Una carta aperta su cui non hai usato nessuna Azione si può annullare: torna in mano (voce 13). Scatto, che pesca appena aperto, dopo la pesca non si annulla (voce 16).

**Pescare.** Dalla cima del mazzo; se il mazzo è vuoto la pesca fallisce. Le carte pescate in Risoluzione si possono giocare subito.

**Eco.** Si ottiene scartando la carta dalla mano nella Fine Turno (§4.2). "Ruota 1 CD" = una carta in Plancia (o un Sigillo) scende di 1. "Ruota tutte le CD" = tutte scendono di 1.

**Carte gratuite** (Infusione Elementale, Manipolazione Destino, Carica Furiosa): non spendono impulsi. Si giocano in finestra libera o con un dado attivo, ma non con una carta aperta (voce 14).

**Attacco Base.** La prima Azione (1 Danno gratuito, una volta) si usa in qualunque finestra libera, anche senza dado attivo. Il bersaglio deve essere adiacente (voce 15).

**Scatto.** Si apre solo se il dado attivo può pagarne l'Azione: almeno 1 impulso ✊, o 🔥 con Amplificazione. All'apertura peschi 1 carta; dopo la pesca la carta non si annulla (voce 16).

**Infusione Elementale.** Il dado convertito diventa un dado Fuoco a tutti gli effetti (carte Fuoco, Colpo a Distanza) e perde il Movimento Tattico (voce 17). Il dado attivo non è un bersaglio valido.

**Distorsione (voce 18).** Distorsione genera Collisione: muovi l'unità verso l'ostacolo, poi decidi se spendere i 🔮 rimasti nell'impatto. Il danno dell'impatto è pari ai 🔮 rimasti, e vale contro il bordo, contro un'unità e contro un ostacolo; anche ciò contro cui sbatte prende danno, se ha punti vita (voce 41). Le trappole sul percorso scattano.
> Nella demo: X = caselle del percorso + punti d'impatto; l'impatto c'è solo se la casella dopo l'ultimo passo, nella stessa direzione, è un ostacolo, un'unità o il bordo; il percorso è di almeno 1 casella.

**Diniego Sismico (voce 40).** L'Azione non ha danno gratis: prima scegli quanti impulsi usare, poi si fa il movimento (la spinta).
> Nella demo: gli impulsi si dividono tra caselle di spinta in linea retta (dalla tua casella verso il nemico, tutte percorribili) e punti d'impatto, se dopo la spinta c'è un ostacolo; il nemico già contro un ostacolo prende solo l'impatto. Il testo della carta (§6) non è ancora aggiornato (voce 43).

**Carica Furiosa (voce 39).** Il danno dipende dalle caselle percorse in linea retta prima di ingaggiare il nemico:
- **3 caselle o più**: danno = somma dei due dadi consumati;
- **meno di 3 caselle**: danno = il più alto dei due dadi **[in implementazione]** (nella demo oggi: danno = caselle percorse).

Restano gli altri requisiti della carta: non sei adiacente a un nemico all'inizio, consumi 2 dadi adiacenti in Sequenza, muovi solo su caselle libere.

**Amplificazione Elementale (voce 19) [in implementazione].**
- Tutte le Azioni fisiche (carte Vigore: Attacco Base, Parata, Scatto, Tiro Mirato, Diniego Sismico, Attacco Poderoso, Attacco Strategico) si possono pagare anche con impulsi 🔥.
- Solo le Azioni che fanno danno d'attacco diretto danno il **+1 Danno**.
- Il +1 vale se usi **tutti i 🔥 disponibili** del dado prima di passare al dado successivo; è **uno per dado**.
- Regola da semplificare (voce 19).
> Nella demo oggi: +1 Danno di tipo Fuoco, una volta per carta, solo con Attacco Base, Tiro Mirato, Attacco Poderoso e Attacco Strategico, e solo se gli attacchi della carta vanno su un solo nemico.

### 5.7 Movimento dell'Indagatore
- 1 PM = 1 passo su una casella libera adiacente.
- Ogni passo che parte da una casella adiacente a un nemico costa 2 PM (voce 21).
- **PM Salto**: un passo pagato con PM Salto attraversa una casella occupata (nemico, ostacolo, trappola) senza effetti. Non ci si può fermare su una casella occupata.
- Entrare in una trappola camminando la fa scattare. Il percorso automatico non attraversa trappole, salvo se la trappola è la destinazione (voce 22).

### 5.8 Danni e stati

**Ordine di calcolo** di un danno normale:
1. **Vulnerabilità**: ×2 per ogni segnalino del tipo giusto. La generica vale per i danni non elementali; quella Fuoco solo per i danni Fuoco.
2. **Scudi**: ogni Scudo assorbe 1 danno. Si consumano prima quelli "Prossimo Turno", poi "Turno Attuale". L'uso è obbligatorio.
3. Il resto va agli HP.

**Danno Diretto**: va agli HP, ignora Scudi e Vulnerabilità.

**Gittata**: gli attacchi a distanza non richiedono linea di vista; conta solo la distanza in caselle (voce 24). Per ora: la linea di vista è da studiare a livello di design.

**Stati.** Ogni stato ha due aree, "Turno Attuale" e "Prossimo Turno", e ruota nella Fine Turno (§4.2).
- **Scudo**: assorbe 1 danno. Si accumula.
- **Vulnerabilità** (generica o Fuoco): raddoppia il danno del suo tipo, prima degli Scudi.
- **Stordito**: l'unità salta la sua prossima attivazione; il segnalino si consuma.
- **Contrattacco** (solo Indagatore): per ogni segnalino, quando un attacco nemico ti toglie HP, chi ti ha colpito subisce lo stesso danno (normale, assorbibile). Non si consuma; scade con la Rotazione Stati.
  - Non scatta sul danno da Collisione della spinta del Maglio (voce 25).
  - Il nemico deve essere a portata dopo lo spostamento (voce 25). In questa demo "a portata" vuol dire **adiacente** (in futuro potrebbero esserci armi con portata maggiore).

### 5.9 Spinte e Collisione
- Le **caselle di allontanamento** sono i tre vicini del bersaglio più lontani dalla fonte. Possono essere libere, occupate o fuori mappa.
- **Il bordo della mappa vale come muro**: spingere fuori è una Collisione (voce 23).
- **Spinta dell'Indagatore**: scegli una delle tre caselle. Se è libera, il bersaglio ci entra; se è occupata o è muro, Collisione.
- **Spinta di un nemico**: in linea retta, in direzione opposta alla fonte. Stessa regola.
- **Collisione**: il bersaglio resta dov'è e subisce 1 Danno (con Distorsione: i 🔮 rimasti, voce 18). Prende lo stesso danno anche ciò contro cui sbatte, se ha punti vita: un'unità, una Colonna o un Braciere (voce 41) **[da provare]**.
- **Colonne e Bracieri** hanno punti vita: Colonna 4, Braciere 3 (voce 41) **[da provare]**. A 0 spariscono e al loro posto resta **terreno accidentato** (§5.10) **[in implementazione]**.
- Contro un **Braciere**: chi sbatte riceve Vulnerabilità Fuoco (Turno Attuale), e si applica anche la Collisione (voce 30).

### 5.10 Terreno

| Elemento | Regola |
|---|---|
| **Colonna** | Ostacolo: blocca il movimento. Si può sbatterci contro (Collisione). 4 punti vita (voce 41) **[da provare]**; distrutta, lascia terreno accidentato. |
| **Braciere** | Come la Colonna. Chi ci sbatte riceve anche Vulnerabilità Fuoco (voce 30). Emette luce. 3 punti vita (voce 41) **[da provare]**; distrutto, lascia terreno accidentato e **non** lascia al buio **[in implementazione]**: nella demo oggi la sua luce sparisce. |
| **Terreno accidentato** | Resta dove una Colonna o un Braciere è stato distrutto. Entrarci costa 2 PM (voce 41) **[in implementazione]**. |
| **Trappola** | Attraversabile. Quando un'unità ci **entra** (camminando, spinta, spostata da Distorsione): 3 Danni Diretti, poi la trappola sparisce. Non scatta con il Volo né con i PM Salto. |

### 5.11 Nemici

**Un dado per tipo (voce 9).** Tutti i nemici dello stesso tipo condividono un solo d4. Quando i nemici di quel tipo sono tutti morti, il loro dado sparisce dalla Sequenza. (La demo del 22/11 aveva un dado per ogni nemico vivo; la sessione demo lo sta portando a un dado per tipo.)

Dettagli **[da provare]**, come li applica la demo:
- il d4 di tipo va in Sequenza in posizione casuale, come gli altri dadi;
- quando si risolve, agiscono tutti i nemici vivi del tipo, uno dopo l'altro in ordine di schieramento, con la stessa faccia;
- se uno muore mentre il gruppo agisce, gli altri proseguono;
- Stordito fa saltare solo quel nemico; gli altri del tipo agiscono;
- il Coro conta i Sussurratori vivi al momento dell'azione di ciascuno.

Per ora nessuna compensazione della difficoltà (voce 9).

**Regole comuni**
- "Muove verso l'Indagatore": fino a Mov caselle sul percorso più breve; si ferma appena è adiacente (o in gittata, se ha gittata). Se non ci arriva, la parte d'attacco non avviene.
- I nemici non attraversano ostacoli, altri nemici, l'Indagatore. A parità di percorso la scelta è casuale.
- Se non c'è percorso, il nemico resta fermo; attacca comunque se l'Indagatore è già a portata.
- **Trappole (voce 26):** i nemici evitano le trappole, tranne quando attraversarle permette loro di attaccare. Se la trappola li ucciderebbe, non potrebbero attaccare, quindi non ci passano. La trappola fa 3 Danni Diretti, che ignorano gli Scudi: la uccide chi ha 3 HP o meno **[in implementazione]** (la demo oggi conta anche gli Scudi).
- "Si allontana di N": N passi, ognuno su una casella libera che aumenta la distanza; si ferma se non ce ne sono.
- La cura non supera gli HP massimi.

**Zombie** — HP 6 · Mov 2

| d4 | Azione | Effetto |
|---|---|---|
| 1–2 | Attacco Orda | Muove. Se adiacente: 1 Danno, +1 per ogni altro Zombie adiacente a te. |
| 3 | Morso Rigenerante | Muove. Se adiacente: 2 Danni; si cura di 1 per danno agli HP. |
| 4 | Incassare | Fermo. +2 Scudi (Turno Attuale). |

**Sussurratore** — HP 3 · Mov 2 · Gittata 3 (voce 27)

| d4 | Azione | Effetto |
|---|---|---|
| 1–2 | Sussurro | Si avvicina fino a gittata 3. Se in gittata: perdi 1 PT. |
| 3 | Coro | Come Sussurro, −1 PT in più per ogni altro Sussurratore vivo. |
| 4 | Dissolvenza | Si allontana di 2. +1 Scudo (Turno Attuale). |

La perdita di PT non è danno: non interagisce con Scudi, Vulnerabilità, Contrattacco.

**Falena Cinerea** — HP 3 · Mov 3 · Volo (voce 28)

| d4 | Azione | Effetto |
|---|---|---|
| 1–2 | Divorare | Vola adiacente. Ruba 1 Luce; se non ne hai, 1 Danno. |
| 3 | Frenesia | Vola adiacente. Ruba 1 Luce e 1 Danno; se non hai Luce, 2 Danni. |
| 4 | Volteggiare | Si allontana di 3. Non attacca. |

**Volo**: si sposta su una casella libera entro 3, ignorando unità e ostacoli sul tragitto; non attiva trappole e non atterra su una trappola. Sceglie la casella libera adiacente all'Indagatore più vicina, altrimenti quella che riduce di più la distanza.

**Custode della Soglia** (élite) — HP 14 · Mov 1 · Corazza 2 (voce 29)

| d4 | Azione | Effetto |
|---|---|---|
| 1–2 | Maglio | Muove 1. Se adiacente: 3 Danni e ti spinge di 1 in direzione opposta (Collisione). |
| 3 | Sigillo | Mette un Sigillo (CD 1) sulla tua Plancia. Se è piena: perdi 1 Luce. |
| 4 | Baluardo | Fermo. +2 Scudi (Turno Attuale). |

- **Corazza 2**: nel Lancio, se ha meno di 2 Scudi, ne riceve fino ad averne 2 (Turno Attuale).
- **Sigillo**: si comporta come una carta in Plancia (copre uno slot standard, scende nella Fine Turno, subisce gli Eco che ruotano). Quando esce sparisce, non va negli scarti.
- Si può spingere e stordire come gli altri.

### 5.12 Fine della stanza, Veglia e Soglia

**Veglia (voce 32).** Ogni stanza ha una Veglia: 6 turni per la Cripta, 6 per il Corridoio, 7 per la Sala del Custode (la Stanza 0 non ne ha). Chiudere la stanza entro la Veglia dà una Sosta in più alla Soglia. Oltre la Veglia non succede nient'altro: si perde solo la Sosta in più. Niente −1 PT del Buio, e nessun suggerimento che lo annunci.

**Soglia.** Tra una stanza e l'altra:
- Vedi un **presagio** della stanza successiva, non i suoi nemici (voce 34).
- Scegli **1 Sosta**; **2 Soste diverse** se hai chiuso la stanza entro la Veglia (voce 33):

| Sosta | Effetto |
|---|---|
| Bendarsi | +3 HP (massimo 10) |
| Raccogliersi | +2 PT (massimo 6; non abbassa mai i PT) |
| Alimentare la lanterna | +2 Luce a inizio della prossima stanza |

**Cosa si azzera e cosa resta** (voci 35, 36, 37):
- Si azzerano: mazzo, mano, scarti, Plancia, stati. PM tornano a 2. Luce torna a 0.
- Restano: HP e PT. I PT restano anche se sono più di 6.

**Alba.** Vinci la Sala del Custode e la notte è finita: hai vinto.

### 5.13 Stanze (voce 31)

Griglia 6 colonne × 8 righe, esagoni a punta in alto. **Le righe dispari sono spostate di mezza casella a destra.** Coordinate (R, E): riga 1–8, esagono 1–6. La riga 1 è il lato dell'Indagatore, la riga 8 il lato della porta.

Vicini di (R, E): sulla stessa riga (R, E±1). Se R è dispari: (R±1, E) e (R±1, E+1). Se R è pari: (R±1, E−1) e (R±1, E).

Legenda: `P` Indagatore · `Z` Zombie · `S` Sussurratore · `F` Falena · `C` Custode · `#` Colonna · `B` Braciere · `x` Trappola

**Stanza 0 — Il Risveglio** (tutorial, nessuna Veglia): P R1E4 · Z1 R3E4 (**HP 3**) · Z2 R5E4 · Z3 R8E3 · Colonna R4E5.

**Stanza 1 — La Cripta** (Veglia 6)
```
R1    .   .   .   P   .   .
R2  .   .   .   .   .   .
R3    .   .   .   .   .   .
R4  .   .   Z   .   #   Z
R5    .   .   x   .   .   .
R6  .   Z   .   #   .   Z
R7    .   .   .   Z   .   .
R8  .   .   .   .   .   .
```
Presagio: *"Odore di terra smossa. Qualcosa raspa contro la pietra."*

**Stanza 2 — Il Corridoio dei Sussurri** (Veglia 6)
```
R1    .   .   P   .   .   .
R2  .   .   .   .   .   .
R3    .   #   .   .   #   .
R4  x   .   Z   Z   .   .
R5    .   Z   .   .   .   x
R6  .   .   #   #   .   .
R7    .   S   .   .   S   .
R8  .   .   .   .   .   .
```
Presagio: *"Oltre la porta qualcuno ripete il tuo nome, sottovoce."*

**Stanza 3 — La Sala del Custode** (Veglia 7)
```
R1    .   .   P   .   .   .
R2  .   .   .   .   .   .
R3    .   .   .   x   .   .
R4  .   Z   .   .   Z   .
R5    .   B   .   .   B   .
R6  F   .   C   .   .   F
R7    .   .   .   .   .   .
R8  .   .   .   .   .   .
```
Presagio: *"Un battito di ali secche. Sotto, un passo che fa tremare il pavimento."*

### 5.14 Tutorial e suggerimenti (voce 38)
La Stanza 0 è guidata passo per passo; poi compaiono suggerimenti una volta sola quando una regola serve per la prima volta. Indicazioni di Gianmarco (voce 38) **[in implementazione]**: strutturarlo meglio; quando sei in finestra libera, suggerimenti in base a carte e dadi scelti; spiegare anche le manovre base.

---

## 6. Le carte [testi da rivedere, voce 43]

> I testi qui sotto sono riportati **com'erano nei dati** (`src/engine/data/cards.js`), senza correzioni. Alcuni non seguono più le regole decise (voci 15, 18, 19, 39, 40): in quei casi vale la regola del §5.6. La revisione dei testi la fa Gianmarco (voce 43).

16 carte: CD 0 = 7, CD 1 = 5, CD 2 = 4 (voce 10). "Vigore" = si può pagare con 🔥 (Amplificazione, §5.6).

| Carta | Copie | CD | Famiglia | Posto Fuoco | Testo (Azioni in ordine) | Eco |
|---|---|---|---|---|---|---|
| Attacco Base | 2 | 0 | Vigore | — | Gratis: 1 Danno a un adiacente. / 1 ✊: 1 Danno a un adiacente. / 1 ✊: pesca 1 carta. | +1 PM · +1 Scudo |
| Parata | 2 | 0 | Vigore | — | 1 ✊: +1 Scudo. / 1 ✊: pesca 1 carta. | +1 Contrattacco |
| Scatto | 1 | 0 | Vigore | — | All'attivazione: pesca 1 carta. / 1 ✊: +1 PM Salto. | +2 PM · Ruota 1 CD |
| Tiro Mirato | 1 | 0 | Vigore | — | Gittata 2. / 1 ✊: +1 Gittata. / 1 ✊: 1 Danno in gittata. | +2 PM · Ruota 1 CD |
| Profondità Mente | 1 | 0 | Terrore | — | X 🔮 + X PT: X Danni Diretti ovunque. | +1 PM · Ruota 1 CD |
| Diniego Sismico | 1 | 1 | Vigore | — | 1 ✊: 1 Danno + Spingi 1 un adiacente. | +1 PM · Ruota 1 CD |
| Attacco di Fuoco | 1 | 1 | Fuoco | sì | 1 🔥: 2 Danni Fuoco a un adiacente. / 1 🔥: Vulnerabilità Fuoco a un adiacente. | +1 PM · +1 Luce |
| Cono di Fuoco | 1 | 1 | Fuoco | sì | 2 🔥: 2 Danni Fuoco a ogni nemico nel cono (gittata 3). | +1 Luce |
| Infusione Elementale | 1 | 1 | Gratuita | sì | Gratis, finestra libera: un tuo dado non-Terrore non risolto diventa Fuoco e +1 impulso. | +1 PM · Ruota 1 CD |
| Distorsione | 1 | 1 | Terrore | — | X 🔮 + 1 PT: sposta un'unità (non te) fino a X caselle. Trappole attive. | +1 PM · Pesca 1 |
| Attacco Poderoso | 1 | 2 | Vigore | — | Usarla ti rende Vulnerabile. / 1 ✊: 2 Danni a un adiacente. / 1 ✊: Stordisci un adiacente + Spingi 1. | +1 PM · +1 Luce |
| Attacco Strategico | 1 | 2 | Vigore | — | 1 ✊: 1 Danno a un adiacente. / Alla chiusura: per ogni danno agli HP, +1 PM o +1 Scudo. | +1 PM |
| Carica Furiosa | 1 | 2 | Gratuita | — | Gratis, finestra libera, non adiacente a nemici. Consuma 2 dadi adiacenti in Sequenza: muovi in linea retta fino alla loro somma; se finisci adiacente a un nemico, danni = caselle percorse. | +1 Luce |
| Manipolazione Destino | 1 | 2 | Gratuita | — | Gratis, finestra libera. 1 PT: metti un tuo dado non risolto sulla faccia che vuoi. | Ruota tutte le CD |

**Cono (gittata 3)**: dalla tua casella, le 9 caselle comprese fra due direzioni esagonali consecutive, fino a distanza 3 (2 + 3 + 4). Sei orientamenti possibili.

---

## 7. Eccezioni e casi particolari

- **Turno 1 di ogni stanza**: niente Fine Turno (voce 3); la mano si pesca nella Preparazione.
- **Carta a 0°**: copre ancora il suo slot finché non esce nella Fine Turno (voce 7).
- **Eco di rotazione** prima dell'uscita delle carte a 0°: può far uscire una carta nello stesso turno (voce 2).
- **Attacco Base**: l'Azione gratuita non richiede dado (voce 15); se la usi prima di attivare il dado, la carta non si chiude (voci 12 e 15). Vale solo per Attacco Base **[in implementazione]**.
- **Scatto**: dopo la pesca non si annulla (voce 16).
- **Infusione**: il dado convertito perde il Movimento Tattico (voce 17).
- **Trappole**: non scattano con il Volo né con i PM Salto; il percorso automatico le evita salvo se sono la destinazione (voce 22).
- **Bordo della mappa**: è un muro per le spinte (voce 23).
- **Perdita di PT da Sussurratore**: non è danno.
- **Sigillo**: non va negli scarti quando esce.
- **Contrattacco**: non scatta sul danno di Collisione della spinta del Maglio (voce 25).
- **Vittoria**: i dadi rimasti si scartano senza effetto, anche quelli che darebbero risorse (voce 5).
- **Raccogliersi**: non porta i PT oltre 6, ma non li abbassa se sono già sopra (voce 33, voce 37).
- **Eco "Pesca 1"**: la carta pescata non conta nel limite di 5 della Preparazione; la mano arriva a 6 (voce 44) **[in implementazione]**.
- **Terreno accidentato**: entrarci costa 2 PM (voce 41).

---

## 8. Glossario

| Termine | Significato |
|---|---|
| **Amplificazione Elementale** | Pagare un'Azione di una carta Vigore con impulsi 🔥 (§5.6, voce 19). |
| **Azione** | Una riga di effetto su una carta, con il suo costo. |
| **Bag** | L'insieme dei tuoi 5 dadi. |
| **CD (Cooldown, riposo)** | Turni che una carta passa in Plancia dopo l'uso: 0, 1 (90°) o 2 (180°). |
| **Collisione** | Una spinta contro una casella occupata o contro il bordo: danno a chi è spinto (§5.9). |
| **Copertura** | Uno slot è coperto quando una carta in Plancia ci sta sopra; per tenere il suo dado paghi Luce. |
| **Danno Diretto** | Danno che ignora Scudi e Vulnerabilità. |
| **Eco** | Effetto ottenuto scartando una carta dalla mano nella Fine Turno. |
| **Finestra libera** | Momento della Risoluzione senza dado attivo: prima, tra e dopo i dadi. |
| **Gittata** | Distanza massima in caselle di un attacco; non serve linea di vista (voce 24). |
| **Impulso** | Unità di risorsa di un dado: ✊ Forza (Vigore), 🔥 Fuoco, 🔮 Presagio (Terrore). |
| **Indagatore** | La tua pedina. |
| **Luce** | Risorsa interiore che paga il recupero dei dadi sugli slot coperti. |
| **Ordine di schieramento** | Numerazione dei nemici di una stanza (Z1, Z2, …), nell'ordine della mappa. |
| **Plancia** | Dove stanno le carte a riposo: 3 posti standard e 1 posto Fuoco. |
| **PM / PM Salto** | Punti Movimento; i PM Salto attraversano le caselle occupate. |
| **Presagio** | Testo che alla Soglia anticipa la stanza successiva (voce 34). Anche nome dell'impulso 🔮. |
| **PT** | Punti Terrore: la tua sanità mentale. A 0, Follia. |
| **Sequenza (Vincolata)** | La fila di tutti i dadi del turno, risolta da sinistra a destra. |
| **Sigillo** | Segnalino del Custode che occupa un posto standard come una carta in CD 1. |
| **Terreno accidentato** | Casella lasciata da una Colonna o un Braciere distrutti; entrarci costa 2 PM (voce 41). |
| **Soglia / Sosta** | Pausa tra le stanze / beneficio che scegli lì (voce 33). |
| **Veglia** | Numero di turni entro cui chiudere una stanza per avere una Sosta in più (voce 32). |

---

## 9. Da chiarire

Ambiguità ancora aperte. Il testo sopra non sceglie; serve una decisione di Gianmarco (e una riga in `canone/DECISIONI.md`). Le risposte del 17/12 hanno chiuso tutte le altre.

1. **Voce 19 — Amplificazione.** Le risposte del 17/12 non dicono se: (a) resta la condizione "tutti gli attacchi su un solo nemico" della nota del registro; (b) Diniego Sismico, che non ha più danno gratis ma fa danno d'impatto, dà il +1; (c) il danno pagato con 🔥 diventa di tipo Fuoco (oggi sì, nella demo).
2. **Voce 40 — Diniego Sismico.** È giusta la lettura della demo: gli impulsi scelti si dividono tra caselle di spinta in linea retta e punti d'impatto contro l'ostacolo (§5.6)?
3. **Voce 41 — Colonne, Bracieri, terreno accidentato.** (a) Colonne e Bracieri prendono danno solo dalle Collisioni, o anche da attacchi (Colpo a Distanza, Cono di Fuoco, Profondità Mente)? (b) Il terreno accidentato costa 2 PM anche ai nemici (che muovono a caselle, non a PM)? (c) Se parti da una casella adiacente a un nemico ed entri in terreno accidentato, il passo costa 2 PM o 4 (voce 21)? (d) Un PM Salto lo attraversa senza costo in più?
