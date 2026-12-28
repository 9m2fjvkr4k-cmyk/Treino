/* MODO SEM INTERNET: guarda os arquivos do app no celular na primeira visita.
   Com internet, busca a versão nova por trás; ela aparece na próxima vez que abrir. */
const CAIXA = 'treino-e-comida-v1';
const ARQUIVOS = ['./', 'index.html', 'estilo.css', 'dados.js', 'app.js', 'exercicios.js', 'fonte.woff2', 'texto.woff2', 'manifest.json', 'icone-180.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const url = e.request.url.split(/[?#]/)[0];
  const nova = caches.open(CAIXA).then(async c => { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok && !r.redirected) await c.put(url, r.clone()); return r; });
  e.waitUntil(nova.catch(() => {}));
  e.respondWith(caches.open(CAIXA).then(c => c.match(url)).then(guardada => guardada || nova));
});
