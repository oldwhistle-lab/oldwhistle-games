// Turnuva motoru: DOM kullanmaz. T (veri.js) üzerinden çalışır.
const mins=t=>+t.slice(0,2)*60+ +t.slice(3),hhmm=(n,d=(n%1440+1440)%1440)=>String(d/60|0).padStart(2,'0')+':'+String(d%60).padStart(2,'0');
// Mihmandar yalnızca veri.js'te mihmandar:true olan turnuvada vardır
const MIH=!!T.mihmandar,MDUR=90,cache=new Map;
// Takımlar, günler ve maçlar veri.js'ten başlar. Yönetimde eklenen, değişen ve silinenler st.prog içinde durur; kur() onları üstüne işler, M ve TEAMS hep geçerli listedir.
// prog: {ilk, son: ilk ve son gün, takim:[{id,g,ad}], silT:[takım], mac:[{id,day,time,pool,s,g}], silM:[maç], no: son verilen maç numarası}
const ILKT=JSON.parse(JSON.stringify({t:T.teams,g:T.groups,d:T.days})),ILKM=T.matches.map(([day,time,a,b,g],i)=>({id:i+1,day,time,pool:0,s:[a,b],g}));
const M=[],MNO=new Map,TEAMS=[],ALL=[],macNo=id=>MNO.get(+id);let progIz='';
function kur(st){const p=st.prog||{},z='.'+JSON.stringify(p);if(z==progIz)return st;progIz=z;cache.clear();
 const sT=new Set(p.silT||[]),eT=p.takim||[],yT=new Set(eT.map(x=>x.id)),sM=new Set(p.silM||[]),eM=p.mac||[],yM=new Set(eM.map(x=>x.id)),J=JSON.stringify;
 T.teams={};T.groups={};T.ad={};const ekle=(k,g)=>{T.teams[k]=1;(T.groups[g]??=[]).push(k)};
 for(const g in ILKT.g)for(const k of ILKT.g[g])if(!sT.has(k)&&!yT.has(k))ekle(k,g);
 for(const x of eT){ekle(x.id,x.g);if(x.ad)T.ad[x.id]=x.ad;OWN[x.id]??=x.id=='TUR'?'tr':'en'}
 T.groups=Object.fromEntries(Object.entries(T.groups).sort(([a],[b])=>a<b?-1:1));
 TEAMS.splice(0,99,...Object.keys(ILKT.t).filter(k=>T.teams[k]),...eT.map(x=>x.id).filter(k=>!ILKT.t[k]));ALL.splice(0,99,...TEAMS,...CREWS);
 const son=p.son||ILKT.d.length-1,d0=Date.parse(ILKT.d[1]+'T12:00:00Z');T.days=Array.from({length:son+1},(_,d)=>d?new Date(d0+(d-1)*864e5).toISOString().slice(0,10):null);
 T.once=Array.from({length:Math.max(0,1-(p.ilk??1))},(_,i)=>p.ilk+i); // ilk günden önceye eklenen maç günleri
 const l=[...ILKM.filter(m=>!sM.has(m.id)&&!yM.has(m.id)),...eM.map(m=>{const o=ILKM[m.id-1];return{pool:0,...m,...((!o||J(o.s)!=J(m.s)||o.g!=m.g)&&{ek:true})}})].sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time)||a.id-b.id);
 M.splice(0,M.length,...l);MNO.clear();for(const m of l)MNO.set(m.id,m);return st}
kur({});
const progKoy=(s,f)=>{f(s.prog??={});for(const k in s.prog)if(Array.isArray(s.prog[k])&&!s.prog[k].length)delete s.prog[k];if(!Object.keys(s.prog).length)s.prog=null;return kur(s)};
const yeniMacNo=s=>Math.max(ILKM.length,s.prog?.no||0,...M.map(m=>m.id))+1;
// Bir sıra (A3 gibi) o grupta gerçekten var mı
const refVar=r=>!!T.teams[r]||(T.groups[r[0]]?.length||0)>=+r[1];
const match=(st,id)=>({...macNo(id),...(st.ov[id]||{})});
const groupOf=t=>Object.keys(T.groups).find(g=>T.groups[g].includes(t));
const winSide=r=>(r.h==r.a?r.ph>r.pa:r.h>r.a)?0:1;
const ptsOf=r=>r.h==r.a?(r.ph>r.pa?[2,1]:[1,2]):r.h>r.a?[3,0]:[0,3];
// Her sabah 07:00 ve 08:00 talebe açık, saat başı 2 takımlık yer. 09:00'dan sonra maçın iki takımı aynı saatte antrenman yapar.
// 11 Ocak saatleri World Aquatics e-postasından; diğer günler aynı düzenle taslak. Maça 1 saatten az kalıyorsa hazır saat verilmez.
function draftTrainings(){
 let id=0;const out=[],add=(day,time,to)=>out.push({id:++id,day,time,dur:60,pool:0,to,ok:false,free:!to,from:null,reqs:[],due:0});
 T.days.forEach((d,day)=>{if(!d)return;
  for(const h of[420,480])for(let i=0;i<2;i++)add(day,hhmm(h),null);
  const ms=M.filter(m=>m.day==day),first=ms.length?mins(ms[0].time):1440,pairs=ms.length?ms.map(m=>m.s):[['A1','B1'],['A2','B2'],['A3','B3'],['A4','B4']].map(p=>p.filter(refVar));
  pairs.forEach((p,i)=>{const a=540+60*i;if(a+60<=first)p.forEach(to=>add(day,hhmm(a),to))})});
 // Maçsız günde akşam ikinci antrenman: 17:00-21:00. İstemeyen takım iptal eder.
 T.days.forEach((d,day)=>{if(d&&!M.some(m=>m.day==day))[1,2,3,4].forEach(i=>['A','B'].forEach(g=>refVar(g+i)&&add(day,hhmm(960+60*i),g+i)))});
 return out}
// live: bütün program bir kez onaylandı. trv: takımın otelden havuzlara yolculuk dakikası [maç havuzu, antrenman havuzu]
const fresh=(s={})=>kur(s)&&({prog:null,res:{},pend:{},ov:{},lot:{},tr:draftTrainings(),live:false,trf:{},hotel:Object.fromEntries(ALL.map(t=>[t,T.hotel?.(t)||''])),trv:{},yol:{},harita:'',own:{},oto:false,davet:0,elle:[],oteller:[],yerler:{},gunEk:[],gor:{},gelis:{},gidis:{},trT:[],trC:[],trD:[],gorAd:{},gorev:{},crAd:{},eskiAd:{},sir:null,grupla:false,drv:{},mgr:Object.fromEntries(ALL.map(t=>[t,[]])),adm:[],onay:[],yon:[],kod:{},m:'',seen:{},msgAt:{},bil:{},bekle:{},ozet:[],addr:T.pools?.map(x=>x.adr)||[],msgs:[],notes:[],n:0,v:0,at:0,pools:null,
 acil:{dok:'',dokT:'',has:'',hasA:'',org:'',orgT:''},
 rules:{window:30,cancel:180,pm:90,pt:30,pc:60,md:80,ch:30}});

function splitBy(ts,f){const m=new Map;ts.forEach(t=>{const v=f(t);m.set(v,[...(m.get(v)||[]),t])});return[...m].sort((x,y)=>y[0]-x[0]).map(x=>x[1])}
// Dünya Kupası 2027 kuralları, 5 Aralık 2026, Ek 7, 1.3: ikili maç; 3+ takımda aradaki maçların puanı, averajı, golü; sonra gruptaki tüm maçlar (4 takımlı grupta 4. ve 5. adımla aynı); sonra faul/kura (lot).
function order(ts,games,lot,all=games){
 if(ts.length<2)return[ts];
 const gs=games.filter(g=>ts.includes(g.t[0])&&ts.includes(g.t[1]));
 const sum=(t,l,f)=>l.reduce((n,g)=>{const i=g.t.indexOf(t);return i<0?n:n+f(g,i)},0);
 const go=p=>p.flatMap(x=>order(x,gs,lot,all)),P=(g,i)=>g.p[i],D=(g,i)=>g.g[i]-g.g[1-i],G=(g,i)=>g.g[i];
 let p=splitBy(ts,t=>sum(t,gs,P));if(p.length>1)return go(p);
 for(const l of[gs,all]){
  p=splitBy(ts,t=>sum(t,l,P));if(p.length>1)return go(p);
  if(l.some(g=>!g.g))return[ts];
  for(const f of[D,G]){p=splitBy(ts,t=>sum(t,l,f));if(p.length>1)return go(p)}}
 if(lot&&ts.every(t=>lot.includes(t)))return[...ts].sort((a,b)=>lot.indexOf(a)-lot.indexOf(b)).map(t=>[t]);
 return[ts]}
function groupSet(st,g){ // grubun takımları ve maçları; ikinci turda ilk turdan taşınan maçlar dahil
 if(T.groups[g])return{ts:T.groups[g],ms:M.filter(m=>m.g==g).map(m=>({m,t:m.s}))};
 if(!T.second[g])return null;const rs=T.second[g].m,ts=rs.map(r=>poss(st,r));if(ts.some(x=>x.length!=1))return null;
 const t=ts.flat(),name=r=>T.teams[r]?r:poss(st,r)[0];
 return{ts:t,ms:[...M.filter(m=>T.groups[m.g]&&m.s.every(x=>t.includes(x))),...M.filter(m=>m.g==g)].map(m=>({m,t:m.s.map(name)}))}}
function table(st,g,as){
 const s=groupSet(st,g);if(!s)return null;
 const k=JSON.stringify([g,s.ts,s.ms.map(x=>st.res[x.m.id]||0),as,st.lot[g]]);if(cache.has(k))return cache.get(k);
 const open=s.ms.filter(x=>!st.res[x.m.id]),fixed=s.ms.filter(x=>st.res[x.m.id]).map(x=>{const r=st.res[x.m.id];return{t:x.t,p:ptsOf(r),g:[r.h,r.a]}});
 const at=s.ts.map(()=>new Set),pos={};s.ts.forEach(t=>pos[t]=new Set);
 if(open.length>4)s.ts.forEach(t=>s.ts.forEach((_,i)=>{at[i].add(t);pos[t].add(i+1)}));
 else(function rec(i,gs){
  if(i<open.length){const x=open[i];for(const p of[[3,0],[2,1],[1,2],[0,3]])if(as?.id!=x.m.id||x.t[p[0]>p[1]?0:1]==as.w)rec(i+1,[...gs,{t:x.t,p}]);return}
  let n=0;for(const tier of order(s.ts,gs,st.lot[g])){for(const t of tier)for(let j=0;j<tier.length;j++){at[n+j].add(t);pos[t].add(n+j+1)}n+=tier.length}
 })(0,fixed);
 const out={at,pos,open:open.length,tiers:order(s.ts,fixed,st.lot[g]),games:fixed,ts:s.ts};
 if(cache.size>3000)cache.clear();cache.set(k,out);return out}
