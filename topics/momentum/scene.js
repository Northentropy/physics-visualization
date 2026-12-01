/* 动量 · 分步导览。画面状态随时间逐帧重建。 */
registerType('moLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('moBall',(it,T,o,tp)=>{
 const inner=it.inner?T(it.x,it.y,it.inner,'th'):'';
 const cap=it.cap?T(it.capX??it.x,it.capY??(it.y+it.r+18),it.cap,it.capC||'ts'):'';
 const qlab=it.q?T(it.qx??it.x,it.qy??(it.y-it.r-15),it.q,'tm'):'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.4"/>${inner}${qlab}${cap}</g>`},{centered:true});
registerType('moCart',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="8" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x-it.w*.28}" cy="${it.y+it.h/2+7}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x+it.w*.28}" cy="${it.y+it.h/2+7}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>${T(it.x,it.y,it.label,'tm')}${it.cap?T(it.capX??it.x,it.capY??(it.y-it.h/2-16),it.cap,'ts'):''}</g>`},{centered:true});
registerType('moArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labsX??(it.x2+(it.lx??10)),it.labsY??(it.y2+(it.ly??-10)),it.label,it.lc||'tm'):''}</g>`});
registerType('moCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?'th':'tm')).join('')}</g>`});
registerType('moBar',(it,T,o,tp)=>{
 return `<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="6" fill="${it.fill}"/><rect x="${it.x}" y="${it.y}" width="${it.maxw}" height="${it.h}" rx="6" fill="none" stroke="var(--border-strong)"/>${T(it.x+it.maxw+12,it.y+it.h/2,it.label,'tm','start')}</g>`});

const MO_RED='#dc2626',MO_BLUE='#0284c7',MO_GREEN='#059669',MO_ORANGE='#ea580c',MO_PURPLE='#7c3aed',MO_GRAY='#64748b',MO_AMBER='#d97706',MO_CYAN='#0891b2';
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const moWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const moText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const moLine=(lines,color=MO_GRAY,width=2.4,tip='',dash=false)=>({type:'moLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const moBall=(x,y,r,fill,inner,cap,tip='',q='',capX,capY,qx,qy)=>({type:'moBall',x,y,r,fill,inner,cap,tip,q,capX,capY,qx,qy});
const moCart=(x,y,w,h,fill,label,cap='',tip='')=>({type:'moCart',x,y,w,h,fill,label,cap,tip});
const moArrow=(x1,y1,x2,y2,color,label='',tip='',lx=10,ly=-10,width=3.4,dash=false)=>({type:'moArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const moCard=(x,y,w,h,rows,tip='')=>({type:'moCard',x,y,w,h,rows,tip});
const moBar=(x,y,w,h,maxw,fill,label,tip='')=>({type:'moBar',x,y,w,h,maxw,fill,label,tip});
const moRail=y=>moLine([[[70,y],[610,y]]],MO_GRAY,4,'滑轨近似光滑，小车在水平方向运动。');
const moAxis=(x1,x2,y,label='向右为正')=>[moArrow(x1,y,x2,y,MO_GRAY,'x', '坐标轴。全页统一取向右为正方向。',4,12,2.4),moText((x1+x2)/2,y+24,label,'ts','先选定正方向，速度、动量和动量变化量才能用正负号做代数运算。')];
function moPendulumPositions(u,heavy){
 const rB=22,rA=22,L=165,py=88;
 const restA=296,restB=340,y0=py+L;
 const pull=(heavy?48:52)*Math.PI/180;
 const swing=seg(u,.14,.42),after=seg(u,.44,.8);
 const thA=-pull*(1-E(swing))+(heavy?10*Math.PI/180*E(after):0);
 const thB=(heavy?63:52)*Math.PI/180*E(after);
 const ax=restA+L*Math.sin(thA),ay=py+L*Math.cos(thA);
 const bx=restB+L*Math.sin(thB),by=py+L*Math.cos(thB);
 return{rA,rB,L,py,restA,restB,y0,pull,ax,ay,bx,by,contact:u>=.41&&u<=.5};
}

chapter('1 · 寻找碰撞中的不变量');
step(13,'两根长度相同的细线悬挂两个完全相同的钢球。拉起 A 球后放开，A 撞上静止的 B 后自己停下，B 最终摆到和 A 被拉起时几乎同样的高度。看起来，速度好像被“传给”了 B。',(S,u)=>{
 moWipe(S,u);
 const P=moPendulumPositions(u,false);
 add(S,seg(u,.03,.14),'frame1',moLine([[[70,62],[610,62]],[[150,62],[150,78]],[[530,62],[530,78]],[[P.restA,62],[P.restA,P.py]],[[P.restB,62],[P.restB,P.py]]],MO_GRAY,2.3,'悬线长度相同，图中装置为简化示意。'));
 const arcA=[],arcB=[];for(let i=0;i<=28;i++){const a=-P.pull+i/28*P.pull;arcA.push([P.restA+P.L*Math.sin(a),P.py+P.L*Math.cos(a)]);arcB.push([P.restB+P.L*Math.sin(a),P.py+P.L*Math.cos(a)])}
 add(S,seg(u,.08,.2),'arc1',moLine([arcA,arcB],MO_GRAY,1.4,'虚线是两球可能的摆动轨迹。',true));
 add(S,seg(u,.1,.22),'stringA1',moLine([[[P.restA,P.py],[P.ax,P.ay]]],MO_PURPLE,2.4,'细线长度不变。'));
 add(S,seg(u,.1,.22),'stringB1',moLine([[[P.restB,P.py],[P.bx,P.by]]],MO_PURPLE,2.4,'细线长度相同。'));
 add(S,seg(u,.1,.24),'ballA1',moBall(P.ax,P.ay,P.rA,MO_BLUE,'A','相同的钢球','A 被拉起后释放。','',P.ax,P.ay+P.rA+18));
 add(S,seg(u,.1,.24),'ballB1',moBall(P.bx,P.by,P.rB,MO_RED,'B','','B 起初静止。','m 相同',P.bx,P.by+P.rB+18));
 if(u>.15&&u<.4)add(S,seg(u,.18,.32),'va1',moArrow(P.ax+18,P.ay+8,P.ax+82,P.ay+8,MO_ORANGE,'v','A 摆到最低点前速度向右。',-2,-12));
 if(u>=.43&&u<.68)add(S,seg(u,.46,.6),'vb1',moArrow(P.bx+18,P.by+8,P.bx+104,P.by+8,MO_ORANGE,'v','B 碰后向右运动；箭长表示速度相对大小。',-8,-12));
 if(P.contact)add(S,seg(u,.42,.48),'touch1',moBall((P.restA+P.restB)/2,P.y0,6,MO_AMBER,'','','两球接触的瞬间。'));
 add(S,seg(u,.5,.68),'stop1',moText(P.restA,318,'A 停下','tm','碰撞刚结束时 A 静止。'));
 add(S,seg(u,.64,.84),'same1',moCard(340,410,500,72,['A 停住，B 摆到接近原来的高度','“速度传过去”只是一个初步印象'],'现象很有启发性，但还不能直接当成普遍规律。'));
 add(S,seg(u,.84,1),'ask1',moText(340,492,'所有碰撞中，速度之和都不变吗？','th','这是本节要检验的第一个猜想。'))});

step(13,'把 A 换成大小相同但质量更大的 C 球，再撞静止的 B。碰撞后 B 获得较大的速度，摆起的最大高度比 C 被拉起时还高；两球碰撞前后的速度之和并不相等。',(S,u)=>{
 moWipe(S,u);
 const P=moPendulumPositions(u,true);
 add(S,seg(u,.03,.14),'frame2',moLine([[[70,62],[610,62]],[[150,62],[150,78]],[[530,62],[530,78]],[[P.restA,62],[P.restA,P.py]],[[P.restB,62],[P.restB,P.py]]],MO_GRAY,2.3,'C 与 B 大小相同，但 C 的质量更大。'));
 add(S,seg(u,.1,.22),'stringC2',moLine([[[P.restA,P.py],[P.ax,P.ay]]],MO_PURPLE,2.4,'C 的悬线。'));
 add(S,seg(u,.1,.22),'stringB2',moLine([[[P.restB,P.py],[P.bx,P.by]]],MO_PURPLE,2.4,'B 的悬线。'));
 add(S,seg(u,.1,.24),'ballC2',moBall(P.ax,P.ay,P.rA,MO_PURPLE,'C','质量更大','C 的质量大于 B。','mC > mB',P.ax,P.ay+P.rA+18));
 add(S,seg(u,.1,.24),'ballB2',moBall(P.bx,P.by,P.rB,MO_RED,'B','','B 起初静止。','mB',P.bx,P.by+P.rB+18));
 if(u>.18&&u<.4)add(S,seg(u,.2,.34),'vc2',moArrow(P.ax+22,P.ay+9,P.ax+86,P.ay+9,MO_ORANGE,'vC','C 摆到最低点前速度向右。',-8,-12));
 if(u>=.43&&u<.7)add(S,seg(u,.46,.62),'vb2',moArrow(P.bx+18,P.by+7,P.bx+122,P.by+7,MO_ORANGE,'vB 较大','B 碰后速度比 C 碰前速度更大。',-34,-13));
 if(P.contact)add(S,seg(u,.42,.48),'touch2',moBall((P.restA+P.restB)/2,P.y0,6,MO_AMBER,'','','两球接触的瞬间。'));
 add(S,seg(u,.52,.7),'height2',moCard(340,380,500,64,['B 摆得比 C 原来的高度还高','速度没有简单守恒'],'教材演示给出的关键反例。'));
 add(S,seg(u,.72,1),'masskey2',moCard(340,472,520,68,['速度变化跟质量有关','只盯速度，找不到普遍的不变量'],'质量大、速度较小的 C，使质量小的 B 获得较大速度。'))});

step(13,'于是有两个自然猜想：也许碰撞前后动能之和不变；也许“质量与速度的乘积”之和不变。猜想不能靠感觉取舍，必须用实验数据逐项检验。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.18),'panel31',moLine([[[55,80],[325,80],[325,290],[55,290],[55,80]]],MO_GRAY,1.7,'左侧表示动能猜想。'));
 add(S,seg(u,.04,.18),'panel32',moLine([[[355,80],[625,80],[625,290],[355,290],[355,80]]],MO_GRAY,1.7,'右侧表示 mv 猜想。'));
 add(S,seg(u,.1,.25),'ek3',moCard(190,150,230,78,['猜想一','动能之和不变','½mv² 是标量'],'动能只有大小，没有方向。'));
 add(S,seg(u,.1,.25),'mv3',moCard(490,150,230,78,['猜想二','mv 之和不变','质量 × 速度'],'教材引导我们检验的另一个候选量。'));
 add(S,seg(u,.3,.48),'cA3',moBall(120,235,18,MO_BLUE,'A','','运动物体。'));
 add(S,seg(u,.3,.48),'cB3',moBall(240,235,18,MO_RED,'B','','静止物体。'));
 add(S,seg(u,.34,.5),'vA3',moArrow(141,235,198,235,MO_ORANGE,'v','碰撞前 A 向右运动。',-4,-13));
 add(S,seg(u,.3,.48),'dA3',moBall(420,235,18,MO_BLUE,'A','','运动物体。'));
 add(S,seg(u,.3,.48),'dB3',moBall(540,235,18,MO_RED,'B','','静止物体。'));
 add(S,seg(u,.34,.5),'vD3',moArrow(441,235,498,235,MO_GREEN,'v','用实验数据检验 mv。',-4,-13));
 add(S,seg(u,.54,.76),'method3',moCard(340,365,520,78,['检验方法','分别计算碰撞前、后的总和','看哪一个候选量基本不变'],'“碰撞前”指即将碰撞，“碰撞后”指碰撞刚结束。'));
 add(S,seg(u,.8,1),'warn3',moText(340,492,'猜想只是候选答案，数据才有发言权','th','科学探究要区分猜想、证据和结论。'))});

step(13,'教材实验：两辆小车放在滑轨上，用一辆运动小车碰撞一辆静止小车，碰撞后两辆小车粘在一起运动。数字计时器测出碰撞前后的速度，三组数据记录在表中。',(S,u)=>{
 moWipe(S,u);
 const y=212,w=72,x2=390,contactX=x2-w;
 const move=E(seg(u,.14,.46)),post=E(seg(u,.52,.86));
 const x1=150+(contactX-150)*move+72*post,x2a=x2+72*post;
 add(S,seg(u,.04,.16),'rail4',moRail(248));
 add(S,seg(u,.06,.18),'timer4',moCard(535,102,180,58,['数字计时器','测碰撞前后速度'],'教材实验用数字计时器测速度。'));
 add(S,seg(u,.1,.24),'cart41',moCart(x1,y,w,42,MO_BLUE,'m₁','小车 1','m₁ 是碰前运动小车的质量。'));
 add(S,seg(u,.1,.24),'cart42',moCart(x2a,y,w,42,MO_RED,'m₂','小车 2','m₂ 是碰前静止小车的质量；碰后两车粘在一起。'));
 if(u>.18&&u<.45)add(S,seg(u,.2,.34),'v41',moArrow(x1-25,y-58,x1+42,y-58,MO_ORANGE,'v','碰撞前运动小车的速度。',-4,-12));
 if(u>=.52&&u<.82)add(S,seg(u,.55,.68),'vp41',moArrow(x2a-40,y-58,x2a+30,y-58,MO_GREEN,'v′','碰撞后两辆小车的共同速度。',-8,-12));
 if(u>.45&&u<.56)add(S,seg(u,.46,.53),'touch4',moBall(x2-w/2,y,5,MO_AMBER,'','','两车边缘刚好接触，没有重叠。'));
 const tx=95,ty=318,rowh=28;
 add(S,seg(u,.36,.52),'table4',moLine([[[tx,ty],[585,ty],[585,ty+4*rowh],[tx,ty+4*rowh],[tx,ty]],[[tx,ty+rowh],[585,ty+rowh]],[[140,ty],[140,ty+4*rowh]],[[235,ty],[235,ty+4*rowh]],[[330,ty],[330,ty+4*rowh]],[[455,ty],[455,ty+4*rowh]]],MO_GRAY,1.4,'教材表格：两辆小车的质量和碰撞前后的速度。'));
 const heads=['次数','m₁/kg','m₂/kg','v/(m/s)','v′/(m/s)'],xs=[117.5,187.5,282.5,392.5,520];
 heads.forEach((s,i)=>add(S,seg(u,.4,.54),'th4'+i,moText(xs[i],ty+14,s,'ts','表头。')));
 const rows=[['1','0.519','0.519','0.628','0.307'],['2','0.519','0.718','0.656','0.265'],['3','0.718','0.519','0.572','0.321']];
 rows.forEach((r,j)=>r.forEach((s,i)=>add(S,seg(u,.46+j*.08,.6+j*.08),'td4'+j+i,moText(xs[i],ty+42+j*rowh,s,'tm','教材实验数据。'))));
 add(S,seg(u,.84,1),'note4',moText(340,508,'同一滑轨、同一测量方法，只改变小车质量组合','ts','用这组数据检验两个猜想。'))});
step(13,'先检验动能。以第 1 次实验为例：碰撞前动能之和约 0.102 J，碰撞后约 0.0489 J，明显不相等。这个实验里，动能之和不是不变量。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.18),'data5',moCard(340,92,520,64,['第 1 次：m₁=m₂=0.519 kg','v=0.628 m/s，v′=0.307 m/s'],'教材表格第 1 次实验数据。'));
 add(S,seg(u,.16,.34),'beforemath5',moText(150,168,'碰前：½×0.519×0.628²','tm','静止小车的动能为 0。'));
 add(S,seg(u,.16,.34),'aftermath5',moText(150,262,'碰后：½×(0.519+0.519)×0.307²','tm','两车粘在一起，有共同速度。'));
 add(S,seg(u,.3,.5),'ebar05',moBar(150,190,260,22,260,MO_ORANGE,'0.102 J','碰撞前总动能约 0.102 J。'));
 add(S,seg(u,.44,.62),'ebar15',moBar(150,284,125,22,260,MO_GREEN,'0.0489 J','碰撞后总动能约 0.0489 J。'));
 add(S,seg(u,.54,.7),'ratio5',moText(535,242,'比值 ≈ 48%','th','碰后动能约为碰前的 48%，不是不变。'));
 add(S,seg(u,.68,.86),'concl5',moCard(340,405,520,72,['动能之和：0.102 J → 0.0489 J','这一次碰撞中明显减少','动能不是这里要找的不变量'],'结论只针对这个实验，不能凭一次实验否定所有情境。'));
 add(S,seg(u,.86,1),'next5',moText(340,492,'再检验另一个候选量：质量 × 速度','th','下一步计算 mv。'))});

step(13,'计算质量与速度的乘积。第 1 次实验中，碰前 mv 之和为 0.326 kg·m/s，碰后约为 0.319 kg·m/s；三组数据的碰后值都在碰前值的 96% 以上。教材据此说：mv 之和基本不变。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.2),'calc6',moCard(340,98,540,76,['第 1 次','碰前 0.519×0.628 = 0.326 kg·m/s','碰后 (0.519+0.519)×0.307 = 0.319 kg·m/s'],'按教材数据重新计算，结果保留 3 位有效数字。'));
 const tx=96,ty=190,rh=42;
 add(S,seg(u,.18,.34),'tab6',moLine([[[tx,ty],[584,ty],[584,ty+4*rh],[tx,ty+4*rh],[tx,ty]],[[tx,ty+rh],[584,ty+rh]],[[166,ty],[166,ty+4*rh]],[[316,ty],[316,ty+4*rh]],[[466,ty],[466,ty+4*rh]]],MO_GRAY,1.4,'三组实验的 mv 之和，数值单位均为 kg·m/s。'));
 const heads=['次数','碰前 mv 之和','碰后 mv 之和','碰后/碰前'],xs=[131,241,391,525];
 heads.forEach((s,i)=>add(S,seg(u,.22,.36),'th6'+i,moText(xs[i],ty+21,s,'ts','表头；mv 数值单位均为 kg·m/s。')));
 const rows=[['1','0.326','0.319','97.8%'],['2','0.340','0.328','96.3%'],['3','0.411','0.397','96.7%']];
 rows.forEach((r,j)=>r.forEach((s,i)=>add(S,seg(u,.32+j*.09,.46+j*.09),'td6'+j+i,moText(xs[i],ty+63+j*rh,s,'tm','由教材原始数据重新计算。'))));
 add(S,seg(u,.58,.78),'close6',moCard(340,430,520,64,['三组结果都接近，但不完全相等','实验测量总有误差','教材表述：mv 之和基本不变'],'这里只是实验提示，还没有把它上升为普遍定律。'));
 add(S,seg(u,.82,1),'meaning6',moText(340,500,'“mv”值得拥有一个专门的名字','th','下一节才会继续讨论它普遍成立的条件。'))});
chapter('2 · 动量是什么');
step(13,'物理学中把质量和速度的乘积 mv 定义为物体的动量，用字母 p 表示：p=mv。动量的单位由质量单位和速度单位构成，是千克米每秒，符号 kg·m/s。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.2),'eq7',moCard(340,96,440,70,['p = m v','动量 = 质量 × 速度','单位：kg·m/s'],'这是教材给出的动量定义。'));
 add(S,seg(u,.16,.32),'rail7',moRail(282));
 add(S,seg(u,.18,.34),'cart7',moCart(230,244,92,46,MO_BLUE,'2 kg','质量 m','质量是标量。'));
 add(S,seg(u,.3,.46),'v7',moArrow(280,224,396,224,MO_ORANGE,'v = 3 m/s','速度是矢量，方向向右。',-38,-12));
 add(S,seg(u,.46,.64),'p7',moArrow(280,300,442,300,MO_GREEN,'p = 6 kg·m/s','p=mv=2×3=6 kg·m/s；方向与速度相同。',-66,20,4.2));
 add(S,seg(u,.62,.8),'masspeed7',moCard(495,390,280,92,['v 不变：m×2 → p×2','m 不变：v×2 → p×2','另一个量不变时分别成正比'],'这是定义式 p=mv 的直接结果。'));
 add(S,seg(u,.78,1),'unit7',moCard(185,430,250,84,['kg × m/s','= kg·m/s','读作千克米每秒'],'动量单位没有单独的专门名称。'))});

step(13,'动量是矢量，方向与速度方向相同。速度向右，动量就向右；速度向左，动量就向左。只比较“快慢”而不看方向，会漏掉方向这一关键信息。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.18),'obj81',moCart(180,178,86,44,MO_BLUE,'同一物体','','质量相同、速率相同。'));
 add(S,seg(u,.16,.34),'vr8',moArrow(228,166,336,166,MO_ORANGE,'v 向右','速度方向向右。',-34,-12));
 add(S,seg(u,.3,.48),'pr8',moArrow(228,206,382,206,MO_GREEN,'p 向右','动量方向与速度方向相同。',-34,18,4));
 add(S,seg(u,.18,.36),'obj82',moCart(500,344,86,44,MO_BLUE,'同一物体','','质量相同、速率相同。'));
 add(S,seg(u,.34,.52),'vl8',moArrow(452,332,344,332,MO_ORANGE,'v 向左','速度方向向左。',6,-12));
 add(S,seg(u,.48,.66),'pl8',moArrow(452,372,298,372,MO_GREEN,'p 向左','动量方向与速度方向相同。',6,18,4));
 add(S,seg(u,.66,.84),'vector8',moCard(340,462,520,60,['动量是矢量','大小是 mv，方向与速度方向相同'],'矢量的“方向”是物理量本身的一部分。'))});

