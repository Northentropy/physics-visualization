/* 实验台：两球对比下落。默认是理想自由落体；空气阻力开关只做趋势示意。 */
let xmode='compare',simT=0,simPlaying=false,lastTs=null,dragObjs=null;
const G=9.8,GROUND=285,SCALE=4.6,DRAGK=0.12;

function readParams(){
 return{
  A:{name:'A 球',color:'#0284c7',x:205,H:+$('inHa').value,mass:+$('inMa').value},
  B:{name:'B 球',color:'#7c3aed',x:475,H:+$('inHb').value,mass:+$('inMb').value}
 };
}
function freshDragState(){return{A:{fallen:0,v:0,landed:false,landT:0},B:{fallen:0,v:0,landed:false,landT:0}}}
function resetSim(){simT=0;simPlaying=false;dragObjs=freshDragState()}
function idealState(H,t){
 const tl=Math.sqrt(2*H/G);
 if(t>=tl)return{fallen:H,v:Math.sqrt(2*G*H),landed:true,landT:tl,predictT:tl};
 return{fallen:.5*G*t*t,v:G*t,landed:false,landT:tl,predictT:tl};
}
function stepDrag(st,H,mass,dt,tEnd){
 if(st.landed)return;
 const n=Math.max(1,Math.ceil(dt/0.004)),d=dt/n,t0=tEnd-dt;
 let elapsed=0;
 for(let i=0;i<n;i++){
  const h0=st.fallen,v0=st.v;
  const a=G-(DRAGK/mass)*v0*v0;
  const v1=v0+a*d,h1=h0+v1*d;
  if(h1>=H){
   const frac=h1>h0?(H-h0)/(h1-h0):1;
   st.fallen=H;
   st.v=v0+(v1-v0)*frac;
   st.landed=true;
   st.landT=t0+elapsed+frac*d;
   break;
  }
  st.fallen=h1;st.v=v1;elapsed+=d;
 }
}
function arrowDown(x,y,len,color,label,tip){
 const x2=x,y2=y+len,ex=x2,ey=y2-10;
 return`<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/><polygon points="${x2},${y2} ${ex-6},${ey} ${ex+6},${ey}" fill="${color}"/><text x="${x+9}" y="${y+len/2}" text-anchor="start" dominant-baseline="central" font-size="12" font-weight="650" fill="${color}">${esc(label)}</text></g>`;
}
function arrowUp(x,y,len,color,tip){
 const y2=y-len,ey=y2+10;
 return`<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${x}" y2="${ey}" stroke="${color}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><polygon points="${x},${y2} ${x-5},${ey} ${x+5},${ey}" fill="${color}" opacity=".85"/></g>`;
}
function ballSvg(x,y,r,color,label,tip){
 const ly=y>225?y-r-12:y+r+16;
 return`<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x-r*.32}" cy="${y-r*.32}" r="${r*.26}" fill="rgba(255,255,255,.32)"/>${xText(x,ly,label,'ts','middle',label+'。颜色与图例一致。')}</g>`;
}
function renderExplorer(dt){
 if(!dragObjs)resetSim();
 const p=readParams(),dragOn=$('inDrag').checked;
 $('oha').textContent=fmt(p.A.H,'m');$('ohb').textContent=fmt(p.B.H,'m');
 $('oma').textContent=fmt(p.A.mass,'kg');$('omb').textContent=fmt(p.B.mass,'kg');
 $('odrag').textContent=dragOn?'打开（仅示意）':'关闭';
 if(simPlaying){
  simT+=dt;
  if(dragOn){stepDrag(dragObjs.A,p.A.H,p.A.mass,dt,simT);stepDrag(dragObjs.B,p.B.H,p.B.mass,dt,simT)}
 }
 const states={
  A:dragOn?{...dragObjs.A,predictT:dragObjs.A.landed?dragObjs.A.landT:0}:idealState(p.A.H,simT),
  B:dragOn?{...dragObjs.B,predictT:dragObjs.B.landed?dragObjs.B.landT:0}:idealState(p.B.H,simT)
 };
 if(states.A.landed&&states.B.landed)simPlaying=false;
 $('oplaystate').textContent=simPlaying?'下落中':states.A.landed&&states.B.landed?'已结束':simT>0?'已暂停':'已就绪';
 let svg=`<rect x="0" y="0" width="680" height="320" fill="var(--surface)"/>`;
 svg+=xText(340,18,dragOn?'空气阻力效果示意（非精确模型）':'理想自由落体：只受重力，从静止释放','th','middle',dragOn?'当前打开的是定性示意，不是精确空气阻力计算。':'当前忽略空气阻力，两个球都做理想自由落体。');
 /* 左侧公共高度尺 */
 for(let m=0;m<=40;m+=10){const yy=GROUND-m*SCALE;
  svg+=`<line x1="52" y1="${yy}" x2="72" y2="${yy}" stroke="var(--muted)" stroke-width="1.5" data-tip="高度尺，单位米。竖直比例在两个小球之间一致。"/>`;
  svg+=xText(40,m===0?yy+12:yy,m+' m','tiny','end','高度尺读数，单位米。')}
 svg+=`<line x1="62" y1="${GROUND-45*SCALE}" x2="62" y2="${GROUND}" stroke="var(--border-strong)" stroke-width="1.5" data-tip="高度尺。最高 45 m。"/>`;
 svg+=`<rect x="86" y="62" width="508" height="${GROUND-62}" rx="14" fill="rgba(100,116,139,.045)" data-tip="下落区域。两个小球在同一竖直比例下运动。"/>`;
 svg+=`<line x1="0" y1="${GROUND}" x2="680" y2="${GROUND}" stroke="var(--border-emph)" stroke-width="3" data-tip="地面。"/>`;
 svg+=xText(340,306,'地面','ts','middle','小球到达这里就停止。');
 svg+=arrowDown(340,48,34,'#d97706','g','橙色箭头表示重力加速度方向：竖直向下。大小取 9.8 m/s²。');
 svg+=`<circle cx="80" cy="64" r="6" fill="#0284c7" data-tip="A 球图例。"/>`+xText(94,64,'A：蓝球','th','start','A 球图例。');
 svg+=`<circle cx="545" cy="64" r="6" fill="#7c3aed" data-tip="B 球图例。"/>`+xText(559,64,'B：紫球','th','start','B 球图例。');
 for(const key of ['A','B']){
  const obj=p[key],st=states[key],x=obj.x;
  const startY=GROUND-16-obj.H*SCALE;
  const y=GROUND-16-(obj.H-st.fallen)*SCALE;
  const color=obj.color;
  svg+=`<line x1="${x}" y1="${startY}" x2="${x}" y2="${GROUND-16}" stroke="${color}" stroke-width="1.8" stroke-dasharray="5 7" opacity=".32" data-tip="${esc(obj.name+'球心的竖直下落轨迹。')}"/>`;
  svg+=`<line x1="${x-56}" y1="${startY}" x2="${x+56}" y2="${startY}" stroke="${color}" stroke-width="2" stroke-dasharray="6 5" data-tip="${esc(obj.name+'的释放高度。')}"/>`;
  svg+=xText(x+(key==='A'?63:-63),startY,fmt(obj.H,'m'),'tiny',key==='A'?'start':'end',obj.name+'释放高度。');
  if(st.fallen>0.03&&!st.landed)svg+=`<line x1="${x}" y1="${startY}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="4" opacity=".18" data-tip="已经下落的路程在竖线上用浅色标出。"/>`;
  if(dragOn&&!st.landed)svg+=arrowUp(x-34,y+12,24,'#0891b2','空气阻力示意，方向向上。这里只表现趋势，不是精确计算。');
  svg+=ballSvg(x,y,16,color,obj.name,`${obj.name}：质量 ${fmt(obj.mass,'kg')}，释放高度 ${fmt(obj.H,'m')}。默认理想自由落体中质量不影响下落。`);
  if(!st.landed&&st.v>0.05){
   const vl=Math.min(54,12+st.v*1.45,Math.max(12,312-y));
   svg+=arrowDown(x+34,y,vl,color,'v','蓝色或紫色箭头表示小球当前速度，方向向下，长度随速度增大；接近地面时为留在画面内而缩短。');
  }
  if(st.landed){
   svg+=`<circle cx="${x}" cy="${GROUND-16}" r="24" fill="none" stroke="${color}" stroke-width="2" opacity=".45" data-tip="小球已经落地。"/>`;
   svg+=xText(x,GROUND-58,'已落地','tm','middle',obj.name+'已经到达地面。');
  }

 }
 if(dragOn)svg+=xText(340,36,'阻力示意：同形状下，质量越小通常受影响越明显','ts','middle','这只是定性趋势，不代表真实物体的精确结果。');
 else svg+=xText(340,36,'同一高度 → 同时落地；不同高度 → 高者用时更长','ts','middle','理想自由落体中落地时间由高度决定，不由质量决定。');
 $('xscene').innerHTML=svg;
 const rough=v=>Math.round(v*2)/2;
 const shown=(v,unit)=>dragOn?fmt(rough(v),unit):fmt(v,unit);
 const suffix=dragOn?'（示意）':'';
 const landText=st=>st.landed?(dragOn?fmt(Math.round(st.landT*10)/10,'s')+'（示意）':fmt(st.landT,'s')):(dragOn?'未到地':'预计 '+fmt(st.predictT,'s'));
 const cards=[
  ['时间 t',fmt(simT,'s'),'从点击“释放”开始计时。'],
  ['A 下落高度'+suffix,shown(states.A.fallen,'m'),dragOn?'示意模型读数，只看变化趋势，不用于精确计算。':'由 h=½gt² 计算。'],
  [states.A.landed?'A 落地速度'+suffix:'A 速度'+suffix,shown(states.A.v,'m/s'),states.A.landed?'小球触地瞬间的速度；落地后不再继续自由下落。':'理想情况下 v=gt，方向竖直向下；空气阻力示意打开时只看趋势。'],
  ['B 下落高度'+suffix,shown(states.B.fallen,'m'),dragOn?'示意模型读数，只看变化趋势，不用于精确计算。':'与 A 使用相同的竖直尺度，便于直接对比。'],
  [states.B.landed?'B 落地速度'+suffix:'B 速度'+suffix,shown(states.B.v,'m/s'),states.B.landed?'小球触地瞬间的速度；落地后不再继续自由下落。':'理想情况下 v=gt，方向竖直向下；空气阻力示意打开时只看趋势。'],
  ['落地时间','A：'+landText(states.A)+' · B：'+landText(states.B),dragOn?'空气阻力示意下的落地时间只用于比较趋势。':'理想情况下 t=√(2h/g)，质量不影响结果。']];
 if(dragOn)cards.push(['模型说明','读数仅看趋势','空气阻力效果采用极简示意模型，不能精确预测真实物体。']);
 $('readout').innerHTML=cards.map(([k,val,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${esc(val)}</div></div>`).join('');
 $('btnPlay').textContent=simPlaying?'❚❚ 暂停':'▶ 释放';
}
function renderCalc(){
 const h=+$('inHcalc').value,t=Math.sqrt(2*h/G),v=G*t;
 $('ohcalc').textContent=fmt(h,'m');
 const cards=[
  ['下落高度 h',fmt(h,'m'),'从静止开始下落的高度。'],
  ['落地时间 t',fmt(t,'s'),'由 t=√(2h/g) 计算，g 取 9.8 m/s²。'],
  ['落地速度 v',fmt(v,'m/s'),'由 v=gt 计算，方向竖直向下。'],
  ['适用条件','只受重力 · v₀=0','忽略空气阻力；若阻力不能忽略，结果只是近似。']];
 $('calcout').innerHTML=cards.map(([k,val,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${esc(val)}</div></div>`).join('');
}
function initExplorer(){
 resetSim();
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;xmode=b.dataset.mode;[...$('modes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-compare').hidden=xmode!=='compare';$('xp-calc').hidden=xmode!=='calc';if(xmode==='calc')renderCalc();else renderExplorer(0)};
 ['inHa','inHb','inMa','inMb'].forEach(id=>$(id).addEventListener('input',()=>{resetSim();renderExplorer(0)}));
 $('inDrag').addEventListener('change',()=>{resetSim();renderExplorer(0)});
 $('btnPlay').onclick=()=>{if(statesAllLanded())resetSim();simPlaying=!simPlaying;renderExplorer(0)};
 $('btnReset').onclick=()=>{resetSim();renderExplorer(0)};
 $('inHcalc').addEventListener('input',renderCalc);
 renderExplorer(0);renderCalc();
 const loop=ts=>{if(lastTs==null)lastTs=ts;const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;if(!document.hidden&&xmode==='compare')renderExplorer(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
function statesAllLanded(){
 if(!dragObjs)return false;
 const p=readParams(),dragOn=$('inDrag')&&$('inDrag').checked;
 if(dragOn)return dragObjs.A.landed&&dragObjs.B.landed;
 return simT>=Math.sqrt(2*p.A.H/G)&&simT>=Math.sqrt(2*p.B.H/G);
}