const poss=(st,ref,as)=>T.teams[ref]?[ref]:[...(table(st,ref[0],as)?.at[ref[1]-1]||[])];
const needLot=(st,g)=>{const t=table(st,g);return t&&!t.open&&t.games.length?t.tiers.filter(x=>x.length>1):[]};
const sure=(st,ref)=>{if(!ref)return null;const p=poss(st,ref);return p.length==1?p[0]:null};

const ORD=['birincisi','ikincisi','üçüncüsü','dördüncüsü','beşincisi','altıncısı','yedincisi','sekizincisi'],ORDE=['1st','2nd','3rd','4th','5th','6th','7th','8th'];
const refName=r=>T.teams[r]?teamName(r):L(`${r[0]} grubu ${ORD[r[1]-1]}`,`${ORDE[r[1]-1]} in Group ${r[0]}`);
// Yönetim ekranı için: belli değilse olası takımlar
const who=(st,r)=>{const p=poss(st,r);return p.length&&p.length<=3?p.map(t=>teamName(t)).join(', ').replace(/, ([^,]*)$/,L(' veya $1',' or $1')):refName(r)};
// Takımlar için: yalnızca kesin bilgi
const oppName=(st,r,l)=>{const t=sure(st,r);return t?teamName(t,l):X(l,'tbd')};
// Grup adı. Sonradan eklenen grup C, D… diye gider (Yunancada Γ, Δ…). Grup dışı maçta g, * ile başlar ve adını taşır: *Final
const gName=(g,l=AL)=>g[0]=='*'?g.slice(1).replace(/[<>&"]/g,''):DIL[l][g]||X(l,'A').replace(/(^|\s)[AΑ](?=\s|$)/,(_,b)=>b+(l=='el'?'ΑΒΓΔΕΖΗΘ'['ABCDEFGH'.indexOf(g)]:g));
const gunT=d=>T.days[d]||new Date(Date.parse(T.days[1]+'T12:00:00Z')+(d-1)*864e5).toISOString().slice(0,10),erkenler=st=>{const s=new Set([...(st.gunEk||[]),...st.tr.map(x=>x.day)].filter(d=>d<1));for(let d=T.on??1;d<1;d++)s.add(d);return[...s].sort((a,b)=>a-b)},sonrakiler=st=>[...new Set([...(st.gunEk||[]),...st.tr.map(x=>x.day)].filter(d=>d>=T.days.length))].sort((a,b)=>a-b),ilkGun=st=>Math.min(erkenler(st)[0]??1,T.once[0]??1),gunler=(st,on)=>[...new Set([...(on?erkenler(st):[]),...T.once,...T.days.keys()])].filter(d=>d||on||T.once.includes(0)).sort((a,b)=>a-b);
// Turnuvanın günleri: “11–16 Ocak 2027”; s verilirse o maçların günleri (yılsız)
const gunAralik=(l=AL,s)=>{const g=s?M.filter(s).map(m=>m.day):[T.once[0]??1,T.days.length-1];if(!g.length)return'';const a=Math.min(...g),b=Math.max(...g),f=(d,o)=>dayName(d,l,o),ay=d=>gunT(d).slice(0,7),y=s?{}:{year:'numeric'},t={day:'numeric',month:'long',...y};return a==b?f(a,t):ay(a)==ay(b)?`${+gunT(a).slice(8)}–${f(b,t)}`:`${f(a,{day:'numeric',month:'long'})} – ${f(b,t)}`};
const dayMemo={},dayName=(d,l=AL,o={day:'numeric',month:'long',weekday:'long'})=>dayMemo[d+l+Object.values(o)+Object.keys(o)]??=new Date(gunT(d)+'T12:00:00Z').toLocaleDateString(X(l,'loc'),{...o,timeZone:'UTC'}).replace(l=='cnr'?/ponedeljak|nedelja|sreda|sre(?=$|,)/:/$^/,x=>({ponedeljak:'ponedjeljak',nedelja:'nedjelja',sreda:'srijeda',sre:'sri'})[x]); // bazı cihazlar Karadağca gün adlarını Sırpça yazıyor
const poolName=(st,i,l=AL)=>st.pools?.[i]||T.pools?.[i]?.ad||X(l,'pools')[i]||'';
// Havuzlar: ilk sıradakiler turnuva ayarından gelir, sonrakiler yönetimden eklenir. 0: silinmiş (sıra numaraları kaymaz)
const HTABAN=T.pools?.length||2,havuzlar=st=>Array.from({length:Math.max(HTABAN,st.pools?.length||0)},(_,i)=>i).filter(i=>st.pools?.[i]!==0),havK=i=>['hav','ant'][i]||'h'+i;
const startOf=(day,time)=>Date.parse(`${gunT(day)}T${time}:00+03:00`);

// Takımın kesin satırları; ref verilirse o sırayı alırsa oynayacağı satırlar
// Hakem ve delegede p verilirse yalnızca o kişinin görevli olduğu maçlar
const gorevli=(st,id,t)=>st.gorev[id]?.[t]||[],gorevEksik=(st,id)=>CREWS.some(t=>gorevli(st,id,t).filter(Boolean).length<CREW[t].az);
const kisiAdi=(st,t,p)=>st.mgr[t]?.find(x=>x.id==p)?.name||st.crAd[t]?.[p]||st.eskiAd[t+'.'+p]||'';
// Bütün gün satırı: günün ilk maçından önce gelir, son maçından sonra döner. at: elle girilen saatin bağlı olduğu program
function tumGun(st,team,p){if(!p||!CREW[team].gun)return[];const g=new Map;for(const m0 of M){const m=match(st,m0.id);g.set(m.day,[...(g.get(m.day)||[]),m])}
 return[...g].filter(([,ms])=>!ms.some(m=>gorevli(st,m.id,team).includes(p))).map(([day,ms])=>{ms.sort((a,b)=>mins(a.time)-mins(b.time));const time=ms[0].time,son=ms.at(-1).time;return{k:'G'+day,day,time,son,at:time+'-'+son,pool:ms[0].pool,gun:true,crew:true}})}
const rBitti=(st,r)=>r.gun?M.every(m=>m.day!=r.day||st.res[m.id]):!!st.res[r.id],atOf=r=>r.at||r.time;
function rows(st,team,ref,p){
 if(CREW[team])return M.filter(m=>!p||gorevli(st,m.id,team).includes(p)).map(m0=>{const m=match(st,m0.id);return{k:'M'+m.id,id:m.id,day:m.day,time:m.time,pool:m.pool,s:m.s,g:m.g,crew:true}}).concat(tumGun(st,team,p)).sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time));
 const is=r=>ref?r==ref:sure(st,r)==team,out=[];
 st.tr.forEach(x=>{if(!x.free&&x.to&&is(x.to))out.push({k:'T'+x.id,day:x.day,time:x.time,pool:x.pool,dur:x.dur,tr:x.id,ok:x.ok})});
 M.forEach(m0=>{const i=m0.s.findIndex(is);if(i<0)return;const m=match(st,m0.id);out.push({k:'M'+m.id,id:m.id,day:m.day,time:m.time,pool:m.pool,cap:i,opp:m.s[1-i],g:m.g})});
 return out.sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time))}
// --- Yolculuk süresi: Google'ın o gün ve saat için verdiği süre + ek pay. trv elle girilen süredir, varsa o geçerlidir.
// Ek pay: 30 dakikaya kadar 15, 45 dakikaya kadar 20, daha uzunsa 30. Toplam 5 dakikaya yukarı yuvarlanır.
const pay=n=>n<=30?15:n<=45?20:30,topla=n=>Math.ceil((n+pay(n))/5)*5;
const iz=s=>{let h=5381;for(const c of s)h=Math.imul(h,33)^c.charCodeAt(0);return(h>>>0).toString(36)};
// k: takım (ITA), grup (REF) ya da kişi (REF.p1). Kişinin kendi oteli yoksa grubunki geçerlidir.
const otelOf=(st,k)=>st.hotel[k]||st.hotel[k.split('.')[0]]||'',ownOf=(st,k)=>!!(st.own[k]??st.own[k.split('.')[0]]);
const elYol=(st,k,pool)=>st.trv[otelKey(otelOf(st,k))]?.[pool]||(!st.hotel[k]||!k.includes('.'))&&st.trv[k.split('.')[0]]?.[pool]||0;
const oteller=st=>[...new Set([...(st.oteller||[]),...Object.values(st.hotel)])].filter(Boolean);
// yerler: Google Haritalar'dan seçilen nokta. o…: otel, h0: ilk havuz. Seçilmediyse yazılan ad kullanılır.
const nokta=(st,k,yazi)=>st.yerler?.[k]?.id||yazi||'';
const yolOnH=(st,h,pool,yon)=>iz(nokta(st,otelKey(h),h)+'>'+nokta(st,'h'+pool,st.addr[pool]))+yon,yolOn=(st,k,pool,yon)=>yolOnH(st,otelOf(st,k),pool,yon);
const yolKey=(st,t,pool,yon,day,mn)=>yolOn(st,t,pool,yon)+day+'.'+(mn/60|0);
function hamYol(st,t,pool,yon,day,mn){const e=elYol(st,t,pool);if(e>0)return e;const v=st.yol[yolKey(st,t,pool,yon,day,mn)];if(v)return v[0];
 const on=yolOn(st,t,pool,yon);let m=0;for(const k in st.yol)if(k.startsWith(on))m=Math.max(m,st.yol[k][0]);return m} // o saat henüz sorulmadıysa bilinen en uzun süre
