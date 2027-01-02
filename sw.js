// Nur eigene Caches anfassen: andere Apps auf derselben github.io-Adresse teilen sich den Speicher
const C='rille-2.0.0',F=['./','index.html','manifest.webmanifest','zxing.min.js','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rille-')&&x!==C&&x!=='rille-cover'&&x!=='rille-ocr-1').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.startsWith(new URL('cover/',self.registration.scope).pathname))return e.respondWith(caches.open('rille-cover').then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||new Response('',{status:404})));
  // Texterkennung (25 MB) erst bei der ersten Nutzung ablegen, danach offline
  if(/\/ocr[\w.-]*$/.test(u.pathname))return e.respondWith(caches.open('rille-ocr-1').then(async c=>{const h=await c.match(e.request,{ignoreVary:true});if(h)return h;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request,r.clone()));return r}));
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('index.html',k))}return r}).catch(()=>caches.open(C).then(c=>c.match('index.html'))));
  else e.respondWith(caches.open(C).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>c.url.startsWith(self.registration.scope));return w?w.focus():self.clients.openWindow('./')}))});
