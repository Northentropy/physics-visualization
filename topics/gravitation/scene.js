/* 万有引力定律 · 分步导览。状态随时间逐帧重建，运动位置写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.stroke?`<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.stroke}" stroke-width="2"/>`:''}${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,it.lc??'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
/* 彩色直箭头：红色表示引力/向心力，绿色表示速度。箭头起点精确放在受力或运动物体上。 */
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('formulaCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('apple',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="#dc2626"/><path d="M${it.x} ${it.y-it.r+2} Q${it.x+4} ${it.y-it.r-8} ${it.x+10} ${it.y-it.r-9}" fill="none" stroke="#166534" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="${it.x+8}" cy="${it.y-it.r-6}" rx="7" ry="3.4" fill="#16a34a" transform="rotate(-24 ${it.x+8} ${it.y-it.r-6})"/>${it.label?T(it.x,it.y+it.r+17,it.label,'ts'):''}</g>`,{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2',YELLOW='#f59e0b';
const wipe=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const circlePts=(cx,cy,r,a0=0,a1=Math.PI*2,n=64)=>{const a=[];for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;a.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return a};
const polar=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
const tangentUnit=(a,dir=1)=>[-Math.sin(a)*dir,Math.cos(a)*dir];
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly,width)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly,width});
const lineObj=(lines,color,width,tip,dash=false)=>({type:'lines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const fcard=(x,y,w,h,s,sub,tip)=>({type:'formulaCard',x,y,w,h,s,sub,tip});
const body=(x,y,r,fill,label,tip,more={})=>({type:'solid',x,y,r,fill,label,tip,...more});
function orbitScene(S,u,prefix,cx,cy,r,ang,planetColor=BLUE){
 add(S,seg(u,0,.18),prefix+'orbit',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.1,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'教材简化模型：把行星绕太阳的运动看作匀速圆周运动。'});
 add(S,seg(u,0,.18),prefix+'sun',body(cx,cy,32,YELLOW,'太阳','太阳位于圆心。图中大小和距离不按真实比例。',{ly:cy+52}));
 const[x,y]=polar(cx,cy,r,ang);
 add(S,seg(u,.1,.26),prefix+'planet',body(x,y,12,planetColor,'行星','绕太阳运动的行星。',{ly:y+32}));
 return[x,y];
}

chapter('1 · 太阳与行星间的引力');
step(12,'各行星都围绕太阳运行。是什么原因使行星绕太阳运动？牛顿把“速度方向改变也需要力”想清楚后，把行星的向心加速度和太阳对行星的引力联系起来。',(S,u)=>{
 wipe(S,u);
 const cx=340,cy=278,r=142,ang=-Math.PI/2+seg(u,.05,.9)*Math.PI*1.35;
 const[x,y]=orbitScene(S,u,'s1',cx,cy,r,ang);
 const[tx,ty]=tangentUnit(ang,1);
 add(S,seg(u,.35,.58),'v1',carrow(x,y,x+tx*66,y+ty*66,GREEN,'v','绿色箭头表示行星速度，沿切线方向。',14,-8));
 add(S,seg(u,.52,.78),'f1',carrow(x,y,x+(cx-x)/r*66,y+(cy-y)/r*66,RED,'F','红色箭头表示引力，从行星出发，沿行星与太阳的连线指向太阳。',14,10));
 add(S,seg(u,.72,1),'q1',fcard(340,474,480,68,'是什么力让行星不沿直线飞走？','它应当指向圆心（太阳）','行星速度方向不断改变，因此一定有力的作用。'))});

step(13,'先把行星绕太阳的运动看作匀速圆周运动。设行星质量为 m、速率为 v、到太阳的距离为 r；正是太阳与行星间的引力提供向心力，方向沿二者连线。',(S,u)=>{
 wipe(S,u);
 const cx=265,cy=286,r=126,ang=-2.3+seg(u,.08,.86)*Math.PI*1.15;
 const[x,y]=orbitScene(S,u,'s2',cx,cy,r,ang);
 const[tx,ty]=tangentUnit(ang,1);
 add(S,seg(u,.25,.45),'v2',carrow(x,y,x+tx*58,y+ty*58,GREEN,'v','行星速度沿切线。',12,-8));
 add(S,seg(u,.38,.62),'f2',carrow(x,y,x+(cx-x)/r*66,y+(cy-y)/r*66,RED,'F','引力提供向心力，方向沿行星与太阳的连线、指向太阳。',12,10));
 add(S,seg(u,.18,.4),'known2',fcard(535,135,220,70,'行星质量 m','速率 v · 距离 r','m、v、r 的含义与教材推导相同。'));
 add(S,seg(u,.5,.75),'cent2',fcard(535,246,220,76,'F = m v² / r','匀速圆周运动的向心力','这是上一章圆周运动中的向心力表达式。'));
 add(S,seg(u,.78,1),'dir2',fcard(535,362,220,72,'方向：沿连线指向太阳','引力提供向心力','红色箭头的方向就是教材图 7.2-1 中的方向。'))});

step(13,'天文观测容易测的是公转周期 T，而不是速率 v。匀速圆周运动中 v = 2πr/T，把它代入向心力公式，整理得到 F = 4π²mr/T²。',(S,u)=>{
 wipe(S,u);
 const cx=238,cy=290,r=122,frac=seg(u,.08,.78),ang=-Math.PI/2+frac*Math.PI*2*.72;
 const[x,y]=orbitScene(S,u,'s3',cx,cy,r,ang);
 add(S,seg(u,.2,.42),'one3',lineObj([circlePts(cx,cy,r,-Math.PI/2,ang,36)],ORANGE,5,'橙色圆弧表示行星在一段时间内走过的路程。'));
 add(S,seg(u,.3,.5),'T3',text(cx,cy-r-34,'公转一周的时间：T','tm','周期 T 可以由天文观测得到。'));
 const fy=112,gap=88;
 add(S,seg(u,.1,.28),'eq31',fcard(525,fy,230,64,'F = m v² / r','从向心力开始','上一步已经得到。'));
 add(S,seg(u,.28,.5),'eq32',fcard(525,fy+gap,230,64,'v = 2πr / T','匀速圆周运动一周的路程 ÷ 时间','一周弧长是 2πr，时间是 T。'));
 add(S,seg(u,.55,.82),'eq33',fcard(525,fy+gap*2,230,70,'F = 4π²mr / T²','代入并整理','把 v=2πr/T 平方后代入 F=mv²/r。'));
 add(S,seg(u,.82,1),'note3',text(525,390,'现在式子里出现了可测的周期 T','tm','教材正是这样改写的。'))});

step(14,'再由开普勒第三定律 r³/T² = k，可写成 T² = r³/k。代入上式，得到 F = 4π²k·m/r²；对绕太阳运行的各行星，4π²k 相同，所以 F 与 m 成正比、与 r² 成反比。',(S,u)=>{
 wipe(S,u);
 const y=112,gap=88;
 add(S,seg(u,.05,.25),'eq41',fcard(340,y,430,64,'开普勒第三定律：r³ / T² = k','同一太阳系的行星，k 相同','k 与行星无关，这是关键。'));
 add(S,seg(u,.22,.43),'eq42',fcard(340,y+gap,430,64,'T² = r³ / k','把开普勒第三定律变形','教材采用的代入形式。'));
 add(S,seg(u,.42,.65),'eq43',fcard(340,y+gap*2,430,68,'F = 4π²k · m / r²','4π²k 对各行星都相同','代入 F=4π²mr/T² 后整理。'));
 add(S,seg(u,.68,.9),'prop4',fcard(340,424,430,72,'F ∝ m / r²','质量越大引力越大；距离平方越大引力越小','这里只推出与行星质量 m 和距离 r 的关系。'));
 /* 用小图强调距离是太阳到行星的距离 */
 add(S,seg(u,.58,.78),'miniSun4',body(140,486,20,YELLOW,'太阳','太阳。',{ly:520}));
 add(S,seg(u,.58,.78),'miniP4',body(255,486,8,BLUE,'行星','行星。',{ly:514}));
 add(S,seg(u,.62,.82),'miniR4',lineObj([[[140,486],[255,486]]],BLUE,2.4,'蓝色线段表示太阳与行星间的距离 r。'));
 add(S,seg(u,.66,.86),'miniRL4',text(198,466,'r','tm','太阳与行星间的距离。'))});

step(13,'力的作用是相互的：太阳吸引行星，行星也同样吸引太阳。太阳和行星在引力中的地位完全相当；教材由这种相互地位的对称性进一步推广，认为引力还应与太阳质量 m太 成正比，写成等式就是 F = G m太m/r²。',(S,u)=>{
 wipe(S,u);
 const sy=274,sx=245,px=445;
 add(S,seg(u,0,.2),'sun5',body(sx,sy,38,YELLOW,'太阳 m太','太阳质量记作 m太。',{ly:sy+62}));
 add(S,seg(u,0,.2),'planet5',body(px,sy,17,BLUE,'行星 m','行星质量记作 m。',{ly:sy+43}));
 add(S,seg(u,.12,.3),'r5',lineObj([[[sx,sy],[px,sy]]],GRAYC,2.2,'二者间距 r。',true));
 add(S,seg(u,.12,.3),'rl5',text((sx+px)/2,sy-20,'r','tm','太阳与行星间的距离。'));
 add(S,seg(u,.3,.52),'fp5',carrow(px,sy,px-76,sy,RED,'太阳吸引行星','红色箭头从行星出发，指向太阳。',-16,-14));
 add(S,seg(u,.48,.72),'fs5',carrow(sx,sy,sx+76,sy,RED,'行星吸引太阳','牛顿第三定律：行星也以大小相等的力吸引太阳。箭头从太阳出发。',16,20));
 add(S,seg(u,.58,.8),'third5',fcard(340,102,420,64,'力的作用是相互的','对称性推广 · 不是严格证明','这是教材由对称性进一步推广到乘积关系的启发式理由，不是单靠牛顿第三定律完成的严格证明。'));
 add(S,seg(u,.78,1),'law50',fcard(340,444,430,76,'F = G m太m / r²','G 与太阳、行星都没有关系','太阳与行星间引力的方向沿二者连线。'))});

chapter('2 · 月—地检验');
step(13,'地球绕太阳运动，月球绕地球运动；地球对树上苹果的吸引力，和天体之间的引力是同一种性质的力吗？牛顿用“月—地检验”回答这个问题。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'earth6',body(250,300,35,BLUE,'地球','地球吸引月球，也吸引苹果。',{ly:358}));
 const mx=250+150*Math.cos(-.7+seg(u,.1,.8)*.9),my=300+112*Math.sin(-.7+seg(u,.1,.8)*.9);
 add(S,seg(u,.08,.25),'moonOrb6',{type:'lines',lines:[circlePts(250,300,150,0,Math.PI*2,64).map(p=>[p[0],300+(p[1]-300)*.75])],color:GRAYC,width:1.8,dash:true,x:100,y:188,w:300,h:225,tip:'月球绕地球运动的示意轨道，不按真实比例。'});
 add(S,seg(u,.1,.28),'moon6',body(mx,my,12,'#cbd5e1','月球','月球绕地球运动。',{ly:my+31}));
 add(S,seg(u,.2,.42),'fmoon6',carrow(mx,my,mx+(250-mx)*.42,my+(300-my)*.42,RED,'F','地球对月球的引力。',-8,12));
 /* 树和苹果 */
 add(S,seg(u,.08,.28),'tree6',lineObj([[[500,375],[500,278]],[[500,304],[456,270]],[[500,318],[544,282]],[[462,270],[538,270]]],GRAYC,5,'树的示意。'));
 add(S,seg(u,.32,.5),'apple6',{type:'apple',x:535,y:278,r:11,label:'苹果',tip:'从树上落下的苹果受到地球引力。'});
 add(S,seg(u,.5,.68),'fapple6',carrow(535,278,535,342,RED,'F','苹果受到的引力指向地心方向；示意图中简化为向下。',-8,12));
 add(S,seg(u,.68,1),'question6',fcard(340,112,490,74,'它们是同一种性质的力吗？','太阳—行星 · 地球—月球 · 地球—苹果','这是月—地检验要回答的问题。'))});

