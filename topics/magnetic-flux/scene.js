/* 磁感应强度 磁通量 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function fxHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('fxArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.noHead?'':fxHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('fxLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1)));
   const k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=fxHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('fxCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('fxField',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 for(let i=0;i<it.n;i++){
  const x=it.x+(i-(it.n-1)/2)*(it.gap||54);
  const ux=it.dx??0,uy=it.dy??-1;
  const x2=x+ux*(it.len||190),y2=it.y+uy*(it.len||190);
  s+=`<line x1="${x}" y1="${it.y}" x2="${x2-10*ux}" y2="${y2-10*uy}" stroke="${it.color}" stroke-width="${it.width||2.6}" stroke-linecap="round" opacity="${it.lineOp??.82}"/>${fxHead(x2,y2,Math.atan2(y2-it.y,x2-x),it.color,7)}`;
 }
 return s+'</g>';
});
function fxProj(cx,cy,sc,p){return[cx+sc*(p[0]+p[2]*.55),cy-sc*(p[1]+p[2]*.28)]}
function fxCoilGeom(cx,cy,sc,a,b,thetaDeg){
 const rad=thetaDeg*Math.PI/180,vv=[0,Math.cos(rad),Math.sin(rad)];
 const corner=(sx,sy)=>[sx*a,sy*b*vv[1],sy*b*vv[2]];
 const pts=[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)].map(p=>fxProj(cx,cy,sc,p));
 const pz=Math.sin(rad)*b;
 const pp=[[-a,-.75,-pz],[a,-.75,-pz],[a,-.75,pz],[-a,-.75,pz]].map(p=>fxProj(cx,cy,sc,p));
 const n0=fxProj(cx,cy,sc,[0,0,0]),n1=fxProj(cx,cy,sc,[0,.95*Math.sin(rad),-.95*Math.cos(rad)]);
 return{pts,pp,n0,n1,rad};
}
registerType('fxCoil3D',(it,T,o,tp)=>{
 const g=fxCoilGeom(it.x,it.y,it.scale||95,it.a||.72,it.b||.45,it.theta??90);
 const poly=(pts,fill,stroke,width,op)=>`<polygon points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${op}" stroke-linejoin="round"/>`;
 let s=`<g${o}${tp}>`;
 const edge=(it.theta??90)<1;
 if(it.showProj!==false){
  if(edge)s+=`<line x1="${g.pp[0][0]}" y1="${g.pp[0][1]}" x2="${g.pp[1][0]}" y2="${g.pp[1][1]}" stroke="#059669" stroke-width="3" stroke-linecap="round" opacity=".88"/>`;
  else{
   s+=poly(g.pp,'#059669','#059669',2,.2);
   for(let i=0;i<4;i++)s+=`<line x1="${g.pts[i][0]}" y1="${g.pts[i][1]}" x2="${g.pp[i][0]}" y2="${g.pp[i][1]}" stroke="#059669" stroke-width="1.6" stroke-dasharray="5 5" opacity=".52"/>`;
  }
 }
 if(edge){
  const bb=it.b||.45,sc=it.scale||95,top=fxProj(it.x,it.y,sc,[0,bb,0]),bot=fxProj(it.x,it.y,sc,[0,-bb,0]);
  s+=`<line x1="${top[0]}" y1="${top[1]}" x2="${bot[0]}" y2="${bot[1]}" stroke="#d97706" stroke-width="6.5" stroke-linecap="round"/>`;
 }else{
  s+=poly(g.pts,'#d97706','#92400e',3,.24);
  for(const arr of (it.showProj!==false?[g.pp,g.pts]:[g.pts]))for(let i=0;i<4;i++){
   const p=arr[i],q=arr[(i+1)%4],proj=arr===g.pp;
   s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${proj?'#059669':'#d97706'}" stroke-width="${proj?2:4.2}" stroke-linecap="round" opacity="${proj?.88:1}"/>`;
  }
 }
 if(it.showNormal!==false){
  const dx=g.n1[0]-g.n0[0],dy=g.n1[1]-g.n0[1],l=Math.hypot(dx,dy);
  if(l>3){
   const labX=g.n1[0]+(Math.abs(dx)<8?38:13),labY=g.n1[1]-18;
   s+=`<line x1="${g.n0[0]}" y1="${g.n0[1]}" x2="${g.n1[0]-10*dx/l}" y2="${g.n1[1]-10*dy/l}" stroke="#7c3aed" stroke-width="3" stroke-linecap="round"/>${fxHead(g.n1[0],g.n1[1],Math.atan2(dy,dx),'#7c3aed',8)}<line x1="${labX-24}" y1="${labY+5}" x2="${g.n1[0]}" y2="${g.n1[1]}" stroke="#7c3aed" stroke-width="1.2" stroke-dasharray="2 3" opacity=".55"/>${T(labX,labY,'法线 n','tiny','middle')}`;
  }
 }
 if(it.label)s+=T(it.x,it.y+(it.labelDy||100),it.label,'ts');
 return s+'</g>';
});
registerType('fxWireCross',(it,T,o,tp)=>{
 const out=it.out!==false;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r+10}" fill="#f59e0b" opacity=".15"/><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="#f59e0b" stroke="var(--border-strong)" stroke-width="1.5"/>${out?`<circle cx="${it.x}" cy="${it.y}" r="5" fill="var(--surface)" stroke="var(--border-strong)"/>`:`<path d="M${it.x-6} ${it.y-6} L${it.x+6} ${it.y+6} M${it.x+6} ${it.y-6} L${it.x-6} ${it.y+6}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}${it.label?T(it.x,it.y+it.r+22,it.label,'ts'):''}</g>`;
});
registerType('fxBar',(it,T,o,tp)=>{
 const w=it.w,h=it.h,x=it.x-w/2,y=it.y-h;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${it.color}" opacity=".82"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="var(--border-strong)"/>${T(it.x,it.y+19,it.label,'ts')}${it.value?T(it.x,y-12,it.value,'tm'):''}</g>`;
});
registerType('fxCompass',(it,T,o,tp)=>{
 const a=it.angle??0,L=it.len||46,ux=Math.cos(a),uy=Math.sin(a);
 const x1=it.x-L/2*ux,y1=it.y-L/2*uy,x2=it.x+L/2*ux,y2=it.y+L/2*uy;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${L*.62}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.2"/><line x1="${x1}" y1="${y1}" x2="${it.x}" y2="${it.y}" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>${fxHead(x2,y2,a,'#dc2626',7)}<circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${it.labels===false?'':T(x2+12*ux,y2+12*uy,'N','tiny')+T(x1-10*ux,y1-10*uy,'S','tiny')}</g>`;
});
registerType('fxSideAngle',(it,T,o,tp)=>{
 const cx=it.x,cy=it.y,w=it.w||122,h=it.h||104,th=it.theta??0,rad=th*Math.PI/180;
 const px=Math.sin(rad),py=-Math.cos(rad),zero=th<1;
 const bx=cx-(zero?12:0),pcx=cx+(zero?12:0);
 const x1=pcx-px*30,y1=cy-py*30,x2=pcx+px*30,y2=cy+py*30;
 const a0=-Math.PI/2,a1=Math.atan2(py,px),rr=19,am=(a0+a1)/2;
 let s=`<g${o}${tp}><rect x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<line x1="${bx}" y1="${cy+24}" x2="${bx}" y2="${cy-20}" stroke="#0891b2" stroke-width="2.6" stroke-linecap="round"/>${fxHead(bx,cy-20,-Math.PI/2,'#0891b2',7)}`;
 s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d97706" stroke-width="5" stroke-linecap="round"/>`;
 if(zero)s+=`${T(cx,cy+31,'θ=0°','tiny')}`;
 else s+=`<path d="M${cx+rr*Math.cos(a0)} ${cy+rr*Math.sin(a0)} A${rr} ${rr} 0 0 1 ${cx+rr*Math.cos(a1)} ${cy+rr*Math.sin(a1)}" fill="none" stroke="#7c3aed" stroke-width="2"/>${T(cx+rr*Math.cos(am)+8,cy+rr*Math.sin(am),'θ','tm','start')}`;
 const plx=zero?pcx+8:x2+7,ply=zero?cy-31:y2;
 s+=`${T(bx-8,cy-31,'B','tiny','end')}${T(plx,ply,'平面','tiny','start')}${T(cx,cy+h/2-9,zero?'侧视：平面 ∥ B':(it.cap||'侧视：平面 ↔ 磁场'),'tiny')}</g>`;
 return s;
});

const FX_LINE='#0891b2',FX_COIL='#d97706',FX_FORCE='#ea580c',FX_GREEN='#059669',FX_PURPLE='#7c3aed',FX_GRAY='#64748b',FX_RED='#dc2626',FX_BLUE='#2563eb',FX_WIRE='#f59e0b';
const fxWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const fxText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const fxCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'fxCard',x,y,w,h,rows,tip,align});
const fxArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.3,dash=false)=>({type:'fxArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const fxLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'fxLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const fxField=(x,y,n,gap,len,color=FX_LINE,tip='')=>({type:'fxField',x,y,n,gap,len,color,tip,dx:0,dy:-1,w:n*gap,h:len});
const fxCoil=(x,y,theta,a=.72,b=.45,scale=95,label='',tip='',showProj=true,showNormal=true)=>({type:'fxCoil3D',x,y,theta,a,b,scale,label,tip,showProj,showNormal});
const fxWire=(x,y,r=20,label='',tip='')=>({type:'fxWireCross',x,y,r,label,tip});
const fxBar=(x,y,w,h,color,label,value,tip='')=>({type:'fxBar',x,y,w,h,color,label,value,tip});
const fxCompass=(x,y,angle,len=46,tip='')=>({type:'fxCompass',x,y,angle,len,tip});

chapter('1 · 怎样测量磁场的强弱');
step(13,'巨大的电磁铁能吸起成吨的钢铁，小磁体只能吸起几枚铁钉。磁场有强弱之分；要定量描述它，就要找一个只反映磁场本身、不随检验物体改变的量。',(S,u)=>{
 fxWipe(S,u);
 const lift=seg(u,.28,.58);
 add(S,seg(u,.06,.2),'crane1',fxCard(185,120,250,56,['大型电磁铁'],'电磁起重机可吸起成吨钢铁，图为简化示意。'));
 for(let i=0;i<6;i++)add(S,seg(u,.12+i*.02,.3),'loop1'+i,{type:'fxLines',lines:[[[95+i*31,150],[95+i*31,224]]],color:FX_COIL,width:8,tip:'电磁铁线圈的简化画法。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.18,.34),'plate1',fxCard(185,238,220,34,['被吸起的钢铁'],'吸力很大，说明这里的磁场可以很强。', 'middle'));
 add(S,seg(u,.1,.25),'small1',fxCard(510,112,180,42,['小磁体'],'只能吸起几枚铁钉。'));
 add(S,seg(u,.18,.32),'magnet1s',fxLines([[[455,158],[508,158]]],FX_BLUE,17,'小磁体的 S 极。'));
 add(S,seg(u,.18,.32),'magnet1n',fxLines([[[508,158],[561,158]]],FX_RED,17,'小磁体的 N 极。'));
 add(S,seg(u,.24,.36),'magnet1lab',fxText(508,181,'S        N','tiny','左端 S 极、右端 N 极。'));
 for(let i=0;i<4;i++)add(S,seg(u,.3+i*.04,.52),'nail1'+i,{type:'fxLines',lines:[[[468+i*28,202],[458+i*28,244]]],color:FX_GRAY,width:4,tip:'铁钉。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.45,.65),'cmp1',fxArrow(320,250,430,250,FX_FORCE,'强弱不同','磁场越强，在相同条件下能产生的作用通常越明显。',-15,-16,3.4,true));
 add(S,seg(u,.62,.86),'q1',fxCard(340,398,590,104,['怎样定量描述磁场的强弱？','不能只看“吸起多少东西”','需要定义一个磁场本身的物理量'],'类比对电场强度的定义：先找检验物体，再分离检验物体与场本身的因素。'));
 add(S,seg(u,.88,1),'go1',fxText(340,506,'办法：用一小段通电导线做“检验物体”','th','通电电流和长度可以测量，适合定量研究。'));
});
step(13,'把很短一段通电导线中的电流 I 与导线长度 l 的乘积 I·l 叫作电流元。孤立电流元并不存在，但在匀强磁场中可以用较长导线实验，再推知电流元的受力情况。',(S,u)=>{
 fxWipe(S,u);
 add(S,seg(u,.06,.22),'fld2',fxField(340,350,6,78,230,FX_LINE,'匀强磁场方向竖直向上，磁感线间隔相等。'));
 const grow=seg(u,.2,.42),x0=340-115*grow,x1=340+115*grow;
 add(S,seg(u,.16,.32),'wire2',fxLines([[[x0,220],[x1,220]]],FX_WIRE,7,'通电导线与磁场方向垂直；箭头表示电流方向。',false,true,[.55]));
 add(S,seg(u,.38,.54),'i2',fxText(438,199,'电流 I','tm','电流大小可由外部电路控制并用电流表测量。'));
 add(S,seg(u,.42,.58),'l2a',fxLines([[[x0,244],[x0,263]],[[x1,244],[x1,263]],[[x0,257],[x1,257]]],FX_PURPLE,2.4,'这段处在磁场中的导线长度为 l。'));
 add(S,seg(u,.56,.7),'l2',fxText(340,282,'长度 l','tm','电流元写作 I·l：电流与长度的乘积。'));
 add(S,seg(u,.68,.85),'elem2',fxCard(340,386,580,88,['电流元 = I·l','孤立电流元并不存在','匀强磁场中可用较长导线做实验'],'这是教材对理想化模型的说明。'));
 add(S,seg(u,.88,1),'perp2',fxText(340,506,'本节的定量关系先把导线放在与磁场垂直的方向上','th','垂直是公式 F=I·l·B 的重要适用条件。'));
});
step(13,'实验发现：通电导线与磁场方向垂直时，受力大小既与导线长度 l 成正比，又与电流 I 成正比，也就是与乘积 I·l 成正比，可写成 F=I·l·B。',(S,u)=>{
 fxWipe(S,u);
 const pulse=seg(u,.18,.55),flen=55+92*pulse;
 add(S,seg(u,.05,.2),'fld3',fxField(340,363,7,72,230,FX_LINE,'匀强磁场竖直向上。'));
 add(S,seg(u,.16,.3),'wire3',fxWire(340,210,23,'电流流出纸面','⊙表示电流流出纸面；导线方向与竖直磁场垂直。'));
 add(S,seg(u,.28,.48),'force3',fxArrow(312,210,312-flen,210,FX_FORCE,'F','电流流出纸面、磁场向上时，受力向左；这里只画大小相对变化。',-4,-14,5));
 add(S,seg(u,.5,.68),'var3',fxCard(175,407,270,88,['控制变量','只增大 I：F 增大','只增大 l：F 也增大'],'受力方向由电流方向和磁场方向决定；本步重点是比较大小。'));
 add(S,seg(u,.58,.78),'eq3',fxCard(505,407,290,88,['实验结论','F ∝ I，F ∝ l','所以 F = I·l·B'],'B 是比例系数，随磁场强弱改变。'));
 add(S,seg(u,.8,.96),'note3',fxText(340,505,'摆动角度可用来比较受力大小；电流由电流表测量','tm','教材演示中用悬挂导线的摆动角度比较力。'));
});
step(13,'同样的 I、l 放在不同磁场中，受力一般不同：磁场越强，受力越大。正因为比值 F/(I·l) 随磁场改变而不随检验导线改变，它才能用来表示磁场本身的强弱。',(S,u)=>{
 fxWipe(S,u);
 add(S,seg(u,.06,.2),'cap4weak',fxCard(175,96,250,48,['较弱磁场'],'同样的电流和导线长度。'));
 add(S,seg(u,.06,.2),'cap4strong',fxCard(505,96,250,48,['较强磁场'],'同样的电流和导线长度。'));
 add(S,seg(u,.12,.26),'fld4w',fxField(175,319,4,52,180,FX_LINE,'磁感线较疏，表示磁场较弱。'));
 add(S,seg(u,.12,.26),'fld4s',fxField(505,319,7,38,180,FX_LINE,'磁感线较密，表示磁场较强。'));
 add(S,seg(u,.26,.4),'wire4w',fxWire(175,210,19,'','电流方向流出纸面，磁场向上，受力向左。'));
 add(S,seg(u,.26,.4),'wire4s',fxWire(505,210,19,'','电流方向流出纸面，磁场向上，受力向左。'));
 add(S,seg(u,.4,.56),'force4w',fxArrow(152,210,104,210,FX_FORCE,'F','较弱磁场中，相同 I、l 受力较小。',-4,-13,4));
 add(S,seg(u,.4,.56),'force4s',fxArrow(482,210,370,210,FX_FORCE,'较大的 F','较强磁场中，相同 I、l 受力较大。',-8,-14,5));
 add(S,seg(u,.62,.82),'cmp4',fxCard(340,411,590,88,['控制 I、l 不变','F/(I·l) 仍随磁场不同而不同','这个比值反映的是磁场本身'],'这正符合我们对“磁场强弱”物理量的要求。'));
 add(S,seg(u,.84,1),'bridge4',fxText(340,505,'于是把这个比值定义为磁感应强度 B','th','下一幕看它为什么不随 I、l 改变。'));
});
step(13,'把 B 拿出来看：B=F/(I·l)。在导线与磁场垂直的最简单情况下，这个比值与导线长度和电流大小都没有关系，正是表征磁场强弱的磁感应强度。',(S,u)=>{
 fxWipe(S,u);
 const baseY=342,w=72;
 const f1=70,f2=140;
 add(S,seg(u,.08,.24),'bar4a',fxBar(160,baseY,w,f1,FX_FORCE,'I、l 较小','F','较小电流、较短导线时受力较小。'));
 add(S,seg(u,.18,.36),'bar4b',fxBar(270,baseY,w,f2,FX_FORCE,'I 加倍、l 不变','2F','只把电流加倍、长度不变，受力加倍。'));
 add(S,seg(u,.36,.54),'ratio4',fxCard(490,294,260,96,['计算比值','F/(I·l)','2F/((2I)·l) = F/(I·l)'],'同一磁场中，比值不随检验导线的 I、l 改变。'));
 add(S,seg(u,.56,.72),'same4',fxArrow(320,289,355,289,FX_GREEN,'比值相同','这是定义磁场强弱的关键。',-20,-15,3.5));
 add(S,seg(u,.68,.86),'def4',fxCard(340,423,590,88,['磁感应强度','B = F / (I·l)','只反映磁场本身，不随 I、l 改变'],'适用条件：通电导线与磁场方向垂直。'));
 add(S,seg(u,.88,1),'careful4',fxText(340,506,'不能反过来说“B 与 F 成正比、与 I·l 成反比”','tm','B 是磁场的性质；F 会随检验导线的 I、l 改变。'));
});

chapter('2 · 磁感应强度与匀强磁场');
step(13,'在国际单位制中，磁感应强度的单位是特斯拉，简称特，符号 T：1 T = 1 N/(A·m)。磁感应强度是矢量，方向就是该处小磁针静止时 N 极所指的方向。',(S,u)=>{
 fxWipe(S,u);
 add(S,seg(u,.06,.24),'unit5',fxCard(185,190,270,118,['单位推导','B = F/(I·l)','1 T = 1 N/(A·m)','特斯拉，符号 T'],'由力、电流、长度的单位决定。'));
 add(S,seg(u,.28,.45),'field5',fxArrow(385,210,565,210,FX_LINE,'B','此处磁场方向向右。',-30,-16,4));
 add(S,seg(u,.38,.56),'cp5',fxCompass(475,210,0,54,'小磁针静止时，红色 N 极指向该点磁场方向。'));
 add(S,seg(u,.56,.76),'ex5',fxCard(340,365,590,102,['一些磁感应强度','地面附近地磁场平均值约 5×10⁻⁵ T','核磁共振的磁场约 3 T','电动机或变压器铁芯中约 0.8～1.7 T'],'数量级来自教材表格，只用于感受“特斯拉”的大小。'));
 add(S,seg(u,.8,.96),'vector5',fxText(340,506,'B 既有大小，也有方向：它是矢量','th','方向规定为小磁针静止时 N 极所指的方向。'));
});
step(13,'如果磁场中各点的磁感应强度大小相等、方向相同，这个磁场叫作匀强磁场。距离很近的两个平行异名磁极之间，除边缘部分外，可以认为磁场匀强。',(S,u)=>{
 fxWipe(S,u);
 add(S,seg(u,.06,.2),'pole6n',fxLines([[[220,120],[550,120]]],FX_RED,22,'上方红色长条为 N 极。'));
 add(S,seg(u,.08,.22),'pole6nl',fxText(188,120,'N 极','th','磁场在磁体外部由 N 极指向 S 极。'));
 add(S,seg(u,.06,.2),'pole6s',fxLines([[[220,330],[550,330]]],FX_BLUE,22,'下方蓝色长条为 S 极。'));
 add(S,seg(u,.08,.22),'pole6sl',fxText(188,330,'S 极','th','磁场在磁体外部由 N 极指向 S 极。'));
 for(let i=0;i<5;i++){
  const x=240+i*70;
  add(S,seg(u,.18+i*.025,.45),'uf6'+i,fxArrow(x,146,x,304,FX_LINE,'','平行异名磁极之间的磁感线近似平行、间距相等。',0,0,2.8));
 }
 add(S,seg(u,.42,.58),'same6',fxCard(590,220,145,72,['匀强磁场','大小相等','方向相同'],'匀强磁场是理想化模型。'));
 add(S,seg(u,.58,.76),'edge6',fxLines([[[205,145],[205,305]],[[548,145],[548,305]]],FX_GRAY,2,'边缘附近磁场会弯曲，不能严格看作匀强。',true));
 add(S,seg(u,.72,.9),'use6',fxCard(340,426,590,86,['除边缘外','磁感线是间隔相等的平行直线','两个平行放置较近的通电线圈中间区域也近似匀强'],'教材图13.2-2、13.2-3给出了两类常见近似匀强磁场。'));
});
step(13,'磁场越强，磁感线越密。取垂直于磁场方向的同样面积，穿过面积的磁感线条数越多，说明该处磁感应强度越大；这引出“穿过面积的多少”这个量。',(S,u)=>{
 fxWipe(S,u);
 for(let i=0;i<7;i++)add(S,seg(u,.08+i*.025,.34),'d7'+i,fxArrow(70+i*27,325,70+i*27,125,FX_LINE,'','左侧磁感线较密，表示磁场较强。',0,0,2.2));
 for(let i=0;i<3;i++)add(S,seg(u,.08+i*.04,.38),'s7'+i,fxArrow(470+i*70,325,470+i*70,125,FX_LINE,'','右侧磁感线较疏，表示磁场较弱。',0,0,2.2));
 add(S,seg(u,.34,.5),'frame7a',fxCoil(150,226,90,.78,.43,88,'','斜二测示意：橙色平面与竖直磁场方向垂直；两处面积相同。',false,false));
 add(S,seg(u,.34,.5),'frame7b',fxCoil(530,226,90,.78,.43,88,'','斜二测示意：橙色平面与竖直磁场方向垂直；两处面积相同。',false,false));
 add(S,seg(u,.46,.66),'side7dense',{type:'fxSideAngle',x:365,y:214,theta:90,cap:'侧视：在交点穿过',tip:'侧视小图：水平橙色线是平面的截线，竖直磁感线只在一个交点穿过它。主图是斜二测，投影重叠不代表整段磁感线都在平面内。',w:122,h:112});
 add(S,seg(u,.52,.7),'lab7a',fxText(150,315,'同样面积：穿过条数多','th','磁感线密，B 较大。'));
 add(S,seg(u,.52,.7),'lab7b',fxText(530,315,'同样面积：穿过条数少','th','磁感线疏，B 较小。'));
 add(S,seg(u,.72,.92),'idea7',fxCard(340,421,590,88,['要描述“穿过多少”','既要看磁场强弱 B','也要看垂直磁场方向的面积'],'磁感线条数只是形象化手段，真正定义使用 B 与面积的乘积。'));
});

chapter('3 · 磁通量与投影面积');
step(13,'在磁感应强度为 B 的匀强磁场中，有一个与磁场方向垂直的平面，面积为 S。把 B 与 S 的乘积叫作穿过这个面积的磁通量，记作 Φ=B·S。',(S,u)=>{
 fxWipe(S,u);
 const fill=seg(u,.28,.55);
 add(S,seg(u,.06,.2),'fld8',fxField(340,365,7,72,250,FX_LINE,'匀强磁场竖直向上。'));
 add(S,seg(u,.16,.32),'coil8',fxCoil(340,232,90,.78,.48,100,'平面与磁场垂直','橙色为平面，绿色为它在垂直磁场方向上的投影；此时二者面积相同。',true,true));
 for(let i=0;i<3;i++)add(S,seg(u,.38+i*.03,.62),'thru8'+i,fxArrow(268+i*72,324,268+i*72,140,FX_LINE,'','加粗显示穿过面积的既有磁感线。数量只作相对示意。',0,0,4.2));
 add(S,seg(u,.42,.64),'side8',{type:'fxSideAngle',x:592,y:151,theta:90,tip:'侧视小图：竖直箭头是磁场方向，橙色线是平面的截线；θ=90° 时二者垂直。',w:122,h:112});
 add(S,seg(u,.58,.78),'eq8',fxCard(340,410,560,86,['平面垂直磁场时','Φ = B S','磁通量，简称磁通'],'这是磁通量的定义。'));
 add(S,seg(u,.8,.96),'unit8',fxText(340,505,'单位：韦伯，符号 Wb；1 Wb = 1 T·m²','th','由 B 的单位 T 和面积单位 m² 相乘得到。'));
});
step(13,'如果平面不与磁场方向垂直，就用这个面在垂直于磁感应强度 B 的方向上的投影面积来计算磁通量。倾斜越厉害，有效面积越小。',(S,u)=>{
 fxWipe(S,u);
 const th=90-55*E(seg(u,.2,.62));
 add(S,seg(u,.06,.2),'fld9',fxField(340,365,7,72,250,FX_LINE,'匀强磁场竖直向上。'));
 add(S,seg(u,.15,.3),'coil9',fxCoil(340,232,th,.78,.48,100,'线圈正在倾斜','θ 在本页中指平面与磁场方向的夹角。绿色投影随倾斜变小。',true,true));
 add(S,seg(u,.42,.58),'proj9',fxText(500,302,'绿色：投影面积','tm','绿色区域才是计算磁通量的有效面积。'));
 add(S,seg(u,.58,.78),'angle9',fxCard(142,405,250,88,['本页角度约定','θ：平面 ↔ 磁场','θ=90° 垂直；θ=0° 平行'],'角度对象必须说清楚。'));
 add(S,seg(u,.62,.84),'eq9',fxCard(465,405,320,88,['倾斜时','平面夹角 θ：Φ = B·S·sinθ','法线夹角 θₙ：Φ = B·S·cosθₙ'],'θₙ 是法线与磁场方向的夹角，θₙ=90°−θ。'));
 add(S,seg(u,.86,1),'note9',fxText(340,505,'眼睛看到的图形大小不等于投影面积；要沿磁场方向“压扁”来看','tm','投影方向与磁场方向一致。'));
});
step(13,'当平面与磁场方向平行时，θ=0°，投影面积为 0，磁通量也为 0；当平面与磁场方向垂直时，θ=90°，磁通量最大。磁感应强度也等于穿过垂直磁场方向单位面积的磁通量，所以又叫磁通密度。',(S,u)=>{
 fxWipe(S,u);
 const phase=seg(u,.16,.62),th=90*(1-phase);
 add(S,seg(u,.06,.2),'fld10',fxField(340,365,7,72,250,FX_LINE,'匀强磁场竖直向上。'));
 add(S,seg(u,.14,.3),'coil10',fxCoil(340,232,th,.78,.48,100,phase>.95?'':'转动线圈','随着 θ 从 90° 减小到 0°，绿色投影面积缩小到一条线。',true,false));
 add(S,seg(u,.34,.52),'side10',{type:'fxSideAngle',x:592,y:151,theta:th,tip:'侧视小图：竖直箭头是磁场方向，橙色线是线圈平面的截线。θ 是二者夹角；θ=0 时两线平行。',w:122,h:112});
 add(S,seg(u,.38,.55),'zero10',fxCard(142,405,250,88,['θ = 0°','平面 ∥ 磁场','S⊥=0，Φ=0'],'这是判断磁通量时最关键的特殊情形。'));
 add(S,seg(u,.58,.75),'max10',fxCard(465,405,320,88,['θ = 90°','平面 ⟂ 磁场','S⊥=S，Φ=B·S（最大）'],'正负号与面的朝向有关，本节先比较大小。'));
 add(S,seg(u,.76,.94),'dense10',fxText(340,505,'垂直面积上 B=Φ/S；B 也叫磁通密度，1 T = 1 Wb/m²','th','它表示穿过垂直磁场方向单位面积的磁通量。'));
});
step(13,'回顾本节：用垂直放置的通电导线定义磁感应强度 B=F/(I·l)，单位是特斯拉；用投影面积定义磁通量，单位是韦伯。接下来动手改变 I、l、B、S 和倾角，亲自检验这些关系。',(S,u)=>{
 fxWipe(S,u);
 add(S,seg(u,.06,.22),'sum11a',fxCard(170,155,270,108,['① 定义 B','垂直放置时','B = F/(I·l)'],'B 反映磁场本身，不随检验导线的 I、l 改变。'));
 add(S,seg(u,.18,.36),'sum11b',fxCard(510,155,270,108,['② 单位','1 T = 1 N/(A·m)','方向：小磁针 N 极指向'],'磁感应强度是矢量。'));
 add(S,seg(u,.34,.52),'sum11c',fxCard(170,328,270,112,['③ 磁通量','垂直时 Φ=B·S','1 Wb = 1 T·m²'],'平面垂直磁场时投影面积等于原面积。'));
 add(S,seg(u,.46,.64),'sum11d',fxCard(510,328,270,112,['④ 倾斜时','用投影面积 S⊥','θ 是平面与磁场夹角：Φ=B·S·sinθ'],'若把法线与磁场夹角记作 θₙ，则 Φ=B·S·cosθₙ。'));
 add(S,seg(u,.66,.84),'warn11',fxCard(340,458,590,64,['最容易错：把 θ 的对象说混；或忘记 B=F/(I·l) 只在垂直放置时成立'],'到实验台用数值检验这些结论。'));
});
