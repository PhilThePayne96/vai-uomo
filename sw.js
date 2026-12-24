// Prima la rete, cosi' un aggiornamento si vede alla prima apertura; se la
// rete manca o ci mette piu' di 3 secondi, la copia salvata sul telefono.
// Il nome cambia solo se cambia questo file: la pagina si aggiorna da sola.
const CACHE = 'vai-uomo-v2';
const FILE = ['./', 'manifest.webmanifest', 'icona-v2-180.png', 'icona-v2-192.png', 'icona-v2-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});

// Lo spazio e' condiviso con gli altri siti dello stesso account: si
// cancellano solo le proprie copie vecchie.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('vai-uomo-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // Solo l'indirizzo dell'app vale come app: aprendo direttamente un'icona,
  // quella finiva salvata al posto della pagina.
  const casa = new URL('./', location.href).pathname, qui = new URL(r.url).pathname;
  const chiave = qui === casa || qui === casa + 'index.html' ? './' : r;
  const rete = fetch(r.url, { cache: 'no-cache' }).then(async x => {
    // Spazio pieno: si usa comunque la pagina appena scaricata.
    if (x.ok) try { await (await caches.open(CACHE)).put(chiave, x.clone()); } catch (_) {}
    return x;
  });
  e.waitUntil(rete.catch(() => {}));
  e.respondWith((async () => {
    const copia = await (await caches.open(CACHE)).match(chiave);
    if (!copia) return rete;
    const attesa = new Promise(ok => setTimeout(() => ok(copia), 3000));
    return Promise.race([rete.then(x => x.ok ? x : copia, () => copia), attesa]);
  })());
});
