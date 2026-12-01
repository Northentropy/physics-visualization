/* 静电的防止与利用 · 分步导览。按人教版必修第三册第九章第4节组织。 */
function eaHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('eaLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 if(it.arrow)for(const p of it.lines){
  if(p.length<2)continue;
  const k=Math.max(0,Math.min(p.length-2,Math.floor((p.length-1)*(it.arrowAt??.55))));
  const a=p[k],b=p[k+1],x=a[0]+(b[0]-a[0])*.58,y=a[1]+(b[1]-a[1])*.58;
  s+=eaHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
 }
 return s+'</g>';
});
registerType('eaArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':eaHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('eaCharge',(it,T,o,tp)=>{
 const fill=it.sign==='−'?'#2563eb':it.sign==='+'?'#dc2626':'#64748b';
 return `<g${o}${tp}>${it.halo?`<circle cx="${it.x}" cy="${it.y}" r="${it.r*2}" fill="${fill}" opacity=".12"/>`:''}<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="white">${it.sign||''}</text>${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`;
});
registerType('eaCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('eaShape',(it,T,o,tp)=>`<g${o}${tp}><path d="${it.d}" fill="${it.fill||'none'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.sw||2}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 5"':''} fill-rule="${it.fillRule||'nonzero'}"/>${it.label?T(it.lx??it.x,it.ly??it.y,it.label,it.lc||'ts'):''}</g>`);
registerType('eaSign',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="${it.size||15}" font-weight="700" fill="${it.sign==='+'?'#dc2626':'#2563eb'}">${it.sign}</text></g>`);
registerType('eaShell',(it,T,o,tp)=>{
 const dash=it.mesh?' stroke-dasharray="7 7"':'';
 let grid='';
 if(it.mesh){
  for(let k=-2;k<=2;k++)grid+=`<line x1="${it.x-it.rx*.76}" y1="${it.y+k*it.ry*.34}" x2="${it.x+it.rx*.76}" y2="${it.y+k*it.ry*.34}" stroke="${it.stroke||'#64748b'}" stroke-width="1.3" opacity=".55"/>`;
  for(let k=-2;k<=2;k++)grid+=`<line x1="${it.x+k*it.rx*.34}" y1="${it.y-it.ry*.76}" x2="${it.x+k*it.rx*.34}" y2="${it.y+it.ry*.76}" stroke="${it.stroke||'#64748b'}" stroke-width="1.3" opacity=".55"/>`;
 }
 return `<g${o}${tp}><ellipse cx="${it.x}" cy="${it.y}" rx="${it.rx}" ry="${it.ry}" fill="${it.mesh?'rgba(100,116,139,.06)':it.fill||'rgba(148,163,184,.22)'}" stroke="${it.stroke||'#64748b'}" stroke-width="${it.mesh?3:8}"${dash}/>${grid}<ellipse cx="${it.x}" cy="${it.y}" rx="${Math.max(2,it.rx-it.wall)}" ry="${Math.max(2,it.ry-it.wall)}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.2"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.ry+20,it.label,'ts'):''}</g>`;
});
registerType('eaScope',(it,T,o,tp)=>{
 const a=(it.a||0)*Math.PI/180,x=it.x,y=it.y,L=48;
 const lx=x-Math.sin(a)*L,ly=y+38+Math.cos(a)*L,rx=x+Math.sin(a)*L,ry=y+38+Math.cos(a)*L;
 return `<g${o}${tp}><circle cx="${x}" cy="${y}" r="13" fill="#94a3b8" stroke="var(--border-strong)"/><line x1="${x}" y1="${y+13}" x2="${x}" y2="${y+52}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="${y+52}" x2="${lx}" y2="${ly}" stroke="#d97706" stroke-width="2.7" stroke-linecap="round"/><line x1="${x}" y1="${y+52}" x2="${rx}" y2="${ry}" stroke="#d97706" stroke-width="2.7" stroke-linecap="round"/>${it.label?T(x,y+96,it.label,'ts'):''}</g>`;
});


