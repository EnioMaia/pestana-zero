/* Palco Cifras — funciona sem internet depois da primeira abertura */
const V = 'pz-v37';
const SHELL = ['./', './index.html', './core.js', './course.js', './vendor/webm-muxer.js', './media.js', './sep-worker.js', './accomp.js', './app.js', './manifest.webmanifest', './icon-192.png', './icon.svg', './icon-512.png', './img/wordmark-dark.png', './img/wordmark-light.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.startsWith(V)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // app: rede primeiro (pega atualizações), cache se estiver offline
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|storage\.googleapis\.com/.test(url.host)) {
    // fontes e reconhecimento facial: guarda depois do primeiro download
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(V + '-ext').then(x => x.put(req, c)); return res; })));
  }
});
