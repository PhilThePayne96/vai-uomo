# Stato, 24 dicembre 2026

## Dove siamo

App pubblicata su https://philthepayne96.github.io/vai-uomo/, da questo
repo. `index.html` e' insieme la sorgente e quello che si vede online. Il
giro di lavoro e' nel README, i criteri delle schede in `RICERCA.md`.

Il prossimo mesociclo parte lunedi' 4 gennaio 2027: settimana 1 dal 4 al 10,
settimana 2 dall'11 al 17, scarico dal 1 al 7 marzo. La data e' incisa
nell'app e arriva da sola sul telefono con l'aggiornamento.

## Scelte che valgono ancora

- **Pesi fissi**: la progressione passa per ripetizioni e volume, non per il
  carico. Per questo Progressi mostra il volume (kg x reps)
- **Dove cambia il manubrio** si riparte con meno ripetizioni
- **BLK4 a 3 serie** come il BLK3 (24 dicembre 2026): sale con peso,
  ripetizioni, myo-rep e RIR 1, non con le serie. Vale per BB Singolo, BB
  Doppio ed esercizi fuori scheda. Le myo-rep stanno solo al BLK4. Numeri in
  `RICERCA.md`, sezione 20
- **Chi comanda sulle serie**: l'eccezione BLK sul singolo esercizio, poi il
  blocco globale. Il blocco di una scheda sola e' un'eccezione per ognuno dei suoi
  esercizi, in `exBLK`: nessun dato nuovo da salvare. Un esercizio gia' compilato tiene il BLK con cui e' stato
  fatto. Un'eccezione uguale al globale si toglie da sola
- **BLK3 mai uguale o piu' facile del BLK2**, e il BLK4 del BLK3: lo controlla
  una prova. CrossFit e TacFit restano fuori da questa regola
- **Al Salva** l'app elenca quello che manca: esercizi senza serie, serie col peso o il
  RIR ma senza ripetizioni, e i risultati di AMRAP, EMOM e tempi. Warm-up e
  cool-down a minuti non si chiedono
- **Settimana automatica**: si conta dal lunedi' d'inizio (`inizio`). Prima
  dell'inizio e dopo la 9 la settimana e' `null`, "fuori mesociclo". Il
  blocco resta a mano, la Home avvisa se non torna
- **Settimana 9: scarico**, al Blocco 1
- **Storico che si sistema da solo**: a ogni apertura settimana e nomi degli
  esercizi si riallineano alle schede, per id. Pesi, ripetizioni e note no
- **Fusione**: sessioni per id, giorni e pesi corporei per data. Vince la
  modifica piu' recente (`mod`), a parita' il telefono
- **Bozza**: la sessione in corso sta in `tls3_bozza` finche' non si salva o
  si scarta
- **Altezza e peso** mai in questo repo: `storico.js` li toglie,
  `controlla.js` ferma il commit
- **Statistiche** (24 dicembre 2026): il warm-up conta nei totali, con una riga
  che dice quanto pesa. AMRAP, EMOM e tempi fuori da ripetizioni e kg, plank in
  secondi. Il CrossFit fatto fuori casa e' un'attivita' della Home, senza serie.
  Ottobre 2026 contato a mano: 6 allenamenti, 43 esercizi, 88 serie, 1.048
  ripetizioni, 10.892 kg, di cui 2.560 di warm-up. Sollevati davvero 19.896 kg:
  due manubri e i due lati contano entrambi, rotazioni comprese. Il volume resta
  quello di Progressi
- **Combinati di CrossFit** (24 dicembre 2026): nel peso si scrive `6+10`, uno per
  movimento. Il Complex KB + Bulgaro + Alzate + Curl resta una stima
- **Attivita' fuori scheda** (24 dicembre 2026): km, minuti e nota per tutte, e piu' di
  una al giorno. In `S.days` la prima sta sul giorno (`cosa`, `nota`, `km`, `min`) e le
  altre in `altre`: i giorni e i backup vecchi si leggono senza convertirli. Si leggono
  sempre con `attivitaDi`. Km e minuti vanno online, note e nomi liberi no
