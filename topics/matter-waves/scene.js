/* 粒子的波动性和量子力学的建立 · 分步导览。所有状态都写成进度 u 的函数。 */
function mwHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function mwArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${mwHead(x2,y2,Math.atan2(dy,dx),color,8)}`;
}
registerType('mwSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('mwCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('mwArrow',(it,T,o,tp)=>`<g${o}${tp}>${mwArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`);

const MW_RED='#dc2626',MW_ORANGE='#f97316',MW_YELLOW='#eab308',MW_BLUE='#2563eb',MW_CYAN='#0891b2',MW_PURPLE='#7c3aed',MW_GREEN='#059669',MW_GRAY='#64748b',MW_DARK='#1f2937';
const mwWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const mwText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const mwCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'mwCard',x,y,w,h,rows,tip,align});
const mwArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3,dash=false)=>({type:'mwArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const mwSvg=(html,tip='')=>({type:'mwSvg',html,tip,x:0,y:0,w:680,h:540});
function mwT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function mwLine(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function mwWavePath(x,y,len,amp,nw,phase=0){
 const pts=[];for(let i=0;i<=90;i++){const xx=x+len*i/90,yy=y-amp*Math.sin(2*Math.PI*(i/90*nw)-phase);pts.push([xx,yy])}
 return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
}
/* 粒子图标：圆点表示一个实物粒子 */
function mwParticle(x,y,col,r=9,tip=''){
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="var(--border-strong)" data-tip="${esc(tip||'一个圆点表示一个实物粒子。')}"/>`;
}
/* 衍射环示意：多晶样品→同心环 */
function mwDiffractionSvg(lamNm,animate=0){
 const cx=340;
 const ringScale=lamNm/0.123; /* λ=0.123nm 时环半径≈62px，供与实验台一致的数量级 */
 let s='';
 s+=mwLine(cx,120,cx,470,MW_GRAY,2,false,.5,'电子束沿竖直方向穿过晶体。');
 /* 晶体箔片 */
 s+=`<rect x="${cx-70}" y="238" width="140" height="14" rx="4" fill="${MW_CYAN}" opacity=".25" stroke="${MW_CYAN}" stroke-width="1.5" data-tip="${esc('多晶样品（铝箔/镍晶体）：无数小晶粒随机取向，等价于产生各个方向的衍射。')}"/>`;
 s+=mwT(cx-80,245,'多晶样品','ts','end','多晶样品使各个方向都可能发生衍射，所以屏上是环而不是条纹。');
 /* 入射电子束 */
 const off=Math.sin(animate*6)*4;
 for(let i=0;i<4;i++){
  const yy=150+i*26;
  s+=mwParticle(cx+off,yy,MW_BLUE,7,'电子：带负电的实物粒子。');
 }
 s+=`<path d="${mwWavePath(cx+30,196,110,10,3,animate*4)}" fill="none" stroke="${MW_CYAN}" stroke-width="2.4" opacity=".8" data-tip="${esc('随电子一起运动的德布罗意波（示意）。')}"/>`;
 /* 衍射环：3 圈 */
 for(let k=1;k<=3;k++){
  const rr=62*ringScale*k*(0.92+0.08*Math.sin(animate*5+k));
  if(rr>200)break;
  s+=`<ellipse cx="${cx}" cy="400" rx="${rr}" ry="${rr*0.42}" fill="none" stroke="${k===1?MW_ORANGE:MW_PURPLE}" stroke-width="${3.4-k*.5}" opacity="${.85-k*.15}" stroke-dasharray="${k===2?'5 4':''}" data-tip="${esc('衍射环：电子波与晶格发生衍射留下的亮环，图样由大量电子逐个积累而成。')}"/>`;
 }
 /* 探测屏 */
 s+=mwLine(180,400,500,400,MW_DARK,4,false,1,'电子打在探测屏上留下亮点。');
 s+=mwT(cx,430,`λ = ${lamNm.toFixed(3)} nm → 环半径随 λ 增大`,`th`);
 s+=mwT(cx,456,'衍射图样只在“电子确实有波动性”时才会出现','ts');
 return s;
}
/* 波粒二象性对比卡：同一粒子两种图像 */
function mwDualSvg(cx,cy,pcol='#2563eb'){
 let s=`<circle cx="${cx-58}" cy="${cy-30}" r="10" fill="${pcol}" stroke="var(--border-strong)" data-tip="${esc('粒子图像：一个个离散的粒子。')}"/>`;
 s+=mwT(cx-58,cy-52,'粒子性','th','middle','能被偏转、能留下痕迹——粒子的一面。');
 s+=`<path d="${mwWavePath(cx-150,cy+34,184,10,4,0)}" fill="none" stroke="${MW_ORANGE}" stroke-width="3" data-tip="${esc('波动图像：德布罗意波，概率分布意义上的波。')}"/>`;
 s+=mwT(cx+10,cy+64,'波动性','th','middle','能发生干涉、衍射——波的一面。');
 s+=mwT(cx,cy+94,'λ = h/p','th','middle','两种图像由同一个动量 p 联系。');
 return s;
}
/* 量子力学时间线（诞生年份） */
function mwTimelineSvg(items,x,y,w){
 const cols={0:MW_RED,1:MW_ORANGE,2:MW_YELLOW,3:MW_BLUE,4:MW_PURPLE,5:MW_GREEN,6:MW_CYAN};
 let s=mwLine(x,y,x+w,y,MW_GRAY,2.5);
 s+=mwArrowSvg(x+w,y,x+w+16,y,MW_GRAY,2.5);
 items.forEach((it,i)=>{
  const xx=x+18+i*(w-36)/(items.length-1||1);
  const col=cols[i%7];
  s+=`<circle cx="${xx}" cy="${y}" r="7" fill="${col}" stroke="var(--surface)" stroke-width="2"/>`;
  s+=mwT(xx,y-16,it.year,'th','middle',it.tip);
  s+=mwT(xx,y+30,it.name,'tm','middle',it.tip);
 });
 return s;
}

