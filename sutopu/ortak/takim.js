// Takım sayfası: yalnızca kesinleşen bilgiyi, takımın kendi dilinde veya İngilizce gösterir.
let team,rep=false,l='en',eng=false,confirmId=null;const x_=k=>X(l,k);
try{const v=localStorage.getItem('sutopu-dil');eng=v?v=='en':!!document.body.dataset.crew}catch{}
const today=()=>new Date(Date.now()+108e5).toISOString().slice(0,10);
const rel=d=>{const n=Math.round((Date.parse(gunT(d))-Date.parse(today()))/864e5);return n==0?', '+x_('today'):n==1?', '+x_('tomorrow'):''};
function evs(rs){let d=null;const tx=transfers(st,team);const now=Date.now();return rs.map(r=>{const h=r.day!=d?(d=r.day,`<div class="day">${dayName(d,l)}${rel(d)}</div>`):'',x=r.tr&&st.tr.find(x=>x.id==r.tr);if(r.ekt)return h+ekSatir(r.ekt);
 const act=rep&&x&&!gecti(st,x,now)&&canCancel(st,x,team,now)?(confirmId==x.id?`<button class="go" data-cancel="${x.id}">${x_('sureC')}</button>`:`<button data-ask="${x.id}">${x_('cancel')}</button>`):'';
 return h+`<div class="ev"><strong>${r.time}</strong><div>${r.tr?`<b>${x_('train')} ${saatler(r)}</b>`:`<b>${x_('opp')}: ${oppName(st,r.opp,l)}</b>`}<span>${esc(poolName(st,r.pool,l))}${r.tr?(r.ok?'':', '+x_('draft')):`, ${gName(r.g,l)}, ${x_(r.cap?'blue':'white')}`}</span></div>${act}${trfLine(tx[r.k],r)}</div>`}).join('')}
// Ek transfer satırı ve programın içine saatine göre yerleştirilmesi
const ekSatir=x=>`<div class="ev"><strong>${x.time}</strong><div><b>${x_('trf')}</b><span>${esc(ekYol(x))}</span>${CREW[team]&&!(rep&&ME?.p)&&x.kim.includes('.')?`<span>${esc(kisiAdi(st,...x.kim.split('.')))}</span>`:''}${x.not?`<span>${esc(x.not)}</span>`:''}</div></div>`;
const ekle_=(up,p)=>[...up,...(rep||CREW[team]?ekOf(st,team,p):[]).filter(x=>startOf(x.day,x.time)+36e5>Date.now()).map(x=>({ekt:x,k:'E'+x.id,day:x.day,time:x.time}))].sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time));
const K_=()=>team+(CREW[team]&&rep&&ME?.p?'.'+ME.p:'');
const trfLine=(x,r)=>x?`<div class="yol">${TK.filter(k=>x[k]).map(k=>{const g=gorAdi(st,gorKey(st,K_(),r,k));return`<b>${x[k]}</b><div>${x_(k)}${g?`<span>${esc(g)}</span>`:''}</div>`}).join('')}${x.stay?`<span class="tam">${x_('stay')}</span>`:''}${st.live?'':`<span class="tam">${x_('draft')}</span>`}</div>`:'';
// Oynanan maçlar: iki takımın adı, skor, kazandı/kaybetti
const sonucSatiri=m=>{const r=st.res[m.id],s=M[m.id-1].s.map(x=>sure(st,x)),w=winSide(r),i=s.indexOf(team),ad=k=>`<span class="${k==i||i<0&&k==w?'biz':''}">${teamName(s[k],l)}</span>`;
 return`<div class="sonuc"><div class="small">${dayName(m.day,l)}, ${gName(m.g,l)}</div><div class="skor">${ad(0)}<strong>${r.h} – ${r.a}</strong>${ad(1)}</div>${r.h==r.a?`<div class="small">${penYazi(r,teamName(s[0],l),teamName(s[1],l),l)}</div>`:''}${i<0?'':`<span class="tag ${i==w?'kazandi':'kaybetti'}">${x_(i==w?'won':'lost')}</span>`}</div>`};