- **Attivita' pronte** (24 dicembre 2026): aggiunte Padel, Escursione, Stretching,
  CrossFit e tre Personal (CrossFit, TacFit, Powerbuilding). L'elenco `ATTIVITA` e'
  uguale in `index.html` e `storico.js`, lo controlla una prova. Questi nomi vanno online
- **Mini circuiti nelle pause** (curl, skull crusher, gambe): non si segnano, deciso il 24
  dicembre 2026
- **Superset**: restano un esercizio solo. Plank e Crunch sono due
- **Conferme disegnate dall'app**, non `confirm()`: nei browser interni la
  finestra puo' non comparire
- **Scorre solo `#main`**, la barra in basso e' un pezzo fisso del layout: su
  iOS con `position:fixed` si piantava a meta' schermo
- **Senza rete**: `sw.js` prova prima la rete, dopo 3 secondi usa la copia
- **Niente** login, database, CDN o font remoti

- **Grafica nuova** (dal 24 dicembre 2026), stile "Bumper": marroni caldi, oro,
  colori dei bumper per i blocchi in ordine di peso, dal piu' leggero: verde, giallo,
  blu, rosso. Fatte le fondamenta (colori, caratteri, tema
  chiaro e scuro, barra in basso) e tutte le pagine: Home, Log, Schede, Statistiche,
  Progressi con lo Storico, Setup, piu' finestre e avvisi. Nel Log i campi delle serie chiuse
  restano nella pagina, nascosti: bozza e Salva leggono sempre tutte le serie
- **Avvisi in parole**: niente emoji, spunte, frecce o trattini lunghi, accenti veri.
  Lo controlla `setup-grafica.js`
- **App rotta all'avvio**: finche' i dati del telefono non sono letti fino in fondo
  (`LETTI`) non si salva niente, se no si scriverebbe il vuoto sopra le sessioni
- **File unico anche per la grafica**: con lo stile a parte, senza rete buona si
  potrebbe vedere la pagina nuova con lo stile vecchio

## Da decidere


- **Spinte a 25 kg al BLK4** (piana 3×10, inclinata 3×8): a fine BLK3 provare
  una serie a 25 kg e decidere li'. Il promemoria e' nella nota dei quattro
  esercizi. Fino ad allora i pesi in scheda non cambiano

Le altre proposte del 24 dicembre 2026 sono applicate: numeri in
`RICERCA.md`, sezione 20.


- **Backup automatico: rimandato** (24 dicembre 2026). Se ne riparla se l'app andra' su
  un server. Fino ad allora resta Copia, e vale "niente dati verso un server"

## Da provare su un iPhone vero

Icona nuova messa e prime prove fatte il 24 dicembre 2026, tutto bene.
Quello che segue si riguarda usando l'app, non blocca niente.

- Se il disegno dell'icona cambia ancora, cambiare anche il nome dei file (`icona-v2-`):
  con lo stesso nome l'iPhone puo' mostrare quello vecchio
- Tema chiaro: la fascia dell'orologio in alto resta nera, vedere se stona
- Log: tasti + e - toccati in fretta, senza zoom, e la riga che si apre sotto il
  dito
- Schede: giorni e "Come si fa" che si aprono, tasti BLK sotto il dito
- Tastiera: gli apici nelle durate, e nessuno zoom toccando un campo
- Swipe fra le pagine, fra le settimane sulle caselle della Home e fra i periodi
  sulla riga delle date di Statistiche
- Statistiche: sei voci leggibili in basso, e il dito sul grafico legge i giorni
  senza cambiare pagina. Toccando un numero il grafico lo mostra, e se e' fuori
  vista la pagina scorre da sola. Barre leggibili nel tema chiaro
- Progressi: il dito sulla linea legge le sedute senza cambiare pagina, e fuori dal
  grafico lo swipe funziona
- Storico: aprendo e chiudendo le sessioni la riga toccata resta sotto il dito, anche
  con "Mostra tutto". Nota con la tastiera aperta, poi Salva
- La sessione in corso si ritrova dopo aver chiuso l'app
- Setup: campo data alto quanto il tasto Imposta, + e - del target, Copia che mette
  davvero il backup negli appunti, bordo oro sul blocco scelto
- Finestre di conferma e avvisi: niente sotto l'orologio in alto o la barra in basso
- Campo data nel Riepilogo
- Uso senza rete dall'icona
