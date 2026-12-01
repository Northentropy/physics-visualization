/* 摩擦力 · 分步导览。状态跨步保留，因此每个新场景先用 clearAll 清理。 */
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('block',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="7" fill="#b9824d" stroke="#70421f" stroke-width="2"/><rect x="${it.x-it.w/2+7}" y="${it.y-it.h/2+7}" width="${it.w-14}" height="7" rx="3" fill="#d1a06d" opacity=".7"/>${T(it.x,it.y+3,it.label||'木块','tm')}</g>`,{centered:true});
registerType('farrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,px=-uy,py=ux,ah=11,aw=5.5;
 const bx=it.x2-ux*ah,by=it.y2-uy*ah;
 const dash=it.dash?' stroke-dasharray="8 6"':'';
 const lab=it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2-14,it.label,'ts'):'';
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||5}" stroke-linecap="round"${dash}/><path d="M${it.x2} ${it.y2} L${bx+px*aw} ${by+py*aw} L${bx-px*aw} ${by-py*aw} Z" fill="${it.color}"/>${lab}</g>`;
});
registerType('rough',(it,T,o,tp)=>{
 let s=`<line x1="${it.x}" y1="${it.y}" x2="${it.x+it.w}" y2="${it.y}" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>`;
 for(let x=it.x+12;x<it.x+it.w-6;x+=24)s+=`<line x1="${x}" y1="${it.y+3}" x2="${x-10}" y2="${it.y+18}" stroke="#94a3b8" stroke-width="2"/>`;
 return `<g${o}${tp}>${s}${it.label?T(it.x+it.w/2,it.y+38,it.label,'ts'):''}</g>`;
});
registerType('belt',(it,T,o,tp)=>{
 let s=`<rect x="${it.x}" y="${it.y}" width="${it.w}" height="24" rx="12" fill="rgba(100,116,139,.24)" stroke="#64748b" stroke-width="2"/>`;
 s+=`<circle cx="${it.x+15}" cy="${it.y+12}" r="8" fill="#94a3b8"/><circle cx="${it.x+it.w-15}" cy="${it.y+12}" r="8" fill="#94a3b8"/>`;
 for(let x=it.x+34;x<it.x+it.w-28;x+=38){const xx=x+(it.phase||0)%38;s+=`<line x1="${xx-10}" y1="${it.y+7}" x2="${xx+4}" y2="${it.y+17}" stroke="#64748b" stroke-width="2" opacity=".65"/>`}
 return `<g${o}${tp}>${s}${it.label?T(it.x+it.w/2,it.y+43,it.label,'ts'):''}</g>`;
});
registerType('person',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y-24}" r="9" fill="${it.fill||'#7c3aed'}"/><line x1="${it.x}" y1="${it.y-15}" x2="${it.x}" y2="${it.y+16}" stroke="${it.fill||'#7c3aed'}" stroke-width="5" stroke-linecap="round"/><line x1="${it.x}" y1="${it.y-4}" x2="${it.x+18}" y2="${it.y+5}" stroke="${it.fill||'#7c3aed'}" stroke-width="4" stroke-linecap="round"/><line x1="${it.x}" y1="${it.y+16}" x2="${it.x-10}" y2="${it.y+34}" stroke="${it.fill||'#7c3aed'}" stroke-width="4" stroke-linecap="round"/><line x1="${it.x}" y1="${it.y+16}" x2="${it.x+11}" y2="${it.y+34}" stroke="${it.fill||'#7c3aed'}" stroke-width="4" stroke-linecap="round"/>${it.label?T(it.x,it.y+53,it.label,'ts'):''}</g>`,{centered:true});
registerType('wall',(it,T,o,tp)=>{
 let s=`<line x1="${it.x}" y1="${it.y}" x2="${it.x}" y2="${it.y+it.h}" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>`;
 for(let y=it.y+12;y<it.y+it.h-4;y+=24)s+=`<line x1="${it.x-3}" y1="${y}" x2="${it.x-18}" y2="${y+12}" stroke="#94a3b8" stroke-width="2"/>`;
 return `<g${o}${tp}>${s}${it.label?T(it.x-12,it.y+it.h+25,it.label,'ts'):''}</g>`;
});
const BLUE='#0284c7',RED='#dc2626',GREEN='#059669',AMBER='#d97706',PURPLE='#7c3aed',GRAY='#64748b',ORANGE='#ea580c';
function clearAll(S,u,a=0,b=.24){delList(S,u,Object.keys(S),a,b)}
function graphAxes(x,y,w,h,xlab,ylabel){return[
 {type:'lines',lines:[[[x,y],[x,y-h]],[[x,y],[x+w,y]]],color:GRAY,width:2,x:x,y:y-h,w:w,h:h,tip:'坐标轴。'},
 text(x+w/2,y+28,xlab,'ts'),text(x-18,y-h/2,ylabel,'ts')]}
