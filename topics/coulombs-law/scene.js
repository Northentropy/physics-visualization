/* 库仑定律 · 分步导览。画面状态随时间逐帧重建。 */
registerType('clLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('clCharge',(it,T,o,tp)=>{
 const sign=it.sign==='+'?'+':it.sign==='-'?'−':'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.4"/>${sign?T(it.x,it.y,sign,'th'):''}${it.q?T(it.x,it.y-it.r-15,it.q,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`},{centered:true});
registerType('clArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`});
registerType('clCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?'th':'tm')).join('')}</g>`});
registerType('clRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??4}" fill="${it.fill}" stroke="${it.stroke||'none'}" stroke-width="${it.sw??1}"/>${it.label?T(it.x+it.w/2,it.y+it.h+16,it.label,'ts'):''}</g>`);
registerType('clDist',(it,T,o,tp)=>`<g${o}${tp}><line x1="${it.x1}" y1="${it.y}" x2="${it.x2}" y2="${it.y}" stroke="${it.color}" stroke-width="2.1" stroke-dasharray="7 5" stroke-linecap="round"/><line x1="${it.x1}" y1="${it.y-7}" x2="${it.x1}" y2="${it.y+7}" stroke="${it.color}" stroke-width="2.1" stroke-linecap="round"/><line x1="${it.x2}" y1="${it.y-7}" x2="${it.x2}" y2="${it.y+7}" stroke="${it.color}" stroke-width="2.1" stroke-linecap="round"/>${T((it.x1+it.x2)/2,it.y+18,it.label,'ts')}</g>`);

const CL_RED='#dc2626',CL_BLUE='#0284c7',CL_GREEN='#059669',CL_ORANGE='#ea580c',CL_PURPLE='#7c3aed',CL_GRAY='#64748b',CL_AMBER='#d97706',CL_CYAN='#0891b2';
const clWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const clText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const clLine=(lines,color,width=2.5,tip='',dash=false)=>({type:'clLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const clCard=(x,y,w,h,rows,tip='')=>({type:'clCard',x,y,w,h,rows,tip});
const clCharge=(x,y,r,fill,sign,q,label,tip,lx,ly)=>({type:'clCharge',x,y,r,fill,sign,q,label,tip,lx,ly});
const clArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'clArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const clDist=(x1,x2,y,label,tip)=>({type:'clDist',x1,x2,y,label,tip,color:CL_GRAY});
const clPanel=(x,y,w,h,tip='')=>clLine([[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]],CL_GRAY,1.7,tip);

chapter('1 · 从定性到定量');
step(13,'实验已经告诉我们：电荷之间的作用力随电荷量增大而增大，随距离增大而减小。可它到底遵循什么定量规律？这一节要把“吸引或排斥”变成可计算的表达式。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.02,.16),'p11',clPanel(45,72,280,330,'左侧比较电荷量的影响。'));
 add(S,seg(u,.02,.16),'p12',clPanel(355,72,280,330,'右侧比较距离的影响。'));
 add(S,seg(u,.1,.25),'q11',clCharge(115,190,28,CL_RED,'+','q','','带正电的小球。'));
 add(S,seg(u,.1,.25),'q12',clCharge(235,190,28,CL_RED,'+','q','','同种电荷互相排斥。'));
 add(S,seg(u,.22,.4),'f111',clArrow(87,190,55,190,CL_ORANGE,'F','左侧电荷受到的斥力。',-4,-13));
 add(S,seg(u,.22,.4),'f112',clArrow(263,190,295,190,CL_ORANGE,'F','右侧电荷受到的斥力。',-2,-13));
 add(S,seg(u,.3,.48),'q13',clCharge(115,315,28,CL_RED,'+','2q','','电荷量增大。'));
 add(S,seg(u,.3,.48),'q14',clCharge(235,315,28,CL_RED,'+','q','','距离不变。'));
 add(S,seg(u,.42,.58),'f121',clArrow(87,315,52,315,CL_ORANGE,'更大','电荷量乘积变大，力变大。',20,-13));
 add(S,seg(u,.42,.58),'f122',clArrow(263,315,307,315,CL_ORANGE,'','电荷量乘积变大，力变大。',0,0));
 add(S,seg(u,.12,.28),'d1a',clCharge(430,175,25,CL_RED,'+','q',''));
 add(S,seg(u,.12,.28),'d1b',clCharge(575,175,25,CL_RED,'+','q',''));
 add(S,seg(u,.22,.4),'dist1',clDist(430,575,224,'r','两点电荷间的距离。'));
 add(S,seg(u,.3,.48),'d2a',clCharge(455,325,25,CL_RED,'+','q',''));
 add(S,seg(u,.3,.48),'d2b',clCharge(550,325,25,CL_RED,'+','q',''));
 add(S,seg(u,.4,.55),'dist2',clDist(455,550,374,'r 更小','距离变小，力明显变大。'));
 add(S,seg(u,.52,.72),'f21',clArrow(430,325,374,325,CL_ORANGE,'更大','距离越近，斥力越大。',-4,-14));
 add(S,seg(u,.7,1),'qend1',clCard(340,476,520,64,['电荷量、距离都会影响静电力','定量规律是什么？'],'从定性关系走向定量规律。'))});

step(13,'一个自然的猜想是：它会不会像万有引力那样，与“量的乘积”成正比、与距离二次方成反比？类比能启发猜想，但类比不是证明，必须由实验检验。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.2),'m1',clCharge(160,190,28,CL_BLUE,'','m₁','物体 1','有质量的物体。'));
 add(S,seg(u,.04,.2),'m2',clCharge(470,190,28,CL_BLUE,'','m₂','物体 2','有质量的物体。'));
 add(S,seg(u,.18,.36),'gm1',clArrow(188,190,250,190,CL_GREEN,'F','物体 1 受到向右的引力。',-2,-14));
 add(S,seg(u,.18,.36),'gm2',clArrow(442,190,380,190,CL_GREEN,'F','物体 2 受到向左的引力。',-30,-14));
 add(S,seg(u,.28,.48),'geq',clCard(340,300,480,86,['万有引力：F = G m₁m₂ / r²','乘积 · 距离二次方反比','方向沿二者连线'],'这是已经学过的万有引力定律形式。'));
 add(S,seg(u,.48,.72),'qq1',clCharge(160,405,25,CL_RED,'+','q₁','电荷 1','带电体。'));
 add(S,seg(u,.48,.72),'qq2',clCharge(470,405,25,CL_BLUE,'−','q₂','电荷 2','异种电荷互相吸引。'));
 add(S,seg(u,.68,.92),'guess',clCard(340,492,480,62,['猜想：静电力也有相似形式？','类比不是证明，必须实验检验'],'教材特别强调类比在库仑定律建立中的作用与局限。'))});

chapter('2 · 点电荷模型');
step(13,'真实带电体都有大小、形状和电荷分布。只有当带电体间距离比自身大小大得多，形状、大小和电荷分布对作用力的影响可以忽略时，才能把它看作带电的点——点电荷。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.2),'p31',clPanel(48,85,260,300,'左侧：距离太近，不能忽略大小和形状。'));
 add(S,seg(u,.04,.2),'p32',clPanel(372,85,260,300,'右侧：距离足够远，可近似为点电荷。'));
 add(S,seg(u,.12,.28),'big1',{type:'clCharge',x:110,y:205,r:48,fill:'#f87171',sign:'+',q:'',label:'大带电体',tip:'真实带电体有大小、形状和电荷分布。'});
 add(S,seg(u,.12,.28),'big2',{type:'clCharge',x:235,y:205,r:48,fill:'#60a5fa',sign:'−',q:'',label:'距离不远',tip:'两带电体的大小和距离可以相比，点电荷近似不适用。'});
 add(S,seg(u,.34,.52),'no3',clText(178,342,'大小、形状和电荷分布不能忽略','tm','这时不能直接套点电荷公式。'));
 add(S,seg(u,.18,.36),'far1',clCharge(430,205,13,CL_RED,'+','q₁','可看成点','距离远大于自身大小时可近似为点电荷。'));
 add(S,seg(u,.18,.36),'far2',clCharge(590,205,13,CL_BLUE,'−','q₂','可看成点','距离远大于自身大小时可近似为点电荷。'));
 add(S,seg(u,.38,.58),'fard',clDist(430,590,258,'距离 ≫ 带电体大小','“远大于”是能否看成点电荷的关键。'));
 add(S,seg(u,.54,.78),'analogy3',clCard(340,440,520,74,['点电荷 类比 质点','都是有条件使用的理想化模型'],'质点忽略大小形状、保留质量；点电荷忽略大小形状和电荷分布、保留电荷量。'));
 add(S,seg(u,.8,1),'cond3',clText(340,505,'能否简化，由研究的问题和距离尺度决定','th','不是因为物体“小”就一定是点电荷。'))});

chapter('3 · 库仑怎样测量');
step(13,'库仑用扭秤测量微小的静电力：小球 A 与带电小球 C 带同种电荷后相互排斥，A 偏转，悬丝被扭转；然后扭转悬丝上端，使 A 回到初始位置，通过上端转过的角度比较力的大小。',(S,u)=>{
 clWipe(S,u);
 const cx=360,cy=250,L=120,maxd=28*Math.PI/180;
 const phi=maxd*seg(u,.16,.46)*(1-seg(u,.58,.86));
 const theta=Math.PI+phi,theta0=Math.PI;
 const ax=cx+L*Math.cos(theta),ay=cy+L*Math.sin(theta),bx=cx-L*Math.cos(theta),by=cy-L*Math.sin(theta);
 const ax0=cx+L*Math.cos(theta0),ay0=cy+L*Math.sin(theta0),bx0=cx-L*Math.cos(theta0),by0=cy-L*Math.sin(theta0);
 const cxp=240,cyp=360;
 add(S,seg(u,.02,.14),'frame4',clPanel(90,50,500,390,'扭秤俯视简化图。小球 A 在水平面内转动，悬丝垂直于画面。'));
 add(S,seg(u,.04,.16),'topview4',clText(145,76,'俯视示意','ts','小球 A 在水平面内转动，悬丝垂直于画面。'));
 add(S,seg(u,.08,.2),'base4',{...clLine([[[ax0,ay0],[bx0,by0]]],CL_GRAY,2.2,'虚线表示 A 的初始位置。',true),op:.5});
 add(S,seg(u,.1,.22),'pivot4',{type:'clCharge',x:cx,y:cy,r:10,fill:'#94a3b8',sign:'',q:'',label:'悬丝（俯视）',tip:'悬丝垂直于画面，图中用中心圆点表示。',lx:cx,ly:cy+42});
 add(S,seg(u,.14,.26),'rod4',clLine([[[ax,ay],[bx,by]]],CL_PURPLE,5,'绝缘棒绕悬丝转动，A 端带电球，B 端是平衡物。'));
 add(S,seg(u,.16,.3),'ballA4',clCharge(ax,ay,20,CL_RED,'+','A','被排斥的小球','小球 A 与 C 接触后带同种电荷。'));
 add(S,seg(u,.16,.3),'ballB4',{type:'clCharge',x:bx,y:by,r:18,fill:'#94a3b8',sign:'',q:'B',label:'平衡物',tip:'B 用来使绝缘棒平衡。'});
 add(S,seg(u,.18,.32),'ballC4',clCharge(cxp,cyp,22,CL_RED,'+','C','固定带电球','C 固定在原位不动；A 受斥力后绕悬丝偏转。'));
 const fdx=ax-cxp,fdy=ay-cyp,fl=Math.hypot(fdx,fdy),ux=fdx/fl,uy=fdy/fl;
 add(S,seg(u,.3,.52),'rep4',clArrow(ax+20*ux,ay+20*uy,ax+82*ux,ay+82*uy,CL_ORANGE,'斥力','A 受到 C 的排斥，方向始终沿两球连线。',10,-8));
 if(phi>.01){
  const arc=[];for(let i=0;i<=16;i++){const a=theta0+phi*i/16;arc.push([cx+48*Math.cos(a),cy+48*Math.sin(a)])}
  add(S,seg(u,.34,.52),'defarc4',clLine([arc],CL_AMBER,2.6,'A 离开初始位置的偏转角。'));
 }
 const thmax=theta0+maxd,amx=cx+L*Math.cos(thmax),amy=cy+L*Math.sin(thmax),bmx=cx-L*Math.cos(thmax),bmy=cy-L*Math.sin(thmax);
 add(S,seg(u,.52,.66),'ghostrod4',{...clLine([[[amx,amy],[bmx,bmy]]],CL_ORANGE,2.2,'橙色虚线保留 A 曾经偏转到的位置。',true),op:.55});
 add(S,seg(u,.52,.66),'ghostarc4',clLine([[...Array(17)].map((_,i)=>{const a=theta0+maxd*i/16;return[cx+48*Math.cos(a),cy+48*Math.sin(a)]})],CL_AMBER,2.2,'偏转角痕迹。',true));
 const dx1=520,dy1=112,dr=34,turn=55*Math.PI/180*seg(u,.58,.86),na=-Math.PI/2-turn;
 const circ=[];for(let i=0;i<=28;i++){const a=i/28*2*Math.PI;circ.push([dx1+dr*Math.cos(a),dy1+dr*Math.sin(a)])}
 const twarc=[];for(let i=0;i<=14;i++){const a=-Math.PI/2-turn*i/14;twarc.push([dx1+22*Math.cos(a),dy1+22*Math.sin(a)])}
 add(S,seg(u,.52,.64),'dial4',clLine([circ],CL_GRAY,1.8,'悬丝上端转角示意表盘。'));
 add(S,seg(u,.56,.7),'needle4',clLine([[[dx1,dy1],[dx1+29*Math.cos(na),dy1+29*Math.sin(na)]]],CL_PURPLE,3.4,'扭转悬丝上端。'));
 add(S,seg(u,.62,.78),'twarc4',clLine([twarc],CL_AMBER,2.4,'悬丝上端转过的角度。'));
 add(S,seg(u,.64,.8),'diallab4',clText(dx1,dy1+54,'悬丝上端转角','ts','通过上端转过的角度比较力的大小。'));
 add(S,seg(u,.5,.64),'stagelab4',clText(340,425,'先偏转 → 再扭转悬丝上端使 A 回到初始位置','tm','C 固定不动，虚线表示初始位置和偏转痕迹。'));
 add(S,seg(u,.78,1),'anglelab4',clCard(340,485,470,62,['A 回到初始位置后','由悬丝上端转角比较静电力大小'],'扭秤把微小的力转化为可测量的角位移。'))});

step(13,'改变 A、C 间距离 r，记录每次悬丝扭转角度，库仑发现：力 F 与距离 r 的二次方成反比，也就是 F∝1/r²。距离变成 2 倍，力约变成原来的 1/4。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.2),'axes5',clLine([[[105,390],[105,105]],[[105,390],[340,390]]],CL_GRAY,2.2,'左侧是 F—r 关系示意坐标。横轴原点表示 r=0。'));
 const pts=[];for(let i=0;i<=36;i++){const r=.45+i/36*2.75,x=105+65*r,y=390-(1/(r*r))/5*260;pts.push([x,y])}
 add(S,seg(u,.16,.38),'curve5',clLine([pts],CL_BLUE,3.4,'曲线表示 F 随 r 增大迅速减小，按 1/r² 变化；r<0.45 的陡峭部分未画出。'));
 const xr=105+65*1,x2r=105+65*2,yr=390-(1/5)*260,y2r=390-(1/4/5)*260;
 add(S,seg(u,.24,.4),'guides5',clLine([[[xr,yr],[xr,390]],[[x2r,y2r],[x2r,390]],[[105,yr],[xr,yr]],[[105,y2r],[x2r,y2r]]],CL_GRAY,1.5,'虚线标出 r 与 2r 的坐标。',true));
 add(S,seg(u,.28,.46),'dotr5',{type:'clCharge',x:xr,y:yr,r:5,fill:CL_ORANGE,sign:'',label:'F',tip:'距离为 r 时对应的力。',lx:xr,ly:yr-16});
 add(S,seg(u,.42,.6),'dot2r5',{type:'clCharge',x:x2r,y:y2r,r:5,fill:CL_GREEN,sign:'',label:'F/4',tip:'距离严格加倍后，力变为四分之一。',lx:x2r,ly:y2r-16});
 add(S,seg(u,.3,.5),'xtick5',clText(xr,414,'r','ts','距离 r 的横坐标。'));
 add(S,seg(u,.42,.62),'x2tick5',clText(x2r,414,'2r','ts','距离 2r 的横坐标；它到原点的距离严格是 r 刻度的两倍。'));
 add(S,seg(u,.3,.5),'xlab5',clText(337,414,'距离','ts','横轴表示距离。'));
 add(S,seg(u,.3,.5),'ylab5',clText(82,112,'F','ts','纵轴表示力，以 r 处的力为 1。'));
 add(S,seg(u,.34,.54),'scale5',clText(222,88,'纵轴以 r 处为 1；左端截断','ts','横轴按比例绘制，2r 到原点的距离严格是 r 到原点的 2 倍；r<0.45 的陡峭部分未画出。'));
 add(S,seg(u,.48,.68),'ratio5',clCard(220,462,260,62,['r → 2r','F → F/4'],'平方反比的直接后果。'));
 add(S,seg(u,.18,.36),'a5',clCharge(460,205,20,CL_RED,'+','A','','扭秤小球 A。'));
 const move=38*seg(u,.32,.74);
 add(S,seg(u,.18,.36),'c5',clCharge(590+move,205,22,CL_RED,'+','C','','改变距离 r。'));
 add(S,seg(u,.38,.58),'fd5',clDist(460,590+move,255,'r 增大','实验只改变距离，比较扭转角度。'));
 add(S,seg(u,.62,.88),'result5',clCard(505,425,245,92,['实验结论','F ∝ 1/r²','方向沿两电荷连线'],'库仑扭秤实验给出的距离关系。'))});

step(13,'库仑时代还没有电荷量单位。利用完全相同的金属球接触后平分电荷，可把 q 依次分成 q/2、q/4、q/8……于是又能比较电荷量对力的影响，得到 F∝q₁q₂。',(S,u)=>{
 clWipe(S,u);
 const touchmove=seg(u,.16,.42),sbx=250-49*touchmove,shared6=touchmove>=.98;
 add(S,seg(u,.04,.18),'s0',clCharge(145,180,28,CL_RED,'+',shared6?'q/2':'q','','完全相同的金属小球。'));
 add(S,seg(u,.04,.18),'s1',clCharge(sbx,180,28,shared6?CL_RED:'#94a3b8',shared6?'+':'',shared6?'q/2':'0','','完全相同的金属小球；它会移近并与带电球真实接触。'));
 add(S,seg(u,.3,.46),'pairlab6',clText(173,235,'两个相同金属球','ts','两球完全相同，接触后电荷量平分。'));
 add(S,seg(u,.14,.34),'touch6',clArrow(238,116,184,116,CL_GRAY,'移近并接触','相同金属球先真实接触，再分开；接触后电荷量平分。',-8,-13,3));
 add(S,seg(u,.4,.52),'touchmark6',{type:'clCharge',x:173,y:180,r:5,fill:CL_ORANGE,sign:'',q:'',label:'',tip:'两球表面真实接触。'});
 add(S,seg(u,.34,.5),'ha',clCharge(145,305,28,CL_RED,'+','q/2','','电荷量减半。'));
 add(S,seg(u,.34,.5),'hb',clCharge(250,305,28,CL_RED,'+','q/2','','电荷量减半。'));
 add(S,seg(u,.48,.64),'chain6',clCard(500,185,250,98,['q → q/2 → q/4 → q/8','用相同小球反复接触等分','不需要先知道电荷量单位'],'这是教材介绍的电荷量等分思想。'));
 add(S,seg(u,.6,.82),'rel6',clCard(500,340,250,86,['进一步比较','F ∝ q₁q₂','力与电荷量乘积成正比'],'教材脚注说明：库仑最初把这一关系作为假设提出，文中等分实验可看作检验。'));
 add(S,seg(u,.82,1),'key6',clText(340,486,'“等分电荷”解决了当时无法直接测量电荷量的难题','th','实验设计的巧妙之处。'))});

chapter('4 · 库仑定律');
step(13,'综合实验结论：真空中两个静止点电荷之间的相互作用力，与电荷量乘积成正比，与距离二次方成反比，方向在它们的连线上。这就是库仑定律。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.2),'eq7',clCard(340,105,540,78,['F = k |q₁|·|q₂| / r²','k = 9.0×10⁹ N·m²/C²','计算大小取 |q₁|、|q₂|；方向另行判断'],'库仑定律的大小表达式。比较力的大小时 q₁、q₂ 取电荷量的大小。'));
 add(S,seg(u,.18,.34),'rplus',clCharge(180,260,28,CL_RED,'+','q₁','同种电荷','同种电荷互相排斥。'));
 add(S,seg(u,.18,.34),'rminus',clCharge(470,260,28,CL_RED,'+','q₂','互相排斥','同种电荷互相排斥。'));
 add(S,seg(u,.32,.48),'rf1',clArrow(152,260,96,260,CL_ORANGE,'F','q₁ 受到向左的斥力。',-2,-14));
 add(S,seg(u,.32,.48),'rf2',clArrow(498,260,554,260,CL_ORANGE,'F','q₂ 受到向右的斥力。',-2,-14));
 add(S,seg(u,.48,.64),'aplus',clCharge(180,400,28,CL_RED,'+','q₁','异种电荷','异种电荷互相吸引。'));
 add(S,seg(u,.48,.64),'aminus',clCharge(470,400,28,CL_BLUE,'−','q₂','互相吸引','异种电荷互相吸引。'));
 add(S,seg(u,.62,.78),'af1',clArrow(207,400,272,400,CL_GREEN,'F','q₁ 受到向右的引力。',0,-14));
 add(S,seg(u,.62,.78),'af2',clArrow(443,400,378,400,CL_GREEN,'F','q₂ 受到向左的引力。',0,-14));
 add(S,seg(u,.78,1),'dir7',clText(340,490,'方向总在两个点电荷的连线上','th','同种相斥，异种相吸。'))});

step(13,'库仑定律不是万能公式。教材给出的适用条件是：真空中、两个静止的点电荷。真实带电体若离得太近，大小、形状和电荷分布会改变作用力，不能直接套这个公式。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.2),'ok81',clCard(165,125,230,78,['条件 1：真空','空气中常可作近似','但严格表述是真空'],'适用条件首先要说清介质。'));
 add(S,seg(u,.18,.36),'ok82',clCard(500,125,230,78,['条件 2：静止点电荷','忽略大小、形状和电荷分布','只保留电荷量'],'本节只讨论静止电荷间的静电力。'));
 add(S,seg(u,.34,.52),'badA',{type:'clCharge',x:180,y:285,r:52,fill:'#f87171',sign:'+',q:'',label:'大球',tip:'两带电体距离不远时，形状和电荷分布不能忽略。'});
 add(S,seg(u,.34,.52),'badB',{type:'clCharge',x:318,y:285,r:52,fill:'#60a5fa',sign:'−',q:'',label:'太近',tip:'这时不能直接当点电荷。'});
 add(S,seg(u,.48,.66),'cross8',clLine([[[145,238],[355,337]],[[145,337],[355,238]]],CL_RED,6,'不能直接把这两个靠近的大带电体当点电荷。'));
 add(S,seg(u,.58,.76),'goodA',clCharge(455,285,11,CL_RED,'+','q₁','','距离远大于自身大小。'));
 add(S,seg(u,.58,.76),'goodB',clCharge(590,285,11,CL_BLUE,'−','q₂','','距离远大于自身大小。'));
 add(S,seg(u,.68,.84),'gd8',clDist(455,590,334,'r ≫ 尺寸','满足点电荷近似时，r 是两个点电荷间的距离。'));
 add(S,seg(u,.82,1),'warn8',clCard(340,465,520,70,['先判断能否当点电荷','再谈能否使用 F=kq₁q₂/r²'],'球体半径 r 与球心距相近时尤其容易误用。'))});

