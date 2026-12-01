/* 交变电流的描述 · 分步导览。所有状态都是时间线进度 u 的函数。 */
const AD_RED='#dc2626',AD_BLUE='#2563eb',AD_CYAN='#0891b2',AD_PUR='#7c3aed',AD_ORANGE='#ea580c',AD_GRAY='#64748b',AD_GREEN='#059669',AD_AMBER='#d97706',AD_YELLOW='#facc15',AD_DARK='#334155';
function adHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('adArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':adHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('adLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||AD_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of it.arrowFracs||[]){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
   const x=a[0]+(p[b][0]-a[0])*r,y=a[1]+(p[b][1]-a[1])*r;
   s+=adHead(x,y,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color||AD_GRAY,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('adCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
/* 通用坐标图。series 的 x 为 0～1，y 以 peak=1 归一化。 */
registerType('adGraph',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,left=it.left??42,right=it.right??14,top=it.top??20,bottom=it.bottom??30;
 const ymin=it.ymin??-1.18,ymax=it.ymax??1.18;
 const X=f=>x+left+f*(it.w-left-right),Y=v=>y+top+(ymax-v)/(ymax-ymin)*(it.h-top-bottom);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const zeroY=(ymin<0&&ymax>0)?Y(0):y+it.h-bottom;
 s+=`<line x1="${X(0)}" y1="${zeroY}" x2="${X(1)}" y2="${zeroY}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 s+=`<line x1="${X(0)}" y1="${y+it.h-bottom}" x2="${X(0)}" y2="${y+top}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 s+=adHead(X(1),zeroY,0,AD_GRAY,5)+adHead(X(0),y+top,-Math.PI/2,AD_GRAY,5);
 if(it.xlabelOutside)s+=T(x+it.w-2,y+it.h+12,it.xlabel||'t','tiny','end');
 else s+=T(X(1)-2,zeroY+16,it.xlabel||'t','tiny','end');
 s+=T(X(0)-8,y+top+2,it.ylabel||'u','tiny','end');
 for(const tick of it.xticks||[]){
  const xx=X(tick.f);
  s+=`<line x1="${xx}" y1="${zeroY-4}" x2="${xx}" y2="${zeroY+4}" stroke="var(--border-strong)" stroke-width="1.2"/>${T(xx,y+it.h-10,tick.label,'tiny')}`;
 }
 for(const hl of it.hlines||[]){
  const yy=Y(hl.v);
  s+=`<line x1="${X(0)}" y1="${yy}" x2="${X(1)}" y2="${yy}" stroke="${hl.color||AD_GRAY}" stroke-width="${hl.width||1.6}" stroke-dasharray="${hl.dash===false?'':'6 5'}" opacity="${hl.op??.82}"/>`;
  if(hl.label){const xf=hl.xf??1,inside=hl.xf!=null;s+=T(X(xf)+(inside?4:-4),yy+(hl.ly??-8),hl.label,'tiny',inside?'start':'end')}
 }
 (it.series||[]).forEach((ser,idx)=>{
  const pts=(ser.pts||[]).map(p=>[X(p[0]),Y(p[1])]);
  if(ser.fill&&pts.length>1){
   s+=`<polygon points="${pts.map(q=>q.join(',')).join(' ')} ${X(ser.fillTo??1)},${Y(0)} ${X(0)},${Y(0)}" fill="${ser.color}" opacity="${ser.fillOp??.16}"/>`;
  }
  if(pts.length>1)s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${ser.color}" stroke-width="${ser.width||3}" stroke-linecap="round" stroke-linejoin="round"${ser.dash?' stroke-dasharray="7 5"':''} opacity="${ser.op??1}"/>`;
  if(ser.label)s+=T(X(1)-5,y+top+12+idx*17,ser.label,'tiny','end');
 });
 if(it.probe){
  const px=X(it.probe.f),py=Y(it.probe.v);
  s+=`<line x1="${px}" y1="${y+top}" x2="${px}" y2="${y+it.h-bottom}" stroke="${it.probe.color||AD_ORANGE}" stroke-width="1.6" stroke-dasharray="4 4" opacity=".75"/><circle cx="${px}" cy="${py}" r="5.5" fill="${it.probe.color||AD_ORANGE}" stroke="var(--surface)" stroke-width="1.5"/>${it.probe.label?T(px+9,py-12,it.probe.label,'tiny','start'):''}`;
 }
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
/* 有效值定义：同样电阻、同样时间，热量相等。 */
registerType('adHeatDef',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 function resistor(cx,cy,heat,color,label,sub){
  let s=`<g><rect x="${cx-92}" y="${cy-47}" width="184" height="140" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  const pts=[[cx-48,cy],[cx-34,cy],[cx-25,cy-13],[cx-9,cy+13],[cx+7,cy-13],[cx+23,cy+13],[cx+32,cy],[cx+48,cy]];
  s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${AD_GRAY}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(heat>0)s+=`<circle cx="${cx}" cy="${cy}" r="${27+heat*8}" fill="${AD_YELLOW}" opacity="${(.08+.22*heat).toFixed(2)}"/>`;
  s+=T(cx,cy+39,label,'th')+T(cx,cy+61,sub,'ts');
  const bw=120,bx=cx-bw/2,by=cy+76;
  s+=`<rect x="${bx}" y="${by}" width="${bw}" height="10" rx="5" fill="var(--track)"/><rect x="${bx}" y="${by}" width="${bw*heat}" height="10" rx="5" fill="${color}"/>`;
  return s+'</g>';
 }
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=T(it.x,y+20,'同一电阻 R = 1 Ω · 同一时间 1 s','tm');
 s+=resistor(x+125,y+112,1,AD_CYAN,'交流通过','Q = 2.8 J');
 s+=resistor(x+it.w-125,y+112,1,AD_GREEN,'直流通过','Q = I²RT = 2.8 J');
 s+=adHead(it.x-24,y+112,0,AD_ORANGE,8)+`<line x1="${it.x-76}" y1="${y+112}" x2="${it.x-30}" y2="${y+112}" stroke="${AD_ORANGE}" stroke-width="3" stroke-linecap="round"/>`;
 s+=T(it.x,y+87,'热量相等','th')+T(it.x,y+137,'“有效”就是热效应等效','ts');
 s+=T(it.x,y+it.h-22,'I = √(2.8 J / (1 Ω×1 s)) ≈ 1.67 A','th');
 return s+'</g>';
});
/* 正弦电压平方：曲线下面积与高度 Um²/2 的矩形面积相等。 */
registerType('adRmsProof',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,left=40,right=14,top=24,bottom=30;
 const X=f=>x+left+f*(it.w-left-right),Y=v=>y+top+(1.08-v)/1.08*(it.h-top-bottom);
 const frac=Math.max(.03,Math.min(1,it.frac??1));
 let pts=[];for(let k=0;k<=90*frac;k++){const f=k/90;pts.push([X(f),Y(Math.sin(2*Math.PI*f)**2)])}
 const endf=Math.max(0,Math.min(1,(pts.length-1)/90));
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<rect x="${X(0)}" y="${Y(.5)}" width="${X(1)-X(0)}" height="${Y(0)-Y(.5)}" fill="${AD_GREEN}" opacity=".15"/>`;
 if(pts.length>1)s+=`<polygon points="${pts.map(q=>q.join(',')).join(' ')} ${X(endf)},${Y(0)} ${X(0)},${Y(0)}" fill="${AD_CYAN}" opacity=".28"/>`;
 s+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(0)}" stroke="var(--border-strong)" stroke-width="1.4"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1)}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 if(pts.length>1)s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${AD_CYAN}" stroke-width="3.3" stroke-linecap="round"/>`;
 s+=`<line x1="${X(0)}" y1="${Y(.5)}" x2="${X(1)}" y2="${Y(.5)}" stroke="${AD_GREEN}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
 s+=T(X(.5),Y(1)-10,'u² / Um² = sin²(2πt/T)','tm')+T(X(.82),Y(.5)-10,'平均值 = 1/2','tiny')+T(X(0)+5,Y(0)+18,'0','tiny','start')+T(X(.5),Y(0)+18,'T/2','tiny')+T(X(1)-5,Y(0)+18,'T','tiny','end');
 s+=T(it.x,y-10,it.title||'一个周期内，u² 曲线下的面积 = 等高矩形面积','th');
 return s+'</g>';
});
registerType('adCapIcon',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}><line x1="${x-48}" y1="${y}" x2="${x-9}" y2="${y}" stroke="${AD_GRAY}" stroke-width="2.8" stroke-linecap="round"/><line x1="${x+9}" y1="${y}" x2="${x+48}" y2="${y}" stroke="${AD_GRAY}" stroke-width="2.8" stroke-linecap="round"/><line x1="${x-7}" y1="${y-24}" x2="${x-7}" y2="${y+24}" stroke="${AD_ORANGE}" stroke-width="4" stroke-linecap="round"/><line x1="${x+7}" y1="${y-24}" x2="${x+7}" y2="${y+24}" stroke="${AD_ORANGE}" stroke-width="4" stroke-linecap="round"/>${T(x,y+42,it.label||'电容器','ts')}</g>`;
});
function adWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function adPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function adText(x,y,s,c='ts',tip,a='middle'){return{type:'text',x,y,s,c,tip,a}}
function adCard(x,y,w,h,rows,tip,extra={}){return{type:'adCard',x,y,w,h,rows,tip,...extra}}
function adArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'adArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function adSine(cycles=1,phase=0,n=110){const a=[];for(let i=0;i<=n;i++){const f=i/n;a.push([f,Math.sin(2*Math.PI*(cycles*f+phase))])}return a}
function adCosine(cycles=1,n=110){const a=[];for(let i=0;i<=n;i++){const f=i/n;a.push([f,Math.cos(2*Math.PI*cycles*f)])}return a}
function adSquare(levels,n=160){const a=[];for(let i=0;i<=n;i++){const f=i/n;let v=0;for(const segm of levels){if(f>=segm[0]&&f<segm[1])v=segm[2]}a.push([f,v])}return a}
function adCrop(pts,f){return pts.slice(0,Math.max(2,Math.ceil(pts.length*f)))}

chapter('1 · 周期、频率和角速度：变化有多快');
step(11,'正弦式交变电流的大小和方向都随时间发生周期性变化。要描述它，先回答两个层次的问题：变化有多快？变化到多大？这一节先从“快慢”开始。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad1q',adCard(340,66,610,62,['教材“问题”','大小和方向都在周期性变化','怎样描述这种变化特征？'],'教材书页54开篇问题。',{stroke:AD_PUR,fill:'var(--surface)'}),.06,.2);
 const pts=adCrop(adSine(2.5,0),Math.max(.12,seg(u,.28,.82)));
 adPut(S,u,'ad1g',{type:'adGraph',x:340,y:284,w:590,h:315,title:'正弦式交变电流示意',xlabel:'t',ylabel:'i',series:[{pts,color:AD_CYAN,width:3.5}],hlines:[{v:1,label:'最大值',color:AD_ORANGE,op:.35},{v:-1,label:'负向最大值',color:AD_BLUE,op:.35}],tip:'曲线正负表示方向，纵坐标大小表示强弱。'},.16,.32);
 adPut(S,u,'ad1up',adArrow(264,143,264,176,AD_ORANGE,'大小在变','同一方向内，大小也从 0 到最大再回 0。',{width:2.6,lx:10,ly:-2}),.56,.72);
 adPut(S,u,'ad1sign',adArrow(450,356,518,356,AD_BLUE,'方向也变','横轴上方和下方表示电流方向相反。',{width:2.8,lx:-6,ly:18}),.68,.84);
 adPut(S,u,'ad1note',adText(340,505,'先不急着算：图像已经告诉我们“会重复”，下一步量出重复一次的时间','tm'),.84,.97);
});
step(12,'周期 T 是交变电流完成一次周期性变化所需的时间，单位是秒。频率 f 是完成周期性变化的次数与所用时间之比，数值等于单位时间内完成周期性变化的次数，单位是赫兹。由定义直接得到 f=1/T 或 T=1/f。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad2g',{type:'adGraph',x:245,y:234,w:390,h:250,title:'一个完整重复就是 1 个周期',xlabel:'t',ylabel:'i',series:[{pts:adSine(1),color:AD_CYAN,width:3.5}],hlines:[{v:1,color:AD_ORANGE,op:.3},{v:-1,color:AD_BLUE,op:.3}],xticks:[{f:0,label:'0'},{f:.5,label:'T/2'},{f:1,label:'T'}],tip:'从一个相位出发，到下一次回到同一相位且运动趋势相同，就是一个周期。'},.08,.25);
 adPut(S,u,'ad2br1',adArrow(92,398,426,398,AD_ORANGE,'','这一段横轴长度表示周期 T。',{width:3,noHead:false}),.32,.46);
 adPut(S,u,'ad2br2',adArrow(426,414,92,414,AD_ORANGE,'T','双向箭头表示同一段长度。',{width:3,lx:8,ly:16}),.38,.52);
 adPut(S,u,'ad2def',adCard(560,176,190,124,['周期 T','一次周期性变化','所需的时间','单位：秒 s'],'教材书页54定义。',{stroke:AD_ORANGE}),.18,.38);
 adPut(S,u,'ad2freq',adCard(560,326,190,124,['频率 f','周期性变化次数','÷ 所用时间','单位：赫兹 Hz'],'教材书页54定义。',{stroke:AD_GREEN}),.42,.62);
 adPut(S,u,'ad2eq',adCard(340,486,590,88,['由定义得到','f = 1 / T','T = 1 / f','两者互为倒数'],'不是新公式，是定义的另一种写法。',{stroke:AD_PUR,fill:'var(--surface)'}),.68,.9);
});
step(12,'教材图3.2-1的电压图像每 0.02 s 完整重复一次，所以周期 T=0.02 s；频率 f=1/T=50 Hz。我国电网交流电的频率就是 50 Hz，周期就是 0.02 s。一个周期内电流方向改变 2 次，因此 1 s 内方向改变 100 次。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad3g',{type:'adGraph',x:245,y:248,w:390,h:286,title:'教材图3.2-1：读出周期',xlabel:'t/s',xlabelOutside:true,ylabel:'u',series:[{pts:adSine(2),color:AD_CYAN,width:3.4}],hlines:[{v:1,label:'Um',color:AD_ORANGE,op:.45},{v:-1,label:'−Um',color:AD_BLUE,op:.45}],xticks:[{f:0,label:'0'},{f:.5,label:'0.02'},{f:1,label:'0.04'}],probe:{f:.5,v:0,color:AD_ORANGE,label:'下一周期同相点'},tip:'横轴 0 到 0.02 s 是一个周期。'},.08,.28);
 adPut(S,u,'ad3t',adArrow(92,432,259,432,AD_ORANGE,'T = 0.02 s','一个周期对应图中 0 到 0.02 s。',{width:3.2,lx:8,ly:15}),.34,.5);
 adPut(S,u,'ad3f',adCard(558,172,190,112,['频率','f = 1/T','= 1/0.02 Hz','= 50 Hz'],'教材“思考与讨论”答案。',{stroke:AD_GREEN}),.48,.66);
 adPut(S,u,'ad3cn',adCard(558,314,190,120,['我国电网','50 Hz','T = 0.02 s','每秒 50 个周期'],'教材练习第1题数据。',{stroke:AD_PUR}),.6,.78);
 adPut(S,u,'ad3dir',adCard(340,492,590,62,['方向变化次数','每个周期方向改变 2 次','1 s 内：50 × 2 = 100 次'],'教材练习第1题答案。',{stroke:AD_RED}),.78,.95);
});
step(11,'在 i=Im sinωt 中，ω 等于频率的 2π 倍：ω=2πf。因为正弦函数的角度每增加 2π 就重复一次，所以又有 T=1/f=2π/ω。我国电网 f=50 Hz，对应 ω=100π rad/s≈314 rad/s。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad4t',adCard(155,166,210,116,['周期 T','完成一次变化','所需时间','单位 s'],'周期。',{stroke:AD_ORANGE}),.1,.28);
 adPut(S,u,'ad4f',adCard(525,166,210,116,['频率 f','单位时间内','变化的次数','单位 Hz'],'频率。',{stroke:AD_GREEN}),.18,.36);
 adPut(S,u,'ad4w',adCard(340,340,230,126,['角速度 ω','正弦函数角度','随时间变化的快慢','单位 rad/s'],'教材写作 ω=2πf。',{stroke:AD_PUR,fill:'var(--surface)'}),.38,.58);
 adPut(S,u,'ad4l1',adArrow(260,166,418,166,AD_GRAY,'T = 1/f','周期和频率互为倒数。',{width:2.8,lx:8,ly:-10}),.5,.66);
 adPut(S,u,'ad4l2',adArrow(250,216,300,286,AD_GRAY,'','由 ω=2πf 与 T=1/f 得到 T=2π/ω。',{width:2.8}),.58,.74);
 adPut(S,u,'ad4l3',adArrow(430,216,380,286,AD_GRAY,'','教材书页54：ω=2πf。',{width:2.8}),.62,.78);
 adPut(S,u,'ad4num',adCard(340,478,600,78,['我国电网代入','f = 50 Hz','T = 1/f = 0.02 s','ω = 2πf = 100π rad/s ≈ 314 rad/s'],'数值按教材练习和定义验算。',{stroke:AD_GREEN}),.76,.95);
});

chapter('2 · 峰值和有效值：变化到多大');
step(12,'峰值 Im 或 Um 是电流、电压在变化过程中的最大值，可用来表示电流强弱或电压高低。特别注意：把电容器接在交流电路中时，电容器能承受的电压必须高于交流电压的峰值，否则可能被击穿。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad5g',{type:'adGraph',x:265,y:246,w:420,h:270,title:'峰值：变化中的最大值',xlabel:'t',ylabel:'u',series:[{pts:adSine(1.35),color:AD_CYAN,width:3.5}],hlines:[{v:1,label:'+Um 峰值',color:AD_ORANGE,op:.8},{v:-1,label:'−Um',color:AD_BLUE,op:.65}],xticks:[{f:0,label:'0'}],probe:{f:.18,v:1,color:AD_ORANGE,label:'Um'},tip:'峰值看最大值，不问平均值，也不问发热等效。'},.08,.28);
 adPut(S,u,'ad5peak',adArrow(235,151,331,151,AD_ORANGE,'最大值','正峰值 Um。',{width:3,lx:8,ly:-9}),.35,.5);
 adPut(S,u,'ad5cap',{type:'adCapIcon',x:560,y:205,label:'电容器',tip:'教材书页55：电容器承受的电压要高于交流电压峰值。'},.36,.52);
 adPut(S,u,'ad5card',adCard(575,330,170,130,['看耐压时','不能只看有效值','必须比较峰值','否则可能被击穿'],'本节最重要的峰值应用。',{stroke:AD_RED}),.55,.76);
 adPut(S,u,'ad5note',adText(340,493,'“峰值”回答的是最大能到多大，不回答发热效果相当于多大直流','tm'),.8,.96);
});
step(13,'教材图3.2-2给出一个非恒定电流通过 R=1 Ω 的电阻。分段算焦耳热：0～0.2 s 为 1²×1×0.2=0.2 J，0.2～0.5 s 为 2²×1×0.3=1.2 J，负半周平方后同样发热，也是 1.2 J；最后一段再贡献 0.2 J。总共 2.8 J。',(S,u)=>{
 adWipe(S,u);
 const wave=[[0,.5],[.199,.5],[.2,.5],[.2,1],[.499,1],[.5,1],[.5,-1],[.799,-1],[.8,-1],[.8,-.5],[1,-.5]];
 adPut(S,u,'ad6g',{type:'adGraph',x:340,y:225,w:590,h:260,title:'教材图3.2-2：某种交变电流的波形',xlabel:'t/s',ylabel:'i/(2 A)',series:[{pts:wave,color:AD_CYAN,width:3.4}],hlines:[{v:.5,label:'1 A',color:AD_GRAY,op:.35},{v:1,label:'2 A',color:AD_ORANGE,op:.35},{v:-.5,label:'−1 A',color:AD_GRAY,op:.35},{v:-1,label:'−2 A',color:AD_BLUE,op:.35}],xticks:[{f:0,label:'0'},{f:.5,label:'0.5'},{f:1,label:'1'}],tip:'电流方向为负时，平方后仍然产生热量。'},.08,.28);
 adPut(S,u,'ad6s1',adCard(145,411,240,72,['0～0.2 s','I²Rt = 1²×1×0.2','= 0.2 J'],'第一段。',{stroke:AD_CYAN}),.38,.55);
 adPut(S,u,'ad6s2',adCard(392,411,240,72,['0.2～0.5 s','I²Rt = 2²×1×0.3','= 1.2 J'],'第二段。',{stroke:AD_ORANGE}),.48,.65);
 adPut(S,u,'ad6s3',adCard(535,486,240,72,['0.5～0.8 s','负半周平方后仍发热','= 1.2 J'],'第三段。',{stroke:AD_BLUE}),.58,.75);
 adPut(S,u,'ad6sum',adCard(170,492,270,58,['0.8～1.0 s：0.2 J','总热量 Q = 0.2+1.2+1.2+0.2 = 2.8 J'],'教材书页55计算结果。',{stroke:AD_GREEN,fill:'var(--surface)'}),.68,.88);
});
step(13,'有效值定义的灵魂是热效应等效：让交变电流与恒定电流分别通过大小相同的电阻，如果在交流的一个周期内产生的热量相等，这个恒定电流的电流 I、电压 U 就叫交流的有效值。对图3.2-2，I²×1 Ω×1 s=2.8 J，所以 I=√2.8≈1.67 A。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad7heat',{type:'adHeatDef',x:340,y:252,w:610,h:300,tip:'有效值不是波形相似，而是热效应相等。'},.1,.32);
 adPut(S,u,'ad7def',adCard(340,455,610,84,['有效值 effective value','交流热效应 ←→ 等效直流热效应','相同电阻 · 一个周期 · 热量相等','图3.2-2：I = √2.8 A ≈ 1.67 A'],'教材书页55定义和计算。',{stroke:AD_GREEN,fill:'var(--surface)'}),.54,.8);
 adPut(S,u,'ad7note',adText(340,516,'“有效”指的是电流热效应的等效——这是教材旁注的原意','th'),.82,.96);
});
step(13,'为什么正弦交流是 Um/√2？关键不是取电压平均，而是对发热量等效：先把瞬时电压平方，因为负半周也发热；再对一个周期平均；最后开方，得到与直流发热等效的电压。正弦平方的平均值正好是峰值的平方的一半，所以 U=Um/√2≈0.707Um，电流同理。',(S,u)=>{
 adWipe(S,u);
 const fr=seg(u,.34,.86);
 adPut(S,u,'ad8proof',{type:'adRmsProof',x:255,y:252,w:400,h:310,frac:.15+.85*fr,title:'正弦电压平方后：面积等效',tip:'平方—平均—开方就是均方根。动画铺出的曲线下面积与一个周期内高度 1/2 的矩形面积相等。'},.1,.3);
 adPut(S,u,'ad8steps',adCard(570,206,180,184,['三步算有效值','① 平方：负半周也发热','② 平均：取一个周期','③ 开方：回到电压量纲','得到均方根值'],'root-mean-square 的含义。',{stroke:AD_CYAN}),.36,.58);
 adPut(S,u,'ad8eq',adCard(570,368,180,116,['正弦才有','u² 平均 = Um²/2','U = Um/√2','≈ 0.707 Um'],'教材旁注：只适用于正弦式电流。',{stroke:AD_GREEN,fill:'var(--surface)'}),.56,.78);
 adPut(S,u,'ad8note',adText(340,506,'I = Im/√2 的推导完全相同；√2 不是任何波形都能用的“万能系数”','tm'),.82,.96);
});
step(12,'有效值在哪里用？教材明确：家庭电路的 220 V 是有效值；交流电气设备标出的额定电压和额定电流是有效值；一般交流电压表测量的数值也是有效值。保险丝熔断由发热决定，也用电流有效值来判断。以后提到交流的数值，凡没有特别说明，都指有效值。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad9a',adCard(165,150,270,118,['用电器标称值','“220 V 40 W”','220 V 是电压有效值','40 W 按有效值计算'],'教材书页55。',{stroke:AD_GREEN}),.08,.28);
 adPut(S,u,'ad9b',adCard(510,150,270,118,['交流电表读数','一般交流电压表、电流表','显示的是有效值','不是峰值'],'教材书页55。',{stroke:AD_CYAN}),.18,.38);
 adPut(S,u,'ad9c',adCard(165,330,270,118,['保险丝熔断','熔断来自持续发热','热效应看有效值','不是看瞬时峰值'],'由焦耳热与有效值定义判断。',{stroke:AD_ORANGE}),.42,.62);
 adPut(S,u,'ad9d',adCard(510,330,270,118,['电容器耐压','击穿取决于最大电压','必须看峰值','这是例外辨析'],'教材书页55与练习第2题。',{stroke:AD_RED}),.52,.72);
 adPut(S,u,'ad9rule',adCard(340,482,590,64,['默认规则','没有特别说明的交流电压、电流数值','都指有效值'],'教材书页55原意。',{stroke:AD_PUR,fill:'var(--surface)'}),.72,.92);
});
step(12,'教材练习第2题是最易错的辨析：耐压值 10 V 的电容器，能否接在“正弦式交流电压是 9 V”的电路两端？不能。9 V 是有效值，峰值 Um=√2×9 V≈12.7 V，已经超过 10 V，电容器会被击穿。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad10g',{type:'adGraph',x:270,y:240,w:440,h:290,title:'9 V 是有效值，峰值不是 9 V',xlabel:'t',ylabel:'u / 12.7 V',series:[{pts:adSine(1.25),color:AD_CYAN,width:3.5}],hlines:[{v:.707,label:'+9 V 有效值',color:AD_GREEN,op:.75,ly:14,xf:.56},{v:.787,label:'+10 V 耐压',color:AD_RED,op:.95,width:2.2,ly:-9},{v:-.787,label:'−10 V',color:AD_RED,op:.75},{v:1,label:'+12.7 V 峰值',color:AD_ORANGE,op:.65}],xticks:[{f:0,label:'0'}],probe:{f:.2,v:1,color:AD_ORANGE,label:'超过耐压'},tip:'红线的 +10 V 是耐压值；曲线峰值超出红线。'},.08,.28);
 adPut(S,u,'ad10cap',{type:'adCapIcon',x:590,y:186,label:'耐压 10 V'},.34,.5);
 adPut(S,u,'ad10eq',adCard(340,466,590,88,['验算','U有效 = 9 V','Um = √2 × 9 V ≈ 12.7 V','12.7 V > 10 V → 不能接，会被击穿'],'教材练习第2题答案。',{stroke:AD_RED,fill:'var(--surface)'}),.58,.86);
});
step(13,'再用教材练习核对两个常见计算。灯泡“220 V 40 W”正常工作时，电流有效值 I=P/U=40/220≈0.182 A，峰值 Im=√2·I≈0.257 A。电热器 R=50 Ω，接 u=311sin(100πt) V：Um=311 V，U=311/√2≈220 V，功率 P=U²/R=Um²/(2R)≈967 W。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad11lamp',adCard(170,210,280,250,['教材练习第3题：灯泡','标称“220 V 40 W”','220 V、计算出的 I 都是有效值','I = P/U = 40/220 A','≈ 0.182 A','Im = √2·I ≈ 0.257 A','峰值不到 0.26 A'],'答案保留 2～3 位有效数字。',{stroke:AD_ORANGE}),.1,.34);
 adPut(S,u,'ad11heat',adCard(510,210,280,250,['教材练习第5题：电热器','u = 311 sin(100πt) V','Um = 311 V','U = Um/√2 ≈ 220 V','P = U²/R = Um²/(2R)','= 311²/(2×50) W','≈ 967 W'],'教材习题答案约 967 W。',{stroke:AD_GREEN}),.24,.48);
 adPut(S,u,'ad11eq',adCard(340,428,590,82,['共同规则','额定值和功率用有效值','要求峰值时再乘 √2','功率不要用峰值直接代入 P=Um²/R'],'否则会算大 2 倍。',{stroke:AD_PUR,fill:'var(--surface)'}),.58,.84);
 adPut(S,u,'ad11note',adText(340,506,'ω=100π rad/s 对应 f=50 Hz，这也和我国电网频率一致','ts'),.84,.97);
});
step(13,'如果不是正弦波，不能套 Um/√2。教材练习第7题的电流一个周期 2 s：前半周期为 +4√2 A，后半周期为 −3√2 A。按热效应列方程：(4√2)²R·T/2+(−3√2)²R·T/2=I²RT，解得有效值 I=5 A。方向相反不影响平方发热，幅值不同也必须按定义重算。',(S,u)=>{
 adWipe(S,u);
 const wave=[[0,1],[.499,1],[.5,1],[.5,-.75],[.999,-.75],[1,-.75]];
 adPut(S,u,'ad12g',{type:'adGraph',x:300,y:238,w:500,h:270,title:'教材图3.2-9：非正弦分段电流',xlabel:'t/s',ylabel:'i/(4√2 A)',series:[{pts:wave,color:AD_CYAN,width:3.4}],hlines:[{v:1,label:'+4√2 A',color:AD_ORANGE,op:.5},{v:-.75,label:'−3√2 A',color:AD_BLUE,op:.5}],xticks:[{f:0,label:'0'},{f:.5,label:'1'},{f:1,label:'2'}],tip:'纵轴按 +4√2 A 归一化；负半周幅值是它的 3/4。'},.08,.28);
 adPut(S,u,'ad12eq',adCard(340,455,600,108,['按有效值定义，不套 √2','(4√2)²R·T/2 + (−3√2)²R·T/2 = I²RT','(32+18)/2 = I²','I² = 25 → I = 5 A'],'教材练习第7题答案。',{stroke:AD_GREEN,fill:'var(--surface)'}),.46,.78);
 adPut(S,u,'ad12warn',adText(340,522,'√2 关系只适用于正弦式电流；换波形就回到“平方—平均—开方”','th'),.8,.96);
});

chapter('3 · 公式、图像和相位：完整记录每一时刻');
step(12,'周期、频率描述快慢，峰值描述最大值；如果要详细记录每个时刻，就用公式和图像。教材给出：u=Um sin(2πt/T)。又因为 Um=√2·U，也可写成 u=√2·U sin(2πt/T)。公式中的 U 是有效值，Um 是峰值。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad13g',{type:'adGraph',x:290,y:250,w:480,h:285,title:'图3.2-3：正弦式交变电流 u–t 图像',xlabel:'t',ylabel:'u',series:[{pts:adSine(1.15),color:AD_CYAN,width:3.5}],hlines:[{v:1,label:'Um',color:AD_ORANGE,op:.6},{v:-1,label:'−Um',color:AD_BLUE,op:.6},{v:.707,label:'U=Um/√2',color:AD_GREEN,op:.75,xf:.55}],xticks:[{f:0,label:'0'},{f:.435,label:'T/2'},{f:.87,label:'T'}],tip:'教材图3.2-3。这里多画出绿色有效值参考线，教材原图只标 Um、T/2、T 和 −Um。'},.08,.28);
 adPut(S,u,'ad13eq',adCard(340,474,600,108,['公式完整记录每个时刻','u = Um sin(2πt/T)','Um 是峰值，T 是周期','u = √2·U sin(2πt/T)，U 是有效值'],'教材书页56。',{stroke:AD_GREEN,fill:'var(--surface)',gap:24}),.48,.82);
});
step(13,'教材本版本节没有展开“相位、相位差”的名词和计算；这里只作识别性补充。正弦量可写为 u=Um sin(ωt+φ)，括号里的 ωt+φ 叫相位，φ 叫初相。两个同频率正弦量的相位差 Δφ=φ2−φ1，与时间无关；图像上表现为两条曲线错开固定的水平距离。',(S,u)=>{
 adWipe(S,u);
 const p1=adSine(1.2,0),p2=adSine(1.2,.14);
 adPut(S,u,'ad14g',{type:'adGraph',x:310,y:240,w:520,h:285,title:'同频率交流错开：相位差保持不变',xlabel:'t',ylabel:'u',series:[{pts:p1,color:AD_CYAN,width:3.2},{pts:p2,color:AD_ORANGE,width:3.2}],hlines:[{v:1,color:AD_GRAY,op:.25},{v:-1,color:AD_GRAY,op:.25}],probe:{f:.36,v:Math.sin(2*Math.PI*1.2*.36),color:AD_CYAN,label:'u1'},tip:'两条曲线频率相同，橙色曲线相对蓝色曲线提前一个固定相位。'},.08,.28);
 adPut(S,u,'ad14leg1',{type:'adLines',lines:[[[586,152],[616,152]]],color:AD_CYAN,width:3.2,x:586,y:149,w:30,h:6,tip:'蓝色曲线 u1。'},.3,.44);
 adPut(S,u,'ad14leg1t',adText(625,152,'u1','tm','蓝色曲线 u1。','start'),.3,.44);
 adPut(S,u,'ad14leg2',{type:'adLines',lines:[[[586,176],[616,176]]],color:AD_ORANGE,width:3.2,x:586,y:173,w:30,h:6,tip:'橙色曲线 u2。'},.34,.48);
 adPut(S,u,'ad14leg2t',adText(625,176,'u2','tm','橙色曲线 u2。','start'),.34,.48);
 adPut(S,u,'ad14shift',adArrow(235,145,290,145,AD_ORANGE,'固定错开','图像上表现为固定的水平错位。',{width:2.8,lx:8,ly:-8}),.36,.52);
 adPut(S,u,'ad14def',adCard(340,454,600,92,['识别性补充（教材本节未展开）','u = Um sin(ωt + φ)','相位 = ωt + φ，初相 = φ','同频率：相位差 Δφ = φ2 − φ1'],'只要求识别含义，不作深入计算。',{stroke:AD_PUR,fill:'var(--surface)'}),.56,.84);
 adPut(S,u,'ad14note',adText(340,522,'本节教材的核心仍是周期、频率、峰值和有效值','ts'),.84,.96);
});
step(12,'最后把选择规则收成一张表：问变化快慢，用周期、频率和角速度；问最大能到多少，用峰值；问发热、功率、用电器标称值、交流电表读数和保险丝，用有效值；问电容器耐压，必须回到峰值。遇到非正弦波，不套 √2，回到“平方—平均—开方”的热效应定义。',(S,u)=>{
 adWipe(S,u);
 adPut(S,u,'ad15a',adCard(165,148,270,104,['变化有多快','T = 1/f = 2π/ω','我国电网：50 Hz','T = 0.02 s'],'周期、频率、角速度。',{stroke:AD_CYAN}),.08,.28);
 adPut(S,u,'ad15b',adCard(510,148,270,104,['最大到多少','峰值 Um、Im','电容器耐压看峰值','9 V 有效值 → 峰值约 12.7 V'],'峰值。',{stroke:AD_RED}),.18,.38);
 adPut(S,u,'ad15c',adCard(165,314,270,118,['发热等效多少','平方 → 平均 → 开方','正弦：U = Um/√2','220 V、电表、保险丝看有效值'],'有效值。',{stroke:AD_GREEN}),.42,.62);
 adPut(S,u,'ad15d',adCard(510,314,270,118,['最容易错','有效值 ≠ 平均值','√2 只适用于正弦','非正弦回定义重算'],'易错点。',{stroke:AD_ORANGE}),.52,.72);
 adPut(S,u,'ad15go',adCard(340,486,590,62,['接下来去实验台','调峰值、频率和波形','亲眼看交流热量累积怎样与等效直流在一个周期末重合'],'任务卡会按顺序引导。',{stroke:AD_PUR,fill:'var(--surface)'}),.72,.92);
});
