// Ortak kayıt ve yardımcılar. Asıl kayıt sunucuda (sunucu.js); Demo adresi ayrı veritabanı kullanır, bu bilgisayarda ?yerel varsa yalnızca bu tarayıcı kullanılır.
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// ?demo: şifresiz, hazır uydurma veriyle açılır; her şey yalnızca o tarayıcıda kalır, sunucuya bağlanmaz.
const DEMO=ORNEKLI&&/[?&]demo/.test(location.search),DENEME=DEMO||TAKLIT||DEMOSITE,LOCAL=!T.db||DEMO||YEREL_&&/[?&]yerel/.test(location.search),EK=DEMO?'?demo':TAKLIT?'?taklit':LOCAL?'?yerel':'';if(DENEME)T.key+=DEMO?'-demo2':TAKLIT?'-taklit':'-deneme';
const depo={al(k){try{return JSON.parse(localStorage.getItem(T.key+k))}catch{return null}},koy(k,v){try{localStorage.setItem(T.key+k,JSON.stringify(v));return true}catch{return false}},sil(k){try{localStorage.removeItem(T.key+k)}catch{}}};
// Son alınan kayıt: yönetim, takım, hakem ve delege sayfaları aynı tarayıcıda açılsa da birbirinin kopyasını görmez
const SONK=()=>':son.'+(document.body.classList.contains('yon')?'yon':document.body.dataset.crew||'t');depo.sil(':son');
let st=fresh(),ME=null,kesik=0,busy=()=>false; // ME: giriş linkinin sahibi {rol,t,g,o,r}; kesik: bağlantı yoksa son bilginin saati
const ADMIN=['sahip','yonetici','onay'],onaylar=()=>LOCAL&&!DEMO||['sahip','onay'].includes(ME?.rol);
const clock=(ms,l=AL)=>new Date(ms).toLocaleTimeString(X(l,'loc'),{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
const stamp=(ms,l=AL)=>new Date(ms).toLocaleString(X(l,'loc'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
const slotName=x=>`${dayName(x.day,AL,{day:'numeric',month:'short'})} ${x.time}`;
const waUrl=(text,tel)=>`https://wa.me/${phone(tel)}?text=${encodeURIComponent(text)}`;
let tt;function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',6000)}
// Çizimden sonra klavye odağı aynı düğmeye döner; düğme kalktıysa bölümün başlığına gider
function render(){if(kapandi)return;kur(st);const a=document.activeElement,v=a&&a!=document.body?a.id?'#'+CSS.escape(a.id):a.tagName.toLowerCase()+[...a.attributes].filter(x=>x.name.startsWith('data-')&&x.name!='data-sure'||x.name=='href').map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join(''):'';draw();
 for(const r of document.querySelectorAll('.days')){const b=r.querySelector('[aria-pressed=true]');if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2}
 if(!v||a.isConnected)return;let e=/[#[]/.test(v)&&document.querySelector(v);if(!e){e=document.querySelector('#body h2');if(e)e.tabIndex=-1}e?.focus({preventScroll:true})}
// Takım linki: #ITA.g… yalnızca görüntüler. Kişisel link: #ITA.b… ilk açıldığı cihaza bağlanır, her mesajda yenisi gider. #ITA.bak-p1: yönetimin önizlemesi.
const linkOf=(t,p)=>{const f=CREW[t]?CREW[t].f:ILKT.t[t]?t+'.html':'takim.html',u=new URL(f,location.href);if(LOCAL){u.search=EK;u.hash=(CREW[t]?'':t)+(p?'-'+p:'')}else{u.search=EK;u.hash=(CREW[t]?'':t)+'.'+(p?st.bilet?.[t+'.'+p]:CREW[t]?SIR?.c:ME.g)}return u.href};
const linkBak=(t,p)=>{const u=new URL(linkOf(t),location.href);if(LOCAL)return linkOf(t,p);u.hash=(CREW[t]?'':t)+'.bak-'+p;return u.href};
// Kişiye giden mesajda genel link yerine kendi linki yazar; link gönderilince yenisi hazırlanır, önceki açılmamış link ölür
const kisiMetni=(x,t,p)=>!LOCAL&&!st.bilet?.[t+'.'+p]?x:x.split(linkOf(t)).join(linkOf(t,p));
const biletDon=(k,b,yeni)=>s=>{if(s.bilet?.[k]!=b)return;(s.biletS??={})[k]=b;s.bilet[k]=yeni};
const davetLink=b=>new URL(`yonetim.html${EK}#d=${b}`,location.href).href;

// --- Yönetim kaydı ---
let Q=[],akis=false,tekrar;
const kaydet=run=>{if(LOCAL){const s=depo.al('');st=s?doldur(s):DEMO?st:fresh()}const o=run(st);if(LOCAL)depo.koy('',st);else{Q.push(run);gonder()}render();return o};
function mutate(f,opt={}){const now=Date.now(),txt=opt.note&&clock(now)+' '+opt.note;return kaydet(s=>{const o=apply(s,f,{now,link:t=>linkOf(t),...opt});if(txt)note(s,txt,now);return o})}
function edit(f,n){const now=Date.now(),txt=n&&clock(now)+' '+n;kaydet(s=>{f(s);if(txt)note(s,txt,now)})}
const kapali=()=>Object.assign(Error('link kapalı'),{kapali:1});
let IZLE=null; // otomatik göndericinin durumu
let SIR=null; // {r,c}: rehber ve ekip kayıtlarının güncel kodları; yönetim kaydında durur, biri silinince değişir
async function cek(){ // yönetimin gördüğü tam kayıt
 const yd='durum/'+ME.g,yk='kodlar/'+ME.k;let b={};
 for(let i=0;;i++){const yo='oda/'+ME.o;Object.assign(b,await kendiOku([yk,yd,yo,'izle/'+ME.o,...(SIR?['rehber/'+SIR.r,'ekip/'+SIR.c]:[])]));
  const k=b[yk]?.d;if(!k?.aktif)throw kapali();if(k.o!=ME.o&&i<3){ME.o=k.o;depo.koy(':benyonetim',ME);continue}
  if(!b[yd]||!b[yo])throw Error('kayıt yok');const O=JSON.parse(b[yo].d.j);if(!O.sir)throw Error('kayıt eski');SIR=O.sir;{const z=b['izle/'+ME.o];IZLE=z?JSON.parse(z.d.j):null}const yr='rehber/'+SIR.r,ye='ekip/'+SIR.c;
  if((!b[yr]||!b[ye])&&i<3)continue;
  const s=doldur(birles(durumO(b[yd].d),O,JSON.parse(b[yr].d.j),JSON.parse(b[ye].d.j)));return{s,b,yd,yo,yr,ye,v:b[yd].d.v,ev:await olaylar(ME.g,s.m)}}}
// Her kişinin gönderilmeye hazır bir linki (bilet) ve son gönderilen linki vardır; listeden çıkan link kapatılır
function biletler(s,eO,w){const eB=new Set([...Object.values(eO.bilet||{}),...Object.values(eO.biletS||{})]),eK=eO.kod||{};s.bilet??={};s.biletS??={};
 for(const k in s.bilet)if(!s.kod[k]||s.kod[k]!=eK[k]){delete s.bilet[k];delete s.biletS[k]}
 for(const k in s.kod)if(!yonK(k)){const b=s.bilet[k]||='b'+rnd();if(!eB.has(b))w.push(yaz('bilet/'+b,{k:s.kod[k],g:ME.g,tip:'cihaz',u:'',kapali:false},{exists:false},true))}
 const yB=new Set([...Object.values(s.bilet),...Object.values(s.biletS)]);for(const b of eB)if(!yB.has(b))w.push(yaz('bilet/'+b,{kapali:true},{exists:true},false,['kapali']))}
async function yolla(B){
 const s=B.s,w=[],eO=cokla(JSON.parse(B.b[B.yo].d.j)),eski=eO.kod||{},yon=yonK;
 // Bir link kapanırsa o kişinin bildiği kodlar da değişir: rehber her zaman, hakem kaydı hakem, delege veya yönetici kapanınca, yönetim kaydı yönetici kapanınca
 const kapanan=Object.keys(eski).filter(k=>eski[k]!=s.kod[k]),e0=eO.sir,oda0=ME.o;let oda=oda0,sir=e0;
 if(kapanan.length)sir={r:'r'+rnd(),c:kapanan.some(k=>yon(k)||CREW[k.split('.')[0]])?'c'+rnd():e0.c};
 if(kapanan.some(yon))oda='o'+rnd();
 if(sir.c!=e0.c)s.msgs=JSON.parse(JSON.stringify(s.msgs).split(e0.c).join(sir.c));s.sir=sir;
 biletler(s,eO,w);const p=bol(s),R=k=>yon(k)?(yon(k)=='onay'?'onay':'yonetici'):'takim',ad=(x,k,t,q)=>((yon(k)?x[yon(k)]:x.mgr?.[t])||[]).find(z=>z.id==q)?.name||'';
 for(const k of new Set([...Object.keys(s.kod),...Object.keys(eski)])){const[t,q='']=k.split('.'),rol=R(k),tk=rol=='takim';if(!tk&&ME.rol!='sahip'&&s.kod[k]==eski[k])continue; // yönetici linklerine yalnızca sahip dokunur
  if(s.kod[k]&&(s.kod[k]!=eski[k]||ad(s,k,t,q)!=ad(eO,k,t,q)||tk&&(sir.r!=e0.r||CREW[t]&&sir.c!=e0.c)||!tk&&oda!=oda0))w.push(yaz('kodlar/'+s.kod[k],{t,p:q,ad:ad(s,k,t,q),rol,g:ME.g,o:tk?'':oda,r:tk?sir.r:'',c:CREW[t]?sir.c:'',acik:tk?'':ME.acik||'',aktif:true},{exists:s.kod[k]==eski[k]}));
  if(eski[k]&&eski[k]!=s.kod[k])w.push(yaz('kodlar/'+eski[k],{t:'',p:'',ad:'',rol,g:ME.g,o:'',r:'',c:'',acik:'',aktif:false},{exists:true}))}
 const J=JSON.stringify,e1=durumO(B.b[B.yd].d),R0=resM(e1.res),R1=resM(s.res);
 // Girilen skor, girenin adına ayrıca yazılır; yayınlayan başkası olmazsa sunucu kabul etmez
 for(const i in s.pend)if(s.pend[i].by==benim()&&J(s.pend[i])!=J(eO.pend?.[i]))w.push(yaz('aday/'+ME.g+'-'+i,{g:ME.g,m:i,r:skorS(s.pend[i]),k:ME.k},null,true));
 w.push(yaz(B.yd,{j:J(p.d),v:B.v+1,res:R1,yay:Object.keys(R1).filter(i=>R0[i]!=R1[i]),live:!!s.live},{updateTime:B.b[B.yd].u}));
 const parca=(tip,e,y,j,ek)=>{const E='/'+e;if(e==y){if(tip=='oda'||j!=B.b[tip+E].d.j)w.push(yaz(tip+E,{j,...ek},{updateTime:B.b[tip+E].u}))}else w.push(yaz(tip+'/'+y,{j,...ek},{exists:false}),yaz(tip+E,{j:BOS,...ek},{updateTime:B.b[tip+E].u}))};
 parca('rehber',e0.r,sir.r,J(p.r),{g:ME.g});parca('ekip',e0.c,sir.c,J(p.e),{g:ME.g});parca('oda',oda0,oda,J(p.o),{g:ME.g,sema:4});
 if(oda!=oda0)w.push(yaz('kodlar/'+ME.k,{...B.b['kodlar/'+ME.k].d,o:oda},{exists:true}));
 if(ME.acik){if(acikJ(e1)!=acikJ(s)||J(R0)!=J(R1))w.push(yaz('acik/'+ME.acik,{j:acikJ(s),res:R1,at:s.at||0},{exists:true}))}
 {const once=doldur(birles(e1,eO,JSON.parse(B.b[B.yr].d.j),JSON.parse(B.b[B.ye].d.j)));w.push(yaz(`gunluk/${ME.g}-${B.v+1}`,{g:ME.g,k:ME.k,ad:B.b['kodlar/'+ME.k].d.ad||'',v:B.v+1,j:`{"oto":${!!B.oto},"d":${fark(once,s)}}`,sil:new Date(T.sil)},{exists:false},true))}
 w.push(yaz('yedek/'+(DENEME?'d':'')+B.v%60,{j:J(s),v:B.v})); // son 60 kaydın yedeği
 await api(':commit',{writes:w});SIR=sir;if(oda!=oda0){ME.o=oda;depo.koy(':benyonetim',ME)}
 if(sir.c!=e0.c)toast(L('Maç görevlilerinin genel linkleri yenilendi. Yenileri Sayfalar sekmesinde.','The general links for match officials were renewed. Find them under Pages.'))}
// Sıradaki değişiklikleri sunucudaki en güncel kaydın üstüne işler. Başkası aynı anda yazdıysa baştan dener.
async function gonder(){
 if(akis||LOCAL)return;akis=true;clearTimeout(tekrar);durumYaz();let hata=0;
 try{for(let n=0;Q.length;n++){const k=Math.min(Q.length,3),B=await cek();B.oto=Q.slice(0,k).every(f=>f.oto);absorb(B.s,B.ev,Date.now(),t=>linkOf(t));
   for(const f of Q.slice(0,k))try{f(B.s)}catch(e){console.warn('işlenemedi',e);toast(L('Bir değişiklik artık geçerli değil, kontrol edin.','One change no longer applies. Please check.'))}
   try{await yolla(B)}catch(e){let cakisma=['FAILED_PRECONDITION','ABORTED','ALREADY_EXISTS'].includes(e.kod);
    // Kurallar çakışmayı da 403 ile bildirir: kayıt bu arada değiştiyse yetki sorunu değildir
    if(e.http==403)cakisma=(await kendiOku(['kodlar/'+ME.k,B.yo,B.yd]))[B.yd]?.u!=B.b[B.yd].u;
    if(cakisma){if(n>25)throw Error('çok yoğun');await bekle(150+Math.random()*300*n);continue}throw e}
   Q.splice(0,k);n=-1;st=kur(B.s);Q.forEach(f=>{try{f(st)}catch{}});kesik=0;depo.koy(SONK(),{s:st,at:Date.now()});if(!typing())render()}}
 catch(e){hata=1;console.warn(e);if(e.kapali){Q=[];return linkKapandi()}if(e.giris)return girisBitti();if(e.http==403){Q=[];toast(L('Bu işlem için yetkiniz yok, kaydedilmedi.','You are not allowed to do this. Not saved.'));setTimeout(()=>guncelle(true))}else{tekrar=setTimeout(gonder,4000)}}
 finally{akis=false;durumYaz(hata);if(Q.length&&!hata)gonder()}}
function durumYaz(hata){const e=$('kayit');if(!e)return;e.className=Q.length?'bekliyor':'';e.textContent=LOCAL||!ME?'':Q.length?(hata?L('Bağlantı yok. Kaydedilmedi, tekrar deneniyor. Sayfayı kapatmayın.','No connection. Not saved yet, retrying. Keep this page open.'):L('Kaydediliyor…','Saving…')):kesik?L('Bağlantı yok. Son bilgi: ','No connection. Last data: ')+stamp(kesik):Object.keys(st.pend||{}).length?L('Kaydedildi. Onay bekleyen skor var, henüz yayında değil.','Saved. A score is waiting for approval and is not public yet.'):L('Kaydedildi.','Saved.')}
addEventListener('beforeunload',e=>{if(Q.length){e.preventDefault();e.returnValue=''}});
addEventListener('online',()=>{gonder();guncelle(true)});

// --- Güncel bilgiyi alma ---
// Transfer ekibine zamanı gelen liste var mı (gönderici kapalıyken bunu açık olan yönetim sayfası hazırlar)
const sevkVar=c=>{const v=JSON.stringify(c.bil);sevkle(c,Date.now());return JSON.stringify(c.bil)!=v};
const yonetimde=()=>ADMIN.includes(ME?.rol)&&!!$('kayit');
let izle0='null',aliyor=false,sonAlim=0;
// Takım, hakem ve delege sayfası: linkin açık olup olmadığına her seferinde bakar, kodlar değiştiyse yenisini kullanır
async function takimCek(){const crew=!!document.body.dataset.crew;let b;
 for(let i=0;;i++){const yk=ME.k&&!ME.bak&&'kodlar/'+ME.k,ye=crew&&ME.c&&'ekip/'+ME.c;b=await kendiOku([yk,ME.g&&'durum/'+ME.g,ME.r&&'rehber/'+ME.r,ye].filter(Boolean));
  if(yk){const k=b[yk]?.d;if(!k?.aktif)throw kapali();if((k.r!=ME.r||(k.c||'')!=(ME.c||''))&&i<3){Object.assign(ME,{r:k.r,c:k.c||''});depo.koy(':ben'+team,ME);if(crew)depo.koy(':c',ME.c);continue}}
  if(crew){const e=b[ye];if(!e||e.d.j==BOS){if(ME.k)throw Error('kayıt yok');throw kapali()}if(!ME.g){ME.g=e.d.g;continue}}
  const d=b['durum/'+ME.g];if(!d)throw Error('kayıt yok');
  const s=doldur(birles(durumO(d.d),{},ME.r&&b['rehber/'+ME.r]?JSON.parse(b['rehber/'+ME.r].d.j):{},crew?JSON.parse(b[ye].d.j):{}));replay(s,await olaylar(ME.g,s.m),Date.now());return s}}
// Linki kapatılan kişinin tarayıcısındaki kopya da silinir
let kapandi=false;function linkKapandi(){if(kapandi)return;kapandi=true;const yer=yonetimde()?'yonetim':team;for(const k of[':'+yer,':ben'+yer,SONK(),':c'])depo.sil(k);if(yer=='yonetim')cikisSil();const gen=ME?.k&&yer!='yonetim'&&!document.body.dataset.crew;ME=null;st=fresh();if(gen)return location.reload();kapi('Bu link artık geçerli değil. Lütfen organizasyondan yeni link isteyin.','This link is no longer valid. Please ask the organisers for a new one.')}
async function guncelle(zorla){
 if(LOCAL){const s=depo.al(''),v=JSON.stringify(st);if(s)st=doldur(s);const c=structuredClone(st);if(replay(c,[],Date.now()).length)kaydet(s=>absorb(s,[],Date.now(),t=>linkOf(t)));else if(yonetimde()&&sevkVar(c))kaydet(s=>sevkle(s,Date.now()));else if(JSON.stringify(st)!=v&&!typing())render();return}
 if(aliyor||akis||Q.length||!ME||!zorla&&Date.now()-sonAlim<3000)return;aliyor=true;
 try{let s;
  if(yonetimde()){const B=await cek();if(Q.length||akis)return;const c=structuredClone(B.s);s=B.s;if(replay(c,B.ev,Date.now()).length||!s.oto&&sevkVar(c))Q.push(Object.assign(s=>sevkle(s,Date.now()),{oto:1})),setTimeout(gonder)}
  else s=await takimCek();
  sonAlim=Date.now();const iz1=JSON.stringify(IZLE),v=JSON.stringify(st)+!!kesik+(izle0==iz1?'':'*');izle0=iz1;kesik=0;st=s;depo.koy(SONK(),{s,at:sonAlim});durumYaz();if(v!=JSON.stringify(s)+false&&!typing())render();return true}
 catch(e){console.warn(e);if(e.kapali){linkKapandi();return true}if(e.giris){girisBitti();return true}const c=depo.al(SONK());if(!kesik){kesik=c?.at||Date.now();if(!typing())render()}durumYaz();return false}
 finally{aliyor=false}}
// Takımın isteği. Sunucu saatiyle kaydedilir, sonuç guncelle() ile gelir.
async function istek(t,tip,slot=0){
 if(LOCAL){const now=Date.now();kaydet(s=>absorb(s,[{t,p:ME.p||'',tip,slot,at:new Date(now).toISOString(),ms:now}],now,t=>linkOf(t)));return true}
 if(ME.bak){toast('Bu bir önizleme, istek gönderilmez.');return true}
 const a=rnd(20);for(let n=0;n<3;n++)try{await api(':commit',{writes:[yaz(`durum/${ME.g}/olay/${a}`,{t,p:ME.p||'',tip,slot},{exists:false},true)]});await guncelle(true);return true}
 catch(e){if(e.kod=='ALREADY_EXISTS'){await guncelle(true);return true}if(e.http==403)break;await bekle(700*(n+1))}
 return false}

// --- Giriş ---
// Oturum: cihaz (takım, hakem, delege, WA) adsız girişle, yönetim şifre ve 6 haneli kodla açılır. Anahtar bu tarayıcıda durur, 1 saatte bir kendiliğinden yenilenir.
const GUN7=7*864e5;let OT=null,otYer='',yenile_=null;
async function kimlik(yol,govde,taban=KIMLIK,form){let r,j;try{r=await fetch(taban+yol+(taban==GIRIS?'':'?key='+T.db.k),{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?new URLSearchParams(govde):JSON.stringify(govde),signal:AbortSignal.timeout(15e3)});j=await r.json().catch(()=>({}))}catch{throw Object.assign(Error('ağ'),{ag:1})}
 if(!r.ok)throw Object.assign(Error(j.error?.message||j.error||r.status),{http:r.status});return j}
const uidOf=j=>{const p=JSON.parse(atob(j.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return p.user_id||p.sub};
function otAc(yer,j){OT={id:j.idToken,rt:j.refreshToken,uid:uidOf(j.idToken),son:Date.now()+(j.expiresIn||3600)*1e3,at:Date.now()};otYer=yer;depo.koy(':otu.'+yer,OT);JETON=jeton;return OT}
function otAl(yer){OT=depo.al(':otu.'+yer);otYer=yer;JETON=OT?jeton:null;return OT}
const cikisSil=()=>{depo.sil(':otu.'+otYer);OT=null;JETON=null};
const girisLazim=()=>Object.assign(Error('giriş gerekli'),{giris:1});
async function jeton(zor){if(!OT)return null;if(!zor&&OT.son-Date.now()>9e4)return OT.id;
 return yenile_??=(async()=>{try{const d=depo.al(':otu.'+otYer);if(d?.uid==OT.uid&&d.id!=OT.id&&d.son-Date.now()>9e4){OT=d;return OT.id} // başka sekme yenilemiş
   const j=await kimlik('',{grant_type:'refresh_token',refresh_token:OT.rt},YENILE,true);Object.assign(OT,{id:j.id_token,rt:j.refresh_token,son:Date.now()+j.expires_in*1e3});depo.koy(':otu.'+otYer,OT);return OT.id}
  catch(e){if(e.http>=400&&e.http<500&&e.http!=429)throw girisLazim();throw e}finally{yenile_=null}})()}
// Yetki hatasında nedenini ayırır: kişi kapatıldı mı, yoksa giriş süresi mi doldu. İlk yol kişinin kendi kaydıdır.
async function kendiOku(ys){try{return await belgeler(ys)}catch(e){if(e.http!=403&&e.http!=401||!ys[0].startsWith('kodlar/'))throw e;let k;try{k=(await belgeler([ys[0]]))[ys[0]]?.d}catch(x){throw x.http==403||x.http==401?girisLazim():x}throw k?.aktif?girisLazim():kapali()}}
// Giriş kime ait
async function kimim(yer){const u=(await belgeler(['uye/'+OT.uid]))['uye/'+OT.uid]?.d;if(!u)return null;const k=(await belgeler(['kodlar/'+u.k]))['kodlar/'+u.k]?.d;if(!k?.aktif)return null;const m={...k,k:u.k};depo.koy(':ben'+yer,m);return m}
const red=e=>e.http==403||e.http==401||e.kod=='FAILED_PRECONDITION'||e.kod=='NOT_FOUND';
// Kişisel link: ilk açan cihaza bağlanır. Başka cihazda açılmışsa ve bu cihaz zaten tanınıyorsa eski girişle devam eder.
async function cihazGir(b,yer){otAl(yer);
 try{
  if(!OT&&b)otAc(yer,await kimlik('v1/accounts:signUp',{returnSecureToken:true}));if(!OT)return null;
  if(b)try{const y='bilet/'+b;await api(':commit',{writes:[yaz(y,{u:OT.uid},{exists:true},false,['u'])]});const k=(await belgeler([y]))[y].d.k;await api(':commit',{writes:[yaz('uye/'+OT.uid,{k,b})]})}catch(e){if(!red(e))throw e}
  const on=depo.al(':ben'+yer),m=await kimim(yer);if(!m)depo.sil(':ben'+yer);else if(b&&on?.k!=m.k)girisYaz('cihaz',m);return m}
 catch(e){if(e.giris){cikisSil();return b?cihazGir(b,yer):null}const m=depo.al(':ben'+yer);return m&&!b?m:{hata:1}}}
// Yönetimin önizlemesi: kişinin sayfasını linkini harcamadan, yalnızca bakmak için açar
async function bakGir(t,p){if(!otAl('yonetim'))return null;try{const y=await kimim('yonetim');if(!y||!ADMIN.includes(y.rol))return null;const o=(await belgeler(['oda/'+y.o]))['oda/'+y.o].d,s=JSON.parse(o.j);return{rol:'takim',t,p,g:y.g,r:s.sir.r,c:CREW[t]?s.sir.c:'',ad:(s.mgr[t]||[]).find(x=>x.id==p)?.name||'',bak:1}}catch(e){return e.giris||red(e)?null:{hata:1}}}
function girisBitti(){if(yonetimde()){cikisSil();kapandi=true;Q=[];location.reload()}else linkKapandi()}
const sonKayit=()=>{const c=depo.al(SONK());if(c){st=doldur(c.s);replay(st,[],Date.now())}return!!c};
const kapi=(tr,en,ek='')=>{for(const i of['ust','sek'])if($(i))$(i).innerHTML='';$('body').innerHTML=`<div class="box kapiU"><b>${en}</b><p class="gap">${tr}</p><div class="row gap"><button class="go" onclick="location.reload()">Try again / Tekrar dene</button></div>${ek}</div>`};

// --- Eski sayfaya bakılmasın ---
// Sekmeye her dönüşte bilgi yenilenir; sayfa 1 saatten eskiyse baştan yüklenir. Yarım giriş varsa bekler.
const BORN=Date.now(),OLD=36e5,typing=()=>{const a=document.activeElement;return busy()||!!a&&(a.matches('.box select')||a.tagName=='INPUT'&&a.type!='checkbox'&&a.value!==a.defaultValue)};
function freshen(age=Date.now()-BORN){if(kapandi||document.hidden)return'';if(age>=OLD&&!typing()&&!Q.length&&navigator.onLine!==false){location.reload();return'yenilendi'}guncelle();return'güncel'}
document.addEventListener('visibilitychange',()=>freshen());
addEventListener('focus',()=>freshen());
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
setInterval(()=>freshen(),15000);
// Grup tablosu; ben: vurgulanacak takım
function tablo(g,l=AL,ben){const t=table(st,g);if(!t)return'';return`<table class="puan"><thead><tr><th></th><th>${gName(g,l)}</th>${['pl','win','los','gd','pts'].map(k=>`<th>${X(l,k)}</th>`).join('')}</tr></thead><tbody>${t.tiers.flat().map((x,n)=>{let o=0,w=0,a=0,p=0;t.games.forEach(q=>{const i=q.t.indexOf(x);if(i>=0){o++;a+=q.g[i]-q.g[1-i];p+=q.p[i];if(q.p[i]>1)w++}});return`<tr${x==ben?' class="ben"':''}><td>${n+(T.second[g]?.from||1)}</td><td>${teamName(x,l)}</td><td>${o}</td><td>${w}</td><td>${o-w}</td><td>${a>0?'+':''}${a}</td><td><b>${p}</b></td></tr>`}).join('')}</tbody></table>`}
const puanTablolari=()=>`<div class="stand">${[...Object.keys(T.groups),...Object.keys(T.second)].map(g=>tablo(g)).join('')}</div>`;
addEventListener('storage',e=>{if(LOCAL&&e.key==T.key)guncelle()});
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register(new URL('../sw.js',document.currentScript.src.replace(/ortak\/[^/]*$/,'ortak/'))).catch(()=>{});

// Demo verisi: kişiler, süreler, görevler ve ilk 16 skor. Numaralar kurgu için ayrılmış aralıktandır, kimseye ait değildir.
function demoKur(){const s=fresh(),t0=Date.now(),link=t=>linkOf(t);let n=100;const ki=name=>({name,tel:'+1 202 555 0'+n++});
 const kl=(...a)=>a.map((x,i)=>({id:String(i+1),...ki(x)}));s.onay=kl(L('Demo Onaylayan 1','Demo Approver 1'),L('Demo Onaylayan 2','Demo Approver 2'));s.yon=kl(L('Demo Yönetici 1','Demo Admin 1'),L('Demo Yönetici 2','Demo Admin 2'));ALL.forEach(t=>s.hotel[t]=CREW[t]?L('Bosphorus Demo Otel','Bosphorus Demo Hotel'):L('Marmara Demo Otel','Marmara Demo Hotel'));s.adm=kl(L('Demo Transfer Sorumlusu 1','Demo Head of Transfers 1'),L('Demo Transfer Sorumlusu 2','Demo Head of Transfers 2'));
 TEAMS.forEach((t,i)=>{for(let k=1;k<=1+i%3;k++)s.mgr[t].push({id:'p'+ ++s.n,...ki(teamName(t)+L(' Yetkili ',' Manager ')+k)});});
 for(const[t,m,ad]of[['REF',12,L('Demo Hakem ','Demo Referee ')],['DEL',6,L('Demo Delege ','Demo Delegate ')],['WAO',2,L('Demo WA Yetkilisi ','Demo WA Official ')]]){for(let k=1;k<=m;k++)s.mgr[t].push({id:'p'+ ++s.n,...ki(ad+k)})}
 // Bir otelde herkes, iki hakem ve bir delege başka otelde; görevliler yerlerine göre
 {const u=L('Haliç Demo Otel','Golden Horn Demo Hotel');for(const k of['REF.'+s.mgr.REF[1].id,'REF.'+s.mgr.REF[2].id,'DEL.'+s.mgr.DEL[1].id])s.hotel[k]=u;s.oteller=oteller(s);s.oteller.forEach((h,i)=>s.trv[otelKey(h)]=[[30,20,40][i]]);
  const is=[L('Otobüsleri karşılar','Meets the buses'),L('Soyunma odaları ve antrenman düzeni','Changing rooms and training')];for(const[k,ad]of gorYer(s))s.gor[k]=[1,2].map(i=>({id:String(i),...ki((k[0]=='o'?ad.split(' ')[0]:L('Havuz','Pool'))+L(' Görevlisi ',' Staff ')+i),gorev:k[0]=='o'?L('Lobide bekler, araç listesini tutar','Waits in the lobby, keeps the bus list'):is[i-1]}));s.gor['-']=[{id:'1',...ki(L('Demo Gönüllü','Demo Volunteer')),gorev:L('Genel yardım','General help')}]}
 // Herkes 10 Ocak'ta gelir, o gün birer antrenman
 TEAMS.forEach((t,i)=>{s.gelis[t]={d:'2027-01-10',time:hhmm(300+i*25),yer:'IST, XX'+(101+i),n:'20'};s.gidis[t]={d:'2027-01-17',time:hhmm(480+i*50),yer:'IST, XX'+(201+i),n:'20'}});
 {let id=Math.max(...s.tr.map(x=>x.id));const tr=(day,time,to)=>s.tr.push({id:++id,day,time,dur:60,pool:0,to,ok:false,free:!to,from:null,reqs:[],due:0});['ITA','GRE','CRO','ESP','SRB','USA','HUN','MNE'].forEach((t,i)=>tr(0,hhmm(780+60*(i>>1)),t))}
 // Görevlilerin uçuşları ve toplantılar yalnızca yönetim kaydında (bil) durur; iki hakemin uçuşu bilerek eksik
 {const g={},c={};[...s.mgr.REF.slice(0,10).map(p=>'REF.'+p.id),...s.mgr.DEL.map(p=>'DEL.'+p.id),...s.mgr.WAO.map(p=>'WAO.'+p.id)].forEach((k,i)=>{g[k]={d:'2027-01-10',time:hhmm(420+i*25),yer:'IST, XX'+(301+i),n:''};c[k]={d:'2027-01-17',time:hhmm(420+i*40),yer:'IST, XX'+(401+i),n:''}});s.bil['*gel']={gelis:g,gidis:c};
  const t=(tur,ad,day,time,dur,yer,...kim)=>({id:++s.n,tur,ad,day,time,dur,yer,not:'',kim}),O=s.hotel.ITA,H=s.hotel.REF;s.bil['*top']=[t('toplanti',L('Teknik toplantı','Technical meeting'),0,'17:00',60,O,'TAKIM','DEL','WAO'),t('toplanti',L('Hakem toplantısı','Referees’ meeting'),0,'18:30',60,H,'REF','DEL'),t('yemek',L('Karşılama yemeği','Welcome dinner'),0,'20:00',120,O,'TAKIM','REF','DEL','WAO','GOR'),t('toplanti',L('Hakem değerlendirmesi','Referees’ review'),3,'10:00',60,H,'REF'),t('toplanti',L('Antrenör toplantısı','Coaches’ meeting'),5,'09:30',45,O,'ITA','ESP','GRE'),t('yemek',L('Kapanış yemeği','Closing dinner'),6,'21:00',120,O,'TAKIM','REF','DEL','WAO','GOR')]}
 // Mihmandar isteğe bağlı: üç takımda var, ötekilerde yok
 if(MIH)['ITA','USA','HUN'].forEach(t=>s.drv[t]=ki(teamName(t)+L(' Mihmandarı',' Liaison')));
 // Günde 4 maç: ikişer hakem ve birer delege, bazı maçlarda 3 hakem, 2 delege ve WA yetkilisi; kimse aynı gün iki maça yazılmaz
 bol(s);const R=s.mgr.REF,D=s.mgr.DEL,W=s.mgr.WAO;for(const m of M){const k=(m.id-1)%4,r=i=>R[(k*3+i+m.day)%12].id,d=i=>D[(k+i+m.day)%6].id;s.gorev[m.id]={REF:[r(0),r(1),k%2?r(2):''],DEL:[d(0),k==3?d(1):''],WAO:[k==2?W[m.day%2].id:'','']}}
 approve(s,{now:t0,link});
 [[13,14],[12,8],[9,9,4,3],[7,10],[11,9],[10,12],[13,11],[8,9],[12,10],[9,9,2,4],[10,8],[7,11],[12,11],[9,13],[10,10,5,4],[14,12]].forEach(([h,a,ph,pa],i)=>{const g=t=>s.msgs.forEach(m=>{if(!m.sent){m.sent=true;m.sentAt=t0;s.msgAt[m.p?m.t+'.'+m.p:m.t]=t0;m.text={[m.l]:m.text[m.l]}}});s.ozet.forEach(o=>{o.sent=true;o.sentAt=t0});ekM(s).filter(m=>!m.sent).forEach(m=>ekGitti(s,m,t0));g();apply(s,z=>z.res[i+1]=h==a?{h,a,ph,pa}:{h,a},{now:t0,link});for(const q of['A','B'])for(const x of needLot(s,q))apply(s,z=>z.lot[q]=[...(z.lot[q]||[]),...x],{now:t0,link})});
 // 15 Ocak sonrası bütün mesajlar bekliyor olsun
 s.msgs=s.msgs.filter(m=>!(m.sent&&m.days.includes(6)));hazirla(s,{now:t0,link});note(s,clock(t0)+L(' Demo hazırlandı',' Demo prepared'),t0);return s}
// Demo içeriği değişince DV artırılır: tarayıcıda kalmış eski demo yenisiyle değişir
const ORNEK={17:{h:11,a:9,by:'YON.1'},18:{h:10,a:10,ph:4,pa:2,by:'YON.1'}};
if(DEMO){const DV='45',s=depo.al('');if(s&&depo.al('.dv')==DV)st=doldur(s);else{st=demoKur();Object.assign(st.pend,ORNEK);depo.koy('',st);depo.koy('.dv',DV)}}
