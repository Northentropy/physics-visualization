/* 变压器 · 分步导览。所有状态都是时间线进度 u 的函数。 */
const TR_RED='#dc2626',TR_BLUE='#2563eb',TR_CYAN='#0891b2',TR_PUR='#7c3aed',TR_ORANGE='#ea580c',TR_GRAY='#64748b',TR_GREEN='#059669',TR_AMBER='#d97706',TR_YELLOW='#facc15',TR_DARK='#334155',TR_CORE='#94a3b8';
function trHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('trArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,headBack=Math.min(11,len*.45),bx=it.x2-headBack*ux,by=it.y2-headBack*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':trHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('trLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||TR_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of it.arrowFracs||[]){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
   const x=a[0]+(p[b][0]-a[0])*r,y=a[1]+(p[b][1]-a[1])*r;
   s+=trHead(x,y,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color||TR_GRAY,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('trCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
/* 变压器示意：闭合铁芯、左右线圈、独立回路。线圈圈数只按匝数多少作相对示意。 */
registerType('trTransformer',(it,T,o,tp)=>{
 const x=it.x,y=it.y,sc=it.scale||1,a=75*sc,b=65*sc,rx=25*sc,ry=8.5*sc,sx=x-190*sc,lx=x+190*sc;
 const primary=it.primary??TR_PUR,secondary=it.secondary??TR_ORANGE;
 let s=`<g${o}${tp}>`;
 function wire(points,color,width=2.5*sc,op=.9){s+=`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`}
 function coilData(cx,turns,side){
  const count=Math.round(2+turns/120),spacing=17*sc,y0=y-(count-1)*spacing/2,ys=[];
  for(let i=0;i<count;i++)ys.push(y0+i*spacing);
  return{cx,ys,yTop:y0,yBot:y0+(count-1)*spacing,out:side==='left'?cx-rx:cx+rx};
 }
 function coilBack(cd,color){
  for(const yy of cd.ys)s+=`<path d="M${cd.cx-rx} ${yy} A${rx} ${ry} 0 0 0 ${cd.cx+rx} ${yy}" fill="none" stroke="${color}" stroke-width="${3.4*sc}" stroke-linecap="round"/>`;
 }
 function coilFront(cd,color){
  for(const yy of cd.ys)s+=`<path d="M${cd.cx-rx} ${yy} A${rx} ${ry} 0 0 1 ${cd.cx+rx} ${yy}" fill="none" stroke="${color}" stroke-width="${3.4*sc}" stroke-linecap="round"/>`;
  s+=`<circle cx="${cd.out}" cy="${cd.yTop}" r="${3.4*sc}" fill="${color}"/><circle cx="${cd.out}" cy="${cd.yBot}" r="${3.4*sc}" fill="${color}"/>`;
 }
 const c1=coilData(x-a,it.n1||240,'left'),c2=coilData(x+a,it.n2||120,'right');
 /* 线圈后半圈先画，铁芯压在中部，前半圈再压回铁芯前方，形成“绕在铁芯上”的层次。 */
 coilBack(c1,primary);coilBack(c2,secondary);
 /* 原、副线圈是两条彼此独立的回路；颜色只用于区分回路，不表示电势高低。 */
 wire([[sx,y-28*sc],[sx,y-100*sc],[c1.out,y-100*sc],[c1.out,c1.yTop]],primary,2.3*sc,.78);
 wire([[c1.out,c1.yBot],[c1.out,y+112*sc],[sx,y+112*sc],[sx,y+28*sc]],primary,2.3*sc,.78);
 wire([[c2.out,c2.yTop],[c2.out,y-84*sc],[lx,y-84*sc],[lx,y-30*sc]],secondary,2.3*sc,.78);
 wire([[lx,y+30*sc],[lx,y+86*sc],[c2.out,y+86*sc],[c2.out,c2.yBot]],secondary,2.3*sc,.78);
 /* 闭合铁芯和磁通回路。 */
 s+=`<path d="M${x-a} ${y-b} H${x+a} V${y+b} H${x-a} Z" fill="none" stroke="${TR_CORE}" stroke-width="${16*sc}" stroke-linejoin="round" opacity="${it.coreDim?.55:.95}" data-tip="闭合铁芯"/>`;
 if(it.flux){
  const dir=Math.sign(it.flux)||1,mag=Math.min(1,Math.abs(it.flux)),ia=a-19*sc,ib=b-19*sc;
  const pts=[[x-ia,y-ib],[x+ia,y-ib],[x+ia,y+ib],[x-ia,y+ib],[x-ia,y-ib]];
  s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${TR_CYAN}" stroke-width="${2.5*sc}" stroke-dasharray="7 5" opacity="${(.25+.65*mag).toFixed(2)}"/>`;
  const arr=dir>0?[[x,y-ib,0],[x+ia,y,Math.PI/2],[x,y+ib,Math.PI],[x-ia,y,-Math.PI/2]]:[[x,y-ib,Math.PI],[x-ia,y,-Math.PI/2],[x,y+ib,0],[x+ia,y,Math.PI/2]];
  for(const q of arr)s+=trHead(q[0],q[1],q[2],TR_CYAN,6*sc);
  if(it.fluxLabel)s+=T(x,y-b-44*sc,it.fluxLabel,'ts');
 }
 coilFront(c1,primary);coilFront(c2,secondary);
 /* 交流电源与负载。 */
 s+=`<circle cx="${sx}" cy="${y}" r="${27*sc}" fill="var(--surface)" stroke="${it.dc?TR_ORANGE:TR_GREEN}" stroke-width="${2.5*sc}"/>`;
 if(it.dc){
  s+=`<line x1="${sx-14*sc}" y1="${y-7*sc}" x2="${sx+14*sc}" y2="${y-7*sc}" stroke="${TR_ORANGE}" stroke-width="${2.8*sc}" stroke-linecap="round"/><line x1="${sx-8*sc}" y1="${y+8*sc}" x2="${sx+8*sc}" y2="${y+8*sc}" stroke="${TR_ORANGE}" stroke-width="${2*sc}" stroke-linecap="round"/>`;
 }else{
  const wave=[];for(let k=0;k<=20;k++){const xx=sx-15*sc+k*30*sc/20;wave.push([xx,y+7*sc*Math.sin(k/20*2*Math.PI)])}
  s+=`<polyline points="${wave.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${TR_GREEN}" stroke-width="${2*sc}"/>`;
 }
 const rp=[[lx,y-30*sc],[lx,y-21*sc],[lx-9*sc,y-14*sc],[lx+9*sc,y-3*sc],[lx-9*sc,y+9*sc],[lx+9*sc,y+19*sc],[lx,y+25*sc],[lx,y+30*sc]];
 s+=`<polyline points="${rp.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${TR_ORANGE}" stroke-width="${3*sc}" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(it.labels!==false){
  s+=T(sx,y+52*sc,it.sourceLabel||'交流电源','ts')+T(lx,y+52*sc,it.loadLabel||'负载','ts');
  s+=T(x-a-rx-8*sc,y-b+4*sc,'原线圈','tm','end');
  s+=T(x+a+rx+8*sc,y-b+4*sc,'副线圈','tm','start');
 }
 if(it.note)s+=T(x,y+b+64*sc+(it.noteDy||0),it.note,'ts');
 return s+'</g>';
});
/* 通用归一化坐标图。series 的 x 为 0～1，y 通常在 -1～1。 */
registerType('trGraph',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,left=it.left??42,right=it.right??14,top=it.top??20,bottom=it.bottom??30;
 const ymin=it.ymin??-1.18,ymax=it.ymax??1.18;
 const X=f=>x+left+f*(it.w-left-right),Y=v=>y+top+(ymax-v)/(ymax-ymin)*(it.h-top-bottom);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const zeroY=(ymin<0&&ymax>0)?Y(0):y+it.h-bottom;
 s+=`<line x1="${X(0)}" y1="${zeroY}" x2="${X(1)}" y2="${zeroY}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 s+=`<line x1="${X(0)}" y1="${y+it.h-bottom}" x2="${X(0)}" y2="${y+top}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 s+=trHead(X(1),zeroY,0,TR_GRAY,5)+trHead(X(0),y+top,-Math.PI/2,TR_GRAY,5);
 s+=T(X(1)-2,zeroY+16,it.xlabel||'t','tiny','end')+T(X(0)-8,y+top+2,it.ylabel||'','tiny','end');
 for(const tick of it.xticks||[]){const xx=X(tick.f);s+=`<line x1="${xx}" y1="${zeroY-4}" x2="${xx}" y2="${zeroY+4}" stroke="var(--border-strong)" stroke-width="1.2"/>${T(xx,y+it.h-10,tick.label,'tiny')}`}
 for(const hl of it.hlines||[]){const yy=Y(hl.v);s+=`<line x1="${X(0)}" y1="${yy}" x2="${X(1)}" y2="${yy}" stroke="${hl.color||TR_GRAY}" stroke-width="${hl.width||1.6}" stroke-dasharray="${hl.dash===false?'':'6 5'}" opacity="${hl.op??.82}"/>`;if(hl.label)s+=T(X(hl.xf??1)+(hl.xf==null?-4:4),yy+(hl.ly??-8),hl.label,'tiny',hl.xf==null?'end':'start')}
 (it.series||[]).forEach((ser,idx)=>{
  const pts=(ser.pts||[]).map(p=>[X(p[0]),Y(p[1])]);
  if(pts.length>1)s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${ser.color}" stroke-width="${ser.width||3}" stroke-linecap="round" stroke-linejoin="round"${ser.dash?' stroke-dasharray="7 5"':''} opacity="${ser.op??1}"/>`;
  if(ser.label)s+=T(X(1)-5,y+top+12+idx*17,ser.label,'tiny','end');
 });
 if(it.probe){const px=X(it.probe.f),py=Y(it.probe.v);s+=`<line x1="${px}" y1="${y+top}" x2="${px}" y2="${y+it.h-bottom}" stroke="${it.probe.color||TR_ORANGE}" stroke-width="1.6" stroke-dasharray="4 4" opacity=".75"/><circle cx="${px}" cy="${py}" r="5.5" fill="${it.probe.color||TR_ORANGE}" stroke="var(--surface)" stroke-width="1.5"/>${it.probe.label?T(px+9,py-12,it.probe.label,'tiny','start'):''}`}
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
registerType('trTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||34;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+22+i*rh;if(i)s+=`<line x1="${x}" y1="${yy-rh/2}" x2="${x+it.w}" y2="${yy-rh/2}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){s+=T(cx+cw[j]/2,yy,r[j],i===0?'th':'tm');cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
function trWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function trPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function trText(x,y,s,c='ts',tip,a='middle'){return{type:'text',x,y,s,c,tip,a}}
function trCard(x,y,w,h,rows,tip,extra={}){return{type:'trCard',x,y,w,h,rows,tip,...extra}}
function trArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'trArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function trSine(cycles=1,phase=0,n=110){const a=[];for(let i=0;i<=n;i++){const f=i/n;a.push([f,Math.sin(2*Math.PI*(cycles*f+phase))])}return a}
function trCosine(cycles=1,n=110){const a=[];for(let i=0;i<=n;i++){const f=i/n;a.push([f,Math.cos(2*Math.PI*cycles*f)])}return a}
function trConst(v,n=80){const a=[];for(let i=0;i<=n;i++)a.push([i/n,v]);return a}
function trCrop(pts,f){return pts.slice(0,Math.max(2,Math.ceil(pts.length*f)))}

chapter('1 · 构造与互感：电怎样穿过“断开”的两个线圈');
step(12,'生产生活中有各种变压器：有的把低压升为高压，有的把高压降为低压。大型发电机发出的交流电压为几万伏，远距离输电需要几十万伏以上；家用电器通常是 220 V，机床照明只要 36 V 或 24 V，手机锂电池一般 3.7 V。变压器如何改变电压？',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr1a',trCard(165,145,270,126,['发电与输电','大型发电机：几万伏','远距离输电：几十万伏以上','需要升高电压'],'教材书页60应用数值。',{stroke:TR_BLUE}),.08,.28);
 trPut(S,u,'tr1b',trCard(515,145,270,126,['家用电器','电灯、电饭锅、洗衣机','额定电压通常是 220 V','需要降低电压'],'教材书页60。',{stroke:TR_GREEN}),.18,.38);
 trPut(S,u,'tr1c',trCard(165,335,270,126,['安全照明','机床上的照明灯','36 V 或 24 V','低压更安全'],'教材书页60。',{stroke:TR_ORANGE}),.34,.54);
 trPut(S,u,'tr1d',trCard(515,335,270,126,['小电池与显像管','手机锂电池一般 3.7 V','老式电视机显像管 10 kV 以上','用电电压差异很大'],'教材书页60。',{stroke:TR_PUR}),.44,.64);
 trPut(S,u,'tr1q',trCard(340,486,600,68,['本节核心问题','变压器如何把一种交流电压变成另一种交流电压？','为什么没有导线直接相连，副线圈也能输出电流？'],'教材书页58“问题”。',{stroke:TR_RED,fill:'var(--surface)'}),.66,.9);
});
step(13,'变压器由闭合铁芯和绕在铁芯上的两个线圈组成。接交流电源的叫原线圈，也叫初级线圈；接负载的叫副线圈，也叫次级线圈。注意：原、副线圈都绕在同一闭合铁芯上，但彼此之间没有导线直接连接。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr2t',{type:'trTransformer',x:340,y:232,scale:.82,n1:240,n2:120,flux:0,labels:true,note:'闭合铁芯把两个线圈“磁”地联系起来，不用导线接通',tip:'原线圈接交流电源，副线圈接负载；两线圈没有导线直接相连。'},.08,.3);
 trPut(S,u,'tr2core',trArrow(300,125,330,154,TR_CORE,'闭合铁芯','铁芯构成磁场回路。',{width:3,lx:8,ly:-8}),.32,.46);
 trPut(S,u,'tr2def',trCard(340,485,610,82,['构造三件套','闭合铁芯 + 原线圈 + 副线圈','原线圈接交流电源，副线圈接负载','两线圈之间没有导线直接连接'],'教材书页58。',{stroke:TR_PUR,fill:'var(--surface)'}),.7,.92);
});
step(13,'互感现象是变压器工作的基础。原线圈中的交变电流在铁芯中激发交变磁场；磁场沿闭合铁芯穿过副线圈；穿过副线圈的磁通量不断变化，于是在副线圈中产生感应电动势。若副线圈接成闭合回路，就能输出电流。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr3t',{type:'trTransformer',x:340,y:205,scale:.76,n1:240,n2:120,flux:.85,fluxLabel:'交变磁通',tip:'青色箭头表示铁芯中磁场回路方向，方向随交流周期性反转。'},.08,.28);
 const y=390;
 trPut(S,u,'tr3c1',trCard(105,y,136,76,['① 原线圈','交变电流','大小方向都变化'],'输入侧。',{stroke:TR_PUR}),.3,.45);
 trPut(S,u,'tr3c2',trCard(260,y,136,76,['② 闭合铁芯','交变磁场','磁通方向反复'],'磁场回路。',{stroke:TR_CYAN}),.4,.55);
 trPut(S,u,'tr3c3',trCard(420,y,136,76,['③ 副线圈','磁通量变化','穿过每一匝'],'输出侧。',{stroke:TR_ORANGE}),.5,.65);
 trPut(S,u,'tr3c4',trCard(575,y,136,76,['④ 电磁感应','产生感应电动势','闭合后输出电流'],'互感结果。',{stroke:TR_GREEN}),.6,.75);
 trPut(S,u,'tr3a1',trArrow(176,y,189,y,TR_GRAY,'','链条。',{width:2.5,headSize:5}),.44,.58);
 trPut(S,u,'tr3a2',trArrow(331,y,349,y,TR_GRAY,'','链条。',{width:2.5,headSize:5}),.54,.68);
 trPut(S,u,'tr3a3',trArrow(491,y,504,y,TR_GRAY,'','链条。',{width:2.5,headSize:5}),.64,.78);
 trPut(S,u,'tr3note',trText(340,480,'本质不是电从导线穿过去，而是能量先进入磁场，再由磁场转回电能','th'),.78,.95);
});
step(13,'把“变化”放到时间轴上：在空载、线性磁化的简化示意中，原线圈电流的励磁成分和铁芯磁通都近似正弦变化。图中紫色曲线只表示磁通 Φ，不把它当成带载时的总电流。副线圈的感应电动势取决于磁通量的变化率；磁通为零但变化最快时，感应电动势大小反而较大；磁通到达峰值但瞬时变化率为零时，感应电动势也经过零。这里重点是“磁通必须变”，不展开相位计算。',(S,u)=>{
 trWipe(S,u);
 const fr=Math.max(.12,seg(u,.25,.86));
 trPut(S,u,'tr4g',{type:'trGraph',x:270,y:250,w:440,h:300,title:'磁通和感应电动势（空载示意）',xlabel:'t',ylabel:'归一化',series:[{pts:trCrop(trSine(1.25),fr),color:TR_PUR,width:3.2},{pts:trCrop(trCosine(1.25),fr),color:TR_GREEN,width:3,dash:true}],hlines:[{v:1,color:TR_ORANGE,op:.28},{v:0,color:TR_GRAY,op:.35,dash:false,width:1.2},{v:-1,color:TR_BLUE,op:.28}],xticks:[{f:0,label:'0'},{f:.4,label:'T/2'},{f:.8,label:'T'}],probe:{f:.2,v:1,color:TR_ORANGE,label:'Φ大但变化慢'},tip:'绿色虚线只表示变化率的相对大小和正负交替，不要求本节定量相位计算。'},.08,.3);
 trPut(S,u,'tr4legend',trText(270,424,'紫色实线：磁通 Φ；绿色虚线：e（看变化率）','ts','颜色含义：紫色只表示铁芯磁通趋势，绿色虚线表示副线圈感应电动势趋势；这是空载、线性磁化简化示意。'),.34,.5);
 trPut(S,u,'tr4zeroLabel',trText(326,168,'Φ 过零时变化最快','ts','箭头指向紫色磁通曲线的过零处；这里磁通为 0，但磁通变化率和感应电动势的大小最大。'),.4,.56);
 trPut(S,u,'tr4zero',trArrow(326,184,246,245,TR_GREEN,'','紫色磁通曲线在过零处斜率最大，所以绿色感应电动势的大小在这里达到最大。',{width:2.8,headSize:6}),.44,.6);
 trPut(S,u,'tr4card',trCard(585,220,170,154,['法拉第电磁感应','每一匝','e = ΔΦ/Δt','关键是“变化率”','不是磁通本身大小'],'第二章已学规律在本节迁移使用。',{stroke:TR_GREEN}),.56,.76);
 trPut(S,u,'tr4note',trText(340,505,'方向、大小都在变的交流 → 才能持续产生变化的磁通','tm'),.82,.96);
});
step(13,'灵魂辨析：变压器为什么不能改变恒定电流的电压？恒定电流通过原线圈时，电流大小和方向不变，铁芯中的磁通稳定后也不变；穿过副线圈的磁通量变化率为零，所以副线圈中不会产生感应电动势，副线圈两端也没有电压。直流不是“被变成 0 V”，而是根本无法靠电磁感应变压。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr5t',{type:'trTransformer',x:205,y:195,scale:.58,n1:240,n2:120,flux:.8,fluxLabel:'恒定磁通',dc:true,sourceLabel:'直流电源',tip:'恒定电流仍能产生磁场，但磁场不变，副线圈没有感应电动势。'},.08,.28);
 trPut(S,u,'tr5g1',{type:'trGraph',x:492,y:134,w:270,h:110,title:'原线圈电流恒定',xlabel:'t',ylabel:'i',ymin:-.2,ymax:1.2,series:[{pts:trConst(.72),color:TR_PUR,width:3}],hlines:[{v:.72,label:'不变',color:TR_PUR,op:.5}],tip:'恒定电流大小方向不变。'},.3,.43);
 trPut(S,u,'tr5g2',{type:'trGraph',x:492,y:265,w:270,h:110,title:'磁通也恒定',xlabel:'t',ylabel:'Φ',ymin:-.2,ymax:1.2,series:[{pts:trConst(.68),color:TR_CYAN,width:3}],hlines:[{v:.68,label:'不变',color:TR_CYAN,op:.5}],tip:'稳定后磁通量不随时间变化。'},.44,.57);
 trPut(S,u,'tr5g3',{type:'trGraph',x:492,y:396,w:270,h:110,title:'副线圈电动势',xlabel:'t',ylabel:'e',ymin:-.2,ymax:1.2,series:[{pts:trConst(0),color:TR_RED,width:3.4}],hlines:[{v:0,label:'e = 0',color:TR_RED,op:.65,dash:false}],tip:'磁通变化率为零，感应电动势为零。'},.58,.72);
 trPut(S,u,'tr5eq',trCard(205,414,300,100,['直流不能变压','恒定电流 → 恒定磁通','ΔΦ/Δt = 0','副线圈 e = 0，U2 = 0'],'教材练习第1题答案。',{stroke:TR_RED,fill:'var(--surface)'}),.72,.9);
});

