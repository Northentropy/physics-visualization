/* 万有引力理论的成就 · 分步导览。事实与数值按人教版必修第二册第七章第3节核对。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.stroke?`<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.stroke}" stroke-width="2"/>`:''}${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,it.lc??'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('infocard',(it,T,o,tp)=>{
 const arr=(Array.isArray(it.lines)?it.lines:[it.lines].filter(Boolean)).flatMap(s=>String(s).split('\n'));
 const lines=arr.map((s,i)=>T(it.x,it.y-it.h/2+42+i*22,s,it.lc??'ts')).join('');
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/2+20,it.s,'th')}${lines}</g>`});
registerType('sphere',(it,T,o,tp)=>{
 const c=it.fill||BLUE;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${c}"/><path d="M${it.x-it.r*.72} ${it.y-it.r*.22} Q${it.x-it.r*.12} ${it.y-it.r*.55} ${it.x+it.r*.52} ${it.y-it.r*.12}" fill="none" stroke="#34d399" stroke-width="${it.r*.13}" stroke-linecap="round" opacity=".75"/><path d="M${it.x-it.r*.48} ${it.y+it.r*.32} Q${it.x+it.r*.05} ${it.y+it.r*.08} ${it.x+it.r*.64} ${it.y+it.r*.42}" fill="none" stroke="#34d399" stroke-width="${it.r*.12}" stroke-linecap="round" opacity=".65"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.r+17,it.label,'ts'):''}</g>`},{centered:true});
registerType('sunbody',(it,T,o,tp)=>{
 let rays='';for(let k=0;k<12;k++){const a=k*Math.PI/6,ca=Math.cos(a),sa=Math.sin(a);rays+=`<line x1="${it.x+it.r*1.08*ca}" y1="${it.y+it.r*1.08*sa}" x2="${it.x+it.r*1.32*ca}" y2="${it.y+it.r*1.32*sa}" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" opacity=".75"/>`}
 return `<g${o}${tp}>${rays}<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="#f59e0b"/><circle cx="${it.x-it.r*.25}" cy="${it.y-it.r*.25}" r="${it.r*.35}" fill="#fbbf24" opacity=".7"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.r*1.32+18,it.label,it.lc??'ts'):''}</g>`},{centered:true});
registerType('satbody',(it,T,o,tp)=>`<g${o}${tp}><g transform="rotate(${it.rot||0} ${it.x} ${it.y})"><rect x="${it.x-9}" y="${it.y-7}" width="18" height="14" rx="3" fill="#94a3b8" stroke="var(--border-strong)"/><rect x="${it.x-34}" y="${it.y-5}" width="20" height="10" rx="2" fill="#2563eb"/><rect x="${it.x+14}" y="${it.y-5}" width="20" height="10" rx="2" fill="#2563eb"/><line x1="${it.x-14}" y1="${it.y}" x2="${it.x-9}" y2="${it.y}" stroke="#94a3b8" stroke-width="2"/><line x1="${it.x+9}" y1="${it.y}" x2="${it.x+14}" y2="${it.y}" stroke="#94a3b8" stroke-width="2"/></g>${it.label?T(it.x,it.y+34,it.label,'ts'):''}</g>`);
registerType('scaletool',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}><line x1="${x}" y1="${y-78}" x2="${x}" y2="${y+58}" stroke="${GRAYC}" stroke-width="5" stroke-linecap="round"/><line x1="${x-78}" y1="${y-42}" x2="${x+78}" y2="${y-42}" stroke="${GRAYC}" stroke-width="5" stroke-linecap="round"/><path d="M${x-14} ${y+58} L${x+14} ${y+58} L${x} ${y+42} Z" fill="${GRAYC}"/><line x1="${x-68}" y1="${y-42}" x2="${x-82}" y2="${y+4}" stroke="${GRAYC}" stroke-width="2"/><line x1="${x-68}" y1="${y-42}" x2="${x-54}" y2="${y+4}" stroke="${GRAYC}" stroke-width="2"/><path d="M${x-92} ${y+4} Q${x-68} ${y+24} ${x-44} ${y+4}" fill="none" stroke="${GRAYC}" stroke-width="3"/><line x1="${x+68}" y1="${y-42}" x2="${x+54}" y2="${y+4}" stroke="${GRAYC}" stroke-width="2"/><line x1="${x+68}" y1="${y-42}" x2="${x+82}" y2="${y+4}" stroke="${GRAYC}" stroke-width="2"/><path d="M${x+44} ${y+4} Q${x+68} ${y+24} ${x+92} ${y+4}" fill="none" stroke="${GRAYC}" stroke-width="3"/>${it.label?T(x,y+84,it.label,'ts'):''}</g>`},{centered:true});
registerType('lighttext',(it,T,o,tp)=>`<g${o}${tp}><text class="${it.c||'tm'}" x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" style="fill:#f8fafc">${esc(it.s)}</text></g>`);
registerType('cometbody',(it,T,o,tp)=>{
 const dx=it.dx??-1,dy=it.dy??0,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
 return `<g${o}${tp}><path d="M${it.x} ${it.y} Q${it.x+ux*34-uy*9} ${it.y+uy*34+ux*9} ${it.x+ux*74} ${it.y+uy*74} Q${it.x+ux*34+uy*9} ${it.y+uy*34-ux*9} ${it.x} ${it.y}" fill="#93c5fd" opacity=".34"/><circle cx="${it.x}" cy="${it.y}" r="${it.r||8}" fill="#e0f2fe" stroke="#60a5fa" stroke-width="2"/>${it.label?T(it.x,it.y+30,it.label,'ts'):''}</g>`},{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2',YELLOW='#f59e0b',TEAL='#0d9488';
const wipe=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const circlePts=(cx,cy,r,a0=0,a1=Math.PI*2,n=64)=>{const a=[];for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;a.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return a};
const ellipsePts=(cx,cy,rx,ry,a0=0,a1=Math.PI*2,n=80)=>{const a=[];for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;a.push([cx+rx*Math.cos(q),cy+ry*Math.sin(q)])}return a};
const polar=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
const tangentUnit=(a,dir=1)=>[-Math.sin(a)*dir,Math.cos(a)*dir];
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly,width)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly,width});
const lineObj=(lines,color,width,tip,dash=false)=>({type:'lines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const infocard=(x,y,w,h,s,...rest)=>({type:'infocard',x,y,w,h,s,lines:rest.slice(0,-1),tip:rest.at(-1)});
const body=(x,y,r,fill,label,tip,more={})=>({type:'solid',x,y,r,fill,label,tip,...more});
const earthBody=(x,y,r,label,tip,more={})=>({type:'sphere',x,y,r,fill:BLUE,label,tip,...more});
const sunBody=(x,y,r,label='太阳',tip='太阳位于中心。图中大小和距离不按真实比例。',more={})=>({type:'sunbody',x,y,r,label,tip,...more});
function orbitBase(S,u,prefix,cx,cy,r,ang,opt={}){
 add(S,seg(u,0,.18),prefix+'orbit',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:opt.orbitTip||'圆形简化轨道；真实轨道一般是椭圆。'});
 add(S,seg(u,0,.18),prefix+'sun',sunBody(cx,cy,opt.sunR||30,opt.sunLabel||'太阳',opt.sunTip||'中心天体。',{ly:cy+(opt.sunR||30)*1.32+19}));
 const[x,y]=polar(cx,cy,r,ang);
 add(S,seg(u,.08,.24),prefix+'planet',body(x,y,opt.planetR||11,opt.planetColor||BLUE,opt.planetLabel||'行星',opt.planetTip||'绕中心天体运行的行星。',{ly:y+30}));
 return[x,y];
}

chapter('1 · “称量”地球');
step(12,'普通物体的质量可以用天平或电子秤测量，地球却不能放到秤上。一个成功的理论不仅能解释已知事实，更重要的是能预言未知现象——万有引力定律首先带来一个惊人的本领：“称量”地球。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'scale1',{type:'scaletool',x:176,y:300,label:'普通天平',tip:'天平能称普通物体的质量，却不能把地球放上去。'});
 add(S,seg(u,.1,.28),'stone1',body(108,286,16,'#94a3b8','小石块','普通物体可以放在托盘里称量。',{ly:286+34}));
 add(S,seg(u,.22,.45),'earthsmall1',earthBody(500,300,58,'地球','地球太大，不能放到秤上。',{ly:300+78}));
 add(S,seg(u,.34,.58),'qmark1',text(360,282,'？','th','地球的质量该怎样测量？'));
 add(S,seg(u,.44,.66),'arrq1',carrow(424,286,440,286,ORANGE,'','箭头表示问题：怎样知道地球质量？'));
 add(S,seg(u,.55,.82),'idea1',infocard(340,106,520,78,'成功的理论','能解释已知事实，更能预言未知现象','教材在本节开头强调的理论价值。'));
 add(S,seg(u,.78,1),'goal1',infocard(340,470,500,70,'本节任务','算出天体质量 · 预言未知天体','这正是万有引力定律的重要成就。'))});

step(13,'若不考虑地球自转的影响，地面上质量为 m 的物体所受重力 mg，等于地球对它的万有引力：mg = G m地m/R²。式中 R 是地球半径，也是物体到地心的距离。',(S,u)=>{
 wipe(S,u);
 const ex=238,ey=308,er=78;
 add(S,seg(u,0,.2),'earth2',earthBody(ex,ey,er,'地球','均匀地球对球外物体的引力，可等效为质量集中在地心。',{ly:ey+er+20}));
 add(S,seg(u,.08,.25),'obj2',body(ex,ey-er-34,10,AMBER,'物体 m','地面附近的物体，质量为 m。',{lx:ex+48,ly:ey-er-34}));
 add(S,seg(u,.2,.42),'R2',lineObj([[[ex,ey],[ex,ey-er]]],'#bae6fd',2.2,'浅色虚线表示地球半径 R，也是物体到地心的距离。',true));
 add(S,seg(u,.28,.45),'Rl2',{type:'lighttext',x:ex-18,y:ey-er/2,s:'R',c:'tm',tip:'地球半径 R。'});
 add(S,seg(u,.34,.58),'gforce2',carrow(ex,ey-er-34,ex,ey-er,RED,'mg','红色箭头表示物体受到的重力，从物体出发，指向地心；箭头到地表处截止，避免穿进地球。',18,-4));
 add(S,seg(u,.14,.34),'eq21',infocard(520,128,250,86,'重力','mg','忽略地球自转影响时，重力就是地球引力的大小。'));
 add(S,seg(u,.38,.6),'eq22',infocard(520,246,250,94,'万有引力','G m地m / R²','m地是地球质量，R是物体到地心的距离。'));
 add(S,seg(u,.66,.9),'eq23',infocard(520,380,250,94,'二者相等','mg = G m地m / R²','教材列出的核心方程。'));
 add(S,seg(u,.86,1),'note2',text(520,462,'适用前提：不考虑地球自转','tm','这是教材明确写出的简化条件。'))});

step(13,'把上一步方程两边约去物体质量 m，就得到 m地 = gR²/G。地面的重力加速度 g 和地球半径 R 在卡文迪什之前已经知道；测出引力常量 G，就能算出地球质量——卡文迪什把自己的实验说成“称量地球的重量”；用现代术语，就是“称量”地球的质量。',(S,u)=>{
 wipe(S,u);
 /* 扭秤示意：细丝悬挂横杆，两端小球，大球靠近小球。 */
 add(S,seg(u,0,.2),'wire3',lineObj([[[190,92],[190,230]]],GRAYC,2.2,'卡文迪什扭秤实验的悬丝示意。'));
 add(S,seg(u,.1,.28),'bar3',lineObj([[[116,230],[264,230]]],GRAYC,5,'横杆两端有小铅球。'));
 add(S,seg(u,.16,.34),'small31',body(116,230,11,'#cbd5e1','小铅球','扭秤上的小球。',{ly:230-24}));
 add(S,seg(u,.16,.34),'small32',body(264,230,11,'#cbd5e1','小铅球','扭秤上的小球。',{ly:230-24}));
 add(S,seg(u,.24,.44),'big31',body(82,274,20,'#64748b','大铅球','大球吸引小球，使横杆发生微小扭转。',{ly:274+42}));
 add(S,seg(u,.24,.44),'big32',body(298,274,20,'#64748b','大铅球','大球吸引小球，使横杆发生微小扭转。',{ly:274+42}));
 add(S,seg(u,.34,.55),'twist3',lineObj([circlePts(190,230,54,-.3,.55,22)],PURPLE,3,'紫色弧线表示横杆的微小扭转，弧度被夸大。'));
 add(S,seg(u,.08,.3),'eq31',infocard(508,112,260,78,'由 mg = Gm地m/R²','约去物体质量 m','m 是被吸引物体的质量，可以消去。'));
 add(S,seg(u,.34,.56),'eq32',infocard(508,224,260,78,'m地 = gR² / G','g、R 已知；G 由实验测得','教材给出的地球质量表达式。'));
 add(S,seg(u,.58,.84),'eq33',infocard(508,352,260,104,'代入估算','g=9.8 m/s² · R=6.4×10⁶ m','G=6.67×10⁻¹¹ N·m²/kg²\nm地≈6.0×10²⁴ kg','这是用两位有效数字估算的结果；更精确值与所用 g、R 数据有关。'));
 add(S,seg(u,.84,1),'quote3',text(340,500,'实验室里测几个铅球之间的力，就能“称量”地球的质量','th','教材称这不能不说是一个科学奇迹；现代说法是“称量地球的质量”。'))});

