/* 相对论时空观与牛顿力学的局限性 · 分步导览。状态随时间逐帧重建，位置都写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
/* 彩色直箭头。 */
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??0),it.y2+(it.ly??-14),it.label,'tm'):''}</g>`});
registerType('formulaCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
/* 飞船：向右的火箭，w 为全长，中心在 x,y。 */
registerType('ship',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=w*.3,x0=x-w/2;
 return `<g${o}${tp}><path d="M${x0} ${y-h*.32} L${x0+w*.62} ${y-h*.32} L${x0+w*.62} ${y-h/2} L${x0+w} ${y} L${x0+w*.62} ${y+h/2} L${x0+w*.62} ${y+h*.32} L${x0} ${y+h*.32} Z" fill="${it.fill||'#94a3b8'}" stroke="var(--border-strong)" stroke-width="1"/><circle cx="${x0+w*.42}" cy="${y}" r="${h*.17}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1"/><path d="M${x0} ${y-h*.18} L${x0-w*.1} ${y} L${x0} ${y+h*.18} Z" fill="${ORANGE}" opacity=".85"/>${it.label?T(x,y+h/2+16,it.label,'ts'):''}</g>`},{centered:true});
/* 钟表：表盘 + 一根指针，angle 为指针角度（弧度，0 指向正上方，顺时针为正）。 */
registerType('clockface',(it,T,o,tp)=>{
 const x=it.x,y=it.y,r=it.r,a=it.angle-Math.PI/2;
 const hx=x+r*.72*Math.cos(a),hy=y+r*.72*Math.sin(a);
 let ticks='';for(let k=0;k<12;k++){const q=k*Math.PI/6,c1=Math.cos(q),s1=Math.sin(q);ticks+=`<line x1="${x+r*.86*c1}" y1="${y+r*.86*s1}" x2="${x+r*.97*c1}" y2="${y+r*.97*s1}" stroke="var(--muted)" stroke-width="1.6"/>`}
 return `<g${o}${tp}><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="2"/>${ticks}<line x1="${x}" y1="${y}" x2="${hx}" y2="${hy}" stroke="${it.color||'#d97706'}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.4" fill="${it.color||'#d97706'}"/>${it.label?T(x,y+r+16,it.label,'ts'):''}</g>`},{centered:true});
/* 火车车厢：矩形车体，中心 x,y，宽 w 高 h。 */
registerType('traincar',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="8" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="2.2"/><rect x="${x+it.w*.06}" y="${y+8}" width="${it.w*.88}" height="10" rx="5" fill="var(--sunk)"/><circle cx="${x+it.w*.22}" cy="${y+it.h+10}" r="10" fill="#64748b"/><circle cx="${x+it.w*.78}" cy="${y+it.h+10}" r="10" fill="#64748b"/>${it.label?T(it.x,it.y+it.h+34,it.label,'ts'):''}</g>`},{centered:true});
/* 水平杆：中心 x,y，长度 len。 */
registerType('rod',(it,T,o,tp)=>{
 const x0=it.x-it.len/2;
 return `<g${o}${tp}><rect x="${x0}" y="${it.y-6}" width="${it.len}" height="12" rx="6" fill="${it.fill||'#94a3b8'}" stroke="var(--border-strong)" stroke-width="1.2"/>${it.label?T(it.x+(it.lx??0),it.y+(it.ly??26),it.label,'ts'):''}</g>`},{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2',YELLOW='#eab308';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wipe=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const fcard=(x,y,w,h,s,sub,tip)=>({type:'formulaCard',x,y,w,h,s,sub,tip});

chapter('1 · 绝对时空观遇到的麻烦');
step(12,'教材开头的问题：飞船以 0.2c 的速度航行，向正前方的星球发射一束激光。按生活经验中的速度叠加，星球上的观察者似乎应测得 1.2c——但事实并非如此！',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'planet1',{type:'solid',x:566,y:172,r:34,fill:BLUE,label:'星球',ly:224,tip:'飞船正前方的星球。星球上的观察者测量射来的激光速度。'});
 add(S,seg(u,0,.18),'ptxt1',text(566,172,'','tm'));
 const sx=104+seg(u,.06,.7)*108;
 add(S,seg(u,.06,.2),'ship1',{type:'ship',x:sx,y:172,w:96,tip:'以 0.2c 的速度进行星际航行的飞船。c 是真空中的光速。'});
 add(S,seg(u,.16,.34),'vlab1',text(sx,122,'v = 0.2c','tm','飞船相对星球的速度为 0.2c。'));
 add(S,seg(u,.2,.4),'laser1',{type:'lines',lines:[[[sx+52,172],[520,172]]],color:YELLOW,width:4,x:sx,y:160,w:470,h:24,tip:'黄色线段表示射向星球的激光。激光相对飞船的速度是 c。'});
 for(let k=0;k<3;k++){const f=(u*.9+k/3)%1;add(S,seg(u,.22,.42),'ld1'+k,{type:'solid',x:sx+52+(520-sx-52)*f,y:172,r:5,fill:YELLOW,tip:'黄色圆点表示激光的光信号。'})}
 add(S,seg(u,.4,.62),'vlab2',text(410,146,'激光相对飞船：c','tm','飞船向前方发射激光，激光相对飞船的速度是光速 c。'));
 add(S,seg(u,.55,.78),'calc1',fcard(340,330,360,76,'经验算法：c + 0.2c = 1.2c','星球上的观察者测得的激光速度？','按牛顿力学中参考系之间的速度变换关系，似乎应得到 c+0.2c=1.2c。'));
 add(S,seg(u,.78,1),'no1',text(340,404,'然而，事实并非如此！','th','这是教材本节开头“问题”栏目的结论：1.2c 这个答案与事实不符。'));
});