const EA_POS='#dc2626',EA_NEG='#2563eb',EA_FIELD='#0891b2',EA_FORCE='#ea580c',EA_SUM='#059669',EA_PURPLE='#7c3aed',EA_GRAY='#64748b',EA_AMBER='#d97706',EA_DARK='#475569';
const eaWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const eaText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const eaCard=(x,y,w,h,rows,tip='')=>({type:'eaCard',x,y,w,h,rows,tip});
const eaArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'eaArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash,x:x1,y:y1,w:Math.abs(x2-x1)||20,h:Math.abs(y2-y1)||20});
const eaCharge=(x,y,r,sign,label,tip,lx,ly,halo=true)=>({type:'eaCharge',x,y,r,sign,label,tip,lx,ly,halo});
const eaLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'eaLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const eaShape=(d,x,y,fill,stroke,tip,extra={})=>({type:'eaShape',d,x,y,fill,stroke,tip,...extra});
const eaSign=(x,y,sign,tip,size=15)=>({type:'eaSign',x,y,sign,tip,size});
const eaShell=(x,y,rx,ry,wall,mesh,label,tip)=>({type:'eaShell',x,y,rx,ry,wall,mesh,label,tip,w:rx*2,h:ry*2});
const eaScope=(x,y,a,label,tip)=>({type:'eaScope',x,y,a,label,tip,w:90,h:105});
const eaQ=(x1,y1,cx,cy,x2,y2,f)=>{const a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;return[a*x1+b*cx+c*x2,a*y1+b*cy+c*y2]};
const eaCurve=(x1,y1,cx,cy,x2,y2,n=18)=>{const pts=[];for(let i=0;i<=n;i++){const f=i/n,a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;pts.push([a*x1+b*cx+c*x2,a*y1+b*cy+c*y2])}return pts};
const eaCirclePath=(cx,cy,r,n=32)=>{const p=[];for(let i=0;i<=n;i++)p.push([cx+r*Math.cos(i/n*Math.PI*2),cy+r*Math.sin(i/n*Math.PI*2)]);return p};
function eaSurfaceSigns(S,prefix,leftX,rightX,cy,tipL,tipR){
 [-54,-27,0,27,54].forEach((dy,i)=>add(S,1,prefix+'L'+i,eaSign(leftX+(i%2)*4,cy+dy,'−',tipL,14)));
 [-54,-27,0,27,54].forEach((dy,i)=>add(S,1,prefix+'R'+i,eaSign(rightX-(i%2)*4,cy+dy,'+',tipR,14)));
}
function eaUniform(S,u,prefix,x1,x2,ys,color,tip,arrowLen=0){
 ys.forEach((y,i)=>{
  add(S,seg(u,.05+i*.04,.28+i*.04),prefix+i,eaLines([[[x1,y],[x2,y]]],color,2.7,tip,false,true,.58));
 });
}

chapter('1 · 从问题出发');
step(13,'自然界到处都有静电：生产中的搅拌、挤压、切割，生活中的穿衣、脱衣、运动，都可能产生静电。教材先问：在加油站给车加油前，为什么要触摸一下静电释放器？',(S,u)=>{
 eaWipe(S,u);
 add(S,seg(u,.04,.2),'title1',eaText(340,70,'静电：既要防止，也能利用','th','本节围绕静电平衡、尖端放电、静电屏蔽和静电吸附展开。'));
 add(S,seg(u,.14,.32),'life1',eaCard(155,190,220,100,['生活中的静电','穿衣、脱衣、运动','都可能产生静电'],'教材开篇列举的生活实例。'));
 add(S,seg(u,.24,.42),'life2',eaCard(525,190,220,100,['生产中的静电','搅拌、挤压、切割','也可能产生静电'],'教材开篇列举的生产实例。'));
 const z=seg(u,.42,.62);
 if(z>0){
  add(S,seg(u,.42,.58),'car',eaShape('M232 342 L258 310 L350 310 L382 342 L414 342 Q426 342 426 354 L426 368 L224 368 L224 350 Q224 342 232 342 Z',320,340,'rgba(2,132,199,.18)','#0284c7','汽车示意。加油前要释放人体带的静电。',{sw:2.5}));
  add(S,seg(u,.44,.6),'carwin',eaShape('M265 317 L288 317 L288 337 L248 337 Z M296 317 L344 317 L370 337 L296 337 Z',320,328,'rgba(226,232,240,.35)','#0284c7','车窗。',{sw:1.5}));
  add(S,seg(u,.46,.62),'wheel1',eaShape('M262 368 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0',275,368,'#334155','#0f172a','车轮。',{sw:2}));
  add(S,seg(u,.46,.62),'wheel2',eaShape('M360 368 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0',373,368,'#334155','#0f172a','车轮。',{sw:2}));
  add(S,seg(u,.48,.64),'person',eaCharge(180,340,18,'', '人','人体在活动后可能带电。',180,385,false));
  add(S,seg(u,.56,.72),'spark',eaArrow(200,338,224,344,EA_AMBER,'','触摸静电释放器，把静电安全导走。',0,-15,3));
 }
 add(S,seg(u,.72,1),'hookq',eaCard(340,470,560,72,['为什么先摸一下静电释放器？','答案藏在导体重新分配电荷的规律里'],'静电火花可能引燃易燃蒸气，所以要防止静电积累。'))});

