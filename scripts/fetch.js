// GenRank API 에서 와인 순위와 질문별 언급 수를 받아 data/genrank.json 에 저장한다.
// 키는 환경 변수 GENRANK_API_KEY 또는 .env 파일에서만 읽는다. 저장하는 것은 추천표에 있는 와인뿐이다.
const fs=require('fs'),path=require('path'),{matchWine}=require('../src/match.js');
const root=path.join(__dirname,'..'),env=path.join(root,'.env');
if(!process.env.GENRANK_API_KEY&&fs.existsSync(env))process.loadEnvFile(env);
const API=process.env.GENRANK_API_BASE||'https://www.genrank.com/api/v2',CAT='products-food-wine',GAP=Number(process.env.GENRANK_GAP_MS||6500); // 1분 10건 한도에 맞춤
const RAW=(process.env.GENRANK_API_KEY||'').trim(),KEY=(RAW.match(/grk_[\w-]+/)||[/^[\w-]{64}$/.test(RAW)?'grk_'+RAW:RAW])[0]; // 이름까지 붙여넣거나 앞의 grk_ 를 빠뜨려도 읽는다
const mark=k=>require('crypto').createHash('sha256').update(k).digest('hex').slice(0,4);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function get(p,tries=3){
 const res=await fetch(API+p,{headers:{Authorization:'Bearer '+KEY},signal:AbortSignal.timeout(20000)}); // 20초 안에 답이 없으면 실패로 본다
 if(res.ok)return res.json();
 const body=await res.json().catch(()=>({})),after=Number(res.headers.get('retry-after')||30);
 if((res.status===429||res.status===503)&&body.code!=='QUOTA_EXCEEDED'&&tries>1&&after<=90){await wait(after*1000);return get(p,tries-1)}
 if(res.status===401)console.error(`키 확인: ${KEY.length}글자, 확인 번호 ${mark(KEY)}`); // 키를 드러내지 않고 PC의 키와 대조한다
 throw new Error(`GenRank ${res.status} ${body.code||''} ${p.split('?')[0]}`);
}
(async()=>{
 if(!process.env.GENRANK_API_KEY)throw new Error('GENRANK_API_KEY 가 없습니다. .env.example 을 보고 .env 를 만드십시오.');
 const list=await get(`/categories/${CAT}/rankings?language=ko&limit=50`),wines={},unmatched=[];
 for(const e of list.rankings){const k=matchWine(e.name);
  if(!k||wines[k]){unmatched.push(`${e.rank} ${e.name}`);continue}
  wines[k]={rank:e.rank,previous:e.previous_rank??null,slug:e.slug,name:e.name,questions:[]}}
 if(Object.keys(wines).length<5)throw new Error('이름이 맞는 와인이 5개보다 적어 저장하지 않았습니다. src/match.js 를 확인하십시오.');
 let bad=0;
 for(const k in wines){await wait(GAP);let d;
  try{d=await get(`/entities/${encodeURIComponent(wines[k].slug)}/overview?language=ko`)}
  catch(e){if(++bad>3)throw e;wines[k].failed=true;console.error(`${k} 질문 자료를 받지 못함: ${e.message}`);continue} // 몇 개만 실패하면 그 와인 화면에만 알린다
  wines[k].questions=(d.questions||[]).filter(q=>q.status==='active').map(q=>({slug:q.slug,text:q.text,
   mentions:q.models.reduce((n,m)=>n+m.mentions,0),answers:q.models.reduce((n,m)=>n+m.trials,0)})).filter(q=>q.mentions>0).sort((a,b)=>b.mentions-a.mentions)}
 const out={source:'genrank-api',week:list.week_start,total:list.total,wines},file=path.join(root,'data','genrank.json');
 fs.writeFileSync(file+'.tmp',JSON.stringify(out,null,1));fs.renameSync(file+'.tmp',file);
 console.log(`${out.week} 주차, 와인 ${Object.keys(wines).length}개 저장`);console.log('추천표에 없는 상위 와인:\n '+unmatched.join('\n '));
})().catch(e=>{console.error(e.message);process.exit(1)});