chapter('1 · 实物粒子也有波动性？');
step(13,'光的双缝干涉和光电效应告诉我们：光既有波动性，又有粒子性，具有波粒二象性。那么电子、质子这些实物粒子呢？它们能被电场和磁场偏转、能在荧光屏上留下一个个亮点，显然是粒子。1924 年，法国物理学家德布罗意提出了一个大胆的猜想：实物粒子也具有波动性。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.05,.2),'intro1',mwSvg(
  mwLine(90,150,590,150,MW_GRAY,2,false,.5,'中间一条线只是版面分隔，不表示任何物理路径。')+
  mwParticle(140,110,MW_YELLOW,9,'光子：既表现出干涉、衍射（波动性），又表现出光电效应（粒子性）。')+
  mwParticle(540,110,MW_BLUE,9,'电子：能被电场磁场偏转、能在荧光屏上留下亮点——先看它的粒子性。')+
  mwWavePath(200,190,280,14,4,0)+
  mwT(340,236,'光：干涉、衍射 → 波动性；光电效应 → 粒子性','th','middle','波粒二象性是本节出发点。')+
  mwT(340,268,'实物粒子是否也会同时具有波动性？','th','middle','这是德布罗意要回答的问题。'),
 '波粒二象性已被光的实验确认；实物粒子是否也有波动性当时是开放问题。'));
 add(S,seg(u,.4,.6),'q1',mwCard(340,360,600,72,['问题：电子、质子、原子……它们只有粒子性吗？','1924 年德布罗意把波粒二象性推广到了实物粒子'],'德布罗意的工作建立在对光的波粒二象性、玻尔氢原子理论和相对论的深入研究之上。'));
 add(S,seg(u,.66,.94),'bridge1',mwText(340,470,'答案藏在一个简洁的关系式里：λ = h/p','th','h 是普朗克常量，p 是粒子的动量。下一步看这个公式怎么来的。'));
});
step(13,'德布罗意写道：“整个 19 世纪以来，在光学上，与波动方面的研究相比，忽视了粒子方面的研究；而在实物粒子的研究上，是否发生了相反的错误呢？”他提出假设：每一个运动的粒子都与一个对应的波相联系。粒子的能量 ε 和动量 p 与它所对应的波的频率 ν 和波长 λ 之间，遵从 ε=hν、λ=h/p。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.05,.2),'quote2',mwCard(340,120,620,96,['德布罗意的假设（1924）','每一个运动的粒子都与一个对应的波相联系','把光学上“忽视粒子”的错误，在实物粒子上反过来修正'],'他把波粒二象性从光推广到一切实物粒子。'));
 add(S,seg(u,.24,.46),'form2a',mwCard(205,290,300,110,['关系一','ε = hν','粒子能量 ε ↔ 波频率 ν'],'ε 是粒子能量，ν 是对应波的频率。'));
 add(S,seg(u,.42,.64),'form2b',mwCard(475,290,300,110,['关系二','λ = h/p','粒子动量 p ↔ 波长 λ'],'λ 是德布罗意波的波长，h=6.62607015×10⁻³⁴ J·s。'));
 add(S,seg(u,.66,.9),'link2',mwSvg(mwDualSvg(340,430),'粒子和波不是两个东西，而是同一实物粒子的两种描述，由动量 p 联系。'));
 add(S,seg(u,.9,1),'note2',mwText(340,548,'动量 p 越大，波长 λ 越短——这是后面所有估算的钥匙','tm'));
});
step(13,'这种与实物粒子相联系的波，后来被称为德布罗意波，也叫物质波。注意：它不是像绳子上的波那样需要介质传播的机械波，而是对粒子运动规律的波动性描述。1924 年的假说能不能“站得住脚”，当时无法靠争论判定——唯一的裁判是实验。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.06,.2),'name3',mwCard(340,140,560,80,['德布罗意波 = 物质波（matter wave）','λ = h/p'],'粒子的能量、动量与对应波的频率、波长一一对应。'));
 add(S,seg(u,.24,.44),'how3a',mwSvg(`<circle cx="150" cy="250" r="26" fill="${MW_BLUE}" stroke="var(--border-strong)"/><circle cx="150" cy="250" r="44" fill="none" stroke="${MW_GRAY}" stroke-width="1.4" stroke-dasharray="4 4"/>${mwT(150,306,'粒子图像','th','middle','离散、可计数。')}`,'一个电子是一个粒子。'));
 add(S,seg(u,.24,.44),'how3b',mwSvg(`<path d="${mwWavePath(420,250,190,20,4,0)}" fill="none" stroke="${MW_ORANGE}" stroke-width="3.2"/>${mwT(515,306,'波动图像','th','middle','连续、可叠加、会衍射。')}`,'德布罗意波描述粒子的波动性。'));
 add(S,seg(u,.5,.74),'judge3',mwCard(340,380,620,88,['假说对不对，只能由实验判定','检验思路：如果电子真有波动性，它就应该像 X 射线穿过晶体那样发生衍射'],'光的干涉和衍射是光具有波动性的有力证据；同样的标准也适用于电子。'));
 add(S,seg(u,.8,.96),'bridge3',mwText(340,486,'关键线索：电子的德布罗意波长，与 X 射线的波长数量级相近','th','下一步看这个巧合为什么重要。'));
});
step(13,'电子的德布罗意波长与 X 射线波长具有相近的数量级。X 射线穿过晶体时会发生明显的衍射。于是检验方案很清楚：如果电子、质子等实物粒子真的具有波动性，它们就应该像光波那样也能发生干涉和衍射。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.05,.22),'xray4',mwSvg(
  `<rect x="120" y="180" width="440" height="60" rx="8" fill="${MW_PURPLE}" opacity=".12" stroke="${MW_PURPLE}" stroke-width="1.6" data-tip="${esc('晶体：原子规则排列，间距约 0.1 nm 量级，正好能让 X 射线和电子波衍射。')}"/>`+
  mwLine(340,110,340,175,MW_GRAY,2,false,.4)+
  `<path d="${mwWavePath(250,140,180,12,4,0)}" fill="none" stroke="${MW_PURPLE}" stroke-width="3" data-tip="${esc('X 射线：波长约 0.01～10 nm，与电子德布罗意波长相近。')}"/>`+
  mwT(340,268,'X 射线穿过晶体会明显衍射——这是已知事实','th','middle','它的波长和电子的物质波长在同一数量级。')+
  mwT(340,298,'同一套实验思路搬到电子身上：让电子束穿过晶体，看是否也衍射','tm','middle','若电子有波动性，就应该看到衍射图样。'),
 'X 射线衍射是晶体学的经典实验；电子波长与它相近，所以同样的晶体可以用来检验电子波动性。'));
  add(S,seg(u,.5,.74),'logic4',mwCard(340,390,600,80,['演绎：电子若是波 → 穿过晶体应衍射','演绎：电子若只是粒子 → 只会被晶格散射、不会形成衍射环'],'实验结果将裁决这个二选一。'));
 add(S,seg(u,.78,.95),'who4',mwText(340,482,'1927 年，戴维森和 G. P. 汤姆孙分别做了这个实验','th','一个用单晶，一个用多晶。'));
});
step(13,'1927 年，戴维森和 G. P. 汤姆孙分别用单晶和多晶做了电子束衍射实验，得到了衍射图样——电子束穿过晶体后在屏上留下同心圆环，正是波动性的标志。在后来的实验中，人们还进一步观测到了电子德布罗意波的干涉条纹。',(S,u)=>{
 mwWipe(S,u);
 const anim=u*Math.PI*8;
 const lam=0.123*Math.pow(10,(E(seg(u,.15,.85))-.5)*0.7); /* λ 在约 0.055～0.275 nm 间演示，环始终可见 */
 add(S,seg(u,.05,.55),'exp5',mwSvg(mwDiffractionSvg(lam,anim),'电子束穿过多晶样品后在屏上留下衍射环；环半径随波长增大。'));
 add(S,seg(u,.58,.78),'result5',mwCard(340,120,620,70,['实验结果：屏上出现衍射环','这正是“电子有波动性”的预言'],'衍射图样由大量电子逐个积累形成；每个电子落点看似随机，合起来却显出环状分布。'));
 add(S,seg(u,.8,.95),'interf5',mwText(340,512,'后来人们还观测到电子德布罗意波的干涉条纹——证据进一步加强','tm'));
});
step(13,'除电子以外，后来还陆续证实了中子、质子以及原子、分子的波动性。对这些粒子，ε=hν、λ=h/p 的关系同样正确。也就是说，电子、质子、原子等粒子不但具有粒子的性质，而且具有波动的性质——和光一样，它们也具有波粒二象性。',(S,u)=>{
 mwWipe(S,u);
 const particles=[['电子','e⁻',MW_BLUE],['质子','p',MW_RED],['中子','n',MW_GREEN],['氦原子核','α',MW_PURPLE],['碳原子','C',MW_CYAN]];
 particles.forEach((p,i)=>{
  const xx=110+i*115,yy=170;
  const a=seg(u,.1+i*.08,.4+i*.08);
  add(S,a,'pt6'+i,mwSvg(
   `<circle cx="${xx}" cy="${yy}" r="11" fill="${p[2]}" stroke="var(--border-strong)" data-tip="${esc(p[0]+'：实物粒子。')}"/>`+
   `<path d="${mwWavePath(xx-46,yy+34,92,8,3,0)}" fill="none" stroke="${MW_ORANGE}" stroke-width="2.6" data-tip="${esc('它的德布罗意波（示意）。')}"/>`+
   mwT(xx,yy+66,p[0],'th','middle','都被证实具有波动性。'),
  p[0]+'的波动性后来都被实验证实。'));
 });
 add(S,seg(u,.62,.86),'dual6',mwSvg(mwDualSvg(340,340),'实物粒子：既有粒子性（能偏转、能计数），又有波动性（能衍射、干涉）。'));
 add(S,seg(u,.86,1),'sum6',mwCard(340,478,600,50,['波粒二象性不再是光的专利','它是所有微观粒子的普遍性质'],'德布罗意 1929 年获诺贝尔物理学奖；戴维森和 G. P. 汤姆孙因证实电子波动性获 1937 年诺贝尔物理学奖——G. P. 汤姆孙的父亲 J. J. 汤姆孙因发现电子获 1906 年诺贝尔奖，父子两代都为物质波作出贡献。'));
});
step(13,'那么宏观物体的波动性呢？根据 λ=h/p，质量越大、运动越快，波长越短。一个质量 0.01 kg、速度 300 m/s 的子弹，德布罗意波长只有 2.2×10⁻³⁴ m，比原子核还小十几个数量级，根本无法观察；而一个原来静止的电子经 100 V 电压加速后，波长约 0.12 nm，和原子尺度相当——所以电子的波动性可以被看到。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.06,.22),'bullet7',mwCard(170,140,290,120,['子弹','m = 0.01 kg','v = 300 m/s','λ = h/(mv) ≈ 2.2×10⁻³⁴ m'],'远小于任何可测尺度，波动性不可观察。'));
 add(S,seg(u,.18,.36),'arrow7',mwArrow(335,200,345,200,MW_GRAY,'', '质量大 → 动量大 → 波长极短',-4,-30,3));
 add(S,seg(u,.34,.5),'elec7',mwCard(510,140,290,120,['电子（100 V 加速）','m = 9.11×10⁻³¹ kg','v ≈ 5.9×10⁶ m/s','λ ≈ 0.12 nm'],'与原子尺度相当，波动性可观察。'));
 add(S,seg(u,.52,.74),'ratio7',mwSvg(
  mwLine(90,330,590,330,MW_GRAY,2,false,.5,'对数标尺示意：每格大致差一个数量级（不是精确刻度）。')+
  mwLine(120,318,120,342,MW_RED,3)+mwT(120,362,'子弹 λ≈10⁻³⁴ m','th','middle','波长短到没有任何实验能分辨。')+
  mwLine(560,306,560,354,MW_GRAY,4)+mwT(560,382,'电子 λ≈10⁻¹⁰ m','th','middle','正好落在晶格能衍射的尺度。')+
  mwT(340,300,'差约 24 个数量级','th','middle','这就是“微观可观察、宏观不可观察”的原因。'),
 '数量级对比是定性示意，重点是差距的巨大。'));
 add(S,seg(u,.78,.94),'rule7',mwText(340,438,'微观粒子：λ 与原子、晶格尺度相当 → 波动性可观察','th','上面一条。'));
 add(S,seg(u,.82,.98),'rule7b',mwText(340,468,'宏观物体：λ 比一切尺度都小 → 完全看不出波动性','th','下面一条。'));
});
chapter('2 · 从物质波到量子力学');
step(13,'物质波证实后，人们意识到微观世界需要一套新理论。19、20 世纪之交，黑体辐射、光电效应、氢原子光谱等许多问题都是经典物理学无法解释的——微观世界的规律可能与宏观世界完全不同。普朗克、爱因斯坦、玻尔等人的早期量子论各自成功，但都只针对具体问题；有意思的是，它们都离不开普朗克常量 h。',(S,u)=>{
 mwWipe(S,u);
 const theories=[['黑体辐射','ε=hν'],['光电效应','E=hν'],['康普顿散射','Δλ=h(1−cosθ)/(mc)'],['玻尔氢原子','能级量子化'],['物质波假说','λ=h/p']];
 theories.forEach((t,i)=>{
  const xx=105+i*117;
  add(S,seg(u,.08+i*.09,.34+i*.09),'th8'+i,mwCard(xx,180,105,120,[t[0],t[1]],'都成功解释了各自的问题，但都是针对具体现象的“早期量子论”。','middle'));
 });
 add(S,seg(u,.66,.88),'key8',mwCard(340,360,600,80,['共同点：普朗克常量 h 在每个理论中都起关键作用','预示：这些理论背后存在统一描述微观世界的普遍规律'],'这就是量子力学要完成的任务。'));
 add(S,seg(u,.9,1),'into8',mwText(340,462,'20 世纪 20 年代，人们成功建立了这种普遍性理论','th','两条路线几乎同时出现。'));
});
step(13,'1925 年，德国物理学家海森堡和玻恩等人对玻尔的氢原子理论进行推广和改造，建立了矩阵力学，很快就能适用于更普遍的情况。1926 年，奥地利物理学家薛定谔提出了物质波满足的方程——薛定谔方程，把它应用于氢原子就能很容易得到氢原子光谱公式，这个理论因关键是物质波而被称为波动力学。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.05,.2),'heis9',mwCard(205,160,300,130,['1925 · 矩阵力学','海森堡、玻恩等','推广玻尔理论','适用于更普遍的系统'],'从量子化条件出发的矩阵方法。'));
 add(S,seg(u,.05,.2),'sch9',mwCard(475,160,300,130,['1926 · 波动力学','薛定谔','物质波满足的方程','应用于氢原子即得光谱公式'],'从波动性出发的微分方程方法。'));
 add(S,seg(u,.28,.52),'eq9',mwCard(340,320,560,74,['1926 年：薛定谔和美国物理学家埃卡特证明','波动力学和矩阵力学在数学上是等价的','它们是同一种理论的两种表达方式'],'两条路线殊途同归。'));
 add(S,seg(u,.58,.84),'wave9',mwSvg(
  `<path d="${mwWavePath(230,420,220,26,4,0)}" fill="none" stroke="${MW_CYAN}" stroke-width="3" data-tip="${esc('薛定谔方程描写的物质波：波函数的模平方给出粒子出现的概率分布。')}"/>`+
  mwT(340,470,'波函数 Ψ：它的物理意义（概率诠释）由玻恩给出','th','middle','本节只要求知道存在这套理论，不展开数学形式。')+
  mwT(340,498,'“猫既是死又是活”的著名比喻就出自薛定谔对波函数诠释的思考','tm','middle','仅作趣闻，不是本节要求掌握的内容。'),
 '薛定谔方程的具体形式超出本节范围，这里只保留史实脉络。'));
 add(S,seg(u,.88,1),'per9',mwText(340,528,'随后数年，在玻恩、狄拉克、泡利等人共同努力下理论被逐步完善','tm'));
});
step(13,'在以玻恩、海森堡、薛定谔以及英国的狄拉克和奥地利的泡利为代表的众多物理学家的共同努力下，描述微观世界行为的理论被逐步完善并最终完整地建立起来。它继承了早期量子论的成功之处，克服了其困难和局限，取代了早期量子论，成为统一描述微观世界物理规律的普遍性理论——量子力学。',(S,u)=>{
 mwWipe(S,u);
 const ppl=[['玻恩','概率诠释'],['海森堡','矩阵力学'],['薛定谔','波动力学'],['狄拉克','相对论量子力学'],['泡利','泡利不相容原理'],['玻尔','早期量子论奠基']];
 ppl.forEach((p,i)=>{
  const xx=80+i*104,yy=150;
  add(S,seg(u,.1+i*.08,.4+i*.08),'pp10'+i,mwCard(xx,yy,96,86,[p[0],p[1]],'量子力学的建立是几十位物理学家约 30 年共同努力的结果。','middle'));
 });
 add(S,seg(u,.62,.84),'def10',mwCard(340,320,620,86,['量子力学（quantum mechanics）','统一描述微观世界物理规律的普遍性理论','与相对论并列为 20 世纪物理学两大支柱'],'量子力学和相对论的创立，是 20 世纪物理学的两个主要进展。'));
 add(S,seg(u,.86,1),'sov10',mwText(340,420,'1927 年 10 月，第五届索尔维物理会议在布鲁塞尔召开：29 位参会者中 17 人后来获得诺贝尔奖','th','量子力学大厦基本建成之年，顶尖物理学家齐聚一堂。'));
});
step(13,'量子力学被应用到众多具体物理系统中，结果与实验符合得很好。它推动了核物理和粒子物理——人们认识了原子核、基本粒子的结构，核反应堆的核能由此被利用；推动了原子分子物理和光学——激光、核磁共振、原子钟相继诞生；推动了固体物理——晶体管、集成电路、半导体发光和超导。',(S,u)=>{
 mwWipe(S,u);
 const tech=[
  ['核反应堆','1942','核能发电'],
  ['晶体管','1948','信息时代起点'],
  ['原子钟','1949','卫星定位核心部件'],
  ['电子显微镜','1931','看清微观结构'],
  ['激光','1960','全球光纤通信'],
  ['发光二极管','1962','半导体照明'],
  ['核磁共振','1938','医学诊断'],
  ['巨磁阻存储','20 世纪 90 年代','高性能信息存储']
 ];
 tech.forEach((t,i)=>{
  const col=i%4,row=Math.floor(i/4);
  const xx=105+col*155,yy=140+row*105;
  add(S,seg(u,.06+i*.07,.4+i*.07),'tc11'+i,mwCard(xx,yy,140,88,[t[0],t[1],t[2]],'教材表格《量子力学推动的若干重要技术的诞生年份》。','middle'));
 });
 add(S,seg(u,.62,.86),'ein11',mwCard(340,410,600,64,['爱因斯坦评核能：“这是人们第一次利用太阳以外的能量。”','量子力学与相对论共同构成了 20 世纪以来物理学的基础'],'技术只是量子力学的果实，它的真正价值是揭示微观世界的规律。'));
 add(S,seg(u,.88,1),'more11',mwText(340,506,'核磁共振技术被广泛用于化学、生物研究和医学诊断；卫星定位的核心部件就是原子钟','tm'));
});
step(13,'回顾本节：德布罗意 1924 年提出物质波假说 λ=h/p；1927 年电子衍射和干涉实验证实了电子的波动性，中子、质子、原子、分子随后也被证实；海森堡矩阵力学和薛定谔波动力学殊途同归，经过玻恩、狄拉克、泡利等人完善，建立起统一描述微观世界的量子力学；激光、原子钟、核磁共振、晶体管、核反应堆等现代技术都由此发展。',(S,u)=>{
 mwWipe(S,u);
 add(S,seg(u,.05,.2),'s1',mwCard(170,140,280,96,['① 物质波','λ = h/p','ε = hν'],'1924 年德布罗意假说。'));
 add(S,seg(u,.16,.32),'s2',mwCard(510,140,280,96,['② 实验证实','1927 电子衍射环','干涉条纹随后观测到'],'戴维森、G. P. 汤姆孙获 1937 年诺奖。'));
 add(S,seg(u,.3,.47),'s3',mwCard(170,290,280,96,['③ 数量级','子弹 λ≈10⁻³⁴ m','电子 λ≈0.12 nm'],'微观可观察，宏观不可观察。'));
 add(S,seg(u,.42,.6),'s4',mwCard(510,290,280,96,['④ 量子力学','矩阵力学 ≡ 波动力学','玻恩·狄拉克·泡利完善'],'统一描述微观世界的理论。'));
 add(S,seg(u,.62,.86),'s5',mwCard(340,420,600,70,['应用：核能、激光、原子钟、核磁共振、晶体管、集成电路','“一步一重天，百步上云端”——量子力学仍在推动人类探索自然'],'量子力学与相对论是 20 世纪物理学两大支柱。'));
 add(S,seg(u,.88,1),'go',mwText(340,512,'接下来在实验台亲自计算波长、看电子衍射环怎样随速度变化','th','重点体会 λ=h/p 的数量级差异。'));
});
