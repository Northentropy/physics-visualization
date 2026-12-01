/* 电磁波的发现及应用 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function ewHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function ewArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${ewHead(x2,y2,Math.atan2(dy,dx),color,8)}`;
}
registerType('ewArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1;
 return `<g${o}${tp}>${ewArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3.2,it.dash)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`;
});
registerType('ewLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1)));
   const k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=ewHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('ewCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('ewMeter',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r||22}" fill="var(--surface)" stroke="#059669" stroke-width="2.4"/><line x1="${it.x}" y1="${it.y}" x2="${it.x+10}" y2="${it.y-11}" stroke="#059669" stroke-width="2.2" stroke-linecap="round"/>${T(it.x,it.y+8,'G','th')}</g>`);
registerType('ewLoopField',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 for(const r of it.radii){
  const n=3;
  s+=`<circle cx="${it.x}" cy="${it.y}" r="${r}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" opacity=".82" ${it.dash?' stroke-dasharray="6 5"':''}/>`;
  for(let k=0;k<n;k++){
   const a=(it.phase||0)+k*2*Math.PI/n+.3;
   const x=it.x+r*Math.cos(a),y=it.y+r*Math.sin(a),ang=a+(it.clockwise?-1:1)*Math.PI/2;
   s+=ewHead(x,y,ang,it.color,6);
  }
 }
 if(it.center)s+=T(it.x,it.y,it.center,'th');
 return s+'</g>';
});
function ewProj(cx,cy,p){return[cx+p[0]+p[2]*.62,cy-p[1]+p[2]*.36]}
/* 水平面内的环形场线（环绕竖直轴）：用与电磁波三维图一致的斜投影画成椭圆，切向箭头表示环绕方向。 */
registerType('ewRing3D',(it,T,o,tp)=>{
 const cx=it.x,cy=it.y,sgn=it.clockwise?1:-1;
 let s=`<g${o}${tp}>`;
 for(const r of it.radii){
  const nseg=64,pts=[];
  for(let i=0;i<=nseg;i++){
   const a=2*Math.PI*i/nseg;
   pts.push(ewProj(cx,cy,[r*Math.cos(a),0,r*Math.sin(a)]));
  }
  s+=`<path d="M${pts.map(p=>p.map(q=>q.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" opacity="${it.op??.85}"${it.dash?' stroke-dasharray="6 5"':''}/>`;
  const na=it.nArrows??3;
  for(let k=0;k<na;k++){
   const a=(it.phase||0)+k*2*Math.PI/na+.4;
   const p=ewProj(cx,cy,[r*Math.cos(a),0,r*Math.sin(a)]);
   const tx=sgn*(-Math.sin(a)+Math.cos(a)*.62),ty=sgn*Math.cos(a)*.36;
   s+=ewHead(p[0],p[1],Math.atan2(ty,tx),it.color,it.headSize||6.5);
  }
 }
 return s+'</g>';
});
registerType('ewWave3D',(it,T,o,tp)=>{
 const cx=it.x,cy=it.y,len=it.len||440,amp=it.amp||46,lam=it.lambdaPx||176,ph=it.phase||0,n=it.samples||110;
 const x0=-len/2;
 const pt=(x,y,z)=>ewProj(cx,cy,[x,y,z]);
 const pathFor=(kind)=>{
  const pts=[];
  for(let i=0;i<=n;i++){
   const x=x0+len*i/n,v=amp*Math.sin(2*Math.PI*x/lam-ph);
   pts.push(kind==='E'?pt(x,v,0):pt(x,0,v));
  }
  return `M${pts.map(p=>p.map(q=>q.toFixed(1)).join(' ')).join(' L')}`;
 };
 let s=`<g${o}${tp}>`;
 const a=pt(x0,0,0),b=pt(x0+len,0,0);
 s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="5 5" opacity=".7"/>`;
 s+=`<path d="${pathFor('E')}" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>`;
 s+=`<path d="${pathFor('B')}" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linecap="round" opacity=".9"/>`;
 for(const f of (it.vectorFracs||[])){
  const x=x0+len*f,v=amp*Math.sin(2*Math.PI*x/lam-ph);
  if(Math.abs(v)<8)continue;
  const p0=pt(x,0,0),pe=pt(x,v,0),pb=pt(x,0,v);
  s+=`<line x1="${p0[0]}" y1="${p0[1]}" x2="${p0[0]}" y2="${p0[1]}" stroke="${v>0?'#dc2626':'#2563eb'}" stroke-width="1"/>`;
  s+=ewArrowSvg(p0[0],p0[1],pe[0],pe[1],'#dc2626',3.6);
  s+=ewArrowSvg(p0[0],p0[1],pb[0],pb[1],'#2563eb',3.6);
 }
 if(it.axes!==false){
  const ox=cx-len/2-52,oy=cy+62;
  const xend=[ox+66,oy],yend=[ox,oy-54],zend=[ox+42,oy+24];
  s+=ewArrowSvg(ox,oy,xend[0],xend[1],'#059669',3)+ewArrowSvg(ox,oy,yend[0],yend[1],'#dc2626',3)+ewArrowSvg(ox,oy,zend[0],zend[1],'#2563eb',3);
  s+=T(xend[0]+7,xend[1]-2,'v 传播','tiny','start')+T(yend[0]-8,yend[1]-2,'E','tiny','end')+T(zend[0]+5,zend[1]+11,'B','tiny','start');
 }
 if(it.labels!==false){
  const lx=it.legendX??cx+len/2-8,ly=it.legendY??cy-amp-34;
  s+=T(lx,ly,'红色：电场 E','ts','end')+T(lx,ly+21,'蓝色：磁场 B','ts','end')+T(lx,ly+42,'绿色：传播方向 v','ts','end');
 }
 if(it.showV!==false){
  const vx=cx+len/2+18,vy=it.vY??cy-84;
  s+=ewArrowSvg(cx+len/2-80,vy,vx,vy,'#059669',3.8)+T(vx+8,vy-2,'v','th','start');
 }
 return s+'</g>';
});
registerType('ewSine',(it,T,o,tp)=>{
 const n=it.samples||120,x0=it.x-it.w/2,ph=it.phase||0,amp=it.amp||42,nw=it.nwaves||2.4;
 let pts=[];
 for(let i=0;i<=n;i++){
  const x=x0+it.w*i/n,y=it.y-it.amp*Math.sin(2*Math.PI*(i/n*nw)-ph);
  pts.push([x,y]);
 }
 let s=`<g${o}${tp}><line x1="${x0-10}" y1="${it.y}" x2="${x0+it.w+22}" y2="${it.y}" stroke="var(--border-strong)" stroke-width="1.5"/>${ewHead(x0+it.w+22,it.y,0,'#64748b',7)}<path d="M${pts.map(p=>p.map(q=>q.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${it.color||'#dc2626'}" stroke-width="3.2" stroke-linecap="round"/>`;
 if(it.marks){
  const lp=it.w/nw,first=x0+lp*.25;
  for(let k=0;k<2;k++){
   const xa=first+k*lp,xb=xa+lp;
   s+=`<line x1="${xa}" y1="${it.y+58}" x2="${xa}" y2="${it.y+76}" stroke="#7c3aed" stroke-width="2"/><line x1="${xb}" y1="${it.y+58}" x2="${xb}" y2="${it.y+76}" stroke="#7c3aed" stroke-width="2"/><line x1="${xa}" y1="${it.y+68}" x2="${xb}" y2="${it.y+68}" stroke="#7c3aed" stroke-width="2"/>${T((xa+xb)/2,it.y+88,'λ','th')}`;
  }
  s+=T(x0+it.w+42,it.y,'传播','tiny','start');
 }
 return s+'</g>';
});
function ewSupNum(n){const m={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};return String(n).split('').map(ch=>m[ch]||ch).join('')}
registerType('ewSpectrum',(it,T,o,tp)=>{
 const x0=it.x,y0=it.y,w=it.w||560,pmax=2,pmin=-12;
 const xp=p=>x0+(pmax-p)/(pmax-pmin)*w;
 const bands=[
  ['无线电波',2,-3,'#64748b','广播、电视、卫星通信'],
  ['红外线',-3,-6.155,'#f97316','加热理疗'],
  ['可见光',-6.155,-6.398,'#eab308','看见世界、通信'],
  ['紫外线',-6.398,-8,'#8b5cf6','消毒'],
  ['X射线',-8,-10,'#0ea5e9','诊断病情'],
  ['γ射线',-10,-12,'#dc2626','摧毁病变细胞']
 ];
 let s=`<g${o}${tp}>`;
 bands.forEach((bd,i)=>{
  const xa=xp(bd[1]),xb=xp(bd[2]),xx=Math.min(xa,xb),ww=Math.abs(xb-xa);
  const op=it.highlight==null||it.highlight===i?1:.25;
  s+=`<rect x="${xx}" y="${y0}" width="${Math.max(5,ww)}" height="38" fill="${bd[2]}" opacity="${.22*op}" stroke="${bd[2]}" stroke-width="1.4"/>`;
  const cxm=xx+ww/2;
  if(bd[0]==='可见光'){
   s+=`<line x1="${cxm}" y1="${y0+38}" x2="${cxm}" y2="${y0+51}" stroke="${bd[2]}" stroke-width="1.4"/>`+T(cxm,y0+62,bd[0],'tiny');
  }else{
   s+=T(cxm,y0+19,bd[0],'ts');
  }
  if(it.apps)s+=T(cxm,y0+58,bd[3],'tiny');
 });
 if(it.visibleStrip){
  const xa=xp(-6.155),xb=xp(-6.398),xx=Math.min(xa,xb),ww=Math.abs(xb-xa);
  const cols=['#dc2626','#f97316','#eab308','#22c55e','#2563eb','#7c3aed'];
  for(let i=0;i<cols.length;i++)s+=`<rect x="${xx+ww*i/cols.length}" y="${y0-10}" width="${ww/cols.length+1}" height="8" fill="${cols[i]}"/>`;
 }
 s+=`<line x1="${x0}" y1="${y0+78}" x2="${x0+w}" y2="${y0+78}" stroke="var(--border-strong)" stroke-width="1.5"/>${ewHead(x0+w,y0+78,0,'#64748b',7)}`;
 for(let p=pmax;p>=pmin;p--){
  const x=xp(p),major=(p%2===0);
  s+=`<line x1="${x}" y1="${y0+78}" x2="${x}" y2="${y0+(major?90:85)}" stroke="var(--border-strong)" stroke-width="${major?1.4:.8}"/>`;
  if(major)s+=T(x,y0+105,`10${ewSupNum(p)}`,'tiny');
 }
 s+=T(x0,y0+66,'波长/m','tiny','start')+T(x0+w-4,y0+66,'向右：波长变短，频率变高','tiny','end');
 return s+'</g>';
});

const EW_RED='#dc2626',EW_BLUE='#2563eb',EW_GREEN='#059669',EW_PURPLE='#7c3aed',EW_ORANGE='#f59e0b',EW_GRAY='#64748b',EW_CYAN='#0891b2';
const ewWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const ewText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const ewCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'ewCard',x,y,w,h,rows,tip,align});
const ewArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.2,dash=false)=>({type:'ewArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const ewLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'ewLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const ewLoops=(x,y,radii,color,center,tip='',clockwise=false)=>({type:'ewLoopField',x,y,radii,color,center,tip,clockwise});
const ewWave=(x,y,phase=0,opts={})=>({type:'ewWave3D',x,y,phase,len:opts.len||440,lambdaPx:opts.lambdaPx||176,amp:opts.amp||46,vectorFracs:opts.vectorFracs||[],axes:opts.axes,labels:opts.labels,showV:opts.showV,tip:opts.tip||'平面简谐电磁波示意：红色为电场 E，蓝色为磁场 B，绿色箭头为传播方向 v。',legendX:opts.legendX,legendY:opts.legendY,vY:opts.vY});
const ewSine=(x,y,w,opts={})=>({type:'ewSine',x,y,w,amp:opts.amp||42,nwaves:opts.nwaves||2.4,phase:opts.phase||0,color:opts.color||EW_RED,marks:!!opts.marks,tip:opts.tip||''});
const ewSpectrum=(x,y,w,opts={})=>({type:'ewSpectrum',x,y,w,apps:!!opts.apps,visibleStrip:opts.visibleStrip!==false,highlight:opts.highlight,tip:opts.tip||'横轴是波长/m 的十进制对数刻度，每个数量级间距相等；向右波长变短、频率变高。'});

chapter('1 · 从变化的场到电磁波');
step(13,'广播、电视、移动通信让“顺风耳、千里眼”成为现实。可是手机和基站之间没有导线，信息究竟靠什么穿过空气，甚至穿过接近真空的太空？',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.2),'phone1',ewCard(135,186,150,94,['手机','视频通话'],'移动通信终端的简化示意。'));
 add(S,seg(u,.14,.3),'base1',ewLines([[[496,282],[496,142]],[[458,282],[496,142],[534,282]],[[468,206],[524,206]]],EW_GRAY,5,'移动通信基站的简化示意。'));
 add(S,seg(u,.2,.34),'baselab1',ewText(496,310,'移动通信基站','th','教材图13.4-6所示的通信设施。'));
 for(let i=0;i<3;i++){
  const r=36+i*28;
  add(S,seg(u,.3+i*.04,.56),'wave1'+i,{type:'ewLines',lines:[[[496-r,142],[496-r*.55,142-r*.55],[496,142-r],[496+r*.55,142-r*.55],[496+r,142]]],color:EW_CYAN,width:2.2,tip:'弧线表示电磁波向周围传播，只是位置示意。',dash:true,x:0,y:0,w:680,h:540});
 }
 add(S,seg(u,.44,.62),'link1',ewArrow(210,186,434,186,EW_CYAN,'没有导线','信息不是靠导线直接连到基站。',-20,-15,3.2,true));
 add(S,seg(u,.62,.84),'q1',ewCard(340,404,590,98,['声波、水波都要介质','太空授课的画面怎样穿过接近真空的空间？','答案要从“变化的电场和磁场”说起'],'这是本节的核心问题。'));
 add(S,seg(u,.86,1),'hint1',ewText(340,506,'先看麦克斯韦怎样把电和磁统一起来','th','电磁波的预言来自电磁场理论。'));
});
step(13,'麦克斯韦进一步想：电磁感应中既然出现了感应电流，就一定有电场推动自由电荷；即使没有闭合电路，变化的磁场也同样会在空间产生电场。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.22),'core2',ewCard(340,150,190,58,['变化的磁场 B','正在增强'],'中心区域磁场随时间变化；简化示意。'));
 add(S,seg(u,.2,.42),'up2',ewArrow(340,322,340,196,EW_BLUE,'B 增大','蓝色箭头沿竖直轴表示穿过的磁场在变强；环形电场线所在平面与它垂直。',15,-4,4));
 add(S,seg(u,.32,.55),'loops2',{type:'ewRing3D',x:340,y:322,radii:[46,86],color:EW_RED,tip:'红色闭合环线是变化的磁场激发的环形电场线。电场线在水平面内环绕竖直的磁场轴一周，图中按斜投影画成椭圆；箭头只表示环绕形态，不判断具体绕向。'});
 add(S,seg(u,.5,.68),'coil2',{type:'ewRing3D',x:340,y:322,radii:[66],color:EW_ORANGE,width:4.5,op:1,nArrows:2,phase:.9,tip:'橙色环是水平放置的闭合电路：环形电场推动自由电荷，形成感应电流。'});
 add(S,seg(u,.55,.72),'cap2',ewText(340,380,'环形电场线在水平面内（垂直于 B），斜投影画成椭圆','tiny','几何关系与真实空间一致：环面垂直于磁场方向。'));
 add(S,seg(u,.62,.8),'no2',ewCard(545,268,180,92,['关键推广','没有闭合电路','电场仍会在空间产生'],'麦克斯韦看出的实质：变化的磁场产生电场。'));
 add(S,seg(u,.8,.96),'sum2',ewText(340,506,'实质：变化的磁场产生电场；电路只是让它的存在更容易被看见','th','闭合电路不是产生电场的必要条件。'));
});
step(13,'既然变化的磁场能产生电场，变化的电场能不能产生磁场？麦克斯韦相信电场与磁场的对称性，大胆假设：变化的电场就像电流一样，也会在空间产生磁场。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.22),'core3',ewCard(340,150,190,58,['变化的电场 E','正在变化'],'中心区域电场随时间变化；简化示意。'));
 add(S,seg(u,.2,.4),'e3a',ewArrow(304,292,304,182,EW_RED,'E','红色箭头沿竖直轴表示电场方向；其大小随时间变化。',14,-4,3.8));
 add(S,seg(u,.28,.46),'e3b',ewArrow(376,292,376,182,EW_RED,'','同一区域中另一处的电场，方向相同。',0,0,3.8));
 add(S,seg(u,.42,.62),'loops3',{type:'ewRing3D',x:340,y:288,radii:[56,94],color:EW_BLUE,tip:'蓝色闭合环线是变化的电场激发的环形磁场线。磁场线在水平面内环绕竖直的电场轴一周，图中按斜投影画成椭圆；箭头只表示环绕形态，不判断具体绕向。'});
 add(S,seg(u,.5,.66),'cap3',ewText(340,344,'环形磁场线在水平面内（垂直于 E），斜投影画成椭圆','tiny','几何关系与真实空间一致：环面垂直于电场方向。'));
 add(S,seg(u,.58,.76),'sym3',ewCard(340,414,590,84,['对称的设想','变化的磁场 → 产生电场','变化的电场 → 产生磁场'],'这是麦克斯韦电磁场理论的重要假设。'));
 add(S,seg(u,.8,.96),'note3',ewText(340,506,'不是“电场变成磁场”，而是“变化”会在周围空间激发另一种场','tm','二者是相互联系、相互激发的场。'));
});
step(13,'按照这个理论，变化的电场和磁场总是相互联系，形成不可分割的统一体——电磁场。周期性变化的场一旦在某处出现，就会交替激发，由近及远传向周围。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.22),'src4',ewCard(116,280,110,86,['振源','周期性变化'],'例如快速周期性变化的电荷、电流。'));
 const labels=[['变E','#dc2626'],['生B','#2563eb'],['生E','#dc2626'],['再生B','#2563eb']];
 for(let i=0;i<4;i++){
  add(S,seg(u,.18+i*.1,.34+i*.1),'node4'+i,ewCard(235+i*100,280,78,52,[labels[i][0]],'交替激发的简化链条。'));
  if(i<3)add(S,seg(u,.26+i*.1,.42+i*.1),'arr4'+i,ewArrow(274+i*100,280,294+i*100,280,EW_PURPLE,'','由近及远交替产生。',0,0,3));
 }
 for(let i=0;i<4;i++){
  const x=210+i*95;
  add(S,seg(u,.42+i*.06,.68),'ring4'+i,{type:'ewLines',lines:[[[x-24,362],[x,344],[x+24,362],[x,380],[x-24,362]]],color:i%2?EW_BLUE:EW_RED,width:2.4,tip:'菱形只是沿传播方向排列的“场变化”标记，不代表电场或磁场的真实形状。',x:0,y:0,w:680,h:540});
 }
 add(S,seg(u,.66,.84),'emf4',ewCard(340,438,590,76,['电磁场：不可分割的统一体','空间可能存在电磁波——这是麦克斯韦的预言'],'“电磁波”在此先是理论预言，还需要实验证实。'));
 add(S,seg(u,.86,1),'far4',ewText(340,506,'交替产生 → 由近及远传播','th','下一幕看电磁波中 E、B、v 的方向关系。'));
});
step(13,'关键画面：电磁波中的电场 E、磁场 B 和传播方向 v 三者两两垂直。红波线表示 E 沿竖直方向振动，蓝波线表示 B 沿垂直纸面的方向振动；它们同步变化，并一起向右传播。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.2),'wave5',ewWave(340,252,0,{len:470,lambdaPx:188,amp:50,vectorFracs:[.4,.6,.8],legendX:610,legendY:176,vY:143,tip:'平面简谐电磁波示意。红色曲线/箭头是 E，蓝色是 B；斜向只是垂直纸面方向的透视画法。'}));
 add(S,seg(u,.28,.44),'eperp5',ewCard(140,92,200,66,['E ⟂ v','电场方向垂直传播方向'],'竖直方向与水平传播方向垂直。'));
 add(S,seg(u,.4,.56),'bperp5',ewCard(520,92,210,66,['B ⟂ v','磁场方向垂直传播方向'],'斜画的是垂直纸面的方向，与传播方向垂直。'));
 add(S,seg(u,.54,.7),'ebperp5',ewCard(340,410,590,78,['E ⟂ B','三者两两垂直：E、B、v','红色和蓝色极值同时出现：E、B 同相变化'],'真空中平面电磁波的传播方向由 E×B 给出。'));
 add(S,seg(u,.72,.92),'warn5',ewText(340,506,'蓝色斜向不是“斜着在纸面里传播”，而是三维方向的透视画法','th','斜二测画法会压缩空间方向；不要把斜线当纸面内真实方向。'));
});

chapter('2 · 预言、传播与赫兹证实');
step(13,'与声波、水波不同，电磁波可以在真空中传播。原因是它不靠介质粒子的振动向前传，而靠电场和磁场的相互激发；麦克斯韦还推算出电磁波的速度等于光速。',(S,u)=>{
 ewWipe(S,u);
 const ph=2*Math.PI*seg(u,.2,.78);
 add(S,seg(u,.06,.2),'wave6',ewWave(340,230,ph,{len:450,lambdaPx:180,amp:42,vectorFracs:[],legendX:620,legendY:312,vY:288,tip:'波形整体向右移动；空间中的场在变化，不是介质粒子随波远行。'}));
 add(S,seg(u,.18,.36),'vac6',ewCard(120,110,170,66,['真空','没有空气','仍能传播'],'电磁波的传播不靠空气、水等介质。'));
 add(S,seg(u,.34,.52),'med6',ewCard(552,110,185,82,['对比','声波：需要空气等','水波：需要水'],'声波和水波的传播离不开介质；电磁波不同。'));
 add(S,seg(u,.52,.74),'speed6',ewCard(340,410,590,82,['电磁波在真空中的速度','c = 3×10⁸ m/s','等于光速'],'教材采用 c=3×10⁸ m/s；更精确值约为 2.998×10⁸ m/s。'));
 add(S,seg(u,.78,.96),'light6',ewText(340,506,'麦克斯韦进一步提出：光也是以波动形式传播的一种电磁振动','th','这后来成为光的电磁理论。'));
});
step(13,'1886年，赫兹通过实验捕捉到了电磁波。课堂上用高压发生器和铜管组成的演示装置重现他的思想：发射天线放电产生火花时，相隔一段距离、与发射天线平行的接收天线中出现了电流。大量实验最终证实了麦克斯韦的电磁场理论。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.2),'gen7',ewCard(170,64,170,52,['高压发生器 G'],'课堂演示装置（教材图13.4-2）：使两根铜管端部之间产生放电火花。'));
 add(S,seg(u,.14,.28),'gwire7',ewLines([[[135,90],[135,150]],[[205,90],[205,150]]],EW_GRAY,2.4,'高压发生器连接到发射天线的两根铜管。'));
 add(S,seg(u,.2,.34),'tx7',ewLines([[[65,150],[150,150]],[[190,150],[275,150]]],EW_ORANGE,9,'铜管 A、B 构成发射天线；中间留约 0.5 cm 的放电间隙。'));
 add(S,seg(u,.3,.44),'spark7',{type:'ewLines',lines:[[[160,136],[180,150],[164,164]]],color:'#facc15',width:4.5,tip:'黄色折线表示电极间隙中的放电火花。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.36,.5),'txlab7',ewText(356,154,'发射天线　A　B','th','放电时产生迅速变化的电流和电磁场。'));
 const grow=seg(u,.42,.72);
 for(let i=0;i<3;i++){
  const y=182+i*40+26*grow;
  add(S,seg(u,.42+i*.04,.68),'travel7'+i,{type:'ewLines',lines:[[[170,y-13],[184,y],[170,y+13],[156,y],[170,y-13]]],color:EW_CYAN,width:2.3,tip:'菱形波纹表示电磁波由发射天线传向接收天线，只是传播过程示意；传播不需要导线，也可以在真空中进行。',x:0,y:0,w:680,h:540});
 }
 add(S,seg(u,.56,.7),'travelab7',ewText(232,240,'电磁波','th','发射天线偶极辐射在垂直于天线的方向上最强，接收天线就放在这个方向。'));
 add(S,seg(u,.62,.76),'rx7',ewLines([[[65,320],[150,320]],[[190,320],[275,320]]],EW_GREEN,8,'铜管 C、D 构成接收天线，两根铜管成一直线，与发射天线平行。'));
 add(S,seg(u,.68,.82),'rwire7',ewLines([[[150,320],[150,356],[162,370]],[[190,320],[190,356],[178,370]]],EW_GRAY,2.4,'接收天线中间连接电流表。'));
 add(S,seg(u,.72,.86),'meter7',{type:'ewMeter',x:170,y:392,r:22,tip:'电流表。接收天线中感应出电流时，指针偏转。'});
 add(S,seg(u,.78,.9),'rxlab7',ewText(356,324,'接收天线　C　D','th','接收天线与发射天线平行；改变两天线间的距离，电流表示数变化。'));
 add(S,seg(u,.84,.96),'proof7',ewCard(340,462,590,66,['实验把“预言”变成公认事实：电磁波确实存在','赫兹的工作为无线电技术开拓了道路'],'赫兹后来还做了一系列实验验证电磁场理论。'));
});
step(13,'描述波要看波长、频率和波速。邻近两个波峰或波谷的距离叫作波长 λ；1 秒内有多少次波峰通过，频率 f 就是多少。对电磁波有 c=λf。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.22),'sine8',ewSine(340,220,520,{amp:48,nwaves:2.4,marks:true,tip:'红色波形表示某一时刻场强随位置的变化，不是介质粒子的轨迹。'}));
 add(S,seg(u,.28,.44),'crest8a',ewCard(122,92,170,58,['波峰','凸起的最高处'],'邻近两个波峰的距离是一个波长。'));
 add(S,seg(u,.36,.52),'crest8b',ewCard(536,92,170,58,['波谷','凹下的最低处'],'邻近两个波谷的距离也是一个波长。'));
 add(S,seg(u,.52,.7),'eq8',ewCard(340,408,590,88,['波速 = 波长 × 频率','对于电磁波：c = λ f','真空中 c = 3×10⁸ m/s'],'λ 用米，f 用赫兹，c 用米每秒。'));
 add(S,seg(u,.72,.94),'inv8',ewText(340,506,'c 固定时：波长越长，频率越低；波长越短，频率越高','th','这是辨认电磁波谱时最重要的数量关系。'));
});

chapter('3 · 电磁波谱、能量与通信');
step(13,'无线电波、红外线、可见光、紫外线、X射线、γ射线都是电磁波。按波长或频率大小排列起来，就是电磁波谱；可见光只是其中很小的一部分。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.08,.26),'spec9',ewSpectrum(60,176,560,{apps:false,tip:'横轴为波长/m 的对数刻度，每个数量级间距相等；向右波长变短、频率变高。'}));
 add(S,seg(u,.3,.48),'order9',ewCard(340,112,590,58,['波长从长到短','无线电波 → 红外线 → 可见光 → 紫外线 → X射线 → γ射线'],'顺序不能背反。'));
 add(S,seg(u,.52,.72),'narrow9',ewArrow(395,166,395,146,EW_ORANGE,'可见光很窄','彩色窄条表示可见光区域，只是放大显示的一小部分。',48,8,3));
 add(S,seg(u,.72,.9),'log9',ewCard(340,432,590,72,['横轴是对数刻度','标注 10²、10⁰、10⁻²……相邻标注相差 100 倍','相邻小刻度才相差 10 倍，不能用等距直尺读波长'],'波段边界实际有交叠；图中分段是教学近似。'));
});
step(13,'不同波长的电磁波有不同特性和应用：无线电波传输广播、电视和卫星信号，红外线加热理疗，可见光让我们看见世界，紫外线消毒，X射线帮助诊断，γ射线可摧毁病变细胞。',(S,u)=>{
 ewWipe(S,u);
 const apps=[
  ['无线电波','广播、卫星通信',125,142],
  ['红外线','加热理疗',340,142],
  ['可见光','看见世界、通信',555,142],
  ['紫外线','消毒',125,270],
  ['X射线','诊断病情',340,270],
  ['γ射线','摧毁病变细胞',555,270]
 ];
 apps.forEach((a,i)=>{
  add(S,seg(u,.08+i*.05,.28+i*.05),'app10'+i,ewCard(a[2],a[3],190,88,[a[0],a[1]],'应用实例来自教材图13.4-4及正文。'));
 });
 add(S,seg(u,.48,.68),'detail10',ewCard(340,414,600,92,['无线电波中的长波、中波、短波：广播及其他信号传输','微波：卫星通信、电视等的信号传输','红外线理疗｜紫外线消毒｜X射线诊断｜γ射线摧毁病变细胞'],'应用来自波段特性；分行写清教材中的典型例子。'));
 add(S,seg(u,.84,1),'note10',ewText(340,506,'应用记顺序，更要记得：它们本质上都是电磁波','th','只是波长和频率不同。'));
});
step(13,'电磁波具有能量。微波炉中，食物中的水分子在微波作用下热运动加剧、内能增加；收音机天线中感应出电流，也说明电台发射的电磁波把能量送到了接收端。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.06,.22),'oven11',ewCard(170,242,220,150,['微波炉','水分子热运动加剧','内能增加，温度升高'],'微波把能量传给食物；图为简化示意。'));
 for(let i=0;i<4;i++)add(S,seg(u,.24+i*.04,.48),'heat11'+i,{type:'ewLines',lines:[[[105+i*38,211],[115+i*38,192],[125+i*38,211]]],color:'#f97316',width:3,tip:'橙色折线表示食物中水分子热运动加剧，只是示意。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.46,.62),'station11',ewCard(505,112,180,56,['广播电台','发射电磁波'],'播音员的声音信息随电磁波传播。'));
 for(let i=0;i<3;i++)add(S,seg(u,.54+i*.04,.72),'send11'+i,{type:'ewLines',lines:[[[455+i*24,160],[468+i*24,181],[455+i*24,202]]],color:EW_CYAN,width:2.2,tip:'青色折线表示电磁波把能量和信息带到接收端，只是传播过程示意。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.62,.78),'radio11',ewCard(510,322,180,72,['收音机','天线中感应出电流'],'电磁波在接收天线中感应出电流；有电流就有能量。'));
 add(S,seg(u,.68,.82),'ant11',ewLines([[[468,286],[438,205]],[[438,205],[429,214]]],EW_GRAY,4,'斜线是收音机天线。'));
 add(S,seg(u,.76,.88),'cur11',ewArrow(447,230,436,207,EW_GREEN,'','沿天线的绿色箭头表示感应电流方向；只作示意。',-10,8,3));
 add(S,seg(u,.82,.94),'matter11',ewCard(340,444,590,68,['电磁场是真实存在的物质形式','场具有能量；电磁波是传播着的电磁场'],'实物粒子是物质存在的一种形式，场是另一种形式。'));
});
step(13,'电磁波携带的信息既可以有线传播，也可以无线传播；随着计算机网络的发展和智能手机的出现，电信网、广播电视网和互联网相互渗透、相互兼容，逐步整合成为统一的信息通信网络。回顾本节：均匀变化的场产生稳定的场，非均匀变化的场产生变化的场，周期性变化的电场和磁场持续交替激发、由近及远传播，才形成电磁波；它不需要介质，真空中速度为 c，并满足 c=λf。',(S,u)=>{
 ewWipe(S,u);
 add(S,seg(u,.04,.18),'net12',ewCard(340,62,590,58,['电磁波携带的信息：既可有线传播，也可无线传播','电信网、广播电视网和互联网逐步整合为统一的信息通信网络'],'不要把电磁波通信等同于无线通信；整合发生在计算机网络发展和智能手机出现的背景下。'));
 add(S,seg(u,.06,.22),'sum12a',ewCard(170,164,270,116,['① 电磁场理论','变化的磁场产生电场','变化的电场产生磁场','周期性变化才能交替激发成波'],'层次的完整版：均匀变化的场产生稳定的场，非均匀变化的场产生变化的场，周期性变化的场才能持续交替激发、形成电磁波。'));
 add(S,seg(u,.18,.34),'sum12b',ewCard(510,164,270,116,['② 电磁波','周期性变化的场交替激发','由近及远传播','1886年赫兹实验证实'],'电磁波不需要介质。'));
 add(S,seg(u,.3,.46),'sum12c',ewCard(170,320,270,112,['③ 方向与速度','E、B、v 三者两两垂直','真空中 c=3×10⁸ m/s'],'平面电磁波中 E 与 B 同相变化。'));
 add(S,seg(u,.42,.58),'sum12d',ewCard(510,320,270,112,['④ 波谱与应用','c=λf','无线电波→红外线→可见光','紫外线→X射线→γ射线'],'波长从长到短；频率从低到高。'));
 add(S,seg(u,.62,.82),'go12',ewCard(340,456,590,62,['接下来：拖动波长或频率滑块','核对 c=λf，辨认波段，并观察 E、B、v 的垂直关系'],'实验台数值按教材采用 c=3×10⁸ m/s。'));
});
