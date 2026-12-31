{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const link=(u,t)=>/^https:\/\//.test(u||'')?`<a href="${E(u)}" target="_blank" rel="noopener">${E(t)}</a>`:'';
const karte=(e,t='Google Maps')=>{const q=e.karte||(e.ort?e.ort+', Mallorca':'');return q?`<a class="map" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(q)}${/^[\w-]{10,200}$/.test(e.pid||'')?'&amp;query_place_id='+e.pid:''}" target="_blank" rel="noopener" aria-label="${E(t)}: ${E(e.titel||e.ort)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5z"/></svg>${E(t)}</a>`:''};
const waUrl=t=>'https://wa.me/?text='+encodeURIComponent(t);
const mapsUrl=e=>{const q=e.karte||(e.ort?e.ort+', Mallorca':'');return q?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)+(/^[\w-]{10,200}$/.test(e.pid||'')?'&query_place_id='+e.pid:''):''};
const waLink=t=>`<a class="map" href="${E(waUrl(t))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.600-1.200A9 9 0 1 0 12 3zm-3 5h2l1 2.500-1 1.200a7 7 0 0 0 2.800 2.600l1.200-1.200 2.400 1.200c0 1.700-1.300 2.500-2.400 2.500C11.500 16.800 8 13 7.500 10.500 7.300 9.300 8 8 9 8z"/></svg>WhatsApp</a>`;
const teil=(e,wann)=>waLink([e.titel,[wann,e.ort].filter(Boolean).join(', '),e.info,mapsUrl(e)].filter(Boolean).join('\n'));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c)};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const f=(d,o)=>new Intl.DateTimeFormat('de-DE',o).format(d);
let S={},aud='alle',near=false;
try{const p=JSON.parse(localStorage.getItem('arta-filter')||'{}');if(['alle','familie','erwachsene'].includes(p.aud))aud=p.aud;near=!!p.near}catch{}
const L=(k)=>Array.isArray(S[k]?.items)?S[k].items:[];
const okA=e=>aud==='alle'||!e.fuer||e.fuer==='alle'||e.fuer===aud;
const okN=e=>!near||e.nah;
const kind=w=>!w?'':(w.regen>=50?'nass':w.boe>=50?'wind':'gut');
const ico=w=>{const s='<circle cx="17" cy="17" r="8" fill="#eea500"/>',c='<path d="M10 27a6 6 0 0 1 1-12 8 8 0 0 1 15 2 5 5 0 0 1 0 10z" fill="#7d989c"/>',r='<path d="M13 29l-2 4M19 29l-2 4M25 29l-2 4" stroke="#1788b8" stroke-width="2"/>';
 return `<svg viewBox="0 0 34 34" aria-hidden="true">${w.regen>=50?c+r:w.lage==='sonnig'?s:w.lage==='heiter'?s+`<g transform="translate(7 6) scale(.75)">${c}</g>`:c}</svg>`};
const season=(a,d)=>!a.monate?.length||a.monate.includes(d.getMonth()+1);
function tips(d,k,n){
 const fit=L('ideen').filter(a=>!done[a.id]&&season(a,d)&&okA(a)&&okN(a)&&(a.wetter||[]).includes(k||'gut'));
 const s=Math.floor(d.getTime()/864e5+.5)*2;return fit.length<=n?fit:Array.from({length:n},(_,i)=>fit[(s+i)%fit.length])}