chapter('2 · 静电平衡');
step(13,'把一个不带电的金属导体放进电场强度为 E₀ 的电场中。金属里的自由电子受力方向与电场方向相反，开始向左定向移动；正离子只在平衡位置附近振动，不跟着迁移。',(S,u)=>{
 eaWipe(S,u);
 eaUniform(S,u,'ef2',70,610,[105,165,225,285,345],EA_FIELD,'蓝色箭头表示外加电场 E₀，方向向右。');
 add(S,seg(u,.12,.3),'metal2',eaShape('M250 145 L430 145 L430 295 L250 295 Z',340,220,'rgba(148,163,184,.25)','#64748b','不带电的金属导体 ABCD。',{sw:3}));
 add(S,seg(u,.16,.32),'corners2',eaText(250,132,'A','tm','导体角点 A。'));
 add(S,seg(u,.16,.32),'cornerb2',eaText(250,309,'B','tm','导体角点 B。'));
 add(S,seg(u,.16,.32),'cornerc2',eaText(430,132,'D','tm','导体角点 D。'));
 add(S,seg(u,.16,.32),'cornerd2',eaText(430,309,'C','tm','导体角点 C。'));
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){
  const x=275+c*48+Math.sin(u*18+r+c)*1.6,y=178+r*45+Math.cos(u*16+r*2+c)*1.6;
  add(S,seg(u,.2,.38),'ion'+r+c,eaSign(x,y,'+','正离子只在平衡位置附近振动，不定向移动。',13));
 }
 for(let i=0;i<6;i++){
  const f=seg(u,.36+i*.035,.82+i*.035),x=410-125*E(f),y=164+i*23;
  if(f>0)add(S,1,'e2'+i,eaCharge(x,y,7,'−','','自由电子向左移动，最后聚集在导体左侧。',x,y+18,false));
 }
 add(S,seg(u,.58,.78),'forcee',eaArrow(392,332,310,332,EA_FORCE,'电子受力','自由电子向左移动。',-20,18,3.2));
 add(S,seg(u,.82,1),'note2',eaText(340,497,'电场向右，电子受力向左；移动的是自由电子，不是正离子','th','负电荷受力方向与电场强度方向相反。'))});

step(13,'电子在左侧积累，右侧因缺少电子而显正电。导体两侧出现的正、负感应电荷，在导体内部产生与 E₀ 方向相反的电场 E′，两个电场叠加后，导体内部电场被削弱。',(S,u)=>{
 eaWipe(S,u);
 eaUniform(S,u,'ef3',70,610,[105,165,225,285,345],EA_FIELD,'外电场 E₀ 仍然存在。');
 add(S,seg(u,.05,.22),'metal3',eaShape('M250 145 L430 145 L430 295 L250 295 Z',340,220,'rgba(148,163,184,.25)','#64748b','金属导体。',{sw:3}));
 eaSurfaceSigns(S,'sg3',248,432,220,'左侧积累负电荷。','右侧缺少电子，显正电。');
 for(let i=0;i<3;i++)add(S,seg(u,.34+i*.07,.55+i*.07),'ep3'+i,eaArrow(390,178+i*42,292,178+i*42,EA_PURPLE,'','感应电荷在内部产生的电场 E′，方向向左。',0,-16,3.1));
 add(S,seg(u,.55,.74),'labe0',eaText(132,392,'E₀ 向右','tm','外加电场。'));
 add(S,seg(u,.55,.74),'labep',eaText(535,392,'E′ 向左','tm','感应电荷产生的附加电场。'));
 add(S,seg(u,.7,.9),'super3',eaCard(340,450,540,68,['导体内部：E = E₀ + E′（矢量叠加）','E′ 与 E₀ 方向相反，内部电场减弱'],'电场叠加是本节理解静电平衡的关键。'))});

step(13,'只要内部还有电场，自由电子就会继续定向移动，感应电荷继续重新分布；直到导体内部各点的电场强度 E＝0，自由电子不再定向移动，导体达到静电平衡状态。',(S,u)=>{
 eaWipe(S,u);
 const lines=[];
 [[70,120,238,120],[70,170,238,170],[70,220,238,220],[70,270,238,270],[70,320,238,320],[442,120,610,120],[442,170,610,170],[442,220,610,220],[442,270,610,270],[442,320,610,320]].forEach(a=>lines.push([[a[0],a[1]],[a[2],a[3]]]));
 add(S,seg(u,.05,.25),'fl4',eaLines(lines,EA_FIELD,2.7,'外部电场线在负电荷处终止、在正电荷处发出；导体内部没有电场线。',false,true,.62));
 add(S,seg(u,.1,.28),'metal4',eaShape('M250 145 L430 145 L430 295 L250 295 Z',340,220,'rgba(148,163,184,.28)','#64748b','达到静电平衡的金属导体。',{sw:3}));
 eaSurfaceSigns(S,'sg4',248,432,220,'感应负电荷分布在导体外表面。','感应正电荷分布在导体外表面。');
 add(S,seg(u,.34,.52),'zero4',eaCard(340,220,220,70,['E = 0','内部处处为 0'],'处于静电平衡状态的导体，其内部电场强度处处为 0。'));
 const jit=Math.sin(u*30)*1.7;
 add(S,seg(u,.54,.72),'freee4',eaSign(340+jit,282,'−','自由电子仍有无规则热运动，但不再发生定向移动。',15));
 add(S,seg(u,.56,.78),'freee4lab',eaText(340,333,'热运动中的自由电子，不是净电荷','ts','导体内部仍有自由电子和正离子；静电平衡时没有净剩电荷，电子也不再定向移动。'));
 add(S,seg(u,.68,.88),'def4',eaCard(340,438,550,74,['静电平衡','内部 E 处处为 0 · 自由电子不再定向移动'],'这是教材给出的静电平衡判据。'));
 add(S,seg(u,.88,1),'surf4',eaText(340,501,'净电荷只分布在导体外表面，导体内部没有净剩电荷','tm','注意不是没有电荷，而是没有净剩电荷。'))});

