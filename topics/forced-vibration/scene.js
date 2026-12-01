/* 受迫振动与共振 · 分步导览 */
registerType('fvSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--surface)" stroke-width="1.5"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('fvLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('fvSpringV',(it,T,o,tp)=>{const pts=[[it.x,it.y1],[it.x,it.y1+10]],len=Math.max(18,it.y2-it.y1-20);for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x+Math.sin(q*12*Math.PI)*(it.h||11),it.y1+10+len*q])}pts.push([it.x,it.y2-10],[it.x,it.y2]);return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#64748b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('fvSpringH',(it,T,o,tp)=>{const pts=[[it.x1,it.y],[it.x1+10,it.y]],len=Math.max(18,it.x2-it.x1-20);for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x1+10+len*q,it.y+Math.sin(q*12*Math.PI)*(it.h||11)])}pts.push([it.x2-10,it.y],[it.x2,it.y]);return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#64748b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('fvCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('fvArrow',(it,T,o,tp)=>{const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.2" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('fvText',(it,T,o,tp)=>`<g${o}${tp}><text class="${it.c||'ts'}" x="${it.x}" y="${it.y}" text-anchor="${it.anchor||'middle'}" dominant-baseline="central">${esc(it.s)}</text></g>`);
const FA='#d97706',FB='#0284c7',FG='#059669',FR='#dc2626',FP='#7c3aed',FY='#64748b',FO='#ea580c',FC='#0891b2';
const fL=(lines,color=FY,width=2.5,tip='',dash=false,x=0,y=0,w=680,h=560)=>({type:'fvLines',lines,color,width,tip,dash,x,y,w,h});
const fA=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'fvArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const fC=(x,y,w,h,s,sub,tip)=>({type:'fvCard',x,y,w,h,s,sub,tip});
const fT=(x,y,s,c='ts',anchor='middle',tip='')=>({type:'fvText',x,y,s,c,anchor,tip});
const fWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.2),id));
const fClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function fAxes(gx,gy,gw,gh,tip){return{type:'fvLines',color:FY,width:2,tip,x:gx,y:gy-gh/2,w:gw,h:gh,lines:[[[gx,gy],[gx+gw,gy]],[[gx+gw,gy],[gx+gw-8,gy-5]],[[gx+gw,gy],[gx+gw-8,gy+5]],[[gx,gy+gh/2],[gx,gy-gh/2]],[[gx,gy-gh/2],[gx-5,gy-gh/2+8]],[[gx,gy-gh/2],[gx+5,gy-gh/2+8]]]}}
function fHMass(S,op,p,cx,y,x,tip){add(S,op,p+'wall',{type:'fvLines',lines:[[[76,y-52],[76,y+52]],[[68,y-44],[76,y-34]],[[68,y-20],[76,y-10]],[[68,y+4],[76,y+14]],[[68,y+28],[76,y+38]]],color:FY,width:3,x:68,y:y-52,w:12,h:104,tip:'弹簧左端固定。'});add(S,op,p+'rod',{type:'fvLines',lines:[[[88,y],[604,y]]],color:FY,width:3,x:88,y,w:516,h:2,tip:'光滑的杆只起导向作用。'});add(S,op,p+'eq',{type:'fvLines',lines:[[[cx,y-63],[cx,y+58]]],color:FB,width:1.8,dash:true,x:cx,y:y-63,w:2,h:121,tip:'蓝色虚线穿过平衡位置 O。'});add(S,op,p+'spr',{type:'fvSpringH',x1:76,y,x2:x-18,h:12,tip:'轻弹簧始终连接固定端和小球。'});add(S,op,p+'ball',{type:'fvSolid',x,y,r:18,fill:FA,tip})}
function fVDriven(S,op,p,x,topY,ballY,r,tip){const st=topY+18,sb=ballY-r;add(S,op,p+'top',{type:'fvLines',lines:[[[x-45,topY],[x+45,topY]]],color:FY,width:3,x:x-45,y:topY-11,w:90,h:12,tip:'上端由驱动装置带动。'});add(S,op,p+'rod',{type:'fvLines',lines:[[[x,topY],[x,st]]],color:FO,width:4,x,y:topY,w:2,h:st-topY,tip:'橙色短杆表示驱动端。'});add(S,op,p+'spr',{type:'fvSpringV',x,y1:st,y2:sb,h:11,tip:'弹簧两端始终连接驱动端和小球。'});add(S,op,p+'ball',{type:'fvSolid',x,y:ballY,r,fill:FA,tip})}
function fWheel(S,op,p,cx,cy,r,ang,label,tip){const ring=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;ring.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}const px=cx+r*.62*Math.cos(ang),py=cy+r*.62*Math.sin(ang);add(S,op,p+'rim',{type:'fvLines',lines:[ring],color:FY,width:3,x:cx-r,y:cy-r,w:2*r,h:2*r,tip});add(S,op,p+'spoke',{type:'fvLines',lines:[[[cx,cy],[px,py]]],color:FO,width:4,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'橙色半径和小圆柱随转轮匀速转动。'});add(S,op,p+'pin',{type:'fvSolid',x:px,y:py,r:5,fill:FO,tip:'小圆柱把转动变成周期性驱动。'});if(label)add(S,op,p+'lab',fT(cx,cy+r+22,label,'ts','middle','电动机转速决定驱动力频率。'))}
function fPend(S,op,p,px,py,L,th,r,fill,label,tip){const bx=px+L*Math.sin(th),by=py+L*Math.cos(th),len=Math.hypot(bx-px,by-py)||1,ux=(bx-px)/len,uy=(by-py)/len,ex=bx-ux*r,ey=by-uy*r;add(S,op,p+'s',{type:'fvLines',lines:[[[px,py],[ex,ey]]],color:FY,width:2.4,x:Math.min(px,ex),y:py,w:Math.abs(ex-px)+1,h:Math.abs(ey-py)+1,tip:'摆线始终连接悬点和摆球。'});add(S,op,p+'b',{type:'fvSolid',x:bx,y:by,r,fill,tip});if(label)add(S,op,p+'l',fT(px,py+L+32,label,'tm','middle',tip))}
function fAmp(f,f0,Q){const r=Math.max(.01,f/f0);return 1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(r/Q,2))}
function fPeakR(Q){return Math.sqrt(Math.max(0,1-1/(2*Q*Q)))}
function fMaxAmp(f0,Q){return fAmp(f0*fPeakR(Q),f0,Q)}
function fRP(gx,gy,gw,gh,fmin,fmax,f,f0,Q,maxQ){return[gx+gw*(f-fmin)/(fmax-fmin),gy-gh*fAmp(f,f0,Q)/maxQ]}
function fRC(gx,gy,gw,gh,fmin,fmax,f0,Q,n=100){const pts=[],maxQ=fMaxAmp(f0,Q);for(let i=0;i<=n;i++){const f=fmin+(fmax-fmin)*i/n;pts.push(fRP(gx,gy,gw,gh,fmin,fmax,f,f0,Q,maxQ))}return pts}
function fTr(pts,q){return pts.slice(0,Math.max(2,Math.round((pts.length-1)*fClampN(q,0,1))+1))}
function fDP(gx,gy,gw,amp,t,tEnd,beta,omega){return[gx+gw*t/tEnd,gy-amp*Math.exp(-beta*t)*Math.cos(omega*t)]}
chapter('1 · 振动为什么会停下来');
step(13,'“洗”是古代盥洗用的铜盆。倒些清水，用手掌慢慢摩擦盆耳，盆会发出嗡嗡声；到一定节奏时还会溅起层层水花。这个“一定节奏”隐藏着本节的钥匙。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.1,.9),rub=Math.sin(q*Math.PI*8);
 add(S,seg(u,.03,.18),'basin1',{type:'fvLines',lines:[[[205,250],[245,335],[435,335],[475,250]],[[205,250],[475,250]],[[245,335],[435,335]]],color:FY,width:4,x:205,y:250,w:270,h:85,tip:'铜盆“洗”的示意。'});
 const rim=[];for(let i=0;i<=48;i++){const a=Math.PI*2*i/48;rim.push([340+135*Math.cos(a),250+26*Math.sin(a)])}
 add(S,seg(u,.05,.2),'rim1',{type:'fvLines',lines:[rim],color:FY,width:3,x:205,y:224,w:270,h:52,tip:'盆口。'});
 add(S,seg(u,.16,.32),'water1',{type:'fvLines',lines:[[[240,274],[440,274]]],color:FB,width:3,x:240,y:274,w:200,h:2,tip:'盆中的清水。'});
 add(S,seg(u,.2,.38),'earl1',{type:'fvSolid',x:190,y:246,r:14,fill:FA,label:'盆耳',lx:190,ly:286,tip:'左右两个盆耳。'});
 add(S,seg(u,.2,.38),'earr1',{type:'fvSolid',x:490,y:246,r:14,fill:FA,tip:'手掌摩擦盆耳。'});
 add(S,seg(u,.3,.52),'hand1',{type:'fvLines',lines:[[[490+12*rub,218],[490+12*rub,246]],[[472+12*rub,232],[508+12*rub,232]]],color:FO,width:6,x:460,y:218,w:62,h:32,tip:'手摩擦持续向铜盆和水输入能量；真实过程还涉及摩擦自激。'});
 for(let i=0;i<3;i++){const rr=35+i*24+8*(q*3%1),ring=[];for(let k=0;k<=32;k++){const a=Math.PI*2*k/32;ring.push([340+rr*Math.cos(a),274+rr*.22*Math.sin(a)])}add(S,seg(u,.42+i*.05,.62+i*.05),'ring1'+i,{type:'fvLines',lines:[ring],color:FC,width:1.8,x:340-rr,y:274-rr*.22,w:2*rr,h:rr*.44,tip:'水面波纹示意振动向四周传播。'})}
 add(S,seg(u,.62,.82),'splash1',fA(300,262,282,198,FG,'水花','到合适节奏时，水的振动幅度明显变大。',-8,-8));
 add(S,seg(u,.68,.9),'splash2',fA(383,262,410,198,FG,'','到合适节奏时，水的振动幅度明显变大。'));
 add(S,seg(u,.78,1),'q1',fC(340,450,560,74,'为什么偏偏是“到一定节奏”？','答案与输入节奏和系统自身振动特性有关','本节最后再回到它。'))});