function draw(){
 const t=add(new Date(),0),wx=Object.fromEntries(L('wetter').map(w=>[w.datum,w])),days=Array.from({length:8},(_,i)=>add(t,i));
 $('strip').innerHTML=days.map(d=>{const w=wx[iso(d)],k=kind(w);return `<a href="#woche" data-day="${iso(d)}" class="${k==='gut'?'good':''}">${E(f(d,{weekday:'short',day:'numeric'}))}${w?ico(w)+`<b>${E(Math.round(w.max))}°</b><small>${k==='nass'?'Regen '+E(w.regen)+' %':k==='wind'?'Böen '+E(w.boe):'nachts '+E(Math.round(w.min))+'°'}</small>`:'<small>noch keine Vorhersage</small>'}</a>`}).join('');
 document.querySelectorAll('#fil [data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===aud));
 document.querySelector('[data-near]').setAttribute('aria-pressed',near);
 $('days').innerHTML=days.map((d,i)=>{
  const id=iso(d),w=wx[id],k=kind(w);
  const ev=L('events').filter(e=>(e.tage?e.tage.includes(id):e.von<=id&&(e.bis||e.von)>=id)&&okA(e)&&okN(e)).sort((a,b)=>(a.zeit||'99').localeCompare(b.zeit||'99')||(a.min||0)-(b.min||0));
  const mk=L('maerkte').filter(m=>m.wochentag===d.getDay()&&!(m.ausser||[]).includes(id)&&okN(m));
  const tp=tips(d,k,ev.length>4?1:2);
  return `<section class="day" id="d-${id}"><div><h2>${i===0?'Heute':i===1?'Morgen':E(f(d,{weekday:'long'}))}<span>${E(f(d,i<2?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'long'}))}</span></h2>${w?`<p class="wx">${E(Math.round(w.min))} bis ${E(Math.round(w.max))} °C, ${E(w.lage)}<br>Regen ${E(w.regen)} %, Böen ${E(w.boe)} km/h</p>${k==='wind'||(k==='nass'&&w.boe>=50)?'<p class="wx warn">Stürmisch: Küste und Boote meiden</p>':''}`:''}</div><div>
  ${ev.length?`<ul class="ev">${ev.map(e=>`<li><time>${E(e.zeit||'offen')}</time><div><h3>${E(e.titel)}</h3><p>${e.nah?`<span class="near">${E(e.ort)}</span>`:E(e.ort)}${e.info?'. '+E(e.info):''}</p><p class="mute">${E({familie:'Für Familien',erwachsene:'Für Erwachsene'}[e.fuer]||'Für alle')}${e.min?', ca. '+E(e.min)+' Min. Fahrt':''}${link(e.url,'Quelle')?' · '+link(e.url,'Quelle'):''}</p>${karte(e)}${teil(e,f(d,{weekday:'long',day:'numeric',month:'long'})+(e.zeit?', '+e.zeit+' Uhr':''))}</div></li>`).join('')}</ul>`:`<p>Für diesen Tag ist ${near||aud!=='alle'?'mit diesem Filter ':''}keine Veranstaltung gemeldet.</p>`}
  ${mk.length?`<p style="margin-top:10px"><b>Wochenmarkt am Vormittag:</b> ${mk.map(m=>karte(m,m.ort)).join(' &nbsp; ')}</p>`:''}
  ${tp.length?`<div class="tip">${tp.map((a,j)=>`<p>${j?'':`<b>${k==='nass'?'Bei Regen':k==='wind'?'Bei Wind':ev.length?'Passt zum Wetter':'Stattdessen'}:</b> `}<b>${E(a.titel)}</b>. ${E(a.info)}<br>${karte(a)}${teil(a)}</p>`).join('')}</div>`:''}</div></section>`}).join('');
 $('news').innerHTML=L('news').slice().sort((a,b)=>b.datum.localeCompare(a.datum)).map(n=>`<li><time>${E(f(D(n.datum),{day:'numeric',month:'numeric'}))}</time><div><h3>${E(n.titel)}</h3><p>${E(n.info)}</p><p class="mute">${link(n.url,n.quelle||'Quelle')}</p></div></li>`).join('');
 const T=iso(t);
 $('hls').innerHTML=L('highlights').filter(h=>(h.bis||h.von)>=T).sort((a,b)=>a.von.localeCompare(b.von)).map(h=>{const n=Math.round((D(h.von)-t)/864e5);return `<article class="hl"><div class="d">${E(h.anzeige)}</div><div class="b"><h3 style="font-size:22px">${E(h.titel)}</h3><p>${h.nah?`<span class="near">${E(h.ort)}</span>`:E(h.ort)}</p><p>${E(h.info)}</p>${h.tipp?`<p><b>Planung:</b> ${E(h.tipp)}</p>`:''}<p class="st ${E(h.status)}">${E({fest:'Termin steht',erwartet:'Erwartet, noch nicht bestätigt',offen:'Termin 2027 noch offen'}[h.status]||h.status)}${link(h.url,'Quelle')?' · '+link(h.url,'Quelle'):''}</p>${karte(h)}${teil(h,h.anzeige)}</div><div class="c">${h.status==='offen'?'':n<=0?'<b>läuft</b>':`<b>${n}</b>${n===1?'Tag':'Tage'}`}</div></article>`}).join('');
 const m=S.meta?.aktualisiert?new Date(S.meta.aktualisiert):null;
 if(m&&!isNaN(m)){const old=Date.now()-m>36*36e5;$('stand').textContent=`Nordküste von Pollença bis Cala Ratjada, dazu Artà und Manacor. Termine vom ${f(m,{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})} Uhr, Wetter ${S.live?'von jetzt':'gespeichert'}${old?'. Termine und Preise sind älter als ein Tag, bitte vorher prüfen':''}`}
}
const eur=n=>typeof n==='number'?Math.round(n)+' €':'–';
let done={},doneOk=false,DB=null,hs='offen',hk='',hr='';
function todos(){
 const all=L('ideen').filter(a=>a.id),n=all.filter(a=>done[a.id]).length,m=new Date().getMonth()+1,MN=['','Jan.','Feb.','März','April','Mai','Juni','Juli','Aug.','Sept.','Okt.','Nov.','Dez.'];
 $('hz').textContent=n?`${n} von ${all.length} Highlights geschafft`:`${all.length} Highlights zum Abhaken`;$('hp').style.width=(all.length?n/all.length*100:0)+'%';
 const ks=[...new Set(all.map(a=>a.kat))].sort();if($('hk').options.length!==ks.length+1)$('hk').innerHTML='<option value="">Alle Arten</option>'+ks.map(k=>`<option>${E(k)}</option>`).join('');$('hk').value=hk;const rs=[...new Set(all.map(a=>a.region))];if($('hr').options.length!==rs.length+1)$('hr').innerHTML='<option value="">Alle Orte</option>'+rs.map(k=>`<option>${E(k)}</option>`).join('');$('hr').value=hr;
 document.querySelectorAll('#hf [data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===hs));
 const v=all.filter(a=>(hs==='alle'||(hs==='fertig')===!!done[a.id])&&(!hk||a.kat===hk)&&(!hr||a.region===hr)),foc=document.activeElement?.id;
 $('hl2').innerHTML=[...new Set(v.map(a=>a.region))].map(g=>`<section class="reg"><h2>${E(g)}</h2>${v.filter(a=>a.region===g).map(a=>{const d=done[a.id],out=a.monate?.length&&!a.monate.includes(m);return `<div class="todo${d?' done':''}"><input type="checkbox" id="h-${E(a.id)}" data-id="${E(a.id)}"${d?' checked':''}${doneOk&&darf?'':' disabled'}><div><label for="h-${E(a.id)}">${E(a.titel)}</label><p class="inf">${E(a.info)}</p><p class="mute">${d?.am?'Gemacht am '+E(f(D(d.am),{day:'numeric',month:'long',year:'numeric'}))+von(d)+' · ':''}${E(a.ort)}${a.min?', ca. '+E(a.min)+' Min. Fahrt':''}${a.monate?.length?' · '+(out?'erst ab '+E(MN[a.monate.find(x=>x>m)||a.monate[0]]):'jetzt Saison'):''}${a.seite?' · '+E(a.seite):''}${link(a.url,'x')?' · '+link(a.url,'Website'):''}</p>${karte(a)}${teil(a)}${d&&darf?` &nbsp; <button class="txt" data-mo="${E(a.id)}">Als Moment festhalten</button>`:''}</div></div>`}).join('')}</section>`).join('')||`<p style="margin-top:24px">${hs==='fertig'?'Noch nichts abgehakt. Der erste Ausflug wartet.':'Mit dieser Auswahl ist nichts offen.'}</p>`;
 if(foc?.startsWith('h-'))$(foc)?.focus({preventScroll:true})}
$('hf').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){hs=b.dataset.s;todos()}});
$('hr').addEventListener('change',()=>{hr=$('hr').value;todos()});
$('hk').addEventListener('change',()=>{hk=$('hk').value;todos()});
$('hl2').addEventListener('change',async e=>{const c=e.target,id=c.dataset.id;if(!id||!DB)return;c.disabled=true;$('herr').hidden=true;
 try{const r=DB.doc('erledigt/'+id);if(c.checked)await r.set({am:iso(new Date()),...(ich?{von:ich}:{})});else await r.delete()}
 catch{$('herr').textContent='Der Haken konnte nicht gespeichert werden. Bitte noch einmal versuchen.';$('herr').hidden=false;todos()}});
