/* 波的形成 · 分步导览。所有绳波质点的水平坐标固定，只沿竖直方向振动；纵波弹簧圈只沿水平方向振动。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('wfArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.2" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('wfDoubleArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*11*ux+5*px} ${y+sgn*11*uy+5*py} L${x+sgn*11*ux-5*px} ${y+sgn*11*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+11*ux}" y1="${it.y1+11*uy}" x2="${it.x2-11*ux}" y2="${it.y2-11*uy}" stroke="${it.color}" stroke-width="3" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,'tm'):''}</g>`});
registerType('wfCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('wfRope',(it,T,o,tp)=>{
 const pts=[];
 for(let k=0;k<=Math.ceil((it.n-1)*5);k++){
  const q=Math.min(it.n-1,k/5),tau=it.time-it.lag*q;
  const yy=it.y-(tau>=0?it.amp*Math.sin(Math.PI*2*tau):0);
  pts.push([it.x0+it.dx*q,yy]);
 }
 let s=`<g${o}${tp}>`;
 if(it.base)s+=`<line x1="${it.x0-18}" y1="${it.y}" x2="${it.x0+it.dx*(it.n-1)+18}" y2="${it.y}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="6 6" opacity=".55"/>`;
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color||'#0284c7'}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
 for(let i=0;i<it.n;i++){
  const x=it.x0+it.dx*i,tau=it.time-it.lag*i,yy=it.y-(tau>=0?it.amp*Math.sin(Math.PI*2*tau):0);
  const special=(it.marks||[]).includes(i),fill=special?'#dc2626':(tau>=0?'#d97706':'#94a3b8');
  if(it.showEq)s+=`<circle cx="${x}" cy="${it.y}" r="2.2" fill="#64748b" opacity=".45"/>`;
  s+=`<circle cx="${x}" cy="${yy}" r="${special?7:5}" fill="${fill}" stroke="var(--surface)" stroke-width="1.2"><title>质点${i+1}</title></circle>`;
  if(it.labelEvery&&i%it.labelEvery===0)s+=T(x,it.y+(it.labelDy??58),String(i+1),'tiny');
 }
 if(it.front){
  const qf=it.time/it.lag;
  if(qf>=0&&qf<=it.n-1){
   const fx=it.x0+it.dx*qf;
   s+=`<line x1="${fx}" y1="${it.y-it.amp-26}" x2="${fx}" y2="${it.y+it.amp+26}" stroke="#059669" stroke-width="2.5" stroke-dasharray="7 5"/>`;
   if(it.frontLabel)s+=T(fx,it.y-it.amp-39,it.frontLabel,'ts');
  }
 }
 return s+'</g>'});
registerType('wfPulse',(it,T,o,tp)=>{
 const pts=[];
 for(let k=0;k<=140;k++){
  const q=(it.n-1)*k/140,z=(q-it.center)/it.width;
  pts.push([it.x0+it.dx*q,it.y-it.sign*it.amp*Math.exp(-z*z)]);
 }
 let s=`<g${o}${tp}><line x1="${it.x0-15}" y1="${it.y}" x2="${it.x0+it.dx*(it.n-1)+15}" y2="${it.y}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="6 6" opacity=".5"/><polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#0284c7" stroke-width="3.4" stroke-linecap="round"/>`;
 for(let i=0;i<it.n;i++){
  const z=(i-it.center)/it.width,yy=it.y-it.sign*it.amp*Math.exp(-z*z),x=it.x0+it.dx*i;
  const mark=i===it.mark;
  s+=`<circle cx="${x}" cy="${yy}" r="${mark?7:4.8}" fill="${mark?'#dc2626':'#d97706'}" stroke="var(--surface)" stroke-width="1.1"/>`;
 }
 return s+'</g>'});
registerType('wfLong',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 const xs=[],ends=[];
 for(let i=0;i<it.n;i++){
  const tau=it.time-it.lag*i,disp=tau>=0?it.amp*Math.sin(Math.PI*2*tau):0;
  xs.push(it.x0+it.dx*i+disp);ends.push(disp);
 }
 s+=`<line x1="${it.x0-22}" y1="${it.y+34}" x2="${it.x0+it.dx*(it.n-1)+28}" y2="${it.y+34}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="6 6" opacity=".5"/>`;
 s+=`<polyline points="${xs.map((x,i)=>`${x.toFixed(2)},${it.y}`).join(' ')}" fill="none" stroke="#64748b" stroke-width="1.4" opacity=".38"/>`;
 for(let i=0;i<it.n;i++){
  const xeq=it.x0+it.dx*i,x=xs[i],special=(it.marks||[]).includes(i),active=it.time-it.lag*i>=0;
  s+=`<line x1="${xeq}" y1="${it.y+27}" x2="${xeq}" y2="${it.y+40}" stroke="#64748b" stroke-width="1.4" opacity=".45"/>`;
  s+=`<ellipse cx="${x}" cy="${it.y}" rx="6.2" ry="${it.ry||18}" fill="${special?'#dc2626':'none'}" fill-opacity="${special?'.28':'0'}" stroke="${special?'#dc2626':active?'#0284c7':'#94a3b8'}" stroke-width="${special?3.2:2.4}"/>`;
  if(it.labelEvery&&i%it.labelEvery===0)s+=T(xeq,it.y+55,String(i+1),'tiny');
 }
 if(it.denseLabels&&xs.length>2){
  const shownD=new Set(),shownR=new Set(),eps=.18;
  const put=(q,kind)=>{
   if(q<0||q>it.n-1)return;
   const ii=Math.max(0,Math.min(it.n-2,Math.round(q-.5)));
   if(it.time-it.lag*ii<0||it.time-it.lag*(ii+1)<0)return;
   const d=xs[ii+1]-xs[ii];
   if(kind==='d'&&d>=it.dx-eps)return;
   if(kind==='r'&&d<=it.dx+eps)return;
   const bag=kind==='d'?shownD:shownR;
   if(bag.size>=3||bag.has(ii))return;
   bag.add(ii);
   const xm=(xs[ii]+xs[ii+1])/2;
   s+=T(xm,it.y+(kind==='d'?-36:45),kind==='d'?'密部':'疏部','tm');
  };
  for(let m=0;m<=Math.ceil(it.time)+1;m++){
   put((it.time-m)/it.lag,'d');
   put((it.time-m-.5)/it.lag,'r');
  }
  const edge=(kind)=>{
   const bag=kind==='d'?shownD:shownR;
   if(bag.size)return;
   let bi=-1,bd=kind==='d'?1e9:-1e9;
   for(let i=0;i<it.n-1;i++){
    if(it.time-it.lag*i<0||it.time-it.lag*(i+1)<0)continue;
    const d=xs[i+1]-xs[i];
    if((kind==='d'&&d<bd)||(kind==='r'&&d>bd)){bd=d;bi=i}
   }
   if(bi>=0&&((kind==='d'&&bd<it.dx-eps)||(kind==='r'&&bd>it.dx+eps)))put(bi+.5,kind);
  };
  edge('d');edge('r');
 }
 if(it.front){
  const qf=it.time/it.lag;
  if(qf>=0&&qf<=it.n-1){const fx=it.x0+it.dx*qf;s+=`<line x1="${fx}" y1="${it.y-35}" x2="${fx}" y2="${it.y+35}" stroke="#059669" stroke-width="2.5" stroke-dasharray="7 5"/>${it.frontLabel?T(fx,it.y-48,it.frontLabel,'ts'):''}`}
 }
 return s+'</g>'});
registerType('wfSpeaker',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y-34}" width="42" height="68" rx="7" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="2"/><path d="M${it.x+42} ${it.y-18} L${it.x+72} ${it.y-34} L${it.x+72} ${it.y+34} L${it.x+42} ${it.y+18} Z" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="2"/><circle cx="${it.x+18}" cy="${it.y}" r="10" fill="none" stroke="var(--border-strong)" stroke-width="2"/></g>`);

const WFAMBER='#d97706',WFBLUE='#0284c7',WFGREEN='#059669',WFRED='#dc2626',WFPURPLE='#7c3aed',WFGRAY='#64748b',WFORANGE='#ea580c',WFCYAN='#0891b2';
const wfArrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'wfArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wfDouble=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'wfDoubleArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wfText=(x,y,s,c='ts',tip)=>({type:'text',x,y,s,c,tip});
const wfWipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
function wfPerson(cx,cy,fill,label,tip){
 return `<g><circle cx="${cx}" cy="${cy-18}" r="8" fill="${fill}"/><line x1="${cx}" y1="${cy-10}" x2="${cx}" y2="${cy+17}" stroke="${fill}" stroke-width="5" stroke-linecap="round"/></g>`;
}
registerType('wfPerson',(it,T,o,tp)=>`<g${o}${tp}>${wfPerson(it.x,it.y,it.fill)}${it.label?T(it.x,it.y+42,it.label,'ts'):''}</g>`,{centered:true});

function rope(it){return {type:'wfRope',x0:90,y:250,dx:28,n:20,amp:44,time:0,lag:.12,color:WFBLUE,base:true,...it,tip:it.tip||'绳上一排质点。每个质点的水平位置固定，只在各自平衡位置附近上下振动。'}}
function longSpring(it){return {type:'wfLong',x0:105,y:250,dx:28,n:18,amp:9,time:0,lag:.13,ry:18,...it,tip:it.tip||'把弹簧圈看成一排质点。它们只沿弹簧轴线左右振动，水平平衡位置不随波迁移。'}}

chapter('1 · 波从哪里来');
step(13,'艺术体操中，运动员抖动彩带的一端，彩带随之波浪翻卷。问题很直接：彩带上的波浪向前传播时，彩带上的每个点也在向前运动吗？',(S,u)=>{
 wfWipe(S,u);
 const cx=135,cy=245,sw=Math.sin(seg(u,.1,.9)*Math.PI*2)*24;
 add(S,seg(u,.03,.16),'hand1',{type:'wfPerson',x:78,y:315,fill:WFGRAY,label:'运动员',tip:'手握彩带一端，使端点上下振动。'});
 add(S,seg(u,.05,.18),'arm1',{type:'lines',lines:[[[83,306],[95,290]]],color:WFGRAY,width:4,x:83,y:290,w:12,h:16,tip:'手臂握住细棒，避免装置悬空。'});
 const pts=[];for(let i=0;i<=70;i++){const q=i/70,x=118+440*q,env=Math.exp(-2.2*q),phase=seg(u,.12,.95)*Math.PI*2-q*7.5;pts.push([x,245+Math.sin(phase)*58*env+sw*.12*(1-q)])}
 add(S,seg(u,.08,.22),'stick1',{type:'lines',lines:[[[95,290],pts[0]]],color:WFGRAY,width:3,x:95,y:Math.min(290,pts[0][1]),w:24,h:Math.abs(290-pts[0][1])+2,tip:'手持细棒带动彩带端点；细棒端点与彩带端点接触。'});
 add(S,seg(u,.1,.24),'ribbon1',{type:'lines',lines:[pts],color:WFPURPLE,width:5,x:118,y:170,w:445,h:150,tip:'紫色曲线表示彩带某一时刻的形状。'});
 const mi=34,mark=pts[mi];
 add(S,seg(u,.32,.48),'mark1',{type:'solid',x:mark[0],y:mark[1],r:8,fill:WFRED,label:'彩带上的一点',lx:mark[0]+52,ly:mark[1]-28,tip:'盯住这一点：波形向右时，它是否也向右跑？'});
 add(S,seg(u,.48,.66),'wavego1',wfArrow(330,145,500,145,WFGREEN,'波形向右','看到的是凸起、凹下的形状向右传播。',0,-14));
 add(S,seg(u,.62,.86),'q1',{type:'wfCard',x:340,y:452,w:530,h:74,s:'彩带上的每个点也在向前运动吗？',sub:'先猜想，再用绳上的红色标记检验',tip:'这是教材本节开头的核心问题。'})});
step(13,'取一条较长的软绳，向上抖动一次，凸起向右传去；向下抖动一次，凹下也向右传去。在绳上做红色标记会发现：标记只在原处上下动，没有跟着波向绳的另一端移动。',(S,u)=>{
 wfWipe(S,u);
 const q=seg(u,.08,.82),center=-1.5+q*23.5;
 add(S,seg(u,.02,.12),'rope2up',{type:'wfPulse',x0:118,y:174,dx:21,n:22,amp:42,width:2.1,center,sign:1,mark:10,tip:'向上抖动一次形成的凸起脉冲沿绳向右传播。红色标记是同一个质点。'});
 add(S,seg(u,.16,.28),'rope2down',{type:'wfPulse',x0:118,y:312,dx:21,n:22,amp:42,width:2.1,center,sign:-1,mark:10,tip:'向下抖动一次形成的凹下脉冲沿绳向右传播。这是另一次演示，不是上一列波突然翻身。'});
 add(S,seg(u,.08,.2),'hand2up',{type:'solid',x:111,y:174,r:7,fill:WFGRAY,tip:'手握绳端；圆点与绳端接触。'});
 add(S,seg(u,.16,.28),'hand2down',{type:'solid',x:111,y:312,r:7,fill:WFGRAY,tip:'手握绳端；圆点与绳端接触。'});
 add(S,seg(u,.16,.3),'uplab2',wfText(71,142,'向上抖一下','tm','形成向右传播的凸起。'));
 add(S,seg(u,.28,.42),'downlab2',wfText(71,280,'向下抖一下','tm','形成向右传播的凹下。'));
 add(S,seg(u,.42,.58),'go2',wfArrow(245,88,505,88,WFGREEN,'凸起和凹下都向右传播','传播的是绳子的形状和振动状态。',0,-16));
 const mx=118+21*10;
 add(S,seg(u,.52,.68),'eq2',{type:'lines',lines:[[[mx,118],[mx,355]]],color:WFRED,width:1.8,dash:true,x:mx,y:118,w:2,h:237,tip:'红色虚线穿过标记质点的平衡位置；它的水平坐标始终不变。'});
 add(S,seg(u,.64,.86),'noMove2',{type:'wfCard',x:345,y:455,w:535,h:72,s:'红色标记只在原处上下振动',sub:'它没有随波向绳的另一端移动',tip:'教材演示的直接观察结论。'})});
step(13,'彩带、绳子上发生的事有共同本质：一个地方的振动，带动相邻地方也跟着振动。振动的传播称为波动，简称波。机械波的形成离不开波源和能够传播振动的介质。',(S,u)=>{
 wfWipe(S,u);
 add(S,seg(u,.03,.15),'source3',{type:'wfPerson',x:105,y:296,fill:WFGRAY,label:'波源',tip:'最先开始振动的物体或物体的一部分。'});
 add(S,seg(u,.13,.28),'up3',wfArrow(140,210,140,275,WFORANGE,'振动','波源提供持续的机械振动。',14,0));
 const xs=[220,292,364,436,508];
 xs.forEach((x,i)=>{
  const yy=250+Math.sin(Math.max(0,seg(u,.2+i*.09,.62+i*.09))*Math.PI)*-28;
  add(S,seg(u,.14+i*.08,.28+i*.08),'m3'+i,{type:'solid',x,y:yy,r:12,fill:i?WFAMBER:WFRED,label:i?'':'相邻质点',lx:x,ly:300,tip:'介质中的一个质点。近处质点先动，再带动远处质点。'});
  if(i)add(S,seg(u,.12+i*.08,.22+i*.08),'link3'+i,{type:'lines',lines:[[[xs[i-1]+12,250],[x-12,250]]],color:WFGRAY,width:2.3,x:xs[i-1]+12,y:248,w:x-xs[i-1]-24,h:4,tip:'短连线表示相邻质点之间的相互作用。'});
 });
 add(S,seg(u,.48,.68),'def3',{type:'wfCard',x:340,y:390,w:540,h:68,s:'振动的传播称为波动，简称波',sub:'机械波需要波源，也需要介质',tip:'教材定义。'});
 add(S,seg(u,.7,.95),'need3',wfText(340,485,'波源：最先振动 · 介质：绳、弹簧、水、空气等','tm','机械振动在介质中传播，形成机械波。'))});

chapter('2 · 绳波怎样形成');
step(13,'绳子是有弹性的物体。把一条绳子分成一个个小段，每段看成一个质点；相邻质点之间有弹性作用，一个质点动起来，就会带动旁边的质点。',(S,u)=>{
 wfWipe(S,u);
 const xs=[];for(let i=0;i<15;i++)xs.push(110+i*32);
 add(S,seg(u,.03,.15),'base4',{type:'lines',lines:[[[88,245],[592,245]]],color:WFGRAY,width:2.5,x:88,y:245,w:504,h:3,tip:'先把拉平的绳子的分段位置画出来。'});
 xs.forEach((x,i)=>{
  const wob=i===4?-24*Math.sin(seg(u,.48,.9)*Math.PI*2):0;
  add(S,seg(u,.1+i*.018,.22+i*.018),'p4'+i,{type:'solid',x,y:245+wob,r:8,fill:i===4?WFRED:WFAMBER,label:i===4?'质点':'',lx:x,ly:286,tip:'把绳的一小段看成一个质点。质点有自己的平衡位置。'});
  if(i)add(S,seg(u,.16+i*.015,.25+i*.015),'c4'+i,{type:'lines',lines:[[[xs[i-1]+8,245],[x-8,245]]],color:WFBLUE,width:2.3,x:xs[i-1]+8,y:243,w:x-xs[i-1]-16,h:4,tip:'连线表示相邻质点之间的弹性作用，不是另画一根杆。'});
 });
 add(S,seg(u,.38,.66),'pull4',wfDouble(xs[3]+3,210,xs[5]-3,210,WFGREEN,'带动两侧相邻质点','中间质点通过弹性作用带动左右相邻质点。',xs[5]+88,198));
 add(S,seg(u,.72,.95),'key4',{type:'wfCard',x:340,y:435,w:520,h:72,s:'介质不是一整块“刚体”',sub:'相邻质点依次带动，振动才能传出去',tip:'这是理解波形成机制的模型。'})});
step(13,'灵魂画面来了：左端质点先上下振动，依次牵动后面的质点。后一个总比前一个迟一些开始振动；绿色线标出振动传到的最前位置。请注意，每个质点的水平位置始终不变。',(S,u)=>{
 wfWipe(S,u);
 const time=.08+seg(u,.08,.9)*2.25;
 add(S,seg(u,.02,.1),'rope5',rope({time,lag:.16,n:20,amp:45,y:245,marks:[7],front:true,frontLabel:'振动传到这里',showEq:true,tip:'一排质点依次起振。红色质点被特别标记，它的水平坐标固定。'}));
 const xi=90+28*7,tau=time-.16*7,yi=245-(tau>=0?45*Math.sin(Math.PI*2*tau):0);
 add(S,seg(u,.18,.36),'guide5',{type:'lines',lines:[[[xi,145],[xi,350]]],color:WFRED,width:1.8,dash:true,x:xi,y:145,w:2,h:205,tip:'红色虚线是标记质点的竖直振动线。它不会水平移动。'});
 add(S,seg(u,.3,.48),'updown5',wfDouble(xi+22,165,xi+22,320,WFRED,'只上下振动','质点运动方向：竖直方向往复。',xi+92,340));
 add(S,seg(u,.46,.62),'right5',wfArrow(170,105,500,105,WFGREEN,'波向右传播','绿色波前向右推进；质点并不向右迁移。',0,-14));
 const lagTxt=time>.16*7?'已经起振':'尚未起振';
 add(S,seg(u,.65,.88),'lag5',{type:'wfCard',x:345,y:450,w:525,h:72,s:`红色质点：${lagTxt}，水平位置仍不变`,sub:'后面的质点总比前面的迟一些开始振动',tip:'波形推进只是各质点相位滞后的整体效果。'})});
step(13,'连续上下抖动绳端，就形成凹凸相间的波形。同一时刻，各质点处在振动的不同阶段；把这些位置连起来，看到的就是一列向右传播的横波：质点上下振动，波向右传播，二者方向互相垂直。',(S,u)=>{
 wfWipe(S,u);
 const time=.7+seg(u,.05,.92)*1.5;
 add(S,seg(u,.02,.1),'rope6',rope({time,lag:.15,n:22,dx:25,amp:43,y:250,marks:[9],showEq:true,tip:'连续正弦驱动的绳波。波形向右推进，质点仍只上下振动。'}));
 const crestX=90+25*(time/.15%1+4*Math.floor((time/.15)/4));
 /* 用实际曲线找当前视野中的一个波峰与一个波谷，避免标错。 */
 let crest=[0,1e9],trough=[0,-1e9];
 for(let k=0;k<=500;k++){const q=21*k/500,tau=time-.15*q;if(tau<0)continue;const yy=250-43*Math.sin(Math.PI*2*tau),x=90+25*q;if(yy<crest[1])crest=[x,yy];if(yy>trough[1])trough=[x,yy]}
 add(S,seg(u,.3,.46),'crest6',wfText(crest[0],crest[1]-28,'波峰','tm','横波中凸起的最高处叫波峰。'));
 add(S,seg(u,.42,.58),'trough6',wfText(trough[0],trough[1]+29,'波谷','tm','横波中凹下的最低处叫波谷。'));
 add(S,seg(u,.52,.68),'vib6',wfDouble(625,165,625,320,WFRED,'质点上下振动','振动方向沿竖直方向往复。',594,345));
 add(S,seg(u,.6,.76),'prop6',wfArrow(210,105,465,105,WFGREEN,'波向右传播','传播方向沿绳向右。',0,-14));
 add(S,seg(u,.76,1),'key6',{type:'wfCard',x:340,y:455,w:535,h:70,s:'波形前进 ≠ 质点前进',sub:'横波：质点振动方向与波传播方向互相垂直',tip:'凸起最高处叫波峰，凹下最低处叫波谷；波形前进不是质点前进。'})});
