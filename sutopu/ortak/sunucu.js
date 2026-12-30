// Ortak veritabanı (Firestore, REST). Ek kütüphane yok. Kesintide son bilgi ekranda kalır, kayıtlar sırada bekler.
// durum/{g}: herkesin gördüğü program; oda/{o}: yönetimin özel kaydı; rehber/{r}: transfer kişileri; olay: takımların istekleri.
const OZEL=['pend','msgs','notes','onay','yon','mgr','kod','harita','grupla','bil','bekle','ozet'],REH=['drv','adm','gor'];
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