function flights(){
 const F=S.fluege;if(!F?.hin||!F?.rueck){$('wish').innerHTML='<p>Noch keine Flugpreise vorhanden.</p>';return}
 const H=F.hin,R=F.rueck,t=add(new Date(),0),dd=d=>f(d,{weekday:'short',day:'numeric',month:'numeric'}),lo=n=>n<70?' class="lo"':'';
 $('fst').textContent=`Preise pro Person im Basic-Tarif von ${F.airline||'Eurowings'}, aufgegebenes Gepäck kostet extra. ${F.stand||''}. Preise ändern sich laufend.`;
 const fr=add(t,(5-t.getDay()+7)%7),we=Array.from({length:6},(_,i)=>{const a=add(fr,i*7),b=add(a,2);return{a,b,h:H[iso(a)],r:R[iso(b)]}}).filter(x=>x.h&&x.r).map(x=>({...x,s:x.h+x.r}));
 const w=we[0]&&iso(we[0].a)===iso(fr)?we[0]:null;
 $('wish').innerHTML=w?`<div class="wish"><div><h3>Euer Wunschwochenende</h3><p><b>${E(f(w.a,{weekday:'long',day:'numeric',month:'long'}))}</b>, ${E(eur(w.h))}<br>${E(F.freitag)}</p><p><b>${E(f(w.b,{weekday:'long',day:'numeric',month:'long'}))}</b>, ${E(eur(w.r))}<br>${E(F.sonntag)}</p></div><div class="sum"><b>${E(eur(w.s))}</b>hin und zurück</div></div>`:'<p style="margin-top:12px">Für das kommende Wochenende ist kein direkter Hin- und Rückflug mit Preis gemeldet.</p>';
 $('go').innerHTML=link(F.urlHin,'Hinflug bei Eurowings')+link(F.urlRueck,'Rückflug bei Eurowings');
 const T=iso(t),out=Object.keys(H).filter(k=>k>T),trips=out.map(k=>{let b=null;for(let n=2;n<=14;n++){const q=iso(add(D(k),n));if(R[q]&&(!b||H[k]+R[q]<b.s))b={k,q,n,s:H[k]+R[q]}}return b}).filter(Boolean).sort((a,b)=>a.s-b.s||a.n-b.n).slice(0,5);
 const min=Math.min(...out.map(k=>H[k])),cheap=out.filter(k=>H[k]===min).sort();
 const ex=(F.extra||[]).filter(x=>x.datum>T);
 $('deals').innerHTML=(cheap.length?`<div class="deal"><div><h3>Nur hin nach Palma</h3><p>${cheap.map(k=>E(dd(D(k)))).join(', ')}</p></div><b>${E(eur(min))}</b></div>`:'')+ex.map(x=>`<div class="deal"><div><h3>${E(x.strecke)} mit ${E(x.airline)}</h3><p>${E(dd(D(x.datum)))}, ${E(x.zeit)}</p><p class="mute">${E(x.info)} · ${link(x.url,'Quelle')}</p></div><b>${E(eur(x.preis))}</b></div>`).join('')+trips.map(x=>`<div class="deal"><div><h3>${E(dd(D(x.k)))} bis ${E(dd(D(x.q)))}</h3><p>Hin und zurück, ${x.n} Nächte (${E(eur(H[x.k]))} + ${E(eur(R[x.q]))})</p></div><b>${E(eur(x.s))}</b></div>`).join('');
 const B=F.bremen;$('bre').hidden=!B;if(B){$('bh').textContent=B.hinweis||'';$('bs').textContent=B.stand||'';$('bg').innerHTML=link(B.url,'Bremen bei Ryanair');
  $('bd').innerHTML=(B.angebote||[]).filter(x=>x.hin>T).sort((a,b)=>!!a.rueck-!!b.rueck||a.preis-b.preis).map(x=>`<div class="deal"><div><h3>${E(dd(D(x.hin)))}${x.rueck?' bis '+E(dd(D(x.rueck))):', nur hin'}</h3><p>${E(x.airline)}${x.rueck?', '+Math.round((D(x.rueck)-D(x.hin))/864e5)+' Nächte':''}${x.wochenende?', <span class="near">übers Wochenende</span>':''}${x.zeit?'<br>'+E(x.zeit):''}</p><p class="mute">${x.info?E(x.info)+' · ':''}${link(x.url,x.quelle||'Quelle')}</p></div><b>${E(eur(x.preis))}</b></div>`).join('')}
 $('fd').innerHTML=Array.from({length:8},(_,i)=>add(t,i)).map(d=>{const k=iso(d);return `<tr><td>${E(dd(d))}</td><td${lo(H[k])}>${E(eur(H[k]))}</td><td${lo(R[k])}>${E(eur(R[k]))}</td></tr>`}).join('');
 const best=Math.min(...we.map(x=>x.s));
 $('fw').innerHTML=we.map(x=>`<tr><td>${E(f(x.a,{day:'numeric',month:'numeric'}))}–${E(f(x.b,{day:'numeric',month:'numeric'}))}</td><td>${E(eur(x.h))}</td><td>${E(eur(x.r))}</td><td${x.s===best?' class="lo"':''}><b>${E(eur(x.s))}</b></td></tr>`).join('');
}
function tab(){const c={'#jahr':'jahr','#highlights':'highlights','#fluege':'fluege','#erlebt':'erlebt','#orte':'orte','#muell':'muell'}[location.hash]||'woche';for(const i of['woche','jahr','highlights','orte','muell','fluege','erlebt']){$(i).hidden=i!==c;$('t-'+i).setAttribute('aria-selected',i===c)}}
$('t-jahr').onclick=()=>{location.hash='jahr';tab()};$('t-highlights').onclick=()=>{location.hash='highlights';tab()};$('t-fluege').onclick=()=>{location.hash='fluege';tab()};$('t-erlebt').onclick=()=>{location.hash='erlebt';tab()};$('t-orte').onclick=()=>{location.hash='orte';tab()};$('t-muell').onclick=()=>{location.hash='muell';tab()};$('t-woche').onclick=()=>{location.hash='woche';tab()};
addEventListener('hashchange',tab);tab();
document.querySelector('nav').addEventListener('click',e=>{if(e.target.closest('button'))scrollTo({top:0,behavior:'instant'})});
$('strip').addEventListener('click',e=>{const a=e.target.closest('[data-day]');if(a){e.preventDefault();$('d-'+a.dataset.day)?.scrollIntoView()}});
$('fil').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f)aud=b.dataset.f;else near=!near;try{localStorage.setItem('arta-filter',JSON.stringify({aud,near}))}catch{}draw()});
// Erlebt: erinnerungen/<id> = {titel,datum,ort?,karte?,lat?,lng?,text?,fotos[],wieder?,vorlauf?,erinnernAm?,jaehrlich?,gemeldet?,highlight?}
let M=[],AS=null,F=null,busy=0;const DK='betlem-moment',okId=x=>/^[\w-]{8,80}$/.test(x||''),src=x=>window.lokal.url(x);
const plusJ=(s,n=1)=>{const d=D(s);return iso(new Date(d.getFullYear()+n,d.getMonth(),d.getDate()))};
const naechst=e=>{if(!e.wieder)return null;let w=e.wieder;const t=iso(new Date());for(let i=0;e.jaehrlich&&w<t&&i<60;i++)w=plusJ(w);return{w,ab:iso(add(D(w),-(e.vorlauf||30)))}};
const lang=s=>f(D(s),{day:'numeric',month:'long',year:'numeric'});
const koord=s=>{const m=String(s||'').match(/(-?\d{1,2}\.\d{3,})\s*(?:,|%2C)\s*(-?\d{1,3}\.\d{3,})/i);return m&&Math.abs(m[1])<=90&&Math.abs(m[2])<=180?{lat:+m[1],lng:+m[2]}:null};
const kurl=e=>/^https:\/\//.test(e.karte||'')?e.karte:typeof e.lat==='number'&&typeof e.lng==='number'?`https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`:e.ort?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.ort):'';
const mText=e=>[e.titel,[e.ort,e.datum&&lang(e.datum)].filter(Boolean).join(', '),e.text,kurl(e)].filter(Boolean).join('\n');
const laden=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
function ics(e){const n=naechst(e),x=s=>String(s||'').replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n'),z=s=>s.replace(/-/g,''),falt=l=>{const o=[];let c='',b=0;for(const ch of l){const g=new TextEncoder().encode(ch).length;if(b+g>73){o.push(c);c=' ';b=1}c+=ch;b+=g}o.push(c);return o.join('\r\n')};
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rund um Betlem//DE','BEGIN:VEVENT','UID:'+e.id+'@rund-um-betlem','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;VALUE=DATE:'+z(n.w),'DTEND;VALUE=DATE:'+z(iso(add(D(n.w),1))),'SUMMARY:'+x(e.titel),'LOCATION:'+x(e.ort),'DESCRIPTION:'+x([e.text,kurl(e)].filter(Boolean).join('\n')),...(e.jaehrlich?['RRULE:FREQ=YEARLY']:[]),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x(e.titel+' steht bald wieder an'),'TRIGGER:-P'+(e.vorlauf||30)+'D','END:VALARM','END:VEVENT','END:VCALENDAR'].map(falt).join('\r\n')+'\r\n'}
function momente(){
 const q=$('ms').value.trim().toLowerCase(),t=iso(new Date()),v=M.filter(e=>!q||[e.titel,e.ort,e.text,e.datum&&lang(e.datum)].join(' ').toLowerCase().includes(q)).sort((a,b)=>(b.datum||'').localeCompare(a.datum||''));
 $('mh').textContent=M.length?(M.length===1?'1 schöner Moment':M.length+' schöne Momente'):'Unsere schönsten Momente';$('mi').hidden=M.length>0;$('ms').hidden=M.length<4;
 $('ml').innerHTML=v.map(e=>{const p=(e.fotos||[]).filter(okId),n=naechst(e),u=kurl(e);return `<article class="mo${p.length?'':' no'}">${p.length?`<div class="ph${p.length>1?' many':''}">${p.map((x,i)=>`<button data-gr="${E(x)}" aria-label="Foto ${i+1} groß zeigen"><img src="${E(src(x))}" loading="lazy" alt="Foto ${i+1}: ${E(e.titel)}"></button>`).join('')}</div>`:''}<div><h3>${E(e.titel)}</h3><p class="mute">${E(e.datum?lang(e.datum):'')}${e.von&&NAM[e.von]?' · festgehalten'+von(e):''}${e.ort?' · '+E(e.ort):''}${u?' · '+link(u,'Karte öffnen'):''}</p>${e.text?`<p>${E(e.text)}</p>`:''}${n&&n.w>=t?`<p class="st fest">Steht wieder an: ${E(lang(n.w))}. Erinnerung ab ${E(lang(n.ab))}${e.jaehrlich?', jedes Jahr':''}.</p><button class="txt" data-kal="${E(e.id)}">In den Kalender eintragen</button>`:''}${waLink(mText(e))}${darf?`<div class="ac">${p.length&&navigator.canShare?`<button class="txt" data-tf="${E(e.id)}">Mit Foto teilen</button>`:''}<button class="txt" data-ed="${E(e.id)}">Bearbeiten</button><button class="txt" data-de="${E(e.id)}">Löschen</button></div>`:''}</div></article>`}).join('')||(q?'<p>Dazu ist nichts gespeichert.</p>':'');
 const an=M.map(e=>({e,n:naechst(e)})).filter(x=>x.n&&x.n.ab<=t&&x.n.w>=t).sort((a,b)=>a.n.w.localeCompare(b.n.w));
 $('wv').innerHTML=an.map(({e,n})=>`<div class="wvb"><b>Steht wieder an: ${E(e.titel)}</b>, ${E(lang(n.w))}. <a href="#erlebt">Moment ansehen</a></div>`).join('')}
// EXIF: Aufnahmedatum und GPS
function exif(buf){try{const u=new Uint8Array(buf),v=new DataView(buf);for(let i=0;i<u.length-20;i++){if(u[i]!==69||u[i+1]!==120||u[i+2]!==105||u[i+3]!==102||u[i+4]||u[i+5])continue;const b=i+6,le=u[b]===73;if(u[b]!==u[b+1]||(!le&&u[b]!==77))continue;
 const dir=o=>{const m={},n=v.getUint16(b+o,le);for(let k=0;k<n;k++){const p=b+o+2+k*12;m[v.getUint16(p,le)]=p}return m},val=p=>v.getUint32(p+8,le),R={},d0=dir(val(b-4));
 if(d0[0x8769]){const p=dir(val(d0[0x8769]))[0x9003];if(p){const z=String.fromCharCode(...u.subarray(b+val(p),b+val(p)+10));if(/^\d{4}:\d\d:\d\d$/.test(z)&&z>'1990')R.datum=z.replace(/:/g,'-')}}
 if(d0[0x8825]){const g=dir(val(d0[0x8825])),gr=p=>{const o=b+val(p),q=k=>v.getUint32(o+k*8,le)/(v.getUint32(o+k*8+4,le)||1);return q(0)+q(1)/60+q(2)/3600};if(g[2]&&g[4]){const a=gr(g[2])*(g[1]&&u[g[1]+8]===83?-1:1),c=gr(g[4])*(g[3]&&u[g[3]+8]===87?-1:1);if((a||c)&&Math.abs(a)<=90&&Math.abs(c)<=180){R.lat=+a.toFixed(6);R.lng=+c.toFixed(6)}}}
 return R}}catch{}return{}}
async function klein(file){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.84));if(!b)throw 0;return b}finally{URL.revokeObjectURL(u)}}
const FI=['titel','datum','ort','karte','text','wv','wann','vor','jahr'],G=k=>$('m-'+k),wert=k=>G(k).type==='checkbox'?G(k).checked:G(k).value;
const merk=()=>{try{F?localStorage.setItem(DK,JSON.stringify({F,v:Object.fromEntries(FI.map(k=>[k,wert(k)]))})):localStorage.removeItem(DK)}catch{}};
function thumbs(){$('mth').innerHTML=F?F.fotos.map((x,i)=>`<div><img src="${E(src(x))}" alt="Foto ${i+1}"><button type="button" data-rm="${E(x)}" aria-label="Foto ${i+1} entfernen">×</button></div>`).join(''):''}
function auf(st,v){F=st;for(const k of FI){const e=G(k);if(e.type==='checkbox')e.checked=!!v[k];else e.value=v[k]??''}
 if(!G('vor').value)G('vor').value='30';$('wvf').hidden=!G('wv').checked;$('mft').textContent=F.id?'Moment bearbeiten':'Neuer Moment';$('ferr').hidden=true;$('pw').hidden=!AS;$('mf').hidden=false;$('mn').hidden=true;thumbs();merk()}