step(13,'为什么波形会向右“跑”？因为右边质点重复左边质点的运动，但时间晚一些。盯住红色质点：它到达最高点、回到平衡位置、到达最低点的过程，会被右侧质点稍晚重复。',(S,u)=>{
 wfWipe(S,u);
 const time=.7+seg(u,.06,.9)*1.1;
 add(S,seg(u,.02,.1),'rope7',rope({time,lag:.18,n:19,dx:27,amp:42,y:245,marks:[5,8],showEq:true,tip:'两个红色质点相隔三个间隔。右侧红色质点的运动比左侧滞后。'}));
 const xL=90+27*5,xR=90+27*8,tauL=time-.18*5,tauR=time-.18*8;
 const yL=245-(tauL>=0?42*Math.sin(Math.PI*2*tauL):0),yR=245-(tauR>=0?42*Math.sin(Math.PI*2*tauR):0);
 add(S,seg(u,.16,.32),'pair7',{type:'lines',lines:[[[xL,yL],[xR,yR]]],color:WFPURPLE,width:1.8,dash:true,x:Math.min(xL,xR),y:Math.min(yL,yR),w:Math.abs(xR-xL),h:Math.abs(yR-yL)||2,tip:'紫色虚线连接两个被标记质点当前的位置。'});
 add(S,seg(u,.28,.46),'l7',wfText(xL,345,'先动','tm','左侧标记质点先开始振动。'));
 add(S,seg(u,.4,.56),'r7',wfText(xR,345,'晚一些重复','tm','右侧标记质点以相同方式振动，但相位落后。'));
 add(S,seg(u,.55,.75),'phase7',{type:'wfCard',x:345,y:430,w:530,h:74,s:'“滞后”不是不动，而是晚一点做同样的振动',sub:'一排相位依次错开，波形就显得向前推进',tip:'相位差的具体描述将在下一节学习。'});
 add(S,seg(u,.78,1),'warn7',wfText(340,505,'判断质点运动，看同一质点前后时刻；判断波传播，看同一振动状态到了哪里','tm','两条观察线索不能混。'))});
