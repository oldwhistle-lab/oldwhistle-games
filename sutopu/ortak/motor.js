// Turnuva motoru: DOM kullanmaz. T (veri.js) üzerinden çalışır.
const mins=t=>+t.slice(0,2)*60+ +t.slice(3),hhmm=(n,d=(n%1440+1440)%1440)=>String(d/60|0).padStart(2,'0')+':'+String(d%60).padStart(2,'0');
const TEAMS=Object.keys(T.teams),ALL=[...TEAMS,...CREWS],MDUR=90;
const M=T.matches.map(([day,time,a,b,g],i)=>({id:i+1,day,time,pool:0,s:[a,b],g}));
const match=(st,id)=>({...M[id-1],...(st.ov[id]||{})});
const groupOf=t=>Object.keys(T.groups).find(g=>T.groups[g].includes(t));
const winSide=r=>(r.h==r.a?r.ph>r.pa:r.h>r.a)?0:1;
const ptsOf=r=>r.h==r.a?(r.ph>r.pa?[2,1]:[1,2]):r.h>r.a?[3,0]:[0,3];
// Her sabah 07:00 ve 08:00 talebe açık, saat başı 2 takımlık yer. 09:00'dan sonra maçın iki takımı aynı saatte antrenman yapar.
// 11 Ocak saatleri World Aquatics e-postasından; diğer günler aynı düzenle taslak. Maça 1 saatten az kalıyorsa hazır saat verilmez.
function draftTrainings(){
 let id=0;const out=[],add=(day,time,to)=>out.push({id:++id,day,time,dur:60,pool:0,to,ok:false,free:!to,from:null,reqs:[],due:0});
 T.days.forEach((d,day)=>{if(!d)return;
  for(const h of[420,480])for(let i=0;i<2;i++)add(day,hhmm(h),null);
  const ms=M.filter(m=>m.day==day),first=ms.length?mins(ms[0].time):1440,pairs=ms.length?ms.map(m=>m.s):[['A1','B1'],['A2','B2'],['A3','B3'],['A4','B4']];
  pairs.forEach((p,i)=>{const a=540+60*i;if(a+60<=first)p.forEach(to=>add(day,hhmm(a),to))})});
 return out}
// live: bütün program bir kez onaylandı. trv: takımın otelden havuzlara yolculuk dakikası [maç havuzu, antrenman havuzu]
const fresh=()=>({res:{},pend:{},ov:{},lot:{},tr:draftTrainings(),live:false,trf:{},hotel:Object.fromEntries(ALL.map(t=>[t,T.hotel?.(t)||''])),trv:{},yol:{},harita:'',own:{},gor:{},gorAd:{},drv:{},mgr:Object.fromEntries(ALL.map(t=>[t,[]])),adm:{},onay:{},yon:{},kod:{},m:'',seen:{},msgAt:{},addr:T.pools?.map(x=>x.adr)||[],msgs:[],notes:[],n:0,v:0,at:0,pools:null,
 rules:{window:30,cancel:180,pm:90,pt:30,pc:60,md:80,ch:30}});

