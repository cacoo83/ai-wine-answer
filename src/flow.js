// 질문 순서와 추천 기준. 고칠 때는 이 파일만 고치면 됨.
// r = GenRank 와인 순위. 배포할 때 data/genrank.json 값으로 바뀜(없으면 상위 50개 밖에서 채운 와인), d = 꾸미는 말, o = 조사, p = 2026-12-28 에 찾은 국내 판매가, s = 없을 때 고를 종류
const WINES={
 montes:{t:'bold',b:'mid',n:'몬테스 알파 카베르네 소비뇽',r:1,d:'맛이 진한',o:'을',p:'3만 원대',s:'칠레 카베르네 소비뇽'},
 e1865:{t:'bold',b:'mid',n:'1865 까베르네 소비뇽',r:12,d:'맛이 진한',o:'을',p:'3만 원대 중반',s:'칠레 카베르네 소비뇽'},
 broquel:{t:'bold',b:'low',x:1,n:'트라피체 브로켈 말벡',r:13,d:'맛이 진한',o:'을',p:'2만 원대',s:'아르헨티나 말벡'},
 caymus:{t:'bold',b:'high',n:'케이머스 카베르네 소비뇽',r:26,d:'맛이 진한',o:'을',p:'15만 원대',s:'나파 밸리 카베르네 소비뇽'},
 g7m:{t:'soft',b:'low',n:'G7 메를로',r:47,d:'맛이 부드러운',o:'를',p:'1만 원 아래',s:'칠레 메를로'},
 jadot:{t:'soft',b:'mid',x:1,n:'루이 자도 보졸레 빌라쥬',r:19,d:'떫은맛이 적은',o:'를',p:'확인 필요',s:'보졸레 같은 가벼운 레드'},
 muga:{t:'soft',b:'mid',n:'무가 레세르바',r:27,d:'맛이 부드러운',o:'를',p:'6만 원 안팎',s:'스페인 리오하 레드'},
 mucho:{t:'soft',b:'low',n:'무초 마스 레드',r:30,d:'맛이 부드러운',o:'를',p:'2만 원 안팎',s:'스페인 템프라니요 레드'},
 pinot:{t:'soft',b:'high',n:'도멘 드루앙 라로즈 부르고뉴 피노 누아',d:'떫은맛이 적은',o:'를',p:'7만 원 안팎',s:'부르고뉴 피노 누아'},
 oyster:{t:'fresh',b:'low',n:'오이스터 베이 소비뇽 블랑',r:16,d:'산뜻한',o:'을',p:'3만 원 안팎',s:'뉴질랜드 소비뇽 블랑'},
 cloudy:{t:'fresh',b:'mid',n:'클라우디 베이 소비뇽 블랑',r:21,d:'산뜻한',o:'을',p:'4만~5만 원대',s:'뉴질랜드 소비뇽 블랑'},
 chablis:{t:'fresh',b:'high',n:'윌리엄 페브르 샤블리 프리미에 크뤼',d:'산뜻한',o:'를',p:'12만 원 안팎부터',s:'샤블리 프리미에 크뤼'},
 canti:{t:'sweet',b:'low',n:'칸티 모스카토 다스티',r:5,d:'달콤한',o:'를',p:'1만~2만 원대',s:'모스카토 다스티'},
 sauternes:{t:'sweet',b:'high',n:'샤또 리외섹',d:'달콤한',o:'을',p:'12만 원 안팎',s:'소테른'},
 roger:{t:'spark',b:'low',n:'로저 구라트 브뤼 밀레짐',r:6,d:'기포가 있어 산뜻한',o:'을',p:'2만 원대 중반부터',s:'까바 같은 스파클링'},
 moet:{t:'spark',b:'high',n:'모에 샹동 임페리얼',r:24,d:'기포가 있어 산뜻한',o:'을',p:'8만 원 안팎',s:'샴페인'},
 casillero:{t:'bold',b:'low',n:'까시에로 델 디아블로 카베르네 소비뇽',q:'디아블로',r:2,d:'맛이 진한',o:'을',p:'1만 원대부터',s:'칠레 카베르네 소비뇽'},
 classic:{t:'bold',b:'low',n:'몬테스 클래식 카베르네 소비뇽',q:'몬테스 클래식 레드',r:3,d:'맛이 진한',o:'을',p:'1만 원대 후반부터',s:'칠레 카베르네 소비뇽'},
 classicw:{t:'fresh',b:'low',n:'몬테스 클래식 샤르도네',q:'몬테스 클래식 화이트',r:4,d:'산뜻한',o:'를',p:'확인 필요',s:'칠레 샤르도네'},
 gancia:{t:'sweet',b:'low',n:'간치아 모스카토 다스티',q:'간치아 모스카토',r:7,d:'달콤한',o:'를',p:'1만 원대 후반',s:'모스카토 다스티'},
 longbarn:{t:'fresh',b:'low',n:'롱반 샤르도네',q:'롱반 샤르도네',r:8,d:'산뜻한',o:'를',p:'2만 원대',s:'캘리포니아 샤르도네'},
 mmcava:{t:'spark',b:'low',n:'음mmm! 까바',q:'음 까바',r:9,d:'기포가 있어 산뜻한',o:'를',p:'확인 필요',s:'까바 같은 스파클링'},
 jack:{t:'fresh',b:'low',n:'러시안 잭 소비뇽 블랑',q:'러시안 잭',r:10,d:'산뜻한',o:'을',p:'2만 원대 중반',s:'뉴질랜드 소비뇽 블랑'},
 freixenet:{t:'spark',b:'low',n:'프레시넷 꼬든 네그로',r:23,d:'기포가 있어 산뜻한',o:'를',p:'확인 필요',s:'까바 같은 스파클링'},
 jadotb:{t:'soft',b:'mid',n:'루이 자도 부르고뉴 피노 누아',d:'떫은맛이 적은',o:'를',p:'4만 원대',s:'부르고뉴 피노 누아'},
 tokaji:{t:'sweet',b:'mid',n:'로얄 토카이 레이트 하비스트',d:'달콤한',o:'를',p:'3만 원대부터',s:'헝가리 토카이',note:'500ml 병입니다.'},
 nicolas:{t:'spark',b:'mid',n:'니콜라 푸이야트 그랑 리저브 브뤼',d:'기포가 있어 산뜻한',o:'를',p:'5만 원 안팎부터',s:'브뤼 샴페인'}};