const yolSure=(...a)=>{const n=hamYol(...a);return n>0?topla(n):0};
// Bütün olası programlar için gereken sorgular; gruplardan kimin geleceği belli olmadan da hazır olur
function yolGerek(st){const R=st.rules,out=new Map,ms=M.map(m=>match(st,m.id)),ek=(t,pool,yon,day,mn)=>{if(!otelOf(st,t)||!st.addr[pool]||ownOf(st,t)||elYol(st,t,pool)>0)return;const k=yolKey(st,t,pool,yon,day,mn);if(!out.has(k))koy(k,otelOf(st,t),pool,yon,day,mn/60|0)},koy=(k,h,pool,yon,day,sa)=>out.set(k,{k,otel:h,havuz:st.addr[pool],oid:st.yerler?.[otelKey(h)]?.id,hid:st.yerler?.['h'+pool]?.id,yon,day,sa});
 for(const t of CREWS.flatMap(t=>[t,...st.mgr[t].filter(p=>st.hotel[t+'.'+p.id]).map(p=>t+'.'+p.id)]))for(const m of ms){ek(t,m.pool,'g',m.day,mins(m.time)-R.pc-30);ek(t,m.pool,'d',m.day,mins(m.time)+R.md+R.ch)}
 for(const t of TEAMS){for(const m of ms){ek(t,m.pool,'g',m.day,mins(m.time)-R.pm-30);ek(t,m.pool,'d',m.day,mins(m.time)+R.md+R.ch)}
  for(const x of st.tr){ek(t,x.pool,'g',x.day,mins(x.time)-R.pt-30);ek(t,x.pool,'d',x.day,mins(x.time)+x.dur+R.ch)}}

 // Henüz programı olmayan otel ve havuz için de bir örnek süre, mesafe hemen görülsün
 for(const h of oteller(st))for(const i of havuzlar(st))if(st.addr[i]&&!(st.trv[otelKey(h)]?.[i]>0))for(const y of['g','d']){const on=yolOnH(st,h,i,y);if(![...out.keys()].some(k=>k.startsWith(on)))koy(on+'1.10',h,i,y,1,10)}
 return[...out.values()]}
// Transfer saatleri kendiliğinden hesaplanır: yolculuk süresi + havuzda olma + program + soyunma odası.
// Elle değiştirilen saat, programın saati değişince geçersiz olur ve yeniden hesaplanır.
const TK=['out','arr','back','home'];
// Elle saat: kalkış değişince varış da aynı kadar kayar. İkisi de elle girilip yol kısalırsa kisa işaretlenir.
function elle(x,e){const gec=(v,r)=>v<r-720?v+1440:v;x.man=true;for(const[a,b]of[['out','arr'],['back','home']]){const A=x[a],B=x[b];if(e[a]&&A!=null)x[a]=gec(mins(e[a]),A);if(e[b]&&B!=null)x[b]=gec(mins(e[b]),B);if(A==null||B==null)continue;
 if(e[a]&&!e[b])x[b]=B+x[a]-A;else if(e[b]&&!e[a]&&a=='out')x[a]=A+x[b]-B;if(x[b]-x[a]<B-A)x.kisa=true}}
// Hakem ve delege kendi ilk maçına göre alınır, kendi son maçından sonra döner
const kisiTx=(st,t,p)=>transfers(st,t,rows(st,t,null,p),p);
// O gün görevli herkes ve saatleri; tur: aynı saatte alınanlar birlikte
function servis(st,ts,day){const out=[];for(const t of ts){const ids=[...new Set(M.filter(m=>m.day==day).flatMap(m=>[...gorevli(st,m.id,t),...(CREW[t].gun?st.mgr[t].map(p=>p.id):[])]).filter(Boolean))].filter(p=>!ownOf(st,t+'.'+p));
 for(const p of ids){const rs=rows(st,t,null,p).filter(r=>r.day==day),tx=kisiTx(st,t,p),ilk=rs[0],son=rs.at(-1),a=tx[ilk.k]||{},b=tx[son.k]||{};out.push({t,p,otel:otelOf(st,t+'.'+p),ad:kisiAdi(st,t,p),rs,ilk,son,out:a.out,arr:a.arr,back:b.back,home:b.home,kisa:!!(a.kisa||b.kisa),man:[ilk,son].filter((r,i,x)=>tx[r.k]?.man&&x.indexOf(r)==i).map(r=>r.k)})}}
 return out.sort((a,b)=>mins(a.arr)-mins(b.arr)||mins(a.back)-mins(b.back)||a.ad.localeCompare(b.ad,'tr',{numeric:true}))}
function tur(xs,a,b){const m=new Map;for(const x of xs){const k=(x[a]||'')+'|'+(x[b]||'')+'|'+x.otel;m.set(k,[...(m.get(k)||[]),x])}return[...m.values()].sort((x,y)=>mins(x[0][a]||x[0][b])-mins(y[0][a]||y[0][b]))}
function transfers(st,team,rs=rows(st,team),p){
 const R=st.rules,out={},K=team+(p?'.'+p:'');if(ownOf(st,K))return out;
 if(CREW[team]){ // günün ilk maçından önce gelir, son maçından sonra döner
  const pc=R.pc??60;rs.forEach((r,i)=>{const x={},m=mins(r.time);let t;
   if(rs[i-1]?.day!=r.day){x.arr=m-pc;t=yolSure(st,K,r.pool,'g',r.day,x.arr-30);if(t>0)x.out=x.arr-t}
   if(rs[i+1]?.day!=r.day){x.back=mins(r.son||r.time)+R.md+R.ch;t=yolSure(st,K,r.pool,'d',r.day,x.back);if(t>0)x.home=x.back+t}
   const e=st.trf[r.k+':'+team+(p?'.'+p:'')];if(e&&e.at==atOf(r))elle(x,e);
   for(const f of TK)if(x[f]!=null)x[f]=hhmm(x[f]);if(x.arr||x.back)out[r.k]=x});
  return out}
 rs.forEach(r=>{const m=mins(r.time),arr=m-(r.tr?R.pt:R.pm),back=m+(r.tr?r.dur:R.md)+R.ch,x={arr,back},g=yolSure(st,K,r.pool,'g',r.day,arr-30),d=yolSure(st,K,r.pool,'d',r.day,back);if(g>0)x.out=arr-g;if(d>0)x.home=back+d;
  const e=st.trf[r.k+':'+team];if(e&&e.at==r.time)elle(x,e);out[r.k]=x});
 // Otele dönmeye vakit yoksa takım havuzda kalır
 rs.forEach((r,i)=>{const n=rs[i+1];if(!n||n.day!=r.day)return;const a=out[r.k],b=out[n.k];if(n.pool!=r.pool){if((a.home??a.back)>(b.out??b.arr))b.kisa=b.havuz2=true;return}
  if((a.home??a.back)>=(b.out??b.arr)){a.stay=true;delete a.back;delete a.home;delete b.out;delete b.arr}});
 for(const k in out)for(const f of TK)if(out[k][f]!=null)out[k][f]=hhmm(out[k][f]);
 return out}
const trfText=(x,l,live)=>x?TK.filter(k=>x[k]).map(k=>`${X(l,k)} ${x[k]}`).concat(x.stay?[X(l,'stay')]:[]).join(', ')+(live?'':` (${X(l,'draft')})`):'';
// Telefon: başında 0 olan yazım Türkiye numarası sayılır; geçersizse boş
function phone(s){let d=String(s||'').replace(/\D/g,'');const intl=/^\s*(\+|00)/.test(s||'');if(intl)d=d.replace(/^00/,'');else if(/^0?5\d{9}$/.test(d))d='90'+d.replace(/^0/,'');return/^[1-9]\d{9,14}$/.test(d)?d:''}
// Görevlilerin yerleri: her havuz ve her otel ayrı yer. '-': yeri belirlenmemiş
const otelKey=h=>'o'+iz(h),gorKey=(st,t,r,k)=>k=='out'||k=='home'?otelKey(otelOf(st,t)):havK(r.pool);
const gorYer=st=>[...havuzlar(st).map(i=>[havK(i),poolName(st,i)]),...oteller(st).map(h=>[otelKey(h),h])];
// Eski kayıtta tek kişi olan yerler listeye çevrilir
const YONS={ONAY:'onay',YON:'yon'},yonK=k=>YONS[k.split('.')[0]];
function cokla(s){const li=x=>Array.isArray(x)?x:x&&(x.name||x.tel)?[{id:'1',...x}]:[];for(const k of['onay','yon','adm'])if(k in s)s[k]=li(s[k]);for(const k in s.gor||{})s.gor[k]=li(s.gor[k]);if(HTABAN==1&&!s.pools?.[1]&&s.gor?.ant){const h=s.gor.hav??=[];for(const p of s.gor.ant)if(!h.some(q=>q.tel==p.tel&&q.name==p.name))h.push({...p,id:'a'+p.id});delete s.gor.ant}
 if(s.trv&&s.hotel)for(const t of ALL)if(s.trv[t]&&s.hotel[t]){const h=s.trv[otelKey(s.hotel[t])]??=[];s.trv[t].forEach((n,i)=>{if(n>0)h[i]=Math.max(h[i]||0,n)});delete s.trv[t]}
 for(const k in YONS)if(s.kod?.[k]){s.kod[k+'.1']=s.kod[k];delete s.kod[k]}return s}
