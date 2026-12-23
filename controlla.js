#!/usr/bin/env node
/**
 * controlla.js: ferma il commit se nel repo, che e' pubblico, sta per finire
 * qualcosa di personale. Lo lancia hooks/pre-commit.
 *
 * Guarda i file come sono preparati per il commit, non quelli sul disco.
 */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { leggi, testi, problemi, versione, nuovaVersione } = require('./storico.js');
const git = (...a) => execFileSync('git', a, { cwd: __dirname, maxBuffer: 1 << 28 });
const PRIVATO = process.env.VAI_UOMO_PRIVATO || path.join(__dirname, '..', 'privato');

if (process.argv[2] === '--versione') {
  const f = path.join(__dirname, 'index.html'), t = nuovaVersione(fs.readFileSync(f, 'utf8'));
  fs.writeFileSync(f, t, 'utf8');
  console.log('  Versione ' + versione(t));
  process.exit(0);
}

const errori = [];
const vietate = [];
const elenco = path.join(PRIVATO, 'parole-vietate.txt'), completo = path.join(PRIVATO, 'storico-completo.json');
if (fs.existsSync(elenco)) vietate.push(...fs.readFileSync(elenco, 'utf8').split(/\r?\n/).map(x => x.trim()).filter(x => x && x[0] !== '#'));
else errori.push('manca ' + elenco + ': non posso controllare i nomi e le parole personali');
// Solo le note: il nome di un'attivita' ("Tennis") puo' stare nell'app di suo.
if (fs.existsSync(completo)) vietate.push(...testi(JSON.parse(fs.readFileSync(completo, 'utf8'))).filter(x => !x.dove.endsWith(' attivita')).map(x => x.testo).filter(x => x.length > 5));

const file = git('ls-files', '-z').toString().split('\0').filter(Boolean);
file.forEach(f => {
  if (/\.(png|ico)$/.test(f)) return;
  const t = git('show', ':./' + f).toString('utf8'), basso = t.toLowerCase();
  [...new Set(vietate)].forEach(v => { if (basso.includes(v.toLowerCase())) errori.push(f + ': contiene "' + v + '"'); });
  // Un backup incollato in un file del repo porterebbe online tutto.
  if (/\.(json|txt)$/i.test(f) && /"(sessions|corpo|altezza)"\s*:/.test(t)) errori.push(f + ': sembra un backup dell\'app');
  if (f === 'index.html') {
    const { dati } = leggi(t);
    testi(dati).forEach(x => errori.push('nota non pubblica, ' + x.dove + ': ' + x.testo));
    problemi(dati).forEach(x => errori.push(x));
    if (dati.corpo) errori.push('altezza e peso nello storico inciso');
    // Senza un numero nuovo, sul telefono non si capisce se l'app e' aggiornata.
    let prima = ''; try { prima = git('show', 'HEAD:' + f).toString('utf8'); } catch (_) {}
    if (prima && prima !== t && versione(prima) === versione(t)) errori.push('index.html e\' cambiato ma la versione no: node controlla.js --versione');
  }
});
if (errori.length) {
  console.error('\n  FERMO, il repo e\' pubblico:\n   - ' + errori.join('\n   - ') + '\n');
  process.exit(1);
}
console.log('  Controllo dati personali: ok (' + file.length + ' file)');
