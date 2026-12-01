/* 反冲现象与火箭 · 分步导览。画面状态随时间逐帧重建。 */
registerType('rcLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('rcArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labX??(it.x2+(it.lx??10)),it.labY??(it.y2+(it.ly??-10)),it.label,it.lc||'tm'):''}</g>`});
registerType('rcCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||22,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`});
registerType('rcBall',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.4"/>${it.label?T(it.x,it.y,it.label,'tm'):''}${it.cap?T(it.capX??it.x,it.capY??(it.y+it.r+17),it.cap,'ts'):''}</g>`,{centered:true});
registerType('rcRocket',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||36,h=it.h||92,fl=it.flame||0;
 return `<g${o}${tp}><path d="M${x} ${y-h/2-20} C${x-w*.42} ${y-h/2+4} ${x-w/2} ${y-h/2+16} ${x-w/2} ${y+h/2-12} L${x+w/2} ${y+h/2-12} C${x+w/2} ${y-h/2+16} ${x+w*.42} ${y-h/2+4} ${x} ${y-h/2-20} Z" fill="${it.fill||'#e2e8f0'}" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${x}" cy="${y-h*.2}" r="${w*.22}" fill="#7dd3fc" stroke="var(--border-strong)"/><path d="M${x-w/2} ${y+h/2-20} L${x-w/2-15} ${y+h/2+13} L${x-w/2+2} ${y+h/2+5} Z" fill="#dc2626"/><path d="M${x+w/2} ${y+h/2-20} L${x+w/2+15} ${y+h/2+13} L${x+w/2-2} ${y+h/2+5} Z" fill="#dc2626"/>${fl>1?`<path d="M${x-w*.28} ${y+h/2+2} C${x-w*.36} ${y+h/2+fl*.45} ${x-w*.08} ${y+h/2+fl*.72} ${x} ${y+h/2+fl} C${x+w*.08} ${y+h/2+fl*.72} ${x+w*.36} ${y+h/2+fl*.45} ${x+w*.28} ${y+h/2+2} Z" fill="#f97316" opacity=".88"/><path d="M${x-w*.12} ${y+h/2+3} C${x-w*.12} ${y+h/2+fl*.4} ${x} ${y+h/2+fl*.58} ${x} ${y+h/2+fl*.72} C${x+w*.12} ${y+h/2+fl*.4} ${x+w*.12} ${y+h/2+fl*.3} ${x+w*.12} ${y+h/2+3} Z" fill="#fde68a"/>`:''}${it.label?T(x,it.labelY??(y+h/2+fl+20),it.label,'ts'):''}</g>`},{centered:true});
registerType('rcCannon',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}><rect x="${x-42}" y="${y-19}" width="70" height="28" rx="8" fill="#64748b" stroke="var(--border-strong)"/><path d="M${x+16} ${y-18} L${x+62} ${y-12} L${x+62} ${y+2} L${x+16} ${y+7} Z" fill="#475569" stroke="var(--border-strong)"/><circle cx="${x-22}" cy="${y+19}" r="14" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2"/><circle cx="${x+13}" cy="${y+19}" r="11" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.7"/>${T(x,y-4,it.label||'炮身','tm')}</g>`},{centered:true});
registerType('rcOctopus',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 let legs='';
 for(let k=0;k<4;k++)legs+=`<path d="M${x+18} ${y+2+k*8} C${x+48} ${y+8+k*5} ${x+63} ${y+18+k*8} ${x+84} ${y+10+k*11}" fill="none" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/>`;
 return `<g${o}${tp}><ellipse cx="${x}" cy="${y}" rx="29" ry="35" fill="#a78bfa" stroke="var(--border-strong)" stroke-width="1.4"/><circle cx="${x-9}" cy="${y-8}" r="4" fill="var(--surface)"/><circle cx="${x+9}" cy="${y-8}" r="4" fill="var(--surface)"/>${legs}<circle cx="${x+29}" cy="${y+7}" r="5" fill="#67e8f9" stroke="var(--border-strong)"/>${it.label?T(x,y+55,it.label,'ts'):''}</g>`},{centered:true});
registerType('rcSprinkler',(it,T,o,tp)=>{
 const x=it.x,y=it.y,a=(it.angle||0)*Math.PI/180,L=it.len||72;
 const ca=Math.cos(a),sa=Math.sin(a);
 const pts=[[-1,0],[1,0]].map(([sx])=>[x+sx*L*ca,y+sx*L*sa]);
 let arms=`<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[1][0]}" y2="${pts[1][1]}" stroke="#0891b2" stroke-width="8" stroke-linecap="round"/>`;
 let jets='';
 pts.forEach((p,k)=>{
  const sx=k?1:-1;
  const jx=-sa*sx,jy=ca*sx;
  jets+=`<path d="M${p[0]} ${p[1]} L${p[0]+jx*31} ${p[1]+jy*31}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 8"/><circle cx="${p[0]+jx*38}" cy="${p[1]+jy*38}" r="3" fill="#38bdf8"/><circle cx="${p[0]+jx*49}" cy="${p[1]+jy*49}" r="2.4" fill="#38bdf8"/>`;
 });
 return `<g${o}${tp}><line x1="${x}" y1="${y+6}" x2="${x}" y2="${y+64}" stroke="#64748b" stroke-width="7" stroke-linecap="round"/><ellipse cx="${x}" cy="${y+67}" rx="34" ry="7" fill="var(--surface1)" stroke="var(--border-strong)"/>${arms}${jets}<circle cx="${x}" cy="${y}" r="12" fill="#0e7490" stroke="var(--border-strong)" stroke-width="1.5"/>${it.label?T(x,y+89,it.label,'ts'):''}</g>`},{centered:true});
