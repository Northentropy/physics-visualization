/* 质点与参考系 · 分步导览。状态随时间逐帧重建，位置直接写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b';
const birdLines=(cx,cy,flap,s=1)=>{
 const w=Math.sin(flap)*26*s;
 return[[[cx-46*s,cy+4],[cx-20*s,cy-2],[cx,cy-13*s],[cx+20*s,cy-2],[cx+46*s,cy+4]],[[cx-42*s,cy],[cx,cy-13*s],[cx+42*s,cy]],[[cx-4,cy-4],[cx-34*s,cy-34*s+w]],[[cx+4,cy-4],[cx+34*s,cy-34*s+w]]]};
const spokes=(cx,cy,r,ang,n=3)=>{
 const out=[];for(let i=0;i<n;i++){const a=ang+i*2*Math.PI/n;out.push([[cx,cy],[cx+r*Math.cos(a),cy+r*Math.sin(a)]])}return out};
const person=(cx,cy,fill,s=1)=>`<g><circle cx="${cx}" cy="${cy-14*s}" r="${7*s}" fill="${fill}"/><line x1="${cx}" y1="${cy-7*s}" x2="${cx}" y2="${cy+10*s}" stroke="${fill}" stroke-width="${4*s}" stroke-linecap="round"/><line x1="${cx-6*s}" y1="${cy+10*s}" x2="${cx+6*s}" y2="${cy+10*s}" stroke="${fill}" stroke-width="${3*s}" stroke-linecap="round"/></g>`;
registerType('person',(it,T,o,tp)=>`<g${o}${tp}>${person(it.x,it.y,it.fill,it.s||1)}${it.label?T(it.x,it.y+30,it.label,'ts'):''}</g>`,{centered:true});

chapter('1 · 质点');
step(12,'雄鹰在空中翱翔：身体向前运动的同时，翅膀还在上下扇动；足球在地上滚动的同时还在旋转。物体各部分的运动一般并不相同——要准确地描述运动，并不简单。',(S,u)=>{
 const bx=120+250*seg(u,0,.9),by=170;
 add(S,u,'bird',{type:'lines',lines:birdLines(bx,by,u*Math.PI*4,2),color:AMBER,width:3.5,x:bx-55,y:by-60,w:110,h:80,tip:'雄鹰身体向前，翅膀同时上下扇动，各部分运动不同。'});
 add(S,u,'birdl',text(240,280,'翅膀在扇动','tm','研究翅膀怎样扇动时，形状和运动细节很重要。'));
 const cx2=400+130*seg(u,0,.9),cy2=350;
 add(S,u,'ball',{type:'solid',x:cx2,y:cy2,r:30,fill:'#94a3b8',tip:'足球在向前滚动的同时还在旋转。'});
 add(S,u,'spin',{type:'lines',lines:spokes(cx2,cy2,22,u*Math.PI*3),color:BLUE,width:2.5,x:cx2-16,y:cy2-16,w:32,h:32,tip:'旋转意味着球上各点的运动方向各不相同。'});
 add(S,u,'balll',text(500,420,'足球在转动','tm','滚动加转动：各部分运动不一样。'));
 add(S,u,'q',text(340,480,'物体有大小和形状，各部分运动一般不一样','th','这是准确描述运动的困难所在。'))});
step(12,'不过，如何描述要看研究的问题：研究雄鹰怎样飞行，翅膀的运动方式很重要；只关心它从哪里飞到了哪里，就不必在意形状，把它看成一个点就够了。',(S,u)=>{
 delList(S,u,['birdl','ball','spin','balll','q']);
 const bx=150+120*seg(u,0,.5);
 add(S,u,'bird',{type:'lines',lines:birdLines(bx,160,2,1.9),color:AMBER,width:3.5,x:bx-50,y:90,w:100,h:80,tip:'研究飞行方式时，不能忽略翅膀的形状和运动。'});
 add(S,u,'no',text(190,300,'研究怎么飞 → 形状很重要','tm','这时不能把雄鹰看成一个点。'));
 const f=seg(u,.45,1);
 if(f>0){const x=390+170*f,y=330-120*Math.sin(f*Math.PI);
  add(S,1,'pt',{type:'solid',x,y,r:8,fill:AMBER,tip:'只关心从哪里飞到哪里时，可以把雄鹰当作一个点。'});
  add(S,1,'path',{type:'lines',lines:[[[390,330],[475,225],[560,330]]],color:BLUE,width:2,dash:true,x:390,y:225,w:170,h:105,tip:'只关心整体位置的移动轨迹。'})}
 add(S,u,'yes',text(480,420,'只关心飞到哪 → 一个点就够','tm','这时形状和大小可以忽略。'))});
step(12,'在某些情况下，可以忽略物体的大小和形状，把它简化为一个具有质量的点——这样的点叫作质点。突出主要因素、忽略次要因素，建立理想化的物理模型，是物理学经常采用的方法。',(S,u)=>{
 delList(S,u,['bird','no','pt','path','yes']);
 const k=seg(u,.1,.5);
 if(k<1)add(S,1-k*.9,'bigbird',{type:'lines',lines:birdLines(200,210,1,1.4),color:AMBER,width:3.5,x:140,y:150,w:120,h:90,tip:'物体的大小和形状。'});
 add(S,seg(u,.3,.7),'mp',{type:'solid',x:480,y:210,r:11,fill:AMBER,inlabel:'m',tip:'质点：忽略大小和形状后，只剩质量的点。'});
 add(S,seg(u,.35,.75),'arr1',arrow(280,210,440,210,[330,196],[400,196],'忽略大小和形状，保留质量。'));
 add(S,seg(u,.55,1),'def',text(340,350,'质点：有质量的点 · 理想化模型','th','质点是一种理想化模型，现实中并不存在真正的质点。'));
 add(S,seg(u,.7,1),'def2',text(340,400,'突出主要因素，忽略次要因素','tm','这是物理学建立模型的基本思路。'))});
step(13,'研究地球公转时：地球直径约 1.3×10⁴ km，还不到日地距离 1.5×10⁸ km 的万分之一。由地球大小引起的运动差异很小，可以忽略它的大小和形状，把地球视为质点。',(S,u)=>{
 delList(S,u,['bigbird','mp','arr1','def','def2']);
 add(S,seg(u,0,.2),'sun',{type:'solid',x:340,y:225,r:38,fill:'#f59e0b',label:'太阳',tip:'太阳。图中距离和大小不按真实比例。'});
 const orbPts=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;orbPts.push([340+185*Math.cos(a),225+150*Math.sin(a)])}
 add(S,seg(u,0,.2),'orb',{type:'lines',lines:[orbPts],color:'#94a3b8',width:1.6,dash:true,x:155,y:75,w:370,h:300,tip:'地球公转轨道示意，真实轨道接近圆形。'});
 const a=seg(u,.15,1)*Math.PI*1.7-Math.PI/2;
 const ex=340+185*Math.cos(a),ey=225+150*Math.sin(a);
 add(S,seg(u,.15,.3),'earth',{type:'solid',x:ex,y:ey,r:12,fill:BLUE,label:'地球',tip:'研究公转时，地球可以视为质点。'});
 add(S,seg(u,.4,.8),'ratio',text(340,462,'地球直径不到日地距离的万分之一 → 可视为质点','th','1.3×10⁴ km 对比 1.5×10⁸ km，大小引起的差异可忽略。'))});
step(13,'列车在平直轨道上行驶，传动机构和车轮的运动很复杂；但只关心列车整体从哪里开到哪里时，可以不考虑各部分的差异，用一个点的运动代替整列列车——它也可以看成质点。',(S,u)=>{
 delList(S,u,['sun','orb','earth','ratio']);
 add(S,seg(u,0,.2),'rail',{type:'lines',lines:[[[60,380],[620,380]],[[60,394],[620,394]]],color:GRAYC,width:3,x:60,y:380,w:560,h:14,tip:'平直轨道。'});
 const dx=40+330*seg(u,.1,.9);
 add(S,seg(u,0,.2),'train',{type:'box',x:dx,y:270,w:230,h:90,c:'gray',l1:'列车',tip:'车轮和传动机构运动复杂，但整车一起平移。'});
 add(S,seg(u,.15,.4),'wh1',{type:'solid',x:dx+50,y:368,r:12,fill:GRAYC,tip:'车轮在转动，运动比车身复杂。'});
 add(S,seg(u,.15,.4),'wh2',{type:'solid',x:dx+180,y:368,r:12,fill:GRAYC,tip:'车轮在转动，运动比车身复杂。'});
 add(S,seg(u,.5,.9),'trainpt',{type:'solid',x:dx+190,y:285,r:8,fill:AMBER,tip:'只关心整车位置时，一个点就能代表整列列车。'});
 add(S,seg(u,.6,1),'tn',text(340,455,'只关心整车位置 → 一个点就能代替整列列车','th','平移时车上各点运动相同，也可简化为质点。'))});
step(13,'反过来：研究怎样踢出“香蕉球”时，踢到球的不同部位会产生不同的旋转，旋转正是问题的核心——这时不能把足球看成质点。只研究它整体的飞行弧线，才可以。',(S,u)=>{
 delList(S,u,['rail','train','wh1','wh2','trainpt','tn']);
 const arc=f=>{const x=140+360*f,y=390-260*f+180*f*f;return[x,y]};
 const arcPts=[];for(let i=0;i<=20;i++)arcPts.push(arc(i/20));
 const f=seg(u,.1,.85);
 if(f>0){const[x,y]=arc(f);
  add(S,1,'sb',{type:'solid',x,y,r:19,fill:'#94a3b8',tip:'研究旋转时，足球不能看成质点。'});
  add(S,1,'ss',{type:'lines',lines:spokes(x,y,14,f*Math.PI*5),color:BLUE,width:2.5,x:x-14,y:y-14,w:28,h:28,tip:'旋转方向影响球的飞行轨迹。'})}
 add(S,seg(u,0,.3),'cv',{type:'lines',lines:[arcPts],color:'#94a3b8',width:1.8,dash:true,x:140,y:130,w:360,h:260,tip:'球的飞行弧线示意。真实香蕉球还有水平方向的侧弯，这里只画竖直面内的弧线。'});
 add(S,seg(u,.45,.8),'bn',text(340,462,'研究旋转和踢法 → 不能当质点','th','旋转正是要研究的问题，不能忽略。'));
 add(S,seg(u,.7,1),'bn2',text(340,503,'只研究飞行弧线 → 可以当质点','tm','同一个足球，问题不同，结论不同。'))});
step(12,'所以，一个物体能否看成质点，由所要研究的问题决定。同一个物体，研究的问题不同，有时可以、有时不能看成质点——这和物体本身的大小没有必然关系。',(S,u)=>{
 delList(S,u,['sb','ss','cv','bn','bn2']);
 add(S,seg(u,0,.3),'rule',text(340,140,'能否看成质点，看研究的问题，不看物体大小','th','这是判断质点的标准。'));
 add(S,seg(u,.25,.6),'ex1',text(340,270,'巨大的地球：研究公转 → 可以；研究自转 → 不行','tm','物体大，不等于不能当质点。'));
 add(S,seg(u,.5,.85),'ex2',text(340,360,'小小的乒乓球：研究旋转 → 不行；研究落点 → 可以','tm','物体小，不等于总能当质点。'))});

chapter('2 · 参考系');
step(12,'自然界的一切物体都处于永恒的运动中，绝对静止的物体不存在——运动是绝对的。但描述一个物体的位置变化，却总是相对于其他物体而言的——这就是运动的相对性。',(S,u)=>{
 delList(S,u,['rule','ex1','ex2']);
 add(S,seg(u,0,.25),'house',{type:'box',x:110,y:210,w:130,h:95,c:'gray',l1:'房屋',tip:'房屋相对地面静止。'});
 add(S,seg(u,0,.25),'hs',text(175,350,'相对地面：静止','tm','通常不自觉选了地面作参考。'));
 add(S,seg(u,.3,.55),'globe',{type:'solid',x:480,y:240,r:62,fill:BLUE,label:'地球',tip:'地球在自转并绕太阳公转。'});
 const rot=u*Math.PI*2;
 add(S,seg(u,.35,.6),'spinl',{type:'lines',lines:spokes(480,240,44,rot,2),color:'#f8fafc',width:2.5,x:436,y:196,w:88,h:88,tip:'地球带着房屋一起运动。'});
 add(S,seg(u,.55,.9),'hm',text(480,350,'随地球一起：运动','tm','相对太阳，房屋其实在高速运动。'));
 add(S,seg(u,.7,1),'concl',text(340,460,'绝对静止的物体不存在 · 运动的描述总是相对的','th','运动是绝对的，描述是相对的。'))});
step(12,'要描述运动，先选定某个其他物体作为参考，观察位置相对于它是否变化、怎样变化。这种用来作为参考的物体，叫作参考系。凡是提到运动，都应弄清是相对哪个参考系而言的。',(S,u)=>{
 delList(S,u,['house','hs','globe','spinl','hm','concl']);
 add(S,seg(u,0,.2),'gr',{type:'lines',lines:[[[60,380],[620,380]]],color:GRAYC,width:3,x:60,y:380,w:560,h:2,tip:'地面。通常讨论地面附近的运动时选地面为参考系。'});
 add(S,seg(u,0,.2),'tree',{type:'box',x:100,y:260,w:90,h:118,c:'gray',l1:'树',tip:'树相对地面静止。'});
 const wx=270+220*seg(u,.15,.9);
 add(S,seg(u,.1,.3),'wk',{type:'person',x:wx,y:345,fill:PURPLE,s:1.4,label:'人',tip:'人在向右走——这是相对地面说的。'});
 add(S,seg(u,.3,.55),'warr',arrow(295,300,420,300,[340,288],[390,288],'人相对地面的位置在变化。'));
 add(S,seg(u,.5,.9),'rf',text(340,450,'“人在向右走” —— 参考系是地面','th','描述运动时，参考系常常没有明说，但一定存在。'))});
step(13,'同一运动，在不同参考系里的描述完全不同。行驶的列车中，乘务员与旅客彼此看对方是静止的；列车外的人却认为他们随车一起运动。看法不一样，是因为选的参考系不一样。',(S,u)=>{
 delList(S,u,['gr','tree','wk','warr','rf']);
 add(S,seg(u,0,.2),'gr2',{type:'lines',lines:[[[60,390],[620,390]]],color:GRAYC,width:3,x:60,y:390,w:560,h:2,tip:'地面。'});
 const dx=20+240*seg(u,.1,.9);
 add(S,seg(u,0,.2),'tr',{type:'box',x:dx,y:270,w:320,h:100,c:'gray',l1:'行驶的列车',tip:'列车相对地面运动。'});
 add(S,seg(u,.15,.4),'crew',{type:'person',x:dx+100,y:330,fill:AMBER,s:.9,tip:'乘务员相对车厢静止。'});
 add(S,seg(u,.15,.4),'psg',{type:'person',x:dx+210,y:330,fill:PURPLE,s:.9,tip:'旅客相对车厢静止。'});
 add(S,seg(u,.4,.7),'vin',text(340,445,'以列车为参考系：彼此静止','tm','车上的人看对方，位置没有变化。'));
 add(S,seg(u,.65,1),'vout',text(340,493,'以地面为参考系：随车一起运动','tm','车外的人看他们，位置一直在变。'))});
step(13,'参考系可以任意选择，但选择不同，观察结果会有所不同；选取得当，研究会简洁方便。通常讨论地面上物体的运动时以地面为参考系。古诗“卧看满天云不动，不知云与我俱东”——诗人以船为参考系，云才显得“不动”。',(S,u)=>{
 delList(S,u,['gr2','tr','crew','psg','vin','vout']);
 add(S,seg(u,0,.2),'water',{type:'lines',lines:[[[60,385],[620,385]],[[60,395],[620,395]]],color:BLUE,width:2,x:60,y:385,w:560,h:10,tip:'江面。'});
 const dx=30+320*seg(u,.1,.9);
 add(S,seg(u,0,.2),'boat',{type:'box',x:dx,y:305,w:220,h:66,c:'gray',l1:'小船',tip:'船顺流向东。'});
 add(S,seg(u,.1,.3),'poetbody',{type:'lines',lines:[[[dx+55,300],[dx+105,300]]],color:PURPLE,width:5,x:dx+55,y:300,w:50,h:5,tip:'诗人卧在船上。'});
 add(S,seg(u,.1,.3),'poethead',{type:'solid',x:dx+48,y:300,r:8,fill:PURPLE,tip:'诗人卧在船上，头朝船尾。'});
 const cx1=150+320*seg(u,.1,.9),cx2=290+320*seg(u,.1,.9);
 add(S,seg(u,.2,.5),'c1',{type:'lines',lines:[[[cx1-55,150],[cx1-28,122],[cx1,112],[cx1+28,122],[cx1+55,150]],[[cx1-55,150],[cx1+55,150]]],color:GRAYC,width:4.5,x:cx1-30,y:128,w:60,h:12,tip:'云与船同速向东——这是诗中的情景。'});
 add(S,seg(u,.2,.5),'c2',{type:'lines',lines:[[[cx2-55,105],[cx2-28,77],[cx2,67],[cx2+28,77],[cx2+55,105]],[[cx2-55,105],[cx2+55,105]]],color:GRAYC,width:4.5,x:cx2-30,y:83,w:60,h:12,tip:'云与船同速向东——这是诗中的情景。'});
 add(S,seg(u,.2,.5),'cl1',text(cx1,180,'云','ts','云与船同速向东。'));
 add(S,seg(u,.2,.5),'cl2',text(cx2,135,'云','ts','云与船同速向东。'));
 add(S,seg(u,.45,.8),'poem',text(340,455,'“卧看满天云不动，不知云与我俱东”——陈与义《襄邑道中》','th','云和船同速同向，相对静止。'));
 add(S,seg(u,.7,1),'poem2',text(340,498,'以船为参考系：云不动 · 以岸为参考系：云与我俱东','tm','两种描述都对，只是参考系不同。'))});

chapter('3 · 回顾');
step(14,'回顾一下：质点是忽略大小和形状、只剩质量的理想化模型，能否这样简化由研究的问题决定，不由物体大小决定；参考系是描述运动时作为参考的物体，运动是绝对的，对运动的描述总是相对的。接下来，到下面的实验台亲手试一试。',(S,u)=>{
 delList(S,u,['water','boat','poetbody','poethead','c1','c2','cl1','cl2','poem','poem2']);
 add(S,seg(u,0,.3),'k1',text(340,140,'① 质点：有质量的点 · 理想化模型','th','能否看成质点，由研究的问题决定，不由物体大小决定。'));
 add(S,seg(u,.25,.55),'k2',text(340,245,'② 参考系：描述运动时作为参考的物体','th','运动是绝对的，运动的描述是相对的。'));
 add(S,seg(u,.5,.8),'k3',text(340,350,'③ 提到运动，先问：相对哪个参考系？','tm','通常讨论地面上的运动时选地面。'));
 add(S,seg(u,.7,1),'k4',text(340,445,'到下面的实验台亲手切换参考系、判断质点','ts','动手调一调，直觉才会牢。'))});
