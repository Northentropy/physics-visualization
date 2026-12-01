/* 圆周运动 · 分步导览。状态随时间逐帧重建，角度和位置都写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
/* 彩色直箭头：绿色表示线速度，红色表示对比量。箭头起点必须精确放在运动点上。 */
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
/* 圆轮：灰色轮缘、白色辐条、中心轴。 */
registerType('wheel',(it,T,o,tp)=>{let sp='';for(let k=0;k<6;k++){const a=(it.rot||0)+k*Math.PI/3,x2=it.x+it.r*.82*Math.cos(a),y2=it.y+it.r*.82*Math.sin(a);sp+=`<line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="#64748b"/>${sp}<circle cx="${it.x}" cy="${it.y}" r="${Math.max(5,it.r*.12)}" fill="var(--surface)"/>${it.label?T(it.x,it.y+it.r+18,it.label,'ts'):''}</g>`},{centered:true});
/* 齿轮：在圆轮外加短齿，仅作传动示意。 */
registerType('gear',(it,T,o,tp)=>{let teeth='';for(let k=0;k<14;k++){const a=(it.rot||0)+k*Math.PI/7,ca=Math.cos(a),sa=Math.sin(a);teeth+=`<line x1="${it.x+it.r*.88*ca}" y1="${it.y+it.r*.88*sa}" x2="${it.x+it.r*1.08*ca}" y2="${it.y+it.r*1.08*sa}" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>`}let sp='';for(let k=0;k<5;k++){const a=(it.rot||0)+k*2*Math.PI/5,x2=it.x+it.r*.66*Math.cos(a),y2=it.y+it.r*.66*Math.sin(a);sp+=`<line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}return `<g${o}${tp}>${teeth}<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="#64748b"/>${sp}<circle cx="${it.x}" cy="${it.y}" r="${Math.max(5,it.r*.13)}" fill="var(--surface)"/>${it.label?T(it.x,it.y+it.r+24,it.label,'ts'):''}</g>`},{centered:true});
/* 扇形：从圆心出发，用来表示半径扫过的圆心角。 */
registerType('sector',(it,T,o,tp)=>{
 const a0=it.a0,a1=it.a1,delta=Math.abs(a1-a0);
 if(Math.abs(delta-Math.PI*2)<.015)return `<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" opacity="${(it.op??1)*.28}"${tp}/>`;
 const x0=it.x+it.r*Math.cos(a0),y0=it.y+it.r*Math.sin(a0),x1=it.x+it.r*Math.cos(a1),y1=it.y+it.r*Math.sin(a1);
 const large=delta>Math.PI?1:0;
 return `<path d="M${it.x} ${it.y} L${x0} ${y0} A${it.r} ${it.r} 0 ${large} 1 ${x1} ${y1} Z" fill="${it.fill}" opacity="${(it.op??1)*.28}"${tp}/>`});
registerType('beltLoop',(it,T,o,tp)=>`<g${o}${tp}><path d="${it.d}" fill="none" stroke="${it.color}" stroke-width="${it.width||4}" stroke-linecap="round" stroke-linejoin="round"/></g>`);
registerType('formulaCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const circlePts=(cx,cy,r,a0=0,a1=Math.PI*2,n=64)=>{const a=[];for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;a.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return a};
const polar=(cx,cy,r,th)=>[cx+r*Math.cos(th),cy+r*Math.sin(th)];
const tangentUnit=(th,dir=1)=>[-Math.sin(th)*dir,Math.cos(th)*dir];
/* 两圆外侧公切线，用于皮带/链条；返回上下两条切线的端点。 */
const beltTangents=(x1,y1,r1,x2,y2,r2)=>{
 const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,nx=(r1-r2)/d,ny=Math.sqrt(Math.max(0,1-nx*nx));
 return[[[x1+r1*nx,y1-r1*ny],[x2+r2*nx,y2-r2*ny]],[[x1+r1*nx,y1+r1*ny],[x2+r2*nx,y2+r2*ny]]];
};
/* 闭合皮带/链条路径：两段外公切线 + 两轮的绕轮弧段。圆心连线须从左向右，本课情形均满足。 */
const beltLoopPath=(x1,y1,r1,x2,y2,r2)=>{
 const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,ex=dx/d,ey=dy/d,px=-ey,py=ex;
 const c=(r1-r2)/d,q=Math.sqrt(Math.max(0,1-c*c));
 const nu=[c*ex-q*px,c*ey-q*py],nl=[c*ex+q*px,c*ey+q*py];
 const p1u=[x1+r1*nu[0],y1+r1*nu[1]],p2u=[x2+r2*nu[0],y2+r2*nu[1]];
 const p1l=[x1+r1*nl[0],y1+r1*nl[1]],p2l=[x2+r2*nl[0],y2+r2*nl[1]];
 const au=Math.atan2(nu[1],nu[0]),al=Math.atan2(nl[1],nl[0]),tau=Math.PI*2;
 const smallDelta=(al-au+tau)%tau,bigDelta=(au-al+tau)%tau;
 const smallLarge=smallDelta>Math.PI?1:0,bigLarge=bigDelta>Math.PI?1:0;
 return `M${p1u[0]} ${p1u[1]} L${p2u[0]} ${p2u[1]} A${r2} ${r2} 0 ${smallLarge} 1 ${p2l[0]} ${p2l[1]} L${p1l[0]} ${p1l[1]} A${r1} ${r1} 0 ${bigLarge} 1 ${p1u[0]} ${p1u[1]} Z`;
};
const beltLoop=(x1,y1,r1,x2,y2,r2,color=PURPLE,width=4,tip='闭合回路表示皮带/链条：两段直线是外公切线，弧段绕在轮缘上。')=>({type:'beltLoop',d:beltLoopPath(x1,y1,r1,x2,y2,r2),color,width,x:x1-r1,y:y1-r1,w:x2-x1+r1+r2,h:2*Math.max(r1,r2),tip});
const wipe=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const radiusLine=(cx,cy,x,y,tip='蓝色线段表示圆周运动的半径 r。')=>({type:'lines',lines:[[[cx,cy],[x,y]]],color:BLUE,width:3,x:cx,y:cy,w:Math.abs(x-cx),h:Math.abs(y-cy),tip});
const arcHighlight=(cx,cy,r,a0,a1,color,width=6,tip='橙色圆弧表示物体在一小段时间内通过的弧长 Δs。')=>({type:'lines',lines:[circlePts(cx,cy,r,a0,a1,18)],color,width,x:cx-r,y:cy-r,w:2*r,h:2*r,tip});
const meter=(x,y,title,value,sub,tip,w=190)=>({type:'formulaCard',x,y,w,h:70,s:`${title}  ${value}`,sub,tip});

chapter('1 · 描述圆周运动');
step(12,'摩天轮座舱、时钟针尖、风扇叶片上的点，都沿着圆周或圆弧运动。轨迹为圆周或一段圆弧的机械运动，叫作圆周运动；它是一种常见的曲线运动。',(S,u)=>{
 wipe(S,u);
 const cx=340,cy=278,r=126,rot=-Math.PI/2+u*Math.PI*1.5;
 add(S,seg(u,0,.2),'fwBase',{type:'lines',lines:[[[cx,cy],[cx-78,468]],[[cx,cy],[cx+78,468]],[[cx-96,468],[cx+96,468]]],color:GRAYC,width:4,x:cx-96,y:cy,w:192,h:190,tip:'摩天轮支架示意，尺寸不按真实比例。'});
 add(S,seg(u,0,.2),'fw',{type:'wheel',x:cx,y:cy,r,rot,label:'摩天轮',tip:'摩天轮绕中心轴转动，座舱近似做圆周运动。'});
 for(let k=0;k<6;k++){const a=rot+k*Math.PI/3,[x,y]=polar(cx,cy,r,a);add(S,seg(u,.12,.32),'cab'+k,{type:'solid',x,y,r:9,fill:k===0?AMBER:CYAN,tip:'座舱随摩天轮做圆周运动。'})}
 add(S,seg(u,.25,.5),'orbit1',{type:'lines',lines:[circlePts(cx,cy,r)],color:AMBER,width:2.5,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'圆形轨迹。轨迹是圆周或一段圆弧的机械运动叫作圆周运动。'});
 add(S,seg(u,.45,.7),'ex1',text(112,102,'时钟针尖','tm','针尖沿圆周运动。'));
 add(S,seg(u,.5,.75),'clock',{type:'lines',lines:[circlePts(112,145,30),[[112,145],[112+24*Math.cos(u*2),145+24*Math.sin(u*2)]]],color:GRAYC,width:2.3,x:82,y:115,w:60,h:60,tip:'时钟针尖的轨迹是圆周。'});
 add(S,seg(u,.55,.8),'ex2',text(568,102,'风扇叶片','tm','叶片上的点沿圆周运动。'));
 add(S,seg(u,.55,.8),'fan',{type:'wheel',x:568,y:145,r:30,rot:-u*6,tip:'风扇叶片上的点做圆周运动。'});
 add(S,seg(u,.72,1),'def1',text(340,505,'轨迹为圆周或一段圆弧的机械运动 → 圆周运动','th','圆周运动也是一种曲线运动。'))});

step(13,'要描述经过圆周上某一点时的快慢，取很短时间 Δt，物体由 A 到 B 通过的弧长为 Δs。弧长与时间之比叫作线速度的大小：v = Δs/Δt；线速度方向沿该点的切线方向。',(S,u)=>{
 wipe(S,u);
 const cx=255,cy=292,r=126;
 add(S,seg(u,0,.18),'orb2',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'物体沿圆周由 M 向 N 运动。'});
 add(S,seg(u,0,.18),'center2',{type:'solid',x:cx,y:cy,r:5,fill:BLUE,label:'O',ly:cy+22,tip:'圆心 O。'});
 const aA=-2.35+seg(u,.05,.55)*.42,aB=aA+.28;
 const [ax,ay]=polar(cx,cy,r,aA),[bx,by]=polar(cx,cy,r,aB);
 add(S,seg(u,.15,.35),'ptA2',{type:'solid',x:ax,y:ay,r:9,fill:AMBER,label:'A',ly:ay+30,tip:'物体在某时刻经过 A 点。'});
 add(S,seg(u,.32,.5),'ptB2',{type:'solid',x:bx,y:by,r:7,fill:PURPLE,label:'B',ly:by+27,tip:'很短时间 Δt 后到达 B 点。'});
 add(S,seg(u,.38,.62),'ds2',arcHighlight(cx,cy,r,aA,aB,ORANGE,7,'橙色圆弧表示 Δt 内通过的弧长 Δs。'));
 add(S,seg(u,.5,.72),'dsl2',text((ax+bx)/2-35,(ay+by)/2-10,'Δs','tm','弧长 Δs。'));
 const [tx,ty]=tangentUnit(aA,1);
 add(S,seg(u,.58,.82),'v2',carrow(ax,ay,ax+tx*82,ay+ty*82,GREEN,'v','绿色箭头表示线速度 v，从物体所在的 A 点出发，沿 A 点切线方向。',18,-4));
 add(S,seg(u,.62,.84),'tan2',{type:'lines',lines:[[[ax-tx*42,ay-ty*42],[ax+tx*42,ay+ty*42]]],color:GREEN,width:1.8,dash:true,x:ax-45,y:ay-45,w:90,h:90,tip:'A 点的切线。'});
 add(S,seg(u,.2,.45),'fcv',{type:'formulaCard',x:520,y:176,w:230,h:78,s:'v = Δs / Δt',sub:'很短时间内的弧长 ÷ 时间',tip:'线速度的大小等于弧长 Δs 与时间 Δt 之比。'});
 add(S,seg(u,.62,.9),'fcv2',{type:'formulaCard',x:520,y:282,w:230,h:78,s:'方向：沿切线',sub:'在 A 点沿 A 点切线方向',tip:'教材结论：线速度的方向为物体做圆周运动时该点的切线方向。'});
 add(S,seg(u,.82,1),'note2',text(520,375,'Δt 非常非常小','tm','此时弧长 Δs 与位移大小几乎没差别，线速度就是瞬时速度。'))});

step(13,'如果物体沿圆周运动，并且线速度的大小处处相等，这种运动叫作匀速圆周运动。注意：“匀速”只是速率不变；速度方向沿切线、时刻在变，所以匀速圆周运动仍是变速运动。',(S,u)=>{
 wipe(S,u);
 const cx=270,cy=286,r=128;
 add(S,seg(u,0,.2),'orb3',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'匀速圆周运动的圆形轨迹。'});
 add(S,seg(u,0,.2),'center3',{type:'solid',x:cx,y:cy,r:5,fill:BLUE,label:'O',ly:cy+23,tip:'圆心。'});
 const angles=[-1.55,-.25,1.15];
 angles.forEach((a,i)=>{
  const [x,y]=polar(cx,cy,r,a),[tx,ty]=tangentUnit(a,1),show=seg(u,.16+i*.13,.42+i*.13);
  add(S,show,'p3'+i,{type:'solid',x,y,r:9,fill:i===1?AMBER:CYAN,tip:'圆周上不同位置的同一个运动物体（分时刻画出）。'});
  add(S,show,'v3'+i,carrow(x,y,x+tx*72,y+ty*72,GREEN,'v','三个速度箭头画成同样长，表示速率不变；但方向各不相同。',16,-6));
 });
 const moveA=-1.55+seg(u,.08,.88)*Math.PI*1.7,[mx,my]=polar(cx,cy,r,moveA);
 add(S,seg(u,.06,.18),'m3',{type:'solid',x:mx,y:my,r:8,fill:AMBER,tip:'物体以不变的速率沿圆周运动。'});
 /* 平移到右侧比较方向 */
 add(S,seg(u,.58,.78),'cmpT3',text(531,128,'把速度矢量平移到一起比较','tm','矢量平移不改变它本身，只便于比较。'));
 angles.forEach((a,i)=>{
  const [tx,ty]=tangentUnit(a,1),x0=535,y0=270;
  add(S,seg(u,.62+i*.08,.84+i*.08),'cmp3'+i,carrow(x0,y0,x0+tx*52,y0+ty*52,GREEN,'','三个速度矢量从同一点画出：同样长、不同方向，说明速度矢量在变化。'));
 });
 add(S,seg(u,.6,.8),'cmpO3',{type:'solid',x:535,y:270,r:4,fill:GRAYC,tip:'三个速度矢量平移后的共同起点。'});
 add(S,seg(u,.82,1),'key3',{type:'formulaCard',x:520,y:427,w:235,h:74,s:'速率不变 ≠ 速度不变',sub:'方向时刻在变 → 是变速运动',tip:'这里的“匀速”指速率不变，不是速度矢量不变。'})});

step(12,'仅仅说“沿圆弧跑得快”还不够。半径 OA 在时间 Δt 内转过角 Δθ，Δθ 与 Δt 之比叫作角速度：ω = Δθ/Δt；国际单位制中角速度单位是弧度每秒，符号 rad/s。',(S,u)=>{
 wipe(S,u);
 const cx=286,cy=300,r=132;
 add(S,seg(u,0,.2),'orb4',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'圆周轨迹。'});
 add(S,seg(u,0,.2),'center4',{type:'solid',x:cx,y:cy,r:6,fill:BLUE,label:'O',ly:cy+25,tip:'圆心 O。'});
 const a0=-1.95,a1=a0+seg(u,.18,.72)*1.18;
 const [x0,y0]=polar(cx,cy,r,a0),[x1,y1]=polar(cx,cy,r,a1);
 add(S,seg(u,.1,.28),'oa4',radiusLine(cx,cy,x0,y0,'半径 OA 的初始位置。'));
 add(S,seg(u,.25,.48),'ob4',{type:'lines',lines:[[[cx,cy],[x1,y1]]],color:PURPLE,width:3,x:cx,y:cy,w:Math.abs(x1-cx),h:Math.abs(y1-cy),tip:'半径 OA 在 Δt 后转到 OB。'});
 add(S,seg(u,.3,.58),'sec4',{type:'sector',x:cx,y:cy,r:66,a0,a1,fill:ORANGE,tip:'橙色扇形表示半径扫过的角 Δθ。'});
 add(S,seg(u,.45,.68),'thlab4',text(cx+70*Math.cos((a0+a1)/2),cy+70*Math.sin((a0+a1)/2),'Δθ','tm','半径在 Δt 内转过的角。'));
 add(S,seg(u,.18,.35),'ptA4',{type:'solid',x:x0,y:y0,r:8,fill:AMBER,label:'A',ly:y0+27,tip:'初始位置 A。'});
 add(S,seg(u,.35,.55),'ptB4',{type:'solid',x:x1,y:y1,r:8,fill:PURPLE,label:'B',ly:y1+27,tip:'经过 Δt 后的位置 B。'});
 add(S,seg(u,.16,.45),'fcw',{type:'formulaCard',x:532,y:185,w:220,h:78,s:'ω = Δθ / Δt',sub:'角 ÷ 时间',tip:'角速度描述物体绕圆心转动的快慢。'});
 add(S,seg(u,.58,.86),'unit4',{type:'formulaCard',x:532,y:296,w:220,h:78,s:'单位：rad/s',sub:'弧度每秒；运算中常略写 rad',tip:'国际单位制中，角的单位是弧度 rad，时间单位是秒 s。'});
 add(S,seg(u,.8,1),'key4',text(532,388,'ω 越大，同样时间转过角度越大','tm','角速度描述“绕圆心转动”的快慢。'))});