step(13,'理想弹簧振子和摆角很小的单摆在没有外力干预时做简谐运动，周期或频率只由系统自身性质决定。这样的振动叫固有振动，振动频率叫固有频率。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.1,.9),th=8*Math.PI/180*Math.cos(q*Math.PI*2);
 add(S,seg(u,.04,.18),'bench2',{type:'fvLines',lines:[[[86,60],[326,60]],[[100,60],[86,92]],[[312,60],[326,92]]],color:FY,width:4,x:86,y:60,w:240,h:32,tip:'支架固定悬点。'});
 fPend(S,seg(u,.08,.2),'pend2',205,60,120,th,16,FA,'单摆','无外力干预时，单摆按自身决定的频率振动。');
 add(S,seg(u,.24,.4),'peq2',{type:'fvLines',lines:[[[205,68],[205,210]]],color:FB,width:1.8,dash:true,x:205,y:68,w:2,h:142,tip:'平衡位置。'});
 const cx=480,y=300,x=cx+65*Math.cos(q*Math.PI*2);fHMass(S,seg(u,.12,.28),'sm2',cx,y,x,'无外力干预时，弹簧振子按自身决定的频率振动。');
 add(S,seg(u,.45,.64),'mass2',fT(480,374,'弹簧振子','tm','middle','频率由弹簧和小球这个系统自身决定。'));
 add(S,seg(u,.58,.82),'def2',fC(340,445,565,76,'固有振动：没有外力干预时的振动','频率叫固有频率，只由系统自身性质决定','教材定义。'));
 add(S,seg(u,.78,1),'key2',fT(340,520,'先记住：固有频率是系统“自己的频率”','th','middle','后面判断共振时，要拿驱动力频率和它比较。'))});