chapter('2 · 实验探究：电压与匝数有什么关系');
step(13,'教材实验用教学用可拆变压器探究原、副线圈电压与匝数的关系。要控制变量：先保持输入电压和原线圈匝数一定，改变副线圈匝数；再保持输入电压和副线圈匝数一定，改变原线圈匝数。安全要求也很具体：只用不超过 12 V 的低压交流电源，连接后同组同学独立检查，交流电压挡先用最大量程试测。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr6t',{type:'trTransformer',x:270,y:220,scale:.64,n1:240,n2:240,flux:.75,labels:true,tip:'可拆变压器能从不同接线柱选取不同匝数。'},.08,.28);
 trPut(S,u,'tr6a',trCard(535,125,220,100,['控制变量 ①','U1 和 n1 不变','只改变 n2','看 U2 怎样变'],'教材书页59建议步骤。',{stroke:TR_ORANGE}),.26,.44);
 trPut(S,u,'tr6b',trCard(535,248,220,100,['控制变量 ②','U1 和 n2 不变','只改变 n1','看 U2 怎样变'],'一次只让一个量变化。',{stroke:TR_PUR}),.4,.58);
 trPut(S,u,'tr6safe',trCard(340,443,610,112,['实验安全与测量','低压交流电源：不超过 12 V','通电时不要接触裸露导线、接线柱','连接后同组同学分别独立检查并确认','交流电压挡先用最大量程试测，再选合适挡位'],'教材书页59。',{stroke:TR_RED,fill:'var(--surface)',gap:23}),.62,.9);
});
step(13,'教材正文没有给出固定实验数据表；配套课件中的可拆变压器测量例很有代表性。保持 n1=400 匝、U1≈4.25 V：n2=200、800、1400 匝时，理想值应约为 2.13 V、8.50 V、14.8 V，实测约为 1.99 V、7.88 V、13.8 V。比例非常接近匝数比，但测量值都略低，这说明真实变压器有能量损耗。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr7tab',{type:'trTable',x:270,y:238,w:420,h:256,title:'配套课件可拆变压器测量例（n1 = 400 匝）',cols:[1.1,1.1,1.2,1.2],rows:[['n2 / 匝','U1 / V','理想 U2 / V','实测 U2 / V'],['200','4.25','2.13','1.99'],['800','4.25','8.50','7.88'],['1400','4.24','14.8','13.8']],rh:47,tip:'理想值按 U2=U1·n2/n1 计算；实测来自配套课件示例，不是教材正文固定数据。'},.08,.28);
 trPut(S,u,'tr7c1',trCard(580,155,150,108,['看比例','U2 随 n2 增大','近似按匝数比增大','趋势符合猜想'],'实验结论的定量趋势。',{stroke:TR_GREEN}),.38,.56);
 trPut(S,u,'tr7c2',trCard(580,300,150,108,['看偏差','实测略低于理想','不是测量对象错了','真实变压器有损耗'],'教材书页60解释。',{stroke:TR_RED}),.54,.72);
 trPut(S,u,'tr7note',trText(340,501,'“接近但不严格相等”不是规律失败，而是理想化条件尚未满足','th'),.78,.95);
});
step(13,'为什么实测会略低？教材列出三类原因：线圈通过电流时会发热；铁芯在交变磁场作用下也会发热；交变电流产生的磁场不可能完全局限在铁芯内。也就是说，有铜线电阻发热、铁芯中的涡流发热和漏磁。把能量损耗可以忽略的变压器叫作理想变压器，它是一个理想化模型。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr8t',{type:'trTransformer',x:340,y:205,scale:.67,n1:240,n2:120,flux:.65,labels:false,tip:'中心变压器仍用理想示意，三处红色标出真实损耗。'},.08,.28);
 trPut(S,u,'tr8copper',trArrow(220,155,175,120,TR_RED,'线圈发热','铜损：线圈有电阻，电流通过时发热。',{width:3,lx:-8,ly:-9}),.34,.5);
 trPut(S,u,'tr8iron',trArrow(340,145,340,111,TR_RED,'铁芯发热','铁损：交变磁场在铁芯中引起涡流等损耗。',{width:3,lx:8,ly:-8}),.44,.6);
 trPut(S,u,'tr8leak',{type:'trLines',lines:[[[408,153],[468,118],[510,102]],[[410,185],[478,174],[526,158]]],color:TR_RED,width:2.4,dash:true,arrowFracs:[.75],tip:'漏磁示意：并非所有磁通都穿过副线圈。'},.54,.7);
 trPut(S,u,'tr8leaklabel',trText(548,98,'漏磁','ts','红色虚线表示没有闭合在铁芯中、不能有效穿过副线圈的漏磁。'),.58,.72);
 trPut(S,u,'tr8ideal',trCard(340,432,610,126,['理想变压器','忽略线圈发热、铁芯发热和漏磁','没有能量损耗的变压器','它是一个理想化模型','效率 = 输出功率 / 输入功率','大型变压器满负荷效率可超过 95%'],'教材书页60。',{stroke:TR_GREEN,fill:'var(--surface)',gap:20}),.72,.92);
});
step(13,'理想变压器电压比的推导链：没有漏磁时，同一铁芯中的同一磁通穿过原、副线圈的每一匝；每一匝的感应电动势相同，记为 e0；n1 匝原线圈总电动势是 n1·e0，n2 匝副线圈总电动势是 n2·e0。理想情况下线圈电压等于相应电动势，因此 U1/U2=n1/n2。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr9t',{type:'trTransformer',x:340,y:190,scale:.64,n1:240,n2:120,flux:.85,fluxLabel:'同一变化磁通 Φ',tip:'无漏磁时，原副线圈每一匝穿过相同的变化磁通。'},.08,.26);
 const y=376;
 trPut(S,u,'tr9a',trCard(108,y,146,90,['① 无漏磁','同一 Φ 穿过','两个线圈的每一匝'],'理想化条件。',{stroke:TR_CYAN}),.34,.48);
 trPut(S,u,'tr9b',trCard(272,y,146,90,['② 每一匝','感应电动势相同','记为 e0'],'复习题答案用 U/n 相同核对。',{stroke:TR_PUR}),.46,.6);
 trPut(S,u,'tr9c',trCard(436,y,146,90,['③ 匝数叠加','E1 = n1·e0','E2 = n2·e0'],'总电动势与匝数成正比。',{stroke:TR_ORANGE}),.58,.72);
 trPut(S,u,'tr9d',trCard(592,y,132,90,['④ 理想变压器','U1/U2','= n1/n2'],'忽略损耗时成立。',{stroke:TR_GREEN}),.7,.84);
 trPut(S,u,'tr9ar1',trArrow(183,y,197,y,TR_GRAY,'','推导链。',{width:2.2,headSize:5}),.5,.62);
 trPut(S,u,'tr9ar2',trArrow(347,y,361,y,TR_GRAY,'','推导链。',{width:2.2,headSize:5}),.62,.74);
 trPut(S,u,'tr9ar3',trArrow(511,y,524,y,TR_GRAY,'','推导链。',{width:2.2,headSize:5}),.74,.86);
 trPut(S,u,'tr9note',trText(340,500,'每匝电动势相同 → 匝数越多，总电压越大；这就是电压比的来源','th'),.84,.97);
});
step(12,'如果副线圈电压比原线圈电压低，叫降压变压器；反之叫升压变压器。由 U1/U2=n1/n2 判断：n2>n1 时 U2>U1，是升压；n2<n1 时 U2<U1，是降压。千万不要只看线圈画在哪一边，要看哪一个是原线圈、哪一个是副线圈。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr10up',trCard(170,172,280,142,['升压变压器','n2 > n1','U2 > U1','例：10 kV → 110 kV','匝数变多，电压升高'],'教材书页60定义，示例数值用于说明。',{stroke:TR_GREEN}),.1,.3);
 trPut(S,u,'tr10down',trCard(510,172,280,142,['降压变压器','n2 < n1','U2 < U1','例：380 V → 36 V','匝数变少，电压降低'],'教材练习第2题情境。',{stroke:TR_ORANGE}),.2,.4);
 trPut(S,u,'tr10upic',{type:'trTransformer',x:170,y:354,scale:.38,n1:120,n2:480,flux:.75,labels:false,note:'n2 多：升压',noteDy:16},.48,.64);
 trPut(S,u,'tr10dnic',{type:'trTransformer',x:510,y:354,scale:.38,n1:480,n2:120,flux:.75,labels:false,note:'n2 少：降压',noteDy:16},.56,.72);
 trPut(S,u,'tr10rule',trCard(340,500,590,58,['判断口诀','n2/n1 是输出电压相对于输入电压的倍数','看“副 / 原”，不要看左右位置'],'比值方向最容易记反。',{stroke:TR_RED,fill:'var(--surface)'}),.76,.94);
});