const sonuclar=done=>done.length?`<h3>${x_('res')}</h3><div class="card">${done.map(sonucSatiri).join('')}</div>`:'';
const tablolar=gs=>`<h3>${x_('tab')}</h3>${gs.map(g=>tablo(g,l,team)).filter(Boolean).map(t=>`<div class="card">${t}</div>`).join('')}`;
// Hakem ve delege: kişisel linkte yalnızca kendi maçları, genel sayfada bütün maçlar ve görevlileri
const gorevYazi=r=>CREWS.map(t=>{const a=gorevli(st,r.id,t).map(p=>kisiAdi(st,t,p)).filter(Boolean);return a.length?`<span>${teamName(t,l)}: ${esc(a.join(', '))}</span>`:''}).join('');
function crewEvs(rs){let d=null;const p=rep&&ME?.p,tx=p?kisiTx(st,team,p):{};return rs.map((r,i)=>(r.day!=d?(d=r.day,`<div class="day">${dayName(d,l)}${rel(d)}</div>`):'')+(r.ekt?ekSatir(r.ekt):`<div class="ev"><strong>${r.time}</strong><div>${r.gun?`<b>${l=='tr'?'Günün bütün maçları':'All matches of the day'}</b><span>${esc(poolName(st,r.pool,l))}</span><span>${l=='tr'?'Son maç':'Last match'}: ${r.son}</span>`:`<b>${pairName(st,r,l)||x_('tbd')}</b><span>${esc(poolName(st,r.pool,l))}, ${gName(r.g,l)}</span>${gorevYazi(r)}`}</div>${trfLine(tx[r.k],r)}</div>`)+(!p&&rs[i+1]?.day!=r.day?servisYazi(r.day):'')).join('')}
// Genel sayfada günün alım saatleri ve kimlerin alınacağı
// Son oynanan maçtan dönüş: skor girilince kaybolmaz, dönüş saatinden 2 saat sonrasına kadar durur
const donusVar=(r,b)=>r&&b&&!M.some(m=>m.day>r.day&&st.res[m.id])&&Date.now()<startOf(r.day,b)+72e5,sonMac=rs=>rs.filter(r=>(r.id||r.gun)&&rBitti(st,r)).at(-1);
function donus(rs,tx){const r=sonMac(rs),x=tx[r?.k];return donusVar(r,x?.back)?`<div class="card"><b>${x_('back')}</b><div class="day">${dayName(r.day,l)}${rel(r.day)}</div><div class="ev">${trfLine({back:x.back,home:x.home},r)}</div></div>`:''}
function donusGenel(){const r=sonMac(rows(st,team));return r&&!M.some(m=>m.day==r.day&&!st.res[m.id])&&servis(st,[team],r.day).some(x=>donusVar(r,x.back))?`<div class="card"><b>${x_('back')}</b><div class="day">${dayName(r.day,l)}${rel(r.day)}</div>${servisYazi(r.day,[['back','home']])}</div>`:''}
function servisYazi(d,yon=[['out','arr'],['back','home']]){const xs=servis(st,[team],d);return xs.length?`<div class="ev"><div class="yol">${yon.flatMap(([a,b])=>tur(xs,a,b).map(g=>`<b>${g[0][a]||g[0][b]}</b><div>${x_(g[0][a]?a:b)}<span>${g.map(x=>esc(x.ad)).join(', ')}</span></div>`)).join('')}</div></div>`:''}
const staffCard=()=>!ownOf(st,K_())&&staff(st,K_()).length?`<div class="card">${staff(st,K_()).map(p=>`<div class="ev staff"><div><b>${esc(p.name)}</b><span>${typeof p.k=='number'?esc(poolName(st,p.k,l)):x_(p.k)}</span>${p.gorev?`<span>${esc(p.gorev)}</span>`:''}</div>${p.tel?`<div class="row"><a class="btn" href="tel:+${p.tel}">${x_('call')}</a><a class="btn" href="https://wa.me/${p.tel}" target="_blank" rel="noopener">WhatsApp</a></div>`:''}</div>`).join('')}</div>`:'';
const chk=()=>`<p class="small gap">${x_('chk')} ${clock(sonAlim||BORN,l)}</p>`;
const okunmadi=()=>(st.msgAt[CREW[team]&&ME?.p?team+'.'+ME.p:team]||0)>(st.seen[team]?.[ME?.p||'']||0);
const kim=()=>rep&&ME?.ad?`<p class="small"><b>${esc(ME.ad)}</b></p>`:'';
const uyari=()=>kesik?`<div class="ack" role="status">${x_('off')} ${stamp(kesik,l)}</div>`:'';
function drawCrew(){const p=rep&&ME?.p||'',tr=l=='tr',all=rows(st,team,null,p),up=ekle_(all.filter(r=>!rBitti(st,r)),p),done=rows(st,team).filter(r=>st.res[r.id]).reverse(),msg=okunmadi();
 $('body').innerHTML=uyari()+`<h2>${teamName(team,l)}</h2>${kim()}<p class="small">${st.at?x_('last')+' '+stamp(st.at,l):x_('loaded')}</p>${otelOf(st,K_())?`<p class="small">${esc(otelOf(st,K_()))}</p>`:''}`
 +(rep&&msg?`<div class="ack row"><span>${x_('upd')}</span><button class="go" data-seen>${x_('ok')}</button></div>`:'')
 +(p?donus(all,kisiTx(st,team,p)):donusGenel())+(p?`<h3>${CREW[team].gun?tr?'Programınız':'Your schedule':tr?'Görevli olduğunuz maçlar':'Your matches'}</h3>${up.length?`<div class="card">${crewEvs(up)}</div>`:`<p class="small">${tr?'Bir sonraki göreviniz seçilince burada görünecek.':'Your next assignment will appear here once it is set.'}</p>`}`:up.length?`<h3>${x_('conf')}</h3><div class="card">${crewEvs(up)}</div>`:'')+staffCard()
 +tablolar([...Object.keys(T.second),...Object.keys(T.groups)])+sonuclar(done)+chk()}