step(13,'圆周运动有周期性：物体运动一周后又回到初始位置。做匀速圆周运动的物体，运动一周所用的时间叫作周期 T；技术中也常用转速 n，即转动圈数与所用时间之比，单位常用 r/s 或 r/min。',(S,u)=>{
 wipe(S,u);
 const cx=270,cy=286,r=124;
 add(S,seg(u,0,.18),'orb5',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'圆形轨迹。'});
 add(S,seg(u,0,.18),'center5',{type:'solid',x:cx,y:cy,r:5,fill:BLUE,label:'O',ly:cy+22,tip:'圆心。'});
 const lap=seg(u,.08,.78),a=-Math.PI/2+lap*Math.PI*2,aSec=a,[x,y]=polar(cx,cy,r,a);
 add(S,seg(u,.08,.2),'m5',{type:'solid',x,y,r:10,fill:AMBER,label:'小孩',lx:x+32,ly:y-4,tip:'坐在旋转木马上的小孩，运动一周后又回到初始位置。'});
 add(S,seg(u,.15,.35),'sec5',{type:'sector',x:cx,y:cy,r:66,a0:-Math.PI/2,a1:aSec,fill:ORANGE,tip:'橙色扇形表示已经转过的一周中的部分。'});
 add(S,seg(u,.28,.55),'lap5',text(cx,cy-r-43,`已转过 ${xf(lap)} 圈`,'tm','匀速圆周运动中，转角随时间均匀增加。'));
 add(S,seg(u,.48,.72),'start5',{type:'solid',x:cx,y:cy-r,r:5,fill:GREEN,label:'起点',lx:cx-38,ly:cy-r+4,tip:'运动一周后会回到初始位置。'});
 add(S,seg(u,.45,.68),'fcT',{type:'formulaCard',x:530,y:168,w:225,h:76,s:'周期 T',sub:'运动一周所用的时间',tip:'周期的单位与时间单位相同。'});
 add(S,seg(u,.62,.84),'fcn',{type:'formulaCard',x:530,y:275,w:225,h:76,s:'转速 n',sub:'圈数 ÷ 时间',tip:'转速常用 r/s 或 r/min；它们不是国际单位制单位。'});
 add(S,seg(u,.78,1),'rel5',text(530,376,'匀速时：n = 1/T，ω = 2π/T','tm','由周期、转速和角速度的定义直接得到；1 圈对应 2π rad。'))});

