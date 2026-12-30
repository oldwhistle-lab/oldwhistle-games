// Ortak veritabanı (Firestore, REST). Ek kütüphane yok. Kesintide son bilgi ekranda kalır, kayıtlar sırada bekler.
// durum/{g}: takım linkiyle görülen program; ekip/{c}: hakem ve delege bilgisi; oda/{o}: yönetimin özel kaydı; rehber/{r}: transfer kişileri; olay: takımların istekleri.
const OZEL=['pend','msgs','notes','onay','yon','mgr','kod','harita','grupla','bil','bekle','ozet','sir','oto','davet','elle','oteller','trD'],REH=['drv','adm','gor','gelis','gidis','trT'];
// Kaydı parçalara ayırır (bol) ve birleştirir (birles). Hakem ve delegenin adı, görevi, oteli ve saatleri takım linkinin açtığı kayda yazılmaz.
const EKIP=['crAd','eskiAd','gorev','trC'],BOS='{}';
function bol(s){s.gorAd=Object.fromEntries(Object.entries(s.gor).filter(([k])=>k!='-').map(([k,p])=>[k,p.map(x=>x.name).filter(Boolean).join(', ')]));s.crAd=Object.fromEntries(CREWS.map(t=>[t,Object.fromEntries(s.mgr[t].map(p=>[p.id,p.name]))]));
 const d={...s},o={},r={},e={},tO=new Set(TEAMS.map(t=>otelKey(s.hotel[t]||''))),ay=(k,ek)=>{const g=Object.entries(s[k]||{});d[k]=Object.fromEntries(g.filter(([a])=>!ek(a)));e[k]=Object.fromEntries(g.filter(([a])=>ek(a)))};
 for(const k of OZEL){o[k]=s[k];delete d[k]}for(const k of REH){r[k]=s[k];delete d[k]}for(const k of EKIP){e[k]=s[k];delete d[k]}
 for(const k of['hotel','trv','own','yerler'])ay(k,a=>!!CREW[a.split('.')[0]]||a[0]=='o'&&!tO.has(a));ay('trf',a=>!!CREW[a.split(':')[1].split('.')[0]]);ay('gorAd',a=>a[0]=='o'&&!tO.has(a));return{d,o,r,e}}
function birles(d,o,r,e){const s={...d,...o,...r};for(const k in e||{})s[k]=EKIP.includes(k)?e[k]:{...d[k],...e[k]};return s}
const D_=T.db&&`projects/${T.db.p}/databases/(default)/documents`,URL_='https://firestore.googleapis.com/v1/';
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(n=24)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[b%56]).join('');
async function api(yol,govde){
 const c=new AbortController,z=setTimeout(()=>c.abort(),12000);
 try{const r=await fetch(URL_+D_+yol+(yol.includes('?')?'&':'?')+'key='+T.db.k,{method:govde?'POST':'GET',body:govde&&JSON.stringify(govde),signal:c.signal,cache:'no-store'});
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=(Array.isArray(j)?j[0]:j).error||{};throw Object.assign(Error(e.message||r.status),{http:r.status,kod:e.status})}return j}
 finally{clearTimeout(z)}}
const V_=v=>typeof v=='string'?{stringValue:v}:typeof v=='boolean'?{booleanValue:v}:{integerValue:String(v)};
const F_=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V_(v)]));
const oku=d=>Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,v.integerValue!=null?+v.integerValue:v.stringValue??v.booleanValue??v.timestampValue]));
async function belgeler(yollar){const r=await api(':batchGet',{documents:yollar.map(y=>D_+'/'+y)}),o={};for(const x of r)if(x.found)o[x.found.name.slice(D_.length+1)]={d:oku(x.found),u:x.found.updateTime};return o}
const yaz=(yol,o,kosul,saat)=>({update:{name:D_+'/'+yol,fields:F_(o)},...(kosul&&{currentDocument:kosul}),...(saat&&{updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]})});
// Olaylar: yalnızca programa henüz işlenmemiş olanlar
async function olaylar(g,m){
 const r=await api('/durum/'+g+':runQuery',{structuredQuery:{from:[{collectionId:'olay'}],orderBy:[{field:{fieldPath:'at'},direction:'ASCENDING'}],...(m&&{where:{fieldFilter:{field:{fieldPath:'at'},op:'GREATER_THAN',value:{timestampValue:m}}}})}});
 return r.filter(x=>x.document).map(x=>{const d=oku(x.document);return{t:d.t,p:d.p||'',tip:d.tip,slot:d.slot,at:d.at.replace(/\.?(\d*)Z$/,(_,f)=>'.'+f.padEnd(9,'0')+'Z'),ms:Date.parse(d.at)}})}
