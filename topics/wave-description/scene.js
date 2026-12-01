/* 波的描述 · 分步导览。所有波形平移均按 y=A sin(2π(x/λ∓t/T)+φ) 计算；质点 x 坐标固定，只在原地上下振动。 */
registerType('wdSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('wdLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.opacity?` opacity="${it.opacity}"`:''}/>`).join('')}</g>`);
registerType('wdArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('wdDoubleArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*11*ux+5*px} ${y+sgn*11*uy+5*py} L${x+sgn*11*ux-5*px} ${y+sgn*11*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+11*ux}" y1="${it.y1+11*uy}" x2="${it.x2-11*ux}" y2="${it.y2-11*uy}" stroke="${it.color}" stroke-width="2.8" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,'tm'):''}</g>`});
registerType('wdCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('wdAxes',(it,T,o,tp)=>{
 const x=it.x,cy=it.y,w=it.w,h=it.h,yt=cy-h/2,yb=cy+h/2;
 return `<g${o}${tp}><line x1="${x}" y1="${cy}" x2="${x+w-9}" y2="${cy}" stroke="#64748b" stroke-width="2"/><path d="M${x+w} ${cy} L${x+w-10} ${cy-5} L${x+w-10} ${cy+5} Z" fill="#64748b"/><line x1="${x}" y1="${yb}" x2="${x}" y2="${yt+9}" stroke="#64748b" stroke-width="2"/><path d="M${x} ${yt} L${x-5} ${yt+10} L${x+5} ${yt+10} Z" fill="#64748b"/>${T(x+w-5,cy+20,it.xlabel||'x','tm','end')}${T(x-16,yt+8,it.ylabel||'y','tm','middle')}${it.zero?T(x-15,cy+2,'O','ts'):''}</g>`});
