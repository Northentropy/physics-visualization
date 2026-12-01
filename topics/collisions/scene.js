/* 弹性碰撞和非弹性碰撞 · 分步导览。画面状态随时间逐帧重建。 */
registerType('coLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('coArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labX??(it.x2+(it.lx??10)),it.labY??(it.y2+(it.ly??-10)),it.label,it.lc||'tm'):''}</g>`});
registerType('coCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`});
registerType('coBall',(it,T,o,tp)=>{
 const inner=it.inner?T(it.x,it.y,it.inner,it.innerClass||'th'):'';
 const cap=it.cap?T(it.capX??it.x,it.capY??(it.y+it.r+18),it.cap,it.capC||'ts'):'';
 const qlab=it.q?T(it.qx??it.x,it.qy??(it.y-it.r-15),it.q,'tm'):'';
 const core=it.core?`<circle cx="${it.x}" cy="${it.y}" r="${it.core}" fill="var(--surface)" opacity=".32"/>`:'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.4"/>${core}${inner}${qlab}${cap}</g>`},{centered:true});
registerType('coCart',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="8" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x-it.w*.28}" cy="${it.y+it.h/2+7}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x+it.w*.28}" cy="${it.y+it.h/2+7}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>${T(it.x,it.y,it.label,'tm')}${it.cap?T(it.capX??it.x,it.capY??(it.y-it.h/2-16),it.cap,'ts'):''}</g>`},{centered:true});
registerType('coBar',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h||18,frac=Math.max(0,Math.min(1,it.frac));
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${x}" y="${y}" width="${w*frac}" height="${h}" rx="7" fill="${it.color}"/>${T(x-10,y+h/2,it.label,'ts','end')}${T(x+w+10,y+h/2,it.value,'tm','start')}</g>`});
const CO_RED='#dc2626',CO_BLUE='#0284c7',CO_GREEN='#059669',CO_ORANGE='#ea580c',CO_PURPLE='#7c3aed',CO_GRAY='#64748b',CO_AMBER='#d97706',CO_CYAN='#0891b2';
const coClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const coWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const coText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const coLine=(lines,color=CO_GRAY,width=2.4,tip='',dash=false)=>({type:'coLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const coArrow=(x1,y1,x2,y2,color,label='',tip='',lx=10,ly=-10,width=3.4,dash=false)=>({type:'coArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const coCard=(x,y,w,h,rows,tip='')=>({type:'coCard',x,y,w,h,rows,tip});
const coBall=(x,y,r,fill,inner,cap,tip='',q='',capX,capY,qx,qy,innerClass='th')=>({type:'coBall',x,y,r,fill,inner,cap,tip,q,capX,capY,qx,qy,innerClass});
const coCart=(x,y,w,h,fill,label,cap='',tip='')=>({type:'coCart',x,y,w,h,fill,label,cap,tip});
const coBar=(x,y,w,frac,color,label,value,tip='')=>({type:'coBar',x,y,w,frac,color,label,value,tip});
const coRail=y=>coLine([[[70,y],[610,y]]],CO_GRAY,4,'水平轨道或光滑水平面的理想化示意。');
const coAxis=(x1,x2,y,label='向右为正')=>[coArrow(x1,y,x2,y,CO_GRAY,'x','坐标轴。水平一维问题统一取向右为正。',5,12,2.3),coText((x1+x2)/2,y+23,label,'ts','先选定正方向，速度和动量才能用正负号做代数运算。')];
const coRadius=m=>29;
const coCore=m=>8+7*Math.cbrt(Math.max(.1,Math.min(2,m))/2);
const coFinals=(m1,m2,v1,v2,e)=>{
 const M=m1+m2;
 return[(m1*v1+m2*v2-m2*e*(v1-v2))/M,(m1*v1+m2*v2+m1*e*(v1-v2))/M];
};
const coSpan=(x1,x2,min=42,max=638)=>{
 const lo=Math.min(x1,x2),hi=Math.max(x1,x2);let sh=0;
 if(hi>max)sh=max-hi;if(lo+sh<min)sh=min-lo;
 return[x1+sh,x2+sh];
};
function coImpact(S,u,prefix,cfg){
 const y=cfg.y??265,xc=cfg.xc??340,pre=cfg.pre??.48,post=cfg.post??.42;
 const r1=cfg.r1??coRadius(cfg.m1),r2=cfg.r2??coRadius(cfg.m2),gap=r1+r2;
 const x1c=xc-gap/2,x2c=xc+gap/2,v1=cfg.v1,v2=cfg.v2??0,e=cfg.e??1;
 const can=v1>v2+1e-9,[v1f,v2f]=can?coFinals(cfg.m1,cfg.m2,v1,v2,e):[null,null];
 let scale=cfg.scale??110;
 const fit=(c,r,v,dur)=>{
  if(Math.abs(v)<1e-9)return;
  const room=v>0?(624-r-c):(c-56-r);
  scale=Math.min(scale,room/(Math.abs(v)*dur));
 };
 if(can){
  for(const[c,r,v]of[[x1c,r1,v1],[x2c,r2,v2],[x1c,r1,v1f],[x2c,r2,v2f]]){
   fit(c,r,v,pre);fit(c,r,-v,pre);fit(c,r,v,post);fit(c,r,-v,post);
  }
 }else scale=Math.min(scale,70);
 let x1,x2,phase='before',dt=0;
 if(!can){
  const tt=(u%1)*1.2;
  x1=220+v1*scale*tt;x2=460+v2*scale*tt;phase='none';
 }else if(u<pre){
  x1=x1c-v1*scale*(pre-u);x2=x2c-v2*scale*(pre-u);
 }else{
  phase='after';dt=Math.min(u-pre,post);
  x1=x1c+v1f*scale*dt;x2=x2c+v2f*scale*dt;
 }
 const op=seg(u,.05,.14);
 add(S,op,prefix+'b1',Object.assign(coBall(x1,y,r1,cfg.c1||CO_BLUE,cfg.n1||'1','',cfg.tip1||'物体 1。',cfg.q1||'m₁',x1,y+r1+17,x1,y-r1-15,cfg.innerClass||'th'),{core:coCore(cfg.m1)}));
 add(S,op,prefix+'b2',Object.assign(coBall(x2,y,r2,cfg.c2||CO_RED,cfg.n2||'2','',cfg.tip2||'物体 2。',cfg.q2||'m₂',x2,y+r2+17,x2,y-r2-15,cfg.innerClass||'th'),{core:coCore(cfg.m2)}));
 const cv1=phase==='after'?v1f:v1,cv2=phase==='after'?v2f:v2;
 const vmax=Math.max(.001,Math.abs(v1),Math.abs(v2),v1f==null?0:Math.abs(v1f),v2f==null?0:Math.abs(v2f));
 if(cfg.arrows!==false){
  if(Math.abs(cv1)>1e-9){
   const vl=Math.abs(cv1)/vmax*(cfg.arrowMax||66),[a,b]=coSpan(x1,x1+Math.sign(cv1)*vl);
   add(S,seg(u,.14,.24),prefix+'v1',coArrow(a,y-r1-34,b,y-r1-34,CO_ORANGE,phase==='after'?'v₁′':'v₁','速度箭头方向与正负号一致；箭长按本次演示中的速度大小成比例。',Math.sign(cv1)>=0?-8:8,-11));
  }else add(S,seg(u,.14,.24),prefix+'z1',coText(x1,y-r1-36,phase==='after'?'v₁′=0':'v₁=0','tiny','物体 1 当前静止。'));
  if(Math.abs(cv2)>1e-9){
   const vl=Math.abs(cv2)/vmax*(cfg.arrowMax||66),[a,b]=coSpan(x2,x2+Math.sign(cv2)*vl),lift2=cfg.arrow2Lift??64;
   add(S,seg(u,.16,.26),prefix+'v2',coArrow(a,y-r2-lift2,b,y-r2-lift2,CO_ORANGE,phase==='after'?'v₂′':'v₂','速度箭头方向与正负号一致；箭长按本次演示中的速度大小成比例。',Math.sign(cv2)>=0?-8:8,-11));
  }else add(S,seg(u,.16,.26),prefix+'z2',coText(x2,y-r2-(cfg.arrow2Lift??64)-2,phase==='after'?'v₂′=0':'v₂=0','tiny','物体 2 当前静止。'));
 }
 if(can&&Math.abs(u-pre)<.035)add(S,seg(u,.2,.3),prefix+'touch',coBall(xc,y,7,CO_AMBER,'','','两球边缘刚好接触，没有重叠。'));
 return{x1,x2,x1c,x2c,r1,r2,phase,v1f,v2f,scale,can,dt};
}
function coEnergyPair(S,u,prefix,x,y,e0,e1,maxE,unit=''){
 const w=180;
 add(S,seg(u,.08,.2),prefix+'eb0',coBar(x,y,w,maxE?e0/maxE:0,CO_GREEN,'碰前 Ek',unit||'','碰前总动能条。长度在同一幅图内按动能大小成比例。'));
 add(S,seg(u,.18,.32),prefix+'eb1',coBar(x,y+30,w,maxE?e1/maxE:0,e1<e0-1e-9?CO_ORANGE:CO_GREEN,'碰后 Ek′',unit||'','碰后总动能条。橙色表示动能减少。'));
}

chapter('1 · 碰撞中的动能变化');
step(13,'碰撞中系统的动量常常守恒，但动能不一定。陨石撞地球、球拍击打网球、车辆相撞，都会伴随形变、发热或发声。本节就从“碰撞前后总动能怎样变”给碰撞分类。',(S,u)=>{
 coWipe(S,u);
 coAxis(105,575,58).forEach((it,i)=>add(S,seg(u,.06,.16),'ax1'+i,it));
 coImpact(S,u,'i1',{y:260,m1:1,m2:1,v1:.9,v2:0,e:.55,q1:'m₁',q2:'m₂',tip1:'运动物体。',tip2:'静止物体。',arrow2Lift:48});
 add(S,seg(u,.16,.3),'pcon1',coCard(168,128,230,64,['动量','碰撞前后通常守恒','条件是外力冲量可忽略'],'上一节已经研究过碰撞中的动量。'));
 add(S,seg(u,.42,.58),'kq1',coCard(512,128,230,64,['动能','碰撞前后一定不变吗？','这是本节的问题'],'动能是标量，和速度方向无关。'));
 add(S,seg(u,.68,.88),'forms1',coCard(340,438,540,74,['碰撞常伴随：形变、发热、发声','这些能量从何而来？','比较 Ek 与 Ek′ 才能回答'],'机械能可转化为内能、声能等其他形式。'));
});

step(13,'研究方法是先测质量和碰撞前后的速度，再分别算总动能。气垫导轨可减小摩擦；在小车上安装弹性碰撞架，能减少碰撞时的形变和能量损失。',(S,u)=>{
 coWipe(S,u);
 const pass=E(seg(u,.22,.72)),x=190+180*pass;
 add(S,seg(u,.04,.16),'rail2',coRail(283));
 add(S,seg(u,.1,.2),'cart21',coCart(x,248,78,44,CO_BLUE,'m₁','运动小车','安装弹性碰撞架的小车。'));
 add(S,seg(u,.1,.2),'cart22',coCart(475,248,78,44,CO_RED,'m₂','静止小车','被碰小车。'));
 add(S,seg(u,.2,.34),'gate21',coLine([[[260,205],[260,292]]],CO_CYAN,3,'计时装置测碰前速度。'));
 add(S,seg(u,.28,.42),'gate22',coLine([[[470,205],[470,292]]],CO_CYAN,3,'计时装置测碰后速度。'));
 add(S,seg(u,.24,.38),'spring2',coLine([[[x+39,248],[x+44,238],[x+50,258],[x+56,238],[x+62,258],[x+66,248]]],CO_AMBER,3,'弹性碰撞架的简化示意：装在运动小车前端，减少永久形变。'));
 add(S,seg(u,.46,.62),'measure2',coCard(340,390,540,70,['测量：m₁、m₂、v₁、v₂、v₁′、v₂′','计算：Ek=½m₁v₁²+½m₂v₂²','比较：Ek′ 与 Ek 谁大谁小'],'动能是标量，速度平方后方向不再影响大小。'));
 add(S,seg(u,.76,1),'improve2',coText(340,492,'减少永久形变、振动和摩擦，就能减少动能损失','th','教材实验用弹性碰撞架作改进。'));
});

step(13,'如果系统碰撞前后动能不变，叫作弹性碰撞；如果碰撞后动能减少，叫作非弹性碰撞。钢球、玻璃球的动能损失很小，可近似看作弹性碰撞；橡皮泥球发生明显永久形变，是典型的非弹性碰撞。',(S,u)=>{
 coWipe(S,u);
 const pulse=.5+.5*Math.sin(Math.min(1,seg(u,.34,.58))*Math.PI);
 add(S,seg(u,.06,.18),'steel3a',coBall(205,210,28,CO_BLUE,'钢','','钢球碰撞：形变很小且能恢复。'));
 add(S,seg(u,.06,.18),'steel3b',coBall(261,210,28,CO_BLUE,'钢','','钢球碰撞近似弹性；两球边缘刚好接触。'));
 add(S,seg(u,.12,.26),'clay3a',coBall(420,210,28,CO_RED,'泥','','橡皮泥球。'));
 add(S,seg(u,.12,.26),'clay3b',coBall(476,210,28,CO_RED,'泥','','橡皮泥球碰撞后容易粘连或永久变形；两球边缘刚好接触。'));
 add(S,seg(u,.28,.44),'flash3',coLine([[[233,178],[233,242]],[[448,178],[448,242]]],CO_AMBER,2.2+2*pulse,'碰撞接触瞬间的简化标记，闪烁只表示强调，不表示持续发光。'));
 add(S,seg(u,.34,.5),'steelnote3',coText(233,274,'形变小且能恢复','ts','钢球、玻璃球的碰撞常可近似为弹性碰撞。'));
 add(S,seg(u,.4,.56),'claynote3',coText(448,274,'永久形变明显','ts','橡皮泥球的动能损失通常较大。'));
 add(S,seg(u,.48,.64),'defe3',coCard(180,350,270,78,['弹性碰撞','Ek′ = Ek','系统总动能不变','钢球、玻璃球可近似'], '教材给出的分类定义。'));
 add(S,seg(u,.58,.76),'defi3',coCard(500,350,270,78,['非弹性碰撞','Ek′ < Ek','动能减少','橡皮泥球是典型例子'], '减少的动能转化为其他形式的能量。'));
 add(S,seg(u,.78,1),'energy3',coText(340,492,'分类依据是“总动能是否减少”，不是看物体有没有分开','th','有些非弹性碰撞后物体仍会分开。'));
});

step(13,'教材例题：两个质量都是 m 的物体，一个静止、一个以速度 v 撞来，碰后粘在一起。由动量守恒得 v′=v/2；碰后总动能 Ek′=Ek/2。碰后粘在一起的一类叫完全非弹性碰撞，在相同初态和动量守恒约束下末动能最小。',(S,u)=>{
 coWipe(S,u);
 const st=coImpact(S,u,'i4',{y:252,m1:1,m2:1,v1:.9,v2:0,e:0,q1:'m',q2:'m',n1:'m',n2:'m',tip1:'运动物体，质量 m。',tip2:'静止物体，质量 m。',arrowMax:62});
 add(S,seg(u,.06,.14),'rail4',coRail(281));
 add(S,seg(u,.16,.28),'vd4',coCard(165,107,240,56,['碰前','一个速度为 v','另一个静止'],'教材图 1.5-2 的初始条件。'));
 add(S,seg(u,.3,.46),'mom4',coCard(340,383,520,58,['动量守恒：2mv′ = mv','共同速度：v′ = v/2'],'粘连后两个物体以同一速度运动。'));
 add(S,seg(u,.52,.7),'kin4',coCard(340,456,540,58,['Ek = ½mv²','Ek′ = ½(2m)(v/2)² = ½Ek'],'总动能只剩碰前的一半。'));
 coEnergyPair(S,u,'en4',477,102,1,.5,1,'');
 if(u>.68)add(S,seg(u,.72,.84),'loss4',coText(520,165,'损失 50%','th','这部分动能转化为内能等其他形式。'));
});

chapter('2 · 对心碰撞与公式推导');
step(13,'碰撞前球的速度与两球心连线在同一直线上，碰撞后速度仍沿这条直线，这种碰撞叫正碰，也叫对心碰撞或一维碰撞。若速度不在两球心连线上，就是非对心碰撞，末速度会有横向分量，不能直接套用本节的一维碰撞公式。',(S,u)=>{
 coWipe(S,u);
 add(S,seg(u,.04,.16),'div5',coLine([[[340,72],[340,390]]],CO_GRAY,2,'左右两种碰撞对照。'));
 add(S,seg(u,.08,.2),'head5',coText(170,92,'对心碰撞（正碰）','th','速度沿两球心连线。'));
 add(S,seg(u,.08,.2),'head5b',coText(510,92,'非对心碰撞','th','速度不沿两球心连线。'));
 add(S,seg(u,.14,.26),'c5a1',coBall(140,220,27,CO_BLUE,'1','','入射球。'));
 add(S,seg(u,.14,.26),'c5a2',coBall(194,220,27,CO_RED,'2','','被碰球；两球心连线水平。'));
 add(S,seg(u,.22,.34),'cl5a',coLine([[[140,220],[194,220]]],CO_CYAN,2.2,'两球心连线。',true));
 add(S,seg(u,.3,.44),'cv5a',coArrow(82,220,108,220,CO_ORANGE,'v','速度沿球心连线。',-8,-14));
 add(S,seg(u,.48,.62),'out5a1',coArrow(132,258,92,258,CO_GREEN,'v₁′','对心碰撞后仍沿同一直线。',8,14));
 add(S,seg(u,.5,.64),'out5a2',coArrow(202,258,252,258,CO_GREEN,'v₂′','对心碰撞后仍沿同一直线。',-8,14));
 add(S,seg(u,.14,.26),'c5b1',coBall(450,246,24,CO_BLUE,'1','','入射球偏心撞来。'));
 add(S,seg(u,.14,.26),'c5b2',coBall(495.8,221.6,28,CO_RED,'2','','被碰球；两球心连线斜向，两球边缘刚好接触。'));
 add(S,seg(u,.22,.34),'cl5b',coLine([[[450,246],[495.8,221.6]]],CO_CYAN,2.2,'两球心连线不是水平线。',true));
 add(S,seg(u,.3,.44),'cv5b',coArrow(382,246,421,246,CO_ORANGE,'v','入射速度水平。',-6,15));
 add(S,seg(u,.5,.64),'out5b1',coArrow(464,272,487,314,CO_GREEN,'v₁′','光滑球碰撞时，球 1 保留沿接触切线方向的分量；其横向动量与球 2 的横向动量方向相反。',8,12));
 add(S,seg(u,.5,.64),'out5b2',coArrow(526,206,581,177,CO_GREEN,'v₂′','球 2 所受冲量沿两球心连线，因此 v₂′ 向右上；其横向分量与 v₁′ 的横向分量相反，横向动量可以相互抵消。',-8,-10));
 add(S,seg(u,.72,.92),'warn5',coCard(340,438,570,70,['本节公式适用：正碰 / 对心碰撞 / 一维碰撞','非对心碰撞要按 x、y 两个方向分别写动量守恒','不能把一维碰撞末速度公式直接套用'],'二维碰撞属于定性提醒，教材本节主要分析一维情形。'));
});

step(13,'为使问题简单，设物体 m₁ 以速度 v₁ 与原来静止的物体 m₂ 发生弹性正碰，碰后速度分别为 v₁′ 和 v₂′。统一取向右为正，若解出的速度为负，就表示实际方向向左。',(S,u)=>{
 coWipe(S,u);
 coAxis(105,575,114).forEach((it,i)=>add(S,seg(u,.06,.16),'ax6'+i,it));
 add(S,seg(u,.06,.16),'rail6',coRail(312));
 const ap=E(seg(u,.14,.42)),x1=170+100*ap;
 add(S,seg(u,.1,.2),'b61',coBall(x1,283,29,CO_BLUE,'1','','运动物体。','m₁',x1,312,x1,239));
 add(S,seg(u,.1,.2),'b62',coBall(452,283,29,CO_RED,'2','','静止物体。','m₂',452,312,452,239));
 add(S,seg(u,.22,.34),'v16',coArrow(x1-35,223,x1+55,223,CO_ORANGE,'v₁','碰前 m₁ 向右运动。',-8,-13));
 add(S,seg(u,.24,.36),'v26',coText(452,223,'v₂ = 0','tm','碰前 m₂ 静止。'));
 add(S,seg(u,.44,.58),'unk6',coCard(340,390,540,66,['碰后未知量：v₁′、v₂′','已知量：m₁、m₂、v₁；v₂=0','都是相对于地面的速度'],'教材图 1.5-4 的简化情境。'));
 add(S,seg(u,.72,1),'sign6',coText(340,492,'正方向先选定：v′>0 向右，v′<0 向左','th','正负号约定与同章前面一致。'));
});

step(13,'弹性正碰同时满足两条守恒：动量守恒给出 m₁v₁′+m₂v₂′=m₁v₁；没有动能损失给出 ½m₁v₁′²+½m₂v₂′²=½m₁v₁²。两个未知量需要两个独立方程。',(S,u)=>{
 coWipe(S,u);
 add(S,seg(u,.06,.18),'eqm7',coCard(340,112,560,66,['方程（1）动量守恒','m₁v₁′ + m₂v₂′ = m₁v₁','矢量式的一维代数形式'],'因为 v₂=0，右边只有 m₁v₁。'));
 add(S,seg(u,.24,.38),'eqe7',coCard(340,222,560,76,['方程（2）动能守恒','½m₁v₁′² + ½m₂v₂′² = ½m₁v₁²','弹性碰撞没有动能损失'],'动能是标量，速度只以平方出现。'));
 add(S,seg(u,.44,.6),'two7',coCard(180,350,280,74,['两个未知量','v₁′ 和 v₂′','只靠动量方程解不出'],'一个方程不能确定两个未知数。'));
 add(S,seg(u,.52,.68),'twoe7',coCard(500,350,280,74,['两个独立条件','动量守恒 + 动能守恒','联立才可求唯一运动解'],'还要排除“没有发生碰撞”的平凡解。'));
 add(S,seg(u,.74,1),'next7',coText(340,492,'下一步：把两个方程整理后相除，得到 v₂′ = v₁ + v₁′','th','这是教材公式推导的关键代数变形。'));
});

step(13,'把两式移项：m₁(v₁−v₁′)=m₂v₂′，m₁(v₁²−v₁′²)=m₂v₂′²。第二式除以第一式得 v₁+v₁′=v₂′；代回动量式，解得 v₁′=(m₁−m₂)v₁/(m₁+m₂)，v₂′=2m₁v₁/(m₁+m₂)。',(S,u)=>{
 coWipe(S,u);
 add(S,seg(u,.04,.16),'mv7',coCard(180,96,280,58,['动量式移项','m₁(v₁ − v₁′) = m₂v₂′'],'由方程（1）整理。'));
 add(S,seg(u,.14,.26),'en7',coCard(500,96,280,58,['能量式移项','m₁(v₁² − v₁′²) = m₂v₂′²','由方程（2）整理。']));
 add(S,seg(u,.3,.44),'fac7',coCard(340,190,500,58,['平方差：v₁² − v₁′² = (v₁−v₁′)(v₁+v₁′)','两式相除得：v₂′ = v₁ + v₁′'],'相除时排除 v₁′=v₁ 的无碰撞平凡解。'));
 add(S,seg(u,.48,.62),'sub7',coCard(340,274,520,58,['代回：m₁v₁ = m₁v₁′ + m₂(v₁+v₁′)','(m₁+m₂)v₁′ = (m₁−m₂)v₁'],'把 v₂′ 消去。'));
 add(S,seg(u,.66,.84),'res71',coCard(180,398,280,72,['物体 1 末速度','v₁′ = (m₁−m₂)/(m₁+m₂) · v₁','教材公式（3）'],'正负由 m₁−m₂ 决定。'));
 add(S,seg(u,.72,.9),'res72',coCard(500,398,280,72,['物体 2 末速度','v₂′ = 2m₁/(m₁+m₂) · v₁','教材公式（4）'],'v₁>0 时 v₂′ 总为正。'));
 add(S,seg(u,.9,1),'cond7',coCard(340,486,620,58,['适用条件：弹性、正碰、m₂ 碰前静止、外力冲量可忽略','更一般地，动碰动时 v₁′=[(m₁−m₂)v₁+2m₂v₂]/(m₁+m₂)','v₂′=[2m₁v₁+(m₂−m₁)v₂]/(m₁+m₂)'],'一般动碰动公式仍只适用于弹性正碰；本页推导取其 v₂=0 的特例。'));
});

chapter('3 · 三种质量比的检验');
step(13,'若 m₁=m₂，公式给出 v₁′=0、v₂′=v₁：第一个物体停下，原来静止的物体以第一个物体原来的速度运动。就像两球“交换速度”；教材指出，第 3 节“问题”中冰壶的碰撞就属于这类情况。',(S,u)=>{
 coWipe(S,u);
 coAxis(105,575,58).forEach((it,i)=>add(S,seg(u,.06,.16),'ax9'+i,it));
 add(S,seg(u,.06,.14),'rail9',coRail(312));
 coImpact(S,u,'i9',{y:283,m1:1,m2:1,v1:.9,v2:0,e:1,q1:'m',q2:'m',n1:'1',n2:'2',tip1:'入射物体。',tip2:'原来静止的物体。'});
 add(S,seg(u,.18,.3),'eq91',coCard(160,122,225,56,['m₁ = m₂','v₁′ = 0','入射物体停下'],'由公式（3）得到。'));
 add(S,seg(u,.3,.44),'eq92',coCard(515,122,230,56,['m₁ = m₂','v₂′ = v₁','被碰物体接走速度'],'由公式（4）得到。'));
 add(S,seg(u,.66,.86),'swap9',coCard(340,444,520,62,['等质量弹性正碰：交换速度','不是“速度凭空复制”，而是两条守恒共同决定','冰壶正碰可近似看到这种现象'],'动能和动量同时守恒。'));
});

step(13,'若 m₁≫m₂，公式中 m₁−m₂≈m₁、m₁+m₂≈m₁，于是 v₁′≈v₁、v₂′≈2v₁：重物几乎照原速前进，轻的静止物体被撞出去的速度约是入射速度的两倍。',(S,u)=>{
 coWipe(S,u);
 coAxis(105,575,58).forEach((it,i)=>add(S,seg(u,.06,.16),'ax10'+i,it));
 add(S,seg(u,.06,.14),'rail10',coRail(318));
 coImpact(S,u,'i10',{y:289,m1:8,m2:.45,v1:.82,v2:0,e:1,q1:'M 很大',q2:'m 很小',n1:'M',n2:'m',tip1:'质量很大的入射物体。',tip2:'质量很小、原来静止的物体。',arrowMax:76});
 add(S,seg(u,.16,.3),'big10',coCard(170,120,235,64,['m₁ ≫ m₂','v₁′ ≈ v₁','重物几乎不减速'],'教材对公式（3）的近似分析。'));
 add(S,seg(u,.3,.46),'small10',coCard(515,120,240,64,['m₁ ≫ m₂','v₂′ ≈ 2v₁','轻物以约两倍速度飞出'],'教材对公式（4）的近似分析。'));
 add(S,seg(u,.66,.86),'why10',coCard(340,448,540,62,['为什么能超过 v₁？','轻物获得的最高速度受两条守恒共同限制','“约 2v₁”并不违背动能守恒'],'大质量物体仍保留大部分动能。'));
});

step(13,'若 m₁≪m₂，则 v₁′≈−v₁、v₂′≈0：轻物几乎以原速率弹回，重物几乎仍静止。用乒乓球撞击静止保龄球，就能看到乒乓球被弹回、保龄球几乎不动的现象。',(S,u)=>{
 coWipe(S,u);
 coAxis(105,575,58).forEach((it,i)=>add(S,seg(u,.06,.16),'ax11'+i,it));
 add(S,seg(u,.06,.14),'rail11',coRail(318));
 coImpact(S,u,'i11',{y:289,m1:.35,m2:8,v1:.9,v2:0,e:1,q1:'乒乓球 m',q2:'保龄球 M',n1:'乒',n2:'保',tip1:'质量很小的入射物体。',tip2:'质量很大的静止物体。',arrowMax:78});
 add(S,seg(u,.16,.3),'light11',coCard(170,120,235,64,['m₁ ≪ m₂','v₁′ ≈ −v₁','轻物原速率弹回'],'负号表示方向向左。'));
 add(S,seg(u,.3,.46),'heavy11',coCard(515,120,240,64,['m₁ ≪ m₂','v₂′ ≈ 0','重物几乎仍静止'],'近似为 0，不是严格等于 0。'));
 add(S,seg(u,.66,.86),'note11',coCard(340,448,540,62,['动量仍守恒：重物获得很小但不为 0 的动量','动能几乎仍由轻物携带','极限说法用于理解趋势'],'乒乓球与保龄球只是近似实例。'));
});

step(13,'用教材练习第 2 题检验：速度 10 m/s 的塑料球与静止钢球正碰，钢球质量是塑料球的 4 倍，碰撞是弹性的。代入公式得塑料球 v₁′=−6 m/s，钢球 v₂′=+4 m/s。',(S,u)=>{
 coWipe(S,u);
 coAxis(105,575,58).forEach((it,i)=>add(S,seg(u,.06,.16),'ax12'+i,it));
 add(S,seg(u,.06,.14),'rail12',coRail(318));
 coImpact(S,u,'i12',{y:289,m1:1,m2:4,v1:.9,v2:0,e:1,q1:'塑料球 m',q2:'钢球 4m',n1:'塑',n2:'钢',tip1:'塑料球，质量 m。',tip2:'钢球，质量 4m，碰前静止。',arrowMax:74});
 add(S,seg(u,.14,.28),'given12',coCard(340,122,530,58,['教材练习数值','v₁=+10 m/s，v₂=0，m₂=4m₁','取向右为正'],'题目说碰撞是弹性的，可用本节公式。'));
 add(S,seg(u,.5,.66),'calc121',coCard(195,420,285,70,['塑料球','v₁′=(m−4m)/(m+4m)×10','v₁′=−6 m/s'],'负号表示塑料球向左弹回。'));
 add(S,seg(u,.58,.76),'calc122',coCard(495,420,285,70,['钢球','v₂′=2m/(m+4m)×10','v₂′=+4 m/s'],'正号表示钢球向右运动。'));
 add(S,seg(u,.8,1),'check12',coText(340,500,'核对：动量 10m = −6m + 4×4m；动能 50m = 18m + 32m','ts','单位未写时按质量 m、速度 m/s 的对应单位核算。'));
});

chapter('4 · 能量损失与总结');
step(13,'总结：碰撞中动量守恒有条件，动能是否守恒是分类依据。弹性碰撞 Ek′=Ek；非弹性碰撞 Ek′<Ek；碰后粘在一起的完全非弹性碰撞，在相同初态和动量守恒约束下末动能最小、动能损失最大，但若总动量不为 0，仍可能保留共同运动的动能。',(S,u)=>{
 coWipe(S,u);
 add(S,seg(u,.04,.18),'sum131',coCard(180,106,280,78,['弹性碰撞','Ek′ = Ek','分离速度最大','钢球、玻璃球可近似'],'动能守恒是理想极限。'));
 add(S,seg(u,.16,.3),'sum132',coCard(500,106,280,78,['非弹性碰撞','Ek′ < Ek','一部分动能转化','物体可能分开也可能粘连'],'“非弹性”是一大类。'));
 add(S,seg(u,.3,.44),'sum133',coCard(340,228,500,74,['完全非弹性碰撞','碰后粘在一起，具有共同速度','在相同初态下末动能最小、损失最大','总动量不为 0 时不会全部损失'],'粘在一起只是末态特征，损失最大要带上相同初态和动量守恒约束。'));
 add(S,seg(u,.48,.62),'sum134',coCard(190,356,285,78,['弹性正碰公式','v₁′=(m₁−m₂)v₁/(m₁+m₂)','v₂′=2m₁v₁/(m₁+m₂)'],'条件：正碰、m₂ 碰前静止。'));
 add(S,seg(u,.58,.74),'sum135',coCard(500,356,280,78,['三个特例','等质量：交换速度','m₁≫m₂：v₂′≈2v₁','m₁≪m₂：v₁′≈−v₁'],'用极限检验公式。'));
 add(S,seg(u,.76,1),'go13',coCard(340,482,540,58,['实验台任务','调质量比、初速度和碰撞类型','读末速度、动能损失比例与极限趋势'],'用边做边问任务卡逐项验证。'));
});
