/**
 * storico.js: legge lo storico inciso in index.html e decide cosa puo'
 * essere pubblico. Usato da bake.js e controlla.js.
 */
'use strict';
const fs = require('fs'), path = require('path');
const APERTURA = '<script id="seed" type="application/json">', CHIUSURA = '</' + 'script>';
const PUBBLICHE = JSON.parse(fs.readFileSync(path.join(__dirname, 'note-pubbliche.json'), 'utf8'));
const ATTIVITA = ['Camminata', 'Corsa', 'Calcio', 'Bici', 'Nuoto', 'Stretching', 'CrossFit', 'Altro'];
// Quello che si scrive davvero in Reps / Durata: "7 round", "12xlato", "20
// minuti", "7 round + 6 swing".
const PAROLE_OK = /^(sec|secondi|min|minuti|reps?|rip|ripetizioni|x?lato|per|corpo|libero|myo|max|rounds?|gir[io]|blocc(o|hi)|serie|superset|cedimento|completat[oi]|fatt[oi]|mezzo|scala|swing|goblet|squat|push|press|thruster|burpees?|row|clean|snatch|affond[io]|hollow|swipe|cast|curl|alzat[ae]|lateral[ie]|stacc(o|hi)|rumen[io]|bulgar[io]|tabata|barbarian|shoulder|park|snatches|swings|cap|solo|stretch(ing)?|mobility|plank|crunch|chipper|emom|amrap|renegade)$/i;
const data = ts => new Date(ts).toLocaleDateString('it-IT');

function leggi(html) {
  const i = html.indexOf(APERTURA), dal = i + APERTURA.length, al = html.indexOf(CHIUSURA, dal);
  if (i < 0 || al < 0) throw new Error('Blocco seed non trovato in index.html');
  return { dati: JSON.parse(html.slice(dal, al)) || {}, dal, al };
}

// Ogni testo scritto a mano, con il modo per toglierlo.
function testi(seed) {
  const t = [];
  const nota = (o, campo, dove) => { if (o && o[campo]) t.push({ testo: o[campo], dove, togli: () => { delete o[campo]; } }); };
  (seed.sessions || []).forEach(s => {
    nota(s, 'notes', data(s.ts));
    (s.exercises || []).forEach(e => nota(e, 'note', data(s.ts) + ' ' + e.name));
  });
  Object.entries(seed.days || {}).forEach(([k, d]) => {
    nota(d, 'nota', k);
    if (d && d.cosa && !ATTIVITA.includes(d.cosa)) t.push({ testo: d.cosa, dove: k + ' attivita', togli: () => { d.cosa = 'Altro'; } });
  });
  return t.filter(x => !PUBBLICHE.includes(x.testo));
}

// Altezza e peso stanno sul telefono, nel backup e in ../privato. Mai qui.
const CORPO=['altezza','mod','pesi','modPesi'];
// Quello che non si puo' togliere da soli: campi mai visti, parole dove
// vanno numeri.
function problemi(seed) {
  const p = [];
  const campi = (o, ok, dove) => Object.keys(o || {}).forEach(k => { if (!ok.includes(k)) p.push(dove + ', campo non previsto: ' + k); });
  campi(seed, ['sessions', 'deleted', 'block', 'week', 'target', 'inizio', 'exBLK', 'days', 'mod', 'corpo'], 'storico');
  campi(seed.mod, ['block', 'target', 'inizio', 'exBLK'], 'mod');
  Object.entries(seed.mod || {}).forEach(([k, v]) => { if (typeof v !== 'number') p.push('mod, non e\' un numero: ' + k); });
  campi(seed.corpo, CORPO, 'corpo');
  (seed.sessions || []).forEach(s => {
    campi(s, ['id', 'ts', 'type', 'label', 'block', 'week', 'dayLabel', 'exercises', 'notes', 'rating', 'mod', 'weekPrima'], data(s.ts));
    if (s.mod != null && typeof s.mod !== 'number') p.push(data(s.ts) + ', mod non e\' un numero');
    (s.exercises || []).forEach(e => {
      const dove = data(s.ts) + ' ' + e.name;
      campi(e, ['id', 'name', 'blk', 'series', 'note'], dove);
      (e.series || []).forEach(x => {
        campi(x, ['peso', 'reps', 'rir'], dove);
        ['peso', 'reps', 'rir'].forEach(c => {
          if ((String(x[c] == null ? '' : x[c]).match(/\p{L}{3,}/gu) || []).some(w => !PAROLE_OK.test(w))) p.push(dove + ', testo in ' + c + ': ' + x[c]);
        });
      });
    });
  });
  Object.entries(seed.days || {}).forEach(([k, d]) => campi(d, ['tipo', 'cosa', 'nota', 'mod'], k));
  return p;
}

function pubblico(completo) {
  const seed = JSON.parse(JSON.stringify(completo)), tolte = testi(seed);
  tolte.forEach(x => x.togli());
  delete seed.corpo;
  return { seed, tolte };
}
// Il '<' va come \u003c dentro il JSON: una nota con </script> chiuderebbe
// il blocco e si porterebbe via lo storico.
const incidi = (html, seed) => { const { dal, al } = leggi(html); return html.slice(0, dal) + JSON.stringify(seed).replace(/</g, '\\u003c') + html.slice(al); };
// Il numero in fondo a Setup: data del giorno, piu' un contatore.
const versione = html => (html.match(/const VERSIONE='([^']*)'/) || [])[1] || '';
function nuovaVersione(html) {
  const o = new Date(), g = [o.getFullYear(), o.getMonth() + 1, o.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const [v, n] = versione(html).split('.');
  return html.replace(/const VERSIONE='[^']*'/, "const VERSIONE='" + g + '.' + (v === g ? Number(n) + 1 : 1) + "'");
}
module.exports = { ATTIVITA, versione, nuovaVersione, leggi, testi, problemi, pubblico, incidi };
