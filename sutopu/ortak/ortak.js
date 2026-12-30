// Ortak kayıt ve yardımcılar. Denemede kayıt yalnızca bu tarayıcıda durur; ortak sunucuya geçerken load/save değişecek.
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let st;
function load(){try{const s=JSON.parse(localStorage.getItem(T.key));if(s&&s.res&&s.tr&&s.msgs&&s.rules){s.rules.pc??=60;return st=s}}catch{}return st=fresh()}
function save(){try{localStorage.setItem(T.key,JSON.stringify(st))}catch{toast(L('Kaydedilemedi: tarayıcı kaydı kapalı.','Not saved: browser storage is off.'))}}
const linkOf=(t,rep)=>CREW[t]?new URL(CREW[t].f,location.href).href:new URL('takim.html#'+t+(rep?'-sorumlu':''),location.href).href;
// Her değişiklik önce en güncel kaydı okur, böylece açık diğer sekmeyi ezmez.
function mutate(f,opt={}){load();const o=apply(st,f,{now:Date.now(),link:t=>linkOf(t),...opt});if(opt.note)note(st,clock(Date.now())+' '+opt.note,Date.now());save();render();return o}
function edit(f,n){load();f(st);if(n)note(st,clock(Date.now())+' '+n,Date.now());save();render()}
const slotName=x=>`${dayName(x.day,AL,{day:'numeric',month:'short'})} ${x.time}`;
const waUrl=(text,tel)=>`https://wa.me/${phone(tel)}?text=${encodeURIComponent(text)}`;
let tt;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3500)}
const clock=(ms,l=AL)=>new Date(ms).toLocaleTimeString(X(l,'loc'),{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
const stamp=(ms,l=AL)=>new Date(ms).toLocaleString(X(l,'loc'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
// Süresi dolan talepleri sonuçlandırır
function settle(){load();for(let i=0;i<99;i++){const x=st.tr.find(x=>isDue(st,x,Date.now()));if(!x)return;const t=pick(st,x),f=s=>s.tr.find(y=>y.id==x.id);if(t)mutate(s=>award(s,f(s),t),{note:`${L('Boş antrenman verildi','Free training given')}: ${slotName(x)}, ${teamName(t)}`});else edit(s=>Object.assign(f(s),{reqs:[],due:0}))}}
addEventListener('storage',e=>{if(e.key==T.key){load();if(!document.activeElement?.matches('input'))render()}});
setInterval(settle,20000);
function render(){const f=document.activeElement?.id;draw();if(f)$(f)?.focus()}

// Eski sayfaya bakılmasın: sekmeye her dönüşte veri yeniden okunur; sayfa 1 saatten eskiyse baştan yüklenir.
// Yazılmakta olan bir giriş varsa (busy) yükleme, giriş bitene kadar bekler.
let busy=()=>false;const BORN=Date.now(),OLD=36e5,typing=()=>{const a=document.activeElement;return busy()||!!a&&(a.matches('.box select')||a.tagName=='INPUT'&&a.type!='checkbox'&&a.value!==a.defaultValue)};
function freshen(age=Date.now()-BORN){if(document.hidden)return'';if(typing())return'yazılıyor';if(age>=OLD){location.reload();return'yenilendi'}const v=JSON.stringify(st);load();if(JSON.stringify(st)!=v)render();return'güncel'}
document.addEventListener('visibilitychange',()=>freshen());
addEventListener('focus',()=>freshen());
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
setInterval(()=>{if(Date.now()-BORN>=OLD)freshen()},60000);
