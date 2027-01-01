// Primero la red, para tener siempre la última versión; sin conexión, la copia guardada
const C='bingo-29mqtt-1',F=['./','estilo.css','motor.js','frases.js','locutor.js','red.js','temas.js','qr.js','liga.js','juego.js','manifest.webmanifest','icono-192.png','icono-512.png','cinzel-latin-800-normal.woff2','inter-latin-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('bingo-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});

