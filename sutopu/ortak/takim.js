let team,rep=false,l=1,confirmId=null;const L=(a,b)=>l?b:a;
try{l=localStorage.getItem('sutopu-dil')==='0'?0:1}catch{}
const today=()=>new Date(Date.now()+108e5).toISOString().slice(0,10);
const rel=d=>{const n=Math.round((Date.parse(T.days[d])-Date.parse(today()))/864e5);return n==0?L(', bugün',', today'):n==1?L(', yarın',', tomorrow'):''};
function evs(rs){let d=0;const now=Date.now();return rs.map(r=>{const h=r.day!=d?(d=r.day,`<div class="day">${dayName(d,l)}${rel(d)}</div>`):'',x=r.tr&&st.tr.find(x=>x.id==r.tr);
 const act=rep&&x&&canCancel(st,x,team,now)?(confirmId==x.id?`<button class="go" data-cancel="${x.id}">${L('Evet, iptal et','Yes, cancel')}</button>`:`<button data-ask="${x.id}">${L('İptal et','Cancel')}</button>`):'';
 return h+`<div class="ev"><strong>${r.time}</strong><div>${r.tr?`${L('Antrenman','Training')}, ${r.dur} ${L('dk','min')}`:`<b>${L('Rakip','vs')} ${who(st,r.opp,l)}</b>`}<span>${esc(poolName(st,r.pool,l))}${r.tr?(st.trOk?'':L(', taslak saat',', draft time')):`, ${gName(r.g,l)}, ${r.cap?L('mavi bone','blue caps'):L('beyaz bone','white caps')}`}</span></div>${act}</div>`}).join('')}
const ordp=p=>l?['1st','2nd','3rd','4th','5th','6th','7th','8th'][p-1]:p+'.';
function draw(){document.documentElement.lang=l?'en':'tr';$('langs').textContent=l?'Türkçe':'English';$('ttl').textContent=T.ad[l];$('trial').textContent=L('Deneme sayfası, resmi program değildir.','Test page, not the official schedule.');
 if(!team){$('body').innerHTML=`<h2 style="font-size:28px">${L('Takımınızı seçin','Choose your team')}</h2><div class="pick">${TEAMS.map(t=>`<a class="btn" href="#${t}">${T.teams[t][l]}</a>`).join('')}</div>`;return}
 const now=Date.now(),all=rows(st,team),up=all.filter(r=>!(r.id&&st.res[r.id])&&!(r.tr&&startOf(r.day,r.time)+r.dur*6e4<now)&&!(r.tr&&all.some(m=>m.id&&m.day==r.day&&st.res[m.id]))),done=all.filter(r=>r.id&&st.res[r.id]),msg=st.msgs.find(m=>m.t==team&&m.sent),o=outlook(st,team),g=groupOf(team);
 let h=`<h2>${T.teams[team][l]}</h2><p class="small">${st.at?L('Son güncelleme ','Last update ')+stamp(st.at,l):L('Resmi maç programı yüklendi','Official match schedule loaded')}</p>`;
 if(rep&&msg&&!msg.seen)h+=`<div class="ack row"><span>${L('Programınız güncellendi.','Your schedule was updated.')}</span><button class="go" data-seen>${L('Gördüm','Got it')}</button></div>`;
 const fp=finalPlace(st,team),gf=goesFinal(st,team);
 if(fp)h+=`<div class="card next" style="margin-top:20px"><b>${L('Turnuva sıralaması: ','Final place: ')}${ordp(fp)}</b>${gf==null?'':`<div class="pad">${gf?L('Atina finallerine katılıyor.','Qualified for the World Cup Final in Athens.'):L('Atina finallerine katılamıyor.','Not qualified for the World Cup Final in Athens.')}</div>`}</div>`;
 if(up.length)h+=`<h3>${L('Kesin program','Confirmed schedule')}</h3><div class="card">${evs(up)}</div>`;
 if(o){const left=table(st,g).open,pl=ps=>ps.map(ordp).join(', ');
  h+=`<h3>${L('Gruptan sonra ne olacak?','What happens after the group?')}</h3><p style="margin-bottom:10px">${o.wl?o.wl.map(w=>`<b>${w.k=='win'?L('Kazanırsak','If we win'):L('Kaybedersek','If we lose')}:</b> ${pl(w.ps)}`).join('<br>'):o.m?L('Gruptaki sıra, sonraki üç günün programını belirler.','Your group place decides the next three days.'):`${L('Grubun kalan maçı bekleniyor','Waiting for the last group match')}: ${M.filter(m=>m.g==g&&!st.res[m.id]).map(m=>m.s.map(t=>T.teams[t][l]).join(' – ')+' '+match(st,m.id).time).join(', ')}`}</p>${o.ps.map(p=>`<div class="card"><b>${l?`If we finish ${ordp(p)}`:`Grubu ${p}. bitirirsek`}</b>${evs(rows(st,team,g+p))}</div>`).join('')}`}
 else if(!fp){const p=place2(st,team);if(p&&p.length<4)h+=`<p class="small">${L('Hâlâ mümkün olan sıralar','Places still possible')}: ${p.map(ordp).join(', ')}</p>`}
 const fr=st.tr.filter(x=>x.free&&slotStart(x)>now).sort((a,b)=>a.day-b.day||mins(a.time)-mins(b.time));
 if(fr.length)h+=`<h3>${L('Boş antrenman saatleri','Free training slots')}</h3><div class="card">${fr.map(x=>{const mine=x.from==team,asked=x.reqs.includes(team),c=clashTeam(st,team,x);
  return`<div class="ev"><strong>${x.time}</strong><div>${dayName(x.day,l)}<span>${x.dur} ${L('dk','min')}, ${esc(poolName(st,x.pool,l))}${rep&&mine?L(', siz iptal ettiniz',', cancelled by you'):rep&&asked?`, ${L('talebiniz alındı, karar','requested, decision at')} ${clock(x.due,l)}`:rep&&c?(c=='tr'?L(', diğer antrenmanınızla çakışıyor',', overlaps your training'):L(', maçınıza çok yakın',', too close to your match')):''}</span></div>${!rep?'':mine?`<button data-undo="${x.id}">${L('Geri al','Undo')}</button>`:asked?`<button data-unask="${x.id}">${L('Vazgeç','Withdraw')}</button>`:c?'':`<button class="go" data-req="${x.id}">${L('Talep et','Request')}</button>`}</div>`}).join('')}</div>`;
 if(rep)h+=`<p class="small">${L(`Antrenman, başlamadan en geç ${st.rules.cancel} dakika önce iptal edilebilir.`,`Training can be cancelled up to ${st.rules.cancel} minutes before it starts.`)}</p>`;
 if(done.length)h+=`<h3>${L('Sonuçlar','Results')}</h3><div class="card">${done.reverse().map(m=>{const r=st.res[m.id],s=m.cap?[r.a,r.h,r.pa,r.ph]:[r.h,r.a,r.ph,r.pa];return`<div class="ev"><strong>${s[0]}–${s[1]}</strong><div>${who(st,m.opp,l)}<span>${dayName(m.day,l)}${r.h==r.a?`, ${L('penaltılar','shootout')} ${s[2]}–${s[3]}`:''}</span></div></div>`}).join('')}</div>`;
 $('body').innerHTML=h}