chapter('2 · 计算中心天体质量');
step(12,'能用同样办法“称量”太阳吗？我们无法站在太阳表面直接测 g，也不容易直接称出太阳半径处的自由落体加速度。换个思路：让行星替我们“测量”——行星的公转运动里藏着太阳质量的信息。',(S,u)=>{
 wipe(S,u);
 const cx=245,cy=302,r=132,ang=-Math.PI/2+seg(u,.08,.9)*Math.PI*1.3;
 const[x,y]=orbitBase(S,u,'s4',cx,cy,r,ang,{sunR:38,planetLabel:'地球',planetTip:'地球绕太阳公转。'});
 const[tx,ty]=tangentUnit(ang,1);
 add(S,seg(u,.3,.52),'v4',carrow(x,y,x+tx*58,y+ty*58,GREEN,'v','绿色箭头表示地球公转速度，沿切线方向。',14,-8));
 add(S,seg(u,.46,.68),'f4',carrow(x,y,x+(cx-x)/r*62,y+(cy-y)/r*62,RED,'F','红色箭头表示太阳对地球的引力，从地球出发指向太阳。',12,10));
 add(S,seg(u,.08,.32),'no4',infocard(526,118,250,82,'直接测太阳表面的 g？','做不到','我们不能像地面实验那样直接测量。'));
 add(S,seg(u,.5,.75),'yes4',infocard(526,240,250,86,'改看公转','半径 r 和周期 T 可以观测','天文观测能给出环绕运动的信息。'));
 add(S,seg(u,.76,1),'key4',infocard(526,370,250,90,'关键思想','运动状态 ↔ 受力 ↔ 中心天体质量','用已知运动反推产生引力的质量。'))});