function zu(){F=null;$('mf').hidden=true;$('mn').hidden=!darf;merk()}
const neu=(v={},hid)=>auf({id:null,fotos:[],alt:[],neu:[],hid:hid||null,dat:false},{datum:iso(new Date()),vor:'30',jahr:true,...v});
const weg=async l=>{for(const x of l)try{await AS?.delete(x)}catch{}};
$('mn').onclick=()=>{neu();$('mf').scrollIntoView();G('titel').focus({preventScroll:true})};
$('mf').addEventListener('input',e=>{if(!F)return;if(e.target.id==='m-datum')F.dat=true;if(e.target.id==='m-wv'){$('wvf').hidden=!G('wv').checked;if(G('wv').checked&&!G('wann').value){let w=G('datum').value||iso(new Date());const t=iso(new Date());do w=plusJ(w);while(w<=t);G('wann').value=w}}merk()});
$('mth').addEventListener('click',async e=>{const x=e.target.dataset.rm;if(!x||!F)return;F.fotos=F.fotos.filter(y=>y!==x);thumbs();if(F.neu.includes(x)){F.neu=F.neu.filter(y=>y!==x);merk();await weg([x])}else merk()});
$('m-file').addEventListener('change',async e=>{const l=[...e.target.files].slice(0,20),ziel=F;e.target.value='';if(!l.length||!AS||!ziel||busy)return;busy=1;$('m-ok').disabled=true;$('m-ab').disabled=true;$('m-file').disabled=true;$('ferr').hidden=true;let bad=0,voll=false;
 for(let i=0;i<l.length;i++){$('pt').textContent=`Foto ${i+1} von ${l.length} wird gespeichert …`;try{const x=exif(await l[i].arrayBuffer());if(x.datum&&!F.dat&&!F.id){G('datum').value=x.datum;F.dat=true}
   if(x.lat!==undefined&&!G('karte').value.trim()){G('karte').value=`${x.lat}, ${x.lng}`;$('mk').textContent='Standort aus dem Foto übernommen.'}
   const a=await AS.upload(await klein(l[i]),{type:'image/jpeg'});F.fotos.push(a.id);F.neu.push(a.id);thumbs();merk()}catch(z){bad++;if(z?.code==='quota_or_state')voll=true}}
 busy=0;$('pt').textContent='Weitere Fotos auswählen';$('m-ok').disabled=false;$('m-ab').disabled=false;$('m-file').disabled=false;if(bad){$('ferr').textContent=voll?'Der Fotospeicher ist voll. Löscht alte Fotos, bevor ihr neue hinzufügt.':`${bad===1?'Ein Foto konnte':bad+' Fotos konnten'} nicht gespeichert werden. Bitte noch einmal versuchen.`;$('ferr').hidden=false}});
