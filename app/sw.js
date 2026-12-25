// The scope is /app/ and not the root on purpose: a worker at the root would control the course pages until
// their own worker takes over, and that switch makes them reload, which can interrupt loading the questions.
const CACHE='hub-2';
const FILES=['./','course.html','app.css','hub.js','home.js','course.js','courses.json','manifest.json','icons/icon.svg','icons/icon-180.png','icons/icon-192.png',
  'fonts/assistant-hebrew-wght-normal.woff2','fonts/assistant-latin-wght-normal.woff2','fonts/frank-ruhl-libre-hebrew-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Courses share this origin: only caches of the hub are ever removed.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hub-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Answers from the saved copy at once and refreshes it in the background, so a change shows on the next opening.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(!u.pathname.startsWith('/app/')&&e.request.destination!=='image') return;
  const key=u.origin+u.pathname;
  const fresh=fetch(e.request.mode==='navigate'?key:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await (await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>hit||fresh));
});
