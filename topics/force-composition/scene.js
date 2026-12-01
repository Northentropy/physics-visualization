/* 力的合成与分解 · 分步导览。每步开头统一清除上一步残留，再按进度重建当前画面。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+(it.labeldy??(it.r+16)),it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('poly',(it,T,o,tp)=>`<g${o}${tp}><polygon points="${it.points.map(p=>p.join(',')).join(' ')}" fill="${it.fill||'none'}" stroke="${it.color||'var(--border-emph)'}" stroke-width="${it.width||2}" stroke-linejoin="round"${it.dash?' stroke-dasharray="6 5"':''}/>${it.label?T(it.lx||it.points[0][0],it.ly||it.points[0][1],it.label,'ts'):''}</g>`);
registerType('vec',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,ah=it.head||12,aw=it.aw||6;
 const bx=it.x2-ux*ah,by=it.y2-uy*ah,px=-uy,py=ux;
 const pts=`${it.x2},${it.y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}`;
 const lx=(it.x1+it.x2)/2+(it.lx||0),ly=(it.y1+it.y2)/2+(it.ly||0);
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 6"':''}/><polygon points="${pts}" fill="${it.color}"/>${it.label?T(lx,ly,it.label,it.lc||'tm'):''}</g>`;
});
const FC_BLUE='#0284c7',FC_ORANGE='#d97706',FC_GREEN='#059669',FC_PURPLE='#7c3aed',FC_RED='#dc2626',FC_GRAY='#64748b',FC_TEAL='#0f766e';
const wipe=(S,u)=>delList(S,u,Object.keys(S),0,.18);
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const pol2=(x,y,len,deg)=>[x+len*Math.cos(deg*Math.PI/180),y-len*Math.sin(deg*Math.PI/180)];
const arcPts=(x,y,r,a1,a2,n=12)=>{const out=[];for(let i=0;i<=n;i++){const a=a1+(a2-a1)*i/n;out.push(pol2(x,y,r,a))}return out};
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
function addVec(S,op,id,x1,y1,x2,y2,color,label,opt={}){
 add(S,op,id,{type:'vec',x1,y1,x2,y2,color,label,width:opt.width||5,lx:opt.lx||0,ly:opt.ly||0,lc:opt.lc,head:opt.head,aw:opt.aw,dash:opt.dash,tip:opt.tip});
}
function construction(S,op,prefix,o,v1,v2,color){
 const p1=vadd(o,v1),p2=vadd(o,v2),r=vadd(p1,v2);
 add(S,op,prefix+'fill',{type:'poly',points:[o,p1,r,p2],fill:rgba(color,.10),color:'none',width:0,tip:'浅色区域是补出的平行四边形；两条邻边必须与原来的两个力对应。'});
 add(S,op,prefix+'dash',{type:'lines',lines:[[p1,r],[p2,r]],color:FC_GRAY,width:2,dash:true,x:0,y:0,w:1,h:1,tip:'只虚线补出另外两条边，不覆盖原来的两个力箭头。'});
 return r;
}
function bucket(S,op,prefix,cx,cy,tipText){
 add(S,op,prefix,{type:'poly',points:[[cx-42,cy-38],[cx+42,cy-38],[cx+32,cy+38],[cx-32,cy+38]],fill:'rgba(2,132,199,.18)',color:FC_BLUE,width:2.5,tip:tipText});
 add(S,op,prefix+'water',{type:'lines',lines:[[[cx-30,cy-4],[cx+30,cy-4]]],color:FC_BLUE,width:3,x:cx-30,y:cy-4,w:60,h:1,tip:'桶里的水。'});
 add(S,op,prefix+'ring',{type:'solid',x:cx,y:cy-48,r:6,fill:FC_GRAY,tip:'绳子和水桶连接的小环。'});
}
function smallScale(S,op,id,x,y,tipText){
 add(S,op,id,box(x,y,58,30,'frame','测力计',tipText));
}

chapter('1 · 合力与分力');
step(12,'蓝色和橙色箭头表示拉力。两个小孩用 F1、F2 共同提水，和一个大人单独用 F 提水，都能让水桶保持静止：不同的力，产生了相同的效果。',(S,u)=>{
 add(S,seg(u,0,.22),'s1title',text(340,56,'同一个效果，可以由不同的力产生','th','先比较“效果”，再定义合力与分力。'));
 add(S,seg(u,.08,.3),'s1split',{type:'lines',lines:[[[340,100],[340,470]]],color:'var(--border-emph)',width:1.4,dash:true,x:340,y:100,w:1,h:370,tip:'左右两种情况分开比较。'});
 add(S,seg(u,.1,.3),'s1floor',{type:'lines',lines:[[[60,410],[300,410]],[[380,410],[620,410]]],color:FC_GRAY,width:4,x:60,y:410,w:560,h:2,tip:'地面。水桶在两种情况下都保持静止。'});
 bucket(S,seg(u,.16,.42),'s1bl',170,340,'左边的水桶由两根绳共同向上提。');
 bucket(S,seg(u,.16,.42),'s1br',510,340,'右边的水桶由一根绳单独向上提。');
 addVec(S,seg(u,.25,.55),'s1f1',170,292,125,202,FC_BLUE,'F1',{lx:-20,ly:8,tip:'蓝色箭头表示一个小孩对水桶的拉力。'});
 addVec(S,seg(u,.25,.55),'s1f2',170,292,215,202,FC_ORANGE,'F2',{lx:20,ly:8,tip:'橙色箭头表示另一个小孩对水桶的拉力。'});
 addVec(S,seg(u,.42,.72),'s1f',510,292,510,112,FC_GREEN,'F',{lx:28,tip:'绿色箭头表示一个大人单独施加的拉力。'});
 add(S,seg(u,.5,.78),'s1lt',text(170,455,'两个力共同作用','tm','F1 和 F2 同时拉水桶。'));
 add(S,seg(u,.58,.84),'s1rt',text(510,455,'一个力单独作用','tm','只用 F 拉水桶。'));
 add(S,seg(u,.74,1),'s1same',text(340,503,'效果相同：水桶都保持静止','th','“效果相同”是等效替代的依据。'));
});
step(12,'如果一个力单独作用的效果跟几个力共同作用的效果相同，这个力就是那几个力的合力，那几个力就是这个力的分力。合力与分力是等效替代关系，受力分析时不能重复计入。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.22),'s2title',text(340,56,'合力与分力：看效果是否相同','th','合力和分力不是多出来的力，而是等效替代关系。'));
 add(S,seg(u,.1,.3),'s2leftlab',text(170,106,'实际共同作用','tm','两个分力同时作用在物体上。'));
 add(S,seg(u,.1,.3),'s2rightlab',text(510,106,'用来等效替代','tm','一个合力单独作用，效果相同。'));
 add(S,seg(u,.16,.34),'s2ring1',{type:'solid',x:170,y:300,r:18,fill:'rgba(2,132,199,.28)',inlabel:'物',tip:'受力物体。'});
 addVec(S,seg(u,.22,.5),'s2a',170,300,125,210,FC_BLUE,'F1',{lx:-22,tip:'分力 F1。'});
 addVec(S,seg(u,.22,.5),'s2b',170,300,215,210,FC_ORANGE,'F2',{lx:22,tip:'分力 F2。'});
 add(S,seg(u,.32,.58),'s2mid',arrow(310,258,370,258,[330,246],[350,246],'用效果相同的一个力替代几个力。'));
 add(S,seg(u,.42,.66),'s2ring2',{type:'solid',x:510,y:300,r:18,fill:'rgba(5,150,105,.25)',inlabel:'物',tip:'同一个受力物体。'});
 addVec(S,seg(u,.48,.76),'s2f',510,300,510,120,FC_GREEN,'F 合力',{lx:48,tip:'合力 F 单独作用时，效果与 F1、F2 共同作用相同。'});
 add(S,seg(u,.62,.9),'s2eq',text(340,405,'F 是 F1、F2 的合力；F1、F2 是 F 的分力','th','名称取决于从哪个方向看等效替代。'));
 add(S,seg(u,.78,1),'s2warn',text(340,488,'合力与分力不能同时算进受力分析','th','它们不是同时存在的几组实际作用力。'));
});
step(11,'求几个力的合力叫作力的合成；求一个力的分力叫作力的分解。先判断这些力是否共点：作用在同一点，或作用线相交于一点的力，才叫共点力。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.22),'s3title',text(340,56,'力的合成与力的分解','th','两个过程方向相反，依据都是等效替代。'));
 add(S,seg(u,.12,.34),'s3b1',box(54,190,150,82,'frame','几个力','几个力共同作用。'));
 add(S,seg(u,.24,.5),'s3arr1',arrow(214,231,304,231,[245,218],[275,218],'求几个力的合力。'));
 add(S,seg(u,.32,.58),'s3b2',box(315,190,150,82,'frame','一个合力','与那几个力效果相同的一个力。'));
 add(S,seg(u,.5,.76),'s3arr2',arrow(475,231,565,231,[505,244],[540,244],'求一个力的分力。'));
 add(S,seg(u,.58,.82),'s3b3',box(520,300,120,68,'frame','几个分力','一个力的分力。'));
 add(S,seg(u,.36,.58),'s3comp',text(258,190,'合成','th','求几个力的合力。'));
 add(S,seg(u,.64,.86),'s3reso',text(520,270,'分解','th','求一个力的分力。'));
 add(S,seg(u,.42,.64),'s3o',{type:'solid',x:150,y:405,r:9,fill:FC_GRAY,tip:'点 O 是几个力的共同作用点。'});
 addVec(S,seg(u,.5,.78),'s3f1',150,405,92,350,FC_BLUE,'F1',{width:3.5,lx:-16,ly:2,tip:'作用线经过同一点 O。'});
 addVec(S,seg(u,.5,.78),'s3f2',150,405,208,350,FC_ORANGE,'F2',{width:3.5,lx:16,ly:2,tip:'作用线经过同一点 O。'});
 add(S,seg(u,.72,.95),'s3point',text(238,410,'O：共点','tm','作用点相同，或作用线相交于一点。'));
 add(S,seg(u,.82,1),'s3note',text(340,492,'本节先研究共点力的合成与分解','th','非共点力的问题以后还会进一步学习。'));
});

chapter('2 · 实验探究与平行四边形定则');
step(13,'橙色粗线表示橡皮条。实验的关键是效果相同：两次都把小圆环拉到同一点 O，橡皮条伸长量相同。先用 F1、F2 共同拉，再改用一个力 F 单独拉。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.22),'s4title',text(340,54,'探究两个互成角度的力的合成规律','th','教材实验：用橡皮条的伸长量判断效果是否相同。'));
 add(S,seg(u,.08,.28),'s4split',{type:'lines',lines:[[[340,96],[340,474]]],color:'var(--border-emph)',width:1.4,dash:true,x:340,y:96,w:1,h:378,tip:'左右是先后两次实验，不是同时进行。'});
 add(S,seg(u,.12,.32),'s4lab1',text(190,108,'第一次：两个力共同拉','th','用两个弹簧测力计施加 F1、F2。'));
 add(S,seg(u,.46,.66),'s4lab2',text(510,108,'第二次：一个力单独拉','th','撤去 F1、F2，改用一个力 F。'));
 const rig=(prefix,base,op)=>{
  add(S,op,prefix+'wall',box(base,258,30,124,'gray','固定','橡皮条一端固定。'));
  add(S,op,prefix+'band',{type:'lines',lines:[[[base+30,321],[base+140,321]]],color:FC_ORANGE,width:7,x:base+30,y:321,w:110,h:1,tip:'橙色粗线表示橡皮条。两次实验中的伸长量相同。'});
  add(S,op,prefix+'ring',{type:'solid',x:base+145,y:321,r:9,fill:'var(--surface)',tip:'轻质小圆环。两次都被拉到各自的 O 点，表示橡皮条伸长量相同。'});
  add(S,op,prefix+'o',text(base+145,350,'O','th','同一点 O 是“效果相同”的标志。'));
 };
 rig('s4l',45,seg(u,.18,.42));
 rig('s4r',365,seg(u,.48,.72));
 addVec(S,seg(u,.26,.52),'s4f1',190,321,260,214,FC_BLUE,'F1',{lx:-22,tip:'第一个弹簧测力计对圆环的拉力。'});
 addVec(S,seg(u,.3,.56),'s4f2',190,321,260,428,FC_ORANGE,'F2',{lx:-22,tip:'第二个弹簧测力计对圆环的拉力。'});
 smallScale(S,seg(u,.24,.48),'s4sc1',232,184,'上方弹簧测力计，用来读 F1 的大小。');
 smallScale(S,seg(u,.26,.5),'s4sc2',232,412,'下方弹簧测力计，用来读 F2 的大小。');
 addVec(S,seg(u,.58,.86),'s4f',510,321,650,321,FC_GREEN,'F',{ly:-24,tip:'一个力 F 单独拉小圆环，仍使它处于 O 点。'});
 smallScale(S,seg(u,.56,.78),'s4sc3',594,292,'这次只用一个弹簧测力计。');
 add(S,seg(u,.72,.95),'s4eq1',text(190,468,'F1、F2 共同作用 → 圆环在 O','tm','橡皮条伸长量相同。'));
 add(S,seg(u,.78,1),'s4eq2',text(510,468,'F 单独作用 → 圆环仍在 O','tm','所以 F 与 F1、F2 的共同作用效果相同。'));
 add(S,seg(u,.86,1),'s4same',text(340,508,'同样的伸长量 = 相同作用效果','th','这是判断 F 是合力的实验依据。'));
});
step(13,'蓝色和橙色有向线段都表示力，必须从同一点 O 出发。以它们为邻边补出平行四边形，两个邻边之间的对角线就表示合力的大小和方向。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s5title',text(340,54,'平行四边形定则怎样用？','th','箭头必须共点出发，不能把箭头首尾相接当作力的合成。'));
 const o=[145,390],v1=[270,0],v2=[115,-164],p1=vadd(o,v1),p2=vadd(o,v2);
 add(S,seg(u,.1,.3),'s5o',{type:'solid',x:o[0],y:o[1],r:7,fill:FC_GRAY,tip:'共同作用点 O。'});
 add(S,seg(u,.12,.32),'s5ol',text(o[0]-24,o[1]+8,'O','th','共同作用点。'));
 addVec(S,seg(u,.16,.42),'s5f1',o[0],o[1],p1[0],p1[1],FC_BLUE,'F1',{ly:24,tip:'蓝色有向线段表示力 F1，箭尾在 O 点。'});
 addVec(S,seg(u,.22,.48),'s5f2',o[0],o[1],p2[0],p2[1],FC_ORANGE,'F2',{lx:-28,ly:2,tip:'橙色有向线段表示力 F2，箭尾也在 O 点。'});
 const r=construction(S,seg(u,.45,.72),'s5pg',o,v1,v2,FC_BLUE);
 add(S,seg(u,.55,.78),'s5pl',text(320,342,'补出的平行四边形','ts','两条虚线分别与 F1、F2 平行。'));
 addVec(S,seg(u,.66,.94),'s5fr',o[0],o[1],r[0],r[1],FC_GREEN,'F 合力',{width:6,lx:26,ly:4,tip:'绿色对角线表示合力 F 的大小和方向。'});
 add(S,seg(u,.72,.94),'s5samestart',text(432,424,'两力同从 O 出发，不是首尾相接','tm','表示共点力的有向线段必须从同一作用点出发。'));
 add(S,seg(u,.82,1),'s5rule',text(340,494,'两个邻边之间的对角线 = 合力','th','这就是平行四边形定则。'));
});
step(12,'多个共点力也可以逐个合成：先求任意两个力的合力 F12，再把 F12 与第三个力合成。重复下去，最后得到的 F 就是所有力的合力。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s6title',text(340,54,'两个以上的共点力：逐个合成','th','每次仍只使用平行四边形定则。'));
 const o=[130,382],v1=[170,0],v2=[70,-120],v3=[90,70],v12=vadd(v1,v2),vf=vadd(v12,v3);
 const p1=vadd(o,v1),p2=vadd(o,v2),p3=vadd(o,v3),p12=vadd(o,v12),pf=vadd(o,vf);
 add(S,seg(u,.08,.26),'s6o',{type:'solid',x:o[0],y:o[1],r:7,fill:FC_GRAY,tip:'共同作用点 O。'});
 addVec(S,seg(u,.12,.34),'s6f1',o[0],o[1],p1[0],p1[1],FC_BLUE,'F1',{ly:22,tip:'第一个力。'});
 addVec(S,seg(u,.16,.38),'s6f2',o[0],o[1],p2[0],p2[1],FC_ORANGE,'F2',{lx:-26,tip:'第二个力。'});
 add(S,seg(u,.28,.5),'s6pg1',{type:'lines',lines:[[[p1[0],p1[1]],[p12[0],p12[1]]],[[p2[0],p2[1]],[p12[0],p12[1]]]],color:FC_GRAY,width:2,dash:true,x:0,y:0,w:1,h:1,tip:'先用 F1、F2 作平行四边形。'});
 addVec(S,seg(u,.36,.62),'s6f12',o[0],o[1],p12[0],p12[1],FC_TEAL,'F12',{width:5,lx:22,ly:-2,tip:'F12 是 F1 与 F2 的合力。'});
 addVec(S,seg(u,.48,.72),'s6f3',o[0],o[1],p3[0],p3[1],FC_PURPLE,'F3',{lx:-16,ly:18,tip:'第三个力。'});
 add(S,seg(u,.58,.8),'s6pg2',{type:'lines',lines:[[[p12[0],p12[1]],[pf[0],pf[1]]],[[p3[0],p3[1]],[pf[0],pf[1]]]],color:FC_GRAY,width:2,dash:true,x:0,y:0,w:1,h:1,tip:'再把 F12 与 F3 作平行四边形。'});
 addVec(S,seg(u,.7,1),'s6ff',o[0],o[1],pf[0],pf[1],FC_GREEN,'F',{width:6,lx:24,tip:'绿色 F 是三个力的合力。'});
 add(S,seg(u,.78,1),'s6chain',text(390,492,'F1、F2 → F12；F12、F3 → F','th','箭头表示“合成”，不是普通数字加法。'));
});

chapter('3 · 合力的大小与方向');
step(13,'夹角改变时，合力大小不是简单相加。对夹角 θ 有 F²=F1²+F2²+2F1F2cosθ；因此合力范围是 |F1−F2|≤F≤F1+F2，合力也可以比分力小。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s7title',text(340,52,'夹角 θ 决定合力大小','th','F1、F2 大小不变，只改变夹角。'));
 add(S,seg(u,.1,.32),'s7card',box(42,84,420,140,'frame','','合力大小的余弦关系及公式中角度的含义。'));
 add(S,seg(u,.16,.4),'s7form',text(252,113,'F² = F1² + F2² + 2F1F2cosθ','th','由平行四边形中的余弦定理得到。'));
 add(S,seg(u,.24,.48),'s7theta1',text(252,142,'θ 是两个力矢量的夹角；计算用的相邻内角与 θ 互补','tm','这里余弦定理使用的是平行四边形的相邻内角，不是 θ 本身。'));
 add(S,seg(u,.3,.54),'s7theta2',text(252,168,'余弦定理化简后，交叉项是 +2F1F2cosθ','ts','相邻内角为 180°−θ，余弦定理中的 −2F1F2cos(180°−θ) 化为 +2F1F2cosθ。'));
 add(S,seg(u,.36,.6),'s7range',text(252,198,'|F1−F2| ≤ F ≤ F1+F2','tm','合力大小的取值范围。'));
 const th=10+160*seg(u,.18,.88),o=[210,388],sc=2.8,F1=70,F2=50;
 const v1=[F1*sc,0],v2=[F2*sc*Math.cos(th*Math.PI/180),-F2*sc*Math.sin(th*Math.PI/180)];
 const p1=vadd(o,v1),p2=vadd(o,v2),rr=vadd(v1,v2),r=vadd(o,rr);
 const fr=Math.sqrt(F1*F1+F2*F2+2*F1*F2*Math.cos(th*Math.PI/180));
 add(S,seg(u,.16,.34),'s7o',{type:'solid',x:o[0],y:o[1],r:6,fill:FC_GRAY,tip:'共同作用点。'});
 addVec(S,seg(u,.18,.42),'s7f1',o[0],o[1],p1[0],p1[1],FC_BLUE,'F1 = 70 N',{width:4.5,ly:22,tip:'蓝色力大小保持 70 N。'});
 addVec(S,seg(u,.2,.46),'s7f2',o[0],o[1],p2[0],p2[1],FC_ORANGE,'F2 = 50 N',{width:4.5,lx:-20,ly:0,tip:'橙色力大小保持 50 N，方向随夹角改变。'});
 add(S,seg(u,.28,.5),'s7pg',{type:'lines',lines:[[[p1[0],p1[1]],[r[0],r[1]]],[[p2[0],p2[1]],[r[0],r[1]]]],color:FC_GRAY,width:1.8,dash:true,x:0,y:0,w:1,h:1,tip:'随夹角变化的平行四边形。'});
 addVec(S,seg(u,.34,.58),'s7fr',o[0],o[1],r[0],r[1],FC_GREEN,'F',{width:5.5,lx:22,tip:'绿色对角线是合力。夹角越大，合力越小。'});
 add(S,seg(u,.4,.66),'s7arc',{type:'lines',lines:[arcPts(o[0],o[1],42,0,th)],color:FC_PURPLE,width:2.5,x:o[0]-42,y:o[1]-42,w:84,h:84,tip:'紫色弧线标出两个力的夹角 θ。'});
 add(S,seg(u,.46,.68),'s7numcard',box(468,184,170,154,'frame','','随夹角变化的实时读数。'));
 add(S,seg(u,.5,.82),'s7num',text(553,224,`θ ≈ ${Math.round(th)}°`,'th','两个分力之间的夹角。'));
 add(S,seg(u,.56,.9),'s7num2',text(553,264,`F ≈ ${fr.toFixed(1)} N`,'th','按同一比例画出的合力大小。'));
 add(S,seg(u,.78,1),'s7small',text(553,304,'夹角接近 180° 时','tm','合力随夹角增大而减小。'));
 add(S,seg(u,.82,1),'s7small2',text(553,328,'合力可以很小','tm','合力甚至可以小于每个分力。'));
 add(S,seg(u,.62,.82),'s7ranget',text(263,442,'本例合力范围：20 N ≤ F ≤ 120 N','tm','F1=70 N、F2=50 N，所以最小值是 20 N，最大值是 120 N。'));
 add(S,seg(u,.66,.86),'s7axis',{type:'lines',lines:[[[95,474],[431,474]]],color:FC_GRAY,width:2,x:95,y:474,w:336,h:1,tip:'这条数轴按与力相同的屏幕比例表示合力大小。'});
 add(S,seg(u,.7,.9),'s7span',{type:'lines',lines:[[[151,474],[431,474]]],color:FC_GREEN,width:7,x:151,y:474,w:280,h:1,tip:'绿色线段表示合力可以取到的范围：20 N 到 120 N。'});
 add(S,seg(u,.74,.94),'s7mark',{type:'solid',x:95+fr*sc,y:474,r:6,fill:FC_GREEN,tip:'绿点表示当前夹角下的合力大小。'});
 add(S,seg(u,.78,.96),'s7minlab',text(151,503,'20 N','ts','反向时的最小合力。'));
 add(S,seg(u,.78,.96),'s7maxlab',text(431,503,'120 N','ts','同向时的最大合力。'));
});
step(12,'三种特殊情况最直观：同向时合力最大，等于两力大小之和；反向时合力最小，等于大小之差；夹角 90° 时用勾股关系计算。图中按同一比例绘制。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s8title',text(340,54,'夹角 0°、90°、180°：一眼看穿','th','三幅图都取 F1=40 N、F2=30 N，并按同一比例绘制。'));
 const centers=[112,340,568];
 for(let i=0;i<3;i++)add(S,seg(u,.08+i*.04,.28+i*.04),'s8panel'+i,box(centers[i]-94,98,188,338,'frame','','特殊情况对比面板。'));
 add(S,seg(u,.14,.34),'s8h0',text(112,128,'同向 θ=0°','th','两力方向相同。'));
 add(S,seg(u,.14,.34),'s8h90',text(340,128,'垂直 θ=90°','th','两力互相垂直。'));
 add(S,seg(u,.14,.34),'s8h180',text(568,128,'反向 θ=180°','th','两力方向相反。'));
 const sc=1.35;
 const x0=48,y0a=214,y0b=250,y0r=296;
 add(S,seg(u,.16,.34),'s8off0a',text(112,153,'为看清而错开','tiny','这只是显示层面的错位，便于同时看清三个共线矢量。'));
 add(S,seg(u,.16,.34),'s8off0b',text(112,169,'物理上仍共线，从同一点出发','tiny','物理模型中 F1、F2 和合力 F 都从同一作用点沿同一直线发出。'));
 add(S,seg(u,.2,.38),'s8join0',{type:'lines',lines:[[[x0,y0a-14],[x0,y0r+14]]],color:FC_GRAY,width:1.5,dash:true,x:x0,y:y0a-14,w:1,h:y0r-y0a+28,tip:'竖直虚线只表示这些错开的箭线在物理上拥有共同起点，不表示真实的力。'});
 addVec(S,seg(u,.22,.45),'s8a1',x0,y0a,x0+40*sc,y0a,FC_BLUE,'F1=40 N',{width:5,ly:-20,head:9,aw:5,tip:'40 N，向右。为看清而画在上方一条线。'});
 addVec(S,seg(u,.26,.48),'s8a2',x0,y0b,x0+30*sc,y0b,FC_ORANGE,'F2=30 N',{width:5,ly:20,head:9,aw:5,tip:'30 N，也向右。为看清而与 F1 上下错开；物理上二者从同一点同向出发。'});
 addVec(S,seg(u,.42,.66),'s8ar',x0,y0r,x0+70*sc,y0r,FC_GREEN,'F 合力=70 N',{width:6,dash:true,ly:22,head:9,aw:5,tip:'同向相加：40+30=70 N。绿色虚线是合力的独立编码，画在单独一条线上，不会被分力遮住。'});
 const o9=[304,340];
 addVec(S,seg(u,.24,.48),'s8b1',o9[0],o9[1],o9[0]+40*sc,o9[1],FC_BLUE,'F1',{width:5,ly:22,tip:'40 N，向右。'});
 addVec(S,seg(u,.26,.5),'s8b2',o9[0],o9[1],o9[0],o9[1]-30*sc,FC_ORANGE,'F2',{width:5,lx:-24,tip:'30 N，向上。'});
 addVec(S,seg(u,.44,.68),'s8br',o9[0],o9[1],o9[0]+40*sc,o9[1]-30*sc,FC_GREEN,'F=50 N',{width:5,lx:42,ly:0,tip:'垂直时按勾股关系：√(40²+30²)=50 N。'});
 const xi=535,yia=214,yib=250,yir=296;
 add(S,seg(u,.18,.36),'s8offia',text(568,153,'为看清而错开','tiny','这只是显示层面的错位，便于同时看清三个共线矢量。'));
 add(S,seg(u,.18,.36),'s8offib',text(568,169,'物理上仍共线，从同一点出发','tiny','物理模型中 F1、F2 和合力 F 都从同一作用点沿同一直线发出。'));
 add(S,seg(u,.22,.4),'s8joini',{type:'lines',lines:[[[xi,yia-14],[xi,yir+14]]],color:FC_GRAY,width:1.5,dash:true,x:xi,y:yia-14,w:1,h:yir-yia+28,tip:'竖直虚线只表示这些错开的箭线在物理上拥有共同起点，不表示真实的力。'});
 addVec(S,seg(u,.26,.5),'s8c1',xi,yia,xi+40*sc,yia,FC_BLUE,'F1=40 N',{width:5,ly:-20,head:9,aw:5,tip:'40 N，向右。为看清而画在上方一条线。'});
 addVec(S,seg(u,.28,.52),'s8c2',xi,yib,xi-30*sc,yib,FC_ORANGE,'F2=30 N',{width:5,ly:20,head:9,aw:5,tip:'30 N，向左。为看清而与 F1 上下错开；物理上二者从同一点反向出发。'});
 addVec(S,seg(u,.46,.7),'s8cr',xi,yir,xi+10*sc,yir,FC_GREEN,'F 合力=10 N',{width:6,dash:true,ly:22,head:8,aw:5,tip:'反向相减：40−30=10 N，方向与较大的力相同。绿色虚线是合力的独立编码，画在单独一条线上，不会被分力遮住。'});
 add(S,seg(u,.62,.88),'s8n0',text(112,405,'最大：40+30=70 N','tm','同向时达到上限。'));
 add(S,seg(u,.66,.9),'s8n90',text(340,405,'√(40²+30²)=50 N','tm','直角用勾股关系。'));
 add(S,seg(u,.7,.94),'s8n180',text(568,405,'最小：40−30=10 N','tm','反向时达到下限。'));
 add(S,seg(u,.82,1),'s8sum',text(340,493,'同向最大，反向最小；合力不一定比分力大','th','例如反向时 F=10 N，小于 F1 和 F2。'));
});
step(13,'教材例题：32 N 水平向右，44 N 竖直向上。按标度作平行四边形并量对角线，可得合力约 54.4 N，方向与水平向右的 F1 约成 54°。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s9title',text(340,54,'教材例题：用作图求合力','th','数据取自教材第三章第4节例题。'));
 const o=[150,404],sc=4,p1=[o[0]+32*sc,o[1]],p2=[o[0],o[1]-44*sc],r=[p1[0],p2[1]];
 add(S,seg(u,.1,.3),'s9o',{type:'solid',x:o[0],y:o[1],r:7,fill:FC_GRAY,tip:'共同作用点 O。'});
 addVec(S,seg(u,.16,.42),'s9f1',o[0],o[1],p1[0],p1[1],FC_BLUE,'F1 = 32 N',{ly:25,tip:'水平向右的 32 N 力。'});
 addVec(S,seg(u,.2,.46),'s9f2',o[0],o[1],p2[0],p2[1],FC_ORANGE,'F2 = 44 N',{lx:-42,tip:'竖直向上的 44 N 力。'});
 add(S,seg(u,.34,.58),'s9rect',{type:'lines',lines:[[[p1[0],p1[1]],[r[0],r[1]]],[[p2[0],p2[1]],[r[0],r[1]]]],color:FC_GRAY,width:2,dash:true,x:0,y:0,w:1,h:1,tip:'互相垂直时，平行四边形是矩形。'});
 addVec(S,seg(u,.5,.78),'s9fr',o[0],o[1],r[0],r[1],FC_GREEN,'F',{width:6,lx:20,ly:8,tip:'绿色对角线表示合力。'});
 add(S,seg(u,.58,.84),'s9arc',{type:'lines',lines:[arcPts(o[0],o[1],54,0,54)],color:FC_PURPLE,width:2.6,x:o[0],y:o[1]-54,w:54,h:54,tip:'紫色弧线表示合力与 F1 的夹角，约 54°。'});
 add(S,seg(u,.64,.9),'s9ang',text(238,372,'约 54°','tm','用量角器测量；也可用 arctan(44/32) 验算。'));
 add(S,seg(u,.42,.64),'s9scalecard',box(398,104,242,198,'frame','','教材例题的作图标度和测量结果。'));
 add(S,seg(u,.44,.68),'s9scale',text(519,132,'标度：1 cm 表示 10 N','th','教材用 1 cm 表示 10 N；屏幕长度只按同一比例缩放。'));
 add(S,seg(u,.5,.72),'s9len1',text(519,160,'F1 画 3.20 cm','tm','32 N 按 1 cm 表示 10 N 应画 3.20 cm。'));
 add(S,seg(u,.54,.76),'s9len2',text(519,186,'F2 画 4.40 cm','tm','44 N 按同一标度应画 4.40 cm。'));
 add(S,seg(u,.58,.8),'s9lenr',text(519,212,'对角线量得 5.44 cm','tm','用刻度尺量平行四边形对角线。'));
 add(S,seg(u,.62,.84),'s9calc1',text(519,240,'⇒ 合力 F ≈ 54.4 N','th','5.44 cm × 10 N/cm = 54.4 N；√(32²+44²) 也约为 54.4 N。'));
 add(S,seg(u,.66,.9),'s9calc2',text(519,272,'方向：与 F1 的夹角约 54°','tm','不是把 32 N 和 44 N 直接相加。'));
 add(S,seg(u,.82,1),'s9note',text(340,494,'大小和方向都要回答','th','只求出 54.4 N 还不算完整。'));
});

chapter('4 · 力的分解与矢量');
step(13,'如果只给定合力这一个条件，同一条对角线可以配出无数个不同的平行四边形。也就是说，一个力可以分解成无数对分力，具体怎么分解要由问题决定。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s10title',text(340,54,'一条对角线，可以有无数组邻边','th','绿色 F 固定不变，彩色箭头展示三种可行的分解。'));
 const o=[170,392],vr=[300,-180],r=vadd(o,vr);
 add(S,seg(u,.1,.3),'s10o',{type:'solid',x:o[0],y:o[1],r:7,fill:FC_GRAY,tip:'共同作用点 O。'});
 addVec(S,seg(u,.14,.42),'s10fr',o[0],o[1],r[0],r[1],FC_GREEN,'已知合力 F',{width:6,lx:30,ly:2,tip:'绿色箭头是已知的合力。'});
 const sets=[
  {a:[220,0],b:[80,-180],c:FC_BLUE,d:FC_ORANGE,n:'分法一'},
  {a:[120,-140],b:[180,-40],c:FC_PURPLE,d:FC_TEAL,n:'分法二'},
  {a:[260,-70],b:[40,-110],c:FC_RED,d:FC_BLUE,n:'分法三'}];
 for(let k=0;k<3;k++){
  const st=.24+k*.2,en=st+.19,z=sets[k],pa=vadd(o,z.a),pb=vadd(o,z.b),pr=vadd(pa,z.b);
  const appear=seg(u,st,st+.1),vanish=k<2?1-seg(u,st+.17,st+.23):1,op=Math.min(appear,vanish);
  if(op>0){
   addVec(S,op,'s10a'+k,o[0],o[1],pa[0],pa[1],z.c,z.n+'①',{width:4,lx:-20,tip:'同一种合力的一对分力之一。'});
   addVec(S,op,'s10b'+k,o[0],o[1],pb[0],pb[1],z.d,z.n+'②',{width:4,lx:22,tip:'同一种合力的一对分力之二。'});
   add(S,op,'s10dash'+k,{type:'lines',lines:[[[pa[0],pa[1]],[pr[0],pr[1]]],[[pb[0],pb[1]],[pr[0],pr[1]]]],color:FC_GRAY,width:1.8,dash:true,x:0,y:0,w:1,h:1,tip:'这组邻边也能拼出同一条对角线。'});
  }
 }
 add(S,seg(u,.78,1),'s10inf',text(340,492,'没有附加条件 → 分解结果不唯一','th','要根据实际问题选择分解方向。'));
});
step(13,'教材练习中的斜面情境：选平行于斜面和垂直于斜面的两个互相垂直方向，把 100 N 的拉力正交分解。它与 x 轴的夹角为 30°，所以 Fx≈86.6 N，Fy=50 N。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s11title',text(340,52,'按需要选方向：正交分解','th','选取两个互相垂直的方向，常见于斜面问题。'));
 const slope=[[100,402],[540,283],[640,402]];
 add(S,seg(u,.1,.32),'s11slope',{type:'poly',points:slope,fill:'rgba(100,116,139,.16)',color:FC_GRAY,width:2.5,tip:'倾角为 15° 的斜面示意。'});
 const q=[312,345];
 add(S,seg(u,.14,.34),'s11blk',{type:'poly',points:[[q[0]-38,q[1]-22],[q[0]+38,q[1]-38],[q[0]+48,q[1]+3],[q[0]-28,q[1]+19]],fill:'rgba(2,132,199,.20)',color:FC_BLUE,width:2,tip:'斜面上的木箱。'});
 const sc=1.4,Fv=[100*sc*Math.cos(Math.PI/4),-100*sc*Math.sin(Math.PI/4)];
 const fxv=[86.6*sc*Math.cos(15*Math.PI/180),-86.6*sc*Math.sin(15*Math.PI/180)];
 const fyv=[50*sc*Math.cos(105*Math.PI/180),-50*sc*Math.sin(105*Math.PI/180)];
 const pf=vadd(q,Fv),px=vadd(q,fxv),py=vadd(q,fyv);
 addVec(S,seg(u,.22,.48),'s11f',q[0],q[1],pf[0],pf[1],FC_GREEN,'F = 100 N',{width:5,lx:28,ly:-4,tip:'拉力与水平方向成 45°。'});
 add(S,seg(u,.28,.52),'s11x',{type:'lines',lines:[[[q[0]-55,q[1]+15],[q[0]+170,q[1]-45]]],color:FC_BLUE,width:2,dash:true,x:0,y:0,w:1,h:1,tip:'蓝色虚线是 x 轴：平行于斜面。'});
 add(S,seg(u,.34,.56),'s11y',{type:'lines',lines:[[[q[0]+28,q[1]+105],[q[0]-30,q[1]-110]]],color:FC_ORANGE,width:2,dash:true,x:0,y:0,w:1,h:1,tip:'橙色虚线是 y 轴：垂直于斜面。'});
 add(S,seg(u,.42,.62),'s11xl',text(492,278,'x ∥ 斜面','tm','x 轴平行于斜面。'));
 add(S,seg(u,.48,.66),'s11yl',text(230,224,'y ⟂ 斜面','tm','y 轴垂直于斜面。'));
 addVec(S,seg(u,.56,.82),'s11fx',q[0],q[1],px[0],px[1],FC_BLUE,'Fx ≈ 86.6 N',{width:4.5,lx:28,ly:22,tip:'沿 x 轴的分力：100cos30°≈86.6 N。'});
 addVec(S,seg(u,.62,.88),'s11fy',q[0],q[1],py[0],py[1],FC_ORANGE,'Fy = 50 N',{width:4.5,lx:-58,ly:-4,tip:'沿 y 轴的分力：100sin30°=50 N。'});
 add(S,seg(u,.66,.9),'s11dash',{type:'lines',lines:[[[px[0],px[1]],[pf[0],pf[1]]],[[py[0],py[1]],[pf[0],pf[1]]]],color:FC_GRAY,width:1.8,dash:true,x:0,y:0,w:1,h:1,tip:'两个分力合成后仍得到原来的拉力 F。'});
 add(S,seg(u,.82,1),'s11why',text(340,494,'F 与 x 轴的夹角 = 45°−15° = 30°','th','分力方向由研究问题的需要决定。'));
});
step(12,'位移也遵从同样的平行四边形定则。既有大小又有方向、相加时遵从平行四边形定则的量叫矢量；只有大小、按算术法则相加的量叫标量。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.2),'s12title',text(340,54,'平行四边形定则不只属于力','th','位移、速度、加速度等矢量都按这个法则相加。'));
 const A=[74,392],B=[282,392],C=[414,252],D=[A[0]+C[0]-B[0],A[1]+C[1]-B[1]];
 add(S,seg(u,.1,.3),'s12A',{type:'solid',x:A[0],y:A[1],r:6,fill:FC_GRAY,label:'A',tip:'人从 A 出发。'});
 addVec(S,seg(u,.16,.4),'s12ab',A[0],A[1],B[0],B[1],FC_BLUE,'AB',{ly:23,tip:'第一段位移 AB。'});
 addVec(S,seg(u,.24,.48),'s12bc',B[0],B[1],C[0],C[1],FC_ORANGE,'BC',{lx:28,tip:'第二段位移 BC。'});
 addVec(S,seg(u,.38,.66),'s12ac',A[0],A[1],C[0],C[1],FC_GREEN,'AC 合位移',{width:5.5,lx:8,ly:-14,tip:'从起点 A 指向终点 C 的位移。'});
 addVec(S,seg(u,.48,.72),'s12bcMove',A[0],A[1],D[0],D[1],FC_ORANGE,'BC 平移',{width:3.5,lx:-42,ly:0,dash:true,tip:'把 BC 平行移动，使其始端与 AB 的始端 A 重合。'});
 add(S,seg(u,.56,.78),'s12pg',{type:'lines',lines:[[[B[0],B[1]],[C[0],C[1]]],[[D[0],D[1]],[C[0],C[1]]]],color:FC_GRAY,width:1.8,dash:true,x:0,y:0,w:1,h:1,tip:'平移后构成平行四边形，合位移是对角线 AC。'});
 add(S,seg(u,.46,.68),'s12vcard',box(455,150,180,106,'frame','','矢量的定义。'));
 add(S,seg(u,.52,.74),'s12v',text(545,182,'矢量','th','有大小、有方向；相加遵从平行四边形定则。'));
 add(S,seg(u,.58,.8),'s12vex',text(545,220,'力、位移、速度、加速度','ts','这些都是矢量。'));
 add(S,seg(u,.62,.82),'s12scard',box(455,282,180,106,'frame','','标量的定义。'));
 add(S,seg(u,.68,.88),'s12s',text(545,314,'标量','th','只有大小，没有方向；按算术法则相加。'));
 add(S,seg(u,.74,.94),'s12sex',text(545,352,'质量、路程、功、电流','ts','教材列出的标量例子。'));
 add(S,seg(u,.84,1),'s12note',text(340,494,'先判断“有没有方向、怎样相加”，再决定运算法则','th','不能把矢量的大小简单相加。'));
});
step(13,'回顾：合力与分力是等效替代；力的合成和分解都遵从平行四边形定则；合力范围是 |F1−F2|≤F≤F1+F2。下面到实验台拖一拖，验证你的直觉。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.02,.22),'s13title',text(340,58,'本节回顾','th','抓住一条主线：等效替代 + 平行四边形定则。'));
 add(S,seg(u,.1,.34),'s13k1',box(72,108,536,66,'frame','','第一条要点。'));
 add(S,seg(u,.16,.4),'s13t1',text(340,141,'① 效果相同，才能谈合力与分力；二者是替代关系','th','合力与分力不能同时算进受力分析。'));
 add(S,seg(u,.28,.52),'s13k2',box(72,198,536,66,'frame','','第二条要点。'));
 add(S,seg(u,.34,.58),'s13t2',text(340,231,'② 共点力合成、分解都遵从平行四边形定则','th','表示力的箭头要从同一点出发。'));
 add(S,seg(u,.46,.7),'s13k3',box(72,288,536,66,'frame','','第三条要点。'));
 add(S,seg(u,.52,.76),'s13t3',text(340,321,'③ |F1−F2| ≤ F ≤ F1+F2，合力可以比分力小','th','同向最大，反向最小。'));
 const o=[235,432],v1=[92,0],v2=[45,-55];
 add(S,seg(u,.68,.88),'s13mini1',{type:'vec',x1:o[0],y1:o[1],x2:o[0]+v1[0],y2:o[1]+v1[1],color:FC_BLUE,width:3.5,head:9,aw:5,tip:'分力示意。'});
 add(S,seg(u,.68,.88),'s13mini2',{type:'vec',x1:o[0],y1:o[1],x2:o[0]+v2[0],y2:o[1]+v2[1],color:FC_ORANGE,width:3.5,head:9,aw:5,tip:'分力示意。'});
 add(S,seg(u,.72,.9),'s13minir',{type:'vec',x1:o[0],y1:o[1],x2:o[0]+v1[0]+v2[0],y2:o[1]+v1[1]+v2[1],color:FC_GREEN,width:4,head:9,aw:5,tip:'合力是平行四边形的对角线。'});
 add(S,seg(u,.78,1),'s13go',text(500,432,'到下方实验台：拖动力的大小和夹角','th','观察对角线、读数和特殊情况怎样变化。'));
});
