/* 互感和自感实验台：通电对比与断电闪光，电流按理想 RL 解析解实时计算。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',BC='#0891b2',CUR='#7c3aed',MOVE='#ea580c',GRAY='#64748b',COIL='#d97706',GREEN='#059669',YELLOW='#facc15';
 const E0=6,RB=12;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 let lastTs=null;
 const ms={mode:'on',L:8,rc:4,R:4,phase:'open',t:0,openI:0,openTau:0};
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2.5,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function arrow(x1,y1,x2,y2,c,label,tip,w=3,lx=10,ly=0){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<3)return'';
  const ux=dx/L,uy=dy/L,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}>${line(x1,y1,bx,by,c,w)}${head(x2,y2,Math.atan2(dy,dx),c,7)}${label?txt(x2+lx,y2+ly,label,'tm','start'):''}</g>`;
 }
 function wire(points,tipText='导线电阻忽略。'){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${GRAY}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"${tipText?` data-tip="${esc(tipText)}"`:''}/>`}
 function bulb(x,y,b,label,tip){
  b=clampN(b,0,1);let s=`<g${tip?` data-tip="${esc(tip)}"`:''}>`;
  if(b>.02)s+=`<circle cx="${x}" cy="${y}" r="${27+12*b}" fill="${YELLOW}" opacity="${(.08+.24*b).toFixed(2)}"/>`;
  s+=`<circle cx="${x}" cy="${y}" r="18" fill="${b>.02?YELLOW:'var(--surface1)'}" opacity="${(.28+.72*b).toFixed(2)}" stroke="var(--border-strong)" stroke-width="1.7"/>`;
  s+=`<path d="M${x-10} ${y+4} Q${x} ${y-8} ${x+10} ${y+4}" fill="none" stroke="#334155" stroke-width="1.5" opacity=".75"/>`;
  if(label)s+=txt(x,y+34,label,'ts');
  return s+'</g>';
 }
 function coil(x,y,label,tip){
  let s=`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x-48}" y1="${y}" x2="${x+48}" y2="${y}" stroke="${GRAY}" stroke-width="2.5"/>`;
  for(let i=0;i<5;i++)s+=`<circle cx="${x-32+i*16}" cy="${y}" r="10" fill="none" stroke="${COIL}" stroke-width="3.4"/>`;
  if(label)s+=txt(x,y+30,label,'ts');
  return s+'</g>';
 }
 function resistorX(x,y,label,tip){
  const pts=[[x-36,y],[x-26,y],[x-18,y-11],[x-6,y+11],[x+6,y-11],[x+18,y+11],[x+26,y],[x+36,y]];
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${GRAY}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>${txt(x,y+28,label,'ts')}</g>`;
 }
 function switchX(x,y,open,label){
  const ex=x+48,ey=open?y-24:y;
  return`<g data-tip="${esc(open?'开关断开：电源支路被切断。':'开关闭合。')}"><circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${ex}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><line x1="${x}" y1="${y}" x2="${ex-3}" y2="${ey}" stroke="${GRAY}" stroke-width="3" stroke-linecap="round"/>${txt(x+24,y+22,label,'ts')}</g>`;
 }
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function bright(i,ref=.5){return clampN((i/ref)*(i/ref),0,1)}
 function params(){
  const r1=ms.rc+RB,r2=ms.R+RB;
  return{r1,r2,tauOn:ms.L/r1,i1ss:E0/r1,i2ss:E0/r2,ib0:E0/RB,ilss:E0/ms.rc,tauOff:ms.L/(ms.rc+RB)};
 }
 function onCurrents(){
  const p=params();
  if(ms.phase!=='closed')return{i1:0,i2:0,p};
  return{i1:p.i1ss*(1-Math.exp(-ms.t/p.tauOn)),i2:p.i2ss,p};
 }
 function offCurrents(){
  const p=params();
  if(ms.phase==='closed')return{il:p.ilss*(1-Math.exp(-ms.t/(ms.L/ms.rc))),ib:p.ib0,p,steady:ms.t>4*(ms.L/ms.rc)};
  if(ms.phase==='opened'){
   const i=ms.openI*Math.exp(-ms.t/ms.openTau);
   return{il:i,ib:i,p,steady:false};
  }
  return{il:0,ib:0,p,steady:false};
 }
 function pts(fn,xmax,n=90){const a=[];for(let k=0;k<=n;k++){const x=xmax*k/n;a.push([x,fn(x)])}return a}
 function graph(x,y,w,h,xmax,ymax,series,title,xlabel,ylabel='I/A'){
  const left=36,bottom=28,top=12,right=12;
  const X=v=>x+left+v/xmax*(w-left-right),Y=v=>y+h-bottom-v/ymax*(h-bottom-top);
  let s=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=line(x+left,y+h-bottom,x+w-right,y+h-bottom,GRAY,1.4)+line(x+left,y+h-bottom,x+left,y+top,GRAY,1.4);
  s+=head(x+w-right,y+h-bottom,0,GRAY,5)+head(x+left,y+top,-Math.PI/2,GRAY,5);
  s+=txt(x+w-8,y+h-22,xlabel,'tiny','end')+txt(x+left,y+1,ylabel,'tiny');
  s+=txt(x+w/2,y+12,title,'ts');
  for(const f of [.5,1])s+=`<line x1="${X(0)}" y1="${Y(ymax*f)}" x2="${X(xmax)}" y2="${Y(ymax*f)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 5"/>`;
  s+=txt(x+left-5,Y(ymax),xf(ymax),'tiny','end')+txt(x+left-5,Y(ymax*.5),xf(ymax*.5),'tiny','end')+txt(x+left-5,Y(0),'0','tiny','end');
  s+=txt(X(xmax),y+h-8,xf(xmax),'tiny','end')+txt(X(0)+3,y+h-8,'0','tiny','start');
  series.forEach((ser,idx)=>{
   const pp=ser.pts.map(p=>[X(p[0]),Y(clampN(p[1]/ymax,0,1.05)*ymax)]);
   if(pp.length>1)s+=`<polyline points="${pp.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${ser.color}" stroke-width="${ser.width||2.8}" stroke-linecap="round"${ser.dash?' stroke-dasharray="6 5"':''} opacity="${ser.op??1}"/>`;
   if(ser.label)s+=txt(x+w-10,y+30+idx*18,ser.label,'tiny','end');
  });
  return s+'</g>';
 }
 function renderOn(){
  const {i1,i2,p}=onCurrents();
  let s=txt(340,22,'通电对比：线圈支路电流只能逐渐增大','th','middle','A1 与线圈串联，A2 与可调电阻串联。');
  /* 电路框 */
  s+=wire([[88,142],[294,142]],'上方支路：A1 与线圈串联。');
  s+=wire([[88,230],[294,230]],'下方支路：A2 与可调电阻串联。');
  s+=wire([[88,142],[88,230]],'左公共节点。');s+=wire([[294,142],[294,230]],'右公共节点。');
  s+=wire([[88,230],[88,231]],'连接电源上端。');
  s+=wire([[88,287],[88,310],[120,310]],'电源下端接开关。');
  s+=wire([[168,310],[294,310],[294,230]],'开关另一端接右节点。');
  s+=xBattery(88,266);
  s+=switchX(120,310,ms.phase!=='closed','S');
  s+=bulb(137,142,bright(i1),'A1','A1 亮度由自身电流决定。');
  s+=coil(230,142,'线圈 L','线圈有电阻 r，也有自感 L。');
  s+=bulb(137,230,bright(i2),'A2','对比支路几乎没有自感。');
  s+=resistorX(230,230,'可调 R','教材实验中先调 R 使两灯稳态亮度相同。');
  if(ms.phase==='closed'){
   s+=arrow(101,116,282,116,MOVE,'','线圈支路电流逐渐增大。',2.7);
   s+=arrow(101,256,282,256,BLUE,'','对比支路电流迅速达到稳态。',2.7);
  }else s+=txt(185,354,'点击“闭合开关”开始','ts');
  /* 图像 */
  const xmax=4,ymax=Math.max(p.i1ss,p.i2ss,.35)*1.18;
  const upto=ms.phase==='closed'?Math.min(ms.t,xmax):0;
  const full1=pts(t=>p.i1ss*(1-Math.exp(-t/p.tauOn)),xmax);
  const full2=pts(t=>p.i2ss,xmax);
  const live1=pts(t=>p.i1ss*(1-Math.exp(-t/p.tauOn)),Math.max(.02,upto),70);
  const live2=pts(t=>p.i2ss,Math.max(.02,upto),2);
  s+=graph(358,58,302,294,xmax,ymax,[
   {pts:full1,color:MOVE,op:.18,dash:true,width:2},
   {pts:full2,color:BLUE,op:.18,dash:true,width:2},
   {pts:live1,color:MOVE,label:'A1 线圈支路',width:3.2},
   {pts:live2,color:BLUE,label:'A2 对比支路',width:3}
  ],'I–t（通电后 0～4 s）','t/s');
  const tauTxt=xf(p.tauOn)+' s';
  s+=txt(510,384,ms.phase==='closed'?`已通电 ${xf(ms.t)} s · τ=${tauTxt}`:'断开后电流为零，等待闭合','ts','middle','时间常数 τ=L/(r线圈+R灯)。');
  scene.innerHTML=s;
  readout.innerHTML=metric('开关',ms.phase==='closed'?'已闭合':'断开')+metric('A1 电流',xf(i1)+' A')+metric('A2 电流',xf(i2)+' A')+metric('A1 稳态电流',xf(p.i1ss)+' A')+metric('A2 稳态电流',xf(p.i2ss)+' A')+metric('时间常数 τ',tauTxt)+metric('亮度比较',ms.phase==='closed'?(i1<i2*.92?'A2 先亮':'两支路接近'):'都熄灭')+metric('当前 L / r / R',`${xf(ms.L)} H / ${xf(ms.rc)} Ω / ${xf(ms.R)} Ω`);
 }
 function renderOff(){
  const cur=offCurrents(),p=cur.p;
  const opened=ms.phase==='opened',closed=ms.phase==='closed';
  const canFlash=p.ilss>p.ib0;
  let s=txt(340,22,'断电闪光：线圈临时向灯泡供电','th','middle','线圈与灯泡并联，断开后仍构成闭合回路。');
  s+=wire([[88,142],[294,142]],'线圈支路。');
  s+=wire([[88,230],[294,230]],'灯泡支路。');
  s+=wire([[88,142],[88,230]],'左公共节点。');s+=wire([[294,142],[294,230]],'右公共节点。');
  s+=wire([[88,230],[88,231]],'连接电源上端。');
  s+=wire([[88,287],[88,310],[120,310]],'电源下端接开关。');
  s+=wire([[168,310],[294,310],[294,230]],'开关另一端接右节点。');
  s+=xBattery(88,266);
  s+=switchX(120,310,opened||ms.phase==='open','S');
  s+=coil(190,142,'线圈 L','线圈电流不能突变。');
  const visualRef=Math.max(p.ib0,p.ilss);
  s+=bulb(190,230,bright(cur.ib,visualRef),'灯泡 A','亮度只表示电流相对大小。断电模式以本次实验 max(IA0,IL0) 为满亮参考，不模拟灯丝热惯性。');
  if(closed){
   s+=arrow(100,116,280,116,MOVE,'IL','线圈支路电流保持向右。',2.8,8,-8);
   s+=arrow(100,256,280,256,BLUE,'IA','灯泡原电流方向。',2.8,8,12);
  }
  if(opened){
   s+=arrow(100,116,280,116,MOVE,'方向不变','线圈中方向不变：自感电动势阻碍电流减小。',2.8,-70,-10);
   s+=arrow(280,256,100,256,CUR,'方向反转','灯泡中方向反转：断电后感应电流通过灯泡的方向与原来相反。',3.2,70,28);
  }
  if(ms.phase==='open')s+=txt(185,354,'先闭合到稳态，再断开观察','ts');
  /* 图像：断开瞬间归零重开，橙色线圈电流与蓝色灯泡电流大小相同；虚线为原灯泡电流。 */
  const xmax=Math.max(2,Math.min(4,4*Math.max(ms.openTau,.35)));
  const ymax=Math.max(ms.openI,p.ib0,.5)*1.15;
  const upto=opened?Math.min(ms.t,xmax):0;
  const theory=opened?pts(t=>ms.openI*Math.exp(-t/ms.openTau),xmax):[];
  const live=opened?pts(t=>ms.openI*Math.exp(-t/ms.openTau),Math.max(.02,upto),70):[[0,0]];
  const ref=pts(t=>p.ib0,xmax,2);
  s+=graph(358,58,302,294,xmax,ymax,[
   {pts:ref,color:GRAY,dash:true,label:'原灯泡电流 IA',width:2.2},
   {pts:theory,color:MOVE,op:.18,dash:true,width:2},
   {pts:live,color:MOVE,label:'断电后回路电流',width:3.2}
  ],'I–t（以断开瞬间为 0）','t/s','|I|/A');
  const ratio=ms.rc>0?RB/ms.rc:0;
  const state=opened?`已断开 ${xf(ms.t)} s · 峰值比 IL0/IA0=${xf(ms.openI/p.ib0)}`:closed?(cur.steady?'已达稳态，可以断开':'通电中，等线圈电流稳定'):'等待闭合';
  s+=txt(510,384,state,'ts','middle','达到稳态后再断开，才能清楚检验闪亮条件。');
  s+=txt(185,404,canFlash?'r线圈 < R灯：满足闪亮条件':'r线圈 ≥ R灯：不会闪亮','tm','middle',canFlash?'断开前线圈稳态电流大于灯泡电流。':'断开前线圈稳态电流不大于灯泡电流。');
  scene.innerHTML=s;
  readout.innerHTML=metric('开关',opened?'已断开':closed?'已闭合':'断开')+metric('线圈电流',xf(cur.il)+' A')+metric('灯泡电流大小',xf(cur.ib)+' A')+metric('断开前 IL 稳态',xf(p.ilss)+' A')+metric('断开前 IA 稳态',xf(p.ib0)+' A')+metric('峰值比 R灯/r线圈',xf(ratio))+metric('是否会闪亮',canFlash?'会（满足 r<R灯）':'不会（不满足 r<R灯）')+metric('断电时间常数',xf(p.tauOff)+' s');
 }
 function render(){if(ms.mode==='on')renderOn();else renderOff();syncControls()}
 function syncControls(){
  $('msRctl').style.display=ms.mode==='on'?'':'none';
  $('msOpen').style.display=ms.mode==='off'?'':'none';
  $('msClose').textContent=ms.mode==='on'?(ms.phase==='closed'?'● 已闭合 / 通电中':'▶ 闭合开关'):(ms.phase==='closed'?'● 已达稳态':'▶ 闭合到稳态');
  $('msOL').textContent=xf(ms.L)+' H';
  $('msORc').textContent=xf(ms.rc)+' Ω';
  $('msOR').textContent=xf(ms.R)+' Ω';
 }
 function resetSim(){ms.phase='open';ms.t=0;ms.openI=0;ms.openTau=0;render()}
 function loop(ts){
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden&&(ms.phase==='closed'||ms.phase==='opened')){ms.t+=dt;render()}
  requestAnimationFrame(loop);
 }
 document.querySelectorAll('[data-msmode]').forEach(b=>b.onclick=()=>{
  ms.mode=b.dataset.msmode;
  document.querySelectorAll('[data-msmode]').forEach(q=>q.classList.toggle('on',q===b));
  resetSim();
 });
 $('msL').addEventListener('input',()=>{ms.L=val('msL');resetSim()});
 $('msRc').addEventListener('input',()=>{ms.rc=val('msRc');resetSim()});
 $('msR').addEventListener('input',()=>{ms.R=val('msR');resetSim()});
 $('msClose').onclick=()=>{ms.phase='closed';ms.t=ms.mode==='off'?999:0;ms.openI=0;render()};
 $('msOpen').onclick=()=>{
  if(ms.mode!=='off')return;
  const cur=offCurrents();
  ms.openI=cur.il;
  ms.openTau=Math.max(.001,params().tauOff);
  ms.phase='opened';ms.t=0;render();
 };
 $('msReset').onclick=resetSim;
 window.mutualSelfData=function(){
  const p=params();
  if(ms.mode==='on'){const c=onCurrents();return{mode:ms.mode,phase:ms.phase,t:ms.t,L:ms.L,rc:ms.rc,R:ms.R,i1:c.i1,i2:c.i2,i1ss:p.i1ss,i2ss:p.i2ss,tau:p.tauOn}}
  const c=offCurrents(),visualRef=Math.max(p.ib0,p.ilss);return{mode:ms.mode,phase:ms.phase,t:ms.t,L:ms.L,rc:ms.rc,R:ms.R,il:c.il,ib:c.ib,ilss:p.ilss,ibss:p.ib0,tau:p.tauOff,openI:ms.openI,canFlash:p.ilss>p.ib0,visualRef,bulbBrightness:bright(c.ib,visualRef)}
 };
 render();requestAnimationFrame(loop);
}