// Eski sürümü açık kalan bir sayfa ek transfer listelerini nesneye çevirebilir: her okumada listeye döner
const doldur=s=>{const f=fresh(s);cokla(s);for(const k of TRK)if(!Array.isArray(s[k]))s[k]=Object.values(s[k]||{});return{...f,...s,acil:{...f.acil,...s.acil},rules:{...f.rules,...s.rules},mgr:{...f.mgr,...s.mgr}}};
// Mesaj ve özet gönderildi sayılır (yönetim ekranı ve otomatik gönderici)
const gitti=(s,m,now)=>{m.sent=true;m.sentAt=now;m.kim=kime(s,m).map(p=>p.id);m.text={[m.l]:m.text[m.l]};s.msgAt[m.p?m.t+'.'+m.p:m.t]=now;s.msgs=s.msgs.filter((x,i)=>!x.sent||i<150)};
const ozGitti=(s,o,now)=>{o.sent=true;o.sentAt=now;o.to={}};
const gorAdi=(st,k)=>(st.gor[k]||[]).map(p=>p.name).filter(Boolean).join(', ')||st.gorAd[k]||'';
const staff=(st,t)=>[['gO',st.gor[otelKey(otelOf(st,t))]],...havuzlar(st).filter(i=>!CREW[t.split('.')[0]]||M.some(m=>match(st,m.id).pool==i)).map(i=>[i,st.gor[havK(i)]]),...(MIH?[['drv',st.drv[t.split('.')[0]]]]:[]),['adm',st.adm]].flatMap(([k,p])=>Array.isArray(p)?p.map(x=>[k,x]):[[k,p]]).filter(([,p])=>p&&(p.name||phone(p.tel))).map(([k,p])=>({k,name:p.name||'',gorev:p.gorev||'',tel:phone(p.tel)}));
const saatler=r=>r.time+'–'+hhmm(mins(r.time)+r.dur);
const positions=(st,t,as)=>[...(table(st,groupOf(t),as)?.pos[t]||[])].sort();
// Takım bütün grup maçlarını oynadıysa ve sırası kesinse 1-4
function groupFinish(st,t){if(!M.some(m=>T.groups[m.g]&&m.s.includes(t))||M.some(m=>T.groups[m.g]&&m.s.includes(t)&&!st.res[m.id]))return null;const p=positions(st,t);return p.length==1?p[0]:null}
// Takımın bütün maçları bitince ve sırası kesinse; gruptaki diğer maç beklenmez
function finalPlace(st,team){for(const g in T.second){const t=table(st,g);if(t?.pos[team]&&t.pos[team].size==1&&!M.some(m=>m.g==g&&!st.res[m.id]&&m.s.some(x=>sure(st,x)==team)))return T.second[g].from-1+[...t.pos[team]][0]}return null}
// Finallerin ev sahibi (ör. 'GRE'). Boşken kimin gittiği hiçbir yerde yazılmaz, yalnız turnuva sıralaması gider
const EVSAHIBI='';
function goesFinal(st,team){if(!EVSAHIBI)return null;const p=finalPlace(st,team);if(!p)return null;if(team==EVSAHIBI||p<=5)return true;if(p>6)return false;const g=finalPlace(st,EVSAHIBI)||0,k=groupFinish(st,EVSAHIBI);return g?g<=5:k&&k<=2?true:null}

// İki takımı da kesinse maçın adı, değilse boş
const pairName=(st,r,l)=>r.s.every(x=>sure(st,x))?r.s.map(x=>teamName(sure(st,x),l)).join(' – '):'';
const title=(k,l=AL)=>X(l,k=='opp'?'oppT':k);
// Maçın Microplus istatistik sayfası (World Aquatics'in resmî sonuç sayfası). İki takım da belli değilse boş
const mikro=(st,m)=>{const q=T.mikro,s=m.s.map(r=>sure(st,r));return q&&!m.ek&&q.g[m.g]&&s.every(Boolean)?`${q.url}${q.g[m.g]}/${s.join('/')}/${q.son}`:''};
// --- Ek transferler: antrenman ve maça bağlı olmayan her yolculuk (havalimanı, tören, erken veya geç dönüş). trT: takım, trC: hakem ve delege, trD: diğerleri (yalnızca yönetim görür)
// kim: takım (ITA), grup (REF), kişi (REF.p1) ya da boş; boşsa ad yazılır
const TRK=['trT','trC','trD'],trYer=kim=>!kim?'trD':CREW[kim.split('.')[0]]?'trC':'trT',trSira=(a,b)=>a.day-b.day||mins(a.time)-mins(b.time)||a.id-b.id;
const ekler=st=>TRK.flatMap(k=>st[k]||[]).sort(trSira);
const ekOf=(st,t,p)=>(st[trYer(t)]||[]).filter(x=>x.kim==t||(p?x.kim==t+'.'+p:x.kim.startsWith(t+'.'))).sort(trSira);
const ekYol=x=>[x.nere,x.nereye].filter(Boolean).join(' → '),ekGelecek=(x,now)=>startOf(x.day,x.time)>now;
// --- Mesajlar: kısa. Yalnızca bir sonraki maça kadar olan günler, antrenman ve maç saati, otelden kalkış. Ayrıntı sayfada.
const alicilar=st=>[...TEAMS.map(t=>({t,p:''})),...CREWS.flatMap(t=>st.mgr[t].map(p=>({t,p:p.id})))];
const ayni=(m,a)=>m.t==a.t&&(m.p||'')==a.p,anh=a=>a.t+(a.p?'.'+a.p:'');
const kime=(st,m)=>m.p?st.mgr[m.t].filter(p=>p.id==m.p):st.mgr[m.t];
const gunYazi=(r,l)=>l=='tr'?`${r.time} ilk maç, ${r.son} son maç`:`${r.time} first match, ${r.son} last match`;
function progText(st,a,days,l,ham){const rs=rows(st,a.t,null,a.p),tx=a.p?kisiTx(st,a.t,a.p):transfers(st,a.t,rs);
 const es=ekOf(st,a.t,a.p);
 return days.map(d=>{const x=[...rs,...es].filter(r=>r.day==d).sort((p,q)=>mins(p.time)-mins(q.time));return dayName(d,l)+'\n'+(x.map(r=>r.kim?`${r.time} ${X(l,'trf')}: ${ekYol(r)}${r.not?`\n   ${r.not}`:''}`:`${r.tr?saatler(r)+' '+X(l,'train')+(r.ok?'':` (${X(l,'draft')})`):r.gun?gunYazi(r,l):r.time+' '+(r.crew?pairName(st,r,l)||X(l,'tbd'):`${X(l,'opp')}: ${oppName(st,r.opp,l)}`)}, ${ham?'#'+r.pool:poolName(st,r.pool,l)}${['out','back'].filter(k=>tx[r.k]?.[k]).map(k=>`\n   ${X(l,k)} ${tx[r.k][k]}`).join('')}${tx[r.k]?.stay?`\n   ${X(l,'stay')}`:''}`).join('\n')||X(l,'nog'))}).join('\n\n')}
const sonYazi=(st,t,l)=>{const q=goesFinal(st,t);return`${X(l,'place')}: ${finalPlace(st,t)}${q==null?'':'\n'+X(l,q?'yes':'no')}`};
function msgText(st,m,link,l){const f=m.kind=='new'&&!m.p&&m.days.some(d=>!M.some(x=>x.day==d))&&groupFinish(st,m.t);
 return`*${m.p?kisiAdi(st,m.t,m.p):teamName(m.t,l)}: ${title(m.kind,l)}*\n${f&&X(l,'fin')[f-1]?X(l,'fin')[f-1]+'\n':''}\n${m.kind=='son'?sonYazi(st,m.t,l):progText(st,m,m.days,l)}\n\n${X(l,'live')}: ${link}`}
const langs=t=>[...new Set([OWN[t],'en','tr'])];
const write=(st,m,link)=>m.text=Object.fromEntries(langs(m.t).map(l=>[l,msgText(st,m,link(m.t),l)]));
// Bir günün mesajdaki içeriğinin izi: gönderilenle karşılaştırılır, değişmediyse yeni mesaj çıkmaz
const imza=(st,a,d)=>iz(progText(st,a,[d],'en',true)),IZV=2;
// Gönderilmiş günlerin izini bugünkü programla eşitler; sec: yalnızca bu günler
function tazele(st,a,sec=()=>true){const bek=st.msgs.filter(m=>!m.sent&&ayni(m,a)).flatMap(m=>m.days);for(const s of[...st.msgs.filter(m=>m.sent&&ayni(m,a)).map(m=>m.sig),st.bil[anh(a)]])for(const d in s||{})if(!bek.includes(+d)&&sec(+d))s[d]=imza(st,a,d)}
// Sıradaki kesin günler: oynanan son maçtan sonra, bir sonraki maça kadar. Rakibi belli olmayan gün beklenir. bas: bundan önceki günler geçmiş sayılır
function pencere(st,a,now=0){const rs=rows(st,a.t,null,a.p),ms=rs.filter(r=>r.id||r.gun),n=ms.find(r=>!rBitti(st,r)),es=ekOf(st,a.t,a.p).filter(x=>ekGelecek(x,now)).map(x=>x.day),tek=l=>[...new Set(l)].sort((x,y)=>x-y);
 if(CREW[a.t]){const acik=M.find(m=>!st.res[m.id]);return{bas:!acik?99:Object.keys(st.res).length?acik.day:-60,d:tek([...es.filter(d=>!acik||d<=(n||acik).day&&!ms.some(r=>r.day==d&&!rBitti(st,r))),...(n&&rs.filter(r=>r.day==n.day).every(r=>r.gun||r.s.every(x=>sure(st,x)))?[n.day]:[])])}}
 if(!n){const bitti=ms.length&&ms.some(r=>T.second[r.g]),son=Math.max(...ms.map(r=>r.day)),an=rs.filter(r=>r.tr&&r.day>son&&startOf(r.day,r.time)>now).map(r=>r.day); // turnuvadan sonraki antrenman da haber verilir
  return{bas:bitti?son+1:99,d:bitti?tek([...es,...an]):[],bitti}}
 const bas=Math.max(-60,...ms.filter(r=>st.res[r.id]&&r.day<n.day).map(r=>r.day))+1,d=[];
 for(let g=Math.max(bas,Math.min(ilkGun(st),...es));g<=n.day;g++){const x=rs.filter(r=>r.day==g);if(x.some(r=>r.id&&!sure(st,r.opp)))break;if(x.length||es.includes(g))d.push(g)}
 return{bas,d:tek([...d,...es.filter(g=>g<bas)])}}