chapter('5 · 与万有引力比较');
step(13,'库仑定律和万有引力定律形式相似：都与“量的乘积”成正比，都与距离二次方成反比。但电荷有正负，静电力可吸引也可排斥；质量只有正，万有引力总是吸引。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.2),'cmp1',clCard(175,130,285,104,['库仑定律','F = k q₁q₂ / r²','k=9.0×10⁹ N·m²/C²','q 可正可负'],'静电力大小表达式的形式。'));
 add(S,seg(u,.04,.2),'cmp2',clCard(505,130,285,104,['万有引力定律','F = G m₁m₂ / r²','G=6.67×10⁻¹¹ N·m²/kg²','m 只能为正'],'万有引力大小表达式的形式。'));
 add(S,seg(u,.28,.46),'same9',clCard(340,260,520,70,['相同的形式','乘积正比 · 距离平方反比 · 沿连线'],'这正是当年启发库仑研究的重要类比。'));
 add(S,seg(u,.44,.62),'eplus9',clCharge(150,365,24,CL_RED,'+','','正电荷','电荷有正负。'));
 add(S,seg(u,.44,.62),'eminus9',clCharge(275,365,24,CL_BLUE,'−','','负电荷','图中所示异种电荷相互吸引；同种电荷会相互排斥。'));
 add(S,seg(u,.55,.72),'egrav9',clArrow(175,365,228,365,CL_GREEN,'引','异种电荷相互吸引。',-4,-14));
 add(S,seg(u,.44,.62),'mass19',clCharge(420,365,24,'#94a3b8','','m₁','质量','有质量的物体。'));
 add(S,seg(u,.44,.62),'mass29',clCharge(545,365,24,'#94a3b8','','m₂','质量','有质量的物体。'));
 add(S,seg(u,.55,.72),'grav9',clArrow(445,365,495,365,CL_PURPLE,'引','万有引力总是吸引。',-2,-14));
 add(S,seg(u,.78,1),'diff9',clText(340,480,'形式相似，物理根源不同；不能只因形式相似就混为一谈','th','类比帮助发现规律，也要靠实验划定边界。'))});