step(13,'设太阳质量为 m太，行星质量为 m，行星到太阳的距离为 r。把行星公转看作匀速圆周运动，万有引力提供向心力，于是 G m太m/r² = mω²r。',(S,u)=>{
 wipe(S,u);
 const cx=245,cy=306,r=126,ang=-2.45+seg(u,.08,.86)*Math.PI*1.15;
 const[x,y]=orbitBase(S,u,'s5',cx,cy,r,ang,{sunR:34,planetLabel:'行星 m',planetTip:'行星质量记作 m。',sunTip:'太阳质量记作 m太。'});
 const[tx,ty]=tangentUnit(ang,1);
 add(S,seg(u,.2,.42),'v5',carrow(x,y,x+tx*58,y+ty*58,GREEN,'v','速度沿切线。',13,-8));
 add(S,seg(u,.16,.36),'r5',lineObj([[[cx,cy],[x,y]]],BLUE,2.2,'蓝色线段表示行星到太阳的距离 r。',true));
 add(S,seg(u,.34,.58),'f5',carrow(x,y,x+(cx-x)/r*64,y+(cy-y)/r*64,RED,'','引力提供向心力，箭头从行星出发指向太阳。'));
 const rdx=x-cx,rdy=y-cy;
 add(S,seg(u,.2,.4),'rl5',text(cx+rdx*.68+rdy/r*14,cy+rdy*.68-rdx/r*14,'r','tm','行星与太阳间的距离。'));
 add(S,seg(u,.1,.3),'mass5',infocard(522,112,250,78,'记号','m太：太阳质量 · m：行星质量','符号含义与教材一致。'));
 add(S,seg(u,.38,.62),'force5',infocard(522,238,250,88,'引力','F = G m太m / r²','太阳与行星间的万有引力。'));
 add(S,seg(u,.62,.86),'cent5',infocard(522,362,250,88,'向心力','F = mω²r','匀速圆周运动中，角速度为 ω。'));
 add(S,seg(u,.82,1),'eq5',text(340,500,'引力提供向心力：G m太m / r² = mω²r','th','这就是教材列出的方程。'))});