step(13,'用教材练习的数值核对滞后关系：质点1在 t=0 开始向上运动；t=T/4 时质点1到达最上方，质点5开始向上运动。因此相邻质点起振时间相差 T/16。动画推进到 t=T，观察质点8、12、16依次被带动。本步骤规定向上为质点振动位移的正方向。',(S,u)=>{
 wfWipe(S,u);
 const time=.02+seg(u,.08,.9)*.98;
 add(S,seg(u,.02,.08),'rope8',rope({x0:76,dx:29,n:20,y:250,amp:42,time,lag:1/16,marks:[0,4,7,11,15],labelEvery:1,labelDy:70,showEq:true,front:true,frontLabel:'起振位置',tip:'按教材练习关系绘制：相邻质点起振时间相差 T/16。标记的是质点1、5、8、12、16。'}));
 const frac=time<.249?'0 → T/4':time<.499?'T/4 → T/2':time<.749?'T/2 → 3T/4':'3T/4 → T';
 add(S,seg(u,.12,.25),'time8',{type:'wfCard',x:150,y:105,w:185,h:52,s:`t / T = ${xf(time)}`,sub:frac,tip:'时间按周期 T 计。'});
 add(S,seg(u,.24,.42),'fact8',wfText(490,105,'相邻起振时间：T/16','tm','因为 T/4 内振动从质点1传到质点5，相隔4个间隔。'));
 add(S,seg(u,.42,.62),'half8',{type:'wfCard',x:340,y:415,w:570,h:62,s:'到 t=T/2 时：质点8位移为正，正在向上运动',sub:'到 3T/4 时：质点8正位移向下运动，质点12正位移向上运动，质点16静止',tip:'这些是按教材练习算出的对应时刻状态，不是任意当前时刻的状态。'});
 add(S,seg(u,.66,.94),'full8',{type:'wfCard',x:340,y:495,w:570,h:62,s:'到 t=T 时：质点8负位移向下运动，质点12正位移向下运动',sub:'质点16正位移向上运动——“后一个总比前一个迟一些”',tip:'这里的向上、向下指质点振动方向，不是波传播方向；位移正负按向上为正。'})});