chapter('2 · 线速度与角速度的关系');
step(13,'线速度看“沿圆弧走了多快”，角速度看“绕圆心转过多快”。当 Δθ 用弧度表示时，弧长满足 Δs = rΔθ。两边同除以 Δt，就得到圆周运动的重要关系：v = ωr。',(S,u)=>{
 wipe(S,u);
 const cx=258,cy=302,r=128;
 const a0=-2.05,a1=-.82;
 add(S,seg(u,0,.18),'orb6',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'半径为 r 的圆周。'});
 add(S,seg(u,0,.18),'center6',{type:'solid',x:cx,y:cy,r:5,fill:BLUE,label:'O',ly:cy+22,tip:'圆心。'});
 const [x0,y0]=polar(cx,cy,r,a0),[x1,y1]=polar(cx,cy,r,a1);
 add(S,seg(u,.1,.3),'r60',radiusLine(cx,cy,x0,y0,'半径 OA。'));
 add(S,seg(u,.16,.36),'r61',{type:'lines',lines:[[[cx,cy],[x1,y1]]],color:PURPLE,width:3,x:cx,y:cy,w:Math.abs(x1-cx),h:Math.abs(y1-cy),tip:'半径转过 Δθ 后的位置 OB。'});
 add(S,seg(u,.25,.48),'sec6',{type:'sector',x:cx,y:cy,r:61,a0,a1,fill:ORANGE,tip:'圆心角 Δθ。'});
 add(S,seg(u,.28,.52),'arc6',arcHighlight(cx,cy,r,a0,a1,ORANGE,7,'弧长 Δs。'));
 add(S,seg(u,.42,.62),'rlab6',text((cx+x0)/2-22,(cy+y0)/2,'r','tm','圆周半径 r。'));
 add(S,seg(u,.42,.62),'sl6',text((x0+x1)/2-16,(y0+y1)/2+18,'Δs','tm','弧长 Δs。'));
 add(S,seg(u,.42,.62),'thl6',text(cx+73*Math.cos((a0+a1)/2),cy+73*Math.sin((a0+a1)/2),'Δθ','tm','圆心角 Δθ。'));
 const fy=126,gap=86;
 add(S,seg(u,.2,.4),'eq61',{type:'formulaCard',x:518,y:fy,w:236,h:64,s:'v = Δs / Δt',tip:'线速度的定义。'});
 add(S,seg(u,.34,.54),'eq62',{type:'formulaCard',x:518,y:fy+gap,w:236,h:64,s:'ω = Δθ / Δt',tip:'角速度的定义。'});
 add(S,seg(u,.48,.68),'eq63',{type:'formulaCard',x:518,y:fy+gap*2,w:236,h:64,s:'Δs = r Δθ',sub:'Δθ 以弧度为单位',tip:'弧度制下，弧长等于半径乘圆心角。'});
 add(S,seg(u,.7,.9),'eq64',{type:'formulaCard',x:518,y:fy+gap*3,w:236,h:70,s:'v = ωr',sub:'线速度 = 角速度 × 半径',tip:'教材结论：线速度的大小等于角速度的大小与半径的乘积。'});
 add(S,seg(u,.86,1),'arr6a',arrow(430,300,482,300,[450,282],[466,282],'由前三个关系合并得到 v=ωr。'))});