step(14,'假设它们满足同一种平方反比规律。月球绕地球做圆周运动时 a月 = Gm地/r²；苹果自由落体时 a苹 = Gm地/R²。两式相除，质量 m地 和 G 都消去，得到 a月/a苹 = R²/r²。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'earth7',body(188,292,34,BLUE,'地球','地球质量 m地。',{ly:344}));
 add(S,seg(u,.08,.28),'moon7',body(508,292,13,'#cbd5e1','月球','月球到地心的距离是 r。',{ly:321}));
 add(S,seg(u,.14,.34),'rline7',lineObj([[[188,292],[508,292]]],BLUE,2.4,'r：地球中心与月球中心的距离。'));
 add(S,seg(u,.18,.38),'rlab7',text(348,270,'r','tm','地球中心与月球中心的距离。'));
 add(S,seg(u,.12,.34),'apple7',{type:'apple',x:188,y:242,r:10,tip:'苹果到地心的距离近似为地球半径 R。'});
 add(S,seg(u,.2,.38),'appleLab7',text(224,240,'苹果','tm','苹果到地心的距离近似为地球半径 R。'));
 add(S,seg(u,.24,.45),'Rline7',lineObj([[[188,292],[188,242]]],ORANGE,2.6,'R：地球中心与苹果间的距离。'));
 add(S,seg(u,.28,.46),'Rlab7',text(169,267,'R','tm','地球中心与苹果间的距离。'));
 add(S,seg(u,.3,.52),'amoon7',fcard(510,120,230,68,'a月 = Gm地 / r²','由 F=ma','月球绕地球做圆周运动的向心加速度。'));
 add(S,seg(u,.48,.68),'aapple7',fcard(168,120,230,68,'a苹 = Gm地 / R²','自由落体加速度','教材把苹果的运动作为地面附近的自由落体。'));
 add(S,seg(u,.72,1),'ratio7',fcard(340,448,420,76,'a月 / a苹 = R² / r²','r ≈ 60R  →  a月/a苹 = 1/60²','两式相除后，Gm地消去；这是平方反比假设给出的预期。'))});

