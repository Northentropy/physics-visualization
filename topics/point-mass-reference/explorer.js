/* 实验台：参考系切换 + 质点判断测验 */
let mode='frame',frame='ground';
let simT=0,lastTs=null,trail=[],lastFrameKey='';
const SCALE=40,LW=18,CAMX0=2.5;

function pacing(t,v){
 if(v===0)return{off:0,vp:0};
 const L=1.5,a=Math.abs(v);
 const x=(t*a)%(4*L);
 let off,dir;
 if(x<2*L){off=-L+x;dir=1}else{off=3*L-x;dir=-1}
 return{off,vp:dir*a*Math.sign(v)};
}

function renderFrame(dt){
 simT+=dt;
 const vb=+$('inVb').value,vin=+$('inVp').value;
 $('ovb').textContent=fmt(vb,'m/s');$('ovp').textContent=fmt(vin,'m/s');
 const boatX=vb*simT;
 const{pacingOff,vpNow}=(()=>{const r=pacing(simT,vin);return{pacingOff:r.off,vpNow:r.vp}})();
 const cam=frame==='boat'?boatX:0;
 const wrap=m=>((m-cam+CAMX0)%LW+LW)%LW*SCALE-60;
 const boatSX=frame==='boat'?300:wrap(boatX);
 const personSX=frame==='boat'?300+pacingOff*SCALE:wrap(boatX)+pacingOff*SCALE;
 const key=frame+vb+vin;
 if(key!==lastFrameKey){trail=[];lastFrameKey=key}
 const last=trail[trail.length-1];
 if(last&&Math.abs(last.x-personSX)>100)trail.push(null);
 trail.push({x:personSX,y:218});
 if(trail.length>90)trail.shift();
 let g='';
 /* 水 */
 g+=`<rect x="0" y="238" width="680" height="82" fill="rgba(95,180,217,.22)"/>`;
 /* 岸上的树和石头（世界静止物体） */
 for(let i=0;i<6;i++){const wx=wrap(i*3.1);
  g+=`<g opacity=".9"><rect x="${wx-4}" y="188" width="8" height="30" fill="#6b5335"/><circle cx="${wx}" cy="180" r="17" fill="#2e7d4f"/></g>`;
  g+=xText(wx,228,'','ts')}
 for(let i=0;i<5;i++){const wx=wrap(i*3.7+1.2);g+=`<ellipse cx="${wx}" cy="296" rx="12" ry="7" fill="#5b6676"/>`}
 g+=`<rect x="0" y="286" width="680" height="34" fill="rgba(95,208,138,.18)"/>`;
 g+=xText(340,306,'河岸（相对地面静止）','ts');
 /* 轨迹 */
 if(trail.length>1){let seg=[],segs=[];
  for(const p of trail){if(p===null){if(seg.length>1)segs.push(seg);seg=[]}else seg.push(p)}
  if(seg.length>1)segs.push(seg);
  for(const sg of segs){const pts=sg.map(p=>`${p.x},${p.y}`).join(' ');g+=`<polyline points="${pts}" fill="none" stroke="#c9a1e8" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>`}}
 /* 船 */
 const bx=boatSX;
 g+=`<g data-tip="小船相对地面的速度由第一个滑杆控制。"><path d="M${bx-75} 238 L${bx-58} 262 L${bx+58} 262 L${bx+75} 238 Z" fill="#8a6d4b"/><rect x="${bx-30}" y="214" width="46" height="24" rx="4" fill="#a08454"/>${xText(bx,250,'小船','ts')}</g>`;
 /* 人 */
 g+=`<g data-tip="人在甲板上来回走动，速度大小由第二个滑杆控制。走到船头船尾会转身。"><circle cx="${personSX}" cy="200" r="7" fill="#c9a1e8"/><line x1="${personSX}" y1="207" x2="${personSX}" y2="228" stroke="#c9a1e8" stroke-width="4" stroke-linecap="round"/><line x1="${personSX-6}" y1="228" x2="${personSX+6}" y2="228" stroke="#c9a1e8" stroke-width="3"/></g>`;
 g+=xText(340,20,frame==='ground'?'你站在地面上看（参考系：地面）':'你站在船上看（参考系：小船）','th');
 $('xscene').innerHTML=g;
 const vpg=vb+vpNow;
 let cards=[
  ['船相对地面',fmt(vb,'m/s'),'船速由滑杆直接设定。'],
  ['人相对船',fmt(vpNow,'m/s'),'当前瞬时速度；人在甲板上来回走动，正负表示方向。'],
  ['人相对地面',fmt(vpg,'m/s'),frame==='ground'?'这是你当前参考系里看到的速度。':'在地面参考系里，人的速度是两者相加。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}

/* ---------- 质点判断测验 ---------- */
const QUIZ=[
 {q:'研究地球绕太阳公转的周期，能把地球看成质点吗？',a:true,why:'日地距离约是地球直径的一万多倍，大小引起的差异可以忽略。'},
 {q:'研究地球上的昼夜交替（地球自转），能把地球看成质点吗？',a:false,why:'自转研究的正是地球各处绕轴的转动，质点没有形状和转动。'},
 {q:'研究列车从北京到上海的运行时间，能把列车看成质点吗？',a:true,why:'一千三百多公里的路程相比二百米左右的车长，车长可以忽略。'},
 {q:'研究列车全部通过一座 300 m 大桥所用的时间，能把列车看成质点吗？',a:false,why:'车长和桥长可以相比，车长直接决定通过时间，不能忽略。'},
 {q:'研究乒乓球弧圈球的旋转，能把乒乓球看成质点吗？',a:false,why:'旋转正是研究对象，球上各点运动不同，不能当成点。'},
 {q:'研究马拉松运动员全程的平均速度，能把运动员看成质点吗？',a:true,why:'只关心整体位置变化，动作细节不影响结论。'},
 {q:'研究跳水运动员在空中的翻腾动作，能把运动员看成质点吗？',a:false,why:'翻腾是身体各部分的转动，正是要研究的内容。'}];
let qi=0,qscore=0,qanswered=0,qlock=false;

function renderQuiz(){
 const it=QUIZ[qi];
 $('mpquiz').innerHTML=`<div class="card" style="padding:18px;margin:10px 0">
 <p style="font-size:17px;line-height:1.6;margin:0 0 6px"><b>第 ${qi+1} / ${QUIZ.length} 题</b></p>
 <p style="font-size:18px;line-height:1.6;margin:0 0 14px">${esc(it.q)}</p>
 <div class="modebar"><button id="qyes" data-tip="大小和形状对这个问题的结论没有影响。">能看成质点</button><button id="qno" data-tip="大小、形状或转动会影响结论。">不能</button></div>
 <p id="qfb" style="min-height:48px;font-size:16px;line-height:1.6;margin:12px 0 0"></p>
 <div class="modebar" style="margin-top:6px"><button id="qnext" hidden>下一题 →</button></div></div>`;
 $('qyes').onclick=()=>answer(true);$('qno').onclick=()=>answer(false);
 $('qnext').onclick=()=>{qi=(qi+1)%QUIZ.length;if(qi===0){qscore=0;qanswered=0}qlock=false;renderQuiz()};
 updateScore();
}
function answer(yes){
 if(qlock)return;qlock=true;
 const it=QUIZ[qi],ok=yes===it.a;
 qanswered++;if(ok)qscore++;
 $('qfb').innerHTML=(ok?'<span style="color:var(--ok,#5fd08a)">✔ 答对了。</span>':'<span style="color:var(--bad,#e86a6a)">✘ 不对。</span>')+esc(it.why);
 $('qnext').hidden=false;
 updateScore();
}
function updateScore(){
 $('mpscore').innerHTML=`<div class="metric" data-tip="答对题数 / 已答题数。"><div class="k">成绩</div><div class="v">${qscore} / ${qanswered}</div></div><div class="metric" data-tip="判断的唯一标准：大小和形状是否影响研究的问题。"><div class="k">判断标准</div><div class="v">看问题，不看大小</div></div>`;
}

function initExplorer(){
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;mode=b.dataset.mode;[...$('modes').children].forEach(x=>x.classList.toggle('on',x===b));
  $('xp-frame').hidden=mode!=='frame';$('xp-mp').hidden=mode!=='masspoint'};
 $('framepick').onclick=e=>{const b=e.target.closest('[data-fr]');if(!b)return;frame=b.dataset.fr;[...$('framepick').children].forEach(x=>x.classList.toggle('on',x===b));trail=[]};
 ['inVb','inVp'].forEach(id=>$(id).addEventListener('input',()=>{trail=[]}));
 renderQuiz();
 const loop=ts=>{if(lastTs==null)lastTs=ts;const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;if(mode==='frame'&&!document.hidden)renderFrame(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