step(13,'动量和动能都跟质量、速度有关，但性格不同：质量一定时，动量和 v 的一次方成正比，动能和 v² 成正比；动量是矢量，动能是标量。速度反向时，动量会变，动能不变。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.18),'mass9',moCard(340,78,420,52,['以质量 2 kg 的物体为例','比较速度变化前后的 p 与 Ek'],'数值来自教材练习中的设问并重新计算。'));
 add(S,seg(u,.14,.3),'row91',moCard(180,174,285,92,['速度 3 m/s','p = 2×3 = 6 kg·m/s','Ek = ½×2×3² = 9 J'],'初始状态。'));
 add(S,seg(u,.26,.42),'row92',moCard(500,174,285,92,['速度 6 m/s（同向）','p = 12 kg·m/s，变为 2 倍','Ek = 36 J，变为 4 倍'],'速率加倍时，动量加倍，动能变四倍。'));
 add(S,seg(u,.44,.6),'row93',moCard(180,330,285,96,['向东 3 m/s → 向西 3 m/s','速率不变','动能不变，仍是 9 J'],'动能只看速率，不看方向。'));
 add(S,seg(u,.56,.74),'row94',moCard(500,330,285,96,['动量方向反转','动量发生变化','矢量不能只比大小'],'方向反过来，动量就不是原来的动量。'));
 add(S,seg(u,.76,1),'diff9',moCard(340,470,540,58,['一句话区分','动量：矢量 · 质量一定时与 v 成正比','动能：标量 · 质量一定时与 v² 成正比'],'二者都重要，但回答的问题不同。'))});
