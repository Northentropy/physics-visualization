/* 匀变速直线运动的位移与时间 · 分步导览 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.label?T(it.x,it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('poly',(it,T,o,tp)=>`<g${o}${tp}><polygon points="${it.points.map(q=>q.join(',')).join(' ')}" fill="${it.fill}" fill-opacity="${it.fo??.28}" stroke="${it.stroke||it.fill}" stroke-width="${it.width||1.5}" stroke-linejoin="round"/>${it.label?T(it.lx,it.ly,it.label,'tm'):''}</g>`);
registerType('vec',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-ux*12,by=it.y2-uy*12;
 const p1=[it.x2,it.y2],p2=[bx+px*5.5,by+py*5.5],p3=[bx-px*5.5,by-py*5.5];
 return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"/><path d="M${p1}L${p2}L${p3}Z" fill="${it.color}"/>${it.label?T(it.lx||((it.x1+it.x2)/2),it.ly||((it.y1+it.y2)/2-16),it.label,'tm'):''}</g>`;
});
registerType('car',(it,T,o,tp)=>{
 const d=it.dir===-1?-1:1;
 return`<g${o}${tp}><g transform="translate(${it.x} ${it.y}) scale(${d} 1)"><path d="M-31 4 L-25 -11 L-6 -17 L19 -14 L30 -2 L29 10 L-28 10 Z" fill="${it.fill||'#0284c7'}" stroke="rgba(0,0,0,.18)" stroke-width="1"/><path d="M-15 -12 L-5 -15 L8 -13 L15 -4 L-18 -4 Z" fill="rgba(255,255,255,.42)"/><circle cx="-17" cy="11" r="6" fill="#334155"/><circle cx="17" cy="11" r="6" fill="#334155"/><circle cx="-17" cy="11" r="2.5" fill="#cbd5e1"/><circle cx="17" cy="11" r="2.5" fill="#cbd5e1"/></g>${it.label?T(it.x,it.y+33,it.label,'ts'):''}</g>`;
},{centered:true});
registerType('plane',(it,T,o,tp)=>{
 return`<g${o}${tp}><g transform="translate(${it.x} ${it.y})"><path d="M-42 5 L22 5 Q42 4 50 0 Q42 -4 22 -5 L-28 -5 L-40 -18 L-30 -18 L-15 -5 Z" fill="${it.fill||'#0284c7'}" stroke="rgba(0,0,0,.16)"/><path d="M-2 -4 L15 -25 L25 -25 L13 -4 Z" fill="${it.fill||'#0284c7'}" opacity=".82"/><path d="M-1 4 L14 22 L24 22 L12 4 Z" fill="${it.fill||'#0284c7'}" opacity=".82"/></g>${it.label?T(it.x,it.y+37,it.label,'ts'):''}</g>`;
},{centered:true});

const DTB='#0284c7',DTA='#d97706',DTG='#059669',DTR='#dc2626',DTP='#7c3aed',DTGR='#64748b',DTL='#94a3b8';
const dtWipe=(S,u)=>delList(S,u,Object.keys(S),0,.16);
const dtLine=(pts,color,width=2.5,dash=false,tip)=>({type:'lines',lines:pts,color,width,dash,tip});
const dtVec=(x1,y1,x2,y2,color,tip,label,lx,ly,width=3.5)=>({type:'vec',x1,y1,x2,y2,color,tip,label,lx,ly,width});
const dtPoly=(points,fill,tip,label,lx,ly,fo=.28,stroke)=>({type:'poly',points,fill,tip,label,lx,ly,fo,stroke});
const dtCar=(x,y,fill,tip,label,dir=1)=>({type:'car',x,y,fill,tip,label,dir});
const dtPlane=(x,y,fill,tip,label)=>({type:'plane',x,y,fill,tip,label});
const dtEasy=f=>f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
const dtFmt=(v,n=1)=>String(Math.round(v*10**n)/10**n).replace(/\.0$/,'');

function dtAxes(S,u,p,ox,oy,sx,sy,tmax,vmax,negative=false){
 const xr=ox+sx*tmax+38,ytop=oy-sy*vmax-30,ybot=negative?oy+sy*vmax+24:oy+18;
 add(S,seg(u,.04,.22),p+'x',dtVec(ox-16,oy,xr,oy,DTGR,'横轴表示时间 t，向右增大。','t / s',xr-8,oy+23,2.2));
 add(S,seg(u,.04,.22),p+'y',dtVec(ox,ybot,ox,ytop,DTGR,'纵轴表示速度 v，向上为正。','v / (m/s)',ox-28,ytop+12,2.2));
 for(let k=0;k<=Math.floor(tmax);k++){const x=ox+k*sx;
  add(S,seg(u,.1,.25),p+'tx'+k,dtLine([[[x,oy-5],[x,oy+5]]],DTGR,1.8,false,'时间刻度。'));
  add(S,seg(u,.12,.27),p+'tn'+k,text(x,oy+23,String(k),'ts','时间，单位是秒。'));
 }
}
function dtVT(S,u,p,ox,oy,sx,sy,v0,a,tmax,color=DTB){
 const pts=[];for(let k=0;k<=40;k++){const tt=tmax*k/40;pts.push([ox+tt*sx,oy-(v0+a*tt)*sy])}
 add(S,seg(u,.16,.38),p+'line',dtLine([pts],color,3.4,false,'蓝色直线表示匀变速直线运动的速度随时间均匀变化。'));
 return pts;
}
function dtGraphGeom(ox,oy,sx,sy,v0,a,t){
 const x0=ox,xt=ox+t*sx,y0=oy,yv0=oy-v0*sy,yvt=oy-(v0+a*t)*sy;
 return{x0,xt,y0,yv0,yvt,vt:v0+a*t};
}
function dtTrapezoid(ox,oy,sx,sy,v0,a,t){
 const g=dtGraphGeom(ox,oy,sx,sy,v0,a,t);
 return[[g.x0,g.y0],[g.xt,g.y0],[g.xt,g.yvt],[g.x0,g.yv0]];
}
function dtRoad(S,u,p,y,x0,x1,ticks=5){
 const lines=[[[x0,y],[x1,y]]];
 for(let k=0;k<=ticks;k++){const x=x0+(x1-x0)*k/ticks;lines.push([[x,y-5],[x,y+5]])}
 add(S,seg(u,0,.2),p+'road',dtLine(lines,DTGR,2.5,false,'直线路面。刻度只表示位置顺序，长度按比例缩放。'));
}
function dtCard(S,u,id,x,y,w,l1,l2,tip){
 add(S,seg(u,.22,.5),id,box(x,y,w,48,'frame','',tip));
 add(S,seg(u,.28,.56),id+'a',text(x+w/2,y+18,l1,'tm',tip));
 if(l2)add(S,seg(u,.32,.6),id+'b',text(x+w/2,y+36,l2,'ts',tip));
}

chapter('1 · 面积就是位移');
step(11,'先看匀速直线运动：v-t 图像是一条水平线。时间 t 内，图线与时间轴围成的矩形面积正好等于位移 x；这是本节最重要的图像思想。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'a1title',text(340,40,'匀速运动：矩形面积 = 位移','th','第一次出现的蓝色阴影表示 v-t 图线与时间轴围成的面积。'));
 const ox=120,oy=360,sx=95,sy=28,v=5,T=4,tau=T*seg(u,.18,.86),xt=ox+tau*sx,yv=oy-v*sy;
 dtAxes(S,u,'a1g',ox,oy,sx,sy,4.6,7);
 add(S,seg(u,.12,.3),'a1vl',dtLine([[[ox,yv],[ox+4.4*sx,yv]]],DTB,3.2,false,'水平线表示速度 v 保持不变。'));
 if(tau>0)add(S,1,'a1area',dtPoly([[ox,oy],[xt,oy],[xt,yv],[ox,yv]],DTB,'矩形的高是速度 v，宽是时间 t；面积 v t 的数值就是位移。','面积 = 位移',285,285,.24));
 add(S,seg(u,.32,.58),'a1height',dtLine([[[96,oy],[96,yv]],[[89,oy],[103,oy]],[[89,yv],[103,yv]]],DTG,2.4,false,'绿色括号标出矩形的“高”：速度 v。'));
 add(S,seg(u,.36,.62),'a1ht',text(67,285,'v = 5 m/s','ts','速度是纵轴上的高度。'));
 add(S,seg(u,.46,.7),'a1width',dtLine([[[ox,402],[ox+4*sx,402]],[[ox,394],[ox,410]],[[ox+4*sx,394],[ox+4*sx,410]]],DTA,2.4,false,'橙色括号标出矩形的“宽”：时间 t。'));
 add(S,seg(u,.5,.74),'a1wt',text(310,430,'t = 4 s','tm','时间沿横轴测量。'));
 add(S,seg(u,.68,1),'a1eq',text(340,474,'x = v t = 5 m/s × 4 s = 20 m','th','单位也一致：(m/s)·s = m。'));
 dtRoad(S,u,'a1r',510,110,600,4);
 const carx=110+480*seg(u,.18,.86);
 add(S,seg(u,.08,.22),'a1car',dtCar(carx,493,DTB,'小车做匀速直线运动，动画时间经过压缩。',''));
});
step(10,'匀变速直线运动的速度随时间均匀变化，v-t 图像变成一条倾斜直线。初速度记作 v₀，加速度记作 a，t 时刻的末速度是 v=v₀+at。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'b1title',text(340,40,'匀变速运动：v-t 图线是一条倾斜直线','th','倾斜表示速度随时间均匀变化。'));
 const ox=120,oy=380,sx=95,sy=27,v0=2,a=1.5,T=4;
 dtAxes(S,u,'b1g',ox,oy,sx,sy,4.6,9);
 dtVT(S,u,'b1',ox,oy,sx,sy,v0,a,T,DTB);
 const x0=ox,y0v=oy-v0*sy,xt=ox+T*sx,yvt=oy-(v0+a*T)*sy;
 add(S,seg(u,.34,.56),'b1v0l',dtLine([[[ox-18,y0v],[ox+18,y0v]],[[ox,y0v],[ox+42,y0v]]],DTG,2.5,false,'绿色短横标出初速度 v₀。'));
 add(S,seg(u,.38,.6),'b1v0t',text(76,y0v,'v₀ = 2 m/s','tm','t=0 时的速度。'));
 add(S,seg(u,.48,.72),'b1vtl',dtLine([[[xt-18,yvt],[xt+18,yvt]]],DTR,2.5,false,'红色短横标出 t 时刻的末速度 v。'));
 add(S,seg(u,.52,.76),'b1vtt',text(xt+45,yvt,'v = 8 m/s','tm','这里的数值按 v=2+1.5×4 计算。','start'));
 add(S,seg(u,.68,1),'b1form',text(340,466,'v = v₀ + a t','th','这是上一节的速度与时间关系式，本节会把它代入面积公式。'));
 add(S,seg(u,.78,1),'b1note',text(340,504,'斜线下面仍然藏着“位移”','tm','下一步看怎样求这块面积。'));
});
step(12,'怎样求斜线下方的位移？教材的方法是把时间分成几小段，每小段近似看成匀速；每段位移近似为一个小矩形面积，面积之和近似表示总位移。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'c1title',text(340,40,'先切成 5 个小矩形：得到近似位移','th','这是教材“拓展学习”中的分割求和思想。'));
 const ox=120,oy=382,sx=95,sy=27,v0=2,a=1.5,T=4,n=5;
 dtAxes(S,u,'c1g',ox,oy,sx,sy,4.6,9);
 dtVT(S,u,'c1',ox,oy,sx,sy,v0,a,T,DTB);
 for(let k=0;k<n;k++){const t0=k*T/n,t1=(k+1)*T/n,x0=ox+t0*sx,x1=ox+t1*sx,y=oy-(v0+a*t0)*sy;
  add(S,seg(u,.18+k*.09,.3+k*.09),'c1r'+k,dtPoly([[x0,oy],[x1,oy],[x1,y],[x0,y]],DTB,'每个小矩形用这一段开始时刻的速度近似代表整段速度。','',0,0,.25));
 }
 const xmid=ox+2.5*T/n*sx;
 add(S,seg(u,.62,.86),'c1gap',text(445,132,'斜线下方还空着小三角','tm','用起始速度近似，位移会被少算。'));
 add(S,seg(u,.68,.9),'c1sum',text(340,452,'5 个小矩形面积之和 ≈ 总位移','th','只是近似，不是精确值。'));
 add(S,seg(u,.78,1),'c1note',text(340,496,'每一小块面积都对应一小段位移','tm','面积和位移的对应关系从这里出现。'));
});
step(12,'把小段分得更细，小矩形就更窄，顶端的“锯齿”越来越贴近斜线；当分割非常非常细时，这些矩形合起来就成为梯形，梯形面积精确表示位移。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'d1title',text(340,40,'分得更细：矩形面积和趋近梯形面积','th','这一步完成从近似到精确的过渡。'));
 const ox=120,oy=382,sx=95,sy=27,v0=2,a=1.5,T=4;
 dtAxes(S,u,'d1g',ox,oy,sx,sy,4.6,9);
 dtVT(S,u,'d1',ox,oy,sx,sy,v0,a,T,DTB);
 const n=16;
 for(let k=0;k<n;k++){const t0=k*T/n,t1=(k+1)*T/n,x0=ox+t0*sx,x1=ox+t1*sx,y=oy-(v0+a*t0)*sy;
  add(S,seg(u,.16+k*.018,.3+k*.018),'d1r'+k,dtPoly([[x0,oy],[x1,oy],[x1,y],[x0,y]],DTB,'更窄的小矩形。它们合起来越来越接近斜线下方的梯形。','',0,0,.18));
 }
 add(S,seg(u,.56,.82),'d1trap',dtPoly(dtTrapezoid(ox,oy,sx,sy,v0,a,T),DTG,'绿色描边的梯形是无限细分后得到的精确面积。','',0,0,.05,DTG));
 add(S,seg(u,.62,.84),'d1arrow',dtVec(292,224,340,247,DTA,'锯齿形顶端趋近于倾斜的 v-t 图线。','',0,0,2.5));
 add(S,seg(u,.68,1),'d1eq',text(340,452,'很多很多小矩形的面积之和 → 梯形面积 = 位移','th','这就是“位移等于 v-t 图线下面的面积”的含义。'));
 add(S,seg(u,.82,1),'d1note',text(340,496,'这里说的是带符号面积；本例速度为正，面积也为正','ts','速度为负时，符号问题后面专门看。'));
});

chapter('2 · 从梯形到公式');
step(11,'速度不变号时，匀变速运动的 v-t 图线下方面积是梯形。两条平行边分别是 v₀ 和 v，宽是 t，所以 x=½(v₀+v)t；穿零时要分段看正、负面积，公式仍按带符号量成立。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'e1title',text(340,40,'梯形的两条平行边：v₀ 和 v','th','面积公式直接来自梯形几何。'));
 const ox=120,oy=382,sx=95,sy=27,v0=2,a=1.5,T=4;
 dtAxes(S,u,'e1g',ox,oy,sx,sy,4.6,9);
 add(S,seg(u,.15,.32),'e1area',dtPoly(dtTrapezoid(ox,oy,sx,sy,v0,a,T),DTB,'蓝色梯形面积表示时间 t 内的位移。','',0,0,.25));
 dtVT(S,u,'e1',ox,oy,sx,sy,v0,a,T,DTB);
 const xt=ox+T*sx,yv0=oy-v0*sy,yvt=oy-(v0+a*T)*sy;
 add(S,seg(u,.34,.55),'e1left',dtLine([[[ox-14,yv0],[ox+14,yv0]]],DTG,3,false,'梯形的左平行边，长度对应初速度 v₀。'));
 add(S,seg(u,.38,.6),'e1ltx',text(73,yv0,'v₀','tm','初速度。'));
 add(S,seg(u,.48,.7),'e1right',dtLine([[[xt-14,yvt],[xt+14,yvt]]],DTR,3,false,'梯形的右平行边，长度对应末速度 v。'));
 add(S,seg(u,.52,.74),'e1rtx',text(xt+27,yvt,'v','tm','末速度。'));
 add(S,seg(u,.58,.8),'e1t',dtLine([[[ox,424],[xt,424]],[[ox,416],[ox,432]],[[xt,416],[xt,432]]],DTA,2.5,false,'梯形的宽对应时间 t。'));
 add(S,seg(u,.62,.84),'e1tt',text(310,451,'t','tm','时间。'));
 add(S,seg(u,.74,1),'e1form',text(340,486,'x = ½(v₀ + v)t','th','梯形面积 = 上下底之和 × 高 ÷ 2；这里几何“高”是时间 t。'));
 add(S,seg(u,.84,1),'e1limit',text(340,520,'“一个梯形”的直接几何分解，适用于速度不变号的情形','ts','若速度穿零，图线与时间轴会围成正、负两块面积，应分段看。'));
});
step(13,'把梯形沿初速度 v₀ 的高度分成一个矩形和一个三角形：矩形面积是 v₀t，三角形面积是 ½at²，于是得到 x=v₀t+½at²。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'f1title',text(340,40,'拆成矩形 + 三角形','th','这是位移公式最直观的几何来源。'));
 const ox=120,oy=382,sx=95,sy=27,v0=2,a=1.5,T=4;
 dtAxes(S,u,'f1g',ox,oy,sx,sy,4.6,9);
 const g=dtGraphGeom(ox,oy,sx,sy,v0,a,T),xt=g.xt,yv0=g.yv0,yvt=g.yvt;
 add(S,seg(u,.18,.38),'f1rect',dtPoly([[ox,oy],[xt,oy],[xt,yv0],[ox,yv0]],DTB,'蓝色矩形面积：初速度 v₀ 在时间 t 内单独贡献的位移 v₀t。','矩形 v₀t',290,335,.3));
 add(S,seg(u,.32,.56),'f1tri',dtPoly([[ox,yv0],[xt,yv0],[xt,yvt]],DTA,'橙色三角形面积：速度增加部分贡献的位移 ½at²。','三角形 ½at²',355,255,.34));
 dtVT(S,u,'f1',ox,oy,sx,sy,v0,a,T,DTB);
 add(S,seg(u,.46,.65),'f1split',dtLine([[[ox,yv0],[xt,yv0]]],DTG,2.3,true,'绿色虚线把梯形分成矩形和三角形。'));
 add(S,seg(u,.56,.76),'f1base',dtLine([[[ox,yv0+22],[xt,yv0+22]]],DTA,2.2,false,'三角形的底边对应时间 t。'));
 add(S,seg(u,.58,.78),'f1height',dtLine([[[xt+18,yv0],[xt+18,yvt]]],DTR,2.2,false,'三角形的竖直边对应速度增加量 at。'));
 add(S,seg(u,.62,.82),'f1at',text(xt+54,(yv0+yvt)/2,'at','tm','速度增加量。'));
 add(S,seg(u,.74,1),'f1derive',text(340,454,'x = v₀t + ½at²','th','也可由 x=½(v₀+v)t 代入 v=v₀+at 得到。'));
 add(S,seg(u,.84,1),'f1zero',text(340,494,'若 v₀ = 0，就简化为 x = ½at²','tm','这与教材表述一致。'));
});
step(12,'两项各有物理意义：v₀t 是“保持初速度不变”会走的位移；½at² 是“速度被加速度改变”额外增加或减少的部分。面积相加，正好对应小车的位移。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'g1title',text(340,40,'面积两块，对应位移两部分','th','蓝色矩形与橙色三角形是代数意义上的两部分。'));
 const ox=110,oy=310,sx=82,sy=22,v0=2,a=1.5,T=4,tau=T*seg(u,.15,.82);
 dtAxes(S,u,'g1g',ox,oy,sx,sy,4.6,10);
 dtVT(S,u,'g1',ox,oy,sx,sy,v0,a,T,DTL);
 if(tau>0){const g=dtGraphGeom(ox,oy,sx,sy,v0,a,tau);
  add(S,1,'g1rect',dtPoly([[ox,oy],[g.xt,oy],[g.xt,g.yv0],[ox,g.yv0]],DTB,'当前蓝色矩形面积等于 v₀t。','',0,0,.28));
  add(S,1,'g1tri',dtPoly([[ox,g.yv0],[g.xt,g.yv0],[g.xt,g.yvt]],DTA,'当前橙色三角形面积等于 ½at²。','',0,0,.35));
  add(S,1,'g1cur',dtLine([[[g.xt,oy+8],[g.xt,g.yvt-8]]],DTR,2,true,'红色竖线标出当前时间 t。'));
 }
 const xrect=v0*tau,xtri=.5*a*tau*tau,xall=xrect+xtri;
 add(S,1,'g1nums',text(340,356,`t=${dtFmt(tau)} s   矩形 ${dtFmt(xrect)} m  +  三角形 ${dtFmt(xtri)} m  =  位移 ${dtFmt(xall)} m`,'tm','数值随动画同步变化。阴影面积与位移数值一致。'));
 dtRoad(S,u,'g1r',468,110,610,5);
 add(S,seg(u,.08,.2),'g1origin',dtLine([[[110,444],[110,492]]],DTG,2.5,false,'绿色竖线是起点，也是坐标原点。'));
 const carx=110+(xall/20)*500;
 add(S,1,'g1car',dtCar(carx,451,DTB,'小车的位置按公式计算；道路比例尺经过缩放。','小车'));
 add(S,1,'g1disp',dtVec(110,420,carx,420,DTP,'紫色箭头表示相对起点的位移 x。',`x=${dtFmt(xall)} m`,(110+carx)/2,398,3));
 add(S,seg(u,.78,1),'g1final',text(340,512,'t=4 s 时：8 m + 12 m = 20 m','th','矩形和三角形面积之和就是总位移。'));
});
step(12,'这个公式是矢量式。直线运动中先规定正方向，v₀、a、x 都用正负号表示方向；若加速度为负，三角形项就是负的，应从矩形项中减去。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'h1title',text(340,40,'正负号表示方向：刹车时的三角形项为负','th','例：v₀=8 m/s，a=−2 m/s²，t=3 s。'));
 add(S,seg(u,.05,.24),'h1axis',dtVec(90,72,600,72,DTGR,'规定向右为正方向。正负号只有相对于这个规定才有意义。','向右为正',525,49,2.4));
 const ox=120,oy=330,sx=110,sy=18,v0=8,a=-2,T=3;
 dtAxes(S,u,'h1g',ox,oy,sx,sy,3.4,10);
 const gg=dtGraphGeom(ox,oy,sx,sy,v0,a,T),xt=gg.xt,yv0=gg.yv0,yvt=gg.yvt;
 add(S,seg(u,.18,.38),'h1rect',dtPoly([[ox,oy],[xt,oy],[xt,yv0],[ox,yv0]],DTB,'蓝色矩形项 v₀t 为正：+24 m。','+v₀t',230,278,.26));
 add(S,seg(u,.36,.58),'h1tri',dtPoly([[ox,yv0],[xt,yv0],[xt,yvt]],DTR,'红色三角形是代数修正项：½at² = −9 m，要从 v₀t 中扣除；它不是时间轴下方的负面积。','½at² = −9 m',310,216,.3));
 add(S,seg(u,.52,.72),'h1net',dtPoly(dtTrapezoid(ox,oy,sx,sy,v0,a,T),DTG,'绿色描边围成的才是扣除后的净位移面积。','',0,0,.03,DTG));
 dtVT(S,u,'h1',ox,oy,sx,sy,v0,a,T,DTB);
 add(S,seg(u,.58,.82),'h1form',text(340,426,'x = 8×3 + ½×(−2)×3² = 24 − 9 = +15 m','th','结果为正，说明 3 s 内位移仍向右。'));
 add(S,seg(u,.72,1),'h1sign',text(340,472,'a 的负号不是“大小为负”，而是方向与规定正方向相反','tm','矢量式必须把符号一起代入。'));
 dtRoad(S,u,'h1r',510,110,610,5);
 const q8=seg(u,.2,.88),ts8=3*q8,xphys8=8*ts8-ts8*ts8,xx=110+430*(xphys8/15);
 add(S,seg(u,.1,.24),'h1car',dtCar(xx,493,DTA,'小车向右运动但因加速度相反而减慢，动画为示意。',''));
});

chapter('3 · 符号、原点与计算');
step(13,'速度穿过时间轴时，不能直接看成一个梯形，要分正、负面积。例：v₀=6 m/s、a=−3 m/s²、t=4 s，正面积 +6 m、负面积 −6 m，位移为 0；公式仍按代数和成立，路程却不是 0。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'i1title',text(340,40,'穿过时间轴：面积要带符号','th','上方为正面积，下方为负面积；代数和才是位移。'));
 const ox=120,oy=300,sx=90,sy=19,v0=6,a=-3,T=4,tau=T*seg(u,.16,.82);
 dtAxes(S,u,'i1g',ox,oy,sx,sy,4.6,5.5,true);
 dtVT(S,u,'i1',ox,oy,sx,sy,v0,a,T,DTB);
 const tcross=2,xz=ox+tcross*sx,xt=ox+T*sx,yz=oy,y0v=oy-v0*sy,yend=oy-(v0+a*T)*sy;
 add(S,seg(u,.28,.5),'i1pos',dtPoly([[ox,oy],[xz,oy],[ox,y0v]],DTG,'绿色正面积：前 2 s 位移 +6 m。','+6 m',185,264,.25));
 add(S,seg(u,.45,.68),'i1neg',dtPoly([[xz,oy],[xt,oy],[xt,yend]],DTR,'红色负面积：后 2 s 位移 −6 m。负号表示方向与正方向相反。','−6 m',400,347,.25));
 add(S,seg(u,.6,.82),'i1zero',dtLine([[[xz,oy+10],[xz,oy-10]]],DTP,3,false,'紫色刻度标出速度为 0 的时刻，小车在这里改变运动方向。'));
 add(S,seg(u,.68,.9),'i1sum',text(340,430,'位移 x = (+6 m) + (−6 m) = 0','th','正、负面积相消；路程却是 12 m。'));
 dtRoad(S,u,'i1r',490,110,610,5);
 const xx=110+500*(6*tau-1.5*tau*tau)/6;
 const vnow=6-3*tau;
 add(S,1,'i1car',dtCar(xx,473,DTB,'小车先向右，再向左回到起点。道路按比例缩放。','',vnow>=0?1:-1));
 add(S,seg(u,.82,1),'i1warn',text(340,520,'v-t 面积表示位移，不直接表示路程','th','要求路程时，要分段取各段面积大小的绝对值。'));
});
step(11,'教材还有一个细节：公式里的 x 是相对于计时起点的位移。若 0 时刻物体的位置坐标为 x₀，则应写成 x−x₀=v₀t+½at²，不要把位置和位移混为一谈。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'j1title',text(340,42,'位置坐标 x 与位移 x−x₀','th','先分清“在哪里”和“移动了多少”。'));
 const y=280,x0=220,x1=490;
 add(S,seg(u,.06,.24),'j1axis',dtVec(90,y,610,y,DTGR,'一维坐标轴，向右为正。','x / m',585,y-28,2.5));
 for(let k=0;k<=5;k++){const xx=130+k*90;add(S,seg(u,.1,.25),'j1tick'+k,dtLine([[[xx,y-6],[xx,y+6]]],DTGR,2,false,'坐标刻度。'));add(S,seg(u,.12,.27),'j1tn'+k,text(xx,y+30,String(k*20),'ts','位置坐标，单位 m。'))}
 add(S,seg(u,.25,.48),'j1start',{type:'solid',x:x0,y:y-34,r:9,fill:DTG,label:'计时起点 x₀',tip:'绿色点表示 0 时刻的位置 x₀，不一定是坐标原点。'});
 add(S,seg(u,.45,.68),'j1end',{type:'solid',x:x1,y:y-34,r:9,fill:DTB,label:'t 时刻位置 x',tip:'蓝色点表示 t 时刻的位置 x。'});
 add(S,seg(u,.55,.82),'j1disp',dtVec(x0,210,x1,210,DTP,'紫色箭头表示位移：从初位置指向末位置。','位移 = x − x₀',335,186));
 add(S,seg(u,.62,.86),'j1num',text(340,340,'例：x₀ = 20 m，x = 80 m  →  x − x₀ = +60 m','tm','正号表示位移向右；这里位置坐标和位移不是一回事。'));
 add(S,seg(u,.74,1),'j1form',text(340,392,'x − x₀ = v₀t + ½at²','th','若计时起点就在原点，x₀=0，就写成教材中的 x=v₀t+½at²。'));
 add(S,seg(u,.84,1),'j1note',text(340,440,'考试时先看清：题目给的是位置坐标，还是相对起点的位移','tm','符号和起点都要先定好。'));
});
step(12,'教材例题：舰载机起飞时初速度 10 m/s，加速度 25 m/s²，匀加速滑行 2.4 s。把数值直接代入 x=v₀t+½at²，滑行距离为 96 m。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'k1title',text(340,40,'教材例题 1：舰载机起飞','th','把飞机在航母跑道上的滑行视为匀加速直线运动。'));
 dtRoad(S,u,'k1r',305,100,620,5);
 add(S,seg(u,.08,.24),'k1ship',box(82,312,500,52,'gray','航母跑道示意','跑道长度和飞机尺寸不按真实比例。'));
 const q11=seg(u,.18,.82),ts11=2.4*q11,xratio11=(10*ts11+12.5*ts11*ts11)/96,xx=150+370*xratio11;
 add(S,seg(u,.1,.25),'k1plane',dtPlane(xx,280,DTB,'舰载机沿跑道匀加速滑行。','飞机'));
 add(S,seg(u,.25,.5),'k1v0',dtVec(xx-20,228,xx+95,228,DTG,'绿色箭头表示初速度方向。','v₀ = 10 m/s',xx+30,204,3));
 dtCard(S,u,'k1c1',75,388,155,'v₀ = 10 m/s','初速度','已知初速度。');
 dtCard(S,u,'k1c2',255,388,155,'a = 25 m/s²','加速度','假设匀加速。');
 dtCard(S,u,'k1c3',435,388,155,'t = 2.4 s','时间','已知滑行时间。');
 add(S,seg(u,.64,.9),'k1calc',text(340,470,'x = 10×2.4 + ½×25×(2.4)² = 24 + 72 = 96 m','th','这里求的是沿跑道方向的位移大小，也就是滑行距离。'));
 add(S,seg(u,.82,1),'k1ans',text(340,510,'答：飞机匀加速滑行的距离是 96 m','tm','数值与教材例题一致。'));
});
step(13,'同一例题的降落部分：规定沿滑行方向为正，v₀=80 m/s，末速度 v=0，t=2.5 s，先求 a=−32 m/s²，再算位移 x=100 m；负号说明加速度方向向后。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'l1title',text(340,40,'教材例题 1：舰载机降落','th','方向复杂时，先建立一维坐标系。'));
 add(S,seg(u,.05,.22),'l1axis',dtVec(90,78,610,78,DTGR,'沿飞机滑行方向建立 x 轴正方向。','x 正方向',535,54,2.5));
 dtRoad(S,u,'l1r',300,100,620,5);
 add(S,seg(u,.08,.22),'l1ship',box(82,307,500,52,'gray','航母跑道示意','阻拦索细节省略，只研究匀减速过程。'));
 const q12=seg(u,.16,.78),ts12=2.5*q12,xratio12=(80*ts12-16*ts12*ts12)/100,xx=165+330*xratio12;
 add(S,seg(u,.1,.24),'l1plane',dtPlane(xx,275,DTB,'飞机着舰后被阻拦索拉住，速度逐渐减到 0。',''));
 add(S,seg(u,.28,.48),'l1v0',dtVec(170,225,365,225,DTG,'初速度沿正方向。','v₀ = +80 m/s',270,201));
 add(S,seg(u,.42,.62),'l1acc',dtVec(430,165,250,165,DTR,'加速度与正方向相反，所以 a 为负。','a = −32 m/s²',340,141));
 dtCard(S,u,'l1c1',80,385,160,'v = v₀ + at','0 = 80 + a×2.5','先由速度与时间关系求加速度。');
 dtCard(S,u,'l1c2',265,385,160,'a = −32 m/s²','大小 32 m/s²','负号表示方向与 x 轴正方向相反。');
 dtCard(S,u,'l1c3',450,385,160,'x = v₀t+½at²','本例化简为 ½v₀t = 100 m','先代入矢量式，再因 v=0 化简。');
 add(S,seg(u,.7,1),'l1ans',text(340,475,'加速度大小 32 m/s²，方向向后；滑行距离 100 m','th','“大小”写正数，方向单独说明。'));
});
step(12,'教材还给出常用推论：把 v=v₀+at 与 x=v₀t+½at² 联立消去 t，可得 v²−v₀²=2ax。已知量和未知量都不涉及时间时，用它往往更简便。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'n1title',text(340,40,'常用推论：不涉及时间时消去 t','th','这是教材本节在位移公式之后给出的速度与位移关系。'));
 dtCard(S,u,'n1a',70,100,220,'v = v₀ + at','速度—时间关系','两个基本公式联立。');
 dtCard(S,u,'n1b',390,100,220,'x = v₀t + ½at²','位移—时间关系','这里的 x 仍是相对计时起点的位移。');
 add(S,seg(u,.3,.52),'n1arr',dtVec(296,124,384,124,DTP,'把第一个式子解出的 t 代入第二个式子。','消去 t',340,100,2.6));
 add(S,seg(u,.48,.72),'n1result',text(340,230,'v² − v₀² = 2ax','th','速度与位移的关系式；直线运动中各量仍按正负号代入。'));
 add(S,seg(u,.58,.78),'n1use',text(340,272,'适用时机：已知量、未知量都不涉及时间','tm','若必须知道时间，仍回到前面的两个基本公式。'));
 add(S,seg(u,.62,.84),'n1cond',text(340,304,'适用条件：加速度恒定的直线运动，各量按同一正方向代入正负号','ts','这个推论只适用于匀变速直线运动。'));
 dtCard(S,u,'n1c1',80,340,165,'v₀ = 80 m/s','v = 0','仍用舰载机降落的数据。');
 dtCard(S,u,'n1c2',258,340,165,'a = −32 m/s²','方向向后','负号必须一起代入。');
 add(S,seg(u,.7,.94),'n1calc',text(340,435,'x = (0² − 80²) / (2×(−32)) = 100 m','tm','与上一幕用位移—时间公式算出的结果一致。'));
 add(S,seg(u,.78,1),'n1note',text(340,492,'它不是第三个独立规律，而是前两个公式消去 t 后的推论','th','符号规则不变：先规定正方向，再代入正负号。'));
});
step(12,'回顾：匀变速直线运动中，v-t 图线与时间轴围成的带符号面积表示位移；把梯形拆成矩形和三角形，就得到 x=v₀t+½at²；不涉及时间时还可用 v²−v₀²=2ax。',(S,u)=>{
 dtWipe(S,u);
 add(S,seg(u,0,.2),'m1title',text(340,40,'位移与时间：四句话，再加一个推论','th','先看图，再拆面积，最后注意符号。'));
 dtCard(S,u,'m1a',70,95,250,'① v-t 面积表示位移','不是路程','速度为正时面积数值就是正位移；更一般地说要按带符号面积理解。');
 dtCard(S,u,'m1b',360,95,250,'② 矩形 + 三角形','v₀t + ½at²','梯形按初速度高度拆开。');
 dtCard(S,u,'m1c',70,230,250,'③ x = v₀t + ½at²','矢量式','直线运动中用正负号表示方向。');
 dtCard(S,u,'m1d',360,230,250,'④ 起点不在原点时','x−x₀ = v₀t+½at²','位置坐标和位移要分清。');
 add(S,seg(u,.48,.72),'m1extra',text(340,330,'推论：v² − v₀² = 2ax（题目不涉及时间时常用）','tm','它由速度—时间、位移—时间两个基本公式联立消去 t 得到。'));
 const ox=165,oy=455,sx=52,sy=12,v0=2,a=1.5,T=4;
 add(S,seg(u,.42,.62),'m1mini',dtLine([[[ox,oy],[ox+4.5*sx,oy]],[[ox,oy],[ox,oy-8*sy]]],DTGR,2,false,'回顾用的小型 v-t 图。'));
 add(S,seg(u,.48,.7),'m1miniarea',dtPoly(dtTrapezoid(ox,oy,sx,sy,v0,a,T),DTB,'小型图中的梯形面积。','',0,0,.22));
 add(S,seg(u,.5,.72),'m1miniline',dtLine([[[ox,oy-v0*sy],[ox+T*sx,oy-(v0+a*T)*sy]]],DTB,3,false,'速度图线。'));
 add(S,seg(u,.68,1),'m1go',text(340,512,'到实验台：调 v₀、a，拖动 t，看面积和位移同步变化','th','重点看蓝色矩形与橙色三角形怎样合成位移。'));
});
