/* 电磁感应现象及应用 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function eiHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('eiArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.2}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.noHead?'':eiHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('eiLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1)));
   const k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=eiHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('eiCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('eiMagnet',(it,T,o,tp)=>{
 const x=it.x-it.len/2,y=it.y-it.h/2,mid=it.x;
 const left=it.nRight?'#2563eb':'#dc2626',right=it.nRight?'#dc2626':'#2563eb';
 const ll=it.nRight?'S':'N',rl=it.nRight?'N':'S';
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.len/2}" height="${it.h}" rx="5" fill="${left}" opacity=".88"/><rect x="${mid}" y="${y}" width="${it.len/2}" height="${it.h}" rx="5" fill="${right}" opacity=".88"/><rect x="${x}" y="${y}" width="${it.len}" height="${it.h}" rx="5" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>${T(x+it.len*.25,it.y+it.h/2,ll,'th')+T(x+it.len*.75,it.y+it.h/2,rl,'th')}${it.label?T(it.x,it.y+it.h+19,it.label,'ts'):''}</g>`;
});
registerType('eiSolenoid',(it,T,o,tp)=>{
 const turns=it.turns||7,samples=turns*10;
 let pts=[];
 for(let i=0;i<=samples;i++){
  const f=i/samples,xx=it.x+f*it.w,yy=it.y+Math.sin(f*turns*2*Math.PI)*it.h/2;
  pts.push([xx,yy]);
 }
 const path='M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
 let s=`<g${o}${tp}><path d="${path}" fill="none" stroke="${it.color||'#d97706'}" stroke-width="${it.width||4}" stroke-linecap="round" opacity="${it.lineOp??1}"/><circle cx="${it.x}" cy="${it.y}" r="4" fill="${it.color||'#d97706'}"/><circle cx="${it.x+it.w}" cy="${it.y}" r="4" fill="${it.color||'#d97706'}"/>`;
 if(it.flux>0){
  const n=Math.max(1,Math.round(1+it.flux*5));
  for(let i=0;i<n;i++){
   const xx=it.x+18+i*(it.w-36)/Math.max(1,n-1);
   s+=`<line x1="${xx}" y1="${it.y-it.h*.38}" x2="${xx}" y2="${it.y+it.h*.38}" stroke="#0891b2" stroke-width="2.2" opacity="${.12+.58*it.flux}" stroke-linecap="round"/>`;
  }
 }
 if(it.label)s+=T(it.x+it.w/2,it.y+it.h/2+(it.labelDy||25),it.label,'ts');
 return s+'</g>';
});
registerType('eiGalvo',(it,T,o,tp)=>{
 const r=it.r||34,def=Math.max(-1,Math.min(1,it.def||0)),a=-Math.PI/2+def*.68;
 const x2=it.x+Math.cos(a)*r*.68,y2=it.y+Math.sin(a)*r*.68;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${it.x-r*.72} ${it.y+r*.25} A${r*.76} ${r*.76} 0 0 1 ${it.x+r*.72} ${it.y+r*.25}" fill="none" stroke="var(--muted)" stroke-width="2"/><line x1="${it.x-r*.48}" y1="${it.y+r*.22}" x2="${it.x+r*.48}" y2="${it.y+r*.22}" stroke="var(--muted)" stroke-width="1.6"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/><circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${T(it.x-r*.56,it.y+r*.36,'−','tm')+T(it.x,it.y+r*.39,'0','tiny')+T(it.x+r*.56,it.y+r*.36,'+','tm')}${it.label?T(it.x,it.y+r+18,it.label,'ts'):''}</g>`;
});
registerType('eiRing',(it,T,o,tp)=>{
 let s=`<g${o}${tp}><ellipse cx="${it.x}" cy="${it.y}" rx="${it.rx}" ry="${it.ry}" fill="none" stroke="#78716c" stroke-width="18" opacity=".72"/><ellipse cx="${it.x}" cy="${it.y}" rx="${it.rx}" ry="${it.ry}" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const yy=it.y-it.ry+22+i*(2*it.ry-44)/5,xx=it.x+side*(it.rx+5);
   s+=`<path d="M${xx-side*17} ${yy-10} C${xx+side*10} ${yy-10} ${xx+side*10} ${yy+10} ${xx-side*17} ${yy+10}" fill="none" stroke="${side<0?'#d97706':'#059669'}" stroke-width="3.4" stroke-linecap="round"/>`;
  }
 }
 s+=T(it.x-it.rx-42,it.y-it.ry-10,'线圈A','ts')+T(it.x+it.rx+42,it.y-it.ry-10,'线圈B','ts');
 return s+'</g>';
});
registerType('eiCoilPairEnd',(it,T,o,tp)=>{
 /* 同轴双线圈端视示意：沿线圈轴线看，内线圈A（橙）套在外线圈B（绿）里。
 外线圈底部留缺口，内线圈的两根引线从缺口向下穿出，与外线圈顶部的引线走向完全不同，表现两回路彼此绝缘。 */
 const cx=it.x,cy=it.y,rx=it.rx,ry=it.ry,irx=it.irx,iry=it.iry;
 const g=(it.gapDeg??20)*Math.PI/180;
 let s=`<g${o}${tp}>`;
 if(it.flux>0){
  const dots=[];
  for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++){
   const px=cx+xx*15,py=cy+yy*13;
   if((xx*15)/(irx-10)*(xx*15)/(irx-10)+(yy*13)/(iry-10)*(yy*13)/(iry-10)<1)dots.push([px,py]);
  }
  const n=Math.max(1,Math.round(dots.length*Math.min(1,it.flux)));
  for(let i=0;i<n;i++)s+=`<circle cx="${dots[i][0]}" cy="${dots[i][1]}" r="3.2" fill="#0891b2" opacity="${.3+.55*it.flux}"/>`;
 }
 const a1=Math.PI/2+g,a2=Math.PI/2+2*Math.PI-g;
 for(const d of [0,-6.5,-13]){
  const rx2=rx+d,ry2=ry+d*.82;
  const x1=cx+rx2*Math.cos(a1),y1=cy+ry2*Math.sin(a1),x2=cx+rx2*Math.cos(a2),y2=cy+ry2*Math.sin(a2);
  s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rx2} ${ry2} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#059669" stroke-width="3.4" stroke-linecap="round"/>`;
 }
 for(const d of [0,-6.5]){
  s+=`<ellipse cx="${cx}" cy="${cy}" rx="${irx+d}" ry="${iry+d*.9}" fill="none" stroke="#d97706" stroke-width="3.4"/>`;
 }
 if(it.label)s+=T(cx,cy+ry+22,it.label,'ts');
 return s+'</g>';
});
registerType('eiFieldH',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 for(let j=0;j<it.rows;j++)for(let i=0;i<it.n;i++){
  const x=it.x+i*it.gap,y=it.y+(j-(it.rows-1)/2)*(it.vgap||44);
  s+=`<line x1="${x}" y1="${y}" x2="${x+it.len-9}" y2="${y}" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" opacity="${it.lineOp??.78}"/>${eiHead(x+it.len,y,0,it.color,6)}`;
 }
 return s+'</g>';
});
registerType('eiDisk',(it,T,o,tp)=>{
 const a=it.angle||0,r=it.r,x2=it.x+Math.cos(a)*r,y2=it.y+Math.sin(a)*r;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="#b45309" opacity=".82"/><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="1.5"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#fde68a" stroke-width="4" stroke-linecap="round"/><circle cx="${it.x}" cy="${it.y}" r="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x+r}" cy="${it.y}" r="5" fill="var(--surface)" stroke="var(--border-strong)"/>${it.label?T(it.x,it.y+r+20,it.label,'ts'):''}</g>`;
});
registerType('eiCompass',(it,T,o,tp)=>{
 const a=it.angle??0,L=it.len||46,ux=Math.cos(a),uy=Math.sin(a);
 const x1=it.x-L/2*ux,y1=it.y-L/2*uy,x2=it.x+L/2*ux,y2=it.y+L/2*uy;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${L*.62}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.2"/><line x1="${x1}" y1="${y1}" x2="${it.x}" y2="${it.y}" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>${eiHead(x2,y2,a,'#dc2626',7)}<circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${T(x2+11*ux,y2+11*uy,'N','tiny')+T(x1-9*ux,y1-9*uy,'S','tiny')}${it.label?T(it.x,it.y+L*.62+18,it.label,'ts'):''}</g>`;
});
registerType('eiCrossField',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>`;
 for(let j=0;j<it.rows;j++)for(let i=0;i<it.cols;i++){
  const x=it.x+i*it.gap,y=it.y+(j-(it.rows-1)/2)*(it.vgap||52),r=it.r||8;
  s+=`<path d="M${x-r} ${y-r} L${x+r} ${y+r} M${x+r} ${y-r} L${x-r} ${y+r}" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" opacity="${it.lineOp??.78}"/>`;
 }
 return s+'</g>';
});

