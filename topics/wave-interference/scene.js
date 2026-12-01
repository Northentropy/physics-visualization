/* 波的干涉 · 分步导览。水波槽条纹按理想同步点波源的波程差 Δr=r1-r2 严格计算；圆形波前半径随时间均匀增大，相邻波峰间距等于 λ。 */
registerType('wiLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.opacity?` opacity="${it.opacity}"`:''}/>`).join('')}</g>`);
registerType('wiArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('wiDoubleArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*11*ux+5*px} ${y+sgn*11*uy+5*py} L${x+sgn*11*ux-5*px} ${y+sgn*11*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+11*ux}" y1="${it.y1+11*uy}" x2="${it.x2-11*ux}" y2="${it.y2-11*uy}" stroke="${it.color}" stroke-width="2.8" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,'tm'):''}</g>`});
registerType('wiCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('wiSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--surface)" stroke-width="1.2"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('wiRingsHL',(it,T,o,tp)=>`<g${o}${tp} clip-path="url(#${it.clip})">${it.rings.map(r=>`<circle cx="${r.x}" cy="${r.y}" r="${r.r}" fill="none" stroke="${r.color}" stroke-width="${r.width||3.6}"${r.dash?' stroke-dasharray="7 6"':''} opacity="${r.opacity??.92}"/>`).join('')}</g>`);
registerType('wiAxes',(it,T,o,tp)=>{
 const x=it.x,cy=it.y,w=it.w,h=it.h,yt=cy-h/2,yb=cy+h/2;
 return `<g${o}${tp}><line x1="${x}" y1="${cy}" x2="${x+w-9}" y2="${cy}" stroke="#64748b" stroke-width="2"/><path d="M${x+w} ${cy} L${x+w-10} ${cy-5} L${x+w-10} ${cy+5} Z" fill="#64748b"/><line x1="${x}" y1="${yb}" x2="${x}" y2="${yt+9}" stroke="#64748b" stroke-width="2"/><path d="M${x} ${yt} L${x-5} ${yt+10} L${x+5} ${yt+10} Z" fill="#64748b"/>${T(x+w-5,cy+20,it.xlabel||'x','tm','end')}${T(x-16,yt+8,it.ylabel||'y','tm','middle')}</g>`});
registerType('wiTank',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,s1=it.s1,s2=it.s2,lam=it.lambda,fq=(((it.phase||0)%1)+1)%1,clip=it.clip;
 let s=`<g${o}${tp}><defs><clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs>`;
 s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--sunk)" stroke="var(--border-strong)"/>`;
 s+=`<g clip-path="url(#${clip})">`;
 if(it.showRings){
  const maxr=Math.hypot(w,h)+lam;
  for(const src of [s1,s2]){
   for(let k=0;k*lam<maxr;k++){
    const rc=(k+fq)*lam,rt=(k+fq+.5)*lam;
    if(rc>2)s+=`<circle cx="${src.x}" cy="${src.y}" r="${rc}" fill="none" stroke="#0284c7" stroke-width="${it.ringWidth||2.1}" opacity="${it.ringOpacity??.66}"/>`;
    if(rt>2)s+=`<circle cx="${src.x}" cy="${src.y}" r="${rt}" fill="none" stroke="#64748b" stroke-width="${it.ringWidth||2.1}" stroke-dasharray="6 5" opacity="${(it.ringOpacity??.66)*.76}"/>`;
   }
  }
 }
 if(it.pattern&&it.pattern!=='none'){
  const kinds=[];
  if(it.pattern==='both'||it.pattern==='constructive')kinds.push('constructive');
  if(it.pattern==='both'||it.pattern==='destructive')kinds.push('destructive');
  for(const kind of kinds){
   const lines=wiPatternLines(x,y,w,h,s1,s2,lam,kind);
   for(const line of lines){
    const central=kind==='constructive'&&Math.abs(line.c)<.001;
    s+=`<polyline points="${line.pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${kind==='constructive'?'#dc2626':'#dc2626'}" stroke-width="${central?3.3:2.3}" stroke-linecap="round" stroke-linejoin="round"${kind==='destructive'?' stroke-dasharray="8 7"':''} opacity="${kind==='constructive'?(central?.92:.72):.82}"/>`;
   }
  }
 }
 s+=`</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="var(--border-strong)"/>`;
 if(it.sources!==false){
  s+=`<circle cx="${s1.x}" cy="${s1.y}" r="8" fill="#0284c7" stroke="var(--surface)" stroke-width="1.4"/><circle cx="${s2.x}" cy="${s2.y}" r="8" fill="#7c3aed" stroke="var(--surface)" stroke-width="1.4"/>`;
  s+=T(s1.x,s1.y+24,'S₁','tm')+T(s2.x,s2.y+24,'S₂','tm');
 }
 if(it.label)s+=T(x+w/2,y-14,it.label,'tm');
 return s+'</g>'});
