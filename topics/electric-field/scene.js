/* 电场 电场强度 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function efHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('efLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 if(it.arrow)for(const p of it.lines){
  if(p.length<2)continue;
  const k=Math.max(0,Math.min(p.length-2,Math.floor((p.length-1)*(it.arrowAt??.55))));
  const a=p[k],b=p[k+1],x=a[0]+(b[0]-a[0])*.55,y=a[1]+(b[1]-a[1])*.55;
  s+=efHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
 }
 return s+'</g>';
});
registerType('efArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':efHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('efCharge',(it,T,o,tp)=>{
 const fill=it.q<0?'#2563eb':it.q>0?'#dc2626':'#64748b';
 const sign=it.q<0?'−':it.q>0?'+':'';
 return `<g${o}${tp}>${it.halo?`<circle cx="${it.x}" cy="${it.y}" r="${it.r*2.2}" fill="${fill}" opacity=".11"/><circle cx="${it.x}" cy="${it.y}" r="${it.r*1.55}" fill="${fill}" opacity=".13"/>`:''}<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${sign?`<text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="white">${sign}</text>`:''}${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`;
});
registerType('efCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('efBar',(it,T,o,tp)=>{
 const bx=it.x,by=it.y,hh=it.h||20;
 return `<g${o}${tp}>${T(it.x-12,it.y+hh/2,it.label,'ts','end')}<rect x="${bx}" y="${by}" width="${it.len}" height="${hh}" rx="5" fill="${it.color}"/>${it.value?T(bx+it.len+10,by+hh/2,it.value,'tm','start'):''}</g>`;
});
registerType('efPlate',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??5}" fill="${it.fill}" stroke="var(--border-strong)"/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,'tm'):''}</g>`);

const EF_POS='#dc2626',EF_NEG='#2563eb',EF_FIELD='#0891b2',EF_FORCE='#ea580c',EF_SUM='#059669',EF_PURPLE='#7c3aed',EF_GRAY='#64748b',EF_AMBER='#d97706';
const efWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const efText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const efCard=(x,y,w,h,rows,tip='')=>({type:'efCard',x,y,w,h,rows,tip});
const efArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'efArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const efCharge=(x,y,r,q,label,tip,lx,ly,halo=true)=>({type:'efCharge',x,y,r,q,label,tip,lx,ly,halo});
const efLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'efLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const efCurve=(x1,y1,cx,cy,x2,y2,n=18)=>{const pts=[];for(let i=0;i<=n;i++){const f=i/n,a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;pts.push([a*x1+b*cx+c*x2,a*y1+b*cy+c*y2])}return pts};
const efRay=(cx,cy,ang,r1,r2)=>[[cx+r1*Math.cos(ang),cy+r1*Math.sin(ang)],[cx+r2*Math.cos(ang),cy+r2*Math.sin(ang)]];

chapter('1 · 电场是真实存在的');
step(13,'起电机让人带电时，头发会竖起散开。电荷之间并没有直接接触，却能相互排斥或吸引——这个作用力是怎样传过去的？法拉第提出：电荷周围存在由它产生的电场。',(S,u)=>{
 efWipe(S,u);
 const sway=8*Math.sin(u*Math.PI*2);
 add(S,seg(u,.08,.28),'a1',efCharge(205,255+sway*.2,25,1,'电荷 A','带正电小球 A。',205,306));
 add(S,seg(u,.08,.28),'b1',efCharge(475,255-sway*.2,25,1,'电荷 B','带正电小球 B。',475,306));
 add(S,seg(u,.16,.36),'gap1',efLines([[[255,255],[425,255]]],EF_GRAY,2.2,'两电荷之间有空隙，并没有接触。',true));
 add(S,seg(u,.3,.52),'fa1',efArrow(448,255,548,255,EF_FORCE,'B 受力','A 产生的电场处在 B 的位置，对 B 施加向右的作用力。',-40,-18));
 add(S,seg(u,.42,.62),'fb1',efArrow(232,255,132,255,EF_FORCE,'A 受力','B 产生的电场处在 A 的位置，对 A 施加向左的作用力。',-38,22));
 add(S,seg(u,.64,.9),'q1',efCard(340,432,530,86,['没有接触，力怎样传递？','法拉第：电荷周围存在电场'],'这是本章理解静电相互作用的入口。'));
 add(S,seg(u,.86,1),'note1',efText(340,505,'电场看不见、摸不着，但能从它表现出的性质来认识','tm','电场不是为解释而随口编造的说法，它能给出可检验的结果。'));
});
step(13,'物理学的理论和实验证实并发展了法拉第的观点：电场是客观存在的。场像分子、原子等实物粒子一样具有能量，因而场也是物质存在的一种形式。本节只讨论静止电荷产生的静电场。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.06,.24),'a2',efCharge(215,250,27,1,'A','场源电荷 A。',215,303));
 add(S,seg(u,.06,.24),'b2',efCharge(465,250,27,-1,'B','带负电小球 B。',465,303));
 add(S,seg(u,.18,.38),'fields2',efLines([[efRay(215,250,-.55,22,110)[0],efRay(215,250,-.55,22,110)[1]],[efRay(215,250,.55,22,110)[0],efRay(215,250,.55,22,110)[1]],[efRay(465,250,Math.PI-.55,22,110)[0],efRay(465,250,Math.PI-.55,22,110)[1]],[efRay(465,250,Math.PI+.55,22,110)[0],efRay(465,250,Math.PI+.55,22,110)[1]]],EF_FIELD,2,'两电荷周围都存在电场。'));
 add(S,seg(u,.32,.5),'mid2',efText(340,250,'电场存在于周围空间','tm','空间各点都可以有电场，不需要先放入另一个电荷。'));
 add(S,seg(u,.46,.66),'matter2',efCard(340,111,490,84,['电场是客观存在','场具有能量，是物质存在的一种形式'],'“看不见”不等于“不存在”。'));
 add(S,seg(u,.64,.9),'chain2',efCard(340,416,560,92,['A 的电场 → 作用于 B','B 的电场 → 作用于 A','电荷之间的作用力通过电场传递'],'不是“隔空瞬间直接作用”的图景。'));
 add(S,seg(u,.86,1),'static2',efText(340,503,'本节只讨论静止电荷产生的电场：静电场','tm','运动状态迅速变化的电荷涉及更丰富的场的性质，本章不展开。'));
});
step(12,'研究电场的性质时，要把电荷放进去，从它受到的静电力入手。这个电荷的电荷量和体积都要很小，叫作试探电荷；激发电场的带电体所带电荷叫作场源电荷。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.06,.22),'qsrc3',efCharge(170,270,31,1,'场源电荷 Q','场源电荷激发要研究的电场。',170,326));
 add(S,seg(u,.16,.36),'dist3',efLines([[[201,270],[395,205]]],EF_GRAY,2,'P 点到场源电荷的距离 r。',true));
 const px=395,py=205;
 add(S,seg(u,.26,.45),'ptest3',efCharge(px,py,11,1,'q','试探电荷 q：电荷量和体积都很小。',px+42,py-10,false));
 add(S,seg(u,.36,.55),'pname3',efText(px,py-43,'P 点','tm','空间中的这一点，不放电荷时位置也存在。'));
 add(S,seg(u,.42,.62),'f3',efArrow(px,py,px+72.1,py-20.8,EF_FORCE,'F','试探电荷在电场中受到的静电力，方向沿两电荷连线。',10,-6));
 add(S,seg(u,.56,.78),'need3',efCard(475,383,320,112,['试探电荷为什么要小？','电荷量小：不明显改变原电场','体积小：能研究各点性质'],'这是理想化模型，用来测量场而不是改变场。'));
 add(S,seg(u,.78,1),'roles3',efCard(212,488,310,68,['场源电荷 Q：激发电场','试探电荷 q：探测电场'],'两者的角色不能混淆。'));
});

chapter('2 · 电场强度怎样定义');
step(13,'不能直接用力表示电场的强弱：同一点放入 q、2q、3q，受力也会变为 F、2F、3F。力不仅跟电场有关，还跟放入的试探电荷有关。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.05,.2),'qsrc4',efCharge(130,255,29,1,'Q','同一个场源电荷。',130,309));
 add(S,seg(u,.12,.26),'ploc4',efLines([[[330,292],[660,292],[660,438],[330,438],[330,292]],[[330,338],[660,338]],[[330,388],[660,388]]],EF_GRAY,1.7,'实验记录表：三行是三次实验的记录；三次都把试探电荷放在同一位置 P。',true));
 add(S,seg(u,.12,.26),'plab4',efText(495,280,'实验记录表：三次都放在同一点 P','tm','表格分行只表示不同电荷量，不表示三个不同的空间位置。'));
 const stage=Math.min(2,Math.floor(seg(u,.22,.86)*3));
 const qs=[1,2,3],fl=[42,84,126],yy=[315,365,415];
 for(let i=0;i<3;i++){
  add(S,seg(u,.22+i*.18,.34+i*.18),'chg4'+i,efCharge(385,yy[i],11,1,(i+1)+'q','试探电荷电荷量依次加倍；圆形大小相同，只用标签区分。',421,yy[i],false));
  add(S,seg(u,.25+i*.18,.4+i*.18),'fbar4'+i,{type:'efBar',x:438,y:yy[i]-10,len:fl[i]*(i<=stage?1:.25),h:20,color:EF_FORCE,label:'',value:(i+1)+'F',tip:'同一点静电力与试探电荷电荷量成正比。'});
 }
 add(S,seg(u,.68,.92),'warn4',efCard(200,438,260,82,['同一点：q → 2q → 3q','F → 2F → 3F'],'力随试探电荷而变。'));
 add(S,seg(u,.9,1),'no4',efText(340,505,'所以，不能直接用 F 表示电场本身的强弱','th','要找一个只属于电场该点的量。'));
});
step(14,'用点电荷的电场检验：F₁/q₁=F₂/q₂=kQ/r²。实验表明，其他电场中同一点的 F/q 也与试探电荷无关。于是定义电场强度 E=F/q，单位是牛每库，符号 N/C。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.06,.22),'qsrc5',efCharge(112,210,25,1,'Q','点电荷场源。',112,258));
 add(S,seg(u,.12,.28),'p5',efCharge(305,210,10,1,'q','同一点 P 的试探电荷。',338,210,false));
 add(S,seg(u,.2,.36),'r5',efLines([[[137,210],[293,210]]],EF_GRAY,2,'距离 r。',true));
 add(S,seg(u,.25,.42),'rlab5',efText(215,194,'r','tm','场源电荷到 P 点的距离。'));
 add(S,seg(u,.3,.48),'f5',efArrow(305,210,383,210,EF_FORCE,'F','正试探电荷受力方向向右。',8,-14));
 add(S,seg(u,.36,.56),'eq51',efCard(510,148,255,102,['F₁ = kQq₁/r²','F₂ = kQq₂/r²','同一点 P'],'库仑定律代入同一个位置。'));
 add(S,seg(u,.52,.72),'eq52',efCard(510,278,255,94,['F₁/q₁ = F₂/q₂','= kQ/r²','与试探电荷无关'],'这个比值反映电场在该点的性质。'));
 add(S,seg(u,.7,.9),'def5',efCard(340,435,560,94,['电场强度  E = F/q','单位：牛每库，符号 N/C','1 N/C：1 C 电荷受 1 N 静电力'],'电场强度是矢量。'));
 add(S,seg(u,.88,1),'ratio5',efText(340,505,'这是用物理量之比定义新物理量：比较同一位置的 F/q','tm','与密度 ρ=m/V、速度 v=l/t 的定义方法相似。'));
});
step(13,'电场强度的方向规定为：正电荷在该点所受静电力的方向。负电荷受力方向与场强方向相反。即使不放试探电荷，电场仍由场源电荷决定，并不会消失。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.05,.2),'qsrc6',efCharge(145,255,29,1,'+Q','正场源电荷。',145,310));
 const px=390,py=255;
 add(S,seg(u,.12,.28),'e6',efArrow(px,py,px+132,py,EF_FIELD,'E','P 点电场强度方向：正电荷受力方向。',8,-16,4));
 const ph=seg(u,.22,.42),nh=seg(u,.52,.68),gone=seg(u,.72,.88);
 if(gone<1){
  const qq=nh>0?-1:1;
  const label=nh>0?'−q':'+q';
  const op=1-seg(u,.68,.82);
  add(S,1,'ptest6',{type:'efCharge',x:px,y:py,r:12,q:qq,label,tip:'先在 P 点放正试探电荷，再换成负试探电荷，最后移走。',lx:px,ly:py+37,halo:false,op});
 }
 add(S,seg(u,.25,.43),'fp6',efArrow(px+15,py-5,px+82,py-5,EF_FORCE,'F₊','正电荷受力与 E 同向。',8,-13));
 del(S,seg(u,.43,.52),'fp6');
 add(S,seg(u,.55,.72),'fn6',efArrow(px-15,py+8,px-82,py+8,EF_NEG,'F₋','负电荷受力与 E 反向。',-74,19));
 del(S,seg(u,.72,.82),'fn6');
 add(S,seg(u,.7,.9),'gone6',efText(px,py+60,'移走试探电荷，E 仍在','th','电场由场源电荷决定，不靠试探电荷“带来”。'));
 add(S,seg(u,.78,1),'rule6',efCard(340,438,560,92,['正电荷：F 与 E 同向','负电荷：F 与 E 反向','E 是电场的性质，不随试探电荷改变'],'E=F/q 是比值定义，不表示 E 与 q 成反比。'));
});

chapter('3 · 点电荷的场与叠加');
step(13,'点电荷是最简单的场源：相距 r 处 E=kQ/r²。同一球面上各点场强大小相等；Q 为正时方向沿半径向外，Q 为负时方向沿半径向内。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.06,.22),'qp7',efCharge(210,255,26,1,'+Q','正点电荷。',210,309));
 add(S,seg(u,.14,.32),'ring7',{type:'efLines',lines:[[Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return[210+93*Math.cos(a),255+93*Math.sin(a)]})]],color:EF_GRAY,width:1.8,tip:'以 Q 为中心的球面在图纸上的截面。球面上各点 r 相同，场强大小相等。',dash:true,x:0,y:0,w:680,h:540});
 const angles=[0,Math.PI/2,Math.PI,Math.PI*1.5];
 angles.forEach((a,i)=>{const x1=210+31*Math.cos(a),y1=255+31*Math.sin(a),x2=210+126*Math.cos(a),y2=255+126*Math.sin(a);add(S,seg(u,.25+i*.05,.48+i*.05),'out7'+i,efArrow(x1,y1,x2,y2,EF_FIELD,'','正点电荷的场强沿半径向外。',0,0,3))});
 add(S,seg(u,.3,.48),'r7',efArrow(210,255,303,255,EF_GRAY,'r','距离 r。',8,-13,2.4));
 add(S,seg(u,.48,.68),'eq7',efCard(500,139,270,88,['点电荷的电场','E = kQ/r²','方向沿半径'],'Q 的正负决定方向；大小用电荷量绝对值代入比较。'));
 add(S,seg(u,.58,.78),'neg7',efCharge(535,302,23,-1,'−Q','负点电荷的场强方向沿半径向内。',535,350));
 add(S,seg(u,.64,.82),'in71',efArrow(605,302,562,302,EF_FIELD,'','指向负电荷。',0,0,3));
 add(S,seg(u,.68,.86),'in72',efArrow(535,372,535,329,EF_FIELD,'','指向负电荷。',0,0,3));
 add(S,seg(u,.82,1),'same7',efText(340,501,'同一球面：r 相同 → E 的大小相同，方向沿半径','th','点电荷的电场具有球对称性。'));
});
step(12,'由 E=kQ/r² 可知：在 r 减半的位置，场强大小变为原来的 4 倍。反过来，距离加倍，场强变为原来的四分之一——平方反比变化很快。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.06,.22),'q8',efCharge(120,270,25,1,'Q','同一场源电荷。',120,321));
 const x1=250,x2=380,y=270;
 add(S,seg(u,.16,.34),'ra8',efLines([[[120,246],[250,246]],[[250,246],[250,265]]],EF_GRAY,2.2,'近处距离取 r/2；图中长度严格为远处的一半。',true));
 add(S,seg(u,.16,.34),'ral8',efText(185,234,'r/2','tm','近处距离取 r/2。'));
 add(S,seg(u,.24,.42),'rb8',efLines([[[120,294],[380,294]],[[380,294],[380,275]]],EF_GRAY,2.2,'远处距离取 r；图中长度严格为近处的两倍。',true));
 add(S,seg(u,.24,.42),'rbl8',efText(250,310,'r','tm','远处距离取 r。'));
 add(S,seg(u,.3,.5),'pa8',efCharge(x1,y,9,0,'','近处位置。',x1,y+29,false));
 add(S,seg(u,.3,.5),'pb8',efCharge(x2,y,9,0,'','远处位置。',x2,y+29,false));
 add(S,seg(u,.38,.58),'ea8',efArrow(x1,y,x1+112,y,EF_FIELD,'4E','r 减半，场强变为 4 倍。',8,-15,4));
 add(S,seg(u,.48,.68),'eb8',efArrow(x2,y,x2+28,y,EF_FIELD,'E','远处作为比较基准。',8,-15,4));
 add(S,seg(u,.56,.78),'bars8',efCard(528,386,230,98,['r/2 处：E′=kQ/(r/2)²','=4kQ/r²=4E','r 加倍处：E/4'],'这里比较同一点电荷电场中的不同位置。'));
 add(S,seg(u,.78,1),'warn8',efText(340,503,'不要说“近一点就强一点”——是随距离平方反比变化','th','距离减半不是变 2 倍，而是变 4 倍。'));
});
step(13,'以等量异种点电荷为例：如果场源是多个点电荷，电场中某点的场强等于各个点电荷单独在该点产生的场强的矢量和。这就是电场强度的叠加原理。',(S,u)=>{
 efWipe(S,u);
 const P=[340,165];
 add(S,seg(u,.06,.22),'q19',efCharge(145,345,24,1,'Q₁','正点电荷 Q₁。',145,396));
 add(S,seg(u,.06,.22),'q29',efCharge(535,345,24,-1,'Q₂','负点电荷 Q₂。',535,396));
 add(S,seg(u,.16,.3),'p9',efCharge(P[0],P[1],9,0,'','考察点 P。',P[0]+30,P[1]-6,false));
 add(S,seg(u,.22,.38),'pq9',efLines([[[169,331],[P[0],P[1]]],[[511,331],[P[0],P[1]]]],EF_GRAY,1.8,'P 点到两个场源电荷的连线。',true));
 add(S,seg(u,.3,.5),'e19',efArrow(P[0],P[1],P[0]+73,P[1]-57,EF_POS,'E₁','正电荷 Q₁ 单独在 P 点产生的场强，方向背离 Q₁。',4,-6,3.5));
 add(S,seg(u,.4,.6),'e29',efArrow(P[0],P[1],P[0]+73,P[1]+57,EF_NEG,'E₂','负电荷 Q₂ 单独在 P 点产生的场强，方向指向 Q₂。',4,13,3.5));
 add(S,seg(u,.56,.76),'para9',efLines([[[P[0]+73,P[1]-57],[P[0]+146,P[1]]],[[P[0]+73,P[1]+57],[P[0]+146,P[1]]]],EF_GRAY,2,'矢量合成的平行四边形。',true));
 add(S,seg(u,.68,.88),'esum9',efArrow(P[0],P[1],P[0]+146,P[1],EF_SUM,'E','合场强是 E₁ 与 E₂ 的矢量和。',8,-14,4.5));
 add(S,seg(u,.82,1),'sumrule9',efCard(340,468,540,76,['叠加原理：E = E₁ + E₂ + …','这里是矢量相加，不是把大小直接相加'],'对每个场源单独求场，再按矢量合成。'));
});

chapter('4 · 电场线与匀强电场');
step(13,'除了公式，还可以用电场线形象描述电场。电场线上每一点的切线方向表示该点场强方向；同一幅图中，场强较大的地方电场线较密，较小的地方较疏。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.05,.2),'q10',efCharge(160,270,23,1,'+','正点电荷。',160,317));
 const rays=[];for(let i=0;i<10;i++){const a=i*Math.PI*2/10;rays.push(efRay(160,270,a,30,145))}
 add(S,seg(u,.14,.34),'rays10',efLines(rays,EF_FIELD,2.2,'正点电荷的电场线呈辐射状。',false,true,.68));
 add(S,seg(u,.3,.45),'dense10',efText(160,456,'靠近电荷：线密 → 场强较大','tm','同一幅图中才能用疏密直接比较。'));
 const c1=efCurve(440,255,480,160,585,255,22);
 const c2=efCurve(440,265,480,370,585,265,22);
 const c3=[[455,220],[520,205],[570,220]];
 add(S,seg(u,.18,.38),'dip10a',efLines([c1,c2,c3],EF_FIELD,2.1,'等量异种点电荷的电场线。',false,true,.55));
 add(S,seg(u,.18,.3),'dp10',efCharge(430,260,16,1,'+','正电荷。',430,299,false));
 add(S,seg(u,.18,.3),'dn10',efCharge(595,260,16,-1,'−','负电荷。',595,299,false));
 const ti=Math.floor(c1.length*.55),p=c1[ti],q=c1[ti+1];
 add(S,seg(u,.46,.66),'tan10',efArrow(p[0]-45,p[1]-8,p[0]+45,p[1]+8,EF_SUM,'E','电场线在该点的切线方向就是场强方向。',8,13,3));
 add(S,seg(u,.68,.92),'rules10',efCard(340,500,570,66,['电场线：有方向的假想曲线','切线定方向，疏密表强弱'],'电场线不是实际存在的线。'));
});
step(14,'电场线从正电荷或无限远出发，终止于负电荷或无限远；静电场中的电场线不闭合，也不相交，因为同一点的场强不可能有两个方向。还要注意：电场线不一定就是带电粒子的运动轨迹。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.06,.2),'dp11p',efCharge(165,270,20,1,'+','正电荷。',165,318));
 add(S,seg(u,.06,.2),'dp11n',efCharge(455,270,20,-1,'−','负电荷。',455,318));
 const line1=efCurve(175.3,252.8,265,130,444.7,252.8,26);
 const line2=efCurve(175.3,287.2,265,410,444.7,287.2,26);
 add(S,seg(u,.14,.34),'fl11',efLines([line1,line2],EF_FIELD,2.3,'电场线从正电荷出发，终止于负电荷。',false,true,.62));
 const st=line1[7];
 const traj=efCurve(st[0],st[1],st[0]+70,st[1]-20,st[0]+150,st[1]+78,18);
 add(S,seg(u,.38,.58),'particle11',efCharge(st[0],st[1],8,1,'','从静止释放的正试探粒子（理想化）。',st[0]+38,st[1]-8,false));
 add(S,seg(u,.48,.72),'traj11',efLines([traj],EF_FORCE,3,'橙色虚线是只受静电力时可能的运动轨迹；由于惯性，它一般不沿弯曲电场线。',true));
 add(S,seg(u,.58,.78),'compare11',efText(310,122,'青色=电场线 · 橙色=轨迹：不是一回事','tm','电场线切线给的是场强（加速度）方向，不是速度方向。'));
 add(S,seg(u,.68,.9),'prop11',efCard(535,410,250,132,['电场线四句话','起于正电荷或无限远','止于负电荷或无限远','在电场中不相交','静电场中不闭合'],'相交会意味着同一点有两个场强方向。'));
 add(S,seg(u,.86,1),'key11',efText(340,507,'电场线不是实际存在的线，也不一定是运动轨迹','th','“一定沿电场线运动”是本节经典误区。'));
});
step(13,'如果电场中各点场强大小相等、方向相同，就叫作匀强电场。它的电场线是间隔相等的平行线；相距很近、带等量异种电荷的平行金属板之间，除边缘外可看作匀强电场。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.08,.24),'platep12',{type:'efPlate',x:125,y:120,w:24,h:270,rx:5,fill:EF_POS,label:'+',tip:'带正电的平行金属板。'});
 add(S,seg(u,.08,.24),'platen12',{type:'efPlate',x:531,y:120,w:24,h:270,rx:5,fill:EF_NEG,label:'−',tip:'带负电的平行金属板。'});
 for(let i=0;i<7;i++){
  const y=145+i*36;
  add(S,seg(u,.22+i*.035,.48+i*.035),'ufl12'+i,efArrow(165,y,515,y,EF_FIELD,'','匀强电场的电场线平行且间隔相等。',0,0,2.8));
 }
 add(S,seg(u,.52,.72),'edge12',efLines([[[150,120],[118,92]],[[530,120],[562,92]],[[150,390],[118,418]],[[530,390],[562,418]]],EF_GRAY,1.8,'边缘处电场不均匀，这里不把它当作匀强电场。',true));
 add(S,seg(u,.62,.84),'def12',efCard(340,449,500,86,['匀强电场','各点 E 大小相等、方向相同','电场线：平行、等间隔'],'平行金属板之间除边缘外可近似看成匀强电场。'));
 add(S,seg(u,.84,1),'force12',efText(340,510,'同一电荷在匀强电场中各处受力相同；不同电荷受力仍要看 q','tm','“场强处处相同”不等于“任何电荷受力都相同”。'));
});

chapter('5 · 计算与回顾');
step(14,'教材练习：质量 1.0×10⁻³ kg、电荷量 2.0×10⁻⁸ C 的带正电小球，在水平匀强电场中平衡，绝缘绳与竖直方向夹角 30°。由 qE=mg tan30°，取 g=9.8 m/s²，得 E=2.83×10⁵ N/C。',(S,u)=>{
 efWipe(S,u);
 const px=205,py=92,len=176,ang=Math.PI/6;
 const bx=px+len*Math.sin(ang),by=py+len*Math.cos(ang);
 add(S,seg(u,.05,.2),'pivot13',{type:'efPlate',x:px-10,y:py-10,w:20,h:20,rx:5,fill:'var(--surface1)',label:'',tip:'悬点。'});
 add(S,seg(u,.1,.25),'vert13',efLines([[[px,py],[px,py+205]]],EF_GRAY,1.8,'竖直参考线。',true));
 add(S,seg(u,.16,.32),'rope13',efLines([[[px,py],[bx,by]]],EF_PURPLE,3.2,'绝缘轻绳，平衡时与竖直方向夹角 30°。'));
 add(S,seg(u,.26,.42),'ball13',efCharge(bx,by,15,1,'q','带正电小球：m=1.0×10⁻³ kg，q=2.0×10⁻⁸ C。',bx+22,by+39,false));
 add(S,seg(u,.34,.52),'fe13',efArrow(bx,by,bx+53,by,EF_FIELD,'qE','匀强电场水平向右，正电荷受静电力向右。',6,-13,3.5));
 add(S,seg(u,.42,.6),'mg13',efArrow(bx,by,bx,by+92,EF_FORCE,'mg','重力竖直向下。',8,5,3.5));
 add(S,seg(u,.5,.66),'t13',efArrow(bx,by,bx-53,by-92,EF_PURPLE,'T','绳的拉力沿绳指向悬点；三力平衡时，水平分力平衡 qE，竖直分力平衡 mg。',-34,-8,4));
 add(S,seg(u,.56,.74),'angle13',efText(px+42,py+76,'30°','tm','绳与竖直方向夹角。'));
 add(S,seg(u,.62,.82),'eq131',efCard(518,151,245,100,['水平：qE = Tsin30°','竖直：mg = Tcos30°','两式相除'],'三力平衡，水平、竖直方向分别列式。'));
 add(S,seg(u,.76,.94),'eq132',efCard(518,292,245,112,['qE = mg tan30°','E = mg tan30° / q','= 2.83×10⁵ N/C'],'代入 m=1.0×10⁻³ kg、g=9.8 m/s²、q=2.0×10⁻⁸ C。'));
 add(S,seg(u,.92,1),'num13',efText(340,505,'《习题答案》第 164 页：E = 2.83×10⁵ N/C，方向水平向右','th','数值按教材习题答案核对：g 取 9.8 m/s²。'));
});
step(12,'回顾本节：电场是客观存在的物质形式；试探电荷用来探测场，场源电荷激发场；E=F/q 是比值定义；点电荷电场 E=kQ/r²；多个场源用矢量叠加；电场线切线定方向、疏密表强弱，但不一定是运动轨迹。下面到实验台亲手验证。',(S,u)=>{
 efWipe(S,u);
 add(S,seg(u,.04,.2),'r141',efCard(178,112,280,82,['电场','客观存在 · 作用力通过电场传递'],'场是物质存在的一种形式。'));
 add(S,seg(u,.16,.32),'r142',efCard(502,112,280,82,['E = F/q','比值定义 · 单位 N/C','方向：正电荷受力方向'],'E 不随试探电荷改变。'));
 add(S,seg(u,.3,.46),'r143',efCard(178,245,280,90,['点电荷电场','E = kQ/r²','正向外 · 负向内'],'r 减半，E 变为 4 倍。'));
 add(S,seg(u,.44,.6),'r144',efCard(502,245,280,90,['叠加原理','合场强 = 各分场强矢量和'],'不是简单把大小相加。'));
 add(S,seg(u,.58,.76),'r145',efCard(178,385,280,94,['电场线','切线定方向 · 疏密表强弱','不相交 · 不一定是轨迹'],'电场线是假想线。'));
 add(S,seg(u,.72,.88),'r146',efCard(502,385,280,94,['匀强电场','大小相等 · 方向相同','等间隔平行线'],'平行板间除边缘外可近似看作。'));
 add(S,seg(u,.86,1),'go14',efText(340,505,'到实验台：移动试探电荷、叠加两个点电荷、比较电场线与轨迹','th','重点观察：方向、大小和“场属于谁”。'));
});