// Kesinleşen her programın mesajını o an hazırlar; bekleyen mesaj varsa günceller, gereksiz kaldıysa kaldırır. ek: pencerenin dışındaki günlerde yapılan elle değişiklikler
function hazirla(st,{now=0,link=t=>t,ek={},skip=[]}={}){const out=[];if(!st.live)return out;
 st.msgs=st.msgs.filter(m=>m.sent||!CREW[m.t]||m.p&&kime(st,m).length);
 for(const a of alicilar(st)){const b=st.bekle[anh(a)];if(b!=null){if(M.some(m=>m.day==b&&!st.res[m.id]))continue;delete st.bekle[anh(a)]}
  const w=pencere(st,a,now),es=ekOf(st,a.t,a.p),rs=rows(st,a.t,null,a.p),E=ek[anh(a)]||{},acik=d=>d>=w.bas||E[d]=='trf'||es.some(x=>x.day==d&&ekGelecek(x,now)),yalin=d=>!rs.some(r=>r.day==d),gitmis=st.msgs.filter(m=>m.sent&&ayni(m,a)),old=st.msgs.find(m=>!m.sent&&ayni(m,a));
  const im={},iz_=d=>im[d]??=imza(st,a,d);const bil=st.bil[anh(a)];if(skip.includes(a.t)){gitmis.forEach(m=>{for(const d in m.sig||{})if(acik(+d))m.sig[d]=iz_(d)});for(const d in bil||{})if(acik(+d))bil[d]=iz_(d)}
  const du={};gitmis.forEach(m=>{for(const d in m.sig||{})du[d]??=m.sig[d]});for(const d in bil||{})du[d]??=bil[d];
  const need=[...new Set([...w.d,...Object.keys(du).map(Number).filter(acik)])].filter(d=>du[d]!=iz_(d)),deg=need.filter(d=>d in du);
  const dis=[...new Set([...Object.keys(E).map(Number),...(old?.ek||[])])].filter(d=>acik(d)&&!w.d.includes(d)&&!(d in du));
  const days=[...new Set([...need,...dis])].sort((x,y)=>x-y);let m=null;
  if(days.length){const v=Object.values(E),kind=days.every(d=>yalin(d)&&(E[d]=='trf'||es.some(x=>x.day==d)))?'trf':!deg.length&&!dis.length?'new':v.length?(v.every(k=>k==v[0])?v[0]:'chg'):old&&old.kind!='son'&&old.kind!='new'?old.kind:'chg';
   m={t:a.t,...(a.p&&{p:a.p}),kind,days,ek:dis,sig:Object.fromEntries([...need,...dis.filter(yalin)].map(d=>[d,iz_(d)]))}}
  else if(w.bitti&&!a.p&&finalPlace(st,a.t)&&(!EVSAHIBI||goesFinal(st,a.t)!=null)){const yer=finalPlace(st,a.t)+'/'+goesFinal(st,a.t);if(gitmis.find(x=>x.kind=='son')?.yer!=yer)m={t:a.t,kind:'son',days:[],yer}}
  if(!m){if(old)st.msgs=st.msgs.filter(x=>x!=old);continue}
  write(st,m,link);
  if(old&&old.kind==m.kind&&JSON.stringify(old.text)==JSON.stringify(m.text)){old.sig=m.sig;continue}
  Object.assign(m,{n:++st.n,at:now,sent:false,to:{},l:old&&m.text[old.l]?old.l:OWN[a.t]});st.msgs=st.msgs.filter(x=>x!=old);st.msgs.unshift(m);out.push(m)}
 ozetle(st,now);sevkle(st,now);return out}
// Tek onay: bütün saatler resmileşir, herkesin ilk günü hazırlanır
function approve(st,{now=0,link=t=>t}={}){st.live=true;st.izv=IZV;st.tr.forEach(x=>x.ok=true);st.v++;st.at=now;st.msgs=st.msgs.filter(m=>m.sent);return hazirla(st,{now,link})}
// İlk skor onay yerine geçerse: o günün programını herkes zaten biliyor, yalnızca maçı biten yeni mesaj alır. O gün görevi olmayan gün sonunu bekler.
function ilkOnay(st,opt={}){approve(st,opt);st.msgs=st.msgs.filter(m=>m.sent);const g=M.find(m=>!st.res[m.id]).day;
 for(const a of alicilar(st)){const d=pencere(st,a).d.filter(d=>d<=g);if(d.length)st.bil[anh(a)]=Object.fromEntries(d.map(d=>[d,imza(st,a,d)]));else st.bekle[anh(a)]=g}}
// --- Gün sonu özeti: günün skorları ve o akşamki puan durumu, herkese aynı metin ---
const oGun=(st,d)=>({...st,res:Object.fromEntries(Object.entries(st.res).filter(([i])=>macNo(i)?.day<=d))});
function ozetText(st0,d,l,{url='',fix}={}){const st=oGun(st0,d),ms=M.filter(m=>m.day==d&&st.res[m.id]).map(m=>match(st,m.id)).sort((a,b)=>mins(a.time)-mins(b.time)),ad=x=>teamName(sure(st,x),l);
 return`*${X(l,'cup')}*\n*${X(l,'res')}: ${dayName(d,l)}*${fix?`\n${X(l,'fix')}`:''}\n\n${ms.map(m=>{const r=st.res[m.id],[a,b]=m.s.map(ad);return`${a} ${r.h} – ${r.a} ${b}${r.h==r.a?`\n   ${penYazi(r,a,b,l)}`:''}`}).join('\n')}\n\n${[...new Set(ms.map(m=>m.g))].sort().filter(g=>table(st,g)).map(g=>{const t=table(st,g);let n=T.second[g]?.from||1;
  return`*${gName(g,l)}*\n${t.tiers.map(x=>{const y=x.map(k=>{let p=0,a=0;t.games.forEach(q=>{const i=q.t.indexOf(k);if(i>=0){p+=q.p[i];a+=q.g[i]-q.g[1-i]}});return`${n}. ${teamName(k,l)}: ${p} ${X(l,'pts')} (${a>0?'+':''}${a})`});n+=x.length;return y.join('\n')}).join('\n')}`}).join('\n\n')}${url?`\n\n${X(l,'live')}: ${url}`:''}`}
// Günün son skoruyla hazırlanır; sonradan skor düzelirse yenilenir, gönderildiyse düzeltme olarak çıkar. Kura bekleniyorsa sıra belli olunca hazırlanır.
function ozetle(st,now){const gun=[...new Set(M.map(m=>m.day))].filter(d=>M.every(m=>m.day!=d||st.res[m.id])),son=gun.at(-1);
 for(const d of gun){const v=st.ozet.find(o=>o.d==d);if(!v&&d!=son)continue;const q=oGun(st,d);if([...Object.keys(T.groups),...Object.keys(T.second)].some(g=>needLot(q,g).length))continue;const z=iz(ozetText(st,d,'en'));
  if(!v||v.iz!=z&&v.sent)st.ozet.unshift({n:++st.n,d,iz:z,at:now,sent:false,to:{},...(v&&{fix:true})});else if(v.iz!=z)Object.assign(v,{iz:z,at:now})}}
const YROL=()=>({onay:L('Onaylayan','Approver'),yon:L('Yönetici','Admin'),adm:L('Transfer sorumlusu','Head of transfers')});
// Özeti alacak herkes: takım yetkilileri, hakemler, delegeler, WA yetkilileri, yönetim ve görevliler; aynı numara bir kez
function ozetKisi(st){const out=[],tel=new Set,ek=(id,p,rol,l)=>{const n=phone(p?.tel);if(!n||tel.has(n))return;tel.add(n);out.push({id,name:p.name||rol,rol,tel:p.tel,l})};
 for(const t of TEAMS)for(const p of st.mgr[t])ek(t+'.'+p.id,p,teamName(t),OWN[t]);for(const t of CREWS)for(const p of st.mgr[t])ek(t+'.'+p.id,p,teamName(t),'en');
 for(const k in YROL())for(const p of st[k])ek(k+'.'+p.id,p,YROL()[k],'tr');
 for(const[k,ad]of[...gorYer(st),['-',L('Görevli','Staff')]])for(const p of st.gor[k]||[])ek('gor.'+k+'.'+p.id,p,ad,'tr');for(const t of MIH?ALL:[])ek('drv.'+t,st.drv[t],teamName(t)+L(' mihmandarı',' liaison'),'tr');return out}
// --- Transfer ekibi: transfer sorumlusu bütün araçları, görevli yalnızca kendi otelini ya da havuzunu, mihmandar yalnızca kendi takımını alır ---
// Bir takımın (hakemin, delegenin) günü kesinleşince, kendi mesajıyla aynı anda, onu taşıyacak ve karşılayacak herkese yazılır.
// Daha önceki günlerde yazılmışsa bir gün önce 18:00'de o günün tam listesi hatırlatma olarak bir kez daha çıkar. 23:00'te belli olmayan da yazılır.
// Kayıt bil içinde durur: yalnızca yönetimin gördüğü yerdir ve eski sürümü açık kalan sayfa onu olduğu gibi korur. m: mesajlar, b: kişiye son bildirilenler (g: saatler, s: sorumluya yazılan kişiler, t: ilk yazılma anı, p: hatırlatması çıkan günler)
// Araç da görevli de alım saatinden ARAC dakika önce orada olur. Varışta yola eklenen pay düşülür: araç hiç gecikmezse o saatte gelir. 5 dakikaya aşağı yuvarlanır
const ARAC=10,once=(t,n)=>hhmm(Math.floor((mins(t)-n)/5)*5);
function hazirT(st,d,k,v,g={}){const[r,u,f]=k.split('/'),[t,,h]=v.split('|');if(f!='arr'&&f!='home')return hhmm(mins(t)-ARAC);
 const pool=havuzlar(st).find(i=>havK(i)==h),back=g[`${r}/${u}/back`]?.split('|')[0],n=pool==null?0:hamYol(st,u,pool,f=='arr'?'g':'d',d,f=='arr'?mins(t)-30:mins(back||t));return once(t,n>0?topla(n)-n:15)}
const SV='*sevk',sevkM=st=>st.bil?.[SV]?.m||[];
function sevkKisi(st){const out=[],tel=new Set,ek=(id,p,rol,yer)=>{const n=phone(p?.tel);if(!n||tel.has(n))return;if(yer=='*')tel.add(n);out.push({id,name:p.name||rol,rol,tel:p.tel,yer})};
 for(const p of st.adm)ek('adm.'+p.id,p,L('Transfer sorumlusu','Head of transfers'),'*');
 for(const[k,ad]of gorYer(st))for(const p of st.gor[k]||[])ek(`gor.${k}.${p.id}`,p,ad,k);
 for(const t of MIH?ALL:[])ek('drv.'+t,st.drv[t],teamName(t)+L(' mihmandarı',' liaison'),'='+t);return out}
