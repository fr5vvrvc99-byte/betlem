const V='betlem-3',KERN=['./','index.html'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(KERN)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
// Erst Netz, sonst der letzte gespeicherte Stand
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||(u.origin!==location.origin&&u.hostname!=='api.open-meteo.com'))return;
 e.respondWith((async()=>{const c=await caches.open(V),k=e.request.mode==='navigate'?'index.html':u.origin===location.origin?u.origin+u.pathname:e.request.url.split('&_=')[0];
  try{const r=await fetch(u.href,{signal:AbortSignal.timeout(8000),cache:'no-cache'});if(r.ok)c.put(k,r.clone());return r}catch{return(await c.match(k))||Response.error()}})())});
