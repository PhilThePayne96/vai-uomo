/**
 * storico.js: legge lo storico inciso in index.html e decide cosa puo'
 * essere pubblico. Usato da bake.js e controlla.js.
 */
'use strict';
const fs = require('fs'), path = require('path');
const APERTURA = '<script id="seed" type="application/json">', CHIUSURA = '</' + 'script>';
const PUBBLICHE = JSON.parse(fs.readFileSync(path.join(__dirname, 'note-pubbliche.json'), 'utf8'));
const ATTIVITA = ['Camminata', 'Corsa', 'Calcio', 'Bici', 'Nuoto', 'Stretching', 'CrossFit', 'Altro'];
const PAROLE_OK = /^(sec|min|reps|rep|lato|per|corpo|libero|myo|max)$/i;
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

// Quello che non si puo' togliere da soli: campi mai visti, parole dove
// vanno numeri.
function problemi(seed) {
  const p = [];
  const campi = (o, ok, dove) => Object.keys(o || {}).forEach(k => { if (!ok.includes(k)) p.push(dove + ', campo non previsto: ' + k); });
  campi(seed, ['sessions', 'deleted', 'block', 'week', 'target', 'inizio', 'exBLK', 'days'], 'storico');
  (seed.sessions || []).forEach(s => {
    campi(s, ['id', 'ts', 'type', 'label', 'block', 'week', 'dayLabel', 'exercises', 'notes', 'rating'], data(s.ts));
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
  Object.entries(seed.days || {}).forEach(([k, d]) => campi(d, ['tipo', 'cosa', 'nota'], k));
  return p;
}

function pubblico(completo) {
  const seed = JSON.parse(JSON.stringify(completo)), tolte = testi(seed);
  tolte.forEach(x => x.togli());
  return { seed, tolte };
}
// Il '<' va come \u003c dentro il JSON: una nota con </script> chiuderebbe
// il blocco e si porterebbe via lo storico.
const incidi = (html, seed) => { const { dal, al } = leggi(html); return html.slice(0, dal) + JSON.stringify(seed).replace(/</g, '\\u003c') + html.slice(al); };
module.exports = { leggi, testi, problemi, pubblico, incidi };