step(14,'代入教材数据检验：g = 9.8 m/s²，r = 3.8×10⁸ m，T = 2.36×10⁶ s。平方反比预期 a月 ≈ g/3600 = 2.72×10⁻³ m/s²；由月球运动独立算出 a月 = 4π²r/T² ≈ 2.69×10⁻³ m/s²，二者符合得很好。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'earth8',body(165,304,32,BLUE,'地球','地球。',{ly:352}));
 const ang=-Math.PI/2+seg(u,.1,.82)*Math.PI*1.15,mr=142;
 add(S,seg(u,0,.2),'orbit8',{type:'lines',lines:[circlePts(165,304,mr)],color:GRAYC,width:1.8,dash:true,x:23,y:162,w:284,h:284,tip:'月球绕地球运动的圆形简化轨道。'});
 const[mx,my]=polar(165,304,mr,ang);
 add(S,seg(u,.1,.28),'moon8',body(mx,my,12,'#cbd5e1','月球','月球。',{ly:my+31}));
 add(S,seg(u,.24,.44),'data8',fcard(500,112,250,82,'r = 3.8×10⁸ m','T = 2.36×10⁶ s','教材给出的月球中心与地球中心距离、月球公转周期。'));
 add(S,seg(u,.34,.55),'expect8',fcard(500,232,250,82,'预期：9.8 / 60²','= 2.72×10⁻³ m/s²','这是在“同一种平方反比规律”假设下得到的预期。'));
 add(S,seg(u,.58,.82),'measure8',fcard(500,356,250,88,'运动数据：4π²r / T²','= 2.69×10⁻³ m/s²','由月球距离和周期独立计算圆周运动向心加速度，不用万有引力公式。'));
 add(S,seg(u,.82,1),'concl8',fcard(340,480,500,66,'预期与观测计算相符','支持“它们遵从相同规律”的假设','细微差别来自数据取值和圆形轨道近似；教材结论为“符合得很好”。'))});