step(12,'v = ωr 先解释同一个轮上的点：同一轮转动时，各点角速度 ω 相同；离转轴越远，半径 r 越大，线速度 v 就越大。同一轮半径中点的线速度，是边缘点的一半。',(S,u)=>{
 wipe(S,u);
 const cx=292,cy=292,r=128,rot=-Math.PI/2+seg(u,.08,.9)*Math.PI*1.5;
 add(S,seg(u,0,.18),'wheel7',{type:'wheel',x:cx,y:cy,r,rot,label:'同一个转动的轮',tip:'轮上各处绕同一转轴转动，角速度相同。'});
 add(S,seg(u,0,.18),'center7',{type:'solid',x:cx,y:cy,r:6,fill:BLUE,label:'O',ly:cy+24,tip:'转轴。'});
 const a=rot,[xa,ya]=polar(cx,cy,r,a),[xc,yc2]=polar(cx,cy,r/2,a);
 add(S,seg(u,.15,.35),'lineA7',radiusLine(cx,cy,xa,ya,'边缘点 A 的半径是 r。'));
 add(S,seg(u,.15,.35),'ptA7',{type:'solid',x:xa,y:ya,r:9,fill:AMBER,label:'A',lx:xa+20,ly:ya+10,tip:'边缘点 A，到转轴距离为 r。'});
 add(S,seg(u,.15,.35),'ptC7',{type:'solid',x:xc,y:yc2,r:7,fill:PURPLE,label:'C',lx:xc+18,ly:yc2-16,tip:'半径中点 C，到转轴距离为 r/2。'});
 const [tx,ty]=tangentUnit(a,1);
 add(S,seg(u,.45,.7),'vA7',carrow(xa,ya,xa+tx*78,ya+ty*78,GREEN,'vA','A 在边缘，半径大，线速度大。',14,-10));
 add(S,seg(u,.45,.7),'vC7',carrow(xc,yc2,xc+tx*39,yc2+ty*39,GREEN,'vC','C 的半径是 A 的一半，角速度相同，所以线速度也是一半。',14,-10));
 add(S,seg(u,.55,.78),'sameW7',{type:'formulaCard',x:535,y:165,w:220,h:70,s:'同一个轮：ω 相同',tip:'同一轮上各点在相同时间内转过相同的角度。'});
 add(S,seg(u,.7,.92),'prop7',{type:'formulaCard',x:535,y:270,w:220,h:78,s:'v ∝ r',sub:'r 加倍，v 也加倍',tip:'由 v=ωr，在 ω 相同时，线速度与半径成正比。'});
 add(S,seg(u,.84,1),'half7',text(535,365,'rC = rA/2  →  vC = vA/2','tm','这是教材练习中 A、C 两点的关系。'))});

