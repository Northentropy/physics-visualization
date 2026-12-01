/* 磁场对通电导线的作用力 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function afHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('afLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1)));
   const k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=afHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('afArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':afHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('afCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('afPanel',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/2+20,it.title,'th')}</g>`);
registerType('afBlock',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="${it.rx??9}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.3"/>${it.label?T(it.x,it.y,it.label,'th'):''}${it.sub?T(it.x,it.y+it.h/2+16,it.sub,'ts'):''}</g>`);
registerType('afBar',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x-12,it.y+it.h/2,it.label,'ts','end')}<rect x="${it.x}" y="${it.y}" width="${it.len}" height="${it.h}" rx="5" fill="${it.color}"/>${it.value?T(it.x+it.len+10,it.y+it.h/2,it.value,'tm','start'):''}</g>`);
registerType('afSymbol',(it,T,o,tp)=>{
 const r=it.r||17,c=it.color||AF_B;
 const inner=it.kind==='out'?`<circle cx="${it.x}" cy="${it.y}" r="${r*.25}" fill="${c}"/>`:`<path d="M${it.x-r*.45} ${it.y-r*.45} L${it.x+r*.45} ${it.y+r*.45} M${it.x+r*.45} ${it.y-r*.45} L${it.x-r*.45} ${it.y+r*.45}" stroke="${c}" stroke-width="${Math.max(2.2,r*.16)}" stroke-linecap="round"/>`;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="var(--surface)" stroke="${c}" stroke-width="2.3"/>${inner}${it.label?T(it.x+(it.lx??0),it.y+(it.ly??r+17),it.label,it.lc||'ts'):''}</g>`;
});
registerType('afWire',(it,T,o,tp)=>{
 const a=(it.angle||0)*Math.PI/180,ux=Math.cos(a),uy=-Math.sin(a),half=(it.len||160)/2;
 const x1=it.x-half*ux,y1=it.y-half*uy,x2=it.x+half*ux,y2=it.y+half*uy;
 const dir=it.current===0?0:(it.current||1),cx=(x1+x2)/2,cy=(y1+y2)/2,al=Math.min(52,half*.62);
 let cur='';
 if(dir){const ex=cx+dir*al*ux,ey=cy+dir*al*uy,bx=ex-13*dir*ux,by=ey-13*dir*uy;cur=`<line x1="${cx-dir*al*.35*ux}" y1="${cy-dir*al*.35*uy}" x2="${bx}" y2="${by}" stroke="#fff7ed" stroke-width="3" stroke-linecap="round"/>${afHead(ex,ey,Math.atan2(dir*uy,dir*ux),'#fff7ed',7)}`}
 const px=-uy,py=ux,lx=(it.lx??0)+px*(it.labelOff??30),ly=(it.ly??0)+py*(it.labelOff??30);
 return `<g${o}${tp}><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#92400e" stroke-width="14" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d97706" stroke-width="9" stroke-linecap="round"/>${cur}${it.label?T(it.x+lx,it.y+ly,it.label,it.lc||'ts'):''}</g>`;
});
registerType('afHand',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.scale||1,X=v=>x+v*s,Y=v=>y+v*s,W=v=>v*s;
 const skin='#f0b08b',edge='#9a654d';
 const finger=(yy,len)=>{
  const x1=X(23),x2=X(23+len),cy=Y(yy);
  return `<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${edge}" stroke-width="${W(18)}" stroke-linecap="round"/><line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${skin}" stroke-width="${W(14)}" stroke-linecap="round"/><line x1="${X(34)}" y1="${cy}" x2="${X(23+len-14)}" y2="${cy}" stroke="${AF_I}" stroke-width="${Math.max(2,W(3))}" stroke-linecap="round"/>${afHead(X(23+len-7),cy,0,AF_I,W(6))}`;
 };
 let svg=`<g${o}${tp}>`;
 svg+=`<rect x="${X(-96)}" y="${Y(-4)}" width="${W(48)}" height="${W(56)}" rx="${W(13)}" fill="${skin}" stroke="${edge}" stroke-width="${W(2)}"/>`;
 svg+=`<line x1="${X(-28)}" y1="${Y(-30)}" x2="${X(-28)}" y2="${Y(-102)}" stroke="${edge}" stroke-width="${W(19)}" stroke-linecap="round"/><line x1="${X(-28)}" y1="${Y(-30)}" x2="${X(-28)}" y2="${Y(-102)}" stroke="${skin}" stroke-width="${W(15)}" stroke-linecap="round"/>`;
 svg+=`<path d="M${X(-48)} ${Y(-28)} Q${X(-54)} ${Y(8)} ${X(-44)} ${Y(36)} Q${X(-32)} ${Y(59)} ${X(4)} ${Y(55)} Q${X(34)} ${Y(51)} ${X(38)} ${Y(22)} L${X(38)} ${Y(-24)} Q${X(30)} ${Y(-43)} ${X(2)} ${Y(-43)} Q${X(-30)} ${Y(-43)} ${X(-48)} ${Y(-28)} Z" fill="${skin}" stroke="${edge}" stroke-width="${W(2)}"/>`;
 svg+=finger(-31,61)+finger(-11,73)+finger(9,68)+finger(29,52);
 for(const[bx,by]of[[-9,-14],[10,-14],[0,10]])svg+=`<circle cx="${X(bx)}" cy="${Y(by)}" r="${W(8)}" fill="none" stroke="${AF_B}" stroke-width="${W(1.8)}"/><path d="M${X(bx-4)} ${Y(by-4)} L${X(bx+4)} ${Y(by+4)} M${X(bx+4)} ${Y(by-4)} L${X(bx-4)} ${Y(by+4)}" stroke="${AF_B}" stroke-width="${W(1.8)}" stroke-linecap="round"/>`;
 svg+=`<line x1="${X(-28)}" y1="${Y(-96)}" x2="${X(-28)}" y2="${Y(-124)}" stroke="${AF_F}" stroke-width="${W(4)}" stroke-linecap="round"/>${afHead(X(-28),Y(-132),-Math.PI/2,AF_F,W(8))}`;
 if(it.labels!==false){
  const noteY=Math.max(94*s,72*s+20);
  svg+=T(X(70),Y(-55),'四指 → I','ts')+T(X(-28),Y(-145),'拇指 → F','ts')+T(X(0),Y(72),'⊗ B 进入掌心','ts')+T(x,y+noteY,'左手（掌心朝向观察者）','tiny');
 }
 return svg+`</g>`;
});
registerType('afCoil',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,a=it.angle||0;
 return `<g${o}${tp} transform="rotate(${a} ${x} ${y})"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="12" fill="none" stroke="${it.color||AF_I}" stroke-width="7"/><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="12" fill="none" stroke="#fff7ed" stroke-width="2" opacity=".75"/>${it.label?T(x,y+h/2+18,it.label,'ts'):''}</g>`;
});
registerType('afSpring',(it,T,o,tp)=>{
 const pts=[];for(let i=0;i<=110;i++){const f=i/110,a=f*(it.turns||4.4)*Math.PI*2,r=(it.r||28)*f;pts.push([it.x+r*Math.cos(a),it.y+r*Math.sin(a)])}
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${it.color||'#7c3aed'}" stroke-width="2.8" stroke-linecap="round"/>${it.label?T(it.x+(it.lx??0),it.y+(it.r||28)+20+(it.ly??0),it.label,'ts'):''}</g>`;
});
registerType('afRadial',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 for(let k=0;k<(it.count||12);k++){
  const a=2*Math.PI*k/(it.count||12),ux=Math.cos(a),uy=-Math.sin(a),out=ux>=0;
  const r1=it.r1,r2=it.r2,xA=it.x+(out?r1:r2)*ux,yA=it.y+(out?r1:r2)*uy,xB=it.x+(out?r2:r1)*ux,yB=it.y+(out?r2:r1)*uy;
  const bx=xB-(xB-xA)*.18,by=yB-(yB-yA)*.18;
  s+=`<line x1="${xA}" y1="${yA}" x2="${bx}" y2="${by}" stroke="${it.color||AF_B}" stroke-width="2" stroke-linecap="round" opacity=".82"/>${afHead(xB,yB,Math.atan2(yB-yA,xB-xA),it.color||AF_B,5.5)}`;
 }
 return s+'</g>';
});

const AF_B='#0891b2',AF_I='#d97706',AF_F='#059669',AF_GRAY='#64748b',AF_PURPLE='#7c3aed',AF_RED='#dc2626',AF_BLUE='#2563eb',AF_DARK='#92400e';
const afWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const afText=(x,y,s,c='ts',tip='',a='middle')=>({type:'text',x,y,s,c,tip,a});
const afCard=(x,y,w,h,rows,tip='')=>({type:'afCard',x,y,w,h,rows,tip});
const afArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'afArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const afLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'afLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const afSym=(x,y,kind,label='',tip='',r=17,color=AF_B,lx=0,ly)=>({type:'afSymbol',x,y,kind,label,tip,r,color,lx,ly});
const afWire=(x,y,len,angle,current,label='',tip='',labelOff=30)=>({type:'afWire',x,y,len,angle,current,label,tip,labelOff});
const afPanel=(x,y,w,h,title,tip='')=>({type:'afPanel',x,y,w,h,title,tip});
const afBlock=(x,y,w,h,fill,label,tip='',sub='',rx=9)=>({type:'afBlock',x,y,w,h,fill,label,tip,sub,rx});
function afArc(cx,cy,r,a0,a1,n=24){
 const pts=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy-r*Math.sin(a)])}return pts;
}

chapter('1 · 安培力现象与方向');
step(13,'把一段通电导体棒放在磁场中，它会因受力而运动。磁场对通电导线的这个作用力叫作安培力。先规定符号：⊙表示垂直纸面向外，⊗表示垂直纸面向里。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.06,.2),'title1',afText(340,38,'通电导线在磁场中受力','th','安培研究磁场与电流的相互作用，人们用他的名字命名这种力。'));
 for(let ix=0;ix<5;ix++)for(let iy=0;iy<3;iy++)add(S,seg(u,.12+ix*.015,.3),'bg1'+ix+'_'+iy,afSym(205+ix*68,135+iy*72,'in','','磁感线垂直纸面向里。',8,AF_B));
 add(S,seg(u,.18,.34),'wire1',afWire(340,270,290,0,1,'电流 I 向右','通电直导线的等效横放图。',42));
 add(S,seg(u,.34,.55),'force1',afArrow(340,262,340,158,AF_F,'安培力 F','在这个方向布置中，受力竖直向上；导体棒会沿受力方向开始运动。',32,25,4.5));
 add(S,seg(u,.64,.86),'sign1',afCard(536,352,225,96,['⊙ 垂直纸面向外','⊗ 垂直纸面向里','本节一直使用这个符号'],'教材练习与应用中明确规定这组符号。'));
 add(S,seg(u,.82,1),'def1',afCard(292,458,430,86,['磁场对通电导线的作用力','叫作安培力（Ampère’s force）'],'安培力不是磁力泛泛的说法，而特指磁场对通电导线的作用力。'));
});
step(13,'实验表明：只把磁场方向反过来，受力方向反过来；只把电流方向反过来，受力方向也反过来。若两者都反向，受力方向恢复。四个小图用同一套符号对比。',(S,u)=>{
 afWipe(S,u);
 const cases=[
  {x:178,y:151,t:'原来的方向',bin:true,ir:true,show:.08},
  {x:502,y:151,t:'只反转磁场',bin:false,ir:true,show:.24},
  {x:178,y:374,t:'只反转电流',bin:true,ir:false,show:.43},
  {x:502,y:374,t:'磁场电流都反转',bin:false,ir:false,show:.62}
 ];
 cases.forEach((c,k)=>{
  const cx=c.x,cy=c.y+8;
  add(S,seg(u,c.show,c.show+.12),'pan2'+k,afPanel(cx,cy,286,176,c.t,'四个小图除标明的反向操作外，其他条件相同。'));
  for(let j=0;j<3;j++)add(S,seg(u,c.show+.06,c.show+.16),'bs'+k+'_'+j,afSym(cx-78+j*78,cy-36,c.bin?'in':'out','',c.bin?'磁场垂直纸面向里。':'磁场垂直纸面向外。',10,AF_B));
  add(S,seg(u,c.show+.1,c.show+.2),'wi2'+k,afWire(cx,cy+27,145,0,c.ir?1:-1,c.ir?'I 向右':'I 向左','橙色导线中的白色箭头表示电流方向。',34));
  const up=(c.ir?1:-1)*(c.bin?1:-1)>0;
  add(S,seg(u,c.show+.16,c.show+.3),'fo2'+k,afArrow(cx+66,cy+27,cx+66,cy+(up?-10:72),AF_F,up?'F 向上':'F 向下','安培力方向随磁场或电流方向的反转而反转。',12,0,3.3));
 });
 add(S,seg(u,.82,1),'rule2',afCard(340,506,590,52,['只反向一个因素 → F 反向；两个都反向 → F 恢复'],'这不是记忆口诀，而是左手定则和矢量关系共同给出的结果。'));
});
step(13,'安培力的方向同时垂直于电流方向和磁感应强度方向。它不像库仑力那样只与电场方向相同或相反；I、B、F 三个方向涉及三维空间。',(S,u)=>{
 afWipe(S,u);
 for(let ix=0;ix<3;ix++)for(let iy=0;iy<3;iy++)add(S,seg(u,.08,.24),'grid3'+ix+'_'+iy,afSym(230+ix*74,140+iy*82,'in','','磁场垂直纸面向里。',8,AF_B));
 const ox=340,oy=285;
 add(S,seg(u,.16,.32),'ori3',{type:'afSymbol',x:ox,y:oy,kind:'in',r:12,color:AF_B,tip:'坐标原点处的磁场方向垂直纸面向里。'});
 add(S,seg(u,.24,.43),'i3',afArrow(ox,oy,ox+150,oy,AF_I,'电流 I','电流沿纸面向右。',10,14,4.4));
 add(S,seg(u,.38,.58),'f3',afArrow(ox,oy,ox,oy-145,AF_F,'安培力 F','安培力在纸面内竖直向上。',16,44,4.4));
 add(S,seg(u,.5,.68),'right3',afLines([[[ox+22,oy],[ox+22,oy-22],[ox,oy-22]]],AF_GRAY,2.2,'I 与 F 在纸面内互相垂直。'));
 add(S,seg(u,.56,.76),'perp3',afCard(531,167,230,112,['B ⟂ 纸面','I 在纸面内','F 在纸面内','所以 F 同时 ⟂ I、B'],'纸面是 I 与 F 所在平面，B 垂直穿过这个平面。'));
 add(S,seg(u,.7,.9),'threed3',afCard(166,441,245,82,['不同于库仑力','不是简单“同向或反向”','要按三维方向关系判断'],'电场力沿电场方向或反方向；安培力垂直于 I 和 B 构成的平面。'));
 add(S,seg(u,.86,1),'key3',afText(405,508,'方向关系是矢量关系：不能只看大小，也不能把三维压成一条线','th','先判断方向，再计算大小。'));
});

chapter('2 · 左手定则');
step(14,'左手定则：伸开左手，使拇指与其余四指垂直，并且都与手掌在同一平面内；让磁感线从掌心垂直进入，四指指向电流方向，这时拇指所指就是安培力方向。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.06,.2),'hand4',{type:'afHand',x:310,y:294,scale:1.05,tip:'按左手正确手性绘制的平面等效模型：掌心朝向观察者，磁感线垂直进入掌心。'});
 const rows=[
  ['① 伸开左手','拇指与其余四指垂直'],
  ['② 磁感线进入掌心','这里 ⊗ 表示 B 指向纸内'],
  ['③ 四指指向电流 I','四指一起向右'],
  ['④ 拇指指向安培力 F','拇指向上']
 ];
 rows.forEach((r,i)=>add(S,seg(u,.18+i*.14,.3+i*.14),'step4'+i,afCard(548,122+i*90,220,64,r,'左手定则的操作顺序。')));
 add(S,seg(u,.78,1),'warn4',afText(307,506,'判断“通电导线受力”用左手；不要用判断电流磁场的右手','th','本节 pit 中最常见错误就是左右手混用。'));
});
step(13,'用左手定则检验一个标准情形：磁场垂直纸面向里，电流向右。掌心朝向来处让磁感线进入，四指右指，拇指上指，所以安培力向上。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.06,.18),'title5',afText(340,38,'标准情形：B 向里 · I 向右 → F 向上','th','方向必须与左手定则一致，这是本页方向判断的基准。'));
 for(let ix=0;ix<4;ix++)for(let iy=0;iy<3;iy++)add(S,seg(u,.12+ix*.015,.3),'bg5'+ix+'_'+iy,afSym(175+ix*75,126+iy*70,'in','','B 垂直纸面向里。',9,AF_B));
 add(S,seg(u,.2,.36),'wire5',afWire(300,270,285,0,1,'I','电流向右。',39));
 add(S,seg(u,.32,.5),'force5',afArrow(300,262,300,138,AF_F,'F','安培力向上。',16,40,4.5));
 add(S,seg(u,.48,.66),'mini5',{type:'afHand',x:540,y:354,scale:.55,tip:'右下角再次给出对应左手姿势。'});
 add(S,seg(u,.58,.78),'check5',afCard(214,439,330,86,['逐项核对','掌心：迎着 B（向里）','四指：沿 I（向右）','拇指：给出 F（向上）'],'核对方向时按同一顺序，不要跳步。'));
 add(S,seg(u,.82,1),'reverse5',afText(340,510,'若只让 I 反向，四指跟着反向，拇指也随之反向','tm','这正是上一步四宫格实验现象的原因。'));
});

chapter('3 · 安培力的大小');
step(13,'当电流方向与磁场方向垂直时，长为 l、电流为 I 的导线在磁感应强度为 B 的匀强磁场中所受安培力大小为 F=I·l·B。力、电流、长度、磁感应强度的单位分别是 N、A、m、T。',(S,u)=>{
 afWipe(S,u);
 for(let ix=0;ix<3;ix++)for(let iy=0;iy<2;iy++)add(S,seg(u,.08,.24),'bg6'+ix+'_'+iy,afSym(165+ix*78,144+iy*82,'in','','匀强磁场垂直纸面向里。',9,AF_B));
 add(S,seg(u,.15,.3),'wire6',afWire(292,250,240,0,1,'l：磁场中的导线长度','直导线与磁场方向垂直。',46));
 add(S,seg(u,.3,.48),'force6',afArrow(292,242,292,122,AF_F,'F','安培力方向向上，大小用公式计算。',15,-4,4.6));
 add(S,seg(u,.48,.68),'eq6',afCard(516,153,245,96,['垂直情形','F = I·l·B','B ⟂ I'],'必修三中曾用垂直情形的 F/(I·l) 定义磁感应强度 B。'));
 add(S,seg(u,.62,.82),'unit6',afCard(516,322,245,112,['单位','F：牛（N）','I：安（A）','l：米（m） · B：特（T）'],'公式中的 l 是处在磁场中的直导线长度。'));
 add(S,seg(u,.82,1),'bridge6',afText(340,505,'承接必修三“磁感应强度与磁通量”：垂直时 B=F/(Il)，本节用它计算安培力','tm','这也回答了“除了 B 还与哪些因素有关”。'));
});
step(13,'在垂直放置且磁场匀强时，若只让一个因素加倍，安培力大小也加倍：F 与 I、l、B 分别成正比。注意“分别”二字——其他量必须保持不变。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.06,.2),'base7',afCard(174,112,270,88,['基准','F₀ = I₀ l₀ B₀','每次只改变一个量'],'控制变量：其余两个量不变。'));
 const rows=[
  ['电流 I₀ → 2I₀','l、B 不变',1],
  ['长度 l₀ → 2l₀','I、B 不变',1],
  ['磁场 B₀ → 2B₀','I、l 不变',1]
 ];
 rows.forEach((r,i)=>{
  const y=190+i*82;
  add(S,seg(u,.16+i*.13,.3+i*.13),'lab7'+i,afText(122,y+10,r[0],'th',r[1]));
  add(S,seg(u,.2+i*.13,.32+i*.13),'b70'+i,{type:'afBar',x:235,y:y,len:80,h:20,color:AF_GRAY,label:'',value:'F₀',tip:'基准力。'});
  add(S,seg(u,.3+i*.13,.48+i*.13),'b71'+i,{type:'afBar',x:235,y:y+28,len:80+80*seg(u,.3+i*.13,.48+i*.13),h:20,color:AF_F,label:'',value:'2F₀',tip:'一个因素加倍，力也加倍。'});
 });
 add(S,seg(u,.72,.9),'formula7',afCard(540,112,255,76,['F = I·l·B','垂直时三者是乘积关系'],'比例结论只适用于其他量保持不变、且仍满足垂直和匀强条件。'));
 add(S,seg(u,.86,1),'warn7',afText(340,506,'不能说“力只由磁场决定”：同一个磁场中，I 或 l 改变，F 也会改变','tm','B 描述磁场本身；F 是这一段通电导线实际受到的力。'));
});
step(14,'一般情况下，B 与电流方向成 θ 角。把 B 分解为平行于电流的 B//=Bcosθ 和垂直于电流的 B⊥=Bsinθ；B// 对导线没有作用力，安培力只由 B⊥ 产生，因此 F=I·l·B·sinθ。',(S,u)=>{
 afWipe(S,u);
 const ox=300,oy=310,th=52,bl=178,bx=ox+bl*Math.cos(th*Math.PI/180),by=oy-bl*Math.sin(th*Math.PI/180);
 add(S,seg(u,.08,.22),'plane8',afPanel(340,274,590,338,'I—B 平面展开图','把电流和磁场所在的平面平铺在纸面上；安培力垂直这个平面。'));
 add(S,seg(u,.14,.3),'i8',afArrow(ox,oy,ox+190,oy,AF_I,'电流 I','取电流方向沿水平向右。',5,17,4.2));
 add(S,seg(u,.26,.42),'b8',afArrow(ox,oy,bx,by,AF_B,'B','磁感应强度与 I 成 θ 角。',-30,-12,4.2));
 add(S,seg(u,.4,.56),'bpar8',afArrow(ox,oy,bx,oy,AF_B,'B//','平行于电流的分量 B//=Bcosθ，对导线没有作用力。',-22,20,3.1,true));
 add(S,seg(u,.5,.66),'bper8',afArrow(bx,oy,bx,by,AF_B,'B⊥','垂直于电流的分量 B⊥=Bsinθ，产生安培力。',16,4,3.4));
 add(S,seg(u,.6,.74),'ang8',{type:'afLines',lines:[afArc(ox,oy,58,0,th,18)],color:AF_GRAY,width:2,tip:'θ 是 B 与电流方向的夹角。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.62,.76),'anglab8',afText(ox+78,oy-25,'θ','tm','B 与 I 的夹角。'));
 add(S,seg(u,.68,.84),'f8',afSym(565,240,'out','F 垂直纸面向外','按电流方向与 B 的矢量积方向判断，本例中安培力垂直纸面向外。',22,AF_F,0,40));
 add(S,seg(u,.78,.94),'eq8',afCard(512,490,265,76,['F = I·l·B⊥','= I·l·B·sinθ'],'这是一般情况下安培力的大小。'));
});
step(13,'sinθ 决定大小：θ=0° 或 180° 时导线与磁场平行，受力为 0；θ=90° 时受力最大。千万不要把“平行”误记成最大。',(S,u)=>{
 afWipe(S,u);
 const x0=140,x1=560,y0=404,h=155;
 add(S,seg(u,.08,.22),'axis9',afLines([[[x0,y0],[x1,y0]],[[x0,y0],[x0,y0-h-35]]],AF_GRAY,2,'横轴为 θ，纵轴为 F/(I·l·B)=sinθ。'));
 const curve=[];for(let i=0;i<=80;i++){const th=i/80*Math.PI;curve.push([x0+(x1-x0)*i/80,y0-h*Math.sin(th)])}
 add(S,seg(u,.18,.5),'sin9',{type:'afLines',lines:[curve],color:AF_F,width:4,tip:'F 随 sinθ 变化。',x:0,y:0,w:680,h:540});
 const marks=[[0,'0'],[30,'½'],[90,'1'],[150,'½'],[180,'0']];
 marks.forEach((m,i)=>{
  const th=m[0]*Math.PI/180,x=x0+(x1-x0)*m[0]/180,y=y0-h*Math.sin(th);
  add(S,seg(u,.42+i*.045,.55+i*.045),'pt9'+i,{type:'dot',x,y,fill:i===2?AF_F:AF_GRAY,tip:`θ=${m[0]}°，sinθ=${m[1]}。`});
  add(S,seg(u,.46+i*.045,.58+i*.045),'ptl9'+i,afText(x,y0+21,m[0]+'°','tiny','角度刻度。'));
 });
 add(S,seg(u,.54,.7),'max9',afText(x0+(x1-x0)/2,y0-h-24,'θ=90°：最大 I·l·B','th','电流方向与磁场方向垂直时，sinθ=1。'));
 add(S,seg(u,.64,.8),'zero9a',afCard(169,147,245,96,['θ=0°：I 与 B 同向平行','sin0°=0','F=0'],'平行不是最大，而是不受力。'));
 add(S,seg(u,.7,.86),'zero9b',afCard(511,147,245,96,['θ=180°：反向平行','sin180°=0','F=0'],'反向平行同样不受力。'));
 add(S,seg(u,.84,1),'key9',afText(340,507,'一般式 F=I·l·B·sinθ 同时包含垂直最大和平行为零两个极端','th','看角度前先确认 θ 是 I 与 B 的夹角。'));
});

chapter('4 · 磁电式电流表');
step(14,'磁电式电流表利用通电线圈在磁场中受安培力而转动。沿图中电流方向，线圈左边受力向上、右边受力向下，两个方向相反的力形成力矩，安装在轴上的线圈便发生转动。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.06,.2),'n10',afBlock(137,280,86,230,AF_RED,'N','左侧磁极（示意）。','',18));
 add(S,seg(u,.06,.2),'s10',afBlock(543,280,86,230,AF_BLUE,'S','右侧磁极（示意）。','',18));
 add(S,seg(u,.12,.28),'b10a',afArrow(190,238,490,238,AF_B,'B','简化图中先看左右方向的磁场。',-16,-12,3));
 add(S,seg(u,.12,.28),'b10b',afArrow(190,322,490,322,AF_B,'B','上下两个箭头表示同一匀强方向。',-16,17,3));
 add(S,seg(u,.2,.36),'core10',{type:'afBlock',x:340,y:280,w:86,h:86,rx:43,fill:'#94a3b8',label:'铁芯',tip:'软铁圆柱；本步先看线圈受力转动。'});
 add(S,seg(u,.24,.4),'coil10',{type:'afCoil',x:340,y:280,w:190,h:142,angle:0,color:AF_I,label:'线圈',tip:'通电线圈，转轴垂直纸面。'});
 add(S,seg(u,.32,.46),'curdir10',afText(340,82,'线圈电流方向：左边 ⊙ 向外 · 右边 ⊗ 向里','tm','左右两边电流方向相反。'));
 add(S,seg(u,.36,.52),'cur10a',afSym(245,280,'out','','左边导线电流垂直纸面向外。',15,AF_I));
 add(S,seg(u,.36,.52),'cur10b',afSym(435,280,'in','','右边导线电流垂直纸面向里。',15,AF_I));
 add(S,seg(u,.5,.67),'fl10',afArrow(245,263,245,180,AF_F,'F 向上','按左手定则：左边电流向外、磁场向右，受力向上。',14,0,4));
 add(S,seg(u,.56,.72),'fr10',afArrow(435,297,435,380,AF_F,'F 向下','按左手定则：右边电流向里、磁场向右，受力向下。',14,0,4));
 add(S,seg(u,.68,.84),'tor10',{type:'afLines',lines:[afArc(340,280,122,118,32,28)],color:AF_PURPLE,width:3.5,tip:'两个力形成同向力矩，使线圈顺时针转动。',arrowFracs:[.95],headSize:8,x:0,y:0,w:680,h:540});
 add(S,seg(u,.82,1),'sum10',afCard(340,492,560,62,['左右两边受力相反 → 形成力矩 → 线圈绕轴转动'],'这就是磁电式电流表偏转的力学来源。'));
});
step(14,'实际电流表的两磁极装有极靴，中间有软铁圆柱，使极靴与圆柱间的磁场沿半径方向。线圈无论转到什么位置，其平面都跟磁感线平行；电流越大，安培力和力矩越大，螺旋弹簧形变也越大，最终在更大偏转角处平衡。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.05,.18),'n11',afBlock(126,280,78,244,AF_RED,'N','极靴与软铁圆柱共同形成辐向磁场。','',22));
 add(S,seg(u,.05,.18),'s11',afBlock(554,280,78,244,AF_BLUE,'S','右侧极靴。','',22));
 add(S,seg(u,.16,.36),'radial11',{type:'afRadial',x:340,y:280,r1:50,r2:108,count:12,tip:'辐向磁场：各处磁场沿半径方向。左右两侧的箭头总体由 N 指向 S。'});
 add(S,seg(u,.24,.4),'core11',{type:'afBlock',x:340,y:280,w:74,h:74,rx:37,fill:'#94a3b8',tip:'软铁圆柱。'});
 const ang=22*seg(u,.4,.62);
 add(S,seg(u,.3,.48),'coil11',{type:'afCoil',x:340,y:280,w:174,h:126,angle:ang,color:AF_I,tip:'线圈绕中心轴转动；为便于观察，图中偏转角适当放大。'});
 add(S,seg(u,.44,.62),'spring11',{type:'afSpring',x:340,y:280,r:31,turns:4.5,label:'螺旋弹簧',ly:76,tip:'螺旋弹簧变形后产生反抗转动的效果。'});
 add(S,seg(u,.5,.64),'corelab11',{type:'afBlock',x:340,y:280,w:46,h:21,rx:8,fill:'#94a3b8',label:'软铁',tip:'软铁圆柱；螺旋弹簧画在转轴位置以示结构关系。'});
 add(S,seg(u,.54,.7),'scale11',{type:'afLines',lines:[afArc(340,280,154,145,35,36)],color:AF_GRAY,width:3,tip:'表盘刻度弧。',x:0,y:0,w:680,h:540});
 const pa=(90-ang)*Math.PI/180,px=340+145*Math.cos(pa),py=280-145*Math.sin(pa);
 add(S,seg(u,.58,.76),'pointer11',afArrow(340,280,px,py,AF_PURPLE,'指针','线圈偏转带动指针；电流越大，偏转角越大。',8,-6,3.5));
 add(S,seg(u,.72,.9),'explain11',afCard(340,471,596,88,['辐向磁场：线圈平面始终与磁感线平行','电流越大 → 安培力矩越大 → 弹簧形变越大 → 偏转角越大','电流反向后，指针偏转方向也反向'],'所以从偏转角判断电流大小，从偏转方向判断电流方向。'));
});
step(12,'回顾本节：安培力方向用左手定则；大小在垂直时为 F=I·l·B，一般情形为 F=I·l·B·sinθ；平行时不受力；磁电式电流表正是利用通电线圈受安培力转动。下面到实验台亲手改变 I、B、l 和 θ 验证。',(S,u)=>{
 afWipe(S,u);
 add(S,seg(u,.04,.18),'r121',afCard(178,104,280,78,['方向','左手定则：B 入掌心','四指沿 I · 拇指即 F'],'左右手不能混用。'));
 add(S,seg(u,.16,.3),'r122',afCard(502,104,280,78,['垂直情形','F = I·l·B','θ=90° 时最大'],'I、l、B 分别成正比。'));
 add(S,seg(u,.28,.42),'r123',afCard(178,231,280,86,['一般情形','B⊥=Bsinθ · B//=Bcosθ','F = I·l·B·sinθ'],'只有垂直于电流的磁场分量产生力。'));
 add(S,seg(u,.4,.54),'r124',afCard(502,231,280,86,['平行情形','θ=0° 或 180°','sinθ=0，F=0'],'平行不是最大。'));
 add(S,seg(u,.52,.68),'r125',afCard(178,368,280,92,['磁电式电流表','辐向磁场 · 线圈受力矩','弹簧平衡后读出电流'],'偏转角看大小，偏转方向看电流方向。'));
 add(S,seg(u,.64,.8),'r126',afCard(502,368,280,92,['与已学内容衔接','磁感线：判断 B 的方向','磁感应强度：B=F/(Il) 的定义','洛伦兹力：下一节微观图景'],'本节承上启下。'));
 add(S,seg(u,.82,1),'go12',afText(340,506,'到实验台：先控制变量，再反转方向，最后转动电流表线圈','th','重点核对：方向是否随 I 或 B 反转，大小是否按 sinθ 变化。'));
});
