// Takım, hakem, delege ve WA yetkilisi sayfası. Ortada kesinleşen bilgi, iki yanda takıma ya da göreve özel duvar.
let team,rep=false,l='en',eng=false,trd=false,confirmId=null,sek='p',gun=null,duvarK='';const x_=k=>X(l,k),q$=s=>document.querySelector(s),CREWP=document.body.dataset.crew;
try{const v=localStorage.getItem('sutopu-dil');eng=v?v=='en':!!CREWP}catch{}
const SEKAD={tr:['Program','Kişiler'],en:['Schedule','Contacts'],hu:['Program','Kapcsolat'],it:['Programma','Contatti'],el:['Πρόγραμμα','Επαφές'],sr:['Raspored','Kontakti'],hr:['Raspored','Kontakti'],cnr:['Raspored','Kontakti'],es:['Programa','Contactos']};
const FOTO={tr:'Fotoğraflar',en:'Photos',hu:'Fotók',it:'Foto',el:'Φωτογραφίες',sr:'Fotografije',hr:'Fotografije',cnr:'Fotografije',es:'Fotos'};
const bas_=s=>s&&s[0].toLocaleUpperCase(x_('loc'))+s.slice(1),bone_=t=>`<img src="../ortak/k/${t}.webp" alt="" width="330" height="368">`,y_=k=>Y[l][k];
const K_=()=>team+(CREWP&&rep&&ME?.p?'.'+ME.p:''),kisiP=()=>CREWP&&rep&&ME?.p||'';
// Son oynanan maçtan dönüş: skor girilince kaybolmaz, dönüş saatinden 2 saat sonrasına kadar durur
const donusVar=(r,b)=>!DEMO&&r&&b&&!M.some(m=>m.day>r.day&&st.res[m.id])&&Date.now()<startOf(r.day,b)+72e5,sonMac=rs=>rs.filter(r=>(r.id||r.gun)&&rBitti(st,r)).at(-1);
const eks=p=>(rep||CREWP?ekOf(st,team,p):[]).filter(x=>startOf(x.day,x.time)+36e5>Date.now()).map(x=>({ekt:x,day:x.day,time:x.time}));
const sirala=a=>a.sort((a,b)=>a.day-b.day||mins(a.time||'00:00')-mins(b.time||'00:00')),gunNo_=d=>1+Math.round((Date.parse(d)-Date.parse(T.days[1]))/864e5);
const yolu=x=>{const o=['out','arr','back','home'].filter(k=>x?.[k]);return o.length?`<div class="yol">${o.map(k=>`<span><span class="b">${x[k]}</span>${x_(k)}</span>`).join('')}</div>${x.stay?`<p class="not">${bas_(x_('stay'))}</p>`:''}${st.live?'':`<p class="not">${bas_(x_('draft'))}</p>`}`:''};
const gunler_=gs=>`<div class="gun">${gs.map(d=>`<button data-g="${d}" aria-pressed="${d==gun}" aria-label="${dayName(d,l)}"><span class="b">${+gunT(d).slice(8)}</span>${dayName(d,l,{weekday:'short'})}</button>`).join('')}</div>`;
const satir_=(saat,ad,alt,ek='')=>`<div class="et"><div class="ana"><span class="b">${saat}</span><div><span class="b ad">${ad}</span>${alt.filter(Boolean).map(a=>`<p>${a}</p>`).join('')}</div></div>${ek}</div>`;
const ekYaz=x=>satir_(x.time,x_('trf'),[esc(ekYol(x)),CREWP&&!kisiP()&&x.kim.includes('.')?esc(kisiAdi(st,...x.kim.split('.'))):'',esc(x.not||'')]);
// Seçili gün yoksa son oynanan maçın gününden itibaren ilk gün açılır
const gunSec=gs=>{if(!gs.includes(gun)){const s=Math.max(-99,...M.filter(m=>st.res[m.id]).map(m=>m.day));gun=gs.find(d=>d>=s)??gs[0]}};
// --- Takım programı ---
const bittiT=(r,now)=>r.id?!!st.res[r.id]:startOf(r.day,r.time)+r.dur*6e4<now||slotStart(r)>now&&gecti(st,r,now);
function isT(r,x,now){if(r.ekt)return ekYaz(r.ekt);
 if(r.yl)return satir_(esc(r.time||''),x_(r.yl),[esc(r.yer||'')]);
 if(bittiT(r,now))return`<div class="et">${yolu({back:x?.back,home:x?.home})}</div>`;
 const k=r.tr&&st.tr.find(x=>x.id==r.tr),t=r.id&&sure(st,r.opp),dg=rep&&k&&!gecti(st,k,now)&&canCancel(st,k,team,now)?(confirmId==k.id?`<button class="dgm ki" data-cancel="${k.id}">${x_('sureC')}</button>`:`<button class="dgm ci" data-ask="${k.id}">${x_('cancel')}</button>`):'';
 return`<div class="et${r.tr?'':' mc'}"><div class="ana"><span class="b">${r.tr?saatler(r):r.time}</span>${r.tr?'':bone_(t||(r.cap?'BEYAZ':'MAVI'))}<div><span class="b ad">${r.tr?x_('train'):t?teamName(t,l):gName(r.g,l)}</span><p>${r.tr?esc(poolName(st,r.pool,l))+(r.ok?'':', '+x_('draft')):`${bas_(x_(r.cap?'blue':'white'))}, ${esc(poolName(st,r.pool,l))}${t?'':`<br>${bas_(x_('opp'))}: ${x_('tbd')}`}`}</p></div>${dg}</div>${yolu(x)}</div>`}
