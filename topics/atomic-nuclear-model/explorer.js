/* α 粒子散射模拟器：核式模型（点电荷原子核）vs 枣糕模型（均匀带电球）。
   单位说明：长度以库仑散射特征长度 D 为单位，初速度 v=1；核式模型库仑加速度 a=r/(2r³)（排斥），
   枣糕模型在半径 Rs 的均匀带电球内 a=r/(2Rs³)、球外与点电荷相同。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='single',animId=0;
 const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',GREEN='#059669',GRAY='#64748b';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹').replace(/\./g,'·');
 function sci(v,d=3){
  if(!Number.isFinite(v)||v===0)return'0';
  const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);
  return`${m.toFixed(d)}×10${sup(e)}`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,tip=''){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;
  return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+head(x2,y2,Math.atan2(dy,dx),color,7);
 }
 /* ---- 散射物理（相对单位）---- */
 const RS=7; /* 枣糕模型均匀带电球半径（相对单位 D） */
 function bmaxFor(E){return 5*E} /* 抽样范围：以 5 MeV 时 25D 为基准，随能量变化（低能量 D 大、相对原子更“近”） */
 function thetaNuclear(b){return 2*Math.atan(1/(2*Math.max(b,1e-6)))*180/Math.PI}
 /* 数值积分一条轨迹：返回 {pts:[[x,y]..], theta, rmin} */
 function trace(b,model){
  let x=-30,y=b,vx=1,vy=0,rmin=1e9;
  const pts=[[x,y]],dt=.004,maxSteps=26000;
  for(let i=0;i<maxSteps;i++){
   const r=Math.hypot(x,y);
   if(r<rmin)rmin=r;
   let ax,ay;
   if(model==='plum'&&r<RS){const f=1/(2*RS*RS*RS);ax=x*f;ay=y*f}
   else{const f=1/(2*r*r*r);ax=x*f;ay=y*f}
   /* velocity Verlet 一步 */
   const px=x+vx*dt+0.5*ax*dt*dt,py=y+vy*dt+0.5*ay*dt*dt;
   const r2=Math.hypot(px,py),f2=(model==='plum'&&r2<RS)?1/(2*RS*RS*RS):1/(2*r2*r2*r2);
   const nvx=vx+0.5*(ax+px*f2)*dt,nvy=vy+0.5*(ay+py*f2)*dt;
   x=px;y=py;vx=nvx;vy=nvy;
   if(i%12===0)pts.push([x,y]);
   if(x>32||x<-33||Math.abs(y)>60)break;
  }
  const theta=Math.atan2(vy,vx)*180/Math.PI;
  pts.push([x,y]);
  return{pts,theta:Math.abs(theta),rmin};
 }
 function thetaFor(b,model){
  if(model==='nuclear')return thetaNuclear(b);
  if(b>RS+1)return thetaNuclear(b); /* 球外与点电荷相同 */
  return trace(b,'plum').theta;
 }
 /* ---- 画布映射 ---- */
 const CX=235,CY=215,SC=5.4; /* 单粒子/轨迹区 */
 const XW=x=>CX+x*SC, YW=y=>CY-y*SC;
 function angleColor(t){
  if(t<5)return GREEN;if(t<20)return YELLOW;if(t<90)return ORANGE;return RED;
 }
 function drawAtom(x,y,model,Rpx){
  let s='';
  if(model==='nuclear'){
   s+=`<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${BLUE}" stroke-width="1.3" opacity=".35" stroke-dasharray="4 4" data-tip="${esc('虚线圈只表示原子尺度（约是核的十万倍），内部几乎全是空的；散射主要由中心点电荷决定。')}"/>`;
   s+=txt(x,y+40,'原子范围（示意）','tiny');
   s+=`<circle cx="${x}" cy="${y}" r="4.5" fill="${RED}" stroke="var(--surface)" stroke-width="1.4" data-tip="${esc('原子核：很小很重的正电荷中心（点电荷近似）。')}"/>`;
   s+=txt(x,y+16,'原子核','tiny');
  }else{
   s+=`<circle cx="${x}" cy="${y}" r="${Rpx*SC}" fill="${YELLOW}" opacity=".30" stroke="${YELLOW}" stroke-width="1.6" data-tip="${esc('枣糕模型：正电荷均匀弥漫在整个原子球体内。')}"/>`;
   for(let i=0;i<14;i++){const a=i*2.399963,r=Rpx*SC*(.25+.68*((i*37)%10)/10);s+=`<circle cx="${x+r*Math.cos(a)}" cy="${y+r*Math.sin(a)}" r="2.2" fill="${YELLOW}" opacity=".8"/>`}
   txt(x,y-Rpx*SC-8,'枣糕模型：均匀正电荷球','tiny');
  }
  return s;
 }
 function modelName(m){return m==='nuclear'?'核式结构（小而重的原子核）':'枣糕模型（正电荷均匀弥漫）'}
 function energyOf(){
  return mode==='single'?5:val('nmEnergy2');/* 单粒子模式 b 以散射特征长度 D 为单位，能量已并入 D，故固定取 5 MeV 仅作标注 */
 }
 function modelOf(){
  return mode==='single'?($( 'nmModel')?.value||'nuclear'):($('nmModel2')?.value||'nuclear');
 }
 function drawSingle(){
  const b=val('nmB'),model=modelOf();
  const tr=trace(b,model);
  let s=txt(340,22,'单个 α 粒子穿过原子：轨迹被带正电部分偏转','th','middle','长度单位为散射特征长度 D（相对单位）；v=1。');
  /* 坐标范围标注 */
  s+=txt(70,392,'← 入射方向','ts','start','α 粒子从左向右入射。');
  s+=txt(70,410,'横轴：沿原方向距离（相对单位）','tiny','start');
  /* 轨迹区边界 */
  s+=line(56,CY-140,56,CY+140,GRAY,.8,true,.35)+line(56,CY+140,404,CY+140,GRAY,.8,true,.35);
  /* 轨迹 */
  const d='M'+tr.pts.map(p=>XW(p[0]).toFixed(1)+' '+YW(p[1]).toFixed(1)).join(' L');
  const col=angleColor(Math.abs(tr.theta));
  s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" opacity=".9" data-tip="${esc('α 粒子轨迹：靠近正电荷中心时被斥力弯折。')}"/>`;
  /* 入射箭头 */
  const p0=tr.pts[0],p1=tr.pts[Math.min(6,tr.pts.length-1)];
  s+=arrow(XW(p0[0]),YW(p0[1]),XW(p1[0]),YW(p1[1]),col,3.4);
  /* 出射方向箭头 */
  const n=tr.pts.length,a0=tr.pts[n-8],a1=tr.pts[n-1];
  s+=arrow(XW(a0[0]),YW(a0[1]),XW(a1[0]),YW(a1[1]),col,3.4);
  s+=drawAtom(CX,CY,model,model==='plum'?RS:0.001);
  /* 最近接近点标记 */
  let mr=1e9,mi=0;tr.pts.forEach((p,i)=>{const r=Math.hypot(p[0],p[1]);if(r<mr){mr=r;mi=i}});
  s+=`<circle cx="${XW(tr.pts[mi][0])}" cy="${YW(tr.pts[mi][1])}" r="4" fill="${PUR}" data-tip="${esc('轨迹离散射中心最近处。')}"/>`;
  /* 右侧信息卡 */
  const bx=440,bw=220;
  s+=`<rect x="${bx}" y="60" width="${bw}" height="300" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(bx+bw/2,88,'本次散射','th');
  s+=txt(bx+bw/2,120,`模型：${modelName(model)}`,'tm');
  s+=txt(bx+bw/2,152,`瞄准距离 b = ${b.toFixed(1)} D`,'tm');
  s+=txt(bx+bw/2,184,'α 能量：已并入单位 D','tm');
  s+=txt(bx+bw/2,222,`散射角 θ ≈ ${tr.theta.toFixed(1)}°`,'th');
  s+=txt(bx+bw/2,254,`最近接近 ≈ ${mr.toFixed(2)} D`,'tm');
  s+=txt(bx+bw/2,296,tr.theta>90?'几乎被弹回！':tr.theta>20?'发生了大角度偏转':'偏转较小','tm');
  s+=txt(bx+bw/2,340,'拖动滑块改变 b','tiny')+txt(bx+bw/2,362,'对比两种模型','tiny');
  scene.innerHTML=s;
  readout.innerHTML=metric('原子模型',modelName(model))+metric('瞄准距离 b',b.toFixed(1)+' D')+metric('能量处理','已并入 D 单位')+metric('散射角 θ',tr.theta.toFixed(1)+'°')+metric('最近接近距离',mr.toFixed(2)+' D')+metric('结果判定',tr.theta>90?'大角度偏转（接近反弹）':tr.theta>20?'大角度偏转':tr.theta>5?'中等偏转':'基本直穿');
 }
 /* ---- 统计一束 ---- */
 let batchData=null;
 function runBatch(){
  const model=modelOf(),E=energyOf(),Bmax=bmaxFor(E),N=600;
  const rs=[];let seed=12345;
  const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
  for(let i=0;i<N;i++){
   const b=Bmax*Math.sqrt(rnd());
   const th=model==='nuclear'?thetaNuclear(b):thetaFor(b,model);
   rs.push({b,th});
  }
  batchData={model,E,Bmax,rs};
  drawBatch(1);
 }
 const BINS=[[0,3],[3,6],[6,20],[20,90],[90,181]];/* 首档 0°～3°：核式模型抽样范围内最小散射角约 2°，原 0°～2° 档恒为空 */
 const BCOL=[GREEN,YELLOW,ORANGE,ORANGE,RED];
 function drawBatch(frac){
  const D=batchData; if(!D)return;
  const {model,E,Bmax,rs}=D;
  const shown=Math.floor(rs.length*frac);
  let s=txt(340,20,'α 粒子散射统计：一束粒子打向原子，按散射角分组计数','th','middle','约 600 个粒子；瞄准距离在 0～'+Bmax.toFixed(0)+' D 内均匀抽样。');
  /* 轨迹区：画出前 90 条（按角度着色） */
  s+=line(50,CY-140,50,CY+140,GRAY,.8,true,.35)+line(50,CY+140,392,CY+140,GRAY,.8,true,.35);
  const showN=Math.min(90,shown);
  const idx=[];for(let i=0;i<rs.length&&idx.length<showN;i++)idx.push(i);
  /* 选角度代表性的粒子：预计算轨迹点，动画期间不再积分 */
  const traces=D.traces||(D.traces=idx.map(i=>{
   const b=rs[i].b;
   return trace(b,model).pts;
  }));
  for(let k=0;k<idx.length;k++){
   const i=idx[k];
   const pts=traces[k];
   const col=angleColor(rs[i].th);
   const d='M'+pts.filter((_,j)=>j%4===0).map(p=>XW(p[0]).toFixed(1)+' '+YW(p[1]).toFixed(1)).join(' L');
   s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="1.1" opacity="${.10+frac*.5}"/>`;
  }
  s+=drawAtom(CX,CY,model,model==='plum'?RS:0.001);
  s+=txt(235,392,'原子','tm')+txt(235,412,'（散射中心）','tiny');
  s+=txt(70,418,'示意轨迹按散射角着色：绿=小角度，红=大角度/反弹','tiny','start');
  /* 直方图 */
  const hx=430,hy=330,hw=220,hh=240;
  const counts=[0,0,0,0,0];
  rs.slice(0,shown).forEach(r=>{for(let i=0;i<5;i++)if(r.th>=BINS[i][0]&&r.th<BINS[i][1]){counts[i]++;break}});
  const maxC=Math.max(1,...counts);
  s+=line(hx,hy, hx+hw+30,hy,GRAY,1.4)+line(hx,hy, hx,hy-hh-30,GRAY,1.4);
  s+=txt(hx+hw/2+10,hy+24,'散射角 θ','tm','middle','横轴为散射角分组。');
  s+=`<text class="tm" x="${hx-14}" y="${hy-hh/2}" transform="rotate(-90 ${hx-14} ${hy-hh/2})" text-anchor="middle" dominant-baseline="central">粒子数</text>`;
  const bw=34,gap=12,x0=hx+16;
  for(let i=0;i<5;i++){
   const h=counts[i]/maxC*(hh-30),bx2=x0+i*(bw+gap),by2=hy-h;
   s+=`<rect x="${bx2}" y="${by2}" width="${bw}" height="${h}" rx="4" fill="${BCOL[i]}" opacity=".85" data-tip="${esc('散射角 '+BINS[i][0]+'°～'+BINS[i][1]+'°：'+counts[i]+' 个')}"/>`;
   s+=txt(bx2+bw/2,hy+14,(BINS[i][0]===90?'90+':BINS[i][0])+'°','tiny');
   s+=txt(bx2+bw/2,by2-6,String(counts[i]),'tiny');
  }
  /* 大角度统计 */
  const big=counts[3]+counts[4],tot=shown||1;
  s+=txt(hx+hw/2+10,hy-hh-14,`模型：${modelName(model)}`,'th','middle');
  s+=txt(hx+hw/2+10,hy-hh+12,`能量 ${E.toFixed(1)} MeV；抽样范围 0～${Bmax.toFixed(0)} D`,'ts','middle');
  s+=txt(hx+hw/2+10,hy-hh+40,`θ≥20° 共 ${big} 个（${(100*big/tot).toFixed(1)}%）`,'tm','middle','核式模型应能出现少量大角度偏转；枣糕模型应几乎为零。');
  scene.innerHTML=s;
  const out=`已发射 ${shown}/${rs.length} 个`;
  readout.innerHTML=metric('原子模型',modelName(model))+metric('α 能量',E.toFixed(1)+' MeV')+metric('抽样瞄准范围','0～'+Bmax.toFixed(0)+' D')+metric('0°～3°',counts[0]+' 个')+metric('3°～6°',counts[1]+' 个')+metric('6°～20°',counts[2]+' 个')+metric('20°～90°',counts[3]+' 个')+metric('90° 以上',counts[4]+' 个')+metric('θ≥90° 比例',(100*counts[4]/tot).toFixed(2)+'%')+metric('进度',out);
 }
 /* ---- 控件 ---- */
 function update(){
  $('nmSingleControls').style.display=mode==='single'?'grid':'none';
  $('nmBatchControls').style.display=mode==='batch'?'grid':'none';
  if(mode==='single'){
   $('nmOb').textContent=val('nmB').toFixed(1)+' D';
   $('nmOM').textContent=modelName(modelOf());
   drawSingle();
  }else{
   $('nmOM2').textContent=modelName(modelOf());
   $('nmOE2').textContent=energyOf().toFixed(1)+' MeV';
   if(!batchData||batchData.model!==modelOf()||batchData.E!==energyOf()){
    batchData=null;runBatch();
   }else drawBatch(1);
  }
 }
 document.querySelectorAll('[data-nmmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.nmmode;document.querySelectorAll('[data-nmmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input,.explorer select').forEach(el=>el.addEventListener('input',()=>{
  if(mode==='single'){update()}
  else{ /* 统计模式拖动滑块时只更新读数，松手（change）才重算，避免卡顿 */
   $('nmOM2').textContent=modelName(modelOf());
   $('nmOE2').textContent=energyOf().toFixed(1)+' MeV';
  }
 }));
 document.querySelectorAll('#nmBatchControls input,#nmBatchControls select').forEach(el=>el.addEventListener('change',()=>{batchData=null;runBatch()}));
 const fire=$('nmFire');
 if(fire)fire.onclick=()=>{
  runBatch();
  /* 逐步动画：分 24 帧显示 */
  if(animId)cancelAnimationFrame(animId);
  const t0=performance.now();
  const step=(now)=>{const f=Math.min(1,(now-t0)/1800);drawBatch(f);if(f<1)animId=requestAnimationFrame(step)};
  animId=requestAnimationFrame(step);
 };
 update();
}