chapter('3 · 纵波与声波');
step(13,'换一根长而软的弹簧，水平放在光滑平面上，在左端沿弹簧轴线不断推、拉。弹簧圈密集部分和稀疏部分交替向右传播，形成与横波不一样的波。本步骤规定向右为质点振动位移的正方向。',(S,u)=>{
 wfWipe(S,u);
 const time=.15+seg(u,.07,.92)*2.15;
 add(S,seg(u,.02,.1),'spring10',longSpring({time,lag:.16,n:20,dx:25,amp:8,y:250,marks:[7],front:true,frontLabel:'振动传到',denseLabels:true,tip:'弹簧纵波。每个弹簧圈只沿水平方向左右振动；密部和疏部向右传播。'}));
 add(S,seg(u,.12,.26),'hand10',{type:'wfPerson',x:43,y:320,fill:WFGRAY,tip:'手在左端沿弹簧轴线方向推、拉。'});
 add(S,seg(u,.22,.38),'push10',wfArrow(83,205,128,205,WFORANGE,'推','向右推时，近端弹簧圈先被压缩。',0,-14));
 add(S,seg(u,.32,.48),'pull10',wfArrow(128,296,83,296,WFCYAN,'拉','向左拉时，近端弹簧圈变疏。',0,16));
 add(S,seg(u,.52,.68),'go10',wfArrow(250,105,500,105,WFGREEN,'疏密状态向右传播','传播的是压缩、稀疏的状态。',0,-14));
 const xi=105+25*7;
 add(S,seg(u,.64,.82),'fix10',wfText(340,445,'红色弹簧圈只左右往复，平衡位置仍在原处','th','纵波中介质质点同样不随波迁移。'))});