chapter('3 · 正负号与动量变化量');
step(13,'如果物体沿直线运动，选定坐标轴方向后，动量运算可以简化成代数运算。本页统一取向右为正：向右的速度和动量取正，向左取负。负号不是“比零小”，而是方向与所选正方向相反。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.18),'axis10',moArrow(105,170,575,170,MO_GRAY,'x','坐标轴；全页统一取向右为正。',8,12,2.5));
 add(S,seg(u,.08,.2),'zero10',moText(340,190,'O','ts','坐标原点。'));
 add(S,seg(u,.1,.24),'pos10',moText(505,146,'正方向','tm','取向右为正。'));
 add(S,seg(u,.18,.34),'cartR10',moCart(245,255,82,42,MO_BLUE,'m','','向右运动的物体。'));
 add(S,seg(u,.28,.44),'vr10',moArrow(290,244,390,244,MO_ORANGE,'v = +2 m/s','向右，速度取正。',-38,-12));
 add(S,seg(u,.4,.56),'pr10',moArrow(290,286,430,286,MO_GREEN,'p 为正值','动量方向向右，与所选正方向相同。',-38,18,4));
 add(S,seg(u,.34,.5),'cartL10',moCart(430,390,82,42,MO_PURPLE,'m','','向左运动的物体。'));
 add(S,seg(u,.46,.62),'vl10',moArrow(385,379,285,379,MO_ORANGE,'v = −2 m/s','向左，速度取负。',18,-12));
 add(S,seg(u,.58,.76),'pl10',moArrow(385,421,245,421,MO_GREEN,'p 为负值','动量方向向左，与所选正方向相反。',18,18,4));
 add(S,seg(u,.78,1),'sign10',moCard(340,495,540,54,['正负号只表示方向关系','必须先选定并统一正方向'],'一维矢量运算的关键规则。'))});