step(13,'实际系统总会受到摩擦力、黏滞力等阻碍。秋千没人推会慢慢停，树叶摇一阵也会停：振幅随时间逐渐减小的振动，叫阻尼振动。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.05,.92),t=q*7,beta=.32,omega=Math.PI*2*.72,cx=330,y=228,A=105,x=cx+A*Math.exp(-beta*t)*Math.cos(omega*t);
 fHMass(S,seg(u,.04,.16),'d3',cx,y,x,'阻尼振子。小球位置按指数衰减包络逐帧计算。');
 add(S,seg(u,.14,.28),'maxa3',{type:'fvLines',lines:[[[cx-A,y-62],[cx-A,y+54]],[[cx+A,y-62],[cx+A,y+54]]],color:FP,width:1.8,dash:true,x:cx-A,y:y-62,w:2*A,h:116,tip:'最初左右最大位移。'});
 const env=A*Math.exp(-beta*t);
 add(S,seg(u,.34,.58),'nowenv3',{type:'fvLines',lines:[[[cx-env,y+72],[cx+env,y+72]]],color:FG,width:4,x:cx-env,y:y+72,w:2*env,h:3,tip:'绿色线段表示当前振幅范围：它在逐渐缩短。'});
 const vv=A*Math.exp(-beta*t)*(-beta*Math.cos(omega*t)-omega*Math.sin(omega*t)),dir=vv>=0?-1:1;
 add(S,seg(u,.48,.68),'air3',fA(x+dir*24,y-36,x+dir*74,y-36,FC,'空气阻力','阻力方向随运动方向反向变化；它对振子做负功，机械能减少。',-dir*25,-34));
 add(S,seg(u,.62,.86),'def3',fC(340,430,565,78,'阻尼振动：振幅随时间逐渐减小的振动','机械能不断减少，最后停下来','教材定义。'));
 add(S,seg(u,.82,1),'small3',fT(340,495,'轻阻尼时振幅明显变小，振动快慢近似不变','tm','middle','“振幅变小”不等于“频率一定变小”。'))});
step(13,'阻尼振动的 x-t 图像不是简单把正弦曲线“压扁”，而是峰值落在逐渐收缩的包络内。能量减少有两条常见途径：摩擦转化为内能，或带动周围介质振动、向外辐射能量。',(S,u)=>{
 fWipe(S,u);const gx=92,gy=255,gw=480,A=100,tEnd=8,beta=.32,omega=Math.PI*2*.72;
 add(S,seg(u,.03,.12),'ax4',fAxes(gx,gy,gw,250,'阻尼振动位移—时间图像的坐标轴。'));
 add(S,seg(u,.1,.18),'xl4',fT(gx+gw-8,gy+28,'t','tm','middle','横轴：时间。'));
 add(S,seg(u,.1,.18),'yl4',fT(gx-22,gy-124,'x','tm','middle','纵轴：相对平衡位置的位移。'));
 const eu=[],ed=[],cv=[];for(let i=0;i<=140;i++){const tt=tEnd*i/140;eu.push([gx+gw*tt/tEnd,gy-A*Math.exp(-beta*tt)]);ed.push([gx+gw*tt/tEnd,gy+A*Math.exp(-beta*tt)]);cv.push(fDP(gx,gy,gw,A,tt,tEnd,beta,omega))}
 const q=seg(u,.16,.78);
 add(S,seg(u,.16,.34),'envu4',{type:'fvLines',lines:[fTr(eu,q)],color:FP,width:2,dash:true,x:gx,y:gy-A,w:gw,h:A,tip:'紫色虚线是指数衰减的上包络。'});
 add(S,seg(u,.16,.34),'envd4',{type:'fvLines',lines:[fTr(ed,q)],color:FP,width:2,dash:true,x:gx,y:gy,w:gw,h:A,tip:'紫色虚线是指数衰减的下包络。'});
 if(q>.005)add(S,seg(u,.16,.24),'curve4',{type:'fvLines',lines:[fTr(cv,q)],color:FB,width:4,x:gx,y:gy-A,w:gw,h:2*A,tip:'蓝色曲线是阻尼振动的 x-t 图像，峰值被包络限制。'});
 const tt=tEnd*q,pt=fDP(gx,gy,gw,A,tt,tEnd,beta,omega);
 add(S,seg(u,.16,.24),'pen4',{type:'fvSolid',x:pt[0],y:pt[1],r:6,fill:FG,tip:'绿色点是正在描出的当前位置。'});
 add(S,seg(u,.56,.76),'fric4',fC(180,454,265,72,'途径一：摩擦阻力','机械能逐渐转化为内能','教材例子：单摆运动时受到空气阻力。'));
 add(S,seg(u,.66,.86),'rad4',fC(492,454,285,72,'途径二：带动周围介质','能量向四周辐射出去','教材例子：音叉发声时，一部分机械能随声波辐射出去。'));
 add(S,seg(u,.84,1),'key4',fT(340,525,'振幅减小 ⇔ 机械能减少；图像峰值越来越低','tm','middle','这正是需要外界补充能量的原因。'))});