step(13,'生活经验里，时间像一条均匀地自行流逝的“长河”，空间像一个广阔无边的房间，它们都独立于物体及其运动而存在。这种绝对时空观，也叫牛顿力学时空观。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'river2',{type:'lines',lines:[[[40,268],[640,268]],[[40,318],[640,318]]],color:CYAN,width:3,x:40,y:268,w:600,h:50,tip:'河中流动的河水。'});
 add(S,seg(u,.05,.22),'water2',{type:'lines',lines:[[[60,293],[620,293]]],color:CYAN,width:8,x:60,y:293,w:560,h:1,tip:'蓝色宽带表示河水。'});
 for(let k=0;k<5;k++){const f=(u*.55+k/5)%1;add(S,seg(u,.1,.3),'wd2'+k,{type:'solid',x:80+520*f,y:293,r:4,fill:'#164e63',tip:'深色圆点随水流移动，表示水相对岸的速度 v水岸。'})}
 const bx2=150+seg(u,.1,.8)*220;
 add(S,seg(u,.12,.3),'boat2',{type:'ship',x:bx2,y:252,w:72,tip:'船以相对于水的速度 v船水 顺流而下。'});
 add(S,seg(u,.2,.4),'bank2',{type:'lines',lines:[[[40,336],[640,336]]],color:GRAYC,width:5,x:40,y:336,w:600,h:1,tip:'河岸。'});
 add(S,seg(u,.24,.44),'bankt2',text(86,358,'岸','ts','河岸是静止参考系。'));
 add(S,seg(u,.36,.58),'add21',carrow(100,420,286,420,GREEN,'v船水','船相对于水的速度。',0,-16));
 add(S,seg(u,.44,.64),'add22',carrow(286,420,382,420,BLUE,'v水岸','水相对于岸的速度，接在 v船水 的末端。',0,-16));
 add(S,seg(u,.58,.8),'add23',carrow(100,472,382,472,RED,'v船岸','船相对于岸的速度是两者的和。',0,18));
 add(S,seg(u,.6,.84),'eq2',fcard(536,444,210,80,'v船岸 = v船水 + v水岸','','牛顿力学中不同参考系之间的速度变换关系。'));
 add(S,seg(u,.05,.3),'time2',fcard(180,96,280,66,'时间：均匀流逝的“长河”','','生活经验中的时间观念。'));
 add(S,seg(u,.12,.36),'space2',fcard(500,96,290,66,'空间：广阔无边的“房间”','','生活经验中的空间观念。'));
 add(S,seg(u,.72,1),'abs2',text(340,512,'时间与空间都独立于物体及其运动 → 绝对时空观（牛顿力学时空观）','th','绝对时空观也叫牛顿力学时空观。'));
});

