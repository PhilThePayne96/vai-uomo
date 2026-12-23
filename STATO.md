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
- **Chi comanda sulle serie**: l'eccezione BLK sul singolo esercizio, poi il
  blocco globale. Un esercizio gia' compilato tiene il BLK con cui e' stato
  fatto. Un'eccezione uguale al globale si toglie da sola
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
- **Superset**: restano un esercizio solo. Plank e Crunch sono due
- **Conferme disegnate dall'app**, non `confirm()`: nei browser interni la
  finestra puo' non comparire
- **Scorre solo `#main`**, la barra in basso e' un pezzo fisso del layout: su
  iOS con `position:fixed` si piantava a meta' schermo
- **Senza rete**: `sw.js` prova prima la rete, dopo 3 secondi usa la copia
- **Niente** login, database, CDN o font remoti

## Da decidere

- BLK3 e BLK4 da ripensare come intensificazione, non accumulo, prima della
  settimana 5 (1 febbraio). Da vedere insieme: dopo il 3×10 a 10 kg del BLK3
  tre esercizi della BB Doppio saltano a 4×15 al BLK4, e gli esercizi fuori
  scheda hanno le myo-rep al BLK3 invece che al BLK4

## Da provare su un iPhone vero

- Tastiera: gli apici nelle durate, e nessuno zoom toccando un campo
- La sessione in corso si ritrova dopo aver chiuso l'app
- Campo data in Setup e nel Riepilogo
- Uso senza rete dall'icona