step(13,'教材例题：氢原子内，质子与电子最短距离 5.3×10⁻¹¹ m。代入库仑定律得静电力 8.2×10⁻⁸ N；代入万有引力定律得 3.6×10⁻⁴⁷ N，静电力约是万有引力的 2.3×10³⁹ 倍。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.18),'proton10',clCharge(170,230,24,CL_RED,'+','质子','q=1.6×10⁻¹⁹ C','氢原子核就是质子。',170,320));
 add(S,seg(u,.04,.18),'electron10',clCharge(470,230,15,CL_BLUE,'−','电子','q=1.6×10⁻¹⁹ C','电子带负电。',470,320));
 add(S,seg(u,.16,.32),'r10',clDist(170,470,282,'r = 5.3×10⁻¹¹ m','教材例题给出的最短距离。'));
 add(S,seg(u,.28,.46),'fep10',clArrow(195,230,258,230,CL_ORANGE,'F库','质子受到电子的静电引力。',-2,-14));
 add(S,seg(u,.28,.46),'fee10',clArrow(445,230,382,230,CL_ORANGE,'F库','电子受到质子的静电引力。',-2,-14));
 add(S,seg(u,.4,.58),'calc101',clCard(175,405,285,98,['静电力','F库 = 8.2×10⁻⁸ N','k=9.0×10⁹ N·m²/C²'],'教材例题数值。'));
 add(S,seg(u,.54,.72),'calc102',clCard(500,405,285,98,['万有引力','F引 = 3.6×10⁻⁴⁷ N','G=6.7×10⁻¹¹ N·m²/kg²'],'教材例题数值。'));
 add(S,seg(u,.74,1),'ratio10',clCard(340,495,520,56,['F库 / F引 ≈ 2.3×10³⁹','研究微观带电粒子时通常可忽略万有引力'],'指数差异极大，画面无法用真实长度比例画箭头。'))});