step(13,'角速度 ω 不能直接测出，但公转周期 T 可以测。把 ω = 2π/T 代入并整理，得到 m太 = 4π²r³/(GT²)。注意：行星自己的质量 m 被约去了。',(S,u)=>{
 wipe(S,u);
 const cx=220,cy=305,r=118,frac=seg(u,.08,.72),ang=-Math.PI/2+frac*Math.PI*2*.85;
 const[x,y]=orbitBase(S,u,'s6',cx,cy,r,ang,{sunR:30,planetLabel:'行星',planetTip:'行星沿圆轨道公转。'});
 add(S,seg(u,.18,.4),'arc6',lineObj([circlePts(cx,cy,r,-Math.PI/2,ang,30)],ORANGE,5,'橙色圆弧表示行星一段公转路程。'));
 add(S,seg(u,.28,.5),'T6',text(cx,cy-r-34,'公转一周的时间 T 可以测量','tm','周期 T 比角速度 ω 更容易由观测得到。'));
 const yy=108,gap=86;
 add(S,seg(u,.06,.24),'eq61',infocard(516,yy,250,68,'开始','G m太m/r² = mω²r','上一步的方程。'));
 add(S,seg(u,.24,.45),'eq62',infocard(516,yy+gap,250,72,'代入','ω = 2π / T','周期与角速度的关系。'));
 add(S,seg(u,.45,.68),'eq63',infocard(516,yy+gap*2,250,74,'整理','G m太/r² = 4π²r/T²','两边同时约去行星质量 m。'));
 add(S,seg(u,.68,.9),'eq64',infocard(516,yy+gap*3,250,80,'解出中心天体质量','m太 = 4π²r³/(GT²)','只需要轨道半径 r、公转周期 T 和引力常量 G。'));
 add(S,seg(u,.84,1),'cancel6',text(516,455,'行星质量 m 不出现','tm','所以不必知道行星本身有多重。'))});

