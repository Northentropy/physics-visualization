/* 重力势能实验台：三种模式共用同一块 SVG。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='energy',pathKind='vertical';
 const G=10,RED='#dc2626',GREEN='#059669',BLUE='#0284c7',ORANGE='#ea580c',PURPLE='#7c3aed',GRAY='#64748b';
 const num=id=>+($(id)?.value||0);
 const line=(x1,y1,x2,y2,color,width=2.5,dash=false,tip='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 6"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const poly=(pts,color,width=2.5,dash=false,tip='',op=1)=>`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="7 6"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const circle=(x,y,r,fill,tip='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const rect=(x,y,w,h,fill,tip='',rx=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const arrow=(x1,y1,x2,y2,color,label='',tip='',lx=12,ly=0)=>{
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<3)return circle(x1,y1,3,color,tip);
  const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
  return `<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 };
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const coil=(x,y,len,color)=>{
  const pts=[[x,y]],n=12,amp=13;
  for(let i=0;i<n;i++)pts.push([x+18+(len-36)*(i+.5)/n,y+(i%2?amp:-amp)]);
  pts.push([x+len,y]);return poly(pts,color,4,false,'弹簧。形变越大，弹性势能越大。');
 };
 function drawEnergy(){
  const m=num('xgpeM'),h=num('xgpeH'),hr=num('xgpeR'),rel=h-hr,ep=m*G*rel;
  const gy=330,sc=52,y=gy-h*sc,ry=gy-hr*sc,x=205,br=24,yc=y-br;
  let s='';
  s+=rect(45,326,590,8,'var(--surface1)','地面。',2);
  s+=xText(80,348,'地面','ts','start','地面高度取 0 m。');
  s+=line(65,ry,385,ry,ORANGE,3,true,'橙色虚线是零势能参考平面。');
  s+=xText(275,ry-12,'参考平面 h₀','tm','start','重力势能的零点可任选。');
  s+=line(105,gy,105,38,GRAY,1.8,true,'竖直虚线是高度尺。');
  for(let q=0;q<=5;q++){const yy=gy-q*sc;s+=line(98,yy,112,yy,GRAY,1.5);s+=xText(88,yy,String(q),'tiny','end',`高度 ${q} m。`)}
  s+=circle(x,yc,br,BLUE,'蓝色小球表示物体；为避免穿进地面，球底所在高度表示物体位置。');
  s+=xText(x,yc,'m','tm','middle','物体质量。');
  s+=arrow(x+55,ry,x+55,y,rel>=0?GREEN:RED,`h−h₀ = ${xf(rel)} m`,'绿色或红色箭头表示物体相对参考平面的有号高度。',10,0);
  if(Math.abs(rel)<1e-9)s+=xText(x+78,y-42,'h−h₀ = 0 m','tm','start','物体就在参考平面高度上。');
  s+=arrow(x,yc,x,yc+66,RED,'mg','重力始终竖直向下。',8,2);
  const zy=224,maxPix=85,maxEp=5*G*5,pix=ep/maxEp*maxPix;
  s+=rect(425,64,210,250,'var(--surface1)','右侧是重力势能柱；全量程线性缩放，柱长与势能大小成比例。',14);
  s+=line(455,zy,610,zy,GRAY,2,false,'势能为 0 的横线。');
  if(ep>=0)s+=rect(510,zy-pix,42,pix,GREEN,'正的重力势能：高于参考平面。',5);
  else s+=rect(510,zy,42,-pix,RED,'负的重力势能：低于参考平面。',5);
  s+=xText(592,zy+16,'0','ts','middle','参考平面处 Ep=0。');
  const epLabelY=ep>=0?Math.max(84,zy-pix-15):Math.min(300,zy-pix+15);
  s+=xText(530,epLabelY,`Ep=${xf(ep)} J`,ep>=0?'th':'tm','middle','当前重力势能。');
  s+=xText(340,390,'负值表示比参考平面处势能小；正负不表示方向','ts','middle','重力势能是标量。');
  scene.innerHTML=s;
  $('xgpeOM').textContent=fmt(m,'kg');$('xgpeOH').textContent=fmt(h,'m');$('xgpeOR').textContent=fmt(hr,'m');
  readout.innerHTML=metric('相对零点高度',fmt(rel,'m'))+metric('重力势能 Ep',fmt(ep,'J'))+metric('公式','Ep=mgh')+metric('正负含义',ep>0?'高于零点':ep<0?'低于零点':'就在零点');
 }
 function pathsFor(y1,y2){
  const x0=105,x1=570;
  const vertical=[[x0,y1],[x0,y2],[x1,y2]];
  const straight=[[x0,y1],[x1,y2]];
  const curve=[];for(let i=0;i<=32;i++){const q=i/32;curve.push([x0+(x1-x0)*q+55*Math.sin(Math.PI*q),y1+(y2-y1)*q])}
  return{vertical,straight,curve};
 }
 function pathPointEnd(pts,f){
  const lens=[];let total=0;
  for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);lens.push(l);total+=l}
  let d=clamp(f)*total;
  for(let i=0;i<lens.length;i++){
   if(d<=lens[i]||i===lens.length-1){const k=lens[i]?Math.min(1,d/lens[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]}
   d-=lens[i];
  }
  return pts[pts.length-1];
 }
 function drawPath(){
  const m=num('xgpePM'),h1=num('xgpeH1'),h2=num('xgpeH2'),p=num('xgpeProg')/100;
  const gy=335,sc=52,y1=gy-h1*sc,y2=gy-h2*sc;
  const paths=pathsFor(y1,y2),active=paths[pathKind],[x,y]=pathPointEnd(active,p);
  const hcur=(gy-y)/sc,wSoFar=m*G*(h1-hcur),wFull=m*G*(h1-h2);
  const names={vertical:'竖折路径',straight:'斜直路径',curve:'弯曲路径'};
  let s='';
  s+=rect(45,331,590,8,'var(--surface1)','地面。',2);
  s+=xText(80,356,'地面','ts','start','高度从这里量起。');
  Object.entries(paths).forEach(([k,pts])=>{s+=poly(pts,k===pathKind?({vertical:GREEN,straight:ORANGE,curve:BLUE})[k]:GRAY,k===pathKind?4.5:2,k!==pathKind,`${names[k]}。三条路径的初、末高度相同。`,k===pathKind?1:.42)});
  const er=17,br=20,yc=y-br;
  s+=circle(105,y1-er,er,BLUE,'共同起点 A；球底所在高度表示初位置高度。');s+=xText(105,y1-42,'A h₁','tm','middle','初位置。');
  s+=circle(570,y2-er,er,ORANGE,'共同终点 B；球底所在高度表示末位置高度。');s+=xText(570,y2+14,'B h₂','tm','middle','末位置。');
  s+=circle(x,yc,br,BLUE,'拖动“运动进度”让物体沿路径移动；球底所在高度表示物体位置。');s+=xText(x,yc,'m','tm','middle','物体。');
  s+=arrow(x,yc,x,yc+64,RED,'mg','重力始终竖直向下。',8,2);
  s+=line(72,y1,105,y1,GRAY,2,true,'初高度辅助线。');s+=line(72,y2,105,y2,GRAY,2,true,'末高度辅助线。');
  s+=arrow(72,y1,72,y2,GREEN,'Δh','重力做功只看这段竖直高度差。',12,0);
  const panelX=430,panelY=55;
  s+=rect(panelX,panelY,205,100,'var(--surface1)','三种路径的全程重力功相同。',12);
  s+=xText(panelX+102,panelY+20,'全程 WG','th','middle','不论路径如何，全程重力功相同。');
  s+=xText(panelX+102,panelY+43,`竖折 ${xf(wFull)} J`,'tm','middle','竖直下降再水平移动的折线路径。');
  s+=xText(panelX+102,panelY+65,`斜直 ${xf(wFull)} J`,'tm','middle','沿直线从 A 到 B 的路径。');
  s+=xText(panelX+102,panelY+87,`弯曲 ${xf(wFull)} J`,'tm','middle','曲线路径。三条路径结果相同。');
  scene.innerHTML=s;
  $('xgpeOPM').textContent=fmt(m,'kg');$('xgpeOH1').textContent=fmt(h1,'m');$('xgpeOH2').textContent=fmt(h2,'m');$('xgpeOP').textContent=Math.round(p*100)+'%';
  readout.innerHTML=metric('当前高度',fmt(hcur,'m'))+metric('已做功',fmt(wSoFar,'J'))+metric('全程重力功',fmt(wFull,'J'))+metric('全程势能变化',fmt(-wFull,'J'));
 }
 function drawElastic(){
  const xcm=num('xgpeX'),k=num('xgpeK');
  const baseLen=245,len=baseLen-xcm*18,y=180,x0=105;
  let s='';
  s+=rect(70,105,22,150,'var(--surface1)','固定端。',3);
  s+=coil(x0,y,len,xcm>0?ORANGE:GRAY);
  s+=line(x0-14,y,x0,y,GRAY,4);s+=line(x0+len,y,x0+len+18,y,GRAY,4);
  const blockX=x0+len+18;
  s+=rect(blockX,y-39,62,78,'#a7c7e7','滑块压缩弹簧。',7);
  if(xcm>0){
   s+=arrow(374,y-62,blockX,y-62,RED,'','外力把弹簧从原长位置压短。');
   s+=xText((374+blockX)/2,y-82,'压缩','tm','middle','箭头表示滑块被压向固定端的距离。');
  }
  s+=xText(210,264,'无形变长度','ts','middle','灰色刻度表示弹簧原长位置。');
  s+=line(x0+baseLen+18,205,x0+baseLen+18,235,GRAY,2,true,'弹簧未压缩时滑块的位置。');
  const level=xcm===0?'无形变':xcm<2.5?'形变较小':xcm<5.5?'形变较大':'形变很大';
  const stiff=k<130?'较软':k<280?'中等':'较硬';
  s+=rect(445,82,190,190,'var(--surface1)','定性结论卡片。',14);
  s+=xText(540,117,'弹性势能','th','middle','发生弹性形变的物体具有弹性势能。');
  s+=xText(540,153,level,'th','middle','在弹性限度内，压缩或拉伸越长，弹性势能越大。');
  s+=xText(540,188,'弹簧'+stiff,'tm','middle','同样形变时，劲度系数越大，弹性势能越大。');
  s+=xText(540,229,xcm===0?'势能为 0（相对原长）':'具有弹性势能','tm','middle','这里只作定性比较，不用公式计算。');
  s+=xText(340,382,'在弹性限度内，形变越大，恢复原状时对外做功越多，弹性势能越大','ts','middle','同样形变时，劲度系数越大，恢复原状过程中对外做功越多。');
  s+=xText(340,400,'弹性势能来自发生弹性形变物体各部分之间的弹力相互作用','ts','middle','势能也叫位能，与相对位置有关。');
  scene.innerHTML=s;
  $('xgpeOX').textContent=fmt(xcm,'cm');$('xgpeOK').textContent=fmt(k,'N/m');
  readout.innerHTML=metric('形变情况',level)+metric('弹簧软硬',stiff)+metric('定性规律','弹性限度内，形变越大储能越多')+metric('同样形变','k 越大储能越多');
 }
 function update(){
  $('xgpe-energy').hidden=mode!=='energy';$('xgpe-path').hidden=mode!=='path';$('xgpe-elastic').hidden=mode!=='elastic';
  if(mode==='energy')drawEnergy();else if(mode==='path')drawPath();else drawElastic();
 }
 document.querySelectorAll('[data-xgpemode]').forEach(b=>b.onclick=()=>{mode=b.dataset.xgpemode;document.querySelectorAll('[data-xgpemode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{pathKind=b.dataset.path;document.querySelectorAll('[data-path]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',update));
 update();
}
