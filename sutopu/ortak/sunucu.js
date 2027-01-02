// Ortak veritabanı (Firestore, REST). Ek kütüphane yok. Kesintide son bilgi ekranda kalır, kayıtlar sırada bekler.
// durum/{g}: takım linkiyle görülen program; ekip/{c}: hakem ve delege bilgisi; oda/{o}: yönetimin özel kaydı; rehber/{r}: transfer kişileri; olay: takımların istekleri.
const OZEL=['pend','msgs','notes','onay','yon','mgr','kod','harita','grupla','bil','bekle','ozet','sir','oto','davet','elle','oteller','trD','bilet','biletS'],REH=['drv','adm','gor','gelis','gidis','trT'];
// Kaydı parçalara ayırır (bol) ve birleştirir (birles). Hakem ve delegenin adı, görevi, oteli ve saatleri takım linkinin açtığı kayda yazılmaz.
const EKIP=['crAd','eskiAd','gorev','trC'],BOS='{}';
function bol(s){s.gorAd=Object.fromEntries(Object.entries(s.gor).filter(([k])=>k!='-').map(([k,p])=>[k,p.map(x=>x.name).filter(Boolean).join(', ')]));s.crAd=Object.fromEntries(CREWS.map(t=>[t,Object.fromEntries(s.mgr[t].map(p=>[p.id,p.name]))]));
 const d={...s},o={},r={},e={},tO=new Set(TEAMS.map(t=>otelKey(s.hotel[t]||''))),ay=(k,ek)=>{const g=Object.entries(s[k]||{});d[k]=Object.fromEntries(g.filter(([a])=>!ek(a)));e[k]=Object.fromEntries(g.filter(([a])=>ek(a)))};
 delete d.res;for(const k of OZEL){o[k]=s[k];delete d[k]}for(const k of REH){r[k]=s[k];delete d[k]}for(const k of EKIP){e[k]=s[k];delete d[k]}
 for(const k of['hotel','trv','own','yerler'])ay(k,a=>!!CREW[a.split('.')[0]]||a[0]=='o'&&!tO.has(a));ay('trf',a=>!!CREW[a.split(':')[1].split('.')[0]]);ay('gorAd',a=>a[0]=='o'&&!tO.has(a));return{d,o,r,e}}
// Skorlar programdan ayrı, tek tek okunabilir biçimde durur: sunucu kuralı her skoru girenle karşılaştırır
const skorS=r=>JSON.stringify(r.h==r.a?[r.h,r.a,r.ph,r.pa]:[r.h,r.a]),resM=x=>Object.fromEntries(Object.entries(x).map(([k,r])=>[k,skorS(r)]));
const resO=x=>typeof x=='string'?JSON.parse(x):Object.fromEntries(Object.entries(x||{}).map(([k,v])=>{const[h,a,ph,pa]=JSON.parse(v);return[k,ph==null?{h,a}:{h,a,ph,pa}]}));
const durumO=d=>({...JSON.parse(d.j),res:resO(d.res)});
function birles(d,o,r,e){const s={...d,...o,...r};for(const k in e||{})s[k]=EKIP.includes(k)?e[k]:{...d[k],...e[k]};return s}
const D_=T.db&&`projects/${T.db.p}/databases/${T.db.v||'(default)'}/documents`,// ?taklit: yalnızca bu bilgisayarda çalışan deneme sunucusu (test/taklit.js)
// Örnek veri (?demo) ve denemeler yalnızca Demo adresinde ve bu bilgisayarda açılır; canlı sitede yoktur
YEREL_=typeof location!='undefined'&&location.hostname=='localhost',DEMOSITE=!!T.db?.v,ORNEKLI=DEMOSITE||YEREL_,
TAKLIT=YEREL_&&/[?&]taklit/.test(location.search),TK_='http://localhost:8125/',
URL_=TAKLIT?TK_+'v1/':'https://firestore.googleapis.com/v1/',KIMLIK=TAKLIT?TK_:'https://identitytoolkit.googleapis.com/',YENILE=TAKLIT?TK_+'v1/token':'https://securetoken.googleapis.com/v1/token',GIRIS=TAKLIT?TK_:T.db?.giris;
let JETON=null; // giriş yapılmışsa her istekle giden anahtarı verir
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(n=24)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[b%56]).join('');
// 401: anahtarın süresi dolmuş (telefonun saati yanlış olabilir), bir kez yenilenip tekrar denenir
async function api(yol,govde,zor){const jt=JETON?await JETON(zor):null;
 const c=new AbortController,z=setTimeout(()=>c.abort(),12000);
 try{const r=await fetch(URL_+D_+yol+(yol.includes('?')?'&':'?')+'key='+T.db.k,{method:govde?'POST':'GET',headers:jt?{Authorization:'Bearer '+jt}:{},body:govde&&JSON.stringify(govde),signal:c.signal,cache:'no-store'});
  const j=await r.json().catch(()=>({}));if(!r.ok){if(r.status==401&&jt&&!zor)return api(yol,govde,true);const e=(Array.isArray(j)?j[0]:j).error||{};throw Object.assign(Error(e.message||r.status),{http:r.status,kod:e.status})}return j}
 finally{clearTimeout(z)}}