chapter('3 · 静电屏蔽');
step(13,'如果放进静电场的是带空腔的导体，静电平衡时内表面没有净电荷，导体壳壁内电场为 0；电场线只能在空腔之外，不会进入空腔，所以空腔里的电场强度也处处为 0。',(S,u)=>{
 eaWipe(S,u);
 const lines=[];
 for(const y of [95,145,195,245,295,345]){
  lines.push([[60,y],[215,y]]);
  lines.push([[465,y],[620,y]]);
 }
 lines.push(eaCurve(60,72,340,28,620,72));
 lines.push(eaCurve(60,370,340,414,620,370));
 add(S,seg(u,.05,.24),'fl5',eaLines(lines,EA_FIELD,2.6,'电场线绕在导体壳外，不能进入空腔。',false,true,.58));
 add(S,seg(u,.16,.34),'shell5',eaShell(340,220,130,105,22,false,'','带空腔的导体壳。壳壁记为 W，空腔记为 C。'));
 add(S,seg(u,.26,.42),'walllab',eaText(493,137,'壳壁 W','tm','导体材料所在的壳壁。'));
 add(S,seg(u,.32,.48),'cavlab',eaText(340,220,'空腔 C','th','壳内的空腔。'));
 add(S,seg(u,.42,.6),'zero5',eaText(340,266,'E = 0','th','空腔内电场强度处处为 0。'));
 eaSurfaceSigns(S,'sg5',208,472,220,'外表面感应负电荷。','外表面感应正电荷。');
 add(S,seg(u,.66,.86),'inner5',eaCard(340,442,560,70,['内表面没有净电荷','腔内无带电体且达静电平衡时，空腔内电场为 0'],'教材对带空腔导体的结论；这里补上结论成立的前提。'));
 add(S,seg(u,.88,1),'warn5',eaText(340,502,'“内部没有净剩电荷”不等于里面没有任何带电粒子','tm','金属中本来就有大量自由电子和正离子，只是净电荷分布在外表面。'))});

step(13,'静电屏蔽有直接的实验证据：带电金属球靠近验电器但不接触，箔片张开；用金属罩把验电器罩起来，再让同一个带电球靠近，箔片不张开。外电场被金属罩挡住了。',(S,u)=>{
 eaWipe(S,u);
 add(S,seg(u,.05,.2),'case1t',eaText(170,82,'未屏蔽：箔片张开','th','带电球靠近验电器，不接触。'));
 add(S,seg(u,.05,.2),'case2t',eaText(510,82,'有金属罩：箔片不张','th','金属罩内电场保持为 0。'));
 const qx1=72,qx2=380;
 add(S,seg(u,.14,.3),'q61',eaCharge(qx1,190,24,'+','带电球','带正电的金属球，不接触验电器。'));
 add(S,seg(u,.14,.3),'q62',eaCharge(qx2,190,24,'+','带电球','同一个带电球靠近金属罩。'));
 add(S,seg(u,.2,.36),'sc61',eaScope(195,162,28,'验电器','外电场使验电器中电荷重新分布，箔片张开。'));
 add(S,seg(u,.28,.44),'arr61',eaArrow(98,190,143,190,EA_FIELD,'','外电场作用到验电器。',0,-16,3));
 add(S,seg(u,.34,.5),'cage6',eaShell(535,218,92,105,13,false,'金属罩','封闭金属壳把验电器罩住。'));
 add(S,seg(u,.42,.58),'sc62',eaScope(535,190,0,'罩内验电器','罩内电场为 0，箔片保持闭合。'));
 add(S,seg(u,.55,.72),'stop6',eaLines([[[406,190],[443,190]]],EA_FIELD,3,'外部电场到金属罩外表面为止。',false,true,.6));
 add(S,seg(u,.68,1),'zero6',eaCard(340,444,600,108,['罩内 E = 0：可保护罩内仪器','前提：腔内无带电体且已达静电平衡','屏蔽外电场不要求接地','壳内带电体对外仍有影响；挡住这种影响需接地'],'封闭金属壳能屏蔽外电场；若带电体在腔内，未接地外壳仍会把影响传到壳外，因此屏蔽内部产生的电场需要接地。'))});

