let noted=false,missed=load();
const $=i=>document.getElementById(i),{wine,open}=document.body.dataset;setRanks(JSON.parse(document.body.dataset.ranks));
let a={wine,open},hist=[],now=null;
function draw(){const s=step(a);for(const b of $('stock').children)b.setAttribute('aria-pressed',b.dataset.v===a.stock);$('out').hidden=!s;$('hint').hidden=!!s;now=s;drawMiss();if(!s)return;
 $('act').hidden=!!s.key;$('fact').hidden=!!s.key||!$('fact').textContent||!(a.use==='gift'||a.first==='gift');
 $('lab').textContent=s.key?'이렇게 물어보면 됩니다':'이렇게 추천하면 됩니다';const [x,n,o,z]=s.parts||[];$('line').replaceChildren(...(n?[x]:s.line.split(/(?<=습니다\.) /)).map(t=>{const e=document.createElement('span');e.className='row';e.textContent=t;return e}));if(n){const b=document.createElement('strong');const j=document.createElement('span');b.textContent=n;j.textContent=o;j.className='josa';b.append(j);$('line').append(' ',b,' ',z)}$('ask').hidden=!s.key;$('alt').hidden=!!s.key;
 if(!s.key)$('alt').replaceChildren(...s.info.map(x=>{const e=document.createElement('span');e.textContent=x;return e}));
 $('tag').hidden=!!s.key;if(!s.key){$('tn').textContent=s.tag.n;$('ts').textContent=s.tag.sub;$('tp').textContent=s.tag.p}
 $('ans').replaceChildren(...Object.entries(s.opt||{}).map(([v,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{a[s.key]=v;hist.push([s.key,t]);draw()};return b}));
 $('log').textContent=hist.map(x=>x[1]).join(' → ');$('back').hidden=!hist.length}
$('stock').onclick=e=>{const v=e.target.dataset.v;if(v){noted=false;a={wine,open,stock:v};hist=[];draw()}};
$('back').onclick=()=>{delete a[hist.pop()[0]];draw()};
for(const v of location.hash.slice(1).split(',').filter(Boolean)){if(!a.stock){if(v==='yes'||v==='no')a.stock=v;continue}const s=step(a);if(!s.key||!s.opt[v])break;hist.push([s.key,s.opt[v]]);a[s.key]=v}
// 손님이 찾았는데 없던 와인. 이 휴대폰(localStorage)에만 둔다. 저장이 막힌 브라우저에서는 화면을 닫을 때까지만 남는다.
function load(){try{const v=JSON.parse(localStorage.getItem('missed'));return Array.isArray(v)?v.filter(x=>x&&typeof x.n==='string'&&x.c>0):[]}catch{return[]}}
function save(){try{localStorage.setItem('missed',JSON.stringify(missed))}catch{say('이 브라우저는 저장이 막혀 있어 화면을 닫으면 목록이 지워집니다.')}}
function note(n){missed=load().length?load():missed;const x=missed.find(x=>x.n===n),t=new Date(),d=`${t.getMonth()+1}월 ${t.getDate()}일`;if(x){x.c++;x.d=d}else missed.push({n,c:1,d});missed.sort((x,y)=>y.c-x.c);save();drawBook()}
function drawMiss(){$('miss').hidden=a.stock!=='no';$('miss').disabled=noted;$('miss').textContent=noted?'없던 와인으로 적어 두었습니다':'주문할 때 보게 적어 두기'}
function drawBook(){$('empty').hidden=!!missed.length;$('order').hidden=!missed.length;
 $('items').replaceChildren(...missed.map(x=>{const l=document.createElement('li'),t=document.createElement('p'),b=document.createElement('b'),s=document.createElement('span'),r=document.createElement('button');b.textContent=x.n;s.textContent=`${x.c}번 찾음, 마지막 ${x.d}`;t.append(b,s);r.type='button';r.className='back';r.textContent='지우기';r.setAttribute('aria-label',x.n+' 지우기');r.onclick=()=>{missed=missed.filter(y=>y!==x);save();drawBook()};l.append(t,r);return l}))}
let timer;function say(t){$('say').textContent=t;$('say').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('say').hidden=true,3500)}
// 메신저 안에서 연 화면은 clipboard 가 막힐 때가 있어 예전 방식으로 한 번 더 해 본다.
function copyOld(t){const e=document.createElement('textarea');e.value=t;e.style.cssText='position:fixed;top:0;opacity:0';document.body.append(e);e.select();const ok=document.execCommand('copy');e.remove();return ok}
async function copy(t,ok){try{await navigator.clipboard.writeText(t);say(ok)}catch{say(copyOld(t)?ok:'복사하지 못했습니다. 글을 길게 눌러 복사해 주십시오.')}}
$('miss').onclick=()=>{if(noted)return;noted=true;note(WINES[wine].n);drawMiss()};
$('add').onsubmit=e=>{e.preventDefault();const n=$('other').value.trim();if(n){note(n);$('other').value=''}};
$('order').onclick=()=>copy('손님이 찾았는데 없던 와인\n'+missed.map(x=>`${x.n} ${x.c}번`).join('\n'),'주문할 목록을 복사했습니다.');
$('copy').onclick=()=>copy(now.line,'할 말을 복사했습니다.');
// 손님에게 보이는 화면에는 순위와 온라인 가격을 넣지 않는다. 가게 가격과 다를 수 있다.
$('show').onclick=()=>{$('ct').textContent=TASTE[now.w.t];$('cn').textContent=now.w.n;$('cd').textContent=now.w.d+' 와인입니다.'+(now.w.note?' '+now.w.note:'');$('card').showModal()};
$('close').onclick=()=>$('card').close();
draw();drawBook();window.ready=true;
// 자료는 매주 일요일에 측정한다. 9일이 넘으면 새 자료를 못 받은 것이라 화면에 알린다.
const week=document.body.dataset.week,days=(Date.now()-Date.parse(week+'T00:00:00+09:00'))/864e5;
if(days>9||document.body.dataset.failed){$('old').textContent=`이번 주 자료를 아직 받지 못해 ${Number(week.slice(5,7))}월 ${Number(week.slice(8))}일 자료로 보여 드립니다.`;$('old').hidden=false}