step(13,'再看皮带或链条连接的两个轮。皮带不可伸长、不打滑，所以两轮边缘上的点在相等时间内通过的弧长相等，边缘线速度大小相等；半径越小，要转出同样弧长，角速度就越大。',(S,u)=>{
 wipe(S,u);
 const x1=214,x2=478,cy=282,R=94,r=47;
 const rot=seg(u,.08,.92)*Math.PI*2.2,rot2=rot*R/r;
 add(S,seg(u,0,.18),'big8',{type:'gear',x:x1,y:cy,r:R,rot,label:'大轮',tip:'大轮半径大。'});
 add(S,seg(u,0,.18),'small8',{type:'gear',x:x2,y:cy,r,rot:rot2,label:'小轮',tip:'小轮半径小；皮带传动中两轮同向转动。'});
 add(S,seg(u,0,.18),'beltT',beltLoop(x1,cy,R,x2,cy,r,PURPLE,4,'紫色闭合回路表示绷紧的皮带：直线段在两轮外公切点上，弧段绕在轮缘上。皮带不可伸长且不打滑。'));
 const [ax,ay]=polar(x1,cy,R,rot),[bx,by]=polar(x2,cy,r,rot2+Math.PI/2);
 add(S,seg(u,.2,.38),'ptA8',{type:'solid',x:ax,y:ay,r:8,fill:AMBER,label:'A',lx:ax-22,ly:ay-8,tip:'大轮边缘上的点 A。'});
 add(S,seg(u,.2,.38),'ptB8',{type:'solid',x:bx,y:by,r:8,fill:CYAN,label:'B',lx:bx+22,ly:by-8,tip:'小轮边缘上的点 B。'});
 const [atx,aty]=tangentUnit(rot,1),[btx,bty]=tangentUnit(rot2+Math.PI/2,1);
 add(S,seg(u,.4,.65),'va8',carrow(ax,ay,ax+atx*68,ay+aty*68,GREEN,'v','边缘线速度大小相等。',14,-8));
 add(S,seg(u,.4,.65),'vb8',carrow(bx,by,bx+btx*68,by+bty*68,GREEN,'v','边缘线速度大小相等。',14,-8));
 add(S,seg(u,.5,.72),'eq8',{type:'formulaCard',x:516,y:111,w:230,h:66,s:'皮带不打滑：vA = vB',tip:'相等时间内，两轮边缘通过的弧长相等。'});
 add(S,seg(u,.7,.92),'prop8',{type:'formulaCard',x:516,y:466,w:230,h:66,s:'v 相等 → ω 跟 r 成反比',tip:'由 v=ωr，r 越小，要保持同样的 v，ω 越大。'});
 add(S,seg(u,.82,1),'turn8',text(340,505,'小轮半径是大轮的一半，小轮角速度就是大轮的 2 倍','tm','动画中的转角比例也按这个关系绘制。'))});

