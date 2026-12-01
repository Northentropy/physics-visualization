/* 带电粒子在电场中的运动 · 12 步分步导览。 */
registerType('cpfLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.3}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('cpfPoly',(it,T,o,tp)=>`<g${o}${tp}><polygon points="${it.points.map(q=>q.join(',')).join(' ')}" fill="${it.fill}" opacity="${it.fillOp??.16}" stroke="${it.color}" stroke-width="${it.width||2}" stroke-linejoin="round"/></g>`);
registerType('cpfCircle',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill||'none'}" stroke="${it.color}" stroke-width="${it.width||2}"/>${it.label?T(it.x,it.y,it.label,'tm'):''}</g>`,{centered:true});
registerType('cpfArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return`<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.2}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5.5*px} ${by+5.5*py} L${bx-5.5*px} ${by-5.5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??13),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('cpfParticle',(it,T,o,tp)=>{
 const fill=it.q<0?'#2563eb':'#dc2626',sign=it.q<0?'−':'+';
 return`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r||9}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700" fill="white">${sign}</text>${it.label?T(it.x+(it.lx??0),it.y+(it.ly??24),it.label,'ts'):''}</g>`;
},{centered:true});
const CPF_BLUE='#0284c7',CPF_GREEN='#059669',CPF_RED='#dc2626',CPF_ORANGE='#ea580c',CPF_PURPLE='#7c3aed',CPF_GRAY='#64748b',CPF_AMBER='#d97706';
const cpfLine=(lines,color,width,x,y,w,h,tip,dash=false)=>({type:'cpfLines',lines,color,width,x,y,w,h,tip,dash});
const cpfArrow=(x1,y1,x2,y2,color,label,tip,lx=13,ly=0,width=3.2)=>({type:'cpfArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width});
const cpfParticle=(x,y,q,tip,label='',r=9,lx=0,ly=24)=>({type:'cpfParticle',x,y,q,tip,label,r,lx,ly});
const cpfWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const cpfPara=(x0,y0,xr,yr,n=42)=>{const p=[];for(let i=0;i<=n;i++){const f=i/n;p.push([x0+xr*f,y0+yr*f*f])}return p};
const cpfPos=(x0,y0,xr,yr,f)=>[x0+xr*f,y0+yr*f*f];
function cpfPlates(x,y,len,sep,tip='两块平行金属板。板间电场按匀强电场处理，边缘电场忽略。'){
 return[
  cpfLine([[[x,y-sep/2],[x+len,y-sep/2]]],CPF_RED,7,x,y-sep/2,len,1,tip),
  cpfLine([[[x,y+sep/2],[x+len,y+sep/2]]],'#2563eb',7,x,y+sep/2,len,1,tip)
 ];
}
function cpfFieldColumn(x,y1,y2,color,label='',tip='蓝色箭头表示匀强电场的方向。'){
 return cpfArrow(x,y1,x,y2,color,label,tip,label?12:0,0,2.5);
}

chapter('1 · 在电场中加速');
step(13,'电子被加速器加速后轰击重金属靶，可以产生用于放射治疗的射线。先看最简单的情形：带电粒子的速度方向与电场方向在同一直线上。电子带负电，它受到的静电力方向与电场方向相反。',(S,u)=>{
 cpfWipe(S,u);
 const cy=270;
 add(S,seg(u,0,.2),'p1l',cpfLine([[[180,170],[180,370]]],'#2563eb',10,180,170,1,200,'左侧金属板带负电。'));
 add(S,seg(u,0,.2),'p1r',cpfLine([[[350,170],[350,370]]],CPF_RED,10,350,170,1,200,'右侧金属板带正电。'));
 add(S,seg(u,.05,.22),'sg1a',text(180,145,'−','th','负极板。'));
 add(S,seg(u,.05,.22),'sg1b',text(350,145,'+','th','正极板。'));
 for(let i=0;i<4;i++)add(S,seg(u,.15+i*.04,.34+i*.04),'e1'+i,cpfArrow(320,210+i*40,215,210+i*40,CPF_BLUE,i===1?'E':'',i===1?'电场方向由正极板指向负极板，这里向左。':undefined,10,-8,2.5));
 const f=seg(u,.24,.9),x=195+100*f*f,vlen=12+38*f;
 add(S,seg(u,.08,.2),'src1',cpfParticle(163,cy,-1,'电子从负极板中央附近由静止开始运动。','电子',9,0,28));
 del(S,seg(u,.16,.21),'src1');
 add(S,seg(u,.22,.4),'e1p',cpfParticle(x,cy,-1,'电子在电场中向右加速。'));
 if(f>.03)add(S,1,'f1a',cpfArrow(x,cy,x+42,cy,CPF_ORANGE,'F','静电力方向向右；电子带负电，所以与电场方向相反。',-20,-14));
 if(f>.16)add(S,1,'v1a',cpfArrow(x,cy+26,x+vlen,cy+26,CPF_PURPLE,'v','速度方向向右；箭头长度随速率增大而增大。',-20,15));
 add(S,seg(u,.64,1),'sum1',text(340,495,'负电荷：F 与 E 反向 · 正电荷：F 与 E 同向','th','判断受力方向必须先看电荷符号。'));
});
step(13,'分析加速问题有两条思路：匀强电场且要研究时间，可用牛顿第二定律和匀变速直线运动公式；只关心位移、速率，尤其电场不一定均匀时，用静电力做功和动能定理更直接。',(S,u)=>{
 cpfWipe(S,u);
 add(S,seg(u,0,.2),'card2a',{type:'box',x:55,y:95,w:270,h:305,c:'frame',tip:'第一条思路：从受力和加速度出发。'});
 add(S,seg(u,0,.2),'card2b',{type:'box',x:355,y:95,w:270,h:305,c:'frame',tip:'第二条思路：从能量变化出发。'});
 add(S,seg(u,.08,.28),'t2a',text(190,132,'思路一 · 动力学','th','适合匀强电场，并且要计算时间、位置等运动过程量。'));
 add(S,seg(u,.08,.28),'t2b',text(490,132,'思路二 · 能量','th','只求速率或动能时通常更简洁。'));
 add(S,seg(u,.22,.43),'eq2a',text(190,205,'F=qE，a=F/m','tm','先由电场求力，再由牛顿第二定律求加速度。'));
 add(S,seg(u,.34,.55),'eq2b',text(190,267,'v=v₀+at · x=v₀t+½at²','tm','适用于加速度恒定的情形。'));
 add(S,seg(u,.22,.43),'eq2c',text(490,205,'W_AB=qU_AB','tm','严格写法中 AB 表示从 A 到 B；W、q、U_AB 都带正负号。只求速率或动能大小时再取大小。'));
 add(S,seg(u,.34,.55),'eq2d',text(490,267,'W=ΔEₖ','tm','动能定理把做功和动能变化联系起来。'));
 add(S,seg(u,.48,.66),'use2a',text(190,330,'关键词：时间、过程','ts','要求运动时间或逐时刻位置时优先使用。'));
 add(S,seg(u,.48,.66),'use2b',text(490,330,'关键词：速率、能量','ts','只问初末速率、动能或电势差时优先使用。'));
 add(S,seg(u,.68,.92),'eq2e',text(340,425,'粒子由静止加速：qU = ½mv²','th','教材常用的直接结论；式中 q、U 都取大小。'));
 add(S,seg(u,.78,.96),'eq2f',text(340,466,'v = √(2qU/m)','th','由静止加速后的末速度；q、U 取大小。'));
 add(S,seg(u,.86,1),'note2',text(340,508,'涉及时间 → 动力学；只问速率、位移或能量 → 动能定理','ts','这是选择方法，不是两条互相矛盾的规律。'));
});
step(13,'教材例题 1 分析直线加速器：金属圆筒内部电场为 0，电子在圆筒内匀速运动；每经过一个间隙都增加动能 eu。若电子穿过每个圆筒的时间都等于交变电压周期的一半，就能每次都恰好被加速。',(S,u)=>{
 cpfWipe(S,u);
 const cy=250,gap=10,lengths=[38,53,65,74,83,90];
 let x=92;const xs=[];
 lengths.forEach((w,i)=>{xs.push([x,w]);x+=w+gap});
 xs.forEach(([xx,w],i)=>{
  add(S,seg(u,0,.18),'cy3'+i,{type:'box',x:xx,y:cy-34,w,h:68,c:'gray',l1:String(i+1),tip:'金属圆筒。圆筒内部电场强度为 0，电子在其中做匀速直线运动；序号标在筒内。'});
 });
 const phase=seg(u,.2,.88)*6,idx=Math.min(5,Math.floor(phase)),local=phase-idx,[xx,w]=xs[idx],px=xx+w*local;
 add(S,seg(u,.16,.3),'e3',cpfParticle(px,cy,-1,'电子在圆筒内匀速，在间隙中加速。画面按相等半周期逐筒前进。'));
 const gi=Math.min(5,Math.floor(phase));
 if(local<.12||local>.88){
  const gx=xs[gi][0]+(local>.88?xs[gi][1]+gap/2:xs[gi][0]-gap/2);
  add(S,1,'gap3',cpfLine([[[gx,cy-48],[gx,cy+48]]],CPF_AMBER,3,gx,cy-48,1,96,'橙色竖线标出当前加速间隙；电子到达这里时电场方向恰好适合继续加速。'));
  if(idx===0)add(S,1,'gap3t',text(gx+42,cy-58,'加速间隙','tiny','橙色竖线标出当前加速间隙。'));
 }
 add(S,seg(u,.32,.55),'ac3',cpfArrow(105,342,515,342,CPF_PURPLE,'','电子速度越来越大，但穿过每个圆筒的时间都设计为 T/2。'));
 add(S,seg(u,.38,.6),'ac3t',text(310,370,'圆筒长度依次增加','tm','长度比例按 √n 的递增趋势绘制，宽度是示意。'));
 add(S,seg(u,.5,.73),'eq3a',text(340,410,'每过一个间隙：动能增加 eu','tm','n 个间隙后：neu=½mv²。'));
 add(S,seg(u,.7,1),'eq3b',text(340,468,'v=√(2neu/m)，lₙ=vT/2 → lₙ∝√n','th','教材例题结论：圆筒长度与序号的平方根成正比。'));
});

chapter('2 · 在匀强电场中偏转');
step(13,'如果带电粒子的初速度方向与电场方向垂直，静电力不再只改变速率大小，而会改变运动方向。教材例题装置中，上极板带正电、下极板带负电，电场向下；电子带负电，所受静电力向上。',(S,u)=>{
 cpfWipe(S,u);
 const x0=170,len=330,cy=270,sep=130;
 cpfPlates(x0,cy,len,sep,'两块相同平行金属板。上板带正电、下板带负电，板间电场近似匀强。').forEach((it,i)=>add(S,seg(u,0,.2),'pl4'+i,it));
 for(let i=0;i<5;i++)add(S,seg(u,.08+i*.03,.25+i*.03),'plus4'+i,text(x0+38+i*64,cy-sep/2-20,'+','tm','上极板带正电。'));
 for(let i=0;i<5;i++)add(S,seg(u,.08+i*.03,.25+i*.03),'minus4'+i,text(x0+38+i*64,cy+sep/2+20,'−','tm','下极板带负电。'));
 for(let i=0;i<4;i++)add(S,seg(u,.2+i*.04,.4+i*.04),'e4'+i,cpfArrow(x0+55+i*72,cy-43,x0+55+i*72,cy+43,CPF_BLUE,i===1?'E':'',i===1?'匀强电场由正极板指向负极板，方向向下。':undefined,11,0,2.5));
 const f=seg(u,.38,.88),px=70+200*Math.min(f,.55)/.55,py=cy;
 add(S,seg(u,.28,.48),'v04',cpfArrow(px,py,px+70,py,CPF_PURPLE,'v₀','电子沿平行于板面的方向射入，初速度与电场方向垂直；箭头从电子中心出发。',8,-12));
 add(S,seg(u,.32,.5),'e4p',cpfParticle(px,py,-1,'电子从两板中央附近射入。'));
 add(S,seg(u,.55,.82),'f4',cpfArrow(px,py,px,py-50,CPF_ORANGE,'F','电子带负电，静电力方向与电场方向相反，因此向上；箭头从电子中心出发。',12,-2));
 add(S,seg(u,.78,1),'note4',text(340,500,'v₀ ⟂ E；电场向下，电子受力向上','th','受力方向一确定，轨迹弯向就确定。'));
});
step(13,'这种偏转可以像平抛运动一样分解：平行于板面的方向不受力，做匀速直线运动；垂直于板面的方向受恒定静电力，做初速度为 0 的匀加速直线运动。不同的是，这里的力是静电力而不是重力。',(S,u)=>{
 cpfWipe(S,u);
 const x0=150,len=330,cy=270,sep=130;
 cpfPlates(x0,cy,len,sep).forEach((it,i)=>add(S,seg(u,0,.18),'pl5'+i,it));
 const path=cpfPara(x0,cy,300,-42,40);
 add(S,seg(u,.08,.24),'tr5',cpfLine([path],CPF_GRAY,1.8,x0,cy-42,300,42,'电子在匀强电场中的轨迹是抛物线；此处向上偏转。',true));
 const f=.62,[px,py]=cpfPos(x0,cy,300,-42,f);
 add(S,seg(u,.18,.34),'e5',cpfParticle(px,py,-1,'电子某一时刻的位置。'));
 add(S,seg(u,.3,.5),'vx5',cpfArrow(px,py,px+112,py,CPF_BLUE,'vₓ=v₀','平行板面方向不受力，分速度保持不变。',8,-12));
 add(S,seg(u,.46,.66),'vy5',cpfArrow(px,py,px,py-19.4,CPF_GREEN,'v⊥','垂直板面方向的分速度从 0 开始增大；它与水平速度箭头按此刻轨迹切线的比例绘制。',-34,0));
 add(S,seg(u,.58,.78),'a5',cpfArrow(px-8,py,px-8,py-36,CPF_ORANGE,'a','垂直板面方向加速度恒定。加速度与速度是不同物理量，长度不与速度共用比例；箭杆略向左平移以便看清，方向不变。',12,-2));
 add(S,seg(u,.72,1),'sum5',text(340,486,'平行板面：匀速 · 垂直板面：匀加速','th','类平抛不是“受重力”，而是分解方法相同。'));
});
step(13,'用相等时间间隔看轨迹，水平间距相等，竖直方向连续相等时间内的位移越来越大。这说明水平分运动确实是匀速，竖直分运动确实是从静止开始的匀加速运动。',(S,u)=>{
 cpfWipe(S,u);
 const x0=145,len=360,cy=275,sep=130;
 cpfPlates(x0,cy,len,sep).forEach((it,i)=>add(S,seg(u,0,.16),'pl6'+i,it));
 add(S,seg(u,.08,.22),'tr6',cpfLine([cpfPara(x0,cy,330,-58,46)],CPF_GRAY,1.8,x0,cy-58,330,58,'匀强电场中的抛物线轨迹。',true));
 for(let i=0;i<=5;i++){
  const f=i/5,[px,py]=cpfPos(x0,cy,330,-58,f);
  add(S,seg(u,.15+i*.07,.3+i*.07),'pt6'+i,{type:'cpfParticle',x:px,y:py,q:-1,r:i?6:7,tip:'相等时间间隔的位置点。'});
  if(i)add(S,seg(u,.25+i*.07,.4+i*.07),'tl6'+i,text(px,py-22,i+'T','tiny','相等时间标记。'));
 }
 const xf=i=>x0+330*i/5;
 for(let i=0;i<2;i++)add(S,seg(u,.42+i*.1,.6+i*.1),'hx6'+i,cpfArrow(xf(i+1),338,xf(i+2),338,CPF_BLUE,'','相等时间内水平分位移相等。',0,0,2.4));
 add(S,seg(u,.58,.75),'hxl6',text(310,365,'水平间距相等','tm','因为 x=v₀t。'));
 for(let i=0;i<3;i++){
  const y1=cy-58*(i/5)**2,y2=cy-58*((i+1)/5)**2,xx=548+i*18;
  add(S,seg(u,.55+i*.08,.72+i*.08),'vy6'+i,cpfLine([[[xx,y1],[xx,y2]],[[xx-4,y1],[xx+4,y1]],[[xx-4,y2],[xx+4,y2]]],CPF_GREEN,2.1,xx-4,y2,8,y1-y2,'连续相等时间内的竖直分位移。'));
 }
 add(S,seg(u,.74,.9),'vyl6',text(587,236,'Δy 增大','tm','匀加速运动的特征。'));
 const f=seg(u,.18,.88),[px,py]=cpfPos(x0,cy,330,-58,Math.max(f,.001));
 add(S,seg(u,.18,.32),'mv6',cpfParticle(px,py,-1,'当前位置逐帧由 x 匀速、y 匀加速计算。','',7));
 add(S,seg(u,.85,1),'sum6',text(340,500,'x=v₀t · y=½at²','th','两个分运动共用同一个时间 t。'));
});
step(13,'设极板长为 l、间距为 d、电压为 U，电子入射速度为 v₀。垂直板面方向的加速度大小是 a=eU/(md)，穿过电场的时间是 t=l/v₀，所以偏转位移 y=½at²=eUl²/(2mdv₀²)。',(S,u)=>{
 cpfWipe(S,u);
 const x0=85,len=235,cy=260,sep=112;
 cpfPlates(x0,cy,len,sep).forEach((it,i)=>add(S,seg(u,0,.18),'pl7'+i,it));
 add(S,seg(u,.1,.25),'in7',cpfArrow(12,cy,x0-17,cy,CPF_PURPLE,'v₀','入射速度平行于极板。',7,-12));
 add(S,seg(u,.14,.3),'tr7',cpfLine([cpfPara(x0,cy,len,-30,30)],CPF_GRAY,1.8,x0,cy-30,len,30,'偏转轨迹。',true));
 add(S,seg(u,.22,.4),'l7',cpfLine([[[x0,337],[x0+len,337]],[[x0,331],[x0,343]],[[x0+len,331],[x0+len,343]]],CPF_BLUE,1.8,x0,331,len,12,'极板长度 l。'));
 add(S,seg(u,.28,.44),'l7t',text(x0+len/2,362,'l','tm','极板长度。'));
 add(S,seg(u,.34,.5),'d7',cpfLine([[[76,cy-sep/2],[76,cy+sep/2]],[[70,cy-sep/2],[82,cy-sep/2]],[[70,cy+sep/2],[82,cy+sep/2]]],CPF_GREEN,1.8,70,cy-sep/2,12,sep,'两极板间距 d。'));
 add(S,seg(u,.4,.56),'d7t',text(54,cy,'d','tm','两极板间距。'));
 add(S,seg(u,.3,.48),'e7a',text(465,142,'a = eU/(md)','th','垂直板面方向的加速度大小。'));
 add(S,seg(u,.46,.64),'e7b',text(465,215,'t = l/v₀','th','平行板面方向匀速，用极板长度求穿越时间。'));
 add(S,seg(u,.62,.8),'e7c',text(465,288,'y = ½at²','th','垂直板面方向初速度为 0。'));
 add(S,seg(u,.76,1),'e7d',text(465,382,'y = eUl²/(2mdv₀²)','th','教材例题使用的偏转位移公式；e、m 是电子电荷量大小和质量。'));
 add(S,seg(u,.86,1),'nt7',text(340,500,'l、d 在分子分母中的位置不同，v₀ 是平方','ts','代入前先统一单位为 m、V、m/s。'));
});
step(13,'代入教材例题数值：l=6.0 cm，d=2.0 cm，U=200 V，v₀=3.0×10⁷ m/s，得到 y=0.35 cm。也就是说，电子射出电场时沿垂直于板面方向偏离 0.35 cm。',(S,u)=>{
 cpfWipe(S,u);
 const x0=80,len=270,cy=265,sep=90,yex=15.75;
 cpfPlates(x0,cy,len,sep).forEach((it,i)=>add(S,seg(u,0,.18),'pl8'+i,it));
 add(S,seg(u,.1,.25),'tr8',cpfLine([cpfPara(x0,cy,len,-yex,42)],CPF_ORANGE,3,x0,cy-yex,len,yex,'按 l:d=3:1 与 y=0.35 cm 的比例绘制的轨迹。'));
 const f=seg(u,.2,.76),[px,py]=cpfPos(x0,cy,len,-yex,Math.max(f,.001));
 add(S,seg(u,.18,.3),'e8',cpfParticle(px,py,-1,'电子沿抛物线穿过匀强电场。'));
 add(S,seg(u,.24,.4),'v08',cpfArrow(28,cy,x0-8,cy,CPF_PURPLE,'v₀','v₀=3.0×10⁷ m/s。',6,-12));
 const xe=x0+len,ye=cy-yex;
 add(S,seg(u,.48,.68),'meas8',cpfLine([[[xe+18,cy],[xe+18,ye]],[[xe+12,cy],[xe+24,cy]],[[xe+12,ye],[xe+24,ye]]],CPF_GREEN,2,xe+12,ye,12,cy-ye,'射出时的垂直偏移 y。'));
 add(S,seg(u,.54,.72),'meas8t',text(xe+41,(cy+ye)/2,'y','tm','偏移方向向上；y 表示偏移距离的大小。'));
 add(S,seg(u,.4,.58),'num8a',text(535,118,'y = eUl²/(2mdv₀²)','th','教材例题公式。'));
 add(S,seg(u,.56,.74),'num8b',text(535,184,'l=6.0 cm · d=2.0 cm','tm','先换算成 0.060 m、0.020 m。'));
 add(S,seg(u,.68,.86),'num8c',text(535,250,'U=200 V','tm','极板间电压。'));
 add(S,seg(u,.74,.9),'num8e',text(535,316,'v₀=3.0×10⁷ m/s','tm','e 与 m 取电子的电荷量大小和质量。'));
 add(S,seg(u,.84,1),'num8d',text(535,382,'y = 0.35 cm','th','与教材例题结果一致。'));
 add(S,seg(u,.88,1),'nt8',text(340,500,'0.35 cm 是位移大小，不是偏转角','ts','下一步由速度方向求偏转角。'));
});
step(13,'离开电场时，平行于板面的分速度仍是 v₀；垂直于板面的分速度为 v⊥=at=eUl/(mdv₀)。偏转角 θ 是出射速度方向与原入射方向的夹角，因此 tanθ=v⊥/v₀=eUl/(mdv₀²)，代入数值得 θ=6.7°。',(S,u)=>{
 cpfWipe(S,u);
 const x0=70,len=230,cy=285,yex=13.5,xe=x0+len,ye=cy-yex,tailSlope=2*yex/len,vlen=170,vperp=vlen*tailSlope;
 cpfPlates(x0,cy,len,100).forEach((it,i)=>add(S,seg(u,0,.18),'pl9'+i,it));
 const inside=cpfPara(x0,cy,len,-yex,38),after=[];for(let i=1;i<=24;i++)after.push([xe+110*i/24,ye-tailSlope*110*i/24]);
 add(S,seg(u,.08,.24),'tr9a',cpfLine([inside],CPF_ORANGE,2.8,x0,cy-yex,len,yex,'极板内轨迹是抛物线。'));
 add(S,seg(u,.2,.38),'tr9b',cpfLine([[ [xe,ye], ...after]],CPF_ORANGE,2.8,xe,ye-13,110,13,'离开电场后不再受静电力，沿直线运动。'));
 add(S,seg(u,.28,.43),'e9',cpfParticle(xe,ye,-1,'电子刚射出电场的位置。'));
 add(S,seg(u,.4,.56),'vx9',cpfArrow(xe,ye,xe+vlen,ye,CPF_BLUE,'v₀','平行板面的分速度仍为 v₀。',-25,22));
 add(S,seg(u,.52,.68),'vy9',cpfArrow(xe,ye,xe,ye-vperp,CPF_GREEN,'v⊥','垂直分速度；箭头长度与水平箭头严格按 0.117 的比例绘制。',-34,-2));
 add(S,seg(u,.62,.78),'vv9',cpfArrow(xe,ye,xe+vlen,ye-vperp,CPF_PURPLE,'v','出射速度是两个分速度的矢量和。',12,7));
 const arc=[];for(let i=0;i<=12;i++){const a=-6.7*Math.PI/180*i/12;arc.push([xe+58*Math.cos(a),ye+58*Math.sin(a)])}
 add(S,seg(u,.7,.84),'arc9',cpfLine([arc],CPF_AMBER,2.2,xe,ye-7,58,7,'θ 是出射速度与水平入射方向的夹角。'));
 add(S,seg(u,.74,.86),'th9c',cpfLine([[[xe+58,ye-5],[xe+67,ye+15]]],CPF_GRAY,1.2,xe+58,ye-5,9,20,'θ 标注的引线，指向水平方向与出射速度之间的夹角。'));
 add(S,seg(u,.76,.88),'th9',text(xe+76,ye+20,'θ','tm','θ 标在水平方向和出射速度之间；引线指向这个很小的夹角。'));
 add(S,seg(u,.48,.66),'eq9a',text(535,128,'v⊥=at=eUl/(mdv₀)','th','垂直分速度公式。'));
 add(S,seg(u,.64,.82),'eq9b',text(535,205,'tanθ=v⊥/v₀=eUl/(mdv₀²)','th','用速度分量求偏转角。'));
 add(S,seg(u,.82,1),'eq9c',text(535,302,'θ = 6.7°','th','与教材例题结果一致。'));
 add(S,seg(u,.86,1),'nt9',text(340,500,'出电场后：不受静电力，速度不变，轨迹是直线','ts','这是理想化条件：极板外电场忽略。'));
});
step(13,'同一电场中，正负电荷受力方向相反：若上极板为正、下极板为负，电场向下，负电荷向上偏，正电荷向下偏。无论向哪边偏，离开电场后都沿此时的速度方向做匀速直线运动。',(S,u)=>{
 cpfWipe(S,u);
 const x0=135,len=290,cy=270;
 cpfPlates(x0,cy,len,120).forEach((it,i)=>add(S,seg(u,0,.18),'pl10'+i,it));
 for(let i=0;i<3;i++)add(S,seg(u,.12+i*.04,.3+i*.04),'e10'+i,cpfArrow(205+i*95,cy-40,205+i*95,cy+40,CPF_BLUE,i===1?'E':'',i===1?'固定电场方向向下。':undefined,10,0,2.4));
 const up=cpfPara(x0,cy,len,-34,40),down=cpfPara(x0,cy,len,34,40);
 const xe=x0+len;
 const tailSlope=2*34/len;
 const upTail=up.concat([[xe+70,cy-34-tailSlope*70],[xe+140,cy-34-tailSlope*140]]);
 const downTail=down.concat([[xe+70,cy+34+tailSlope*70],[xe+140,cy+34+tailSlope*140]]);
 add(S,seg(u,.16,.34),'neg10',cpfLine([upTail],CPF_BLUE,2.7,x0,cy-50,len+140,50,'负电荷在向下电场中受力向上；离开电场后沿直线。'));
 add(S,seg(u,.3,.48),'pos10',cpfLine([downTail],CPF_RED,2.7,x0,cy,len+140,50,'正电荷在向下电场中受力向下；离开电场后沿直线。'));
 const f=seg(u,.38,.83),travel=len+140,xx=x0+travel*f;
 const insideX=Math.min(xx,xe),local=(insideX-x0)/len;
 let ny,pyv;
 if(xx<=xe){ny=cy-34*local*local;pyv=cy+34*local*local}else{const dx=xx-xe;ny=cy-34-tailSlope*dx;pyv=cy+34+tailSlope*dx}
 add(S,seg(u,.34,.48),'n10',cpfParticle(xx,ny,-1,'负电荷向上偏。','',7));
 add(S,seg(u,.34,.48),'p10',cpfParticle(xx,pyv,1,'正电荷向下偏。','',7));
 if(xx<=x0+len*.68){
  add(S,seg(u,.5,.66),'fn10',cpfArrow(xx,ny,xx,ny-30,CPF_ORANGE,'F₋','负电荷受力与 E 反向；箭头从负电荷中心出发。',12,0));
  add(S,seg(u,.58,.74),'fp10',cpfArrow(xx,pyv,xx,pyv+30,CPF_ORANGE,'F₊','正电荷受力与 E 同向；箭头从正电荷中心出发。',12,0));
 }
 add(S,seg(u,.78,1),'nt10',text(340,500,'比较的是偏转方向；两条曲线幅度只作方向示意','th','不同粒子的 q/m 不同，偏转大小不能只由符号判断。'));
});

chapter('3 · 示波管与回顾');
step(13,'示波器的核心部件是示波管，管内抽成真空，主要由电子枪、偏转电极和荧光屏组成。若两对偏转电极都不加电压，电子束从电子枪射出后沿直线运动，打在荧光屏中心形成亮斑。',(S,u)=>{
 cpfWipe(S,u);
 add(S,seg(u,0,.18),'tube11',{type:'box',x:42,y:150,w:596,h:220,c:'frame',tip:'示波管内部抽成真空。'});
 add(S,seg(u,.08,.24),'gun11',{type:'box',x:70,y:225,w:82,h:70,c:'gray',l1:'电子枪',tip:'电子枪产生高速飞行的一束电子。'});
 add(S,seg(u,.15,.3),'gunout11',cpfLine([[[152,260],[186,260]]],CPF_PURPLE,3,152,260,34,1,'电子束出口。'));
 add(S,seg(u,.18,.34),'yp11a',cpfLine([[[215,205],[315,205]]],CPF_RED,6,215,205,100,1,'YY′ 偏转电极中的一块；用于竖直方向偏转。'));
 add(S,seg(u,.18,.34),'yp11b',cpfLine([[[215,315],[315,315]]],'#2563eb',6,215,315,100,1,'YY′ 偏转电极中的另一块。'));
 add(S,seg(u,.22,.38),'ylab11',text(265,184,'YY′ 偏转电极','ts','通常接待测信号电压。'));
 add(S,seg(u,.28,.44),'xp11a',{type:'cpfPoly',points:[[352,218],[404,206],[404,294],[352,306]],fill:CPF_RED,color:CPF_RED,x:352,y:206,w:52,h:100,tip:'XX′ 偏转电极中的一块，用透视画法表示；两块板在垂直于纸面的方向相对。'});
 add(S,seg(u,.28,.44),'xp11b',{type:'cpfPoly',points:[[374,226],[426,214],[426,302],[374,314]],fill:'#2563eb',color:'#2563eb',x:374,y:214,w:52,h:100,tip:'XX′ 偏转电极中的另一块，用透视画法表示；它与前一块在垂直于纸面的方向相对。'});
 add(S,seg(u,.32,.46),'xlab11',text(398,335,'XX′ 偏转电极（透视）','ts','通常接仪器自身产生的扫描电压；两块板在垂直于纸面的方向相对。'));
 add(S,seg(u,.36,.5),'scr11',cpfLine([[[580,178],[580,342]]],CPF_GREEN,7,580,178,1,164,'荧光屏。电子打在这里会形成亮斑。'));
 add(S,seg(u,.4,.55),'slab11',text(580,158,'荧光屏','ts','从管外向屏面看，可看到亮斑位置。'));
 add(S,seg(u,.48,.62),'front11',{type:'cpfCircle',x:600,y:430,r:34,color:CPF_GREEN,width:2.2,tip:'荧光屏正面示意：从右向左看。'});
 add(S,seg(u,.52,.66),'front11a',cpfLine([[[570,430],[630,430]],[[600,400],[600,460]]],CPF_GRAY,1.4,570,400,60,60,'荧光屏正面的水平与竖直方向。',true));
 add(S,seg(u,.54,.68),'front11s',{type:'cpfCircle',x:600,y:430,r:4,fill:CPF_GREEN,color:CPF_GREEN,width:1,tip:'无偏转电压时，亮斑在荧光屏中心。'});
 add(S,seg(u,.56,.7),'front11t',text(600,381,'荧光屏正面','ts','教材图乙的观察方向：从右向左看。'));
 add(S,seg(u,.58,.72),'front11x',text(642,430,'X','tiny','水平偏转方向的一端。'));
 add(S,seg(u,.58,.72),'front11xp',text(558,430,'X′','tiny','水平偏转方向的另一端。'));
 add(S,seg(u,.58,.72),'front11y',text(600,394,'Y','tiny','竖直偏转方向的一端。'));
 add(S,seg(u,.58,.72),'front11yp',text(600,468,'Y′','tiny','竖直偏转方向的另一端。'));
 const f=seg(u,.5,.9),bx=155+425*f;
 add(S,seg(u,.48,.62),'beam11',cpfLine([[[155,260],[580,260]]],CPF_PURPLE,2.5,155,260,425,1,'两对电极都不加电压时，电子束沿直线传播。',true));
 add(S,seg(u,.48,.62),'e11',cpfParticle(bx,260,-1,'电子束中的一个电子；束流方向向右。','',6));
 if(bx>=578)add(S,1,'spot11',{type:'dot',x:580,y:260,fill:CPF_GREEN,tip:'不加偏转电压时，亮斑在荧光屏中心。'});
 add(S,seg(u,.72,.9),'cen11',text(626,238,'中心亮斑','ts','无偏转电压时的落点。'));
 add(S,seg(u,.82,1),'nt11',text(340,500,'电子枪 → 偏转电极 → 荧光屏','th','前面例题的偏转过程正是示波管工作的核心原理。'));
});
step(14,'示波管中，YY′ 电极接待测信号电压，控制亮斑竖直偏转；XX′ 电极通常接锯齿形扫描电压，使亮斑随时间匀速水平扫过。若信号电压是周期性的，且扫描电压与信号电压周期相同，就能在荧光屏上得到一个周期内稳定的图像。',(S,u)=>{
 cpfWipe(S,u);
 add(S,seg(u,0,.2),'scanbox',{type:'box',x:55,y:90,w:230,h:145,c:'frame',tip:'XX′ 上的扫描电压。'});
 add(S,seg(u,.08,.25),'scanlab',text(170,116,'XX′：锯齿形扫描电压','th','电压随时间线性增大，再迅速回到起点。'));
 const saw=[[85,190],[167,145],[167,190],[249,145],[249,190]];
 add(S,seg(u,.16,.36),'saw12',cpfLine([saw],CPF_BLUE,2.7,85,145,164,45,'锯齿形扫描电压示意。'));
 add(S,seg(u,.28,.42),'sxlab',text(170,218,'时间 t','ts','一个周期让亮斑从左扫到右。'));
 add(S,seg(u,.18,.34),'sigbox',{type:'box',x:55,y:265,w:230,h:145,c:'frame',tip:'YY′ 上的待测信号电压。'});
 add(S,seg(u,.26,.42),'siglab',text(170,291,'YY′：待测信号电压','th','它控制竖直方向的偏转。'));
 const sin=[];for(let i=0;i<=80;i++){const xx=85+164*i/80;sin.push([xx,342-27*Math.sin(i/80*2*Math.PI)])}
 add(S,seg(u,.34,.52),'sin12',cpfLine([sin],CPF_GREEN,2.7,85,315,164,54,'周期性待测信号示意。'));
 add(S,seg(u,.44,.58),'sylab',text(170,394,'时间 t','ts','与扫描电压同周期时可形成稳定图像。'));
 add(S,seg(u,.35,.5),'scrbox',{type:'box',x:355,y:95,w:270,h:315,c:'frame',tip:'荧光屏正面示意。'});
 add(S,seg(u,.42,.56),'scrlab',text(490,124,'荧光屏上的稳定图像','th','横轴来自扫描，纵轴来自信号。'));
 const wave=[];for(let i=0;i<=90;i++){const xx=390+200*i/90;wave.push([xx,260-65*Math.sin(i/90*2*Math.PI)])}
 add(S,seg(u,.52,.74),'wave12',cpfLine([wave],CPF_GREEN,3.3,390,195,200,130,'一个周期内信号随时间变化的稳定图像。'));
 add(S,seg(u,.56,.72),'ax12',cpfLine([[[390,260],[590,260]],[[490,170],[490,350]]],CPF_GRAY,1.5,390,170,200,180,'荧光屏上的水平和竖直参照方向。',true));
 const f=seg(u,.58,.9),wi=Math.min(90,Math.floor(f*90));
 add(S,seg(u,.55,.7),'spot12',{type:'dot',x:wave[wi][0],y:wave[wi][1],fill:CPF_AMBER,tip:'亮斑同时受 XX′ 与 YY′ 偏转电压控制。'});
 add(S,seg(u,.74,.88),'sum12a',text(340,452,'加速：qU=½mv² · 偏转：x 匀速、y 匀加速','th','本节计算的两条主线。'));
 add(S,seg(u,.84,1),'sum12b',text(340,500,'y=eUl²/(2mdv₀²) · tanθ=eUl/(mdv₀²)','th','到下面实验台调节电压和速度，亲手复现教材例题。'));
});