chapter('2 · 驱动力下的受迫振动');
step(13,'怎样让振动不停下来？最简单的办法是让周期性的外力作用于系统。外力对系统做功，补偿能量损耗。这种周期性外力叫驱动力，系统在驱动力作用下的振动叫受迫振动。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.08,.92),ang=q*Math.PI*10;
 fWheel(S,seg(u,.05,.2),'wh5',150,118,42,ang,'电动机','电动机带动转轮匀速转动。');
 const topY=176+13*Math.sin(ang),ballY=330+31*Math.sin(ang-.75);
 fVDriven(S,seg(u,.12,.26),'dv5',150,topY,ballY,18,'钩码做受迫振动。驱动端和小球始终通过弹簧连接。');
 add(S,seg(u,.2,.34),'link5',{type:'fvLines',lines:[[[150+26*Math.cos(ang),118+26*Math.sin(ang)],[150,topY]]],color:FO,width:3,x:118,y:90,w:70,h:100,tip:'传动杆把转动变成周期性上下驱动，结构为示意。'});
 const fdir5=Math.cos(ang)>=0?1:-1;
 add(S,seg(u,.35,.55),'force5',fA(235,fdir5>0?220:310,235,fdir5>0?310:220,FO,'','示意某一瞬时的驱动力方向；驱动力方向随时间周期性反向，并对系统做功补偿能量损失。'));
 add(S,seg(u,.35,.55),'force5lab',fT(235,205,'周期性驱动力','tm','middle','驱动力方向随时间周期性反向；箭头只表示某一瞬时方向。'));
 add(S,seg(u,.35,.55),'force5dirlab',fT(235,344,'方向随时间周期性反向','tiny','middle','画面中箭头随相位上下反向；这里只表示作用在系统上的驱动力方向。'));
 add(S,seg(u,.48,.68),'def5',fC(448,185,330,84,'驱动力：周期性的外力','受迫振动：系统在驱动力作用下的振动','教材定义。'));
 add(S,seg(u,.62,.82),'base5',fC(450,330,330,66,'机器运转时底座的振动','是受迫振动','教材实例。'));
 add(S,seg(u,.72,.92),'speaker5',fC(450,424,330,66,'扬声器纸盆的振动','也是受迫振动','教材实例。'));
 add(S,seg(u,.84,1),'key5',fT(340,510,'驱动力的任务：持续补能量，不是改变系统“自己的频率”','tm','middle','频率究竟等于谁，下一步用实验回答。'))});
step(13,'教材“做一做”用电动机对两组弹簧—钩码系统施加周期性驱动力。改变电动机转速，就改变驱动力频率；振动稳定后记录钩码频率，发现它总等于驱动力频率。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.08,.92),fd=.55+.65*q,ang=Math.PI*2*9.55*(.55*q+.325*q*q)/.875;
 fWheel(S,seg(u,.04,.16),'wh6',132,103,35,ang,'电动机','转速逐渐提高，驱动力频率随之提高。');
 const topY=159+11*Math.sin(ang),pinx6=132+22*Math.cos(ang),piny6=103+22*Math.sin(ang);
 add(S,seg(u,.16,.28),'beam6',{type:'fvLines',lines:[[[300,topY],[540,topY]]],color:FY,width:5,x:300,y:topY,w:240,h:3,tip:'公共驱动横梁随电动机上下运动，两组弹簧—钩码系统的上端都连在它上面。'});
 add(S,seg(u,.18,.3),'drvline6',{type:'fvLines',lines:[[[pinx6,piny6],[300,topY]]],color:FO,width:3,dash:true,x:130,y:100,w:180,h:80,tip:'橙色虚线示意传动：电动机小圆柱带动公共横梁，从而同时驱动两组系统。'});
 [330,500].forEach((x,i)=>{const ballY=300+((i?26:20)*Math.sin(ang-i*.45));fVDriven(S,seg(u,.2,.34),'sys6'+i,x,topY,ballY,16,i?'第二组钩码。':'第一组钩码。');add(S,seg(u,.38,.52),'nat6'+i,fT(x,373,`固有频率 f₀${i?'₂':'₁'}`,'ts','middle','两组系统自身性质不同，固有频率不同。'))});
 add(S,seg(u,.48,.68),'meter6',fC(445,445,330,78,`驱动力频率 f ≈ ${xf(fd)} Hz`,'稳定后都等于 f，与固有频率无关','示意数值随转轮转速提高而提高；这是教材实验的核心结论。'));
 add(S,seg(u,.72,1),'key6',fT(340,515,'结论：稳定后频率跟驱动力频率，不跟固有频率','th','middle','教材要求改变驱动力频率，再做记录。'))});