step(13,'19世纪，麦克斯韦证明电磁波的传播速度等于光速 c。这个速度是相对哪个参考系的？1887 年迈克耳孙—莫雷实验等研究表明：在不同的参考系中，光的传播速度都是一样的！',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'src3',{type:'solid',x:90,y:250,r:12,fill:YELLOW,label:'光源',ly:286,tip:'发出光信号的光源。'});
 const fx=90+seg(u,.12,.7)*420;
 add(S,seg(u,.14,.34),'beam3',{type:'lines',lines:[[[90,250],[fx,250]]],color:YELLOW,width:3.5,x:90,y:246,w:520,h:8,tip:'光信号向右传播。'});
 add(S,seg(u,.14,.34),'pulse3',{type:'solid',x:fx,y:250,r:7,fill:YELLOW,tip:'黄色圆点表示光信号（光脉冲）的前端。'});
 add(S,seg(u,.3,.5),'obs31',{type:'solid',x:180,y:352,r:11,fill:GREEN,label:'地面上的观察者',ly:384,tip:'以地面为参考系的观察者。'});
 const sx3=330+seg(u,.3,.8)*60;
 add(S,seg(u,.3,.5),'obs32',{type:'ship',x:sx3,y:352,w:70,tip:'高速运动的飞船，飞船上的观察者以飞船为参考系。'});
 add(S,seg(u,.34,.52),'obs32t',text(sx3,394,'飞船上的观察者','ts','飞船相对地面高速运动。'));
 add(S,seg(u,.48,.68),'meas31',fcard(180,120,270,64,'地面参考系测光速：c','','地面观察者测量这束光的速度。'));
 add(S,seg(u,.56,.76),'meas32',fcard(500,120,270,64,'飞船参考系测光速：c','','运动飞船上的观察者测量同一束光的速度。'));
 add(S,seg(u,.7,.9),'mm3',text(340,446,'迈克耳孙—莫雷实验（1887）等：不同参考系中光速都一样','tm','实验事实，与参考系无关。'));
 add(S,seg(u,.82,1),'confl3',text(340,492,'这与牛顿力学的速度变换关系不符！','th','v船岸=v船水+v水岸 的叠加算法用在光身上失效了。'));
});

chapter('2 · 相对论时空观');
step(12,'面对矛盾，爱因斯坦等人主张彻底放弃与实验不符的观念。爱因斯坦假设：在不同的惯性参考系中，物理规律的形式都相同；真空中的光速在不同的惯性参考系中大小都相同。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.05,.3),'as41',fcard(340,120,560,70,'假设一：不同惯性参考系中，物理规律的形式都是相同的','','爱因斯坦的第一个假设。'));
 add(S,seg(u,.2,.45),'as42',fcard(340,232,560,70,'假设二：真空中光速在不同惯性参考系中大小都相同','','爱因斯坦的第二个假设。'));
 add(S,seg(u,.45,.7),'old4',fcard(175,382,260,84,'一些物理学家：修补原有理论','保留绝对时空观的基础观念','面对牛顿力学与电磁波理论的矛盾，一种态度是修补。'));
 add(S,seg(u,.45,.7),'new4',fcard(505,382,260,84,'爱因斯坦、庞加莱等：放弃与实验不符的观念','如绝对时间的概念','另一种态度是彻底放弃某些与实验和观测不符的观念。'));
 add(S,seg(u,.8,1),'key4',text(340,492,'从这两条假设出发，经过严格的数学推导，会得到全新的时空结论','tm','相对论时空观的出发点。'));
});

step(13,'接受了爱因斯坦的假设，“同时”就不再绝对。设想火车车厢中央的光源发出闪光：车上的观察者以车厢为参考系，光向前后传播的速率相同、路程相同，闪光同时到达前后两壁。',(S,u)=>{
 wipe(S,u);
 const cx=340,cy=248,hw=200;
 add(S,seg(u,0,.18),'train5',{type:'traincar',x:cx,y:cy,w:hw*2,h:78,tip:'沿平直轨道飞快匀速行驶的火车车厢。这一段以车厢为参考系，车厢静止。'});
 add(S,seg(u,.08,.24),'wall5a',text(cx+hw-32,cy-56,'前壁','ts','车厢前壁。'));
 add(S,seg(u,.08,.24),'wall5b',text(cx-hw+32,cy-56,'后壁','ts','车厢后壁。'));
 add(S,seg(u,.1,.28),'lamp5',{type:'solid',x:cx,y:cy,r:9,fill:YELLOW,label:'光源',ly:cy+56,tip:'车厢中央的光源。'});
 const ue=.3,spd=500,dt5=Math.max(0,u-ue);
 const lx=cx-spd*dt5,rx=cx+spd*dt5;
 if(u>ue){
  if(lx>cx-hw)add(S,1,'dl5',{type:'solid',x:lx,y:cy,r:6,fill:YELLOW,tip:'向左（后壁）传播的光。车上看，光速与向右相同。'});
  if(rx<cx+hw)add(S,1,'dr5',{type:'solid',x:rx,y:cy,r:6,fill:YELLOW,tip:'向右（前壁）传播的光。'});
 }
 const arr=ue+hw/spd;
 if(u>arr-.02){add(S,seg(u,arr-.02,arr+.12),'hit5a',{type:'solid',x:cx+hw,y:cy,r:10,fill:ORANGE,tip:'闪光到达前壁。'});add(S,seg(u,arr-.02,arr+.12),'hit5b',{type:'solid',x:cx-hw,y:cy,r:10,fill:ORANGE,tip:'闪光到达后壁。'})}
 if(u>arr+.06)add(S,seg(u,arr+.06,arr+.22),'same5',text(cx,cy-110,'闪光同时到达前壁和后壁','th','车上观察者：光源在车厢中央，光向前、后传播的速率相同，路程相同，所以同时到达。'));
 add(S,seg(u,.06,.2),'frame5',text(cx,488,'车上观察者 · 以车厢为参考系','tm','车厢是惯性系。'));
 add(S,seg(u,.88,1),'q5',text(cx,516,'地面上的观察者也会看到“同时”吗？','tm','下一个画面换到地面参考系。'));
});