step(12,'这说明地面物体所受地球的引力、月球所受地球的引力，与太阳、行星间的引力，真的遵从相同的规律。牛顿把天上的运动与地面上的运动联系到了一起。',(S,u)=>{
 wipe(S,u);
 const sy=290;
 add(S,seg(u,0,.22),'earth9',body(340,sy,42,BLUE,'地球','地球。',{ly:sy+68}));
 const ma=-.75+seg(u,.15,.75)*1.1;
 add(S,seg(u,.05,.24),'orbit9',{type:'lines',lines:[circlePts(340,sy,142,0,Math.PI*2,64).map(p=>[p[0],sy+(p[1]-sy)*.72])],color:GRAYC,width:1.8,dash:true,x:198,y:188,w:284,h:205,tip:'月球轨道示意。'});
 const[mx,my]=[340+142*Math.cos(ma),sy+102*Math.sin(ma)];
 add(S,seg(u,.14,.34),'moon9',body(mx,my,12,'#cbd5e1','月球','月球受到地球引力。',{ly:my+31}));
 add(S,seg(u,.28,.48),'fm9',carrow(mx,my,mx+(340-mx)*.4,my+(sy-my)*.4,RED,'','地球对月球的引力。'));
 add(S,seg(u,.16,.36),'apple9',{type:'apple',x:296,y:261,r:11,label:'苹果',tip:'苹果受到地球引力。'});
 add(S,seg(u,.36,.55),'fa9',carrow(296,261,321,275,RED,'','苹果受到地球引力，方向指向地心。'));
 add(S,seg(u,.5,.76),'bridge9',lineObj([[[128,134],[552,134]]],PURPLE,4,'紫色连线表示“同一种规律”把天上和地上统一起来。'));
 add(S,seg(u,.52,.78),'sky9',text(160,116,'天体运动','tm','月球、行星。'));
 add(S,seg(u,.52,.78),'ground9',text(520,116,'地面物体','tm','苹果等物体。'));
 add(S,seg(u,.76,1),'same9',fcard(340,72,400,68,'遵从相同的规律','天上的规律 = 地面的规律','这是万有引力定律深刻而简洁的地方。'))});