step(13,'纵波中，质点的振动方向与波的传播方向在同一直线上。发声体振动时在空气中产生的声波就是纵波：空气被交替压缩、变疏，疏密相间的状态向外传播。质点分布最密处叫密部，最疏处叫疏部。',(S,u)=>{
 wfWipe(S,u);
 add(S,seg(u,.03,.14),'speaker11',{type:'wfSpeaker',x:52,y:245,tip:'扬声器或音叉示意。发声体振动推动邻近空气。'});
 const time=.5+seg(u,.08,.92)*2.1;
 add(S,seg(u,.1,.2),'air11',longSpring({x0:160,dx:24,n:18,amp:7,y:245,ry:9,time,lag:.17,denseLabels:true,marks:[8],front:false,tip:'圆点示意空气质点。每个质点沿水平方向往复，密集与稀疏状态向右传播。'}));
 add(S,seg(u,.26,.4),'move11',wfArrow(150,155,205,155,WFORANGE,'发声体推拉空气','振动的发声体交替压缩、稀疏邻近空气。',4,-14));
 add(S,seg(u,.43,.6),'prop11',wfArrow(300,105,535,105,WFGREEN,'声波向右传播','疏密相间的状态向外传播。',0,-14));
 add(S,seg(u,.58,.78),'def11',{type:'wfCard',x:340,y:415,w:560,h:76,s:'纵波：质点振动方向与波传播方向在同一直线上',sub:'密部：质点分布最密 · 疏部：质点分布最疏',tip:'教材定义；声波不仅能在空气中传播，也能在液体、固体中传播。'});
 add(S,seg(u,.8,1),'note11',wfText(340,490,'空气质点仍在各自平衡位置附近来回，并没有随声音一路跑到远处','tm','声音传递的是振动状态和能量。'))});