step(14,'车下的观察者以地面为参考系：光向前、后传播的速率对地面也相同，但闪光飞向两壁的过程中车厢在向前行进，所以向前的光路程更长——闪光先到达后壁，后到达前壁，两个事件不是同时发生的。',(S,u)=>{
 wipe(S,u);
 const vt=100,c0=380,hwl=150,cy=248,ue=.2;
 const trainX=uu=>250+vt*uu;
 const cx=trainX(u);
 const ex=trainX(ue);
 add(S,seg(u,0,.14),'train6',{type:'traincar',x:cx,y:cy,w:hwl*2,h:78,tip:'地面参考系中，车厢在闪光传播过程中向前行进。'});
 add(S,seg(u,.05,.18),'wall6a',text(cx+hwl-30,cy-56,'前壁','ts','车厢前壁随车前进。'));
 add(S,seg(u,.05,.18),'wall6b',text(cx-hwl+30,cy-56,'后壁','ts','车厢后壁随车前进。'));
 add(S,seg(u,.04,.16),'grnd6',{type:'lines',lines:[[[30,332],[650,332]]],color:GRAYC,width:4,x:30,y:332,w:620,h:1,tip:'地面。'});
 add(S,seg(u,.04,.16),'grndt6',text(340,356,'地面参考系','tm','车下的观察者以地面为参考系。'));
 /* 命中时刻：后壁 u=0.5125，前壁 u=0.736（由几何关系解出） */
 const hitR=.5125,hitF=.736;
 if(u>ue){
  const dt6=u-ue,lx=ex-c0*dt6,rx=ex+c0*dt6;
  if(u<hitF)add(S,1,'emit6',{type:'solid',x:ex,y:cy,r:5,fill:YELLOW,tip:'闪光发出时在地面参考系中的位置。光对地面的速率向前、向后相同。'});
  if(u<hitR)add(S,1,'dl6',{type:'solid',x:lx,y:cy,r:6,fill:YELLOW,tip:'向后壁传播的光：对地面的速率不变。'});
  if(u<hitF)add(S,1,'dr6',{type:'solid',x:rx,y:cy,r:6,fill:YELLOW,tip:'向前壁传播的光：对地面的速率与向后相同。'});
 }
 if(u>hitR)add(S,seg(u,hitR,Math.min(1,hitR+.14)),'h6r',{type:'solid',x:trainX(hitR)-hwl,y:cy,r:u<hitR+.25?11:6,fill:ORANGE,tip:'闪光先到达后壁：后壁迎着光移动。橙色圆点标记这一事件在地面参考系中发生的位置。'});
 if(u>hitR+.06)add(S,seg(u,hitR+.06,Math.min(1,hitR+.24)),'h6rt',text(190,120,'先到达后壁','th','后壁在光传播过程中迎着光前进，路程较短。'));
 if(u>hitF)add(S,seg(u,hitF,Math.min(1,hitF+.14)),'h6f',{type:'solid',x:trainX(hitF)+hwl,y:cy,r:u<hitF+.25?11:6,fill:ORANGE,tip:'闪光后到达前壁：前壁背离光移动。橙色圆点标记这一事件在地面参考系中发生的位置。'});
 if(u>hitF+.06)add(S,seg(u,hitF+.06,Math.min(1,hitF+.26)),'h6ft',text(490,120,'后到达前壁','th','前壁在光传播过程中远离光前进，路程较长。'));
 if(u>hitF+.2)add(S,seg(u,hitF+.2,1),'concl6',text(340,492,'同样两个事件：车上看是同时的，地面看不是同时的','th','接受爱因斯坦的两条假设，“同时”就是相对的。'));
});