chapter('3 · 万有引力定律与引力常量');
step(13,'于是把结论推广到宇宙中的物体：自然界中任何两个物体都相互吸引，方向在它们的连线上；大小与 m₁m₂ 的乘积成正比、与距离 r 的二次方成反比，即 F = Gm₁m₂/r²。',(S,u)=>{
 wipe(S,u);
 const x1=220,x2=460,y=286;
 add(S,seg(u,0,.2),'mass110',body(x1,y,30,PURPLE,'物体 1 · m₁','任意物体 1。',{ly:y+52}));
 add(S,seg(u,0,.2),'mass210',body(x2,y,22,CYAN,'物体 2 · m₂','任意物体 2。',{ly:y+47}));
 add(S,seg(u,.12,.3),'r10',lineObj([[[x1,y],[x2,y]]],GRAYC,2.3,'两物体间的距离 r。',true));
 add(S,seg(u,.14,.32),'rlab10',text((x1+x2)/2,y-20,'r','tm','距离 r。'));
 add(S,seg(u,.34,.55),'f110',carrow(x1,y,x1+72,y,RED,'F₁','物体 1 受到物体 2 的吸引，箭头从物体 1 出发。',12,20));
 add(S,seg(u,.34,.55),'f210',carrow(x2,y,x2-72,y,RED,'F₂','物体 2 受到物体 1 的吸引，箭头从物体 2 出发。',-12,20));
 add(S,seg(u,.56,.82),'law10',fcard(340,108,440,78,'F = G m₁m₂ / r²','方向在二者的连线上','万有引力定律。'));
 add(S,seg(u,.78,1),'word10',fcard(340,452,500,66,'任何两个物体都相互吸引','与 m₁m₂ 成正比 · 与 r² 成反比','教材的文字表述。'))});