registerType('rcPerson',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}><circle cx="${x}" cy="${y-26}" r="14" fill="#dbeafe" stroke="var(--border-strong)"/><rect x="${x-15}" y="${y-12}" width="30" height="48" rx="12" fill="#60a5fa" stroke="var(--border-strong)"/><line x1="${x-12}" y1="${y+2}" x2="${x-31}" y2="${y+24}" stroke="#60a5fa" stroke-width="8" stroke-linecap="round"/><line x1="${x+12}" y1="${y+2}" x2="${x+31}" y2="${y+24}" stroke="#60a5fa" stroke-width="8" stroke-linecap="round"/><line x1="${x-7}" y1="${y+34}" x2="${x-14}" y2="${y+62}" stroke="#2563eb" stroke-width="8" stroke-linecap="round"/><line x1="${x+7}" y1="${y+34}" x2="${x+14}" y2="${y+62}" stroke="#2563eb" stroke-width="8" stroke-linecap="round"/>${it.label?T(x,y+80,it.label,'ts'):''}</g>`},{centered:true});
registerType('rcShip',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||116,h=it.h||46;
 return `<g${o}${tp}><path d="M${x-w/2} ${y} L${x-w/2+20} ${y-h/2} L${x+w/2-18} ${y-h/2} L${x+w/2} ${y} L${x+w/2-18} ${y+h/2} L${x-w/2+20} ${y+h/2} Z" fill="#94a3b8" stroke="var(--border-strong)"/><rect x="${x-w*.18}" y="${y-h*.34}" width="${w*.32}" height="${h*.3}" rx="4" fill="#7dd3fc"/>${T(x,y+10,it.label||'飞船','tm')}</g>`},{centered:true});
const RC_RED='#dc2626',RC_BLUE='#0284c7',RC_GREEN='#059669',RC_ORANGE='#ea580c',RC_PURPLE='#7c3aed',RC_GRAY='#64748b',RC_AMBER='#d97706',RC_CYAN='#0891b2';
const rcWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const rcText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const rcLine=(lines,color=RC_GRAY,width=2.4,tip='',dash=false)=>({type:'rcLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const rcArrow=(x1,y1,x2,y2,color,label='',tip='',lx=10,ly=-10,width=3.4,dash=false)=>({type:'rcArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const rcCard=(x,y,w,h,rows,tip='')=>({type:'rcCard',x,y,w,h,rows,tip});
const rcBall=(x,y,r,fill,label='',cap='',tip='')=>({type:'rcBall',x,y,r,fill,label,cap,tip});
const rcRocket=(x,y,flame=0,label='',tip='')=>({type:'rcRocket',x,y,flame,label,tip});
const rcCannon=(x,y,tip='')=>({type:'rcCannon',x,y,tip});
const rcOctopus=(x,y,label='',tip='')=>({type:'rcOctopus',x,y,label,tip});
const rcSprinkler=(x,y,angle=0,label='',tip='')=>({type:'rcSprinkler',x,y,angle,label,tip});
const rcPerson=(x,y,label='',tip='')=>({type:'rcPerson',x,y,label,tip});
const rcShip=(x,y,label='',tip='')=>({type:'rcShip',x,y,label,tip});
const rcAxis=(x1,x2,y,label='向右为正')=>[rcArrow(x1,y,x2,y,RC_GRAY,'x','坐标轴。水平一维问题统一取向右为正。',5,12,2.2),rcText((x1+x2)/2,y+23,label,'ts','先选定正方向，速度和动量才能用正负号做代数运算。')];
const rcBoundary=(x,y,w,h,tip='系统边界')=>rcLine([[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]],RC_CYAN,2.4,tip,true);

chapter('1 · 反冲现象');
step(13,'章鱼、乌贼先把水吸入体腔，再用力把水从身体前面的孔喷出。水向一个方向获得动量，身体就向相反方向运动；改变喷水方向，就能改变身体的运动方向。',(S,u)=>{
 rcWipe(S,u);
 const swim=E(seg(u,.28,.9));
 const x=445-95*swim,y=255-10*Math.sin(swim*Math.PI);
 add(S,seg(u,.04,.16),'waterbg1',rcLine([[[80,355],[600,355]],[[95,378],[585,378]]],RC_CYAN,1.8,'海水背景的简化示意。'));
 add(S,seg(u,.08,.2),'oct1',rcOctopus(x,y,'章鱼','章鱼身体的简化示意。'));
 if(u>.22){
  const jet=40+75*seg(u,.24,.72);
  add(S,seg(u,.22,.34),'jet1',rcArrow(x+31,y+7,x+31+jet,y+7,RC_CYAN,'喷出的水','水从身体前面的孔喷出；图中取向右为正时，水的速度为正。',-8,-12,4));
 }
 add(S,seg(u,.42,.58),'vmove1',rcArrow(x-18,y-48,x-100,y-48,RC_ORANGE,'身体运动','身体向与喷水相反的方向运动。',8,-13,4));
 add(S,seg(u,.58,.76),'dir1',rcCard(340,420,540,66,['水向右 → 身体向左','喷水方向改变 → 运动方向也改变','这正是反冲思想的直观例子'],'章鱼能调整喷水方向，因此身体可向不同方向前进。'));
 add(S,seg(u,.78,1),'q1',rcText(340,493,'先猜：水和章鱼组成的系统，总动量怎样变化？','th','后面用动量守恒回答这个问题。'));
});

step(13,'发射炮弹时，炮弹向前飞出，炮身向后退。发射前炮弹静止在炮筒中，总动量为 0；发射后炮弹向前，炮身必须向后。炮身质量远大于炮弹，所以炮身后退速度很小。炮身的这种后退运动叫作反冲。',(S,u)=>{
 rcWipe(S,u);
 const fire=E(seg(u,.32,.82));
 const bulletX=286+312*fire, cannonX=250-52*fire;
 rcAxis(100,580,396).forEach((it,i)=>add(S,seg(u,.05,.17),'axis2'+i,it));
 add(S,seg(u,.08,.2),'ground2',rcLine([[[80,315],[600,315]]],RC_GRAY,4,'地面的简化示意。'));
 add(S,seg(u,.1,.22),'cannon2',rcCannon(cannonX,279,'炮身，质量远大于炮弹。'));
 if(u<.3)add(S,seg(u,.12,.24),'ballin2',rcBall(286,266,10,RC_AMBER,'','炮弹','发射前炮弹静止在炮筒中。'));
 else add(S,seg(u,.3,.4),'bullet2',rcBall(bulletX,264,10,RC_AMBER,'','炮弹','炮弹向前飞出。'));
 if(u>.32){
  add(S,seg(u,.36,.5),'vb2',rcArrow(bulletX-116,232,bulletX-8,232,RC_ORANGE,'v 弹','炮弹速度向右。',-8,-13,4));
  add(S,seg(u,.38,.52),'vc2',rcArrow(cannonX+8,232,cannonX-10,232,RC_ORANGE,'v 炮','炮身反冲速度向左；箭长明显更短，表示它很小。',8,-13,4));
  const bp=bulletX+12,cp=cannonX-12;
  add(S,seg(u,.54,.68),'pb2',rcArrow(bp-95,340,bp,340,RC_GREEN,'p 弹','炮弹动量向右。',-8,15,4));
  add(S,seg(u,.56,.7),'pc2',rcArrow(cp+95,368,cp,368,RC_GREEN,'p 炮','炮身动量向左。两条动量箭头等长，表示大小相等。',8,15,4));
 }
 add(S,seg(u,.72,.88),'zero2',rcCard(340,444,540,60,['发射前总动量 0','发射后：p弹 + p炮 = 0','动量大小相等、方向相反'],'发射时间很短，内力远大于外力，水平方向近似动量守恒。'));
 add(S,seg(u,.9,1),'def2',rcText(340,504,'炮身向后退的运动叫作反冲（recoil）','th','教材定义。'));
});

step(13,'用枪射击时，枪身的反冲会影响射击准确性，所以步枪射击要把枪身抵在肩部，以减小反冲影响。反冲不总是坏事：喷灌装置能一边喷水一边旋转，水从偏斜喷口喷出时，喷管因反冲而转动，自动改变喷水方向。',(S,u)=>{
 rcWipe(S,u);
 const angle=-360*seg(u,.18,.94);
 add(S,seg(u,.04,.16),'spr3',rcSprinkler(350,246,angle,'喷灌装置','弯管喷灌装置的简化示意。水从偏斜喷口喷出，喷管反向转动。'));
 add(S,seg(u,.16,.3),'spin3',rcArrow(456,207,430,166,RC_ORANGE,'转动方向','喷管因反冲向与水流相反的方向旋转；箭头只表示转动趋势。',10,-8,3.2));
 add(S,seg(u,.28,.44),'water3',rcText(236,146,'水沿喷口方向喷出','tm','喷口朝向略有偏斜，水流对喷管产生反作用。'));
 add(S,seg(u,.46,.62),'use3',rcCard(180,410,260,82,['需要减小反冲','枪身抵在肩部','提高射击准确性'],'教材实例：反冲的影响有时需要控制。'));
 add(S,seg(u,.58,.74),'app3',rcCard(500,410,260,82,['主动利用反冲','喷灌一边喷水一边旋转','自动改变喷水方向'],'教材实例：反冲也可以被利用。'));
 add(S,seg(u,.76,1),'key3',rcText(340,498,'同一个物理原理，既可能带来影响，也能被设计成有用装置','th','判断关键仍是动量的方向。'));
});

step(13,'教材“做一做”给出两个可亲手观察的反冲实验：捏住气球通气口后突然放开，气体喷出，气球向相反方向运动；把弯管装在可旋转盛水容器下部，水从弯管流出时，容器旋转起来。',(S,u)=>{
 rcWipe(S,u);
 const fly=E(seg(u,.22,.78)),bx=210+90*fly,by=210-72*fly;
 add(S,seg(u,.05,.17),'balloon4',rcBall(bx,by,34,RC_RED,'','气球','气球的简化示意。'));
 add(S,seg(u,.16,.3),'air4',rcArrow(bx-34,by+2,bx-84,by+42,RC_CYAN,'喷出气体','气体斜向左下方喷出。',8,-12,4));
 if(u>.34)add(S,seg(u,.34,.5),'move4',rcArrow(bx+12,by-52,bx+62,by-92,RC_ORANGE,'气球运动','气球向与喷气相反的斜向右上方运动。',-8,-13,4));
 add(S,seg(u,.08,.2),'tube4',rcSprinkler(505,244,-360*seg(u,.2,.9),'弯管盛水容器','教材“做一做”旋转装置的简化示意。'));
 add(S,seg(u,.52,.68),'cmp4',rcCard(340,398,540,64,['气体或水向一边喷出','气球、喷管或容器向另一边运动','反冲方向总与喷出物质方向相反'],'两个实验的共同物理本质。'));
 add(S,seg(u,.7,1),'safe4',rcCard(340,482,520,56,['观察重点','喷出物质的运动方向','容器或气球的运动方向','二者是否相反'],'亲手实验时先预测，再观察。'));
});

step(13,'反冲为什么能用动量守恒解释？把炮弹和炮身、喷出的水和喷管看成一个系统。发射或喷水过程时间很短，内力很大，外力冲量常可忽略；若系统原来静止，分开后两部分动量仍应等大反向，总动量保持为 0。',(S,u)=>{
 rcWipe(S,u);
 const sep=E(seg(u,.34,.78)),xa=316-86*sep,xb=364+172*sep;
 add(S,seg(u,.05,.17),'bound5',rcBoundary(135,128,440,230,'把左、右两部分选作系统'));
 add(S,seg(u,.1,.22),'part5a',rcBall(xa,235,30,RC_BLUE,'2m','','质量较大的反冲体。'));
 add(S,seg(u,.1,.22),'part5b',rcBall(xb,235,18,RC_RED,'m','','质量较小的喷出部分。'));
 if(u<.32)add(S,seg(u,.15,.26),'rest5',rcText(340,294,'分开前：静止，总动量 = 0','tm','以静止系统为例最容易看清。'));
 if(u>.36){
  add(S,seg(u,.38,.52),'p5a',rcArrow(xa-20,194,xa-92,194,RC_GREEN,'p₁','反冲体动量向左。',8,-12,4));
  add(S,seg(u,.4,.54),'p5b',rcArrow(xb-56,194,xb+16,194,RC_GREEN,'p₂','喷出部分动量向右；两箭头等长。动量箭头是自由矢量，为留在系统边界内而平移绘制。',-10,-12,4));
  add(S,seg(u,.44,.58),'ratiohint5',rcText(340,318,'同样时间内：小块位移约为大块的 2 倍','ts','质量比为 2:1 时，速率大小比为 1:2，保证动量大小相等。'));
 }
 add(S,seg(u,.56,.72),'eq5',rcCard(340,405,500,64,['p₁ + p₂ = 0','m₁v₁ + m₂v₂ = 0','速率大小与质量成反比'],'由静止分开时，两部分动量大小相等、方向相反。'));
 add(S,seg(u,.76,1),'cond5',rcCard(340,486,540,52,['近似条件：过程时间短，内力远大于外力','不能把长时间里的摩擦、阻力也忽略'],'这是使用动量守恒的前提。'));
});

chapter('2 · 定量分析');
step(13,'教材“思考与讨论”：质量为 m 的人在远离任何星体的太空中，与旁边飞船相对静止。人手中拿着质量为 Δm 的小物体，现在以相对于飞船为 u 的速度把小物体抛出。飞船质量很大，可把它当作近似不动的参考物体。',(S,u)=>{
 rcWipe(S,u);
 const throwp=E(seg(u,.32,.76));
 add(S,seg(u,.06,.18),'ship6',rcShip(520,244,'飞船','远离任何星体，外力可忽略。'));
 add(S,seg(u,.1,.22),'person6',rcPerson(250-35*throwp,250,'人 m','抛出小物体后，人向相反方向反冲。'));
 if(u<.3)add(S,seg(u,.15,.27),'obj6',rcBall(287,240,13,RC_AMBER,'Δm','','小物体在人手中。'));
 else{
  const ox=287+120*throwp;
  add(S,seg(u,.3,.42),'objout6',rcBall(ox,240,13,RC_AMBER,'Δm','','被抛出的小物体。'));
  add(S,seg(u,.44,.58),'vo6',rcArrow(ox-4,205,ox+40,205,RC_ORANGE,'u','小物体相对飞船的速度向右。',-10,-13,4));
 }
 add(S,seg(u,.58,.74),'sys6',rcBoundary(150,134,300,210,'系统：人 + 小物体（飞船作为参考物体，不画进系统边界）'));
 add(S,seg(u,.62,.76),'q6a',rcCard(145,430,190,70,['问题 1','小物体的动量改变量？',''],'教材“思考与讨论”第 1 问。'));
 add(S,seg(u,.68,.8),'q6b',rcCard(340,430,160,70,['问题 2','人的动量改变量？',''],'教材“思考与讨论”第 2 问。'));
 add(S,seg(u,.74,.86),'q6c',rcCard(535,430,190,70,['问题 3','人的速度改变量？',''],'教材“思考与讨论”第 3 问。'));
 add(S,seg(u,.88,1),'note6',rcText(340,505,'下一步按“向右为正”逐一回答','th','正负号约定与同章前面一致。'));
});

step(13,'取向右为正。小物体由静止变为速度 u，动量改变量是 Δm u；系统总动量仍守恒，所以人的动量改变量是 −Δm u；人的质量为 m，速度改变量就是 −uΔm/m。负号表示人的速度改变方向与小物体运动方向相反。',(S,u)=>{
 rcWipe(S,u);
 rcAxis(110,570,150).forEach((it,i)=>add(S,seg(u,.04,.16),'axis7'+i,it));
 add(S,seg(u,.08,.2),'obj7',rcBall(470,230,17,RC_AMBER,'Δm','','小物体向右运动。'));
 add(S,seg(u,.08,.2),'person7',rcPerson(225,246,'人 m','人向左反冲。'));
 add(S,seg(u,.2,.34),'pobj7',rcArrow(450,198,540,198,RC_GREEN,'Δp物 = Δm u','小物体动量改变量向右。',-32,-13,4));
 add(S,seg(u,.3,.44),'pp7',rcArrow(250,198,160,198,RC_GREEN,'Δp人 = −Δm u','人的动量改变量向左，大小与前者相等。',34,-13,4));
 add(S,seg(u,.46,.6),'eq17',rcCard(340,330,540,64,['Δp物 = Δm u','Δp人 = −Δm u','动量改变量等大反向'],'系统总动量仍守恒。'));
 add(S,seg(u,.62,.82),'eq27',rcCard(340,426,540,70,['Δv人 = Δp人 / m = −uΔm/m','大小：uΔm/m；方向：与小物体相反','u 越大、Δm/m 越大，人反冲越明显'],'教材“思考与讨论”的结论。'));
 add(S,seg(u,.84,1),'warn7',rcText(340,503,'负号不是“大小为负”，只表示方向与所选正方向相反','th','与同章前几节正负号约定一致。'));
});

step(13,'火箭利用的也是反冲原理。我国宋代火箭把前端封闭的火药筒捆在箭杆上，点燃后生成的燃气以很大速度向后喷出，箭杆因反冲向前运动。现代喷气式飞机和火箭都靠喷出气流的反冲作用获得巨大速度，现代喷气式飞机速度能够超过 1000 m/s。',(S,u)=>{
 rcWipe(S,u);
 const climb=E(seg(u,.28,.92));
 const rx=330,ry=365-155*climb,fl=30+45*seg(u,.16,.55);
 add(S,seg(u,.05,.17),'launch8',rcLine([[[250,421],[410,421]],[[285,432],[375,432]]],RC_GRAY,4,'发射台的简化示意。'));
 add(S,seg(u,.08,.2),'rocket8',rcRocket(rx,ry,fl,'','火箭竖直向上发射的简化示意。'));
 if(u>.2){
  add(S,seg(u,.22,.34),'gas8',rcArrow(rx-52,ry+76,rx-52,ry+128,RC_CYAN,'燃气高速向下','燃气向后喷出；箭头画在火焰旁，避免遮挡火焰。',9,0,4));
  add(S,seg(u,.3,.44),'up8',rcArrow(rx+55,ry+34,rx+55,ry-64,RC_ORANGE,'火箭向上','火箭因反冲获得向上的速度。',-8,0,4));
 }
 add(S,seg(u,.46,.62),'old8',rcCard(160,132,220,78,['宋代火箭','燃气向后喷出','箭杆向前运动'],'教材介绍的古代火箭原理。'));
 add(S,seg(u,.58,.74),'modern8',rcCard(520,132,230,78,['现代喷气式飞机','连续向后喷气','速度可超过 1000 m/s'],'教材给出的现代应用事实。'));
 add(S,seg(u,.76,1),'same8',rcText(340,505,'看起来很高科技，核心仍是“喷出物质 + 反冲动量”','th','下一步把这个过程写成式子。'));
});

step(13,'设火箭在极短时间 Δt 内喷射燃气质量 Δm，喷出的燃气相对喷气前火箭的速度是 u，喷气后火箭质量是 m。以喷气前的火箭为参考系，喷气前总动量为 0；喷气后火箭动量为 mΔv，燃气动量为 Δm u，所以 mΔv+Δm u=0。',(S,u)=>{
 rcWipe(S,u);
 const split=E(seg(u,.3,.68));
 const rx=340,ry=220-30*split,gy=285+55*split;
 add(S,seg(u,.04,.16),'frame9',rcBoundary(220,80,240,290,'参考系：喷气前的火箭'));
 if(u<.3)add(S,seg(u,.08,.2),'whole9',rcRocket(340,220,0,'喷气前火箭','此时相对参考系静止，总动量为 0。'));
 else{
  add(S,seg(u,.3,.42),'rocket9',rcRocket(rx,ry,32,'火箭 m','喷气后火箭相对原参考系运动。'));
  add(S,seg(u,.34,.46),'gas9',rcBall(rx,gy,18,RC_CYAN,'Δm','','喷出的燃气团，实际为连续气流，这里团块化便于分析。'));
  add(S,seg(u,.46,.58),'vr9',rcArrow(rx+52,ry+15,rx+52,ry-21,RC_ORANGE,'Δv','火箭速度改变量向上；箭长与燃气速度箭长按 30:55 绘制。',-8,0,4));
  add(S,seg(u,.48,.6),'vg9',rcArrow(rx-52,gy-51,rx-52,gy+15,RC_CYAN,'u','燃气相对喷气前火箭的速度向下；箭长与火箭速度箭长按 55:30 绘制。',8,0,4));
 }
 add(S,seg(u,.6,.74),'mom9',rcCard(340,415,540,62,['喷气前：p = 0','喷气后：mΔv + Δm u = 0','在这里 u 按向下方向取正'],'教材推导使用的参考系和符号约定。'));
 add(S,seg(u,.78,1),'care9',rcText(340,492,'m 是“喷气后”的火箭质量，Δm 是这一次喷出的燃气质量','th','符号含义不能混。'));
});

step(13,'由 mΔv+Δm u=0 解出 Δv=−uΔm/m。负号说明火箭速度改变方向与喷气方向相反；大小为 uΔm/m。喷出燃气速度 u 越大、喷出物质质量与火箭本身质量之比 Δm/m 越大，火箭获得的速度增量就越大。',(S,u)=>{
 rcWipe(S,u);
 add(S,seg(u,.04,.18),'eq10',rcCard(340,105,500,74,['mΔv + Δm u = 0','Δv = −u Δm/m','教材推导结果'],'这里 u 和 Δv 带方向；负号表示方向相反。'));
 add(S,seg(u,.18,.3),'size10',rcCard(340,192,420,54,['速度增量大小','|Δv| = u · Δm/m'],'比较规律时看大小；方向由喷气方向决定。'));
 const e1=E(seg(u,.32,.54)),e2=E(seg(u,.48,.72));
 add(S,seg(u,.3,.44),'ubar10',rcLine([[[170,285],[170+250*e1,285]]],RC_CYAN,15,'喷气速度 u 增大。'));
 add(S,seg(u,.44,.58),'ratio10',rcLine([[[170,335],[170+160*e2,335]]],RC_PURPLE,15,'质量比 Δm/m 增大。'));
 add(S,seg(u,.34,.46),'ulab10',rcText(165,263,'u 增大','tm','其他条件不变时，u 越大，|Δv| 越大。'));
 add(S,seg(u,.48,.6),'rlab10',rcText(165,313,'Δm/m 增大','tm','其他条件不变时，质量比越大，|Δv| 越大。'));
 add(S,seg(u,.62,.78),'rule10',rcCard(340,425,540,64,['两个因素都能提高火箭速度增量','喷气速度 × 质量比','负号只管方向，不参与大小比较'],'教材对公式意义的解释。'));
 add(S,seg(u,.82,1),'lab10',rcText(340,500,'到实验台可直接调 u、Δm 和 m，验证这两个乘法因素','th','读数按同一公式实时计算。'));
});

chapter('3 · 火箭工程与教材数值');
step(13,'现代火箭发动机喷气速度通常在 2000～5000 m/s，近期内难以大幅度提高。火箭起飞时质量与除燃料外箭体质量之比叫作火箭的质量比，一般小于 10；单靠一级火箭仍难达到发射人造地球卫星所需的 7.9 km/s，因此采用多级火箭。',(S,u)=>{
 rcWipe(S,u);
 add(S,seg(u,.04,.18),'eng11',rcCard(180,115,260,82,['喷气速度','通常 2000～5000 m/s','近期内难以大幅提高'],'教材“科学漫步”给出的工程范围。'));
 add(S,seg(u,.16,.3),'mass11',rcCard(500,115,260,82,['质量比','起飞质量 / 除燃料外箭体质量','一般小于 10'],'注意这是教材工程定义，与 Δm/m 不是同一个写法。'));
 const stage=E(seg(u,.34,.86));
 add(S,seg(u,.3,.42),'rocket11',rcRocket(340,285,45,'','三级火箭的简化示意。'));
 add(S,seg(u,.36,.46),'rocketlab11',rcText(440,282,'三级火箭','th','一级燃尽后抛掉壳体，下一级继续工作。'));
 if(stage>.18)add(S,seg(u,.42,.54),'sep11a',rcLine([[[304,310],[376,310]]],RC_AMBER,4,'第一级分离处。'));
 if(stage>.48)add(S,seg(u,.55,.67),'sep11b',rcLine([[[308,268],[372,268]]],RC_AMBER,4,'第二级分离处。'));
 if(stage>.6){
  add(S,seg(u,.62,.74),'drop11a',rcCard(175,398,170,52,['第一级燃尽','壳体被抛弃'],'减轻后面各级负担。'));
  add(S,seg(u,.7,.82),'drop11b',rcCard(505,398,170,52,['第二级接力','继续加速'],'一级一级工作。'));
 }
 add(S,seg(u,.78,.92),'limit11',rcCard(340,474,540,48,['一般不超过四级','级数太多会增加连接、控制机构质量','可靠性也会降低'],'教材对多级火箭实际限制的介绍。'));
 add(S,seg(u,.92,1),'sat11',rcText(340,518,'目标速度：发射人造地球卫星约需 7.9 km/s','ts','教材用这一目标说明为什么需要多级火箭。'));
});

step(13,'教材练习数值核对一：航天员连同装备共 100 kg，离飞船 45 m 且相对静止；要在 10 min 内返回，平均速率至少 45/600=0.075 m/s。高压气源喷气速度 50 m/s，用动量守恒可算出开始瞬间至少一次性向后喷出约 0.150 kg 气体。',(S,u)=>{
 rcWipe(S,u);
 const go=E(seg(u,.36,.86));
 add(S,seg(u,.05,.17),'space12',rcLine([[[88,130],[592,130]],[[100,408],[580,408]]],RC_CYAN,1.4,'太空背景的简化示意。'));
 add(S,seg(u,.08,.2),'ship12',rcShip(510,240,'飞船','目标位置。'));
 add(S,seg(u,.08,.2),'astro12',rcPerson(190+120*go,252,'航天员','航天员向飞船方向运动。'));
 if(u>.28)add(S,seg(u,.28,.4),'jet12',rcArrow(168+120*go,242,104+120*go,242,RC_CYAN,'向后喷气','背离飞船喷出气体。',8,-12,4));
 add(S,seg(u,.18,.3),'dist12',rcLine([[[190,348],[510,348]],[[190,342],[190,354]],[[510,342],[510,354]]],RC_GRAY,2.2,'开始位置到飞船的距离 45 m。'));
 add(S,seg(u,.22,.34),'d45',rcText(350,371,'45 m','tm','教材练习第 2 题给出的距离。'));
 add(S,seg(u,.42,.56),'need12',rcCard(175,453,270,64,['速度要求','v ≥ 45/600 m/s','v = 0.075 m/s'],'10 min = 600 s。'));
 add(S,seg(u,.58,.74),'solve12',rcCard(505,453,290,74,['动量守恒','50x = 0.075(100−x)','x ≈ 0.150 kg'],'x 是喷出气体质量；保留 3 位有效数字约 0.150 kg。'));
 add(S,seg(u,.78,1),'note12',rcText(340,515,'这是忽略航天员喷气过程中速度变化的教材简化计算','ts','题目要求“开始返回的瞬间一次性喷出”。'));
});

step(13,'总结：反冲是系统一部分向一个方向运动时，另一部分向相反方向运动。抓住三件事：选系统、看外力冲量能否忽略、统一正负号写动量守恒。火箭速度增量大小为 uΔm/m；教材还用卫星与火箭壳体分离练习说明：分离前 600 kg 整体以 7.0×10³ m/s 运动，若切向相对速度 1.8×10³ m/s，分离后卫星 7.3×10³ m/s、壳体 5.5×10³ m/s。',(S,u)=>{
 rcWipe(S,u);
 add(S,seg(u,.04,.18),'sum13a',rcCard(180,112,270,78,['识别反冲','一部分向前','另一部分就向后'],'反冲方向总是相反。'));
 add(S,seg(u,.16,.3),'sum13b',rcCard(500,112,270,78,['使用条件','过程短、内力大','外力冲量可忽略'],'动量守恒有条件。'));
 add(S,seg(u,.32,.46),'sum13c',rcCard(340,238,540,74,['核心关系','静止系统分开：p₁+p₂=0','火箭一次喷气：Δv=−uΔm/m'],'正负号按选定方向书写。'));
 add(S,seg(u,.48,.64),'sum13d',rcCard(340,348,560,70,['教材分离练习数值','卫星：7.3×10³ m/s，壳体：5.5×10³ m/s','二者切向相对速度 1.8×10³ m/s'],'由 500v卫+100v壳=600×7.0×10³ 与 v卫−v壳=1.8×10³ 联立得到。'));
 add(S,seg(u,.66,.84),'sum13e',rcCard(340,444,540,62,['实验台任务','调喷气速度 u、喷出质量 Δm、喷后火箭质量 m','观察火箭速度增量与喷水器转动'],'数值按教材一次喷气模型计算。'));
 add(S,seg(u,.86,1),'end13',rcText(340,512,'反冲不是“力把物体推离空气”，而是系统内部动量重新分配','th','最后的概念落点。'));
});