chapter('3 · 共振：振幅何时最大');
step(13,'频率解决了，振幅呢？教材用摆阵演示：铁架横梁上挂几个摆长不同的摆，其中 A 与 D、G 摆长相同，D 的摆球质量大于其他摆球。',(S,u)=>{
 fWipe(S,u);
 add(S,seg(u,.03,.14),'frame8',{type:'fvLines',lines:[[[80,84],[600,84]],[[80,84],[80,380]],[[600,84],[600,380]],[[64,380],[112,380]],[[568,380],[616,380]]],color:FY,width:4,x:64,y:84,w:552,h:296,tip:'铁架和横梁。横梁能把一个摆的振动传递给其他摆。'});
 const specs=[['A',150,150,FC,13],['C',245,95,FP,13],['D',340,150,FA,22],['E',435,205,FP,13],['G',530,150,FC,13]];
 specs.forEach((sp,i)=>{const[lab,x,L,col,r]=sp;fPend(S,seg(u,.1+i*.06,.25+i*.06),'p8'+lab,x,84,L,0,r,col,lab,'摆球和摆线。摆长从悬点量到球心。')});
 add(S,seg(u,.48,.65),'same8',{type:'fvLines',lines:[[[130,286],[170,286]],[[320,286],[360,286]],[[510,286],[550,286]]],color:FG,width:4,x:130,y:286,w:420,h:4,tip:'三段绿色短线标出 A、D、G：它们摆长相同，所以固有频率相同。'});
 add(S,seg(u,.55,.72),'heavy8',fT(340,340,'D 摆球质量更大','tm','middle','较重的 D 摆作为驱动摆，能通过横梁对其他摆施加周期性驱动力。'));
 add(S,seg(u,.66,.86),'diff8',fT(340,374,'C、E 摆长与 D 不同 → 固有频率不同','ts','middle','单摆固有频率由摆长和重力加速度决定。'));
 add(S,seg(u,.82,1),'key8',fC(340,478,570,72,'固有频率看摆长，不看摆球质量','A、D、G 摆长相同 ⇒ 固有频率相同','这里用到上一节单摆周期与摆球质量无关。'))});
step(13,'使 D 摆偏离平衡位置后释放。D 摆在振动中通过横梁对其他摆施加周期性驱动力。振动稳定后观察：A、G 振幅最大，C、E 振幅最小。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.05,.93),ph=q*Math.PI*2*4;
 add(S,seg(u,.02,.1),'frame9',{type:'fvLines',lines:[[[70,76],[610,76]],[[70,76],[70,380]],[[610,76],[610,380]]],color:FY,width:4,x:70,y:76,w:540,h:304,tip:'横梁把 D 摆的振动传给其他摆。'});
 const specs=[['A',130,150,FC,13,1],['C',235,95,FP,13,.2],['D',340,150,FA,22,.78],['E',445,205,FP,13,.14],['G',550,150,FC,13,1]];
 specs.forEach(sp=>{const[lab,x,L,col,r,rel]=sp,th=.18*rel*Math.cos(ph-(lab==='D'?0:.15));fPend(S,seg(u,.08,.18),'p9'+lab,x,76,L,th,r,col,lab,'摆球。稳定后各摆以 D 摆的驱动频率振动，这里只比较振幅大小；摆角为便于观察而夸大。');add(S,seg(u,.36,.55),'eq9'+lab,{type:'fvLines',lines:[[[x,86],[x,76+L+26]]],color:FB,width:1.3,dash:true,x,y:86,w:2,h:L+26,tip:'蓝色虚线是各摆的平衡位置。'})});
 add(S,seg(u,.28,.44),'drive9',fA(340,110,262,110,FO,'驱动力','D 摆通过横梁对其他摆施加周期性驱动力。',-15,-12));
 add(S,seg(u,.34,.48),'drive92',fA(340,110,420,110,FO,'','D 摆通过横梁对其他摆施加周期性驱动力。'));
 add(S,seg(u,.52,.72),'maxlab9',fT(340,438,'A、G 与 D 摆长相同：振幅最大','th','middle','教材观察结果。'));
 add(S,seg(u,.64,.84),'minlab9',fT(340,474,'C、E 与 D 摆长相差较多：振幅最小','tm','middle','教材观察结果。'));
 add(S,seg(u,.8,1),'key9',fT(340,520,'频率相同的受迫振动，振幅却大不相同——振幅还要看“接近不接近”','tm','middle','这就是通向共振的线索。'))});
step(13,'实验说明：驱动力的频率与物体的固有频率相差越小，受迫振动的振幅越大；当二者相等时，振幅达到最大。这种现象叫共振。',(S,u)=>{
 fWipe(S,u);
 const rows=[['远小于 f₀',.35,105,FP,'驱动力频率远低于固有频率，响应较小'],['接近 f₀',.68,245,FC,'驱动力频率接近固有频率，响应变大'],['等于 f₀',1,385,FG,'驱动力频率等于固有频率，振幅最大']];
 rows.forEach((row,i)=>{const[lab,rel,y,col,tip]=row,xx=210;
  add(S,seg(u,.08+i*.13,.22+i*.13),'rowlab10'+i,fT(92,y,lab,'tm','start',tip));
  add(S,seg(u,.1+i*.13,.24+i*.13),'base10'+i,{type:'fvLines',lines:[[[xx,y],[520,y]]],color:FY,width:2,x:xx,y,w:310,h:2,tip:'平衡位置。'});
  const q=seg(u,.25+i*.1,.9),osc=Math.sin(q*Math.PI*2*4+i*.5)*55*rel;
  add(S,seg(u,.12+i*.13,.25+i*.13),'ball10'+i,{type:'fvSolid',x:xx+150+osc,y,r:15,fill:col,tip:'小球沿水平方向做受迫振动，线段长度表示振幅范围。'});
  add(S,seg(u,.16+i*.13,.3+i*.13),'range10'+i,{type:'fvLines',lines:[[[xx+150-55*rel,y+34],[xx+150+55*rel,y+34]]],color:col,width:4,x:xx+150-55*rel,y:y+34,w:110*rel,h:4,tip:'彩色线段长度表示稳定振幅。'});
 });
 add(S,seg(u,.55,.75),'eq10',fC(340,485,575,76,'共振：f驱动力 = f固有 时，受迫振动振幅最大','英文：resonance','教材定义。'));
 add(S,seg(u,.78,1),'warn10',fT(340,538,'不是说其他频率“不振动”，而是稳定振幅没有共振时大','tm','middle','避免把共振理解成非共振时完全没有响应。'))});
