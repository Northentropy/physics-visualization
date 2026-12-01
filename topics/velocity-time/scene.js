/* 匀变速直线运动的速度与时间 · 分步导览。每一步开头清掉上一步残留，图形随进度 u 逐帧重建。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="${it.size||24}" font-weight="${it.weight||650}" fill="${it.color||'var(--text)'}">${esc(it.s)}</text></g>`);
registerType('rect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx||8}" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.sw||1}"/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,it.tc||'tm'):''}</g>`);
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('vec',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.max(1,Math.hypot(dx,dy)),ux=dx/len,uy=dy/len;
 const ex=it.x2-ux*11,ey=it.y2-uy*11,px=-uy,py=ux,aw=Math.min(7,Math.max(4,(it.width||3)*1.7));
 const p1=[it.x2,it.y2],p2=[ex+px*aw,ey+py*aw],p3=[ex-px*aw,ey-py*aw];
 const lx=(it.x1+it.x2)/2+(it.lx||0),ly=(it.y1+it.y2)/2+(it.ly||0)-12;
 return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${ex}" y2="${ey}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"/><polygon points="${p1.join(',')} ${p2.join(',')} ${p3.join(',')}" fill="${it.color}"/>${it.label?`<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="650" fill="${it.color}">${esc(it.label)}</text>`:''}</g>`});
registerType('car',(it,T,o,tp)=>{
 const f=it.flip?-1:1,c=it.fill||'#0284c7';
 return`<g${o}${tp}><g transform="translate(${it.x} ${it.y}) scale(${f} 1)"><rect x="-44" y="-14" width="88" height="24" rx="8" fill="${c}"/><path d="M-23 -14 L-13 -29 H16 L28 -14 Z" fill="${c}" opacity=".82"/><rect x="-9" y="-25" width="18" height="10" rx="2" fill="var(--surface)" opacity=".86"/><circle cx="-23" cy="12" r="8" fill="#334155"/><circle cx="25" cy="12" r="8" fill="#334155"/><circle cx="-23" cy="12" r="3" fill="#cbd5e1"/><circle cx="25" cy="12" r="3" fill="#cbd5e1"/></g>${it.label?T(it.x,it.y+38,it.label,'ts'):''}</g>`},{centered:true});
const BLUE='#0284c7',CYAN='#0891b2',GREEN='#059669',AMBER='#d97706',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b';
const wipe=(S,u)=>delList(S,u,Object.keys(S),0,.22);
const vec=(x1,y1,x2,y2,color,label,tip,more={})=>({type:'vec',x1,y1,x2,y2,color,label,tip,...more});
const rct=(x,y,w,h,fill,label,tip,more={})=>({type:'rect',x,y,w,h,fill,label,tip,...more});
const big=(x,y,s,size,color,tip,more={})=>({type:'bigtext',x,y,s,size,color,tip,...more});
function graphAxes(S,u,prefix,ox=105,oy=425,x2=620,y2=82){
 add(S,seg(u,0,.25),prefix+'x',vec(ox,oy,x2,oy,GRAYC,'t','横轴表示时间 t。',{width:2.2,ly:12,lx:17}));
 add(S,seg(u,0,.25),prefix+'y',vec(ox,oy,ox,y2,GRAYC,'v','纵轴表示速度 v。',{width:2.2,lx:-17}));
 add(S,seg(u,.08,.28),prefix+'o',text(ox-17,oy+17,'O','ts','坐标原点，表示 t=0、v=0。'));
}
function road(S,u,prefix,y){
 add(S,seg(u,0,.2),prefix+'r',{type:'lines',lines:[[[55,y],[625,y]],[[55,y+13],[625,y+13]]],color:GRAYC,width:2.4,x:55,y,w:570,h:13,tip:'平直路面，只表示一维直线运动。'});
}
function miniAxes(S,u,prefix,ox,oy,x2,y2){
 add(S,seg(u,0,.25),prefix+'x',vec(ox,oy,x2,oy,GRAYC,'t','横轴是时间 t。',{width:1.8,ly:10,lx:12}));
 add(S,seg(u,0,.25),prefix+'y',vec(ox,oy,ox,y2,GRAYC,'v','纵轴是速度 v。',{width:1.8,lx:-13}));
}

chapter('1 · 什么是匀变速直线运动');
step(11,'横轴表示时间 t、纵轴表示速度 v。飞机匀速飞行时，v-t 图像平行于时间轴；上节实验中小车的 v-t 图像却是倾斜直线。这条倾斜直线表示小车在做什么样的运动？',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s1t',big(340,48,'匀速运动的图像是水平线，小车的图像为什么倾斜？',19,'var(--text)','v-t 图像用图线表示速度随时间怎样变化。'));
 add(S,seg(u,.08,.28),'s1p1',rct(38,88,272,345,'rgba(2,132,199,.07)','',{rx:16,stroke:'var(--border-strong)'}));
 add(S,seg(u,.08,.28),'s1p2',rct(370,88,272,345,'rgba(217,119,6,.07)','',{rx:16,stroke:'var(--border-strong)'}));
 add(S,seg(u,.16,.36),'s1h1',text(174,122,'匀速直线运动','th','速度保持不变。'));
 add(S,seg(u,.16,.36),'s1h2',text(506,122,'实验中小车的运动','th','速度随时间变化。'));
 miniAxes(S,u,'s1a',80,365,280,178);
 miniAxes(S,u,'s1b',414,365,620,178);
 add(S,seg(u,.28,.52),'s1level',{type:'lines',lines:[[[92,255],[266,255]]],color:BLUE,width:4,x:92,y:255,w:174,h:1,tip:'水平线表示速度不随时间改变。'});
 add(S,seg(u,.3,.58),'s1tilt',{type:'lines',lines:[[[425,330],[610,176]]],color:AMBER,width:4,x:425,y:176,w:185,h:154,tip:'倾斜直线表示速度随时间均匀变化。'});
 add(S,seg(u,.45,.68),'s1plane',rct(108,192,132,42,'rgba(2,132,199,.14)','飞机匀速','飞机形状省略成文字卡片。',{stroke:BLUE,rx:12}));
 add(S,seg(u,.45,.68),'s1car',{type:'car',x:520,y:338,fill:AMBER,tip:'重物牵引下的小车。小车形状只是示意。'});
 add(S,seg(u,.64,.84),'s1mean1',text(174,410,'v 不变','tm','每个时刻的纵坐标相同。'));
 add(S,seg(u,.64,.84),'s1mean2',text(506,410,'v 均匀改变','tm','每隔相同时间，纵坐标改变相同的量。'));
 add(S,seg(u,.8,1),'s1q',text(340,488,'倾斜直线到底表示什么运动？','th','这正是本节要回答的问题。'));
});
step(12,'在这条倾斜直线上，无论 Δt 选在哪一段，对应的速度变化量 Δv 与时间间隔 Δt 之比都相同，也就是加速度保持不变。加速度不变的直线运动，叫作匀变速直线运动。',(S,u)=>{
 wipe(S,u);
 graphAxes(S,u,'s2');
 add(S,seg(u,.12,.34),'s2line',{type:'lines',lines:[[[150,350],[580,145]]],color:BLUE,width:4,x:150,y:145,w:430,h:205,tip:'倾斜直线。直线上任意一段的斜率都相同。'});
 const p1=[230,302],p2=[360,235],p3=[490,168];
 add(S,seg(u,.28,.46),'s2p1',{type:'solid',x:p1[0],y:p1[1],r:6,fill:PURPLE,tip:'第一个时刻对应的速度。'});
 add(S,seg(u,.28,.46),'s2p2',{type:'solid',x:p2[0],y:p2[1],r:6,fill:PURPLE,tip:'第二个时刻对应的速度。'});
 add(S,seg(u,.28,.46),'s2p3',{type:'solid',x:p3[0],y:p3[1],r:6,fill:PURPLE,tip:'第三个时刻对应的速度。'});
 add(S,seg(u,.42,.62),'s2dt1',{type:'lines',lines:[[[p1[0],p1[1]],[p2[0],p1[1]]]],color:BLUE,width:3,dash:true,x:p1[0],y:p1[1],w:p2[0]-p1[0],h:1,tip:'水平边表示时间间隔 Δt。'});
 add(S,seg(u,.48,.68),'s2dv1',{type:'lines',lines:[[[p2[0],p1[1]],[p2[0],p2[1]]]],color:GREEN,width:3,dash:true,x:p2[0],y:p2[1],w:1,h:p1[1]-p2[1],tip:'竖直边表示速度变化量 Δv。'});
 add(S,seg(u,.56,.76),'s2dt2',{type:'lines',lines:[[[p2[0],p2[1]],[p3[0],p2[1]]]],color:BLUE,width:3,dash:true,x:p2[0],y:p2[1],w:p3[0]-p2[0],h:1,tip:'另一段同样长的时间间隔 Δt。'});
 add(S,seg(u,.62,.82),'s2dv2',{type:'lines',lines:[[[p3[0],p2[1]],[p3[0],p3[1]]]],color:GREEN,width:3,dash:true,x:p3[0],y:p3[1],w:1,h:p2[1]-p3[1],tip:'对应的 Δv 也相同。'});
 add(S,seg(u,.66,.84),'s2lab1',text(295,322,'Δt','tm','两段水平边相等。'));
 add(S,seg(u,.7,.86),'s2lab2',text(386,267,'Δv','tm','两段竖直边相等。'));
 add(S,seg(u,.78,1),'s2eq',rct(190,458,300,48,'rgba(5,150,105,.14)','Δv / Δt = a = 恒定','加速度保持不变。',{stroke:GREEN,rx:12}));
});
step(12,'沿着一条直线，且加速度不变的运动，叫作匀变速直线运动。若速度随时间均匀增加，叫匀加速直线运动；若速度随时间均匀减小，叫匀减速直线运动。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'s3defbox',rct(95,42,490,58,'rgba(124,58,237,.12)','匀变速直线运动 = 沿直线 + 加速度不变','这是本节的核心定义。',{stroke:PURPLE,rx:15}));
 add(S,seg(u,.16,.36),'s3h1',text(190,135,'匀加速：速度均匀增加','th','每隔相等时间，速度增加相同的量。'));
 add(S,seg(u,.16,.36),'s3h2',text(490,135,'匀减速：速度均匀减小','th','每隔相等时间，速度减小相同的量。'));
 road(S,u,'s3up',190);road(S,u,'s3down',350);
 const xu=95+250*seg(u,.25,.78),xd=575-250*seg(u,.25,.78);
 add(S,seg(u,.25,.4),'s3carup',{type:'car',x:xu,y:184,fill:BLUE,tip:'速度越来越大，箭头越来越长。'});
 add(S,seg(u,.25,.4),'s3cardown',{type:'car',x:xd,y:344,fill:PURPLE,tip:'速度越来越小，箭头越来越短。'});
 add(S,seg(u,.35,.55),'s3v1',vec(xu-38,154,xu+52+40*seg(u,.35,.8),154,BLUE,'v','速度逐渐增大。',{width:4}));
 add(S,seg(u,.35,.55),'s3v2',vec(xd+38,314,xd-52-40*seg(u,.35,.8),314,PURPLE,'v','速度逐渐减小。',{width:4}));
 const pts=[[125,244],[210,244],[320,244],[455,244]];
 pts.forEach((p,i)=>add(S,seg(u,.48+i*.06,.62+i*.06),'s3tick'+i,{type:'solid',x:p[0],y:p[1],r:4,fill:BLUE,tip:'每隔相等时间记下一次位置。间距越来越大，表示速度在增加。'}));
 const pts2=[[555,404],[470,404],[398,404],[339,404]];
 pts2.forEach((p,i)=>add(S,seg(u,.48+i*.06,.62+i*.06),'s3tickd'+i,{type:'solid',x:p[0],y:p[1],r:4,fill:PURPLE,tip:'每隔相等时间记下一次位置。间距越来越小，表示速度在减小。'}));
 add(S,seg(u,.72,.9),'s3note',text(340,472,'点距变化只作直观演示；判断是否匀变速，最终看加速度是否恒定','tm','均匀变化的意思是：相等时间内速度变化量相同。'));
});
step(12,'匀变速直线运动的 v-t 图像是一条倾斜直线。t=0 时的纵坐标是初速度 v₀；图线的斜率 Δv/Δt 就是加速度 a。图线不过原点，说明开始计时的一瞬间物体已经具有速度。',(S,u)=>{
 wipe(S,u);
 graphAxes(S,u,'s4');
 add(S,seg(u,.12,.35),'s4line',{type:'lines',lines:[[[105,310],[575,150]]],color:BLUE,width:4,x:105,y:150,w:470,h:160,tip:'一条倾斜直线：加速度恒定。'});
 add(S,seg(u,.28,.48),'s4p0',{type:'solid',x:105,y:310,r:7,fill:AMBER,tip:'t=0 时的速度，叫初速度 v₀。'});
 add(S,seg(u,.36,.56),'s4v0l',text(82,300,'v₀','th','纵轴截距是初速度 v₀。'));
 const A=[275,252],B=[500,175];
 add(S,seg(u,.44,.62),'s4pa',{type:'solid',x:A[0],y:A[1],r:5,fill:PURPLE,tip:'图线上的一点。'});
 add(S,seg(u,.44,.62),'s4pb',{type:'solid',x:B[0],y:B[1],r:5,fill:PURPLE,tip:'图线上稍晚的一点。'});
 add(S,seg(u,.56,.74),'s4dt',{type:'lines',lines:[[[A[0],A[1]],[B[0],A[1]]]],color:BLUE,width:3,dash:true,x:A[0],y:A[1],w:B[0]-A[0],h:1,tip:'水平边是时间间隔 Δt。'});
 add(S,seg(u,.64,.82),'s4dv',{type:'lines',lines:[[[B[0],A[1]],[B[0],B[1]]]],color:GREEN,width:3,dash:true,x:B[0],y:B[1],w:1,h:A[1]-B[1],tip:'竖直边是速度变化量 Δv。'});
 add(S,seg(u,.68,.86),'s4dtl',text(385,272,'Δt','tm','时间间隔。'));
 add(S,seg(u,.72,.88),'s4dvl',text(527,214,'Δv','tm','速度变化量。'));
 add(S,seg(u,.82,1),'s4slope',rct(188,455,304,50,'rgba(217,119,6,.14)','斜率 = Δv / Δt = a','v-t 图线斜率表示加速度。',{stroke:AMBER,rx:12}));
});

chapter('2 · 速度与时间的关系');
step(12,'把运动开始时刻取作 0 时刻，则从 0 到 t 的时间间隔 Δt=t；速度变化量 Δv=v−v₀。代入加速度定义 a=Δv/Δt，就得到匀变速直线运动的速度与时间关系式：v=v₀+at。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'s5t',big(340,48,'从加速度定义推出公式',22,'var(--text)','公式推导只适用于加速度不变的匀变速直线运动。'));
 add(S,seg(u,.12,.34),'s5c1',rct(75,110,240,76,'rgba(2,132,199,.1)','',{rx:14,stroke:BLUE}));
 add(S,seg(u,.18,.4),'s5c1t',big(195,137,'Δt = t',24,BLUE,'从 0 时刻到 t 时刻，时间间隔就是 t。'));
 add(S,seg(u,.22,.44),'s5c1s',text(195,166,'时间间隔','ts','把开始计时的一刻记作 0。'));
 add(S,seg(u,.12,.34),'s5c2',rct(365,110,240,76,'rgba(5,150,105,.1)','',{rx:14,stroke:GREEN}));
 add(S,seg(u,.18,.4),'s5c2t',big(485,137,'Δv = v − v₀',22,GREEN,'末速度减初速度，是速度变化量。'));
 add(S,seg(u,.22,.44),'s5c2s',text(485,166,'速度变化量','ts','v₀ 叫初速度，v 是 t 时刻的速度。'));
 add(S,seg(u,.34,.54),'s5def',rct(205,226,270,64,'var(--surface1)','a = Δv / Δt','加速度的定义。',{rx:14,stroke:'var(--border-emph)'}));
 add(S,seg(u,.48,.66),'s5arr1',vec(195,188,286,226,BLUE,'','把时间关系代入定义。',{width:2.4}));
 add(S,seg(u,.48,.66),'s5arr2',vec(485,188,394,226,GREEN,'','把速度变化量代入定义。',{width:2.4}));
 add(S,seg(u,.62,.82),'s5finalbox',rct(155,336,370,86,'rgba(217,119,6,.14)','',{rx:18,stroke:AMBER,sw:1.5}));
 add(S,seg(u,.68,.9),'s5final',big(340,378,'v = v₀ + at',34,'var(--text)','匀变速直线运动的速度与时间关系式。'));
 add(S,seg(u,.86,1),'s5cond',text(340,466,'适用条件：沿直线运动，且加速度 a 保持不变','th','加速度变化时不能直接把 a 当常数使用。'));
});
step(12,'v=v₀+at 是矢量式。直线运动中先选定正方向：与正方向相同的 v₀、v、a 取正号，相反取负号；at 是 t 时间内速度的变化量，加上 v₀ 才是 t 时刻的速度。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.24),'s6t',big(340,46,'先选正方向，再谈正负号',21,'var(--text)','正负号不是额外规则，而是矢量在一维直线上的表示方法。'));
 add(S,seg(u,.1,.3),'s6axis',vec(88,104,612,104,GRAYC,'正方向','这里取向右为正方向。',{width:2.4,ly:-8}));
 add(S,seg(u,.22,.42),'s6plus',rct(78,134,240,70,'rgba(5,150,105,.11)','与正方向相同 → 取正号','例如 v₀=+10 m/s。',{stroke:GREEN,rx:13}));
 add(S,seg(u,.3,.5),'s6minus',rct(362,134,240,70,'rgba(220,38,38,.1)','与正方向相反 → 取负号','例如刹车时 a=−6 m/s²。',{stroke:RED,rx:13}));
 add(S,seg(u,.46,.62),'s6demo',text(340,250,'示意：设 v₀ 与 at 都沿正方向','tm','下面用有向线段表示矢量相加；这只是一种正号情形。'));
 add(S,seg(u,.54,.72),'s6v0',vec(140,322,330,322,BLUE,'v₀','初速度。蓝色有向线段表示 v₀。',{width:6,ly:-10}));
 add(S,seg(u,.64,.82),'s6at',vec(330,322,492,322,GREEN,'at','t 时间内的速度变化量。绿色有向线段表示 at。',{width:6,ly:-10}));
 add(S,seg(u,.76,.92),'s6v',vec(140,378,492,378,CYAN,'v = v₀ + at','末速度等于初速度加上速度变化量。',{width:5}));
 add(S,seg(u,.88,1),'s6rule',text(340,466,'at 只是“变化量” · v₀ + at 才是“t 时刻的速度”','th','若 at 为负，它的有向线段应画向反方向。'));
});
step(13,'公式和图像说的是同一件事：横坐标 t 对应公式里的时间，纵坐标 v 对应算出的速度；从 v₀ 出发的竖直有向线段表示 at。图像上的一个点，就是公式算出的一组 (t,v)。',(S,u)=>{
 wipe(S,u);
 graphAxes(S,u,'s7');
 add(S,seg(u,.1,.3),'s7line',{type:'lines',lines:[[[105,335],[580,155]]],color:BLUE,width:4,x:105,y:155,w:475,h:180,tip:'匀变速直线运动的 v-t 图线。'});
 const tfrac=.62,tx=105+(580-105)*tfrac,y0=335,yv=335+(155-335)*tfrac;
 add(S,seg(u,.25,.43),'s7p0',{type:'solid',x:105,y:y0,r:6,fill:AMBER,tip:'t=0 时，纵坐标是 v₀。'});
 add(S,seg(u,.36,.54),'s7pt',{type:'solid',x:tx,y:yv,r:7,fill:GREEN,tip:'这个点的横坐标是 t，纵坐标是 v。'});
 add(S,seg(u,.42,.6),'s7time',{type:'lines',lines:[[[105,425],[tx,425]]],color:GRAYC,width:3,dash:true,x:105,y:425,w:tx-105,h:1,tip:'横轴上的长度表示时间 t。'});
 add(S,seg(u,.5,.68),'s7base',{type:'lines',lines:[[[105,y0],[tx,y0]]],color:AMBER,width:3,dash:true,x:105,y:y0,w:tx-105,h:1,tip:'水平虚线表示初速度 v₀ 保持不变的部分。'});
 add(S,seg(u,.6,.78),'s7change',{type:'lines',lines:[[[tx,y0],[tx,yv]]],color:GREEN,width:4,dash:true,x:tx,y:yv,w:1,h:y0-yv,tip:'竖直虚线表示 at，也就是 t 时间内的速度变化量。'});
 add(S,seg(u,.58,.76),'s7tl',text((105+tx)/2,448,'t','tm','时间。'));
 add(S,seg(u,.66,.82),'s7v0l',text((105+tx)/2,y0+20,'v₀','tm','初速度。'));
 add(S,seg(u,.72,.88),'s7atl',text(tx+24,(y0+yv)/2,'at','tm','速度变化量。'));
 add(S,seg(u,.78,.92),'s7coord',rct(382,88,220,52,'rgba(5,150,105,.12)','图点 (t , v)','图像上一点对应公式的一组值。',{stroke:GREEN,rx:12}));
 add(S,seg(u,.88,1),'s7eq',rct(188,462,304,46,'rgba(2,132,199,.12)','v = v₀ + at','截距 v₀，斜率 a。',{stroke:BLUE,rx:12}));
});

chapter('3 · 教材例题');
step(12,'教材例题：汽车原来以 36 km/h 匀速行驶，换算为 10 m/s；随后以 0.6 m/s² 加速 10 s。代入 v=v₀+at，得 v=10+0.6×10=16 m/s。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.24),'s8t',big(340,47,'例题第（1）问：10 s 末的速度',21,'var(--text)','先统一单位，再代入公式。'));
 road(S,u,'s8',205);
 const cx=150+250*seg(u,.18,.7);
 add(S,seg(u,.14,.34),'s8car',{type:'car',x:cx,y:198,fill:BLUE,tip:'汽车先做匀加速直线运动。'});
 add(S,seg(u,.24,.44),'s8v0arr',vec(cx-45,163,cx+55,163,BLUE,'v₀ = 10 m/s','初速度 36 km/h，换算为 10 m/s。',{width:4}));
 add(S,seg(u,.34,.5),'s8conv',rct(173,92,334,48,'rgba(2,132,199,.12)','36 km/h = 10 m/s','36÷3.6=10，先换算成国际单位。',{stroke:BLUE,rx:12}));
 add(S,seg(u,.48,.66),'s8calc',big(340,286,'v = v₀ + at = 10 + 0.6 × 10',24,'var(--text)','单位分别是 m/s、m/s²、s，乘积 at 的单位是 m/s。'));
 add(S,seg(u,.62,.78),'s8barlab',text(150,347,'v₀','tm','蓝色段表示初速度 10 m/s。'));
 add(S,seg(u,.66,.82),'s8b0',rct(170,330,150,24,BLUE,'','v₀=10 m/s，长度按速度大小示意。',{stroke:'none',rx:4}));
 add(S,seg(u,.72,.88),'s8ba',rct(320,330,90,24,GREEN,'','at=0.6×10=6 m/s，长度按速度变化量示意。',{stroke:'none',rx:4}));
 add(S,seg(u,.78,.92),'s8bl',text(242,374,'10 m/s + 6 m/s','tm','初速度加 10 s 内的速度变化量。'));
 add(S,seg(u,.86,1),'s8ans',rct(205,424,270,58,'rgba(5,150,105,.14)','v = 16 m/s','汽车在第 10 s 末的速度为 16 m/s。',{stroke:GREEN,rx:14}));
});
step(12,'刹车时仍做匀变速直线运动，但加速度方向与运动方向相反。以运动方向为正方向，v₀=16 m/s，v=0，a=−6 m/s²，由 0=16−6t 得 t≈2.67 s。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.24),'s9t',big(340,47,'例题第（2）问：刹车到停下用了多久',20,'var(--text)','教材强调：先建立一维坐标系，再处理正负号。'));
 add(S,seg(u,.1,.3),'s9axis',vec(82,238,620,238,GRAYC,'x','以汽车运动方向为正方向。',{width:2.2,ly:11}));
 add(S,seg(u,.16,.34),'s9o',text(110,260,'O','ts','坐标原点。'));
 road(S,u,'s9',286);
 add(S,seg(u,.2,.38),'s9car',{type:'car',x:330,y:279,fill:PURPLE,tip:'刹车过程中汽车仍向右运动，速度逐渐减小到 0。'});
 add(S,seg(u,.3,.48),'s9v',vec(285,172,475,172,BLUE,'v₀ = +16 m/s','刹车初速度沿正方向，取正号。',{width:5}));
 add(S,seg(u,.42,.6),'s9a',vec(390,124,225,124,AMBER,'a = −6 m/s²','加速度方向与正方向相反，取负号。',{width:5}));
 add(S,seg(u,.56,.72),'s9sign',rct(178,332,324,48,'rgba(220,38,38,.1)','同向取正 · 反向取负','负号表示加速度方向与汽车运动方向相反。',{stroke:RED,rx:12}));
 add(S,seg(u,.68,.84),'s9calc',big(340,419,'0 = 16 + (−6)t',25,'var(--text)','末速度 v=0，代入 v=v₀+at。'));
 add(S,seg(u,.82,1),'s9ans',rct(205,463,270,48,'rgba(5,150,105,.14)','t ≈ 2.67 s','t=(0−16)/(−6)=2.67 s。',{stroke:GREEN,rx:12}));
});
step(13,'把例题画成 v-t 图像：前 10 s 速度从 10 m/s 均匀升到 16 m/s，图线斜率是 0.6 m/s²；刹车后斜率变为 −6 m/s²，再用约 2.67 s 降到 0。两段都是直线。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'s10t',big(340,45,'例题的完整 v-t 图像',21,'var(--text)','两段分别对应加速和刹车两个匀变速过程。'));
 const gx=t=>90+t*38,gy=v=>430-v*18;
 add(S,seg(u,.08,.24),'s10x',vec(90,430,630,430,GRAYC,'','横轴是时间，单位秒。',{width:2.1}));
 add(S,seg(u,.08,.24),'s10y',vec(90,430,90,72,GRAYC,'','纵轴是速度，单位米每秒。',{width:2.1}));
 add(S,seg(u,.14,.28),'s10xlab',text(612,452,'t/s','ts','横轴是时间，单位秒。'));
 add(S,seg(u,.14,.28),'s10ylab',text(54,92,'v/(m·s⁻¹)','ts','纵轴是速度，单位米每秒。'));
 for(const vv of [0,10,16])add(S,seg(u,.16,.3),'s10tick'+vv,text(66,gy(vv),String(vv),'ts','速度刻度。'));
 for(const tt of [0,10])add(S,seg(u,.16,.3),'s10tt'+tt,text(gx(tt),452,String(tt),'ts','时间刻度。'));
 add(S,seg(u,.25,.48),'s10l1',{type:'lines',lines:[[[gx(0),gy(10)],[gx(10),gy(16)]]],color:BLUE,width:4,x:gx(0),y:gy(16),w:gx(10)-gx(0),h:gy(10)-gy(16),tip:'前 10 s：速度从 10 m/s 均匀增加到 16 m/s。'});
 add(S,seg(u,.48,.72),'s10l2',{type:'lines',lines:[[[gx(10),gy(16)],[gx(12.67),gy(0)]]],color:RED,width:4,x:gx(10),y:gy(0),w:gx(12.67)-gx(10),h:gy(16)-gy(0),tip:'刹车过程：速度从 16 m/s 均匀减小到 0。'});
 add(S,seg(u,.36,.54),'s10p0',{type:'solid',x:gx(0),y:gy(10),r:6,fill:BLUE,tip:'t=0，v=10 m/s。'});
 add(S,seg(u,.52,.68),'s10p1',{type:'solid',x:gx(10),y:gy(16),r:7,fill:PURPLE,tip:'t=10 s，v=16 m/s。'});
 add(S,seg(u,.68,.82),'s10p2',{type:'solid',x:gx(12.67),y:gy(0),r:7,fill:RED,tip:'t≈12.67 s，v=0。'});
 add(S,seg(u,.58,.76),'s10lab1',text(255,166,'斜率 0.6 m/s²','tm','第一段较平缓，速度每秒增加 0.6 m/s。'));
 add(S,seg(u,.72,.88),'s10lab2',text(582,126,'斜率 −6 m/s²','tm','第二段陡且向右下，加速度沿负方向。'));
 add(S,seg(u,.78,.9),'s10dash',{type:'lines',lines:[[[gx(10),gy(16)],[gx(10),430]]],color:GRAYC,width:1.8,dash:true,x:gx(10),y:gy(16),w:1,h:430-gy(16),tip:'虚线标出第 10 s 末。'});
 add(S,seg(u,.86,1),'s10sum',text(340,500,'两段的加速度不同，所以要分段使用 v=v₀+at','th','一个公式适用于“加速度恒定的一段过程”。'));
});

chapter('4 · 正负号与回顾');
step(12,'斜率的正负表示加速度相对正方向的方向，不直接等于加速或减速。若 v 与 a 同号，速率增大；异号，速率减小。图线穿过时间轴时，速度方向发生改变。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'s11t',big(340,42,'正负号只说明方向 · 加速减速看 v 与 a 的关系',18,'var(--text)','这里仍取向右为正方向。'));
 add(S,seg(u,.08,.24),'s11pos',vec(70,72,150,72,GRAYC,'正方向','向右为正方向。',{width:2.2,ly:-8}));
 const rows=[
  [55,102,'v>0 · a>0','同号：速率增大',1,1,GREEN],
  [355,102,'v>0 · a<0','异号：速率减小',1,-1,RED],
  [55,207,'v<0 · a<0','同号：速率增大',-1,-1,GREEN],
  [355,207,'v<0 · a>0','异号：速率减小',-1,1,RED]];
 rows.forEach((r,i)=>{const[x,y,sg,res,vd,ad,c]=r,cx=x+135;
  add(S,seg(u,.16+i*.06,.34+i*.06),'s11c'+i,rct(x,y,270,88,'rgba(100,116,139,.07)','',sg+'。'+res,{rx:13,stroke:'var(--border-strong)'}));
  add(S,seg(u,.22+i*.06,.4+i*.06),'s11sg'+i,text(cx,y+24,sg,'tm','v 和 a 的代数符号。'));
  add(S,seg(u,.3+i*.06,.48+i*.06),'s11va'+i,big(cx-58,y+53,vd>0?'v →':'v ←',20,BLUE,vd>0?'速度向右。':'速度向左。'));
  add(S,seg(u,.36+i*.06,.54+i*.06),'s11aa'+i,big(cx+58,y+53,ad>0?'a →':'a ←',20,AMBER,ad>0?'加速度向右。':'加速度向左。'));
  add(S,seg(u,.46+i*.06,.62+i*.06),'s11rs'+i,big(cx,y+76,res,13,c,res==='同号：速率增大'?'速率变大。':'速率变小。'));
 });
 add(S,seg(u,.52,.68),'s11gx',vec(105,430,620,430,GRAYC,'t','下方小图的横轴是时间。',{width:1.9,ly:10,lx:12}));
 add(S,seg(u,.52,.68),'s11gy',vec(125,475,125,332,GRAYC,'v','下方小图的纵轴是速度。',{width:1.9,lx:-13}));
 add(S,seg(u,.64,.82),'s11cross',{type:'lines',lines:[[[155,372],[525,468]]],color:PURPLE,width:3.5,x:155,y:372,w:370,h:96,tip:'速度从正变负时，图线穿过时间轴，运动方向改变。'});
 add(S,seg(u,.76,.9),'s11zero',{type:'solid',x:402,y:430,r:6,fill:RED,tip:'v=0 的时刻。'});
 add(S,seg(u,.84,1),'s11zl',text(500,404,'穿过 v=0：方向反向','tm','穿过前后 v 的正负号改变。'));
});
step(12,'如果 v-t 图像是曲线，就不能做到任意相等时间间隔内的速度变化量都相同，因此加速度不是恒定的，不是匀变速直线运动。只有加速度恒定，v-t 图线才是一条直线，才能用 v=v₀+at。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'s12t',big(340,43,'曲线还是直线？看加速度是否恒定',20,'var(--text)','这是教材“思考与讨论”的关键判断。'));
 add(S,seg(u,.1,.28),'s12p1',rct(38,78,274,360,'rgba(220,38,38,.07)','',{rx:16,stroke:'var(--border-strong)'}));
 add(S,seg(u,.1,.28),'s12p2',rct(368,78,274,360,'rgba(5,150,105,.07)','',{rx:16,stroke:'var(--border-strong)'}));
 add(S,seg(u,.18,.34),'s12h1',text(175,108,'加速度在变化','th','曲线：斜率不是定值。'));
 add(S,seg(u,.18,.34),'s12h2',text(505,108,'加速度恒定','th','直线：斜率处处相同。'));
 miniAxes(S,u,'s12a',76,382,292,146);
 miniAxes(S,u,'s12b',406,382,622,146);
 add(S,seg(u,.3,.5),'s12curve',{type:'lines',lines:[[[88,350],[126,330],[164,298],[202,250],[240,184],[280,146]]],color:RED,width:3.6,x:88,y:146,w:192,h:204,tip:'曲线越来越陡，表示加速度在增大；这里只是变化趋势示意。'});
 const cv=[[126,330],[164,298],[202,250]];
 cv.forEach((p,i)=>{const len=[32,48,66][i];
  add(S,seg(u,.48+i*.06,.62+i*.06),'s12dv'+i,{type:'lines',lines:[[[p[0],p[1]],[p[0]+38,p[1]]],[[p[0]+38,p[1]],[p[0]+38,p[1]-len]]],color:GREEN,width:2.8,dash:true,x:p[0],y:p[1]-len,w:38,h:len,tip:'水平边是相等的 Δt，竖直边是越来越大的 Δv；这已说明不可能让任意相等 Δt 内的 Δv 都相同。'});
 });
 add(S,seg(u,.44,.6),'s12eqt1',text(145,404,'相等 Δt','tm','两段水平间隔相等。'));
 add(S,seg(u,.56,.76),'s12bad',text(175,428,'任意相等 Δt 内 Δv 不能都相同','tm','加速度不是定值。'));
 add(S,seg(u,.3,.5),'s12straight',{type:'lines',lines:[[[420,350],[610,170]]],color:GREEN,width:3.8,x:420,y:170,w:190,h:180,tip:'直线的斜率处处相同，表示加速度恒定。'});
 add(S,seg(u,.48,.66),'s12trid',{type:'lines',lines:[[[455,330],[515,330],[515,295]],[[535,278],[595,278],[595,243]]],color:BLUE,width:2.5,dash:true,x:455,y:243,w:140,h:87,tip:'两个相等的时间间隔对应相同的速度变化量。'});
 add(S,seg(u,.6,.78),'s12good',text(505,428,'Δv / Δt 恒定 → 匀变速','tm','可以用 v=v₀+at。'));
 add(S,seg(u,.82,1),'s12rule',rct(168,464,344,44,'rgba(124,58,237,.12)','公式只适用于加速度恒定的一段','若加速度改变，必须分段或另找规律。',{stroke:PURPLE,rx:12}));
});
step(14,'回顾：匀变速直线运动沿直线且加速度恒定，v-t 图像是一条倾斜直线；先选正方向，再用矢量式 v=v₀+at 计算。图像的截距是 v₀，斜率是 a，点和公式一一对应。下面亲手调一调。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.24),'s13t',big(340,48,'速度与时间：抓住一条直线和一个公式',21,'var(--text)','直线的截距和斜率都有明确物理意义。'));
 add(S,seg(u,.12,.32),'s13c1',rct(55,96,270,112,'rgba(2,132,199,.09)','',{rx:15,stroke:BLUE}));
 add(S,seg(u,.2,.42),'s13h1',big(190,128,'v-t 图像',23,BLUE,'匀变速直线运动的 v-t 图像是一条倾斜直线。'));
 add(S,seg(u,.24,.46),'s13s1',text(190,169,'截距 v₀ · 斜率 a','tm','图线不过原点表示有初速度。'));
 add(S,seg(u,.12,.32),'s13c2',rct(355,96,270,112,'rgba(217,119,6,.09)','',{rx:15,stroke:AMBER}));
 add(S,seg(u,.2,.42),'s13h2',big(490,128,'v = v₀ + at',25,AMBER,'速度与时间的关系式。'));
 add(S,seg(u,.24,.46),'s13s2',text(490,169,'矢量式 · 先选正方向','tm','正负号表示方向。'));
 add(S,seg(u,.34,.54),'s13c3',rct(55,242,270,112,'rgba(5,150,105,.09)','',{rx:15,stroke:GREEN}));
 add(S,seg(u,.42,.62),'s13h3',big(190,273,'at 是变化量',21,GREEN,'at 表示 t 时间内速度改变了多少。'));
 add(S,seg(u,.46,.66),'s13s3',text(190,315,'v₀ + at 才是 t 时刻速度','tm','图像上的纵坐标与公式结果对应。'));
 add(S,seg(u,.34,.54),'s13c4',rct(355,242,270,112,'rgba(124,58,237,.09)','',{rx:15,stroke:PURPLE}));
 add(S,seg(u,.42,.62),'s13h4',big(490,273,'加速减速看 v 与 a',18,PURPLE,'同号时速率增大，异号时速率减小。'));
 add(S,seg(u,.46,.66),'s13s4',text(490,315,'不能只看 a 的正负号','tm','v=0 附近方向可能改变。'));
 add(S,seg(u,.68,.88),'s13go',rct(160,410,360,58,'rgba(217,119,6,.15)','到下面实验台调 v₀ 和 a','把公式、图像上的点和小车运动对应起来。',{stroke:AMBER,rx:15}));
 add(S,seg(u,.86,1),'s13hint',text(340,501,'拖动时间滑杆，观察 v = v₀ + at 如何在图线上移动','ts','实验台中的运动是理想匀变速直线运动。'));
});
