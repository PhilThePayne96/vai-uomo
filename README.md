# Vai Uomo! — Training Log

App di allenamento a casa: schede Bodybuilding / CrossFit / TacFit con
progressione a blocchi (MEV -> MAV), log delle sessioni e grafici dei progressi.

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
storico completo delle note e gli originali dei documenti.

`bake.js` scrive lo storico intero in `../privato` e in `index.html` solo la
versione pubblica: date, esercizi, pesi, ripetizioni, e le sole note elencate
in `note-pubbliche.json`. Una nota nuova quindi resta fuori da sola.
`controlla.js` ferma il commit se trova una nota non elencata, testo dove ci
vogliono numeri, o una delle parole in `../privato/parole-vietate.txt`.

Le prove automatiche stanno in `../privato/prove`, perche' usano dati veri:
`node ../privato/prove/tutte.js`.

Dopo un clone nuovo: `git config core.hooksPath hooks`.

## Cosa misura la pagina Progressi

**Il volume: kg x reps, sommato su tutte le serie della sessione.** Non il
peso massimo. Con manubri di taglio fisso il peso massimo e' una linea
piatta per costruzione: misura l'attrezzatura, non l'allenamento. Il
volume invece sale ogni volta che aggiungi una ripetizione, ed e' li' che
si vede la progressione BLK.

Sotto il grafico, ogni sessione mostra il dettaglio serie per serie, con il
RIR e la nota dell'esercizio se l'avevi scritta.

- **Myo-rep**: scrivi `12+3+3` nelle ripetizioni e vengono sommate tutte.
- **Esercizi senza peso** (plank, crunch, calf raise a corpo libero): il
  grafico conta le ripetizioni o i secondi totali.
- Nel menu vengono prima gli esercizi che hai gia' registrato.

## Lo storico: rileggere, annotare, eliminare

In Progressi -> **Storico** c'e' tutto, in ordine di data: le sessioni e
anche i giorni segnati sulla Home (riposo, camminata, corsa...). Quelli
segnati in anticipo stanno in cima, con "In programma". Toccando un giorno
segnato vai alla Home su quel giorno, dove lo cambi o lo togli.

Tocchi una sessione e si apre: ogni
esercizio con le sue serie, i RIR, le note. Da li' puoi **aggiungere o
correggere la nota** della sessione e il rating anche giorni dopo, oppure
**eliminarla**. Dalla Home, toccando l'ultima sessione, arrivi direttamente
li'.

Le sessioni eliminate viaggiano come elenco di id (`deleted`) dentro
l'export: `bake.js` le toglie anche dal file, cosi' non tornano.

## La settimana sulla Home

Sette caselle, da lunedi' a domenica. Ogni casella segue il **giorno in
cui ti sei allenato** e scrive quale scheda hai fatto (`BB Mar`): se fai
la scheda del martedi' di mercoledi', si accende il mercoledi'. Con le
frecce `‹ ›` torni alle settimane precedenti.

Toccando un giorno si apre: le sessioni di quel giorno (toccane una e si
apre nello storico), e i pulsanti per **segnare il giorno**:

- Riposo, se non ti sei allenato
- Un'attivita' fuori scheda: camminata, corsa, calcio, bici, nuoto, o
  `Altro` con il nome che vuoi (padel, escursione...), piu' una nota
  facoltativa (40 min, 5 km)

Si segnano anche i giorni che devono ancora venire: il mercoledi' puoi
gia' mettere il sabato come riposo, e con `›` arrivi fino alla settimana
prossima. In Home la casella di un giorno segnato in anticipo ha il bordo
tratteggiato. Lo streak conta i giorni attivi di fila,
sessioni e attivita'; il riposo no. "Questa sett." conta solo le sessioni.

Il numero in alto (`Settimana 2`) e' la settimana del mesociclo e
**avanza da sola ogni lunedi'**, contando dal lunedi' in cui il mesociclo
e' cominciato. Se lo cambi in Setup, da li' riparte a contare. Dopo la
settimana 9 la Home dice che il mesociclo e' finito: per ripartire metti
Settimana 1 in Setup. Il blocco (BLK) invece resta a mano: la Home avvisa
quando la settimana di solito vorrebbe un blocco diverso.

Lo storico si sistema da solo a ogni apertura: la settimana di ogni
sessione si ricalcola, e se un esercizio cambia nome nelle schede cambia
anche nelle sessioni vecchie. Pesi, ripetizioni e note restano come li
hai scritti.

I giorni segnati viaggiano con Copia e con `bake.js` come le sessioni, e
si fondono per data. Un segno tolto resta tolto.

## Mentre registri

Per ogni esercizio il Log mostra **l'ultima volta che l'hai fatto** (data,
serie, RIR, nota) e la usa come suggerimento nei campi: e' il numero da
battere. Il numero di serie arriva dalla prescrizione del blocco
dell'esercizio (i calf raise sono 3 serie anche al BLK1).

Se hai fatto esattamente quello che dice la scheda, **Fatto come da
scheda** compila peso e reps di tutte le serie con un tocco: resta da
controllare il RIR e premere Avanti. I numeri grigi nei campi sono solo
suggerimenti: un campo lasciato vuoto non si salva. Se arrivi al Salva
senza nessuna serie compilata, l'app chiede se hai fatto tutto come da
scheda e, se si', compila lei gli esercizi vuoti: controlli il riepilogo
e premi di nuovo Salva.

Le conferme (Salva senza serie, Elimina, Importa, Cancella) sono finestre
dell'app, non del browser: dentro Documents quelle del browser possono
non comparire, e il tasto sembrava morto. Ogni tocco su un pulsante fa
un lampo breve, e il rating scelto diventa giallo pieno.

I pulsanti Avanti, Riepilogo e Salva restano sempre visibili sopra la
barra in basso. Gli esercizi fuori dalla sessione stanno chiusi dietro
**+ Aggiungi altri esercizi**.

## Il blocco BLK: globale e per esercizio

Il blocco globale si sceglie in Setup e vale per tutti. Nelle Schede puoi
toccare `BLK1..BLK4` su un singolo esercizio per fargli un'eccezione, e
**l'eccezione comanda anche nel Log**: quell'esercizio ti chiedera' le sue
serie, gli altri quelle del blocco globale. Quando succede, la schermata
delle serie lo scrive in arancione.

Le eccezioni si salvano sul dispositivo e viaggiano con `bake.js`, come lo
storico.

## Video della tecnica

Ogni esercizio ha un link **Tecnica** a un video: nella scheda quando la
leggi, e nel Log mentre registri le serie.

## Perche' lo storico va inciso nel file

Sul telefono le sessioni stanno nel `localStorage` dell'app sulla Home:
gli aggiornamenti non lo toccano, ma si perde togliendo l'icona o cambiando
telefono. Lo storico inciso nell'HTML e' il backup.

In Setup una riga dice sempre quante sessioni vengono dall'app, quante sono
state segnate sul dispositivo, e **se il dispositivo sta davvero salvando**.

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
