// Takım sayfası: yalnızca kesinleşen bilgiyi, takımın kendi dilinde veya İngilizce gösterir.
let team,rep=false,l='en',eng=false,confirmId=null;const x_=k=>X(l,k);
try{const v=localStorage.getItem('sutopu-dil');eng=v?v=='en':!!document.body.dataset.crew}catch{}
const today=()=>new Date(Date.now()+108e5).toISOString().slice(0,10);
const rel=d=>{const n=Math.round((Date.parse(T.days[d])-Date.parse(today()))/864e5);return n==0?', '+x_('today'):n==1?', '+x_('tomorrow'):''};
function evs(rs){let d=0;const tx=transfers(st,team);const now=Date.now();return rs.map(r=>{const h=r.day!=d?(d=r.day,`<div class="day">${dayName(d,l)}${rel(d)}</div>`):'',x=r.tr&&st.tr.find(x=>x.id==r.tr);
 const act=rep&&x&&canCancel(st,x,team,now)?(confirmId==x.id?`<button class="go" data-cancel="${x.id}">${x_('sureC')}</button>`:`<button data-ask="${x.id}">${x_('cancel')}</button>`):'';
 return h+`<div class="ev"><strong>${r.time}</strong><div>${r.tr?`${x_('train')}, ${r.dur} ${x_('min')}`:`<b>${x_('opp')}: ${oppName(st,r.opp,l)}</b>`}<span>${esc(poolName(st,r.pool,l))}${r.tr?(r.ok?'':', '+x_('draft')):`, ${gName(r.g,l)}, ${x_(r.cap?'blue':'white')}`}</span>${trfLine(tx[r.k])}</div>${act}</div>`}).join('')}
const trfLine=x=>x?`<div class="trf">${TK.filter(k=>x[k]).map(k=>`<span>${x_(k)} <b>${x[k]}</b></span>`).join('')}${x.stay?`<span>${x_('stay')}</span>`:''}${st.live?'':`<span>${x_('draft')}</span>`}</div>`:'';
// Hakem ve delege sayfası: bütün maçlar, günün ilk ve son maçına göre transfer
function crewEvs(rs){let d=0;const tx=transfers(st,team);return rs.map(r=>(r.day!=d?(d=r.day,`<div class="day">${dayName(d,l)}${rel(d)}</div>`):'')+`<div class="ev"><strong>${r.time}</strong><div><b>${pairName(st,r,l)||x_('tbd')}</b><span>${esc(poolName(st,r.pool,l))}, ${gName(r.g,l)}</span>${trfLine(tx[r.k])}</div></div>`).join('')}
const staffCard=()=>!st.own[team]&&staff(st,team).length?`<div class="card">${staff(st,team).map(p=>`<div class="ev staff"><div><b>${esc(p.name)}</b><span>${x_(p.k)}</span></div>${p.tel?`<div class="row"><a class="btn" href="tel:+${p.tel}">${x_('call')}</a><a class="btn" href="https://wa.me/${p.tel}" target="_blank" rel="noopener">WhatsApp</a></div>`:''}</div>`).join('')}</div>`:'';
const chk=()=>`<p class="small gap">${x_('chk')} ${clock(BORN,l)}</p>`;
function drawCrew(){const all=rows(st,team),up=all.filter(r=>!st.res[r.id]),done=all.filter(r=>st.res[r.id]).reverse(),msg=st.msgs.find(m=>m.t==team&&m.sent);
 $('body').innerHTML=`<h2>${teamName(team,l)}</h2><p class="small">${st.at?x_('last')+' '+stamp(st.at,l):x_('loaded')}</p>${st.hotel[team]?`<p class="small">${esc(st.hotel[team])}</p>`:''}`
 +(msg&&!msg.seen?`<div class="ack row"><span>${x_('upd')}</span><button class="go" data-seen>${x_('ok')}</button></div>`:'')
 +(up.length?`<h3>${x_('conf')}</h3><div class="card">${crewEvs(up)}</div>`:'')+staffCard()
 +(done.length?`<h3>${x_('res')}</h3><div class="card">${done.map(m=>{const r=st.res[m.id];return`<div class="ev"><strong>${r.h}–${r.a}</strong><div>${pairName(st,m,l)}<span>${dayName(m.day,l)}${r.h==r.a?`, ${x_('pen')} ${r.ph}–${r.pa}`:''}</span></div></div>`}).join('')}</div>`:'')+chk()}
