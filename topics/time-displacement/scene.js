/* 时间与位移 · 分步导览。每一步开头清空上一步残留，再逐步重建当前画面。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+(it.labeldy??(it.r+15)),it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('axis',(it,T,o,tp)=>`<g${o}${tp}><line x1="${it.x1}" y1="${it.y}" x2="${it.x2-8}" y2="${it.y}" stroke="var(--text2)" stroke-width="2" stroke-linecap="round"/><path d="M${it.x2} ${it.y}L${it.x2-10} ${it.y-5}L${it.x2-10} ${it.y+5}Z" fill="var(--text2)"/>${(it.ticks||[]).map(q=>`<line x1="${q.x}" y1="${it.y-6}" x2="${q.x}" y2="${it.y+6}" stroke="var(--text2)" stroke-width="1.5"/>${T(q.x,it.y+(q.above?-20:22),q.label,'ts')}`).join('')}${it.name?T(it.x2+8,it.y,it.name,'ts','start'):''}</g>`);
registerType('vec',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,ah=it.head||12,aw=it.aw||6;
 const bx=it.x2-ux*ah,by=it.y2-uy*ah,px=-uy,py=ux;
 const pts=`${it.x2},${it.y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}`;
 const lx=(it.x1+it.x2)/2+(it.lx||0),ly=(it.y1+it.y2)/2+(it.ly||0);
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||4}" stroke-linecap="round"/><polygon points="${pts}" fill="${it.color}"/>${it.label?T(lx,ly,it.label,it.lc||'tm'):''}</g>`;
});
const TD_AMBER='#d97706',TD_BLUE='#0284c7',TD_GREEN='#059669',TD_RED='#dc2626',TD_PURPLE='#7c3aed',TD_GRAY='#64748b',TD_PINK='#db2777';
const wipe=(S,u)=>delList(S,u,Object.keys(S),0,.22);
const personTiny=(cx,cy,fill,s=1)=>`<g><circle cx="${cx}" cy="${cy-13*s}" r="${6.5*s}" fill="${fill}"/><line x1="${cx}" y1="${cy-7*s}" x2="${cx}" y2="${cy+10*s}" stroke="${fill}" stroke-width="${4*s}" stroke-linecap="round"/><line x1="${cx-6*s}" y1="${cy+10*s}" x2="${cx+6*s}" y2="${cy+10*s}" stroke="${fill}" stroke-width="${3*s}" stroke-linecap="round"/></g>`;
registerType('person',(it,T,o,tp)=>`<g${o}${tp}>${personTiny(it.x,it.y,it.fill,it.s||1)}${it.label?T(it.x,it.y+30,it.label,'ts'):''}</g>`,{centered:true});
const roadX=v=>340+v*6.25;
const smallX=v=>340+v*8;
const sixX=v=>120+v*75;
const timeX8=h=>130+(h-8)*700/1;

chapter('1 · 时刻与时间间隔');
step(10,'先看一节熟悉的课：8 时开始、8 时 45 分下课。蓝色圆点表示时刻，橙色线段表示两个时刻之间的时间间隔——这里是 45 min。',(S,u)=>{
 const y=260;
 add(S,seg(u,0,.25),'s1axis',{type:'axis',x1:90,x2:590,y,ticks:[{x:130,label:'8:00'},{x:445,label:'8:45'},{x:550,label:'9:00'}],name:'t',tip:'时间数轴。向右表示时间流逝。'});
 add(S,seg(u,.16,.42),'s1seg',{type:'lines',lines:[[[130,y],[445,y]]],color:TD_AMBER,width:10,x:130,y:y-5,w:315,h:10,tip:'橙色线段表示从 8:00 到 8:45 的时间间隔，长度对应 45 min。'});
 add(S,seg(u,.34,.56),'s1p1',{type:'solid',x:130,y,r:8,fill:TD_BLUE,tip:'蓝色圆点表示时刻。这个点是上课时刻 8:00。'});
 add(S,seg(u,.42,.64),'s1p2',{type:'solid',x:445,y,r:8,fill:TD_BLUE,tip:'蓝色圆点表示时刻。这个点是下课时刻 8:45。'});
 add(S,seg(u,.5,.78),'s1l1',text(130,205,'时刻：8:00 上课','tm','时刻是时间轴上的点。'));
 add(S,seg(u,.58,.86),'s1l2',text(445,205,'时刻：8:45 下课','tm','时刻是时间轴上的点。'));
 add(S,seg(u,.68,1),'s1l3',text(288,318,'时间间隔：45 min','th','两个时刻之间的一段线段表示时间间隔。'));
 add(S,seg(u,.72,.96),'s1q1',box(95,405,220,58,'gray','“几点上课？” → 时刻','问“什么时候”，答案通常是时刻。'));
 add(S,seg(u,.72,.96),'s1q2',box(365,405,220,58,'gray','“上课多久？” → 时间间隔','问“持续多长时间”，答案通常是时间间隔。'));
 add(S,seg(u,.78,1),'s1title',text(340,92,'“8 时”和“8 时 45 分”是时刻，45 min 是时间间隔','th','时刻和时间间隔既有联系又有区别。'));
});
step(11,'时刻和时间间隔既有联系又有区别：时刻对应时间轴上的一个点，时间间隔对应两个时刻之间的一段线段。平时说的“时间”指哪一个，要结合上下文判断。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.08,.28),'s2axis',{type:'axis',x1:90,x2:590,y:340,ticks:[{x:130,label:'8:00'},{x:445,label:'8:45'},{x:550,label:'9:00'}],name:'t',tip:'时间数轴。'});
 add(S,seg(u,.18,.46),'s2seg',{type:'lines',lines:[[[130,340],[445,340]]],color:TD_AMBER,width:9,x:130,y:335,w:315,h:10,tip:'线段表示时间间隔。'});
 add(S,seg(u,.28,.52),'s2p1',{type:'solid',x:130,y:340,r:8,fill:TD_BLUE,tip:'点表示时刻。'});
 add(S,seg(u,.28,.52),'s2p2',{type:'solid',x:445,y:340,r:8,fill:TD_BLUE,tip:'点表示时刻。'});
 add(S,seg(u,.42,.72),'s2card1',box(105,95,200,105,'frame','时刻','时刻是时间轴上的点，例如 8:00、8:45。'));
 add(S,seg(u,.42,.72),'s2card2',box(375,95,200,105,'frame','时间间隔','时间间隔是两个时刻之间的线段，例如 45 min。'));
 add(S,seg(u,.58,.86),'s2c1',text(205,178,'时间轴上的点','ts','点没有持续长度。'));
 add(S,seg(u,.58,.86),'s2c2',text(475,178,'两个时刻之间的线段','ts','线段有持续长度。'));
 add(S,seg(u,.62,.9),'s2link1',arrow(178,204,136,322,[150,238],[132,278],'时刻对应时间轴上的点。'));
 add(S,seg(u,.62,.9),'s2link2',arrow(480,204,310,322,[430,246],[352,292],'时间间隔对应两个时刻之间的线段。'));
 add(S,seg(u,.72,1),'s2note',text(340,455,'平时说的“时间”：有时是时刻，有时是时间间隔','th','例如“几点了”问的是时刻；“用了多久”问的是时间间隔。'));
});
step(12,'同样是“3 s”：前 3 s 是从 0 到 3 s 的线段，第 3 s 内是从 2 s 到 3 s 的一小段，第 3 s 末则是 t=3 s 这个点。点和线段不能混。',(S,u)=>{
 wipe(S,u);
 const y=285,xx=v=>100+v*80;
 add(S,seg(u,0,.25),'s3axis',{type:'axis',x1:80,x2:610,y,ticks:[0,1,2,3,4,5,6].map(v=>({x:xx(v),label:String(v)})),name:'t/s',tip:'以秒为单位的时间轴。'});
 add(S,seg(u,.18,.5),'s3front',{type:'lines',lines:[[[xx(0),y-70],[xx(3),y-70]]],color:TD_AMBER,width:9,x:xx(0),y:y-76,w:xx(3)-xx(0),h:12,tip:'前 3 s：从 0 到 3 s 的时间间隔。'});
 add(S,seg(u,.3,.62),'s3fl',text((xx(0)+xx(3))/2,y-100,'前 3 s','tm','从计时开始一直到 3 s 末，持续 3 s。'));
 add(S,seg(u,.44,.74),'s3in',{type:'lines',lines:[[[xx(2),y+70],[xx(3),y+70]]],color:TD_PURPLE,width:9,x:xx(2),y:y+64,w:xx(3)-xx(2),h:12,tip:'第 3 s 内：从 2 s 末到 3 s 末，持续 1 s。'});
 add(S,seg(u,.52,.8),'s3il',text((xx(2)+xx(3))/2,y+105,'第 3 s 内','tm','“第几秒内”是 1 s 长的时间间隔。'));
 add(S,seg(u,.66,.9),'s3pt',{type:'solid',x:xx(3),y,r:9,fill:TD_BLUE,tip:'第 3 s 末是 t=3 s 这一时刻。'});
 add(S,seg(u,.74,1),'s3pl',text(xx(3),y-32,'第 3 s 末','tm','“末”指的是一个时刻。'));
 add(S,seg(u,.82,1),'s3sum',text(340,485,'线段有长短，表示持续多久；点没有长短，表示什么时候','th','用点还是线段，要看语句表达的是时刻还是时间间隔。'));
});

chapter('2 · 位置与位置坐标');
step(11,'定量描述位置，要先在参考系上建立坐标系。沿东西方向取 x 轴，任选交通岗亭为原点 O，规定向东为正方向、每格表示 20 m。',(S,u)=>{
 wipe(S,u);
 const y=326,ticks=[-40,-20,0,20,40].map(v=>({x:roadX(v),label:String(v)}));
 add(S,seg(u,0,.28),'s4axis',{type:'axis',x1:70,x2:620,y,ticks,name:'x/m',tip:'一维坐标轴。向右为东，也就是正方向。'});
 add(S,seg(u,.2,.48),'s4booth',box(roadX(0)-32,y-110,64,62,'gray','岗亭','坐标原点 O 选在交通岗亭处。'));
 add(S,seg(u,.35,.62),'s4zero',{type:'solid',x:roadX(0),y,r:7,fill:TD_RED,tip:'原点 O 的坐标是 0。'});
 add(S,seg(u,.46,.72),'s4east',{type:'vec',x1:roadX(10),y1:y-70,x2:roadX(32),y2:y-70,color:TD_GREEN,width:4,label:'东 · 正方向',ly:-22,tip:'规定向东为 x 轴正方向。原点和正方向都是人为规定的。'});
 add(S,seg(u,.6,.88),'s4unit',{type:'lines',lines:[[[roadX(0),y+56],[roadX(20),y+56]]],color:TD_BLUE,width:5,x:roadX(0),y:y+50,w:roadX(20)-roadX(0),h:12,tip:'单位长度示意：相邻大刻度之间表示 20 m。'});
 add(S,seg(u,.68,.94),'s4ul',text((roadX(0)+roadX(20))/2,y+88,'20 m','tm','坐标轴上每格表示 20 m。'));
 add(S,seg(u,.82,1),'s4title',text(340,88,'建立坐标系三件套：原点 O · 正方向 · 单位长度','th','有了这三件，位置才能用坐标定量表示。'));
 add(S,seg(u,.88,1),'s4note',text(340,488,'有了坐标系，位置就能写成坐标 x（单位：m）','tm','下一步看正负坐标分别表示什么。'));
});
step(12,'位置坐标能同时说明“在哪儿”和“在哪一侧”：x=30 m 表示在岗亭以东 30 m，x=−20 m 表示在岗亭以西 20 m。坐标的正负表示方向，不表示离原点远近。',(S,u)=>{
 wipe(S,u);
 const y=305,ticks=[-40,-20,0,20,40].map(v=>({x:roadX(v),label:String(v)}));
 add(S,seg(u,0,.22),'s5axis',{type:'axis',x1:70,x2:620,y,ticks,name:'x/m',tip:'向东为正方向。'});
 add(S,seg(u,0,.22),'s5zero',{type:'solid',x:roadX(0),y,r:7,fill:TD_RED,tip:'交通岗亭处是原点 O。'});
 add(S,seg(u,.05,.25),'s5booth',box(roadX(0)-30,y-100,60,56,'gray','岗亭','坐标原点 O。'));
 const f=seg(u,.22,.72),carx=roadX(30)+(roadX(-20)-roadX(30))*f;
 add(S,seg(u,.15,.35),'s5ghost',box(roadX(30)-42,y-70,84,38,'frame','x=30 m','汽车先在岗亭以东 30 m。'));
 add(S,seg(u,.16,.36),'s5eastl',text(roadX(30),y-112,'在岗亭以东 30 m','tm','正坐标对应正方向一侧。'));
 if(f>0)add(S,1,'s5car',{type:'solid',x:carx,y:y-28,r:13,fill:TD_BLUE,inlabel:'车',tip:'汽车沿东西方向行驶。'});
 add(S,seg(u,.68,.9),'s5westl',text(roadX(-20),y-112,'在岗亭以西 20 m','tm','负坐标对应负方向一侧。'));
 add(S,seg(u,.72,.95),'s5westbox',box(roadX(-20)-44,y-70,88,38,'frame','x=−20 m','汽车后在岗亭以西 20 m。'));
 add(S,seg(u,.84,1),'s5note',text(340,472,'正负说明在原点的哪一侧；离原点远近要看绝对值','th','例如 |−20 m|=20 m。'));
});

chapter('3 · 位移与路程');
step(11,'图中彩色线表示实际路线：火车、飞机、火车加轮船的轨迹不同，路程也不同；红色箭头表示位置变化，都是从北京指向重庆，位置变化本身相同。',(S,u)=>{
 wipe(S,u);
 const BJ=[505,112],CQ=[150,397];
 const curve=(a,b,bend,n=18)=>{const out=[];for(let i=0;i<=n;i++){const f=i/n,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f+bend*Math.sin(Math.PI*f);out.push([x,y])}return out};
 add(S,seg(u,0,.22),'s6bj',{type:'solid',x:BJ[0],y:BJ[1],r:10,fill:TD_RED,label:'北京',tip:'初位置：北京。'});
 add(S,seg(u,0,.22),'s6cq',{type:'solid',x:CQ[0],y:CQ[1],r:10,fill:TD_BLUE,label:'重庆',tip:'末位置：重庆。'});
 add(S,seg(u,.14,.42),'s6train',{type:'lines',lines:[curve(BJ,CQ,-85)],color:TD_AMBER,width:3.5,x:150,y:112,w:355,h:285,tip:'火车路线示意。彩色曲线表示实际运动轨迹。'});
 add(S,seg(u,.24,.52),'s6plane',{type:'lines',lines:[curve(BJ,CQ,42)],color:TD_PURPLE,width:3,dash:true,x:150,y:112,w:355,h:327,tip:'飞机路线示意。实际航线通常也不是理想直线。'});
 add(S,seg(u,.34,.62),'s6ship',{type:'lines',lines:[curve(BJ,CQ,112)],color:TD_GREEN,width:3,dash:true,x:150,y:112,w:355,h:397,tip:'先乘火车到武汉，再乘船沿长江而上。路线为示意。'});
 add(S,seg(u,.52,.82),'s6disp',{type:'vec',x1:BJ[0],y1:BJ[1],x2:CQ[0],y2:CQ[1],color:TD_RED,width:5,label:'位置变化相同',lx:20,ly:-25,tip:'红色箭头由初位置北京指向末位置重庆。'});
 add(S,seg(u,.72,1),'s6legend',text(340,485,'彩色线：不同路线，路程不同 · 红箭头：位置变化相同','th','图中线路只是示意，不按真实地理比例。'));
});
step(11,'物理学用位移描述物体位置的变化：它是由初位置指向末位置的有向线段。只要初、末位置确定，位移就确定，不会因为走了哪条路径而改变。',(S,u)=>{
 wipe(S,u);
 const A=[125,385],B=[535,160];
 const path=[];for(let i=0;i<=22;i++){const f=i/22,x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f+85*Math.sin(Math.PI*f);path.push([x,y])}
 add(S,seg(u,0,.25),'s7path',{type:'lines',lines:[path],color:TD_BLUE,width:4,x:125,y:160,w:410,h:310,tip:'蓝色曲线表示实际走过的路径，路径的长度是路程。'});
 add(S,seg(u,0,.3),'s7a',{type:'solid',x:A[0],y:A[1],r:10,fill:TD_GREEN,label:'初位置 A',tip:'初位置 A。'});
 add(S,seg(u,.12,.4),'s7b',{type:'solid',x:B[0],y:B[1],r:10,fill:TD_PURPLE,label:'末位置 B',tip:'末位置 B。'});
 const f=seg(u,.25,.72);if(f>0){const idx=Math.min(20,Math.floor(f*20)),p=path[idx];add(S,1,'s7walker',{type:'person',x:p[0],y:p[1]-12,fill:TD_AMBER,s:.85,tip:'人沿蓝色路径从 A 走到 B。'})}
 add(S,seg(u,.5,.85),'s7vec',{type:'vec',x1:A[0],y1:A[1],x2:B[0],y2:B[1],color:TD_RED,width:5,label:'位移 l',lx:-15,ly:30,tip:'红色有向线段表示位移：从初位置 A 指向末位置 B。'});
 add(S,seg(u,.72,1),'s7def',text(340,492,'位移：由初位置指向末位置的有向线段','th','位移用 l 表示；它由初、末位置决定，不由路径决定。'));
});
step(10,'位移是矢量，既有大小又有方向；路程、温度是标量，只有大小没有方向。特别在直线运动里，位移前的正负号表示方向，不表示大小。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.3),'s8vcard',box(70,100,250,250,'frame','','矢量既有大小又有方向。'));
 add(S,seg(u,.04,.3),'s8vh',text(195,137,'矢量','th','矢量既有大小又有方向。'));
 add(S,seg(u,.1,.36),'s8vec',{type:'vec',x1:115,y1:230,x2:270,y2:230,color:TD_RED,width:5,label:'位移 l',ly:-24,tip:'位移是矢量：线段长度表示大小，箭头表示方向。'});
 add(S,seg(u,.25,.55),'s8vt',text(195,300,'位移：有大小，也有方向','tm','例如向东 20 m。'));
 add(S,seg(u,.32,.58),'s8scard',box(365,100,250,250,'frame','','标量只有大小，没有方向。'));
 add(S,seg(u,.36,.58),'s8sh',text(490,137,'标量','th','标量只有大小，没有方向。'));
 add(S,seg(u,.48,.72),'s8pathline',{type:'lines',lines:[[[410,250],[450,215],[500,250],[560,215]]],color:TD_BLUE,width:4,x:410,y:215,w:150,h:35,tip:'路程是轨迹的长度，没有方向。'});
 add(S,seg(u,.56,.8),'s8st',text(490,300,'路程、温度：只有大小','tm','例如路程 35 m、温度 20 ℃。'));
 add(S,seg(u,.74,1),'s8key',text(340,445,'直线运动中：正负号表示方向 · 大小看绝对值','th','Δx=−3 m 的大小是 3 m，方向指向 x 轴负方向。'));
});

chapter('4 · 直线运动中的位移');
step(12,'直线运动中，用坐标差表示位移：Δx=x₂−x₁。若结果为正，位移方向指向 x 轴正方向；图中从 −10 m 到 30 m，Δx=+40 m。',(S,u)=>{
 wipe(S,u);
 const y=300,ticks=[-20,-10,0,10,20,30].map(v=>({x:smallX(v),label:String(v)}));
 add(S,seg(u,0,.24),'s9axis',{type:'axis',x1:90,x2:620,y,ticks,name:'x/m',tip:'一维坐标轴，向右为正方向。'});
 add(S,seg(u,.12,.34),'s9x1',{type:'solid',x:smallX(-10),y,r:9,fill:TD_GREEN,label:'x₁=−10 m',labeldy:-73,tip:'初位置坐标 x₁。'});
 const f=seg(u,.3,.74),xx=smallX(-10)+(smallX(30)-smallX(-10))*f;
 if(f>0)add(S,1,'s9car',{type:'solid',x:xx,y:y-38,r:13,fill:TD_BLUE,inlabel:'车',tip:'汽车从 x₁ 沿 x 轴正方向运动到 x₂。'});
 add(S,seg(u,.58,.86),'s9x2',{type:'solid',x:smallX(30),y,r:9,fill:TD_PURPLE,label:'x₂=30 m',labeldy:-73,tip:'末位置坐标 x₂。'});
 add(S,seg(u,.66,.94),'s9vec',{type:'vec',x1:smallX(-10),y1:y+62,x2:smallX(30),y2:y+62,color:TD_RED,width:5,label:'Δx=+40 m',ly:28,tip:'位移由 x₁ 指向 x₂。正号表示指向 x 轴正方向。'});
 add(S,seg(u,.82,1),'s9form',text(340,455,'Δx = x₂ − x₁ = 30 − (−10) = +40 m','th','坐标差为正，位移指向 x 轴正方向。'));
});
step(11,'教材中的例子：从坐标 5 m 到坐标 2 m，Δx=2−5=−3 m。负号说明位移指向 x 轴负方向；位移大小是 3 m，不是 −3 m。',(S,u)=>{
 wipe(S,u);
 const y=295,ticks=[0,1,2,3,4,5,6].map(v=>({x:sixX(v),label:String(v)}));
 add(S,seg(u,0,.24),'s10axis',{type:'axis',x1:90,x2:620,y,ticks,name:'x/m',tip:'教材思考题所用的一维坐标轴。'});
 add(S,seg(u,.12,.34),'s10a',{type:'solid',x:sixX(5),y,r:9,fill:TD_GREEN,label:'初位置 5 m',labeldy:-68,tip:'初位置坐标为 5 m。'});
 add(S,seg(u,.24,.48),'s10b',{type:'solid',x:sixX(2),y,r:9,fill:TD_PURPLE,label:'末位置 2 m',labeldy:-68,tip:'末位置坐标为 2 m。'});
 const f=seg(u,.34,.72),xx=sixX(5)+(sixX(2)-sixX(5))*f;
 if(f>0)add(S,1,'s10obj',{type:'solid',x:xx,y:y-35,r:11,fill:TD_BLUE,tip:'物体从 x=5 m 向左运动到 x=2 m。'});
 add(S,seg(u,.6,.88),'s10vec',{type:'vec',x1:sixX(5),y1:y+60,x2:sixX(2),y2:y+60,color:TD_RED,width:5,label:'Δx=−3 m',ly:28,tip:'位移由初位置指向末位置。这里箭头向左，所以坐标差为负。'});
 add(S,seg(u,.78,1),'s10form',text(340,438,'Δx = x₂ − x₁ = 2 − 5 = −3 m','th','负号表示方向指向 x 轴负方向。'));
 add(S,seg(u,.86,1),'s10mag',text(340,486,'位移大小 = |−3 m| = 3 m','tm','正负号不表示大小。比较位移大小要看绝对值。'));
});
step(13,'从 0 向东走 30 m，再向西走 10 m：路程是 40 m，位移是 +20 m。可见有往返时，位移大小小于路程；若始终单向直线运动，二者相等。',(S,u)=>{
 wipe(S,u);
 const y=292,ticks=[-10,0,10,20,30].map(v=>({x:smallX(v),label:String(v)}));
 add(S,seg(u,0,.22),'s11axis',{type:'axis',x1:100,x2:620,y,ticks,name:'x/m',tip:'向东为 x 轴正方向。'});
 add(S,seg(u,.08,.3),'s11start',{type:'solid',x:smallX(0),y,r:8,fill:TD_GREEN,label:'起点 0',labeldy:-48,tip:'初位置为 x=0。'});
 add(S,seg(u,.15,.42),'s11out',{type:'vec',x1:smallX(0),y1:y-76,x2:smallX(30),y2:y-76,color:TD_AMBER,width:5,label:'向东 30 m',ly:-24,tip:'第一段：从 0 向东走 30 m。'});
 add(S,seg(u,.45,.72),'s11back',{type:'vec',x1:smallX(30),y1:y-116,x2:smallX(20),y2:y-116,color:TD_PURPLE,width:5,label:'向西 10 m',ly:-24,tip:'第二段：再向西走 10 m。'});
 const f1=seg(u,.18,.52),f2=seg(u,.52,.82);
 let px=smallX(0);if(f1>0&&f2<=0)px=smallX(0)+(smallX(30)-smallX(0))*f1;if(f2>0)px=smallX(30)+(smallX(20)-smallX(30))*f2;
 if(f1>0)add(S,1,'s11walker',{type:'person',x:px,y:y-12,fill:TD_BLUE,s:.9,tip:'人先向东走，再向西走。'});
 add(S,seg(u,.66,.9),'s11end',{type:'solid',x:smallX(20),y,r:9,fill:TD_BLUE,label:'终点 +20 m',labeldy:-48,tip:'末位置坐标为 +20 m。'});
 add(S,seg(u,.76,.96),'s11disp',{type:'vec',x1:smallX(0),y1:y+64,x2:smallX(20),y2:y+64,color:TD_RED,width:5,label:'位移 Δx=+20 m',ly:29,tip:'位移只看初位置和末位置，不看中间怎样往返。'});
 add(S,seg(u,.84,1),'s11path',text(340,448,'路程 = 30 m + 10 m = 40 m','th','路程是运动轨迹的总长度。'));
 add(S,seg(u,.9,1),'s11cmp',text(340,493,'有往返：|Δx| = 20 m < 40 m = 路程','tm','若始终沿同一方向直线运动，位移大小等于路程。'));
});
step(11,'把时刻 t 放横轴、位置 x 放纵轴，就得到位置—时间图像。若把初始位置选作坐标原点，位置坐标 x 与位移 Δx 相同，图线也可称为位移—时间图像。',(S,u)=>{
 wipe(S,u);
 const ox=110,oy=445,gx=v=>ox+v*55,gy=v=>oy-v*7;
 add(S,seg(u,0,.28),'s12grid',{type:'lines',lines:[[[ox,oy],[ox+470,oy]],[[ox,oy],[ox,oy-260]]],color:TD_GRAY,width:2,x:ox,y:oy-260,w:470,h:260,tip:'位置—时间图像的坐标轴。横轴是时刻 t，纵轴是位置 x。'});
 add(S,seg(u,.1,.3),'s12tx',text(ox+485,oy,'t/s','ts','横轴表示时刻。'));
 add(S,seg(u,.1,.3),'s12xx',text(ox-20,oy-260,'x/m','ts','纵轴表示位置坐标。'));
 for(let v=0;v<=8;v+=2)add(S,seg(u,.1,.3),'s12t'+v,text(gx(v),oy+24,String(v),'ts','横轴刻度，单位 s。'));
 for(let v=0;v<=30;v+=10)add(S,seg(u,.1,.3),'s12x'+v,text(ox-25,gy(v),String(v),'ts','纵轴刻度，单位 m。'));
 const p1=[[gx(0),gy(0)],[gx(4),gy(30)]],p2=[[gx(4),gy(30)],[gx(8),gy(20)]];
 add(S,seg(u,.3,.66),'s12l1',{type:'lines',lines:[p1],color:TD_AMBER,width:4,x:gx(0),y:gy(30),w:gx(4)-gx(0),h:oy-gy(30),tip:'0 到 4 s：位置从 0 增加到 30 m。'});
 add(S,seg(u,.55,.9),'s12l2',{type:'lines',lines:[p2],color:TD_PURPLE,width:4,x:gx(4),y:gy(30),w:gx(8)-gx(4),h:gy(20)-gy(30),tip:'4 到 8 s：位置从 30 m 回到 20 m。'});
 add(S,seg(u,.72,1),'s12p0',{type:'solid',x:gx(0),y:gy(0),r:5,fill:TD_BLUE,tip:'图线上的点表示某一时刻物体所在的位置。'});
 add(S,seg(u,.76,1),'s12p4',{type:'solid',x:gx(4),y:gy(30),r:5,fill:TD_BLUE,tip:'4 s 时的位置是 30 m。'});
 add(S,seg(u,.8,1),'s12p8',{type:'solid',x:gx(8),y:gy(20),r:5,fill:TD_BLUE,tip:'8 s 时的位置是 20 m。'});
 add(S,seg(u,.84,1),'s12note',text(340,486,'初位置取为原点时：x = Δx，位置—时间图像即 x-t 图像','th','这里只作图像概念的初步认识。'));
 add(S,seg(u,.9,1),'s12warn',text(340,520,'注意：图线不是运动轨迹，物体的运动始终在一条直线上','tm','图线下降只表示位置坐标变小（向负方向走），不是“下坡”。'));
});

chapter('5 · 回顾');
step(13,'回顾：时刻是点，时间间隔是线段；位置由坐标描述，位移是初位置指向末位置的矢量，直线运动中 Δx=x₂−x₁。路程只有大小，别把它和位移混为一谈。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.28),'s13k1',box(75,70,530,72,'frame','','在时间数轴上，点表示“什么时候”，线段表示“持续多久”。'));
 add(S,seg(u,.04,.32),'s13k1a',text(340,98,'① 时刻是点，时间间隔是线段','th','时刻与时间间隔的图形区别。'));
 add(S,seg(u,.08,.36),'s13k1b',text(340,126,'点表示“什么时候” · 线段表示“持续多久”','ts','例如 8:00 是时刻，45 min 是时间间隔。'));
 add(S,seg(u,.18,.46),'s13k2',box(75,166,530,72,'frame','','先选原点、正方向和单位长度；坐标正负表示在原点哪一侧。'));
 add(S,seg(u,.22,.5),'s13k2a',text(340,194,'② 位置用坐标描述','th','定量描述位置前先建立坐标系。'));
 add(S,seg(u,.26,.54),'s13k2b',text(340,222,'原点 O · 正方向 · 单位长度，三者缺一不可','ts','坐标正负表示在原点哪一侧。'));
 add(S,seg(u,.36,.64),'s13k3',box(75,262,530,72,'frame','','位移由初位置指向末位置；路程是轨迹长度，只有大小。'));
 add(S,seg(u,.4,.68),'s13k3a',text(340,290,'③ 位移是矢量，路程是标量','th','矢量和标量的初步认识。'));
 add(S,seg(u,.44,.72),'s13k3b',text(340,318,'位移有大小和方向 · 路程只有大小','ts','位移由初、末位置决定，不由路径决定。'));
 add(S,seg(u,.54,.82),'s13k4',box(75,358,530,72,'frame','','结果为正指向 x 轴正方向，为负指向负方向；大小看绝对值。'));
 add(S,seg(u,.58,.86),'s13k4a',text(340,386,'④ 直线运动：Δx = x₂ − x₁','th','用坐标差表示位移。'));
 add(S,seg(u,.62,.9),'s13k4b',text(340,414,'正负表示方向 · 大小看 |Δx|','ts','Δx=−3 m 的大小是 3 m。'));
 add(S,seg(u,.76,1),'s13go',text(340,492,'到下面的实验台亲手拖一拖：看位置、位移和路程怎样变化','th','拖动进度或调整往返距离，对比读数。'));
});