step(13,'教材例题：质量 0.1 kg 的钢球以 6 m/s 水平向右运动，碰到坚硬墙壁后沿同一直线以 6 m/s 水平向左运动。取向右为正，碰前 p=+0.6 kg·m/s，碰后 p′=−0.6 kg·m/s。',(S,u)=>{
 moWipe(S,u);
 const wallX=520,r=17,y=275,wallHalf=3.5,faceX=wallX-wallHalf,contact=faceX-r;
 const x= u<.48? 155+(contact-155)*E(seg(u,.13,.48)) : contact-(contact-155)*E(seg(u,.54,.88));
 add(S,seg(u,.04,.16),'ground11',moLine([[[80,292],[600,292]]],MO_GRAY,3,'水平地面。'));
 add(S,seg(u,.04,.16),'wall11',moLine([[[wallX,130],[wallX,292]],[[wallX,130],[552,130]],[[wallX,292],[552,292]]],MO_GRAY,7,'坚硬墙壁。'));
 add(S,seg(u,.06,.18),'axis11',moArrow(112,326,570,326,MO_GRAY,'x','取向右为正。',7,13,2.2));
 add(S,seg(u,.12,.24),'ball11',moBall(x,y,r,MO_BLUE,'','','质量 0.1 kg 的钢球。','m=0.1 kg',x,y+r+8,x,y-r-18));
 if(u>.16&&u<.46)add(S,seg(u,.18,.32),'vin11',moArrow(x-48,y-52,x+55,y-52,MO_ORANGE,'v=+6 m/s','碰撞前向右。',-26,-12));
 if(u>.55&&u<.86)add(S,seg(u,.57,.72),'vout11',moArrow(x+48,y-52,x-55,y-52,MO_ORANGE,'v′=−6 m/s','碰撞后向左，所以取负。',10,-12));
 if(u>.46&&u<.56)add(S,seg(u,.47,.54),'touch11',moBall(faceX,y,5,MO_AMBER,'','','球刚好接触墙的内侧边缘，没有穿进墙里。'));
 add(S,seg(u,.28,.46),'pin11',moCard(165,410,245,66,['碰撞前','p = mv','= +0.6 kg·m/s'],'0.1×6=0.6，方向向右，取正。'));
 add(S,seg(u,.58,.76),'pout11',moCard(500,410,245,66,['碰撞后','p′ = mv′','= −0.6 kg·m/s'],'0.1×(−6)=−0.6，方向向左，取负。'));
 add(S,seg(u,.8,1),'speedsame11',moText(340,493,'速度大小都是 6 m/s，但动量方向已经反过来','th','这就是“速率不变，动量也可以改变”。'))});