// Her yolculuk: anahtar "program/kim/saat türü", değer "saat|otel|havuz|yazı". Ek transferde otel kişinin oteli, havuz adı geçen öteki yerlerdir
function hareket(st){const h={},duz=x=>String(x||'').replace(/[|\n]/g,' '),yer=gorYer(st),koy=(d,k,...v)=>(h[d]??={})[k]=v.join('|');
 const isle=(u,rs,tx)=>{const o=otelOf(st,u)&&otelKey(otelOf(st,u));for(const r of rs)for(const f of TK)if(tx[r.k]?.[f])koy(r.day,`${r.k}/${u}/${f}`,tx[r.k][f],o,havK(r.pool),'')};
 for(const t of TEAMS){const rs=rows(st,t);isle(t,rs,transfers(st,t,rs))}
 for(const t of CREWS)for(const p of st.mgr[t])isle(t+'.'+p.id,rows(st,t,null,p.id),kisiTx(st,t,p.id));
 for(const x of ekler(st))koy(x.day,`E${x.id}/${x.kim||''}/ek`,x.time,x.kim&&otelOf(st,x.kim)?otelKey(otelOf(st,x.kim)):'',x.kim?yer.filter(([,ad])=>ad==x.nere||ad==x.nereye).map(([k])=>k).join():'',duz((x.kim?'':(x.ad||'')+': ')+ekYol(x)+(x.not?` (${x.not})`:'')));
 return h}
const sevkBak=(yer,k,v)=>{if(yer=='*')return true;const[,u,f]=k.split('/'),[,o,h]=v.split('|');if(yer[0]=='=')return u==yer.slice(1)||u.startsWith(yer.slice(1)+'.');
 return f=='ek'?o==yer||h.split(',').includes(yer):f=='out'||f=='home'?o==yer:h==yer};
const sevkAd=(st,u)=>{const[t,p]=u.split('.');return p?`${kisiAdi(st,t,p)||'?'} (${CREW[t].tek[0]})`:!t?'':teamName(t,'tr')};
const sevkIs=(st,k)=>{if(k[0]=='E')return'';if(k[0]=='G')return'günün maçları';const id=+k.slice(1),x=k[0]=='M'?match(st,id):st.tr.find(x=>x.id==id);return(k[0]=='M'?'maç':'antrenman')+(x?' '+x.time:'')};
const sevkGun=d=>dayName(d,'tr'),SF={out:'otelden çıkış',arr:'havuza varış',back:'havuzdan çıkış',home:'otele varış',ek:'transfer'};
// Günün tam listesi: aynı saatte aynı yere gidenler tek satırda
function sevkListe(st,yer,g,d){const m=new Map,oad=k=>oteller(st).find(h=>otelKey(h)==k)||'Otel',had=k=>gorYer(st).find(x=>x[0]==k)?.[1]||'Havuz',genis=yer=='*'||yer[0]=='=';
 for(const k in g){const[r,u,f]=k.split('/'),[t,o,h,y]=g[k].split('|');let s;
  if(f=='ek')s=y;else if(genis){if(f=='arr'&&g[`${r}/${u}/out`]||f=='home'&&g[`${r}/${u}/back`])continue;s=f=='arr'?`${had(h)}, varış`:f=='out'?`${oad(o)} → ${had(h)}`:`${had(h)} → ${o?oad(o):'otel'}`}
  else s={out:'çıkış',home:'dönüş',arr:'geliş',back:'ayrılış'}[f];
  const is=f=='ek'?'':sevkIs(st,r),hz=yer=='*'?(f=='arr'?'':`araç en geç ${hazirT(st,d,k,g[k],g)} orada`):`en geç ${hazirT(st,d,k,g[k],g)} hazır olun`,z=[t,s,is,hz].join('|');m.set(z,[...(m.get(z)||[]),sevkAd(st,u)].filter(Boolean))}
 return[...m].map(([z,us])=>{const[t,s,is,hz]=z.split('|');return{t,y:`${t} ${s}${us.length?': '+us.join(', '):''}${is?` · ${is}`:''}${hz?` · ${hz}`:''}`}}).sort((a,b)=>mins(a.t)-mins(b.t)||a.y.localeCompare(b.y,'tr')).map(x=>x.y)}
// İki liste arasındaki fark. Oynanmış maçın ve geçmiş saatin farkı yazılmaz
function sevkFark(st,yer,d,A,B,now){const gec=(k,v)=>k[0]=='M'&&st.res[k.slice(1).split('/')[0]]||k[0]=='G'&&rBitti(st,{gun:true,day:d})||startOf(d,v.split('|')[0])<now,R=new Map;
 for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k],b=B[k];if(a==b||(b==null?gec(k,a):gec(k,b)&&(a==null||gec(k,a))))continue;const[r,u,f]=k.split('/');(R.get(r+'/'+u)||R.set(r+'/'+u,{}).get(r+'/'+u))[f]=[a,b]}
 const out=new Map;for(const[ru,x]of R){const[r,u]=ru.split('/'),fs=[...TK,'ek'].filter(f=>x[f]&&!((yer=='*'||yer[0]=='=')&&(f=='arr'&&x.out||f=='home'&&x.back))),yeni=fs.every(f=>x[f][0]==null),yok=fs.every(f=>x[f][1]==null);
  const s=fs.map(f=>{const[a,b]=x[f].map(v=>v?.split('|')),y=f=='ek'?(b||a)[3]:SF[f];if(!a||!b)return f=='ek'?`${(b||a)[0]} ${y}`:`${y} ${(b||a)[0]}`+(yeni||yok?'':b?' (yeni)':' (iptal)');
   return f=='ek'?`${a[0]==b[0]?b[0]:a[0]+' yerine '+b[0]} ${y}`:a[0]==b[0]?`${y} ${b[0]}, yeri değişti: ${gorYer(st).find(z=>z[0]==b[f=='out'||f=='home'?1:2])?.[1]||'?'}`:`${y} ${a[0]} yerine ${b[0]}`}).join(', ')
   +(ts=>ts.length?yer=='*'?` · araç en geç ${ts.join(', ')} orada`:` · en geç ${ts.join(', ')} hazır olun`:'')([...new Set(fs.filter(f=>x[f][1]&&x[f][0]?.split('|')[0]!=x[f][1].split('|')[0]&&!(yer=='*'&&f=='arr')).map(f=>hazirT(st,d,`${ru}/${f}`,x[f][1],B)))]);
  const is=sevkIs(st,r),z=`${yeni?'Yeni':yok?'İptal':'Değişti'}|${is?', '+is:''}: ${s}`;out.set(z,[...(out.get(z)||[]),sevkAd(st,u)].filter(Boolean))}
 return[...out].map(([z,us])=>{const i=z.indexOf('|');return z.slice(0,i)+': '+(us.join(', ')+z.slice(i+1)).replace(/^[:,] /,'')})}
// Kimin hangi günü kesin: kendi mesajı da aynı günler için hazırlanır. Grup adına eklenen transfer, gruptan biri belliyse bellidir
function sevkKesin(st,now){const w={};for(const a of alicilar(st)){const d=pencere(st,a,now).d;(w[anh(a)]??=new Set);for(const k of[anh(a),a.t])for(const x of d)(w[k]??=new Set).add(x)}
 return(d,u)=>now>=startOf(d-1,'23:00')||(u?!!w[u]?.has(d):now>=startOf(d-1,'18:00'))}
const sevkBitti=(st,d,now)=>now>=startOf(d+1,'04:00')||M.some(m=>m.day>d&&st.res[m.id]);
function sevkle(st,now){if(now)davle(st,now);if(!st.live||!now)return;const ks=sevkKisi(st),S=st.bil[SV];if(!ks.length&&!S)return;
 const{m:ms,b}=st.bil[SV]=S||{m:[],b:{}},H=hareket(st),kesin=sevkKesin(st,now),var_=new Set(ks.map(k=>k.id)),kim=k=>k.split('/')[1],sec=(g,f)=>Object.fromEntries(Object.entries(g||{}).filter(([a,v])=>f(kim(a),v,a)));
 for(const k in b)if(!var_.has(k))delete b[k];st.bil[SV].m=ms.filter(x=>x.sent||var_.has(x.k));
 for(const k of ks){const hep=k.yer=='*',ilk=!b[k.id],B=b[k.id]??={g:{},p:[],s:{},t:{}};
  if(!B.t){B.t={};B.s={};for(const d of B.p)if(hep)B.s[d]=[...new Set(Object.keys(B.g[d]||{}).map(kim))]} // v37 ve öncesinin kaydı
  for(const z of['g','s','t'])for(const d in B[z])if(sevkBitti(st,+d,now))delete B[z][d];B.p=B.p.filter(d=>!sevkBitti(st,d,now));
  const days=[...new Set([...Object.keys(H),...Object.keys(B.g)].map(Number))].filter(d=>!sevkBitti(st,d,now)).sort((x,y)=>x-y),sn={},ss={},ps=[],y=[],yeniler=new Set;let fark=0,tam=0;
  for(const d of days){const ben=sec(H[d],(u,v,a)=>sevkBak(k.yer,a,v));if(hep&&ilk)B.g[d]=ben;
   const bilen=new Set(hep?B.s[d]||[]:Object.keys(B.g[d]||{}).map(kim)),g=hep?ben:sec(ben,u=>bilen.has(u)||kesin(d,u)),yeni=u=>!bilen.has(u)&&kesin(d,u),kalan=(u,v)=>startOf(d,v.split('|')[0])>now;
   const aksam=now>=startOf(d-1,'18:00')&&!B.p.includes(d)&&B.t[d]<startOf(d-1,'00:00'),l=sevkListe(st,k.yer,sec(g,(u,v)=>(yeni(u)||aksam&&bilen.has(u))&&kalan(u,v)),d),
    f=sevkFark(st,k.yer,d,sec(B.g[d],u=>!yeni(u)),sec(g,u=>!yeni(u)),now);
   if(aksam&&l.length){ps.push(d);tam=1}if(!l.length&&!f.length)continue;
   if(l.length)for(const a in g)if(yeni(kim(a)))yeniler.add(kim(a));if(f.length)fark=1;
   sn[d]=g;if(l.length)ss[d]=[...new Set(Object.keys(g).map(kim).filter(yeni))];y.push(sevkGun(d),...f,...l,'')}
  const old=sevkM(st).find(x=>!x.sent&&x.k==k.id);if(!y.length){if(old)st.bil[SV].m=sevkM(st).filter(x=>x!=old);continue}
  const yn=hep?'':k.yer[0]=='='?teamName(k.yer.slice(1),'tr'):gorYer(st).find(z=>z[0]==k.yer)?.[1]||'',ad=[...yeniler].filter(Boolean),li=ad.length||tam,bas=(fark?li?'Transfer listesi ve değişiklik':'Transfer değişikliği':'Transfer listesi')+(yn?': '+yn:'')+(!tam&&ad.length&&ad.length<=2&&k.yer[0]!='='?', '+ad.map(u=>sevkAd(st,u)).join(', '):''),text=y.slice(0,-1).join('\n');
  if(old&&old.text==text&&old.bas==bas){Object.assign(old,{sn,ss,ps});continue}
  st.bil[SV].m=[{n:++st.n,k:k.id,at:now,sent:false,bas,text,sn,ss,ps},...sevkM(st).filter(x=>x!=old)]}}
