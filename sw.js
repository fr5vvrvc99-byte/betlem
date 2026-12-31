const V='betlem-4',KERN=['./','index.html','speicher.js','app.js','orte.json','manifest.webmanifest','icon.svg','feed.json','ideen.json'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(KERN)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
// Erst Netz, sonst der letzte gespeicherte Stand
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||(u.origin!==location.origin&&!['api.open-meteo.com','cdn.jsdelivr.net'].includes(u.hostname)))return;
 e.respondWith((async()=>{const c=await caches.open(V),k=e.request.mode==='navigate'?'index.html':u.origin===location.origin?u.origin+u.pathname:e.request.url.split('&_=')[0];
  try{const r=await fetch(u.href,{signal:AbortSignal.timeout(8000),cache:'no-cache'});if(r.ok)c.put(k,r.clone());return r}catch{return(await c.match(k))||Response.error()}})())});
