// Ortak kayıt ve yardımcılar. Asıl kayıt sunucuda (sunucu.js); adreste ?deneme varsa ayrı deneme kaydı, ?yerel varsa yalnızca bu tarayıcı kullanılır.
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// ?demo: şifresiz, hazır uydurma veriyle açılır; her şey yalnızca o tarayıcıda kalır, sunucuya bağlanmaz.
const DEMO=/[?&]demo/.test(location.search),DENEME=DEMO||/[?&]deneme/.test(location.search),LOCAL=!T.db||DEMO||/[?&]yerel/.test(location.search),EK=DEMO?'?demo':DENEME?'?deneme':LOCAL?'?yerel':'';if(DENEME)T.key+=DEMO?'-demo2':'-deneme';
const depo={al(k){try{return JSON.parse(localStorage.getItem(T.key+k))}catch{return null}},koy(k,v){try{localStorage.setItem(T.key+k,JSON.stringify(v));return true}catch{return false}},sil(k){try{localStorage.removeItem(T.key+k)}catch{}}};
let st=fresh(),ME=null,kesik=0,busy=()=>false; // ME: giriş linkinin sahibi {rol,t,g,o,r}; kesik: bağlantı yoksa son bilginin saati
const ADMIN=['sahip','yonetici','onay'],onaylar=()=>LOCAL||['sahip','onay'].includes(ME?.rol);
const clock=(ms,l=AL)=>new Date(ms).toLocaleTimeString(X(l,'loc'),{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
const stamp=(ms,l=AL)=>new Date(ms).toLocaleString(X(l,'loc'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
const slotName=x=>`${dayName(x.day,AL,{day:'numeric',month:'short'})} ${x.time}`;
const waUrl=(text,tel)=>`https://wa.me/${phone(tel)}?text=${encodeURIComponent(text)}`;
let tt;function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',6000)}
// Çizimden sonra klavye odağı aynı düğmeye döner; düğme kalktıysa bölümün başlığına gider
function render(){const a=document.activeElement,v=a&&a!=document.body?a.id?'#'+CSS.escape(a.id):a.tagName.toLowerCase()+[...a.attributes].filter(x=>x.name.startsWith('data-')&&x.name!='data-sure'||x.name=='href').map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join(''):'';draw();
 for(const r of document.querySelectorAll('.days')){const b=r.querySelector('[aria-pressed=true]');if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2}
 if(!v||a.isConnected)return;let e=/[#[]/.test(v)&&document.querySelector(v);if(!e){e=document.querySelector('#body h2');if(e)e.tabIndex=-1}e?.focus({preventScroll:true})}
// Takım linki: #ITA.g… yalnızca görüntüler. Sorumlu linki: #ITA.k… kişiseldir.
const linkOf=(t,p)=>{const f=CREW[t]?CREW[t].f:'takim.html',u=new URL(f,location.href);if(LOCAL){u.search=EK;u.hash=(CREW[t]?'':t)+(p?'-'+p:'')}else{if(DENEME)u.search='deneme';u.hash=(CREW[t]?'':t)+'.'+(p?st.kod[t+'.'+p]:ME.g)}return u.href};
const yonLink=k=>new URL(`yonetim.html${EK}#k=${k}`,location.href).href;
const doldur=s=>{const f=fresh();return{...f,...s,rules:{...f.rules,...s.rules},mgr:{...f.mgr,...s.mgr}}};

// --- Yönetim kaydı ---
let Q=[],akis=false,tekrar;
const kaydet=run=>{if(LOCAL){const s=depo.al('');st=s?doldur(s):DEMO?st:fresh()}const o=run(st);if(LOCAL)depo.koy('',st);else{Q.push(run);gonder()}render();return o};
function mutate(f,opt={}){const now=Date.now(),txt=opt.note&&clock(now)+' '+opt.note;return kaydet(s=>{const o=apply(s,f,{now,link:t=>linkOf(t),...opt});if(txt)note(s,txt,now);return o})}
function edit(f,n){const now=Date.now(),txt=n&&clock(now)+' '+n;kaydet(s=>{f(s);if(txt)note(s,txt,now)})}
const bol=s=>{s.gorAd=Object.fromEntries(Object.entries(s.gor).map(([k,p])=>[k,p.name||'']));s.crAd=Object.fromEntries(CREWS.map(t=>[t,Object.fromEntries(s.mgr[t].map(p=>[p.id,p.name]))]));const d={...s},o={},r={};for(const k of OZEL){o[k]=s[k];delete d[k]}for(const k of REH){r[k]=s[k];delete d[k]}return{d,o,r}};
async function cek(){ // yönetimin gördüğü tam kayıt
 const yd='durum/'+ME.g,yo='oda/'+ME.o,yr='rehber/'+ME.r,b=await belgeler([yd,yo,yr]);if(!b[yd]||!b[yo])throw Error('kayıt yok');
 const s=doldur({...JSON.parse(b[yd].d.j),...JSON.parse(b[yo].d.j),...JSON.parse(b[yr].d.j)});return{s,b,yd,yo,yr,v:b[yd].d.v,ev:await olaylar(ME.g,s.m)}}
async function yolla(B){
 const s=B.s,p=bol(s),a=rnd(20),w=[yaz('anahtar/'+a,{kod:ME.kod},{exists:false},true)],eO=JSON.parse(B.b[B.yo].d.j),eski=eO.kod||{};
 // Kişi eklenince linki açılır, silinince veya yenilenince eskisi kapanır
 const R=t=>t=='ONAY'?'onay':t=='YON'?'yonetici':'takim',kd=(o,k)=>{const[t,q='']=k.split('.');return{t,p:q,ad:((k=='ONAY'?o.onay:k=='YON'?o.yon:o.mgr?.[t]?.find?.(x=>x.id==q))||{}).name||''}};
 for(const k of new Set([...Object.keys(s.kod),...Object.keys(eski)])){const y=kd(s,k),e=kd(eO,k),rol=R(k),o={rol,g:ME.g,o:rol=='takim'?'':ME.o,r:ME.r,acik:rol=='takim'?'':ME.acik||'',a};
  if(s.kod[k]&&(s.kod[k]!=eski[k]||y.ad!=e.ad))w.push(yaz('kodlar/'+s.kod[k],{...y,...o,aktif:true},{exists:s.kod[k]==eski[k]}));
  if(eski[k]&&eski[k]!=s.kod[k])w.push(yaz('kodlar/'+eski[k],{...e,...o,aktif:false},{exists:true}))}
 const r=JSON.stringify(p.r),dj=JSON.stringify(p.d);
 w.push(yaz(B.yd,{j:dj,v:B.v+1,res:JSON.stringify(s.res),live:!!s.live,a},{updateTime:B.b[B.yd].u}),yaz(B.yo,{j:JSON.stringify(p.o),a},{updateTime:B.b[B.yo].u}));
 if(r!=B.b[B.yr].d.j)w.push(yaz(B.yr,{j:r,a},{updateTime:B.b[B.yr].u}));
 if(ME.acik){const eD=JSON.parse(B.b[B.yd].d.j);if(acikJ(eD)!=acikJ(s)||JSON.stringify(eD.res)!=JSON.stringify(s.res))w.push(yaz('acik/'+ME.acik,{j:acikJ(s),res:JSON.stringify(s.res),at:s.at||0,a},{exists:true}))}
 w.push(yaz('yedek/'+(DENEME?'d':'')+B.v%60,{j:JSON.stringify(s),v:B.v,a})); // son 60 kaydın yedeği
 await api(':commit',{writes:w})}
// Sıradaki değişiklikleri sunucudaki en güncel kaydın üstüne işler. Başkası aynı anda yazdıysa baştan dener.
async function gonder(){
 if(akis||LOCAL)return;akis=true;clearTimeout(tekrar);durumYaz();let hata=0;
 try{for(let n=0;Q.length;n++){const k=Q.length,B=await cek();absorb(B.s,B.ev,Date.now(),t=>linkOf(t));
   for(const f of Q.slice(0,k))try{f(B.s)}catch(e){console.warn('işlenemedi',e);toast(L('Bir değişiklik artık geçerli değil, kontrol edin.','One change no longer applies, please check.'))}
   try{await yolla(B)}catch(e){let cakisma=['FAILED_PRECONDITION','ABORTED','ALREADY_EXISTS'].includes(e.kod);
    // Kurallar çakışmayı da 403 ile bildirir: kayıt bu arada değiştiyse yetki sorunu değildir
    if(e.http==403)cakisma=(await belgeler([B.yd]))[B.yd]?.u!=B.b[B.yd].u;
    if(cakisma){if(n>25)throw Error('çok yoğun');await bekle(150+Math.random()*300*n);continue}throw e}
   Q.splice(0,k);n=0;st=B.s;Q.forEach(f=>{try{f(st)}catch{}});kesik=0;depo.koy(':son',{s:st,at:Date.now()});if(!typing())render()}}
 catch(e){hata=1;console.warn(e);if(e.http==403){Q=[];toast(L('Bu işlem için yetkiniz yok, kaydedilmedi.','You are not allowed to do this. Not saved.'));setTimeout(()=>guncelle(true))}else{tekrar=setTimeout(gonder,4000)}}
 finally{akis=false;durumYaz(hata);if(Q.length&&!hata)gonder()}}
function durumYaz(hata){const e=$('kayit');if(!e)return;e.className=Q.length?'bekliyor':'';e.textContent=LOCAL||!ME?'':Q.length?(hata?L('Bağlantı yok. Kaydedilmedi, tekrar deneniyor. Sayfayı kapatmayın.','No connection. Not saved yet, retrying. Keep this page open.'):L('Kaydediliyor…','Saving…')):kesik?L('Bağlantı yok. Son bilgi: ','No connection. Last data: ')+stamp(kesik):Object.keys(st.pend||{}).length?L('Kaydedildi. Onay bekleyen skor var, henüz yayında değil.','Saved. A score is waiting for approval and is not public yet.'):L('Kaydedildi.','Saved.')}
addEventListener('beforeunload',e=>{if(Q.length){e.preventDefault();e.returnValue=''}});
addEventListener('online',()=>{gonder();guncelle(true)});

// --- Güncel bilgiyi alma ---
const yonetimde=()=>ADMIN.includes(ME?.rol)&&!!$('kayit');
let aliyor=false,sonAlim=0;
async function guncelle(zorla){
 if(LOCAL){const s=depo.al(''),v=JSON.stringify(st);if(s)st=doldur(s);const c=structuredClone(st);if(replay(c,[],Date.now()).length)kaydet(s=>absorb(s,[],Date.now(),t=>linkOf(t)));else if(JSON.stringify(st)!=v&&!typing())render();return}
 if(aliyor||akis||Q.length||!ME||!zorla&&Date.now()-sonAlim<3000)return;aliyor=true;
 try{let s;
  if(yonetimde()){const B=await cek();if(Q.length||akis)return;const c=structuredClone(B.s);s=B.s;if(replay(c,B.ev,Date.now()).length)Q.push(()=>{}),setTimeout(gonder)}
  else{const y=['durum/'+ME.g,...(ME.r?['rehber/'+ME.r]:[])],b=await belgeler(y);if(!b[y[0]])throw Error('kayıt yok');s=doldur({...JSON.parse(b[y[0]].d.j),...(ME.r&&b[y[1]]?JSON.parse(b[y[1]].d.j):{})});replay(s,await olaylar(ME.g,s.m),Date.now())}
  sonAlim=Date.now();const v=JSON.stringify(st)+!!kesik;kesik=0;st=s;depo.koy(':son',{s,at:sonAlim});durumYaz();if(v!=JSON.stringify(s)+false&&!typing())render();return true}
 catch(e){console.warn(e);const c=depo.al(':son');if(!kesik){kesik=c?.at||Date.now();if(!typing())render()}durumYaz();return false}
 finally{aliyor=false}}
// Takımın isteği. Sunucu saatiyle kaydedilir, sonuç guncelle() ile gelir.
async function istek(t,tip,slot=0){
 if(LOCAL){const now=Date.now();kaydet(s=>absorb(s,[{t,p:ME.p||'',tip,slot,at:new Date(now).toISOString(),ms:now}],now,t=>linkOf(t)));return true}
 const a=rnd(20);for(let n=0;n<3;n++)try{await api(':commit',{writes:[yaz('anahtar/'+a,{kod:ME.kod},{exists:false},true),yaz(`durum/${ME.g}/olay/${a}`,{t,p:ME.p||'',tip,slot,a},{exists:false},true)]});await guncelle(true);return true}
 catch(e){if(e.kod=='ALREADY_EXISTS'){await guncelle(true);return true}if(e.http==403)break;await bekle(700*(n+1))}
 return false}

// --- Giriş ---
// Kişisel linkteki kodu tanır; link cihazda saklanır, adres çubuğunda kalmaz.
async function giris(kod,yer){
 const s=kod||depo.al(':'+yer);if(!s)return null;
 try{const b=await belgeler(['kodlar/'+s]),k=b['kodlar/'+s]?.d;if(!k?.aktif){if(!kod||depo.al(':'+yer)==s){depo.sil(':'+yer);depo.sil(':ben'+yer)}return null}
  const m={...k,kod:s};depo.koy(':'+yer,s);depo.koy(':ben'+yer,m);return m}
 catch{const m=depo.al(':ben'+yer);return m?.kod==s?m:{hata:1}}}
const sonKayit=()=>{const c=depo.al(':son');if(c){st=doldur(c.s);replay(st,[],Date.now())}return!!c};
const kapi=(tr,en,ek='')=>{$('body').innerHTML=`<div class="box" style="color:var(--ink)"><b>${en}</b><p class="gap">${tr}</p><div class="row gap"><button class="go" onclick="location.reload()">Try again / Tekrar dene</button></div>${ek}</div>`};

// --- Eski sayfaya bakılmasın ---
// Sekmeye her dönüşte bilgi yenilenir; sayfa 1 saatten eskiyse baştan yüklenir. Yarım giriş varsa bekler.
const BORN=Date.now(),OLD=36e5,typing=()=>{const a=document.activeElement;return busy()||!!a&&(a.matches('.box select')||a.tagName=='INPUT'&&a.type!='checkbox'&&a.value!==a.defaultValue)};
function freshen(age=Date.now()-BORN){if(document.hidden)return'';if(age>=OLD&&!typing()&&!Q.length&&navigator.onLine!==false){location.reload();return'yenilendi'}guncelle();return'güncel'}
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
 s.onay=ki(L('Demo Onaylayan','Demo Approver'));s.yon=ki(L('Demo İkinci Yönetici','Demo Second Admin'));s.adm=ki(L('Demo Transfer Sorumlusu','Demo Head of Transfers'));
 for(const[k,ad]of gorYer(s))s.gor[k]=ki(k[0]=='o'?ad.split(' ')[0]+L(' Otel Görevlisi',' Hotel Contact'):ad+L(' Görevlisi',' Contact'));
 TEAMS.forEach((t,i)=>{for(let k=1;k<=1+i%3;k++)s.mgr[t].push({id:'p'+ ++s.n,...ki(teamName(t)+L(' Yetkili ',' Manager ')+k)});s.trv[t]=[30]});
 for(const[t,m,ad]of[['REF',10,L('Demo Hakem ','Demo Referee ')],['DEL',5,L('Demo Delege ','Demo Delegate ')]]){for(let k=1;k<=m;k++)s.mgr[t].push({id:'p'+ ++s.n,...ki(ad+k)});s.trv[t]=[20]}
 bol(s);const R=s.mgr.REF,D=s.mgr.DEL;for(const m of M)s.gorev[m.id]={REF:[R[m.id*2%10].id,R[(m.id*2+1)%10].id],DEL:[D[m.id%5].id,'']};
 approve(s,{now:t0,link});
 [[13,14],[12,8],[9,9,4,3],[7,10],[11,9],[10,12],[13,11],[8,9],[12,10],[9,9,2,4],[10,8],[7,11],[12,11],[9,13],[10,10,5,4],[14,12]].forEach(([h,a,ph,pa],i)=>{const g=t=>s.msgs.forEach(m=>{if(!m.sent){m.sent=true;m.sentAt=t0;s.msgAt[m.p?m.t+'.'+m.p:m.t]=t0;m.text={[m.l]:m.text[m.l]}}});s.ozet.forEach(o=>{o.sent=true;o.sentAt=t0});g();apply(s,z=>z.res[i+1]=h==a?{h,a,ph,pa}:{h,a},{now:t0,link});for(const q of['A','B'])for(const x of needLot(s,q))apply(s,z=>z.lot[q]=[...(z.lot[q]||[]),...x],{now:t0,link})});
 // 15 Ocak sonrası bütün mesajlar bekliyor olsun
 s.msgs=s.msgs.filter(m=>!(m.sent&&m.days.includes(6)));hazirla(s,{now:t0,link});note(s,clock(t0)+L(' Demo hazırlandı',' Demo prepared'),t0);return s}
if(DEMO){const s=depo.al('');if(s)st=doldur(s);else{st=demoKur();depo.koy('',st)}}