chapter('3 · 教材练习验算：把比例用对');
step(13,'教材练习第2题：机床照明灯用 36 V，是把 380 V 降压得到的。若原线圈 1440 匝，副线圈多少匝？由 U1/U2=n1/n2 得 n2=U2n1/U1=36×1440/380≈136.4 匝，按整数匝取 136 匝。若某次输入只有 220 V，匝数比不变，U2′=220×136/1440≈20.8 V；习题答案 PDF 直接写 U2′=21 V。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr11a',trCard(170,210,280,230,['第一步：求匝数','U1 = 380 V','U2 = 36 V，n1 = 1440 匝','n2 = U2·n1/U1','= 36×1440/380','≈ 136.4 匝，取 136 匝','降压变压器'],'教材习题答案。',{stroke:TR_ORANGE}),.1,.34);
 trPut(S,u,'tr11b',trCard(510,210,280,230,['第二步：同一变压器','n1/n2 = 1440/136','输入改为 U1′ = 220 V','U2′ = U1′·n2/n1','= 220×136/1440 V','≈ 20.8 V','教材答案写 21 V'],'匝数比不随输入电压改变。',{stroke:TR_GREEN}),.26,.5);
 trPut(S,u,'tr11chk',trCard(340,430,590,92,['验算方向','380×136/1440 ≈ 35.9 V ≈ 36 V','220×136/1440 ≈ 20.8 V','都是用“输出 = 输入 × 副/原”'],'核对结果能回到题目给定电压。',{stroke:TR_PUR,fill:'var(--surface)'}),.62,.88);
});
step(12,'教材练习第3题把比例反过来用：已知副线圈 400 匝，把被测线圈作为原线圈接 220 V 交流，测得副线圈电压 55 V。由 U1/U2=n1/n2 得 n1=U1·n2/U2=220×400/55=1600 匝。测电压就能反推匝数，这正是可拆变压器实验的应用。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr12eq',trCard(340,145,600,106,['教材练习第3题','U1 = 220 V，U2 = 55 V，n2 = 400 匝','U1/U2 = n1/n2','n1 = U1·n2/U2'],'教材书页62。',{stroke:TR_BLUE,fill:'var(--surface)'}),.08,.28);
 trPut(S,u,'tr12num',trCard(340,296,600,102,['代入','n1 = 220×400/55','= 1600 匝','被测原线圈有 1600 匝'],'教材习题答案。',{stroke:TR_GREEN}),.42,.66);
 trPut(S,u,'tr12warn',trCard(340,442,600,86,['别把上下写反','若误写成 n1 = U2·n2/U1，只得 100 匝','检验：1600/400 = 4，220/55 = 4','电压比必须与匝数比同向'],'比例方向检查。',{stroke:TR_RED}),.7,.92);
});