function bosluk(now){if(!rep)return[];const g={},rk=x=>x.reqs.includes(team)?0:x.from==team?1:2;return st.tr.filter(x=>x.free&&!gecti(st,x,now)).sort((a,b)=>rk(a)-rk(b)).filter(x=>{const k=[x.day,x.time,x.pool,x.dur];return!g[k]&&(g[k]=1)}).sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time))}
function bosYaz(l1){return l1.length?`<div class="bos"><h3>${x_('free')}</h3><ul>${l1.map(x=>{const m=x.from==team,i=x.reqs.includes(team),c=!m&&!i&&clashTeam(st,team,x);return`<li>${c?`<p class="not" style="padding:12px 0"><b>${saatler(x)}</b> ${x_(c=='tr'?'ovl':'near')}</p>`:`<button class="dgm${m||i?'':' ci'}" data-${m?'undo':i?'unask':'req'}="${x.id}"><span class="b">${saatler(x)}</span>${x_(m?'undo':i?'with':'req')}</button>`}</li>`}).join('')}</ul>${l1.map(x=>x.from==team?`<p class="not">${saatler(x)}: ${x_('mine')}</p>`:x.reqs.includes(team)?`<p class="not">${saatler(x)}: ${x_('asked')} ${clock(x.due,l)}</p>`:'').join('')}</div>`:''}
function programT(){const now=Date.now(),all=rows(st,team),tx=transfers(st,team),son=sonMac(all),bos=bosluk(now);
 const yl=rep?[['gelis',st.gelis[team]],['gidis',st.gidis[team]]].filter(([,x])=>x?.d&&Date.parse(x.d+'T23:59:00+03:00')>now).map(([k,x])=>({yl:k,day:gunNo_(x.d),time:x.time,yer:x.yer})):[];
 const rs=sirala([...all.filter(r=>!bittiT(r,now)||r==son&&donusVar(r,tx[r.k]?.back)),...eks(),...yl]),gs=[...new Set([...rs,...bos].map(r=>r.day))].sort((a,b)=>a-b);gunSec(gs);
 return`${gs.length?gunler_(gs)+rs.filter(r=>r.day==gun).map(r=>isT(r,tx[r.k],now)).join('')+bosYaz(bos.filter(x=>x.day==gun)):''}${!groupFinish(st,team)&&positions(st,team).length>1?`<p class="not">${x_('wait')}</p>`:''}`}