function linePts(x,y,w,h,xmax,ymax,fn,n=28){const pts=[];for(let i=0;i<=n;i++){const xv=xmax*i/n,yv=fn(xv);pts.push([x+w*xv/xmax,y-h*yv/ymax])}return pts}

chapter('1 · 滑动摩擦力');
step(12,'木块在粗糙木板上向右滑动时，接触面上会产生阻碍相对滑动的力，这就是滑动摩擦力。图中棕色箭头表示木块相对木板的运动，红色箭头表示滑动摩擦力。',(S,u)=>{
 const x=120+300*seg(u,.08,.88),y=295;
 add(S,seg(u,0,.12),'intro1',text(340,82,'相对滑动 ⇒ 接触面产生阻碍相对滑动的力','th','滑动摩擦力是接触力，方向沿接触面。'));
 add(S,seg(u,0,.18),'ground1',{type:'rough',x:70,y:342,w:540,label:'粗糙木板',tip:'粗糙水平木板。为了突出接触面，纹理做了夸张。'});
 add(S,seg(u,.05,.2),'blk1',{type:'block',x,y,w:110,h:64,tip:'木块相对木板向右滑动。'});
 add(S,seg(u,.25,.55),'rel1',{type:'farrow',x1:x-20,y1:220,x2:x+100,y2:220,color:AMBER,label:'相对木板向右运动',lx:x+38,ly:198,tip:'棕色箭头：木块相对于木板的速度方向。'});
 add(S,seg(u,.45,.78),'fr1',{type:'farrow',x1:x+30,y1:324,x2:x-82,y2:324,color:RED,label:'滑动摩擦力 Ff',lx:x-130,ly:304,tip:'红色箭头：滑动摩擦力沿接触面，阻碍相对滑动。'});
 add(S,seg(u,.68,1),'cap1',text(340,440,'滑动摩擦力：阻碍相对滑动的接触力','th','方向沿接触面，与相对运动方向相反。'));
});
step(11,'滑动摩擦力不是随便出现的：两物体必须接触并相互挤压，接触面不能光滑，还要有相对滑动。三个条件同时满足，才会有滑动摩擦力。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,.15,.35),'need1',box(70,95,170,82,'frame','① 接触并挤压','两个物体要接触，还要相互压紧。'));
 add(S,seg(u,.3,.5),'need2',box(255,95,170,82,'frame','② 接触面粗糙','这里把“绝对光滑”理想化为没有摩擦。'));
 add(S,seg(u,.45,.65),'need3',box(440,95,170,82,'frame','③ 有相对滑动','只有挤压而没有相对滑动，不是滑动摩擦。'));
 add(S,seg(u,.55,.75),'ground2',{type:'rough',x:115,y:368,w:450,tip:'粗糙接触面。'});
 add(S,seg(u,.55,.75),'blk2',{type:'block',x:340,y:318,w:118,h:66,tip:'木块与木板接触并挤压。'});
 add(S,seg(u,.62,.9),'press2a',{type:'farrow',x1:340,y1:210,x2:340,y2:270,color:BLUE,label:'挤压',lx:385,ly:238,tip:'挤压使接触面间存在压力。'});
 add(S,seg(u,.72,1),'slide2',{type:'farrow',x1:398,y1:318,x2:535,y2:318,color:AMBER,label:'相对滑动',lx:480,ly:296,tip:'接触的两个表面之间有相对滑动。'});
 add(S,seg(u,.82,1),'all2',text(340,455,'三个条件同时满足 → 才有滑动摩擦力','th','接触挤压、粗糙、相对滑动，缺一不可。'));
});
step(13,'判断方向时，看的是“相对运动”，不一定是相对地面的运动。传送带比木块更快向右时，木块相对传送带向左滑，木块受到的滑动摩擦力向右——这正好能加速木块。',(S,u)=>{
 clearAll(S,u);
 const p=seg(u,.05,.95),bx=170+170*p;
 add(S,seg(u,0,.18),'belt3',{type:'belt',x:100,y:315,w:470,phase:u*130,label:'向右快速运动的传送带',tip:'传送带相对地面向右运动，斜纹表示带的运动。'});
 add(S,seg(u,.08,.25),'blk3',{type:'block',x:bx,y:275,w:100,h:58,tip:'木块相对地面也向右运动，但比传送带慢。'});
 add(S,seg(u,.3,.55),'vbelt3',{type:'farrow',x1:160,y1:150,x2:430,y2:150,color:BLUE,width:5,label:'传送带向右（更快）',lx:305,ly:128,tip:'蓝色箭头：传送带相对地面运动方向。'});
 add(S,seg(u,.38,.62),'vblk3',{type:'farrow',x1:175,y1:190,x2:340,y2:190,color:AMBER,width:5,label:'木块向右（较慢）',lx:260,ly:168,tip:'棕色箭头：木块相对地面运动方向。'});
 add(S,seg(u,.58,.82),'rel3',{type:'farrow',x1:455,y1:232,x2:335,y2:232,color:PURPLE,width:4,dash:true,label:'相对带面向左滑',lx:398,ly:213,tip:'紫色虚线：以传送带为参照，木块向左滑。'});
 add(S,seg(u,.7,1),'fr3',{type:'farrow',x1:bx-40,y1:306,x2:bx+105,y2:306,color:RED,width:5,label:'摩擦力向右',lx:bx+165,ly:292,tip:'滑动摩擦力与相对带面的滑动方向相反，所以向右。'});
 add(S,seg(u,.82,1),'key3',text(340,455,'方向看“相对运动”，不是只看相对地面的运动','th','这里摩擦力与木块相对地面的运动方向相同。'));
});
step(12,'实验表明：同一接触面上，滑动摩擦力大小跟压力大小成正比。写作 Ff＝μF压；比例常数 μ 叫动摩擦因数，由接触面的材料和粗糙程度决定。注意，这个公式只用于滑动摩擦，不能直接计算静摩擦力。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,.05,.25),'formula4',{type:'box',x:80,y:95,w:240,h:105,c:'frame',l1:'Ff = μF压',tip:'滑动摩擦力大小等于动摩擦因数乘压力大小。'});
 add(S,seg(u,.25,.5),'mu4',text(200,250,'μ：动摩擦因数','th','无量纲比例常数，取决于接触面材料和粗糙程度。'));
 add(S,seg(u,.42,.66),'fp4',text(200,305,'F压：接触面上的压力','tm','压力方向垂直于接触面。'));
 add(S,seg(u,.55,.82),'only4',text(200,360,'注意：只用于滑动摩擦','th','静摩擦力一般不能用 Ff＝μF压 计算。'));
 add(S,seg(u,.66,.9),'only4b',text(200,405,'静摩擦力随外力被动变化','tm','静摩擦大小通常要根据平衡条件分析。'));
 const gx=390,gy=390,gw=230,gh=210;
 const axes=graphAxes(gx,gy,gw,gh,'F压','Ff');
 add(S,seg(u,.18,.35),'gax4',axes[0]);
 add(S,seg(u,.18,.35),'gtx4a',axes[1]);
 add(S,seg(u,.18,.35),'gtx4b',axes[2]);
 const pts=linePts(gx,gy,gw,gh,10,10,v=>v,20);
 const k=seg(u,.38,.82),m=Math.max(2,Math.floor(pts.length*k));
 add(S,seg(u,.38,.6),'gline4',{type:'lines',lines:[pts.slice(0,m)],color:RED,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'同一接触面中，滑动摩擦力与压力成正比，图像为过原点的直线。'});
 add(S,seg(u,.72,1),'gcap4',text(505,450,'同一接触面：Ff 随 F压 成正比例增大','tm','直线斜率就是动摩擦因数 μ。'));
});
step(13,'公式里的 F压是接触面上的正压力，方向垂直于接触面，不一定等于重力。水平面上且竖直方向受力平衡（无竖直加速度）时，它的大小才等于 mg；把物体压向竖直墙面时，压力来自手，和重力无关。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.2),'title5a',text(175,80,'水平面·竖直平衡：F压 = mg','th','仅在水平接触、竖直方向受力平衡（无竖直加速度）时成立。'));
 add(S,seg(u,.08,.25),'ground5',{type:'rough',x:60,y:310,w:230,tip:'水平支持面。'});
 add(S,seg(u,.08,.25),'blk5a',{type:'block',x:175,y:265,w:100,h:58,tip:'木块压在水平面上。'});
 add(S,seg(u,.28,.52),'g5',{type:'farrow',x1:175,y1:210,x2:175,y2:252,color:PURPLE,width:4,label:'重力 mg',lx:235,ly:225,tip:'重力竖直向下。'});
 add(S,seg(u,.4,.65),'n5',{type:'farrow',x1:145,y1:308,x2:145,y2:245,color:BLUE,width:4,label:'支持力 FN',lx:88,ly:278,tip:'支持力垂直接触面向上。压力与支持力大小相等。'});
 add(S,seg(u,.52,.72),'title5b',text(500,80,'竖直墙面：F压 ≠ mg','th','这时压力来自水平推力，不由重力决定。'));
 add(S,seg(u,.6,.78),'wall5',{type:'wall',x:610,y:150,h:220,label:'竖直墙面',tip:'墙面粗糙。'});
 add(S,seg(u,.6,.78),'blk5b',{type:'block',x:552,y:255,w:78,h:92,tip:'木块被压向墙面。'});
 add(S,seg(u,.72,.9),'push5',{type:'farrow',x1:410,y1:255,x2:505,y2:255,color:ORANGE,width:5,label:'手的推力',lx:455,ly:232,tip:'水平推力把木块压向墙面。'});
 add(S,seg(u,.78,1),'g5b',{type:'farrow',x1:552,y1:205,x2:552,y2:245,color:PURPLE,width:4,label:'mg',lx:552,ly:190,tip:'重力仍竖直向下，与墙面压力方向不同。'});
 add(S,seg(u,.84,1),'key5',text(340,455,'F压是正压力：垂直接触面，不一定等于重力','th','用公式前先判断压力到底由什么决定。'));
});
step(12,'教材例题：钢滑板雪橇在冰面上匀速前进，m＝4.9×10³ kg，μ＝0.02，g取10 N/kg。匀速时拉力等于滑动摩擦力，F＝μmg＝980 N。',(S,u)=>{
 clearAll(S,u);
 const x=250+100*seg(u,.1,.7);
 add(S,seg(u,0,.2),'ice6',{type:'rough',x:75,y:350,w:530,label:'水平冰面',tip:'冰面示意。钢滑板与冰的动摩擦因数取教材表中的 0.02。'});
 add(S,seg(u,.05,.25),'sled6',{type:'block',x,y:318,w:145,h:58,label:'雪橇',tip:'把雪橇和货物看成一个物体。'});
 add(S,seg(u,.25,.5),'pull6',{type:'farrow',x1:x+72,y1:320,x2:x+210,y2:320,color:GREEN,width:5,label:'马的拉力 F',lx:x+145,ly:297,tip:'匀速前进时，拉力与滑动摩擦力平衡。'});
 add(S,seg(u,.35,.58),'fri6',{type:'farrow',x1:x-50,y1:342,x2:x-175,y2:342,color:RED,width:5,label:'Ff',lx:x-110,ly:320,tip:'滑动摩擦力与相对冰面的运动方向相反。'});
 add(S,seg(u,.48,.72),'n6',{type:'farrow',x1:x-20,y1:350,x2:x-20,y2:270,color:BLUE,width:4,label:'FN',lx:x-85,ly:305,tip:'支持力垂直冰面向上。'});
 add(S,seg(u,.48,.72),'mg6',{type:'farrow',x1:x+35,y1:290,x2:x+35,y2:350,color:PURPLE,width:4,label:'mg',lx:x+62,ly:270,tip:'重力竖直向下。'});
 add(S,seg(u,.68,1),'calc6',box(445,120,180,128,'frame','F = μmg','匀速：拉力大小等于滑动摩擦力。'));
 add(S,seg(u,.76,1),'calc6b',text(535,455,'= 0.02×4.9×10³×10 N','tm','代入 m＝4.9×10³ kg、g＝10 N/kg。'));
 add(S,seg(u,.84,1),'calc6c',text(535,500,'= 980 N','th','马在水平方向用 980 N 的力拉雪橇，雪橇匀速前进。'));
});