chapter('6 · 多个点电荷');
step(13,'存在两个以上点电荷时，任何一个点电荷都受到其他所有点电荷单独施加的作用力；合力等于这些力的矢量和。第三个点电荷不会改变原来两个点电荷之间的作用力。',(S,u)=>{
 clWipe(S,u);
 const side11=260,q1=[210,365],q2=[470,365],h11=side11*Math.sqrt(3)/2,q3=[340,365-h11];
 const d11=[(q3[0]-q1[0])/side11,(q3[1]-q1[1])/side11],d12=[(q3[0]-q2[0])/side11,(q3[1]-q2[1])/side11],flen11=42,rq11=22;
 add(S,seg(u,.04,.18),'tri11',clLine([[q1,q2,q3,q1]],CL_GRAY,1.8,'边长 50 cm 的严格等边三角形。',true));
 add(S,seg(u,.1,.24),'tq1',clCharge(...q1,22,CL_RED,'+','q₁','2.0×10⁻⁶ C','三个点电荷电荷量相同。'));
 add(S,seg(u,.1,.24),'tq2',clCharge(...q2,22,CL_RED,'+','q₂','2.0×10⁻⁶ C','三个点电荷电荷量相同。'));
 add(S,seg(u,.1,.24),'tq3',clCharge(...q3,22,CL_RED,'+','','q₃ 研究对象','求 q₃ 受到的合力。',q3[0]+62,q3[1]+36));
 add(S,seg(u,.26,.44),'f131',clArrow(q3[0]+rq11*d11[0],q3[1]+rq11*d11[1],q3[0]+(rq11+flen11)*d11[0],q3[1]+(rq11+flen11)*d11[1],CL_ORANGE,'F₁','q₁ 对 q₃ 的斥力，严格沿 q₁q₃ 连线向外。',4,-4));
 add(S,seg(u,.26,.44),'f132',clArrow(q3[0]+rq11*d12[0],q3[1]+rq11*d12[1],q3[0]+(rq11+flen11)*d12[0],q3[1]+(rq11+flen11)*d12[1],CL_GREEN,'F₂','q₂ 对 q₃ 的斥力，严格沿 q₂q₃ 连线向外。',-30,-4));
 const reslen11=2*flen11*Math.cos(Math.PI/6);
 add(S,seg(u,.46,.64),'fres11',clArrow(q3[0],q3[1]-rq11,q3[0],q3[1]-rq11-reslen11,CL_PURPLE,'F 合','两个分力的矢量和；长度按 F合=2F₁cos30° 的比例绘制。',12,0,4.2));
 add(S,seg(u,.58,.78),'num11',clCard(515,238,235,112,['教材例题','F₁=F₂=0.144 N','F合=2F₁cos30°','≈ 0.25 N'],'三个相同点电荷位于边长 50 cm 的等边三角形顶点。'));
 add(S,seg(u,.78,1),'super11',clCard(340,492,540,58,['叠加不是“力被第三个电荷改变”','而是各单独作用力的矢量和'],'两个或两个以上点电荷对某一个点电荷的作用力等于各作用力的矢量和。'))});