chapter('4 · 功率、电流和真正的因果链');
step(13,'原、副线圈没有导线直接连接，电能怎样过去？教材的图景是：原线圈中变化的电流激发变化的磁场，电场能量转变成磁场能量；铁芯使这个变化的磁场几乎全部穿过副线圈，副线圈中产生感应电流，磁场能量又转变成电场能量。理想变压器没有能量损耗，所以输入功率等于输出功率。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr13t',{type:'trTransformer',x:340,y:190,scale:.64,n1:240,n2:120,flux:.85,tip:'能量经磁场传递，不是电荷沿铁芯跑过去。'},.08,.26);
 const y=382;
 trPut(S,u,'tr13a',trCard(125,y,190,92,['原线圈电路','电场能量','交变电流输入'],'输入侧。',{stroke:TR_PUR}),.34,.5);
 trPut(S,u,'tr13b',trCard(340,y,190,92,['闭合铁芯','磁场能量','交变磁通传递'],'中间桥梁。',{stroke:TR_CYAN}),.46,.62);
 trPut(S,u,'tr13c',trCard(555,y,190,92,['副线圈电路','电场能量','感应电流输出'],'输出侧。',{stroke:TR_ORANGE}),.58,.74);
 trPut(S,u,'tr13ar1',trArrow(220,y,245,y,TR_GRAY,'','能量转化方向。',{width:2.6}),.5,.64);
 trPut(S,u,'tr13ar2',trArrow(435,y,460,y,TR_GRAY,'','能量转化方向。',{width:2.6}),.62,.76);
 trPut(S,u,'tr13eq',trCard(340,500,590,58,['理想变压器功率守恒','P入 = P出','U1·I1 = U2·I2'],'教材习题答案第4题使用。',{stroke:TR_GREEN,fill:'var(--surface)'}),.78,.94);
});
step(13,'由 U1I1=U2I2 和 U1/U2=n1/n2，可得单个副线圈的理想电流关系：I1/I2=n2/n1。也就是说电压比与匝数比同向，电流比与匝数比反向。降压变压器 U2<U1，所以 I2>I1，副线圈电流更大；教材练习第4题因此判断：街头降压变压器的副线圈应当使用较粗的导线。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr13der',trCard(340,116,600,88,['推导','U1·I1 = U2·I2','I1/I2 = U2/U1','又 U2/U1 = n2/n1，所以 I1/I2 = n2/n1'],'理想变压器、单个副线圈。',{stroke:TR_GREEN,fill:'var(--surface)'}),.08,.28);
 trPut(S,u,'tr14left',trCard(170,298,280,156,['降压：U2 < U1','例：380 V → 36 V','电压降为约 1/10.6','在同样功率下','副线圈电流反而更大','I2 > I1'],'电流比反向。',{stroke:TR_ORANGE}),.38,.58);
 trPut(S,u,'tr14wire1',trArrow(115,400,225,400,TR_PUR,'原线圈：电流较小','较细导线只作相对示意。',{width:2.5,lx:-8,ly:-10}),.56,.7);
 trPut(S,u,'tr14wire2',trArrow(395,400,565,400,TR_ORANGE,'副线圈：电流较大','较粗导线。',{width:7,lx:8,ly:12}),.64,.8);
 trPut(S,u,'tr14note',trText(340,493,'升压不是“能量放大”：电压升高时，电流按比例减小，理想功率不变','th'),.82,.96);
});
step(14,'最反直觉的是因果方向：不是输入功率先固定，再决定负载得到多少；而是负载先决定输出功率，理想变压器的输入功率再跟着输出功率变。教材练习第5题中，输入电压 U1 基本不变，匝数比不变，所以 U2 也不变；用电器增加相当于总电阻 R 减小，I2 增大，P2=U2I2 增大，于是 P1=P2 增大，I1 也增大。',(S,u)=>{
 trWipe(S,u);
 const y=175;
 trPut(S,u,'tr15a',trCard(105,y,142,82,['电源与匝数','U1 基本不变','n1/n2 不变'],'前提。',{stroke:TR_BLUE}),.08,.26);
 trPut(S,u,'tr15b',trCard(262,y,142,82,['输出电压','U2 = U1·n2/n1','也不变'],'先确定电压。',{stroke:TR_CYAN}),.2,.38);
 trPut(S,u,'tr15c',trCard(419,y,142,82,['用电器增加','等效 R 减小','I2 = U2/R 增大'],'负载决定输出电流。',{stroke:TR_ORANGE}),.34,.52);
 trPut(S,u,'tr15d',trCard(576,y,142,82,['输出功率','P2 = U2·I2','随之增大'],'结果。',{stroke:TR_RED}),.48,.66);
 trPut(S,u,'tr15ar1',trArrow(178,y,189,y,TR_GRAY,'','因果链。',{width:2.4,headSize:5}),.25,.4);
 trPut(S,u,'tr15ar2',trArrow(335,y,346,y,TR_GRAY,'','因果链。',{width:2.4,headSize:5}),.39,.54);
 trPut(S,u,'tr15ar3',trArrow(492,y,503,y,TR_GRAY,'','因果链。',{width:2.4,headSize:5}),.53,.68);
 trPut(S,u,'tr15back',trArrow(575,260,300,260,TR_GREEN,'','理想变压器 P1=P2，所以 I1 也增大。',{width:4,lx:8,ly:-12}),.66,.82);
 trPut(S,u,'tr15in',trCard(170,260,260,74,['输入侧跟随','P1 = P2 增大','I1 = P1/U1 也增大'],'输入功率由输出功率决定。',{stroke:TR_GREEN,fill:'var(--surface)'}),.72,.88);
 trPut(S,u,'tr15meter',trCard(340,414,600,96,['教材练习第5题电表变化','V1 不变，V2 不变','A2 增大，A1 增大','输电线 R0 上电压增大，用户端 V3 减小'],'教材习题答案。',{stroke:TR_PUR,fill:'var(--surface)'}),.74,.92);
 trPut(S,u,'tr15note',trText(340,515,'因果链：负载变化 → 输出电流与输出功率变化 → 输入电流与输入功率跟着变化','ts'),.86,.98);
});
step(13,'最后收束：变压器靠互感工作，构造是闭合铁芯加原、副线圈；直流不能变压，因为恒定磁通不产生感应电动势；理想变压器 U1/U2=n1/n2，单个副线圈时 I1/I2=n2/n1；升压不放大能量，输入功率由输出功率决定。真实变压器有铜损、铁芯发热和漏磁，所以实验值常略低于理想值。',(S,u)=>{
 trWipe(S,u);
 trPut(S,u,'tr16a',trCard(170,145,280,118,['原理','互感','交流 → 交变磁通','副线圈感应电动势','直流磁通不变 → 无输出'],'灵魂辨析。',{stroke:TR_CYAN}),.08,.28);
 trPut(S,u,'tr16b',trCard(510,145,280,118,['电压关系','U1/U2 = n1/n2','n2 多升压，n2 少降压','电压比与匝数比同向'],'不要记反。',{stroke:TR_GREEN}),.18,.38);
 trPut(S,u,'tr16c',trCard(170,320,280,126,['电流与功率','I1/I2 = n2/n1','P入 = P出','升压不放大能量','副线圈大电流用粗导线'],'功率守恒。',{stroke:TR_ORANGE}),.42,.62);
 trPut(S,u,'tr16d',trCard(510,320,280,126,['真实与理想','真实有铜损、铁损、漏磁','测量值常略低于理想值','理想变压器是模型','大型变压器效率可超过 95%'],'教材书页60。',{stroke:TR_RED}),.52,.72);
 trPut(S,u,'tr16go',trCard(340,492,590,62,['接下来去实验台','调匝数、输入电压和负载','亲手验证：输出电压跟匝数比走，输入功率跟输出功率走','最后切直流，看输出怎样消失'],'任务卡会按顺序引导。',{stroke:TR_PUR,fill:'var(--surface)'}),.74,.94);
});