chapter('2 · 静摩擦力');
step(12,'用力平行地面推沙发，沙发没被推动，但有相对地面滑动的趋势。根据二力平衡，地面给沙发的静摩擦力与推力大小相等、方向相反；静摩擦力阻碍的是相对运动趋势。',(S,u)=>{
 clearAll(S,u);
 const push=seg(u,.15,.75);
 add(S,seg(u,0,.12),'intro7',text(340,82,'没推动，不代表没有摩擦','th','静止时可能有相对运动趋势，静摩擦力会阻碍这种趋势。'));
 add(S,seg(u,0,.18),'ground7',{type:'rough',x:75,y:365,w:530,label:'粗糙地面',tip:'地面粗糙，沙发与地面接触并挤压。'});
 add(S,seg(u,.08,.25),'sofa7',{type:'block',x:390,y:305,w:170,h:82,label:'沙发',tip:'沙发仍相对地面静止。'});
 add(S,seg(u,.12,.35),'person7',{type:'person',x:220,y:314,fill:PURPLE,tip:'人用平行于地面的力向右推沙发。'});
 add(S,seg(u,.32,.6),'push7',{type:'farrow',x1:280,y1:285,x2:280+105*push,y2:285,color:ORANGE,width:5,label:'推力',lx:330,ly:260,tip:'橙色箭头：人的推力，向右。'});
 add(S,seg(u,.52,.78),'trend7',{type:'farrow',x1:370,y1:245,x2:515,y2:245,color:BLUE,width:4,dash:true,label:'相对滑动趋势向右',lx:445,ly:224,tip:'蓝色虚线：如果没有摩擦，沙发将相对地面向右滑，这就是相对运动趋势。'});
 add(S,seg(u,.66,1),'sf7',{type:'farrow',x1:440,y1:352,x2:285,y2:352,color:RED,width:5,label:'静摩擦力',lx:245,ly:388,tip:'静摩擦力与相对运动趋势方向相反。'});
});
step(12,'只要没有发生相对运动，静摩擦力大小是被动的：拉力 2 N，它就是 2 N；拉力增大到 4 N，它也增大到 4 N，始终与拉力平衡，而不是固定不变。',(S,u)=>{
 clearAll(S,u);
 const k=seg(u,.15,.85),pull=2+2*k;
 add(S,seg(u,0,.12),'intro8',text(340,82,'静摩擦力会“跟着变”','th','只要没有相对运动，静摩擦力随外力被动变化。'));
 add(S,seg(u,0,.18),'ground8',{type:'rough',x:80,y:350,w:390,tip:'水平粗糙木板。'});
 add(S,seg(u,.08,.25),'blk8',{type:'block',x:270,y:300,w:110,h:62,tip:'木块仍然静止。'});
 add(S,seg(u,.18,.4),'meter8',box(92,260,92,48,'gray','测力计','弹簧测力计示数表示拉力大小。'));
 add(S,seg(u,.25,.5),'rope8',{type:'lines',lines:[[[184,284],[215,284]]],color:GRAY,width:3,x:184,y:284,w:31,h:2,tip:'绳子和测力计沿水平方向拉木块。'});
 add(S,seg(u,.3,.58),'pull8',{type:'farrow',x1:325,y1:270,x2:325+45*k,y2:270,color:ORANGE,width:5,label:'拉力',lx:350,ly:247,tip:'拉力逐渐增大。'});
 add(S,seg(u,.48,.75),'sf8',{type:'farrow',x1:235,y1:337,x2:235-45*k,y2:337,color:RED,width:5,label:'静摩擦力',lx:195,ly:385,tip:'木块未动时，静摩擦力与拉力大小相等、方向相反。'});
 add(S,seg(u,.55,.82),'read8',box(500,180,125,105,'frame',pull.toFixed(1)+' N','拉力增大时，静摩擦力也跟着增大。'));
 add(S,seg(u,.7,1),'eq8',text(340,438,'静止时：F静 = F拉（二力平衡）','th','静摩擦力不是固定值，而是随外力被动改变。'));
});
step(12,'静摩擦力的增大有最大限度。最大静摩擦力 Fmax 在数值上等于物体即将开始运动时的拉力；实际静摩擦力 F 满足 0＜F≤Fmax。',(S,u)=>{
 clearAll(S,u);
 const gx=155,gy=390,gw=380,gh=230;
 const axes=graphAxes(gx,gy,gw,gh,'拉力 F拉','静摩擦力 F');
 add(S,seg(u,0,.2),'ax9',axes[0]);add(S,seg(u,0,.2),'ax9x',axes[1]);add(S,seg(u,0,.2),'ax9y',axes[2]);
 const xmax=10,ymax=10,Fmax=7,pts=[];for(let i=0;i<=20;i++){const xv=Fmax*i/20;pts.push([gx+gw*xv/xmax,gy-gh*xv/ymax])}
 const k=seg(u,.22,.72),n=Math.max(2,Math.floor(pts.length*k));
 add(S,seg(u,.22,.45),'rise9',{type:'lines',lines:[pts.slice(0,n)],color:RED,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'未滑动前，静摩擦力随拉力增大而增大；斜线在临界点前停止。'});
 const ycap=gy-gh*Fmax/ymax;
 add(S,seg(u,.55,.82),'capline9',{type:'lines',lines:[[[gx,ycap],[gx+gw*Fmax/xmax,ycap]]],color:ORANGE,width:3,dash:true,x:gx,y:ycap,w:gw,h:1,tip:'橙色虚线表示最大静摩擦力。'});
 add(S,seg(u,.62,.86),'capdot9',{type:'solid',x:gx+gw*Fmax/xmax,y:ycap,r:7,fill:ORANGE,label:'Fmax',tip:'物体即将开始运动时，静摩擦力达到最大值。'});
 add(S,seg(u,.78,1),'range9',text(340,455,'0 < F ≤ Fmax','th','小于等于最大限度时，物体仍可保持相对静止。'));
 add(S,seg(u,.68,1),'mean9',text(340,110,'Fmax：即将开始运动时的拉力大小','tm','教材用弹簧测力计指针下的小纸团标记最大位置。'));
});
step(13,'继续增大拉力，一旦超过最大限度，木块开始滑动；摩擦力随即变成滑动摩擦力。实验图像常见“先随拉力上升、滑动后突然变小并保持近似不变”的折线。',(S,u)=>{
 clearAll(S,u);
 const gx=105,gy=405,gw=360,gh=235;
 const xmax=12,ymax=10,Fmax=7,Fk=5;
 add(S,seg(u,0,.18),'ax10',{type:'lines',lines:[[[gx,gy],[gx,gy-gh]],[[gx,gy],[gx+gw,gy]]],color:GRAY,width:2,x:gx,y:gy-gh,w:gw,h:gh,tip:'横轴是拉力，纵轴是木块所受摩擦力大小。'});
 add(S,seg(u,0,.18),'ax10x',text(gx+gw/2,gy+28,'拉力 F拉','ts'));
 add(S,seg(u,0,.18),'ax10y',text(gx-28,gy-gh/2,'摩擦力 F','ts'));
 const p1=linePts(gx,gy,gw,gh,xmax,ymax,v=>v<=Fmax?v:NaN,16).filter(p=>Number.isFinite(p[0]));
 const rise=[];for(let i=0;i<=16;i++){const xv=Fmax*i/16;rise.push([gx+gw*xv/xmax,gy-gh*xv/ymax])}
 const k=seg(u,.15,.62),ri=Math.max(2,Math.floor(rise.length*k));
 add(S,seg(u,.15,.4),'rise10',{type:'lines',lines:[rise.slice(0,ri)],color:RED,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'静止阶段：摩擦力随拉力同步增大。'});
 const xPeak=gx+gw*Fmax/xmax,yPeak=gy-gh*Fmax/ymax,yK=gy-gh*Fk/ymax;
 const drop=seg(u,.58,.82);
 if(drop>0){const xd=xPeak+18*drop,pts=[[xPeak,yPeak],[xPeak+18,yPeak+(yK-yPeak)*drop],[gx+gw,yK]];
  add(S,1,'drop10',{type:'lines',lines:[pts],color:ORANGE,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'开始滑动后，摩擦力变为滑动摩擦力，通常比最大静摩擦力小，并近似不变。'})}
 add(S,seg(u,.7,.9),'lbl10a',text(250,195,'静摩擦：随拉力增大','tm','斜线部分满足 F静＝F拉。'));
 add(S,seg(u,.82,1),'lbl10b',text(320,314,'滑动摩擦：近似恒定','tm','水平部分是 F滑＝μF压。'));
 const bx=510+42*seg(u,.62,1);
 add(S,seg(u,.45,.7),'mini10',{type:'rough',x:485,y:265,w:155,tip:'木块一旦滑动，摩擦类型改变。'});
 add(S,seg(u,.45,.7),'minib10',{type:'block',x:bx,y:232,w:60,h:38,tip:'木块开始滑动。'});
 add(S,seg(u,.86,1),'key10',text(340,472,'“跟着变大 → 到极限 → 突然变小 → 近似不变”','th','这就是下面实验台要亲手观察的图像。'));
});
step(12,'静摩擦力有时也能充当动力。瓶子能被拿住，是靠手与瓶子间的静摩擦力向上平衡重力；倾斜传送带上的货物不打滑，也是静摩擦力沿带面向上拉住它。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'bottlebody',{type:'box',x:125,y:160,w:64,h:150,c:'frame',l1:'',tip:'瓶子有向下运动趋势。'});
 add(S,seg(u,0,.2),'t11a',text(157,90,'拿住瓶子','th','瓶子有向下滑的趋势，静摩擦力向上。'));
 add(S,seg(u,0,.2),'t11b',text(480,90,'传送带送货物','th','货物有相对带面向下滑的趋势，静摩擦力沿带面向上。'));
 add(S,seg(u,.08,.25),'bottlelabel',text(157,176,'瓶子','tm','瓶子静止，竖直方向受力平衡。'));
 add(S,seg(u,.12,.35),'hand11a',{type:'lines',lines:[[[115,190],[115,285]],[[199,190],[199,285]]],color:ORANGE,width:9,x:115,y:190,w:84,h:95,tip:'手与瓶子接触并挤压。'});
 add(S,seg(u,.32,.55),'g11',{type:'farrow',x1:157,y1:205,x2:157,y2:285,color:PURPLE,width:4,label:'重力',lx:250,ly:250,tip:'重力竖直向下。'});
 add(S,seg(u,.45,.72),'sf11a',{type:'farrow',x1:120,y1:292,x2:120,y2:198,color:RED,width:4,label:'静摩擦力',lx:75,ly:247,tip:'静摩擦力向上，阻碍瓶子相对手向下的运动趋势。'});
 add(S,seg(u,.18,.36),'belt11',{type:'lines',lines:[[[360,330],[585,180]]],color:GRAY,width:16,x:360,y:180,w:225,h:150,tip:'倾斜传送带把货物送往高处。'});
 add(S,seg(u,.25,.45),'pack11',{type:'block',x:466,y:247,w:82,h:52,label:'货物',tip:'货物相对传送带静止。'});
 add(S,seg(u,.52,.78),'sf11b',{type:'farrow',x1:430,y1:300,x2:555,y2:218,color:RED,width:4,label:'静摩擦力沿带面向上',lx:500,ly:304,tip:'静摩擦力阻碍货物相对带面向下滑的趋势。'});
 add(S,seg(u,.78,1),'note11',text(340,455,'静摩擦力不一定“拖后腿”，也能提供动力','th','关键是它阻碍相对运动趋势，而不是阻碍一切运动。'));
});