function splitBy(ts,f){const m=new Map;ts.forEach(t=>{const v=f(t);m.set(v,[...(m.get(v)||[]),t])});return[...m].sort((x,y)=>y[0]-x[0]).map(x=>x[1])}
// Ek 7, 1.3: ikili maç; 3+ takımda aradaki maçların puanı, averajı, golü; sonra gruptaki tüm maçlar; sonra faul/kura (lot).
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
const cache=new Map;
function groupSet(st,g){ // grubun takımları ve maçları; ikinci turda ilk turdan taşınan maçlar dahil
 if(T.groups[g])return{ts:T.groups[g],ms:M.filter(m=>m.g==g).map(m=>({m,t:m.s}))};
 const rs=T.second[g].m,ts=rs.map(r=>poss(st,r));if(ts.some(x=>x.length!=1))return null;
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
const poss=(st,ref,as)=>T.teams[ref]?[ref]:[...table(st,ref[0],as).at[ref[1]-1]];
const needLot=(st,g)=>{const t=table(st,g);return t&&!t.open?t.tiers.filter(x=>x.length>1):[]};
const sure=(st,ref)=>{if(!ref)return null;const p=poss(st,ref);return p.length==1?p[0]:null};

const ORD=['birincisi','ikincisi','üçüncüsü','dördüncüsü'],ORDE=['1st','2nd','3rd','4th'];
const refName=r=>T.teams[r]?teamName(r):L(`${r[0]} grubu ${ORD[r[1]-1]}`,`${ORDE[r[1]-1]} in Group ${r[0]}`);
// Yönetim ekranı için: belli değilse olası takımlar
const who=(st,r)=>{const p=poss(st,r);return p.length<=3?p.map(t=>teamName(t)).join(', ').replace(/, ([^,]*)$/,L(' veya $1',' or $1')):refName(r)};
// Takımlar için: yalnızca kesin bilgi
const oppName=(st,r,l)=>{const t=sure(st,r);return t?teamName(t,l):X(l,'tbd')};
const gName=(g,l=AL)=>X(l,g);
const dayMemo={},dayName=(d,l=AL,o={day:'numeric',month:'long',weekday:'long'})=>dayMemo[d+l+Object.values(o)+Object.keys(o)]??=new Date(T.days[d]+'T12:00:00Z').toLocaleDateString(X(l,'loc'),{...o,timeZone:'UTC'});
const poolName=(st,i,l=AL)=>st.pools?.[i]||T.pools?.[i]?.ad||X(l,'pools')[i];
const startOf=(day,time)=>Date.parse(`${T.days[day]}T${time}:00+03:00`);

// Takımın kesin satırları; ref verilirse o sırayı alırsa oynayacağı satırlar
function rows(st,team,ref){
 if(CREW[team])return M.map(m0=>{const m=match(st,m0.id);return{k:'M'+m.id,id:m.id,day:m.day,time:m.time,pool:m.pool,s:m.s,g:m.g,crew:true}}).sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time));
 const is=r=>ref?r==ref:sure(st,r)==team,out=[];
 st.tr.forEach(x=>{if(!x.free&&x.to&&is(x.to))out.push({k:'T'+x.id,day:x.day,time:x.time,pool:x.pool,dur:x.dur,tr:x.id,ok:x.ok})});
 M.forEach(m0=>{const i=m0.s.findIndex(is);if(i<0)return;const m=match(st,m0.id);out.push({k:'M'+m.id,id:m.id,day:m.day,time:m.time,pool:m.pool,cap:i,opp:m.s[1-i],g:m.g})});
 return out.sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time))}
// --- Yolculuk süresi: Google'ın o gün ve saat için verdiği süre + ek pay. trv elle girilen süredir, varsa o geçerlidir.
// Ek pay: 30 dakikaya kadar 15, 45 dakikaya kadar 20, daha uzunsa 30. Toplam 5 dakikaya yukarı yuvarlanır.
const pay=n=>n<=30?15:n<=45?20:30,topla=n=>Math.ceil((n+pay(n))/5)*5;
const iz=s=>{let h=5381;for(const c of s)h=Math.imul(h,33)^c.charCodeAt(0);return(h>>>0).toString(36)};
const yolOn=(st,t,pool,yon)=>iz((st.hotel[t]||'')+'>'+(st.addr[pool]||''))+yon;
const yolKey=(st,t,pool,yon,day,mn)=>yolOn(st,t,pool,yon)+day+'.'+(mn/60|0);
function hamYol(st,t,pool,yon,day,mn){const e=st.trv[t]?.[pool];if(e>0)return e;const v=st.yol[yolKey(st,t,pool,yon,day,mn)];if(v)return v[0];
 const on=yolOn(st,t,pool,yon);let m=0;for(const k in st.yol)if(k.startsWith(on))m=Math.max(m,st.yol[k][0]);return m} // o saat henüz sorulmadıysa bilinen en uzun süre