step(13,'使用公式时先明确 r 的含义：对质点，r 是两个质点间的距离；对质量分布均匀的球体，球外可等效为质量集中在球心，r 取球心间距。物体大小不能忽略时，不能随便拿几何中心距离直接套用。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'p111',body(180,182,7,PURPLE,'质点 m₁','质点只有质量，没有大小和形状。',{ly:226}));
 add(S,seg(u,0,.22),'p211',body(395,182,7,CYAN,'质点 m₂','质点只有质量，没有大小和形状。',{ly:226}));
 add(S,seg(u,.15,.36),'pd11',lineObj([[[180,182],[395,182]]],BLUE,2.4,'质点间距 r。'));
 add(S,seg(u,.18,.38),'pdl11',text(288,160,'r：质点间距','tm','质点模型中距离的含义最清楚。'));
 add(S,seg(u,.32,.52),'b111',body(178,382,39,PURPLE,'均匀球体','质量分布均匀的球体。',{ly:444}));
 add(S,seg(u,.32,.52),'b211',body(438,382,31,CYAN,'均匀球体','质量分布均匀的球体。',{ly:437}));
 add(S,seg(u,.5,.68),'bd11',lineObj([[[178,382],[438,382]]],BLUE,2.6,'球心间距 r。'));
 add(S,seg(u,.53,.7),'bcen11a',body(178,382,4,RED,'','球心。'));
 add(S,seg(u,.53,.7),'bcen11b',body(438,382,4,RED,'','球心。'));
 add(S,seg(u,.56,.72),'bdl11',text(308,360,'r：球心间距','tm','教材中天体、铅球的距离都按中心间距离处理。'));
 add(S,seg(u,.72,1),'warn11',fcard(340,90,500,66,'不要把 r 当成表面间距','均匀球体在球外：等效为质量集中在球心','这是使用公式前必须明确的适用条件。'))});

