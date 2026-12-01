/* 曲线运动条件实验台：恒定合力下的二维匀加速运动。
   坐标取水平向右为 x、画面向下为 y；夹角 θ 是相对初速度方向顺时针量取，正角向下弯。 */
let cmT=0,cmLastTs=null,cmRunning=false;
const CM_X0=75,CM_Y0=180,CM_SCALE=22,CM_TS=.72,CM_TMAX=7;

function cmArrow(x1,y1,x2,y2,color,tip,dash=false,width=3.3){
 const dx=x2-x1,dy=y2-y1,len=Math.max(Math.hypot(dx,dy),1),ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function cmBall(x,y){
 return `<g data-tip="运动物体，看成质点。"><circle cx="${x}" cy="${y}" r="10" fill="#ea580c"/><circle cx="${x-3}" cy="${y-4}" r="3" fill="#fed7aa" opacity=".8"/></g>`;
}
function cmParams(){
 const v0=+$('inV0').value,F=+$('inF').value,deg=+$('inA').value,m=+$('inM').value;
 const th=deg*Math.PI/180,a=F/m;
 let cs=Math.cos(th),sn=Math.sin(th);
 if(Math.abs(cs)<1e-12)cs=0;if(Math.abs(sn)<1e-12)sn=0;
 return{v0,F,deg,m,th,a,cs,sn,ax:a*cs,ay:a*sn};
}
function cmKin(p,t){
 return{
  x:CM_X0+(p.v0*t+0.5*p.ax*t*t)*CM_SCALE,
  y:CM_Y0+(0.5*p.ay*t*t)*CM_SCALE,
  vx:p.v0+p.ax*t,
  vy:p.ay*t
 };
}
function cmEndTime(p){
 for(let t=0;t<=CM_TMAX;t+=.02){
  const q=cmKin(p,t);
  if(q.x<22||q.x>656||q.y<24||q.y>336)return t;
 }
 return CM_TMAX;
}
function cmPath(p,tEnd,n=80){
 const pts=[];
 for(let i=0;i<=n;i++){const q=cmKin(p,tEnd*i/n);pts.push([q.x,q.y])}
 return pts;
}
function cmClipVec(x,y,vx,vy,scale,maxLen){
 const sp=Math.hypot(vx,vy);
 if(sp<1e-9)return[x,y];
 let len=sp*scale;
 len=Math.min(len,maxLen);
 /* 不截到画布外：保留方向，必要时缩短长度。 */
 const ux=vx/sp,uy=vy/sp;
 const roomX=ux>0?662-x:x-18,roomY=uy>0?342-y:y-18;
 if(Math.abs(ux)>1e-9)len=Math.min(len,roomX/Math.abs(ux));
 if(Math.abs(uy)>1e-9)len=Math.min(len,roomY/Math.abs(uy));
 len=Math.max(0,len);
 return[x+ux*len,y+uy*len];
}
function renderCurve(dt){
 const p=cmParams();
 $('ov0').textContent=fmt(p.v0,'m/s');
 $('oF').textContent=fmt(p.F,'N');
 $('oA').textContent=xf(p.deg)+'°';
 $('oM').textContent=fmt(p.m,'kg');
 const endT=cmEndTime(p);
 if(cmRunning){
  cmT+=dt*CM_TS;
  if(cmT>=endT){cmT=endT;cmRunning=false;$('btnGo').textContent='▶ 开始';$('btnGo').classList.add('on')}
 }
 const q=cmKin(p,cmT),speed=Math.hypot(q.vx,q.vy);
 const ux=p.F?p.cs:1,uy=p.F?p.sn:0;
 let g='';
 /* 图例、参考直线、出发点 */
 g+=cmArrow(20,24,43,24,'#059669','绿色箭头：速度。')+xText(50,24,'v 速度','ts','start','绿色箭头：速度。');
 g+=cmArrow(118,24,141,24,'#dc2626','红色箭头：合力。')+xText(148,24,'F 合力','ts','start','红色箭头：合力。');
 g+=cmArrow(224,24,247,24,'#7c3aed','紫色虚线箭头：加速度。',true)+xText(254,24,'a 加速度','ts','start','紫色虚线箭头：加速度。');
 g+=`<line x1="${CM_X0}" y1="${CM_Y0}" x2="656" y2="${CM_Y0}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="7 7" opacity=".75"/>`;
 g+=xText(614,CM_Y0-13,'不受侧向作用时的直线','ts','middle','灰色虚线：速度方向不发生改变时将沿走的直线。');
 g+=`<circle cx="${CM_X0}" cy="${CM_Y0}" r="4" fill="#64748b"/>`;
 g+=xText(CM_X0-12,CM_Y0+24,'出发点','ts','end','物体从这里以初速度 v₀ 向右出发。');
 /* 轨迹 */
 if(cmT>.02){
  const pts=cmPath(p,cmT);
  g+=`<polyline points="${pts.map(z=>z.join(',')).join(' ')}" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" data-tip="物体已经走过的轨迹。"/>`;
  /* 三个先前位置的切向速度箭头，帮助看出切线方向。 */
  if(cmT>.6){
   [.25,.5,.75].forEach(fr=>{
    const qq=cmKin(p,cmT*fr),ss=Math.hypot(qq.vx,qq.vy);
    if(ss>.05){
     const vv=cmClipVec(qq.x,qq.y,qq.vx,qq.vy,6,48);
     g+=`<g opacity=".42">${cmArrow(qq.x,qq.y,vv[0],vv[1],'#059669','先前位置的速度方向，仍沿该处轨迹切线。')}</g>`;
    }
   });
  }
 }
 /* 物体与矢量 */
 g+=cmBall(q.x,q.y);
 if(speed>.03){
  const ve=cmClipVec(q.x,q.y,q.vx,q.vy,7,72);
  g+=cmArrow(q.x,q.y,ve[0],ve[1],'#059669','速度 v：从物体出发，始终沿轨迹切线。');
 }
 if(p.F>0){
  /* 力与加速度同向。加速度箭头在物体半径范围内平行错开 8px，既保留“属于同一物体”的含义，又避免两个箭头互相盖住。 */
  const px=-uy,py=ux,ox=px*8,oy=py*8,ax0=q.x+ox,ay0=q.y+oy;
  const ae=cmClipVec(ax0,ay0,ux,uy,12*p.a,68);
  g+=cmArrow(ax0,ay0,ae[0],ae[1],'#7c3aed','加速度 a：与合力同向。为便于分辨，紫色虚线箭头在物体内部稍微平行错开；错开只作显示，不改变方向。',true,2.3);
  const fe=cmClipVec(q.x,q.y,ux,uy,8*p.F,76);
  g+=cmArrow(q.x,q.y,fe[0],fe[1],'#dc2626','合力 F：从物体中心出发。它的方向决定加速度方向。',false,4.4);
 }
 $('xscene').innerHTML=g;
 const aa=((p.deg%360)+360)%360;
 const norm=aa>180?aa-360:aa;
 const nearly=z=>Math.abs(z)<.01;
 let motion,why;
 if(p.F===0){motion='匀速直线运动';why='合力为 0，速度大小和方向都不改变。'}
 else if(nearly(norm)){motion='直线运动';why='合力与速度同向，只改变速度大小，不改变运动方向。'}
 else if(nearly(Math.abs(norm)-180)){motion='直线运动';why='合力与速度反向，也只沿同一直线改变快慢；若持续时间足够长，可能先减速再反向。'}
 else{motion='曲线运动';why=`合力与初速度夹角为 ${xf(Math.abs(norm))}°，不在同一直线上；轨迹向${norm>0?'下':'上'}弯，也就是弯向受力一侧。`}
 const cards=[
  ['运动形状',motion,why],
  ['加速度 a = F/m',fmt(p.a,'m/s²'),'加速度方向与合力方向相同。'],
  ['当前速度大小',fmt(speed,'m/s'),'速度是矢量；曲线运动中即使速率不变，方向也在变。'],
  ['速度方向角',fmt(Math.atan2(q.vy,q.vx)*180/Math.PI,'°'),'相对水平向右方向，正角表示向画面下方偏。'],
  ['时间 t',fmt(cmT,'s'),cmT>=endT?'物体已到达画面边界或模拟结束。':'慢放后的计时。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function initExplorer(){
 const reset=()=>{cmT=0;cmRunning=false;$('btnGo').textContent='▶ 开始';$('btnGo').classList.add('on')};
 $('btnGo').onclick=()=>{if(cmT>=cmEndTime(cmParams())-.001)cmT=0;cmRunning=!cmRunning;$('btnGo').textContent=cmRunning?'❚❚ 暂停':'▶ 开始';$('btnGo').classList.toggle('on',!cmRunning)};
 $('btnReset').onclick=reset;
 ['inV0','inF','inA','inM'].forEach(id=>$(id).addEventListener('input',reset));
 const loop=ts=>{if(cmLastTs==null)cmLastTs=ts;const dt=Math.min(.05,(ts-cmLastTs)/1000);cmLastTs=ts;if(!document.hidden)renderCurve(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
