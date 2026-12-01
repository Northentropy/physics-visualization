/* 洛伦兹力实验台：电荷正负、速度、磁场方向与大小的三维分解。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 let qsign=1,bdir='in';
 const POS='#dc2626',NEG='#2563eb',B='#0891b2',V='#7c3aed',F='#ea580c',GRAY='#64748b',GREEN='#059669';
 const CX=220,CY=205;
 const val=id=>+($(id)?.value||0);
 const txt=xText;
 const escAttr=esc;
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 function sci(v,unit){
  if(!Number.isFinite(v))return'无定义';
  if(v===0)return'0 '+unit;
  const a=Math.abs(v);
  if(a>=.001&&a<10000)return xf(v)+' '+unit;
  const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
  return m.toFixed(2)+'×10'+sup(e)+' '+unit;
 }
 const head=(x,y,ang,color,size=7)=>{const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`};
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3.4,lx=9,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${escAttr(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${dash?'':head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function line(x1,y1,x2,y2,color,width=1.5,dash=false,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${escAttr(tip)}"`:''}/>`;
 }
 function circle(x,y,r,fill,tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)" stroke-width="1.1"${tip?` data-tip="${escAttr(tip)}"`:''}/>`}
 function zSymbol(x,y,z,color,label='',r=12,tip=''){
  const out=z>0;
  return`<g${tip?` data-tip="${escAttr(tip)}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="${color}" stroke-width="2"/>${out?`<circle cx="${x}" cy="${y}" r="3.2" fill="${color}"/>`:`<path d="M${x-5} ${y-5} L${x+5} ${y+5} M${x+5} ${y-5} L${x-5} ${y+5}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`}</g>${label?txt(x,y+r+14,label,'tiny','middle',tip):''}`;
 }
 function cross(a,b){return{x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x}}
 function bvec(){
  if(bdir==='out')return{x:0,y:0,z:1};
  if(bdir==='in')return{x:0,y:0,z:-1};
  if(bdir==='right')return{x:1,y:0,z:0};
  return{x:-1,y:0,z:0};
 }
 function data(){
  const deg=val('lfA'),rad=deg*Math.PI/180;
  const vv={x:Math.cos(rad),y:Math.sin(rad),z:0},bb=bvec();
  const dot=vv.x*bb.x+vv.y*bb.y+vv.z*bb.z;
  const theta=Math.acos(Math.max(-1,Math.min(1,dot)));
  const raw=cross(vv,bb),d={x:qsign*raw.x,y:qsign*raw.y,z:qsign*raw.z};
  let sinT=Math.sin(theta);
  if(Math.abs(sinT)<1e-12)sinT=0;
  if(Math.hypot(d.x,d.y,d.z)<1e-12){d.x=0;d.y=0;d.z=0}
  const q=val('lfQ')*1e-6,v=val('lfV'),bm=val('lfB'),fm=q*v*bm*sinT;
  const mag=Math.hypot(d.x,d.y,d.z);
 return{deg,vv,bb,theta,raw,d,q,v,bm,fm,sinT,mag,hasForce:v>0&&bm>0&&q>0&&mag>1e-9};
 }
 function dirName(d){
  if(Math.hypot(d.x,d.y,d.z)<1e-9)return'不受力';
  if(Math.abs(d.z)>1e-9&&Math.hypot(d.x,d.y)<1e-7)return d.z>0?'垂直纸面向外':'垂直纸面向内';
  let deg=Math.atan2(d.y,d.x)*180/Math.PI;if(deg<0)deg+=360;
  const names=['向右','右上','向上','左上','向左','左下','向下','右下'];
  let s=names[Math.round(deg/45)%8];
  if(Math.abs(d.z)>1e-9)s+=d.z>0?'，兼有向外分量':'，兼有向内分量';
  return s;
 }
 function drawFieldBackground(){
  let s='';
  if(Math.abs(bvec().z)>0){
   const out=bvec().z>0;
   for(let x=72;x<=368;x+=74)for(let y=82;y<=322;y+=60){
    if(Math.hypot(x-CX,y-CY)<46)continue;
    s+=out?`<circle cx="${x}" cy="${y}" r="4" fill="${B}" opacity=".5"/>`:`<path d="M${x-5} ${y-5} L${x+5} ${y+5} M${x+5} ${y-5} L${x-5} ${y+5}" stroke="${B}" stroke-width="2" opacity=".55" stroke-linecap="round"/>`;
   }
   s+=txt(62,52,out?'⊙ B 垂直纸面向外':'⊗ B 垂直纸面向内','ts','start','点的尖端朝你表示向外；叉像箭尾羽，表示向内。');
  }else{
   const sign=bvec().x;
   for(let y=86;y<=326;y+=48){
    const x1=sign>0?58:382,x2=sign>0?382:58;
    s+=arrow(x1,y,x2,y,B,'','匀强磁场在正视图中水平分布；这里画出一组平行磁感线。',1.8,0,0);
   }
   s+=txt(62,52,sign>0?'B 水平向右':'B 水平向左','ts','start','青色平行线表示匀强磁场方向。');
  }
  return s;
 }
 function drawMain(d){
  let s=`<rect x="22" y="38" width="410" height="348" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(227,25,'正视图：x 向右，y 向上；z 正向为垂直纸面向外','th','middle','主视图直接显示纸面内分量，垂直纸面的分量用⊙/⊗表示。');
  s+=drawFieldBackground();
  const qcol=qsign>0?POS:NEG,sign=qsign>0?'+':'−';
  s+=`<circle cx="${CX}" cy="${CY}" r="20" fill="${qcol}" opacity=".16"/><circle cx="${CX}" cy="${CY}" r="14" fill="${qcol}" stroke="var(--border-strong)" stroke-width="1.2"/><text x="${CX}" y="${CY}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="white">${sign}</text>`;
  s+=txt(CX,CY+39,qsign>0?'正电荷 q':'负电荷 −q','ts','middle','电荷符号决定洛伦兹力是否反向。');
  const vlen=46+38*val('lfV')/200;
  const vx=CX+vlen*d.vv.x,vy=CY-vlen*d.vv.y;
  if(d.v>0)s+=arrow(CX,CY,vx,vy,V,'v','速度方向；角度在纸面内测量，0°向右、90°向上。',4,9,-11);
  else s+=txt(CX+43,CY-34,'v=0','th','middle','静止电荷没有速度方向，也不受洛伦兹力。');
  if(d.hasForce){
   const flen=28+52*Math.min(1,d.fm/(5e-6*200*1));
   if(Math.abs(d.d.z)>1e-9&&Math.hypot(d.d.x,d.d.y)<1e-7){
    s+=zSymbol(CX+45,CY-45,d.d.z,F,d.d.z>0?'F 向外':'F 向内',15,'洛伦兹力垂直纸面；正视图只能用⊙或⊗表示，分量请看右侧小图。');
   }else{
    const fx=CX+flen*d.d.x/d.mag,fy=CY-flen*d.d.y/d.mag;
    s+=arrow(CX,CY,fx,fy,F,'F','洛伦兹力方向。注意负电荷已按反向修正。',4.4,9,13);
   }
   if(Math.abs(d.d.z)<1e-9){
    let pts='';
    for(let i=0;i<=16;i++){
     const f=i/16,x=CX+(70*d.vv.x*f+32*(d.d.x/d.mag)*f*f),y=CY+(-70*d.vv.y*f-32*(d.d.y/d.mag)*f*f);
     pts+=(i?' L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    }
    s+=`<path d="${pts}" fill="none" stroke="${GREEN}" stroke-width="2.3" stroke-dasharray="6 5" opacity=".8" data-tip="${escAttr('绿色虚线只表示刚开始的偏转趋势，不按真实半径缩放。')}"/>`;
   }
  }else{
   s+=txt(CX,CY-48,'F=0','th','middle',d.v===0?'静止电荷不受洛伦兹力。':'v 与 B 平行或反平行，sinθ=0。');
  }
  const msg=d.v===0?'v=0：静止电荷不受洛伦兹力':!d.hasForce?'v∥B：洛伦兹力为 0，粒子沿直线运动':'F 始终垂直 v：只改变方向，不改变速率';
  s+=txt(227,369,msg,'th','middle','磁场力不做功；这里忽略重力、电场力和碰撞。');
  return s;
 }
 function drawPanel(x,y,w,h,title,axis1,axis2,d,plane){
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(x+w/2,y+14,title,'ts','middle','把三维矢量投影到这个平面上；垂直该平面的分量用符号或文字说明。');
  const cx=x+w/2,cy=y+h/2+8,sc=42;
  s+=line(x+18,cy,x+w-18,cy,GRAY,1.1,false,'水平轴。')+line(cx,y+28,cx,y+h-12,GRAY,1.1,false,'竖直轴。');
  s+=txt(x+w-22,cy-10,axis1,'tiny','middle','水平轴。')+txt(cx+17,y+35,axis2,'tiny','middle','竖直轴向上为正。');
  const comp=(vec)=>{
   if(plane==='xz')return{x:vec.x,z:vec.z,perp:vec.y,perpName:'y'};
   return{x:vec.y,z:vec.z,perp:vec.x,perpName:'x'};
  };
  const drawVec=(vec,color,label,tip,ox,oy)=>{
   const c=comp(vec),mag=Math.hypot(c.x,c.z);
   if(mag>1e-9){
    const horizontal=Math.abs(c.x)>=Math.abs(c.z);
    const lx=horizontal?(c.x>0?9:-9):9;
    const ly=horizontal?-7:(c.z<0?13:-8);
    return arrow(cx+ox,cy+oy,cx+ox+sc*c.x/mag,cy+oy-sc*c.z/mag,color,label,tip,2.8,lx,ly);
   }
   if(Math.abs(c.perp)>1e-9){
    const lane=label==='v'?[x+34,y+38,22]:label==='B'?[x+34,y+h-30,-17]:[x+w-34,y+h-30,-17];
    const shownPerp=plane==='xz'?-c.perp:c.perp;
    const ptip=tip+' ⊙表示垂直该平面向外，⊗表示垂直该平面向内。';
    return zSymbol(lane[0],lane[1],shownPerp,color,'',8,ptip)+txt(lane[0],lane[1]+lane[2],label+' ⟂','tiny','middle',ptip);
   }
   return txt(cx+ox,cy+oy,label+' 0','tiny','middle',tip);
  };
  s+=drawVec(d.v>0?d.vv:{x:0,y:0,z:0},V,'v','速度在此视图中的投影；v=0 时没有速度矢量。',-20,-8);
  s+=drawVec(d.bb,B,'B','磁场方向单位矢量在此视图中的投影。',20,10);
  if(d.hasForce)s+=drawVec(d.d,F,'F','洛伦兹力方向在此视图中的投影。',0,22);
  else s+=txt(cx,cy+31,'F=0','tiny','middle',d.v===0?'静止电荷不受力。':'v与B平行或反平行。');
  return s;
 }
 function update(){
  const d=data();
  let s=drawMain(d);
  s+=drawPanel(448,52,214,145,'从 −y 方向看：x–z 平面','x','z',d,'xz');
  s+=drawPanel(448,224,214,145,'从 +x 方向看：y–z 平面','y','z',d,'yz');
  s+=txt(555,211,'同一颜色在三个图中表示同一个矢量','tiny','middle','正视图与两个定向投影视图合起来判断三维方向。');
  s+=txt(555,389,d.hasForce?'左手：磁感线进掌心，四指正电荷运动方向':d.v===0?'v=0：静止电荷不受洛伦兹力':'夹角 θ=0° 或 180° 时 sinθ=0','ts','middle','负电荷在最后反向。');
  if(d.hasForce)s+=txt(555,409,'拇指是 F；负电荷最后反向','tiny','middle','方向判断分两步，避免把负电荷判反。');
  scene.innerHTML=s;
  $('lfOQ').textContent=val('lfQ').toFixed(1)+' μC';
  $('lfOV').textContent=Math.round(val('lfV'))+' m/s';
  $('lfOA').textContent=Math.round(d.deg)+'°';
  $('lfOB').textContent=val('lfB').toFixed(2)+' T';
  const thdeg=d.theta*180/Math.PI;
  const signedQ=(qsign>0?'+':'−')+val('lfQ').toFixed(1)+' μC';
  readout.innerHTML=metric('电荷 q',signedQ)+metric('v 与 B 夹角 θ',d.v===0?'无定义':xf(thdeg)+'°')+metric('sinθ',d.v===0?'无定义':xf(d.sinT??Math.sin(d.theta)))+metric('洛伦兹力大小',sci(d.fm,'N'))+metric('洛伦兹力方向',d.v===0?'静止，不受力':dirName(d.d))+metric('磁场力做功',d.hasForce?'始终为 0':'不受力');
 }
 document.querySelectorAll('[data-lfqsign]').forEach(b=>b.onclick=()=>{qsign=+b.dataset.lfqsign;document.querySelectorAll('[data-lfqsign]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-lfbdir]').forEach(b=>b.onclick=()=>{bdir=b.dataset.lfbdir;document.querySelectorAll('[data-lfbdir]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',update));
 update();
}
