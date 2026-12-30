// Turnuva motoru: DOM kullanmaz. T (veri.js) üzerinden çalışır.
const mins=t=>+t.slice(0,2)*60+ +t.slice(3),hhmm=n=>String(n/60|0).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const TEAMS=Object.keys(T.teams),MDUR=90;
const M=T.matches.map(([day,time,a,b,g],i)=>({id:i+1,day,time,pool:0,s:[a,b],g}));
const match=(st,id)=>({...M[id-1],...(st.ov[id]||{})});
const groupOf=t=>Object.keys(T.groups).find(g=>T.groups[g].includes(t));
const winSide=r=>(r.h==r.a?r.ph>r.pa:r.h>r.a)?0:1;
const ptsOf=r=>r.h==r.a?(r.ph>r.pa?[2,1]:[1,2]):r.h>r.a?[3,0]:[0,3];
// World Aquatics düzeni: maçın iki takımı aynı saatte, aynı havuzda, birer saat. 11 Ocak saatleri e-postadaki tablodan;
// diğer günler aynı düzenle TASLAK. ok:true olan saat resmidir.
function draftTrainings(){
 let id=0;const out=[];
 T.days.forEach((d,day)=>{if(!d)return;
  const ms=M.filter(m=>m.day==day),pairs=ms.length?ms.map(m=>m.s):[['A1','B1'],['A2','B2'],['A3','B3'],['A4','B4']];
  const dur=day==6?30:60,start=day==6?480:540;
  pairs.forEach((p,i)=>p.forEach(to=>out.push({id:++id,day,time:hhmm(start+dur*i),dur,pool:0,to,ok:false,free:false,from:null,reqs:[],due:0})))});
 return out}
const fresh=()=>({res:{},pend:{},ov:{},lot:{},tr:draftTrainings(),trf:{},trfOk:false,hotel:{},own:{},msgs:[],n:0,v:0,at:0,log:[],pools:null,rules:{window:30,cancel:180,mo:135,ma:90,mb:110,to:45,tb:0}});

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

const ORD=['birincisi','ikincisi','üçüncüsü','dördüncüsü'];
const refName=r=>T.teams[r]?teamName(r):`${r[0]} grubu ${ORD[r[1]-1]}`;
// Yönetim ekranı için: belli değilse olası takımlar
const who=(st,r)=>{const p=poss(st,r);return p.length<=3?p.map(t=>teamName(t)).join(', ').replace(/, ([^,]*)$/,' veya $1'):refName(r)};
// Takımlar için: yalnızca kesin bilgi
const oppName=(st,r,l)=>{const t=sure(st,r);return t?teamName(t,l):X(l,'tbd')};
const gName=(g,l='tr')=>X(l,g);
const dayName=(d,l='tr',o={day:'numeric',month:'long',weekday:'long'})=>new Date(T.days[d]+'T12:00:00Z').toLocaleDateString(X(l,'loc'),{...o,timeZone:'UTC'});
const poolName=(st,i,l='tr')=>st.pools?.[i]||X(l,'pools')[i];
const startOf=(day,time)=>Date.parse(`${T.days[day]}T${time}:00+03:00`);

// Takımın kesin satırları; ref verilirse o sırayı alırsa oynayacağı satırlar
function rows(st,team,ref){
 const is=r=>ref?r==ref:sure(st,r)==team,out=[];
 st.tr.forEach(x=>{if(!x.free&&x.to&&is(x.to))out.push({k:'T'+x.id,day:x.day,time:x.time,pool:x.pool,dur:x.dur,tr:x.id,ok:x.ok})});
 M.forEach(m0=>{const i=m0.s.findIndex(is);if(i<0)return;const m=match(st,m0.id);out.push({k:'M'+m.id,id:m.id,day:m.day,time:m.time,pool:m.pool,cap:i,opp:m.s[1-i],g:m.g})});
 return out.sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time))}
// Transfer saatleri: elle girilen varsa o, yoksa genel kural. Örnek kural Aralık 2024 İstanbul tablosundan.
function transfer(st,team,r){if(st.own[team])return null;const R=st.rules,m=mins(r.time),e=st.trf[r.k+':'+team];
 return e||(r.tr?{out:hhmm(m-R.to),back:hhmm(m+r.dur+R.tb)}:{out:hhmm(m-R.mo),arr:hhmm(m-R.ma),back:hhmm(m+R.mb)})}
const trfText=(st,t,r,l)=>{const x=transfer(st,t,r);return x?['out','arr','back'].filter(k=>x[k]).map(k=>`${X(l,k)} ${x[k]}`).join(', ')+(st.trfOk?'':` (${X(l,'draft')})`):''};
const positions=(st,t,as)=>[...table(st,groupOf(t),as).pos[t]].sort();
// Takım bütün grup maçlarını oynadıysa ve sırası kesinse 1-4
function groupFinish(st,t){if(M.some(m=>T.groups[m.g]&&m.s.includes(t)&&!st.res[m.id]))return null;const p=positions(st,t);return p.length==1?p[0]:null}
function finalPlace(st,team){for(const g in T.second){const t=table(st,g);if(t?.pos[team]&&!t.open&&t.pos[team].size==1)return T.second[g].from-1+[...t.pos[team]][0]}return null}
function goesFinal(st,team){const p=finalPlace(st,team),g=finalPlace(st,'GRE');if(!p||!g)return null;return team=='GRE'||p<=(g<=5?6:5)}

