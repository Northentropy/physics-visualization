/* 磁场 磁感线 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function mfHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('mfLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1)));
   const k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=mfHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('mfArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':mfHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('mfCompass',(it,T,o,tp)=>{
 const a=it.angle??0,L=it.len||46,ux=Math.cos(a),uy=Math.sin(a);
 const x1=it.x-L/2*ux,y1=it.y-L/2*uy,x2=it.x+L/2*ux,y2=it.y+L/2*uy;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${L*.62}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.2"/><line x1="${x1}" y1="${y1}" x2="${it.x}" y2="${it.y}" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>${mfHead(x2,y2,a,'#dc2626',7)}<circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${it.labels===false?'':T(x2+12*ux,y2+12*uy,'N','tiny')+T(x1-10*ux,y1-10*uy,'S','tiny')}</g>`;
});
registerType('mfMagnet',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,mid=it.x,nRight=it.nRight!==false;
 const leftFill=nRight?'#2563eb':'#dc2626',rightFill=nRight?'#dc2626':'#2563eb';
 const leftLab=nRight?'S':'N',rightLab=nRight?'N':'S';
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w/2}" height="${it.h}" rx="7" fill="${leftFill}"/><rect x="${mid}" y="${y}" width="${it.w/2}" height="${it.h}" rx="7" fill="${rightFill}"/><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="7" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>${T(x+it.w*.25,it.y,leftLab,'th')}${T(x+it.w*.75,it.y,rightLab,'th')}${it.label?T(it.x,it.y+it.h/2+20,it.label,'ts'):''}</g>`;
});
registerType('mfWire',(it,T,o,tp)=>{
 const out=it.out!==false,r=it.r||20;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r+8}" fill="#f59e0b" opacity=".13"/><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="#d97706" stroke="var(--border-strong)" stroke-width="1.5"/>${out?`<circle cx="${it.x}" cy="${it.y}" r="5" fill="var(--surface)" stroke="var(--border-strong)"/>`:`<path d="M${it.x-6} ${it.y-6} L${it.x+6} ${it.y+6} M${it.x+6} ${it.y-6} L${it.x-6} ${it.y+6}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}${it.label?T(it.x,it.y+r+22,it.label,'ts'):''}</g>`;
});
registerType('mfCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('mfHorseshoe',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||130,h=it.h||165;
 return `<g${o}${tp}><path d="M${x-w/2} ${y-h/2} L${x-w/2} ${y+h*.18} Q${x-w/2} ${y+h/2} ${x} ${y+h/2} Q${x+w/2} ${y+h/2} ${x+w/2} ${y+h*.18} L${x+w/2} ${y-h/2}" fill="none" stroke="#64748b" stroke-width="34" stroke-linecap="round"/><path d="M${x-w/2} ${y-h/2} L${x-w/2} ${y-h*.08}" stroke="#dc2626" stroke-width="34" stroke-linecap="butt"/><path d="M${x+w/2} ${y-h/2} L${x+w/2} ${y-h*.08}" stroke="#2563eb" stroke-width="34" stroke-linecap="butt"/>${T(x-w/2,y-h/2+26,'N','th')}${T(x+w/2,y-h/2+26,'S','th')}${it.label?T(x,y+h/2+20,it.label,'ts'):''}</g>`;
});
registerType('mfLoopEdge',(it,T,o,tp)=>{
 const rx=it.rx||34,ry=it.ry||105,col=it.color||'#d97706';
 const pts=mfProjLoop(it.x,it.y,rx,ry,it.sign||1,96);
 const wire=mfDepthWire(pts,col,6.6,3,12);
 return `<g${o}${tp}>${wire}${T(it.x-rx-16,it.y+ry*.58,'虚线远侧','tiny','end')}${T(it.x+rx+16,it.y+ry*.58,'实线近侧','tiny','start')}${T(it.x,it.y+ry+23,it.label||'环形电流','ts')}</g>`;
});
registerType('mfSolenoid',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||300,h=it.h||92,col='#d97706';
 const ry=h*.5,depth=Math.min(20,w*.06),turns=6;
 const pts=mfProjHelix(x,y,w-2*depth,ry,depth,turns,it.sign||1,turns*32);
 let s=`<g${o}${tp}><rect x="${x-w/2}" y="${y-ry}" width="${w}" height="${2*ry}" rx="${ry}" fill="var(--surface1)" stroke="var(--border-strong)" opacity=".74"/>`;
 s+=mfDepthWire(pts,col,4.1,5,9);
 s+=`${T(x-w/2+12,y+ry+19,'虚线远侧','tiny','start')}${T(x+w/2-12,y+ry+19,'实线近侧','tiny','end')}${T(x,y+ry+39,it.label||'通电螺线管','ts')}</g>`;
 return s;
});
registerType('mfEarth',(it,T,o,tp)=>{
 const x=it.x,y=it.y,r=it.r||86;
 return `<g${o}${tp}><circle cx="${x}" cy="${y}" r="${r}" fill="#2563eb" opacity=".16" stroke="#2563eb" stroke-width="2"/><path d="M${x-r*.7} ${y-r*.15} Q${x} ${y-r*.45} ${x+r*.7} ${y-r*.15} M${x-r*.75} ${y+r*.18} Q${x} ${y+r*.48} ${x+r*.75} ${y+r*.18}" fill="none" stroke="#059669" stroke-width="2" opacity=".65"/><line x1="${x-24}" y1="${y-r-22}" x2="${x+24}" y2="${y+r+22}" stroke="var(--text2)" stroke-width="1.8" stroke-dasharray="6 5"/>${T(x-42,y-r-24,'地理北极','tiny','end')}${T(x+45,y+r+28,'地理南极','tiny','start')}<circle cx="${x-10}" cy="${y-r+10}" r="5" fill="#2563eb"/><circle cx="${x+10}" cy="${y+r-10}" r="5" fill="#dc2626"/>${T(x+18,y-r+12,'地磁南极','tiny','start')}${T(x-18,y+r-8,'地磁北极','tiny','end')}</g>`;
});

const MF_N='#dc2626',MF_S='#2563eb',MF_LINE='#0891b2',MF_CUR='#d97706',MF_FORCE='#ea580c',MF_GRAY='#64748b',MF_PURPLE='#7c3aed',MF_GREEN='#059669';
const mfWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const mfText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const mfCard=(x,y,w,h,rows,tip='')=>({type:'mfCard',x,y,w,h,rows,tip});
const mfArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'mfArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const mfLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'mfLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const mfCompass=(x,y,angle,len=46,tip='')=>({type:'mfCompass',x,y,angle,len,tip,w:len+30,h:len+30});
const mfMagnet=(x,y,w,h,nRight=true,label='',tip='')=>({type:'mfMagnet',x,y,w,h,nRight,label,tip});
const mfArc=(cx,cy,rx,ry,a0,a1,n=30)=>{const pts=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return pts};
const mfProjLoop=(cx,cy,rx,ry,sign=1,n=96)=>{const pts=[];for(let i=0;i<=n;i++){const a=sign*2*Math.PI*i/n;pts.push({x:cx+rx*Math.sin(a),y:cy-ry*Math.cos(a),z:Math.sin(a)})}return pts};
const mfProjHelix=(cx,cy,w,ry,depth,turns,sign=1,n=192)=>{const pts=[];for(let i=0;i<=n;i++){const t=i/n,a=2*Math.PI*turns*t;pts.push({x:cx-w/2+w*t+depth*Math.sin(a),y:cy-ry*Math.cos(a),z:Math.sin(a)})}return sign<0?pts.reverse():pts};
function mfDepthWire(pts,color,width=4,arrows=2,headSize=6){
 const runs=[];let near=pts[0].z>=0,cur=[pts[0]];
 for(let i=1;i<pts.length;i++){
  const n=pts[i].z>=0;
  if(n!==near){runs.push({near,pts:cur});cur=[pts[i-1],pts[i]];near=n}
  else cur.push(pts[i]);
 }
 runs.push({near,pts:cur});
 const render=(r)=>{
  const ps=r.pts.map(q=>`${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  return `<polyline points="${ps}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${r.near?'':' stroke-dasharray="6 5" opacity=".72"'}/>`;
 };
 let far='',nearSvg='',heads='';const nearRuns=runs.filter(r=>r.near&&r.pts.length>3),stride=Math.max(1,Math.ceil(nearRuns.length/Math.max(1,arrows)));
 for(const r of runs)if(!r.near)far+=render(r);
 nearRuns.forEach((r,k)=>{
  nearSvg+=render(r);
  if(k%stride===0){const m=(r.pts.length-1)/2,i=Math.floor(m),f=m-i,a=r.pts[i],b=r.pts[Math.min(r.pts.length-1,i+1)];heads+=mfHead?mfHead(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,Math.atan2(b.y-a.y,b.x-a.x),color,headSize):head(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,Math.atan2(b.y-a.y,b.x-a.x),color,headSize)}
 });
 return far+nearSvg+heads;
}
const mfBezier=(p0,p1,p2,p3,n=28)=>{const pts=[];for(let i=0;i<=n;i++){const f=i/n,q=1-f;pts.push([q*q*q*p0[0]+3*q*q*f*p1[0]+3*q*f*f*p2[0]+f*f*f*p3[0],q*q*q*p0[1]+3*q*q*f*p1[1]+3*q*f*f*p2[1]+f*f*f*p3[1]])}return pts};
function mfBarFieldLines(cx=340,cy=245,scale=1){
 const lines=[];
 for(const k of [0,1,2]){
  const off=(20+k*28)*scale,wide=(125+28*k)*scale,high=(42+40*k)*scale;
  lines.push(mfBezier([cx+wide,cy-off*.25],[cx+wide*.78,cy-high],[cx-wide*.78,cy-high],[cx-wide,cy-off*.25],32));
  lines.push(mfBezier([cx+wide,cy+off*.25],[cx+wide*.78,cy+high],[cx-wide*.78,cy+high],[cx-wide,cy+off*.25],32));
 }
 lines.push([[cx+95*scale,cy],[cx+180*scale,cy]]);
 lines.push([[cx-180*scale,cy],[cx-95*scale,cy]]);
 for(const dy of [-18,0,18])lines.push([[cx-72*scale,cy+dy*scale],[cx+72*scale,cy+dy*scale]]);
 return lines;
}
function mfCircle(cx,cy,r,positive=true,n=72){
 const pts=[];const end=positive?Math.PI*2:-Math.PI*2;
 for(let i=0;i<=n;i++){const a=end*i/n;pts.push([cx+r*Math.cos(a),cy-r*Math.sin(a)])}
 return pts;
}
function mfTiltedRing(cx,cy,rx,ry,rot=0,ccw=true,n=36){
 const pts=[];const end=ccw?Math.PI*2:-Math.PI*2,cr=Math.cos(rot),sr=Math.sin(rot);
 for(let i=0;i<=n;i++){
  const a=end*i/n,lx=rx*Math.cos(a),ly=ry*Math.sin(a);
  pts.push([cx+lx*cr-ly*sr,cy+lx*sr+ly*cr]);
 }
 return pts;
}

chapter('1 · 电与磁终于连上了');
step(13,'自然界中的磁体总有两个磁极：同名磁极相互排斥，异名磁极相互吸引。磁极间的作用与电荷间的作用很像，但电和磁是否相关，直到 19 世纪初仍没有答案。',(S,u)=>{
 mfWipe(S,u);
 const wob=5*Math.sin(u*Math.PI*2);
 add(S,seg(u,.06,.22),'m1a',mfMagnet(190,205+wob*.2,150,54,true,'磁体甲','左端 S、右端 N 的条形磁体。'));
 add(S,seg(u,.12,.28),'m1b',mfMagnet(490,205-wob*.2,150,54,false,'磁体乙','两个 N 极相对时会相互排斥。'));
 add(S,seg(u,.28,.48),'rep1a',mfArrow(282,205,232,205,MF_FORCE,'排斥','同名磁极相互排斥。',-18,-16));
 add(S,seg(u,.28,.48),'rep1b',mfArrow(398,205,448,205,MF_FORCE,'排斥','同名磁极相互排斥。',-4,18));
 add(S,seg(u,.52,.68),'swap1',mfCard(340,330,440,72,['把其中一个磁体掉头','N 与 S 相对：相互吸引'],'磁极间相互作用方向由磁极种类决定。'));
 add(S,seg(u,.72,.94),'q1',mfCard(340,444,560,88,['磁极作用像电荷作用','但“相似”不等于“有联系”','奥斯特的实验才第一次把电和磁连起来'],'库仑、杨、安培等人曾认为电与磁互不相关。'));
});
step(13,'1820 年，奥斯特把导线放在指南针上方。通电时，磁针转动了；这一现象首次揭示了电流的磁效应，也首次揭示了电与磁的联系。',(S,u)=>{
 mfWipe(S,u);
 const on=seg(u,.34,.58);
 const ang=on*.72;
 add(S,seg(u,.06,.2),'board2',mfCard(340,98,560,62,['侧视简化图：导线沿南北方向，水平架在指南针正上方','电源和开关省略；比较断电与通电两种状态'],'支架、桌面和竖直虚线用来明确空间位置关系。'));
 add(S,seg(u,.1,.24),'table2',mfLines([mfArc(340,333,245,42,0,2*Math.PI,64)],MF_GRAY,1.8,'椭圆形轮廓表示水平桌面的透视边缘。',false,false,null));
 add(S,seg(u,.12,.26),'post2a',mfLines([[[135,226],[135,306]],[[545,226],[545,306]]],MF_GRAY,4,'绝缘支架把导线固定在磁针上方，导线没有接触磁针。',false,false,null));
 add(S,seg(u,.14,.3),'wire2',{type:'mfLines',lines:[[[100,218],[580,218]]],color:on>0?'#d97706':'#64748b',width:6,tip:'导线沿南北方向水平放置。',arrow:true,arrowFracs:[.55],x:0,y:0,w:680,h:540});
 add(S,seg(u,.18,.32),'geo2',mfArrow(132,188,248,188,MF_PURPLE,'地理北','导线沿南北方向放置；箭头指向地理北。',-4,-11,2.6,false));
 add(S,seg(u,.22,.38),'i2',mfText(510,197,on>0?'电流 I 向右':'尚未通电','tm','通电后电流方向沿导线向右。'));
 add(S,seg(u,.2,.36),'gap2',mfLines([[[340,226],[340,288]]],MF_GRAY,1.7,'竖直虚线明确表示导线在磁针正上方。',true,false,null));
 add(S,seg(u,.2,.36),'gaplab2',mfText(356,255,'竖直间距','tiny','这是空间位置关系，不表示磁力方向。'));
 add(S,seg(u,.24,.4),'cp2',mfCompass(340,318,ang,58,'水平桌面上的小磁针。红色一端是 N 极；通电后它不再沿原来的南北方向静止。'));
 add(S,seg(u,.44,.64),'spark2',mfText(448,318,on>0?'磁针偏转':'磁针仍沿南北方向','th','导线没有接触磁针，却使磁针转动。'));
 add(S,seg(u,.68,.94),'result2',mfCard(340,458,570,82,['电流也能产生磁场','这就是电流的磁效应','电与磁不是互不相关的两回事'],'奥斯特在 1820 年发表论文宣布这一发现。'));
});
step(13,'进一步实验发现：不仅通电导线对磁体有作用力，磁体对通电导线也有作用力，任意两条通电导线之间也有作用力。这些相互作用都是通过磁场发生的。',(S,u)=>{
 mfWipe(S,u);
 add(S,seg(u,.06,.22),'m3',mfMagnet(170,200,130,50,true,'磁体','磁体与通电导线之间会相互作用。'));
 add(S,seg(u,.14,.3),'w3a',{type:'mfLines',lines:[[[260,150],[550,150]]],color:MF_CUR,width:5,tip:'上方通电导线。',arrow:true,arrowFracs:[.55],x:0,y:0,w:680,h:540});
 add(S,seg(u,.2,.36),'w3b',{type:'mfLines',lines:[[[260,265],[550,265]]],color:MF_CUR,width:5,tip:'下方通电导线。两条通电导线之间也有作用力。',arrow:true,arrowFracs:[.55],x:0,y:0,w:680,h:540});
 add(S,seg(u,.36,.55),'f3a',mfArrow(407,169,407,217,MF_FORCE,'力','一条通电导线受到另一条通电导线的作用。',12,0));
 add(S,seg(u,.36,.55),'f3b',mfArrow(407,246,407,198,MF_FORCE,'力','力的方向与电流方向、磁场方向有关。',12,0));
 add(S,seg(u,.58,.78),'field3',mfCard(340,366,570,82,['磁场','磁体与磁体、磁体与通电导线、通电导线与通电导线之间的相互作用，都是通过磁场发生的'],'磁场看不见、摸不着，但客观存在。'));
 add(S,seg(u,.82,1),'mat3',mfText(340,492,'磁场不依赖我们的感觉而存在，是物质存在的一种形式','th','它能对放入其中的磁体或通电导线施加作用力。'));
});

chapter('2 · 用磁感线描述磁场');
step(13,'磁场中某一点的方向，用小磁针静止时 N 极所指的方向来规定。实验中还常撒细铁屑：铁屑被磁化成许多“小磁针”，轻敲玻璃板后会有规则地排列。',(S,u)=>{
 mfWipe(S,u);
 add(S,seg(u,.05,.2),'m4',mfMagnet(340,265,180,56,true,'条形磁体','玻璃板上方撒细铁屑。'));
 for(let i=0;i<42;i++){
  const a=i*2.399,r=55+(i%7)*17,x=340+r*Math.cos(a),y=250+.62*r*Math.sin(a);
  const dx=x-340,dy=y-250,r2=dx*dx+dy*dy,bx=3*dx*dx/r2-1,by=3*dx*dy/r2;
  const aa=Math.atan2(by,bx);
  add(S,seg(u,.18+(i%8)*.025,.55),'fil4'+i,{type:'mfLines',lines:[[[x-7*Math.cos(aa),y-7*Math.sin(aa)],[x+7*Math.cos(aa),y+7*Math.sin(aa)]]],color:MF_GRAY,width:2.1,tip:'细铁屑被磁化后近似看作小磁针，排列反映磁场分布。',x:0,y:0,w:680,h:540});
 }
 add(S,seg(u,.32,.52),'cp4',mfCompass(510,145,-.96,48,'小磁针静止时，红色 N 极指向该点磁场方向。'));
 add(S,seg(u,.58,.8),'def4',mfCard(340,435,570,78,['磁场方向的规定','小磁针静止时 N 极所指的方向','就是该点磁场的方向'],'这是判断磁场方向的实验依据。'));
 add(S,seg(u,.84,1),'iron4',mfText(340,504,'铁屑纹路能帮助观察分布，但铁屑本身不是“磁感线”','tm','磁感线是人为画出的形象化曲线。'));
});
step(13,'沿磁场中铁屑的排列画曲线，使曲线上每一点的切线方向都与该点磁场方向一致，这样的曲线叫作磁感线。磁感线密处磁场较强，疏处磁场较弱。',(S,u)=>{
 mfWipe(S,u);
 const curve=mfBezier([120,300],[240,145],[430,145],[560,300],40);
 add(S,seg(u,.08,.26),'line5',mfLines([curve],MF_LINE,3.2,'磁感线：每一点的切线方向都与该点磁场方向一致。',false,true,[.68]));
 const pos=curve[27],tan=[curve[28][0]-curve[26][0],curve[28][1]-curve[26][1]],l=Math.hypot(tan[0],tan[1]);
 add(S,seg(u,.3,.48),'tan5',mfArrow(pos[0],pos[1],pos[0]+78*tan[0]/l,pos[1]+78*tan[1]/l,MF_FORCE,'切线方向','该点磁感线的切线方向就是磁场方向。',8,-12,3.6));
 add(S,seg(u,.4,.58),'cp5',mfCompass(pos[0],pos[1]-68,Math.atan2(tan[1],tan[0]),44,'小磁针 N 极指向与当地磁场方向一致。'));
 for(let i=0;i<7;i++)add(S,seg(u,.58,.74),'dense5'+i,{type:'mfLines',lines:[[[116,374+i*10],[218,374+i*10]]],color:MF_LINE,width:2,tip:'磁感线较密，表示磁场较强。',arrow:i===3,arrowFracs:[.5],x:0,y:0,w:680,h:540});
 for(let i=0;i<3;i++)add(S,seg(u,.58,.74),'sparse5'+i,{type:'mfLines',lines:[[[440,384+i*28],[556,384+i*28]]],color:MF_LINE,width:2,tip:'磁感线较疏，表示磁场较弱。',arrow:i===1,arrowFracs:[.5],x:0,y:0,w:680,h:540});
 add(S,seg(u,.72,.9),'lab5a',mfText(166,456,'密 → 强','th','同一幅图中，磁感线越密处磁场越强。'));
 add(S,seg(u,.72,.9),'lab5b',mfText(500,456,'疏 → 弱','th','疏密只表示相对强弱。'));
 add(S,seg(u,.9,1),'note5',mfText(340,505,'磁感线是假想线，互不相交；看得见的是铁屑排列，不是线本身','tm','它是形象描述磁场的工具。'));
});
step(13,'磁感线还有一条关键性质：它是闭合曲线。磁体外部由 N 极指向 S 极，内部由 S 极回到 N 极；这与静电场线起于正电荷、止于负电荷或无限远、不闭合不同。',(S,u)=>{
 mfWipe(S,u);
 const top=mfBezier([425,205],[410,92],[270,92],[255,205],40);
 const inside=mfBezier([255,205],[295,216],[385,216],[425,205],26);
 const closed=top.concat(inside.slice(1));
 add(S,seg(u,.07,.23),'m6',mfMagnet(340,205,170,54,true,'','磁体外部磁感线从 N 极到 S 极，内部从 S 极回到 N 极。'));
 add(S,seg(u,.18,.42),'out6',mfLines([closed],MF_LINE,2.7,'这是一条连续闭合磁感线；紫色跟踪点会沿它跑完一整圈。',false,true,[.24,.7]));
 add(S,seg(u,.36,.55),'in6',mfLines([inside],MF_GREEN,3.4,'磁体内部：S → N，与外部连成闭合曲线。',false,true,[.5]));
 flowDots(S,seg(u,.56,.95),'trace6',closed,3,MF_PURPLE,.85);
 add(S,seg(u,.58,.74),'closed6',mfCard(183,408,290,92,['磁感线','外部 N → S','内部 S → N','闭合，无起点终点'],'没有“磁荷”作为磁感线的端点。'));
 add(S,seg(u,.58,.74),'open6',mfCard(497,408,290,92,['静电场线','起于正电荷或无限远','止于负电荷或无限远','不闭合'],'这是磁感线与电场线的重要区别。'));
 add(S,seg(u,.78,.96),'cmp6',mfArrow(333,408,383,408,MF_PURPLE,'对比','不要把电场线的起止性质机械搬到磁感线上。',0,-17,3,true));
});

chapter('3 · 常见磁体的磁场');
step(13,'条形磁体的磁感线在两端较密，说明两极附近磁场较强。外部磁感线从 N 极指向 S 极，内部从 S 极回到 N 极，形成闭合曲线。',(S,u)=>{
 mfWipe(S,u);
 const lines=mfBarFieldLines(340,248,1);
 add(S,seg(u,.08,.25),'fl7',mfLines(lines,MF_LINE,2.4,'条形磁体周围磁感线分布。外部 N→S，内部 S→N。',false,true,[.5]));
 add(S,seg(u,.18,.34),'m7',mfMagnet(340,248,176,58,true,'条形磁体','两端是磁极，磁感线最密。'));
 add(S,seg(u,.44,.62),'cp7a',mfCompass(492,158,-.82,42,'磁体上方的小磁针：N 极沿当地磁场方向，整体由 N 指向 S。'));
 add(S,seg(u,.5,.68),'cp7b',mfCompass(500,335,.76,42,'磁体右下方：N 极沿当地磁感线切线指向右下。'));
 add(S,seg(u,.66,.84),'dense7',mfCard(340,431,560,76,['两极附近线最密 → 磁场较强','远离磁体线变疏 → 磁场较弱'],'这里比较的是同一幅图中的相对强弱。'));
 add(S,seg(u,.86,1),'close7',mfText(340,503,'跟踪任意一条线：它不会在磁极处停止，而会穿过磁体闭合','tm','“外部 N→S、内部 S→N”必须合在一起记。'));
});
step(13,'蹄形磁体两极相对，极间区域的磁感线近似平行且分布较均匀；边缘以外则明显弯曲。把导线悬挂在两极间通电，导线会受到磁场作用而移动。',(S,u)=>{
 mfWipe(S,u);
 add(S,seg(u,.07,.23),'horse8',{type:'mfHorseshoe',x:340,y:230,w:170,h:190,label:'蹄形磁体',tip:'左端为 N、右端为 S 的简化画法；两极间的场近似均匀。'});
 for(let i=0;i<4;i++){
  const y=154+i*24;
  add(S,seg(u,.24+i*.03,.48+i*.03),'hg8'+i,mfArrow(286,y,394,y,MF_LINE,'','两极间磁感线近似平行，方向由 N 极指向 S 极。',0,0,2.5));
 }
 add(S,seg(u,.5,.66),'wireh8',{type:'mfWire',x:340,y:184,r:18,out:true,label:'',tip:'悬挂在两极间的通电直导线；⊙表示电流流出纸面。'});
 add(S,seg(u,.62,.78),'move8',mfArrow(340,164,340,112,MF_FORCE,'导线受力','图示电流方向下，导线受到向上的作用力。',10,-4,3.2));
 add(S,seg(u,.78,.95),'note8',mfCard(340,435,570,78,['⊙ 表示电流流出纸面','极间近似匀强：方向大致相同、疏密相近','边缘外明显弯曲，不能当作匀强磁场'],'这为下一节定量研究磁感应强度做准备。'));
});
step(13,'通电直导线周围的磁感线，是在跟导线垂直的平面上的一圈圈同心圆。离导线越近，磁感线越密，磁场越强；改变电流方向，各点磁场方向都反过来。',(S,u)=>{
 mfWipe(S,u);
 const flip=seg(u,.62,.78);
 add(S,seg(u,.07,.22),'wire9',{type:'mfWire',x:340,y:245,r:22,out:flip<.5,label:flip<.5?'⊙ 电流流出纸面':'⊗ 电流流入纸面',tip:'⊙表示电流流出纸面，⊗表示流入纸面。'});
 for(let i=0;i<4;i++){
  const r=[42,68,104,154][i];
  add(S,seg(u,.18+i*.04,.45+i*.04),'c9'+i,mfLines([mfCircle(340,245,r,flip<.5)],MF_LINE,2.4,'同心圆磁感线。线越密处磁场越强；方向随电流方向反转。',false,true,[.12,.4,.68,.92]));
 }
 add(S,seg(u,.42,.6),'near9',mfText(340,90,'近处密、远处疏','th','直导线磁场强弱随距离改变；这里只作定性比较。'));
 add(S,seg(u,.58,.78),'switch9',mfCard(340,448,570,78,['改变电流方向','所有同心圆的环绕方向一起反转','形状仍是同心圆'],'这是判断直线电流磁场时最容易出错的地方。'));
});

chapter('4 · 安培定则与电流磁场');
step(13,'直线电流的方向与磁感线环绕方向可用安培定则判断：右手握住导线，伸直拇指指向电流方向，弯曲四指的方向就是磁感线环绕方向。',(S,u)=>{
 mfWipe(S,u);
 add(S,seg(u,.06,.2),'wire10',{type:'mfWire',x:255,y:238,r:24,out:true,label:'⊙ 电流朝向观察者',tip:'把右拇指指向电流方向，也就是指向纸外。'});
 for(let i=0;i<3;i++)add(S,seg(u,.16+i*.05,.4+i*.05),'r10'+i,mfLines([mfCircle(255,238,58+i*42,true)],MF_LINE,2.5,'右手四指弯曲方向就是磁感线环绕方向。',false,true,[.08,.38,.68,.92]));
 const handPath=mfArc(505,240,70,70,.75,-2.75,36);
 add(S,seg(u,.34,.52),'palm10',{type:'mfCard',x:505,y:240,w:92,h:98,rows:['右手','握住导线'],tip:'右手握住导线，拇指沿电流方向。'});
 add(S,seg(u,.45,.64),'thumb10',{type:'mfWire',x:505,y:176,r:18,out:true,label:'',tip:'⊙表示拇指与电流都指向纸外；不要用纸面内的箭头代替这个方向。'});
 add(S,seg(u,.5,.68),'thumblab10',mfText(594,176,'拇指指向纸外','tm','拇指与电流方向一致。'));
 add(S,seg(u,.56,.76),'finger10',mfLines([handPath],MF_FORCE,3.2,'弯曲四指指示磁感线环绕方向。',false,true,[.78]));
 add(S,seg(u,.72,.92),'rule10',mfCard(340,438,590,82,['安培定则（右手螺旋定则）','拇指 → 电流方向','弯曲四指 → 磁感线环绕方向'],'适用于通电直导线。'));
});
step(13,'通电螺线管可看作许多匝环形电流串联。判断环形电流或螺线管轴线上的磁场：让右手弯曲四指与电流方向一致，伸直拇指所指方向就是轴线上的磁场方向。',(S,u)=>{
 mfWipe(S,u);
 const lines=mfBarFieldLines(340,236,.9);
 add(S,seg(u,.08,.24),'fl11',mfLines(lines,MF_LINE,2.1,'通电螺线管外部磁场与条形磁体十分相似；内部近似匀强。',false,true,[.5]));
 add(S,seg(u,.18,.34),'sol11',{type:'mfSolenoid',x:340,y:236,w:315,h:90,sign:1,label:'通电螺线管：右端相当于 N 极',tip:'电流方向如线圈箭头所示；轴线磁场指向右端。'});
 add(S,seg(u,.38,.55),'axis11',mfArrow(210,236,470,236,MF_GREEN,'内部 S → N','螺线管内部磁感线由 S 极一端指向 N 极一端。',-20,-16,4));
 add(S,seg(u,.5,.66),'loop11',{type:'mfLoopEdge',x:566,y:236,rx:24,ry:77,sign:1,label:'一匝环形电流',tip:'螺线管可看作许多匝环形电流串联。'});
 add(S,seg(u,.62,.82),'rule11',mfCard(210,437,330,88,['右手弯曲四指','顺着环形电流方向','拇指 → 轴线磁场方向'],'这是安培定则的另一种形式。'));
 add(S,seg(u,.72,.9),'use11',mfCard(500,437,280,88,['电流磁场容易控制','电磁起重机、电动机','磁浮列车、电磁弹射'],'电流磁场在生产和生活中应用广泛。'));
});
step(13,'安培提出分子电流假说：物质内部存在环形电流，使每个微粒像小磁体。未磁化时取向杂乱、对外不显磁性；磁化后取向大致相同，两端显出磁极。高温或猛烈撞击可使取向重新杂乱。',(S,u)=>{
 mfWipe(S,u);
 for(let side=0;side<2;side++){
  const cx=side?500:180,title=side?'磁化后':'未磁化';
  add(S,seg(u,.08,.24),'box12'+side,mfCard(cx,111,270,52,[title],'分子电流假说的简化模型。'));
  for(let i=0;i<12;i++){
   const col=i%4,row=(i/4)|0,x=cx-80+col*53,y=175+row*52;
   const rot=side?0:(i*.73+.35),ccw=side?true:i%2===0;
   add(S,seg(u,.22+i*.018,.55),'mol'+side+'_'+i,{type:'mfLines',lines:[mfTiltedRing(x,y,9,17,rot,ccw)],color:MF_CUR,width:2.1,tip:side?'小圆环表示分子电流；磁化后各环取向和环绕方向大致一致。':'小圆环表示分子电流；未磁化时取向杂乱、效果相互抵消。',arrow:true,arrowAt:.68,x:0,y:0,w:680,h:540});
  }
 }
 add(S,seg(u,.58,.78),'mag12',mfArrow(315,227,382,227,MF_FORCE,'外加磁场','外界磁场使分子电流取向趋于一致。',-20,-15,3.3));
 add(S,seg(u,.72,.92),'note12',mfCard(340,426,590,86,['20世纪后人们认识到','原子内部带电粒子的运动对应于分子电流','这解释了磁化，也解释了高温或撞击导致退磁'],'假说能解释现象，后来得到更深入的微观认识。'));
});
step(13,'地球周围也有磁场，指南针因此能大致指示南北。地理两极与地磁两极并不重合：地理北极附近是地磁南极，地理南极附近是地磁北极，磁针指向还存在地磁偏角。回顾本节后，到实验台亲手检验磁感线。',(S,u)=>{
 mfWipe(S,u);
 add(S,seg(u,.06,.22),'earth13',{type:'mfEarth',x:205,y:225,r:92,tip:'地球磁场的简化示意。地磁两极与地理两极不重合。'});
 const eg1=mfBezier([215,310],[105,285],[105,165],[195,140],34);
 const eg2=mfBezier([215,310],[305,285],[305,165],[195,140],34);
 add(S,seg(u,.22,.42),'ef13',mfLines([eg1,eg2],MF_LINE,2.4,'地磁场磁感线也是闭合曲线；图中只画外部一部分作示意。',false,true,[.45]));
 add(S,seg(u,.4,.56),'decltitle13',mfText(188,370,'放大：磁针指向与地理北','th','把指南针附近的方向关系单独放大，避免和地球图形重叠。'));
 add(S,seg(u,.44,.6),'cp13',mfCompass(145,435,-Math.PI/2,54,'指南针 N 极沿地磁场方向指示“磁北”，它只是大致接近地理北。'));
 add(S,seg(u,.5,.66),'geo13',mfArrow(145,435,183,380,MF_PURPLE,'地理北','与磁针从同一出发点画出的地理北方向。',14,24,2.6,false));
 add(S,seg(u,.56,.72),'declarc13',mfLines([mfArc(145,435,36,36,-Math.PI/2,-1.05,16)],MF_FORCE,2.6,'磁偏角：磁针指示方向与地理北方向之间的夹角。',false,true,[.95]));
 add(S,seg(u,.6,.76),'decllab13',mfText(238,421,'磁偏角','tm','不同地点、不同年代的磁偏角数值不同。'));
 add(S,seg(u,.62,.82),'sum13',mfCard(508,220,285,210,['本节回顾','磁场客观存在','N 极指向规定方向','切线定方向，疏密表强弱','磁感线闭合且不相交','安培定则判断电流磁场'],'把每一条都和实验现象对应起来，而不是只背结论。'));
 add(S,seg(u,.84,1),'go13',mfText(340,503,'到实验台：切换四种磁场，拖动小磁针，检验方向、闭合性和右手定则','th','重点看小磁针红色 N 极是否始终沿当地磁场方向。'));
});