step(13,'实现静电屏蔽不一定用密封金属容器，金属网也能起屏蔽作用，这是教材的理想化结论。野外高压输电线上方还有与大地相连的导线，教材把它们画成稀疏金属“网”起保护作用；工程上它们主要承担接闪和泄流。',(S,u)=>{
 eaWipe(S,u);
 add(S,seg(u,.05,.2),'meshdemo',eaShell(160,225,105,112,13,true,'金属网罩','金属网虽然有孔，仍能起屏蔽作用。'));
 add(S,seg(u,.18,.34),'meshscope',eaScope(160,198,0,'罩内验电器','教材演示中，罩上网罩后箔片不张开。'));
 add(S,seg(u,.05,.2),'meshq',eaCharge(38,205,22,'+','','带电球靠近金属网罩。'));
 add(S,seg(u,.28,.46),'meshnote',eaCard(160,420,250,70,['金属网也能屏蔽','教材理想化结论'],'教材明确给出金属网可以屏蔽；真实网孔的屏蔽效果还与网孔尺寸、频率和结构有关。'));
 /* 高压线场景 */
 add(S,seg(u,.38,.52),'sky7',eaShape('M340 105 C365 78 420 83 438 105 C465 88 520 99 528 127 C560 127 580 148 570 170 L360 170 C335 160 325 125 340 105 Z',455,135,'rgba(100,116,139,.24)','#64748b','雷雨云示意。',{sw:2}));
 for(let i=0;i<3;i++){
  const y=270+i*30;
  add(S,seg(u,.42,.58),'wire7'+i,eaLines([[[320,y],[650,y]]],EA_DARK,4,'三条高压输电线。',false,false));
 }
 add(S,seg(u,.5,.66),'gwire7a',eaLines([[[320,205],[650,205]]],EA_AMBER,3,'上方第一条接地导线。'));
 add(S,seg(u,.54,.7),'gwire7b',eaLines([[[320,225],[650,225]]],EA_AMBER,3,'上方第二条接地导线。两条导线与大地相连，形成稀疏金属网。'));
 add(S,seg(u,.58,.74),'gdown7',eaLines([[[650,205],[666,205],[666,355]],[[650,225],[658,225],[658,355]]],EA_AMBER,2.4,'接地导线与大地相连。'));
 add(S,seg(u,.62,.8),'ground7',eaLines([[[330,355],[670,355]],[[346,355],[330,370]],[[382,355],[366,370]],[[610,355],[594,370]],[[646,355],[630,370]]],EA_GRAY,2.6,'地面。'));
 add(S,seg(u,.72,.9),'shield7',eaCard(485,420,280,74,['上方两条导线接地','接闪并把雷电流导入大地','教材简化为稀疏金属“网”'],'教材图 9.4-6 的工程实例。严格说，这不是封闭空腔式的完整法拉第屏蔽，主要提供接闪和泄流保护。'));
 add(S,seg(u,.9,1),'key7',eaText(340,504,'金属网屏蔽是教材理想化；工程接地线还承担接闪和泄流','tm','屏蔽的核心不是“没有孔”，而是导体重建电荷分布，使被保护区域合电场显著减弱。'))});

chapter('4 · 尖端放电');
step(13,'静电平衡时，导体内部没有净剩电荷，电荷只分布在导体外表面；越尖锐的位置，电荷密度越大，周围电场强度越大。尖端不是“喜欢存电”，而是相同电荷在曲率大的地方更集中。',(S,u)=>{
 eaWipe(S,u);
 add(S,seg(u,.05,.2),'smooth8',eaShape('M95 220 C95 150 155 105 215 105 C275 105 335 150 335 220 C335 290 275 335 215 335 C155 335 95 290 95 220 Z',215,220,'rgba(148,163,184,.22)','#64748b','平滑导体。',{sw:3}));
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2,x=215+124*Math.cos(a),y=220+108*Math.sin(a);
  add(S,seg(u,.18,.42),'ss'+i,eaSign(x,y,'+','平滑表面上，电荷分布较均匀，符号画在导体外表面。',13));
 }
 const sharpD='M385 225 C385 158 445 112 505 112 C552 112 585 160 630 220 C585 280 552 328 505 328 C445 328 385 292 385 225 Z';
 add(S,seg(u,.05,.2),'sharp8',eaShape(sharpD,505,220,'rgba(148,163,184,.22)','#64748b','带尖端的导体。',{sw:3}));
 const pts=[[390,193],[385,225],[390,256],[423,144],[423,302],[475,116],[475,325],[527,116],[527,324],[568,144],[568,296],[608,191],[608,249],[630,220]];
 pts.forEach((p,i)=>add(S,seg(u,.25+i*.018,.48+i*.018),'sh8'+i,eaSign(p[0],p[1],'+',i>10?'尖端附近电荷密度更大。':'外表面的正电荷。',i>10?17:13)));
 for(const yy of [150,220,290]){
  add(S,seg(u,.48,.66),'fl8'+yy,eaLines([[[632,yy],[660,yy]]],EA_FIELD,3,'尖端周围电场线更密集，表示电场更强。',false,true,.55));
 }
 add(S,seg(u,.66,.86),'cmp8',eaCard(340,438,560,74,['尖端处：电荷密度大，周围电场强度大','平滑处：电荷分布相对稀疏'],'教材关于导体外表面电荷分布的结论。'));
 add(S,seg(u,.86,1),'not8',eaText(340,503,'电荷都在外表面；尖端“更密”是面密度比较，不是说尖端凭空造电','tm','电荷总量仍守恒。'))});