step(13,'动量变化量定义为末动量减初动量：Δp=p′−p。代入例题：Δp=(−0.6−0.6) kg·m/s=−1.2 kg·m/s。负号表示 Δp 的方向与所选正方向相反，即水平向左。',(S,u)=>{
 moWipe(S,u);
 add(S,seg(u,.04,.18),'axis12',moArrow(115,152,565,152,MO_GRAY,'x','仍取向右为正。',7,13,2.2));
 add(S,seg(u,.1,.24),'pos12',moText(505,128,'正方向','tm','正负号都相对这条轴判断。'));
 add(S,seg(u,.16,.32),'p112',moArrow(230,225,290,225,MO_GREEN,'p=+0.6','初动量向右。',-18,-12,4));
 add(S,seg(u,.28,.44),'pp12',moArrow(450,275,390,275,MO_PURPLE,'p′=−0.6','末动量向左，所以在向右为正轴下取负。',0,-12,4));
 add(S,seg(u,.42,.58),'negp12',moArrow(450,325,390,325,MO_ORANGE,'−p=−0.6','−p 与初动量方向相反，也向左。',0,-12,4));
 add(S,seg(u,.56,.74),'dp12',moArrow(450,378,330,378,MO_RED,'Δp=−1.2 kg·m/s','Δp=p′+(−p)，总方向向左；箭长按比例画成 p 的 2 倍。',-48,20,5));
 add(S,seg(u,.68,.84),'formula12',moCard(340,443,520,58,['Δp = p′ − p = (−0.6 − 0.6) kg·m/s','= −1.2 kg·m/s，方向水平向左'],'教材例题的计算与结论。'));
 add(S,seg(u,.82,1),'sum12',moCard(340,505,540,46,['p=mv · 矢量 · kg·m/s · Δp=p′−p','到实验台继续比较碰撞前后的总动量'],'实验数据提示的规律是否普遍成立，要到下一节继续研究。'))});