chapter('4 · 机械波传递什么');
step(13,'绳、弹簧、水、空气等是波借以传播的物质，叫介质。组成介质的质点之间有相互作用，一个质点的振动会引起相邻质点的振动。机械振动在介质中传播，形成机械波。',(S,u)=>{
 wfWipe(S,u);
 const rows=[
  ['绳',170,'横波：质点上下振动'],
  ['弹簧',270,'纵波：质点左右振动'],
  ['水面',370,'水波、声波也借介质传播']
 ];
 rows.forEach((r,i)=>{
  const yy=r[1];
  add(S,seg(u,.06+i*.12,.2+i*.12),'med12'+i,{type:'wfCard',x:145,y:yy,w:150,h:54,s:r[0],tip:'介质示例。'});
  if(i<2){
   if(i===0)add(S,seg(u,.18+i*.12,.32+i*.12),'wave12'+i,rope({x0:255,y:yy,dx:18,n:13,amp:20,time:1+seg(u,.2,.9)*.6,lag:.18,base:false,tip:r[2]}));
   else add(S,seg(u,.18+i*.12,.32+i*.12),'wave12'+i,longSpring({x0:265,y:yy,dx:18,n:12,amp:5,ry:10,time:1+seg(u,.2,.9)*.6,lag:.18,denseLabels:false,tip:r[2]}));
  }else{
   add(S,seg(u,.18+i*.12,.32+i*.12),'water12',{type:'lines',lines:[[[255,yy+15],[545,yy+15]]],color:WFBLUE,width:3,x:255,y:yy,w:290,h:2,tip:'水面或空气都可以作为传播机械波的介质。'});
   const wpts=[];for(let k=0;k<=80;k++){const q=k/80;wpts.push([255+290*q,yy-9*Math.sin(q*Math.PI*5-seg(u,.3,.9)*Math.PI*2)])}
   add(S,seg(u,.2+i*.12,.34+i*.12),'surf12',{type:'lines',lines:[wpts],color:WFBLUE,width:3,x:255,y:yy-10,w:290,h:20,tip:'水面波形示意。这里只表示波借水面传播，不把水面质点简化成单纯上下振动。'});
  }
  add(S,seg(u,.3+i*.12,.48+i*.12),'cap12'+i,wfText(590,yy+(i===2?28:0),r[2].split('：')[0],'ts',r[2]));
 });
 add(S,seg(u,.72,.95),'def12',{type:'wfCard',x:340,y:480,w:575,h:66,s:'机械振动在介质中传播，形成机械波',sub:'波源 + 介质 + 质点间相互作用',tip:'教材定义。'})});