step(13,'教材例题：旋转木马半径 r = 4.0 m，小孩线速度 v = 2.0 m/s。由 ω = v/r 得 ω = 0.5 rad/s；再由 T = 2πr/v 得 T = 12.6 s。注意代入时单位要一致。',(S,u)=>{
 wipe(S,u);
 const cx=250,cy=286,r=126;
 const frac=seg(u,.1,.82),a=-Math.PI/2+frac*Math.PI*2*.5;
 add(S,seg(u,0,.18),'orb9',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:2.2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'从上方俯视旋转木马，圆形轨迹半径为 4.0 m。'});
 add(S,seg(u,0,.18),'center9',{type:'solid',x:cx,y:cy,r:6,fill:BLUE,label:'轴',lx:cx-22,ly:cy+4,tip:'中心轴。'});
 const [x,y]=polar(cx,cy,r,a);
 add(S,seg(u,.1,.25),'kid9',{type:'solid',x,y,r:10,fill:AMBER,label:'小孩',lx:x+24,ly:y-14,tip:'小孩做匀速圆周运动，线速度为 2.0 m/s。'});
 const [tx,ty]=tangentUnit(a,1);
 add(S,seg(u,.24,.48),'v9',carrow(x,y,x+tx*72,y+ty*72,GREEN,'2.0 m/s','绿色箭头表示线速度 v，从小孩所在位置出发，沿切线。',16,-8));
 add(S,seg(u,.22,.4),'r9',radiusLine(cx,cy,x,y,'半径 r = 4.0 m。'));
 add(S,seg(u,.4,.58),'known9',{type:'formulaCard',x:522,y:132,w:232,h:70,s:'已知：r = 4.0 m，v = 2.0 m/s',tip:'取自教材例题。'});
 add(S,seg(u,.52,.72),'calc91',{type:'formulaCard',x:522,y:226,w:232,h:70,s:'ω = v/r = 2.0/4.0',sub:'ω = 0.5 rad/s',tip:'由 v=ωr 变形得到 ω=v/r。'});
 add(S,seg(u,.68,.9),'calc92',{type:'formulaCard',x:522,y:322,w:232,h:74,s:'T = 2πr/v',sub:'T = 2π×4.0/2.0 = 12.6 s',tip:'一周弧长是 2πr，除以线速度就是运动一周的时间。'});
 add(S,seg(u,.86,1),'ans9',text(522,414,'答：角速度 0.5 rad/s，周期 12.6 s','tm','数值与教材例题一致。'))});

