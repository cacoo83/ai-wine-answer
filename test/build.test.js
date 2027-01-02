// 임시 폴더에 복사해 만들고, 자료에 따라 화면 글이 맞게 바뀌는지 본다.
const {test}=require('node:test'),A=require('node:assert'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),ids=['montes','casillero','classic','classicw','canti','roger','gancia','longbarn','mmcava','jack'];
const q=(slug,text,mentions)=>({slug,text,mentions,answers:24}),store=q('s','편의점에서 사기 좋은 와인 추천해 줘',5),gift=q('g','부모님 선물용 와인 추천해 줘',9);
function build(change,env={}){
 const wines=Object.fromEntries(ids.map((k,i)=>[k,{rank:i+1,slug:k,name:k,questions:k==='montes'?[gift,store]:[store]}]));change(wines);
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'build-'));
 try{for(const d of ['src','scripts'])fs.cpSync(path.join(root,d),path.join(tmp,d),{recursive:true});fs.mkdirSync(path.join(tmp,'data'));
  fs.writeFileSync(path.join(tmp,'data','genrank.json'),JSON.stringify({week:'2026-12-27',total:500,wines}));
  execFileSync(process.execPath,[path.join(tmp,'scripts','build.js')],{env:{...process.env,FETCH_OUTCOME:'',...env}});
  return {first:fs.readFileSync(path.join(tmp,'dist','index.html'),'utf8'),second:fs.readFileSync(path.join(tmp,'dist','wine','casillero','index.html'),'utf8')};
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}}
test('질문마다 나온 와인 수를 세어 보여 준다',()=>{const {first,second}=build(()=>{});
 A.match(first,/10개 중 10개가 「편의점에서/);A.match(first,/답에는 몬테스 알파 카베르네 소비뇽만 나왔습니다/);A.match(first,/24개 중 9개에서 몬테스 알파/);A.match(second,/소비뇽을 한 번도 말하지 않았습니다/);A.ok(!/undefined|\{\{/.test(first+second))});
test('질문 자료를 못 받은 와인이 있으면 개수를 세지 않고 그 화면에 알린다',()=>{const {first,second}=build(w=>{w.casillero.questions=[];w.casillero.failed=true});
 A.ok(!first.includes('class="found"'));A.match(second,/횟수를 받지 못했습니다/);A.ok(!second.includes('한 번도 말하지'))});
test('이번 주 자료를 못 받으면 화면에 표시한다',()=>{A.match(build(()=>{},{FETCH_OUTCOME:'failure'}).first,/data-failed="1"/);A.match(build(()=>{}).first,/data-failed=""/)});
