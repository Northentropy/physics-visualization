/* 磁场对运动电荷的作用力 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function lfHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('lfLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=lfHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('lfArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':lfHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('lfCharge',(it,T,o,tp)=>{
 const fill=it.q<0?'#2563eb':it.q>0?'#dc2626':'#64748b';
 const sign=it.q<0?'−':it.q>0?'+':'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r*2}" fill="${fill}" opacity=".11"/><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${sign?`<text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="white">${sign}</text>`:''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`;
});
registerType('lfGlow',(it,T,o,tp)=>{
 const c=it.color||'#facc15';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r*2.2}" fill="${c}" opacity=".2"/><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${c}" opacity=".92" stroke="var(--border-strong)" stroke-width="1"/></g>`;
});
registerType('lfCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('lfZField',(it,T,o,tp)=>{
 const out=it.out!==false;
 let s=`<g${o}${tp}>`;
 for(const p of it.points){
  const x=p[0],y=p[1];
  s+=out?`<circle cx="${x}" cy="${y}" r="${it.r||4}" fill="${it.color}"/>`:`<path d="M${x-5} ${y-5} L${x+5} ${y+5} M${x+5} ${y-5} L${x-5} ${y+5}" stroke="${it.color}" stroke-width="${it.width||2}" stroke-linecap="round"/>`;
 }
 return s+`</g>`;
});
registerType('lfHand',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 const fingers=[[34,-20],[38,-8],[38,4],[34,16]];
 let s=`<g${o}${tp}><ellipse cx="${x}" cy="${y}" rx="34" ry="39" fill="#f8c9a8" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 for(const f of fingers){
  s+=`<rect x="${x+20}" y="${y+f[1]-5}" width="42" height="11" rx="5.5" fill="#f8c9a8" stroke="var(--border-strong)" stroke-width="1.1"/>`;
 }
 s+=`<path d="M${x+7} ${y-25} L${x+18} ${y-72}" stroke="var(--border-strong)" stroke-width="17" stroke-linecap="round" fill="none"/>`;
 s+=`<path d="M${x+7} ${y-25} L${x+18} ${y-72}" stroke="#f8c9a8" stroke-width="14" stroke-linecap="round" fill="none"/>`;
 s+=`<path d="M${x-11} ${y-11} L${x+1} ${y+1} M${x+1} ${y-11} L${x-11} ${y+1}" stroke="#0891b2" stroke-width="2.4" stroke-linecap="round"/>`;
 s+=`<line x1="${x+56}" y1="${y+17}" x2="${x+80}" y2="${y+48}" stroke="var(--border-strong)" stroke-width="1.2"/><line x1="${x+15}" y1="${y-66}" x2="${x-13}" y2="${y-78}" stroke="var(--border-strong)" stroke-width="1.2"/>`;
 s+=T(x+96,y+66,'四指','tiny','middle')+T(x-32,y-82,'拇指','tiny','middle')+T(x-3,y+58,'⊗ 磁感线进入掌心','tiny','middle');
 return s+'</g>';
});

const LF_POS='#dc2626',LF_NEG='#2563eb',LF_B='#0891b2',LF_FORCE='#ea580c',LF_V='#7c3aed',LF_GREEN='#059669',LF_GRAY='#64748b',LF_AMBER='#d97706';
const lfWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const lfText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const lfCard=(x,y,w,h,rows,tip='')=>({type:'lfCard',x,y,w,h,rows,tip});
const lfArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'lfArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const lfCharge=(x,y,r,q,label,tip,lx,ly)=>({type:'lfCharge',x,y,r,q,label,tip,lx,ly});
const lfLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'lfLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const lfZ=(points,out=true,color=LF_B,tip='')=>({type:'lfZField',points,out,color,tip,x:0,y:0,w:680,h:540});
const lfCurve=(x1,y1,cx,cy,x2,y2,n=22)=>{const pts=[];for(let i=0;i<=n;i++){const f=i/n,a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;pts.push([a*x1+b*cx+c*x2,a*y1+b*cy+c*y2])}return pts};
const lfGridSymbols=(x0,y0,dx,dy,nx,ny,skipX=340,skipY=250,skipR=62)=>{
 const pts=[];for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++){const x=x0+ix*dx,y=y0+iy*dy;if(Math.hypot(x-skipX,y-skipY)>skipR)pts.push([x,y])}return pts;
};

chapter('1 · 电子束先给出答案');
step(12,'磁场能推动通电导线；而电流是电荷定向移动形成的。把这两件事放在一起，自然要问：磁场对每一个运动电荷本身有作用力吗？',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'wire1',lfLines([[[90,235],[590,235]]],LF_AMBER,7,'通电直导线。电流方向按正电荷定向移动方向画。',false,true,[.55]));
 for(let i=0;i<5;i++){
  const x=125+i*88+50*u;
  add(S,seg(u,.16+i*.025,.38+i*.025),'q1'+i,lfCharge(x,235,10,1,'','导线中定向移动的电荷；动画只表示净定向漂移，不表示真实速率。',x,266));
 }
 add(S,seg(u,.32,.5),'i1',lfArrow(425,205,525,205,LF_AMBER,'电流 I','电流方向与正电荷定向移动方向相同。',6,-14));
 add(S,seg(u,.42,.62),'b1',lfZ(lfGridSymbols(132,105,86,64,6,4,340,235,55).filter(p=>Math.abs(p[1]-235)>24),false,LF_B,'叉号表示磁场垂直纸面向内。'));
 add(S,seg(u,.52,.7),'f1',lfArrow(340,214,340,137,LF_FORCE,'安培力','通电导线整体受到磁场作用力。',12,-6,4.2));
 add(S,seg(u,.7,.95),'qcard1',lfCard(340,438,570,90,['宏观看：整根导线受力','微观看：导线中有许多定向移动的电荷','单个运动电荷受力吗？'],'这正是本节的问题。'));
});
step(13,'教材演示：真空玻璃管中的阴极发射电子，电子经电场加速后形成扁平电子束。没有磁场时，电子束径迹是一条直线。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'tube2',box(86,146,508,120,'frame','','抽成真空的玻璃管（示意）。'));
 add(S,seg(u,.12,.26),'cath2',box(105,180,38,52,'fill','阴极','阴极连接高压电源负极，发射电子。'));
 add(S,seg(u,.12,.26),'ano2',box(203,174,42,64,'fill','阳极','电子在电场加速下飞向阳极。'));
 add(S,seg(u,.2,.36),'slit2',lfLines([[[258,174],[258,238]],[[270,174],[270,238]],[[258,196],[270,196]]],LF_GRAY,2.4,'挡板上的扁平狭缝让电子形成扁平电子束。'));
 add(S,seg(u,.28,.46),'beam2',lfLines([[[272,206],[564,206]]],LF_GREEN,4,'没有磁场时，电子束径迹是一条直线。',false,true,[.55]));
 for(let i=0;i<4;i++)add(S,seg(u,.38+i*.04,.55+i*.04),'e2'+i,lfCharge(316+i*58,206,8,-1,'','蓝色小圆表示电子。',0,0));
 add(S,seg(u,.48,.66),'screen2',lfLines([[[555,168],[572,244]]],LF_AMBER,5,'长条形荧光板稍稍倾斜，电子束掠射后显示径迹。'));
 add(S,seg(u,.66,.9),'note2',lfCard(340,426,560,88,['先看不加磁场','没有磁场力作用，不发生弯曲','径迹：一条直线'],'教材脚注说明：狭缝形成扁平电子束，倾斜荧光板用于显示径迹。'));
 add(S,seg(u,.9,1),'fix2',lfText(340,505,'电子带负电：后面判断方向时这一点非常关键','th','电子的电荷符号不是细节，而是方向判断的一半。'));
});
step(13,'在电子束路径上施加磁场，径迹会弯曲；把磁场方向反过来，弯曲方向也反过来。运动电荷在磁场中受到的力叫作洛伦兹力。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.05,.18),'tube3in',box(35,112,285,176,'frame','','原情形：真空玻璃管示意。'));
 add(S,seg(u,.1,.22),'title3in',lfText(178,98,'原情形：B 向纸内','th','左右两幅图对照同一电子束在两种相反磁场中的偏转。'));
 add(S,seg(u,.14,.28),'b3in',lfZ([[82,145],[126,145],[262,145],[82,205],[262,205],[82,265],[126,265],[262,265]],false,LF_B,'叉号表示磁场垂直纸面向内。'));
 const down=lfCurve(66,196,172,196,294,238,24),up=lfCurve(391,196,497,196,619,153,24);
 add(S,seg(u,.22,.4),'beam3in',lfLines([down],LF_GREEN,4,'电子束在垂直纸面向内的磁场中向下弯曲。',false,true,[.65]));
 add(S,seg(u,.34,.5),'f3in',lfArrow(178,196,178,238,LF_FORCE,'F','电子带负电；B 向纸内时受力向下。',9,5,4));
 add(S,seg(u,.44,.58),'label3in',lfText(178,323,'⊗ 向纸内：电子束向下弯','tm','这是磁场反向前看到的原情形。'));
 add(S,seg(u,.5,.64),'tube3out',box(360,112,285,176,'frame','','磁场反向后的真空玻璃管示意。'));
 add(S,seg(u,.54,.66),'title3out',lfText(503,98,'磁场反向：B 向纸外','th','只反转磁场，电子入射方向不变。'));
 add(S,seg(u,.58,.7),'b3out',lfZ([[407,145],[451,145],[587,145],[407,205],[587,205],[407,265],[451,265],[587,265]],true,LF_B,'圆点表示磁场垂直纸面向外。'));
 add(S,seg(u,.62,.78),'beam3out',lfLines([up],LF_V,4,'磁场反向后，电子束向相反方向弯曲。',false,true,[.65]));
 add(S,seg(u,.7,.84),'f3out',lfArrow(503,196,503,154,LF_FORCE,'F','电子带负电；B 向纸外时受力向上。',9,-5,4));
 add(S,seg(u,.76,.88),'label3out',lfText(503,323,'⊙ 向纸外：电子束向上弯','tm','磁场方向反过来，弯曲方向也反过来。'));
 add(S,seg(u,.84,1),'def3',lfCard(340,434,570,92,['运动电荷在磁场中受到的力','叫作洛伦兹力','安培力是大量运动电荷所受洛伦兹力的宏观表现'],'教材定义。'));
});

chapter('2 · 方向：左手定则与负电荷');
step(13,'正电荷向右运动、磁场垂直纸面向内时，洛伦兹力向上。关键是：力同时垂直于速度方向和磁感应强度方向，三者涉及三维空间，不能都画成同一直线。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'b4',lfZ(lfGridSymbols(90,96,92,72,6,4,280,250,76).filter(p=>!(p[0]>430&&p[1]<230)),false,LF_B,'叉号表示 B 垂直纸面向内。'));
 add(S,seg(u,.16,.3),'q4',lfCharge(280,250,17,1,'正电荷 q','正电荷向右运动。',280,294));
 add(S,seg(u,.26,.42),'v4',lfArrow(280,250,388,250,LF_V,'v','速度向右。',8,-14,4));
 add(S,seg(u,.4,.58),'f4',lfArrow(280,250,280,154,LF_FORCE,'F','正电荷在图示情况下受力向上。',12,-5,4.2));
 add(S,seg(u,.5,.66),'perp41',lfLines([[[280,224],[304,224],[304,250]]],LF_GRAY,1.7,'直角标记：F 垂直 v。'));
 add(S,seg(u,.58,.74),'axis4',lfCard(544,158,200,122,['三维约定','x：向右','y：向上','z：垂直纸面向外','所以 ⊗ 是 −z'],'正视图只能直接画 x、y；z 方向用⊙/⊗表示。'));
 add(S,seg(u,.72,.95),'rule4',lfCard(340,443,570,84,['洛伦兹力方向','与运动方向垂直','也与磁感应强度方向垂直'],'“不在一条直线上，也不都在一个平面里”是磁场力判断的难点。'));
});
step(14,'教材给出左手定则：伸开左手，使拇指与其余四指垂直，并且都与手掌在同一个平面内；让磁感线从掌心垂直进入，四指指向正电荷运动方向，拇指所指方向就是正电荷所受洛伦兹力方向。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.08,.24),'hand5',{type:'lfHand',x:230,y:252,tip:'左手示意。手掌画法为教学简化，重点是三个方向关系。'});
 add(S,seg(u,.2,.38),'b5',lfZ([[112,330],[154,360],[198,392]],false,LF_B,'叉号表示磁场垂直纸面向内。'));
 add(S,seg(u,.24,.42),'blab5',lfText(112,423,'⊗ B 垂直进入掌心（指向纸内）','tm','掌心朝向纸外时，指向纸内的磁感线从掌心进入。'));
 add(S,seg(u,.34,.5),'v5',lfArrow(276,250,372,250,LF_V,'v','四指指向正电荷运动方向。',8,-14,4));
 add(S,seg(u,.48,.66),'f5',lfArrow(248,181,248,95,LF_FORCE,'拇指 → F','拇指方向就是正电荷所受洛伦兹力方向。',11,-4,4.2));
 add(S,seg(u,.58,.78),'steps5',lfCard(535,284,210,136,['左手三步','1 磁感线进掌心','2 四指顺正电荷 v','3 拇指就是 F','拇指⊥四指，与手掌同平面'],'教材图1.2-2的左手定则。'));
 add(S,seg(u,.78,1),'warn5',lfText(340,505,'是左手，不是右手；四指先指“正电荷”的运动方向','th','负电荷下一步单独处理，不能机械套用。'));
});
step(14,'最容易错的是负电荷：磁场和速度都不变时，负电荷受力方向与正电荷相反。也可以这样用左手：让四指指向负电荷运动的反方向，拇指就直接给出受力方向。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'b6a',lfZ([[110,105],[180,105],[110,170],[180,170],[110,235],[180,235]],false,LF_B,'两组情境的磁场均垂直纸面向内。'));
 add(S,seg(u,.06,.2),'b6b',lfZ([[500,105],[570,105],[500,170],[570,170],[500,235],[570,235]],false,LF_B,'两组情境的磁场均垂直纸面向内。'));
 add(S,seg(u,.14,.3),'qp6',lfCharge(145,278,15,1,'正电荷','先看正电荷。',145,316));
 add(S,seg(u,.14,.3),'qn6',lfCharge(535,278,15,-1,'负电荷','再看负电荷。',535,316));
 add(S,seg(u,.25,.4),'vp6',lfArrow(145,278,238,278,LF_V,'v','两者速度都向右。',8,-13,3.8));
 add(S,seg(u,.25,.4),'vnreal6',lfArrow(535,263,617,263,LF_V,'v 向右','负电荷本身仍向右运动。',-8,-12,3.8));
 add(S,seg(u,.31,.47),'vnhand6',lfArrow(535,295,448,295,LF_GREEN,'四指向左','若直接使用左手，负电荷的四指要指向运动反方向。',-11,17,3.2));
 add(S,seg(u,.39,.55),'fp6',lfArrow(145,278,145,184,LF_FORCE,'F₊ 上','正电荷受力向上。',11,-4,4));
 add(S,seg(u,.48,.66),'fn6',lfArrow(535,278,535,356,LF_FORCE,'F₋ 下','负电荷受力与正电荷相反。',11,4,4));
 add(S,seg(u,.56,.73),'same6',lfArrow(292,278,388,278,LF_GREEN,'同一 v、同一 B','只把正电荷换成负电荷。',-35,-17,3,true));
 add(S,seg(u,.72,1),'rule6',lfCard(340,459,600,82,['负电荷两种等价做法','① 先按正电荷判，再把结果反向','② 四指直接指向负电荷运动反方向'],'方向判断错了，后面圆周运动、速度选择器都会连环错。'));
});
step(12,'用四个快问快答固定方向：同一磁场中，正电荷向右受力向上、向上受力向左；负电荷向右受力向下；磁场反向后，正电荷向右也受力向下。',(S,u)=>{
 lfWipe(S,u);
 const cases=[
  [170,150,'+q','v→','F↑',0,-1],
  [510,150,'+q','v↑','F←',-1,0],
  [170,365,'−q','v→','F↓',0,1],
  [510,365,'+q','v→','B反向 F↓',0,1]
 ];
 cases.forEach((c,i)=>{
  const[x,y,q,vl,fl,fx,fy]=c;
  add(S,seg(u,.06+i*.04,.2+i*.04),'box7'+i,box(x-122,y-74,244,132,'frame','','快问快答小图。'));
  add(S,seg(u,.14+i*.04,.28+i*.04),'b7'+i,lfZ([[x-72,y-42],[x-24,y-42],[x+24,y-42]],i===3,LF_B,i===3?'⊙表示磁场垂直纸面向外。':'⊗表示磁场垂直纸面向内。'));
  add(S,seg(u,.2+i*.04,.34+i*.04),'q7'+i,lfCharge(x,y,13,q==='+q'?1:-1,q,q==='+q'?'正电荷':'负电荷',x+34,y+36));
  add(S,seg(u,.28+i*.04,.42+i*.04),'v7'+i,lfArrow(x,y,i===1?x:x+66,i===1?y-66:y,LF_V,vl,'速度方向。',i===1?10:5,i===1?-4:-12,3.4));
  add(S,seg(u,.46+i*.05,.64+i*.05),'f7'+i,lfArrow(x,y,x+fx*48,y+fy*48,LF_FORCE,fl,'受力方向。',fx?7:10,fy>0?5:-7,4));
 });
 add(S,seg(u,.78,1),'note7',lfText(340,505,'判方向时先写清 q 的正负、v、B 三项，再动用左手','th','不要凭“看起来应该往哪边弯”猜。'));
});

chapter('3 · 大小：从安培力推出 qvB');
step(15,'沿教材的推导链条：取一段长 L=vt 的导线，设单位体积内定向运动电荷数为 n、每个电荷量为 q、横截面积为 S。时间 t 内通过横截面的电荷数是 N=nSvt，所以电流 I=nqvS。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'wire8',box(115,160,410,92,'frame','','静止导线中的一段，长度取 L=vt。'));
 add(S,seg(u,.14,.28),'sect8',lfLines([[[146,146],[146,268]],[[146,146],[183,128],[183,234],[146,268]],[[183,128],[183,234]]],LF_GRAY,1.8,'左端横截面 S 的斜投影。'));
 add(S,seg(u,.2,.34),'len8',lfArrow(146,286,505,286,LF_GRAY,'L = vt','取长度为 vt 的一段：时间 t 内，这段中的定向电荷恰好通过一个端面。',-20,18,2.8));
 for(let i=0;i<12;i++){
  const x=190+(i%6)*48,y=185+Math.floor(i/6)*38;
  add(S,seg(u,.26+(i%6)*.018,.48+(i%6)*.018),'p8'+i,lfCharge(x,y,7,1,'','推导中先认为定向运动电荷是正电荷，结果具有普遍性。',0,0));
 }
 add(S,seg(u,.34,.48),'v8',lfArrow(232,132,322,132,LF_V,'v','定向运动速度都按 v 处理。',8,-11,3));
 add(S,seg(u,.45,.62),'n8',lfCard(190,405,280,116,['粒子数','N = nSvt','n：单位体积粒子数','S：横截面积'],'这段体积是 S·vt。'));
 add(S,seg(u,.58,.78),'i8',lfCard(490,405,280,116,['通过电荷量','Q = Nq','I = Q/t','所以 I = nqvS'],'教材“思考与讨论”的第1步。'));
 add(S,seg(u,.82,1),'note8',lfText(340,505,'这里只追踪推导链条；n、S、t 最后都会消去','tm','下一屏把它们代入安培力。'));
});
step(15,'这段导线垂直磁场时，安培力 F安=ILB。代入 I=nqvS、L=vt，得 F安=(nSvt)·qvB=N·qvB；平均到每个运动电荷，洛伦兹力就是 F=qvB。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.05,.2),'wire9',lfLines([[[105,185],[330,185]]],LF_AMBER,8,'这段通电导线处在垂直纸面向内的匀强磁场中。',false,true,[.6]));
 add(S,seg(u,.12,.24),'b9',lfZ(lfGridSymbols(112,104,74,58,4,4,218,185,48),false,LF_B,'导线中电荷定向运动方向与磁场垂直。'));
 add(S,seg(u,.2,.34),'fa9',lfArrow(218,165,218,92,LF_FORCE,'F安','整段导线受到的安培力。',12,-4,4));
 for(let i=0;i<5;i++)add(S,seg(u,.25+i*.02,.42+i*.02),'q9'+i,lfCharge(140+i*38,185,7,1,'','每个定向运动电荷。',0,0));
 add(S,seg(u,.36,.52),'eq91',lfCard(505,120,250,92,['整段导线','F安 = ILB','I = nqvS，L = vt'],'代入安培力表达式。'));
 add(S,seg(u,.5,.66),'eq92',lfCard(505,246,250,96,['F安 = nqvS·vt·B','= (nSvt)·qvB','= N·qvB'],'N 是这段导线中的定向电荷数。'));
 add(S,seg(u,.64,.8),'eq93',lfCard(505,374,250,96,['每个电荷','F洛 = F安/N','= qvB','v⊥B 时成立'],'中间量 n、S、t 都消去了。'));
 add(S,seg(u,.78,.94),'micro9',lfArrow(333,185,386,185,LF_GREEN,'分到每个电荷','安培力是大量洛伦兹力的矢量和。',-42,20,3.4));
 add(S,seg(u,.9,1),'gen9',lfText(340,507,'推导时把运动电荷当作正电荷；所得大小关系具有普遍性','tm','负电荷只影响方向，不影响这个大小公式。'));
});
step(13,'电荷运动方向与磁场方向垂直时 F=qvB。一般夹角为 θ 时，只有垂直于 B 的速度分量 vsinθ 参与磁偏转，所以 F=qvBsinθ；v 与 B 平行或反平行时不受力。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'b10',lfArrow(150,285,565,285,LF_B,'B','磁场水平向右。',8,-13,3.6));
 const th=52*Math.PI/180,vx=Math.cos(th),vy=Math.sin(th);
 add(S,seg(u,.16,.3),'q10',lfCharge(245,285,15,1,'q','正电荷以速度 v 斜向上运动。',220,318));
 add(S,seg(u,.25,.42),'v10',lfArrow(245,285,245+118*vx,285-118*vy,LF_V,'v','速度与 B 的夹角为 θ。',7,-9,4));
 add(S,seg(u,.34,.48),'ang10',lfLines([Array.from({length:13},(_,i)=>{const a=th*i/12;return[245+48*Math.cos(a),285-48*Math.sin(a)]})],LF_GRAY,1.7,'θ 是 v 与 B 的夹角。'));
 add(S,seg(u,.42,.58),'vpar10',lfArrow(245,285,245+118*vx,285,LF_GREEN,'v∥','平行于 B 的分量不产生洛伦兹力。',-5,17,3,true));
 add(S,seg(u,.48,.64),'vperp10',lfArrow(245+118*vx,285,245+118*vx,285-118*vy,LF_FORCE,'v⊥','垂直于 B 的分量决定磁力大小。',18,38,3,true));
 add(S,seg(u,.56,.74),'eq10',lfCard(520,150,230,112,['v⊥B 时','F = qvB','一般夹角 θ','F = qvBsinθ'],'计算大小时 q 取电荷量绝对值。'));
 add(S,seg(u,.7,.86),'zero10',lfCard(520,390,230,88,['θ=0° 或 180°','sinθ=0','v∥B：不受洛伦兹力'],'“进了磁场”不等于“一定受力”。'));
 add(S,seg(u,.82,.92),'unit10',lfText(340,481,'单位：F 牛(N)，q 库(C)，v 米每秒(m/s)，B 特斯拉(T)','tm','教材公式与单位。'));
 add(S,seg(u,.9,1),'exercise10',lfText(340,508,'教材练习核对：(1.6×10⁻¹⁹ C)(3.0×10⁶ m/s)(0.10 T)=4.8×10⁻¹⁴ N','tm','垂直入射时直接代入 F=qvB。'));
});
step(13,'洛伦兹力始终垂直于速度方向，所以磁场力不做功：它只改变速度方向，不改变速度大小。若粒子只受垂直于速度的这个力，速率不变，这正是下一节圆周运动的基础。',(S,u)=>{
 lfWipe(S,u);
 const cx=275,cy=260,r=95;
 add(S,seg(u,.05,.18),'b11',lfZ(lfGridSymbols(105,105,76,82,4,4,cx,cy,105),false,LF_B,'正电荷在垂直纸面向内的匀强磁场中偏转；叉号表示 B 向纸内。'));
 const arc=[];for(let i=0;i<=42;i++){const a=-.15+i/42*1.8;arc.push([cx+r*Math.cos(a),cy-r*Math.sin(a)])}
 add(S,seg(u,.08,.24),'path11',lfLines([arc],LF_GREEN,3,'只受磁场力时的局部运动轨迹示意。',false,true,[.45,.8]));
 const idx=25,p=arc[idx];
 add(S,seg(u,.2,.34),'q11',lfCharge(p[0],p[1],13,1,'','运动电荷。',0,0));
 const tang=Math.atan2(-(arc[idx+1][1]-arc[idx-1][1]),arc[idx+1][0]-arc[idx-1][0]);
 const tvx=Math.cos(tang),tvy=-Math.sin(tang);
 add(S,seg(u,.3,.45),'v11a',lfArrow(p[0],p[1],p[0]+82*(arc[idx+1][0]-arc[idx-1][0])/Math.hypot(arc[idx+1][0]-arc[idx-1][0],arc[idx+1][1]-arc[idx-1][1]),p[1]+82*(arc[idx+1][1]-arc[idx-1][1])/Math.hypot(arc[idx+1][0]-arc[idx-1][0],arc[idx+1][1]-arc[idx-1][1]),LF_V,'v','速度沿轨迹切线。',8,-10,4));
 const dx=cx-p[0],dy=cy-p[1],dl=Math.hypot(dx,dy);
 add(S,seg(u,.4,.56),'f11',lfArrow(p[0],p[1],p[0]+72*dx/dl,p[1]+72*dy/dl,LF_FORCE,'F','洛伦兹力指向轨迹弯曲的一侧。',8,8,4));
 add(S,seg(u,.52,.68),'right11',lfText(p[0]+8,p[1]-30,'F ⟂ v','th','力和速度始终垂直。'));
 add(S,seg(u,.62,.8),'work11',lfCard(520,150,230,104,['一小段位移沿 v','W = Fs·cos90°','= 0','磁场力不做功'],'速率不变；动能不因磁场力改变。'));
 add(S,seg(u,.76,.94),'speed11',lfCard(175,448,270,82,['速度箭头长度不变','方向不断改变','速率不变'],'不要把“偏转”误当成“变快”。'));
 add(S,seg(u,.84,1),'next11',lfText(505,465,'下一节：它可充当向心力 → 匀速圆周运动','th','本节只建立方向、大小和不做功三个基础。'));
});

chapter('4 · 应用：电子束磁偏转');
step(14,'显像管中，电子枪发射高速电子撞击荧光屏发光。没有偏转磁场时电子束打在中心 O；管颈处的偏转线圈产生磁场，使电子束偏离中心。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'gun12',box(72,210,88,54,'frame','电子枪','电子枪发射高速电子。'));
 add(S,seg(u,.12,.25),'coil12a',box(175,178,54,42,'fill','','管颈偏转线圈。'));
 add(S,seg(u,.12,.25),'coil12b',box(175,256,54,42,'fill','','管颈偏转线圈。'));
 add(S,seg(u,.24,.38),'coillab12',lfText(202,169,'偏转线圈','tiny','管颈处上下两组线圈产生可控制的偏转磁场。'));
 add(S,seg(u,.18,.34),'neck12',lfLines([[[160,221],[270,221]],[[160,258],[270,258]],[[270,221],[324,166]],[[270,258],[324,316]]],LF_GRAY,2.6,'显像管外形俯视简化图。'));
 const beam=[[160,239],[350,239]];
 add(S,seg(u,.28,.42),'beam12',lfLines([beam],LF_GREEN,4,'没有磁场时，电子束沿直线打到中心 O。',false,true,[.65]));
 const scr=lfCurve(324,155,380,238,324,325,26);
 add(S,seg(u,.34,.48),'scr12',lfLines([scr],LF_AMBER,5,'荧光屏的俯视弧线。'));
 add(S,seg(u,.44,.56),'o12',lfCharge(352,239,6,0,'','中心点 O。',0,0));
 add(S,seg(u,.48,.6),'olead12',lfLines([[[347,246],[341,258]]],LF_GRAY,1.4,'中心点 O 标注引线。'));
 add(S,seg(u,.5,.62),'olab12',lfText(319,268,'中心 O','tm','没有偏转磁场时电子束打在这里。'));
 add(S,seg(u,.52,.64),'a12',lfText(346,177,'A','th','俯视图上方位置 A；教材说明这代表水平方向偏离中心。'));
 add(S,seg(u,.52,.64),'b12',lfText(346,305,'B','th','俯视图下方位置 B。'));
 add(S,seg(u,.64,.82),'why12',lfCard(340,438,570,82,['很细的一束电子只能点亮一个点','要让整个屏发光，就必须用磁场使电子束偏转','偏转方向和强弱由偏转线圈控制'],'显像管是教材中的历史应用案例。'));
});
step(14,'电子带负电。俯视图中电子向右运动：要打到上方 A，电子受力要向上，因此偏转磁场应垂直纸面向外；要打到下方 B，磁场应垂直纸面向内。由 B 点逐渐移到 A 点时，磁场先减弱到零，再反向增强。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.05,.18),'base13',lfText(340,45,'显像管原理俯视图：页面上下表示水平偏转方向','th','严格按教材图1.2-7的俯视关系分析。'));
 add(S,seg(u,.08,.22),'gun13',box(65,222,76,48,'frame','电子枪','电子向右运动。'));
 add(S,seg(u,.14,.28),'scr13',lfLines([lfCurve(390,126,448,246,390,366,30)],LF_AMBER,5,'荧光屏。'));
 add(S,seg(u,.2,.34),'a13lab',lfText(420,158,'A','th','荧光屏上方落点 A。'));
 add(S,seg(u,.2,.34),'o13lab',lfText(422,246,'O','th','荧光屏中心 O。'));
 add(S,seg(u,.2,.34),'b13lab',lfText(420,335,'B','th','荧光屏下方落点 B。'));
 const phase=seg(u,.3,.62);
 const upward=lfCurve(142,246,270,244,404,159,28);
 const downward=lfCurve(142,246,270,248,404,333,28);
 add(S,seg(u,.2,.38),'beamup13',lfLines([upward],LF_GREEN,4,'向 A 偏转：电子受力向上。',false,true,[.65]));
 add(S,seg(u,.27,.42),'zout13',lfZ([[222,145],[278,145],[334,145],[222,199],[278,199],[334,199]],true,LF_B,'⊙表示偏转磁场垂直纸面向外。'));
 add(S,seg(u,.38,.55),'fa13',lfArrow(306,232,306,169,LF_FORCE,'电子受力向上','电子带负电；若按正电荷判断会向下，所以电子实际受力向上。',-8,-9,3.8));
 add(S,seg(u,.4,.56),'outlab13',lfText(210,126,'打到 A 的情形：⊙ B 向外','tiny','圆点表示磁场垂直纸面向外，这是打到 A 所需的情形。'));
 if(phase>.35){
  add(S,seg(u,.58,.72),'beamdn13',lfLines([downward],LF_V,3.2,'向 B 偏转：磁场反向后，电子受力向下。',true,true,[.65]));
  add(S,seg(u,.64,.78),'zin13',lfZ([[222,292],[278,292],[334,292]],false,LF_B,'⊗表示偏转磁场垂直纸面向内。'));
 add(S,seg(u,.68,.82),'inlab13',lfText(205,365,'打到 B 的情形：⊗ B 向内','tiny','叉号表示磁场垂直纸面向内，这是打到 B 所需的情形。'));
 }
 add(S,seg(u,.72,.92),'ans13',lfCard(515,432,275,98,['A：B 垂直纸面向外','O：偏转磁场为 0','B：B 垂直纸面向内','B→A：先减弱，再反向增强'],'由左手定则和电子负电性推出。'));
 add(S,seg(u,.88,1),'warn13',lfText(340,508,'若把电子当正电荷，A、B 两处的磁场方向会全部判反','th','这是本节底线错误。'));
});
step(12,'实际显像管在水平和竖直方向都有偏转磁场，方向、强弱不断变化，电子束在荧光屏上扫描。教材指出：从最上一行到最下一行扫描一遍叫作一场，电视机显像管每秒进行 50 场扫描。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.06,.2),'tv14',box(110,88,460,300,'frame','','显像管荧光屏示意。'));
 add(S,seg(u,.1,.24),'inner14',box(140,116,400,266,'frame','','发光区域。'));
 for(let i=0;i<8;i++){
  const y=140+i*29;
  const pts=[[178,y],[500,y+14]];
  const prog=seg(u,.18+i*.055,.36+i*.055);
  add(S,prog,'scan14'+i,lfLines([pts],LF_GREEN,2.4,'扫描线：光点在水平与竖直偏转磁场共同作用下不断移动。',false,true,[.5]));
 }
 const scanp=Math.min(.999,seg(u,.18,.74)),row=Math.floor(scanp*8),frac=scanp*8-row;
 const spoty=140+row*29+14*frac,spotx=178+322*frac;
 add(S,seg(u,.22,.9),'spot14',{type:'lfGlow',x:spotx,y:spoty,r:8,color:'#facc15',tip:'电子束打出的发光光斑；光斑不是电荷符号。'});
 add(S,seg(u,.68,.86),'coils14',lfCard(520,436,230,82,['管颈处','水平偏转磁场','竖直偏转磁场','都在随时间变化'],'两套偏转共同控制落点。'));
 add(S,seg(u,.82,1),'rate14',lfCard(190,459,245,70,['一场 = 扫完一整屏','显像管电视','每秒 50 场'],'教材数据。'));
});

chapter('5 · 回顾');
step(12,'回顾本节：洛伦兹力是运动电荷在磁场中受到的力；方向用左手定则，负电荷反向；v⊥B 时 F=qvB，一般情形 F=qvBsinθ；v∥B 不受力；磁场力不做功，只改变速度方向。下面到实验台亲手核对。',(S,u)=>{
 lfWipe(S,u);
 add(S,seg(u,.05,.2),'r151',lfCard(178,104,280,82,['现象','电子束在磁场中偏转','安培力是宏观表现'],'实验与微观解释。'));
 add(S,seg(u,.17,.32),'r152',lfCard(502,104,280,82,['方向','左手定则','负电荷：结果反向'],'四指也可指负电荷运动反方向。'));
 add(S,seg(u,.3,.46),'r153',lfCard(178,242,280,90,['大小','v⊥B：F=qvB','一般：F=qvBsinθ','v=0 或 v∥B：F=0'],'v=0 或 v∥B 时 F=0。'));
 add(S,seg(u,.44,.6),'r154',lfCard(502,242,280,90,['能量','F ⟂ v','磁场力不做功','只改方向不改速率'],'下一节圆周运动的基础。'));
 add(S,seg(u,.58,.74),'r155',lfCard(178,386,280,88,['应用','显像管电子束磁偏转','方向、强弱不断变化形成扫描'],'历史应用案例。'));
 add(S,seg(u,.72,.88),'r156',lfCard(502,386,280,88,['实验台重点','负电荷方向判断','v∥B 与 sinθ','三维方向分解'],'用任务卡逐项完成。'));
 add(S,seg(u,.86,1),'go15',lfText(340,506,'到实验台：先固定同一组 v、B，只切换正负电荷','th','如果方向不反转，说明判断链条还没打通。'));
});