WINES.montes.q='몬테스 알파';WINES.canti.q='칸티 모스카토';WINES.roger.q='로저 구라트';
// 순위와 GenRank 주소는 매주 받은 자료로 바꾼다. 자료에 없는 와인은 순위를 지운다.
let ASK=[]; // 손님이 말할 수 있는 와인: 표에 있는 와인 가운데 순위가 높은 10개
function setRanks(ranks){for(const k in WINES){if(ranks[k])WINES[k].r=ranks[k];else delete WINES[k].r}
 ASK=Object.keys(WINES).filter(k=>WINES[k].r).sort((x,y)=>WINES[x].r-WINES[y].r).slice(0,10)}
const ALT={classic:'casillero',montes:'e1865',canti:'gancia',roger:'freixenet'}; // 찾는 와인이 없는데 추천표도 같은 와인일 때
const TASTE={bold:'진한 레드',soft:'부드러운 레드',fresh:'산뜻한 화이트',sweet:'달콤한 와인',spark:'스파클링'};
const BUDGET={low:'3만 원 아래',mid:'3만~7만 원',high:'7만 원 넘게',any:'상관없음'};
// 취향을 모를 때 고를 맛
const GUESS={parent:{often:'bold',some:'bold',rare:'soft'},boss:{often:'soft',some:'bold',rare:'spark'},friend:{often:'soft',some:'spark',rare:'sweet'},self:{often:'bold',some:'soft',rare:'sweet'},party:{often:'spark',some:'spark',rare:'spark'}};
// 가격대와 맛별 추천표(초안)
const PICK={low:{bold:'classic',soft:'mucho',fresh:'oyster',sweet:'canti',spark:'roger'},
 mid:{bold:'montes',soft:'jadotb',fresh:'cloudy',sweet:'tokaji',spark:'roger'},
 high:{bold:'caymus',soft:'pinot',fresh:'chablis',sweet:'sauternes',spark:'moet'},
 any:{bold:'montes',soft:'jadotb',fresh:'oyster',sweet:'canti',spark:'roger'}};