chapter('3 · 易错点回顾');
step(14,'最容易错的两点：第一，摩擦力与相对运动或相对运动趋势方向相反，不一定与物体相对地面的运动方向相反；第二，静摩擦力大小随外力变化，它不是固定值，但有最大值限制。下面到实验台亲手拉一拉。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.22),'sum1',box(75,105,245,128,'frame','① 方向看“相对”','相对谁滑动？相对谁有趋势？先确定接触面。'));
 add(S,seg(u,.18,.42),'sum2',box(360,105,245,128,'frame','② 静摩擦会被动变化','没滑动时，它随外力增大而增大，不是永远等于最大值。'));
 add(S,seg(u,.38,.62),'miniarr1',{type:'farrow',x1:140,y1:290,x2:265,y2:290,color:BLUE,width:4,dash:true,label:'相对运动 / 趋势',lx:203,ly:268,tip:'蓝色虚线表示相对运动或相对运动趋势方向。'});
 add(S,seg(u,.5,.74),'miniarr2',{type:'farrow',x1:270,y1:340,x2:145,y2:340,color:RED,width:5,label:'摩擦力',lx:205,ly:321,tip:'摩擦力方向与相对运动或趋势方向相反。'});
 add(S,seg(u,.62,.86),'mini_axes',{type:'lines',lines:[[[390,380],[390,275]],[[390,380],[575,380]]],color:GRAY,width:2,x:390,y:275,w:185,h:105,tip:'横轴是拉力，纵轴是摩擦力大小。'});
 add(S,seg(u,.62,.86),'mini_graph',{type:'lines',lines:[[[390,380],[470,300],[470,320],[575,320]]],color:RED,width:3.5,x:390,y:275,w:185,h:105,tip:'静摩擦随拉力增大，滑动后变为近似恒定的滑动摩擦。'});
 add(S,seg(u,.72,1),'mini_txt',text(485,420,'先上升，再转为近似恒定','tm','图像形状是判断摩擦类型变化的直观线索。'));
 add(S,seg(u,.3,.55),'sum1b',text(198,205,'先看接触面上的相对滑动或趋势','ts','方向判断的第一步。'));
 add(S,seg(u,.42,.65),'sum2b',text(482,205,'没滑动时，F静随外力改变','ts','它只被最大限度限制。'));
 add(S,seg(u,.82,1),'goexp',text(340,485,'到实验台：逐渐增大拉力，观察静摩擦与滑动摩擦的切换','th','拖动滑杆或按“自动增大拉力”。'));
});
