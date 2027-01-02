// 가짜 GenRank 서버로 받는 스크립트를 시험한다. 실제 data/genrank.json 은 건드리지 않게 복사본에서 돌린다.
const {test}=require('node:test'),A=require('node:assert'),http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFile}=require('node:child_process');
const root=path.join(__dirname,'..'),names=['몬테스 알파 카베르네 소비뇽','까시에로 디아블로 카베르네 소비뇽','모르는 와인','칸티 모스카토 다스티','러시안 잭 소비뇽 블랑','무가 레세르바'];
test('순위와 질문을 받아 저장하고 한도에 걸리면 기다렸다 다시 받는다',async()=>{
 let hit=0;const srv=http.createServer((q,r)=>{A.equal(q.headers.authorization,'Bearer grk_test');
  if(++hit===2){r.writeHead(429,{'retry-after':'1'});return r.end('{"code":"RATE_LIMITED"}')}
  r.end(JSON.stringify(q.url.includes('/rankings')?{week_start:'2026-12-27',total:518,rankings:names.map((name,i)=>({name,slug:name.replace(/ /g,'-'),rank:i+1,previous_rank:null}))}
   :{questions:[{slug:'q1',text:'질문',status:'active',models:[{trials:4,mentions:3},{trials:4,mentions:1}]},{slug:'q2',text:'안 나온 질문',status:'active',models:[{trials:4,mentions:0}]}]}))});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'genrank-'));for(const d of ['src','scripts','data'])fs.cpSync(path.join(root,d),path.join(tmp,d),{recursive:true});fs.rmSync(path.join(tmp,'data','genrank.json'),{force:true});
 try{await new Promise((ok,no)=>execFile(process.execPath,[path.join(tmp,'scripts','fetch.js')],{env:{...process.env,GENRANK_API_KEY:'grk_test',GENRANK_API_BASE:`http://127.0.0.1:${srv.address().port}`,GENRANK_GAP_MS:'1'}},(e,o,s)=>e?no(new Error(s)):ok(o)));
  const text=fs.readFileSync(path.join(tmp,'data','genrank.json'),'utf8'),d=JSON.parse(text);
  A.equal(Object.keys(d.wines).length,5);A.equal(d.wines.canti.rank,4);A.deepEqual(d.wines.montes.questions,[{slug:'q1',text:'질문',mentions:4,answers:8}]);A.ok(!text.includes('grk_'));
 }finally{srv.close();fs.rmSync(tmp,{recursive:true,force:true})}});
test('한 와인만 실패하면 나머지는 저장하고 그 와인만 표시한다',async()=>{
 const srv=http.createServer((q,r)=>{if(q.url.includes(encodeURIComponent('칸티'))){r.writeHead(500);return r.end('{}')}
  r.end(JSON.stringify(q.url.includes('/rankings')?{week_start:'2026-12-27',total:518,rankings:names.map((name,i)=>({name,slug:name.replace(/ /g,'-'),rank:i+1}))}:{questions:[{slug:'q1',text:'질문',status:'active',models:[{trials:4,mentions:3}]}]}))});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'genrank-'));for(const d of ['src','scripts'])fs.cpSync(path.join(root,d),path.join(tmp,d),{recursive:true});fs.mkdirSync(path.join(tmp,'data'));
 try{await new Promise((ok,no)=>execFile(process.execPath,[path.join(tmp,'scripts','fetch.js')],{env:{...process.env,GENRANK_API_KEY:'grk_test',GENRANK_API_BASE:`http://127.0.0.1:${srv.address().port}`,GENRANK_GAP_MS:'1'}},(e,o,s)=>e?no(new Error(s)):ok(o)));
  const d=JSON.parse(fs.readFileSync(path.join(tmp,'data','genrank.json'),'utf8'));A.equal(d.wines.canti.failed,true);A.equal(d.wines.montes.questions.length,1);A.ok(!d.wines.montes.failed);
 }finally{srv.close();fs.rmSync(tmp,{recursive:true,force:true})}});
