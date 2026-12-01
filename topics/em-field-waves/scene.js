/* 电磁场与电磁波 · 分步导览。重点：麦克斯韦两条假设、变化层次、传播机理、赫兹验证。 */
const MF_RED='#dc2626',MF_BLUE='#2563eb',MF_GREEN='#059669',MF_PUR='#7c3aed',MF_ORANGE='#ea580c',MF_GRAY='#64748b',MF_CYAN='#0891b2',MF_DARK='#334155',MF_YELLOW='#facc15';
function mfHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function mfArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-Math.min(11,len*.45)*ux,by=y2-Math.min(11,len*.45)*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${mfHead(x2,y2,Math.atan2(dy,dx),color,7.5)}`;
}
registerType('mfArrow',(it,T,o,tp)=>{
 return `<g${o}${tp}>${mfArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3.1,it.dash)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`;
});
registerType('mfCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('mfLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||MF_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 for(const p of it.lines)for(const f of it.arrowFracs||[]){
  if(p.length<2)continue;
  const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
  const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
  s+=mfHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color||MF_GRAY,it.headSize||6);
 }
 return s+'</g>';
});
registerType('mfTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||34;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+22+i*rh;if(i)s+=`<line x1="${x}" y1="${yy-rh/2}" x2="${x+it.w}" y2="${yy-rh/2}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){s+=T(cx+cw[j]/2,yy,r[j],i===0?'th':(j===0?'tm':'ts'));cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
function mfProj(cx,cy,p){return[cx+p[0]+p[2]*.62,cy-p[1]+p[2]*.36]}
registerType('mfRing3D',(it,T,o,tp)=>{
 const cx=it.x,cy=it.y,sgn=it.clockwise?1:-1;
 let s=`<g${o}${tp}>`;
 for(const r of it.radii){
  const nseg=64,pts=[];
  for(let i=0;i<=nseg;i++){const a=2*Math.PI*i/nseg;pts.push(mfProj(cx,cy,[r*Math.cos(a),0,r*Math.sin(a)]))}
  s+=`<path d="M${pts.map(p=>p.map(q=>q.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.6}" stroke-linecap="round" opacity="${it.op??.86}"${it.dash?' stroke-dasharray="7 5"':''}/>`;
  const na=it.arrows===true?(it.nArrows??3):0;
  for(let k=0;k<na;k++){
   const a=(it.phase||0)+k*2*Math.PI/na+.35;
   const p=mfProj(cx,cy,[r*Math.cos(a),0,r*Math.sin(a)]);
   const tx=sgn*(-Math.sin(a)+Math.cos(a)*.62),ty=sgn*Math.cos(a)*.36;
   s+=mfHead(p[0],p[1],Math.atan2(ty,tx),it.color,it.headSize||6.3);
  }
 }
 return s+'</g>';
});
registerType('mfCapacitor',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||210;
 let s=`<g${o}${tp}>`;
 s+=`<line x1="${x-w/2}" y1="${y-48}" x2="${x+w/2}" y2="${y-48}" stroke="${MF_PUR}" stroke-width="5" stroke-linecap="round"/><line x1="${x-w/2}" y1="${y+48}" x2="${x+w/2}" y2="${y+48}" stroke="${MF_PUR}" stroke-width="5" stroke-linecap="round"/>`;
 s+=T(x-w/2-12,y-48,'极板','tiny','end')+T(x-w/2-12,y+48,'极板','tiny','end');
 const n=it.nArrows??3;
 for(let k=0;k<n;k++){
  const xx=x-w/2+48+k*(w-96)/Math.max(1,n-1);
  const dir=it.reverse?1:-1;
  s+=mfArrowSvg(xx,y+dir*36,xx,y-dir*36,MF_RED,3.2);
 }
 s+=T(x+w/2+12,y,'极板间 E 随时间变化','ts','start');
 if(it.charge)s+=T(x-w/2+20,y-66,it.charge,'th','start');
 return s+'</g>';
});
registerType('mfChain',(it,T,o,tp)=>{
 const x0=it.x,y=it.y,spacing=it.spacing||105,n=5,p=it.progress??1;
 const labels=['变 E₀','生 B₁','生 E₁','生 B₂','生 E₂'],colors=[MF_RED,MF_BLUE,MF_RED,MF_BLUE,MF_RED];
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x0-150}" y="${y-57}" width="86" height="114" rx="12" fill="var(--surface)" stroke="${MF_ORANGE}" stroke-width="2"/>${T(x0-107,y-28,'振源','th')}${T(x0-107,y,'周期性','tm')}${T(x0-107,y+22,'变化','tm')}`;
 for(let i=0;i<n;i++){
  const x=x0+i*spacing,gate=Math.max(0,Math.min(1,(p-i*.17)/.2)),op=.22+.78*gate;
  if(i===0||gate>.03){
   s+=`<circle cx="${x}" cy="${y}" r="${29+4*Math.sin(gate*Math.PI)}" fill="${colors[i]}" opacity="${(.1+.18*gate).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="26" fill="var(--surface1)" stroke="${colors[i]}" stroke-width="${2+1.4*gate}" opacity="${op}"/>${T(x,y,labels[i],'th')}`;
  }
  const ax=(i===0?x0-59:x0+(i-1)*spacing+29),bx=x0+i*spacing-31;
  s+=`<line x1="${ax}" y1="${y}" x2="${bx}" y2="${y}" stroke="${MF_PUR}" stroke-width="3" stroke-linecap="round" opacity="${op}"/>${gate>.15?mfHead(bx,y,0,MF_PUR,6):''}`;
 }
 const far=x0+(n-1)*spacing;
 s+=T(x0-107,y+74,'近','tm')+T(far,y+74,'远','tm')+`<line x1="${x0-82}" y1="${y+66}" x2="${far-14}" y2="${y+66}" stroke="${MF_GREEN}" stroke-width="2.5" stroke-dasharray="6 5"/>${mfHead(far-10,y+66,0,MF_GREEN,6)}${T((x0+far)/2,y+94,'由近及远传播','tm')}`;
 if(it.note)s+=T(x0+210,y-76,it.note,'tiny');
 return s+'</g>';
});
registerType('mfWaveEB',(it,T,o,tp)=>{
 const cx=it.x,cy=it.y,len=it.len||470,amp=it.amp||48,lam=it.lambdaPx||188,ph=it.phase||0,n=110,x0=-len/2;
 const pt=(x,y,z)=>mfProj(cx,cy,[x,y,z]);
 const pathFor=kind=>{
  const pts=[];
  for(let i=0;i<=n;i++){const x=x0+len*i/n,v=amp*Math.sin(2*Math.PI*x/lam-ph);pts.push(kind==='E'?pt(x,v,0):pt(x,0,v))}
  return `M${pts.map(p=>p.map(q=>q.toFixed(1)).join(' ')).join(' L')}`;
 };
 let s=`<g${o}${tp}>`;
 const a=pt(x0,0,0),b=pt(x0+len,0,0);
 s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="5 5" opacity=".72"/>`;
 s+=`<path d="${pathFor('E')}" fill="none" stroke="${MF_RED}" stroke-width="3.3" stroke-linecap="round"/><path d="${pathFor('B')}" fill="none" stroke="${MF_BLUE}" stroke-width="3.3" stroke-linecap="round" opacity=".92"/>`;
 for(const f of it.vectorFracs||[]){
  const x=x0+len*f,v=amp*Math.sin(2*Math.PI*x/lam-ph);
  if(Math.abs(v)<7)continue;
  const p0=pt(x,0,0),pe=pt(x,v,0),pb=pt(x,0,v);
  s+=mfArrowSvg(p0[0],p0[1],pe[0],pe[1],MF_RED,3.8)+mfArrowSvg(p0[0],p0[1],pb[0],pb[1],MF_BLUE,3.8);
 }
 const ox=cx-len/2-48,oy=cy+70,xend=[ox+66,oy],yend=[ox,oy-55],zend=[ox+42,oy+25];
 s+=mfArrowSvg(ox,oy,xend[0],xend[1],MF_GREEN,3)+mfArrowSvg(ox,oy,yend[0],yend[1],MF_RED,3)+mfArrowSvg(ox,oy,zend[0],zend[1],MF_BLUE,3);
 s+=T(xend[0]+7,xend[1]-2,'v 传播','tiny','start')+T(yend[0]-8,yend[1]-2,'E','tiny','end')+T(zend[0]+6,zend[1]+12,'B（斜画）','tiny','start');
 if(it.labels!==false){
  const lx=it.legendX??cx+len/2-5,ly=it.legendY??cy-amp-30;
  s+=T(lx,ly,'红色：电场 E','ts','end')+T(lx,ly+21,'蓝色：磁场 B','ts','end')+T(lx,ly+42,'绿色：传播方向 v','ts','end');
 }
 if(it.showV!==false){
  const vx=cx+len/2+16,vy=it.vY??cy-85;
  s+=mfArrowSvg(cx+len/2-82,vy,vx,vy,MF_GREEN,3.8)+T(vx+8,vy-2,'v','th','start');
 }
 return s+'</g>';
});
registerType('mfHertz',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 const tx=170,ty=165,rx=500,ry=360;
 /* 感应圈与发射小球 */
 s+=`<rect x="55" y="82" width="112" height="54" rx="10" fill="var(--surface1)" stroke="${MF_GRAY}" stroke-width="2"/>${T(111,104,'感应圈','th')}${T(111,124,'高电压','tiny')}`;
 s+=`<line x1="91" y1="136" x2="91" y2="164" stroke="${MF_GRAY}" stroke-width="2.4"/><line x1="145" y1="136" x2="145" y2="164" stroke="${MF_GRAY}" stroke-width="2.4"/>`;
 s+=`<line x1="91" y1="164" x2="140" y2="164" stroke="${MF_ORANGE}" stroke-width="5" stroke-linecap="round"/><line x1="196" y1="164" x2="250" y2="164" stroke="${MF_ORANGE}" stroke-width="5" stroke-linecap="round"/>`;
 s+=`<circle cx="150" cy="164" r="10" fill="${MF_ORANGE}"/><circle cx="186" cy="164" r="10" fill="${MF_ORANGE}"/>`;
 s+=`<path d="M156 150 L177 165 L158 181" fill="none" stroke="${MF_YELLOW}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=T(168,137,'发射火花','th')+T(170,205,'发射器：迅速变化的电磁场','tm');
 for(let i=0;i<4;i++){
  const xx=278+i*45,yy=225+i*25;
  s+=`<path d="M${xx-16} ${yy} Q${xx} ${yy-22} ${xx+16} ${yy}" fill="none" stroke="${MF_CYAN}" stroke-width="2.4" opacity="${(.35+.15*i).toFixed(2)}"/>`;
 }
 s+=T(390,260,'电磁波','th')+T(390,282,'不需要导线，也不需要空气接力','tiny');
 s+=`<path d="M438 359 C438 302 564 302 564 359" fill="none" stroke="${MF_GREEN}" stroke-width="4.5" stroke-linecap="round"/>`;
 s+=`<line x1="438" y1="359" x2="482" y2="359" stroke="${MF_GREEN}" stroke-width="4" stroke-linecap="round"/><line x1="520" y1="359" x2="564" y2="359" stroke="${MF_GREEN}" stroke-width="4" stroke-linecap="round"/>`;
 s+=`<circle cx="491" cy="359" r="9" fill="${MF_GREEN}"/><circle cx="511" cy="359" r="9" fill="${MF_GREEN}"/>`;
 s+=`<path d="M493 343 L510 359 L494 375" fill="none" stroke="${MF_YELLOW}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=T(501,326,'接收火花','th')+T(500,402,'接收器：导线环中出现感应电动势','tm');
 return s+'</g>';
});
function mfWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function mfPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function mfText(x,y,s,c='ts',tip='',a='middle'){return{type:'text',x,y,s,c,tip,a}}
function mfCard(x,y,w,h,rows,tip='',extra={}){return{type:'mfCard',x,y,w,h,rows,tip,...extra}}
function mfArrow(x1,y1,x2,y2,color,label,tip='',extra={}){return{type:'mfArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function mfRing(x,y,radii,color,tip='',extra={}){return{type:'mfRing3D',x,y,radii,color,tip,...extra}}
function mfTable(x,y,w,h,cols,rows,tip='',extra={}){return{type:'mfTable',x,y,w,h,cols,rows,tip,...extra}}
function mfWave(x,y,phase=0,opts={}){return{type:'mfWaveEB',x,y,phase,len:opts.len||470,lambdaPx:opts.lambdaPx||188,amp:opts.amp||48,vectorFracs:opts.vectorFracs||[],labels:opts.labels,showV:opts.showV,legendX:opts.legendX,legendY:opts.legendY,vY:opts.vY,tip:opts.tip||'平面电磁波示意：红色 E、蓝色 B、绿色传播方向 v 两两垂直。'}}

chapter('1 · 麦克斯韦电磁场理论的两条支柱');
step(13,'电磁振荡电路的能量有一部分会以电磁波形式辐射到周围空间。必修三已经初步接触过麦克斯韦理论、电磁波的发现线索、波谱和应用；这一节不再重复应用清单，而是深入理论本身：这些电磁波是怎样产生的？为什么说电场和磁场构成了统一的电磁场？',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf1a',mfCard(155,150,230,120,['从上一节出发','LC 振荡电路','一部分能量辐射出去','辐射出去的是什么？'],'承接电磁振荡结尾。',{stroke:MF_CYAN}),.08,.3);
 mfPut(S,u,'mf1b',mfCard(525,150,230,120,['本节追问','电磁波怎样产生？','为什么不需要介质？','场是不是真实存在？'],'教材书页76“问题”。',{stroke:MF_RED}),.2,.42);
 mfPut(S,u,'mf1c',mfTable(340,355,600,170,[1.25,1.25,1.25],[['','必修三已初步接触','本节深入'],['主线','理论线索、发现史、波谱应用','麦克斯韦理论本身'],['关键问题','电磁波有哪些、怎么用','为什么存在、怎样传播']],'与 electromagnetic-waves-intro 的衔接分工。',{title:'先分清：本节不是重复必修三',rh:50}),.48,.82);
 mfPut(S,u,'mf1q',mfText(340,510,'答案从麦克斯韦对“场”的重新理解开始','th'),.84,.96);
});
step(14,'第一条支柱：变化的磁场产生电场。电磁感应中，闭合电路里的感应电流说明有电场推动自由电荷。麦克斯韦把这个观点推广到没有闭合电路的情形：只要磁场随时间变化，空间就会产生电场；这是普遍规律，跟闭合电路是否存在无关。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf2b',mfArrow(340,332,340,170,MF_BLUE,'B 随时间变化','蓝色竖直箭头表示穿过中心区域的磁场在变化。',{width:4.5,lx:16,ly:0}),.08,.28);
 mfPut(S,u,'mf2e',mfRing(340,322,[55,95],MF_RED,'红色闭合环线表示变化磁场激发的电场线；环面垂直于磁场方向。本节不判断绕向，所以不画方向箭头。'),.24,.46);
 mfPut(S,u,'mf2coil',mfRing(340,322,[73],MF_ORANGE,'橙色环表示可放入的闭合电路。电场推动自由电荷，于是出现感应电流。',{width:4.6,nArrows:2,phase:1.1}),.42,.6);
 mfPut(S,u,'mf2a',mfCard(125,145,190,104,['实验事实','变化磁场中放闭合电路','电路里出现感应电流'],'教材书页76第一段的出发点。',{stroke:MF_ORANGE}),.56,.72);
 mfPut(S,u,'mf2c',mfCard(555,145,190,104,['麦克斯韦推广','没有闭合电路','空间仍会产生电场'],'这是普遍规律，电路只是显示器。',{stroke:MF_RED}),.66,.82);
 mfPut(S,u,'mf2sum',mfCard(340,472,600,66,['核心句','变化的磁场产生电场','闭合电路不是必要条件'],'教材书页76。',{stroke:MF_RED,fill:'var(--surface)'}),.78,.94);
});
step(14,'第二条支柱更大胆：变化的电场产生磁场。静止电荷产生静电场；电荷运动后，空间各点电场会随时间变化，运动电荷又会产生磁场。麦克斯韦进一步假设：变化的电场就像运动电荷一样，也会在空间产生磁场。电容器充放电时，两极板间周期性变化的电场也能产生磁场。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf3cap',{type:'mfCapacitor',x:340,y:250,w:230,nArrows:3,tip:'平行板电容器充放电示意。极板间电场 E 随时间变化。',charge:'充放电中'},.08,.28);
 mfPut(S,u,'mf3ring',mfRing(340,250,[70,112],MF_BLUE,'蓝色闭合环线表示变化电场激发的磁场线；环面垂直于电场方向。本节不判断绕向，所以不画方向箭头。'),.3,.5);
 mfPut(S,u,'mf3a',mfCard(120,130,180,94,['类比出发','运动电荷','会在空间产生磁场'],'教材书页76第二段。',{stroke:MF_GRAY}),.52,.68);
 mfPut(S,u,'mf3b',mfCard(560,130,190,112,['大胆假设','变化的电场','也能在空间产生磁场','不限于导线中的电流'],'教材页边称这是更具创造性的假设。',{stroke:MF_BLUE}),.6,.78);
 mfPut(S,u,'mf3note',mfCard(340,466,600,78,['不是“电场变成磁场”','而是电场的变化激发磁场','导体电流和极板间变化电场都可伴随磁效应'],'避免把两种场理解成物质转化。',{stroke:MF_RED,fill:'var(--surface)'}),.78,.94);
});
step(15,'把“变化”再分一层：如果磁场、电场本身恒定，就不会因这两条规律再激发另一种场；若磁场均匀变化，即变化率恒定，激发的电场是恒定的；若磁场非均匀变化，激发的电场仍随时间变化。电场激发磁场也同理。现行教材正文只明确两条普遍规律，这张表是把“变化率”含义展开的教学化推演。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf4tab',mfTable(340,244,620,250,[1.25,1.3,1.35,1.35],[['源场的变化','产生什么','能否继续激发','结果层次'],['B 恒定','不产生新电场','否','只有原磁场'],['B 均匀变化','恒定电场 E','E 恒定，不再生 B','不能成波'],['B 非均匀变化','变化的电场 E','可继续激发 B','可能交替成波'],['E 的变化同理','产生磁场 B','看 B 是否仍变化','规律对称']],'教学化展开：均匀变化指变化率恒定，不是空间均匀。',{title:'“场本身”与“场的变化”必须分开',rh:48}),.08,.34);
 mfPut(S,u,'mf4a',mfCard(170,450,280,84,['易错一','恒定电流周围有恒定磁场','但不会因此自动发射电磁波'],'本页坑点之一。',{stroke:MF_RED}),.54,.74);
 mfPut(S,u,'mf4b',mfCard(510,450,280,84,['易错二','“均匀变化”说的是时间变化率恒定','不是说空间各点都一样'],'词义辨析。',{stroke:MF_ORANGE}),.66,.88);
 mfPut(S,u,'mf4c',mfText(340,518,'这是高中常用理想化模型的层次划分；周期性变化是成波的重要例子','th'),.82,.96);
});

chapter('2 · 电磁场：交替激发，由近及远');
step(13,'由两条支柱可以得到：变化的电场和磁场总是相互联系，形成一个不可分割的统一体——电磁场。这里不是说电场和磁场是同一种表象，也不是说一个“变成”另一个，而是说在变化情形下二者不可分割地联系在一起。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf5e',mfRing(310,250,[72],MF_RED,'红色环代表电场变化激发关系的一侧，仅为统一联系的示意。',{nArrows:2,phase:.2,width:4}),.08,.28);
 mfPut(S,u,'mf5b',mfRing(370,250,[72],MF_BLUE,'蓝色环代表磁场变化激发关系的另一侧。',{nArrows:2,phase:1.2,width:4,clockwise:true}),.2,.4);
 mfPut(S,u,'mf5link',mfCard(340,250,126,70,['不可分割','统一的','电磁场'],'教材书页77第一段。',{stroke:MF_PUR,fill:'var(--surface)'}),.38,.56);
 mfPut(S,u,'mf5a',mfCard(135,110,190,76,['变化的磁场','产生电场'],'第一支柱。',{stroke:MF_BLUE}),.54,.7);
 mfPut(S,u,'mf5c',mfCard(545,110,190,76,['变化的电场','产生磁场'],'第二支柱。',{stroke:MF_RED}),.62,.78);
 mfPut(S,u,'mf5note',mfCard(340,452,600,92,['正确图景','不是电场和磁场互相“变身”','而是它们的变化相互激发、相互联系','统一体叫做电磁场'],'概念辨析。',{stroke:MF_PUR,fill:'var(--surface)'}),.72,.94);
});
step(14,'如果在空间某区域有周期性变化的电场，它会在周围引起变化的磁场；变化的电场和磁场又会在较远空间引起新的变化电场和磁场。这样一环扣一环，变化的电场和磁场由近及远地向周围传播，形成电磁波。播放时看亮起的次序：不是整条链同时出现，而是近处先变、远处后变。',(S,u)=>{
 mfWipe(S,u);
 const p=seg(u,.08,.88);
 mfPut(S,u,'mf6chain',{type:'mfChain',x:205,y:250,spacing:105,progress:p,tip:'链条表示交替激发和由近及远的传播次序，不代表场只沿一条线存在，也不表示同一地点的时间相位。'},.05,.16);
 mfPut(S,u,'mf6a',mfCard(140,105,210,74,['起点','某区域场周期性变化','例如迅速变化的电磁场'],'教材书页77。',{stroke:MF_ORANGE}),.3,.48);
 mfPut(S,u,'mf6b',mfCard(540,105,210,74,['结果','新的变化场不断出现','由近及远传播'],'教材书页77。',{stroke:MF_GREEN}),.42,.6);
 mfPut(S,u,'mf6c',mfCard(340,448,600,84,['形成电磁波的关键','变化的 E → 变化的 B → 新的变化的 E ……','“近处先变、远处后变”就是传播'],'链条图的空间左右仅表示传播次序，不表示同一地点的时间相位。',{stroke:MF_GREEN,fill:'var(--surface)'}),.66,.94);
});
step(13,'电磁波与机械波的根本差异在传播机制。机械波靠弹性介质中相邻部分的机械作用把振动传下去；电磁波不靠介质的机械传递，而靠电和磁的相互“感应”。所以电磁波不需要任何介质，在真空中也能传播。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf7tab',mfTable(340,260,620,250,[1.15,1.45,1.45],[['','机械波','电磁波'],['传播依靠','介质中的机械传递','电和磁的相互“感应”'],['介质','需要弹性介质','不需要任何介质'],['真空','不能传播','能够传播'],['周期性量','位移等力学量','电场强度 E、磁感应强度 B']],'对比内容来自教材书页77与书页79练习。',{title:'同为“波”，机制不同',rh:47}),.08,.34);
 mfPut(S,u,'mf7vac',mfCard(160,455,250,70,['太空','几乎没有空气','电磁波仍能到达'],'例如航天通信穿过接近真空的空间。',{stroke:MF_GREEN}),.56,.76);
 mfPut(S,u,'mf7key',mfCard(520,455,270,70,['判断标准','不是说在空气中不能传','而是没有介质也能传'],'避免把“可在真空”误解成“只能在真空”。',{stroke:MF_RED}),.68,.9);
});
step(15,'灵魂画面：真空中平面电磁波的电场强度 E 与磁感应强度 B 互相垂直，而且二者都与传播方向垂直。链条图不表示同一地点的时间相位；在平面电磁波中，同一地点的 E、B 同相。红色 E 沿竖直方向振动，蓝色 B 沿垂直纸面的方向振动（图中斜画），波向右传播；E、B 同相变化，同时为零、同时达最大、同时反向。方向关系画错就是物理错误。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf8wave',mfWave(340,250,0,{len:470,lambdaPx:188,amp:50,vectorFracs:[.25,.5,.75],legendX:620,legendY:318,vY:145,tip:'平面简谐电磁波示意。蓝色斜向是垂直纸面方向的透视画法；E 向上、B 向外时，传播方向向右。'}),.06,.2);
 mfPut(S,u,'mf8a',mfCard(132,95,190,64,['E ⟂ v','电场垂直传播方向'],'教材书页77。',{stroke:MF_RED}),.32,.48);
 mfPut(S,u,'mf8b',mfCard(548,95,190,64,['B ⟂ v','磁场垂直传播方向'],'教材书页77。',{stroke:MF_BLUE}),.44,.6);
 mfPut(S,u,'mf8c',mfCard(340,443,600,88,['E ⟂ B，三者两两垂直','E、B 同相：同时最大、同时为零、同时反向','蓝色斜向不是纸面内的倾斜方向，而是垂直纸面的三维方向'],'方向关系是本节灵魂画面。',{stroke:MF_PUR,fill:'var(--surface)'}),.62,.92);
 mfPut(S,u,'mf8note',mfText(340,518,'只画一条波浪线会丢掉电磁波的矢量结构','th'),.86,.98);
});

chapter('3 · 光速预言、赫兹证实与场的物质性');
step(13,'麦克斯韦从理论上预见，电磁波在真空中的传播速度等于光速 c，并由此预言光本身就是按电磁波规律传播的一种电磁振动。这在当时是惊人的统一：电学、磁学和光学被放进同一个理论框架。',(S,u)=>{
 mfWipe(S,u);
 const ph=2*Math.PI*seg(u,.12,.76);
 mfPut(S,u,'mf9wave',mfWave(340,222,ph,{len:450,lambdaPx:180,amp:39,vectorFracs:[],legendX:622,legendY:304,vY:280,showV:true,tip:'波形整体向右移动。这里是传播速度的理论预言，不涉及介质粒子的迁移。'}),.08,.26);
 mfPut(S,u,'mf9c',mfCard(150,105,210,78,['理论计算','电磁波在真空中的速度','等于光速 c'],'教材书页77。',{stroke:MF_GREEN}),.34,.52);
 mfPut(S,u,'mf9light',mfCard(530,105,210,78,['大胆推论','光也是电磁波','电磁学与光学统一'],'麦克斯韦预言。',{stroke:MF_ORANGE}),.46,.64);
 mfPut(S,u,'mf9quote',mfCard(340,438,600,86,['教材引用麦克斯韦的话','“光本身是……按电磁波规律传播的一种电磁振动。”','理论预言还需要实验证实'],'教材书页77。',{stroke:MF_PUR,fill:'var(--surface)'}),.68,.94);
});
step(14,'1886年，赫兹做放电实验时，发现附近未闭合的线圈也出现了电火花。他制成的仪器中，一对抛光金属小球接在高压感应圈两端，小球间有很小空气间隙；通电时两球间出现火花放电。另一部分仪器是弯成环状的导线，两端也有两个小球和小间隙。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf10hz',{type:'mfHertz',tip:'教材图4.2-4简化：上方为感应圈和发射小球，下方为接收导线环。'},.06,.22);
 mfPut(S,u,'mf10a',mfCard(120,456,200,72,['发射侧','火花放电','产生迅速变化的电磁场'],'教材书页77～78。',{stroke:MF_ORANGE,fill:'var(--surface)'}),.56,.74);
 mfPut(S,u,'mf10b',mfCard(545,456,220,72,['接收侧','导线环未接电源','小球间隙也跳过火花'],'赫兹看到的令人振奋的现象。',{stroke:MF_GREEN,fill:'var(--surface)'}),.68,.9);
 mfPut(S,u,'mf10note',mfText(340,516,'接收环和发射装置之间没有导线连接——这正是关键','th'),.82,.98);
});
step(14,'赫兹实验的逻辑是：发射火花使周围空间出现迅速变化的电磁场，这种变化的电磁场以电磁波形式传播；到达导线环后，在环中激发感应电动势，使小球间隙也产生火花。后来赫兹还观察到电磁波的反射、折射、干涉、偏振和衍射，并测得其真空速度等于光速，从而证实麦克斯韦电磁场理论。',(S,u)=>{
 mfWipe(S,u);
 const xs=[110,270,430,590],rows=[['① 发射火花','迅速变化的','电磁场'],['② 传播','以电磁波形式','到达远处'],['③ 接收','导线环中激发','感应电动势'],['④ 证据','间隙出现','火花']];
 xs.forEach((x,i)=>{
  mfPut(S,u,'mf11n'+i,mfCard(x,190,126,104,rows[i],'赫兹实验证据链。',{stroke:[MF_ORANGE,MF_CYAN,MF_GREEN,MF_RED][i]}),.08+i*.08,.28+i*.08);
  if(i<3)mfPut(S,u,'mf11ar'+i,mfArrow(x+66,190,xs[i+1]-70,190,MF_PUR,'','因果顺序。',{width:3}),.2+i*.08,.34+i*.08);
 });
 mfPut(S,u,'mf11wave',{type:'mfChain',x:180,y:356,spacing:88,progress:seg(u,.34,.82),note:'传播链只是因果次序示意',tip:'变化的电磁场由近及远传播。'},.3,.5);
 mfPut(S,u,'mf11proof',mfCard(340,478,600,70,['更强证据','反射、折射、干涉、偏振、衍射都能观察到','测得速度等于光速 c → 理论被实验证实','后人把频率单位定为赫兹'],'教材书页78。',{stroke:MF_GREEN,fill:'var(--surface)'}),.66,.94);
});
step(13,'电磁场理论还改变了“什么是物质”的理解。电磁场的转换就是电场能量和磁场能量的转换；电磁波的发射过程就是辐射能量的过程，传播过程就是能量传播的过程。能量是电磁场物质性最有说服力的证据之一。人们由此认识到：物质存在两种形式，一种是由原子和分子构成的实物，另一种是以电磁场为代表的场。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf12a',mfCard(170,165,280,108,['发射','电磁场能量转换','能量辐射出去','不是只传“信息符号”'],'教材书页78。',{stroke:MF_ORANGE}),.08,.3);
 mfPut(S,u,'mf12arr',mfArrow(300,165,380,165,MF_GREEN,'能量','电磁波的传播过程就是能量传播过程。',{width:4,lx:8,ly:-12}),.28,.46);
 mfPut(S,u,'mf12b',mfCard(510,165,280,108,['传播/接收','能量随电磁波传播','接收端可获得能量','说明场有真实物理效应'],'教材书页78。',{stroke:MF_GREEN}),.38,.58);
 mfPut(S,u,'mf12tab',mfTable(340,365,600,150,[1.2,1.7],[['物质形式','例子'],['实物','由原子和分子构成'],['场','以电磁场为代表']],'教材书页78的表述范围。',{title:'物质存在的两种形式',rh:46}),.58,.82);
 mfPut(S,u,'mf12note',mfText(340,506,'“场像光一样真实”不是比喻，而是有能量和可检验效应的物理陈述','th'),.84,.98);
});
step(14,'收束本节：麦克斯韦两条支柱是变化的磁场产生电场、变化的电场产生磁场；变化的电场和磁场构成统一电磁场，周期性变化时交替激发、由近及远形成电磁波。电磁波不需要介质，真空中速度等于光速；E、B、传播方向三者两两垂直。赫兹火花实验和后续实验证实了理论。接下来去实验台，亲手比较恒定、均匀变化、周期性变化的后果，并检查三维方向关系。',(S,u)=>{
 mfWipe(S,u);
 mfPut(S,u,'mf13a',mfCard(170,132,280,112,['两条支柱','变化的磁场 → 电场','变化的电场 → 磁场','“变化”二字不能丢'],'核心理论。',{stroke:MF_RED}),.08,.28);
 mfPut(S,u,'mf13b',mfCard(510,132,280,112,['传播机制','变化的 E、B 交替产生','由近及远形成电磁波','不需要任何介质'],'核心机理。',{stroke:MF_GREEN}),.18,.38);
 mfPut(S,u,'mf13c',mfCard(170,310,280,112,['方向与速度','E、B、v 两两垂直','真空中速度等于光速 c','光也是电磁波'],'理论预言。',{stroke:MF_PUR}),.42,.62);
 mfPut(S,u,'mf13d',mfCard(510,310,280,112,['实验与物质性','赫兹火花实验证实','电磁波传播能量','场是物质存在形式之一'],'证据链。',{stroke:MF_ORANGE}),.52,.72);
 mfPut(S,u,'mf13go',mfCard(340,486,600,70,['去实验台重点核对','恒定场不成波；均匀变化的链条会停下','周期性变化才能持续交替激发','E/B/v 方向关系不能画错'],'任务卡会按顺序引导。',{stroke:MF_BLUE,fill:'var(--surface)'}),.74,.96);
});