function draw(){
 const own=CREW[team]?'tr':team?OWN[team]:'en';l=eng?'en':own;
 document.documentElement.lang={sr:'sr-Latn',cnr:'cnr'}[l]||l;$('langs').hidden=own=='en';$('langs').textContent=DIL[l=='en'?own:'en'].name;$('ttl').textContent=x_('cup');$('trial').textContent=x_('trial');
 if(!team){$('body').innerHTML=`<h2 style="font-size:28px">Choose your team</h2><div class="pick">${TEAMS.map(t=>`<a class="btn" href="#${t}">${teamName(t,OWN[t])}</a>`).join('')}</div>`;return}
 if(CREW[team])return drawCrew();
 const now=Date.now(),all=rows(st,team),over=r=>r.id?st.res[r.id]:startOf(r.day,r.time)+r.dur*6e4<now||all.some(m=>m.id&&m.day==r.day&&st.res[m.id]);
 const up=all.filter(r=>!over(r)),done=all.filter(r=>r.id&&st.res[r.id]),msg=st.msgs.find(m=>m.t==team&&m.sent),gf=groupFinish(st,team),fp=finalPlace(st,team),q=goesFinal(st,team);
 let h=`<h2>${teamName(team,l)}</h2><p class="small">${st.at?x_('last')+' '+stamp(st.at,l):x_('loaded')}</p>${st.hotel[team]?`<p class="small">${esc(st.hotel[team])}</p>`:''}`;
 if(rep&&msg&&!msg.seen)h+=`<div class="ack row"><span>${x_('upd')}</span><button class="go" data-seen>${x_('ok')}</button></div>`;
 if(fp)h+=`<div class="card next" style="margin-top:20px"><b>${x_('place')}: ${fp}</b>${q==null?'':`<div class="pad">${x_(q?'yes':'no')}</div>`}</div>`;
 else if(gf)h+=`<p class="fin">${x_('fin')[gf-1]}</p>`;
 if(up.length)h+=`<h3>${x_(gf?'prog':'conf')}</h3><div class="card">${evs(up)}</div>`;
 if(rep)h+=staffCard();
 if(!gf&&positions(st,team).length>1)h+=`<p class="small">${x_('wait')}</p>`;
 const seen={},rk=x=>x.reqs.includes(team)?0:x.from==team?1:2,fr=st.tr.filter(x=>x.free&&slotStart(x)>now).sort((a,b)=>rk(a)-rk(b)).filter(x=>{const k=[x.day,x.time,x.pool,x.dur];return!seen[k]&&(seen[k]=1)}).sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time));
 if(rep&&fr.length)h+=`<h3>${x_('free')}</h3><div class="card">${fr.map(x=>{const mine=x.from==team,asked=x.reqs.includes(team),c=clashTeam(st,team,x);
  return`<div class="ev"><strong>${x.time}</strong><div>${dayName(x.day,l)}<span>${x.dur} ${x_('min')}, ${esc(poolName(st,x.pool,l))}${mine?', '+x_('mine'):asked?`, ${x_('asked')} ${clock(x.due,l)}`:c?', '+x_(c=='tr'?'ovl':'near'):''}</span></div>${mine?`<button data-undo="${x.id}">${x_('undo')}</button>`:asked?`<button data-unask="${x.id}">${x_('with')}</button>`:c?'':`<button class="go" data-req="${x.id}">${x_('req')}</button>`}</div>`}).join('')}</div>`;
 if(rep&&up.some(r=>r.tr))h+=`<p class="small">${x_('limit').replace('{n}',st.rules.cancel)}</p>`;
 if(done.length)h+=`<h3>${x_('res')}</h3><div class="card">${done.reverse().map(m=>{const r=st.res[m.id],s=m.cap?[r.a,r.h,r.pa,r.ph]:[r.h,r.a,r.ph,r.pa];return`<div class="ev"><strong>${s[0]}–${s[1]}</strong><div>${oppName(st,m.opp,l)}<span>${dayName(m.day,l)}${r.h==r.a?`, ${x_('pen')} ${s[2]}–${s[3]}`:''}</span></div></div>`}).join('')}</div>`;
 $('body').innerHTML=h+chk()}
const slot=(s,id)=>s.tr.find(x=>x.id==id);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,now=Date.now();
 if(b.id=='langs'){eng=!eng;try{localStorage.setItem('sutopu-dil',eng?'en':'own')}catch{}render();return}
 if(!rep)return;load();const late=()=>{render();toast(x_('tL'))};
 if('seen'in d)edit(s=>s.msgs.filter(m=>m.t==team&&m.sent).forEach(m=>m.seen=true));
 else if(d.ask){confirmId=+d.ask;render()}
 else if(d.cancel){confirmId=null;if(!canCancel(st,slot(st,d.cancel),team,now))return late();mutate(s=>cancel(s,slot(s,d.cancel),team,now),{skip:[team],note:`${teamName(team)} antrenmanını iptal etti: ${slotName(slot(st,d.cancel))}`});toast(x_('tC'))}
 else if(d.undo){if(!canTakeBack(slot(st,d.undo),team))return late();mutate(s=>takeBack(slot(s,d.undo)),{skip:[team],note:`${teamName(team)} iptalini geri aldı: ${slotName(slot(st,d.undo))}`});toast(x_('tB'))}
 else if(d.req){if(!canAsk(st,slot(st,d.req),team,now))return late();edit(s=>ask(s,slot(s,d.req),team,now),`${teamName(team)} boş saati istedi: ${slotName(slot(st,d.req))}`);toast(x_('tR'));settle()}
 else if(d.unask)edit(s=>{const x=slot(s,d.unask);x.reqs=x.reqs.filter(t=>t!=team)})});
function route(){const c=document.body.dataset.crew;if(c){team=c;rep=true;load();render();return}
 const m=location.hash.slice(1).match(/^([A-Z]{3})(-sorumlu)?$/);team=m&&T.teams[m[1]]?m[1]:null;rep=!!(team&&m[2]);confirmId=null;load();render();scrollTo(0,0)}
addEventListener('hashchange',route);route();settle();
