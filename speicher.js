// Lokaler Speicher: alles bleibt auf diesem Gerät (IndexedDB). Kein Konto, kein Server.
window.lokal=(()=>{
 const auf=new Promise((ok,no)=>{const r=indexedDB.open('rund-um-betlem',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('fotos')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const tx=async(s,m,f)=>{const d=await auf;return new Promise((ok,no)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>{const e=t.error||q?.error;no({code:e?.name==='QuotaExceededError'?'quota_or_state':'fehler',message:String(e)})}})};
 const alle=async s=>{const d=await auf;return new Promise((ok,no)=>{const o=[],q=d.transaction(s).objectStore(s).openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return ok(o);o.push([c.key,c.value]);c.continue()};q.onerror=()=>no(q.error)})};
 const urls={},hoer={};let bereit;
 const fotosLaden=()=>bereit??=alle('fotos').then(l=>{for(const[k,b]of l)urls[k]??=URL.createObjectURL(b)});
 const melde=async n=>{const l=(await alle('docs')).filter(([k])=>k.startsWith(n+'/')).map(([k,v])=>({id:k.slice(n.length+1),data:()=>v}));(hoer[n]||[]).forEach(f=>f({docs:l}))};
 const db={collection:n=>({onSnapshot(f,err){(hoer[n]??=[]).push(f);fotosLaden().then(()=>melde(n)).catch(e=>err?.(e))}}),
  doc:p=>({set:async d=>{await tx('docs','readwrite',s=>s.put(d,p));await melde(p.split('/')[0])},delete:async()=>{await tx('docs','readwrite',s=>s.delete(p));await melde(p.split('/')[0])}})};
 const assets={upload:async b=>{const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);await tx('fotos','readwrite',s=>s.put(b,id));urls[id]=URL.createObjectURL(b);return{id}},
  delete:async id=>{await tx('fotos','readwrite',s=>s.delete(id));if(urls[id])URL.revokeObjectURL(urls[id]);delete urls[id]},
  blob:id=>tx('fotos','readonly',s=>s.get(id))};
 const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
 const ausB64=s=>{const[k,d]=s.split(','),x=atob(d),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return new Blob([u],{type:/image\/(jpeg|png|webp)/.exec(k)?.[0]||'image/jpeg'})};
 return{db,assets,url:id=>urls[id]||'',
  sichern:async()=>{const f=[];for(const[k,b]of await alle('fotos'))f.push([k,await b64(b)]);return new Blob([JSON.stringify({app:'rund-um-betlem',version:1,docs:await alle('docs'),fotos:f})],{type:'application/json'})},
  einlesen:async file=>{const j=JSON.parse(await file.text());if(j?.app!=='rund-um-betlem'||!Array.isArray(j.docs)||!Array.isArray(j.fotos))throw{code:'format'};
   for(const[k,s]of j.fotos)if(/^[\w-]{8,80}$/.test(k)&&/^data:image\//.test(s)){const b=ausB64(s);await tx('fotos','readwrite',o=>o.put(b,k));urls[k]??=URL.createObjectURL(b)}
   let n=0;for(const[k,v]of j.docs)if(/^(erledigt|erinnerungen)\/[\w-]{1,80}$/.test(k)&&v&&typeof v==='object'){await tx('docs','readwrite',o=>o.put(v,k));if(k[2]==='i')n++}
   await melde('erledigt');await melde('erinnerungen');return n}}
})();
