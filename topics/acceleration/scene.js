/* 加速度 · 分步导览。每一步自成场景，开头用 delList 清掉上一步残留。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="${it.size||24}" font-weight="${it.weight||650}" fill="${it.color||'var(--text)'}">${esc(it.s)}</text></g>`);
registerType('rect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx||8}" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.sw||1}"/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,it.tc||'tm'):''}</g>`);
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('vec',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.max(1,Math.hypot(dx,dy)),ux=dx/len,uy=dy/len;
 const ex=it.x2-ux*11,ey=it.y2-uy*11,px=-uy,py=ux,aw=Math.min(7,Math.max(4,(it.width||3)*1.8));
 const p1=[it.x2,it.y2],p2=[ex+px*aw,ey+py*aw],p3=[ex-px*aw,ey-py*aw];
 const lx=(it.x1+it.x2)/2+(it.lx||0),ly=(it.y1+it.y2)/2+(it.ly||0)-12;
 return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${ex}" y2="${ey}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"/><polygon points="${p1.join(',')} ${p2.join(',')} ${p3.join(',')}" fill="${it.color}"/>${it.label?`<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="650" fill="${it.color}">${esc(it.label)}</text>`:''}</g>`});
registerType('car',(it,T,o,tp)=>{
 const f=it.flip?-1:1,c=it.fill||'#0284c7';
 return`<g${o}${tp}><g transform="translate(${it.x} ${it.y}) scale(${f} 1)"><rect x="-46" y="-14" width="92" height="25" rx="8" fill="${c}"/><path d="M-25 -14 L-14 -31 H18 L31 -14 Z" fill="${c}" opacity=".82"/><rect x="-10" y="-27" width="20" height="11" rx="2" fill="var(--surface)" opacity=".85"/><circle cx="-25" cy="13" r="9" fill="#334155"/><circle cx="27" cy="13" r="9" fill="#334155"/><circle cx="-25" cy="13" r="3.5" fill="#cbd5e1"/><circle cx="27" cy="13" r="3.5" fill="#cbd5e1"/></g>${it.label?T(it.x,it.y+39,it.label,'ts'):''}</g>`},{centered:true});
registerType('plane',(it,T,o,tp)=>{
 const f=it.flip?-1:1,c=it.fill||'#0284c7';
 return`<g${o}${tp}><g transform="translate(${it.x} ${it.y}) scale(${f} 1)"><path d="M-58 0 L30 -8 L62 0 L30 8 Z" fill="${c}"/><path d="M-8 -5 L18 -31 L30 -31 L12 -3 Z" fill="${c}" opacity=".75"/><path d="M-8 5 L18 31 L30 31 L12 3 Z" fill="${c}" opacity=".55"/><path d="M-50 0 L-66 -18 L-54 0 L-66 18 Z" fill="${c}" opacity=".8"/></g>${it.label?T(it.x,it.y+45,it.label,'ts'):''}</g>`},{centered:true});
const BLUE='#0284c7',CYAN='#0891b2',GREEN='#059669',AMBER='#d97706',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b';
const wipe=(S,u)=>delList(S,u,Object.keys(S),0,.22);
const vec=(x1,y1,x2,y2,color,label,tip,more={})=>({type:'vec',x1,y1,x2,y2,color,label,tip,...more});
const rct=(x,y,w,h,fill,label,tip,more={})=>({type:'rect',x,y,w,h,fill,label,tip,...more});
const big=(x,y,s,size,color,tip,more={})=>({type:'bigtext',x,y,s,size,color,tip,...more});
function blocks(S,u,prefix,x,y,n,cols,color,tip){
 for(let i=0;i<n;i++){const xx=x+(i%cols)*13,yy=y+Math.floor(i/cols)*13;
  add(S,seg(u,.12+i*.015,.45+i*.015),prefix+i,rct(xx,yy,9,9,color,'',tip,{rx:2,stroke:'none'}))}
}
function graphAxes(S,u,prefix,ox=125,oy=420,x2=615,y2=82){
 add(S,seg(u,0,.25),prefix+'x',vec(ox,oy,x2,oy,GRAYC,'','横轴表示时间 t。',{width:2.3}));
 add(S,seg(u,0,.25),prefix+'y',vec(ox,oy,ox,y2,GRAYC,'','纵轴表示速度 v。',{width:2.3}));
 add(S,seg(u,.08,.28),prefix+'xl',text(x2+16,oy+1,'t','ts','横轴表示时间 t。'));
 add(S,seg(u,.08,.28),prefix+'vl',text(ox,y2-16,'v','ts','纵轴表示速度 v。'));
 add(S,seg(u,.1,.3),prefix+'o',text(ox-18,oy+17,'O','ts','坐标原点。'));
}

chapter('1 · 为什么要加速度');
step(12,'小汽车用 10 s 从静止加速到 100 km/h，火车要用 300 s。末速度相同，运动过程却不同：差别不在“速度多大”，而在速度变化得有多快。',(S,u)=>{
 add(S,seg(u,0,.25),'s1t',big(340,62,'同样从 0 到 100 km/h，为什么感觉不一样？',20,'var(--text)','末速度相同，不代表运动过程相同。'));
 add(S,seg(u,.08,.3),'s1car',{type:'car',x:150,y:166,fill:BLUE,tip:'小汽车从静止加速到 100 km/h，用时约 10 s。'});
 add(S,seg(u,.08,.3),'s1train',rct(92,270,116,54,PURPLE,'火车','火车从静止加速到 100 km/h，用时约 300 s。',{rx:10}));
 add(S,seg(u,.18,.42),'s1v1',rct(455,139,154,52,'rgba(5,150,105,.18)','0 → 100 km/h','两者末速度相同。',{stroke:GREEN}));
 add(S,seg(u,.18,.42),'s1v2',rct(455,271,154,52,'rgba(5,150,105,.18)','0 → 100 km/h','两者末速度相同。',{stroke:GREEN}));
 add(S,seg(u,.28,.48),'s1tl1',text(274,134,'时间','ts','小方块用来比较所用时间。'));
 blocks(S,u,'s1cb',272,154,1,10,AMBER,'一个方块表示小汽车所用的 10 s。');
 blocks(S,u,'s1tb',272,286,30,10,AMBER,'30 个方块表示火车所用时间是小汽车的 30 倍。');
 add(S,seg(u,.42,.68),'s1time1',text(292,178,'10 s','tm','小汽车用时。'));
 add(S,seg(u,.42,.68),'s1time2',text(425,334,'300 s（30 倍）','tm','火车用时。'));
 add(S,seg(u,.55,.78),'s1midv',vec(215,398,465,398,GREEN,'Δv 相同','两者的速度变化量相同，都是从 0 到 100 km/h。',{width:5}));
 add(S,seg(u,.62,.84),'s1midlab',text(340,438,'都是从 0 到 100 km/h','tm','速度变化量相同，但完成这一变化的时间不同。'));
 add(S,seg(u,.66,1),'s1q',text(340,492,'速度变化相同 · 所用时间不同 → 变化快慢不同','th','这正是需要“加速度”这个新概念的原因。'));
});
step(10,'两者速度变化量相同，都是从 0 到 100 km/h；但小汽车只用 10 s，火车用 300 s。要比较速度变化的快慢，不能只看 Δv，还必须看发生这段变化用了多长时间。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.05,.28),'s2t',big(340,60,'同样的速度变化，时间越短，变化越快',20,'var(--text)','比较速度变化快慢，要同时看变化量和时间。'));
 add(S,seg(u,.15,.35),'s2dv1',vec(170,138,420,138,GREEN,'Δv','小汽车的速度变化量。绿色箭头表示速度变化量。',{width:6}));
 add(S,seg(u,.15,.35),'s2dv2',vec(170,196,420,196,GREEN,'Δv','火车的速度变化量。两者长度相同，表示 Δv 相同。',{width:6}));
 add(S,seg(u,.32,.5),'s2same',text(500,168,'两者相同','tm','都改变了 100 km/h。'));
 add(S,seg(u,.42,.62),'s2timeh',text(150,286,'所用时间','th','橙色长度按 10 s : 300 s 的真实比例画。'));
 add(S,seg(u,.5,.7),'s2carbar',rct(170,306,10,20,AMBER,'','小汽车 10 s。',{stroke:'none',rx:3}));
 add(S,seg(u,.5,.7),'s2trainbar',rct(170,356,300,20,AMBER,'','火车 300 s。',{stroke:'none',rx:3}));
 add(S,seg(u,.62,.82),'s2carlab',text(205,316,'小汽车 10 s','tm','时间条很短。'));
 add(S,seg(u,.62,.82),'s2trainlab',text(325,376,'火车 300 s','tm','时间条是小汽车的 30 倍。'));
 add(S,seg(u,.78,1),'s2rule',text(340,466,'比较快慢：既看 Δv，也看 Δt','th','只看其中一个，都得不出速度变化的快慢。'))});
step(12,'物理学中，把速度的变化量与发生这一变化所用时间之比叫作加速度：a = Δv/Δt。它是“速度变化的快慢”，国际单位是米每二次方秒，符号 m/s²。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s3t',big(340,58,'加速度的定义',22,'var(--text)','加速度描述速度变化的快慢。'));
 add(S,seg(u,.15,.42),'s3fbox',rct(205,110,270,100,'var(--surface1)','','用两个物理量之比定义新的物理量。',{rx:16,stroke:'var(--border-emph)',sw:1.5}));
 add(S,seg(u,.25,.55),'s3formula',big(340,160,'a = Δv / Δt',34,'var(--text)','a 表示加速度，Δv 表示速度变化量，Δt 表示发生这一变化所用的时间。'));
 add(S,seg(u,.42,.62),'s3dv',rct(105,270,140,60,'rgba(5,150,105,.18)','Δv：速度变化量','绿色表示速度的变化量。',{stroke:GREEN}));
 add(S,seg(u,.42,.62),'s3dt',rct(435,270,140,60,'rgba(2,132,199,.16)','Δt：所用时间','蓝色表示时间间隔。',{stroke:BLUE}));
 add(S,seg(u,.55,.75),'s3arr1',vec(178,270,275,210,GREEN,'','Δv 是分子。',{width:2.5}));
 add(S,seg(u,.55,.75),'s3arr2',vec(500,270,405,210,BLUE,'','Δt 是分母。',{width:2.5}));
 add(S,seg(u,.7,.9),'s3unit',rct(205,382,270,54,'rgba(217,119,6,.16)','单位：m/s²','读作“米每二次方秒”。',{stroke:AMBER}));
 add(S,seg(u,.84,1),'s3mean',text(340,478,'单位时间内的速度变化量','th','例如 2 m/s² 表示速度每秒改变 2 m/s，方向另由矢量规则确定。'))});
step(13,'若把这两段加速过程近似看作匀加速，先统一单位：100 km/h≈27.8 m/s。小汽车 a≈27.8/10=2.78 m/s²；火车 a≈27.8/300=0.093 m/s²。同样达到 100 km/h，小汽车速度变化快得多。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s4conv',rct(170,58,340,52,'rgba(2,132,199,.14)','100 km/h ≈ 27.8 m/s','先统一成国际单位再计算。',{stroke:BLUE}));
 add(S,seg(u,.08,.9),'s4assume',text(340,132,'若近似看作匀加速：用 a = Δv / Δt 计算','tm','这里把两段加速过程近似看作匀加速；否则算出的只是平均加速度。'));
 add(S,seg(u,.18,.42),'s4cart',text(158,166,'小汽车','th','小汽车 10 s 内速度从 0 增加到约 27.8 m/s。'));
 add(S,seg(u,.3,.55),'s4carcalc',big(310,166,'a ≈ 27.8 / 10 = 2.78 m/s²',19,BLUE,'27.8 除以 10，约为 2.78。'));
 add(S,seg(u,.48,.68),'s4carbar',rct(178,200,270,18,BLUE,'','蓝色长度表示小汽车加速度大小。',{stroke:'none',rx:4}));
 add(S,seg(u,.18,.42),'s4traint',text(158,296,'火车','th','火车 300 s 内速度从 0 增加到约 27.8 m/s。'));
 add(S,seg(u,.3,.55),'s4traincalc',big(314,296,'a ≈ 27.8 / 300 = 0.093 m/s²',19,PURPLE,'27.8 除以 300，约为 0.093。'));
 add(S,seg(u,.48,.68),'s4trainbar',rct(178,330,9,18,PURPLE,'','紫色长度表示火车加速度大小；两条长度按 2.78 : 0.093 的比例画。',{stroke:'none',rx:4}));
 add(S,seg(u,.62,.82),'s4each',rct(150,360,380,54,'rgba(100,116,139,.09)','','把加速度理解为“每秒速度改变多少”。',{rx:12,stroke:'var(--border-strong)'}));
 add(S,seg(u,.66,.86),'s4each1',text(340,380,'小汽车：平均每秒速度变化约 2.78 m/s','tm','这里求的是这段时间内的平均加速度，不默认过程严格匀加速。'));
 add(S,seg(u,.7,.9),'s4each2',text(340,401,'火车：平均每秒速度变化约 0.093 m/s','tm','这里求的是这段时间内的平均加速度，不默认过程严格匀加速。'));
 add(S,seg(u,.76,.92),'s4cmp',text(340,438,'2.78 / 0.093 ≈ 30','tm','小汽车速度变化的快慢约是火车的 30 倍。'));
 add(S,seg(u,.86,1),'s4rule',text(340,492,'相同 Δv，时间变为 30 倍，加速度就是 1/30','th','这就是 a = Δv/Δt 的直接含义。'))});

chapter('2 · 加速度的方向');
step(12,'加速度是矢量。先把 v₁、v₂ 平移到同一起点；以 v₁ 箭头端为起点、v₂ 箭头端为终点作 Δv。这段有向线段向右，所以加速度 a 的方向也向右，与初速度方向相同。',(S,u)=>{
 wipe(S,u);
 const ky=seg(u,.28,.48),y2=145+(220-145)*E(ky);
 add(S,seg(u,0,.25),'s5t',big(340,52,'速度增加时：Δv 与 v₁ 同向',20,'var(--text)','这里只讨论直线运动，取向右为正方向。'));
 add(S,seg(u,.08,.3),'s5note',text(340,92,'平移不改变矢量：先把 v₂ 移到与 v₁ 同一起点','tm','矢量平移后大小和方向不变。'));
 add(S,seg(u,.18,.36),'s5v2',vec(130,y2,430,y2,CYAN,'v₂','后来的速度 v₂。速度增大，所以箭头更长；动画中先把它平移到共同起点。',{width:11}));
 add(S,seg(u,.18,.36),'s5v1',vec(130,220,300,220,BLUE,'','初速度 v₁。蓝色箭头表示速度。',{width:4}));
 add(S,seg(u,.2,.4),'s5v1lab',text(286,246,'v₁','tm','初速度。'));
 add(S,seg(u,.42,.56),'s5o',text(114,220,'O','tm','v₁、v₂ 的共同起点。'));
 add(S,seg(u,.48,.62),'s5e1',{type:'solid',x:300,y:220,r:5,fill:PURPLE,tip:'v₁ 的箭头端。'});
 add(S,seg(u,.48,.62),'s5e2',{type:'solid',x:430,y:220,r:5,fill:PURPLE,tip:'v₂ 的箭头端。'});
 add(S,seg(u,.56,.7),'s5join',vec(300,220,430,220,GREEN,'','严格连接 v₁ 箭头端到 v₂ 箭头端得到的 Δv；它与 v₂ 的最后一段共线。',{width:5}));
 add(S,seg(u,.64,.78),'s5drop',{type:'lines',lines:[[[300,224],[300,292]],[[430,224],[430,292]]],color:GRAYC,width:1.8,dash:true,x:300,y:224,w:130,h:68,tip:'把刚作出的 Δv 平移到下方，只是便于观察；平移不改变矢量。'});
 add(S,seg(u,.68,.84),'s5dv',vec(300,292,430,292,GREEN,'Δv','速度变化量 Δv：方向向右。',{width:5}));
 add(S,seg(u,.78,.9),'s5a',vec(300,336,390,336,AMBER,'a','加速度方向与 Δv 相同。橙色箭头表示加速度。',{width:5}));
 add(S,seg(u,.08,.28),'s5axis',vec(88,410,620,410,GRAYC,'','坐标轴。向右为正方向。',{width:2}));
 add(S,seg(u,.1,.3),'s5xl',text(638,410,'x','ts','x 轴正方向。'));
 add(S,seg(u,.84,1),'s5res',text(340,482,'速度增加：a 与 v₁ 同向','th','速率变大时，加速度和初速度同方向。'))});
step(12,'再看速度减小：v₂ 比 v₁ 短。把二者平移到同一起点后，连接 v₁ 端到 v₂ 端得到的 Δv 指向左。加速度方向与 Δv 相同，因此与初速度方向相反；车仍向右运动，速率却在减小。',(S,u)=>{
 wipe(S,u);
 const ky=seg(u,.28,.48),y2=145+(220-145)*E(ky);
 add(S,seg(u,0,.25),'s6t',big(340,52,'速度减小时：Δv 与 v₁ 反向',20,'var(--text)','这里仍取向右为正方向。'));
 add(S,seg(u,.08,.3),'s6note',text(340,92,'平移不改变矢量：先把 v₂ 移到与 v₁ 同一起点','tm','矢量平移后大小和方向不变。'));
 add(S,seg(u,.18,.36),'s6v1',vec(130,220,430,220,BLUE,'','初速度 v₁。蓝色箭头表示速度。',{width:11}));
 add(S,seg(u,.18,.36),'s6v2',vec(130,y2,300,y2,CYAN,'v₂','后来的速度 v₂。速度减小，所以箭头更短；动画中先把它平移到共同起点。',{width:4}));
 add(S,seg(u,.2,.4),'s6v1lab',text(452,220,'v₁','tm','初速度。'));
 add(S,seg(u,.42,.56),'s6o',text(114,220,'O','tm','v₁、v₂ 的共同起点。'));
 add(S,seg(u,.48,.62),'s6e1',{type:'solid',x:430,y:220,r:5,fill:PURPLE,tip:'v₁ 的箭头端。'});
 add(S,seg(u,.48,.62),'s6e2',{type:'solid',x:300,y:220,r:5,fill:PURPLE,tip:'v₂ 的箭头端。'});
 add(S,seg(u,.56,.7),'s6join',vec(430,220,300,220,GREEN,'','严格连接 v₁ 箭头端到 v₂ 箭头端得到的 Δv；方向向左。',{width:5}));
 add(S,seg(u,.64,.78),'s6drop',{type:'lines',lines:[[[430,224],[430,292]],[[300,224],[300,292]]],color:GRAYC,width:1.8,dash:true,x:300,y:224,w:130,h:68,tip:'把刚作出的 Δv 平移到下方，只是便于观察；平移不改变矢量。'});
 add(S,seg(u,.68,.84),'s6dv',vec(430,292,300,292,GREEN,'Δv','速度变化量 Δv：方向向左。',{width:5}));
 add(S,seg(u,.78,.9),'s6a',vec(430,336,340,336,AMBER,'a','加速度方向与 Δv 相同，也向左。',{width:5}));
 add(S,seg(u,.08,.28),'s6axis',vec(88,410,620,410,GRAYC,'','坐标轴。向右为正方向。',{width:2}));
 add(S,seg(u,.1,.3),'s6xl',text(638,410,'x','ts','x 轴正方向。'));
 add(S,seg(u,.84,1),'s6res',text(340,482,'仍向右运动 · 但速率在减小','th','运动方向由 v 决定；速度怎样变化由 a 决定。'))});
step(12,'最容易错的一点是：a 的方向不是由 v 单独决定，而是由 Δv 决定。车向右减速时，v 向右、a 向左；车向左加速时，v 和 a 都向左。先找 Δv，再定 a。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s7t',big(340,52,'a 的方向 = Δv 的方向，不一定等于 v 的方向',19,'var(--text)','方向关系比正负号更基本。'));
 add(S,seg(u,.12,.32),'s7p1',rct(55,95,270,315,'rgba(2,132,199,.08)','',{rx:16,stroke:'var(--border-strong)'}));
 add(S,seg(u,.12,.32),'s7p2',rct(355,95,270,315,'rgba(124,58,237,.08)','',{rx:16,stroke:'var(--border-strong)'}));
 add(S,seg(u,.2,.4),'s7h1',text(190,130,'向右运动，但在减速','th','速度向右，加速度向左。'));
 add(S,seg(u,.2,.4),'s7h2',text(490,130,'向左运动，且在加速','th','速度和加速度都向左。'));
 add(S,seg(u,.3,.5),'s7car1',{type:'car',x:190,y:205,fill:BLUE,tip:'车仍向右运动，但速率在减小。'});
 add(S,seg(u,.3,.5),'s7car2',{type:'car',x:490,y:205,fill:PURPLE,flip:true,tip:'车向左运动，且速率在增大。'});
 add(S,seg(u,.42,.62),'s7v1',vec(125,270,255,270,BLUE,'v','速度方向：右。',{width:4}));
 add(S,seg(u,.5,.7),'s7a1',vec(255,310,145,310,AMBER,'a','加速度方向：左，与 v 相反。',{width:4}));
 add(S,seg(u,.42,.62),'s7v2',vec(555,270,425,270,BLUE,'v','速度方向：左。',{width:4}));
 add(S,seg(u,.5,.7),'s7a2',vec(555,310,425,310,AMBER,'a','加速度方向：左，与 v 相同。',{width:4}));
 add(S,seg(u,.72,.92),'s7dv1',text(190,374,'减速：Δv 与 v 反向','tm','所以 a 与 v 反向。'));
 add(S,seg(u,.72,.92),'s7dv2',text(490,374,'加速：Δv 与 v 同向','tm','所以 a 与 v 同向。'));
 add(S,seg(u,.88,1),'s7rule',text(340,476,'先找 Δv · 再定 a · 不要只看 v','th','这是判断加速度方向的基本顺序。'))});
step(13,'判断加速还是减速，看 a 与 v 的方向关系：同向，速率增大；反向，速率减小。正负号只表示相对所选正方向的方向，a 为负不一定减速，a 为正也不一定加速。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s8t',big(340,52,'看方向关系，不看正负号',21,'var(--text)','此表取向右为正方向。'));
 add(S,seg(u,.1,.3),'s8pos',vec(83,92,153,92,GRAYC,'正方向','取向右为正方向。',{width:2.5,ly:-8}));
 const xs=[120,265,410,535],heads=['v 方向','a 方向','方向关系','结果'];
 for(let i=0;i<4;i++)add(S,seg(u,.16,.34),`s8h${i}`,text(xs[i],132,heads[i],'th','表格列标题。'));
 const rows=[['→','→','同向','速率增大'],['→','←','反向','速率减小'],['←','←','同向','速率增大'],['←','→','反向','速率减小']];
 rows.forEach((r,j)=>{const y=180+j*62;
  add(S,seg(u,.28+j*.08,.45+j*.08),`s8r${j}`,rct(76,y-24,528,48,j%2?'rgba(2,132,199,.06)':'rgba(100,116,139,.07)','',{rx:10,stroke:'var(--border)'}));
  add(S,seg(u,.34+j*.08,.5+j*.08),`s8v${j}`,big(xs[0],y,r[0],23,BLUE,'速度 v 的方向。'));
  add(S,seg(u,.38+j*.08,.54+j*.08),`s8a${j}`,big(xs[1],y,r[1],23,AMBER,'加速度 a 的方向。'));
  add(S,seg(u,.42+j*.08,.58+j*.08),`s8rel${j}`,text(xs[2],y,r[2],'tm',r[2]==='同向'?'a 与 v 同向。':'a 与 v 反向。'));
  add(S,seg(u,.46+j*.08,.62+j*.08),`s8res${j}`,text(xs[3],y,r[3],'tm',r[3]==='速率增大'?'速率变大，日常说的加速。':'速率变小，日常说的减速。'))});
 add(S,seg(u,.78,1),'s8rule',text(340,478,'同向 → 速率增大 · 反向 → 速率减小','th','正负号只有先选定正方向后才有意义。'))});

chapter('3 · 速度大不等于加速度大');
step(12,'速度大不代表加速度大：高空侦察机以接近 1000 m/s 匀速飞行，a=0；枪筒里的子弹刚启动时速度接近 0，加速度却可达 5×10⁴ m/s²。二者描述的是不同事情。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s9t',big(340,54,'速度回答“现在多快”，加速度回答“速度变得多快”',19,'var(--text)','这是两个不同的物理量。'));
 add(S,seg(u,.12,.32),'s9pane1',rct(55,90,570,155,'rgba(2,132,199,.08)','',{rx:16,stroke:'var(--border)'}));
 add(S,seg(u,.12,.32),'s9pane2',rct(55,275,570,155,'rgba(217,119,6,.08)','',{rx:16,stroke:'var(--border)'}));
 add(S,seg(u,.2,.4),'s9plane',{type:'plane',x:145,y:164,fill:BLUE,tip:'高空侦察机接近匀速飞行。飞机形状只是示意。'});
 add(S,seg(u,.3,.52),'s9pv',vec(225,145,570,145,BLUE,'v≈1000 m/s','速度很大，但几乎不变。',{width:5}));
 add(S,seg(u,.48,.68),'s9pa',rct(390,185,160,38,'rgba(100,116,139,.12)','a = 0','匀速直线运动时加速度为 0。',{stroke:GRAYC}));
 add(S,seg(u,.2,.4),'s9bullet',{type:'solid',x:145,y:350,r:8,fill:RED,tip:'枪筒里的子弹刚启动。圆点只是示意。'});
 add(S,seg(u,.3,.52),'s9bv',vec(165,330,194,330,BLUE,'v≈0','刚启动时速度接近 0。',{width:4,lx:-18}));
 add(S,seg(u,.48,.68),'s9ba',vec(205,385,555,385,AMBER,'a 可达 5×10⁴ m/s²','速度虽然接近 0，加速度却可以很大。',{width:5}));
 add(S,seg(u,.72,.9),'s9cmp1',text(340,456,'速度 v：此刻运动的快慢和方向','tm','速度是状态量。'));
 add(S,seg(u,.82,1),'s9cmp2',text(340,499,'加速度 a：速度变化的快慢和方向','tm','加速度描述速度怎样变化。'))});

chapter('4 · v-t 图像看加速度');
step(12,'v-t 图像的横轴是时间 t，纵轴是速度 v。取图线上 E、F 两点，水平边是 Δt，竖直边是 Δv；比值 Δv/Δt 就是加速度，也就是图线的斜率。',(S,u)=>{
 wipe(S,u);
 graphAxes(S,u,'s10');
 add(S,seg(u,.14,.34),'s10line',{type:'lines',lines:[[[158,368],[560,142]]],color:BLUE,width:4,x:158,y:142,w:402,h:226,tip:'恒加速度运动的 v-t 图线是一条直线。'});
 const E=[265,307.8],F=[470,192.6];
 add(S,seg(u,.3,.48),'s10e',{type:'solid',x:E[0],y:E[1],r:6,fill:PURPLE,tip:'E 点：较早时刻的速度。'});
 add(S,seg(u,.3,.48),'s10f',{type:'solid',x:F[0],y:F[1],r:6,fill:PURPLE,tip:'F 点：较晚时刻的速度。'});
 add(S,seg(u,.38,.55),'s10el',text(E[0]-20,E[1]+2,'E','tm','图线上的一点。'));
 add(S,seg(u,.38,.55),'s10fl',text(F[0]+20,F[1]-2,'F','tm','图线上的一点。'));
 add(S,seg(u,.48,.68),'s10dt',{type:'lines',lines:[[[E[0],E[1]],[F[0],E[1]]]],color:BLUE,width:3,dash:true,x:E[0],y:E[1],w:F[0]-E[0],h:1,tip:'水平边表示时间间隔 Δt。'});
 add(S,seg(u,.56,.76),'s10dv',{type:'lines',lines:[[[F[0],E[1]],[F[0],F[1]]]],color:GREEN,width:3,dash:true,x:F[0],y:F[1],w:1,h:E[1]-F[1],tip:'竖直边表示速度变化量 Δv。'});
 add(S,seg(u,.62,.82),'s10dtl',text(365,326,'Δt','tm','水平边：时间间隔。'));
 add(S,seg(u,.68,.86),'s10dvl',text(501,245,'Δv','tm','竖直边：速度变化量。'));
 add(S,seg(u,.82,1),'s10slope',rct(190,455,300,48,'rgba(217,119,6,.15)','斜率 = Δv / Δt = a','v-t 图线斜率表示加速度。',{stroke:AMBER}))});
step(12,'图线越陡，斜率的绝对值越大，加速度的大小越大；向右上方倾斜表示加速度沿正方向，向右下方倾斜表示沿负方向。图中 A 的斜率比 B 大，所以 A 的加速度更大。',(S,u)=>{
 wipe(S,u);
 graphAxes(S,u,'s11');
 add(S,seg(u,.14,.36),'s11a',{type:'lines',lines:[[[145,392],[570,112]]],color:RED,width:4,x:145,y:112,w:425,h:280,tip:'A 的图线更陡，斜率更大。'});
 add(S,seg(u,.14,.36),'s11b',{type:'lines',lines:[[[145,392],[570,250]]],color:BLUE,width:4,x:145,y:250,w:425,h:142,tip:'B 的图线较平缓，斜率较小。'});
 add(S,seg(u,.42,.62),'s11c',{type:'lines',lines:[[[145,175],[570,342]]],color:PURPLE,width:3.5,x:145,y:175,w:425,h:167,tip:'向右下方倾斜，斜率为负，表示加速度沿负方向。'});
 add(S,seg(u,.32,.5),'s11al',text(555,103,'A','th','A 的加速度比 B 大。'));
 add(S,seg(u,.32,.5),'s11bl',text(555,265,'B','th','B 的加速度比 A 小。'));
 add(S,seg(u,.58,.74),'s11cl',text(555,357,'C','th','C 的斜率为负。'));
 add(S,seg(u,.52,.72),'s11cmp',rct(178,426,324,44,'rgba(220,38,38,.12)','A 比 B 陡 → A 的加速度更大','同样一段时间内，A 的速度变化量更大。',{stroke:RED}));
 add(S,seg(u,.74,.92),'s11sign',text(340,493,'右上倾斜：a 沿正方向 · 右下倾斜：a 沿负方向','tm','斜率的正负表示加速度方向。'));
});
step(12,'生活中加速度差异很大：高铁起步约 0.35 m/s²，汽车起步约 2 m/s²，赛车起步约 4.5 m/s²，急刹车约 −5 m/s²，伞兵着陆约 −25 m/s²。负号表示方向与所选正方向相反。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s12t',big(340,52,'一些运动物体的加速度（教材近似值）',20,'var(--text)','数值取自教材表格；正负依赖所选正方向。'));
 const rows=[
  ['子弹在枪筒中','5×10⁴ m/s²',RED],['伞兵着陆','−25 m/s²',PURPLE],['赛车起步','4.5 m/s²',AMBER],
  ['汽车起步','2 m/s²',BLUE],['汽车急刹车','−5 m/s²',PURPLE],['高铁起步','0.35 m/s²',GREEN]];
 rows.forEach((r,i)=>{const col=i%2,row=Math.floor(i/2),x=70+col*285,y=108+row*105;
  add(S,seg(u,.16+i*.055,.36+i*.055),`s12card${i}`,rct(x,y,255,82,'var(--surface1)','',r[0]+'的加速度。',{rx:14,stroke:r[2],sw:1.4}));
  add(S,seg(u,.22+i*.055,.42+i*.055),`s12name${i}`,text(x+127,y+25,r[0],'tm','运动情景。'));
  add(S,seg(u,.28+i*.055,.48+i*.055),`s12val${i}`,big(x+127,y+57,r[1],20,r[2],'教材表格中的近似值。'))});
 add(S,seg(u,.72,.92),'s12note',text(340,475,'正负号表示方向 · 不直接表示加速或减速','th','例如急刹车的负号，是因为加速度与所选正方向相反。'));
 add(S,seg(u,.86,1),'s12note2',text(340,512,'这些都是近似值，实际过程通常不是严格恒加速度','ts','真实车辆的加速度会随时间变化。'))});

chapter('5 · 回顾');
step(14,'回顾：加速度 a=Δv/Δt，描述速度变化的快慢；它是矢量，方向与 Δv 相同。加速减速看 a 与 v 同向还是反向，不看正负号；v-t 图线斜率表示加速度。下面亲手调一调。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s13t',big(340,55,'加速度：速度的变化率',23,'var(--text)','加速度是速度对时间的变化率。'));
 add(S,seg(u,.15,.36),'s13c1',rct(70,105,250,105,'rgba(2,132,199,.09)','',{rx:15,stroke:BLUE}));
 add(S,seg(u,.25,.46),'s13c2',rct(360,105,250,105,'rgba(5,150,105,.09)','',{rx:15,stroke:GREEN}));
 add(S,seg(u,.4,.62),'s13c3',rct(70,255,250,105,'rgba(217,119,6,.09)','',{rx:15,stroke:AMBER}));
 add(S,seg(u,.5,.72),'s13c4',rct(360,255,250,105,'rgba(124,58,237,.09)','',{rx:15,stroke:PURPLE}));
 add(S,seg(u,.2,.46),'s13f',big(195,145,'a = Δv / Δt',24,BLUE,'加速度等于速度变化量除以所用时间。'));
 add(S,seg(u,.2,.46),'s13f2',text(195,183,'单位：m/s²','tm','米每二次方秒。'));
 add(S,seg(u,.3,.56),'s13dir',big(485,145,'a 方向 = Δv 方向',20,GREEN,'加速度方向与速度变化量方向相同。'));
 add(S,seg(u,.3,.56),'s13dir2',text(485,183,'不是由 v 单独决定','tm','先找速度怎样变。'));
 add(S,seg(u,.45,.7),'s13rel',big(195,292,'同向加速 · 反向减速',18,AMBER,'这里指 a 与 v 的方向关系。'));
 add(S,seg(u,.45,.7),'s13rel2',text(195,331,'不看 a 的正负号','tm','正负号依赖所选正方向。'));
 add(S,seg(u,.56,.8),'s13slope',big(485,292,'v-t 斜率 = a',22,PURPLE,'速度—时间图线的斜率表示加速度。'));
 add(S,seg(u,.56,.8),'s13slope2',text(485,331,'陡缓看大小 · 倾斜看方向','tm','右上升为正，右下降为负。'));
 add(S,seg(u,.78,1),'s13go',rct(180,420,320,56,'rgba(217,119,6,.15)','到下面实验台亲手试一试','调初速度和加速度，观察 v、a 箭头与 v-t 图。',{stroke:AMBER}))});