$('m-ab').onclick=async()=>{if(busy||!F)return;const l=F.neu;zu();await weg(l)};
$('mf').addEventListener('submit',async e=>{e.preventDefault();if(busy||!F||!DB)return;const A=F,titel=G('titel').value.trim();const er=t=>{$('ferr').textContent=t;$('ferr').hidden=false};if(!titel)return er('Bitte eintragen, was es war.');if(!G('datum').value)return er('Bitte ein Datum eintragen.');if(G('wv').checked&&!G('wann').value)return er('Bitte eintragen, wann es wieder ansteht.');
 const ka=G('karte').value.trim(),url=(ka.match(/https:\/\/\S+/)||[])[0],ko=koord(ka);if(ka&&!url&&!ko)return er('Der Standort braucht einen Kartenlink oder Koordinaten. Einen Namen bitte bei „Wo?“ eintragen.');
 const d={titel,datum:G('datum').value,fotos:A.fotos},old=M.find(x=>x.id===A.id);if(G('ort').value.trim())d.ort=G('ort').value.trim();if(url)d.karte=url;if(ko)Object.assign(d,ko);if(G('text').value.trim())d.text=G('text').value.trim();if(A.hid)d.highlight=A.hid;{const v=A.id?old?.von:ich;if(v)d.von=v}
 if(G('wv').checked){d.wieder=G('wann').value;d.vorlauf=+G('vor').value;d.jaehrlich=G('jahr').checked;d.erinnernAm=iso(add(D(d.wieder),-d.vorlauf));if(old?.gemeldet&&old.wieder===d.wieder&&old.vorlauf===d.vorlauf)d.gemeldet=old.gemeldet}
 busy=1;$('m-ok').disabled=true;$('m-ok').textContent='Wird gespeichert …';
 try{await DB.doc('erinnerungen/'+(A.id||'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))).set(d);const l=A.alt.concat(A.neu).filter(x=>!A.fotos.includes(x));zu();weg(l);$('mh').scrollIntoView()}catch{er('Das Speichern hat nicht geklappt. Eure Eingaben sind noch da, bitte noch einmal versuchen.')}
 busy=0;$('m-ok').disabled=false;$('m-ok').textContent='Speichern'});
$('ms').addEventListener('input',momente);
$('ml').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.gr){$('gr').querySelector('img').src=src(b.dataset.gr);$('gr').showModal();return}
 if(b.dataset.kal){const x=M.find(y=>y.id===b.dataset.kal);if(x)laden(new Blob([ics(x)],{type:'text/calendar'}),'Erinnerung.ics');return}
 if(b.dataset.tf){const x=M.find(y=>y.id===b.dataset.tf);if(!x)return;try{const fs=TF[x.id]||[];if(fs.length&&navigator.canShare({files:fs}))await navigator.share({files:fs,text:mText(x)});else await navigator.share({text:mText(x)})}catch(z){if(z?.name!=='AbortError'){$('merr').textContent='Das Teilen mit Foto geht hier nicht. Nutzt bitte „WhatsApp“.';$('merr').hidden=false}}return}
 if(b.dataset.ed){if(busy)return;const x=M.find(y=>y.id===b.dataset.ed);if(!x)return;if(F)await weg(F.neu);const ko=typeof x.lat==='number'?`${x.lat}, ${x.lng}`:'';auf({id:x.id,fotos:[...(x.fotos||[])],alt:[...(x.fotos||[])],neu:[],hid:x.highlight||null,dat:true},{titel:x.titel,datum:x.datum,ort:x.ort,karte:x.karte||ko,text:x.text,wv:!!x.wieder,wann:x.wieder&&naechst(x).w,vor:String(x.vorlauf||30),jahr:x.wieder?x.jaehrlich:true});$('mf').scrollIntoView();return}
 if(b.dataset.de){if(!b.dataset.ja){b.dataset.ja=1;b.textContent='Wirklich löschen?';setTimeout(()=>{if(b.isConnected){delete b.dataset.ja;b.textContent='Löschen'}},5000);return}
  const x=M.find(y=>y.id===b.dataset.de);b.disabled=true;$('merr').hidden=true;try{await DB.doc('erinnerungen/'+x.id).delete();if(F?.id===x.id)zu();weg(x.fotos||[])}catch{b.disabled=false;$('merr').textContent='Das Löschen hat nicht geklappt. Bitte noch einmal versuchen.';$('merr').hidden=false}}});
