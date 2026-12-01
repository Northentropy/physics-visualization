/* 实验台：滑冰者互推 + 作用力反作用力/平衡力辨析挑战 */
let xmode='push',lastTs=null;
const SCALE=45,CENTER=340,ICEY=250,PUSH_T=.8;
let px1=-.8,px2=.8,v1=0,v2=0,simT=0,phase='ready';

function xarrow(x1,y1,x2,y2,color,label,tipText){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,ah=10,aw=6;
 const bx=x2-ux*ah,by=y2-uy*ah,nx=-uy,ny=ux;
 const lx=(x1+x2)/2+nx*18,ly=(y1+y2)/2+ny*18;
 return`<g data-tip="${esc(tipText)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="5" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx+nx*aw},${by+ny*aw} ${bx-nx*aw},${by-ny*aw}" fill="${color}"/>${xText(lx,ly,label,'ts')}</g>`;
}
function skater(x,color,label,flip,tipText){
 const d=flip?-1:1;
 return`<g data-tip="${esc(tipText)}"><circle cx="${x}" cy="184" r="10" fill="${color}"/><line x1="${x}" y1="194" x2="${x}" y2="225" stroke="${color}" stroke-width="6" stroke-linecap="round"/><line x1="${x}" y1="203" x2="${x+d*24}" y2="211" stroke="${color}" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="225" x2="${x-10}" y2="248" stroke="${color}" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="225" x2="${x+11}" y2="248" stroke="${color}" stroke-width="4" stroke-linecap="round"/><line x1="${x-17}" y1="252" x2="${x+17}" y2="252" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>${xText(x,273,label,'ts')}</g>`;
}
function simParams(){return{F:+$('inForce').value,m1:+$('inM1').value,m2:+$('inM2').value}}
function resetSim(){px1=-.8;px2=.8;v1=0;v2=0;simT=0;phase='ready'}
function startPush(){resetSim();phase='push'}