step(13,'共振曲线把这件事定量地画出来：横轴是驱动力频率 f，纵轴是受迫振动振幅 A。缓慢扫频，每个频率都等振动稳定后记录；f 从低到高扫过 f₀ 时，A 先增后减。轻阻尼下精确位移峰位略低于 f₀；在中学讨论范围内，按教材用 f=f₀ 判断共振位置。',(S,u)=>{
 fWipe(S,u);const gx=265,gy=388,gw=360,gh=255,fmin=.25,fmax=1.8,f0=1,Q=6;
 add(S,seg(u,.03,.12),'axes11',fAxes(gx,gy,gw,gh,'共振曲线坐标轴。'));
 add(S,seg(u,.08,.16),'flab11',fT(gx+gw-4,gy+27,'f','tm','middle','横轴：驱动力频率。'));
 add(S,seg(u,.08,.16),'alab11',fT(gx-23,gy-gh/2+5,'A','tm','middle','纵轴：受迫振动振幅。'));
 const scan=seg(u,.18,.78),f=fmin+(fmax-fmin)*scan,pts=fRC(gx,gy,gw,gh,fmin,fmax,f0,Q,130);
 add(S,seg(u,.16,.24),'curve11',{type:'fvLines',lines:[fTr(pts,scan)],color:FB,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'蓝色共振曲线随扫频逐点生成。'});
 const cp=fRP(gx,gy,gw,gh,fmin,fmax,f,f0,Q,fMaxAmp(f0,Q));
 add(S,seg(u,.16,.24),'scanpt11',{type:'fvSolid',x:cp[0],y:cp[1],r:7,fill:FG,tip:'绿色点是当前驱动力频率下稳定后的振幅。'});
 const x0=gx+gw*(f0-fmin)/(fmax-fmin);
 add(S,seg(u,.34,.48),'f0line11',{type:'fvLines',lines:[[[x0,gy],[x0,gy-gh]]],color:FG,width:2,dash:true,x:x0,y:gy-gh,w:2,h:gh,tip:'绿色虚线标出固有频率 f₀。'});
 add(S,seg(u,.4,.55),'f0lab11',fT(x0,gy+28,'f₀','tm','middle','物体的固有频率。'));
 const oscq=Math.PI*2*7*(fmin*scan+(fmax-fmin)*scan*scan/2)/((fmin+fmax)/2),rel=fAmp(f,f0,Q)/fMaxAmp(f0,Q),xx=135+55*rel*Math.sin(oscq),yy=250;
 add(S,seg(u,.12,.22),'oscwall11',{type:'fvLines',lines:[[[35,yy-42],[35,yy+42]],[[28,yy-34],[35,yy-25]],[[28,yy-12],[35,yy-3]],[[28,yy+10],[35,yy+19]],[[28,yy+32],[35,yy+41]]],color:FY,width:3,x:28,y:yy-42,w:10,h:84,tip:'弹簧左端固定。'});
 add(S,seg(u,.12,.22),'oscbaseline11',{type:'fvLines',lines:[[[35,yy],[235,yy]]],color:FY,width:2,x:35,y:yy,w:200,h:2,tip:'受迫振子的平衡位置。'});
 add(S,seg(u,.12,.22),'oscspr11',{type:'fvSpringH',x1:35,y:yy,x2:xx-15,h:10,tip:'弹簧连接固定端和小球。'});
 add(S,seg(u,.12,.22),'oscball11',{type:'fvSolid',x:xx,y:yy,r:15,fill:FA,tip:'小球的振动频率等于当前驱动力频率，振幅随扫频先增后减。'});
 add(S,seg(u,.2,.34),'osclab11',fT(135,325,'扫频中的振子','tm','middle','动画把缓慢扫频过程压缩；每一点都理解为稳定后记录。'));
 add(S,seg(u,.54,.74),'read11',fC(135,410,205,66,`f ≈ ${xf(f)} Hz`,`A 相对峰值 ≈ ${xf(rel)}`,'读数保留有效数字，避免把小数值四舍五入成 0。'));
 const xpk=gx+gw*(f0*fPeakR(Q)-fmin)/(fmax-fmin);
 if(scan>.62)add(S,seg(u,.64,.82),'peak11',{type:'fvSolid',x:xpk,y:gy-gh,r:8,fill:FG,label:'最大',lx:xpk+42,ly:gy-gh+5,tip:'轻阻尼下精确位移峰位略低于 f₀；图中几乎与 f₀ 重合。'});
 add(S,seg(u,.82,1),'key11',fT(340,530,'灵魂画面：扫过 f₀，振幅先增后减；轻阻尼峰值约在 f₀','th','middle','这是受迫振动振幅与驱动力频率关系的核心；轻阻尼峰位与 f₀ 的差别很小。'))});