step(13,'介质本身并不随波一起传播，传播的是振动这种运动形式。介质中本来静止的质点随波的传来而振动，说明它获得了能量；能量从波源通过前面的质点依次传来。波还能传递信息，例如语言交流利用声波。',(S,u)=>{
 wfWipe(S,u);
 const time=.5+seg(u,.05,.9)*1.5;
 add(S,seg(u,.02,.1),'rope13',rope({time,lag:.16,n:19,dx:27,amp:40,y:235,marks:[10],showEq:true,tip:'绳波传播时，质点不随波迁移。'}));
 const qf=time/.16,fx=90+27*Math.min(18,qf);
 add(S,seg(u,.15,.32),'energy13',wfArrow(120,125,430,125,WFGREEN,'能量随振动状态传出','能量从波源通过前面的质点依次传来。',0,-14));
 add(S,seg(u,.32,.5),'still13',{type:'wfCard',x:165,y:430,w:235,h:76,s:'不迁移',sub:'介质质点仍在原处附近振动',tip:'这是机械波的重要特征。'});
 add(S,seg(u,.48,.68),'energyCard13',{type:'wfCard',x:420,y:430,w:235,h:76,s:'传能量',sub:'原来静止的质点开始振动，说明获得能量',tip:'波是传递能量的一种方式。'});
 add(S,seg(u,.66,.86),'info13',{type:'wfCard',x:575,y:500,w:165,h:62,s:'也传信息',sub:'语言交流利用声波',tip:'教材举例：我们用语言交流，就是利用声波传递信息。'});
 add(S,seg(u,.86,1),'sum13',wfText(210,510,'传播：振动形式 + 能量 + 信息','tm','介质本身不随波一起传播。'))});
