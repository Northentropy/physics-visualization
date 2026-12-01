/* 交变电流实验台：同一个 theta 同时驱动线圈、Φ/e 曲线、电表与读数。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',BC='#0891b2',CUR='#7c3aed',MOVE='#ea580c',GRAY='#64748b',COIL='#d97706',GREEN='#059669';
 const S0=.020;
 const ac={playing:true,theta:0,n:50,N:1,B:.010,t:0};
 let lastTs=null;
 const TAU=Math.PI*2;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2.2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=6){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function fmtV(v){const a=Math.abs(v);return a<1?xf(v*1000)+' mV':xf(v)+' V'}
 function fmtWb(v){const mv=v*1000;return (Math.abs(mv)<.005?0:mv).toFixed(2)+' mWb'}
 function data(){
  const omega=TAU*ac.n,em=ac.N*omega*ac.B*S0,phase=((ac.theta%TAU)+TAU)%TAU;
  let eN=Math.sin(ac.theta),phiN=Math.cos(ac.theta);
  if(Math.abs(eN)<1e-12)eN=0;
  if(Math.abs(phiN)<1e-12)phiN=0;
  const e=em*eN,phi=ac.B*S0*phiN;
  return{playing:ac.playing,theta:ac.theta,thetaDeg:phase*180/Math.PI,phase,n:ac.n,N:ac.N,B:ac.B,omega,em,e,phi,eN,phiN,t:ac.t};
 }
 function machine(x,y,r,th){
  const ax=x-r*Math.sin(th),ay=y-r*Math.cos(th),dx=x+r*Math.sin(th),dy=y+r*Math.cos(th);
  const sgn0=Math.sin(th),zeroMark=Math.abs(sgn0)<1e-9,pos=sgn0>=0;
  let s=`<g data-tip="沿转轴看到的横截面。竖直虚线是中性面；圆点表示电流流出纸面，叉号表示流入纸面。">`;
  for(const yy of [y-r*.72,y,y+r*.72])s+=line(x-r-35,yy,x+r+21,yy,BC,1.8,false,.48)+head(x+r+27,yy,0,BC,5.5);
  s+=txt(x+r+30,y-r*.72-12,'B','tm','start');
  s+=line(x,y-r-25,x,y+r+12,GRAY,1.8,true,.85)+txt(x,y-r-37,'中性面','ts');
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 5"/>`;
  s+=line(ax,ay,dx,dy,COIL,7,false,1)+`<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>`;
  function endMark(ex,ey,out,lab){
   let z=`<circle cx="${ex}" cy="${ey}" r="12.5" fill="var(--surface)" stroke="${COIL}" stroke-width="2.4"/>`;
   if(out===true)z+=`<circle cx="${ex}" cy="${ey}" r="3" fill="${CUR}"/>`;
   else if(out===false)z+=`<path d="M${ex-4.7} ${ey-4.7} L${ex+4.7} ${ey+4.7} M${ex+4.7} ${ey-4.7} L${ex-4.7} ${ey+4.7}" stroke="${CUR}" stroke-width="2.1" stroke-linecap="round"/>`;
   const rx=(ex-x)/r,ry=(ey-y)/r;
   const labAnchor=Math.abs(rx)>.55?(rx>0?'start':'end'):'middle';
   z+=txt(ex+rx*20,ey+ry*20,lab,'ts',labAnchor);
   return z;
  }
  s+=endMark(ax,ay,zeroMark?null:pos,'A（AB）')+endMark(dx,dy,zeroMark?null:!pos,'D（CD）');
  /* 速度方向箭头：匀速圆周运动的切线。 */
  for(const q of [[ax,ay,1],[dx,dy,-1]]){
   const sg=q[2],vx=-Math.cos(th)*sg,vy=Math.sin(th)*sg,len=29,x2=q[0]+vx*len,y2=q[1]+vy*len;
   s+=line(q[0],q[1],x2-7*vx,y2-7*vy,MOVE,2.1)+head(x2,y2,Math.atan2(vy,vx),MOVE,5.5);
  }
  return s+'</g>';
 }
 function graph(x,y,w,h,th){
  const left=38,right=13,top=25,bottom=31,px=x+left,pw=w-left-right,py=y+top,ph=h-top-bottom,mid=py+ph/2;
  const phase=((th%TAU)+TAU)%TAU,X=f=>px+f/TAU*pw,Y=v=>mid-v*(ph/2-4);
  function curve(fn,color,op,width=2.1,dash=true){
   const pts=[];for(let k=0;k<=110;k++){const f=k/110*TAU;pts.push([X(f),Y(fn(f))])}
   return`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${op}"${dash?' stroke-dasharray="6 5"':''} stroke-linecap="round"/>`;
  }
  let s=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(x+w/2,y+14,'同一 θ：Φ-t 与 e-t','ts');
  s+=line(px,mid,x+w-right,mid,GRAY,1.3)+line(px,mid,px,py,GRAY,1.3)+head(x+w-right,mid,0,GRAY,5)+head(px,py,-Math.PI/2,GRAY,5);
  for(const v of [1,-1])s+=line(px,Y(v),x+w-right,Y(v),GRAY,1,true,.25)+txt(px-6,Y(v),v>0?'+1':'−1','tiny','end');
  s+=txt(px-6,mid,'0','tiny','end')+txt(x+w-10,y+h-10,'t（一周期）','tiny','end');
  const marks=[[0,'甲'],[Math.PI/2,'乙'],[Math.PI,'丙'],[Math.PI*1.5,'丁']];
  for(const m of marks)s+=txt(X(m[0]),y+h-13,m[1],'tiny');
  s+=curve(f=>Math.cos(f),GREEN,.42)+curve(f=>Math.sin(f),CUR,.42);
  const gx=X(phase);
  s+=line(gx,py,gx,py+ph,MOVE,1.5,true,.85);
  s+=`<circle cx="${gx}" cy="${Y(Math.cos(phase))}" r="5" fill="${GREEN}" stroke="var(--surface)" stroke-width="1.5" data-tip="绿色点：Φ/Φm=cosθ"/>`;
  s+=`<circle cx="${gx}" cy="${Y(Math.sin(phase))}" r="5" fill="${CUR}" stroke="var(--surface)" stroke-width="1.5" data-tip="紫色点：e/Em=sinθ"/>`;
  s+=`<line x1="${x+w-86}" y1="${y+34}" x2="${x+w-68}" y2="${y+34}" stroke="${CUR}" stroke-width="3"/>${txt(x+w-62,y+34,'e/Em','tiny','start')}`;
  s+=`<line x1="${x+w-86}" y1="${y+51}" x2="${x+w-68}" y2="${y+51}" stroke="${GREEN}" stroke-width="3"/>${txt(x+w-62,y+51,'Φ/Φm','tiny','start')}`;
  return s+'</g>';
 }
 function meter(x,y,eN,r=27){
  const a=clampN(eN,-1,1)*.95,len=r-7,x2=x+Math.sin(a)*len,y2=y-Math.cos(a)*len;
  let s=`<g data-tip="理想零中心瞬时值电表。指针向右表示教材约定的 E→负载→F 正方向，向左为反方向。"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.7"/>`;
  for(const aa of [-.95,0,.95]){
   const x1=x+Math.sin(aa)*(r-7),y1=y-Math.cos(aa)*(r-7),xx=x+Math.sin(aa)*(r-3),yy=y-Math.cos(aa)*(r-3);
   s+=line(x1,y1,xx,yy,GRAY,1.3);
  }
  s+=line(x,y,x2-3*Math.sin(a),y2+3*Math.cos(a),CUR,2.8)+head(x2,y2,Math.atan2(y2-y,x2-x),CUR,6);
  s+=`<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${txt(x,y+r+12,'零中心电表（右偏=E→F）','ts')}</g>`;
  return s;
 }
 function resistorX(x,y){
  const pts=[[x-34,y],[x-24,y],[x-17,y-9],[x-7,y+9],[x+3,y-9],[x+13,y+9],[x+21,y],[x+34,y]];
  return`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${GRAY}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${txt(x,y+24,'纯电阻 R','ts')}`;
 }
 function bar(x,y,w,label,v,color){
  const cx=x+w/2,h=10,len=Math.abs(v)*(w/2-8),x1=v>=0?cx:cx-len,x2=v>=0?cx+len:cx;
  let s=txt(x,y-13,label,'ts','start')+line(x+8,y,x+w-8,y,GRAY,1.4)+line(cx,y-8,cx,y+8,GRAY,1.4);
  if(len>.2)s+=line(x1,y,x2,y,color,7,false,.85);
  return s+txt(x+w+5,y,v.toFixed(2),'tm','start');
 }
 function render(){
  const d=data(),th=ac.theta;
  const phaseDeg=d.thetaDeg;
  let s=txt(340,18,'转动线圈发电：位置、曲线、电表严格同步','th','middle','三处显示都来自同一个 θ。');
  s+=machine(160,148,82,th);
  s+=txt(160,257,`θ=${xf(phaseDeg)}°`,'tm','middle','θ 从竖直中性面开始量。');
  s+=graph(308,28,352,204,th);
  /* 底部左侧：AB/CD—滑环—电刷连接关系，以及教材约定的 E→负载→F 正方向。 */
 s+=`<rect x="20" y="278" width="282" height="152" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=txt(161,293,'连接关系与教材正方向','ts');
 s+=txt(28,309,'A(AB)→K→电刷E','tiny','start')+txt(274,309,'D(CD)→L→电刷F','tiny','end');
 const zeroI=Math.abs(d.eN)<=.03,positive=d.eN>0;
 s+=txt(161,324,zeroI?'电流为0；正方向约定 E→负载→F':positive?'正半周：E→负载→F（正，右偏）':'负半周：F→负载→E（负，左偏）','tiny','middle','教材约定电流从 E 经过负载流向 F 为正；表针右偏与曲线正半周都按此约定。');
 /* 滑环 K/L 与电刷 E/F 接触；外电路从左端 E 经电表、电阻到右端 F。 */
 s+=line(48,315,48,337,COIL,2)+line(254,315,254,337,COIL,2);
 s+=`<circle cx="48" cy="346" r="8" fill="none" stroke="${COIL}" stroke-width="4"/><circle cx="254" cy="346" r="8" fill="none" stroke="${COIL}" stroke-width="4"/>`;
 s+=txt(32,346,'K','tiny','end')+txt(270,346,'L','tiny','start');
 s+=`<rect x="36" y="353" width="24" height="9" rx="3" fill="${GRAY}"/><rect x="242" y="353" width="24" height="9" rx="3" fill="${GRAY}"/>`;
 s+=txt(32,363,'E','tiny','end')+txt(270,363,'F','tiny','start');
 s+=`<polyline points="48,362 48,374 95,374" fill="none" stroke="${GRAY}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=line(149,374,173,374,GRAY,2.3);
 s+=`<polyline points="241,374 254,374 254,362" fill="none" stroke="${GRAY}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=meter(122,374,d.eN,27);
 s+=resistorX(207,374);
 if(!zeroI){
  if(positive)s+=line(53,374,80,374,MOVE,2.4)+head(90,374,0,MOVE,5.5);
  else s+=line(88,374,63,374,MOVE,2.4)+head(54,374,Math.PI,MOVE,5.5);
 }
 /* 底部右侧：归一化双向条。 */
 s+=`<rect x="318" y="240" width="342" height="190" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=txt(489,256,'同步定量读数','ts');
  s+=bar(342,294,190,'Φ/Φm',d.phiN,GREEN);
  s+=bar(342,340,190,'e/Em',d.eN,CUR);
  const nearZero=Math.abs(d.eN)<.035,nearPeak=Math.abs(d.eN)>.965;
  const pos=nearZero?(d.phiN>=0?'中性面（甲/甲）':'中性面（丙）'):nearPeak?(d.eN>=0?'正峰值（乙）':'负峰值（丁）'):'普通位置';
  s+=txt(489,386,pos,'tm','middle','靠近特殊位置时给出名称；普通位置只表示连续变化。');
  scene.innerHTML=s;
  const direction=Math.abs(d.eN)<1e-9?'此刻为 0':d.eN>0?'E→负载→F（正）':'F→负载→E（负）';
  readout.innerHTML=metric('转角 θ',xf(phaseDeg)+'°')+metric('位置判断',pos)+metric('Φ（一匝）',fmtWb(d.phi))+metric('Φ/Φm',d.phiN.toFixed(3))+metric('电动势 e',fmtV(d.e))+metric('e/Em',d.eN.toFixed(3))+metric('峰值 Em',fmtV(d.em))+metric('电流方向',direction)+metric('频率 f',xf(ac.n)+' Hz')+metric('周期 T',xf(1/ac.n)+' s');
  $('acOn').textContent=xf(ac.n)+' r/s';
  $('acON').textContent=xf(ac.N)+' 匝';
  $('acOB').textContent=ac.B.toFixed(3)+' T';
  $('acOA').textContent=xf(phaseDeg)+'°';
  if(document.activeElement!==$('acA'))$('acA').value=String(Math.round(phaseDeg));
  $('acPlay').textContent=ac.playing?'❚❚ 暂停':'▶ 继续';
 }
 function syncFromInputs(){ac.n=val('acN');ac.N=val('acNT');ac.B=val('acB');render()}
 function loop(ts){
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden&&ac.playing){
   ac.t+=dt;
   /* 视觉角速度按物理转速同比例缩放：n=50 r/s 时画面 0.5 圈/s。 */
   ac.theta+=TAU*ac.n/100*dt;
  }
  render();
  requestAnimationFrame(loop);
 }
 $('acN').addEventListener('input',syncFromInputs);
 $('acNT').addEventListener('input',syncFromInputs);
 $('acB').addEventListener('input',syncFromInputs);
 $('acA').addEventListener('input',()=>{ac.playing=false;ac.theta=val('acA')*Math.PI/180;render()});
 $('acPlay').onclick=()=>{ac.playing=!ac.playing;render()};
 $('acNeutral').onclick=()=>{ac.playing=false;ac.theta=0;render()};
 $('acPerp').onclick=()=>{ac.playing=false;ac.theta=Math.PI/2;render()};
 $('acReset').onclick=()=>{ac.playing=true;ac.theta=0;ac.t=0;ac.n=50;ac.N=1;ac.B=.010;$('acN').value=50;$('acNT').value=1;$('acB').value=.010;$('acA').value=0;render()};
 window.acData=function(){
  const d=data();
  const x=308,left=38,right=13,w=352,pw=w-left-right;
  d.graphX=x+left+d.phase/TAU*pw;
  d.meterNeedleAngle=d.eN*.95;
  return d;
 };
 render();requestAnimationFrame(loop);
}
