// 추천표의 와인을 GenRank 이름과 맞추는 규칙. 띄어쓰기와 괄호는 빼고 비교한다.
const MATCH={
 montes:/^몬테스알파(카베르네|까베르네)소비뇽$/,casillero:/^까시[에예]로(델)?디아블로(카베르네|까베르네)소비뇽$/,classic:/^몬테스클래식(카베르네|까베르네)소비뇽$/,
 classicw:/^(몬테스클래식샤르도네|montesclassic(series)?chardonnay)$/i,canti:/^칸티모스카토다스티$/,roger:/^로저구라트.*브뤼/,gancia:/^(간치아모스카토다스티|gancia.*moscato.*)$/i,
 longbarn:/^롱반샤르도네$/,mmcava:/^음m+!?까바/i,jack:/^러시안잭소비뇽블랑$/,e1865:/^1865.*(카베르네|까베르네)소비뇽/,broquel:/^트라피체브로켈말벡$/,
 oyster:/^오이스터베이.*소비뇽블랑$/,jadot:/^루이자도보졸레빌라[쥬주쥐]$/,cloudy:/^클라우디베이소비뇽블랑$/,freixenet:/^프레시[넷네].*네그로/,moet:/^모[에엣]샹동.*임페리얼/,
 caymus:/^(caymus|케이머스).*(cabernetsauvignon|[카까]베르네소비뇽)/i,muga:/^무가레세르바$/,mucho:/^무초마스(레드)?$/,g7m:/^g7(메를로|merlot)$/i};
const norm=s=>s.replace(/\([^)]*\)/g,'').replace(/[\s,·'’"-]/g,'');
const matchWine=name=>Object.keys(MATCH).find(k=>MATCH[k].test(norm(name)))||null;
module.exports={matchWine};