const ADD={parent:'식사하시면서 편하게 드실 수 있습니다.',boss:'드리기 좋게 포장해 드리겠습니다.',friend:'같이 드셔도 좋습니다.',self:''};
// x = 사용자가 추천에서 뺀 와인. 손님이 직접 말할 때만 쓴다.
function other(id){ // 가게에 없는 와인 대신 권할 것: 정해 둔 짝, 없으면 맛과 가격대가 같은 와인, 그것도 없으면 null(같은 종류로 권함)
 if(ALT[id])return ALT[id];
 const w=WINES[id],same=Object.keys(WINES).filter(k=>k!==id&&!WINES[k].x&&WINES[k].t===w.t);
 return same.find(k=>WINES[k].b===w.b)||null;
}
function recommend(a){
 const k=a.use==='gift'?a.who:a.use==='party'?'party':'self',sub={parent:'부모님께서 ',boss:'그분이 ',friend:'그분이 ',self:'',party:'오시는 분들이 '}[k];
 const habit=sub+'와인을 '+{often:'자주 드시면, ',some:'가끔 드시면, ',rare:'거의 안 드시면, '}[a.often];
 const light=a.taste==='bold'&&a.often==='rare', t=light?'soft':a.taste==='unknown'?GUESS[k][a.often]:a.taste;
 let id=PICK[a.budget][t];
 if(id==='mucho'&&k==='self')id='g7m';
 if(id==='jadotb'&&k==='boss'&&!light)id='muga';
 if(id==='oyster'&&k==='boss'&&a.budget==='any')id='cloudy';
 const asked=a.wine,q=WINES[asked];
 if(a.stock==='yes'&&q.t===t&&(a.budget==='any'||q.b===a.budget||WINES[id].b===q.b))id=asked; // 있는 와인이 취향과 예산에 맞으면 그대로 권함
 if(a.stock==='no'&&id===asked)id=other(id);
 if(a.day==='yes')id={low:'roger',mid:'nicolas',any:'nicolas',high:'moet'}[a.budget]; // 취향을 모르는 생일·기념일 선물은 저렴한 샴페인(2026-12-28 사용자)
 if(a.day==='yes'&&a.stock==='no'&&id===asked)id=other(id);
 const q0=WINES[asked],w=id?WINES[id]:{...q0,n:q0.s,o:(q0.s.charCodeAt(q0.s.length-1)-44032)%28?'을':'를',kind:true};
 const why=a.day==='yes'?'생일이나 기념일 선물이시면, '+w.d:light?habit+'진한 것보다 '+w.d:a.taste==='unknown'?habit+w.d:sub+TASTE[t]+(t==='sweet'||t==='spark'?'을':'를')+' 좋아하시면,';
 const info=[w.kind?'찾으신 와인이 없을 때 같은 종류로 권하는 말입니다.':`가게에 없으면 ${w.s} 중에서 고르면 됩니다.`];
 const tag={n:w.n,sub:TASTE[w.t]+(w.kind?'':w.r?`, AI 언급 순위 ${w.r}위`:', 소믈리에가 채운 와인'),p:w.kind||w.p==='확인 필요'?'가게 가격 확인':w.p};
 if(w.note)info.push(w.note);
 if(a.budget==='mid'&&w.b==='low')info.push('생각하신 가격보다 낮은 와인입니다.');
 const add=k==='parent'&&w.t==='sweet'?'식사 뒤에 과일이나 디저트와 드시기 좋습니다.':ADD[k];
 if(add)info.unshift('덧붙일 말: 「'+add+'」');
 return {w,line:`${why} ${w.n}${w.o} 추천해 드립니다.`,parts:[why,w.n,w.o,'추천해 드립니다.'],tag,info};
}
// 첫 질문: AI가 그 와인을 가장 많이 말한 질문을 보고 정한다. why = 화면 아래 설명 제목
const OPEN={
 gift:{re:/선물/,why:'먼저 선물인지 묻는 이유',key:'use',line:'선물하실 와인입니까, 오늘 드실 와인입니까?',opt:{gift:'선물',tonight:'오늘 마실 것'}},
 party:{re:/파티|모임/,why:'먼저 모임인지 묻는 이유',key:'use',line:'모임에서 드실 와인입니까?',opt:{party:'모임에서 마심',tonight:'혼자나 둘이 마심',gift:'선물'}},
 store:{re:/편의점/,why:'먼저 편하게 드실지 묻는 이유',key:'use',line:'오늘 편하게 드실 와인입니까?',opt:{tonight:'오늘 마실 것',party:'모임에서 마심',gift:'선물'}},
 first:{re:/입문|초보/,why:'먼저 와인을 처음 드시는지 묻는 이유',key:'first',line:'와인을 처음 드십니까?',opt:{rare:'처음이거나 거의 안 드심',some:'가끔 드심',often:'자주 드심',gift:'선물할 것'}},
 value:{re:/가성비|저렴/,why:'먼저 가격대를 묻는 이유',key:'budget',line:'생각하신 가격대가 있으십니까?',opt:BUDGET},
 taste:{re:/./,why:'먼저 좋아하는 맛을 묻는 이유',key:'taste',line:'어떤 맛의 와인을 찾으십니까?',opt:{...TASTE,unknown:'잘 모름'}}};