registerType('wiPulseRope',(it,T,o,tp)=>{
 const x0=it.x0,x1=it.x1,cy=it.cy,q=it.q,width=x1-x0,c1=x0+width*(.12+.76*q),c2=x0+width*(.88-.76*q),sigma1=it.sigma1||it.sigma||34,sigma2=it.sigma2||it.sigma||34,amp1=it.amp1??it.amp??48,amp2=it.amp2??it.amp??48;
 const pulse1=x=>amp1*Math.exp(-Math.pow((x-c1)/sigma1,2)),pulse2=x=>amp2*Math.exp(-Math.pow((x-c2)/sigma2,2));
 let pts1=[],pts2=[],ptsS=[];
 for(let k=0;k<=180;k++){const x=x0+width*k/180,y1=pulse1(x),y2=pulse2(x);pts1.push([x,cy-y1]);pts2.push([x,cy-y2]);ptsS.push([x,cy-y1-y2])}
 const poly=(pts,color,width,dash,op)=>`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 6"':''}${op?` opacity="${op}"`:''}/>`;
 let s=`<g${o}${tp}><line x1="${x0}" y1="${cy}" x2="${x1}" y2="${cy}" stroke="#64748b" stroke-width="2" stroke-dasharray="6 6" opacity=".55"/>`;
 if(it.components!==false){
  const c1=poly(pts1,'#0284c7',2.7,true,.78),c2=poly(pts2,'#7c3aed',2.7,true,.78);
  s+=it.smallOnTop?c2+c1:c1+c2;
 }
 s+=poly(ptsS,'#059669',it.sumWidth||3.6,false,1);
 if(it.marks)for(const xx of it.marks){
  const y1=pulse1(xx),y2=pulse2(xx);
  s+=`<circle cx="${xx}" cy="${cy-y1-y2}" r="6" fill="#dc2626" stroke="var(--surface)" stroke-width="1.2"/><line x1="${xx}" y1="${cy-70}" x2="${xx}" y2="${cy+58}" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="4 5" opacity=".7"/>`;
 }
 return s+'</g>'});