const yolSure=(...a)=>{const n=hamYol(...a);return n>0?topla(n):0};
// Bütün olası programlar için gereken sorgular; gruplardan kimin geleceği belli olmadan da hazır olur
function yolGerek(st){const R=st.rules,out=new Map,ms=M.map(m=>match(st,m.id)),ek=(t,pool,yon,day,mn)=>{if(!st.hotel[t]||!st.addr[pool]||st.own[t]||st.trv[t]?.[pool]>0)return;const k=yolKey(st,t,pool,yon,day,mn);if(!out.has(k))out.set(k,{k,otel:st.hotel[t],havuz:st.addr[pool],yon,day,sa:mn/60|0})};
 for(const t of CREWS)T.days.forEach((_,d)=>{const g=ms.filter(m=>m.day==d).sort((a,b)=>mins(a.time)-mins(b.time));if(g.length){const a=g[0],z=g.at(-1);ek(t,a.pool,'g',d,mins(a.time)-R.pc-30);ek(t,z.pool,'d',d,mins(z.time)+R.md+R.ch)}});
 for(const t of TEAMS){for(const m of ms){ek(t,m.pool,'g',m.day,mins(m.time)-R.pm-30);ek(t,m.pool,'d',m.day,mins(m.time)+R.md+R.ch)}
  for(const x of st.tr){ek(t,x.pool,'g',x.day,mins(x.time)-R.pt-30);ek(t,x.pool,'d',x.day,mins(x.time)+x.dur+R.ch)}}
 return[...out.values()]}
// Transfer saatleri kendiliğinden hesaplanır: yolculuk süresi + havuzda olma + program + soyunma odası.
// Elle değiştirilen saat, programın saati değişince geçersiz olur ve yeniden hesaplanır.
const TK=['out','arr','back','home'];
function transfers(st,team,rs=rows(st,team)){
 const R=st.rules,out={};if(st.own[team])return out;
 if(CREW[team]){ // günün ilk maçından önce gelir, son maçından sonra döner
  const pc=R.pc??60;rs.forEach((r,i)=>{const x={},m=mins(r.time);let t;
   if(rs[i-1]?.day!=r.day){x.arr=m-pc;t=yolSure(st,team,r.pool,'g',r.day,x.arr-30);if(t>0)x.out=x.arr-t}
   if(rs[i+1]?.day!=r.day){x.back=m+R.md+R.ch;t=yolSure(st,team,r.pool,'d',r.day,x.back);if(t>0)x.home=x.back+t}
   const e=st.trf[r.k+':'+team];if(e&&e.at==r.time){x.man=true;for(const k of TK)if(e[k]&&(x[k]!=null))x[k]=mins(e[k])}
   for(const f of TK)if(x[f]!=null)x[f]=hhmm(x[f]);if(x.arr||x.back)out[r.k]=x});
  return out}
 rs.forEach(r=>{const m=mins(r.time),arr=m-(r.tr?R.pt:R.pm),back=m+(r.tr?r.dur:R.md)+R.ch,x={arr,back},g=yolSure(st,team,r.pool,'g',r.day,arr-30),d=yolSure(st,team,r.pool,'d',r.day,back);if(g>0)x.out=arr-g;if(d>0)x.home=back+d;
  const e=st.trf[r.k+':'+team];if(e&&e.at==r.time){x.man=true;for(const k of TK)if(e[k])x[k]=mins(e[k])}out[r.k]=x});
 // Otele dönmeye vakit yoksa takım havuzda kalır
 rs.forEach((r,i)=>{const n=rs[i+1];if(!n||n.day!=r.day||n.pool!=r.pool)return;const a=out[r.k],b=out[n.k];
  if((a.home??a.back)>=(b.out??b.arr)){a.stay=true;delete a.back;delete a.home;delete b.out;delete b.arr}});
 for(const k in out)for(const f of TK)if(out[k][f]!=null)out[k][f]=hhmm(out[k][f]);
 return out}
