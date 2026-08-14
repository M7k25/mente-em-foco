// Service Worker do Mente em Foco Pro
// Cacheia o essencial para o app abrir offline depois da primeira visita
// (útil quando instalado como app no Android/iOS via "Adicionar à Tela Inicial").

const CACHE_NAME = 'mente-em-foco-v1';
const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Estratégia: tenta a rede primeiro (para pegar atualizações), cai para o
// cache se estiver offline. O jsPDF (CDN externo) não é cacheado aqui de
// propósito — se estiver offline, só a exportação em PDF fica indisponível,
// o resto do app continua funcionando normalmente.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
