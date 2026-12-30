// data/genrank.json 으로 완성된 HTML 을 만든다. 첫 화면 글이 HTML 안에 들어 있어 검색엔진이 읽을 수 있다.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),F=require('../src/flow.js');
const real=path.join(root,'data','genrank.json'),sample=process.argv.includes('--sample')||!fs.existsSync(real);
if(sample&&process.env.CI)throw new Error('배포할 때는 GenRank API 자료가 있어야 합니다.');
const D=JSON.parse(fs.readFileSync(sample?path.join(root,'data','sample.json'):real,'utf8')),SITE=(process.env.SITE_URL||'').replace(/\/$/,'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),GR='https://www.genrank.com/ko-kr';
const ranks=Object.fromEntries(Object.entries(D.wines).map(([k,w])=>[k,w.rank]));F.setRanks(ranks);
const [y,m,d]=D.week.split('-').map(Number),day=`${y}년 ${m}월 ${d}일`,out=path.join(root,'dist'),ASK=F.ask(),W=F.WINES;
const css=fs.readFileSync(path.join(root,'src','style.css'),'utf8'),shell=fs.readFileSync(path.join(root,'src','page.html'),'utf8');
function page(id){
 const w=W[id],g=D.wines[id],first=id===ASK[0],up=first?'':'../../',qs=g.questions||[],say=w.q||w.n;
 const href=k=>k===ASK[0]?(up||'./'):`${up}wine/${k}/`;
 const list=ASK.map(k=>`<li><a href="${href(k)}"${k===id?' aria-current="page"':''}><span>${W[k].r}</span>${esc(W[k].n)}</a></li>`).join('');
 const open=F.openOf(qs[0]&&qs[0].text);
 const why=qs.length?`<h2>${F.OPEN[open].why}</h2><p>AI에게 「${esc(qs[0].text)}」라고 물었을 때 이 와인이 가장 많이 나왔습니다. 최근 4주 동안의 횟수입니다.</p><table>${qs.map(q=>`<tr><td>${q.slug?`<a href="${GR}/q/${encodeURIComponent(q.slug)}">${esc(q.text)}</a>`:esc(q.text)}</td><td>답 ${q.answers}개 중 ${q.mentions}개</td></tr>`).join('')}</table>`:`<h2>AI 언급 순위</h2><p>이 와인은 질문별 횟수 자료가 없어 선물인지부터 묻습니다.</p>`;
 const src=`<p class="src">GenRank 와인 분야에 나온 이름 ${D.total}개 중 <a href="${GR}/e/${encodeURIComponent(g.slug||'')}">${esc(say)} ${g.rank}위</a>. ${day} 측정, AI가 자주 말한 순위이고 맛이나 판매 순위는 아닙니다.</p><p class="src">출처: <a href="${GR}/c/products-food-wine">GenRank.com</a></p>`;
 const v={up,css,title:first?'손님이 AI 보고 왔대요 | 와인 가게 직원이 바로 할 말':`AI가 ${say} 추천했다는 손님에게 할 말 | 손님이 AI 보고 왔대요`,
  desc:`손님이 AI가 ${say} 추천했다고 말할 때, 관계와 취향과 예산을 차례로 묻고 와인을 권하는 말을 찾아 줍니다.`,
  canon:SITE?`<link rel="canonical" href="${SITE}/${first?'':`wine/${id}/`}">`:'',og:SITE&&fs.existsSync(path.join(root,'assets','og',id+'.png'))?`<meta property="og:type" content="website"><meta property="og:url" content="${SITE}/${first?'':`wine/${id}/`}"><meta property="og:image" content="${SITE}/og/${id}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`:'',week:D.week,say:esc(say),list,why:why+src,id,open,ranks:JSON.stringify(ranks),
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
