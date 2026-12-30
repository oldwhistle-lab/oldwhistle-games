// Turnuva motoru: DOM kullanmaz. T (veri.js) üzerinden çalışır.
const mins=t=>+t.slice(0,2)*60+ +t.slice(3),hhmm=n=>String(n/60|0).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const TEAMS=Object.keys(T.teams),MDUR=90;
const M=T.matches.map(([day,time,a,b,g],i)=>({id:i+1,day,time,pool:0,s:[a,b],g}));
const match=(st,id)=>({...M[id-1],...(st.ov[id]||{})});
const groupOf=t=>Object.keys(T.groups).find(g=>T.groups[g].includes(t));
const winSide=r=>(r.h==r.a?r.ph>r.pa:r.h>r.a)?0:1;
const ptsOf=r=>r.h==r.a?(r.ph>r.pa?[2,1]:[1,2]):r.h>r.a?[3,0]:[0,3];
// Bir antrenman günü: her maçın iki tarafı, maç sırasına göre. Saatler TASLAK.
function draftTrainings(){
 let id=0;const out=[];
 T.days.forEach((d,day)=>{if(!d)return;
  const ms=M.filter(m=>m.day==day),refs=ms.length?ms.flatMap(m=>m.s):['A1','B1','A2','B2','A3','B3','A4','B4'];
  const dur=day==6?30:45,start=ms.length?480:600;
  refs.forEach((to,i)=>out.push({id:++id,day,time:hhmm(start+dur*(i>>1)),dur,pool:i%2,to,free:false,from:null,reqs:[],due:0}))});
 return out}
const fresh=()=>({res:{},pend:{},ov:{},lot:{},tr:draftTrainings(),trOk:false,msgs:[],n:0,v:0,at:0,log:[],pools:null,rules:{window:30,cancel:180}});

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
const refName=(r,l=0)=>T.teams[r]?.[l]??(l?`${ORDE[r[1]-1]} in Group ${r[0]}`:`${r[0]} grubu ${ORD[r[1]-1]}`);
const join=(a,l)=>a.join(', ').replace(/, ([^,]*)$/,(l?' or ':' veya ')+'$1');
const who=(st,r,l=0)=>{const p=poss(st,r);return p.length<=3?join(p.map(t=>T.teams[t][l]),l):refName(r,l)};
const gName=(g,l=0)=>T.groups[g]?(l?'Group '+g:g+' grubu'):g=='1'?(l?'Places 1–4':'1–4. sıra grubu'):(l?'Places 5–8':'5–8. sıra grubu');
const dayName=(d,l=0,o={day:'numeric',month:'long',weekday:'long'})=>new Date(T.days[d]+'T12:00:00Z').toLocaleDateString(l?'en-GB':'tr-TR',{...o,timeZone:'UTC'});
const poolName=(st,i,l=0)=>st.pools?.[i]||(l?T.poolsEn:T.pools)[i];
const startOf=(day,time)=>Date.parse(`${T.days[day]}T${time}:00+03:00`);

// Takımın kesin satırları; ref verilirse o sırayı alırsa oynayacağı satırlar
function rows(st,team,ref){
 const is=r=>ref?r==ref:sure(st,r)==team,out=[];
 st.tr.forEach(x=>{if(!x.free&&x.to&&is(x.to))out.push({k:'T'+x.id,day:x.day,time:x.time,pool:x.pool,dur:x.dur,tr:x.id})});
 M.forEach(m0=>{const i=m0.s.findIndex(is);if(i<0)return;const m=match(st,m0.id);out.push({k:'M'+m.id,id:m.id,day:m.day,time:m.time,pool:m.pool,cap:i,opp:m.s[1-i],g:m.g})});
 return out.sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time))}
const positions=(st,t,as)=>[...table(st,groupOf(t),as).pos[t]].sort();
function outlook(st,team){ // bugünkü grup maçına göre sıralar
 const ps=positions(st,team);if(ps.length<2)return null;
 const m=M.find(m=>T.groups[m.g]&&m.s.includes(team)&&!st.res[m.id]),left=table(st,groupOf(team)).open;
 const wl=m&&left<=2?['win','lose'].map(k=>({k,ps:positions(st,team,{id:m.id,w:k=='win'?team:m.s.find(x=>x!=team)})})):null;
 return{ps,m,wl}}