step(14,'牛顿不知道引力常量 G 的值，因为一般物体间的引力太小。1798 年，卡文迪什用扭秤装置第一次在实验室里比较准确地测出 G：大球吸引小球，使 T 形架和石英丝扭转，再由扭转角度求出微小引力。',(S,u)=>{
 wipe(S,u);
 /* 俯视简化光路：入射方向固定，镜面与 T 形架一起转过 rot；反射方向用向量镜面反射公式逐帧计算。 */
 const cx=300,cy=285,sx=70,sy=190,xs=620;
 const rot=.075*seg(u,.42,.78),ux=Math.cos(rot),uy=Math.sin(rot);
 let dx=cx-sx,dy=cy-sy;const dl=Math.hypot(dx,dy);dx/=dl;dy/=dl;
 const dot=dx*ux+dy*uy,rxv=2*dot*ux-dx,ryv=2*dot*uy-dy;
 const ts=(xs-cx)/rxv,ey=cy+ryv*ts;
 const bl=115,lx=cx-bl*ux,ly=cy-bl*uy,rx2=cx+bl*ux,ry2=cy+bl*uy;
 const ba=[270,160],bb=[465,350];
 const forceEnd=(x,y,t)=>{const vx=t[0]-x,vy=t[1]-y,l=Math.hypot(vx,vy)||1;return[x+vx/l*52,y+vy/l*52]};
 const[fax,fay]=forceEnd(lx,ly,ba),[fbx,fby]=forceEnd(rx2,ry2,bb);
 add(S,seg(u,0,.18),'title12',text(142,62,'扭秤俯视示意','th','尺寸不按真实比例；光束方向在同一平面内按镜面反射严格计算。'));
 add(S,seg(u,0,.2),'fiber12',lineObj([[[cx,92],[cx,cy-28]]],GRAYC,2.4,'石英丝 N。俯视简化中画成到转轴的竖直悬挂线。',true));
 add(S,seg(u,.02,.22),'stem12',lineObj([[[cx,cy-28],[cx,cy]]],PURPLE,5,'T 形架竖直部分，装有小平面镜 M。'));
 add(S,seg(u,.04,.24),'bar12',lineObj([[[lx,ly],[rx2,ry2]]],PURPLE,7,'轻而坚固的 T 形架水平部分；它随扭转角 θ 一起转动。'));
 add(S,seg(u,.16,.34),'small12a',body(lx,ly,15,CYAN,'小球 m','T 形架一端的小球。',{lx:lx-42,ly:ly-4}));
 add(S,seg(u,.16,.34),'small12b',body(rx2,ry2,15,CYAN,'小球 m','T 形架另一端的小球。',{lx:rx2+42,ly:ry2-4}));
 add(S,seg(u,.24,.44),'big12a',body(ba[0],ba[1],26,PURPLE,'大球 m′','靠近小球的大球；两侧大球放在相反侧，使两个引力产生的扭转方向相同。',{lx:270,ly:124}));
 add(S,seg(u,.24,.44),'big12b',body(bb[0],bb[1],26,PURPLE,'大球 m′','靠近小球的大球；两侧大球放在相反侧，使两个引力产生的扭转方向相同。',{lx:502,ly:392}));
 add(S,seg(u,.32,.52),'f12a',carrow(lx,ly,fax,fay,RED,'F','大球吸引小球，产生使 T 形架扭转的力。',-8,-14));
 add(S,seg(u,.32,.52),'f12b',carrow(rx2,ry2,fbx,fby,RED,'F','另一侧受力方向相反，但产生的扭转效果相同。',8,16));
 add(S,seg(u,.4,.58),'mirror12',lineObj([[[cx-26*ux,cy-26*uy],[cx+26*ux,cy+26*uy]]],YELLOW,5,'小平面镜 M 随 T 形架一起转过角 θ；反射光线按这个镜面方向逐帧计算。'));
 add(S,seg(u,.46,.64),'rayin12',lineObj([[[sx,sy],[cx,cy]]],ORANGE,2.4,'固定入射光。'));
 add(S,seg(u,.5,.68),'rayout12',lineObj([[[cx,cy],[xs,ey]]],ORANGE,2.4,'反射光方向由向量反射公式计算：镜面转过 θ 时，反射方向改变 2θ。'));
 add(S,seg(u,.54,.72),'scale12',lineObj([[[xs,110],[xs,230]],[[xs-7,130],[xs+7,130]],[[xs-7,150],[xs+7,150]],[[xs-7,170],[xs+7,170]],[[xs-7,190],[xs+7,190]],[[xs-7,210],[xs+7,210]]],GRAYC,2.2,'竖直刻度尺。光点坐标是反射光线与刻度尺的交点。'));
 add(S,seg(u,.58,.78),'spot12',body(xs,ey,5,ORANGE,'光点','光点严格落在反射光线与刻度尺的交点上；镜面微小转动被放大成光点的明显移动。',{lx:xs,ly:ey+24}));
 add(S,seg(u,.5,.68),'theta12',text(cx+54,cy+38,`θ = ${(rot*180/Math.PI).toFixed(1)}°`,'tm','T 形架和平面镜转过的角。'));
 add(S,seg(u,.54,.74),'chain12a',text(152,400,'① 引力产生扭转','tm','两个大球对小球的引力共同使 T 形架转动。'));
 add(S,seg(u,.62,.82),'chain12b',text(354,342,'② 镜面随架转动','tm','平面镜固定在 T 形架上，二者角位移相同。'));
 add(S,seg(u,.72,.9),'chain12c',text(462,190,'③ 反射方向改变 2θ','tm','平面镜转过 θ 时，反射光线方向改变 2θ。'));
 add(S,seg(u,.82,1),'chain12d',text(600,260,'④ 光点移动被放大','tm','光路很长时，小角度会变成刻度尺上较大的移动。'));
 add(S,seg(u,.78,1),'idea12',fcard(340,482,560,66,'测光点移动 → 求扭转角度 → 求微小引力 F → 推算 G','扭转、镜转、光偏、光点移动是完整因果链','教材“引力常量的测量”拓展学习内容。'))});