$('gr').addEventListener('click',()=>$('gr').close());
$('hl2').addEventListener('click',e=>{const id=e.target.dataset.mo,a=id&&L('ideen').find(x=>x.id===id);if(!a||$('mn').disabled)return;location.hash='erlebt';tab();if(!F)neu({titel:a.titel,ort:a.ort,datum:done[id]?.am||iso(new Date())},id);$('mf').scrollIntoView()});
let TF={};async function tfLaden(){const n={};for(const e of M){const l=[];for(const id of(e.fotos||[]).slice(0,5)){try{const b=await AS.blob(id);if(b)l.push(new File([b],'foto-'+(l.length+1)+'.jpg',{type:'image/jpeg'}))}catch{}}n[e.id]=l}TF=n}
async function erlebt(db){DB=db;AS=window.lokal.assets;
 db.collection('erinnerungen').onSnapshot(q=>{M=q.docs.map(d=>({...d.data(),id:d.id}));momente();tfLaden();if($('mn').disabled){$('mn').disabled=false;try{const p=JSON.parse(localStorage.getItem(DK)||'null');if(p?.F&&Array.isArray(p.F.fotos)&&p.v&&!F)auf(p.F,p.v)}catch{}}},()=>{$('merr').textContent='Die Momente lassen sich gerade nicht laden.';$('merr').hidden=false})}
