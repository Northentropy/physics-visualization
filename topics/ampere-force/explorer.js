/* 安培力实验台：直导线受力探究 + 磁电式电流表原理。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 let mode='wire',cdir=1,bdir=1,mdir=1;
 const B='#0891b2',I='#d97706',F='#059669',GRAY='#64748b',PURPLE='#7c3aed',RED='#dc2626',BLUE='#2563eb',DARK='#92400e';
 const val=id=>+($(id)?.value||0);
 /* 至少保留 2 位有效数字：0.20 N 不能显示成 0.2 N。 */
 const xf2=v=>{if(!Number.isFinite(v))return'—';if(v===0)return'0';let s=xf(v);const d=s.replace(/[^0-9]/g,'').replace(/^0+/,'');if(d.length<2)s=v.toPrecision(2);return s};
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const line=(x1,y1,x2,y2,color,width=2,dash=false,tip='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 function pillText(x,y,s,tip=''){
  const w=Math.max(58,s.length*12+16);
  return `<g${tip?` data-tip="${esc(tip)}"`:''}><rect x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="13" fill="var(--surface)" stroke="var(--border-strong)"/>${txt(x,y,s,'ts')}</g>`;
 }
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${dash?'':afHead(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function polyline(pts,color,width=2,dash=false,tip='',op=1){
  return `<polyline points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function arcPts(cx,cy,r,a0,a1,n=28){
  const pts=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy-r*Math.sin(a)])}return pts;
 }
 function sym(x,y,kind,r,color,label='',tip='',ly){
  const inner=kind==='out'?`<circle cx="${x}" cy="${y}" r="${r*.25}" fill="${color}"/>`:kind==='in'?`<path d="M${x-r*.45} ${y-r*.45} L${x+r*.45} ${y+r*.45} M${x+r*.45} ${y-r*.45} L${x-r*.45} ${y+r*.45}" stroke="${color}" stroke-width="${Math.max(2.2,r*.16)}" stroke-linecap="round"/>`:`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${r*1.15}" font-weight="700" fill="${color}">0</text>`;
  return `<g${tip?` data-tip="${esc(tip)}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface)" stroke="${color}" stroke-width="2.4"/>${inner}</g>${label?txt(x,y+(ly??r+17),label,'ts','middle',tip):''}`;
 }
 function wireSvg(cx,cy,len,deg,current,tip=''){
  const a=deg*Math.PI/180,ux=Math.cos(a),uy=-Math.sin(a),half=len/2;
  const x1=cx-half*ux,y1=cy-half*uy,x2=cx+half*ux,y2=cy+half*uy;
  let cur='';
  if(current){
   const al=Math.min(54,half*.58),ex=cx+current*al*ux,ey=cy+current*al*uy,bx=ex-13*current*ux,by=ey-13*current*uy;
   cur=`<line x1="${cx-current*al*.38*ux}" y1="${cy-current*al*.38*uy}" x2="${bx}" y2="${by}" stroke="#fff7ed" stroke-width="3.2" stroke-linecap="round"/>${afHead(ex,ey,Math.atan2(current*uy,current*ux),'#fff7ed',7)}`;
  }
  return `<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DARK}" stroke-width="15" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${I}" stroke-width="10" stroke-linecap="round"/>${cur}</g>`;
 }
 function forceInputs(){
  const theta=val('afT'),ii=val('afI'),bb=val('afB'),ll=val('afL');
  const alpha=theta+(cdir<0?180:0),beta=bdir>0?0:180;
  const z=Math.sin((beta-alpha)*Math.PI/180);
  const ff=ii*ll*bb*Math.sin(theta*Math.PI/180);
  const active=ii>0&&ff>1e-12;
  return{theta,ii,bb,ll,alpha,beta,z,ff,active,dir:z>1e-9?'out':z<-1e-9?'in':'zero'};
 }
 function drawFieldLines(bb){
  let s='';
  const spacing=Math.max(25,78-25*bb),count=Math.floor(270/spacing)+1;
  const y0=215-(count-1)*spacing/2;
  for(let k=0;k<count;k++){
   const y=y0+k*spacing,x1=62,x2=430,bx=bdir>0?x2:x1,ax=bdir>0?x1:x2;
   const tip='匀强磁场。线越密表示 B 越大；当前方向为'+(bdir>0?'向右。':'向左。');
   s+=arrow(ax,y,bx,y,B,'',tip,2.2,0,0);
  }
  return`<g opacity=".55">${s}</g>`;
 }
 function drawDecompose(theta){
  /* 与主图同一手性：B 水平向右，I 相对 B 逆时针转 θ（即主图的刚性缩小），再把 B 沿 I 方向和垂直方向分解。 */
  const cx=518,cy=356,L=38,a=theta*Math.PI/180;
  const ux=Math.cos(a),uy=-Math.sin(a);
  const ix=cx+L*ux,iy=cy+L*uy,bx=cx+L,by=cy;
  const plen=L*Math.cos(a),px=cx+plen*ux,py=cy+plen*uy;
  let s=`<rect x="452" y="262" width="196" height="132" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(550,280,'B 相对 I 的分解','th','middle','定向与左侧主图一致：平行分量不产生安培力，垂直分量产生安培力。');
  s+=line(cx,cy,px,py,B,1.8,true,'B// = Bcosθ：B 平行于电流的分量。');
  s+=line(px,py,bx,by,B,2.2,true,'B⊥ = Bsinθ：B 垂直于电流的分量，产生安培力。');
  s+=arrow(cx,cy,ix,iy,I,'I','',2.6,2,-10);
  s+=arrow(cx,cy,bx,by,B,'B','',2.6,5,9);
  if(theta>0){
   s+=polyline(arcPts(cx,cy,20,0,theta,20),GRAY,1.7,false,'θ 是 I 与 B 的夹角。');
   const aa=(theta/2)*Math.PI/180;
   s+=txt(cx+26*Math.cos(aa),cy-26*Math.sin(aa),'θ','tiny');
  }
  s+=txt(550,384,'F = I·l·B·sinθ','tm','middle','这是一般情形的大小公式。');
  return s;
 }
 function drawWireMode(){
  const d=forceInputs();
  const cx=300,cy=215;
  let s='';
  s+=txt(340,24,'I—B 平面展开图：安培力垂直纸面','th','middle','电流和磁场画在纸面内；安培力用⊙/⊗表示垂直纸面方向。');
  s+=drawFieldLines(d.bb);
  s+=txt(78,58,bdir>0?'B 正向：向右':'B 反向：向左','tm','start','磁场方向按钮只反转方向，不改变大小。');
  const visualLen=140+260*(d.ll-.05)/.45;
  if(d.theta>0){
   s+=polyline(arcPts(cx,cy,67,0,d.theta,Math.max(8,Math.round(d.theta/4))),GRAY,2,false,'θ 是正向电流方向与正向磁场方向的夹角。');
   const aa=(d.theta/2)*Math.PI/180;
   s+=txt(cx+82*Math.cos(aa),cy-82*Math.sin(aa),'θ='+xf(d.theta)+'°','tm','middle','夹角 θ。');
  }else{
   s+=txt(cx+92,cy-18,'θ=0°：平行','tm','middle','电流与磁场同向平行。');
  }
  s+=wireSvg(cx,cy,visualLen,d.theta,cdir,'橙色导线。白色箭头表示电流方向；图中导线长度仅作相对示意，不按真实比例。');
  const na=(d.theta+90)*Math.PI/180,nx=Math.cos(na),ny=-Math.sin(na);
  s+=pillText(cx+58*nx,cy+58*ny,'l = '+xf(d.ll)+' m','l 只取处在磁场中的直导线长度。');
  if(d.active){
   const rr=19+13*Math.sqrt(Math.min(1,d.ff/5));
   const kind=d.dir==='out'?'out':'in';
   const word=d.dir==='out'?'⊙ F 向外':'⊗ F 向里';
   s+=sym(cx,cy,kind,rr,F,'','安培力作用在通电导线上，方向垂直纸面。');
  }else{
   const why=d.ii===0?'I=0，不受力':'I 与 B 平行，sinθ=0';
   s+=sym(cx,cy,'zero',22,GRAY,'F = 0',why,42);
  }
  s+=drawDecompose(d.theta);
  const note=d.active?(d.dir==='out'?'左手核对结果：安培力垂直纸面向外':'左手核对结果：安培力垂直纸面向里'):'合力为零：没有沿任何方向的安培力';
  s+=txt(265,392,note,'th','middle','只反向电流或只反向磁场时，这个方向会反转；两者都反向时恢复。');
  scene.innerHTML=s;
  $('afOI').textContent=xf(d.ii)+' A';
  $('afOB').textContent=d.bb.toFixed(2)+' T';
  $('afOL').textContent=d.ll.toFixed(2)+' m';
  $('afOT').textContent=xf(d.theta)+'°';
  const dirText=!d.active?'无（F=0）':d.dir==='out'?'垂直纸面向外 ⊙':'垂直纸面向里 ⊗';
  readout.innerHTML=metric('安培力 F',xf2(d.ff)+' N')+metric('sinθ',xf(Math.sin(d.theta*Math.PI/180)))+metric('方向',dirText)+metric('计算式',`F=${xf(d.ii)}×${xf(d.ll)}×${xf(d.bb)}×sin${xf(d.theta)}°`);
 }
 function radialSvg(cx,cy,r1,r2,count){
  let s='';
  for(let k=0;k<count;k++){
   const a=2*Math.PI*k/count,ux=Math.cos(a),uy=-Math.sin(a),out=ux>=0;
   const xA=cx+(out?r1:r2)*ux,yA=cy+(out?r1:r2)*uy,xB=cx+(out?r2:r1)*ux,yB=cy+(out?r2:r1)*uy;
   s+=arrow(xA,yA,xB,yB,B,'','辐向磁场沿半径方向；左右两侧总体由 N 指向 S。',1.9,0,0);
  }
  return s;
 }
 function springSvg(cx,cy,r){
  const pts=[];for(let i=0;i<=110;i++){const f=i/110,a=f*4.6*Math.PI*2,rr=r*f;pts.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)])}
  return polyline(pts,PURPLE,2.6,false,'螺旋弹簧变形后反抗线圈转动。');
 }
 function drawMeterMode(){
  const mi=val('afMI'),sign=mdir,maxAngle=55,def=sign*maxAngle*mi/5;
  const cx=255,cy=220,dx=535,dy=225,R=104;
  let s='';
  s+=txt(340,24,'磁电式电流表：辐向磁场 + 线圈 + 螺旋弹簧','th','middle','结构为展开示意；偏转角为线性近似放大显示。');
  s+=txt(340,44,'展开示意：⊙/⊗ 是与转轴平行的两边的电流截面；线圈、轴、指针是同一转动整体，角位移相同','tiny','middle','线圈外形为展开示意，力箭头长度只随电流作相对比较。');
  s+=`<rect x="80" y="95" width="54" height="250" rx="22" fill="${RED}" stroke="var(--border-strong)"/>${txt(107,220,'N','th','middle','左侧磁极。')}`;
  s+=`<rect x="376" y="95" width="54" height="250" rx="22" fill="${BLUE}" stroke="var(--border-strong)"/>${txt(403,220,'S','th','middle','右侧磁极。')}`;
  s+=radialSvg(cx,cy,45,105,12);
  s+=`<circle cx="${cx}" cy="${cy}" r="38" fill="#94a3b8" stroke="var(--border-strong)" stroke-width="1.4" data-tip="软铁圆柱。"/>`;
  /* 线圈、轴、指针同角转动：都用完整 def。 */
  s+=`<g transform="rotate(${def} ${cx} ${cy})" data-tip="通电线圈。辐向磁场使线圈平面始终与磁感线平行。"><rect x="${cx-82}" y="${cy-61}" width="164" height="122" rx="12" fill="none" stroke="${I}" stroke-width="7"/><rect x="${cx-82}" y="${cy-61}" width="164" height="122" rx="12" fill="none" stroke="#fff7ed" stroke-width="2" opacity=".75"/></g>`;
  const outL=sign>0,rot=def*Math.PI/180,rc=Math.cos(rot),rs=Math.sin(rot);
  const lx=cx-82*rc,ly=cy-82*rs,rx=cx+82*rc,ry=cy+82*rs;
  if(mi>0){
   /* 辐向磁场中安培力始终沿切线方向：力箭头随线圈同步旋转，长度随电流作相对比较。 */
   const flen=64*mi/5,flxv=sign*Math.sin(rot),flyv=sign*-Math.cos(rot);
   s+=arrow(lx,ly,lx+flxv*flen,ly+flyv*flen,F,'','左边受力：沿切线方向，长度只作相对比较。',3.1);
   s+=arrow(rx,ry,rx-flxv*flen,ry-flyv*flen,F,'','右边受力：沿切线方向，长度只作相对比较。',3.1);
   const a0=sign>0?118:62,a1=sign>0?32:148;
   const arc=arcPts(cx,cy,120,a0,a1,24);
   s+=polyline(arc,PURPLE,3,false,'两个方向相反的安培力形成力矩。');
   const p=arc[arc.length-1],q=arc[arc.length-2];
   s+=afHead(p[0],p[1],Math.atan2(p[1]-q[1],p[0]-q[0]),PURPLE,7);
  }
  /* 电流符号画在力箭头之后：箭头尾部锚定在导线中心，符号盖住尾部形成从导线出发的效果。 */
  s+=sym(lx,ly,outL?'out':'in',13,I,outL?'左 ⊙':'左 ⊗','线圈左边电流方向。',30);
  s+=sym(rx,ry,outL?'in':'out',13,I,outL?'右 ⊗':'右 ⊙','线圈右边电流方向。',30);
  s+=springSvg(cx,cy,28);
  s+=`<rect x="${cx-21}" y="${cy-9}" width="42" height="18" rx="7" fill="#94a3b8" opacity=".94"/>${txt(cx,cy,'软铁','ts')}`;
  s+=txt(cx,360,'辐向磁场：线圈平面始终与磁感线平行','ts','middle','这使力矩臂不随偏转角改变，便于获得均匀刻度。');

  s+=`<rect x="452" y="94" width="174" height="260" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(dx,115,'指针刻度（示意）','th');
  const arc=arcPts(dx,dy,R,145,35,42);
  s+=polyline(arc,GRAY,2.4,false,'刻度弧。');
  for(let k=-5;k<=5;k++){
   const ang=(90-k*11)*Math.PI/180,x1=dx+(R-11)*Math.cos(ang),y1=dy-(R-11)*Math.sin(ang),x2=dx+R*Math.cos(ang),y2=dy-R*Math.sin(ang);
   s+=line(x1,y1,x2,y2,GRAY,k%5===0?2.5:1.5,false,'刻度线。');
  }
  const zeroA=90*Math.PI/180,zx=dx+(R+15)*Math.cos(zeroA),zy=dy-(R+15)*Math.sin(zeroA);
  s+=txt(zx,zy-4,'0','tiny');
  const pa=(90-def)*Math.PI/180,px=dx+(R-18)*Math.cos(pa),py=dy-(R-18)*Math.sin(pa);
  s+=arrow(dx,dy,px,py,PURPLE,'','指针随线圈偏转。',3.6);
  s+=`<circle cx="${dx}" cy="${dy}" r="5" fill="${PURPLE}"/>`;
  s+=txt(dx,338,(mi===0?'电流为 0：指针回零':'偏转角 ≈ '+xf(Math.abs(def))+'°'+(def>0?'（向右）':def<0?'（向左）':'')),'tm');
  s+=txt(340,402,mi===0?'螺旋弹簧把线圈带回零位':'安培力矩与弹簧恢复力矩平衡时，指针停在新位置','th','middle','电流越大，弹簧形变越大，平衡偏转角越大；电流反向后偏转方向反向。');
  scene.innerHTML=s;
  $('afOMI').textContent=xf(mi)+' mA';
  readout.innerHTML=metric('表头电流',xf(mi)+' mA')+metric('偏转角',xf(Math.abs(def))+'° '+(def>0?'向右':def<0?'向左':'居中'))+metric('弹簧状态',mi===0?'未形变，回到零位':'形变随电流增大')+metric('方向判断',mi===0?'无偏转':sign>0?'正向接入，顺时针偏转':'反向接入，逆时针偏转');
 }
 function update(){
  $('wireControls').hidden=mode!=='wire';
  $('meterControls').hidden=mode!=='meter';
  if(mode==='wire')drawWireMode();else drawMeterMode();
 }
 document.querySelectorAll('[data-afmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.afmode;document.querySelectorAll('[data-afmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-afcdir]').forEach(b=>b.onclick=()=>{cdir=+b.dataset.afcdir;document.querySelectorAll('[data-afcdir]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-afbd]').forEach(b=>b.onclick=()=>{bdir=+b.dataset.afbd;document.querySelectorAll('[data-afbd]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-afmdir]').forEach(b=>b.onclick=()=>{mdir=+b.dataset.afmdir;document.querySelectorAll('[data-afmdir]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',update));
 const zero=$('afMeterZero');if(zero)zero.onclick=()=>{$('afMI').value=0;update()};
 window.afForceData=forceInputs;
 window.afMeterData=()=>({mi:val('afMI'),dir:mdir,def:mdir*55*val('afMI')/5});
 update();
}
