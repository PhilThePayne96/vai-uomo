#!/usr/bin/env node
/**
 * bake.js: incide in index.html lo storico esportato dal telefono
 *
 *   node bake.js                  mostra cosa c'e' gia' inciso
 *   node bake.js da-telefono.json fonde quel file nello storico
 *
 * Per correggere dal PC una sessione: si cambia in ../privato/storico-completo.json,
 * le si mette "mod": (Date.now() di adesso), poi node bake.js su quello stesso
 * file. Sul telefono arriva perche' la modifica e' piu' recente della sua.
 *
 * Lo storico intero, con tutte le note, sta in ../privato (solo sul PC). In
 * index.html, che e' pubblico, finisce la versione senza note personali.
 * Le sessioni si fondono per id: rilanciarlo due volte non duplica niente.
 */
'use strict';
const fs = require('fs'), path = require('path');
const { ATTIVITA, leggi, problemi, pubblico, incidi, nuovaVersione } = require('./storico.js');

const HTML = path.join(__dirname, 'index.html');
const PRIVATO = process.env.VAI_UOMO_PRIVATO || path.join(__dirname, '..', 'privato');
const COMPLETO = path.join(PRIVATO, 'storico-completo.json');
const esci = t => { console.error(t); process.exit(1); };
const data = ts => new Date(ts).toLocaleDateString('it-IT');
const riassunto = s => s.length ? s.length + ' sessioni, dal ' + data(s[0].ts) + ' al ' + data(s[s.length - 1].ts) : 'nessuna sessione';

// La settimana si conta dall'inizio, come fa l'app: scritta nel file invecchiava.
function settimana(inizio) {
  const [a, m, g] = String(inizio || '').split('-').map(Number), o = new Date();
  const n = Math.floor(Math.round((new Date(o.getFullYear(), o.getMonth(), o.getDate()) - new Date(a, m - 1, g)) / 864e5) / 7) + 1;
  return n >= 1 && n <= 9 ? 'settimana ' + n : 'fuori mesociclo';
}

const html = fs.readFileSync(HTML, 'utf8');
const seed = fs.existsSync(COMPLETO) ? JSON.parse(fs.readFileSync(COMPLETO, 'utf8')) : leggi(html).dati;
const inciso = seed.sessions || [];

if (!process.argv[2]) {
  console.log('\n  Storico: ' + riassunto(inciso));
  console.log('  blocco ' + seed.block + ', ' + settimana(seed.inizio) + ', target ' + seed.target +
    ', eliminate ' + (seed.deleted || []).length + ', giorni segnati ' + Object.values(seed.days || {}).filter(g => g && g.tipo).length);   // un segno tolto resta con tipo ''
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
  // Corretta dal PC dopo l'ultima modifica sul telefono: resta quella del PC.
  if (v && (v.mod || 0) > (s.mod || 0)) return;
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
// Le impostazioni: vince chi le ha cambiate per ultimo, a parita' il telefono.
const quando = (o, k) => Number(o.mod && o.mod[k]) || 0;
const tipo = { block: 'number', target: 'number', inizio: 'string', exBLK: 'object' };
Object.keys(tipo).forEach(k => {
  const ok = o => o[k] && typeof o[k] === tipo[k];
  const da = ok(entrante) && (!ok(seed) || quando(entrante, k) >= quando(seed, k)) ? entrante : seed;
  if (ok(da)) nuovo[k] = da[k];
  if (Math.max(quando(entrante, k), quando(seed, k))) (nuovo.mod = nuovo.mod || {})[k] = Math.max(quando(entrante, k), quando(seed, k));
});

// Altezza e peso: solo nello storico completo, pubblico() li toglie.
const ce = seed.corpo || {}, cn = entrante.corpo || {};
const alt = (cn.mod || 0) >= (ce.mod || 0) && (cn.mod || cn.altezza) ? cn : ce;
const pesi = Object.assign({}, ce.pesi, cn.pesi), modPesi = Object.assign({}, ce.modPesi, cn.modPesi);
Object.keys(pesi).forEach(k => {
  const a = (ce.modPesi || {})[k] || 0, b = (cn.modPesi || {})[k] || 0;
  if (a > b) { pesi[k] = ce.pesi[k]; modPesi[k] = a; }
});
if (alt.altezza || Object.keys(pesi).length) {
  nuovo.corpo = { pesi, modPesi };
  if (alt.altezza) nuovo.corpo.altezza = alt.altezza;
  if (alt.mod) nuovo.corpo.mod = alt.mod;
}

// I giorni segnati si fondono per data: vince il telefono. Un segno tolto
// arriva come {tipo:""} e resta tolto.
const oggetto = d => (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
Object.entries(oggetto(entrante.days)).forEach(([k, d]) => {
  const v = oggetto(seed.days)[k];
  // "Altro" senza nota e' la copia pubblica di un'attivita' col nome suo
  // (Tennis): quella vera sta solo qui. E vince la modifica piu' recente.
  if (v && d && ((v.mod || 0) > (d.mod || 0) || (d.cosa === 'Altro' && !('nota' in d) && v.tipo === d.tipo && v.cosa && !ATTIVITA.includes(v.cosa)))) { entrante.days[k] = v; return; }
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
const inciso2 = incidi(html, online);
if (inciso2 !== html) fs.writeFileSync(HTML, nuovaVersione(inciso2), 'utf8');

console.log('\n  Prima:  ' + riassunto(inciso) + '\n  Dopo:   ' + riassunto(fuse));
console.log('  ' + nuove + ' nuove, ' + aggiornate + ' aggiornate' + (tolte ? ', ' + tolte + ' eliminate' : ''));
if (tenute.length) console.log('\n  Note tenute (nell\'export mancavano):\n   - ' + tenute.join('\n   - '));
if (nascoste.length) console.log('\n  Note solo sul PC, non online:\n   - ' + nascoste.map(x => x.dove + ': ' + x.testo).join('\n   - '));
console.log('\n  Per aggiornare l\'app: commit e push\n');