step(13,'尖端周围强电场使空气中残留的带电粒子剧烈运动，撞击空气分子，把分子中的正、负电荷分开——这叫空气的电离。电离出的粒子又继续撞击，产生更多带电粒子。',(S,u)=>{
 eaWipe(S,u);
 add(S,seg(u,.05,.2),'tip9',eaShape('M115 320 C190 295 260 250 335 210 C285 285 220 335 135 365 Z',220,292,'rgba(100,116,139,.35)','#64748b','带正电的金属尖端。',{sw:2.5}));
 const tipPts9=[[135,365],[170,298],[195,339],[225,271],[248,304],[280,241],[335,210]];
 tipPts9.forEach((p,i)=>add(S,seg(u,.14+i*.015,.3+i*.015),'tipq'+i,eaSign(p[0],p[1],'+','正电荷分布在金属尖端的外表面。',15)));
 add(S,seg(u,.25,.42),'strong9',eaCard(335,135,210,66,['尖端附近','电场很强'],'强电场足以使空气电离。'));
 const centers=[[420,205],[500,250],[570,185]];
 centers.forEach((c,i)=>{
  const f=seg(u,.35+i*.16,.62+i*.16);
  add(S,seg(u,.3+i*.12,.42+i*.12),'mol'+i,eaCharge(c[0],c[1],16,'','空气分子','中性的空气分子。',c[0],c[1]+38,false));
  del(S,seg(u,.46+i*.12,.58+i*.12),'mol'+i);
  if(f>0){
   add(S,1,'pos'+i,eaCharge(c[0]+20*f,c[1]+20*f,11,'+','','失去电子而带正电的离子。',c[0]+38,c[1]+45,false));
   add(S,1,'ele'+i,eaCharge(c[0]-30*f,c[1]-16*f,8,'−','','电离出的自由电子。',c[0]-38,c[1]-35,false));
  }
 });
 add(S,seg(u,.55,.78),'hit9',eaArrow(486,238,558,190,EA_FORCE,'撞击','带电粒子沿箭头加速撞向尚未电离的空气分子，使它分成正、负电荷。',-72,-18,3));
 add(S,seg(u,.56,.78),'target9',eaShape('M558 185 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0',570,185,'none','#94a3b8','箭头指向的尚未电离的中性空气分子；碰撞后它分成正、负电荷。',{sw:1.7,dash:true}));
 add(S,seg(u,.58,.8),'targetlab9',eaText(614,166,'未电离分子','ts','箭头指向的是碰撞前尚未电离的中性空气分子。'));
 add(S,seg(u,.68,.86),'aval9',eaCard(455,425,350,78,['电离 → 加速 → 再撞击','带电粒子迅速增多'],'这是雪崩式过程的简化示意。'));
 add(S,seg(u,.84,1),'def9',eaText(340,503,'空气的电离：空气分子中的正、负电荷被分离','th','中性分子变成自由电子和正离子。'))});