const openOf=text=>text?Object.keys(OPEN).find(k=>OPEN[k].re.test(text)):'gift';
const WHO={parent:'부모님께서는',boss:'그분은',friend:'그분은'};
function step(x){ // 지금 직원이 할 말과 손님 대답 단추
 if(!x.stock)return null;
 const o=OPEN[x.open||'gift'];
 if(!x[o.key])return{key:o.key,line:(x.stock==='yes'?'네, 있습니다. ':'그 와인은 지금 없습니다. ')+o.line,opt:o.opt};
 const a=!x.first?x:x.first==='gift'?{...x,use:'gift'}:{...x,use:'tonight',often:x.first};
 if(!a.use)return{key:'use',line:'선물하실 와인입니까, 직접 드실 와인입니까?',opt:{gift:'선물',tonight:'직접 마실 것',party:'모임에서 마심'}};
 if(a.use==='gift'&&!a.who)return{key:'who',line:'받으실 분과 어떤 관계이십니까?',opt:{parent:'부모님',boss:'직장 상사·거래처',friend:'친구·연인'}};
 const p=a.use==='gift'?WHO[a.who]+' ':a.use==='party'?'오시는 분들은 ':'';
 if(!a.often)return{key:'often',line:p+'평소 와인을 즐겨 드십니까?',opt:{often:'자주 드심',some:'가끔 드심',rare:'거의 안 드심'}};
 if(!a.taste)return{key:'taste',line:p+'어떤 맛을 좋아하십니까?',opt:{...TASTE,unknown:'잘 모름'}};
 if(a.use==='gift'&&a.taste==='unknown'&&!a.day)return{key:'day',line:'생일이나 기념일 선물입니까?',opt:{yes:'생일·기념일',no:'아님'}};
 if(!a.budget)return{key:'budget',line:'생각하신 가격대가 있으십니까?',opt:BUDGET};
 return{key:null,...recommend(a)};
}
if(typeof module!=='undefined')module.exports={step,OPEN,openOf,setRanks,WINES,ask:()=>ASK};
