/* 动能定理实验台：恒力直线、三段变力、光滑曲线。滑块改变后立即重绘。 */
let xkeMode='lin';
const XKE_RED='#dc2626',XKE_GREEN='#059669',XKE_BLUE='#0284c7',XKE_ORANGE='#ea580c',XKE_PURPLE='#7c3aed',XKE_GRAY='#64748b',XKE_AMBER='#d97706',XKE_CYAN='#0891b2';

function xkeArrow(x1,y1,x2,y2,color,label,tip,lx=14,ly=0,width=3.2,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g data-tip="${esc(tip)}"><circle cx="${x1}" cy="${y1}" r="3.5" fill="${color}"/>${label?xText(x1+lx,y1+ly,label,'tm'):''}</g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/><path d="M${x2} ${y2} L${bx+4.5*px} ${by+4.5*py} L${bx-4.5*px} ${by-4.5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm'):''}</g>`;
}
function xkeBlock(cx,cy,tip='物体示意，尺寸不按真实比例。'){
 return `<g data-tip="${esc(tip)}"><rect x="${cx-31}" y="${cy-24}" width="62" height="24" rx="7" fill="#a7c7e7" stroke="var(--border-strong)"/><line x1="${cx-37}" y1="${cy+4}" x2="${cx+37}" y2="${cy+4}" stroke="${XKE_GRAY}" stroke-width="4" stroke-linecap="round"/></g>`;
}
function xkeMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function xkeOut(id,v){const el=$(id);if(el)el.textContent=v}
function xkeOutputs(){
 xkeOut('xkeOF',fmt(+$('xkeF').value,'N'));xkeOut('xkeOFr',fmt(+$('xkeFr').value,'N'));xkeOut('xkeOM',fmt(+$('xkeM').value,'kg'));xkeOut('xkeOV0',fmt(+$('xkeV0').value,'m/s'));xkeOut('xkeOL',fmt(+$('xkeL').value,'m'));
 xkeOut('xkeOA1',fmt(+$('xkeA1').value,'N'));xkeOut('xkeOA2',fmt(+$('xkeA2').value,'N'));xkeOut('xkeOA3',fmt(+$('xkeA3').value,'N'));xkeOut('xkeOM2',fmt(+$('xkeM2').value,'kg'));xkeOut('xkeOV02',fmt(+$('xkeV02').value,'m/s'));
 xkeOut('xkeOH',fmt(+$('xkeH').value,'m'));xkeOut('xkeOV3',fmt(+$('xkeV3').value,'m/s'));xkeOut('xkeOM3',fmt(+$('xkeM3').value,'kg'));
}
function xkeEnergyBars(rows,maxVal){
 const max=Math.max(1e-9,maxVal),x0=252,scale=225;
 let g=`<line x1="${x0}" y1="289" x2="${x0}" y2="384" stroke="${XKE_GRAY}" stroke-width="1.5" stroke-dasharray="4 4" data-tip="能量条零线：正值向右延伸，负值向左延伸。"/>`;
 rows.forEach((r,i)=>{
  const y=287+i*34,barY=y+13,av=Math.abs(r.value),w=av<1e-9?0:Math.max(2,av/max*scale);
  const color=r.value<0?XKE_RED:r.color,x=r.value<0?x0-w:x0;
  g+=xText(92,y+7,r.label,'tm','start');
  if(w>0)g+=`<rect x="${x}" y="${barY}" width="${w}" height="14" rx="6" fill="${color}" data-tip="${esc(r.tip)}"/>`;
  let tx=x0+w+8,anchor='start';
  if(r.value<0){tx=x0-w-8;anchor='end';if(tx<58){tx=x0+8;anchor='start'}}
  g+=xText(tx,barY+7,fmt(r.value,'J'),'tm',anchor,r.tip);
 });
 return g;
}
function xkePanelLines(x,y,w,h,title,lines){
 let g=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(x+w/2,y+25,title,'th');
 lines.forEach((line,i)=>g+=xText(x+w/2,y+57+i*29,line,i===lines.length-1?'th':'ts'));
 return g;
}
function xkeCalcLin(){
 const F=+$('xkeF').value,fr=+$('xkeFr').value,m=+$('xkeM').value,v0=+$('xkeV0').value,L=+$('xkeL').value;
 const Ek1=.5*m*v0*v0;
 let net=F-fr,actualL=L,stopped=false,stuck=false,frEff=fr;
 if(v0===0&&F<=fr){
  /* 从静止开始且牵引力不足以克服最大阻力时，静阻力会与牵引力平衡；不会凭空出现一个向后的净力。 */
  stuck=true;actualL=0;net=0;frEff=F;
 }else if(net<0){
  const stopL=Ek1/(-net);
  if(stopL<L){stopped=true;actualL=stopL}
 }
 const W=net*actualL,Wpull=F*actualL,Wres=-frEff*actualL;
 let Ek2=Ek1+W;
 if(stopped)Ek2=0;
 Ek2=Math.max(0,Ek2);
 const v2=Math.sqrt(2*Ek2/m);
 return{F,fr,frEff,m,v0,L,net,Ek1,W,Wpull,Wres,Ek2,v2,actualL,stopped,stuck};
}
function xkeRenderLin(){
 const c=xkeCalcLin();
 xkeOutputs();
 let g=xText(340,20,'恒力直线：合外力做功等于动能变化','th');
 g+=`<line x1="45" y1="244" x2="397" y2="244" stroke="${XKE_GRAY}" stroke-width="3" stroke-linecap="round" data-tip="水平直路。"/>`;
 const x0=78,xscale=285/60,blockX=168,blockY=222;
 const visualL=Math.max(5,c.actualL*xscale);
 g+=`<line x1="${x0}" y1="224" x2="${x0}" y2="254" stroke="${XKE_GRAY}" stroke-width="2" data-tip="起点。"/>`;
 g+=`<line x1="${x0+c.L*xscale}" y1="224" x2="${x0+c.L*xscale}" y2="254" stroke="${XKE_GRAY}" stroke-width="2" stroke-dasharray="5 5" data-tip="目标终点。若物体提前停下，能量读数只算到停止点。"/>`;
 g+=xkeBlock(blockX,blockY);
 if(c.F>0)g+=xkeArrow(blockX,blockY-18,blockX+22+c.F*.62,blockY-18,XKE_RED,'F','牵引力向前，做正功。',-12,-10,3.2);
 else g+=xText(blockX+82,blockY-20,'F=0','ts','middle','牵引力为零。');
 if(c.frEff>0)g+=xkeArrow(blockX,blockY+12,blockX-20-c.frEff*.58,blockY+12,XKE_RED,c.stuck?'f静':'f',c.stuck?'物体尚未运动，静阻力与牵引力平衡，合外力为零。':'阻力向后，做负功。',28,5,3);
 else g+=xText(blockX-54,blockY+10,'f=0','ts','middle','阻力为零。');
 if(c.v0>0)g+=xkeArrow(blockX,blockY-48,blockX+34+c.v0*7,blockY-48,XKE_GREEN,'v₁','初速度方向向右。',-25,-9,2.8);
 else g+=xText(blockX-84,blockY-48,'v₁=0','tm','middle','初速度为零。');
 if(c.actualL>0)g+=xkeArrow(x0,256,x0+visualL,256,XKE_GREEN,c.stopped?'实际位移':'位移 l',c.stopped?'负功太大，物体在目标位移前停下；读数按实际位移计算。':'物体经过的位移。',0,16,2.8);
 else g+=xText(190,256,'实际位移为 0','tm','middle','物体保持静止，阻力与牵引力平衡或没有任何驱动。');
 if(c.stopped)g+=`<circle cx="${x0+visualL}" cy="244" r="7" fill="${XKE_RED}" data-tip="物体在这里停下。"/>`+xText(x0+visualL,214,'停下','ts');
 const status=c.stuck?'未出发 · 受力平衡':c.stopped?'提前停下':'到达目标位移';
 g+=xkePanelLines(420,50,230,213,'核对这一条',['F合 = '+fmt(c.net,'N'),'W合 = '+fmt(c.W,'J'),'ΔEk = '+fmt(c.Ek2-c.Ek1,'J'),status]);
 const maxV=Math.max(c.Ek1,Math.abs(c.W),c.Ek2);
 g+=xkeEnergyBars([
  {label:'初动能 Ek1',value:c.Ek1,color:XKE_BLUE,tip:'Ek1 = ½mv₁²。'},
  {label:'合外力功 W',value:c.W,color:XKE_ORANGE,tip:'W = (F−f)×实际位移；负号表示合外力做负功。'},
  {label:'末动能 Ek2',value:c.Ek2,color:XKE_CYAN,tip:'Ek2 = ½mv₂²。'}
 ],maxV);
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  xkeMetric('合外力做功 W合',fmt(c.W,'J'),'牵引力功 '+fmt(c.Wpull,'J')+' 与阻力功 '+fmt(c.Wres,'J')+' 的代数和。'),
  xkeMetric('动能变化 ΔEk',fmt(c.Ek2-c.Ek1,'J'),'末动能减初动能。'),
  xkeMetric('W合 − ΔEk',fmt(c.W-(c.Ek2-c.Ek1),'J'),'二者始终相等，因此差值为 0。'),
  xkeMetric('末速度 v₂',fmt(c.v2,'m/s'),c.stopped?'物体在目标位移前停下。':'由 Ek2=½mv₂² 求得。')
 ].join('');
}
function xkeCalcMulti(){
 const forces=[+$('xkeA1').value,+$('xkeA2').value,+$('xkeA3').value],m=+$('xkeM2').value,v0=+$('xkeV02').value,L=10;
 let E=.5*m*v0*v0,works=[],speeds=[v0],stopSeg=-1,stopFrac=0;
 for(let i=0;i<3;i++){
  if(stopSeg>=0){works.push(0);speeds.push(null);continue}
  const F=forces[i];
  let W=F*L;
  if(F<0){
   const need=E/(-F);
   if(need<L){
    /* 段内停止点的速度是 0，但这不是本段终点速度；终点及后续点都应标为未到达。 */
    W=-E;stopSeg=i;stopFrac=need/L;E=0;works.push(W);speeds.push(null);continue;
   }
  }
  E=Math.max(0,E+W);works.push(W);speeds.push(Math.sqrt(2*E/m));
 }
 return{forces,m,v0,L,works,speeds,Ek1:.5*m*v0*v0,Ek2:E,totalW:works.reduce((a,b)=>a+b,0),stopSeg,stopFrac};
}
function xkeRenderMulti(){
 const c=xkeCalcMulti();xkeOutputs();
 let g=xText(340,20,'三段变力：总功是各段功的代数和','th');
 const x0=62,segW=126,y=178,colors=[XKE_BLUE,XKE_ORANGE,XKE_PURPLE];
 for(let i=0;i<3;i++){
  const x=x0+i*segW;
  g+=`<rect x="${x}" y="129" width="${segW}" height="91" rx="10" fill="var(--surface1)" stroke="var(--border)" data-tip="第 ${i+1} 段，位移固定为 10 m。"/>`;
  const F=c.forces[i],len=Math.abs(F)*.68,dir=F>=0?1:-1;
  if(Math.abs(F)>0)g+=xkeArrow(x+segW/2-dir*len/2,y,x+segW/2+dir*len/2,y,dir>=0?XKE_RED:XKE_RED,'F'+(i+1),'该段合外力。正号向右，负号向左。',dir>=0?-14:20,-10,3.1);
  else g+=xText(x+segW/2,y,'F'+(i+1)+' = 0','tm','middle','这一段合外力为零。');
  g+=xText(x+segW/2,211,'10 m','ts','middle','每段位移固定为 10 m。');
  g+=xText(x+segW/2,145,'第'+(i+1)+'段','ts');
 }
 const pts=[x0,x0+segW,x0+segW*2,x0+segW*3];
 pts.forEach((x,i)=>{
  const sp=c.speeds[i];
  g+=`<circle cx="${x}" cy="238" r="4.5" fill="${sp==null?'var(--border-strong)':XKE_GRAY}"/>`;
  g+=xText(x,258,sp==null?'未到达':'v'+i+' = '+xf(sp)+' m/s','ts','middle',sp==null?'物体没有到达这个分段终点。':'该分段边界处的速度。');
 });
 if(c.stopSeg>=0){
  const sx=x0+(c.stopSeg+c.stopFrac)*segW;
  g+=`<circle cx="${sx}" cy="238" r="8" fill="${XKE_RED}" data-tip="物体在这段内停下，停止点速度为 0；后续分段终点未到达。"/>`+xText(sx,218,'停下 · v=0','ts');
 }
 const total=fmt(c.totalW,'J');
 const lines=c.works.map((w,i)=>'W'+(i+1)+' = '+fmt(w,'J'));
 lines.push('W总 = '+total);
 g+=xkePanelLines(470,49,180,213,'逐段相加',lines);
 const maxV=Math.max(c.Ek1,Math.abs(c.totalW),c.Ek2,...c.works.map(Math.abs));
 g+=xkeEnergyBars([
  {label:'初动能 Ek0',value:c.Ek1,color:XKE_BLUE,tip:'进入第一段时的动能。'},
  {label:'总功 W总',value:c.totalW,color:XKE_ORANGE,tip:'三段功的代数和。'},
  {label:'末动能 Ek末',value:c.Ek2,color:XKE_CYAN,tip:'最后一个到达状态处的动能。'}
 ],maxV);
 $('xscene').innerHTML=g;
 const finalV=c.speeds[3]==null?(c.stopSeg>=0?0:NaN):c.speeds[3];
 $('readout').innerHTML=[
  xkeMetric('三段总功 W总',fmt(c.totalW,'J'),c.works.map((w,i)=>'W'+(i+1)+'='+xf(w)+' J').join('，')+'。'),
  xkeMetric('动能变化 ΔEk',fmt(c.Ek2-c.Ek1,'J'),'末动能减初动能。'),
  xkeMetric('W总 − ΔEk',fmt(c.totalW-(c.Ek2-c.Ek1),'J'),'二者始终相等，因此差值为 0。'),
  xkeMetric('末状态速度',fmt(finalV,'m/s'),c.stopSeg>=0?'物体在第 '+(c.stopSeg+1)+' 段内停下。':'物体到达第三段末端。')
 ].join('');
}
function xkeCalcCurve(){
 const h=+$('xkeH').value,v0=+$('xkeV3').value,m=+$('xkeM3').value,g0=10;
 const Ek1=.5*m*v0*v0,reached=h>0||v0>0,Wfull=m*g0*h;
 /* 轨道画成单调下降，中间不会高于起点；唯一不能到达终点的边界是水平轨道且初速度为 0。 */
 const W=reached?Wfull:0,Ek2=reached?Ek1+Wfull:Ek1,v2=Math.sqrt(2*Ek2/m);
 return{h,v0,m,g:g0,Ek1,W,Wfull,Ek2,v2,reached};
}
function xkeRenderCurve(){
 const c=xkeCalcCurve();xkeOutputs();
 let g=xText(340,20,'光滑曲线：不用逐点分析路径','th');
 const sx=92,ex=414,ey=252,drop=c.h*6,sy=ey-drop,span=ex-sx;
 const pt=t=>[sx+span*t,sy+drop*(.62*t+.38*t*t)];
 const frame=t=>{
  const[x,y]=pt(t),dx=span,dy=drop*(.62+.76*t),len=Math.hypot(dx,dy),tx=dx/len,ty=dy/len,nx=ty,ny=-tx;
  return{x,y,tx,ty,nx,ny,cx:x+nx*15,cy:y+ny*15};
 };
 const pts=[];for(let i=0;i<=48;i++)pts.push(pt(i/48));
 g+=`<path d="${xyPath(pts)}" fill="none" stroke="${XKE_GRAY}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" data-tip="光滑曲线轨道示意。轨道单调下降，中间不高于起点；形状不按真实比例。"/>`;
 const sf=frame(0),mf=frame(.48),ef=frame(1);
 g+=`<circle cx="${sf.cx}" cy="${sf.cy}" r="14" fill="#a7c7e7" stroke="var(--border-strong)" data-tip="物体的起始状态。球心沿轨道法线偏移，使球贴在轨道上。"/>`;
 if(c.reached)g+=`<circle cx="${ef.cx}" cy="${ef.cy}" r="14" fill="${XKE_CYAN}" stroke="var(--border-strong)" data-tip="物体到达终点时的状态。"/>`;
 else{
  g+=`<circle cx="${ef.cx}" cy="${ef.cy}" r="14" fill="none" stroke="${XKE_GRAY}" stroke-width="2.5" stroke-dasharray="5 4" data-tip="水平轨道且初速度为零时，物体停在起点，不能到达这里。"/>`;
  g+=xText(ef.cx-4,ef.cy+32,'终点未到达','ts','end','没有初速度且轨道水平，物体停在起点。');
 }
 if(c.v0>0){
  const vl=34+Math.min(24,c.v0*1.6);
  g+=xkeArrow(sf.cx,sf.cy,sf.cx+sf.tx*vl,sf.cy+sf.ty*vl,XKE_GREEN,'v₁','初速度沿起点切线，箭头从物体出发。',-22,-12,2.8);
 }else g+=xText(sf.cx+52,sf.cy-28,'v₁=0','tm','middle','从静止开始；零速度不画速度箭头。');
 if(c.reached){
  if(c.v2>0){
   const vl=38+Math.min(16,c.v2*1.1);
   g+=xkeArrow(ef.cx,ef.cy,ef.cx+ef.tx*vl,ef.cy+ef.ty*vl,XKE_GREEN,'v₂','末速度沿终点切线，箭头从物体出发。',-82,-10,3);
  }else g+=xText(ef.cx-42,ef.cy-28,'v₂=0','tm','middle','末速度为零；零速度不画速度箭头。');
 }
 g+=`<circle cx="${mf.cx}" cy="${mf.cy}" r="10" fill="#c8dcf0" stroke="var(--border-strong)" data-tip="用轨道中间的一点检查速度、支持力和轨道的方向关系。"/>`;
 g+=xkeArrow(mf.cx,mf.cy,mf.cx,mf.cy+34,XKE_RED,'mg','重力竖直向下。高度下降时重力做正功。',10,6,3);
 const nl=52;
 g+=xkeArrow(mf.cx,mf.cy,mf.cx+mf.nx*nl,mf.cy+mf.ny*nl,XKE_PURPLE,'N','支持力严格沿轨道法线，因此与切线方向的速度垂直，不做功。',-18,-6,2.8);
 if(c.h>0){
  g+=`<line x1="58" y1="${sy}" x2="58" y2="${ey}" stroke="${XKE_ORANGE}" stroke-width="2.5" data-tip="竖直高度差 h。重力做功只取决于这个高度差。"/><line x1="50" y1="${sy}" x2="66" y2="${sy}" stroke="${XKE_ORANGE}" stroke-width="2.5"/><line x1="50" y1="${ey}" x2="66" y2="${ey}" stroke="${XKE_ORANGE}" stroke-width="2.5"/>`;
  g+=xText(39,(sy+ey)/2,'h','tm','start','竖直高度差。');
 }else{
  g+=`<line x1="52" y1="${ey}" x2="88" y2="${ey}" stroke="${XKE_ORANGE}" stroke-width="2.5" stroke-dasharray="5 4" data-tip="起点和终点等高，高度差为 0。"/>`;
  g+=xText(57,ey-22,'h=0','ts','middle','起点和终点等高。');
 }
 const panelLines=c.reached?['W = mgh','W = '+fmt(c.W,'J'),'N 不做功','v₂ = '+fmt(c.v2,'m/s')]:['h = 0 且 v₁ = 0','物体停在起点','W = 0','终点未到达'];
 g+=xkePanelLines(480,52,170,213,'只算重力功',panelLines);
 const maxV=Math.max(c.Ek1,Math.abs(c.W),c.Ek2);
 g+=xkeEnergyBars([
  {label:'初动能 Ek1',value:c.Ek1,color:XKE_BLUE,tip:'Ek1 = ½mv₁²。'},
  {label:'重力功 W',value:c.W,color:XKE_ORANGE,tip:c.reached?'轨道光滑时，到达终点的过程中只有重力做功。':'物体未出发，实际过程中重力没有做功。'},
  {label:'末动能 Ek2',value:c.Ek2,color:XKE_CYAN,tip:c.reached?'Ek2 = Ek1 + mgh。':'物体停在起点，末动能仍等于初动能。'}
 ],maxV);
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  xkeMetric('重力做功 W',fmt(c.W,'J'),c.reached?'mgh = '+xf(c.m)+'×10×'+xf(c.h)+'。':'物体未出发，实际位移和重力做功都是 0。'),
  xkeMetric('动能变化 ΔEk',fmt(c.Ek2-c.Ek1,'J'),'末动能减初动能。'),
  xkeMetric('W − ΔEk',fmt(c.W-(c.Ek2-c.Ek1),'J'),'二者始终相等，因此差值为 0。'),
  xkeMetric('末状态速度',fmt(c.v2,'m/s'),c.reached?'由 ½mv₂² = ½mv₁² + mgh 求得；这个理想模型中质量会约去。':'水平轨道且初速度为零，物体保持静止。')
 ].join('');
}
function xkeRender(){if(xkeMode==='lin')xkeRenderLin();else if(xkeMode==='multi')xkeRenderMulti();else xkeRenderCurve()}
function initExplorer(){
 $('xkeModes').onclick=e=>{const b=e.target.closest('[data-xkemode]');if(!b)return;xkeMode=b.dataset.xkemode;[...$('xkeModes').children].forEach(x=>x.classList.toggle('on',x===b));$('xke-lin').hidden=xkeMode!=='lin';$('xke-multi').hidden=xkeMode!=='multi';$('xke-curve').hidden=xkeMode!=='curve';xkeRender()};
 ['xkeF','xkeFr','xkeM','xkeV0','xkeL','xkeA1','xkeA2','xkeA3','xkeM2','xkeV02','xkeH','xkeV3','xkeM3'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',xkeRender)});
 xkeRender();
}