step(13,'最后把两个速度分开：波传播速度描述“振动状态”在介质中前进的快慢；质点振动速度描述某个质点绕平衡位置往复运动的快慢。质点在平衡位置附近时振动最快，在最高、最低处瞬时振动速度为 0；二者不是同一个概念。',(S,u)=>{
 wfWipe(S,u);
 const time=1.2+seg(u,.05,.9)*1.15;
 add(S,seg(u,.02,.1),'rope14',rope({time,lag:.16,n:20,dx:26,amp:41,y:250,marks:[8],showEq:true,front:false,tip:'观察绿色波前匀速右移，而红色质点只是上下往复。'}));
 const qcrest=(time-.25)/.16,fx=90+26*qcrest;
 add(S,seg(u,.1,.24),'frontdot14',{type:'solid',x:fx,y:250-41,r:7,fill:WFGREEN,label:'同一波峰',lx:fx+72,ly:199,tip:'绿色点标记同一个波峰。它沿传播方向移动，速度就是波传播速度。'});
 add(S,seg(u,.2,.38),'vspeed14',wfArrow(160,112,485,112,WFGREEN,'波传播速度：状态前进快慢','这是波形或振动状态传播的快慢。',0,-14));
 const xi=90+26*8,tau=time-.16*8,yi=250-41*Math.sin(Math.PI*2*tau),vy=-Math.cos(Math.PI*2*tau);
 add(S,seg(u,.34,.5),'particle14',{type:'solid',x:xi,y:yi,r:9,fill:WFRED,label:'被标记质点',lx:xi+75,ly:yi+5,tip:'红色质点只在竖直方向振动。'});
 const dirY=vy>=0?1:-1,speedRatio=Math.abs(Math.cos(Math.PI*2*tau)),arrowLen=8+28*speedRatio;
 add(S,seg(u,.44,.62),'pspeed14',wfArrow(xi+32,yi-dirY*arrowLen,xi+32,yi+dirY*arrowLen,WFRED,'质点振动速度','箭头方向表示瞬时运动方向，长度只随相对速率示意变化，不按真实比例；最高点、最低点瞬时速率为 0。',12,0));
 add(S,seg(u,.62,.84),'diff14',{type:'wfCard',x:340,y:430,w:565,h:78,s:'波速 ≠ 质点振动速度',sub:'一个描述振动状态传播，一个描述质点绕平衡位置运动',tip:'本节只要求区分概念，定量公式在下一节学习。'});
 add(S,seg(u,.84,1),'end14',wfText(340,505,'到实验台标记一个质点，亲眼核对：波形前进，质点留下','th','重点看横波和纵波中质点各自怎样振动。'))});