const darf=true,ich=null,NAM={},von=()=>'',namen=()=>{};
$('m-geo').onclick=()=>{const k=$('mk');if(!navigator.geolocation){k.textContent='Dieses Gerät gibt keinen Standort weiter.';return}k.textContent='Standort wird gesucht …';
 navigator.geolocation.getCurrentPosition(p=>{G('karte').value=p.coords.latitude.toFixed(6)+', '+p.coords.longitude.toFixed(6);k.textContent='Standort übernommen, auf etwa '+Math.round(p.coords.accuracy)+' m genau.';merk()},e=>{k.textContent=e.code===1?'Der Standort ist nicht erlaubt. Bitte in den Einstellungen des Handys für diese App freigeben.':'Der Standort war nicht zu finden. Bitte noch einmal versuchen.'},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})};
$('sich').onclick=async()=>{const m=$('sm');m.textContent='Sicherung wird erstellt …';try{laden(await window.lokal.sichern(),'Betlem-Sicherung-'+iso(new Date())+'.json');m.textContent='Sicherung erstellt. Legt sie zum Beispiel in „Dateien“ ab.'}catch{m.textContent='Die Sicherung hat nicht geklappt.'}};
$('ein').onchange=async e=>{const d=e.target.files[0],m=$('sm');e.target.value='';if(!d)return;m.textContent='Wird eingelesen …';try{const n=await window.lokal.einlesen(d);m.textContent=(n===1?'1 Moment':n+' Momente')+' und eure Haken sind eingelesen.'}catch{m.textContent='Das ist keine Sicherung dieser App.'}};
{const da=matchMedia('(display-mode: standalone)').matches||navigator.standalone;let weg=false;try{weg=!!localStorage.getItem('betlem-inst')}catch{}
 if(!da&&!weg&&matchMedia('(pointer: coarse)').matches){$('instt').textContent=/iPhone|iPad|Macintosh/.test(navigator.userAgent)?'In Safari unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Erst danach eintragen, denn Safari und die App speichern getrennt.':'Im Browser-Menü „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.';$('inst').hidden=false}
 $('inst').querySelector('button').onclick=()=>{$('inst').hidden=true;try{localStorage.setItem('betlem-inst','1')}catch{}}}
