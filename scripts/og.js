// 공유 그림(assets/og/와인.png, 1200x630)을 만든다: node scripts/og.js  (Edge 또는 Chrome 필요, 와인이 늘 때만 돌림)
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),{WINES}=require('../src/flow.js');
const out=path.join(__dirname,'..','assets','og'),exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'og-'));
fs.mkdirSync(out,{recursive:true});
for(const [id,w] of Object.entries(WINES)){
 const h=path.join(tmp,id+'.html');
 fs.writeFileSync(h,`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"><style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#ffd84a;border-top:22px solid #6b1f33;padding:92px 84px 0;font-family:Pretendard;color:#1c1917;word-break:keep-all;letter-spacing:-.035em}h1{font-size:92px;line-height:1.25;font-weight:800}b{color:#6b1f33}p{font-size:42px;font-weight:600;margin-top:36px;letter-spacing:-.02em}i{position:absolute;left:84px;bottom:52px;font-style:normal;font-size:32px;font-weight:700}</style><h1>「AI가 <b>${w.q||w.n}</b><br>좋다던데, 있어요?」</h1><p>와인 가게 직원이 바로 할 말을 찾는 페이지</p><i>손님이 AI 보고 왔대요</i>`);
 execFileSync(exe,['--headless=new','--hide-scrollbars','--window-size=1200,630','--virtual-time-budget=6000','--user-data-dir='+path.join(tmp,'p'),'--screenshot='+path.join(out,id+'.png'),'file:///'+h.replace(/\\/g,'/')],{stdio:'ignore'});
}
fs.rmSync(tmp,{recursive:true,force:true,maxRetries:8,retryDelay:250});console.log(fs.readdirSync(out).length+'장');