function sevkGitti(st,m,now){const B=st.bil[SV].b[m.k];if(B){for(const d in m.sn)B.g[d]=m.sn[d];for(const d in m.ss||{}){if(m.k.startsWith('adm.'))(B.s??={})[d]=[...new Set([...(B.s[d]||[]),...m.ss[d]])];(B.t??={})[d]??=now}B.p=[...new Set([...B.p,...m.ps])]}m.sent=true;m.sentAt=now;delete m.sn;delete m.ss;delete m.ps;let i=0;st.bil[SV].m=sevkM(st).filter(x=>!x.sent||i++<60)}
// --- Toplantı davetleri: davetli kişiye toplantı eklenince, değişince ve silinince yazılır. Takım ve hakemler İngilizce, organizasyon Türkçe alır. Kayıt yine yalnızca yönetimde
const TOP='*top',DAV='*dav',toplantilar=s=>s.bil?.[TOP]||[],davM=st=>st.bil?.[DAV]?.m||[];
const TOPAD=[['Teknik toplantı','Technical meeting'],['Hakem toplantısı','Referees’ meeting'],['Antrenör toplantısı','Coaches’ meeting'],['Karşılama yemeği','Welcome dinner']],topAd=(ad,l)=>{const a=TOPAD.find(a=>a.includes(ad));return a?a[l=='tr'?0:1]:ad};
// Aynı numara birden çok grupta olabilir: davetleri birleşir, tek mesaj alır
function davKisi(st){const m=new Map,ek=(id,p,rol,l,...gr)=>{const n=phone(p?.tel);if(!n)return;const x=m.get(n)||{id,name:p.name||rol,rol,tel:p.tel,l,gr:[]};x.gr.push(...gr);m.set(n,x)};
 for(const t of TEAMS)for(const p of st.mgr[t])ek(t+'.'+p.id,p,teamName(t),'en',t,'TAKIM');for(const t of CREWS)for(const p of st.mgr[t])ek(t+'.'+p.id,p,teamName(t),'en',t,t+'.'+p.id);
 for(const k of['onay','yon'])for(const p of st[k])ek(k+'.'+p.id,p,YROL()[k],'tr','YONET');for(const p of st.adm)ek('adm.'+p.id,p,YROL().adm,'tr','GOR');
 for(const k in st.gor)for(const p of st.gor[k]||[])ek('gor.'+k+'.'+p.id,p,L('Görevli','Staff'),'tr','GOR');for(const t of MIH?ALL:[])ek('drv.'+t,st.drv[t],teamName(t)+L(' mihmandarı',' liaison'),'tr','GOR');return[...m.values()]}
const davDeger=x=>[x.day,x.time,x.dur,x.yer||'',x.ad,x.not||''].map(v=>String(v).replace(/[|\n]/g,' ')).join('|');
function davle(st,now){const S=st.bil[DAV];if(!S&&!toplantilar(st).length)return;const ks=davKisi(st),B=(st.bil[DAV]=S||{m:[],b:{}}).b,var_=new Map(ks.map(k=>[k.id,k])),ileri=v=>{const[d,t]=v.split('|');return startOf(+d,t)>now};
 for(const k in B)if(!var_.has(k))delete B[k];st.bil[DAV].m=davM(st).filter(x=>x.sent||var_.has(x.k));
 for(const k of ks){const b=B[k.id]||{},tr=k.l=='tr',s={},y=[];for(const x of toplantilar(st))if(x.kim.some(g=>k.gr.includes(g)))s[x.id]=davDeger(x);let yeni=0;
  for(const id of[...new Set([...Object.keys(b),...Object.keys(s)])].sort((p,q)=>(a=>a[0]-a[2]||mins(a[1])-mins(a[3]))([...(s[p]||b[p]).split('|').slice(0,2),...(s[q]||b[q]).split('|').slice(0,2)]))){const a=b[id],c=s[id];if(a==c||!(c&&ileri(c)||a&&ileri(a)))continue;
   const yaz=v=>{const[d,t,u,yer,ad,nt]=v.split('|');return[`${dayName(+d,k.l)}, ${t}`,topAd(ad,k.l)+`, ${u} ${X(k.l,'min')}`,yer,nt].filter(Boolean)};
   if(!a)yeni=1;y.push((a&&c?tr?'Değişti: ':'Changed: ':a?tr?'İptal edildi: ':'Cancelled: ':'')+yaz(c||a).join('\n'),'')}
  const old=davM(st).find(x=>!x.sent&&x.k==k.id);if(!y.length){if(old)st.bil[DAV].m=davM(st).filter(x=>x!=old);continue}
  const bas=yeni?tr?'Davet':'Invitation':tr?'Toplantı değişikliği':'Meeting change',text=y.slice(0,-1).join('\n');
  if(old&&old.text==text&&old.bas==bas){old.sn=s;continue}
  st.bil[DAV].m=[{n:++st.n,dav:1,l:k.l,k:k.id,at:now,sent:false,bas,text,sn:s},...davM(st).filter(x=>x!=old)]}}
function davGitti(st,m,now){st.bil[DAV].b[m.k]=m.sn||{};m.sent=true;m.sentAt=now;delete m.sn;let i=0;st.bil[DAV].m=davM(st).filter(x=>!x.sent||i++<60)}
// İki türün ortak yüzü
const ekM=st=>[...sevkM(st),...davM(st)],ekKisi=(st,m)=>(m.dav?davKisi:sevkKisi)(st).find(p=>p.id==m.k),ekGitti=(st,m,now)=>(m.dav?davGitti:sevkGitti)(st,m,now);
const sevkYazi=m=>`*${m.bas}*\n\n${m.text}`;
// Onaylayana gidecek bildirim: gönderilmemiş olanlar tek mesajda birikir
function note(st,text,now=0){let n=st.notes.find(n=>!n.sent);if(!n)st.notes.unshift(n={n:++st.n,sent:false,lines:[]});n.at=now;n.lines=n.lines.filter(l=>l.slice(6)!=text.slice(6));n.lines.push(text)}
// Değişikliği uygular. Skor ve sıra değişikliği yalnızca kesinleşen programı gönderir; elle yapılan saat değişikliği ileri bir gün için de olsa bildirilir.
function apply(st,change,{now=0,link=t=>t,skip=[]}={}){
 kur(st);const al=()=>Object.fromEntries(alicilar(st).map(a=>[anh(a),rows(st,a.t,null,a.p).map(r=>({...r}))])),sk=()=>JSON.stringify([st.res,st.lot]),eg=a=>{const o={};for(const x of ekOf(st,...a.split('.')))o[x.day]=(o[x.day]||'')+JSON.stringify([x.time,ekYol(x),x.not]);return o},alE=()=>Object.fromEntries(alicilar(st).map(a=>[anh(a),eg(anh(a))]));
 if(st.live&&st.izv!=IZV){alicilar(st).forEach(a=>tazele(st,a));st.izv=IZV}
 const s0=sk(),once=st.live?al():{},onceE=st.live?alE():{},trf0=JSON.stringify(st.trf);change(st);st.v++;st.at=now;const ek={};
 if(st.live&&sk()==s0){const son=al();for(const a in son){if(!once[a]||skip.includes(a.split('.')[0]))continue;const B=new Map(once[a].map(r=>[r.k,r])),A=new Map(son[a].map(r=>[r.k,r])),v=(d,k)=>{const e=ek[a]??={};e[d]=e[d]&&e[d]!=k?'chg':k};
  for(const[k,x]of A){const b=B.get(k);if(x.id&&st.res[x.id])continue;if(!b){if(x.tr)v(x.day,'trn')}else if(b.time!=x.time||b.at!=x.at||b.pool!=x.pool||b.dur!=x.dur||b.day!=x.day)v(x.day,'chg')}
  for(const[k,b]of B)if(!A.has(k)&&b.tr)v(b.day,'chg');
  const p=onceE[a]||{},q=eg(a);for(const d of new Set([...Object.keys(p),...Object.keys(q)]))if(p[d]!=q[d])v(d,'trf')}}
 // Günün bütün maçları oynanmış, görevi de değişmemiş hakem ve delegeye ayar değişikliği yüzünden mesaj çıkmaz
 if(st.live&&JSON.stringify(st.trf)==trf0)for(const a of alicilar(st))if(a.p&&once[anh(a)]){const g=(l,d)=>JSON.stringify(l.filter(r=>r.day==d)),son=rows(st,a.t,null,a.p);tazele(st,a,d=>{const x=son.filter(r=>r.day==d);return x.length&&x.every(r=>rBitti(st,r))&&g(once[anh(a)],d)==g(son,d)&&(onceE[anh(a)]||{})[d]==eg(anh(a))[d]})}
 return hazirla(st,{now,link,ek,skip})}

// --- Antrenman iptali ve talebi ---
const slotStart=x=>startOf(x.day,x.time);
function clashTeam(st,team,x){ // takımın kendi programıyla çakışma; maçtan önce 60 dk boşluk
 const a=mins(x.time),b=a+x.dur;
 for(const r of rows(st,team)){if(r.day!=x.day||r.tr==x.id)continue;const s=mins(r.time);
  if(r.tr){if(a<s+r.dur&&s<b)return'tr'}else if(a<s+MDUR&&s-60<b)return'mac'}
 return''}