step(13,'教材“思考与讨论”给出日地平均距离约 1.5×10¹¹ m。取地球公转周期为 1 年，代入 m太 = 4π²r³/(GT²)，可估算太阳质量约为 2.0×10³⁰ kg。',(S,u)=>{
 wipe(S,u);
 const cx=232,cy=303;
 add(S,seg(u,0,.2),'sun7',sunBody(cx,cy,40,'太阳','太阳。',{lx:cx,ly:cy+4,lc:'th'}));
 [72,112,150].forEach((rr,i)=>{
  add(S,seg(u,.06+i*.06,.24+i*.06),'orb7'+i,{type:'lines',lines:[circlePts(cx,cy,rr)],color:GRAYC,width:1.7,dash:true,x:cx-rr,y:cy-rr,w:2*rr,h:2*rr,tip:'行星公转轨道示意，不按真实距离比例。'});
 });
 const ang=-Math.PI/2+seg(u,.1,.78)*Math.PI*1.1;
 const[x,y]=polar(cx,cy,150,ang);
 add(S,seg(u,.12,.3),'earth7',earthBody(x,y,12,'地球','用地球的公转数据估算太阳质量。',{ly:y+31}));
 add(S,seg(u,.24,.42),'r7',lineObj([[[cx,cy],[x,y]]],BLUE,2.5,'r：日地平均距离，约 1.5×10¹¹ m。'));
 const rdx7=x-cx,rdy7=y-cy;
 add(S,seg(u,.3,.46),'rl7',text(cx+rdx7*.58+rdy7/150*16,cy+rdy7*.58-rdx7/150*16,'r','tm','日地平均距离。标签放在两条轨道虚线之间，避免压线。'));
 add(S,seg(u,.16,.36),'in71',infocard(520,114,250,78,'已知','r = 1.5×10¹¹ m','教材给出的日地平均距离。'));
 add(S,seg(u,.36,.56),'in72',infocard(520,224,250,78,'取','T = 1 年 = 3.15×10⁷ s','一年按 365 天估算。'));
 add(S,seg(u,.56,.82),'calc7',infocard(520,350,250,100,'代入公式','m太 = 4π²r³/(GT²)','G = 6.67×10⁻¹¹ N·m²/kg²\nm太 ≈ 2.0×10³⁰ kg','用 1 年=365 天计算，结果约为 2.0×10³⁰ kg。'));
 add(S,seg(u,.84,1),'same7',text(340,506,'换用其他行星数据，结果相同','th','由开普勒第三定律，同一太阳系的 r³/T² 相同。'))});