const tarih=()=>{const p=document.querySelector('header p');if(p)p.textContent=new Intl.DateTimeFormat(X(l,'loc'),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).formatRange(new Date('2027-01-11T12:00Z'),new Date('2027-01-16T12:00Z'))+', İstanbul'};
const secim=()=>{$('trial').textContent=DEMO?'DEMO':x_('trial');$('ttl').textContent=x_('cup');$('langs').hidden=true;$('body').innerHTML=`<h2 style="font-size:28px">Choose your team</h2><div class="pick">${TEAMS.map(t=>`<a class="btn" href="#${t}">${teamName(t,OWN[t])}</a>`).join('')}</div>${DEMO?`<h3>Team manager pages</h3><p class="small">Can cancel and request training.</p><div class="pick">${TEAMS.map(t=>`<a class="btn" href="#${t}-${st.mgr[t][0]?.id}">${esc(st.mgr[t][0]?.name||'')}</a>`).join('')}</div>`:''}`};
function draw(){if(!team)return LOCAL?secim():0;
 const own=CREW[team]?'tr':team?OWN[team]:'en';l=eng?'en':own;
 document.documentElement.lang={sr:'sr-Latn',cnr:'cnr'}[l]||l;$('langs').hidden=own=='en';$('langs').textContent=DIL[l=='en'?own:'en'].name;$('ttl').textContent=x_('cup');tarih();$('trial').textContent=DEMO?'DEMO':DENEME?'TEST / DENEME':x_('trial');
 if(CREW[team])return drawCrew();
 const now=Date.now(),all=rows(st,team),over=r=>r.id?st.res[r.id]:startOf(r.day,r.time)+r.dur*6e4<now||slotStart(r)>now&&gecti(st,r,now);
 const up=ekle_(all.filter(r=>!over(r))),done=all.filter(r=>r.id&&st.res[r.id]),msg=okunmadi(),gf=groupFinish(st,team),fp=finalPlace(st,team),q=goesFinal(st,team);
 let h=uyari()+`<h2>${teamName(team,l)}</h2>${kim()}<p class="small">${st.at?x_('last')+' '+stamp(st.at,l):x_('loaded')}</p>${st.hotel[team]?`<p class="small">${esc(st.hotel[team])}</p>`:''}`;
 if(rep&&msg)h+=`<div class="ack row"><span>${x_('upd')}</span><button class="go" data-seen>${x_('ok')}</button></div>`;
 for(const x of st.tr.filter(x=>rep&&x.free&&x.from==team&&!gecti(st,x,now)))h+=`<div class="ack row"><span>${dayName(x.day,l)} ${x.time}, ${x_('train')}: ${x_('mine')}</span><button data-undo="${x.id}">${x_('undo')}</button></div>`;
 h+=donus(all,transfers(st,team));
 if(fp)h+=`<div class="card next" style="margin-top:20px"><b>${x_('place')}: ${fp}</b>${q==null?'':`<div class="pad">${x_(q?'yes':'no')}</div>`}</div>`;
 else if(gf)h+=`<p class="fin">${x_('fin')[gf-1]}</p>`;
 if(up.length)h+=`<h3>${x_(gf?'prog':'conf')}</h3><div class="card">${evs(up)}</div>`;
 if(rep)for(const[k,x]of[['gelis',st.gelis[team]],['gidis',st.gidis[team]]])if(x?.d&&Date.parse(x.d+'T23:59:00+03:00')>now)h+=`<div class="card"><b>${x_(k)}</b><div class="day">${new Date(x.d+'T12:00:00Z').toLocaleDateString(x_('loc'),{day:'numeric',month:'long',weekday:'long',timeZone:'UTC'})}</div><div class="ev"><strong>${esc(x.time||'')}</strong><div>${esc(x.yer||'')}</div></div></div>`;
 if(rep)h+=staffCard();
 if(!gf&&positions(st,team).length>1)h+=`<p class="small">${x_('wait')}</p>`;
 const seen={},rk=x=>x.reqs.includes(team)?0:x.from==team?1:2,fr=st.tr.filter(x=>x.free&&!gecti(st,x,now)).sort((a,b)=>rk(a)-rk(b)).filter(x=>{const k=[x.day,x.time,x.pool,x.dur];return!seen[k]&&(seen[k]=1)}).sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time));
 if(rep&&fr.length)h+=`<h3>${x_('free')}</h3><div class="card">${fr.map(x=>{const mine=x.from==team,asked=x.reqs.includes(team),c=clashTeam(st,team,x);
  return`<div class="ev"><strong>${x.time}</strong><div>${dayName(x.day,l)}<span>${x.dur} ${x_('min')}, ${esc(poolName(st,x.pool,l))}${mine?', '+x_('mine'):asked?`, ${x_('asked')} ${clock(x.due,l)}`:c?', '+x_(c=='tr'?'ovl':'near'):''}</span></div>${mine?`<button data-undo="${x.id}">${x_('undo')}</button>`:asked?`<button data-unask="${x.id}">${x_('with')}</button>`:c?'':`<button class="go" data-req="${x.id}">${x_('req')}</button>`}</div>`}).join('')}</div>`;
 if(rep&&up.some(r=>r.tr))h+=`<p class="small">${x_('limit').replace('{n}',st.rules.cancel)}</p>`;
 h+=tablolar([...Object.keys(T.second).filter(g=>table(st,g)?.ts.includes(team)),groupOf(team)])+sonuclar(done.reverse());
 $('body').innerHTML=h+chk()}