step(14,'现在通常取 G = 6.67×10⁻¹¹ N·m²/kg²。教材让估算两个篮球：质量各 0.6 kg、相距 0.5 m，万有引力 F ≈ 9.60×10⁻¹¹ N；而一个篮球所受重力约 5.88 N，所以日常物体间的万有引力通常难以觉察。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'ball13a',body(212,294,31,ORANGE,'篮球 0.6 kg','篮球质量 0.6 kg。',{ly:349}));
 add(S,seg(u,0,.2),'ball13b',body(462,294,31,ORANGE,'篮球 0.6 kg','另一个篮球质量也是 0.6 kg。',{ly:349}));
 add(S,seg(u,.14,.34),'d13',lineObj([[[212,294],[462,294]]],BLUE,2.4,'教材取两个篮球相距 0.5 m；图中不按比例。'));
 add(S,seg(u,.18,.38),'dl13',text(337,272,'r = 0.5 m','tm','教材数据。'));
 add(S,seg(u,.34,.54),'f13a',carrow(212,294,282,294,RED,'F','篮球 1 受到篮球 2 的引力。',10,18));
 add(S,seg(u,.34,.54),'f13b',carrow(462,294,392,294,RED,'F','篮球 2 受到篮球 1 的引力。',-10,18));
 add(S,seg(u,.45,.65),'gval13',fcard(340,102,480,70,'G = 6.67×10⁻¹¹ N·m²/kg²','推荐值约为 6.674×10⁻¹¹，通常这样取','教材给出的常用值。'));
 add(S,seg(u,.58,.82),'calc13',fcard(340,412,520,78,'F = 6.67×10⁻¹¹×0.6×0.6 / 0.5²','= 9.60×10⁻¹¹ N','代入教材数据；结果用 3 位有效数字表示。'));
 add(S,seg(u,.78,1),'cmp13',fcard(340,494,520,62,'一个篮球所受重力：0.6×9.8 = 5.88 N','比重力小约 11 个数量级，难怪感觉不到','估算只比较数量级。'))});

step(12,'回顾这条推理链：圆周运动给出向心力，开普勒第三定律带来平方反比，由相互地位的对称性进一步推广出乘积关系；月—地检验支持统一假设，卡文迪什测出 G。最后到实验台，亲手调质量和距离，感受 m₁m₂ 与 r² 怎样影响引力。',(S,u)=>{
 wipe(S,u);
 const items=[
  ['① 圆周运动','引力提供向心力'],
  ['② 开普勒第三定律','得到 F ∝ m/r²'],
  ['③ 对称性推广','得到 F = Gm₁m₂/r²'],
  ['④ 月—地检验','天上地上同规律'],
  ['⑤ 卡文迪什实验','测出引力常量 G']];
 items.forEach((q,i)=>{
  const x=i===4?340:170+(i%2)*340,y=i===4?410:105+Math.floor(i/2)*108;
  const w=i===4?520:300;
  add(S,seg(u,.05+i*.12,.24+i*.12),'sum'+i,fcard(x,y,w,74,q[0],q[1],i===0?'这是推理的起点。':i===1?'观测规律进入数学推导。':i===2?'相互作用的对称性。':i===3?'用独立观测数据支持假设。':'微小引力也能被巧妙测量。'));
 });
 add(S,seg(u,.76,1),'go14',text(340,506,'到下面的实验台：调质量与距离，观察并解释引力的变化','tm','实验台用公式计算，帮助理解规律，不替代真实实验检验。'))});