step(13,'在两条假设基础上严格推导可得：与物体一起运动的参考系中，完成某动作的时间间隔为 Δτ；地面上的人观察同一动作，时间间隔 Δt = Δτ/√(1−(v/c)²)。v 总小于 c，所以总有 Δt > Δτ，这叫时间延缓效应。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'shipclock7',{type:'ship',x:180,y:118,w:88,tip:'高速运动的飞船，随船观察者测得的时间间隔是 Δτ。'});
 add(S,seg(u,.06,.2),'ck71',{type:'clockface',x:180,y:238,r:52,angle:seg(u,.15,.95)*Math.PI*2*.42,color:PURPLE,label:'随物体运动的钟 · Δτ',tip:'与物体一起运动的参考系中的钟，测得完成动作的时间间隔 Δτ。'});
 add(S,seg(u,.06,.2),'ck72',{type:'clockface',x:490,y:238,r:52,angle:seg(u,.15,.95)*Math.PI*2,color:GREEN,label:'地面上的钟 · Δt',tip:'地面参考系中的钟。画面按 Δt>Δτ 的比例绘制：同样的画面时间里，地面的钟走过的角度更大。'});
 add(S,seg(u,.3,.5),'cmp7',text(335,238,'Δt > Δτ','th','因为 1−(v/c)² < 1，所以 Δt = Δτ/√(1−(v/c)²) 总大于 Δτ。'));
 add(S,seg(u,.34,.58),'eq7',fcard(340,384,470,76,'Δt = Δτ / √(1 − (v/c)²)','物体速度不可能达到光速，根号部分总小于 1','教材公式（1）：时间延缓效应。Δτ 是随物体运动的参考系中测得的时间间隔，Δt 是地面上测得的。'));
 add(S,seg(u,.62,.86),'slow7',fcard(340,472,470,56,'时间延缓效应：运动物体上的过程变慢了','从地面参考系观察','地面观察者看来，运动物体上的一切物理过程都变慢。'));
 add(S,seg(u,.86,1),'note7',text(340,516,'v 越接近 c，差异越明显；v 远小于 c 时几乎觉察不到','ts','低速时 √(1−(v/c)²)≈1，Δt≈Δτ。'));
});

step(12,'长度也类似：与杆相对静止的人测得杆长 l₀，沿杆的方向以 v 相对杆运动的人测得 l = l₀√(1−(v/c)²)，总有 l < l₀，这叫长度收缩效应。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'rod80',{type:'rod',x:340,y:150,len:420,fill:GRAYC,label:'静止时测得的杆长 l₀',ly:-24,tip:'与杆相对静止的人测得的杆长是 l₀。'});
 add(S,seg(u,.14,.34),'m80a',{type:'lines',lines:[[[130,184],[130,166]],[[550,184],[550,166]],[[130,178],[550,178]]],color:GRAYC,width:1.6,x:130,y:166,w:420,h:18,tip:'刻度线标出静止杆长 l₀ 的范围。'});
 add(S,seg(u,.18,.4),'l0t8',text(340,204,'l₀','tm','杆的静止长度。'));
 /* 并排比较三种速度下的测量结果：同一根杆，在杆以速度 v 运动的参考系中测量，v 越大测得的 l 越短。 */
 add(S,seg(u,.22,.4),'cmpT8',text(340,238,'同一根杆，在杆以速度 v 运动的参考系中测量：','tm','虚线是静止长度 l₀ 的参照，橙色杆是该速度下测得的长度 l。'));
 const x0=200,L0=300,cases=[[.5,'v = 0.5c','l ≈ 0.87 l₀'],[.8,'v = 0.8c','l = 0.6 l₀'],[.99,'v = 0.99c','l ≈ 0.14 l₀']];
 cases.forEach((cc,i)=>{
  const yy=272+i*52,sh=seg(u,.24+i*.16,.4+i*.16),beta=cc[0],len=L0*Math.sqrt(1-beta*beta);
  add(S,sh,'cv8'+i,text(122,yy,cc[1],'tm','杆相对观察者运动的速度。'));
  add(S,sh,'cref8'+i,{type:'lines',lines:[[[x0,yy],[x0+L0,yy]]],color:GRAYC,width:2,dash:true,x:x0,y:yy,w:L0,h:1,tip:'灰色虚线：静止长度 l₀ 的参照。'});
  add(S,sh,'crod8'+i,{type:'rod',x:x0+len/2,y:yy,len,fill:AMBER,tip:`以 ${cc[1].slice(2)} 相对杆运动的观察者测得的杆长 l。杆本身没有被压缩，缩短的是测量结果。`});
  add(S,sh,'cval8'+i,text(574,yy,cc[2],'tm','由 l = l₀√(1−(v/c)²) 算出。'));
 });
 add(S,seg(u,.68,.86),'eq8',fcard(340,446,470,66,'l = l₀ · √(1 − (v/c)²)','沿杆的方向、以 v 相对杆运动的观察者测得','教材公式（2）：长度收缩效应。杆沿运动方向放置。'));
 add(S,seg(u,.86,1),'note8',text(340,510,'v 越大测得的 l 越短——这是测量结果随参考系不同而不同，不是杆被压扁','tm','长度收缩效应：在杆以 v 运动的参考系中，测得杆沿运动方向的长度变短。'));
});