registerType('wdWave',(it,T,o,tp)=>{
 const pts=[],period=it.period||1,sgn=it.dir==='left'?1:-1,phase=it.phase||0;
 const yy=rx=>it.amp*Math.sin(Math.PI*2*(rx/it.lambda+sgn*(it.time||0)/period+phase));
 for(let k=0;k<=180;k++){const rx=it.width*k/180;pts.push([it.x0+rx,it.cy-yy(rx)])}
 let s=`<g${o}${tp}>`;
 if(it.eq)s+=`<line x1="${it.x0}" y1="${it.cy}" x2="${it.x0+it.width}" y2="${it.cy}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="5 6" opacity=".42"/>`;
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color||'#0284c7'}" stroke-width="${it.strokeWidth||3.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.curveOpacity?` opacity="${it.curveOpacity}"`:''}/>`;
 if(it.particles){
  const n=it.particles;
  for(let i=0;i<n;i++){
   const rx=it.width*i/(n-1),x=it.x0+rx,y=it.cy-yy(rx),mark=(it.marks||[]).includes(i);
   if(it.eqDots)s+=`<circle cx="${x}" cy="${it.cy}" r="2" fill="#64748b" opacity=".4"/>`;
   s+=`<circle cx="${x}" cy="${y}" r="${mark?7:4.8}" fill="${mark?'#dc2626':it.pointColor||'#d97706'}" stroke="var(--surface)" stroke-width="1.1"><title>质点${i+1}</title></circle>`;
  }
 }
 return s+'</g>'});
registerType('wdTimeGraph',(it,T,o,tp)=>{
 const pts=[],window=it.window||2,sgn=it.dir==='left'?1:-1;
 const val=f=>it.amp*Math.sin(Math.PI*2*((it.xphase||0)+sgn*f+(it.phase||0)));
 for(let k=0;k<=140;k++){const f=window*k/140;pts.push([it.x+it.width*f/window,it.cy-val(f)])}
 const tf=(it.time||0)/ (it.period||1),fm=((tf%window)+window)%window,px=it.x+it.width*fm/window,py=it.cy-val(fm);
 return `<g${o}${tp}><line x1="${it.x}" y1="${it.cy}" x2="${it.x+it.width}" y2="${it.cy}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="5 6" opacity=".42"/><polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color||'#7c3aed'}" stroke-width="3.2" stroke-linecap="round"/>${it.now?`<line x1="${px}" y1="${it.cy-it.amp-14}" x2="${px}" y2="${it.cy+it.amp+14}" stroke="#059669" stroke-width="1.6" stroke-dasharray="4 5"/><circle cx="${px}" cy="${py}" r="7" fill="#dc2626" stroke="var(--surface)" stroke-width="1.2"/>`:''}</g>`});

const WDBLUE='#0284c7',WDAMBER='#d97706',WDGREEN='#059669',WDRED='#dc2626',WDGRAY='#64748b',WDPURPLE='#7c3aed',WDORANGE='#ea580c',WDCYAN='#0891b2';
const wdText=(x,y,s,c='ts',tip)=>({type:'text',x,y,s,c,tip});
const wdArr=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'wdArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wdDouble=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'wdDoubleArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wdLine=(lines,color=WDGRAY,width=2.5,tip='',dash=false)=>({type:'wdLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash});
const wdWipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
function wdAxes(x,y,w,h,xlabel='x',ylabel='y',tip='',zero=true){return{type:'wdAxes',x,y,w,h,xlabel,ylabel,tip,zero}}
function wdWave(it){return{type:'wdWave',x0:90,cy:240,width:480,amp:62,lambda:190,time:0,period:1,dir:'right',phase:0,color:WDBLUE,strokeWidth:3.4,...it,tip:it.tip||'蓝色曲线是波的图像：某一时刻各质点偏离平衡位置的位移。'}}
function wdCard(x,y,w,h,s,sub,tip){return{type:'wdCard',x,y,w,h,s,sub,tip}}
function wdSineY(rx,lambda,time=0,dir='right',phase=0){return Math.sin(Math.PI*2*(rx/lambda+(dir==='left'?time:-time)+phase))}

chapter('1 · 先分清两种图像');
step(13,'绳上横波的照片和一个质点的振动记录，都可能画成正弦曲线。形状相似，物理意义却不同：先看横轴表示什么，再看图像研究的是“许多质点”还是“一个质点”。',(S,u)=>{
 wdWipe(S,u);
 add(S,seg(u,.03,.15),'frame1a',wdLine([[52,72],[328,72],[328,338],[52,338],[52,72]],WDGRAY,2,'左图：绳波某一时刻的快照。'));
 add(S,seg(u,.03,.15),'frame1b',wdLine([[352,72],[628,72],[628,338],[352,338],[352,72]],WDGRAY,2,'右图：一个质点在不同时刻的振动记录。'));
 add(S,seg(u,.08,.2),'wave1',wdWave({x0:78,cy:205,width:225,amp:55,lambda:150,particles:9,marks:[4],eq:true,eqDots:true,tip:'这是某一时刻绳上各质点位置的“合影”。'}));
 add(S,seg(u,.16,.3),'ax1b',wdAxes(390,205,205,165,'t','y','右图横轴是时间 t，纵轴是这个质点的位移 y。'));
 const pts=[];for(let k=0;k<=100;k++){const f=2*k/100;pts.push([390+205*f/2,205-55*Math.sin(Math.PI*2*(.25-f))])}
 add(S,seg(u,.16,.3),'vt1',wdLine([pts],WDPURPLE,3.3,'一个质点的 y-t 振动图像。','',false));
 const dotf=.25+seg(u,.35,.9)*.5;
 add(S,seg(u,.3,.42),'vdot1',{type:'wdSolid',x:390+205*dotf/2,y:205-55*Math.sin(Math.PI*2*(.25-dotf)),r:7,fill:WDCYAN,tip:'蓝绿色点表示右图所研究质点在当前时刻的记录；本步只比较图像意义，不与左图红色质点一一对应。'});
 add(S,seg(u,.25,.4),'lab1a',wdText(190,320,'照相式：同一时刻 · 各个质点','tm','波形图研究对象是介质中的许多质点。'));
 add(S,seg(u,.25,.4),'lab1b',wdText(490,320,'录像式：同一质点 · 各个时刻','tm','振动图像研究对象是一个选定质点。'));
 add(S,seg(u,.55,.78),'key1',wdCard(340,435,560,76,'先看横轴：x 还是 t','横轴不同，图像回答的问题就不同','这是本节一切读题的第一步。'));
 add(S,seg(u,.8,1),'note1',wdText(340,510,'两条曲线都可能像正弦，但“像”不代表意义相同','tm','形状相似是易混点，不是等同关系。'))});
step(13,'建立直角坐标系：横坐标 x 表示波传播方向上各质点的平衡位置，纵坐标 y 表示某一时刻质点偏离平衡位置的位移。规定向上为正、向下为负，把各点连起来，就得到这一时刻的波的图像，也叫波形图。',(S,u)=>{
 wdWipe(S,u);
 add(S,seg(u,.02,.12),'ax2',wdAxes(82,255,535,230,'x / 平衡位置','y / 位移','教材图3.2-2的坐标规定。'));
 add(S,seg(u,.08,.2),'wave2',wdWave({x0:100,cy:255,width:470,amp:72,lambda:210,particles:13,marks:[2,5,8],eq:false,eqDots:true,tip:'把同一时刻各质点的位置画在 Oxy 坐标平面内。'}));
 const xs=[100+470*2/12,100+470*5/12,100+470*8/12];
 xs.forEach((x,i)=>{
  const rx=x-100,yy=72*Math.sin(Math.PI*2*rx/210),py=255-yy;
  add(S,seg(u,.2+i*.1,.34+i*.1),'proj2'+i,wdLine([[x,255],[x,py]],i?WDGREEN:WDORANGE,1.8,'从平衡位置到质点位置的有向线段表示位移 y。',true));
  add(S,seg(u,.26+i*.1,.4+i*.1),'xlab2'+i,wdText(x,389,'x'+(i+1),'ts','横坐标是这个质点的平衡位置，不是它瞬时水平移动后的坐标。'));
 });
 add(S,seg(u,.42,.58),'yplus2',wdText(61,196,'+y','tm','向上位移取正。'));
 add(S,seg(u,.5,.66),'yminus2',wdText(61,315,'−y','tm','向下位移取负。'));
 add(S,seg(u,.6,.82),'def2',wdCard(340,445,570,74,'波形图 = 某一时刻各质点位移的集合','横轴 x：平衡位置 · 纵轴 y：偏离平衡位置的位移','教材对波的图像的定义。'));
 add(S,seg(u,.84,1),'warn2',wdText(340,515,'x 是平衡位置坐标；质点并不沿 x 方向随波迁移','tm','红色质点的水平坐标始终固定。'))});
step(13,'如果波的图像是正弦曲线，这样的波叫正弦波，也叫简谐波。可以证明，介质中有正弦波传播时，每个质点都在做简谐运动；但此时我们看到的仍是某一时刻的空间分布。',(S,u)=>{
 wdWipe(S,u);
 const q=seg(u,.08,.9)*.75;
 add(S,seg(u,.02,.12),'ax3',wdAxes(78,255,540,230,'x','y','简谐横波的波形图。'));
 add(S,seg(u,.06,.16),'wave3',wdWave({x0:100,cy:255,width:470,amp:74,lambda:190,time:q,particles:15,marks:[7],eq:false,eqDots:true,tip:'正弦波形随时间平移；这里先关注它的空间形状。'}));
 const rx=470*7/14,x=100+rx,y=255-74*wdSineY(rx,190,q,'right',0);
 add(S,seg(u,.22,.38),'guide3',wdLine([[x,105],[x,402]],WDRED,1.8,'红色虚线穿过标记质点的平衡位置。水平坐标不变。',true));
 add(S,seg(u,.34,.5),'shm3',wdDouble(x+24,181,x+24,329,WDRED,'质点做简谐运动','有正弦波传播时，介质质点做简谐运动。',x+116,343));
 let crestRx=190*(.25+q),crestX=100+((crestRx%190)+190)%190;
 while(crestX<145)crestX+=190;
 if(crestX<560)add(S,seg(u,.42,.56),'crest3',wdText(crestX,150,'波峰','tm','波形图上的最高处。'));
 add(S,seg(u,.5,.66),'amp3',wdDouble(590,255,590,181,WDPURPLE,'振幅 A','质点离开平衡位置的最大距离。',632,220));
 add(S,seg(u,.62,.84),'def3',wdCard(340,455,575,76,'正弦波（简谐波）：波形图是正弦曲线的波','介质质点做简谐运动，但这张图仍是空间快照','教材术语。'));
 add(S,seg(u,.84,1),'note3',wdText(340,520,'别把波形曲线当成某个质点的运动轨迹','tm','质点只在固定 x 附近上下往复。'))});
step(13,'把两种图像并排读：左边 y-x 图像回答“这一时刻，哪个位置的质点位移是多少”；右边 y-t 图像回答“这个选定质点，在各个时刻位移是多少”。一个像照相，一个像录像。',(S,u)=>{
 wdWipe(S,u);
 const q=.15+seg(u,.08,.9)*.9;
 add(S,seg(u,.02,.12),'frame4a',wdLine([[42,62],[330,62],[330,335],[42,335],[42,62]],WDGRAY,2,'y-x 波形图区域。'));
 add(S,seg(u,.02,.12),'frame4b',wdLine([[350,62],[638,62],[638,335],[350,335],[350,62]],WDGRAY,2,'y-t 振动图像区域。'));
 add(S,seg(u,.06,.16),'ax4a',wdAxes(70,205,230,160,'x','y','横轴是平衡位置 x。'));
 add(S,seg(u,.06,.16),'wave4',wdWave({x0:82,cy:205,width:210,amp:55,lambda:130,time:q,particles:9,marks:[4],eq:false,tip:'某一时刻，许多质点的位移分布。'}));
 add(S,seg(u,.06,.16),'ax4b',wdAxes(385,205,220,160,'t','y','横轴是时间 t。'));
 add(S,seg(u,.1,.2),'time4',{type:'wdTimeGraph',x:395,cy:205,width:200,amp:55,window:2,time:q,period:1,xphase:4*210/8/130,dir:'right',now:true,tip:'选定红色质点的 y-t 振动图像。'});
 add(S,seg(u,.24,.4),'lab4a',wdText(185,320,'y-x：各个质点 · 某一时刻','tm','波形图。'));
 add(S,seg(u,.24,.4),'lab4b',wdText(494,320,'y-t：某一质点 · 各个时刻','tm','振动图像。'));
 const rx4=4*210/8,xl4=82+rx4,ys4=205-55*wdSineY(rx4,130,q,'right',0),px4=395+200*q/2;
 add(S,seg(u,.42,.58),'sync4',wdArr(xl4+10,ys4,px4-10,ys4,WDGREEN,'同一红点','两边红色点表示同一质点同一时刻的位移。',(xl4+10-(px4-10))/2,-14));
 add(S,seg(u,.6,.82),'cmp4',wdCard(340,425,575,82,'读图先问两个问题','① 横轴是 x 还是 t？ ② 研究对象是许多质点还是一个质点？','教材强调波形图和振动图像意义不同。'));
 add(S,seg(u,.82,1),'photo4',wdText(340,500,'波形图是“照相式”的，振动图像是“录像式”的','th','教材中的形象表述。'))});

chapter('2 · 波长、周期和波速');
step(13,'在波的传播方向上，振动相位总是相同的两个相邻质点间的距离，叫作波长 λ。横波中，两个相邻波峰或两个相邻波谷之间的距离等于波长；纵波中，两个相邻密部或两个相邻疏部之间的距离也等于波长。',(S,u)=>{
 wdWipe(S,u);
 const q=.1+seg(u,.08,.86)*.55;
 add(S,seg(u,.02,.12),'ax5',wdAxes(70,250,550,230,'x','y','用正弦横波读波长。'));
 add(S,seg(u,.05,.14),'wave5',wdWave({x0:95,cy:250,width:486,amp:70,lambda:162,time:q,particles:19,marks:[3,9,15],eq:false,eqDots:true,tip:'三个红色质点相隔一个波长，运动步调完全一致。'}));
 const r1=486*3/18,r2=486*9/18,x1=95+r1,x2=95+r2;
 const y1=250-70*wdSineY(r1,162,q),y2=250-70*wdSineY(r2,162,q);
 add(S,seg(u,.18,.34),'same5',wdLine([[x1,y1],[x2,y2]],WDRED,1.8,'两个红色质点此刻位移相同；因为它们相差一个波长，任何时刻位移都相同。',true));
 add(S,seg(u,.28,.44),'sync5a',wdLine([[x1,125],[x1,372]],WDRED,1.5,'第一个质点只在固定 x 处上下振动。',true));
 add(S,seg(u,.34,.5),'sync5b',wdLine([[x2,125],[x2,372]],WDRED,1.5,'相隔 λ 的第二个质点与它同步。',true));
 add(S,seg(u,.42,.56),'sync5lab',wdText((x1+x2)/2,365,'这些红点同步上下','tm','相位相同的质点在任何时刻位移相同。'));
 add(S,seg(u,.44,.62),'lambda5',wdDouble(x1,405,x2,405,WDPURPLE,'波长 λ','在传播方向上，相位总相同的两个相邻质点间的距离。',(x1+x2)/2,429));
 add(S,seg(u,.58,.76),'crest5',wdText(505,125,'相邻波峰间距也是 λ','tm','横波中相邻波峰或相邻波谷的距离等于波长。'));
 add(S,seg(u,.72,.95),'def5',wdCard(340,488,585,72,'λ 是空间上的重复间隔','相位总相同 + 相邻，两个条件都要满足','教材波长定义。'))});
step(13,'波在介质中传播时，各质点的振动周期或频率都相同，并等于波源的周期或频率。经过一个周期 T，振动传播的距离正好是一个波长 λ，所以 v=λ/T；又因为 f=1/T，所以 v=fλ。',(S,u)=>{
 wdWipe(S,u);
 const q=seg(u,.08,.78);
 add(S,seg(u,.02,.12),'ax6',wdAxes(70,245,550,230,'x','y','一列向右传播的简谐波。'));
 add(S,seg(u,.05,.12),'ghost6',wdWave({x0:95,cy:245,width:490,amp:65,lambda:180,time:0,color:WDGRAY,strokeWidth:2.2,curveOpacity:.42,dash:true,tip:'灰色虚线是 t=0 的波形。'}));
 add(S,seg(u,.05,.12),'wave6',wdWave({x0:95,cy:245,width:490,amp:65,lambda:180,time:q,particles:19,marks:[5],eq:false,eqDots:true,tip:'蓝色实线是当前波形。时间增加一个周期，波形恰好平移一个波长。'}));
 const shift=180*q,c0=95+180*.25,c1=c0+shift;
 if(q>.03){
  add(S,seg(u,.18,.32),'shift6',wdArr(c0,105,c1,105,WDGREEN,'波形平移','波形如整体向右平移；平移距离 Δx=vΔt。',0,-14));
  add(S,seg(u,.3,.46),'dx6',wdDouble(c0,132,c1,132,WDGREEN,q>.96?'Δx = λ':'Δx = v t','一个周期内平移一个波长。',(c0+c1)/2,154));
 }
 const rx=490*5/18,xp=95+rx;
 add(S,seg(u,.35,.52),'fixed6',wdLine([[xp,115],[xp,365]],WDRED,1.8,'红色质点的平衡位置固定。',true));
 add(S,seg(u,.48,.64),'vib6',wdDouble(xp+22,180,xp+22,310,WDRED,'质点振动','质点周期也是 T，但它不随波移动。',xp+96,326));
 add(S,seg(u,.58,.76),'formula6',wdCard(340,430,570,74,'v = λ / T = f λ','T：周期 · f：频率 · f = 1/T','教材公式。'));
 add(S,seg(u,.78,1),'key6',wdText(340,505,'波形平移 λ 的时间 = 质点完成一次全振动的时间 T','tm','这把空间周期 λ 和时间周期 T 连起来。'))});
step(13,'机械波在介质中的传播速度由介质本身的性质决定，不同介质中波速不同；声速还与温度有关。0℃时，声波在空气中约 332 m/s，在水中约 1450 m/s，在铁中约 4900 m/s。',(S,u)=>{
 wdWipe(S,u);
 const rows=[
  ['空气','332 m/s',150,WDGRAY,.18],
  ['水','1450 m/s',235,WDBLUE,.48],
  ['铁','4900 m/s',320,WDORANGE,1],
  ['橡胶','30～50 m/s',405,WDPURPLE,.04]
 ];
 rows.forEach((r,i)=>{
  const yy=r[2];
  add(S,seg(u,.08+i*.12,.22+i*.12),'med7'+i,wdCard(145,yy,165,58,r[0],r[1],'0℃时声波在这种介质中的速度，取自教材表。'));
  add(S,seg(u,.18+i*.12,.34+i*.12),'bar7'+i,wdLine([[250,yy],[250+300*r[4],yy]],r[3],13,'条形长度按平方根压缩，只用于直观比较快慢，不能按长度直接读比值。'));
  add(S,seg(u,.28+i*.12,.44+i*.12),'barlab7'+i,wdText(610,yy,r[1],'tm','数值为教材表中 0℃ 时的声速或范围。'));
 });
 add(S,seg(u,.55,.74),'medium7',wdCard(340,475,565,66,'波速 v 由介质决定','声速还与温度有关；不是由波长或频率单独决定','教材结论。'));
 add(S,seg(u,.76,1),'note7',wdText(340,530,'条形长度已压缩；同频率波进入不同介质时，波长会随 v 改变','ts','本页先掌握：介质一变，波速通常变。'))});

chapter('3 · 波形怎样平移，方向怎样判断');
step(13,'波形随时间整体沿传播方向平移，Δx=vΔt；但每个质点的平衡位置不动，只在原地上下振动。蓝色实线是当前波形，灰色虚线是稍早波形：形状向右移，红色质点仍留在同一条竖线上。',(S,u)=>{
 wdWipe(S,u);
 const q=.34*seg(u,.08,.72);
 add(S,seg(u,.02,.1),'ax8',wdAxes(70,250,550,230,'x','y','右行波的波形平移。'));
 add(S,seg(u,.04,.1),'old8',wdWave({x0:95,cy:250,width:490,amp:66,lambda:180,time:0,color:WDGRAY,strokeWidth:2.2,curveOpacity:.48,dash:true,tip:'灰色虚线：较早时刻的波形。'}));
 add(S,seg(u,.04,.1),'new8',wdWave({x0:95,cy:250,width:490,amp:66,lambda:180,time:q,particles:19,marks:[8],eq:false,eqDots:true,tip:'蓝色实线：当前波形。'}));
 const rx=490*8/18,xp=95+rx,y0=250-66*wdSineY(rx,180,0),y1=250-66*wdSineY(rx,180,q);
 add(S,seg(u,.16,.32),'fix8',wdLine([[xp,115],[xp,382]],WDRED,1.8,'红色虚线是固定平衡位置。',true));
 add(S,seg(u,.24,.4),'oldp8',{type:'wdSolid',x:xp,y:y0,r:6,fill:'#94a3b8',label:'稍早',lx:xp-48,ly:y0-8,tip:'同一质点在较早时刻的位置。'});
 add(S,seg(u,.32,.48),'newp8',{type:'wdSolid',x:xp,y:y1,r:8,fill:WDRED,label:'现在',lx:xp+45,ly:y1+4,tip:'同一质点现在的位置。x 坐标没变。'});
 add(S,seg(u,.42,.58),'movep8',wdArr(xp+18,y0,xp+18,y1,WDRED,'','质点位移沿竖直方向改变。'));
 add(S,seg(u,.48,.64),'moveplab8',wdText(xp+92,132,'质点上下振动','tm','质点位移沿竖直方向改变，水平位置不变。'));
 const crest0=95+180*.25,crest1=crest0+180*q;
 add(S,seg(u,.55,.72),'movew8',wdArr(crest0,105,crest1,105,WDGREEN,'波形平移','相同相位的位置向右移动。',0,-14));
 add(S,seg(u,.68,.9),'key8',wdCard(340,455,575,74,'波形平移 ≠ 质点迁移','Δx = vΔt 描述波形；质点只在原平衡位置附近振动','本节判断题的底线。'));
 add(S,seg(u,.88,1),'note8',wdText(340,520,'看波形用“同一相位到了哪里”，看质点用“同一 x 怎样上下变”','tm','两条线索分开。'))});
step(13,'已知波向右传播，怎样判断质点下一时刻向哪边动？用微平移法：把波形沿传播方向向右平移极小一段，固定质点的 x 不变，比较它现在和下一时刻的纵坐标。P 处下一时刻更低，所以 P 向下；Q 处下一时刻更高，所以 Q 向上。',(S,u)=>{
 wdWipe(S,u);
 add(S,seg(u,.02,.1),'ax9',wdAxes(70,250,550,230,'x','y','右行波，用微平移法判断质点振动方向。'));
 add(S,seg(u,.05,.12),'now9',wdWave({x0:95,cy:250,width:490,amp:68,lambda:180,time:0,particles:25,eq:false,eqDots:true,tip:'蓝色实线：当前波形。'}));
 add(S,seg(u,.16,.32),'future9',wdWave({x0:95,cy:250,width:490,amp:68,lambda:180,time:.075,color:WDGREEN,strokeWidth:2.6,curveOpacity:.72,dash:true,tip:'绿色虚线：向右微平移后的下一时刻波形。'}));
 const pts=[['P',1.125],['Q',1.625]];
 pts.forEach((z,i)=>{
  const rx=z[1]*180,xp=95+rx,ynow=250-68*wdSineY(rx,180,0),ynext=250-68*wdSineY(rx,180,.075);
  add(S,seg(u,.28+i*.1,.42+i*.1),'px9'+i,wdLine([[xp,120],[xp,376]],i?WDPURPLE:WDRED,1.6,'固定质点的平衡位置。',true));
  add(S,seg(u,.34+i*.1,.48+i*.1),'pnow9'+i,{type:'wdSolid',x:xp,y:ynow,r:7,fill:i?WDPURPLE:WDRED,label:z[0],lx:xp-20,ly:ynow-8,tip:z[0]+' 质点当前位置。'});
  add(S,seg(u,.42+i*.1,.56+i*.1),'pnext9'+i,{type:'wdSolid',x:xp,y:ynext,r:5,fill:WDGREEN,tip:z[0]+' 质点下一时刻的位置，由绿色虚线在同一 x 处读出。'});
  add(S,seg(u,.5+i*.1,.66+i*.1),'pdir9'+i,wdArr(xp+15,ynow,xp+15,ynext,i?WDPURPLE:WDRED,z[0]+(ynext<ynow?' 向上':' 向下'),ynext<ynow?'纵坐标 y 增大，质点向上运动。':'纵坐标 y 减小，质点向下运动。',14,0));
 });
 add(S,seg(u,.62,.78),'method9',wdCard(340,440,570,72,'微平移法：波形先动，质点后读','沿传播方向平移一点点 → 固定 x → 比较新旧 y','这是可靠做法，不靠猜“上坡下坡”。'));
 add(S,seg(u,.78,1),'ans9',wdText(340,505,'本图：P 向下振动，Q 向上振动','th','结论由同一 x 处的新旧位移比较得到。'))});
step(13,'反过来，已知波形图和 P 正向上运动，也能推断传播方向。假设波向右，微平移后 P 应变低，和“向上”矛盾；假设波向左，微平移后 P 变高，符合条件。因此这列波向左传播。',(S,u)=>{
 wdWipe(S,u);
 const rx=1.125*120,xoff=rx;
 function mini(id,x0,cy,dir,color,label,ok){
  add(S,seg(u,.06,.16),id+'now',wdWave({x0,cy,width:210,amp:48,lambda:120,time:0,color:WDBLUE,strokeWidth:3,eq:true,tip:'蓝色实线：当前波形。'}));
  add(S,seg(u,ok?.38:.18,ok?.54:.34),id+'fut',wdWave({x0,cy,width:210,amp:48,lambda:120,time:.08,dir,color:ok?WDGREEN:WDRED,strokeWidth:2.4,curveOpacity:.75,dash:true,tip:'按假设方向微平移后的波形。'}));
  const xp=x0+xoff,ynow=cy-48*wdSineY(rx,120,0),shift=dir==='left'?+1:-1,ynext=cy-48*wdSineY(rx,120,.08,dir);
  add(S,seg(u,.18,.34),id+'line',wdLine([[xp,cy-73],[xp,cy+76]],WDRED,1.5,'P 的固定平衡位置。',true));
  add(S,seg(u,.2,.36),id+'p',{type:'wdSolid',x:xp,y:ynow,r:7,fill:WDRED,label:'P',lx:xp-20,ly:ynow-7,tip:'已知 P 正向上运动。'});
  add(S,seg(u,ok?.52:.32,ok?.68:.5),id+'next',{type:'wdSolid',x:xp,y:ynext,r:5,fill:ok?WDGREEN:WDRED,tip:'该假设下 P 的下一时刻位置。'});
  add(S,seg(u,.12,.28),id+'lab',wdText(x0+105,cy-103,label,'tm','一种传播方向假设。'));
 }
 add(S,seg(u,.02,.1),'frame10a',wdLine([[48,78],[326,78],[326,332],[48,332],[48,78]],WDGRAY,2,'假设波向右。'));
 add(S,seg(u,.02,.1),'frame10b',wdLine([[354,78],[632,78],[632,332],[354,332],[354,78]],WDGRAY,2,'假设波向左。'));
 mini('r10',70,205,'right',WDRED,'假设向右 → P 应变低',false);
 mini('l10',376,205,'left',WDGREEN,'假设向左 → P 应变高',true);
 add(S,seg(u,.36,.52),'given10',wdArr(178,320,178,270,WDRED,'已知：P 向上','题目给定的质点振动方向。',12,0));
 add(S,seg(u,.56,.72),'no10',wdCard(187,432,230,62,'向右假设：矛盾','预测 P 向下，不符合题意','排除。'));
 add(S,seg(u,.66,.84),'yes10',wdCard(493,432,230,62,'向左假设：符合','预测 P 向上，与题意一致','保留。'));
 add(S,seg(u,.82,1),'ans10',wdText(340,510,'所以这列波向左传播','th','反向判断也用微平移法。'))});
step(13,'教材“思考与讨论”问：知道 t=0 和 t=0.1 s 两时刻的波形，能否判定传播方向？仅凭这两张图不能。虚线既可以看成实线向左移了一小段，也可以看成向右移了接近一个波长；没有周期、波速或质点运动方向等额外信息，方向不能唯一确定。',(S,u)=>{
 wdWipe(S,u);
 add(S,seg(u,.02,.1),'ax11',wdAxes(70,240,550,220,'x','y','两个不同时刻的波形图。'));
 add(S,seg(u,.05,.12),'solid11',wdWave({x0:95,cy:240,width:490,amp:64,lambda:180,time:0,color:WDBLUE,strokeWidth:3.5,eq:true,tip:'实线：t=0 时刻波形。'}));
 add(S,seg(u,.12,.26),'dash11',wdWave({x0:95,cy:240,width:490,amp:64,lambda:180,time:.18,dir:'left',color:WDGREEN,strokeWidth:2.8,curveOpacity:.78,dash:true,tip:'虚线：t=0.1 s 时刻波形。'}));
 add(S,seg(u,.28,.44),'left11',wdArr(275,105,242.6,105,WDPURPLE,'向左移 Δx','一种可能的解释。',0,-14));
 add(S,seg(u,.4,.56),'right11',wdArr(300,132,448,132,WDORANGE,'向右移 λ−Δx','由于波形每隔 λ 重复，另一种解释也能得到同样虚线。',0,20));
 add(S,seg(u,.56,.72),'q11',wdCard(340,405,570,72,'只有两张时刻图，传播方向不能唯一确定','还要周期范围、波速或某质点振动方向等额外信息','教材“思考与讨论”的核心。'));
 add(S,seg(u,.72,.92),'multi11',wdText(340,465,'更一般地，平移量还可能相差整数个波长','tm','因此做题要看题目是否给出 T 与 Δt 的限制。'));
 add(S,seg(u,.86,1),'note11',wdText(340,520,'下一步例题加了条件：周期 T 大于 0.5 s','th','这个条件排除了多于一整波长的平移。'))});

chapter('4 · 教材例题与回顾');
step(13,'教材例题：实线是某时刻正弦波，经过 0.5 s 后为虚线，且 T＞0.5 s。图中波长 λ=24 cm。向左传播时波形移 6 cm，v=0.06/0.5=0.12 m/s，T=λ/v=2.0 s；向右传播时移 18 cm，v=0.18/0.5=0.36 m/s，T=λ/v≈0.67 s。',(S,u)=>{
 wdWipe(S,u);
 const x0=100,scale=7,cy=230,lam=24*scale;
 add(S,seg(u,.02,.1),'ax12',wdAxes(78,cy,455,205,'x / cm','y','教材图3.2-5的定量重绘。'));
 [0,12,24,36,48].forEach((cm,i)=>{
  const xx=x0+cm*scale;
  add(S,seg(u,.08,.2),'tick12'+i,wdLine([[xx,cy-4],[xx,cy+4]],WDGRAY,1.7,`${cm} cm 刻度。`));
  add(S,seg(u,.1,.22),'ticklab12'+i,wdText(xx,cy+23,String(cm),'tiny','横坐标单位 cm。'));
 });
 add(S,seg(u,.08,.18),'solid12',wdWave({x0,cy,width:48*scale,amp:58,lambda:lam,phase:-.5,time:0,color:WDBLUE,strokeWidth:3.4,eq:false,tip:'实线：某一时刻的波形。'}));
 add(S,seg(u,.16,.3),'dash12',wdWave({x0,cy,width:48*scale,amp:58,lambda:lam,phase:-.5,time:.25,dir:'left',color:WDGREEN,strokeWidth:2.8,curveOpacity:.8,dash:true,tip:'虚线：0.5 s 后的波形。'}));
 const p1=x0+18*scale,p2=x0+12*scale,p3=x0+36*scale;
 add(S,seg(u,.26,.4),'pk1',wdText(p1,142,'波峰1','tm','实线上的一个波峰。'));
 add(S,seg(u,.34,.48),'pk2',wdText(p2,112,'波峰2','tm','虚线上波峰1左侧最近的同相位位置。'));
 add(S,seg(u,.42,.56),'pk3',wdText(p3,112,'波峰3','tm','虚线上波峰1右侧最近的同相位位置。'));
 add(S,seg(u,.48,.62),'leftex12',wdDouble(p1,330,p2,330,WDPURPLE,'6 cm','向左传播时，波形移动 6 cm，即 λ/4。',(p1+p2)/2,352));
 add(S,seg(u,.56,.7),'rightex12',wdDouble(p1,360,p3,360,WDORANGE,'18 cm','向右传播时，波形移动 18 cm，即 3λ/4。',(p1+p3)/2,382));
 add(S,seg(u,.62,.78),'lam12',wdDouble(x0+12*scale,390,x0+36*scale,390,WDGREEN,'λ = 24 cm','相邻同相位点间距为一个波长。',x0+24*scale,410));
 add(S,seg(u,.7,.86),'leftans12',wdCard(180,470,285,74,'向左：v = 0.12 m/s','Δx=6 cm=0.06 m · T=λ/v=2.0 s','教材例题第(1)问。'));
 add(S,seg(u,.78,.94),'rightans12',wdCard(500,470,285,74,'向右：v = 0.36 m/s','Δx=18 cm=0.18 m · T=λ/v≈0.67 s','教材例题第(2)问。'))});
step(13,'回顾本节：波形图 y-x 是某一时刻各质点的位移，振动图像 y-t 是某一质点在各时刻的位移；波长 λ 是相位总相同的相邻质点间距；v=λ/T=fλ，波速由介质决定；判断质点振动方向时固定 x，用微平移法比较下一时刻位移。',(S,u)=>{
 wdWipe(S,u);
 add(S,seg(u,.03,.18),'sum13a',wdCard(172,135,270,86,'① 先认横轴','y-x：各质点某时刻；y-t：一质点各时刻','读图第一原则。'));
 add(S,seg(u,.16,.32),'sum13b',wdCard(508,135,270,86,'② 波长 λ','相位总相同的相邻质点间距','横波看峰谷、纵波看密疏，间距都是 λ。'));
 add(S,seg(u,.3,.46),'sum13c',wdCard(172,285,270,86,'③ v = λ/T = fλ','T、f 由波源定；v 由介质定','数量关系必须同时成立。'));
 add(S,seg(u,.44,.6),'sum13d',wdCard(508,285,270,86,'④ 微平移判方向','平移波形 → 固定 x → 比新旧 y','质点不随波迁移。'));
 add(S,seg(u,.6,.78),'mini13',wdWave({x0:145,cy:438,width:390,amp:34,lambda:150,time:.18,particles:17,marks:[8],eq:true,eqDots:true,tip:'最后再看一次：波形平移，红色质点只在固定位置上下振动。'}));
 const rx=390*8/16,xp=145+rx;
 add(S,seg(u,.66,.82),'fix13',wdLine([[xp,382],[xp,492]],WDRED,1.7,'红色质点的固定平衡位置。',true));
 add(S,seg(u,.78,1),'go13',wdText(340,523,'到实验台亲手调 v、f 和传播方向，核对每一个读数','tm','重点看 v=λf、波形平移和质点原地振动。'))});