// --- Görevli programı ---
const cift_=r=>r.s.map(x=>{const t=sure(st,x);return[t,t?teamName(t,l):'?']}),kucuk_=a=>/^WA/.test(a)?a:a[0].toLocaleLowerCase(x_('loc'))+a.slice(1);
const cizgi=r=>cift_(r).every(c=>!c[0])?gName(r.g,l):cift_(r).map(c=>c[1]).join(' – ');
const kimler=(r,ben)=>CREWS.map(t=>[t,gorevli(st,r.id,t).filter(p=>p&&(t!=team||p!=ben)).map(p=>kisiAdi(st,t,p)).filter(Boolean)]).filter(q=>q[1].length);
const kimAd=(t,a,ben)=>{const s=y_(a.length>1?t+'S':t);return ben&&t==team?y_('o')+kucuk_(s):s};
function isG(r,x){if(r.ekt)return ekYaz(r.ekt);if(rBitti(st,r))return`<div class="gv">${yolu({back:x?.back,home:x?.home})}</div>`;
 if(r.gun)return`<div class="gv"><div class="ilk"><p><span class="b sa1">${r.time}</span>${y_('ilk')}</p><p><span class="b sa1">${r.son}</span>${y_('sonm')}</p></div><p class="yer">${esc(poolName(st,r.pool,l))}</p>${yolu(x)}</div>`;
 const c=cift_(r),k=kimler(r,ME.p);
 return`<div class="gv"><div class="ust"><span class="b sa1">${r.time}</span><div class="b tkm">${c.every(q=>!q[0])?`<span>${gName(r.g,l)}</span>`:c.map(([t,a])=>`<span>${t?bone_(t):''}${a}</span>`).join('')}</div></div><p class="yer">${gName(r.g,l)}, ${esc(poolName(st,r.pool,l))}</p>${yolu(x)}</div>${k.length?`<dl class="ek">${k.map(([t,a])=>`<dt>${kimAd(t,a,1)}</dt><dd>${esc(a.join(', '))}</dd>`).join('')}</dl>`:''}`}
const acikG=()=>{const p=kisiP(),tx=kisiTx(st,team,p),all=rows(st,team,null,p),son=sonMac(all);return[sirala([...all.filter(r=>!rBitti(st,r)||r==son&&donusVar(r,tx[r.k]?.back)),...eks(p)]),tx]};
const digerMac=a=>{const ot=M.map(m=>match(st,m.id)).filter(m=>m.day==gun&&!a.some(r=>r.id==m.id));return ot.length?`<div class="ot"><h3>${y_(a.some(r=>r.gun)?'hep':'ot')}</h3><ul>${ot.map(m=>{const q=st.res[m.id];return`<li><span class="b">${m.time}</span><span>${cizgi(m)}${q?`, ${q.h}–${q.a}${q.h==q.a?` (${q.ph}–${q.pa})`:''}`:''}</span></li>`}).join('')}</ul></div>`:''};
function servisY(d,yon=[['out','arr'],['back','home']]){const xs=servis(st,[team],d);return xs.length?`<dl class="ek">${yon.flatMap(([a,b])=>tur(xs,a,b).map(g=>`<dt><b>${g[0][a]||g[0][b]}</b> ${x_(g[0][a]?a:b)}</dt><dd>${g.map(x=>esc(x.ad)).join(', ')}</dd>`)).join('')}</dl>`:''}
function programG(){if(kisiP()){const[rs,tx]=acikG(),gs=[...new Set(rs.map(r=>r.day))];if(!gs.length)return`<p class="not">${y_(M.every(m=>st.res[m.id])?'son':'yok')}</p>`;gunSec(gs);const a=rs.filter(r=>r.day==gun);return gunler_(gs)+a.map(r=>isG(r,tx[r.k])).join('')+(gunler(st).includes(gun)?digerMac(a):'')}
 // Genel sayfa: bütün maçlar, görevlileri ve günün alım saatleri
 const all=rows(st,team),r0=sonMac(all),don=r0&&!M.some(m=>m.day==r0.day&&!st.res[m.id])&&servis(st,[team],r0.day).some(x=>donusVar(r0,x.back))?r0.day:0;
 const rs=sirala([...all.filter(r=>!rBitti(st,r)),...eks()]),gs=[...new Set([...(don?[don]:[]),...rs.map(r=>r.day)])].sort((a,b)=>a-b);if(!gs.length)return`<p class="not">${y_('yok')}</p>`;gunSec(gs);
 const a=rs.filter(r=>r.day==gun);return gunler_(gs)+a.map(r=>r.ekt?ekYaz(r.ekt):r.gun?satir_(r.time,y_('hep'),[esc(poolName(st,r.pool,l)),`${y_('sonm')}: ${r.son}`]):`<div class="et mc crw"><div class="ana"><span class="b">${r.time}</span><div><span class="b ad">${cizgi(r)}</span>${kimler(r).map(([t,n])=>`<p>${kimAd(t,n)}: ${esc(n.join(', '))}</p>`).join('')}</div></div></div>`).join('')+(gun==don?servisY(gun,[['back','home']]):servisY(gun))}