chapter('3 · 传动装置中的应用');
step(13,'回到教材开头的自行车问题：链条不可伸长、不打滑，所以大、小齿轮边缘上的点在相等时间内通过相等弧长，边缘线速度相等；但同一齿轮上离转轴越远的点，线速度越大。两种“快”不是同一个物理量。',(S,u)=>{
 wipe(S,u);
 const x1=225,x2=475,cy=282,R=88,r=42;
 const rot=seg(u,.08,.92)*Math.PI*2,rot2=rot*R/r;
 add(S,seg(u,0,.18),'big10',{type:'gear',x:x1,y:cy,r:R,rot,label:'大齿轮',tip:'脚踏板带动的大齿轮。'});
 add(S,seg(u,0,.18),'small10',{type:'gear',x:x2,y:cy,r,rot:rot2,label:'小齿轮',tip:'后轮处的小齿轮。'});
 add(S,seg(u,0,.18),'chain10',beltLoop(x1,cy,R,x2,cy,r,PURPLE,4,'紫色闭合回路表示链条：直线段在两齿轮外公切点上，弧段绕在轮缘上。链条不可伸长，也不脱离齿轮打滑。'));
 const qa=rot,qb=rot2+Math.PI/3;
 const [ax,ay]=polar(x1,cy,R,qa),[bx,by]=polar(x2,cy,r,qb),[ix,iy]=polar(x1,cy,R/2,qa);
 add(S,seg(u,.18,.36),'rim10a',{type:'solid',x:ax,y:ay,r:8,fill:AMBER,label:'边缘',lx:ax+50,ly:ay-14,tip:'大齿轮边缘上的点。'});
 add(S,seg(u,.18,.36),'rim10b',{type:'solid',x:bx,y:by,r:8,fill:CYAN,label:'边缘',lx:bx+28,ly:by-6,tip:'小齿轮边缘上的点。'});
 add(S,seg(u,.28,.48),'inner10',{type:'solid',x:ix,y:iy,r:7,fill:PURPLE,label:'内侧 r/2',lx:ix+8,ly:iy-24,tip:'同一齿轮上离转轴较近的点；这里取半径的一半。'});
 const [atx,aty]=tangentUnit(qa,1),[btx,bty]=tangentUnit(qb,1),[itx,ity]=tangentUnit(qa,1);
 add(S,seg(u,.44,.68),'va10',carrow(ax,ay,ax+atx*64,ay+aty*64,GREEN,'v','两个齿轮边缘的线速度大小相等。',14,-8));
 add(S,seg(u,.44,.68),'vb10',carrow(bx,by,bx+btx*64,by+bty*64,GREEN,'v','两个齿轮边缘的线速度大小相等。',14,-8));
 add(S,seg(u,.52,.72),'vi10',carrow(ix,iy,ix+itx*32,iy+ity*32,GREEN,'v/2','同一齿轮上，内侧点半径较小，线速度较小。',-30,-4));
 add(S,seg(u,.66,.86),'ans10',{type:'formulaCard',x:340,y:478,w:440,h:62,s:'边缘：v 相等；同轮：ω 相等，v 随 r 增大',tip:'比较圆周运动快慢时，要先说清比较的是线速度还是角速度。'});
 add(S,seg(u,.86,1),'key10',text(340,110,'“哪个运动得更快？”要先问：比 v，还是比 ω？','th','线速度和角速度描述的是两种不同的快慢。'))});