step(13,'与尖端电荷符号相反的粒子被吸向尖端并中和，这就是尖端放电。带负电雷雨云使避雷针尖端感应出正电荷：空气电离后，负电荷下行到尖端，正离子上行进入大气。教材称这可中和电荷、避免雷击；现代防雷更强调受控接闪和安全泄流。',(S,u)=>{
 eaWipe(S,u);
 /* 左侧尖端放电机理 */
 add(S,seg(u,.05,.18),'tip10',eaShape('M80 320 C145 290 205 245 270 205 C225 278 165 330 96 356 Z',172,285,'rgba(100,116,139,.35)','#64748b','带正电尖端。',{sw:2.4}));
 const tipPts10=[[96,356],[128,295],[146,332],[175,266],[222,236],[270,205]];
 tipPts10.forEach((p,i)=>add(S,seg(u,.12+i*.015,.26+i*.015),'tp'+i,eaSign(p[0],p[1],'+','正电荷分布在尖端外表面。',15)));
 const starts=[[382,158],[414,210],[392,268],[430,318]];
 for(let i=0;i<4;i++){
  const f=(u*.9+i*.24)%1,x=starts[i][0]+(318-starts[i][0])*E(f),y=starts[i][1]+(214-starts[i][1])*E(f);
  if(u>.24)add(S,1,'negion'+i,eaCharge(x,y,10,'−','','带负电粒子被吸向带正电尖端。',x,y+28,false));
 }
 add(S,seg(u,.38,.62),'negarr10',eaArrow(392,266,322,216,EA_NEG,'','蓝色负电荷被带正电的尖端吸引，箭头指向尖端。',-8,22,2.8));
 add(S,seg(u,.54,.72),'neutral10',eaText(332,192,'中和','tm','异种电荷到达尖端后发生中和。'));
 add(S,seg(u,.72,.88),'def10',eaCard(195,445,290,78,['尖端放电','相当于导体从尖端失去电荷'],'教材定义。'));
 /* 右侧避雷针 */
 add(S,seg(u,.16,.3),'cloud10',eaShape('M410 56 C430 32 472 36 488 56 C512 41 555 51 562 77 C590 78 608 96 600 118 L420 118 C398 108 392 74 410 56 Z',505,83,'rgba(100,116,139,.3)','#64748b','带负电雷雨云。',{sw:2}));
 for(let i=0;i<5;i++)add(S,seg(u,.22,.34),'cq'+i,eaSign(438+i*34,90,'−','雷雨云带负电的示意。',13));
 add(S,seg(u,.25,.4),'house10',eaShape('M430 265 L430 385 L585 385 L585 265 L508 215 Z',508,305,'rgba(217,119,6,.2)','#a16207','建筑物。',{sw:2.5}));
 add(S,seg(u,.34,.48),'rod10',eaLines([[[508,215],[508,145]],[[508,385],[508,430]],[[478,430],[538,430]]],EA_DARK,4,'尖锐金属棒、粗导线和地下金属板保持良好接触。'));
 add(S,seg(u,.42,.56),'rodq10',eaSign(508,157,'+','负电雷雨云使金属棒尖端感应出正电荷。',17));
 add(S,seg(u,.46,.64),'airdir10a',eaArrow(520,151,552,121,EA_POS,'','红色正离子受正尖端排斥、受负电云吸引，向上进入大气。',-4,-8,2.6));
 add(S,seg(u,.46,.64),'airdir10b',eaArrow(474,121,499,148,EA_NEG,'','蓝色负电荷被带正电的尖端吸引，向下运动并发生中和。',-38,-12,2.6));
 for(let i=0;i<3;i++){
  const f=(u*1.15+i*.31)%1,p=eaQ(516+i*7,151+i*2,534+i*8,134-i*2,554+i*9,118,f);
  if(u>.48)add(S,1,'upion'+i,eaCharge(p[0],p[1],7,'+','','正离子向上进入大气，参与中和云下空间的负电荷。',p[0],p[1]+18,false));
 }
 for(let i=0;i<2;i++){
  const f=(u*1.2+i*.37)%1,p=eaQ(470+i*18,121,482+i*14,134+i*3,500+i*4,148,f);
  if(u>.52)add(S,1,'downion'+i,eaCharge(p[0],p[1],7,'−','','负电荷被吸向带正电的尖端，到达后发生中和。',p[0],p[1]+18,false));
 }
 add(S,seg(u,.78,1),'use10',eaCard(505,459,286,84,['避雷针（教材模型）','正离子上行进入大气','实际防雷：受控接闪并安全泄流'],'教材用尖端放电说明避雷针；现代防雷科学强调它主要提供受控接闪点和泄流入地通道，并不是阻止雷电发生。'))});

