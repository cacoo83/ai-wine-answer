// data/genrank.json 으로 완성된 HTML 을 만든다. 첫 화면 글이 HTML 안에 들어 있어 검색엔진이 읽을 수 있다.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),F=require('../src/flow.js');
const real=path.join(root,'data','genrank.json'),sample=process.argv.includes('--sample')||!fs.existsSync(real);
if(sample&&process.env.CI)throw new Error('배포할 때는 GenRank API 자료가 있어야 합니다.');
const D=JSON.parse(fs.readFileSync(sample?path.join(root,'data','sample.json'):real,'utf8')),SITE=(process.env.SITE_URL||'').replace(/\/$/,'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),GR='https://www.genrank.com/ko-kr';
const ranks=Object.fromEntries(Object.entries(D.wines).map(([k,w])=>[k,w.rank]));F.setRanks(ranks);
const [y,m,d]=D.week.split('-').map(Number),day=`${y}년 ${m}월 ${d}일`,out=path.join(root,'dist'),ASK=F.ask(),W=F.WINES;
const css=fs.readFileSync(path.join(root,'src','style.css'),'utf8'),shell=fs.readFileSync(path.join(root,'src','page.html'),'utf8');
// 질문마다 순위가 높은 와인 10개 가운데 몇 개가 나왔는지 센다. 한 와인만 보는 GenRank 화면에서는 바로 보이지 않는 것이다.
const Q={};for(const k of ASK)for(const q of D.wines[k].questions||[])(Q[q.text]??={...q,who:[]}).who.push(k);
for(const w of Object.values(D.wines))for(const q of w.questions||[])Q[q.text]??={...q,who:[]};
const rows=Object.values(Q).sort((x,y)=>y.who.length-x.who.length),gift=rows.find(q=>/선물/.test(q.text)),whole=ASK.every(k=>!D.wines[k].failed&&(D.wines[k].questions||[]).length);
const qa=q=>q.slug?`<a href="${GR}/q/${encodeURIComponent(q.slug)}">${esc(q.text)}</a>`:esc(q.text);
const find=!whole||!gift||rows[0]===gift?'':`<section class="why"><h2>AI가 많이 말한 와인 ${ASK.length}개가 나온 질문</h2><p class="found">${ASK.length}개 중 ${rows[0].who.length}개가 「${esc(rows[0].text)}」 답에 나왔습니다. 「${esc(gift.text)}」 답에는 ${gift.who.length?gift.who.length<3?gift.who.map(k=>esc(W[k].n)).join(', ')+'만':gift.who.length+'개만':'하나도 안'} 나왔습니다.</p><p>손님이 AI에게 무엇을 물었는지에 따라 같은 와인도 맞을 수 있고 안 맞을 수 있어서, 어디에 쓰실 와인인지 꼭 여쭤봅니다.</p><table>${rows.map(q=>`<tr><td>${qa(q)}</td><td>${q.who.length}개</td></tr>`).join('')}</table><p class="src">최근 4주, 질문마다 답 ${gift.answers}개. ${day} 측정. 출처: <a href="${GR}/c/products-food-wine">GenRank.com</a></p></section>`;
function factOf(id){ // 선물이라고 답했을 때 추천 아래에 보이는 글
 const w=W[id],g=D.wines[id],qs=g.questions||[],q=gift&&qs.find(x=>x.text===gift.text);if(!gift||g.failed||!qs.length)return '';
 return q?`AI는 「${q.text}」 답 ${q.answers}개 중 ${q.mentions}개에서 ${w.n}${w.o} 말했습니다.`:`AI는 「${gift.text}」 답 ${gift.answers}개에서 ${w.n}${w.o} 한 번도 말하지 않았습니다. 가장 많이 말한 질문은 「${qs[0].text}」입니다.`;
}
function page(id){
 const w=W[id],g=D.wines[id],first=id===ASK[0],up=first?'':'../../',qs=g.questions||[],say=w.q||w.n;
 const href=k=>k===ASK[0]?(up||'./'):`${up}wine/${k}/`;
 const list=ASK.map(k=>`<li><a href="${href(k)}"${k===id?' aria-current="page"':''}><span>${W[k].r}</span>${esc(W[k].n)}</a></li>`).join('');
 const open=F.openOf(qs[0]&&qs[0].text);
 const why=qs.length?`<h2>${F.OPEN[open].why}</h2><p>AI에게 「${esc(qs[0].text)}」라고 물었을 때 이 와인이 가장 많이 나왔습니다. 최근 4주 동안의 횟수입니다.</p><table>${qs.map(q=>`<tr><td>${q.slug?`<a href="${GR}/q/${encodeURIComponent(q.slug)}">${esc(q.text)}</a>`:esc(q.text)}</td><td>답 ${q.answers}개 중 ${q.mentions}개</td></tr>`).join('')}</table>`:`<h2>AI 언급 순위</h2><p>${g.failed?'이번에는 이 와인의 질문별 횟수를 받지 못했습니다. 그래서':'이 와인은 질문별 횟수 자료가 없어'} 선물인지부터 묻습니다.</p>`;
 const src=`<p class="src">GenRank 와인 분야에 나온 이름 ${D.total}개 중 <a href="${GR}/e/${encodeURIComponent(g.slug||'')}">${esc(say)} ${g.rank}위</a>. ${day} 측정, AI가 자주 말한 순위이고 맛이나 판매 순위는 아닙니다.</p><p class="src">출처: <a href="${GR}/c/products-food-wine">GenRank.com</a></p>`;
 const v={up,css,title:first?'손님이 AI 보고 왔대요 | 와인 가게 직원이 바로 할 말':`AI가 ${say} 추천했다는 손님에게 할 말 | 손님이 AI 보고 왔대요`,
  desc:`손님이 AI가 ${say} 추천했다고 말할 때, 관계와 취향과 예산을 차례로 묻고 와인을 권하는 말을 찾아 줍니다.`,
  canon:SITE?`<link rel="canonical" href="${SITE}/${first?'':`wine/${id}/`}">`:'',og:SITE&&fs.existsSync(path.join(root,'assets','og',id+'.png'))?`<meta property="og:type" content="website"><meta property="og:url" content="${SITE}/${first?'':`wine/${id}/`}"><meta property="og:image" content="${SITE}/og/${id}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`:'',week:D.week,say:esc(say),list,why:why+src,find,fact:esc(factOf(id)),failed:process.env.FETCH_OUTCOME==='failure'?'1':'',id,open,ranks:JSON.stringify(ranks),
  sample:sample?'<p class="sample">시험용 자료로 만든 화면입니다</p>':''};
 return shell.replace(/\{\{(\w+)\}\}/g,(_,k)=>v[k]);
}
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'flow.js'),fs.readFileSync(path.join(root,'src','flow.js')));fs.writeFileSync(path.join(out,'app.js'),fs.readFileSync(path.join(root,'src','app.js')));
for(const id of ASK){const dir=id===ASK[0]?out:path.join(out,'wine',id);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),page(id))}
if(fs.existsSync(path.join(root,'assets','og')))fs.cpSync(path.join(root,'assets','og'),path.join(out,'og'),{recursive:true});
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\n${SITE?`Sitemap: ${SITE}/sitemap.xml\n`:''}`);
if(SITE)fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${ASK.map((k,i)=>`<url><loc>${SITE}/${i?`wine/${k}/`:''}</loc><lastmod>${D.week}</lastmod></url>`).join('')}</urlset>`);
console.log(`${ASK.length}쪽 만듦, 자료: ${sample?'시험용':D.week}`);
