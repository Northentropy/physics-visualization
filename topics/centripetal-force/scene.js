/* 向心力 · 分步导览。重点：所有力箭头都从受力物体出发，红色始终指向圆心。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('circleline',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.color||'#94a3b8'}" stroke-width="${it.width||2}"${it.dash?' stroke-dasharray="7 6"':''}/></g>`);
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="${it.size||26}" font-weight="700" fill="var(--text)">${esc(it.s)}</text></g>`,{centered:true});
registerType('bar',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.h/2}" fill="${it.fill}"/>${it.label?T(it.x+it.w+10,it.y+it.h/2,it.label,'ts','start'):''}</g>`);
registerType('farrow',(it,T,o,tp)=>{
 const x2=it.x+it.len*Math.cos(it.a),y2=it.y+it.len*Math.sin(it.a);
 const ux=Math.cos(it.a),uy=Math.sin(it.a),px=-uy,py=ux,hl=12,hw=5.5;
 const bx=x2-hl*ux,by=y2-hl*uy;
 const dash=it.dash?' stroke-dasharray="6 5"':'';
 const label=it.label?T(it.lx??((it.x+x2)/2+px*18),it.ly??((it.y+y2)/2+py*18),it.label,it.lc||'tm',it.la||'middle'):'';
 return `<g${o}${tp}><line x1="${it.x}" y1="${it.y}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"${dash}/><path d="M${x2} ${y2} L${bx+px*hw} ${by+py*hw} L${bx-px*hw} ${by-py*hw} Z" fill="${it.color}"/>${label}</g>`;
});
const RED='#dc2626',GREEN='#059669',BLUE='#0284c7',AMBER='#d97706',PURPLE='#7c3aed',GRAYC='#64748b',DARK='#334155';
const P=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
const FA=(x,y,a,len,color,label,tip,more={})=>({type:'farrow',x,y,a,len,color,label,tip,...more});
const CL=(x,y,r,color='#94a3b8',dash=true,tip)=>({type:'circleline',x,y,r,color,dash,tip});
const LN=(lines,color,width=2.5,dash=false,tip)=>({type:'lines',lines,color,width,dash,tip});
const clearAll=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const table=(S,u,p='t')=>{
 add(S,u,p+'table',{type:'box',x:70,y:80,w:540,h:380,c:'frame',tip:'光滑桌面示意。小球还受重力和支持力，但竖直方向相互抵消。'});
 add(S,u,p+'center',{type:'solid',x:340,y:270,r:6,fill:DARK,tip:'细线固定在图钉处，图钉位置就是圆心。'});
 add(S,u,p+'centerlabel',text(310,246,'圆心 O','ts','图钉位置就是圆心。'));
 add(S,u,p+'orb',CL(340,270,115,'#94a3b8',true,'小球做圆周运动的轨道。'));
};

chapter('1 · 合力指向哪里');
step(13,'游乐场里的空中飞椅和人一起做匀速圆周运动。先提出教材中的问题：飞椅与人受到了哪些力？所受合力的方向有什么特点？',(S,u)=>{
 const cx=340,cy=285,R=145,aa=u*Math.PI*1.5-Math.PI/2;
 add(S,u,'orbit1',CL(cx,cy,R,'#94a3b8',true,'飞椅和人绕中心立柱做圆周运动，俯视图示意。'));
 add(S,u,'tower1',{type:'solid',x:cx,y:cy,r:16,fill:GRAYC,label:'中心立柱',tip:'中心立柱。俯视示意，不按真实比例。'});
 for(let k=0;k<2;k++){const a=aa+k*Math.PI,[x,y]=P(cx,cy,R,a);
  add(S,u,'chair'+k,{type:'solid',x,y,r:17,fill:k?PURPLE:AMBER,inlabel:'人',tip:'飞椅与人看成一个整体。'});
 }
 add(S,seg(u,.35,.7),'q1',text(340,70,'空中飞椅（俯视示意）','th','教材“问题”中的情境。'));
 add(S,seg(u,.5,.9),'q2',text(340,488,'受到了哪些力？合力指向哪里？','th','先猜一猜，再用小球实验观察。'));
});
step(12,'一个小球在细线的牵引下，绕光滑桌面上的图钉做匀速圆周运动。用剪刀剪断细线，小球不再沿圆周运动，而是沿切线方向运动——细线的拉力正是让它留在圆周上的力。',(S,u)=>{
 clearAll(S,u);table(S,u,'t2');
 const a0=-1.35,cut=.62,aa=a0+Math.min(u,cut)*2.75,ac=a0+cut*2.75;
 let x,y,ang=aa;
 if(u<cut){[x,y]=P(340,270,115,aa);
  add(S,seg(u,.05,.3),'string2',LN([[[340,270],[x,y]]],GRAYC,3,false,'细线沿半径方向拉住小球。'));
 }else{const q=seg(u,cut,1),d=110*q;[x,y]=P(340,270,115,ac);x+=d*Math.cos(ac+Math.PI/2);y+=d*Math.sin(ac+Math.PI/2);ang=ac;
  add(S,seg(u,cut,cut+.15),'cutline2',LN([[[450,310],[x,y]]],BLUE,2,true,'剪断后小球沿切线方向运动。'));
  add(S,seg(u,cut,cut+.18),'scissors2',text(474,303,'✂ 剪断','tm','剪断细线后，拉力消失。'));
 }
 add(S,u,'ball2',{type:'solid',x,y,r:14,fill:BLUE,label:'小球',tip:'小球在光滑桌面上运动。'});
 if(u>.25&&u<cut)add(S,seg(u,.25,.45),'pull2',FA(x,y,ang+Math.PI,58,RED,'拉力','拉力从受力的小球出发，指向圆心。'));
 if(u>=cut)add(S,seg(u,cut+.08,Math.min(1,cut+.32)),'v2',FA(x,y,ang+Math.PI/2,66,GREEN,null,'绿色箭头表示小球剪断细线后的运动方向，沿切线。'));
 add(S,seg(u,.72,1),'out2',text(340,500,'剪断细线后：小球沿切线方向离开','th','这说明圆周运动需要持续有力的作用。'));
});
step(12,'忽略阻力，桌面小球在水平方向只受细线拉力，拉力沿半径指向圆心。大量实例表明：做匀速圆周运动的物体所受合力总指向圆心，这个指向圆心的力叫作向心力。',(S,u)=>{
 clearAll(S,u);table(S,u,'t3');
 const aa=-.7+u*2.4,[x,y]=P(340,270,115,aa);
 add(S,u,'ball3',{type:'solid',x,y,r:14,fill:BLUE,label:'小球',tip:'受力物体是小球，力箭头从小球出发。'});
 add(S,seg(u,.15,.45),'fn3',FA(x,y,aa+Math.PI,72,RED,'合力 Fₙ','合力从受力物体出发，指向圆心。'));
 add(S,seg(u,.3,.55),'rad3',LN([[[340,270],[x,y]]],GRAYC,1.8,true,'半径方向：从圆心指向小球；力的方向正好相反。'));
 add(S,seg(u,.45,.8),'def3',text(340,500,'向心力：做匀速圆周运动的物体所受、指向圆心的合力','th','这是教材给出的定义。'));
});

chapter('2 · 向心力是谁');
step(13,'匀速圆周运动中速度大小不变，方向不断改变。指向圆心的合力与速度方向垂直，只改变速度的方向，不改变速度的大小。',(S,u)=>{
 clearAll(S,u);
 const cx=245,cy=278,R=112,aa=-.7+u*2.5,[x,y]=P(cx,cy,R,aa);
 add(S,u,'orb4',CL(cx,cy,R,'#94a3b8',true,'匀速圆周运动轨道。'));
 add(S,u,'cen4',{type:'solid',x:cx,y:cy,r:5,fill:DARK,label:'O',tip:'圆心。'});
 add(S,u,'ball4',{type:'solid',x,y,r:14,fill:BLUE,label:'小球',tip:'受力物体。'});
 add(S,seg(u,.15,.45),'v4',FA(x,y,aa+Math.PI/2,72,GREEN,'v','速度沿切线方向。'));
 add(S,seg(u,.3,.6),'fn4',FA(x,y,aa+Math.PI,66,RED,'Fₙ','向心力指向圆心，与速度垂直。'));
 add(S,seg(u,.48,.72),'right4',text(505,185,'v 沿切线，Fₙ 指向圆心','th','二者相互垂直。'));
 add(S,seg(u,.62,.85),'speed4',text(505,245,'速度大小不变','tm','匀速圆周运动的“匀速”指速率不变。'));
 add(S,seg(u,.72,.95),'dir4',text(505,305,'合力只改变速度方向','tm','因为合力没有沿速度方向的分量。'));
});
step(13,'特别要注意：向心力不是像重力、弹力、摩擦力那样按性质命名的新力。它是按作用效果命名的，由某个力或几个力的合力提供；受力分析时不能额外再画一个“向心力”。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'warn5',text(340,70,'向心力是“效果力”，不是新的性质力','th','这是最常见误区。'));
 add(S,seg(u,.12,.32),'okbox5',{type:'box',x:55,y:115,w:250,h:300,c:'frame',tip:'正确做法：先画实际存在的力，再看它们的合力。'});
 add(S,seg(u,.12,.32),'badbox5',{type:'box',x:375,y:115,w:250,h:300,c:'frame',tip:'错误做法：把向心力当成额外的新力重复计算。'});
 add(S,seg(u,.2,.4),'okt5',text(180,145,'正确','th','实际力提供向心效果。'));
 add(S,seg(u,.2,.4),'badt5',text(500,145,'常见错误','th','向心力被重复画了。'));
 const x1=180,y1=280,x2=500,y2=280;
 add(S,seg(u,.25,.5),'okball5',{type:'solid',x:x1,y:y1,r:13,fill:BLUE,tip:'小球。'});
 add(S,seg(u,.3,.55),'okf5',FA(x1,y1,Math.PI,72,RED,'拉力','水平方向实际存在的是绳的拉力，它指向圆心。',{lx:x1-36,ly:y1-28}));
 add(S,seg(u,.5,.75),'oke5',text(180,365,'绳拉力 → 提供向心力','tm','“提供”不是“另外增加”。'));
 add(S,seg(u,.25,.5),'badball5',{type:'solid',x:x2,y:y2,r:13,fill:BLUE,tip:'小球。'});
 add(S,seg(u,.3,.55),'badf15',FA(x2,y2,Math.PI,72,RED,'拉力','绳的拉力。',{lx:x2-36,ly:y2-28}));
 add(S,seg(u,.48,.7),'badf25',FA(x2+4,y2+4,Math.PI,58,PURPLE,'“向心力”？','错误：又把向心力当成一个新的力。',{dash:true,lx:x2-48,ly:y2+38}));
 add(S,seg(u,.68,.88),'cross5',text(500,365,'✕ 重复计算','th','向心力已包含在实际力的合力中。'));
 add(S,seg(u,.78,1),'sum5',text(340,482,'受力分析：只画实际存在的力；指向圆心的合力才叫向心力','th','向心力根据效果命名。'));
});
step(13,'教材给出两个例子：地球绕太阳近似做匀速圆周运动时，太阳对地球的引力提供向心力；空中飞椅中，绳斜向上的拉力和重力的合力提供向心力。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.22),'ex6a',text(170,78,'例 1：地球绕太阳','th','引力提供向心力。'));
 add(S,seg(u,.05,.25),'eorb6',CL(170,265,88,'#94a3b8',true,'地球公转轨道示意，实际为椭圆，这里按教材近似为圆周。'));
 add(S,seg(u,.05,.25),'sun6',{type:'solid',x:170,y:265,r:20,fill:'#f59e0b',label:'太阳',tip:'太阳。'});
 const aa=u*1.5+.3,[ex,ey]=P(170,265,88,aa);
 add(S,seg(u,.12,.35),'earth6',{type:'solid',x:ex,y:ey,r:10,fill:BLUE,label:'地球',tip:'地球。'});
 add(S,seg(u,.3,.55),'eg6',FA(ex,ey,aa+Math.PI,48,RED,'引力','太阳对地球的引力指向圆心，提供向心力。'));
 add(S,seg(u,0,.22),'ex6b',text(505,78,'例 2：空中飞椅','th','拉力和重力的合力提供向心力。'));
 const ox=505,oy=292,ax=455,ay=155;
 add(S,seg(u,.12,.3),'axis6',LN([[[430,140],[430,355]]],GRAYC,4,false,'中心立柱侧面示意。'));
 add(S,seg(u,.12,.3),'arm6',LN([[[430,155],[455,155]]],GRAYC,4,false,'立柱顶端的横臂，绳子固定在横臂外端，不穿过实心立柱。'));
 add(S,seg(u,.12,.3),'rope6',LN([[[ax,ay],[ox,oy]]],GRAYC,3,false,'绳子斜向上拉座椅和人。'));
 add(S,seg(u,.12,.3),'seat6',{type:'solid',x:ox,y:oy,r:15,fill:AMBER,inlabel:'人',tip:'飞椅与人看成一个整体。'});
 const ta=Math.atan2(ay-oy,ax-ox);
 add(S,seg(u,.35,.55),'tension6',FA(ox,oy,ta,76,BLUE,'拉力 F','绳对飞椅与人的拉力，沿绳斜向上。',{lx:450,ly:208}));
 add(S,seg(u,.42,.62),'grav6',FA(ox,oy,Math.PI/2,70,DARK,'重力 G','重力竖直向下。',{lx:552,ly:340}));
 add(S,seg(u,.58,.85),'res6',FA(ox,oy,Math.PI,62,RED,'合力 Fₙ','拉力与重力的合力水平指向圆心。',{lx:448,ly:318}));
 add(S,seg(u,.8,1),'sum6',text(340,492,'都是具体力或具体力的合力在提供向心力','th','不是额外多出一种力。'));
});

chapter('3 · 向心力多大');
step(12,'教材“做一做”：在绳子一端拴小沙袋，手举过头顶，使沙袋在水平面内做圆周运动。换不同质量的沙袋、改变转动速度和绳长，能定性感受到向心力会变化；但沙袋还受重力，手通过绳提供的拉力不完全是向心力。',(S,u)=>{
 clearAll(S,u);
 const cx=220,cy=275,R=92,aa=-.8+u*(2.2+2.2*u),[x,y]=P(cx,cy,R,aa);
 add(S,u,'sorb7',CL(cx,cy,R,'#94a3b8',true,'沙袋在水平面内做圆周运动，俯视示意。'));
 add(S,u,'hand7',{type:'solid',x:cx,y:cy,r:10,fill:PURPLE,label:'手',tip:'手握绳的一端。'});
 add(S,u,'rope7',LN([[[cx,cy],[x,y]]],GRAYC,3,false,'绳子。'));
 const rr=12+8*seg(u,.35,.65);
 add(S,u,'bag7',{type:'solid',x,y,r:rr,fill:AMBER,label:'沙袋',tip:'换用不同质量的沙袋，感受手的拉力变化。'});
 add(S,seg(u,.25,.5),'pull7',FA(x,y,aa+Math.PI,56,RED,null,'红色箭头表示绳对沙袋的拉力，近似提供向心力。'));
 add(S,seg(u,.35,.6),'c17',text(500,190,'换质量：越重，手越费力','tm','定性感受，不是定量结论。'));
 add(S,seg(u,.5,.75),'c27',text(500,255,'转得越快，手越费力','tm','速度影响向心力。'));
 add(S,seg(u,.65,.9),'c37',text(500,320,'改变绳长，感觉也会变','tm','定量比较必须控制变量。'));
 add(S,seg(u,.68,.9),'gravity7',text(340,486,'沙袋还受重力：绳的拉力不完全是向心力','th','教材特别强调了这一点；这里只用它定性感受。'));
 add(S,seg(u,.82,1),'note7',text(340,518,'先定性感受，再用实验定量研究','tm','这是教材的研究思路。'));
});
step(13,'向心力演示器让小球随槽匀速转动，挡板对小球的压力提供向心力；通过弹簧测力套筒和标尺，可粗略比较两个小球所受向心力。研究时要控制变量：改变一个量，保持其他量不变。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'base8',{type:'box',x:110,y:355,w:460,h:55,c:'gray',l1:'向心力演示器（示意）',tip:'教材图6.2-4的简化示意，不画全部传动细节。'});
 add(S,seg(u,.1,.3),'shaft8',{type:'solid',x:340,y:275,r:16,fill:GRAYC,label:'转轴',tip:'转轴带动横臂转动。'});
 const rot=u*Math.PI*1.3;
 const arm=[[[150,275],[530,275]]];
 add(S,seg(u,.12,.35),'arm8',{type:'lines',lines:arm,color:DARK,width:7,x:150,y:275,w:380,h:1,tip:'横臂随转轴转动。'});
 const x1=220,x2=460;
 add(S,seg(u,.25,.45),'b18',{type:'solid',x:x1,y:275,r:14,fill:BLUE,label:'球 1',tip:'小球在槽内做圆周运动。'});
 add(S,seg(u,.25,.45),'b28',{type:'solid',x:x2,y:275,r:14,fill:AMBER,label:'球 2',tip:'小球在槽内做圆周运动。'});
 add(S,seg(u,.4,.6),'f18',FA(x1,275,0,52,RED,'压力','挡板对球的压力指向圆心，提供向心力。',{lx:220,ly:225}));
 add(S,seg(u,.4,.6),'f28',FA(x2,275,Math.PI,52,RED,'压力','挡板对球的压力指向圆心，提供向心力。',{lx:460,ly:225}));
 add(S,seg(u,.5,.72),'scale8',{type:'box',x:520,y:285,w:70,h:70,c:'frame',l1:'标尺',tip:'根据标尺露出的标记粗略比较向心力比值。'});
 add(S,seg(u,.66,.85),'cv8',text(340,455,'控制变量：m、ω、r 每次只改变一个','th','否则无法判断变化由谁引起。'));
});
step(13,'精确实验表明：向心力大小 Fn＝mω²r，也可写成 Fn＝mv²/r。角速度一定时，质量或半径加倍，向心力加倍；角速度加倍，向心力变为四倍。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'f98',{type:'bigtext',x:340,y:120,s:'Fₙ = mω²r',size:31,tip:'向心力大小的表达式。'});
 add(S,seg(u,.18,.4),'f99',{type:'bigtext',x:340,y:178,s:'Fₙ = mv²/r',size:28,tip:'因为 v=ωr，两式等价。'});
 add(S,seg(u,.28,.48),'eq8',text(340,232,'两式由 v = ωr 联系','tm','选用哪个式子，要看已知量。'));
 const row=(yy,lab,frac,col,tip,k)=>{add(S,seg(u,k,k+.18),`rl${yy}`,text(125,yy,lab,'tm',tip));add(S,seg(u,k+.05,k+.3),`bb${yy}`,{type:'bar',x:230,y:yy-9,w:70,h:18,fill:'#94a3b8',label:'原来',tip:'原来的向心力。'});add(S,seg(u,k+.15,k+.42),`bbx${yy}`,{type:'bar',x:230,y:yy+18,w:70*frac,h:18,fill:col,label:`变为 ${frac} 倍`,tip});};
 row(300,'m 加倍',2,AMBER,'角速度和半径不变时，F 与 m 成正比。',.45);
 row(382,'ω 加倍',4,RED,'质量和半径不变时，F 与 ω² 成正比。',.58);
 row(464,'r 加倍',2,BLUE,'质量和角速度不变时，F 与 r 成正比。',.71);
});
step(13,'用教材练习中的数值算一算：转台上质量 0.10 kg 的小物体距中心 0.10 m，角速度 4 rad/s，则 Fn＝mω²r＝0.10×4²×0.10 N＝0.16 N；这里向心力由指向圆心的静摩擦力提供。',(S,u)=>{
 clearAll(S,u);
 const cx=235,cy=285,R=112,aa=-.5+u*2.4,[x,y]=P(cx,cy,R,aa);
 add(S,seg(u,0,.25),'disk10',{type:'circleline',x:cx,y:cy,r:132,color:GRAYC,dash:false,width:3,tip:'水平转台。'});
 add(S,seg(u,0,.25),'dorbit10',CL(cx,cy,R,'#94a3b8',true,'小物体随转台做匀速圆周运动。'));
 add(S,seg(u,0,.25),'dcen10',{type:'solid',x:cx,y:cy,r:6,fill:DARK,label:'O',tip:'转台中心。'});
 add(S,seg(u,.12,.35),'obj10',{type:'solid',x,y,r:13,fill:AMBER,label:'小物体',tip:'m = 0.10 kg，r = 0.10 m。'});
 add(S,seg(u,.35,.6),'fric10',FA(x,y,aa+Math.PI,58,RED,null,'红色箭头表示静摩擦力，从小物体出发，指向圆心，提供向心力。'));
 add(S,seg(u,.55,.75),'friclab10',text(235,500,'红色箭头：静摩擦力（指向圆心）','th','标注放在箭头外，避免压住力箭头。'));
 add(S,seg(u,.5,.72),'calc10',text(505,185,'m = 0.10 kg','tm','教材练习数值。'));
 add(S,seg(u,.56,.78),'calc11',text(505,238,'r = 0.10 m，ω = 4 rad/s','tm','教材练习数值。'));
 add(S,seg(u,.68,.9),'calc12',text(505,300,'Fₙ = mω²r = 0.16 N','th','0.10×4²×0.10 = 0.16。'));
 add(S,seg(u,.8,1),'calc13',text(505,365,'由静摩擦力提供，指向圆心','tm','不是沿运动方向“向后”。'));
});

chapter('4 · 变速圆周与回顾');
step(13,'变速圆周运动中，合力不再严格指向圆心。可把绳对沙袋的拉力分解为切向分力 Ft 和指向圆心的分力 Fn：Ft 改变速度大小，Fn 提供向心力、改变速度方向。',(S,u)=>{
 clearAll(S,u);
 const cx=250,cy=285,R=108,aa=-1+u*u*3.2,[x,y]=P(cx,cy,R,aa);
 add(S,u,'orb11',CL(cx,cy,R,'#94a3b8',true,'沙袋的圆周轨迹。'));
 add(S,u,'cen11',{type:'solid',x:cx,y:cy,r:5,fill:DARK,label:'O',tip:'圆心。'});
 add(S,u,'bag11',{type:'solid',x,y,r:14,fill:AMBER,label:'沙袋',tip:'沙袋正在加速转动。'});
 const at=aa+Math.PI/2,ai=aa+Math.PI;
 const lt=48,ln=62;
 const tx=Math.cos(at)*lt,ty=Math.sin(at)*lt,nx=Math.cos(ai)*ln,ny=Math.sin(ai)*ln;
 const ar=Math.atan2(ty+ny,tx+nx),lr=Math.hypot(tx+nx,ty+ny);
 add(S,seg(u,.18,.42),'ft11',FA(x,y,at,lt,GREEN,null,'绿色箭头：切向分力，与速度同向，使速率增大。',{dash:true}));
 add(S,seg(u,.28,.52),'fn11',FA(x,y,ai,ln,RED,null,'红色箭头：向心分力，指向圆心，改变速度方向。',{dash:true}));
 add(S,seg(u,.5,.78),'f11',FA(x,y,ar,lr,PURPLE,null,'紫色箭头：绳的拉力，可分解为切向分力和向心分力。',{width:4}));
 add(S,seg(u,.48,.72),'vf11',text(500,140,'绿 Fₜ · 红 Fₙ · 紫 F','th','颜色对应图中的三种箭头。'));
 add(S,seg(u,.55,.8),'vt11',text(500,195,'Fₜ：切向分力','th','改变速度大小。'));
 add(S,seg(u,.68,.9),'vn11',text(500,265,'Fₙ：向心分力','th','改变速度方向。'));
 add(S,seg(u,.8,1),'vd11',text(500,340,'加速时合力不指向圆心','tm','若减速，合力会偏向运动反方向一侧。'));
 add(S,seg(u,.86,1),'general11',text(500,410,'一般曲线：分成许多小段，每段近似圆周','tm','教材末尾的一般曲线运动研究方法。'));
});
step(14,'回顾：向心力是匀速圆周运动中指向圆心的合力；它不是新的性质力，而是由引力、拉力、摩擦力或几个力的合力提供；大小为 Fn＝mω²r＝mv²/r；变速圆周运动中还要分出改变速率的切向分力。接下来到实验台亲手调一调。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'k121',text(340,105,'① 向心力：指向圆心的合力','th','匀速圆周运动的合力总指向圆心。'));
 add(S,seg(u,.2,.45),'k122',text(340,195,'② 不是新的性质力','th','由引力、拉力、摩擦力或合力提供。'));
 add(S,seg(u,.4,.65),'k123',{type:'bigtext',x:340,y:292,s:'Fₙ = mω²r = mv²/r',size:27,tip:'向心力大小。'});
 add(S,seg(u,.58,.82),'k124',text(340,380,'③ 变速圆周：切向分力改变快慢，向心分力改变方向','tm','这是入门图像，本节不作定量展开。'));
 add(S,seg(u,.78,1),'k125',text(340,478,'到下面的实验台调 m、r、ω，并判断谁提供向心力','th','动手探索会让比例关系更直观。'));
});