step(13,'同样方法也能反过来测地球质量。教材练习给出：某人造地球卫星圆轨道半径 r = 6.8×10³ km，周期 T = 5.6×10³ s。统一换成米和秒后代入，得地球质量约 5.9×10²⁴ kg。',(S,u)=>{
 wipe(S,u);
 const cx=230,cy=305,er=60,rr=128,ang=-Math.PI/2+seg(u,.1,.86)*Math.PI*1.65;
 add(S,seg(u,0,.2),'earth8',earthBody(cx,cy,er,'地球','被测中心天体是地球。',{ly:cy+82}));
 add(S,seg(u,0,.2),'orbit8',{type:'lines',lines:[circlePts(cx,cy,rr)],color:GRAYC,width:2,dash:true,x:cx-rr,y:cy-rr,w:2*rr,h:2*rr,tip:'人造地球卫星的圆轨道示意。'});
 const[x,y]=polar(cx,cy,rr,ang);
 add(S,seg(u,.12,.28),'sat8',{type:'satbody',x,y,rot:ang*180/Math.PI+90,label:'人造卫星',tip:'人造卫星绕地球运行。'});
 add(S,seg(u,.22,.4),'r8',lineObj([[[cx,cy],[x,y]]],BLUE,2.5,'轨道半径 r 从地心量到卫星。'));
 add(S,seg(u,.28,.45),'rl8',text(cx+(x-cx)*.68+10,cy+(y-cy)*.68-12,'r','tm','轨道半径 r。'));
 add(S,seg(u,.08,.3),'data81',infocard(520,112,250,82,'教材数据','r = 6.8×10³ km = 6.8×10⁶ m','数据取自本节练习与应用第3题。'));
 add(S,seg(u,.3,.5),'data82',infocard(520,226,250,76,'教材数据','T = 5.6×10³ s','代入前统一使用国际单位。'));
 add(S,seg(u,.52,.8),'calc8',infocard(520,354,250,104,'计算','m地 = 4π²r³/(GT²)','代入 r、T 和 G','≈ 5.9×10²⁴ kg','计算结果与前面“称量”地球的估算相互印证。'));
 add(S,seg(u,.84,1),'extend8',text(340,505,'测卫星绕行星、航天器绕月球，也能反推中心天体质量','tm','这正是教材说明的普遍方法。'))});

chapter('3 · 预言未知天体');
step(13,'到 18 世纪，人们已知太阳系有 7 颗行星。1781 年发现的第七颗行星天王星有些“古怪”：按万有引力定律算出的轨道，与实际观测总有偏差。是观测不准、定律有问题，还是外面还有未知行星？',(S,u)=>{
 wipe(S,u);
 const cx=238,cy=304;
 add(S,seg(u,0,.2),'sun9',sunBody(cx,cy,32,'太阳','太阳。'));
 add(S,seg(u,.05,.24),'orb91',{type:'lines',lines:[circlePts(cx,cy,126)],color:BLUE,width:2.3,dash:true,x:cx-126,y:cy-126,w:252,h:252,tip:'蓝色虚线：只用已知天体按万有引力定律计算出的天王星轨道。'});
 const pert=[];for(let i=0;i<=70;i++){const a=i/70*Math.PI*2,q=126+9*Math.sin(3*a);pert.push([cx+q*Math.cos(a),cy+q*Math.sin(a)])}
 add(S,seg(u,.22,.42),'orb92',{type:'lines',lines:[pert],color:ORANGE,width:3,x:cx-138,y:cy-138,w:276,h:276,tip:'橙色实线：实际观测到的轨道。偏差在图中被大幅夸张。'});
 const ang=-1.1+seg(u,.18,.85)*Math.PI*.9;
 const q=126+9*Math.sin(3*ang),[x,y]=polar(cx,cy,q,ang);
 add(S,seg(u,.25,.43),'ur9',body(x,y,13,CYAN,'天王星','1781 年发现的第七颗行星。',{ly:y+33}));
 add(S,seg(u,.4,.62),'dev9',carrow(x,y,x+22*Math.cos(ang),y+22*Math.sin(ang),ORANGE,'偏差','橙色短箭头表示计算轨道与实际观测之间的偏差，图中被夸大。',30,-14,2.8));
 add(S,seg(u,.08,.3),'title9',infocard(520,106,250,70,'天王星轨道“古怪”','计算值与观测值总有偏差','教材描述的历史问题。'));
 add(S,seg(u,.48,.68),'poss91',infocard(520,220,250,66,'可能一','天文观测数据不准确？','教材列出的第一种追问。'));
 add(S,seg(u,.6,.8),'poss92',infocard(520,304,250,66,'可能二','万有引力定律不准确？','教材列出的第二种追问。'));
 add(S,seg(u,.72,.95),'poss93',infocard(520,388,250,76,'可能三','天王星外还有未知行星？','亚当斯和勒维耶相信的假设。'));
 add(S,seg(u,.9,1),'exg9',text(340,507,'图中轨道偏差被夸大，只为便于观察','tiny','真实摄动很小，正因小才体现实测和计算的精度。'))});