step(13,'回顾本节：点电荷是类似质点的理想化模型；库仑用扭秤和电荷等分思想得到定量规律；F=kq₁q₂/r²，k=9.0×10⁹ N·m²/C²；严格适用于真空中的静止点电荷；多个点电荷的作用力按矢量叠加。',(S,u)=>{
 clWipe(S,u);
 add(S,seg(u,.04,.18),'rv1',clCard(180,125,285,86,['① 点电荷','距离远大于自身大小','类似质点的理想化模型'],'能否简化看研究问题和距离尺度。'));
 add(S,seg(u,.18,.32),'rv2',clCard(500,125,285,86,['② 库仑扭秤','角度比较力的大小','相同小球接触等分电荷'],'实验思想比装置细节更重要。'));
 add(S,seg(u,.32,.48),'rv3',clCard(180,262,285,92,['③ 库仑定律','F = kq₁q₂/r²','k=9.0×10⁹ N·m²/C²','方向沿连线，同种排斥、异种吸引。']));
 add(S,seg(u,.46,.62),'rv4',clCard(500,262,285,92,['④ 适用条件','真空中 · 静止点电荷','多个点电荷矢量叠加'],'套公式前先检查条件。'));
 add(S,seg(u,.62,.8),'rv5',clCard(340,405,520,86,['微观粒子的静电力通常远大于万有引力','氢原子例题比值约 2.3×10³⁹','所以常忽略其中的万有引力'],'教材例题的核心结论。'));
 add(S,seg(u,.8,1),'go12',clText(340,493,'到实验台调电荷量、电性和距离，观察库仑定律的预测怎样变化','th','注意：实验台是计算演示，不是用动画去验证定律。'))});