step(12,'这两个公式表明：运动物体的长度（空间距离）和物理过程的快慢（时间进程）都跟物体的运动状态有关。这个结论具有革命性意义，它反映的时空观称作相对论时空观。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.05,.3),'old9',fcard(170,150,270,92,'绝对时空观','时间与空间独立于物体及其运动','牛顿力学时空观：时空与运动无关。'));
 add(S,seg(u,.25,.55),'new9',fcard(510,150,290,92,'相对论时空观','空间距离、时间进程都与运动状态有关','新时空观：时空与物体的运动状态相联系。'));
 add(S,seg(u,.45,.68),'arr9',carrow(310,150,360,150,PURPLE,'','从绝对时空观到相对论时空观的转变。'));
 add(S,seg(u,.5,.72),'sp9',fcard(180,332,280,84,'空间距离','跟物体的运动状态有关','长度收缩效应的含义。'));
 add(S,seg(u,.58,.8),'tm9',fcard(500,332,280,84,'时间进程','跟物体的运动状态有关','时间延缓效应的含义。'));
 add(S,seg(u,.8,1),'rev9',text(340,478,'这个结论具有革命性的意义','th','教材原文评价。时空不再是独立于运动的背景。'));
});

step(13,'怎么验证？科学家发现 μ 子以 0.99c 甚至更高的速度飞行。随 μ 子运动的参考系中，它的平均寿命是 3.0 μs；由公式（1），地面上的观测者算得平均寿命约为 21 μs——所以地面附近实际观测到的 μ 子数，大于经典理论的预言。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.16),'sky10',{type:'lines',lines:[[[40,110],[380,110]]],color:CYAN,width:2,dash:true,x:40,y:110,w:340,h:1,tip:'高空，μ 子在这里产生并以 0.99c 甚至更高的速度飞向地面。'});
 add(S,seg(u,0,.16),'sky10t',text(70,92,'高空','ts','μ 子在高空产生。'));
 add(S,seg(u,0,.16),'gnd10',{type:'lines',lines:[[[40,446],[380,446]]],color:GRAYC,width:4,x:40,y:446,w:340,h:1,tip:'地面。'});
 add(S,seg(u,0,.16),'gnd10t',text(70,428,'地面','ts','在地面附近观测到达的 μ 子。'));
 /* 左列：经典预言，多数中途衰变；右列：实际观测，多数到达地面 */
 add(S,seg(u,.1,.26),'panL10',text(118,136,'经典理论预言','tm','经典理论中寿命不随运动改变，μ 子在到达地面前大多已衰变。'));
 add(S,seg(u,.1,.26),'panR10',text(296,136,'实际观测','tm','高速运动的 μ 子寿命变长，飞行距离变大。'));
 const fall=(i,x0,decayH)=>{const st=(i*.13)%1,cyc=(u*1.1+st)%1,y=118+cyc*322,x=x0+((i*67)%56)-28;
  if(decayH>0&&y>decayH)return null;
  return {x,y}};
 for(let i=0;i<7;i++){
  const dh=190+((i*89)%150);
  const p=fall(i,118,dh);
  if(p&&u>.14)add(S,seg(u,.14,.3),'muL'+i,{type:'solid',x:p.x,y:p.y,r:5,fill:PURPLE,tip:'经典预言中的 μ 子：大多在到达地面前就衰变消失。'});
 }
 for(let i=0;i<7;i++){
  const dh=i%4===0?200+((i*77)%110):0;
  const p=fall(i,296,dh);
  if(p&&u>.2)add(S,seg(u,.2,.36),'muR'+i,{type:'solid',x:p.x,y:p.y,r:5,fill:PURPLE,tip:'以 0.99c 飞行的 μ 子。地面观测者看来它的平均寿命变长，更多 μ 子能到达地面。'});
 }
 add(S,seg(u,.34,.5),'cntL10',text(118,472,'到达地面：很少','ts','经典理论预言每秒到达地面的 μ 子数偏小。'));
 add(S,seg(u,.34,.5),'cntR10',text(296,472,'到达地面：较多','ts','实际观察到的 μ 子数大于经典预言。'));
 add(S,seg(u,.4,.6),'calc102',fcard(530,196,250,66,'μ 子参考系：平均寿命 3.0 μs','','取自教材：与 μ 子一起运动的参考系中，μ 子的平均寿命是 3.0 μs。'));
 add(S,seg(u,.55,.78),'calc103',fcard(530,312,250,96,'地面观测者：Δt = 3.0/√(1−0.99²)','≈ 21 μs，寿命变长 → 飞行距离变大','由教材公式（1）计算，√(1−0.99²)≈0.141，3.0/0.141≈21 μs。'));
 add(S,seg(u,.8,1),'concl10',text(340,516,'地面附近观测到的 μ 子数大于经典预言 → 相对论时空观最早的证据','tm','高速运动的 μ 子寿命变长，用经典理论无法解释，用相对论时空观可得到很好的解释。'));
});