step(13,'英国剑桥大学学生亚当斯和法国天文学家勒维耶，各自独立用万有引力定律算出“新”行星的轨道。1846 年 9 月 23 日晚，德国天文学家伽勒在勒维耶预言的位置附近发现了它——海王星。',(S,u)=>{
 wipe(S,u);
 const cx=210,cy=300;
 add(S,seg(u,0,.2),'sun10',sunBody(cx,cy,30,'太阳','太阳。'));
 [72,120,168].forEach((rr,i)=>add(S,seg(u,.04+i*.04,.2+i*.04),'orb10'+i,{type:'lines',lines:[circlePts(cx,cy,rr)],color:GRAYC,width:1.7,dash:true,x:cx-rr,y:cy-rr,w:2*rr,h:2*rr,tip:'行星轨道示意，距离和大小不按真实比例。'}));
 const ua=-.9+seg(u,.1,.55)*.8,[ux,uy]=polar(cx,cy,120,ua);
 add(S,seg(u,.12,.28),'ur10',body(ux,uy,11,CYAN,'天王星','天王星的实际运动给未知行星的位置留下线索。',{ly:uy+31}));
 const na=.68,[nx,ny]=polar(cx,cy,168,na);
 add(S,seg(u,.28,.5),'pred10',lineObj([[[nx-24,ny],[nx+24,ny]],[[nx,ny-24],[nx,ny+24]]],ORANGE,2.6,'橙色十字：理论计算预言的位置。'));
 add(S,seg(u,.42,.68),'nep10',body(nx,ny,14,BLUE,'海王星','1846 年在预言位置附近被发现。',{ly:ny+36}));
 add(S,seg(u,.58,.78),'confirm10',text(nx+4,ny-38,'观测证实','tm','伽勒在勒维耶预言的位置附近发现海王星。'));
 add(S,seg(u,.1,.3),'step101',infocard(518,108,246,70,'① 计算','亚当斯、勒维耶各自独立计算','使用天王星观测资料和万有引力定律。'));
 add(S,seg(u,.38,.6),'step102',infocard(518,216,246,70,'② 预测','算出未知行星的轨道','不是直接看见，而是先由理论预言。'));
 add(S,seg(u,.66,.9),'step103',infocard(518,324,246,86,'③ 观察','1846年9月23日 伽勒观测证实','因此海王星被称为“笔尖下发现的行星”。'));
 add(S,seg(u,.86,1),'meaning10',text(340,503,'计算 → 预测 → 观察：理论指导实践','th','教材指出，这一方法继续指导人们寻找新的天体。'))});