step(13,'教材练习中的摩擦传动装置：A、B 分别在大、小轮边缘，C 在大轮半径中点，大轮半径是小轮的 2 倍，接触面无滑动。A、B 可说明 v 相等时 ω 跟 r 成反比；A、C 可说明 ω 相等时 v 跟 r 成正比；B、C 半径相等，可说明 v 跟 ω 成正比。',(S,u)=>{
 wipe(S,u);
 const x1=245,cy=250,R=100,x2=x1+R+50,r=50;
 const drive=seg(u,.08,.92)*Math.PI*2;
 const rot=-Math.PI/2+drive,rotSmall=-Math.PI/2-drive*R/r;
 add(S,seg(u,0,.18),'big11',{type:'wheel',x:x1,y:cy,r:R,rot,label:'大轮',tip:'光滑轮缘的大轮。大轮半径是小轮的 2 倍；它顺时针转动。'});
 add(S,seg(u,0,.18),'small11',{type:'wheel',x:x2,y:cy,r,rot:rotSmall,label:'小轮',tip:'光滑轮缘的小轮。两轮靠摩擦传动，接触面上没有滑动，所以小轮反向转动，角速度大小是大轮的 2 倍。'});
 add(S,seg(u,.12,.28),'touch11',{type:'solid',x:x1+R,y:cy,r:5,fill:RED,tip:'两轮接触处。没有滑动意味着接触处边缘线速度大小相等。'});
 /* A、B、C 都画成随轮一起转的点；本步结束时恰好转回最高处，便于比较。 */
 const aa=rot,ac=rot,ab=rotSmall;
 const [ax,ay]=polar(x1,cy,R,aa),[cx2,cy2]=polar(x1,cy,R/2,ac),[bx,by]=polar(x2,cy,r,ab);
 add(S,seg(u,.2,.38),'A11',{type:'solid',x:ax,y:ay,r:8,fill:AMBER,label:'A',lx:ax+22,ly:ay-12,tip:'A 在大轮边缘。'});
 add(S,seg(u,.2,.38),'B11',{type:'solid',x:bx,y:by,r:8,fill:CYAN,label:'B',lx:bx+22,ly:by-12,tip:'B 在小轮边缘。'});
 add(S,seg(u,.2,.38),'C11',{type:'solid',x:cx2,y:cy2,r:7,fill:PURPLE,label:'C',lx:cx2+24,ly:cy2+10,tip:'C 在大轮半径中点。'});
 const vaLen=62,vbLen=62,vcLen=31;
 const [atx,aty]=tangentUnit(aa,1),[ctx,cty]=tangentUnit(ac,1),[btx,bty]=tangentUnit(ab,-1);
 add(S,seg(u,.34,.55),'va11',carrow(ax,ay,ax+atx*vaLen,ay+aty*vaLen,GREEN,'vA','A 点线速度，从 A 出发并沿切线。',14,-8));
 add(S,seg(u,.34,.55),'vb11',carrow(bx,by,bx+btx*vbLen,by+bty*vbLen,GREEN,'vB','B 点线速度；摩擦传动使两轮转向相反，但边缘速率大小相等。',14,-8));
 add(S,seg(u,.34,.55),'vc11',carrow(cx2,cy2,cx2+ctx*vcLen,cy2+cty*vcLen,GREEN,'vC','C 与 A 同轮，角速度相同，半径一半，所以速率一半。',14,-8));
 add(S,seg(u,.52,.68),'pairAB',{type:'formulaCard',x:155,y:448,w:230,h:66,s:'A—B：v 相等',sub:'ω 跟 r 成反比',tip:'A、B 在接触传动轮边缘，vA=vB；大轮半径是小轮 2 倍，所以大轮角速度是小轮的一半。'});
 add(S,seg(u,.64,.8),'pairAC',{type:'formulaCard',x:405,y:448,w:230,h:66,s:'A—C：ω 相等',sub:'v 跟 r 成正比',tip:'A、C 在同一个大轮上，角速度相同；C 的半径是 A 的一半，线速度也是一半。'});
 add(S,seg(u,.76,.95),'pairBC',{type:'formulaCard',x:565,y:448,w:170,h:66,s:'B—C：r 相等',sub:'v 跟 ω 成正比',tip:'C 到大轮轴的距离等于小轮半径，因此 B、C 半径相等；比较 v=ωr 可知 v 跟 ω 成正比。'});
 add(S,seg(u,.9,1),'note11',text(340,516,'选对比较对象，才能把 v=ωr 用清楚','th','三个关系不是背结论，而是看哪个量相同。'))});

step(14,'总结一下：圆周运动用线速度 v、角速度 ω、周期 T、转速 n 来描述。v=Δs/Δt，方向沿切线；ω=Δθ/Δt；T 是转一周的时间；n 是圈数与时间的比；用弧度时 v=ωr。“匀速圆周运动”的速率不变，但速度方向时刻在变，所以它是变速运动。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'sum0',text(340,76,'圆周运动的四种描述 + 一条核心关系','th','下面到实验台亲手调一调。'));
 add(S,seg(u,.12,.3),'sum1',{type:'formulaCard',x:170,y:162,w:250,h:78,s:'v = Δs / Δt',sub:'线速度 · 方向沿切线',tip:'描述沿圆弧运动的快慢。'});
 add(S,seg(u,.24,.42),'sum2',{type:'formulaCard',x:510,y:162,w:250,h:78,s:'ω = Δθ / Δt',sub:'角速度 · rad/s',tip:'描述绕圆心转动的快慢。'});
 add(S,seg(u,.36,.54),'sum3',{type:'formulaCard',x:170,y:274,w:250,h:78,s:'T：转一周的时间',sub:'n：圈数 ÷ 时间',tip:'周期和转速都描述周期性。'});
 add(S,seg(u,.48,.66),'sum4',{type:'formulaCard',x:510,y:274,w:250,h:78,s:'v = ωr',sub:'线速度 = 角速度 × 半径',tip:'圆周运动中线速度、角速度、半径的关系。'});
 add(S,seg(u,.62,.82),'sum5',{type:'formulaCard',x:340,y:392,w:440,h:72,s:'“匀速” = 速率不变',sub:'速度方向时刻在变 → 仍是变速运动',tip:'这是最容易误解的一点。'});
 /* 小圆做最后的形象回顾 */
 const cx=340,cy=486,r=28,a=-Math.PI/2+seg(u,.72,1)*Math.PI*2,[x,y]=polar(cx,cy,r,a),[tx,ty]=tangentUnit(a,1);
 add(S,seg(u,.72,.86),'miniOrbit',{type:'lines',lines:[circlePts(cx,cy,r)],color:GRAYC,width:1.8,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'圆周运动回顾小图。'});
 add(S,seg(u,.72,.86),'miniP',{type:'solid',x,y,r:5,fill:AMBER,tip:'运动点。'});
 add(S,seg(u,.78,.92),'miniV',carrow(x,y,x+tx*28,y+ty*28,GREEN,'','线速度沿切线。'));
 add(S,seg(u,.88,1),'goExp',text(340,526,'到下面的实验台：调半径和角速度，看 v、T、n 怎样变','tm','动手调一调，直觉才会牢。'))});