const title=(k,l='tr')=>X(l,k=='opp'?'oppT':k);
const RANK=['opp','trn','new','chg','fix'];
function progText(st,team,days,l){let d=0;return rows(st,team).filter(r=>days.includes(r.day)).map(r=>{const h=r.day!=d?(d=r.day,'\n'+dayName(d,l)+'\n'):'';
 return h+`${r.time} `+(r.tr?`${X(l,'train')} (${r.dur} ${X(l,'min')}${r.ok?'':', '+X(l,'draft')})`:`${X(l,'opp')}: ${oppName(st,r.opp,l)}`)+`, ${poolName(st,r.pool,l)}`+(st.own[team]?'':'\n   '+trfText(st,team,r,l))}).join('\n')}
function msgText(st,t,kind,days,link,l){const f=kind=='new'&&groupFinish(st,t);
 return`*${teamName(t,l)}: ${title(kind,l)}*\n${f?X(l,'fin')[f-1]+'\n':''}${progText(st,t,days,l)}\n\n${X(l,'live')}: ${link}`}
const langs=t=>[...new Set([OWN[t],'en','tr'])];
const snap=st=>Object.fromEntries(TEAMS.map(t=>[t,rows(st,t).map(r=>({...r,oppN:r.opp&&(sure(st,r.opp)||''),tx:JSON.stringify(transfer(st,t,r))}))]));
// Değişikliği uygular; programı değişen her takım için tek mesaj hazırlar
function apply(st,change,{now=0,link=t=>t,skip=[]}={}){
 const before=snap(st),done=new Set(Object.keys(st.res).map(k=>'M'+k));change(st);st.v++;st.at=now;const after=snap(st),out=[];
 for(const t of TEAMS){
  const B=new Map(before[t].map(r=>[r.k,r])),A=new Map(after[t].map(r=>[r.k,r])),days=new Set;let rank=-1;const hit=(r,k)=>{days.add(r.day);rank=Math.max(rank,RANK.indexOf(k))};
  for(const[k,a]of A){if(st.res[a.id])continue;const b=B.get(k);
   if(!b)hit(a,a.tr?'trn':before[t].some(x=>x.id&&!done.has(x.k)&&!A.has(x.k))?'fix':'new');
   else if(b.time!=a.time||b.pool!=a.pool||b.dur!=a.dur||b.tx!=a.tx)hit(a,'chg');
   else if(b.oppN!=a.oppN)hit(a,b.oppN?'fix':'opp')}
  for(const[k,b]of B)if(!A.has(k))hit(b,b.id?'fix':'chg');
  if(rank<0||skip.includes(t))continue;
  // Sıra kesinleştiğinde gelen antrenmanlar "talep" sayılmaz
  let kind=RANK[rank];
  const old=st.msgs.find(m=>m.t==t&&!m.sent);if(old){old.days.forEach(d=>days.add(d));if(RANK.indexOf(old.kind)>rank)kind=old.kind;st.msgs=st.msgs.filter(m=>m!=old)}
  if(kind=='trn'&&days.size>1)kind='new';
  const ds=[...days].sort(),m={n:++st.n,t,kind,days:ds,at:now,sent:false,seen:false,l:OWN[t],text:Object.fromEntries(langs(t).map(l=>[l,msgText(st,t,kind,ds,link(t),l)]))};
  st.msgs.unshift(m);out.push(m)}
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
const canAsk=(st,x,team,now)=>x.free&&x.from!=team&&slotStart(x)>now&&!x.reqs.includes(team)&&!clashTeam(st,team,x);
const trainsOn=(st,t,d)=>rows(st,t).some(r=>r.tr&&r.day==d);
// Kazanan: o gün antrenmanı olmayanlar önce, eşitlikte kura
function pick(st,x,rnd=Math.random){let c=x.reqs.filter(t=>!clashTeam(st,t,x));const none=c.filter(t=>!trainsOn(st,t,x.day));if(none.length)c=none;return c.length?c[rnd()*c.length|0]:null}
const isDue=(st,x,now)=>x.free&&x.reqs.length&&(now>=x.due||slotStart(x)-now<72e5);
function give(x,t){x.to=t;x.free=false;x.from=null;x.reqs=[];x.due=0}
function poolClash(st,day,pool,time,dur,self){const a=mins(time),b=a+dur;
 for(const m0 of M){const m=match(st,m0.id);if(m.day==day&&m.pool==pool&&self!='M'+m.id&&a<mins(m.time)+MDUR&&mins(m.time)<b)return`${m.time} ${who(st,m.s[0])} – ${who(st,m.s[1])} maçı`}
 let same=0;for(const x of st.tr)if(x.day==day&&x.pool==pool&&self!='T'+x.id&&a<mins(x.time)+x.dur&&mins(x.time)<b){if(x.time==time&&x.dur==dur&&++same<2)continue;return`${x.time} antrenmanı`}
 return''}
const canEnter=(st,m)=>m.s.every(r=>sure(st,r));
const canFix=(st,m)=>!T.groups[m.g]||!M.some(x=>!T.groups[x.g]&&st.res[x.id]);