step(13,'共振曲线的形状还受阻尼影响：阻尼越小，能量损失越慢，共振峰越高越尖；阻尼越大，共振峰越低越宽。在轻阻尼和中学讨论范围内，仍用 f=f₀ 判断共振位置。',(S,u)=>{
 fWipe(S,u);const gx=105,gy=388,gw=470,gh=265,fmin=.25,fmax=1.8,f0=1;
 add(S,seg(u,.04,.14),'axes12',fAxes(gx,gy,gw,gh,'不同阻尼下的共振曲线。'));
 const x0=gx+gw*(f0-fmin)/(fmax-fmin);
 add(S,seg(u,.12,.2),'f0line12',{type:'fvLines',lines:[[[x0,gy],[x0,gy-gh]]],color:FG,width:2,dash:true,x:x0,y:gy-gh,w:2,h:gh,tip:'固有频率位置。'});
 const light=fRC(gx,gy,gw,gh,fmin,fmax,f0,8,130),heavy=[];
 for(let i=0;i<=130;i++){const f=fmin+(fmax-fmin)*i/130,xx=gx+gw*(f-fmin)/(fmax-fmin);heavy.push([xx,gy-gh*(fAmp(f,f0,4)/fMaxAmp(f0,8))])}
 add(S,seg(u,.18,.42),'heavy12',{type:'fvLines',lines:[heavy],color:FP,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'紫色：阻尼较大，峰低而宽。'});
 add(S,seg(u,.32,.58),'light12',{type:'fvLines',lines:[light],color:FB,width:4,x:gx,y:gy-gh,w:gw,h:gh,tip:'蓝色：阻尼较小，峰高而尖。'});
 add(S,seg(u,.5,.68),'lightlab12',fT(x0+83,gy-gh+38,'阻尼小：峰高、尖','tm','start','阻尼小，共振时能量积累得更明显。'));
 add(S,seg(u,.58,.76),'heavylab12',fT(x0+105,gy-105,'阻尼大：峰低、宽','tm','start','阻尼大，更多能量被耗散。'));
 add(S,seg(u,.72,.9),'f0lab12',fT(x0,gy+29,'f₀','tm','middle','教材中共振峰对应固有频率。'));
 add(S,seg(u,.78,1),'key12',fC(340,505,580,62,'轻阻尼下阻尼主要改变峰形；共振位置仍按 f=f₀ 判断','教材图估读 f₀≈0.3 Hz：摆长约 2.8 m；代入 0.30 Hz 得 2.76 m','这是实验台要特别观察的关系；摆长估算用单摆周期公式，f₀ 本身只从图上估读。'))});
chapter('4 · 应用、防止与计算');
step(13,'共振既可利用，也必须防止。不同长度钢片做成的转速计利用共振读机器转速；桥梁、码头、飞机、汽车、轮船发动机等设计制造安装中，都必须考虑防止共振的危害。',(S,u)=>{
 fWipe(S,u);
 add(S,seg(u,.04,.16),'machine13',fC(145,382,165,66,'运转的机器','振动传给支架','机器振动使转速计轻微振动。'));
 add(S,seg(u,.1,.22),'stand13',{type:'fvLines',lines:[[[65,330],[225,330]]],color:FY,width:5,x:65,y:330,w:160,h:4,tip:'转速计支架与机器紧密接触。'});
 const lens=[72,92,112,132,152];
 lens.forEach((L,i)=>{const x=75+i*31,amp=(i===2?10:1.8)*Math.sin(seg(u,.25,.9)*Math.PI*8+i);add(S,seg(u,.14+i*.04,.28+i*.04),'reed13'+i,{type:'fvLines',lines:[[[x,330],[x+amp*.35,330-L*.45],[x+amp,330-L]]],color:i===2?FG:FY,width:i===2?5:3,x:x-12,y:330-L,w:24,h:L,tip:i===2?'这片钢片固有频率与机器转速一致，发生共振，振幅最大。':'其他钢片固有频率不一致，振幅较小。'})});
 add(S,seg(u,.48,.66),'reedlab13',fT(145,168,'共振的那片 → 读出机器转速','tm','middle','教材应用：钢片转速计。'));
 add(S,seg(u,.18,.3),'water13',{type:'fvLines',lines:[[[345,395],[645,395]]],color:FC,width:3,x:345,y:395,w:300,h:2,tip:'水面。'});
 const sway=6*Math.sin(seg(u,.3,.9)*Math.PI*4);
 add(S,seg(u,.18,.3),'deck13',{type:'fvLines',lines:[[[360,300+sway],[635,300-sway]],[[395,300+sway*.7],[395,392]],[[595,300-sway*.7],[595,392]]],color:FY,width:5,x:360,y:294,w:275,h:100,tip:'桥梁示意。风等外界驱动可能激起危险振动。'});
 add(S,seg(u,.38,.56),'wind13',fA(648,205,568,235,FC,'风','风可能形成周期性驱动。',0,-16));
 const tmdY=344+4*Math.sin(seg(u,.5,.95)*Math.PI*6);
 add(S,seg(u,.5,.66),'tmdspr13',{type:'fvSpringV',x:488,y1:303,y2:tmdY-16,h:7,tip:'弹簧把质量块连接到主结构。'});
 add(S,seg(u,.5,.66),'tmddamp13',{type:'fvLines',lines:[[[510,303],[510,326]],[[502,326],[518,326]],[[502,334],[518,334]],[[510,334],[510,tmdY-16]]],color:FP,width:2.6,x:502,y:303,w:16,h:45,tip:'阻尼器与弹簧并联，耗散振动能量；结构为示意。'});
 add(S,seg(u,.54,.72),'tmd13',{type:'fvSolid',x:499,y:tmdY,r:16,fill:FO,tip:'调谐质量阻尼器中的质量块，通过弹簧和阻尼器附加在主结构上。'});
 add(S,seg(u,.58,.76),'tmdlab13',fT(499,381,'调谐质量阻尼器','ts','middle','由弹簧、阻尼器和质量块组成，附加在需要控制振动的主结构上。'));
 add(S,seg(u,.66,.86),'safe13',fC(498,452,270,74,'工程上要控制振动','港珠澳大桥等采用振动控制技术','教材“科学漫步”：调谐质量阻尼器可抵消部分驱动力，降低主结构振动。'));
 add(S,seg(u,.82,1),'key13',fT(340,528,'利用共振：转速计；防止共振：桥梁、码头、发动机等设备','tm','middle','1940 年塔科马峡湾悬索大桥因扭转共振倒塌，是教材给出的警示。'))});