const slot=(s,id)=>s.tr.find(x=>x.id==id);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,now=Date.now();
 if(b.id=='langs'){l=1-l;try{localStorage.setItem('sutopu-dil',l)}catch{}render();return}
 if(!rep)return;load();const late=()=>{render();toast(L('Bu saat artık uygun değil.','This slot is no longer available.'))};
 if('seen'in d)edit(s=>s.msgs.filter(m=>m.t==team&&m.sent).forEach(m=>m.seen=true));
 else if(d.ask){confirmId=+d.ask;render()}
 else if(d.cancel){confirmId=null;if(!canCancel(st,slot(st,d.cancel),team,now))return late();mutate(s=>cancel(s,slot(s,d.cancel),team,now),{skip:[team]});toast(L('Antrenman iptal edildi, saat talebe açıldı.','Training cancelled. Other teams can now request it.'))}
 else if(d.undo){if(!canTakeBack(slot(st,d.undo),team))return late();mutate(s=>takeBack(slot(s,d.undo)),{skip:[team]});toast(L('Antrenmanınız geri alındı.','Your training is back.'))}
 else if(d.req){if(!canAsk(st,slot(st,d.req),team,now))return late();edit(s=>slot(s,d.req).reqs.push(team));toast(L('Talebiniz alındı.','Request received.'));settle()}
 else if(d.unask)edit(s=>{const x=slot(s,d.unask);x.reqs=x.reqs.filter(t=>t!=team)})});
function route(){const m=location.hash.slice(1).match(/^([A-Z]{3})(-sorumlu)?$/);team=m&&T.teams[m[1]]?m[1]:null;rep=!!(team&&m[2]);confirmId=null;load();render();scrollTo(0,0)}
addEventListener('hashchange',route);route();settle();