const V_=v=>v instanceof Date?{timestampValue:v.toISOString()}:typeof v=='string'?{stringValue:v}:typeof v=='boolean'?{booleanValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(V_)}}:v&&typeof v=='object'?{mapValue:{fields:F_(v)}}:{integerValue:String(v)};
const F_=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V_(v)]));
const okuV=v=>v.integerValue!=null?+v.integerValue:v.mapValue?oku(v.mapValue):v.arrayValue?(v.arrayValue.values||[]).map(okuV):v.stringValue??v.booleanValue??v.timestampValue,oku=d=>Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,okuV(v)]));
async function belgeler(yollar){const r=await api(':batchGet',{documents:yollar.map(y=>D_+'/'+y)}),o={};for(const x of r)if(x.found)o[x.found.name.slice(D_.length+1)]={d:oku(x.found),u:x.found.updateTime};return o}
const yaz=(yol,o,kosul,saat,maske)=>({update:{name:D_+'/'+yol,fields:F_(o)},...(maske&&{updateMask:{fieldPaths:maske}}),...(kosul&&{currentDocument:kosul}),...(saat&&{updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]})});
// --- İşlem kayıtları ---
// Her kayıtta eski ve yeni hâl karşılaştırılır, değişen her şey gunluk/{g}-{sürüm} belgesine yazılır. Sunucu, kaydı olmayan değişikliği kabul etmez; kayıt silinemez ve değiştirilemez.
const ATLA=new Set(['at','v','n','m','izv','sir','bilet','biletS','seen','msgAt','bekle','harita','yol','crAd','gorAd','eskiAd','notes','grupla','davet','bil']);
function birim(s){kur(s);const o={},duz=x=>x&&typeof x=='object'&&!Array.isArray(x),ek=(y,x)=>{if(Array.isArray(x)){if(x.length&&x.every(z=>duz(z)&&(z.id??z.n)!=null))x.forEach(z=>o[y+'/'+(z.id??z.n)]=z);else if(x.length)o[y]=x}else if(x!=null&&x!=='')o[y]=x};
 for(const f in s)if(!ATLA.has(f)&&f!='msgs'&&f!='ozet'){if(duz(s[f]))for(const k in s[f])ek(f+'/'+k,s[f][k]);else ek(f,s[f])}
 const B=s.bil||{};ek('top',B[TOP]);for(const k in B['*gel']||{})for(const u in B['*gel'][k])ek('ucus/'+k+'/'+u,B['*gel'][k][u]);
 const ms=(y,l)=>(l||[]).forEach(m=>{const t=m.text;o[y+'/'+m.n]=JSON.parse(JSON.stringify({t:m.t,p:m.p,k:m.k,l:m.l,d:m.d,sent:!!m.sent,to:m.to,text:y=='ozet'?ozetText(s,m.d,'en',{fix:m.fix}):typeof t=='string'?(m.bas?m.bas+'\n\n':'')+t:t?.[m.l]}))});ms('msg',s.msgs);ms('ozet',s.ozet);ms('sev',B[SV]?.m);ms('dav',B[DAV]?.m);return o}
// Giriş ve link kodları kayda yazılmaz
const GIZLI_=/(^|[^A-Za-z0-9])[bcdgkor][A-HJ-NP-Za-km-z2-9]{24}(?![A-Za-z0-9])/g;
function fark(a,b){const A=birim(a),B=birim(b),J=JSON.stringify,l=[];for(const y of new Set([...Object.keys(A),...Object.keys(B)])){const e=A[y],n=B[y];if(J(e)==J(n)||n===undefined&&e.sent)continue;l.push([y,e===undefined?null:e.text&&n&&e.text==n.text?{...e,text:undefined}:e,n===undefined?null:n])}return J(l).replace(GIZLI_,'$1…')}
// Giriş, çıkış, link açma ve davet kaydı. Yazılamazsa işlemi durdurmaz.
const girisYaz=async(tip,m,h='')=>{try{await api(':commit',{writes:[yaz('giris/'+rnd(),{g:m.g,k:m.k,ad:m.ad||'',t:m.t,tip,h,sil:new Date(T.sil)},{exists:false},true)]})}catch(e){console.warn('giriş kaydı',e.message)}};
// Olaylar: yalnızca programa henüz işlenmemiş olanlar
async function olaylar(g,m){
 const r=await api('/durum/'+g+':runQuery',{structuredQuery:{from:[{collectionId:'olay'}],orderBy:[{field:{fieldPath:'at'},direction:'ASCENDING'}],...(m&&{where:{fieldFilter:{field:{fieldPath:'at'},op:'GREATER_THAN',value:{timestampValue:m}}}})}});
 return r.filter(x=>x.document).map(x=>{const d=oku(x.document);return{t:d.t,p:d.p||'',tip:d.tip,slot:d.slot,at:d.at.replace(/\.?(\d*)Z$/,(_,f)=>'.'+f.padEnd(9,'0')+'Z'),ms:Date.parse(d.at)}})}
