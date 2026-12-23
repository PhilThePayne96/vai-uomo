# Stato, 24 dicembre 2026

## Dove siamo

App pubblicata su https://philthepayne96.github.io/vai-uomo/, da questo
repo. `index.html` e' insieme la sorgente e quello che si vede online. Il
giro di lavoro e' nel README, i criteri delle schede in `RICERCA.md`.

## Scelte che valgono ancora

- **Pesi fissi**: la progressione passa per ripetizioni e volume, non per il
  carico. Per questo Progressi mostra il volume (kg x reps)
- **Chi comanda sulle serie**: l'eccezione BLK sul singolo esercizio, poi il
  blocco globale. Un'eccezione uguale al globale si toglie da sola
- **Settimana automatica**: si conta dal lunedi' d'inizio (`inizio`). Il
  blocco resta a mano, la Home avvisa se non torna
- **Storico che si sistema da solo**: a ogni apertura settimana e nomi degli
  esercizi si riallineano alle schede, per id. Pesi, ripetizioni e note no
- **Fusione**: sessioni per id, giorni per data, e vince il telefono. In
  Importa, quello che sul telefono e' ancora identico allo storico inciso
  prende la versione del backup, se non e' piu' vecchio
- **Conferme disegnate dall'app**, non `confirm()`: nei browser interni la
  finestra puo' non comparire
- **Scorre solo `#main`**, la barra in basso e' un pezzo fisso del layout: su
  iOS con `position:fixed` si piantava a meta' schermo
- **Senza rete**: `sw.js` prova prima la rete, dopo 3 secondi usa la copia
- **Niente** login, database, CDN o font remoti

## Da decidere

- Lo streak si azzera con un giorno di riposo segnato
- Una sessione corretta dal PC perde contro la copia del telefono: serve un
  campo di modifica
- Il grafico di un esercizio fatto prima a corpo libero e poi con peso mostra
  solo le sedute con peso
- I superset (`2×12+2×10`) si registrano come un esercizio solo
- Manca uno scarico esplicito nel ciclo
- BLK3 e BLK4 da ripensare come intensificazione, non accumulo
- Provare tastiera, icona e uso senza rete su un iPhone vero
