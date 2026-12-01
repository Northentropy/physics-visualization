/* 实验台：横波与纵波的形成。横波质点 x 坐标恒定、纵波质点 y 坐标恒定；波形推进来自各质点相位依次滞后。 */
let wfxT=0,wfxPlaying=true,wfxLastTs=null,wfxMode='transverse';
const WFXBLUE='#0284c7',WFXAMBER='#d97706',WFXGREEN='#059669',WFXRED='#dc2626',WFXGRAY='#64748b',WFXPURPLE='#7c3aed',WFXORANGE='#ea580c';
function wfxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function wfxArrow(x1,y1,x2,y2,color,label,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+13,y2,label,'tm','middle'):''}</g>`;
}
function wfxDouble(x1,y1,x2,y2,color,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*10*ux+5*px} ${y+sgn*10*uy+5*py} L${x+sgn*10*ux-5*px} ${y+sgn*10*uy-5*py} Z" fill="${color}"/>`;
 return `<g data-tip="${esc(tip)}"><line x1="${x1+10*ux}" y1="${y1+10*uy}" x2="${x2-10*ux}" y2="${y2-10*uy}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>${head(x1,y1,1)}${head(x2,y2,-1)}</g>`;
}
function wfxInputs(){
 return {v:+$('wfV').value,T:+$('wfT').value,A:+$('wfA').value,p:+$('wfP').value};
}
function wfxOutputs(){
 const{v,T,A,p}=wfxInputs();
 $('owfv').textContent=fmt(v,'m/s');
 $('owft').textContent=fmt(T,'s');
 $('owfa').textContent=fmt(A,'cm');
 $('owfp').textContent=String(p);
}
function wfxState(i,v,T,A){
 const spacing=.2,tau=wfxT-i*spacing/v;
 if(tau<0)return {tau,disp:0,vel:0,active:false};
 const w=2*Math.PI/T;
 return {tau,disp:A*Math.sin(w*tau),vel:A*w*Math.cos(w*tau),active:true};
}
function wfxRope(v,T,A,p){
 const x0=96,cy=212,dx=28,n=18,scaleY=2.15;
 let g='';
 g+=xText(340,25,'横波：质点上下振动，波向右传播','th');
 g+=`<line x1="${x0-20}" y1="${cy}" x2="${x0+dx*(n-1)+22}" y2="${cy}" stroke="${WFXBLUE}" stroke-width="1.7" stroke-dasharray="7 6" data-tip="蓝色虚线是各质点的平衡位置连线。"/>`;
 const pts=[];
 for(let k=0;k<=210;k++){
  const q=(n-1)*k/210,st=wfxState(q,v,T,A);
  pts.push([x0+dx*q,cy-st.disp*scaleY]);
 }
 g+=`<polyline points="${pts.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${WFXBLUE}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" data-tip="蓝色曲线是绳子的瞬时形状，不是某个质点的运动轨迹。"/>`;
 for(let i=0;i<n;i++){
  const x=x0+dx*i,st=wfxState(i,v,T,A),y=cy-st.disp*scaleY,sel=i+1===p;
  g+=`<circle cx="${x}" cy="${cy}" r="2" fill="${WFXGRAY}" opacity=".45"/>`;
  g+=`<circle cx="${x}" cy="${y}" r="${sel?8:5.3}" fill="${sel?WFXRED:st.active?WFXAMBER:'#94a3b8'}" stroke="var(--surface)" stroke-width="1.2" data-tip="质点 ${i+1}。横波中水平坐标固定，只上下振动。"/>`;
  if((i+1)%3===0)g+=xText(x,cy+76,String(i+1),'tiny','middle','质点编号。');
 }
 const st=wfxState(p-1,v,T,A),sx=x0+dx*(p-1),sy=cy-st.disp*scaleY;
 g+=`<line x1="${sx}" y1="88" x2="${sx}" y2="344" stroke="${WFXRED}" stroke-width="1.8" stroke-dasharray="6 5" data-tip="红色竖直虚线穿过标记质点的平衡位置。它的水平位置不变。"/>`;
 g+=xText(sx+32,350,`质点 ${p}`,'tm','middle','被标记的质点。');
 const frontX=x0+v*wfxT*140;
 if(frontX<=x0+dx*(n-1)+20){
  g+=`<line x1="${frontX}" y1="88" x2="${frontX}" y2="326" stroke="${WFXGREEN}" stroke-width="2.5" stroke-dasharray="8 5" data-tip="绿色虚线是振动传到的最前位置。它向右推进。"/>`;
  g+=xText(frontX,72,'振动传到这里','ts','middle','波前位置。');
 }
 g+=wfxArrow(170,51,360,51,WFXGREEN,'波传播方向','振动状态沿绳向右传播。');
 g+=wfxDouble(622,125,622,245,WFXRED,'横波中质点沿竖直方向往复振动。');
 g+=xText(596,108,'质点上下振动','tm','middle','横波中质点振动方向与波传播方向垂直。');
 g+=xText(340,404,'注意：蓝色波形向右推进，但每个质点的 x 坐标不变','tm','middle','这是横波最关键的判断。');
 return g;
}
function wfxSpring(v,T,A,p){
 const x0=100,cy=215,dx=28,n=18,scaleX=.8;
 let g='';
 g+=xText(340,25,'纵波：质点左右振动，波向右传播','th');
 g+=`<line x1="${x0-18}" y1="${cy+57}" x2="${x0+dx*(n-1)+24}" y2="${cy+57}" stroke="${WFXBLUE}" stroke-width="1.7" stroke-dasharray="7 6" data-tip="蓝色虚线是平衡排列参考线。"/>`;
 const xs=[],sts=[];
 for(let i=0;i<n;i++){
  const st=wfxState(i,v,T,A);sts.push(st);xs.push(x0+dx*i+st.disp*scaleX);
 }
 g+=`<polyline points="${xs.map(x=>`${x.toFixed(2)},${cy}`).join(' ')}" fill="none" stroke="${WFXGRAY}" stroke-width="1.3" opacity=".35"/>`;
 for(let i=0;i<n;i++){
  const xeq=x0+dx*i,x=xs[i],sel=i+1===p;
  g+=`<line x1="${xeq}" y1="${cy+43}" x2="${xeq}" y2="${cy+57}" stroke="${WFXGRAY}" stroke-width="1.4" opacity=".5"/>`;
  g+=`<ellipse cx="${x}" cy="${cy}" rx="6.3" ry="25" fill="${sel?WFXRED:'none'}" fill-opacity="${sel?'.24':'0'}" stroke="${sel?WFXRED:sts[i].active?WFXBLUE:'#94a3b8'}" stroke-width="${sel?3.2:2.4}" data-tip="弹簧圈 ${i+1}。纵波中只沿水平方向在平衡位置附近往复。"/>`;
  if((i+1)%3===0)g+=xText(xeq,cy+86,String(i+1),'tiny','middle','弹簧圈编号。');
 }
 const timeCycles=wfxT/T,lagCycles=(.2/v)/T,shownD=new Set(),shownR=new Set(),eps=.18;
 const putDensity=(q,kind)=>{
  if(q<0||q>n-1)return;
  const ii=Math.max(0,Math.min(n-2,Math.round(q-.5)));
  if(!sts[ii].active||!sts[ii+1].active)return;
  const d=xs[ii+1]-xs[ii];
  if(kind==='d'&&d>=dx-eps)return;
  if(kind==='r'&&d<=dx+eps)return;
  const bag=kind==='d'?shownD:shownR;
  if(bag.size>=3||bag.has(ii))return;
  bag.add(ii);
  g+=xText((xs[ii]+xs[ii+1])/2,cy+(kind==='d'?-49:116),kind==='d'?'密部':'疏部','tm','middle',kind==='d'?'质点分布最密的局部区域；只有实际间距小于平衡间距才标出。':'质点分布最疏的局部区域；只有实际间距大于平衡间距才标出。');
 };
 for(let m=0;m<=Math.ceil(timeCycles)+1;m++){
  putDensity((timeCycles-m)/lagCycles,'d');
  putDensity((timeCycles-m-.5)/lagCycles,'r');
 }
 const edgeDensity=(kind)=>{
  const bag=kind==='d'?shownD:shownR;
  if(bag.size)return;
  let bi=-1,bd=kind==='d'?1e9:-1e9;
  for(let i=0;i<n-1;i++){
   if(!sts[i].active||!sts[i+1].active)continue;
   const d=xs[i+1]-xs[i];
   if((kind==='d'&&d<bd)||(kind==='r'&&d>bd)){bd=d;bi=i}
  }
  if(bi>=0&&((kind==='d'&&bd<dx-eps)||(kind==='r'&&bd>dx+eps)))putDensity(bi+.5,kind);
 };
 edgeDensity('d');edgeDensity('r');
 const st=wfxState(p-1,v,T,A),xeq=x0+dx*(p-1),xcur=xeq+st.disp*scaleX;
 g+=`<line x1="${xeq}" y1="${cy-58}" x2="${xeq}" y2="${cy+58}" stroke="${WFXRED}" stroke-width="1.5" stroke-dasharray="4 5" opacity=".75" data-tip="红色细虚线穿过标记弹簧圈的平衡位置。弹簧圈围绕它左右往复。"/>`;
 g+=xText(xeq+35,cy-78,`质点 ${p}`,'tm','middle','被标记的弹簧圈。');
 const frontX=x0+v*wfxT*140;
 if(frontX<=x0+dx*(n-1)+22){
  g+=`<line x1="${frontX}" y1="92" x2="${frontX}" y2="323" stroke="${WFXGREEN}" stroke-width="2.5" stroke-dasharray="8 5" data-tip="绿色虚线是振动传到的最前位置。它向右推进。"/>`;
  g+=xText(frontX,76,'振动传到这里','ts','middle','波前位置。');
 }
 g+=wfxArrow(175,51,365,51,WFXGREEN,'波传播方向','疏密状态沿弹簧向右传播。');
 g+=wfxDouble(548,350,642,350,WFXRED,'纵波中质点沿水平方向往复振动。');
 g+=xText(595,378,'质点左右振动','tm','middle','纵波中质点振动方向与波传播方向在同一直线上。');
 g+=xText(340,404,'注意：红色弹簧圈只左右往复；密部、疏部交替向右传播，标签标出其中的典型位置','tm','middle','这是纵波最关键的判断。');
 return g;
}
function wfxRender(){
 if(!$('xscene'))return;
 const{v,T,A,p}=wfxInputs();
 wfxOutputs();
 const st=wfxState(p-1,v,T,A);
 const modeName=wfxMode==='transverse'?'横波 · 绳':'纵波 · 弹簧';
 const dir=!st.active?'尚未起振':Math.abs(st.vel)<A*2*Math.PI/T*.04?'转向瞬间':(wfxMode==='transverse'?(st.vel>0?'向上运动':'向下运动'):(st.vel>0?'向右运动':'向左运动'));
 const xmax=Math.abs(st.vel)/100;
 const front=Math.min(3.4,v*wfxT);
 $('xscene').innerHTML=wfxMode==='transverse'?wfxRope(v,T,A,p):wfxSpring(v,T,A,p);
 $('readout').innerHTML=[
  wfxMetric('波的类型',modeName,'横波与纵波按质点振动方向和波传播方向的关系分类。'),
  wfxMetric(`质点 ${p} 位移`,fmt(st.disp,'cm'),'相对平衡位置的位移。横波为竖直位移，纵波为沿弹簧轴线的水平位移。'),
  wfxMetric(`质点 ${p} 状态`,dir,'还未起振的质点保持静止；起振后在平衡位置附近往复。'),
  wfxMetric('波前传播距离',fmt(front,'m'),'从波源起振开始，振动状态向右传播的距离。页面最远只显示 3.4 m。'),
  wfxMetric('质点振动速率',fmt(xmax,'m/s'),'这是红色质点当前往复运动的速率，不是波传播速度。平衡位置附近最大，转向处为 0。'),
  wfxMetric('传播速度 v',fmt(v,'m/s'),'这是振动状态在介质中传播的快慢，与质点振动速率是两个不同概念。')
 ].join('');
}
function wfxReset(){wfxT=0;wfxRender()}
function wfxSetPlaying(p){wfxPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function wfxSetMode(m){wfxMode=m;document.querySelectorAll('[data-wfmode]').forEach(b=>b.classList.toggle('on',b.dataset.wfmode===m));wfxReset()}
function initExplorer(){
 ['wfV','wfT','wfA','wfP'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',wfxReset)});
 document.querySelectorAll('[data-wfmode]').forEach(b=>b.onclick=()=>wfxSetMode(b.dataset.wfmode));
 $('xplay').onclick=()=>wfxSetPlaying(!wfxPlaying);
 $('xreset').onclick=wfxReset;
 wfxRender();
 const loop=ts=>{if(wfxLastTs==null)wfxLastTs=ts;const dt=Math.min(.05,(ts-wfxLastTs)/1000);wfxLastTs=ts;if(wfxPlaying&&!document.hidden)wfxT+=dt;wfxRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
