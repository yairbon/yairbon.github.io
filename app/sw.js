// The scope is /app/ and not the root on purpose: a worker at the root would control the course pages until
// their own worker takes over, and that switch makes them reload, which can interrupt loading the questions.
const CACHE='hub-6';
const FILES=['./','course.html','load.html','load.js','loaded.js','load.css','app.css','hub.js','home.js','data.js','backup.js','course.js','courses.json','manifest.json','icons/icon.svg','icons/icon-180.png','icons/icon-192.png',
  'fonts/assistant-hebrew-wght-normal.woff2','fonts/assistant-latin-wght-normal.woff2','fonts/frank-ruhl-libre-hebrew-wght-normal.woff2'];
// Course icons are saved too, one by one, so a course that is not published cannot stop the install.
const icons=c=>fetch('courses.json').then(r=>r.json()).then(all=>Promise.allSettled(all.map(x=>c.add(`/${x.id}/icons/icon-192.png`))));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))).then(()=>icons(c).catch(()=>{}))).then(()=>self.skipWaiting())));
// Courses share this origin: only caches of the hub are ever removed.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hub-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Takes the current version from the network, and the saved copy when there is no connection or it is slow.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(!u.pathname.startsWith('/app/')&&e.request.destination!=='image'&&!/^\/[\w-]+\/js\/(store|course)\.js$/.test(u.pathname)) return;
  const key=u.origin+u.pathname;
  const fresh=fetch(e.request.mode==='navigate'?key:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await (await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  const saved=()=>caches.open(CACHE).then(c=>c.match(key));
  const slow=new Promise(r=>setTimeout(r,1500)).then(saved).then(hit=>hit||fresh);
  e.respondWith(Promise.race([fresh,slow]).catch(()=>saved().then(hit=>hit||Response.error())));
});
