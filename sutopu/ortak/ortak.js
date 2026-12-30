// Ortak kayıt ve yardımcılar. Denemede kayıt yalnızca bu tarayıcıda durur; ortak sunucuya geçerken load/save değişecek.
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let st;
function load(){try{const s=JSON.parse(localStorage.getItem(T.key));if(s&&s.res&&s.tr&&s.msgs&&s.rules)return st=s}catch{}return st=fresh()}
function save(){try{localStorage.setItem(T.key,JSON.stringify(st))}catch{toast('Kaydedilemedi: tarayıcı kaydı kapalı.')}}
const linkOf=(t,rep)=>new URL('takim.html#'+t+(rep?'-sorumlu':''),location.href).href;
// Her değişiklik önce en güncel kaydı okur, böylece açık diğer sekmeyi ezmez.
function mutate(f,opt={}){load();const o=apply(st,f,{now:Date.now(),link:t=>linkOf(t),...opt});if(opt.note)note(st,clock(Date.now())+' '+opt.note,Date.now());save();render();return o}
function edit(f,n){load();f(st);if(n)note(st,clock(Date.now())+' '+n,Date.now());save();render()}
const slotName=x=>`${dayName(x.day,'tr',{day:'numeric',month:'short'})} ${x.time}`;
const waUrl=(text,tel)=>`https://wa.me/${phone(tel)}?text=${encodeURIComponent(text)}`;
let tt;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3500)}
const clock=(ms,l='tr')=>new Date(ms).toLocaleTimeString(X(l,'loc'),{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
const stamp=(ms,l='tr')=>new Date(ms).toLocaleString(X(l,'loc'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Istanbul'});
// Süresi dolan talepleri sonuçlandırır
function settle(){load();for(let i=0;i<99;i++){const x=st.tr.find(x=>isDue(st,x,Date.now()));if(!x)return;const t=pick(st,x),f=s=>s.tr.find(y=>y.id==x.id);if(t)mutate(s=>award(s,f(s),t),{note:`Boş antrenman verildi: ${slotName(x)}, ${teamName(t)}`});else edit(s=>Object.assign(f(s),{reqs:[],due:0}))}}
addEventListener('storage',e=>{if(e.key==T.key){load();if(!document.activeElement?.matches('input'))render()}});
setInterval(settle,20000);
function render(){const f=document.activeElement?.id;draw();if(f)$(f)?.focus()}