function updateSim(dt){
 const{F,m1,m2}=simParams();
 if(phase!=='push'&&phase!=='coast')return;
 simT+=dt;
 const a1=-F/m1,a2=F/m2,T=PUSH_T,tt=Math.min(simT,T),ct=Math.max(0,simT-T);
 v1=a1*tt;v2=a2*tt;
 px1=-.8+.5*a1*tt*tt+v1*ct;
 px2=.8+.5*a2*tt*tt+v2*ct;
 if(simT>T)phase='coast';
 if(phase==='coast'){
  const minX=(38-CENTER)/SCALE,maxX=(642-CENTER)/SCALE;
  if(px1<minX||px2>maxX){px1=Math.max(px1,minX);px2=Math.min(px2,maxX);phase='ended'}
 }
}
function renderPush(){
 const{F,m1,m2}=simParams();
 $('oforce').textContent=fmt(F,'N');$('om1').textContent=fmt(m1,'kg');$('om2').textContent=fmt(m2,'kg');
 const x1=CENTER+px1*SCALE,x2=CENTER+px2*SCALE;
 const com=(m1*px1+m2*px2)/(m1+m2),comX=CENTER+com*SCALE;
 const active=phase==='push'&&simT<=PUSH_T;
 let g='';
 g+=`<rect x="0" y="0" width="680" height="320" fill="transparent"/>`;
 g+=`<rect x="0" y="252" width="680" height="68" fill="rgba(95,180,217,.16)"/>`;
 g+=`<line x1="25" y1="252" x2="655" y2="252" stroke="var(--border-strong)" stroke-width="3" data-tip="光滑冰面，忽略阻力。"/>`;
 g+=xText(342,304,'光滑冰面（示意）','ts','middle','忽略空气阻力和冰面阻力。');
 g+=`<line x1="${comX}" y1="70" x2="${comX}" y2="260" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 6" data-tip="两人组成的系统在水平方向不受外力，质心位置保持不动。"/>`;
 g+=xText(comX,54,'质心','tiny','middle','两人总动量为零，质心保持不动。');
 g+=skater(x1,'#7c3aed','左者',false,'左边滑冰者。互推时受到向右者施加的向左的力。');
 g+=skater(x2,'#0284c7','右者',true,'右边滑冰者。互推时受到向左者施加的向右的力。');
 if(active){
  const L=.8+.8*F/220,al=L*SCALE;
  g+=xarrow(x1-8,145,x1-8-al,145,'#dc2626','右者对左者','作用在左者身上的力，方向向左。');
  g+=xarrow(x2+8,145,x2+8+al,145,'#059669','左者对右者','作用在右者身上的力，方向向右。');
  g+=xText(340,24,'互推中：两个力大小相等、方向相反','th','middle','两个箭头长度始终相同，因为表示同一对作用力与反作用力。');
 }else if(phase==='coast'){
  g+=xText(340,24,'分开后：水平方向不再受力，各自匀速滑行','th','middle','滑冰者分开后相互作用消失；这里忽略阻力。');
 }else if(phase==='ended'){
  g+=xText(340,24,'到画面边缘：演示暂停，实际仍会匀速滑行','th','middle','暂停只是避免人物滑出画布，不代表受到摩擦力或撞到边界。');
 }else{
  g+=xText(340,24,'按“推一下”开始：两人起初静止','th','middle','准备演示。');
 }
 $('xscene').innerHTML=g;
 const p=m1*v1+m2*v2;
 const cards=[
  ['左者受力',fmt(active?-F:0,'N'),'向右为正。互推时左者受力为负，大小与右者受力相同。'],
  ['右者受力',fmt(active?F:0,'N'),'向右为正。它与左者受力大小相等、方向相反。'],
  ['左者速度',fmt(v1,'m/s'),'同样的力下，质量越大速度变化越小。'],
  ['右者速度',fmt(v2,'m/s'),'速度方向与左者相反。'],
  ['总动量',fmt(Math.abs(p)<1e-8?0:p,'kg·m/s'),'两人总动量保持为零：作用力与反作用力是系统内力。'],
  ['互推时间',fmt(Math.min(simT,PUSH_T),'s'),'为便于观察，假设推力恒定作用 0.8 秒。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}

/* ---------- 辨析挑战 ---------- */
const SCEN=[
 {title:'书静止在水平桌面上',setup:'书保持静止。下面四个力中，既有作用力与反作用力，也有一对平衡力。',
  forces:[
   ['A','地球对书的重力','书','向下'],
   ['B','桌面对书的支持力','书','向上'],
   ['C','书对桌面的压力','桌面','向下'],
   ['D','书对地球的引力','地球','朝向书']],
  ar:[[0,3],[1,2]],bal:[[0,1]],
  note:'另外，重力与支持力大小相等来自“书静止、竖直方向合力为零”，不是牛顿第三定律本身。'},
 {title:'人划船，船在竖直方向没有上下运动',setup:'桨向后推水，水向前推桨；同时船在竖直方向保持平衡。',
  forces:[
   ['A','桨对水的推力','水','向后'],
   ['B','水对桨的推力','桨','向前'],
   ['C','地球对船和人的重力','船和人','向下'],
   ['D','水对船的浮力','船和人','向上']],
  ar:[[0,1]],bal:[[2,3]],
  note:'A、B 是桨和水之间的相互作用；C、D 都作用在船和人这个同一对象上。'},
 {title:'左磁铁放在桌面上，右磁铁靠近它',setup:'两块磁铁相互吸引；只看左磁铁的竖直方向，它没有上下运动。',
  forces:[
   ['A','左磁铁对右磁铁的吸引力','右磁铁','向左'],
   ['B','右磁铁对左磁铁的吸引力','左磁铁','向右'],
   ['C','地球对左磁铁的重力','左磁铁','向下'],
   ['D','桌面对左磁铁的支持力','左磁铁','向上']],
  ar:[[0,1]],bal:[[2,3]],
  note:'A、B 性质都是磁力；C、D 不是作用力与反作用力，而是同一物体在竖直方向的平衡力。'},
 {title:'人站在地面上推墙，竖直方向保持静止',setup:'人水平推墙，墙也推人；竖直方向还受重力和地面支持力。',
  forces:[
   ['A','人对墙的推力','墙','向墙'],
   ['B','墙对人的推力','人','远离墙'],
   ['C','地球对人的重力','人','向下'],
   ['D','地面对人的支持力','人','向上']],
  ar:[[0,1]],bal:[[2,3]],
  note:'A、B 作用在不同物体上，不可能互相抵消；人能加速或保持姿势，还受地面摩擦力等其他力。'}];
let qi=0,qsel=[],qscore=0,qanswered=0,qlock=false;
function samePair(a,b,c,d){return(a===c&&b===d)||(a===d&&b===c)}
function relationOf(sc,a,b){
 if(sc.ar.some(p=>samePair(a,b,p[0],p[1])))return'ar';
 if(sc.bal.some(p=>samePair(a,b,p[0],p[1])))return'bal';
 return'none';
}
function relName(r){return r==='ar'?'作用力与反作用力':r==='bal'?'一对平衡力':'既不是作用力与反作用力，也不是一对平衡力'}
function renderQuiz(){
 const sc=SCEN[qi];
 $('pairquiz').innerHTML=`<div class="card" style="padding:18px;margin:10px 0">
 <p style="font-size:15px;color:var(--text2);margin:0 0 4px"><b>第 ${qi+1} / ${SCEN.length} 题</b> · ${esc(sc.setup)}</p>
 <h3 style="margin:4px 0 12px;font-size:19px">${esc(sc.title)}</h3>
 <p style="margin:0 0 8px;font-size:14px">先点选两个力，再选择它们的关系。</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:9px">${sc.forces.map((f,i)=>`<button class="qf${qsel.includes(i)?' on':''}" data-i="${i}" data-tip="受力物体：${esc(f[2])}；方向：${esc(f[3])}。" style="text-align:left;padding:10px 12px;border-radius:12px;${qsel.includes(i)?'border-color:var(--energy);background:var(--surface1)':''}"><b>${f[0]}</b>｜${esc(f[1])}<br><span style="font-size:12px;color:var(--text2)">受力物体：${esc(f[2])} · 方向：${esc(f[3])}</span></button>`).join('')}</div>
 <div class="modebar" style="margin-top:14px"><button id="kind-ar" data-tip="两个力分别作用在两个相互作用的物体上。">作用力与反作用力</button><button id="kind-bal" data-tip="两个力作用在同一物体上，并使该物体合力为零。">一对平衡力</button><button id="kind-none" data-tip="有些两个力的组合不满足上面任何一种关系。">都不是</button></div>
 <p id="qfb" style="min-height:54px;font-size:15px;line-height:1.6;margin:12px 0 0"></p>
 <div class="modebar" id="qnextwrap" style="margin-top:4px;display:none"><button id="qnext" data-tip="进入下一个情景；完成最后一题后重新开始计分。">下一题 →</button></div></div>`;
 $('pairquiz').onclick=e=>{
  const b=e.target.closest('.qf');
  if(b&&!qlock){const i=+b.dataset.i;if(qsel.includes(i))qsel=qsel.filter(x=>x!==i);else{if(qsel.length>=2)qsel.shift();qsel.push(i)}renderQuiz()}
 };
 $('kind-ar').onclick=()=>judgePair('ar');
 $('kind-bal').onclick=()=>judgePair('bal');
 $('kind-none').onclick=()=>judgePair('none');
 $('qnext').onclick=()=>{qi=(qi+1)%SCEN.length;if(qi===0){qscore=0;qanswered=0}qsel=[];qlock=false;renderQuiz()};
 updateQuizScore();
}
function judgePair(kind){
 if(qlock)return;
 if(qsel.length!==2){$('qfb').textContent='请先点选两个力。';return}
 qlock=true;
 const sc=SCEN[qi],[a,b]=qsel,actual=relationOf(sc,a,b),ok=kind===actual;
 qanswered++;if(ok)qscore++;
 const fa=sc.forces[a],fb=sc.forces[b];
 let basis='';
 if(actual==='ar')basis=`这两个力的受力物体分别是“${fa[2]}”和“${fb[2]}”，是两个不同物体，并描述同一相互作用。`;
 else if(actual==='bal')basis=`这两个力的受力物体都是“${fa[2]}”，作用在同一物体上；它们相等是平衡条件的结果。`;
 else basis=`这两个力既不构成同一相互作用，也不是同一物体上的一对平衡力。`;
 $('qfb').innerHTML=(ok?'<span style="color:var(--measure)">✔ 判断正确。</span>':'<span style="color:var(--resist)">✘ 判断不对。</span>')+` 正确关系是：<b>${relName(actual)}</b>。${esc(basis)} ${esc(sc.note)}`;
 $('qnextwrap').style.display='inline-flex';
 updateQuizScore();
}
function updateQuizScore(){
 $('quizscore').innerHTML=`<div class="metric" data-tip="答对题数 / 已判断次数。完成最后一题后继续会重新计分。"><div class="k">成绩</div><div class="v">${qscore} / ${qanswered}</div></div><div class="metric" data-tip="作用力与反作用力：两个不同受力物体；平衡力：同一个受力物体。"><div class="k">核心区别</div><div class="v">看受力物体</div></div>`;
}

function initExplorer(){
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;xmode=b.dataset.mode;[...$('modes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-push').hidden=xmode!=='push';$('xp-quiz').hidden=xmode!=='quiz'};
 $('btnPush').onclick=startPush;
 $('btnReset').onclick=resetSim;
 ['inForce','inM1','inM2'].forEach(id=>$(id).addEventListener('input',resetSim));
 renderQuiz();
 const loop=ts=>{if(lastTs==null)lastTs=ts;const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;if(xmode==='push'&&!document.hidden){updateSim(dt);renderPush()}requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