registerType('wiVectorDemo',(it,T,o,tp)=>{
 const x=it.x,cy=it.cy,y1=it.y1,y2=it.y2,scale=it.scale||3;
 const varr=(xa,a,b,color,label)=>{
  const ya=cy-a*scale,yb=cy-b*scale,up=b>a,hx=xa,ey=yb+(up?7:-7);
  return `<line x1="${xa}" y1="${ya}" x2="${xa}" y2="${ey}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${hx} ${yb} L${hx-5} ${yb+(up?10:-10)} L${hx+5} ${yb+(up?10:-10)} Z" fill="${color}"/>${T(xa+12,(ya+yb)/2,label,'tm','start')}`;
 };
 const sum=y1+y2;
 let s=`<g${o}${tp}><rect x="${x-92}" y="${cy-128}" width="305" height="244" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<line x1="${x-70}" y1="${cy}" x2="${x+180}" y2="${cy}" stroke="#64748b" stroke-width="1.8" stroke-dasharray="5 5"/><circle cx="${x-34}" cy="${cy}" r="4.5" fill="#64748b"/>`;
 if(y1>0&&y2>0){
  s+=varr(x-34,0,y1,'#0284c7','y₁');
  s+=varr(x+2,y1,sum,'#7c3aed','y₂');
  s+=`<line x1="${x-34}" y1="${cy-y1*scale}" x2="${x+2}" y2="${cy-y1*scale}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  s+=varr(x+76,0,sum,'#059669','y');
 }else{
  s+=varr(x-20,0,y1,'#0284c7','y₁')+varr(x+22,0,y2,'#7c3aed','y₂')+varr(x+76,0,sum,'#059669','y');
 }
 s+=`<circle cx="${x+76}" cy="${cy-sum*scale}" r="7" fill="#dc2626" stroke="var(--surface)" stroke-width="1.2"/>`;
 s+=T(x+55,cy+94,`y₁=${xf(y1)} cm，y₂=${xf(y2)} cm，y=${xf(sum)} cm`,'tm','middle');
 s+=T(x+55,cy-106,'y₂ 接在 y₁ 箭头末端：合位移从基线量','ts','middle');
 return s+'</g>'});

const WIBLUE='#0284c7',WIPURPLE='#7c3aed',WIGREEN='#059669',WIRED='#dc2626',WIORANGE='#ea580c',WIGRAY='#64748b',WIAMBER='#d97706';
const wiText=(x,y,s,c='ts',tip,a)=>({type:'text',x,y,s,c,tip,a});
const wiArr=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'wiArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wiDouble=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'wiDoubleArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wiLine=(lines,color=WIGRAY,width=2.5,tip='',dash=false,opacity)=>({type:'wiLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash,opacity});
const wiWipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
function wiCard(x,y,w,h,s,sub,tip){return{type:'wiCard',x,y,w,h,s,sub,tip}}
function wiTankObj(it){return{type:'wiTank',x:70,y:82,w:540,h:360,s1:{x:250,y:260},s2:{x:430,y:260},lambda:56,phase:.34,showRings:true,pattern:'none',clip:'wiclip',...it}}
function wiPatternLines(x,y,w,h,s1,s2,lam,kind){
 const d=Math.hypot(s2.x-s1.x,s2.y-s1.y),vals=[],edgeTol=.02;
 const keep=c=>Math.abs(c)<d-.5||Math.abs(Math.abs(c)-d)<edgeTol;
 if(kind==='constructive'){
  for(let n=-10;n<=10;n++){const c=n*lam;if(keep(c))vals.push(c)}
 }else{
  for(let n=-10;n<=10;n++){const c=(n+.5)*lam;if(keep(c))vals.push(c)}
 }
 return vals.map(c=>({c,pts:wiSolveDeltaLine(x,y,w,h,s1,s2,c)})).filter(z=>z.pts.length>3);
}
function wiDegenerateRay(x,y,w,h,s1,s2,c){
 const dx=s2.x-s1.x,dy=s2.y-s1.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 const start=c>0?s2:s1,dirx=c>0?ux:-ux,diry=c>0?uy:-uy;
 const xa=x+3,xb=x+w-3,ya=y+3,yb=y+h-3;let tmax=Infinity;
 if(dirx>1e-9)tmax=Math.min(tmax,(xb-start.x)/dirx);else if(dirx<-1e-9)tmax=Math.min(tmax,(xa-start.x)/dirx);
 if(diry>1e-9)tmax=Math.min(tmax,(yb-start.y)/diry);else if(diry<-1e-9)tmax=Math.min(tmax,(ya-start.y)/diry);
 if(!Number.isFinite(tmax)||tmax<1)return[];
 const pts=[],step=3.5;
 for(let t=0;t<=tmax;t+=step)pts.push([start.x+dirx*t,start.y+diry*t]);
 pts.push([start.x+dirx*tmax,start.y+diry*tmax]);
 return pts;
}
function wiSolveDeltaLine(x,y,w,h,s1,s2,c){
 const d=Math.hypot(s2.x-s1.x,s2.y-s1.y);
 if(Math.abs(c)>0&&Math.abs(Math.abs(c)-d)<.02)return wiDegenerateRay(x,y,w,h,s1,s2,c);
 const pts=[],step=3.5;
 function delta(xx,yy){return Math.hypot(xx-s1.x,yy-s1.y)-Math.hypot(xx-s2.x,yy-s2.y)}
 for(let yy=y+3;yy<=y+h-3;yy+=step){
  const xa=x+3,xb=x+w-3;let fa=delta(xa,yy)-c,fb=delta(xb,yy)-c;
  if(!Number.isFinite(fa)||!Number.isFinite(fb)||fa*fb>0)continue;
  let lo=xa,hi=xb;
  for(let k=0;k<34;k++){const mid=(lo+hi)/2,fm=delta(mid,yy)-c;if(fa*fm<=0)hi=mid;else{lo=mid;fa=fm}}
  pts.push([(lo+hi)/2,yy]);
 }
 return pts;
}
function wiTankS(small=false){return wiTankObj(small?{x:390,y:98,w:250,h:176,s1:{x:455,y:186},s2:{x:575,y:186},lambda:24,phase:.3,ringWidth:1.4,ringOpacity:.5,clip:'wismallclip'}:{})}

chapter('1 · 波的叠加原理');
step(13,'两列绳波相遇并穿过后，各自的形状、波长、频率和传播情形都不改变，就像没有遇到另一列波一样。蓝色和紫色虚线是两列波各自的形状，绿色实线是绳子的实际形状。',(S,u)=>{
 wiWipe(S,u);
 const q=seg(u,.08,.88);
 add(S,seg(u,.03,.12),'rope1',{type:'wiPulseRope',x0:80,x1:600,cy:285,q,sigma:35,amp:52,tip:'两列相向传播的绳波。绿色实线是两列波叠加后的实际形状。'});
 add(S,seg(u,.12,.24),'s1lab1',wiText(156,176,'波 1 向右','tm','波 1 的运动特征不因相遇而改变。'));
 add(S,seg(u,.12,.24),'s2lab1',wiText(532,176,'波 2 向左','tm','波 2 的运动特征不因相遇而改变。'));
 if(q<.4)add(S,seg(u,.3,.48),'meet1',wiText(340,102,'正在接近','th','相遇前，两列波独立传播。'));
 else if(q<.62)add(S,seg(u,.3,.48),'meet1',wiText(340,102,'重叠区位移相加','th','相遇时绳子的实际形状由两列波共同决定。'));
 else add(S,seg(u,.3,.48),'meet1',wiText(340,102,'穿过后仍保持原样','th','相遇并穿过后，两列波保持各自的运动特征继续传播。'));
 add(S,seg(u,.42,.58),'arr1a',wiArr(190,372,286,372,WIBLUE,'','波 1 向右传播。'));
 add(S,seg(u,.42,.58),'arr1b',wiArr(490,372,394,372,WIPURPLE,'','波 2 向左传播。'));
 add(S,seg(u,.62,.84),'key1',wiCard(340,465,570,72,'几列波相遇时保持各自的运动特征','波长、频率等不因其他波的存在而受影响','教材对“保持各自运动特征”的说明。'));
 add(S,seg(u,.84,1),'note1',wiText(340,525,'下一步盯住重叠区的一个质点：它的位移怎样由两列波共同决定？','tm','叠加原理要落实到每一个质点。'))});
step(13,'在重叠区域里，介质质点同时参与两列波引起的振动。某时刻若波1单独使 P 向上移动 2 cm，波2单独使 P 向上移动 3 cm，那么 P 的实际位移就是 5 cm；位移方向相反时要带正负号按矢量相加。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.02,.1),'rope2',{type:'wiPulseRope',x0:58,x1:402,cy:254,q:.5,sigma:34,amp1:36,amp2:54,smallOnTop:true,marks:[230],tip:'两列波在 P 附近重叠。蓝色分量与紫色分量的振幅比例画成 2:3，呼应右侧数值。红色竖线固定质点 P 的平衡位置。'});
 add(S,seg(u,.1,.2),'plab2',wiText(208,150,'质点 P','tm','P 的水平位置不变，只在平衡位置附近振动。'));
 const grow=seg(u,.22,.7),y1=2*grow,y2=3*grow;
 add(S,seg(u,.16,.28),'vec2',{type:'wiVectorDemo',x:490,cy:270,y1,y2,scale:13,tip:'竖直方向的一维矢量叠加：同向相加，反向相减。'});
 add(S,seg(u,.28,.44),'v12',wiText(415,132,'先分别看两列波','tm','y₁、y₂ 是两列波单独传播时引起的位移。'));
 add(S,seg(u,.52,.7),'vsum2',wiText(505,132,'再求矢量和','tm','绿色箭头表示质点的实际位移。'));
 add(S,seg(u,.68,.9),'principle2',wiCard(340,470,580,74,'质点位移 = 各列波单独引起的位移的矢量和','同方向取正、反方向取负；这是波的叠加原理','教材核心表述。'));
 add(S,seg(u,.88,1),'note2',wiText(340,526,'“相加”指的是位移矢量相加，不是把两个波形图片简单涂在一起','tm','每个位置都要逐点计算。'))});
step(13,'逐点看就更清楚：同一时刻，每个位置的合成位移都由该处 y₁ 与 y₂ 相加得到。这里波1向上、波2向下，A 处正向分量较大，P 处接近抵消，B 处负向分量较大；绿色合成波形必须逐点计算，不能凭感觉描。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.03,.12),'rope3',{type:'wiPulseRope',x0:82,x1:598,cy:250,q:.4,sigma1:32,sigma2:38,amp1:50,amp2:-38,components:true,marks:[270,340,410],tip:'蓝色虚线为正向分量，紫色虚线为负向分量，绿色实线是一点一点相加后的合成位移。'});
 const examples=[['A',270,'正向分量较大','y₁ 的正向位移占优势',WIGREEN],['P',340,'接近抵消','正负分量大小接近、方向相反',WIRED],['B',410,'负向分量较大','y₂ 的负向位移占优势',WIORANGE]];
 examples.forEach((z,i)=>{
  add(S,seg(u,.2+i*.1,.34+i*.1),'marklab3'+i,wiText(z[1],i===1?366:338,z[0]+'：'+z[2],'tm',z[3]+'。'));
 });
 add(S,seg(u,.52,.68),'sumrule3',wiCard(340,448,570,68,'逐点计算：y(x,t)=y₁(x,t)+y₂(x,t)','这里 y 的正负表示位移方向','叠加原理的数学表达。'));
 add(S,seg(u,.7,.9),'pass3',wiText(340,503,'反向分量要带负号相加；接近抵消不是波消失，而是该处合位移小','tm','穿过后两列波仍保持各自运动特征。'));
 add(S,seg(u,.88,1),'next3',wiText(340,532,'如果两列波周期相同并持续发出，重叠区会出现更稳定的规律','th','这引出波的干涉。'))});

chapter('2 · 水波槽里的稳定图样');
step(13,'先看一个点波源：细杆周期性触动水面，圆形波前一圈圈向外扩散。波前半径随时间均匀增大；相邻波峰圆间距等于一个波长 λ，相邻波峰与波谷间距等于半个波长。',(S,u)=>{
 wiWipe(S,u);
 const q=seg(u,.08,.86)*1.4;
 add(S,seg(u,.03,.12),'tank4',wiTankObj({s1:{x:340,y:262},s2:{x:340,y:262},lambda:54,phase:q,pattern:'none',clip:'witank4',label:'一个点波源的圆形波前',sources:false,tip:'蓝色实线圆表示波峰，灰色虚线圆表示波谷。'}));
 add(S,seg(u,.12,.22),'srcdot4',{type:'wiSolid',x:340,y:262,r:8,fill:WIBLUE,label:'波源',lx:340,ly:226,tip:'细杆周期性触动水面。'});
 add(S,seg(u,.34,.5),'lam4',wiDouble(361.6,262,415.6,262,WIPURPLE,'λ','动画末态相邻两个波峰圆的径向间距等于一个波长。',388.6,238));
 add(S,seg(u,.48,.64),'half4',wiDouble(318.4,262,291.4,262,WIORANGE,'λ/2','动画末态相邻波峰与波谷圆的径向间距等于半个波长。',305,286));
 add(S,seg(u,.56,.72),'grow4',wiArr(340,262,470,176,WIGREEN,'半径均匀增大','波前以波速向外传播；圆形半径随时间均匀增大。',56,-18));
 add(S,seg(u,.72,.94),'legend4',wiCard(340,494,580,66,'蓝实线圆：波峰 · 灰虚线圆：波谷','峰到相邻峰为 λ；峰到相邻谷为 λ/2','本页统一图例，第一次在画面出现时说明。'));
 add(S,seg(u,.9,1),'note4',wiText(340,535,'圆半径均匀增大、间距固定为 λ，这是后面判断干涉位置的基础','tm','波前间距不能随手画。'))});
step(13,'水槽中两根细杆固定在同一个振动片上，形成两个波源 S₁、S₂。它们频率相同、振动方向相同；由于同步振动，相位差保持不变且为 0。两组同心圆在重叠区域相遇。',(S,u)=>{
 wiWipe(S,u);
 const q=seg(u,.08,.9)*1.2;
 add(S,seg(u,.03,.12),'tank5',wiTankObj({phase:q,clip:'witank5',label:'两个同步点波源',tip:'两组圆形波前的半径同步均匀增大。'}));
 add(S,seg(u,.18,.32),'freq5',wiCard(140,492,180,58,'频率相同','f₁=f₂','同一个振动片带动两根细杆。'));
 add(S,seg(u,.3,.46),'phase5',wiCard(340,492,180,58,'相位差恒定','同步时 Δφ=0','相位差不随时间漂移。'));
 add(S,seg(u,.42,.58),'dir5',wiCard(540,492,180,58,'振动方向相同','水面质点上下振动','振动方向相同才能稳定加强或削弱。'));
 add(S,seg(u,.6,.78),'coh5',wiText(340,30,'满足这些条件的波源叫相干波源','th','频率相同、相位差恒定、振动方向相同。'));
 add(S,seg(u,.78,1),'ask5',wiText(340,535,'两组圆相遇后，哪些地方总强、哪些地方总弱？','tm','下一格先冻结在某一时刻看交点。'))});
step(13,'把图冻结在某一时刻：M 点处两列波都是波峰，峰峰相遇，位移向上最大；N 点处一列波是波峰、另一列波是波谷，峰谷相遇，两列波在这里相互削弱。蓝实线圆是波峰，灰虚线圆是波谷。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.03,.12),'tank6',wiTankObj({phase:.34,clip:'witank6',label:'某一时刻的波峰、波谷交点',tip:'M 是峰峰相遇，N 是峰谷相遇。'}));
 add(S,seg(u,.16,.3),'hlrings6',{type:'wiRingsHL',clip:'witank6',rings:[{x:250,y:260,r:131.04,color:WIBLUE},{x:430,y:260,r:131.04,color:WIBLUE},{x:430,y:260,r:159.04,color:WIGRAY,dash:true}],tip:'加粗的两组圆精确穿过 M；下方一实一虚精确穿过 N。'});
 add(S,seg(u,.2,.34),'m6',{type:'wiSolid',x:340,y:165,r:8,fill:WIRED,label:'M：峰遇峰',lx:410,ly:155,tip:'该位置两列波的波程差为整数个波长；此刻峰峰相遇。'});
 add(S,seg(u,.34,.5),'n6',{type:'wiSolid',x:317,y:372,r:8,fill:WIORANGE,label:'N：峰遇谷',lx:410,ly:382,tip:'该位置两列波的波程差为半波长的奇数倍；此刻峰谷相遇。'});
 add(S,seg(u,.48,.64),'up6',wiArr(358,190,358,137,WIRED,'向上最大','峰峰相遇时，质点向上的位移最大，等于两列波振幅之和。',60,-10));
 add(S,seg(u,.58,.74),'cancelup6',wiArr(307,391,307,349,WIBLUE,'','峰谷相遇时，一列波单独引起的位移向上。为看清方向，位移矢量从 N 点稍微平移画出。'));
 add(S,seg(u,.62,.78),'canceldown6',wiArr(327,353,327,395,WIPURPLE,'','另一列波单独引起的位移向下，二者相互削弱。为看清方向，位移矢量从 N 点稍微平移画出。'));
 add(S,seg(u,.7,.9),'note6',wiCard(340,491,580,70,'“此刻”强或弱只是入口','能否总是强、总是弱，要看相位差是否保持不变','这是从叠加走向干涉的关键。'));
 add(S,seg(u,.88,1),'next6',wiText(340,532,'过半个周期再看 M、N：会发生什么？','tm','峰谷会随时间替换。'))});
step(13,'经过半个周期，M 点变成波谷遇波谷，位移向下最大，振幅仍等于两列波振幅之和；N 点变成波谷遇波峰，仍然相互削弱。因为两列波在这些点的相位差保持不变，所以 M 总是加强，N 总是减弱。',(S,u)=>{
 wiWipe(S,u);
 const q=.34+.5*seg(u,.06,.46);
 add(S,seg(u,.03,.1),'tank7',wiTankObj({phase:q,clip:'witank7',label:'从 t 到 t+T/2',tip:'动画只推进半个周期。M、N 的强弱性质不变。'}));
 add(S,seg(u,.08,.18),'m7',{type:'wiSolid',x:340,y:165,r:8,fill:WIRED,label:'M',lx:382,ly:155,tip:'M 先峰峰、半周期后谷谷，始终加强。'});
 add(S,seg(u,.08,.18),'n7',{type:'wiSolid',x:317,y:372,r:8,fill:WIORANGE,label:'N',lx:372,ly:389,tip:'N 先峰谷、半周期后谷峰，始终削弱。'});
 add(S,seg(u,.24,.4),'before7',wiCard(160,492,245,58,'此刻：M 峰+峰','N 峰+谷','前半个画面。'));
 add(S,seg(u,.48,.66),'after7',wiCard(520,492,245,58,'半周期后：M 谷+谷','N 谷+峰','相位关系没有变。'));
 add(S,seg(u,.66,.84),'concl7a',wiText(340,25,'M 总是加强 · N 总是减弱','th','教材解释。'));
 add(S,seg(u,.7,.88),'concl7b',wiText(340,49,'加强不是“永远停在最高点”，而是振幅最大；减弱是振幅最小','ts','“稳定”指强弱性质稳定，水面质点仍在振动。'));
 add(S,seg(u,.84,1),'note7',wiText(340,535,'等振幅时 N 处合位移总为 0；不等振幅时减弱区振幅为两振幅之差','tm','教材对峰谷相遇且等振幅情形的结论，并补充非等振幅情形。'))});
step(13,'把所有峰峰、谷谷交点连起来，得到振动加强区；把峰谷交点连起来，得到振动减弱区。红实线通过加强区，红虚线通过减弱区。加强区与减弱区相间排列，位置稳定不动，形成干涉图样。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.03,.1),'tank8',wiTankObj({phase:.34,pattern:'both',ringOpacity:.25,clip:'witank8',label:'稳定的干涉图样',tip:'红实线和红虚线的位置按波程差条件严格计算，不是手绘装饰。'}));
 add(S,seg(u,.22,.36),'legend8a',wiLine([[82,480],[142,480]],WIRED,3,'红实线：振动加强区，波程差为波长整数倍。'));
 add(S,seg(u,.3,.44),'legend8b',wiLine([[82,508],[142,508]],WIRED,3,'红虚线：振动减弱区，波程差为半波长奇数倍。',true));
 add(S,seg(u,.36,.5),'legendlab8a',wiText(154,480,'加强区','tm','振动加强区连线。','start'));
 add(S,seg(u,.44,.58),'legendlab8b',wiText(154,508,'减弱区','tm','振动减弱区连线。','start'));
 add(S,seg(u,.56,.76),'stable8',wiCard(455,493,330,68,'位置稳定的强、弱区域','这就是干涉图样；干涉是波特有的现象','教材定义。'));
 add(S,seg(u,.76,1),'note8',wiText(340,535,'水面仍在波动：加强区振幅最大，减弱区振幅最小；条纹位置不动','tm','“稳定”指强弱分布稳定，不是质点静止。'))});

chapter('3 · 波程差与相干条件');
step(13,'为什么条纹在这些位置？量一量到两个波源的距离。对同步波源，若波程差 |r₁−r₂| 等于波长整数倍，两列波到达时同相，振动加强；图中 P 点满足 r₁−r₂=λ，所以在加强线上。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.03,.1),'tank9',wiTankObj({showRings:false,pattern:'constructive',clip:'witank9',label:'波程差判断加强点',tip:'只显示加强线，便于看几何关系。'}));
 const px=378.34,py=180;
 add(S,seg(u,.16,.3),'p9',{type:'wiSolid',x:px,y:py,r:8,fill:WIRED,label:'P',lx:px+24,ly:py-10,tip:'P 是按 r₁−r₂=λ 解出的加强点。'});
 add(S,seg(u,.28,.44),'r19',wiLine([[250,260],[px,py]],WIBLUE,2.8,'P 到 S₁ 的距离 r₁。'));
 add(S,seg(u,.36,.5),'r29',wiLine([[430,260],[px,py]],WIPURPLE,2.8,'P 到 S₂ 的距离 r₂。'));
 add(S,seg(u,.5,.66),'r1lab9',wiText(285,193,'r₁','tm','P 到 S₁ 的距离。'));
 add(S,seg(u,.58,.72),'r2lab9',wiText(415,214,'r₂','tm','P 到 S₂ 的距离。'));
 add(S,seg(u,.66,.84),'diff9',wiCard(340,486,570,72,'P：r₁−r₂ = λ','整数个波长 → 到达时同相 → 振动加强','该点坐标按此条件解出。'));
 add(S,seg(u,.84,1),'formula9',wiText(340,532,'加强条件：|r₁−r₂| = nλ（n=0,1,2,…）','th','同步波源、振动方向相同的条件下成立。'))});
step(13,'若波程差等于半波长的奇数倍，两列波到达时反相，振动减弱。图中 Q 点满足 r₁−r₂=λ/2，所以在减弱线上；若两列波振幅相同，Q 处合位移总等于 0。注意半波长奇数倍是 λ/2、3λ/2、5λ/2，不是 λ、2λ。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.03,.1),'tank10',wiTankObj({showRings:false,pattern:'destructive',clip:'witank10',label:'波程差判断减弱点',tip:'只显示减弱线。'}));
 const qx=358.83,qy=180;
 add(S,seg(u,.16,.3),'q10',{type:'wiSolid',x:qx,y:qy,r:8,fill:WIORANGE,label:'Q',lx:qx+25,ly:qy-12,tip:'Q 是按 r₁−r₂=λ/2 解出的减弱点。'});
 add(S,seg(u,.28,.44),'r110',wiLine([[250,260],[qx,qy]],WIBLUE,2.8,'Q 到 S₁ 的距离 r₁。'));
 add(S,seg(u,.36,.5),'r210',wiLine([[430,260],[qx,qy]],WIPURPLE,2.8,'Q 到 S₂ 的距离 r₂。'));
 add(S,seg(u,.52,.66),'halfseq10',wiText(340,28,'λ/2、3λ/2、5λ/2 ……','th','半波长的奇数倍。'));
 add(S,seg(u,.64,.84),'diff10',wiCard(340,486,570,72,'Q：r₁−r₂ = λ/2','半波长奇数倍 → 到达时反相 → 振动减弱','该点坐标按此条件解出。'));
 add(S,seg(u,.84,1),'formula10',wiText(340,532,'减弱条件：|r₁−r₂| = (2n+1)λ/2（n=0,1,2,…）','th','等振幅时减弱点合位移总等于 0。'))});
step(13,'稳定干涉不是任意两列波都能产生。必须同时满足：频率相同、相位差恒定、振动方向相同。频率不同或相位差随时间漂移时，相遇区域各质点的振幅会随时间变化，不会出现总是加强、总是减弱的区域。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.04,.18),'cond11a',wiCard(172,135,270,82,'① 频率相同','f₁=f₂','否则相位差会随时间变化。'));
 add(S,seg(u,.18,.34),'cond11b',wiCard(508,135,270,82,'② 相位差恒定','Δφ 不随时间漂移','同步波源是最简单情形。'));
 add(S,seg(u,.32,.48),'cond11c',wiCard(340,260,300,82,'③ 振动方向相同','例如水面质点都上下振动','方向不同就不能简单按同一方向位移抵消。'));
 add(S,seg(u,.5,.66),'coherent11',wiText(340,350,'满足三条：相干波源；形成的稳定图样：干涉图样','th','教材定义。'));
 add(S,seg(u,.62,.78),'bad11a',wiCard(172,445,270,72,'频率不同','强弱随时间变化，条纹不稳定','教材明确说明。'));
 add(S,seg(u,.72,.9),'bad11b',wiCard(508,445,270,72,'相位差漂移','加强、减弱位置也随时间变','同样没有稳定干涉图样。'));
 add(S,seg(u,.88,1),'note11',wiText(340,529,'声波、电磁波等一切波，只要满足条件都能发生干涉','tm','干涉是波特有的现象。'))});

chapter('4 · 教材数值题与回顾');
step(13,'教材练习：两波源振动方向相同，频率均为 4 Hz，A、B 相距 1.2 m；波速 4 m/s，初相相同。先求 λ=v/f=4/4=1 m。设 P 距 A 为 x，则两路程差 Δs=x−(1.2−x)。减弱要求 |Δs|=(2n+1)λ/2。A、B 间只有 |2x−1.2|=0.5 可行，解得 x=0.35 m 或 0.85 m。',(S,u)=>{
 wiWipe(S,u);
 const ax=100,bx=580,cy=230,scale=400;
 add(S,seg(u,.03,.12),'base12',wiLine([[ax,cy],[bx,cy]],WIGRAY,5,'均匀介质中的直线 AB。'));
 add(S,seg(u,.08,.18),'a12',{type:'wiSolid',x:ax,y:cy,r:9,fill:WIBLUE,label:'A · S₁',lx:ax,ly:cy+34,tip:'波源 S₁ 在 A 点。'});
 add(S,seg(u,.08,.18),'b12',{type:'wiSolid',x:bx,y:cy,r:9,fill:WIPURPLE,label:'B · S₂',lx:bx,ly:cy+34,tip:'波源 S₂ 在 B 点。'});
 add(S,seg(u,.16,.3),'arr12a',wiArr(ax+36,cy-70,ax+130,cy-70,WIBLUE,'波向右','S₁ 发出的波沿 AB 向右。',0,-14));
 add(S,seg(u,.16,.3),'arr12b',wiArr(bx-36,cy-70,bx-130,cy-70,WIPURPLE,'波向左','S₂ 发出的波沿 AB 向左。',0,-14));
 add(S,seg(u,.26,.4),'dist12',wiDouble(ax,330,bx,330,WIGREEN,'AB = 1.2 m','教材练习给定距离。',340,356));
 add(S,seg(u,.34,.48),'data12',wiCard(340,105,575,66,'f = 4 Hz · v = 4 m/s → λ = v/f = 1 m','两波源初相相同，振动方向相同','数值与教材练习第4题一致。'));
 const x1=ax+.35*scale,x2=ax+.85*scale;
 add(S,seg(u,.5,.64),'p112',{type:'wiSolid',x:x1,y:cy,r:8,fill:WIRED,label:'x=0.35 m',lx:x1,ly:cy+60,tip:'距 A 0.35 m 的振幅最小点。'});
 add(S,seg(u,.56,.72),'p212',{type:'wiSolid',x:x2,y:cy,r:8,fill:WIRED,label:'x=0.85 m',lx:x2,ly:cy+60,tip:'距 A 0.85 m 的振幅最小点。'});
 add(S,seg(u,.66,.84),'solve12',wiCard(340,420,590,76,'|x−(1.2−x)| = λ/2 = 0.5 m','|2x−1.2| = 0.5 → x=0.35 m 或 0.85 m','1.5λ 会超出 AB 范围，所以没有更多解。'));
 add(S,seg(u,.84,1),'ans12',wiText(340,526,'答案：距 A 0.35 m 或 0.85 m 的点，合振动振幅最小','th','与配套教材习题答案一致。'))});
step(13,'回顾本节：几列波相遇时保持各自特性，重叠区质点位移等于各列波单独引起位移的矢量和；频率相同、相位差恒定、振动方向相同的波叠加时，形成稳定干涉图样。同步波源中，|r₁−r₂|=nλ 加强，|r₁−r₂|=(2n+1)λ/2 减弱。主动降噪正是利用反相波相互抵消。',(S,u)=>{
 wiWipe(S,u);
 add(S,seg(u,.03,.12),'mini13',wiTankObj({x:55,y:90,w:285,h:190,s1:{x:135,y:185},s2:{x:225,y:185},lambda:26,phase:.34,pattern:'both',ringOpacity:.22,ringWidth:1.4,clip:'witank13',label:'稳定干涉图样',tip:'红实线加强，红虚线减弱。'}));
 add(S,seg(u,.14,.28),'sum13a',wiCard(490,125,260,70,'① 叠加原理','y = y₁+y₂+…','位移按矢量相加。'));
 add(S,seg(u,.26,.42),'sum13b',wiCard(490,225,260,70,'② 相干条件','同频率 · 恒定相位差 · 同振动方向','三条同时满足才有稳定图样。'));
 add(S,seg(u,.4,.58),'sum13c',wiCard(175,355,290,78,'③ 加强','|r₁−r₂| = nλ','n=0,1,2,…'));
 add(S,seg(u,.52,.7),'sum13d',wiCard(505,355,290,78,'④ 减弱','|r₁−r₂| = (2n+1)λ/2','λ/2、3λ/2、5λ/2…'));
 add(S,seg(u,.66,.84),'noise13',wiCard(340,475,575,66,'应用：主动降噪','发出与噪声振幅、频率相同、相位相反的声波来抵消噪声','教材 STSE 内容。'));
 add(S,seg(u,.84,1),'go13',wiText(340,530,'到实验台调波源间距和波长，点击任意点核对它的波程差','tm','重点验证条纹位置是否严格符合条件。'))});
