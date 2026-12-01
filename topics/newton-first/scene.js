/* 牛顿第一定律 · 分步导览。内容以人教版必修第一册第四章第1节为准。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('person',(it,T,o,tp)=>{const x=it.x,y=it.y,s=it.s||1,c=it.fill;return`<g${o}${tp}><circle cx="${x}" cy="${y-20*s}" r="${7*s}" fill="${c}"/><line x1="${x}" y1="${y-13*s}" x2="${x}" y2="${y+9*s}" stroke="${c}" stroke-width="${4*s}" stroke-linecap="round"/><line x1="${x-10*s}" y1="${y-4*s}" x2="${x+10*s}" y2="${y-8*s}" stroke="${c}" stroke-width="${3*s}" stroke-linecap="round"/><line x1="${x}" y1="${y+9*s}" x2="${x-9*s}" y2="${y+24*s}" stroke="${c}" stroke-width="${3*s}" stroke-linecap="round"/><line x1="${x}" y1="${y+9*s}" x2="${x+11*s}" y2="${y+23*s}" stroke="${c}" stroke-width="${3*s}" stroke-linecap="round"/>${it.label?T(x,y+42,it.label,'ts'):''}</g>`},{centered:true});
registerType('cart',(it,T,o,tp)=>{const x=it.x,y=it.y,w=it.w||92,h=it.h||48;return`<g${o}${tp}><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8" fill="${it.fill}" stroke="rgba(120,120,120,.45)"/><circle cx="${x-w*.28}" cy="${y+h/2+9}" r="9" fill="#475569"/><circle cx="${x+w*.28}" cy="${y+h/2+9}" r="9" fill="#475569"/>${T(x,y,it.label||'小车','tm')}</g>`},{centered:true});
registerType('carrow',(it,T,o,tp)=>{const dx=it.x2-it.x1,dy=it.y2-it.y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,px=-uy,py=ux,bx=it.x2-ux*12,by=it.y2-uy*12;return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||4}" stroke-linecap="round"/><polygon points="${it.x2},${it.y2} ${bx+px*5},${by+py*5} ${bx-px*5},${by-py*5}" fill="${it.color}"/></g>`});
registerType('badge',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="15" fill="${it.fill}"/><text x="${it.x}" y="${it.y+1}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="#fff">${esc(it.s)}</text></g>`,{centered:true});
registerType('ltext',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x,it.y,it.s,it.c||'tm','start')}</g>`);

const NF_BLUE='#0284c7',NF_GREEN='#059669',NF_RED='#dc2626',NF_AMBER='#d97706',NF_PURPLE='#7c3aed',NF_GRAY='#64748b',NF_ORANGE='#ea580c',NF_STEEL='#94a3b8';
const nfLine=(pts,color,width=2.5,dash=false,tip)=>({type:'lines',lines:[pts],color,width,dash,x:0,y:0,w:680,h:540,tip});
const nfArrow=(x1,y1,x2,y2,color,tip,width=4)=>({type:'carrow',x1,y1,x2,y2,color,tip,width});
const nfLText=(x,y,s,c='tm',tip)=>({type:'ltext',x,y,s,c,tip});
const nfInterp=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
const nfArrowVec=(x,y,dx,dy,len,color,tip,width=4)=>{const L=Math.hypot(dx,dy)||1;return nfArrow(x,y,x+dx/L*len,y+dy/L*len,color,tip,width)};

chapter('1 · 经验为什么会误导');
step(12,'日常生活中，推车时要一直用力，停下推力车也很快停下。绿色箭头表示推力，蓝色箭头表示速度，红色竖线是停止位置。亚里士多德由此认为：必须有力作用，物体才能运动；没有力，物体就要静止。',(S,u)=>{
 add(S,seg(u,0,.2),'aTitle',text(340,62,'从“推才动、不推就停”开始','th','本步用小车再现亚里士多德得出结论所依赖的日常经验。'));
 add(S,seg(u,0,.2),'aFloor',nfLine([[65,280],[615,280]],NF_GRAY,3,false,'地面。小车在水平地面上运动。'));
 const pf=seg(u,.08,.45),cf=seg(u,.45,.92);
 const x=150+135*pf+95*(1-Math.pow(1-cf,1.7));
 add(S,seg(u,.05,.18),'aCart',{type:'cart',x,y:225,w:142,h:66,fill:'#cbd5e1',label:'小车',tip:'小车代表被推动的物体。'});
 if(pf<1)add(S,seg(u,.08,.2),'aPush',nfArrow(x-128,225,x-62,225,NF_GREEN,'绿色箭头表示手对小车的推力。',5));
 const vl=pf<1?45+45*pf:90*(1-cf)+8;
 if(vl>10)add(S,seg(u,.05,.18),'aVel',nfArrow(x+22,205,x+22+vl,205,NF_BLUE,'蓝色箭头表示小车的速度，长度只作定性比较。'));
 add(S,seg(u,.72,.9),'aStop',nfLine([[430,184],[430,258]],NF_RED,7,false,'红色竖线表示小车最后停下的位置。'));
 add(S,seg(u,.45,.75),'aThink',text(340,124,'亚里士多德的结论：力是维持运动的原因','th','这是由日常经验直接得出的旧观点，后面会看到它错在哪里。'));
 add(S,seg(u,.72,.95),'aNote',text(340,420,'经验是真的，解释却可能是错的','tm','车停下确实发生了，但“停下的原因”还需要进一步追查。'));
 add(S,seg(u,.86,1),'aQuestion',text(340,480,'真正的问题：究竟是什么让小车停下来？','ts','带着这个问题进入下一步。'))});
step(12,'可是滑冰运动员不再蹬冰后，并不会立刻停下，而是继续滑出很远。橙色小人表示运动员，蓝色箭头表示速度，红色箭头表示阻力；让他慢慢停下来的，是冰面和空气的阻力。',(S,u)=>{
 delList(S,u,['aTitle','aFloor','aCart','aPush','aVel','aStop','aThink','aNote','aQuestion']);
 add(S,seg(u,0,.2),'bTitle',text(340,62,'不用力推，运动也不会立刻消失','th','滑冰情景暴露出旧观点的矛盾。'));
 add(S,seg(u,0,.2),'bIce',nfLine([[60,310],[620,310],[60,320],[620,320]],NF_BLUE,2.2,false,'浅蓝色区域表示冰面。'));
 const f=seg(u,.1,.94),x=105+410*(1-Math.pow(1-f,1.55));
 add(S,seg(u,.05,.2),'bPerson',{type:'person',x,y:268,fill:NF_ORANGE,s:1.25,tip:'橙色小人表示滑冰运动员。他不再蹬冰，仍然继续向前滑。'});
 const vl=112*(1-f)+24;
 add(S,1,'bVel',nfArrow(x+18,207,x+18+vl,207,NF_BLUE,'蓝色箭头表示速度；长度变短表示运动员在阻力作用下逐渐减慢。'));
 add(S,1,'bFric',nfArrow(x-22,236,x-82,236,NF_RED,'红色箭头表示冰面和空气阻力，方向与运动方向相反。'));
 add(S,seg(u,.25,.55),'bNoPush',text(205,155,'没有继续蹬冰','tm','没有向前的推动力，运动仍然维持了一段距离。'));
 add(S,seg(u,.55,.88),'bKey',text(340,405,'真正该追问的是：什么让运动状态改变？','th','线索开始转向阻力，而不是“维持运动的力”。'));
 add(S,seg(u,.78,1),'bNote',text(340,460,'阻力越小，停下来得越慢','tm','这为伽利略的理想推理准备了事实基础。'))});

chapter('2 · 伽利略的理想实验');
step(12,'伽利略注意到：小球沿斜面向下滚动时速度增大，沿斜面向上滚动时速度减小。绿色小球表示研究对象，蓝色箭头越长，表示速度越大。',(S,u)=>{
 delList(S,u,['bTitle','bIce','bPerson','bVel','bFric','bNoPush','bKey','bNote']);
 add(S,seg(u,0,.2),'cTitle',text(340,62,'伽利略先抓住两个可靠事实','th','本步用左右两个斜面比较小球速度的变化。'));
 add(S,seg(u,.05,.2),'cDownRamp',nfLine([[82,180],[282,326]],NF_GRAY,6,false,'左侧斜面。小球沿它向下滚动。'));
 add(S,seg(u,.05,.2),'cUpRamp',nfLine([[398,326],[598,180]],NF_GRAY,6,false,'右侧斜面。小球沿它向上滚动。'));
 const f=seg(u,.12,.9);
 const df=f*f,uf=1-(1-f)*(1-f);
 const[dx,dy]=nfInterp([102,193],[262,313],df),[ux2,uy2]=nfInterp([418,313],[578,193],uf);
 add(S,1,'cBallD',{type:'solid',x:dx,y:dy,r:13,fill:NF_GREEN,tip:'绿色小球沿斜面向下滚，速度越来越大。'});
 add(S,1,'cBallU',{type:'solid',x:ux2,y:uy2,r:13,fill:NF_GREEN,tip:'绿色小球沿斜面向上滚，速度越来越小。'});
 add(S,1,'cVD',nfArrowVec(dx,dy-28,160,120,28+54*f,NF_BLUE,'蓝色箭头表示小球速度。向下滚时箭头越来越长。'));
 add(S,1,'cVU',nfArrowVec(ux2,uy2-28,180,-140,82-52*f,NF_BLUE,'蓝色箭头表示小球速度。向上滚时箭头越来越短。'));
 add(S,seg(u,.15,.4),'cDownTxt',text(182,382,'向下滚：速度增大','tm','重力沿斜面的效果使小球加快。'));
 add(S,seg(u,.15,.4),'cUpTxt',text(498,382,'向上滚：速度减小','tm','重力沿斜面的效果使小球减慢。'));
 add(S,seg(u,.62,.9),'cGuess',nfLine([[230,452],[450,452]],NF_GRAY,3,true,'水平面是两种斜面情况之间的过渡。'));
 add(S,seg(u,.66,.95),'cGuessTxt',text(340,488,'那么，水平面上应当怎样？','th','伽利略猜想：不增不减。下一步检验现实与猜想的差别。'))});
step(12,'他进一步猜想：如果小球沿水平面滚动，速度应该不增不减。但真实水平面上小球仍会越滚越慢，伽利略把原因指向难以避免的摩擦作用。',(S,u)=>{
 delList(S,u,['cTitle','cDownRamp','cUpRamp','cBallD','cBallU','cVD','cVU','cDownTxt','cUpTxt','cGuess','cGuessTxt']);
 add(S,seg(u,0,.2),'dTitle',text(340,62,'真实水平面：猜想似乎“失灵”','th','本步比较小球速度逐渐减小的过程和反向的摩擦阻力。'));
 add(S,seg(u,.05,.2),'dRail',nfLine([[70,270],[610,270]],NF_GRAY,6,false,'水平面。'));
 const f=seg(u,.08,.84),x=105+390*(1-Math.pow(1-f,2.1));
 add(S,seg(u,.05,.15),'dBall',{type:'solid',x,y:247,r:18,fill:NF_GREEN,tip:'小球在真实水平面上越滚越慢，最后停下。'});
 const vl=112*(1-f);
 if(vl>7)add(S,Math.min(1,vl/36),'dVel',nfArrow(x+18,272,x+18+vl,272,NF_BLUE,'蓝色速度箭头逐渐变短；小球停下时速度为零，箭头也消失。'));
 const frvis=seg(u,.18,.5)*(1-seg(u,.72,.9));
 if(frvis>.02)add(S,frvis,'dFric',nfArrow(x-25,247,x-90,247,NF_RED,'红色箭头表示滑动摩擦阻力。小球停下后，滑动摩擦力不再存在，箭头随之消失。'));
 add(S,seg(u,.52,.85),'dStop',nfLine([[520,214],[520,276]],NF_RED,7,false,'小球最终停下的位置。'));
 add(S,seg(u,.15,.42),'dGuess',text(340,136,'猜想：水平面上速度不增不减','tm','先记住伽利略的猜想，再看真实水平面发生了什么。'));
 add(S,seg(u,.35,.7),'dTxt',text(340,365,'水平面上仍然变慢，并不是猜想错了','th','真实世界中摩擦难以避免。'));
 add(S,seg(u,.7,1),'dNote',text(340,425,'伽利略的判断：摩擦把小球“拖慢”了','tm','如果摩擦消失，结果才会显露出来。'))});
step(12,'想象把摩擦完全去掉：小球从左侧斜面由静止滚下，再冲上右侧斜面，应当到达原来的高度。虚线标出释放高度，用来比较小球到达的位置。',(S,u)=>{
 delList(S,u,['dTitle','dRail','dBall','dVel','dFric','dStop','dGuess','dTxt','dNote']);
 add(S,seg(u,0,.2),'eTitle',text(340,62,'第一步理想化：没有摩擦','th','这是想象中的无摩擦情形，不是现实装置的直接记录。'));
 add(S,seg(u,.05,.2),'eTrack',nfLine([[130,170],[340,365],[550,170]],NF_GRAY,6,false,'两个倾角相同的斜面。'));
 add(S,seg(u,.12,.35),'eLevel',nfLine([[112,170],[568,170]],NF_BLUE,2,true,'蓝色虚线标出小球的释放高度。'));
 add(S,seg(u,.15,.4),'eIdeal',nfLText(468,128,'理想化：无摩擦','tm','把实际存在、影响运动的摩擦在想象中去掉。'));
 const down=seg(u,.12,.48),up=seg(u,.48,.86);
 let pos;
 if(up>0){const g=1-(1-up)*(1-up);pos=nfInterp([340,365],[550,170],g)}
 else{const f=down*down;pos=nfInterp([130,170],[340,365],f)}
 add(S,seg(u,.05,.15),'eStart',{type:'solid',x:130,y:170,r:15,fill:'#64748b',op:.45,tip:'释放位置。小球从这里由静止开始。'});
 if(up>0)add(S,1,'eBall',{type:'solid',x:pos[0],y:pos[1],r:15,fill:NF_GREEN,tip:'无摩擦时，小球冲上右侧斜面并到达原来的高度。'});
 else add(S,1,'eBall',{type:'solid',x:pos[0],y:pos[1],r:15,fill:NF_GREEN,tip:'小球先沿左侧斜面加速下滑。'});
 add(S,seg(u,.82,.95),'eEnd',{type:'solid',x:550,y:170,r:15,fill:'none',tip:'终点与起点在同一高度。'});
 add(S,seg(u,.82,.95),'eEndRing',{type:'atom',x:550,y:170,r:19,tip:'空心圆标记小球到达原来高度的位置。'});
 add(S,seg(u,.72,.95),'eSame',text(340,428,'没有摩擦 → 到达原来的高度','th','高度相同是伽利略推理的关键。'));
 add(S,seg(u,.85,1),'eNote',text(340,474,'这不是说现实中摩擦不存在，而是先把它在思想中去掉','ts','理想化是抓住本质的方法。'))});
step(12,'把第二个斜面的倾角减小，小球仍然要到达原来的高度，只是运动的距离更长。图中实线和虚线对比两种倾角，水平距离明显不同，这正是关键线索。',(S,u)=>{
 delList(S,u,['eTitle','eTrack','eLevel','eIdeal','eStart','eBall','eEnd','eEndRing','eSame','eNote']);
 add(S,seg(u,0,.2),'fTitle',text(340,62,'第二步推理：减小右侧斜面的倾角','th','实线是较平缓的斜面，虚线是较陡的斜面。'));
 add(S,seg(u,.05,.2),'fLeft',nfLine([[90,170],[300,365]],NF_GRAY,6,false,'左侧斜面保持不变。'));
 add(S,seg(u,.1,.3),'fSteep',nfLine([[300,365],[485,170]],NF_PURPLE,3,true,'紫色虚线：较陡的第二个斜面。'));
 add(S,seg(u,.1,.3),'fShallow',nfLine([[300,365],[610,170]],NF_GRAY,6,false,'灰色实线：倾角更小的第二个斜面。'));
 add(S,seg(u,.15,.4),'fLevel',nfLine([[72,170],[628,170]],NF_BLUE,2,true,'蓝色虚线仍是释放高度。'));
 const down=seg(u,.12,.43),up=seg(u,.43,.86);
 let pos;
 if(up>0)pos=nfInterp([300,365],[610,170],1-(1-up)*(1-up));
 else pos=nfInterp([90,170],[300,365],down*down);
 add(S,1,'fBall',{type:'solid',x:pos[0],y:pos[1],r:14,fill:NF_GREEN,tip:'无论右侧斜面较陡还是较平缓，无摩擦时小球都应回到同一高度。'});
 add(S,seg(u,.78,.92),'fEndA',{type:'atom',x:485,y:170,r:15,tip:'较陡斜面上的到达点。'});
 add(S,seg(u,.78,.92),'fEndB',{type:'atom',x:610,y:170,r:15,tip:'较平缓斜面上的到达点，仍然是同一高度。'});
 add(S,seg(u,.35,.65),'fDim1',{type:'lines',lines:[[[300,430],[485,430]],[[300,424],[300,436]],[[485,424],[485,436]]],color:NF_PURPLE,width:2,x:0,y:0,w:680,h:540,tip:'紫色线段表示较陡斜面对应的水平距离。'});
 add(S,seg(u,.45,.75),'fDim2',{type:'lines',lines:[[[300,474],[610,474]],[[300,468],[300,480]],[[610,468],[610,480]]],color:NF_BLUE,width:2,x:0,y:0,w:680,h:540,tip:'蓝色线段表示较平缓斜面对应的水平距离。'});
 add(S,seg(u,.42,.7),'fDimT1',text(392,414,'距离较短','ts','较陡时，回到原高度所需路程较短。'));
 add(S,seg(u,.55,.85),'fDimT2',text(455,505,'倾角越小，距离越长','ts','水平距离明显增加。'))});
step(13,'当第二个斜面最终变成水平面时，小球永远达不到原来的高度，就会保持进入水平面时的速度沿直线运动下去。等间距残影表示相同时间走过相同路程。',(S,u)=>{
 delList(S,u,['fTitle','fLeft','fSteep','fShallow','fLevel','fBall','fEndA','fEndB','fDim1','fDim2','fDimT1','fDimT2']);
 add(S,seg(u,0,.2),'gTitle',text(340,62,'最后一步推理：把斜面放平','th','这是逻辑推理的极限情形。'));
 add(S,seg(u,.05,.2),'gRamp',nfLine([[82,180],[232,360]],NF_GRAY,6,false,'小球先从左侧斜面滚下。'));
 add(S,seg(u,.1,.28),'gFlat',nfLine([[232,360],[665,360]],NF_GRAY,6,false,'右侧已经变成水平面，并延伸到画面之外。'));
 add(S,seg(u,.12,.32),'gLevel',nfLine([[70,180],[310,180]],NF_BLUE,2,true,'蓝色虚线仍是原来的释放高度。'));
 const down=seg(u,.1,.34),run=seg(u,.34,.94);
 let pos;
 if(run>0)pos=[232+390*run,360];
 else pos=nfInterp([82,180],[232,360],down*down);
 add(S,1,'gBall',{type:'solid',x:pos[0],y:pos[1]-16,r:15,fill:NF_GREEN,tip:'无摩擦时，小球在水平面上不会减速。'});
 const ghostX=[330,430,530];
 ghostX.forEach((gx,i)=>{
  if(pos[0]>gx+8)add(S,1,'gGhost'+i,{type:'solid',x:gx,y:344,r:15,fill:'#94a3b8',op:.28,tip:'等间距残影表示相同时间间隔内走过相同路程，即速度不变。'});
  if(pos[0]>gx+8)add(S,1,'gV'+i,nfArrow(gx-5,305,gx+58,305,NF_BLUE,'相同长度的蓝色箭头表示速度大小不变。',3));
 });
 if(run>0)add(S,1,'gVNow',nfArrow(pos[0]-5,305,pos[0]+58,305,NF_BLUE,'小球保持同一速度继续前进。',3));
 add(S,seg(u,.38,.68),'gTxt1',text(435,230,'放平后，再也升不回原来的高度','th','它缺少“停下来”的理由。'));
 add(S,seg(u,.65,.94),'gTxt2',text(470,440,'推理结果：保持匀速直线运动','th','结论来自逻辑推理，不是把斜面真的做到无限长。'));
 add(S,seg(u,.82,1),'gNoForce',text(150,455,'没有力来维持它','tm','也没有必要有力来维持它。'))});
step(12,'阻力不可能完全消除，斜面也不可能无限长，所以伽利略斜面实验不是能真实完成的实验，而是在实验事实基础上进行逻辑推理的理想实验。',(S,u)=>{
 delList(S,u,['gTitle','gRamp','gFlat','gLevel','gBall','gGhost0','gGhost1','gGhost2','gV0','gV1','gV2','gVNow','gTxt1','gTxt2','gNoForce']);
 add(S,seg(u,0,.2),'hTitle',text(340,62,'为什么叫“理想实验”？','th','理想实验不是没有根据的幻想，而是事实加严密推理。'));
 add(S,seg(u,.05,.2),'hFrameL',box(55,112,270,280,'frame','','左图表示真实能做的实验。'));
 add(S,seg(u,.05,.2),'hFrameR',box(355,112,270,280,'frame','','右图表示去掉摩擦后的理想情形。'));
 add(S,seg(u,.12,.32),'hLabL',text(190,138,'真实实验','th','摩擦总会存在，小球到不了原高度。'));
 add(S,seg(u,.12,.32),'hLabR',text(490,138,'思想中的极限','th','在想象中把摩擦去掉。'));
 add(S,seg(u,.1,.3),'hRealRamp',nfLine([[90,210],[175,330],[280,218]],NF_GRAY,5,false,'真实斜面装置示意。'));
 add(S,seg(u,.15,.35),'hTargetL',nfLine([[82,210],[292,210]],NF_BLUE,2,true,'原高度。'));
 add(S,seg(u,.45,.7),'hRealBall',{type:'solid',x:247,y:246,r:12,fill:NF_GREEN,tip:'真实小球受阻力影响，只能到达较低的位置。'});
 add(S,seg(u,.5,.75),'hGap',nfArrow(270,214,270,243,NF_RED,'红色箭头表示真实结果与原高度之间的差距。',3));
 add(S,seg(u,.1,.3),'hIdealRamp',nfLine([[390,210],[475,330],[580,210]],NF_GRAY,5,true,'理想斜面用虚线表示：它不是能真正造出来的装置。'));
 add(S,seg(u,.15,.35),'hTargetR',nfLine([[382,210],[592,210]],NF_BLUE,2,true,'原高度。'));
 add(S,seg(u,.45,.7),'hIdealBall',{type:'solid',x:580,y:210,r:12,fill:NF_GREEN,tip:'在无摩擦的理想情形中，小球到达原来的高度。'});
 add(S,seg(u,.68,.92),'hMethod',text(340,438,'实验事实  +  逻辑推理  →  理想实验','th','伽利略方法的精华：想象去掉摩擦，抓住运动本质。'));
 add(S,seg(u,.82,1),'hWarn',text(340,488,'不能把它当成“有人真实完成过”的实验','tm','教材明确指出：阻力不可能完全消除，斜面也不可能无限长。'))});

chapter('3 · 笛卡儿与牛顿');
step(12,'笛卡儿进一步补充：如果运动中的物体没有受到力的作用，它将以同一速度沿同一直线继续运动，既不会停下来，也不会偏离原来的方向。',(S,u)=>{
 delList(S,u,['hTitle','hFrameL','hFrameR','hLabL','hLabR','hRealRamp','hTargetL','hRealBall','hGap','hIdealRamp','hTargetR','hIdealBall','hMethod','hWarn']);
 add(S,seg(u,0,.2),'iTitle',text(340,62,'笛卡儿：速度大小和方向都不变','th','笛卡儿把“沿同一直线”说得更明确。'));
 add(S,seg(u,.08,.25),'iLine',nfLine([[82,270],[610,270]],NF_GRAY,4,false,'水平直线。运动方向始终沿这条线。'));
 const f=seg(u,.1,.92),x=110+430*f;
 add(S,1,'iBall',{type:'solid',x,y:254,r:14,fill:NF_PURPLE,tip:'紫色小球表示不受力作用的运动物体。'});
 [190,320,450].forEach((gx,k)=>{
  if(x>gx+8)add(S,1,'iGhost'+k,{type:'solid',x:gx,y:254,r:14,fill:'#a78bfa',op:.25,tip:'等间距位置表示相同时间内通过相同路程。'});
  if(x>gx+8)add(S,1,'iV'+k,nfArrow(gx-6,212,gx+62,212,NF_BLUE,'速度箭头长度相同，表示速度大小不变。',3));
 });
 if(f>0)add(S,1,'iVNow',nfArrow(x-6,212,x+62,212,NF_BLUE,'速度大小不变。',3));
 add(S,seg(u,.3,.6),'iStraight',text(340,360,'同一速度 · 同一直线','th','不偏转，也不停下。'));
 add(S,seg(u,.62,.9),'iNoForce',text(340,420,'没有受到力的作用','tm','这里的“没有力”指没有迫使它改变运动状态的作用。'));
 add(S,seg(u,.82,1),'iNote',text(340,475,'笛卡儿认为这应该成为自然观的基石','ts','教材在牛顿第一定律前补充了这一思想。'))});
step(13,'牛顿在前人基础上概括出：一切物体总保持匀速直线运动状态或静止状态，除非作用在它上面的力迫使它改变这种状态。这就是牛顿第一定律。',(S,u)=>{
 delList(S,u,['iTitle','iLine','iBall','iGhost0','iGhost1','iGhost2','iV0','iV1','iV2','iVNow','iStraight','iNoForce','iNote']);
 add(S,seg(u,0,.2),'jTitle',text(340,58,'牛顿第一定律（惯性定律）','th','牛顿在伽利略和笛卡儿工作的基础上提出。'));
 add(S,seg(u,.05,.25),'jLawBox',box(62,92,556,126,'frame','','牛顿第一定律的教材表述。'));
 add(S,seg(u,.12,.4),'jLaw1',text(340,133,'一切物体总保持匀速直线运动状态或静止状态','th','前半句：没有被迫改变时，运动状态保持不变。'));
 add(S,seg(u,.2,.48),'jLaw2',text(340,174,'除非作用在它上面的力迫使它改变这种状态','th','后半句：力的作用效果是改变运动状态。'));
 add(S,seg(u,.35,.6),'jLeftCard',box(78,260,238,150,'frame','','不受迫改变时，物体保持原来的运动状态。'));
 add(S,seg(u,.35,.6),'jRightCard',box(364,260,238,150,'frame','','受到力时，速度大小或方向会改变。'));
 add(S,seg(u,.42,.68),'jKeepT',text(197,286,'保持','th','静止或匀速直线运动状态保持不变。'));
 add(S,seg(u,.42,.68),'jChangeT',text(483,286,'改变','th','运动状态包括速度大小和方向。'));
 add(S,seg(u,.45,.7),'jDots',nfLine([[112,348],[282,348]],NF_BLUE,3,false,'直线轨迹。'));
 add(S,seg(u,.48,.75),'jDot1',{type:'solid',x:135,y:348,r:7,fill:NF_BLUE,tip:'等间距位置。'});
 add(S,seg(u,.55,.8),'jDot2',{type:'solid',x:197,y:348,r:7,fill:NF_BLUE,tip:'等间距位置。'});
 add(S,seg(u,.62,.85),'jDot3',{type:'solid',x:259,y:348,r:7,fill:NF_BLUE,tip:'等间距位置。'});
 add(S,seg(u,.45,.7),'jCurve',nfLine([[405,365],[455,345],[505,305],[560,284]],NF_BLUE,3,false,'方向发生改变的轨迹示意。'));
 add(S,seg(u,.58,.82),'jForce',nfArrow(492,376,492,320,NF_RED,'红色箭头表示外力。力使运动状态改变。'));
 add(S,seg(u,.82,1),'jNote',text(340,462,'力不是维持运动状态的原因，而是改变运动状态的原因','th','这是牛顿第一定律揭示的运动和力的关系。'));
 add(S,seg(u,.9,1),'jNote2',text(340,503,'速度大小或方向改变，都叫运动状态改变','ts','由静止变运动、由运动变静止也属于运动状态改变。'))});

chapter('4 · 惯性与误区');
step(12,'物体保持原来匀速直线运动状态或静止状态的性质叫作惯性。白纸突然被向右拉动时，钢球由于惯性相对桌面几乎不动，并非有人向后推它。',(S,u)=>{
 delList(S,u,['jTitle','jLawBox','jLaw1','jLaw2','jLeftCard','jRightCard','jKeepT','jChangeT','jDots','jDot1','jDot2','jDot3','jCurve','jForce','jNote','jNote2']);
 add(S,seg(u,0,.2),'kTitle',text(340,62,'惯性：保持原来运动状态的性质','th','本步再现教材拓展学习中的纸和钢球情景。'));
 add(S,seg(u,.05,.2),'kTable',nfLine([[60,405],[620,405]],NF_GRAY,6,false,'桌面。'));
 const f=seg(u,.18,.78),px=130+230*f;
 add(S,seg(u,.08,.25),'kOrig',nfLine([[130,378],[370,378],[370,400],[130,400],[130,378]],NF_GRAY,1.8,true,'虚线框表示白纸原来的位置。'));
 add(S,1,'kPaper',box(px,378,240,22,'gray','白纸','白纸被突然向右拉动。'));
 add(S,1,'kPull',nfArrow(px+160,362,px+235,362,NF_RED,'红色箭头表示白纸被迅速向右拉动。'));
 add(S,seg(u,.08,.25),'kMark',nfLine([[250,310],[250,405]],NF_BLUE,1.8,true,'蓝色虚线标记桌面上的固定位置。'));
 add(S,seg(u,.08,.25),'kBall',{type:'solid',x:250,y:362+27*Math.pow(seg(u,.48,.7),2),r:16,fill:NF_STEEL,tip:'钢球的水平位置相对桌面几乎不变；纸抽走后，它落到桌面上。'});
 add(S,seg(u,.52,.82),'kStill',text(250,302,'钢球相对桌面几乎不动','tm','它保持原来的静止状态，这正是惯性。'));
 add(S,seg(u,.72,1),'kRel',text(430,438,'相对纸面，球看起来向后移动','tm','只是纸在它下面向前走了，并不是有人把球向后推。'));
 add(S,seg(u,.86,1),'kDef',text(340,492,'保持原来匀速直线运动状态或静止状态的性质 = 惯性','th','惯性是物体固有的性质。'))});
step(12,'惯性是物体固有的属性，一切物体都有惯性。质量是惯性大小的唯一量度：质量越大，运动状态越难改变；质量只有大小没有方向，单位是千克。',(S,u)=>{
 delList(S,u,['kTitle','kTable','kOrig','kPaper','kPull','kMark','kBall','kStill','kRel','kDef']);
 add(S,seg(u,0,.2),'lTitle',text(340,62,'惯性大小用什么量度？','th','比较质量不同的物体有多难改变运动状态。'));
 add(S,seg(u,.08,.28),'lSmall',{type:'solid',x:190,y:285,r:24,fill:'#38bdf8',inlabel:'1 kg',label:'小石块',tip:'质量较小，惯性较小。'});
 add(S,seg(u,.08,.28),'lBig',{type:'solid',x:492,y:285,r:42,fill:'#f59e0b',inlabel:'5 kg',label:'大石块',tip:'质量较大，惯性较大。图中大小只是示意，不按体积比例。'});
 add(S,seg(u,.25,.55),'lF1',nfArrow(82,285,140,285,NF_RED,'较小的力就能明显改变小石块的运动状态。',4));
 add(S,seg(u,.25,.55),'lF2',nfArrow(330,285,430,285,NF_RED,'要同样明显地改变大石块的运动状态，需要更大的力。',7));
 add(S,seg(u,.5,.78),'lV1',nfArrow(190,220,262,220,NF_BLUE,'目标：获得相同的速度。'));
 add(S,seg(u,.5,.78),'lV2',nfArrow(492,220,564,220,NF_BLUE,'目标：获得相同的速度。'));
 add(S,seg(u,.62,.9),'lSame',text(340,382,'让它们获得同样的速度：质量大的更费力','th','教材用抛掷不同质量的石块说明这一经验。'));
 add(S,seg(u,.78,1),'lMass',text(340,438,'质量越大，惯性越大；质量是惯性大小的唯一量度','th','惯性与物体是否运动、运动多快无关。'));
 add(S,seg(u,.9,1),'lUnit',text(340,488,'质量是标量 · 国际单位：千克（kg）','ts','箭头长短只表示难易程度，不作定量计算。'))});
step(14,'请纠正三个常见误区：力不是维持运动的原因，而是改变运动状态的原因；惯性大小不由速度决定；牛顿第一定律不能用实验直接验证。',(S,u)=>{
 delList(S,u,['lTitle','lSmall','lBig','lF1','lF2','lV1','lV2','lSame','lMass','lUnit']);
 add(S,seg(u,0,.2),'mTitle',text(340,58,'回顾：三句话避开常见误区','th','最后用三张卡片总结本节。'));
 const rows=[
  ['力是维持运动的原因','力是改变运动状态的原因','没有力也能保持运动'],
  ['速度越大，惯性越大','质量是惯性大小的唯一量度','惯性与快慢无关'],
  ['牛顿第一定律可直接验证','它是在事实基础上通过逻辑推理概括出来的','完全不受力并不存在']];
 rows.forEach((r,i)=>{
  const y=105+i*120;
  add(S,seg(u,.08+i*.12,.25+i*.12),'mCard'+i,box(58,y,564,94,'frame','','误区与正确说法对照。'));
  add(S,seg(u,.15+i*.12,.32+i*.12),'mBad'+i,{type:'badge',x:93,y:y+30,s:'×',fill:NF_RED,tip:'错误说法。'});
  add(S,seg(u,.15+i*.12,.32+i*.12),'mOk'+i,{type:'badge',x:93,y:y+66,s:'✓',fill:NF_GREEN,tip:'正确说法。'});
  add(S,seg(u,.18+i*.12,.36+i*.12),'mWrong'+i,nfLText(125,y+30,r[0],'tm','错误说法。'));
  add(S,seg(u,.24+i*.12,.42+i*.12),'mRight'+i,nfLText(125,y+66,r[1],'th','正确说法。'));
  add(S,seg(u,.34+i*.12,.52+i*.12),'mWhy'+i,nfLText(362,y+30,r[2],'ts','补充说明。'));
 });
 add(S,seg(u,.72,.95),'mEnd',text(340,494,'下面到实验台调倾角和摩擦，亲手再现伽利略的推理','tm','重点观察：摩擦越小，小球越接近原来的高度；放平且无摩擦时，它不会停下。'))});
