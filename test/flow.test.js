const {test}=require('node:test'),A=require('node:assert'),F=require('../src/flow.js'),{matchWine}=require('../src/match.js'),S=require('../data/sample.json');
const base=Object.fromEntries(Object.entries(S.wines).map(([k,w])=>[k,w.rank]));
function all(ranks){F.setRanks(ranks);let n=0;const go=a=>{const s=F.step(a);if(s.key){for(const v in s.opt)go({...a,[s.key]:v});return}n++;const at=JSON.stringify(a)+s.w.n,t=s.line+s.info+Object.values(s.tag);
 A.ok(!/undefined|확인 필요/.test(t),at);if(a.stock==='no')A.notEqual(s.w,F.WINES[a.wine],at);
 if(a.day==='yes')A.equal(s.w.t,'spark',at);else if(a.taste!=='unknown'&&!(a.taste==='bold'&&(a.often==='rare'||a.first==='rare')))A.equal(s.w.t,a.taste,at);
 if(a.budget!=='any')A.ok(s.w.b===a.budget||(a.budget==='mid'&&s.w.b==='low'),at)};
 for(const wine of F.ask())for(const open in F.OPEN)for(const stock of ['yes','no'])go({wine,open,stock});return n}
test('지금 순위에서 모든 대답이 맞는 추천으로 끝난다',()=>A.ok(all(base)>6000));
test('순위가 거꾸로 바뀌어도 맞는 추천으로 끝난다',()=>all(Object.fromEntries(Object.entries(base).map(([k,r])=>[k,51-r]))));
test('첫 질문은 AI 질문에 따라 정해진다',()=>{for(const [t,o] of [['부모님 선물용 와인 추천해 줘','gift'],['편의점에서 사기 좋은 와인 추천해 줘','store'],['파티나 모임할 때 마시기 좋은 스파클링 와인 추천해 줘','party'],['와인 입문자에게 좋은 와인은?','first'],['가성비 좋은 와인은?','value'],['맛있는 레드 와인 추천해 줘','taste'],[undefined,'gift']])A.equal(F.openOf(t),o)});
test('이름 맞추기',()=>{for(const [n,k] of [['몬테스 알파 카베르네 소비뇽','montes'],['까시에로 디아블로 카베르네 소비뇽','casillero'],['몬테스 클래식 카베르네 소비뇽','classic'],['몬테스 알파 샤르도네',null],['G7 Merlot','g7m'],['G7 Cabernet Sauvignon',null],['러시안 잭 소비뇽 블랑','jack']])A.equal(matchWine(n),k)});
