/* 简谐运动的回复力和能量 · 分步导览。振子位置、回复力箭头与能量柱条由同一相位逐帧计算。 */
registerType('seLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('seText',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x,it.y,it.s,it.c,it.a||'middle')}</g>`);
registerType('seCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),gap=it.gap||24,first=it.y-(rows.length-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`});
registerType('seArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-10*ux,by=it.y2-10*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labX??(it.x2+(it.lx??12)),it.labY??(it.y2+(it.ly??0)),it.label,it.lc||'tm'):''}</g>`});
registerType('seBall',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.3"/>${it.inner?T(it.x,it.y,it.inner,'tm'):''}${it.label?T(it.labX??it.x,it.labY??(it.y+it.r+17),it.label,it.lc||'ts'):''}</g>`,{centered:true});
registerType('seSpringH',(it,T,o,tp)=>{
 const n=6,lead=12,pts=[[it.x1,it.y],[it.x1+lead,it.y]],len=Math.max(18,it.x2-it.x1-2*lead);
 for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x1+lead+len*q,it.y+Math.sin(q*n*Math.PI*2)*(it.h||12)])}
 pts.push([it.x2-lead,it.y],[it.x2,it.y]);
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color||'#64748b'}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('seEBars',(it,T,o,tp)=>{
 const x=it.x,base=it.y,w=it.w||34,gap=it.gap||24,scale=it.scale,maxJ=it.maxJ,h=maxJ*scale;
 const ekH=it.ek*scale,epH=it.ep*scale,total=it.ek+it.ep,totalH=total*scale,x2=x+w+gap;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-12}" y="${base-h-18}" width="${2*w+gap+24}" height="${h+52}" rx="10" fill="var(--surface1)" opacity=".34"/>`;
 for(const f of [0,.25,.5,.75,1]){
  const yy=base-h*f;
  s+=`<line x1="${x-8}" y1="${yy}" x2="${x+2*w+gap+8}" y2="${yy}" stroke="var(--border-strong)" stroke-width="${f===0?2:1}"${f===0?'':' stroke-dasharray="3 5"'} opacity="${f===0?1:.55}"/>`;
  if(f>0)s+=T(x-16,yy,xf(maxJ*f),'tiny','end');
 }
 s+=`<rect x="${x}" y="${base-ekH}" width="${w}" height="${ekH}" rx="4" fill="#059669"/>`;
 s+=`<rect x="${x2}" y="${base-epH}" width="${w}" height="${epH}" rx="4" fill="#7c3aed"/>`;
 s+=`<line x1="${x-6}" y1="${base-totalH}" x2="${x+2*w+gap+6}" y2="${base-totalH}" stroke="#d97706" stroke-width="3.2" stroke-linecap="round"/>`;
 s+=`<line x1="${x-6}" y1="${base-totalH-5}" x2="${x-6}" y2="${base-totalH+5}" stroke="#d97706" stroke-width="2"/><line x1="${x+2*w+gap+6}" y1="${base-totalH-5}" x2="${x+2*w+gap+6}" y2="${base-totalH+5}" stroke="#d97706" stroke-width="2"/>`;
 s+=T(x+w/2,base+18,'动能','ts');
 s+=T(x2+w/2,base+18,'势能','ts');
 s+=T(x+w/2,base-Math.max(ekH/2,10),it.ekL||xf(it.ek)+' J','tiny');
 s+=T(x2+w/2,base-Math.max(epH/2,10),it.epL||xf(it.ep)+' J','tiny');
 s+=T(x+w+gap/2,base-totalH-12,'总机械能 '+(it.totalL||xf(total)+' J'),'ts');
 if(it.title)s+=T(x+w+gap/2,base-h-30,it.title,'tm');
 s+=`</g>`;
 return s;
});
registerType('seCompareBars',(it,T,o,tp)=>{
 const x=it.x,base=it.y,w=34,scale=it.scale,maxJ=it.maxJ,h=maxJ*scale,x1=x+38,x2=x+126;
 const h1=it.e1*scale,h2=it.e2*scale;
 let s=`<g${o}${tp}><rect x="${x-18}" y="${base-h-25}" width="205" height="${h+76}" rx="10" fill="var(--surface1)" opacity=".34"/>`;
 for(const f of [0,.25,.5,.75,1]){
  const yy=base-h*f;
  s+=`<line x1="${x}" y1="${yy}" x2="${x+172}" y2="${yy}" stroke="var(--border-strong)" stroke-width="${f===0?2:1}"${f===0?'':' stroke-dasharray="3 5"'} opacity="${f===0?1:.55}"/>`;
  if(f>0)s+=T(x-6,yy,xf(maxJ*f),'tiny','end');
 }
 s+=`<rect x="${x1}" y="${base-h1}" width="${w}" height="${h1}" rx="4" fill="#7c3aed"/>`;
 s+=`<rect x="${x2}" y="${base-h2}" width="${w}" height="${h2}" rx="4" fill="#7c3aed"/>`;
 s+=`<line x1="${x1-5}" y1="${base-h1}" x2="${x1+w+5}" y2="${base-h1}" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>`;
 s+=`<line x1="${x2-5}" y1="${base-h2}" x2="${x2+w+5}" y2="${base-h2}" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>`;
 s+=T(x1+w/2,base-h1-13,it.e1L,'tiny');
 s+=T(x2+w/2,base-h2-13,it.e2L,'tiny');
 s+=T(x1+w/2,base+17,it.l1,'ts');
 s+=T(x2+w/2,base+17,it.l2,'ts');
 s+=T(x+86,base+38,it.note,'tm');
 s+=`</g>`;
 return s;
});
registerType('seTable',(it,T,o,tp)=>{
 const cols=it.rows[0].length,x=it.x,y=it.y,cw=it.cw,rh=it.rh,W=cw*cols,H=rh*it.rows.length;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(let c=1;c<cols;c++)s+=`<line x1="${x+c*cw}" y1="${y}" x2="${x+c*cw}" y2="${y+H}" stroke="var(--border-strong)" stroke-width="1"/>`;
 for(let r=1;r<it.rows.length;r++)s+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+W}" y2="${y+r*rh}" stroke="var(--border-strong)" stroke-width="1"/>`;
 if(it.hlCol!=null)s+=`<rect x="${x+it.hlCol*cw+2}" y="${y+2}" width="${cw-4}" height="${H-4}" rx="7" fill="none" stroke="#d97706" stroke-width="2.4"/>`;
 it.rows.forEach((row,r)=>row.forEach((cell,c)=>{
  const cx=x+c*cw+cw/2,cy=y+r*rh+rh/2,cls=r===0||c===0?'ts':'tm';
  s+=T(cx,cy,cell,cls);
 }));
 s+=`</g>`;
 return s;
});
const SE_BLUE='#0284c7',SE_ORANGE='#ea580c',SE_GREEN='#059669',SE_PURPLE='#7c3aed',SE_RED='#dc2626',SE_GRAY='#64748b',SE_AMBER='#d97706',SE_CYAN='#0891b2';
const seWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.2),id));
const seText=(x,y,s,c='ts',tip='',a='middle')=>({type:'seText',x,y,s,c,a,tip});
const seLine=(lines,color=SE_GRAY,width=2.4,tip='',dash=false)=>({type:'seLines',lines,color,width,tip,dash});
const seArrowObj=(x1,y1,x2,y2,color,label='',tip='',lx=12,ly=0,width=3,labX,labY)=>({type:'seArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,labX,labY});
const seCard=(x,y,w,h,rows,tip='')=>({type:'seCard',x,y,w,h,rows,tip});
const seBall=(x,y,r,fill,label='',tip='',inner='',labX,labY)=>({type:'seBall',x,y,r,fill,label,tip,inner,labX,labY});
function seAddOsc(S,op,p,cx,y,x,tip='水平弹簧振子。',xend=438,r=18,showO=true){
 add(S,op,p+'rod',seLine([[[68,y],[xend,y]]],SE_GRAY,3,'光滑的杆只起导向作用，理想模型忽略摩擦。'));
 add(S,op,p+'wall',seLine([[[76,y-54],[76,y+54]],[[68,y-45],[76,y-35]],[[68,y-20],[76,y-10]],[[68,y+5],[76,y+15]],[[68,y+30],[76,y+40]]],SE_GRAY,3,'弹簧左端固定。'));
 add(S,op,p+'spr',{type:'seSpringH',x1:76,y,x2:x-r,h:12,tip:'轻质弹簧一端固定，另一端始终接在小球上。'});
 add(S,op,p+'ball',seBall(x,y,r,SE_AMBER,'',tip));
 add(S,op,p+'eq',seLine([[[cx,y-62],[cx,y+57]]],SE_BLUE,1.8,'蓝色虚线穿过平衡位置 O。',true));
 if(showO)add(S,op,p+'o',seText(cx,y+49,'O','tm','平衡位置。'));
}
function sePositiveX(S,op,id,x,y,tip='规定向右为位移 x 的正方向。'){
 add(S,op,id,seArrowObj(x,y,x+54,y,SE_BLUE,'+x',tip,10,-4,2.4));
}
function seForceArrow(x,y,xn,maxLen=82,tip='回复力箭头从小球上出发，方向始终指向平衡位置。'){
 const len=maxLen*Math.abs(xn);
 if(len<1.5)return null;
 const dir=xn>0?-1:1;
 return seArrowObj(x,y-18,x+dir*len,y-18,SE_RED,'F',tip,dir>0?12:-30,-4,3.4);
}
function seVelArrow(x,y,vn,maxLen=76,tip='绿色箭头表示速度方向，长度表示同一画面中的速度大小比例。'){
 const len=maxLen*Math.abs(vn);
 if(len<1.5)return null;
 const dir=vn>0?1:-1;
 return seArrowObj(x,y+18,x+dir*len,y+18,SE_GREEN,'v',tip,dir>0?12:-28,2,3);
}
function seAddForceVel(S,op,p,x,y,xn,vn,showF=true,showV=true){
 if(showF){const f=seForceArrow(x,y,xn);if(f)add(S,op,p+'force',f);else add(S,op,p+'force0',seText(x,y-42,'F = 0','tm','经过平衡位置时回复力为零。'))}
 if(showV){const v=seVelArrow(x,y,vn);if(v)add(S,op,p+'vel',v);else add(S,op,p+'vel0',seText(x,y+48,'v = 0','tm','到达最大位移处时瞬时速度为零。'))}
}
function seDim(x1,x2,y,color,label,tip=''){
 return [seLine([[[x1,y],[x2,y]],[[x1,y-5],[x1,y+5]],[[x2,y-5],[x2,y+5]]],color,2.2,tip),seText((x1+x2)/2,y+17,label,'tm',tip)];
}
function seState(q){const th=2*Math.PI*q;return{xn:Math.cos(th),vn:-Math.sin(th)}}
function seEnergy(xn,A=.1,k=100,m=.25){
 const E=.5*k*A*A,ep=E*xn*xn,ek=E-ep,v2=(k/m)*(A*A)*(1-xn*xn),v=Math.sqrt(Math.max(0,v2));
 return{E,ep,ek,v};
}

chapter('1 · 回复力');
step(13,'把弹簧振子的小球拉离平衡位置后释放，它会在平衡位置附近往复运动。是哪种力让速度逐渐减小到 0，又使小球反向回到平衡位置？这种迫使物体回到平衡位置的力，叫作回复力。',(S,u)=>{
 seWipe(S,u);
 const cx=285,y=190,A=98,q=seg(u,.08,.9),st=seState(q),x=cx+A*st.xn;
 seAddOsc(S,seg(u,.03,.12),'h1',cx,y,x,'正在做简谐运动的小球。');
 sePositiveX(S,seg(u,.12,.2),'px1',390,112);
 seAddForceVel(S,seg(u,.16,.28),'v1',x,y,st.xn,st.vn,true,true);
 [[cx-A,'转向点'],[cx,'速度最大'],[cx+A,'转向点']].forEach((r,i)=>add(S,seg(u,.28+i*.05,.42+i*.05),'mark1'+i,seText(r[0],286,r[1],'tiny',i===1?'经过平衡位置时速度最大。':'在两侧转向点瞬时速度为零。')));
 add(S,seg(u,.48,.64),'q1',seCard(340,382,570,78,['是什么力让小球一次次回到 O？','它的大小和方向有什么规律？'],'本节第一个核心问题。'));
 add(S,seg(u,.68,.92),'def1',seCard(340,493,590,76,['回复力：迫使物体回到平衡位置的力','它是按作用效果命名的力'],'教材定义。回复力不是新性质力。'));
});

step(13,'先规定平衡位置和正方向。水平弹簧振子在 O 点时弹簧没有形变，小球所受合力为 0。以 O 为原点、向右为正，小球在右侧时位移 x 为正，在左侧时 x 为负。',(S,u)=>{
 seWipe(S,u);
 const cx=285,y=190,x=cx;
 seAddOsc(S,seg(u,.03,.13),'h2',cx,y,x,'小球静止在平衡位置时合力为零。');
 sePositiveX(S,seg(u,.13,.24),'px2',390,112);
 add(S,seg(u,.18,.32),'zero2',seText(cx,y-80,'合力为 0','th','水平弹簧振子的平衡位置对应弹簧未形变。'));
 add(S,seg(u,.28,.42),'springnote2',seText(175,112,'弹簧未形变','ts','水平弹簧振子在 O 点时弹力为零。'));
 add(S,seg(u,.36,.52),'axis2',seArrowObj(105,318,465,318,SE_BLUE,'', '位移坐标轴：O 为原点，向右为正。',0,0,2.6));
 add(S,seg(u,.42,.54),'axiso2',seText(cx,342,'0','tm','平衡位置是位移零点。'));
 add(S,seg(u,.44,.58),'axisr2',seText(cx+96,342,'x > 0','tm','O 右侧位移为正。'));
 add(S,seg(u,.44,.58),'axisl2',seText(cx-96,342,'x < 0','tm','O 左侧位移为负。'));
 add(S,seg(u,.62,.84),'key2',seCard(340,454,580,78,['研究回复力前，先统一“位置语言”','x 是相对平衡位置 O 的位移，正负只表示在 O 的哪一侧','本页统一取向右为正'],'位移正负不等于运动方向。'));
});

step(13,'在 O 点右侧任选一点 P。无论小球此刻正向右远离 O，还是正向左靠近 O，它相对 O 的位移都是 x，弹簧都被拉长，弹力都向左指向 O。回复力大小为 F=kx，方向指向平衡位置。',(S,u)=>{
 seWipe(S,u);
 const cx=285,y=178,A=100,frac=.66,x=cx+A*frac;
 seAddOsc(S,seg(u,.03,.12),'h3',cx,y,x,'小球在 O 右侧的 P 点。');
 sePositiveX(S,seg(u,.1,.18),'px3',398,100);
 add(S,seg(u,.12,.22),'p3',seText(x,y-48,'P','tm','P 是 O 右侧任选的一点，不一定是最大位移处。'));
 seDim(cx,x,y+66,SE_BLUE,'x > 0','位移从 O 指向小球当前位置。').forEach((it,i)=>add(S,seg(u,.2,.32),'dim3'+i,it));
 const fl=54;
 add(S,seg(u,.3,.45),'f3',seArrowObj(x,y-18,x-fl,y-18,SE_RED,'F','小球在右侧时，弹簧弹力向左，指向平衡位置。',-28,-4,3.5));
 add(S,seg(u,.4,.52),'mag3',seText(x-55,y-78,'大小 F = kx','tm','弹力大小与形变量、也与相对 O 的位移大小成正比。'));
 add(S,seg(u,.5,.68),'vboth3',seCard(535,260,220,86,['此刻可以向右远离 O','也可以向左靠近 O','但 F 都向左指向 O'],'回复力方向不由此刻的运动方向决定，而由它把物体推向哪里决定。'));
 add(S,seg(u,.74,.94),'key3',seCard(340,480,590,74,['在右侧：位移向右，回复力向左','方向不看此刻怎样运动，只看它把物体推向哪里','F 始终指向平衡位置 O'],'运动方向和回复力方向是两个不同问题。'));
});

step(13,'在 O 点左侧任选一点 Q，弹簧被压缩，弹力向右，仍然指向 O。若 Q 与刚才的 P 到 O 距离相同，回复力大小仍为 F=kx，只是方向相反。把两侧合起来，就能写成 F=−kx。',(S,u)=>{
 seWipe(S,u);
 const cx=285,y=178,A=100,frac=.66,x=cx-A*frac;
 seAddOsc(S,seg(u,.03,.12),'h4',cx,y,x,'小球在 O 左侧的 Q 点。');
 sePositiveX(S,seg(u,.1,.18),'px4',398,100);
 add(S,seg(u,.12,.22),'q4',seText(x,y-48,'Q','tm','Q 是 O 左侧任选的一点。'));
 seDim(x,cx,y+66,SE_BLUE,'|x|','位移大小是 Q 到 O 的距离；因为向右为正，此时 x<0。').forEach((it,i)=>add(S,seg(u,.2,.32),'dim4'+i,it));
 add(S,seg(u,.3,.45),'f4',seArrowObj(x,y-18,x+54,y-18,SE_RED,'F','小球在左侧时，弹簧弹力向右，指向平衡位置。',12,-4,3.5));
 add(S,seg(u,.44,.58),'same4',seCard(340,318,560,58,['P、Q 到 O 距离相同 → 回复力大小相同','方向都指向 O，所以方向相反'],'大小只看 |x|，方向由相对 O 的哪一侧决定。'));
 add(S,seg(u,.62,.84),'form4',seCard(340,427,560,82,['x > 0 时 F 向左；x < 0 时 F 向右','统一写作  F = −kx','“−”号表示 F 与 x 方向相反'],'这里的 x 和 F 都是沿同一正方向取的代数值。'));
 add(S,seg(u,.86,1),'key4',seText(340,522,'回复力方向始终指向平衡位置，大小与位移大小成正比','th','这是本节必须守住的核心判断。'));
});

step(13,'把 F 随 x 的变化画成图像，是一条过原点的直线：x 为正时 F 为负，x 为负时 F 为正，斜率为 −k。图像上的负号不是“力很小”，而是表示回复力与位移方向相反。',(S,u)=>{
 seWipe(S,u);
 const cx=230,y=140,A=92,q=seg(u,.08,.82),st=seState(q),x=cx+A*st.xn;
 seAddOsc(S,seg(u,.03,.12),'h5',cx,y,x,'左侧振子与右侧图像同步。',350,16);
 sePositiveX(S,seg(u,.1,.17),'px5',330,76);
 const f=seForceArrow(x,y,st.xn,66,'回复力与图中所示 F 的符号一致。');
 if(f)add(S,seg(u,.2,.3),'f5',f);
 const gx=505,gy=338,sx=95,sf=82;
 add(S,seg(u,.12,.22),'gax5',seLine([[[gx-112,gy],[gx+112,gy]],[[gx+112,gy],[gx+104,gy-5]],[[gx+112,gy],[gx+104,gy+5]],[[gx,gy+100],[gx,gy-100]],[[gx,gy-100],[gx-5,gy-92]],[[gx,gy-100],[gx+5,gy-92]]],SE_GRAY,2,'F-x 图像坐标轴。'));
 add(S,seg(u,.18,.26),'glabx5',seText(gx+104,gy+24,'x','tm','横轴：相对平衡位置的位移。'));
 add(S,seg(u,.18,.26),'glabf5',seText(gx-18,gy-92,'F','tm','纵轴：回复力。向上为正方向。'));
 add(S,seg(u,.24,.34),'gline5',seLine([[[gx-sx,gy-sf],[gx+sx,gy+sf]]],SE_RED,3.4,'F=-kx 的图像是一条过原点、斜率为负的直线。'));
 const px=gx+st.xn*sx,py=gy+st.xn*sf;
 add(S,seg(u,.34,.44),'gp5',seBall(px,py,6,SE_RED,'','当前位置对应的图像点。'));
 add(S,seg(u,.4,.5),'gpj5',seLine([[[px,py],[px,gy]],[[px,py],[gx,py]]],SE_GRAY,1.5,'虚线投影帮助读出 x 与 F 的符号。',true));
 add(S,seg(u,.54,.72),'form5',seCard(340,462,560,70,['F = −kx','斜率 = −k','负号：F 与 x 反向'],'图像过原点，因为平衡位置回复力为零。'));
 add(S,seg(u,.76,1),'key5',seText(340,526,'x 越大，回复力大小越大；越过 O 后，方向立即反过来','th','方向始终指向 O。'));
});

step(13,'理论上可以证明：如果物体在运动方向上所受的力与它偏离平衡位置的位移大小成正比，并且总是指向平衡位置，也就是具有 F=−kx 的形式，物体就做简谐运动。回复力是按效果命名的力：在弹簧振子中由弹簧弹力提供，在其他装置中也可能由重力分力、浮力与重力的合力等提供。',(S,u)=>{
 seWipe(S,u);
 add(S,seg(u,.04,.16),'eq6',seCard(340,88,430,68,['动力学判据','F = −kx'],'判断一个振动是不是简谐运动的关键依据。'));
 const a1=seArrowObj(340,124,180,182,SE_RED,'', '判据的第一部分。',0,0,3);
 const a2=seArrowObj(340,124,500,182,SE_RED,'', '判据的第二部分。',0,0,3);
 add(S,seg(u,.16,.28),'arr61',a1);add(S,seg(u,.16,.28),'arr62',a2);
 add(S,seg(u,.22,.36),'c61',seCard(150,228,230,86,['大小条件','|F| 与 |x| 成正比','比例系数写成 k'],'不是所有“来回动”都自动是简谐运动。'));
 add(S,seg(u,.3,.44),'c62',seCard(530,228,230,86,['方向条件','总是指向平衡位置','与位移 x 反向'],'两个条件缺一不可。'));
 add(S,seg(u,.46,.62),'c63',seCard(340,348,570,78,['满足 F=−kx','物体的运动就是简谐运动','这是从受力特点判断运动性质'],'教材原文表述。'));
 add(S,seg(u,.64,.9),'effect6',seCard(340,478,600,92,['回复力是按效果命名的力，不是新性质力','弹簧振子：由弹簧弹力提供','其他振动：要具体分析是哪个力或哪个力的分力在起“拉回”作用'],'分析受力时不能把回复力和提供它的力重复计算。'));
});

chapter('2 · 能量转化与守恒');
step(13,'振子运动时，速度不断变化，动能不断变化；弹簧形变量不断变化，弹性势能也不断变化。观察右侧两根柱条：离开平衡位置时势能增大、动能减小；靠近平衡位置时势能减小、动能增大；橙色总能量线保持不动。',(S,u)=>{
 seWipe(S,u);
 const cx=270,y=185,A=100,q=seg(u,.04,.96),st=seState(q),x=cx+A*st.xn,en=seEnergy(st.xn);
 seAddOsc(S,seg(u,.02,.1),'h7',cx,y,x,'振子位置与右侧能量柱条由同一相位计算。',438,17);
 sePositiveX(S,seg(u,.08,.14),'px7',390,104);
 seAddForceVel(S,seg(u,.12,.2),'v7',x,y,st.xn,st.vn,true,true);
 add(S,seg(u,.08,.18),'bars7',{type:'seEBars',x:492,y:350,w:34,gap:26,scale:320,maxJ:.55,ek:en.ek,ep:en.ep,tip:'绿色动能柱与紫色势能柱的高度按 Ek、Ep 的真实数值比例绘制。示例 E=0.500 J。'});
 add(S,seg(u,.18,.3),'legend7',seText(558,386,'Ek + Ep = E','tm','理想弹簧振子机械能守恒。'));
 add(S,seg(u,.34,.48),'end7',seCard(162,344,210,70,['最大位移处','v=0，Ek=0','形变量最大，Ep 最大'],'端点能量状态。'));
 add(S,seg(u,.46,.6),'mid7',seCard(162,444,210,70,['平衡位置','Ep=0','速度最大，Ek 最大'],'经过 O 时能量状态。'));
 add(S,seg(u,.68,.92),'key7',seCard(340,515,590,54,['动能和弹性势能此消彼长','理想模型中二者之和保持不变'],'柱条高度与振子位置严格同步。'));
});

step(13,'教材“做一做”把 P、Q 设为最大位移处，要求填出各位置的能量。位移大小、速度大小、动能和弹性势能都在变，但机械能不变：它只是在动能和弹性势能两种形式之间转化。',(S,u)=>{
 seWipe(S,u);
 const rows=[
  ['位置','Q','Q→O','O','O→P','P'],
  ['位移大小','最大','减小','0','增大','最大'],
  ['速度大小','0','增大','最大','减小','0'],
  ['动能','0','增大','最大','减小','0'],
  ['弹性势能','最大','减小','0','增大','最大'],
  ['机械能','不变','不变','不变','不变','不变']
 ];
 const col=Math.min(4,Math.floor(seg(u,.12,.82)*5));
 add(S,seg(u,.04,.14),'tbl8',{type:'seTable',x:40,y:82,cw:100,rh:54,rows,hlCol:col+1,tip:'教材“做一做”表格。P、Q 按题设为最大位移处。'});
 add(S,seg(u,.16,.26),'pq8',seText(340,430,'Q 和 P 是两侧最大位移处；O 是平衡位置','ts','表格只问大小变化和能量形式，不问方向。'));
 const cx=285,y=500,A=88,q=seg(u,.12,.82),x=cx-A*Math.cos(Math.PI*q);
 seAddOsc(S,seg(u,.18,.28),'mini8',cx,y,x,'下方振子按表格五列的顺序扫过 Q→O→P。',400,13,false);
 add(S,seg(u,.56,.86),'key8',seCard(530,490,240,62,['不变的是机械能','变化的是它采用哪种形式','Ek ↔ Ep'],'机械能守恒不是说动能或势能各自不变。'));
});

step(13,'定量看：以平衡位置为势能零点，Ep=½kx²，Ek=½mv²，总机械能 E=Ek+Ep=½kA²。取 k=100 N/m、m=0.25 kg、A=0.10 m，则 E=0.500 J；当 x=0.060 m 时，Ep=0.180 J、Ek=0.320 J、v=1.60 m/s。',(S,u)=>{
 seWipe(S,u);
 const cx=260,y=168,Apx=100,frac=.6,x=cx+Apx*frac,en=seEnergy(frac);
 seAddOsc(S,seg(u,.03,.12),'h9',cx,y,x,'定量示例：x=0.060 m，即 0.6A。',425,17);
 sePositiveX(S,seg(u,.1,.16),'px9',374,92);
 seDim(cx,x,y+66,SE_BLUE,'x = 0.060 m','例中 x=0.6A。').forEach((it,i)=>add(S,seg(u,.16,.26),'dim9'+i,it));
 const ff=seForceArrow(x,y,frac,72,'F=kx=100×0.060=6.0 N，方向向左。');
 if(ff)add(S,seg(u,.24,.34),'f9',ff);
 add(S,seg(u,.26,.38),'bars9',{type:'seEBars',x:490,y:333,w:34,gap:26,scale:320,maxJ:.55,ek:.32,ep:.18,ekL:'0.320 J',epL:'0.180 J',totalL:'0.500 J',tip:'柱高按同一能量比例尺绘制：0.180 J + 0.320 J = 0.500 J。'});
 add(S,seg(u,.38,.56),'form91',seCard(170,365,270,74,['E = ½kA²','= ½×100×(0.10)²','= 0.500 J'],'总机械能由振幅和劲度系数决定。'));
 add(S,seg(u,.52,.68),'form92',seCard(170,467,270,74,['Ep = ½kx² = 0.180 J','Ek = E−Ep = 0.320 J','Ek = ½mv² → v = 1.60 m/s'],'能量守恒可求该位置速率。'));
 add(S,seg(u,.72,.94),'key9',seCard(500,468,300,70,['同一时刻','Ep + Ek = E','柱条高度严格按数值比例绘制'],'本例数值为便于核对的教学取值，不是教材给定器材参数。'));
});

step(13,'当小球到达最大位移时，动能为 0，弹性势能最大，系统的机械能等于最大弹性势能。对同一个弹簧振子，k 和 m 一定，E=½kA²：振幅越大，机械能越大；振幅变为 2 倍，总机械能变为 4 倍。',(S,u)=>{
 seWipe(S,u);
 const y1=145,y2=290,cx=210;
 seAddOsc(S,seg(u,.03,.1),'a10',cx,y1,cx+50,'小振幅 A=0.050 m 的最大位移状态。',365,13,false);
 seAddOsc(S,seg(u,.03,.1),'b10',cx,y2,cx+100,'大振幅 2A=0.100 m 的最大位移状态。',365,13,false);
 add(S,seg(u,.12,.22),'lab101',seText(330,y1+52,'A = 0.050 m','tm','小振幅。'));
 add(S,seg(u,.12,.22),'lab102',seText(330,y2+52,'2A = 0.100 m','tm','大振幅。'));
 const sc=320;
 add(S,seg(u,.24,.42),'eb10',{type:'seCompareBars',x:446,y:230,scale:sc,maxJ:.55,e1:.125,e2:.5,e1L:'0.125 J',e2L:'0.500 J',l1:'A 时',l2:'2A 时',note:'E₂/E₁ = 4',tip:'最大位移处 Ek=0，总机械能等于最大弹性势能。两根紫色柱使用同一能量比例尺。'});
 add(S,seg(u,.48,.66),'ratio10',seCard(340,410,570,72,['同一弹簧振子：k、m 一定','E = ½kA²，所以 E ∝ A²','振幅 2 倍 → 总机械能 4 倍'],'振幅越大，机械能越大，但不是正比于 A，而是正比于 A²。'));
 add(S,seg(u,.7,.94),'note10',seCard(340,501,570,76,['这里比较的是不同振幅下的总机械能','对每一个确定的理想振动过程，机械能仍各自守恒','实际运动都有能量损耗，简谐运动是理想化模型'],'不要把“不同振动的总能量不同”误读成“同一振动过程中能量会变”。'));
});

step(13,'把力和速度放在一起看：最大位移处，速度为 0、动能最小，回复力和加速度的大小最大；平衡位置处，回复力和加速度为 0、势能为 0，速度大小和动能最大。加速度方向始终与回复力方向相同，也就是始终指向平衡位置。',(S,u)=>{
 seWipe(S,u);
 const cx=270,y=184,A=100,q=seg(u,.06,.94),st=seState(q),x=cx+A*st.xn,en=seEnergy(st.xn);
 seAddOsc(S,seg(u,.03,.1),'h11',cx,y,x,'红箭头是回复力，绿箭头是速度。',435,17);
 sePositiveX(S,seg(u,.08,.14),'px11',392,103);
 seAddForceVel(S,seg(u,.1,.18),'v11',x,y,st.xn,st.vn,true,true);
 add(S,seg(u,.12,.2),'bars11',{type:'seEBars',x:492,y:350,w:34,gap:26,scale:320,maxJ:.55,ek:en.ek,ep:en.ep,tip:'动能、势能与力、速度使用同一相位同步。'});
 const stateText=Math.abs(st.xn)>.92?'最大位移：v=0，|F| 最大':Math.abs(st.xn)<.12?'平衡位置：F=0，|v| 最大':'中间位置：F 指向 O，能量正在转化';
 add(S,seg(u,.2,.32),'state11',seCard(180,350,255,58,[stateText,'a 与 F 同向','始终指向平衡位置'],'牛顿第二定律 F=ma。'));
 add(S,seg(u,.5,.72),'table11',seCard(340,455,580,76,['端点：v=0，Ek=0，Ep 最大，|F|、|a| 最大','平衡位置：F=0，a=0，Ep=0，|v|、Ek 最大','中间位置：两种能量同时存在'],'比较特殊状态时，要同时看位置、速度、力和能量。'));
 add(S,seg(u,.78,1),'key11',seText(340,528,'速度最大处，恰恰是回复力为 0 处','th','这是本节最容易反向记错的一点。'));
});

chapter('3 · 应用与综合');
step(13,'教材练习第3题：做简谐运动的物体经过 A 点时，加速度大小为 2 m/s²、方向指向 B；经过 B 点时，加速度大小为 3 m/s²、方向指向 A。A、B 相距 10 cm。因为 a 与回复力同向且大小正比于到平衡位置的距离，平衡位置在 A、B 之间，距 A 4 cm、距 B 6 cm。',(S,u)=>{
 seWipe(S,u);
 const y=180,xa=170,xb=470,xo=xa+120;
 add(S,seg(u,.04,.14),'line12',seLine([[[xa,y],[xb,y]],[[xo,y-58],[xo,y+58]]],SE_GRAY,2.6,'A、B 相距 10 cm；蓝色虚线为待求平衡位置。'));
 add(S,seg(u,.1,.18),'pa12',seBall(xa,y,8,SE_ORANGE,'A','A 点。','',xa,y+30));
 add(S,seg(u,.1,.18),'pb12',seBall(xb,y,8,SE_PURPLE,'B','B 点。','',xb,y+30));
 add(S,seg(u,.14,.24),'po12',seBall(xo,y,5,SE_BLUE,'O','平衡位置。','',xo,y+30));
 add(S,seg(u,.22,.34),'aa12',seArrowObj(xa,y-28,xa+82,y-28,SE_RED,'aA=2 m/s²','经过 A 时加速度指向 B，说明 O 在 A 的右侧。',0,0,3,xa+42,y-52));
 add(S,seg(u,.28,.4),'ab12',seArrowObj(xb,y-28,xb-122,y-28,SE_RED,'aB=3 m/s²','经过 B 时加速度指向 A，说明 O 在 B 的左侧。',0,0,3,xb-62,y-52));
 seDim(xa,xb,y+78,SE_ORANGE,'10 cm','A、B 间距离。').forEach((it,i)=>add(S,seg(u,.38,.48),'abdim12'+i,it));
 seDim(xa,xo,y+112,SE_GREEN,'4 cm','平衡位置距 A 4 cm。').forEach((it,i)=>add(S,seg(u,.48,.58),'aodim12'+i,it));
 seDim(xo,xb,y+146,SE_PURPLE,'6 cm','平衡位置距 B 6 cm。').forEach((it,i)=>add(S,seg(u,.54,.64),'obdim12'+i,it));
 add(S,seg(u,.62,.8),'calc12',seCard(340,405,570,86,['a 的大小 ∝ 到 O 的距离','AO : OB = 2 : 3，且 AO + OB = 10 cm','AO = 4 cm，OB = 6 cm'],'以 AB 方向为正时，xA=−4 cm，xB=+6 cm。'));
 add(S,seg(u,.82,1),'key12',seText(340,526,'加速度方向指向平衡位置；加速度大小随偏离距离增大而增大','th','这正是 F=−kx 与 F=ma 的直接应用。'));
});

step(13,'总结本页：回复力总是指向平衡位置，大小与位移成正比，写作 F=−kx；满足这个受力特点的运动就是简谐运动。理想弹簧振子中，动能与弹性势能相互转化，任意位置 Ek+Ep=E=½kA² 保持不变；同一振子振幅越大，总机械能越大。',(S,u)=>{
 seWipe(S,u);
 const cx=270,y=174,A=100,q=seg(u,.03,.92),st=seState(q),x=cx+A*st.xn,en=seEnergy(st.xn);
 seAddOsc(S,seg(u,.02,.08),'h13',cx,y,x,'最后的综合画面：位置、力、速度和能量同步。',435,17);
 sePositiveX(S,seg(u,.06,.12),'px13',392,94);
 seAddForceVel(S,seg(u,.08,.14),'v13',x,y,st.xn,st.vn,true,true);
 add(S,seg(u,.06,.14),'bars13',{type:'seEBars',x:492,y:335,w:34,gap:26,scale:320,maxJ:.55,ek:en.ek,ep:en.ep,tip:'灵魂画面：回复力始终指向 O，动能势能在总能量不变的前提下此消彼长。'});
 add(S,seg(u,.18,.34),'sum131',seCard(162,365,250,70,['回复力','F = −kx','大小 ∝ |x|，方向指向 O'],'第一条主线。'));
 add(S,seg(u,.32,.48),'sum132',seCard(162,465,250,70,['动力学判据','受力具有 F=−kx 的形式','运动就是简谐运动'],'第二条主线。'));
 add(S,seg(u,.48,.7),'sum133',seCard(500,418,300,96,['能量','Ek 与 Ep 相互转化','E = Ek + Ep = ½kA² 不变','同一振子：A 越大，E 越大'],'第三条主线。'));
 add(S,seg(u,.74,1),'key13',seText(340,535,'到实验台调 A、m、k，亲手核对力箭头与能量柱条','th','质量影响速度和动能的分配计算，不影响 Ep=½kx² 的形式。'));
});