const trfText=(x,l,live)=>x?TK.filter(k=>x[k]).map(k=>`${X(l,k)} ${x[k]}`).concat(x.stay?[X(l,'stay')]:[]).join(', ')+(live?'':` (${X(l,'draft')})`):'';
// Telefon: başında 0 olan yazım Türkiye numarası sayılır; geçersizse boş
function phone(s){let d=String(s||'').replace(/\D/g,'');const intl=/^\s*(\+|00)/.test(s||'');if(intl)d=d.replace(/^00/,'');else if(/^0?5\d{9}$/.test(d))d='90'+d.replace(/^0/,'');return/^[1-9]\d{9,14}$/.test(d)?d:''}
// Karşılayan görevliler: her otelde bir, maç havuzunda bir, antrenman havuzunda bir kişi
const otelKey=h=>'o'+iz(h),gorKey=(st,t,r,k)=>k=='out'||k=='home'?otelKey(st.hotel[t]||''):r.tr?'ant':'hav';
const gorYer=st=>[...[...new Set(ALL.filter(t=>!st.own[t]).map(t=>st.hotel[t]).filter(Boolean))].map(h=>[otelKey(h),h]),['hav',L('Maç havuzu','Competition pool')],['ant',L('Antrenman havuzu','Training pool')]];
const gorAdi=(st,k)=>st.gor[k]?.name||st.gorAd[k]||'';
const staff=(st,t)=>[['gO',st.gor[otelKey(st.hotel[t]||'')]],['gH',st.gor.hav],...(CREW[t]?[]:[['gA',st.gor.ant]]),['drv',st.drv[t]],['adm',st.adm]].filter(([,p])=>p&&(p.name||phone(p.tel))).map(([k,p])=>({k,name:p.name||'',tel:phone(p.tel)}));
const staffText=(st,t,l)=>st.own[t]?'':staff(st,t).map(p=>`${X(l,p.k)}: ${p.name}${p.tel?` +${p.tel}\nWhatsApp: https://wa.me/${p.tel}`:''}`).join('\n');
const saatler=r=>r.time+'–'+hhmm(mins(r.time)+r.dur);
const positions=(st,t,as)=>[...table(st,groupOf(t),as).pos[t]].sort();
// Takım bütün grup maçlarını oynadıysa ve sırası kesinse 1-4
function groupFinish(st,t){if(M.some(m=>T.groups[m.g]&&m.s.includes(t)&&!st.res[m.id]))return null;const p=positions(st,t);return p.length==1?p[0]:null}
function finalPlace(st,team){for(const g in T.second){const t=table(st,g);if(t?.pos[team]&&!t.open&&t.pos[team].size==1)return T.second[g].from-1+[...t.pos[team]][0]}return null}
function goesFinal(st,team){const p=finalPlace(st,team),g=finalPlace(st,'GRE');if(!p||!g)return null;return team=='GRE'||p<=(g<=5?6:5)}

// İki takımı da kesinse maçın adı, değilse boş
const pairName=(st,r,l)=>r.s.every(x=>sure(st,x))?r.s.map(x=>teamName(sure(st,x),l)).join(' – '):'';
const title=(k,l=AL)=>X(l,k=='opp'?'oppT':k);
const RANK=['trf','opp','trn','new','chg','fix'];
function progText(st,team,days,l){let d=0;const rs=rows(st,team),tx=transfers(st,team,rs);return rs.filter(r=>days.includes(r.day)).map(r=>{const h=r.day!=d?(d=r.day,'\n'+dayName(d,l)+'\n'):'';
 return h+(r.tr?`${saatler(r)} ${X(l,'train')}${r.ok?'':` (${X(l,'draft')})`}`:r.time+' ')+(r.tr?'':r.crew?pairName(st,r,l)||X(l,'tbd'):`${X(l,'opp')}: ${oppName(st,r.opp,l)}`)+`, ${poolName(st,r.pool,l)}`+(tx[r.k]?'\n   '+trfText(tx[r.k],l,st.live):'')}).join('\n')}
const sonYazi=(st,t,l)=>{const q=goesFinal(st,t);return`${X(l,'place')}: ${finalPlace(st,t)}${q==null?'':'\n'+X(l,q?'yes':'no')}`};
function msgText(st,t,kind,days,link,l){const f=kind=='new'&&!CREW[t]&&groupFinish(st,t);
 return`*${teamName(t,l)}: ${title(CREW[t]&&kind=='opp'?'new':kind,l)}*\n${f?X(l,'fin')[f-1]+'\n':''}${kind=='son'?sonYazi(st,t,l)+'\n':''}${progText(st,t,days,l)}\n${staffText(st,t,l)?'\n'+staffText(st,t,l)+'\n':''}\n${X(l,'live')}: ${link}`}
const langs=t=>[...new Set([OWN[t],'en','tr'])];
const snap=st=>Object.fromEntries(ALL.map(t=>{const rs=rows(st,t),tx=transfers(st,t,rs);return[t,rs.map(r=>({...r,oppN:r.crew?pairName(st,r,'en'):r.opp&&(sure(st,r.opp)||''),tx:JSON.stringify({...tx[r.k],man:0})}))]}));
const write=(st,m,link)=>m.text=Object.fromEntries(langs(m.t).map(l=>[l,msgText(st,m.t,m.kind,m.days,link(m.t),l)]));
// Tek onay: bütün saatler resmileşir, her takıma tam programı hazırlanır
function approve(st,{now=0,link=t=>t}={}){st.live=true;st.tr.forEach(x=>x.ok=true);st.v++;st.at=now;st.msgs=st.msgs.filter(m=>m.sent);
 ALL.forEach(t=>{const days=[...new Set(rows(st,t).filter(r=>!st.res[r.id]).map(r=>r.day))];if(!days.length)return;const m={n:++st.n,t,kind:'new',days,at:now,sent:false,to:{},l:OWN[t]};write(st,m,link);st.msgs.unshift(m)})}
// Bir günün bütün maçları bitince herkese kalan kesin takvimi, turnuva bitince sıralaması hazırlanır. Bekleyen mesaj varsa o güncellenir.
function gunSonu(st,day,{now=0,link=t=>t}={}){
 if(day&&M.some(m=>m.day==day&&!st.res[m.id]))return[];const out=[];
 for(const t of ALL){const days=[...new Set(rows(st,t).filter(r=>r.id?!st.res[r.id]:r.day>day).map(r=>r.day))].sort(),yer=CREW[t]?null:finalPlace(st,t);
  const old=st.msgs.find(m=>m.t==t&&!m.sent),son=!days.length&&yer;
  if(son){if(st.msgs.find(m=>m.t==t&&m.kind=='son')?.yer==yer)continue}else if(!days.length||!day)continue;
  const m=old||{n:++st.n,t,kind:'gun',at:now,sent:false,to:{},l:OWN[t]};m.days=days;m.at=now;if(son){m.kind='son';m.yer=yer}
  write(st,m,link);if(!old)st.msgs.unshift(m);out.push(m)}
 return out}
// Onaylayana gidecek bildirim: gönderilmemiş olanlar tek mesajda birikir
function note(st,text,now=0){let n=st.notes.find(n=>!n.sent);if(!n)st.notes.unshift(n={n:++st.n,sent:false,lines:[]});n.at=now;n.lines=n.lines.filter(l=>l.slice(6)!=text.slice(6));n.lines.push(text)}
// Değişikliği uygular; programı değişen her takım için tek mesaj hazırlar
function apply(st,change,{now=0,link=t=>t,skip=[],setup=false}={}){
 // Tek onaydan önceki hazırlık (süre, otel, antrenman) takımlara değişiklik mesajı üretmez
 if(setup&&!st.live)skip=ALL;
 const before=snap(st),done=new Set(Object.keys(st.res).map(k=>'M'+k));change(st);st.v++;st.at=now;const after=snap(st),out=[];
 for(const t of ALL){
  const B=new Map(before[t].map(r=>[r.k,r])),A=new Map(after[t].map(r=>[r.k,r])),days=new Set;let rank=-1;const hit=(r,k)=>{days.add(r.day);rank=Math.max(rank,RANK.indexOf(k))};
  for(const[k,a]of A){if(st.res[a.id])continue;const b=B.get(k);
   if(!b)hit(a,a.tr?'trn':before[t].some(x=>x.id&&!done.has(x.k)&&!A.has(x.k))?'fix':'new');
   else if(b.time!=a.time||b.pool!=a.pool||b.dur!=a.dur)hit(a,'chg');
   else if(b.oppN!=a.oppN)hit(a,b.oppN?'fix':'opp');
   else if(b.tx!=a.tx)hit(a,'trf')}
  for(const[k,b]of B)if(!A.has(k))hit(b,b.id?'fix':'chg');
  if(rank<0||skip.includes(t))continue;
  // Sıra kesinleştiğinde gelen antrenmanlar "talep" sayılmaz
  let kind=rank?RANK[rank]:'chg';rank=RANK.indexOf(kind);
  const old=st.msgs.find(m=>m.t==t&&!m.sent);if(old){old.days.forEach(d=>days.add(d));if(RANK.indexOf(old.kind)>rank||old.kind=='new'&&kind=='chg')kind=old.kind;st.msgs=st.msgs.filter(m=>m!=old)}
  if(kind=='trn'&&days.size>1)kind='new';
  const ds=[...days].sort(),m={n:++st.n,t,kind,days:ds,at:now,sent:false,to:{},l:OWN[t]};write(st,m,link);
  st.msgs.unshift(m);out.push(m)}
 st.msgs.forEach(m=>{if(!m.sent&&!out.includes(m))write(st,m,link)}); // bekleyen mesajlar hep güncel kalır
 return out}

// --- Antrenman iptali ve talebi ---
const slotStart=x=>startOf(x.day,x.time);
function clashTeam(st,team,x){ // takımın kendi programıyla çakışma; maçtan önce 60 dk boşluk
 const a=mins(x.time),b=a+x.dur;
 for(const r of rows(st,team)){if(r.day!=x.day||r.tr==x.id)continue;const s=mins(r.time);
  if(r.tr){if(a<s+r.dur&&s<b)return'tr'}else if(a<s+MDUR&&s-60<b)return'mac'}
 return''}
const canCancel=(st,x,team,now)=>!x.free&&sure(st,x.to)==team&&slotStart(x)-now>=st.rules.cancel*6e4;
function cancel(st,x,team,now){x.free=true;x.from=team;x.reqs=[];x.due=now+st.rules.window*6e4}
const canTakeBack=(x,team)=>x.free&&x.from==team;
function takeBack(x){x.free=false;x.from=null;x.reqs=[];x.due=0}
// Aynı saatin boş yerleri tek sırada toplanır; talepler ilk yere yazılır
const sibs=(st,x)=>st.tr.filter(y=>y.free&&y.day==x.day&&y.time==x.time&&y.pool==x.pool&&y.dur==x.dur);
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
const canEnter=(st,m)=>m.s.every(r=>sure(st,r));
const canFix=(st,m)=>!T.groups[m.g]||!M.some(x=>!T.groups[x.g]&&st.res[x.id]);

const HAVUZ=T.pools?T.pools.map((_,i)=>i):[0,1];
// --- Takımların istekleri: her cihaz aynı olaylardan aynı sonucu hesaplar, kimsenin sayfası açık olmasa da çalışır ---
const kura=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return((h^h>>>15)>>>0)/4294967296};
const effDue=x=>Math.min(x.due,slotStart(x)-72e5);
function settleAt(st,t,log=[]){for(let i=0;i<300;i++){const x=st.tr.filter(x=>x.free&&x.reqs.length&&effDue(x)<=t).sort((a,b)=>effDue(a)-effDue(b)||a.id-b.id)[0];if(!x)break;
 const w=pick(st,x,()=>kura(x.id+'|'+x.due+'|'+x.reqs));if(w){award(st,x,w);log.push({tip:'verildi',t:w,x:{...x}})}else{x.reqs=[];x.due=0}}return log}