step(13,'哈雷从 1337—1698 年的记录中挑出 24 颗彗星，发现 1531、1607、1682 年出现的三颗轨道如出一辙，于是预言它们是同一颗彗星，周期约 76 年。它于 1759 年 3 月如期通过近日点；最近一次回归是 1986 年，下次约在 2061 年。',(S,u)=>{
 wipe(S,u);
 const cx=292,cy=270,rx=230,ry=86;
 add(S,seg(u,0,.18),'ellipse11',{type:'lines',lines:[ellipsePts(cx,cy,rx,ry)],color:GRAYC,width:2,dash:true,x:cx-rx,y:cy-ry,w:rx*2,h:ry*2,tip:'哈雷彗星很扁的椭圆轨道示意，不按真实比例。'});
 add(S,seg(u,.05,.2),'sun11',sunBody(500,270,17,'太阳','太阳位于椭圆的一个焦点附近；画面为示意。',{lx:500,ly:312}));
 const f=seg(u,.08,.62),aa=Math.PI+f*Math.PI*1.55;
 const hx=cx+rx*Math.cos(aa),hy=cy+ry*Math.sin(aa);
 add(S,seg(u,.15,.36),'comet11',{type:'cometbody',x:hx,y:hy,dx:hx-500,dy:hy-270,label:'哈雷彗星',tip:'彗星尾巴方向作示意处理；重点是它沿扁椭圆回归。'});
 add(S,seg(u,.32,.5),'peri11',body(cx+rx,cy,5,ORANGE,'近日点','1759 年 3 月，哈雷彗星如期通过近日点。橙色点标在椭圆轨道上离太阳最近的右顶点。',{lx:552,ly:250,stroke:'var(--surface)'}));
 /* 时间轴 */
 add(S,seg(u,.28,.45),'tl11',lineObj([[[70,468],[620,468]]],GRAYC,3,'时间轴：哈雷彗星的历史记录和回归年份。'));
 const years=[['1531',88],['1607',180],['1682',272],['1759',386],['1986',500],['2061',590]];
 years.forEach((yy,i)=>{
  const[lab,x]=yy,show=seg(u,.4+i*.07,.56+i*.07);
  add(S,show,'tick11'+i,lineObj([[[x,458],[x,478]]],i<3?PURPLE:i===3?ORANGE:BLUE,2.5,'时间轴刻度。'));
  add(S,show,'ylab11'+i,text(x,495,lab,'tm',i<3?'哈雷判断这三次是同一颗彗星。':i===3?'预言后如期通过近日点。':i===4?'最近一次回归。':'预计下次回归。'));
 });
 add(S,seg(u,.16,.34),'data11',infocard(165,86,230,72,'史料','1337—1698 年记录中挑选 24 颗','哈利用约一年时间计算它们的轨道。'));
 add(S,seg(u,.58,.84),'pred11',infocard(475,86,230,72,'大胆预言','1531 · 1607 · 1682 是同一颗','周期约 76 年；预计 1758 年底或 1759 年初回归。'));
 add(S,seg(u,.86,1),'fact11',text(340,522,'1759 年 3 月如期通过近日点 · 下次回归约 2061 年','th','年份与教材表述一致。'))});

chapter('4 · 理论的力量');
step(14,'海王星的发现和哈雷彗星的“按时回归”，确立了万有引力定律的地位。牛顿还用它解释潮汐、推测地球赤道略隆起的扁平形状；今天它还能帮助分析地表重力差异、指导重力探矿。理论的价值，正在于用统一规律解释世界并作出可检验的预言。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.24),'core12',infocard(340,112,430,86,'万有引力理论','F = G m₁m₂ / r²','统一描述天体和地面物体间的引力。'));
 add(S,seg(u,.18,.4),'br121',lineObj([[[250,150],[160,220]]],GRAYC,2.2,'理论的分支应用。'));
 add(S,seg(u,.18,.4),'br122',lineObj([[[430,150],[520,220]]],GRAYC,2.2,'理论的分支应用。'));
 add(S,seg(u,.18,.4),'br123',lineObj([[[340,155],[340,220]]],GRAYC,2.2,'理论的分支应用。'));
 add(S,seg(u,.28,.5),'app121',infocard(140,270,190,88,'解释已知','潮汐现象','牛顿用月球和太阳的万有引力解释潮汐。'));
 add(S,seg(u,.38,.6),'app122',infocard(340,270,190,88,'推断形状','地球赤道略隆起','用万有引力定律和其他力学定律推测。'));
 add(S,seg(u,.48,.7),'app123',infocard(540,270,190,88,'指导实践','重力探矿','分析地球表面重力加速度的微小差异。'));
 add(S,seg(u,.56,.74),'pre121',infocard(220,404,250,82,'可检验的预言','海王星 · 哈雷彗星','先有计算和预言，后有观测证实。'));
 add(S,seg(u,.7,.88),'pre122',infocard(480,404,250,82,'反向测量','称量地球 · 计算太阳','从运动和力的关系反推天体质量。'));
 add(S,seg(u,.84,1),'end12',text(340,505,'到下面实验台：输入 r 和 T，亲手“称量”中心天体','th','也可以改变天体质量和半径，看表面重力怎样变。'))});
