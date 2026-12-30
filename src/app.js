const $=i=>document.getElementById(i),{wine,open}=document.body.dataset;setRanks(JSON.parse(document.body.dataset.ranks));
let a={wine,open},hist=[];
function draw(){const s=step(a);for(const b of $('stock').children)b.setAttribute('aria-pressed',b.dataset.v===a.stock);$('out').hidden=!s;$('hint').hidden=!!s;if(!s)return;
 $('lab').textContent=s.key?'이렇게 물어보면 됩니다':'이렇게 추천하면 됩니다';const [x,n,o,z]=s.parts||[];$('line').replaceChildren(...(n?[x]:s.line.split(/(?<=습니다\.) /)).map(t=>{const e=document.createElement('span');e.className='row';e.textContent=t;return e}));if(n){const b=document.createElement('strong');const j=document.createElement('span');b.textContent=n;j.textContent=o;j.className='josa';b.append(j);$('line').append(' ',b,' ',z)}$('ask').hidden=!s.key;$('alt').hidden=!!s.key;
 if(!s.key)$('alt').replaceChildren(...s.info.map(x=>{const e=document.createElement('span');e.textContent=x;return e}));
 $('tag').hidden=!!s.key;if(!s.key){$('tn').textContent=s.tag.n;$('ts').textContent=s.tag.sub;$('tp').textContent=s.tag.p}
 $('ans').replaceChildren(...Object.entries(s.opt||{}).map(([v,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{a[s.key]=v;hist.push([s.key,t]);draw()};return b}));
 $('log').textContent=hist.map(x=>x[1]).join(' → ');$('back').hidden=!hist.length}
$('stock').onclick=e=>{const v=e.target.dataset.v;if(v){a={wine,open,stock:v};hist=[];draw()}};
$('back').onclick=()=>{delete a[hist.pop()[0]];draw()};
for(const v of location.hash.slice(1).split(',').filter(Boolean)){if(!a.stock){if(v==='yes'||v==='no')a.stock=v;continue}const s=step(a);if(!s.key||!s.opt[v])break;hist.push([s.key,s.opt[v]]);a[s.key]=v}
draw();
// 자료는 매주 일요일에 측정한다. 9일이 넘으면 새 자료를 못 받은 것이라 화면에 알린다.
const week=document.body.dataset.week,days=(Date.now()-Date.parse(week+'T00:00:00+09:00'))/864e5;
if(days>9){$('old').textContent=`이번 주 자료를 아직 받지 못해 ${Number(week.slice(5,7))}월 ${Number(week.slice(8))}일 자료로 보여 드립니다.`;$('old').hidden=false}