function finalPlace(st,team){for(const g in T.second){const t=table(st,g);if(t?.pos[team]&&!t.open&&t.pos[team].size==1)return T.second[g].from-1+[...t.pos[team]][0]}return null}
function goesFinal(st,team){const p=finalPlace(st,team),g=finalPlace(st,'GRE');if(!p||!g)return null;return team=='GRE'||p<=(g<=5?6:5)}
const place2=(st,team)=>{for(const g in T.second){const t=table(st,g);if(t?.pos[team])return[...t.pos[team]].sort().map(p=>p+T.second[g].from-1)}return null};

const TITLE={new:['programınız kesinleşti','your schedule is confirmed'],opp:['rakibiniz belli oldu','your opponent is confirmed'],chg:['PROGRAM DEĞİŞİKLİĞİ','SCHEDULE CHANGE'],fix:['DÜZELTME, önceki mesaj geçersiz','CORRECTION, ignore the previous message'],trn:['antrenman talebiniz onaylandı','your training request is confirmed'],free:['Boş antrenman saati','Training slot available']};
const RANK=['opp','trn','new','chg','fix'];
function progText(st,team,days,l){let d=0;return rows(st,team).filter(r=>days.includes(r.day)).map(r=>{const h=r.day!=d?(d=r.day,'\n'+dayName(d,l)+'\n'):'';
 return h+(r.tr?`${r.time} ${l?'Training':'Antrenman'} (${r.dur} ${l?'min':'dk'}${st.trOk?'':l?', draft':', taslak'})`:`${r.time} ${l?'Match vs':'Maç, rakip'} ${who(st,r.opp,l)}`)+`, ${poolName(st,r.pool,l)}`}).join('\n')}
const msgText=(st,t,kind,days,link,l)=>`*${T.teams[t][l]}: ${TITLE[kind][l]}*\n${progText(st,t,days,l)}\n\n${l?'Live schedule':'Güncel program'}: ${link}`;
const snap=st=>Object.fromEntries(TEAMS.map(t=>[t,rows(st,t).map(r=>({...r,oppN:r.opp&&who(st,r.opp)}))]));
// Değişikliği uygular; programı değişen her takım için tek mesaj hazırlar
function apply(st,change,{now=0,link=t=>t,skip=[]}={}){
 const before=snap(st),done=new Set(Object.keys(st.res).map(k=>'M'+k));change(st);st.v++;st.at=now;const after=snap(st),out=[];
 for(const t of TEAMS){
  const B=new Map(before[t].map(r=>[r.k,r])),A=new Map(after[t].map(r=>[r.k,r])),days=new Set;let rank=-1;const hit=(r,k)=>{days.add(r.day);rank=Math.max(rank,RANK.indexOf(k))};
  for(const[k,a]of A){if(st.res[a.id])continue;const b=B.get(k);
   if(!b)hit(a,a.tr?'trn':before[t].some(x=>x.id&&!done.has(x.k)&&!A.has(x.k))?'fix':'new');
   else if(b.time!=a.time||b.pool!=a.pool||b.dur!=a.dur)hit(a,'chg');
   else if(b.oppN!=a.oppN)hit(a,poss(st,a.opp).length==1&&b.oppN.length>=a.oppN.length||b.oppN.includes(' veya ')||b.oppN.includes(' grubu ')?'opp':'fix')}
  for(const[k,b]of B)if(!A.has(k))hit(b,b.id?'fix':'chg');
  if(rank<0||skip.includes(t))continue;
  // Sıra kesinleştiğinde gelen antrenmanlar "talep" sayılmaz
  let kind=RANK[rank];
  const old=st.msgs.find(m=>m.t==t&&!m.sent);if(old){old.days.forEach(d=>days.add(d));if(RANK.indexOf(old.kind)>rank)kind=old.kind;st.msgs=st.msgs.filter(m=>m!=old)}
  if(kind=='trn'&&days.size>1)kind='new';
  const ds=[...days].sort(),m={n:++st.n,t,kind,days:ds,at:now,sent:false,seen:false,l:1,text:[0,1].map(l=>msgText(st,t,kind,ds,link(t),l))};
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
 for(const x of st.tr)if(x.day==day&&x.pool==pool&&self!='T'+x.id&&a<mins(x.time)+x.dur&&mins(x.time)<b)return`${x.time} antrenmanı`;
 return''}
const canEnter=(st,m)=>m.s.every(r=>sure(st,r));
const canFix=(st,m)=>!T.groups[m.g]||!M.some(x=>!T.groups[x.g]&&st.res[x.id]);