step(12,'相对论时空观的第一次宏观验证在 1971 年：把四只铯原子钟调整同步后，分别放上两架喷气式飞机，一架向东、一架向西环球飞行一周，回到地面后与留在地面的铯原子钟比较——实验结果与相对论的预言符合得很好。',(S,u)=>{
 wipe(S,u);
 const cx=340,cy=262,R=92;
 add(S,seg(u,0,.18),'earth11',{type:'solid',x:cx,y:cy,r:R,fill:BLUE,tip:'地球。'});
 add(S,seg(u,.08,.24),'earthT11',text(cx,cy,'地球','tm'));
 const aE=seg(u,.2,.85)*Math.PI*2,aW=-seg(u,.2,.85)*Math.PI*2+Math.PI;
 const orbR=R+34;
 const [xe,ye]=[cx+orbR*Math.cos(aE),cy+orbR*Math.sin(aE)];
 const [xw,yw]=[cx+orbR*Math.cos(aW),cy+orbR*Math.sin(aW)];
 add(S,seg(u,.18,.34),'orb11',{type:'lines',lines:[[...Array(49)].map((_,k)=>[cx+orbR*Math.cos(k/48*Math.PI*2),cy+orbR*Math.sin(k/48*Math.PI*2)])],color:GRAYC,width:1.6,dash:true,x:cx-orbR,y:cy-orbR,w:orbR*2,h:orbR*2,tip:'飞机环球飞行的航线示意。'});
 add(S,seg(u,.2,.4),'planeE',{type:'solid',x:xe,y:ye,r:8,fill:AMBER,label:'向东飞',lx:xe+52,ly:ye-6,tip:'一架飞机向东做环球飞行。'});
 add(S,seg(u,.2,.4),'planeW',{type:'solid',x:xw,y:yw,r:8,fill:PURPLE,label:'向西飞',lx:xw-52,ly:yw-6,tip:'另一架飞机向西做环球飞行。'});
 add(S,seg(u,.3,.5),'gclock11',{type:'clockface',x:cx,y:cy+180,r:34,angle:seg(u,.3,.9)*Math.PI*2,color:GREEN,label:'留在地面的铯原子钟',tip:'地面上调整同步后留下的铯原子钟。'});
 add(S,seg(u,.42,.62),'c111',fcard(150,84,260,64,'1971 年 · 四只铯原子钟','先在地面上调整同步','第一次宏观验证实验。'));
 add(S,seg(u,.54,.76),'c112',fcard(528,84,270,64,'分别向东、向西环球飞行一周','回到地面后相互比较','两架喷气式飞机各绕地球飞行一周。'));
 add(S,seg(u,.78,1),'res11',text(340,520,'实验结果与相对论的理论预言符合得很好','th','教材脚注说明：计时差异实际是狭义相对论和广义相对论两种效应的结果。'));
});

chapter('3 · 牛顿力学的成就与局限');
step(12,'牛顿力学的基础是牛顿运动定律，万有引力定律的建立与应用更确立了人们对它的尊敬：从地面物体到天体，从筑坝架桥到各种机械，从自行车到飞机，从投出篮球到发射导弹、卫星、飞船——都服从牛顿力学的规律。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'core12',fcard(340,140,300,72,'牛顿力学','牛顿运动定律 + 万有引力定律','牛顿力学的基础是牛顿运动定律。'));
 const items=[['天体运动',120,268],['拦河筑坝 · 修建桥梁',340,268],['设计各种机械',560,268],['自行车·汽车·火车·飞机',160,372],['投出篮球到发射导弹',420,372],['人造卫星 · 宇宙飞船',340,468]];
 items.forEach((it,i)=>{
  add(S,seg(u,.12+i*.09,.3+i*.09),'it12'+i,fcard(it[1],it[2],it[0].length*15+34,52,it[0],'','牛顿力学适用领域举例，取自教材列举。'));
 });
 add(S,seg(u,.78,1),'sum12',text(340,516,'在如此广阔的领域里与实际相符合 → 显示了它的正确性和魅力','tm','教材对牛顿力学成就的评价。'));
});