const slot=id=>st.tr.find(x=>x.id==id);let gidiyor=false;
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,now=Date.now();
 if(b.id=='langs'){eng=!eng;try{localStorage.setItem('sutopu-dil',eng?'en':'own')}catch{}render();return}
 if(!rep||gidiyor)return;
 if(d.ask){confirmId=+d.ask;return render()}
 const is='seen'in d?['gordu',0]:d.cancel?['iptal',+d.cancel,'tC',x=>canCancel(st,x,team,now)]:d.undo?['gerial',+d.undo,'tB',x=>canTakeBack(x,team)]:d.req?['talep',+d.req,'tR',x=>canAsk(st,x,team,now)]:d.unask?['vazgec',+d.unask]:null;if(!is)return;
 confirmId=null;const x=slot(is[1]);if(is[3]&&!(x&&is[3](x))){render();return toast(x_('tL'))}
 gidiyor=true;b.disabled=true;const ok=await istek(team,is[0],is[1]);gidiyor=false;render();if(!ok)toast(x_('err'));else if(is[2])toast(x_(is[2]))});
// Adres: #ITA.g… görüntüleme, #ITA.k… sorumlu. ?yerel ile #ITA ve #ITA-kişi. Deneme kaydında kişisel link adreste kalır, aynı tarayıcıda birkaç kişi yan yana açılabilsin.
async function route(){
 const c=document.body.dataset.crew,h=location.hash.slice(1);confirmId=null;
 if(LOCAL){const m=h.match(/^([A-Z]{3})?(?:-(\w+))?$/),s=depo.al('');if(s)st=doldur(s);team=c||(m&&T.teams[m[1]]?m[1]:null);rep=!!(team&&m?.[2]);ME={rol:'takim',t:team,p:m?.[2]||'',ad:st.mgr[team]?.find(p=>p.id==m?.[2])?.name};render();return guncelle()}
 const m=h.match(/^([A-Z]{3})?\.([gkc]\w{10,})$/);team=c||(m&&T.teams[m[1]]?m[1]:null)||depo.al(':takim');
 if(!team)return kapi('Bu sayfa, size gönderilen kişisel linkle açılır.','Open this page with the link that was sent to you.');
 l=eng||CREW[team]?'en':OWN[team];const kod=m?.[2][0]=='k'?m[2]:null,G=c?'c':'g',g=m?.[2][0]==G?m[2]:depo.al(':'+G);
 if(sonKayit()&&(g||kod)){const b=depo.al(':ben'+team);ME=b&&(!DENEME||b.kod==kod)?b:{[G]:g};rep=!!ME.kod;render()}
 let k=DENEME&&!kod?null:await giris(kod,team);if(k?.hata)k=depo.al(':ben'+team);if(k&&k.t!=team)k=null;
 if(!k&&!g)return kapi('Bu link artık geçerli değil. Lütfen organizasyondan yeni link isteyin.','This link is no longer valid. Please ask the organisers for a new one.');
 ME=k||{[G]:g};rep=!!k;depo.koy(':'+G,ME[G]);if(!c)depo.koy(':takim',team);
 if(DENEME){if(!await guncelle(true)&&!depo.al(SONK()))return kapandi||kapi('Program alınamadı.','Could not load the schedule.');return render()}
 const yeni='#'+(c?'':team)+'.'+ME[G];if((!k||depo.al(':'+team)==k.kod)&&location.hash!=yeni)history.replaceState(null,'',yeni);
 if(!await guncelle(true)&&!depo.al(SONK()))return kapandi||kapi('Program alınamadı. İnternetinizi kontrol edin.','Could not load the schedule. Check your connection.');
 render()}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});route();