step(13,'用教材练习核对两个数值：圆盘以 4 s 的周期匀速转动时，小球稳定振动频率是 0.25 Hz，而不是它阻尼振动时的约 3 Hz。汽车车身—弹簧系统固有周期 1.5 s，路面凸起相隔约 8 m，当驶过相邻凸起的时间正好 1.5 s 时颠簸最剧烈，速度约 5.3 m/s。',(S,u)=>{
 fWipe(S,u);const ang=u*Math.PI*2*13/4;
 fWheel(S,seg(u,.04,.16),'exw14',145,138,43,ang,'圆盘 T=4 s','教材练习图 2.6-6 的示意重绘。');
 const topY=180+10*Math.sin(ang),ballY=302+14*Math.sin(ang-.7);
 fVDriven(S,seg(u,.12,.24),'exsys14',145,topY,ballY,16,'小球浸没在水中；自身阻尼振动频率约 3 Hz。');
 add(S,seg(u,.3,.48),'exnat14',fT(145,352,'自身阻尼振动约 3 Hz','ts','middle','这是系统原来表现出的频率，不是稳定受迫振动频率。'));
 add(S,seg(u,.46,.66),'exans14',fC(145,435,240,72,'稳定后 f = 1/4 Hz','= 0.25 Hz','与教材习题答案一致：受迫振动稳定后频率等于驱动力频率。'));
 add(S,seg(u,.12,.24),'road14',{type:'fvLines',lines:[[[360,338],[620,338]],[[410,338],[425,322],[440,338]],[[515,338],[530,322],[545,338]]],color:FY,width:3,x:360,y:322,w:260,h:16,tip:'起伏不平的路面，相邻凸起相隔约 8 m。'});
 add(S,seg(u,.22,.34),'carbody14',fC(495,250,150,48,'车身—弹簧系统','T₀=1.5 s','车身装在弹簧上，有自己的固有周期。'));
 add(S,seg(u,.3,.42),'carspr14a',{type:'fvSpringV',x:425,y1:274,y2:298,h:4,tip:'车身与车轮之间的弹簧示意。'});
 add(S,seg(u,.3,.42),'carspr14b',{type:'fvSpringV',x:530,y1:274,y2:298,h:4,tip:'车身与车轮之间的弹簧示意。'});
 add(S,seg(u,.34,.46),'wheel14a',{type:'fvSolid',x:425,y:310,r:12,fill:FY,tip:'车轮示意；图示轮底与凸起顶点接触。'});
 add(S,seg(u,.34,.46),'wheel14b',{type:'fvSolid',x:530,y:310,r:12,fill:FY,tip:'车轮示意；图示轮底与凸起顶点接触。'});
 add(S,seg(u,.42,.56),'dist14',{type:'fvLines',lines:[[[425,382],[530,382]],[[425,374],[425,390]],[[530,374],[530,390]]],color:FP,width:2.5,x:425,y:374,w:105,h:16,tip:'相邻凸起间距约 8 m。'});
 add(S,seg(u,.48,.62),'distlab14',fT(477,405,'8 m','tm','middle','教材练习数值。'));
 add(S,seg(u,.58,.78),'carcalc14',fC(495,466,250,72,'最剧烈：8 m / 1.5 s','v ≈ 5.3 m/s','与教材习题答案一致。'));
 add(S,seg(u,.78,1),'sum14',fT(340,526,'本节判断链：稳定频率看驱动力；最大振幅看 f驱=f固；阻尼改变峰形','th','middle','这也是使用实验台时的观察顺序。'))});

chapter('5 · 回到开头的问题');
step(13,'回到开头：为什么“洗”要到一定节奏才容易溅水？节奏影响能量输入与盆、水自身振动特性的匹配；但真实的“洗”还涉及摩擦自激和多个模态，不能简单等同于本节的理想受迫共振。教材借它提醒我们：外因要通过系统自身的振动特性起作用。',(S,u)=>{
 fWipe(S,u);const q=seg(u,.12,.88),rr=55+28*Math.sin(q*Math.PI*4);
 add(S,seg(u,.04,.16),'basin15',{type:'fvLines',lines:[[[190,280],[230,360],[450,360],[490,280]]],color:FY,width:5,x:190,y:280,w:300,h:80,tip:'铜盆“洗”的示意。'});
 add(S,seg(u,.12,.28),'water15',{type:'fvLines',lines:[[[225,305],[455,305]]],color:FC,width:3,x:225,y:305,w:230,h:2,tip:'盆中的水。'});
 for(let i=0;i<3;i++){const r=rr+i*24,ring=[];for(let k=0;k<=40;k++){const a=Math.PI*2*k/40;ring.push([340+r*Math.cos(a),305+r*.18*Math.sin(a)])}add(S,seg(u,.18+i*.08,.55+i*.08),'hookring15'+i,{type:'fvLines',lines:[ring],color:FC,width:1.7,x:340-r,y:305-r*.18,w:2*r,h:r*.36,tip:'水面波纹表示盆和水的振动，不表示精确模态形状。'})}
 add(S,seg(u,.32,.5),'rub15',fA(172,180,245,244,FO,'摩擦输入','摩擦不是稳定的理想简谐驱动力；真实过程还包含摩擦自激。',10,-18));
 add(S,seg(u,.48,.68),'modes15',fC(500,190,230,76,'盆和水有自己的模态','不是单一单摆式频率','真实结构通常有多个固有模态和振型。'));
 add(S,seg(u,.64,.84),'answer15',fC(340,438,565,82,'本节可借鉴的判断','外界输入能量的效果，与系统自身振动特性有关','龙洗只是情境引入；不能把摩擦自激系统硬说成教材中的理想受迫共振。'));
 add(S,seg(u,.8,1),'hookback15',fT(340,520,'更准确的说法：节奏影响匹配，但“洗”的真实机制比本节模型复杂','tm','middle','科学表述要分清教材模型与真实器物。'))});