step(13,'但牛顿力学有局限：物体接近光速运动时，有些规律与牛顿力学结论不同；19 世纪末 20 世纪初，物理学深入到微观世界，电子、质子、中子等微观粒子不仅有粒子性还有波动性，它们的运动规律在很多情况下不能用牛顿力学说明——20 世纪 20 年代，量子力学建立了。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.05,.25),'low13',fcard(340,110,560,60,'宏观 · 低速：牛顿力学与实际符合得很好','','牛顿力学大显身手的领域。'));
 add(S,seg(u,.2,.45),'high131',fcard(175,268,270,96,'接近光速运动','有些规律与牛顿力学结论不同 → 要用相对论','高速领域的局限性。'));
 add(S,seg(u,.32,.58),'high132',fcard(505,268,270,96,'微观粒子（电子、质子、中子等）','既有粒子性又有波动性，很多情况下不能用牛顿力学说明','微观领域的局限性。'));
 add(S,seg(u,.55,.78),'qm13',fcard(505,416,270,72,'量子力学（20 世纪 20 年代）','描述微观粒子运动规律','量子力学建立后，很好地描述了微观粒子的运动规律。'));
 add(S,seg(u,.55,.78),'rel13',fcard(175,416,270,72,'相对论','描述接近光速的运动','前面学习的时间延缓、长度收缩就是例子。'));
 add(S,seg(u,.84,1),'note13',text(340,508,'牛顿力学像一切科学理论一样，是一部“未完成的交响曲”','tm','教材原文：牛顿力学没有也不会穷尽一切真理，它也有自己的局限性。'));
});

step(13,'但牛顿力学不会被新科学否定：当物体速度远小于光速 c 时，相对论与牛顿力学的结论没有区别；当普朗克常量 h 可以忽略时，量子力学与牛顿力学的结论没有区别。过去的科学是新科学在一定条件下的特殊情形。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.05,.28),'big14',{type:'lines',lines:[[...Array(49)].map((_,k)=>[340+250*Math.cos(k/48*Math.PI*2),250+150*Math.sin(k/48*Math.PI*2)])],color:PURPLE,width:2.4,x:90,y:100,w:500,h:300,tip:'大椭圆表示相对论与量子力学等新的科学成就。'});
 add(S,seg(u,.05,.28),'big14t',text(340,136,'新的科学成就：相对论 · 量子力学','tm','新理论适用的范围更广。'));
 add(S,seg(u,.2,.45),'small14',{type:'lines',lines:[[...Array(49)].map((_,k)=>[340+118*Math.cos(k/48*Math.PI*2),268+64*Math.sin(k/48*Math.PI*2)])],color:GREEN,width:2.4,x:222,y:204,w:236,h:128,tip:'牛顿力学作为某些条件下的特殊情形，被包括在新的科学成就之中。'});
 add(S,seg(u,.2,.45),'small14t',text(340,268,'牛顿力学','th','没有被否定，而是作为特殊情形被包括在新科学之中。'));
 add(S,seg(u,.3,.5),'small14s',text(340,296,'低速 · 宏观时的特殊情形','ts','适用条件：v 远小于 c，h 可以忽略。'));
 add(S,seg(u,.5,.7),'cond141',fcard(170,442,280,66,'v ≪ c（c = 3×10⁸ m/s）','相对论 ⇔ 牛顿力学结论没有区别','速度远小于光速时，相对论物理学与牛顿力学的结论没有区别。'));
 add(S,seg(u,.58,.78),'cond142',fcard(510,442,280,66,'h 可忽略（h = 6.63×10⁻³⁴ J·s）','量子力学 ⇔ 牛顿力学结论没有区别','普朗克常量 h 可以忽略不计时，量子力学与牛顿力学的结论没有区别。'));
 add(S,seg(u,.82,1),'final14',text(340,516,'牛顿力学是相对论在低速下的良好近似——这正是牛顿力学仍然正确、仍然有用的原因','tm','速度远小于光速时，相对论的结论就回到牛顿力学的结论；相对论与量子力学都没有否定过去的科学。'));
});