const EI_LINE='#0891b2',EI_COIL='#d97706',EI_GREEN='#059669',EI_PURPLE='#7c3aed',EI_GRAY='#64748b',EI_RED='#dc2626',EI_BLUE='#2563eb',EI_FORCE='#ea580c',EI_WIRE='#f59e0b';
const eiWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const eiText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const eiCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'eiCard',x,y,w,h,rows,tip,align});
const eiArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.2,dash=false)=>({type:'eiArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const eiLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'eiLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const eiMagnet=(x,y,len=110,h=34,nRight=true,label='',tip='')=>({type:'eiMagnet',x,y,len,h,nRight,label,tip});
const eiSolenoid=(x,y,w,h,turns=7,label='',tip='',flux=0,color=null)=>({type:'eiSolenoid',x,y,w,h,turns,label,tip,flux,color});
const eiGalvo=(x,y,def=0,r=34,label='电流计',tip='')=>({type:'eiGalvo',x,y,def,r,label,tip});
const eiFieldH=(x,y,n,gap,len,rows=1,color=EI_LINE,tip='',vgap=44)=>({type:'eiFieldH',x,y,n,gap,len,rows,color,tip,vgap});
const eiDisk=(x,y,r,angle=0,label='',tip='')=>({type:'eiDisk',x,y,r,angle,label,tip});
const eiCrossField=(x,y,cols,gap,rows=3,tip='')=>({type:'eiCrossField',x,y,cols,gap,rows,tip,color:EI_LINE,vgap:52});
const eiCompass=(x,y,angle=0,len=46,label='',tip='')=>({type:'eiCompass',x,y,angle,len,label,tip});

function eiWireToMeter(x1,y1,x2,y2,mx,my,color=EI_GRAY){
 return [[[x1,y1],[x1,304],[mx-31,304],[mx-31,my]],[[x2,y2],[x2,318],[mx+31,318],[mx+31,my]]];
}

chapter('1 · 从“磁生电”的猜想开始');
step(13,'闭合电路的一部分导体在磁场中做切割磁感线运动时会产生感应电流。可是，切割磁感线是不是唯一的办法？磁铁不动、导体也不切割时，还可能“磁生电”吗？',(S,u)=>{
 eiWipe(S,u);
 add(S,seg(u,.06,.2),'q1bg',eiCard(340,84,610,58,['磁场中，导体切割磁感线可以产生电流','这是唯一的方法吗？'],'本节从这个疑问开始。'));
 add(S,seg(u,.14,.3),'fld1',eiCrossField(230,210,6,58,3,'×表示匀强磁场方向进入纸面。'));
 add(S,seg(u,.2,.34),'crosskey1',eiText(522,132,'× 磁场进入纸面','ts','×表示磁感线垂直进入纸面；这是本页第一次出现该符号。'));
 const rx=300+80*E(seg(u,.22,.58));
 add(S,seg(u,.22,.38),'rails1',eiLines([[[180,160],[520,160]],[[180,260],[520,260]]],EI_GRAY,4,'两根水平导轨。金属棒与导轨保持良好接触。'));
 add(S,seg(u,.24,.4),'rod1',eiLines([[[rx,160],[rx,260]]],EI_WIRE,8,'金属棒向右运动时切割进入纸面的磁感线。'));
 add(S,seg(u,.34,.5),'mv1',eiArrow(rx+8,138,rx+72,138,EI_FORCE,'运动','金属棒向右运动，速度、棒身和磁场三者方向相互交叉。',-8,-12,3.6));
 add(S,seg(u,.42,.58),'loop1',eiLines([[[180,160],[180,320],[310,320],[310,356]],[[180,260],[240,260],[240,386],[370,386],[370,356]]],EI_GRAY,3.2,'金属棒、导轨、导线和电流计连成闭合电路。'));
 add(S,seg(u,.5,.66),'gal1',eiGalvo(340,356,.65,30,'电流计偏转','切割磁感线时，闭合电路中出现感应电流。'));
 add(S,seg(u,.68,.88),'quest1',eiCard(340,466,590,76,['如果不切割磁感线，还有没有别的“磁生电”方法？','这些方法的共同点是什么？'],'带着这个问题看法拉第的探索。'));
});
step(13,'奥斯特发现电流的磁效应后，人们知道电能生磁。法拉第从对称性出发追问：既然电流能引起磁针运动，为什么不能用磁体使导线中产生电流？',(S,u)=>{
 eiWipe(S,u);
 add(S,seg(u,.06,.22),'left2',eiCard(170,88,250,56,['电流 → 磁','奥斯特的发现'],'通电导线能使附近小磁针偏转。'));
 add(S,seg(u,.12,.3),'wire2',eiLines([[[110,160],[230,160]]],EI_WIRE,7,'通电直导线。',false,true,[.55]));
 add(S,seg(u,.2,.36),'cp2',eiCompass(170,224,.35,46,'小磁针偏转','红色N极偏转，形象表示电流的磁效应；空间方位作了平面简化。'));
 add(S,seg(u,.38,.54),'right2',eiCard(510,88,250,56,['磁 → 电？','法拉第的追问'],'能否反过来，用磁体在导线中产生电流？'));
 add(S,seg(u,.44,.6),'mag2',eiMagnet(510,168,108,34,true,'','磁体靠近线圈，但最初静止放置并不能持续产生电流。'));
 add(S,seg(u,.5,.64),'loop2',eiLines([[[455,235],[455,300],[565,300],[565,235]]],EI_GRAY,3,'线圈两端用导线连接起来，形成闭合回路。'));
 add(S,seg(u,.52,.68),'coil2',eiSolenoid(455,235,110,54,6,'闭合线圈','线圈接成闭合回路。'));
 add(S,seg(u,.62,.78),'bridge2',eiArrow(300,170,382,170,EI_PURPLE,'反过来？','法拉第寻找电与磁之间的相互转化。',-28,-14,3.4,true));
 add(S,seg(u,.78,.96),'quote2',eiCard(340,426,590,90,['1822 年，法拉第在日记中写下','“由磁产生电”','他为此探索了长达 10 年'],'史实来自教材“划时代的发现”。'));
});
step(13,'1831年，法拉第把两个线圈绕在一个铁环上：一个接电源，另一个接电流表。只有给一个线圈通电或断电的瞬间，另一个线圈中才出现电流。',(S,u)=>{
 eiWipe(S,u);
 add(S,seg(u,.06,.2),'ring3',{type:'eiRing',x:340,y:220,rx:118,ry:112,tip:'法拉第实验的简化示意：两个线圈绕在同一个铁环上。'});
 add(S,seg(u,.14,.3),'bat3',eiCard(104,372,142,68,['电源 + 开关','线圈A'],'通电或断电瞬间，线圈A中的电流发生变化。'));
 add(S,seg(u,.18,.34),'wire3a',eiLines([[[220,162],[90,162],[90,338]],[[220,278],[175,278],[175,354]]],EI_GRAY,3,'线圈A与电源、开关连成回路。'));
 const pulse=Math.sin(Math.min(1,seg(u,.42,.76))*Math.PI);
 add(S,seg(u,.3,.46),'gal3',eiGalvo(574,372,pulse*.82,34,'线圈B上的电流计','指针只在通电或断电瞬间摆动。'));
 add(S,seg(u,.3,.46),'wire3b',eiLines([[[458,162],[540,162],[540,372]],[[458,278],[630,278],[630,372],[608,372]]],EI_GRAY,3,'线圈B与电流计连成闭合回路。'));
 add(S,seg(u,.58,.78),'trans3',eiCard(340,480,590,66,['关键：不是“一直通电”时，而是“通电或断电的瞬间”','1831年8月29日，法拉第记下首次成功'],'这提示“变化”比“存在”更关键。'));
});
step(13,'法拉第把这些现象定名为电磁感应，产生的电流叫作感应电流。他领悟到：“磁生电”是一种在变化、运动的过程中才能出现的效应。',(S,u)=>{
 eiWipe(S,u);
 const p=seg(u,.18,.55),jitter=Math.sin(u*Math.PI*10)*p;
 add(S,seg(u,.08,.24),'still4',eiCard(170,120,250,66,['静止、稳定','磁体不动，电流恒定','电流计：没有持续偏转'],'仅仅存在磁场不等于产生感应电流。'));
 add(S,seg(u,.12,.3),'gm4a',eiGalvo(170,246,0,34,'不偏转','磁通量不变时，没有感应电流。'));
 add(S,seg(u,.08,.24),'move4',eiCard(510,120,250,66,['变化、运动','插入、拔出、通断瞬间','电流计：出现偏转'],'变化过程中才出现电磁感应。'));
 add(S,seg(u,.12,.3),'gm4b',eiGalvo(510,246,jitter,34,'发生偏转','偏转方向只表示现象，本节不归纳方向规律。'));
 add(S,seg(u,.48,.66),'term4a',eiCard(210,392,300,76,['电磁感应','electromagnetic induction','这类“磁生电”的现象'],'法拉第命名的现象。'));
 add(S,seg(u,.58,.78),'term4b',eiCard(500,392,270,76,['感应电流','induction current','电磁感应产生的电流'],'先有闭合回路，才谈得上电流。'));
 add(S,seg(u,.8,.96),'key4',eiText(340,500,'共同线索：磁场或磁通量正在变化','th','下一步先重新分析熟悉的切割磁感线实验。'));
});

chapter('2 · 从切割磁感线到磁通量变化');
step(13,'重新分析教材中的金属棒实验：AB静止或沿磁感线运动时没有感应电流，切割磁感线时才有。此时磁场本身没有变化，变化的是闭合电路ABCD包围的面积，也就是穿过电路的磁通量。',(S,u)=>{
 eiWipe(S,u);
 const x=310+95*E(seg(u,.26,.62));
 add(S,seg(u,.06,.2),'fld5',eiCrossField(220,220,6,58,3,'匀强磁场进入纸面；金属棒向右运动时切割磁感线。'));
 add(S,seg(u,.14,.28),'rail5',eiLines([[[180,160],[535,160]],[[180,284],[535,284]],[[180,160],[180,284]]],EI_GRAY,4,'导轨与左侧导线构成闭合电路的一部分。'));
 add(S,seg(u,.2,.34),'rod5',eiLines([[[x,160],[x,284]]],EI_WIRE,7,'金属棒AB向右移动，切割磁感线。'));
 add(S,seg(u,.32,.46),'lab5a',eiText(x,145,'AB','th','金属棒AB。'));
 add(S,seg(u,.32,.46),'area5',{type:'eiLines',lines:[[[180,168],[x,168],[x,276],[180,276],[180,168]]],color:EI_GREEN,width:3,tip:'闭合电路ABCD包围的面积随AB移动而改变。',dash:true,x:0,y:0,w:680,h:540});
 add(S,seg(u,.48,.64),'flux5',eiCard(340,366,590,76,['磁场 B 没变','回路面积 S 变了','穿过闭合电路的磁通量 Φ 也变了'],'磁通量把“磁场强弱”和“穿过面积”合在一起。'));
 add(S,seg(u,.68,.88),'infer5',eiCard(340,466,590,70,['猜想：感应电流的产生，可能与磁通量变化有关','还要用更多实验检验'],'这正是教材“思考与讨论”的引导。'));
});
step(13,'把条形磁体插入或拔出螺线管：运动过程中电流计偏转；磁铁停下来，即使它正插在线圈里，电流计也不再偏转。',(S,u)=>{
 eiWipe(S,u);
 let pos=0,dir=0,moving=false,amp=0,phaseText='磁铁停在线圈外：Φ 不变';
 if(u>=.18&&u<.42){
  const f=seg(u,.18,.42);pos=E(f);dir=1;moving=true;amp=4*Math.min(f,1-f);phaseText='插入中：Φ 正在增大';
 }else if(u>=.42&&u<.56){
  pos=1;phaseText='磁铁停在线圈里：Φ 不变';
 }else if(u>=.56&&u<.86){
  const f=seg(u,.56,.86);pos=1-E(f);dir=-1;moving=true;amp=-4*Math.min(f,1-f);phaseText='拔出中：Φ 正在减小';
 }
 const mx=235+172*pos,flux6=.12+.78*pos;
 add(S,seg(u,.06,.2),'cap6',eiCard(340,70,600,48,['磁铁—螺线管实验','观察：什么时候有电流，什么时候没有？'],'这是检验猜想的常用实验。'));
 add(S,seg(u,.14,.3),'coil6',eiSolenoid(335,190,145,88,8,'螺线管','螺线管两端与电流计连成闭合电路。青色竖线的多少和浓淡随穿过线圈的磁通量同步变化。',flux6));
 add(S,seg(u,.2,.36),'wires6',eiLines(eiWireToMeter(335,190,480,190,407,350),EI_GRAY,3.2,'导线真正连接螺线管两端和电流计，组成闭合回路。'));
 add(S,seg(u,.22,.34),'fluxbase6',eiLines([[[120,286],[270,286]]],EI_GRAY,8,'磁通量相对多少的参考长度。',false,false,null));
 const bar6=eiLines([[[120,286],[120+150*flux6,286]]],EI_LINE,8,'青色长度随穿过线圈的磁通量同步增减。',false,false,null);bar6.lineOp=.25+.7*flux6;
 add(S,seg(u,.22,.34),'fluxbar6',bar6);
 add(S,seg(u,.22,.34),'fluxbarlab6',eiText(195,264,'Φ 相对多少','ts','只表示同一画面内的相对多少，不表示真实条数。'));
 add(S,seg(u,.25,.42),'gal6',eiGalvo(407,350,amp*.72,34,'电流计','同一绕线和接线不变时，磁通量增加与减少时偏转方向相反；具体偏向取决于绕向和接线，本节只记录现象。停下时指针回到零。'));
 add(S,seg(u,.18,.36),'mag6',eiMagnet(mx,190,116,36,true,'','条形磁体外部轴线上的磁场方向向右。'));
 add(S,seg(u,.2,.36),'maglab6',eiText(205,245,'N 极朝线圈','ts','条形磁体右端是N极，始终朝向螺线管。'));
 add(S,seg(u,.18,.3),'fluxstate6',eiText(407,108,phaseText,moving?'th':'tm','磁通量状态与磁铁位置同步：插入增多，停住不变，拔出减少。'));
 if(moving)add(S,1,'move6',eiArrow(dir>0?mx+66:mx+112,132,dir>0?mx+112:mx+66,132,EI_FORCE,'','磁铁相对线圈运动时，穿过线圈的磁通量变化。',-8,-13,3.6));
 add(S,seg(u,.44,.58),'obs6',eiCard(340,466,590,76,['运动中：磁通量变化，电流计偏转','停在线圈里：磁场还在，但磁通量不再变化，电流消失','同一绕线和接线不变时，增加与减少偏转方向相反；具体偏向取决于绕向和接线，本节只记录现象'],'重点是因果关系：变化引起现象，而不是“有磁场就有电流”。'));
});
step(13,'教材中的双线圈实验：线圈A接电源、开关和滑动变阻器，放在线圈B里面；线圈B接电流表。A、B彼此没有导线相连。',(S,u)=>{
 eiWipe(S,u);
 const cx7=300,cy7=168,orx7=92,ory7=78,irx7=46,iry7=39;
 add(S,seg(u,.06,.2),'pair7',{type:'eiCoilPairEnd',x:cx7,y:cy7,rx:orx7,ry:ory7,irx:irx7,iry:iry7,flux:.5,tip:'端视示意：沿线圈轴线方向看，较小的线圈A套在较大的线圈B里面，两个线圈彼此绝缘。'});
 add(S,seg(u,.14,.26),'endview7',eiText(105,54,'端视示意：从轴线一端看','ts','为了看清两线圈互不相连，这里沿线圈轴线方向看：A 套在 B 里面。'));
 add(S,seg(u,.18,.3),'coillab7a',eiText(96,118,'线圈B（外）','ts','绿色回路接电流计。'));
 add(S,seg(u,.18,.3),'coillab7b',eiText(112,290,'线圈A（内）','ts','橙色回路接电源、开关和滑动变阻器。'));
 add(S,seg(u,.2,.32),'lead7a',eiArrow(138,124,204,142,EI_GREEN,'','指向外线圈B。',0,0,2,true));
 add(S,seg(u,.2,.32),'lead7b',eiArrow(154,284,250,196,EI_COIL,'','指向内线圈A。',0,0,2,true));
 add(S,seg(u,.26,.4),'arr7',eiText(493,300,'A 的磁场穿过 B','th','通电线圈A产生的磁场会穿过线圈B。'));
 add(S,seg(u,.38,.52),'wire7a',eiLines([[[289,207],[289,354]],[[311,207],[311,354]]],EI_COIL,3,'橙色导线只属于线圈A电路：从线圈A向下引出，穿过外线圈底部留出的缺口进入下方电路盒，与绿色导线没有连接点。'));
 add(S,seg(u,.38,.52),'wire7b',eiLines([[[288,90],[288,46],[524,46],[524,176]],[[312,90],[312,64],[592,64],[592,176]]],EI_GREEN,3,'绿色导线只属于线圈B电路：从线圈B顶部向上引出，向右接到电流计，与橙色导线没有连接点。'));
 add(S,seg(u,.52,.68),'supply7',eiCard(240,398,180,88,['线圈A电路','电源、开关','滑动变阻器'],'用来改变A中的电流。'));
 add(S,seg(u,.52,.68),'gal7',eiGalvo(558,176,0,34,'线圈B电流计','只观察B中是否出现感应电流。'));
 add(S,seg(u,.72,.92),'note7',eiCard(340,482,590,58,['两个线圈靠磁场联系，不靠导线连通','这正是“磁能否生电”的关键测试'],'若B中出现电流，只能与穿过它的磁场变化有关。'));
});
step(13,'观察四种操作：开关闭合或断开的瞬间有电流；开关闭合但滑片不动时没有电流；闭合时迅速移动滑片，又有电流。',(S,u)=>{
 eiWipe(S,u);
 const pulse=Math.sin(seg(u,.18,.42)*Math.PI);
 add(S,seg(u,.05,.18),'case8a',eiCard(155,130,240,76,['① 开关闭合瞬间','A中电流从无到有','B中：有电流'],'磁场强弱在瞬间变化。'));
 add(S,seg(u,.14,.28),'case8b',eiCard(525,130,240,76,['② 开关断开瞬间','A中电流从有到无','B中：有电流'],'同样是磁场强弱在瞬间变化。'));
 add(S,seg(u,.36,.52),'case8c',eiCard(155,274,240,80,['③ 闭合，滑片不动','A中电流稳定','B中：没有电流'],'稳定磁场使穿过B的磁通量不变。'));
 add(S,seg(u,.48,.66),'case8d',eiCard(525,274,240,80,['④ 闭合，迅速移动滑片','A中电流迅速变化','B中：有电流'],'电阻改变使电流和磁场强弱改变。'));
 add(S,seg(u,.62,.78),'mini8',eiSolenoid(310,390,70,34,4,'','线圈A、B的简化图示。',pulse));
 add(S,seg(u,.68,.84),'gm8',eiGalvo(495,398,pulse*.7,28,'B 中电流计','只有电流变化时指针摆动。'));
 add(S,seg(u,.82,.98),'sum8',eiText(340,505,'实验现象的分水岭：A中电流是否变化','th','下一幕把这条线索改写成磁通量语言。'));
});

chapter('3 · 统一条件与广泛应用');
step(13,'线圈A中的电流变化时，它产生的磁场强弱也变化；两个线圈套在一起，穿过线圈B的磁通量随之变化，于是线圈B中产生感应电流。',(S,u)=>{
 eiWipe(S,u);
 const p=seg(u,.14,.62),flux=Math.sin(p*Math.PI);
 add(S,seg(u,.06,.2),'a9',eiCard(120,116,180,62,['线圈A','电流变化','磁场强弱变化'],'滑动滑片或通断开关都会使A中电流变化。'));
 add(S,seg(u,.32,.48),'arr9a',eiArrow(190,116,276,116,EI_FORCE,'','因果链第一环。',0,0,3.4));
 add(S,seg(u,.36,.54),'b9',eiCard(354,116,164,62,['线圈B','磁通量 Φ 变化','出现感应电流'],'B与A没有导线相连。'));
 add(S,seg(u,.52,.68),'arr9b',eiArrow(430,116,506,116,EI_FORCE,'','因果链第二环。',0,0,3.4));
 add(S,seg(u,.56,.72),'c9',eiCard(584,116,130,62,['电流计','指针偏转','现象被观察到'],'偏转是感应电流存在的证据。'));
 const outer9=eiSolenoid(274,260,160,96,8,'','外线圈B接电流计。',.3+.55*flux,EI_GREEN);
 const inner9=eiSolenoid(310,260,90,52,6,'','内线圈A电流变化。',.55*flux,EI_COIL);
 add(S,seg(u,.16,.34),'coils9a',outer9);
 add(S,seg(u,.22,.38),'coils9b',inner9);
 add(S,seg(u,.3,.44),'coillab9a',eiText(138,316,'线圈B（外）','ts','绿色外线圈。'));
 add(S,seg(u,.3,.44),'coillead9a',eiArrow(176,312,272,292,EI_GREEN,'','指向外线圈B。',0,0,2,true));
 add(S,seg(u,.34,.48),'coillab9b',eiText(566,316,'线圈A（内）','ts','橙色内线圈，电流变化。'));
 add(S,seg(u,.34,.48),'coillead9b',eiArrow(528,312,402,272,EI_COIL,'','指向内线圈A。',0,0,2,true));
 add(S,seg(u,.42,.62),'wave9',eiText(354,186,flux>.18?'Φ 正在变化':flux>.02?'Φ 变化变慢':'Φ 不变','th','青色竖线表示穿过B的磁通量相对多少。'));
 add(S,seg(u,.66,.84),'chain9',eiCard(340,420,590,74,['A中电流变化 → A的磁场变化 → 穿过B的磁通量变化 → B中产生感应电流','“磁通量变化”把不同实验统一起来'],'这正是教材对实验事实的归纳。'));
 add(S,seg(u,.86,1),'nogal9',eiText(340,505,'注意：本节只判断是否产生感应电流，不学习判断方向','tm','方向规律属于后续选择性必修内容。'));
});
step(13,'大量实验表明：当穿过闭合导体回路的磁通量发生变化时，闭合导体回路中就产生感应电流。两个条件缺一不可：回路闭合，磁通量变化。',(S,u)=>{
 eiWipe(S,u);
 add(S,seg(u,.06,.2),'core10',eiCard(340,92,610,64,['产生感应电流的条件','穿过闭合导体回路的磁通量发生变化'],'这是本节最核心的结论。'));
 add(S,seg(u,.18,.34),'need10a',eiCard(170,198,250,78,['条件①','闭合导体回路','有通路，电荷才能持续定向移动'],'断开开关时即使磁通量变化，也形不成回路电流。'));
 add(S,seg(u,.28,.44),'need10b',eiCard(510,198,250,78,['条件②','磁通量发生变化','变强、变弱或有效面积改变都可以'],'仅仅有磁场、但磁通量不变，不产生持续感应电流。'));
 add(S,seg(u,.48,.64),'yes10',eiSolenoid(246,312,130,58,7,'闭合 + Φ变化','有感应电流。',.8));
 add(S,seg(u,.56,.72),'gmy10',eiGalvo(245,418,.72,28,'偏转','闭合回路中磁通量正在变化。'));
 add(S,seg(u,.48,.64),'no10',eiSolenoid(456,312,130,58,7,'闭合 + Φ不变','没有感应电流。',.8));
 add(S,seg(u,.56,.72),'gmn10',eiGalvo(455,418,0,28,'不偏转','磁场存在但不变化。'));
 add(S,seg(u,.78,.94),'warn10',eiCard(340,510,590,44,['判断时先问两句话：回路闭合吗？穿过它的磁通量正在变吗？'],'磁铁插入拔出、切割磁感线、通断电流，都能用这个框架分析。'));
});
step(13,'磁通量变化使闭合回路产生感应电流；发电机可把机械能转化为电能。法拉第的圆盘实验是最早的发电机；今天的巨大发电机，以及变压器、电磁炉等，都根据电磁感应制造。',(S,u)=>{
 eiWipe(S,u);
 const a=u*Math.PI*4,r=58,cx=190,cy=198;
 add(S,seg(u,.06,.2),'disk11',eiDisk(cx,cy,r,a,'铜盘在磁极间转动','法拉第圆盘发电机示意：铜盘的轴和边缘分别接电流计。'));
 add(S,seg(u,.12,.26),'diskfield11',eiCrossField(160,198,3,30,2,'×表示磁极间的磁场穿过铜盘；方向只是示意。'));
 add(S,seg(u,.16,.32),'diskwire11',eiLines([[[cx,cy],[120,cy],[120,326],[98,326]],[[cx+r,cy],[268,cy],[268,326],[152,326]]],EI_GRAY,2.8,'铜盘中心和边缘分别用导线接电流计，组成闭合回路。'));
 add(S,seg(u,.2,.36),'disk11b',eiGalvo(125,326,.62,27,'','圆盘转动时电流计指针摆动。'));
 add(S,seg(u,.22,.36),'cap11a',eiText(190,110,'1831年：圆盘发电机','th','最早的发电机。'));
 add(S,seg(u,.34,.5),'gen11',eiCard(495,205,230,124,['今天的发电厂','巨大发电机','机械能 → 电能','开辟电气化时代'],'教材用“新生的婴儿”成长为“巨人”形容这一发展。'));
 add(S,seg(u,.52,.68),'app11a',eiCard(185,414,230,74,['变压器','改变交流电压','利用电磁感应'],'生产、生活中广泛使用。'));
 add(S,seg(u,.62,.78),'app11b',eiCard(495,414,230,74,['电磁炉','使锅具发热','利用电磁感应'],'生产、生活中广泛使用。'));
 add(S,seg(u,.82,.98),'idea11',eiText(340,506,'同一个原理，从不同装置中“长”出电气化时代','th','应用细节会在后续学习，本节先识别共同原理。'));
});
step(13,'法拉第还提出用“场”理解电磁相互作用，并用“力线”描绘场。回顾本节：电磁感应的核心不是磁体、导线或电流本身，而是穿过闭合回路的磁通量发生了变化。',(S,u)=>{
 eiWipe(S,u);
 add(S,seg(u,.06,.2),'field12',eiFieldH(116,210,6,72,55,3,EI_LINE,'磁感线是描述磁场物理图景的形象化工具。'));
 add(S,seg(u,.18,.34),'coil12',eiSolenoid(300,208,145,86,8,'闭合线圈','磁通量变化时出现感应电流。',.72));
 add(S,seg(u,.24,.4),'gal12',eiGalvo(530,230,.64,32,'电流计','现象证据。'));
 add(S,seg(u,.34,.5),'wires12',eiLines([[[300,208],[300,286],[498,286],[498,230]],[[445,208],[445,254],[562,254],[562,230]]],EI_GRAY,3,'简化连接：线圈与电流计组成闭合回路。'));
 add(S,seg(u,.52,.68),'sum12a',eiCard(165,396,250,84,['① 发现','法拉第：变化、运动中才有“磁生电”','电磁感应与感应电流'],'1822年设想，1831年成功。'));
 add(S,seg(u,.62,.78),'sum12b',eiCard(510,396,250,84,['② 条件','闭合回路 + 磁通量变化','不要求导体一定切割磁感线'],'这是本节最重要的判断工具。'));
 add(S,seg(u,.78,.94),'sum12c',eiCard(340,493,590,54,['③ 应用与思想','发电机、变压器、电磁炉；“场”和“力线”为电磁场理论埋下伏笔','到实验台亲手改变磁通量'],'下一节将进一步学习电磁场与电磁波。'));
});
