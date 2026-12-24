# Vai Uomo! — Training Log

App di allenamento a casa: schede Bodybuilding / CrossFit / TacFit con
progressione a blocchi (MEV -> MAV), log delle sessioni, grafici dei progressi e
statistiche per giorno, settimana, mese e anno.

Un unico file, `index.html`. Non chiede niente a nessuno: nessuna CDN,
nessun font remoto, nessuna rete. Aperto in aereo funziona uguale.

## Come aprirlo sul telefono

L'app sta su GitHub Pages: **https://philthepayne96.github.io/vai-uomo/**

Su iPhone: aprire il link con **Safari**, Condividi, **Aggiungi alla
schermata Home**. Da li' in poi si usa sempre l'icona: su iOS l'app sulla
Home e Safari tengono i dati separati. Si apre anche senza rete.

Sul PC il file `index.html` si apre ancora con un doppio clic.

## Come e diviso il lavoro

**Il PC decide le schede.** Esercizi, serie, pesi, progressione BLK: si
cambiano qui, con Claude Code, dentro `index.html`.

**Il telefono registra le sessioni.** Quante serie, quanti kg, come e andata.
Restano sul telefono finche non le riporti qui.

## Il giro completo

Questo repo e' tutto: app, guida e ricerca. Quello che c'e' in `main` e'
quello che si vede sul telefono.

**Per cambiare schede o app**

1. Si modifica `index.html`
2. Commit e push. Prima del commit parte da solo `controlla.js`
3. Sul telefono: chiudere e riaprire l'app. I dati segnati restano

**Per salvare qui le sessioni segnate sul telefono**, ogni tanto

1. Setup -> **Copia**, e si incolla a Claude, che lo salva in un `.json`
2. `node bake.js quel-file.json`, poi commit e push

Le sessioni si fondono per `id`: rilanciare `bake.js` non duplica niente.
`node bake.js` senza argomenti dice cosa c'e' gia' inciso.

## Cosa finisce online

Il repo e' pubblico. Fuori resta la cartella `../privato`, solo sul PC: lo
storico completo delle note, altezza e peso, e gli originali dei documenti.

`bake.js` scrive lo storico intero in `../privato` e in `index.html` solo la
versione pubblica: date, esercizi, pesi, ripetizioni, km e minuti delle attivita',
e le sole note elencate in `note-pubbliche.json`. Il nome di un'attivita' scritto a
mano online diventa `Altro`. Una nota nuova quindi resta fuori da sola.
`controlla.js` ferma il commit se trova una nota non elencata, testo dove ci
vogliono numeri, altezza e peso, un backup lasciato fra i file, o una delle
parole in `../privato/parole-vietate.txt`. Si ferma anche se `index.html` e'
cambiato e la versione no: `node controlla.js --versione` la fa salire
(`bake.js` lo fa da solo). Il numero si legge in fondo a Setup.

Le prove automatiche stanno in `../privato/prove`, perche' usano dati veri:
`node ../privato/prove/tutte.js`.

Dopo un clone nuovo: `git config core.hooksPath hooks`.

## Cosa misura la pagina Progressi

**Il volume: kg x reps, sommato su tutte le serie della sessione.** Non il
peso massimo. Con manubri di taglio fisso il peso massimo e' una linea
piatta per costruzione: misura l'attrezzatura, non l'allenamento. Il
volume invece sale ogni volta che aggiungi una ripetizione, ed e' li' che
si vede la progressione BLK.

In alto, in grande, c'e' l'ultima seduta, con la differenza da quella prima.
Passando il dito sulla linea si legge ogni seduta. Sotto il grafico le ultime 10,
serie per serie, con il RIR e la nota dell'esercizio se l'avevi scritta.

- **Myo-rep**: scrivi `12+3+3` nelle ripetizioni e vengono sommate tutte.
- **Esercizi senza peso** (plank, crunch, calf raise a corpo libero): il
  grafico conta le ripetizioni o i secondi totali, e scrive quale dei due. Per
  AMRAP e tempi senza peso e' la somma dei numeri scritti, senza unita'.