function replay(st,evs,now){const log=[];
 for(const e of evs){if(st.m&&e.at<=st.m)continue;settleAt(st,e.ms,log);st.m=e.at;
  if(e.tip=='gordu'){(st.seen[e.t]??={})[e.p||'']=Math.max(e.ms,st.msgAt[e.t]||0);log.push(e);continue}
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
const acikJ=s=>JSON.stringify({ov:s.ov,lot:s.lot,pools:s.pools,live:s.live});
// Denetim: kesin programlar ve gruptan çıkabilecek her sıra için çakışma, eksik bilgi arar
function denetim(st){const H=[],E=[],kisa=x=>dayName(x.day,AL,{day:'numeric',month:'short'})+' '+x.time;
 for(const x of st.tr){const c=poolClash(st,x.day,x.pool,x.time,x.dur,'T'+x.id);if(c)H.push(`${kisa(x)} ${L('antrenmanı, havuz dolu','training, pool is taken')}: ${c}`)}
 for(const m0 of M){const m=match(st,m0.id),c=poolClash(st,m.day,m.pool,m.time,MDUR,'M'+m.id);if(c)H.push(`${kisa(m)} ${L('maçı, havuz dolu','match, pool is taken')}: ${c}`)}
 const refs=[...new Set(M.flatMap(m=>m.s).concat(st.tr.map(x=>x.to).filter(Boolean)))];let n=0;
 for(const r of refs){const rs=rows(st,null,r);n+=rs.length;const ad=refName(r);
  rs.forEach((a,i)=>rs.slice(i+1).forEach(b=>{if(a.day!=b.day||st.res[a.id]||st.res[b.id])return;const A=mins(a.time),B=mins(b.time),son=A+(a.tr?a.dur:MDUR);
   if(B<son)H.push(`${ad}: ${kisa(a)} ${L('ile','and')} ${b.time} ${L('çakışıyor','overlap')}`);else if(a.tr&&!b.tr&&B-son<60)H.push(`${ad}: ${kisa(b)} ${L('maçından önce 1 saatten az boşluk var','match has less than 1 hour free before it')}`)}))}
 for(const t of ALL){const tx=transfers(st,t),ad=teamName(t);
  if(!st.own[t]){if(!st.hotel[t])E.push(`${ad}: ${L('otel yok','no hotel')}`);else{const rs=rows(st,t);if(rs.some(r=>tx[r.k]&&(tx[r.k].arr&&!tx[r.k].out||tx[r.k].back&&!tx[r.k].home)))E.push(`${ad}: ${L('yolculuk süresi bekleniyor','waiting for travel time')}`)}}
  const k=st.mgr[t].filter(p=>phone(p.tel));if(!k.length)E.push(`${ad}: ${CREW[t]?L('hiç kişi eklenmedi','nobody added yet'):L('yetkili ve telefonu yok','no manager with a phone')}`)}
 for(const[k,ad]of gorYer(st))if(!phone(st.gor[k]?.tel))E.push(`${ad}: ${L('karşılama görevlisi yok','no contact person')}`);
 if(!phone(st.onay.tel))E.push(L('Onaylayanın telefonu yok','The approver has no phone number'));
 return{hata:H,eksik:E,mac:M.length,tr:st.tr.length,sira:n}}