chapter('5 · 静电的利用与防止');
step(13,'静电也能利用。静电除尘时，线状电离器 B 接负高压、板状收集器 A 接正高压，B 附近强电场使气体电离；电子向正极运动，使粉尘带负电，粉尘被吸到正极板上，最后在重力作用下落入漏斗。',(S,u)=>{
 eaWipe(S,u);
 add(S,seg(u,.05,.2),'dustbox',eaShape('M105 82 L575 82 L575 405 L105 405 Z',340,245,'rgba(148,163,184,.08)','#64748b','静电除尘器示意。',{sw:2.5}));
 for(const x of [145,535]){
  add(S,seg(u,.12,.26),'plate'+x,eaLines([[[x,105],[x,355]]],EA_POS,7,'板状收集器 A，接高压电源正极。'));
  for(let i=0;i<5;i++)add(S,seg(u,.18,.32),'pp'+x+i,eaSign(x+10,125+i*45,'+','收集器 A 带正电。',13));
 }
 add(S,seg(u,.16,.3),'wireb',eaLines([[[340,105],[340,355]]],EA_NEG,3.5,'线状电离器 B，接高压电源负极。'));
 for(let i=0;i<6;i++)add(S,seg(u,.22,.34),'nn'+i,eaSign(352,120+i*42,'−','电离器 B 带负电。',13));
 add(S,seg(u,.3,.44),'strong11',eaText(340,382,'距 B 越近，电场强度越大','tm','B 附近空气分子更容易被电离。'));
 for(let i=0;i<6;i++){
  const side=i%2?1:-1,x0=340+side*(22+i*7),y0=125+i*33,f=seg(u,.42+i*.04,.78+i*.04),x=x0+side*(150-x0%15)*E(f)*.55,y=y0+10*Math.sin(f*Math.PI*2);
  add(S,seg(u,.38+i*.04,.55+i*.04),'dust'+i,eaCharge(x,y,7,i%3?'−':'','粉尘','电子遇到粉尘，使粉尘带负电。',x,y+21,false));
 }
 add(S,seg(u,.62,.78),'toA1',eaArrow(405,180,510,180,EA_FORCE,'','带负电粉尘被吸向正极 A。',-18,-15,3));
 add(S,seg(u,.62,.78),'toA2',eaArrow(275,250,170,250,EA_FORCE,'','带负电粉尘被吸向正极 A。',-8,18,3));
 add(S,seg(u,.76,.9),'hopper',eaShape('M230 405 L450 405 L395 470 L285 470 Z',340,435,'rgba(100,116,139,.2)','#64748b','粉尘最后在重力作用下落入漏斗。',{sw:2.3}));
 add(S,seg(u,.86,1),'use11',eaText(340,505,'静电除尘：让尘埃带电，再用静电力把它收集起来','th','用于除去有害微粒或回收物资，例如回收水泥粉尘。'))});

step(13,'同样的静电吸附原理还用于喷漆和复印：带负电的油漆微粒在静电力作用下飞向作为正极的工件；复印机利用光导体鼓的充电、曝光、显影、转印和放电完成复印。防止静电，则要避免电荷积累和静电火花。',(S,u)=>{
 eaWipe(S,u);
 /* 喷漆 */
 add(S,seg(u,.05,.2),'sprayT',eaText(170,82,'静电喷漆','th','油漆微粒带负电，工件作为正极。'));
 add(S,seg(u,.12,.26),'gun',eaShape('M55 190 L120 190 L120 215 L55 215 Z M112 197 L142 202 L112 208 Z',95,202,'rgba(100,116,139,.3)','#64748b','接负高压的涂料雾化器。',{sw:2}));
 add(S,seg(u,.18,.32),'work',eaShape('M280 145 L315 145 L315 275 L280 275 Z',298,210,'rgba(217,119,6,.25)','#a16207','工件作为正极。',{sw:2.5}));
 for(let i=0;i<4;i++)add(S,seg(u,.22,.36),'wq'+i,eaSign(302,162+i*32,'+','工件带正电。',13));
 for(let i=0;i<6;i++){
  const f=seg(u,.35+i*.04,.75+i*.04),x=140+130*E(f),y=190+((i%3)-1)*28+18*Math.sin(f*Math.PI);
  if(f>0)add(S,1,'paint'+i,eaCharge(x,y,6,'−','','带负电的油漆微粒飞向正极工件。',x,y+19,false));
 }
 /* 复印 */
 add(S,seg(u,.36,.5),'copyT',eaText(505,82,'静电复印','th','复印机也应用静电吸附。'));
 const stages=['充电','曝光','显影','转印','放电'];
 stages.forEach((s,i)=>{
  const x=395+i*54;
  add(S,seg(u,.42+i*.05,.58+i*.05),'cp'+i,eaCard(x,180,48,44,[s],'复印机工作流程中的一个环节。'));
  if(i<4)add(S,seg(u,.48+i*.05,.62+i*.05),'cpa'+i,eaArrow(x+25,180,x+48,180,EA_GRAY,'','工作流程顺序。',0,-8,2));
 });
 add(S,seg(u,.64,.78),'copynote',eaText(505,240,'有机光导体鼓：无光时绝缘，受光照时变成导体','ts','这是教材对复印核心部件的说明。'));
 /* 防止 */
 add(S,seg(u,.68,.84),'prevent',eaCard(340,390,570,92,['防止静电危害','释放人体静电 · 设备接地 · 高压设备表面尽量光滑','医院手术台、煤矿等场所要警惕静电火花'],'这里说的是防止电荷积累和静电火花；金属壳或金属网屏蔽主要用于隔绝电场影响，不能与接地释放静电混为一谈。'));
 add(S,seg(u,.86,1),'finish',eaText(340,503,'到下面实验台：切换金属罩、改变尖端形状，亲自检验这些结论','th','重点观察内部电场、外表面电荷分布和尖端放电趋势。'))});
