/**
 * storico.js: legge lo storico inciso in index.html e decide cosa puo'
 * essere pubblico. Usato da bake.js e controlla.js.
 */
'use strict';
const fs = require('fs'), path = require('path');
const APERTURA = '<script id="seed" type="application/json">', CHIUSURA = '</' + 'script>';
const PUBBLICHE = JSON.parse(fs.readFileSync(path.join(__dirname, 'note-pubbliche.json'), 'utf8'));
// Uguale in index.html: questi nomi vanno online, gli altri diventano "Altro".
const ATTIVITA = ['Camminata', 'Corsa', 'Calcio', 'Bici', 'Nuoto', 'Padel', 'Escursione', 'Stretching', 'CrossFit', 'Personal CrossFit', 'Personal TacFit', 'Personal Powerbuilding', 'Altro'];
// Quello che si scrive davvero in Reps / Durata: "7 round", "12xlato", "20
// minuti", "7 round + 6 swing".
const PAROLE_OK = /^(sec|secondi|min|minuti|reps?|rip|ripetizioni|x?lato|per|corpo|libero|myo|max|rounds?|gir[io]|blocc(o|hi)|serie|superset|cedimento|completat[oi]|fatt[oi]|mezzo|scala|swing|goblet|squat|push|press|thruster|burpees?|row|clean|snatch|affond[io]|hollow|swipe|cast|curl|alzat[ae]|lateral[ie]|stacc(o|hi)|rumen[io]|bulgar[io]|tabata|barbarian|shoulder|park|snatches|swings|cap|solo|stretch(ing)?|mobility|plank|crunch|chipper|emom|amrap|renegade)$/i;
const data = ts => new Date(ts).toLocaleDateString('it-IT');

function leggi(html) {
  const i = html.indexOf(APERTURA), dal = i + APERTURA.length, al = html.indexOf(CHIUSURA, dal);
  if (i < 0 || al < 0) throw new Error('Blocco seed non trovato in index.html');
  return { dati: JSON.parse(html.slice(dal, al)) || {}, dal, al };
}

// Le attivita' di un giorno: la prima sta sul giorno, le altre in "altre".
const attivita = d => d && typeof d === 'object' ? [d].concat(Array.isArray(d.altre) ? d.altre.filter(x => x && typeof x === 'object') : []) : [];
// Due copie dello stesso giorno: vince la piu' recente, a parita' "nuovo" (il
// telefono). Le note e i nomi liberi che online non ci sono restano quelli di
// "vecchio". Come conNote in index.html.
function fondiGiorno(vecchio, nuovo, tenuta) {
  if (!vecchio || !nuovo) return nuovo || vecchio;
  if ((vecchio.mod || 0) > (nuovo.mod || 0)) return vecchio;
  const g = JSON.parse(JSON.stringify(nuovo));
  if (vecchio.tipo !== g.tipo) return g;
  const l = attivita(g);
  abbina(l, attivita(vecchio)).forEach((x, i) => {
    const a = l[i];
    if (!x || 'nota' in a) return;
    // "Altro" senza il campo nota e' la copia pubblica di un'attivita' col nome suo (Tennis).
    if (a.cosa === 'Altro') a.cosa = x.cosa;
    if (x.nota) { a.nota = x.nota; if (tenuta) tenuta(x.nota); }
  });
  return g;
}

// A ogni attivita' nuova la sua di prima: prima gli stessi numeri, poi lo stesso
// posto se non ne manca nessuna, poi il nome. Cosi' tolta una corsa la sua nota non
// passa all'altra, e correggendone una le note non si scambiano. Uguale in index.html.
function abbina(l, v) {
  const libera = x => !!x.cosa && !ATTIVITA.includes(x.cosa), esito = l.map(() => null), usate = new Set();
  const nome = (a, x) => x.cosa === a.cosa, pub = (a, x) => nome(a, x) || (a.cosa === 'Altro' && !('nota' in a) && libera(x)), num = (a, x) => x.km === a.km && x.min === a.min, ha = a => a.km || a.min;
  [(a, x, i, j) => i === j && pub(a, x) && num(a, x), (a, x) => ha(a) && nome(a, x) && num(a, x), (a, x) => ha(a) && pub(a, x) && num(a, x),
    (a, x, i, j) => i === j && l.length >= v.length && pub(a, x), nome, pub].forEach(f => l.forEach((a, i) => {
    if (esito[i]) return;
    const j = v.findIndex((x, j) => !usate.has(j) && f(a, x, i, j));
    if (j >= 0) { usate.add(j); esito[i] = v[j]; }
  }));
  return esito;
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
    attivita(d).forEach(a => {
      nota(a, 'nota', k);
      if (a.cosa && !ATTIVITA.includes(a.cosa)) t.push({ testo: a.cosa, dove: k + ' attivita', togli: () => { a.cosa = 'Altro'; } });
    });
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
  Object.entries(seed.days || {}).forEach(([k, d]) => {
    campi(d, ['tipo', 'cosa', 'nota', 'mod', 'km', 'min', 'altre'], k);
    if (d && d.altre != null && !(Array.isArray(d.altre) && d.altre.every(x => x && typeof x === 'object' && !Array.isArray(x)))) p.push(k + ', altre non e\' un elenco di attivita\'');
    attivita(d).forEach((a, i) => {
      if (i) campi(a, ['cosa', 'nota', 'km', 'min'], k + ' attivita ' + (i + 1));
      ['km', 'min'].forEach(c => { if (a[c] != null && typeof a[c] !== 'number') p.push(k + ', ' + c + ' non e\' un numero: ' + a[c]); });
    });
  });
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
module.exports = { fondiGiorno, versione, nuovaVersione, leggi, testi, problemi, pubblico, incidi };