// Saati geçmiş sayılır: saat geldiyse ya da o saatten sonraki bir maçın skoru yayınlandıysa
const gecti=(st,x,now)=>slotStart(x)<=now||M.some(m0=>{if(!st.res[m0.id])return false;const m=match(st,m0.id);return startOf(m.day,m.time)>=slotStart(x)});
const canCancel=(st,x,team,now)=>!x.free&&sure(st,x.to)==team&&slotStart(x)-now>=st.rules.cancel*6e4;
function cancel(st,x,team,now){x.free=true;x.from=team;x.reqs=[];x.due=now+st.rules.window*6e4}
const canTakeBack=(x,team)=>x.free&&x.from==team;
function takeBack(x){x.free=false;x.from=null;x.reqs=[];x.due=0}
// Aynı saatin boş yerleri tek sırada toplanır; talepler ilk yere yazılır
const sibs=(st,x)=>st.tr.filter(y=>y.free&&y.day==x.day&&y.time==x.time&&y.pool==x.pool&&y.dur==x.dur);
// Yönetimden silme: aynı saatte ikinci yer varsa takımın yeri boş, talebe açık kalır; yer zaten boşsa ya da saat tek kişilikse kayıt kalkar
const bosKalir=(st,x)=>!x.free&&st.tr.some(y=>y.id!=x.id&&y.day==x.day&&y.time==x.time&&y.pool==x.pool&&y.dur==x.dur);
function antSil(s,id){const x=s.tr.find(x=>x.id==id);if(!x)return;if(bosKalir(s,x))Object.assign(x,{to:null,free:true,from:null,reqs:[],due:0});else s.tr=s.tr.filter(y=>y!=x)}
const canAsk=(st,x,team,now)=>x.free&&x.from!=team&&slotStart(x)>now&&!sibs(st,x).some(y=>y.reqs.includes(team))&&!clashTeam(st,team,x);
function ask(st,x,team,now){if(!x.reqs.length&&x.due<=now)x.due=now+st.rules.window*6e4;x.reqs.push(team)}
const trainsOn=(st,t,d)=>rows(st,t).some(r=>r.tr&&r.day==d);
// Kazanan: o gün antrenmanı olmayanlar önce, eşitlikte kura
function pick(st,x,rnd=Math.random){let c=x.reqs.filter(t=>!clashTeam(st,t,x));const none=c.filter(t=>!trainsOn(st,t,x.day));if(none.length)c=none;return c.length?c[rnd()*c.length|0]:null}
const isDue=(st,x,now)=>x.free&&x.reqs.length&&(now>=x.due||slotStart(x)-now<72e5);
// Kazanana verir, kalan talepler aynı saatin diğer boş yerine geçer
function award(st,x,t){const rest=x.reqs.filter(y=>y!=t),n=sibs(st,x).find(y=>y!=x);give(x,t);if(n)rest.forEach(y=>{if(n.from!=y&&!n.reqs.includes(y)){if(!n.reqs.length)n.due=1;n.reqs.push(y)}})}
function give(x,t){x.to=t;x.free=false;x.from=null;x.reqs=[];x.due=0}
function poolClash(st,day,pool,time,dur,self){const a=mins(time),b=a+dur;
 for(const m0 of M){const m=match(st,m0.id);if(m.day==day&&m.pool==pool&&self!='M'+m.id&&a<mins(m.time)+MDUR&&mins(m.time)<b)return`${m.time} ${who(st,m.s[0])} – ${who(st,m.s[1])} ${L(' maçı',' match')}`}
 let same=0;for(const x of st.tr)if(x.day==day&&x.pool==pool&&self!='T'+x.id&&a<mins(x.time)+x.dur&&mins(x.time)<b){if(x.time==time&&x.dur==dur&&++same<2)continue;return`${x.time} ${L('antrenmanı','training')}`}
 return''}
// Penaltı: hangi sayı kimin, kim kazandı
const penYazi=(r,a,b,l=AL)=>r.h==r.a?`${X(l,'pen')}: ${a} ${r.ph} – ${r.pa} ${b}. ${X(l,'winr')}: ${winSide(r)?b:a}`:'';
const canEnter=(st,m)=>m.s.every(r=>sure(st,r));
const canFix=(st,m)=>!T.groups[m.g]||!M.some(x=>T.second[x.g]&&st.res[x.id]);

// --- Takımların istekleri: her cihaz aynı olaylardan aynı sonucu hesaplar, kimsenin sayfası açık olmasa da çalışır ---
const kura=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return((h^h>>>15)>>>0)/4294967296};
const effDue=x=>Math.min(x.due,slotStart(x)-72e5);
function settleAt(st,t,log=[]){for(let i=0;i<300;i++){const x=st.tr.filter(x=>x.free&&x.reqs.length&&effDue(x)<=t).sort((a,b)=>effDue(a)-effDue(b)||a.id-b.id)[0];if(!x)break;
 const w=pick(st,x,()=>kura(x.id+'|'+x.due+'|'+x.reqs));if(w){award(st,x,w);log.push({tip:'verildi',t:w,x:{...x}})}else{x.reqs=[];x.due=0}}return log}
function replay(st,evs,now){kur(st);const log=[];
 for(const e of evs){if(st.m&&e.at<=st.m)continue;settleAt(st,e.ms,log);st.m=e.at;
  if(e.tip=='gordu'){(st.seen[e.t]??={})[e.p||'']=Math.max(e.ms,st.msgAt[e.t]||0,st.msgAt[e.t+'.'+e.p]||0);log.push(e);continue}
  const x=st.tr.find(x=>x.id==e.slot);if(!x||!T.teams[e.t])continue;let ok=true;
  if(e.tip=='iptal'&&canCancel(st,x,e.t,e.ms))cancel(st,x,e.t,e.ms);
  else if(e.tip=='gerial'&&canTakeBack(x,e.t))takeBack(x);
  else if(e.tip=='talep'&&canAsk(st,x,e.t,e.ms))ask(st,x,e.t,e.ms);
  else if(e.tip=='vazgec'&&x.reqs.includes(e.t)){x.reqs=x.reqs.filter(t=>t!=e.t);if(!x.reqs.length)x.due=0}
  else ok=false;
  if(ok)log.push({...e,x:{...x}})}
 settleAt(st,now,log);return log}
// Yönetim kaydına işler: mesajları ve onaylayana gidecek satırları hazırlar
function absorb(st,evs,now,link=t=>t){
 const c=structuredClone(st),log=replay(c,evs,now);if(!log.length)return log;
 const kisi=e=>{const n=st.mgr[e.t]?.find(p=>p.id==e.p)?.name;return e.tip!='verildi'&&n?` (${n})`:''};
 const own=new Set(log.filter(e=>['iptal','gerial'].includes(e.tip)).map(e=>e.t));log.forEach(e=>{if(e.tip=='verildi')own.delete(e.t)});
 apply(st,s=>replay(s,evs,now),{now,link,skip:[...own]});
 const ad={iptal:L('antrenmanını iptal etti','cancelled training'),gerial:L('iptalini geri aldı','took back the cancellation'),talep:L('boş saati istedi','requested a free slot'),vazgec:L('talebinden vazgeçti','withdrew the request'),verildi:L('boş antrenmanı aldı','was given the free slot')};
 log.forEach(e=>{if(ad[e.tip])note(st,`${saat(e.ms||now)} ${teamName(e.t)}${kisi(e)} ${ad[e.tip]}: ${dayName(e.x.day,AL,{day:'numeric',month:'short'})} ${e.x.time}`,now)});
 return log}
const saat=ms=>new Date(ms+108e5).toISOString().slice(11,16);

// Herkese açık özet: yalnızca maç, skor ve sıra. Otel, transfer, kişi yok.
const acikJ=s=>JSON.stringify({ov:s.ov,lot:s.lot,pools:s.pools,live:s.live,...(s.prog&&{prog:s.prog})});
// Denetim: kesin programlar ve gruptan çıkabilecek her sıra için çakışma, eksik bilgi arar
function denetim(st){const H=[],E=[],kisa=x=>dayName(x.day,AL,{day:'numeric',month:'short'})+' '+x.time;
 for(const x of st.tr){const c=poolClash(st,x.day,x.pool,x.time,x.dur,'T'+x.id);if(c)H.push(`${kisa(x)} ${L('antrenmanı, havuz dolu','training, pool is taken')}: ${c}`)}
 for(const m0 of M){const m=match(st,m0.id),c=poolClash(st,m.day,m.pool,m.time,MDUR,'M'+m.id);if(c)H.push(`${kisa(m)} ${L('maçı, havuz dolu','match, pool is taken')}: ${c}`)}
 const refs=[...new Set(M.flatMap(m=>m.s).concat(st.tr.map(x=>x.to).filter(Boolean)))];let n=0;
 for(const r of refs){const rs=rows(st,null,r);n+=rs.length;const ad=refName(r);
  rs.forEach((a,i)=>rs.slice(i+1).forEach(b=>{if(a.day!=b.day||st.res[a.id]||st.res[b.id])return;const A=mins(a.time),B=mins(b.time),son=A+(a.tr?a.dur:MDUR);
   if(B<son)H.push(`${ad}: ${kisa(a)} ${L('ile','and')} ${b.time} ${L('çakışıyor','overlap')}`);else if(a.tr&&!b.tr&&B-son<60)H.push(`${ad}: ${kisa(b)} ${L('maçından önce 1 saatten az boşluk var','match has less than 1 hour free before it')}`)}))}
 for(const t of ALL){if(CREW[t]?.az===0&&!st.mgr[t].length)continue;const tx=transfers(st,t),ad=teamName(t);
  const ps=CREW[t]?st.mgr[t].map(p=>p.id):[],ks=[...new Set(ps.length?ps.map(p=>st.hotel[t+'.'+p]||(t+'.'+p)in st.own?p:''):[''])];
  for(const p of ks){const K=t+(p?'.'+p:''),kad=p?kisiAdi(st,t,p):ad;if(ownOf(st,K))continue;if(!otelOf(st,K))E.push(`${kad}: ${L('otel yok','no hotel')}`);else{const rs=rows(st,t,null,p),kx=p?kisiTx(st,t,p):tx;if(rs.some(r=>kx[r.k]&&(kx[r.k].arr&&!kx[r.k].out||kx[r.k].back&&!kx[r.k].home)))E.push(`${kad}: ${L('yolculuk süresi bekleniyor','waiting for travel time')}`)}}
  for(const r of rows(st,t))if(tx[r.k]?.havuz2&&!st.res[r.id])H.push(`${ad}: ${kisa(r)} ${L('için havuzlar arası yol süresi yetmiyor','not enough time to travel between pools')}`);
  const k=st.mgr[t].filter(p=>phone(p.tel));if(!k.length)E.push(`${ad}: ${CREW[t]?L('hiç kişi eklenmedi','nobody added yet'):L('yetkili ve telefonu yok','no manager with a phone')}`)}
 if(!st.onay.some(p=>phone(p.tel)))E.push(L('Onaylayanın telefonu yok','The approver has no phone number'));
 return{hata:H,eksik:E,mac:M.length,tr:st.tr.length,sira:n}}