// --- Puan durumu, sonuçlar, kişiler ---
function tabloY(g){const t=table(st,g);if(!t)return'';const n=T.second[g]?.from||1,w=k=>{let o=0,g=0,av=0,p=0;t.games.forEach(q=>{const i=q.t.indexOf(k);if(i<0)return;o++;p+=q.p[i];av+=q.g[i]-q.g[1-i];g+=q.p[i]>1});return[o,g,o-g,(av>0?'+':'')+String(av).replace('-','−'),p]};
 return`<h3>${gName(g,l)}</h3><table><thead><tr><th></th><th></th>${['pl','win','los','gd','pts'].map(k=>`<th>${x_(k)}</th>`).join('')}</tr></thead><tbody>${t.tiers.flat().map((k,i)=>`<tr${k==team?' class="biz"':''}><td class="b">${t.games.length?n+i:''}</td><td><div class="t">${bone_(k)}<span class="b">${teamName(k,l)}</span></div></td>${w(k).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
const puanY=()=>(CREWP?[...Object.keys(T.second).filter(g=>table(st,g)?.games.length),...Object.keys(T.groups)]:[...Object.keys(T.second).filter(g=>table(st,g)?.ts.includes(team)),groupOf(team)]).map(tabloY).join('');
const ISTAD={tr:'İstatistik',en:'Statistics',it:'Statistiche',sr:'Statistika',el:'Στατιστικά',hu:'Statisztika',hr:'Statistika',cnr:'Statistika',es:'Estadísticas'};
const sonucY=()=>(CREWP?M.map(m=>match(st,m.id)):rows(st,team).filter(r=>r.id)).filter(m=>st.res[m.id]).reverse().map(q=>{const m=macNo(q.id),r=st.res[q.id],s=m.s.map(x=>sure(st,x)),b=kisiP()&&gorevli(st,q.id,team).includes(ME.p);
 return`<div class="mac"><div class="tk">${bone_(s[0])}<span class="b">${teamName(s[0],l)}</span></div><div class="sa"><span class="b">${r.h}–${r.a}</span>${r.h==r.a?`${bas_(x_('pen'))} ${r.ph}–${r.pa}<br>`:''}${dayName(q.day,l,{day:'numeric',month:'short'})}${(u=>u?`<a class="ist" href="${u}" target="_blank" rel="noopener" aria-label="${s.map(x=>teamName(x,l)).join(' – ')}, ${ISTAD[l]}, Microplus">${ISTAD[l]}</a>`:'')(mikro(st,match(st,q.id)))}${b?`<br><span class="siz">${y_('siz')[team]}</span>`:''}</div><div class="tk">${bone_(s[1])}<span class="b">${teamName(s[1],l)}</span></div></div>`}).join('');
const fotoY=()=>`<details class="kay"><summary>${FOTO[l]}</summary>${(CREWP?[...DV[team].g,'kedi'].map(k=>KAY[k]):[...new Set([...DUVAR[team](l).join('').matchAll(/g\/(\w+)\.webp/g)].map(q=>KAYNAK[q[1]]).filter(Boolean))]).join('. ')}.</details>`;
const ekipY=()=>ownOf(st,K_())?[]:staff(st,K_()),kisiVar=()=>rep||CREWP;
const kisiY=()=>(ekipY().map(p=>`<div class="kr"><div><span class="b">${esc(p.name)}</span><p>${typeof p.k=='number'?esc(poolName(st,p.k,l)):x_(p.k)}</p>${p.gorev?`<p>${esc(p.gorev)}</p>`:''}</div>${p.tel?`<a class="dgm" href="tel:+${p.tel}">${x_('call')}</a><a class="dgm" href="https://wa.me/${p.tel}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div>`).join(''));
// Acil durum kartı: 112 her zaman, öteki satırlar yönetimde doldurulduysa. [başlık, kimler gelir, 112 düğmesi, doktor, hastane, organizasyon, harita, gizlilik linki]
const ACIL={tr:['Acil durum','Ambulans, polis, itfaiye','112’yi ara','Turnuva doktoru','En yakın hastane','Organizasyon, 24 saat','Haritada aç','Gizlilik'],en:['Emergency','Ambulance, police, fire brigade','Call 112','Tournament doctor','Nearest hospital','Organisers, 24 hours','Open map','Privacy'],it:['Emergenza','Ambulanza, polizia, vigili del fuoco','Chiama il 112','Medico del torneo','Ospedale più vicino','Organizzazione, 24 ore su 24','Apri la mappa','Privacy'],sr:['Hitan slučaj','Hitna pomoć, policija, vatrogasci','Pozovi 112','Lekar turnira','Najbliža bolnica','Organizator, 24 sata','Otvori mapu','Privatnost'],hr:['Hitan slučaj','Hitna pomoć, policija, vatrogasci','Nazovi 112','Liječnik turnira','Najbliža bolnica','Organizator, 24 sata','Otvori kartu','Privatnost'],cnr:['Hitan slučaj','Hitna pomoć, policija, vatrogasci','Pozovi 112','Ljekar turnira','Najbliža bolnica','Organizator, 24 sata','Otvori mapu','Privatnost'],es:['Emergencia','Ambulancia, policía, bomberos','Llamar al 112','Médico del torneo','Hospital más cercano','Organización, 24 horas','Abrir el mapa','Privacidad'],hu:['Vészhelyzet','Mentők, rendőrség, tűzoltóság','112 hívása','A torna orvosa','Legközelebbi kórház','Szervezők, éjjel-nappal','Térkép megnyitása','Adatvédelem'],el:['Έκτακτη ανάγκη','Ασθενοφόρο, αστυνομία, πυροσβεστική','Κλήση στο 112','Γιατρός του τουρνουά','Πλησιέστερο νοσοκομείο','Διοργανωτές, όλο το 24ωρο','Άνοιγμα χάρτη','Απόρρητο']};
const acilY=()=>{const a=st.acil||{},A=ACIL[l],s=(ad,alt,d)=>`<div class="kr"><div><span class="b">${ad}</span>${alt?`<p>${esc(alt)}</p>`:''}</div>${d}</div>`,ara=n=>n?`<a class="dgm" href="tel:+${n}">${x_('call')}</a>`:'';
 return`<h3>${A[0]}</h3><a class="dgm ki acb" href="tel:112">${A[2]}</a><p class="not">${A[1]}</p>${a.dok||a.dokT?s(A[3],a.dok,ara(a.dokT)):''}${a.orgT?s(A[5],a.org,ara(a.orgT)):''}${a.has?s(A[4],[a.has,a.hasA].filter(Boolean).join(', '),`<a class="dgm" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([a.has,a.hasA].filter(Boolean).join(', '))}" target="_blank" rel="noopener">${A[6]}</a>`):''}`};
const okunmadi=()=>(st.msgAt[CREWP&&ME?.p?team+'.'+ME.p:team]||0)>(st.seen[team]?.[ME?.p||'']||0);
// --- Duvarlar ---
const yanY=(a,y)=>a.map(([k,m],i)=>`<div class="n${(i+y)%2?' t':''}${i?'':' ac'}"><span class="g ${k[0]=='<'?'svg':k}">${k[0]=='<'?k:`<img src="../ortak/g/${k}.webp" alt="">`}</span><p class="b">${m}</p></div>`).join('');
function duvarG(){const m=DV[team][l],G=DV[team].g,s=`class="duvar d-${team.toLowerCase()}" lang="${l}"`,ek=k=>`<img class="r-${k}" src="../ortak/g/${k}.webp" alt="">`;
 return[`<div ${s}><p class="b h-a"><b>${m.a[0]}</b>${m.a[1]}</p><div class="h-bavul">${CIZ[team](m.s)}</div><p class="b h-b">${m.b}</p><div class="h-afis">${ek(G[0])}</div><p class="b h-c"><b>${m.c[0]}</b>${m.c[1]}</p></div>`,
 `<div ${s}><div class="h-rubik">${team=='REF'?`<svg viewBox="0 0 100 300" aria-hidden="true"><path d="M50 300C50 220 120 170 95 90S20 20 60-160" fill="none" stroke="#d93a30" stroke-width="11"/></svg>`:''}${ek(G[1])}</div><p class="b h-d"><b>${m.d[0]}</b><i>${m.d[1]}</i>${m.d[2]}</p><div class="h-biber">${ek(G[2])}</div><p class="b h-e"><b>${m.e[0]}</b>${m.e[1]}</p><img class="h-kedi" src="../ortak/g/kedi.webp" alt=""><p class="b h-f"><b>${m.f[0]}</b>${m.f[1]}</p><div class="h-kart" aria-hidden="true"><span></span>${[0,2,4].map(i=>`<small>${KRT[l][i]}</small><strong class="b">${KRT[l][i+1]}</strong>`).join('')}</div></div>`]}
function duvarKur(){const k=team+l;if(k==duvarK)return;duvarK=k;if(!CREWP)duvarVar(team);let dv,a,b;const kal=(x,y)=>`<b>${x}</b>${y}`;
 if(CREWP){const m=DV[team][l],G=DV[team].g;dv=duvarG();a=[[CIZ[team](m.s),kal(m.a.join(' '),m.b)],[G[0],kal(...m.c)]];b=[[G[1],kal(m.d[0]+'.',m.d[1]+' '+m.d[2])],[G[2],kal(...m.e)],['kedi',kal(...m.f)]]}
 else{const n=TKENAR[team],f=s=>s.map(([k,m])=>[k,(m[l]||m.en).replace(/^(.*?[.?]) (.*)$/,'<b>$1</b>$2')]);dv=DUVAR[team](l);a=f(n.sol);b=f(n.sag)}
 const bt=`<button class="buy" aria-label="${l=='tr'?'Duvarı aç':'Open the wall'}"><svg viewBox="0 0 20 20"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6"/></svg></button>`;
 q$('.sol').innerHTML=yanY(a,0)+dv[0]+bt;q$('.sag').innerHTML=yanY(b,1)+dv[1]+bt;q$('#tam .kay2').innerHTML=dv.join('');q$('#tam .kap').textContent=SEKAD[l][0];sig();ilkAc()}
const ilerle=y=>{const n=[...y.querySelectorAll('.n')],i=n.findIndex(x=>x.classList.contains('ac'));if(i<0)return;n[i].classList.remove('ac');n[(i+1)%n.length].classList.add('ac')};
// Uzun çeviriler kutusuna sığana kadar küçülür
function sig(){document.querySelectorAll('.duvar').forEach(d=>{const W=d.clientWidth,H=d.clientHeight;if(!W)return;d.querySelectorAll('p').forEach(p=>{const b=p.firstElementChild,c=p.className.slice(2),k=d.querySelector('.h-kart');p.style.fontSize='';if(b)b.style.fontSize='';if('h-c h-d h-e'.includes(c)&&!d.classList.contains('d-hun'))p.style.fontSize=parseFloat(getComputedStyle(p).fontSize)*1.22+'px';
 const kuc=(e,f)=>{let z=parseFloat(getComputedStyle(e).fontSize),n=0;while(f()&&n++<40)e.style.fontSize=(z*=.965)+'px'};
 if(c=='h-a'){kuc(b,()=>b.offsetWidth>W*.84);kuc(p,()=>p.offsetWidth>W*.87)}
 else{const m={'h-b':.105,'h-c':.24,'h-d':.19,'h-e':.18}[c]*H||k.offsetTop-p.offsetTop+H*.004;kuc(p,()=>p.offsetHeight>m||p.scrollWidth>p.clientWidth+1||(b&&b.scrollWidth>b.clientWidth+1))}})})}
document.fonts.ready.then(()=>sig());addEventListener('resize',()=>sig());
const tam=$('tam'),kay2=q$('#tam .kay2'),ac_=i=>{if(!kay2.firstChild)return;tam.showModal();kay2.scrollTo({left:i*kay2.scrollWidth/2,behavior:'instant'});sig()};
q$('#tam .kap').onclick=kay2.onclick=()=>tam.close();
// Telefonda duvar ilk girişte bir kez tam ekran açılır, dokununca program gelir
function ilkAc(){if(!dar.matches||tam.open)return;try{const d=DEMO?sessionStorage:localStorage,k='sutopu-duvar-'+team;if(d.getItem(k))return;d.setItem(k,1)}catch{return}ac_(0)}
document.querySelectorAll('#tam [data-yon]').forEach(b=>b.onclick=()=>kay2.scrollTo({left:b.dataset.yon*kay2.scrollWidth/2,behavior:'smooth'}));
const dar=matchMedia('(max-width:1100px)');dar.onchange=()=>{if(!dar.matches&&tam.open)tam.close()};document.querySelectorAll('.yan').forEach((y,i)=>{y.onclick=()=>dar.matches&&ac_(i);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>setInterval(()=>dar.matches&&ilerle(y),9000),i*4500)});
// --- Çizim ---
const secim=()=>{duvarK='';for(const s of['.sol','.sag','#tam .kay2'])q$(s).innerHTML='';$('ust').innerHTML='<div class="bas ic" style="display:block"><h1>Choose your team</h1></div>';$('sek').innerHTML='';$('body').innerHTML=`<div class="pick">${TEAMS.map(t=>`<a href="#${t}-${st.mgr[t][0]?.id||''}">${bone_(t)}${teamName(t,OWN[t])}</a>`).join('')}</div><p class="kucuk">${DEMO?'Demo: takım sorumlusunun sayfası açılır. Opens the team manager’s page.':''}</p>${DEMO?`<h3>Sporcu sayfası, athlete page</h3><div class="pick">${TEAMS.map(t=>`<a href="#${t}">${bone_(t)}${teamName(t,OWN[t])}</a>`).join('')}</div>`:''}`};
const serit=()=>{$('trial').innerHTML=DEMO?`<b>DEMO</b><a href="./?demo">${l=='tr'?'Turnuva sayfası':'Tournament page'}</a>${CREWP?'':`<a href="#">${l=='tr'?'Takım seç':'Choose team'}</a>${team&&l!='tr'?'<button data-trd>Türkçesini göster</button>':''}`}`:esc(DEMOSITE?'DEMO':DENEME?'TEST':'')};
function draw(){if(!team){serit();return LOCAL?secim():0}
 const own=CREWP?'tr':OWN[team];l=DEMO&&trd?'tr':eng?'en':own;document.documentElement.lang={sr:'sr-Latn',cnr:'cnr'}[l]||l;
 const p=kisiP(),ad=rep&&ME?.ad||'',tn=teamName(team,l);document.title=x_('cup')+', '+(CREWP&&p?y_('rol')[team]:tn);serit();duvarKur();
 const otel=otelOf(st,K_()),dil=l=='tr'&&!CREWP?own:l=='en'?own:'en',db=dil==l?'':`<button data-dil="${dil}">${DIL[dil].name}</button>`;let ust=(kesik?`<p class="kop ic" role="status">${x_('off')} ${stamp(kesik,l)}</p>`:'')+(rep&&okunmadi()?`<div class="upd ic"><span>${x_('upd')}</span><button data-seen>${x_('ok')}</button></div>`:'');
 if(CREWP){const r=p&&acikG()[0].find(r=>!r.ekt&&!rBitti(st,r)),G=DV[team].g;
  ust+=`<div class="bas ic"><span class="du${team=='WAO'?' svg':''}">${team=='WAO'?CIZ.WAO(['','']).replace('viewBox="0 0 900 670"','viewBox="60 90 780 540"').replace(/<g font.*<\/g>/,''):`<img src="../ortak/g/${G[1]}.webp" alt="">`}</span><div><h1>${p?esc(ad):tn}</h1><p>${[p?y_('rol')[team]:'',esc(otel)].filter(Boolean).join(', ')}</p>${r?`<p class="fin">${y_('sira')[team]}: ${dayName(r.day,l)}, ${r.time}</p>`:''}</div>${db}</div>`}
 else{const n=TKENAR[team],gf=groupFinish(st,team),fp=finalPlace(st,team),q=goesFinal(st,team),fin=fp?`${x_('place')}: ${fp}${q==null?'':`<br>${x_(q?'yes':'no')}`}`:gf?x_('fin')[gf-1]||'':'';
  ust+=`<div class="bas ic">${bone_(team)}<div><h1>${tn}</h1>${n.md?`<p class="md">${n.md.map((c,i)=>c?`<i class="m${i}">${c}</i>`:'').join('')}<span>${(TUR[l]||TUR.en)[n.mt]}</span></p>`:''}<p>${fin?`<span class="fin">${fin}</span> `:''}<span>${[ad,otel].filter(Boolean).map(esc).join(', ')}</span></p></div>${db}</div>`}
 $('ust').innerHTML=ust;
 const so=sonucY(),s=[['p',SEKAD[l][0]],['t',x_('tab')],...(so?[['s',l=='el'?'Σκορ':x_('res')]]:[]),...(kisiVar()&&ekipY().length?[['k',SEKAD[l][1]]]:[]),['a','112']];if(!s.some(q=>q[0]==sek))sek='p';
 $('sek').innerHTML=s.map(([k,a])=>`<button role="tab" data-sek="${k}" aria-selected="${k==sek}"${k=='a'?` aria-label="${ACIL[l][0]}, 112"`:''}>${a}</button>`).join('');
 const b=$('body'),y=b.scrollTop;b.innerHTML=(sek=='p'?(CREWP?programG():programT())+`<p class="kucuk">${st.at?x_('last')+' '+stamp(st.at,l):x_('loaded')}. ${x_('chk')} ${clock(sonAlim||BORN,l)}. <a href="../gizlilik.html${l=='tr'?'':'#en'}" target="_blank">${ACIL[l][7]}</a>. <a href="../el-kitabi/kullanici.html${l=='tr'?'':'#en'}" target="_blank">${l=='tr'?'El kitabı':'User guide'}</a></p>`:{t:puanY,k:kisiY,a:acilY}[sek]?.()??so)+(sek=='k'||sek=='t'&&!s.some(q=>q[0]=='k')?fotoY():'');b.scrollTop=y}
const slot=id=>st.tr.find(x=>x.id==id);let gidiyor=false;
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,now=Date.now();
 if('dil'in d){trd=false;eng=d.dil=='en';try{localStorage.setItem('sutopu-dil',eng?'en':'own')}catch{}render();return}
 if('trd'in d){trd=true;return render()}
 if(d.sek||d.g){if(d.sek)sek=d.sek;else gun=+d.g;confirmId=null;render();$('body').scrollTop=0;return}
 if(!rep||gidiyor)return;
 if(d.ask){confirmId=+d.ask;render();return toast(x_('limit').replace('{n}',st.rules.cancel))}
 const is='seen'in d?['gordu',0]:d.cancel?['iptal',+d.cancel,'tC',x=>canCancel(st,x,team,now)]:d.undo?['gerial',+d.undo,'tB',x=>canTakeBack(x,team)]:d.req?['talep',+d.req,'tR',x=>canAsk(st,x,team,now)]:d.unask?['vazgec',+d.unask]:null;if(!is)return;
 confirmId=null;const x=slot(is[1]);if(is[3]&&!(x&&is[3](x))){render();return toast(x_('tL'))}
 gidiyor=true;b.disabled=true;const ok=await istek(team,is[0],is[1]);gidiyor=false;render();if(!ok)toast(x_('err'));else if(is[2])toast(x_(is[2]))});
// Adres: #ITA.g… görüntüleme, #ITA.b… kişisel link, #ITA.bak-p1 yönetimin önizlemesi. ?yerel ile #ITA ve #ITA-kişi.
async function route(){
 const c=document.body.dataset.crew,h=location.hash.slice(1);confirmId=null;gun=null;sek='p';
 if(LOCAL){const m=h.match(/^([A-Z]{3})?(?:-(\w*))?$/),s=depo.al('');if(s)st=doldur(s);team=c||(m&&T.teams[m[1]]?m[1]:null);rep=!!(team&&m?.[2]);ME={rol:'takim',t:team,p:m?.[2]||'',ad:st.mgr[team]?.find(p=>p.id==m?.[2])?.name};render();return guncelle()}
 const m=h.match(/^([A-Z]{3})?\.(?:([gbc]\w{10,})|bak-(\w+))$/);team=c||(m&&T.teams[m[1]]?m[1]:null)||depo.al(':takim');
 if(!team)return kapi('Bu sayfa, size gönderilen kişisel linkle açılır.','Open this page with the link that was sent to you.');
 l=eng||CREW[team]?'en':OWN[team];
 if(m?.[3]){const k=await bakGir(team,m[3]);if(!k||k.hata)return kapi('Önizleme için önce yönetim sayfasına girin.','Log in to the admin page first to preview this page.');ME=k;rep=true;st=fresh();if(!await guncelle(true))return kapandi||kapi('Program alınamadı.','Could not load the schedule.');return render()}
 const b=m?.[2]?.[0]=='b'?m[2]:null,G=c?'c':'g',g=m?.[2]?.[0]==G?m[2]:depo.al(':'+G);
 if(!b&&sonKayit()&&g){ME=depo.al(':ben'+team)||{[G]:g};rep=!!ME.k;render()}
 const k=await cihazGir(b,team);
 if(k?.hata&&b)return kapi('Bağlantı kurulamadı. Tekrar deneyin.','Could not connect. Please try again.');
 if(!k&&b)return kapi('Bu link başka bir cihazda açılmış ya da yerine yenisi gönderilmiş. Son mesajdaki linki açın. Olmazsa organizasyondan yeni link isteyin.','This link was already opened on another device, or a newer one was sent. Open the link in the latest message. If that fails, ask the organisers for a new link.',`<p class="gap"><a href="./${EK}">Public page / Herkese açık sayfa</a></p>`);
 const kim=k?.hata?depo.al(':ben'+team):k;if(!kim&&!g)return kapi('Bu sayfa, size gönderilen kişisel linkle açılır.','Open this page with the link that was sent to you.');
 ME=kim&&kim.t==team?kim:{[G]:g};rep=!!ME.k;if(!rep)JETON=null;depo.koy(':'+G,ME[G]);if(!c)depo.koy(':takim',team);
 const yeni='#'+(c?'':team)+'.'+ME[G];if(location.hash!=yeni)history.replaceState(null,'',yeni);
 if(!await guncelle(true)&&!depo.al(SONK()))return kapandi||kapi('Program alınamadı. İnternetinizi kontrol edin.','Could not load the schedule. Check your connection.');
 render()}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});route();