- **Sedute miste** (calf raise prima a corpo libero, poi con 16 kg): il
  grafico conta le ripetizioni, cosi' ci sono tutte le sedute.
- Nel menu vengono prima gli esercizi che hai gia' registrato.

## Cosa conta la pagina Statistiche

Quanto hai lavorato in un giorno, una settimana (dal lunedi'), un mese o un
anno: volume, allenamenti, esercizi, serie, ripetizioni, giorni attivi, riposi e
attivita' fuori scheda. Toccando un numero il grafico mostra quello, e se e' fuori
vista la pagina ci torna da sola. Passando il
dito sulle barre si leggono i dati di quel giorno o mese, e con **Apri** ci si va.

- **Solo le serie scritte.** "Esercizi" somma quelli di ogni seduta: lo stesso
  fatto due volte vale due
- **Il volume e' quello di Progressi**, kg x reps
- **Il warm-up e' dentro i totali.** Una riga dice quanto pesa ("Di cui
  warm-up"), e nel grafico e' la parte scura della barra
- **Da quali esercizi** apre i kg esercizio per esercizio, allenamento e warm-up
  separati: la somma delle righe e' il totale
- **Sollevati davvero**: il volume conta il peso di un manubrio e le ripetizioni
  di un lato, come li scrivi nel Log. Questa riga conta tutti e due. Quali
  esercizi valgono doppio sta in `KG_UNO`, `KG_DUE` e `KG_LATO`, in `index.html`:
  un esercizio nuovo con un peso va aggiunto li'.
  **Combinati di CrossFit**: un peso e un numero per movimento, nello stesso ordine.
  `6+10` kg per `12+10` ripetizioni fa 6×12 + 10×10, `0` e' il corpo libero, e le
  ripetizioni in piu' (myo) vanno sull'ultimo peso. Pesi e ripetizioni di ognuno
  stanno in `MISTI`, in `index.html`: se cambia la scheda si cambia anche li'. Se non
  combaciano il Salva lo dice, e volume e kg restano una stima. Il Complex KB +
  Bulgaro + Alzate + Curl e' sempre una stima
- Negli esercizi per braccio si scrivono le ripetizioni di un braccio: `10`, non
  `10+10`. Il `+` e' per le myo-rep, e si somma
- **Plank e Hollow Hold** contano come serie, e i secondi stanno in "Tenuta":
  mai sommati alle ripetizioni. Un `45` senza apici vale 45 secondi
- **AMRAP, EMOM, Tabata e for time**: contano allenamento, esercizio e serie. Il
  risultato ("7 round + 6 swing", "12:30") si legge com'e' scritto e resta fuori
  da ripetizioni e kg. Progressi invece ne fa un numero, quindi su questi le due
  pagine non coincidono. Lo stesso vale per un plank fatto con un peso
- **Fuori scheda** ha una riga per attivita', con quante volte, km e tempo in
  tutto. Se qualche volta non li avevi scritti lo dice: `15,2 km · 28 min (1 su 2)`.
  Quelli scritti nella nota non si contano. Due attivita' nello stesso giorno
  sono un giorno attivo solo
- **CrossFit fatto altrove**: si segna sulla Home come attivita', e conta come
  giorno attivo e fuori scheda
- **Il confronto** e' col periodo prima. Se quello che guardi e' ancora in corso,
  solo con gli stessi giorni: 1-24 dicembre contro 1-24 novembre
- **Riposi e attivita' segnati in anticipo** contano quando arriva il giorno. I
  giorni senza niente stanno a parte, contati dalla prima cosa segnata

## Lo storico: rileggere, annotare, eliminare

In Progressi -> **Storico** c'e' tutto, in ordine di data: le sessioni e
anche i giorni segnati sulla Home (riposo, camminata, corsa...). Quelli
segnati in anticipo stanno in cima, con "In programma": nell'elenco corto i 3
piu' vicini, con "Mostra tutto" tutti. Toccando un giorno
segnato vai alla Home su quel giorno, dove lo cambi o lo togli.

Ogni sessione ha il disco del suo blocco, i giorni segnati la loro icona. Tocchi
una sessione e si apre: ogni
esercizio con le sue serie, i RIR, le note. Da li' puoi **aggiungere o
correggere la nota** della sessione, il rating e il **giorno** anche dopo,
oppure **eliminarla**. Dalla Home, toccando l'ultima sessione, arrivi direttamente
li'. Se la sposti a un giorno lontano resta aperta davanti a te, e il grafico si
aggiorna.

Le sessioni eliminate viaggiano come elenco di id (`deleted`) dentro
l'export: `bake.js` le toglie anche dal file, cosi' non tornano.

## Il bilanciere sulla Home

Il mesociclo e' un bilanciere che si carica: ogni settimana entra una coppia di
dischi uguali, uno per lato, dal centro verso fuori. Due settimane per blocco,
con i colori dei bumper da gara: verde BLK1, giallo BLK2, blu BLK3, rosso BLK4,
dal disco piu' leggero al piu' pesante (10, 15, 20 e 25 kg).
Con lo scarico si chiudono i fermi. I dischi seguono la settimana; il blocco
scelto a mano e' nell'etichetta accanto al titolo.

## La settimana sulla Home

Sette caselle, da lunedi' a domenica. Ogni casella segue il **giorno in
cui ti sei allenato**, mostra un disco nel colore del blocco e scrive quale scheda hai fatto (`BB Mar`): se fai
la scheda del martedi' di mercoledi', si accende il mercoledi'. Con le
frecce torni alle settimane precedenti.

Toccando un giorno si apre: le sessioni di quel giorno (toccane una e si
apre nello storico), e i pulsanti per **segnare il giorno**:

- Riposo, se non ti sei allenato
- Un'attivita' fuori scheda: camminata, corsa, calcio, bici, nuoto, padel,
  escursione, stretching, CrossFit, una seduta col personal (CrossFit, TacFit o
  Powerbuilding), o `Altro` con il nome che vuoi (tennis, sci...), con km, minuti
  e nota, tutti facoltativi. L'elenco sta in `ATTIVITA`, uguale in `index.html` e
  `storico.js`: un nome nuovo va in tutti e due, con la sua icona in `ICONE`

In un giorno ci stanno piu' attivita', anche due uguali, e anche insieme a un
allenamento: la casella scrive `2 att.`. Toccandone una nell'elenco si corregge o
si toglie, i tasti sotto ne aggiungono un'altra. I minuti si scrivono interi
(`90` si legge `1 h 30 min`). Il riposo si segna solo in un giorno vuoto: se poi
aggiungi un'attivita', la sostituisce.

Si segnano anche i giorni che devono ancora venire: il mercoledi' puoi
gia' mettere il sabato come riposo. Con le frecce, o con uno **swipe** sulle
caselle, si va indietro e avanti di quante settimane vuoi.

In Statistiche lo swipe sulla riga delle date cambia periodo. In tutto il resto
dell'app cambia pagina, nell'ordine della barra in basso: Home, Schede,
Progressi, Statistiche, Log, Setup. La seduta che stai scrivendo resta
dov'era; se c'e' qualcosa di non salvato in Home o in Setup l'app avvisa.

In Home la casella di un giorno segnato in anticipo ha il bordo
tratteggiato. Lo streak conta i giorni attivi di fila,
sessioni e attivita'; un riposo segnato non lo aumenta e non lo spezza, un
giorno vuoto si'. "Questa sett." conta solo le sessioni.

Il numero in alto (`Settimana 2`) e' la settimana del mesociclo e **avanza
da sola ogni lunedi'**, contando dalla **data d'inizio scelta in Setup**. Si
puo' mettere anche nel futuro: fino a quel giorno la Home dice quando si
parte e quanti giorni mancano, e quello che registri resta "fuori
mesociclo", senza settimana. Una data che non e' lunedi' vale il lunedi' di
quella settimana.

Sono 8 settimane piu' la 9, lo **scarico**, che si fa al Blocco 1. Poi la Home
dice che il mesociclo e' finito: per ripartire si sceglie una data nuova. Se
la data rinumera sessioni gia' registrate, l'app lo chiede prima. Il blocco
(BLK) resta a mano: la Home avvisa quando la settimana di solito vorrebbe un
blocco diverso.

Lo storico si sistema da solo a ogni apertura: la settimana di ogni
sessione si ricalcola, e se un esercizio cambia nome nelle schede cambia
anche nelle sessioni vecchie. Pesi, ripetizioni e note restano come li
hai scritti.

I giorni segnati viaggiano con Copia e con `bake.js` come le sessioni, e
si fondono per data. Un segno tolto resta tolto.

## Mentre registri

**Quale seduta.** Il Log ha le stesse linguette di Schede (Bodybuilding, CrossFit,
TacFit, poi Singolo o Doppio) e si apre su quella che guardavi. Il disco di ogni
giorno e' il blocco a cui la faresti.

**Una serie aperta alla volta.** Le altre sono una riga con quello che hai
scritto: spunta verde se e' fatta, arancione se manca qualcosa (`16 kg × ?`),
"da fare" se e' vuota. Si apre toccandola.

**I tasti + e -** del peso passano fra i pesi che ci sono in casa: manubri 6, 10,
16 e 25, kettlebell 18, 24 e 40, clave 5, 7,5, 12,5 e 20. Stanno in `TAGLI`, in
`index.html`: un peso nuovo va aggiunto li'. Quelli delle ripetizioni vanno di
una in una, di 5 secondi per le durate, e di `12+3+3` muovono l'ultimo numero. A
campo vuoto il primo tocco prende il numero grigio. A mano si scrive tutto.

Per ogni esercizio il Log mostra **l'ultima volta che l'hai fatto** (data,
serie, RIR, nota) e la usa come suggerimento nei campi: e' il numero da
battere. Il numero di serie arriva dalla prescrizione del blocco
dell'esercizio (i calf raise sono 3 serie anche al BLK1).

**La sessione in corso si salva a ogni tasto.** Se l'app si chiude a meta',
nel Log e sulla Home c'e' **Riprendi**. Sparisce solo con Salva o Scarta.

Se hai fatto esattamente quello che dice la scheda, **Fatto come da
scheda** compila peso e reps di tutte le serie con un tocco. Se scrivi solo
le ripetizioni, si salva il peso grigio che hai davanti, che segue quello della
serie prima se l'hai cambiato; per una serie a
corpo libero scrivi 0. Il **RIR** ha sei tasti, da 0 a 5: resta vuoto finche'
non ne tocchi uno, e un secondo tocco lo toglie.
Al Salva l'app elenca gli esercizi rimasti senza serie, o con serie senza
ripetizioni, e chiede se li hai fatti come da scheda. Se compila lei, il RIR
gia' segnato resta. Poi elenca AMRAP, EMOM e tempi senza risultato: li scrivi,
oppure salvi senza numeri. Warm-up e cool-down a minuti non li chiede.

Il giorno della sessione e' quello in cui l'hai cominciata, e si cambia dal
Riepilogo. Un giorno che deve ancora venire non si salva, l'app lo dice.

Le conferme (Salva senza serie, Elimina, Importa, Cancella) sono finestre
dell'app, non del browser: dentro Documents quelle del browser possono
non comparire, e il tasto sembrava morto. La domanda e' in grande, i tasti restano
a schermo anche con un elenco lungo. Avvisi ed errori sono frasi, senza emoji ne'
frecce. Ogni tocco su un pulsante fa
un lampo breve, e il rating scelto diventa giallo pieno.

I pulsanti Avanti, Riepilogo e Salva restano sempre visibili sopra la
barra in basso. Gli esercizi fuori dalla sessione stanno chiusi dietro
**Aggiungi altri esercizi**.

## La pagina Schede

I giorni partono chiusi e si aprono con un tocco. Ogni esercizio mostra le serie
del blocco in corso e i quattro BLK; la nota su come si esegue sta dietro
**Come si fa**. Quello che apri resta aperto finche' non cambi scheda. Nel
CrossFit l'etichetta arancione dice i giorni in cui le gambe vanno leggere.

## Il blocco BLK: globale e per esercizio

Il blocco globale si sceglie in Setup, una riga per blocco con il suo disco: quella
scelta ha il bordo oro. Vale per tutti.

Una **scheda sola** si cambia dai quattro tasti BLK in alto nelle Schede: BB Singolo
al 2 e BB Doppio al 3, senza toccare le altre. Vale finche' non la riporti al blocco
generale, e sostituisce le eccezioni sui suoi esercizi. Setup dice quali schede hanno
un BLK diverso.

Per **un esercizio solo**, sempre nelle Schede, puoi
toccare `BLK1..BLK4` su un singolo esercizio per fargli un'eccezione, e
**l'eccezione comanda anche nel Log**: quell'esercizio ti chiedera' le sue
serie, gli altri quelle del blocco globale. Quando succede, la schermata
delle serie lo scrive in arancione.

Cambiare BLK a meta' seduta vale per gli esercizi ancora da fare: quelli gia'
compilati tengono serie e BLK con cui li hai fatti. Dall'esercizio, con
"passa al BLK2", lo cambi lo stesso.

Le eccezioni si salvano sul dispositivo e viaggiano con `bake.js`, come lo
storico.

## Chiaro, scuro o automatico

In Setup, **Aspetto**. Automatico segue il telefono. La scelta resta su quel
dispositivo e non entra nel backup.

I colori stanno in cima al CSS di `index.html`, una lista per lo scuro e una per
il chiaro: nel resto del file si usano solo quei nomi. I caratteri, Outfit e
Barlow Condensed (licenza SIL Open Font License 1.1), sono dentro il file.

## Altezza e peso

In Setup. Il peso tiene lo storico: una riga con la data ogni volta che
cambia, con la differenza da quella prima. Un numero scritto e non salvato resta nel
campo finche' non esci dalla pagina, e cosi' la data d'inizio. Restano sul telefono e nel backup (Copia e Importa), e `bake.js` li
scrive solo in `../privato`. "Cancella tutti i log" non li tocca.

## Chi vince fra telefono, backup e PC

Sessioni, giorni, pesi, blocco, target, inizio ed eccezioni ricordano quando li hai
cambiati: vince la modifica piu' recente, a parita' il telefono. Di
un giorno segnato vince la versione intera: due elenchi di attivita' dello stesso
giorno non si sommano.

Per correggere una sessione dal PC la si cambia in
`../privato/storico-completo.json`, le si mette `mod` con l'ora di adesso
(`Date.now()`), e si lancia `node bake.js` su quello stesso file.

## Video della tecnica

Ogni esercizio ha un link **Tecnica** a un video: nella scheda quando la
leggi, e nel Log mentre registri le serie.

## Perche' lo storico va inciso nel file

Sul telefono le sessioni stanno nel `localStorage` dell'app sulla Home:
gli aggiornamenti non lo toccano, ma si perde togliendo l'icona o cambiando
telefono. Lo storico inciso nell'HTML e' il backup.

In Setup, sotto Backup, una riga dice sempre quante sessioni vengono dall'app, quante
sono state segnate sul telefono, **se il telefono sta davvero salvando** e se c'e'
qualcosa da copiare. Se non salva lo dice anche un avviso in cima a ogni pagina.

Regola pratica: **premi Copia ogni tanto**, e sempre prima di togliere
l'icona o cambiare telefono.

## File

| File | Cos'e |
|---|---|
| `index.html` | La app. Unica sorgente, contiene anche lo storico pubblico |
| `bake.js` | Incide nell'app lo storico esportato dal telefono |
| `controlla.js`, `hooks/` | Controllo sui dati personali prima di ogni commit |
| `storico.js`, `note-pubbliche.json` | Regole su cosa puo' stare online |
| `sw.js`, `manifest.webmanifest`, `icona-*.png` | Uso senza rete e icona sulla Home |
| `RICERCA.md` | Fonti e criteri per le schede: Israetel, Baldini, letteratura |
| `STATO.md` | Dove siamo e da dove si riparte |

## GitHub Pages si', CDN e login no

Dal 23 dicembre 2026 l'app sta su GitHub Pages, per aprirla e aggiornarla
senza passare i file a mano.
Restano fuori Firebase, login, CDN e font remoti: l'app e' un file solo e i
dati del telefono non partono verso nessun server. Il grafico e' SVG scritto
dentro il file. Vedi `STATO.md`.
