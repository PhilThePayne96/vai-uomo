#!/usr/bin/env node
/**
 * bake.js: incide in index.html lo storico esportato dal telefono
 *
 *   node bake.js                  mostra cosa c'e' gia' inciso
 *   node bake.js da-telefono.json fonde quel file nello storico
 *
 * Lo storico intero, con tutte le note, sta in ../privato (solo sul PC). In
 * index.html, che e' pubblico, finisce la versione senza note personali.
 * Le sessioni si fondono per id: rilanciarlo due volte non duplica niente.
 */
'use strict';
const fs = require('fs'), path = require('path');
const { leggi, problemi, pubblico, incidi } = require('./storico.js');

const HTML = path.join(__dirname, 'index.html');
const PRIVATO = process.env.VAI_UOMO_PRIVATO || path.join(__dirname, '..', 'privato');
const COMPLETO = path.join(PRIVATO, 'storico-completo.json');
const esci = t => { console.error(t); process.exit(1); };
const data = ts => new Date(ts).toLocaleDateString('it-IT');
const riassunto = s => s.length ? s.length + ' sessioni, dal ' + data(s[0].ts) + ' al ' + data(s[s.length - 1].ts) : 'nessuna sessione';

const html = fs.readFileSync(HTML, 'utf8');
const seed = fs.existsSync(COMPLETO) ? JSON.parse(fs.readFileSync(COMPLETO, 'utf8')) : leggi(html).dati;
const inciso = seed.sessions || [];

if (!process.argv[2]) {
  console.log('\n  Storico: ' + riassunto(inciso));
  console.log('  blocco ' + seed.block + ', settimana ' + seed.week + ', target ' + seed.target +
    ', eliminate ' + (seed.deleted || []).length + ', giorni segnati ' + Object.keys(seed.days || {}).length);
  console.log('\n  Per aggiornarlo:  node bake.js <file-esportato-dal-telefono.json>\n');
  process.exit(0);
}

let entrante;
try { entrante = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')); }
catch (e) { esci('Non riesco a leggere il backup: ' + e.message); }
if (!entrante || !Array.isArray(entrante.sessions)) esci('Il file non contiene un elenco "sessions". E\' davvero un export dell\'app?');

// Il telefono puo' non avere le note che online non ci sono: se nell'export
// manca proprio il campo, la nota resta. Svuotata a mano arriva come ''.
const tenute = [];
function tieni(vecchio, nuovo, campo, dove) {
  if (vecchio && nuovo && vecchio[campo] && !(campo in nuovo)) { nuovo[campo] = vecchio[campo]; tenute.push(dove + ': ' + vecchio[campo]); }
}
const m = new Map();
inciso.forEach(s => { if (s && s.id != null) m.set(s.id, s); });
let nuove = 0, aggiornate = 0;
entrante.sessions.forEach(s => {
  if (!s || s.id == null) return;
  const v = m.get(s.id);
  if (v) {
    tieni(v, s, 'notes', data(s.ts));
    (s.exercises || []).forEach(e => tieni((v.exercises || []).find(x => x.id === e.id), e, 'note', data(s.ts) + ' ' + e.name));
    if (JSON.stringify(v) !== JSON.stringify(s)) aggiornate++;
  } else nuove++;
  m.set(s.id, s);
});

// Le sessioni eliminate viaggiano come elenco di id: senza, tornerebbero.
const eliminate = new Set([].concat(seed.deleted || [], entrante.deleted || []));
let tolte = 0;
eliminate.forEach(id => { if (m.delete(id)) tolte++; });

const fuse = [...m.values()].sort((a, b) => a.ts - b.ts);
const nuovo = { sessions: fuse };
if (eliminate.size) nuovo.deleted = [...eliminate];
['block', 'week', 'target'].forEach(k => {
  if (typeof entrante[k] === 'number') nuovo[k] = entrante[k];
  else if (typeof seed[k] === 'number') nuovo[k] = seed[k];
});
const inizio = entrante.inizio || seed.inizio;
if (typeof inizio === 'string') nuovo.inizio = inizio;
const exBLK = entrante.exBLK || seed.exBLK;
if (exBLK && typeof exBLK === 'object') nuovo.exBLK = exBLK;

// I giorni segnati si fondono per data: vince il telefono. Un segno tolto
// arriva come {tipo:""} e resta tolto.
const oggetto = d => (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
Object.entries(oggetto(entrante.days)).forEach(([k, d]) => {
  const v = oggetto(seed.days)[k];
  if (v && d && v.tipo === d.tipo && v.cosa === d.cosa) tieni(v, d, 'nota', k);
});
const days = Object.assign({}, oggetto(seed.days), oggetto(entrante.days));
if (Object.keys(days).length) nuovo.days = days;

const guai = problemi(nuovo);
if (guai.length) esci('\n  FERMO, non scrivo niente:\n   - ' + guai.join('\n   - ') + '\n');
const { seed: online, tolte: nascoste } = pubblico(nuovo);

fs.mkdirSync(PRIVATO, { recursive: true });
if (fs.existsSync(COMPLETO)) fs.copyFileSync(COMPLETO, COMPLETO + '.bak');
fs.writeFileSync(COMPLETO, JSON.stringify(nuovo, null, 1), 'utf8');
fs.writeFileSync(HTML, incidi(html, online), 'utf8');

console.log('\n  Prima:  ' + riassunto(inciso) + '\n  Dopo:   ' + riassunto(fuse));
console.log('  ' + nuove + ' nuove, ' + aggiornate + ' aggiornate' + (tolte ? ', ' + tolte + ' eliminate' : ''));
if (tenute.length) console.log('\n  Note tenute (nell\'export mancavano):\n   - ' + tenute.join('\n   - '));
if (nascoste.length) console.log('\n  Note solo sul PC, non online:\n   - ' + nascoste.map(x => x.dove + ': ' + x.testo).join('\n   - '));
console.log('\n  Per aggiornare l\'app: commit e push\n');