const frisch=()=>{};
async function wetter(){const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=39.754&longitude=3.315&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max&timezone=Europe%2FMadrid&forecast_days=8');if(!r.ok)throw 0;const d=(await r.json()).daily;
 return{items:d.time.map((t,i)=>{const c=d.weather_code[i];return{datum:t,max:d.temperature_2m_max[i],min:d.temperature_2m_min[i],regen:d.precipitation_probability_max[i]??0,boe:Math.round(d.wind_gusts_10m_max[i]??0),lage:c===0?'sonnig':c<=2?'heiter':c===3?'wolkig':c<=48?'neblig':c>=95?'Gewitter':'Regen'}}).filter(x=>typeof x.max==='number'&&typeof x.min==='number')}}
const fail=t=>{$('msg').textContent=t;$('msg').hidden=false;$('stand').textContent='Nordküste von Pollença bis Cala Ratjada, dazu Artà und Manacor'};
let OM=null;
function orte(){if(!OM)return;const o=OM.orte||[];
 $('ol').innerHTML=[...new Set(o.map(x=>x.gruppe))].map(g=>`<section><h2>${E(g)}</h2>${o.filter(x=>x.gruppe===g).map(x=>`<article class="or"><h3>${E(x.titel)}</h3><p>${E(x.ort)}</p>${x.info?`<p class="mute">${E(x.info)}</p>`:''}${karte(x)}${teil(x)}</article>`).join('')}</section>`).join('');
 const m=OM.muell||{},P=m.plan,d=new Date().getDay();$('mz').textContent=m.zeit||'';
 $('mp').innerHTML=P?[1,2,3,4,5,6,0].map(i=>`<li${i===d?' class="heute"':''}><b>${i===d?'Heute, ':''}${E(['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'][i].slice(0,i===d?2:20))}</b><span>${E((P[i]||[]).join(' und ')||'keine Abholung')}</span></li>`).join(''):'';
 $('mh2').innerHTML=(m.hinweise||[]).map(h=>`<section class="mi"><h3>${E(h.titel)}</h3>${(h.zeilen||[]).map(z=>`<p>${E(z)}</p>`).join('')}${link(h.url,h.linktext||'Mehr dazu')}</section>`).join('')}
let geholt=0;
async function holen(){geholt=Date.now();
 fetch('orte.json').then(r=>r.ok?r.json():null).then(j=>{if(j){OM=j;orte()}}).catch(()=>{});
 try{const[r,r2]=await Promise.all([fetch('feed.json'),fetch('ideen.json')]);if(!r.ok||!r2.ok)throw 0;const j=await r.json();j.ideen=await r2.json();const w=S.live&&S.wetter;S=j;if(w){S.wetter=w;S.live=true}$('msg').hidden=true;draw();todos();flights()}catch{if(!S.meta)fail('Die Daten laden gerade nicht. Bitte später mit Internet noch einmal öffnen.')}
 try{const w=await wetter();if(w.items.length){S.wetter=w;S.live=navigator.onLine;if(S.meta)draw()}}catch{}}
(async()=>{const db=window.lokal.db;erlebt(db);db.collection('erledigt').onSnapshot(q=>{doneOk=true;done=Object.fromEntries(q.docs.map(d=>[d.id,d.data()]));if(S.meta)draw();todos()},()=>{$('herr').textContent='Dieses Gerät erlaubt das Speichern gerade nicht. Im privaten Modus geht es nicht.';$('herr').hidden=false});
 navigator.storage?.persist?.().catch(()=>{});await holen()})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-geholt>18e5)holen()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
let last=iso(new Date());setInterval(()=>{const n=iso(new Date());if(n!==last){last=n;if(S.meta){draw();todos();flights()}orte();momente()}frisch()},60000);
}
// iPhone-Symbol: aus der Vektorgrafik ein PNG malen, weil iOS hier kein SVG nimmt
{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=180;c.getContext('2d').drawImage(i,0,0,180,180);const l=document.createElement('link');l.rel='apple-touch-icon';l.href=c.toDataURL('image/png');document.head.append(l)};i.src='icon.svg'}
