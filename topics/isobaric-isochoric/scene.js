/* 气体的等压变化和等容变化 · 分步导览。教材边界：正比关系只对热力学温度成立是底线；理想气体状态方程属本节后半部分，只在总结提一句。 */
const IC_RED='#dc2626',IC_ORANGE='#f97316',IC_GREEN='#059669',IC_CYAN='#0891b2',IC_BLUE='#2563eb',IC_PUR='#7c3aed',IC_GRAY='#64748b';
registerType('icSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('icCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function icT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function icLine(x1,y1,x2,y2,color=IC_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function icHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function icArrow(x1,y1,x2,y2,color=IC_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+icHead(x2,y2,Math.atan2(dy,dx),color,7)}
function icCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function icRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function icWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function icPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function icSvg(html,tip='',extra={}){return{type:'icSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function icCard(x,y,w,h,rows,tip='',extra={}){return{type:'icCard',x,y,w,h,rows,tip,...extra}}
function icParticles(x0,y0,w,h,n,color,fast=1){
 let s='';
 for(let i=0;i<n;i++){
  const x=x0+12+icRand(i+x0)*Math.max(1,w-24),y=y0+12+icRand(i+40+y0)*Math.max(1,h-24),a=icRand(i+80)*Math.PI*2,l=(9+icRand(i+120)*10)*fast;
  s+=icArrow(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,color,1.4)+icCircle(x,y,3.6,color,'','圆点表示分子，箭头表示无规则热运动；箭头越长定性表示平均动能越大；数量、位置和速率只作示意。',.82);
 }
 return s;
}
/* 竖直气缸：活塞可上下移动。x0,y0 为缸体左上，w,h 缸体尺寸；gasFrac 气体占缸高比例（从底部向上） */
function icCylinder(x0,y0,w,h,gasFrac,opts={}){
 const gasH=h*gasFrac,gy=y0+h-gasH;
 let s='';
 /* 缸体 */
 s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="#e0f2fe" stroke="${IC_CYAN}" stroke-width="2.2" data-tip="${esc('气缸：内装一定质量的气体，是研究对象。')}"/>`;
 /* 气体 */
 s+=`<rect x="${x0+4}" y="${gy+4}" width="${w-8}" height="${gasH-4}" fill="${IC_BLUE}" opacity=".13" data-tip="${esc('被封闭的一定质量气体。')}"/>`;
 s+=icParticles(x0+6,gy+8,w-12,gasH-12,opts.n||9,IC_BLUE,opts.fast||1);
 /* 活塞 */
 if(!opts.noPiston){
  s+=`<rect x="${x0+2}" y="${gy-12}" width="${w-4}" height="14" rx="4" fill="${IC_ORANGE}" opacity=".92" stroke="var(--surface)" stroke-width="1" data-tip="${esc(opts.lock?'活塞被锁定：体积不能改变，这是等容变化的条件。':'活塞可以自由移动：气体压强始终与外界平衡——等于外界大气压加活塞及重物产生的附加压强（本图假设活塞很轻、摩擦忽略），不随体积变化，这是等压变化的条件。')}"/>`;
  if(opts.lock){
   s+=`<rect x="${x0-14}" y="${gy-16}" width="12" height="22" rx="3" fill="${IC_RED}" opacity=".85" data-tip="${esc('锁扣：把活塞固定住，气体体积不变。')}"/>`;
   s+=`<rect x="${x0+w+2}" y="${gy-16}" width="12" height="22" rx="3" fill="${IC_RED}" opacity=".85"/>`;
  }else{
   s+=icArrow(x0+w/2,gy-32,x0+w/2,gy-16,IC_GRAY,2.4,'活塞受外界大气压：气体压强与外界平衡、保持不变（假设活塞很轻、摩擦忽略），活塞可自由升降。');
  }
 }
 return{svg:s,gasY:gy,gasH:gasH};
}
/* 加热火焰 */
function icFlame(cx,y,scale=1){
 return`<path d="M${cx} ${y} q${-13*scale} ${-10*scale} ${-6*scale} ${-26*scale} q${2*scale} ${7*scale} ${7*scale} ${8*scale} q${-2*scale} ${-12*scale} ${6*scale} ${-20*scale} q${12*scale} ${12*scale} ${-7*scale} ${38*scale} Z" fill="${IC_ORANGE}" opacity=".85" data-tip="${esc('加热：气体温度升高。')}"/>`;
}
function icAxes(x0,y0,gw,gh,xlab,ylab){
 let s=icLine(x0,y0,x0+gw,y0,IC_GRAY,1.6)+icHead(x0+gw,y0,0,IC_GRAY,6)+icLine(x0,y0,x0,y0-gh,IC_GRAY,1.6)+icHead(x0,y0-gh,-Math.PI/2,IC_GRAY,6);
 s+=icT(x0+gw-2,y0+18,xlab,'tm','end')+icT(x0-12,y0-gh+4,ylab,'tm','end');
 s+=icT(x0-4,y0+2,'O','tiny','end');
 return s;
}

/* 第1步：引入——捂烧瓶水柱外移 */
function icIntroSvg(){
 let s='';
 s+=icT(340,43,'捂住烧瓶，水柱缓慢向外移动——这说明了什么？（教材“问题”栏目）','th');
 /* 烧瓶 */
 s+=`<circle cx="180" cy="230" r="82" fill="#e0f2fe" stroke="${IC_CYAN}" stroke-width="2.4" data-tip="${esc('烧瓶：内部封闭着一定质量的空气。')}"/>`;
 s+=`<rect x="168" y="112" width="24" height="50" fill="#e0f2fe" stroke="${IC_CYAN}" stroke-width="2.4"/>`;
 s+=icParticles(120,180,120,100,7,IC_BLUE,1);
 /* 橡胶塞+玻璃管（水平向右） */
 s+=`<rect x="166" y="98" width="28" height="20" rx="4" fill="${IC_PUR}" opacity=".8" data-tip="${esc('橡胶塞：把烧瓶密封，气体质量不变。')}"/>`;
 s+=`<path d="M180 100 L180 84 L430 84" fill="none" stroke="${IC_CYAN}" stroke-width="10" opacity=".45" data-tip="${esc('玻璃管：通过橡胶塞与烧瓶相连。')}"/>`;
 s+=`<path d="M180 100 L180 84 L430 84" fill="none" stroke="var(--border-strong)" stroke-width="1.2" opacity=".6"/>`;
 /* 水柱 */
 s+=`<rect x="330" y="76" width="34" height="16" rx="4" fill="${IC_BLUE}" opacity=".85" data-tip="${esc('玻璃管中的一段水柱：水柱一侧是瓶内封闭气体，另一侧通外界大气；水平管内水柱两侧压强相等，所以气体压强始终等于外界大气压、移动过程中保持不变。')}"/>`;
 s+=icT(347,58,'水柱','tm');
 s+=icT(436,64,'通外界','tiny','start','玻璃管右端开口通外界大气。');
 /* 手 */
 s+=`<ellipse cx="180" cy="326" rx="70" ry="26" fill="${IC_ORANGE}" opacity=".55" data-tip="${esc('用手捂住烧瓶：手的热量使瓶内空气温度升高。')}"/>`;
 s+=icT(180,326,'手捂住','tm');
 s+=icArrow(368,84,414,84,IC_RED,3.5,'水柱缓慢向外移动：瓶内气体体积增大了。')+icT(414,64,'向外移动','ts');
 /* 三张分析卡 */
 const rows=[[150,452,'温度 T','手捂着，温度升高',IC_RED],[340,452,'压强 p','水柱两端通气，压强基本不变',IC_ORANGE],[530,452,'体积 V','水柱外移，体积增大',IC_BLUE]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-92}" y="${y-44}" width="184" height="88" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+icT(x,y-18,a,'th')+icT(x,y+14,b,'ts')});
 return s;
}
/* 第2步：等压变化定义与装置 */
function icIsobaricDefSvg(){
 let s='';
 s+=icT(340,43,'等压变化：压强不变时，体积随温度变化的过程','th');
 const cyl=icCylinder(120,110,150,220,.5,{fast:1});
 s+=cyl.svg;
 s+=icFlame(195,356);
 s+=icT(195,392,'缓慢加热','tm');
 s+=icT(195,80,'活塞可自由移动','tm')+icT(195,404,'压强 = 外界压强，不变','ts');
 /* 温度升、活塞升 */
 s+=icArrow(300,210,380,210,IC_ORANGE,3.5)+icT(340,190,'升温','ts');
 const cyl2=icCylinder(400,110,150,220,.72,{fast:1.35});
 s+=cyl2.svg;
 s+=icFlame(475,356);
 s+=icT(475,80,'温度更高：活塞上升','tm')+icT(475,404,'体积增大，压强仍不变','ts');
 s+=`<rect x="92" y="434" width="496" height="68" rx="14" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2.2"/>`;
 s+=icT(340,456,'活塞可动时，气体压强始终与外界平衡 —— 压强不变自动成立','tm');
 s+=icT(340,482,'研究对象仍有一定质量气体：等压变化只问 V 与 T 的关系','th');
 return s;
}
/* 第3步：V-T 图象过原点 */
function icVTGraphSvg(){
 let s='';
 s+=icT(340,43,'V-T 图象：横轴必须是热力学温度 T，等压线过原点（教材图 2.3-1）','th');
 const x0=120,y0=420,gw=400,gh=290;
 s+=icAxes(x0,y0,gw,gh,'T / K','V');
 /* 过原点直线 */
 s+=icLine(x0,y0,x0+gw*.86,y0-gh*.86,IC_BLUE,3.4,false,1,'等压线：压强不变时 V 与热力学温度 T 的关系图象，是过原点的一条直线。');
 /* 数据点 */
 for(const f of [.3,.5,.7,.86]){
  s+=icCircle(x0+gw*.86*f,y0-gh*.86*f,5,IC_RED,'var(--surface)','实验中采集的一组（T，V）数据点；T 用热力学温度，单位 K。');
 }
 /* 温度标注 */
 s+=`<rect x="540" y="150" width="110" height="140" rx="14" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2.2"/>`;
 s+=icT(595,176,'横轴是 T','th')+icT(595,204,'不是摄氏 t','tm')+icT(595,232,'T = t + 273.15','ts')+icT(595,256,'单位：开尔文 K','ts');
 /* 原点提示 */
 s+=icT(x0+24,y0+22,'原点：T = 0 K','ts','start','直线过原点，表示 V 与 T 成正比——T 减半，V 也减半。');
 s+=`<rect x="100" y="448" width="480" height="54" rx="14" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2.2"/>`;
 s+=icT(340,468,'底线：这里的 T 是热力学温度，不是摄氏温度','th');
 s+=icT(340,492,'用摄氏温度，图象不过原点、不成正比（等容部分会看到）','tm');
 return s;
}
/* 第4步：盖-吕萨克定律 */
function icGayLussacSvg(){
 let s='';
 s+=icT(340,43,'盖-吕萨克定律：压强不变时，V 与热力学温度 T 成正比','th');
 s+=`<rect x="140" y="88" width="400" height="122" rx="16" fill="var(--surface1)" stroke="${IC_BLUE}" stroke-width="2.6" data-tip="${esc('法国科学家盖-吕萨克首先通过实验发现这一线性关系。')}"/>`;
 s+=icT(340,118,'V = C T　　即　　V/T = C（常量）','th');
 s+=icT(340,152,'或写作　V₁/T₁ = V₂/T₂','th');
 s+=icT(340,186,'盖-吕萨克首先通过实验发现','ts');
 const rows=[[170,310,'V₁、T₁','初状态的体积和热力学温度',IC_ORANGE],[510,310,'V₂、T₂','另一个状态的体积和热力学温度',IC_GREEN]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-130}" y="${y-48}" width="260" height="96" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+icT(x,y-16,a,'th')+icT(x,y+18,b,'tm')});
 s+=icArrow(300,310,380,310,IC_GRAY,3)+icT(340,288,'等压变化','ts');
 s+=`<rect x="96" y="416" width="488" height="70" rx="14" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2.2"/>`;
 s+=icT(340,440,'适用条件（底线）：一定质量 + 压强不变 + T 用热力学温度','th');
 s+=icT(340,468,'T₁、T₂ 必须先把摄氏温度换算：T = t + 273.15 K','tm');
 return s;
}
/* 第5步：等容变化与 p-t 一次函数 */
function icIsochoricPtSvg(){
 let s='';
 s+=icT(340,43,'等容变化：活塞锁定，体积不变；p-t 图象是一次函数但不过原点','th');
 const cyl=icCylinder(88,110,130,190,.62,{lock:true,fast:1.2});
 s+=cyl.svg;
 s+=icFlame(153,326,0.9);
 s+=icT(153,88,'活塞锁定','tm')+icT(153,352,'体积不变','ts');
 /* p-t 图象 */
 const x0=330,y0=380,gw=290,gh=230;
 s+=icAxes(x0,y0,gw,gh,'t / ℃','p');
 /* 一次函数，不过原点：纵轴有截距 */
 const ya=y0-gh*.32,yb=y0-gh*.9;
 s+=icLine(x0,ya,x0+gw*.88,yb,IC_RED,3.2,false,1,'p-t 图象（摄氏温度）：一次函数关系，不过原点——温度 t=0 ℃ 时压强不为零。');
 s+=icCircle(x0+gw*.3,ya+(yb-ya)*.3/.88,5,IC_BLUE,'var(--surface)','实验数据点（t，p），t 为摄氏温度。');
 s+=icCircle(x0+gw*.6,ya+(yb-ya)*.6/.88,5,IC_BLUE,'var(--surface)');
 s+=icT(x0+gw*.5,y0+40,'直线不经过原点 O','tm');
 s+=icT(x0-16,ya,'截距','tiny','end','t = 0 ℃ 时气体仍有压强：摄氏零度不是“没有温度”。');
 s+=`<rect x="88" y="434" width="504" height="68" rx="14" fill="var(--surface1)" stroke="${IC_ORANGE}" stroke-width="2.2"/>`;
 s+=icT(340,456,'教材图 2.3-2 甲：p 与摄氏温度 t 是一次函数关系','tm');
 s+=icT(340,482,'不是简单的正比例 —— 这正是必须换用热力学温度的原因','th');
 return s;
}
/* 第6步：延长线交点即绝对零度 */
function icAbsoluteZeroSvg(){
 let s='';
 s+=icT(340,43,'把 p-t 直线延长：与横轴的交点正是 -273.15 ℃，即 0 K','th');
 const x0=330,y0=380,gw=300,gh=230;
 /* 摄氏坐标：t=0 在 x=330，横轴向左右延伸覆盖 -300~100 ℃ */
 const scale=.72;/* px/℃ */
 const tx=t=>x0+t*scale;
 /* 自定义坐标轴：横轴贯穿负温区，纵轴在 t=0 处 */
 s+=icLine(100,y0,640,y0,IC_GRAY,1.6)+icHead(640,y0,0,IC_GRAY,6);
 s+=icLine(x0,y0+6,x0,y0-gh,IC_GRAY,1.6)+icHead(x0,y0-gh,-Math.PI/2,IC_GRAY,6);
 s+=icT(638,y0+18,'t / ℃','tm','end')+icT(x0+14,y0-gh+4,'p','tm','start');
 /* 直线 AB（乙）：从 (-273.15,0) 向高温区延伸 */
 const xaz=tx(-273.15);
 const xend=tx(95),yend=y0-(xend-xaz)*.62;
 s+=icLine(xaz,y0,xend,yend,IC_RED,3.2,false,1,'把 p-t 直线（图2.3-2乙中的 AB）向左下方延长，与横轴相交。');
 s+=icCircle(tx(20),y0-(tx(20)-xaz)*.62,4.5,IC_BLUE,'var(--surface)','实验数据点（摄氏温度）。');
 s+=icCircle(tx(60),y0-(tx(60)-xaz)*.62,4.5,IC_BLUE,'var(--surface)');
 /* 交点标注 */
 s+=icCircle(xaz,y0,5.5,IC_GREEN,'var(--surface)','交点：压强外推到零的温度。压强不太大、温度不太低时可以证明，这个温度就是热力学温度的 0 K，即绝对零度。');
 s+=icT(xaz+8,y0+24,'-273.15 ℃','th','start');
 s+=icT(xaz+8,y0+44,'= 0 K 绝对零度','ts','start');
 /* 平移原点示意 */
 s+=icArrow(x0-16,y0-150,xaz+34,y0-150,IC_GREEN,2.6,'把坐标原点平移到交点，建立新坐标系（图2.3-2丙）：压强与热力学温度 T 成正比例。');
 s+=icT((x0+xaz)/2,y0-172,'原点平移到交点','ts');
 /* t=0 刻度 */
 s+=icLine(x0,y0,x0,y0+8,IC_GRAY,1.4)+icT(x0+4,y0+22,'0 ℃','tiny','start');
 s+=`<rect x="80" y="434" width="520" height="68" rx="14" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2.2"/>`;
 s+=icT(340,456,'新坐标系里温度就是热力学温度 T，单位开尔文（K）','tm');
 s+=icT(340,482,'T = t + 273.15；0 K 是绝对零度，p-T 图象成正比例','th');
 return s;
}
/* 第7步：查理定律 */
function icCharlesSvg(){
 let s='';
 s+=icT(340,43,'查理定律：体积不变时，p 与热力学温度 T 成正比','th');
 s+=`<rect x="140" y="88" width="400" height="122" rx="16" fill="var(--surface1)" stroke="${IC_PUR}" stroke-width="2.6" data-tip="${esc('法国科学家查理分析实验事实后发现：各种气体的压强与温度都有线性关系。')}"/>`;
 s+=icT(340,118,'p = C T　　即　　p/T = C（常量）','th');
 s+=icT(340,152,'或写作　p₁/T₁ = p₂/T₂','th');
 s+=icT(340,186,'查理分析实验事实后发现','ts');
 /* p-T 图象 */
 const x0=150,y0=400,gw=180,gh=130;
 s+=icAxes(x0,y0,gw,gh,'T','p');
 s+=icLine(x0,y0,x0+gw*.85,y0-gh*.85,IC_PUR,3,false,1,'p-T 图象中的等容线：通过坐标原点的一条直线。');
 s+=icT(x0+gw/2,y0+24,'等容线过原点','ts');
 /* 条件卡 */
 s+=`<rect x="400" y="300" width="210" height="120" rx="14" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2.2"/>`;
 s+=icT(505,326,'底线条件','th');
 s+=icT(505,354,'一定质量 + 体积不变','tm');
 s+=icT(505,380,'T 用热力学温度','tm');
 s+=icT(505,404,'p₁T₂ = p₂T₁ 别记错位置','ts');
 s+=`<rect x="96" y="456" width="488" height="46" rx="14" fill="var(--surface1)" stroke="${IC_ORANGE}" stroke-width="2"/>`;
 s+=icT(340,472,'别记混：压强不变 V∝T 是盖-吕萨克定律','tm')+icT(340,492,'体积不变 p∝T 是查理定律','tm');
 return s;
}
/* 第8步：教材例题 */
function icExampleSvg(){
 let s='';
 s+=icT(340,43,'教材例题：先等温膨胀，再等容升温，求最后的压强','th');
 /* 三状态卡 */
 const rows=[
  [120,170,'状态 1','p₁ = 2×10⁵ Pa','V₁ = 1 m³，T₁ = 200 K',IC_BLUE],
  [340,170,'状态 2','等温过程后','V = 2 m³，T = 200 K',IC_ORANGE],
  [560,170,'状态 3','再等容升温','T₂ = 300 K，p₂ = ?',IC_RED]
 ];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-90}" y="${y-66}" width="180" height="132" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+icT(x,y-38,a,'th')+icT(x,y-8,b,'tm')+icT(x,y+18,c,'ts')});
 s+=icArrow(216,170,246,170,IC_GRAY,3)+icArrow(436,170,466,170,IC_GRAY,3);
 s+=icT(231,148,'等温','tiny')+icT(451,148,'等容','tiny');
 /* 解法 */
 s+=`<rect x="88" y="268" width="504" height="168" rx="15" fill="var(--surface1)" stroke="${IC_BLUE}" stroke-width="2"/>`;
 s+=icT(340,294,'分步用两条定律（气体质量不变）','th');
 s+=icT(340,326,'等温：T₁=T，玻意耳定律 p₁V₁ = pV → p = 1×10⁵ Pa','tm');
 s+=icT(340,354,'等容：V=V₂，查理定律 p/T = p₂/T₂','tm');
 s+=icT(340,384,'联立：p₁V₁/T₁ = p₂V₂/T₂','tm');
 s+=icT(340,412,'p₂ = 2×10⁵×1×300 / (2×200) Pa = 1.5×10⁵ Pa','th','middle','教材例题答案：等温和等容变化后气体的压强为 1.5×10⁵ Pa。');
 s+=`<rect x="150" y="454" width="380" height="48" rx="13" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2"/>`;
 s+=icT(340,474,'注意：题给温度本来就是热力学温度（K）','tm')+icT(340,494,'不用再换算——若给的是摄氏温度，必须先加 273.15','ts');
 return s;
}
/* 第9步：钢瓶漏气判断 */
function icCylinderLeakSvg(){
 let s='';
 s+=icT(340,43,'练习第 1 题：钢瓶压强降了，是不是漏气？','th');
 /* 钢瓶 */
 s+=`<rect x="86" y="120" width="90" height="200" rx="26" fill="var(--surface1)" stroke="${IC_GRAY}" stroke-width="2.4" data-tip="${esc('钢瓶：体积不变，内装氧气。')}"/>`;
 s+=`<rect x="110" y="100" width="42" height="24" rx="8" fill="${IC_GRAY}" opacity=".6"/>`;
 s+=icT(131,220,'氧气','tm')+icT(131,344,'钢瓶体积不变','ts');
 /* 两个状态 */
 s+=`<rect x="216" y="110" width="180" height="110" rx="14" fill="var(--surface1)" stroke="${IC_BLUE}" stroke-width="2"/>`;
 s+=icT(306,136,'室内（状态 1）','th');
 s+=icT(306,164,'t₁ = 17 ℃ → T₁ = 290 K','tm');
 s+=icT(306,192,'p₁ = 9.31×10⁶ Pa','tm');
 s+=`<rect x="216" y="250" width="180" height="110" rx="14" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2"/>`;
 s+=icT(306,276,'工地（状态 2）','th');
 s+=icT(306,304,'t₂ = -13 ℃ → T₂ = 260 K','tm');
 s+=icT(306,332,'p₂实测 = 8.15×10⁶ Pa','tm');
 /* 判断 */
 s+=`<rect x="428" y="110" width="216" height="250" rx="15" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2.2"/>`;
 s+=icT(536,138,'假设不漏气','th');
 s+=icT(536,166,'体积不变，用查理定律','ts');
 s+=icT(536,196,'p₂ = p₁T₂/T₁','tm');
 s+=icT(536,224,'= 9.31×10⁶×260/290','tm');
 s+=icT(536,252,'≈ 8.35×10⁶ Pa','th');
 s+=icT(536,288,'8.35 > 8.15','tm');
 s+=icT(536,318,'实测更小 → 漏气','th','middle','习题答案：不漏气应为约 8.35×10⁶ Pa，实测 8.15×10⁶ Pa 更小，所以钢瓶漏气。');
 s+=`<rect x="96" y="428" width="488" height="74" rx="14" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2.2"/>`;
 s+=icT(340,448,'关键一步：17 ℃ 和 -13 ℃ 先换成 290 K 和 260 K','th');
 s+=icT(340,472,'直接用摄氏温度代入比例，整题全错','tm');
 s+=icT(340,492,'（教材习题答案换算用 T = t + 273 K，本页沿用教材取值）','tiny');
 return s;
}
/* 第10步：微观解释——等压 */
function icMicroIsobaricSvg(){
 let s='';
 s+=icT(340,43,'盖-吕萨克定律的微观解释：升温更凶猛，膨胀来稀释','th');
 /* 低温小体积 */
 s+=`<rect x="70" y="100" width="200" height="150" rx="14" fill="#e0f2fe" stroke="${IC_BLUE}" stroke-width="2" data-tip="${esc('温度较低：分子平均动能较小，数密度较大。')}"/>`;
 s+=icParticles(84,116,172,110,8,IC_BLUE,1);
 s+=icT(170,266,'温度较低：箭头短','tm')+icT(170,288,'体积较小：分子较挤','ts');
 /* 高温大体积 */
 s+=`<rect x="400" y="84" width="240" height="182" rx="14" fill="#e0f2fe" stroke="${IC_RED}" stroke-width="2" data-tip="${esc('温度升高、体积同时增大：分子更凶猛，但空间更大、数密度减小。')}"/>`;
 s+=icParticles(414,100,212,140,8,IC_RED,1.45);
 s+=icT(520,282,'温度较高：箭头长（平均动能大）','tm')+icT(520,304,'体积增大：数密度减小','ts');
 s+=icArrow(282,178,388,178,IC_ORANGE,3.5,'等压升温：体积必须同时增大。')+icT(335,158,'等压升温','ts');
 s+=`<rect x="86" y="336" width="508" height="128" rx="15" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2"/>`;
 s+=icT(340,360,'温度升高 → 分子平均动能增大，撞壁更剧烈','tm');
 s+=icT(340,388,'只有体积同时增大 → 数密度减小、撞壁变稀','tm');
 s+=icT(340,416,'两者相抵 → 压强保持不变（教材“拓展学习”原文逻辑）','th');
 s+=icT(340,448,'与分子运动速率分布呼应：温度升高，高速分子比例增大','ts');
 return s;
}
/* 第11步：微观解释——等容 */
function icMicroIsochoricSvg(){
 let s='';
 s+=icT(340,43,'查理定律的微观解释：数密度不变，撞壁变猛压强就涨','th');
 /* 低温 */
 s+=`<rect x="80" y="100" width="180" height="160" rx="14" fill="#e0f2fe" stroke="${IC_BLUE}" stroke-width="2" data-tip="${esc('体积不变、温度较低。')}"/>`;
 s+=icParticles(94,116,152,124,8,IC_BLUE,1);
 s+=icT(170,278,'温度低：撞壁温和','tm')+icT(170,300,'压强较小','ts');
 /* 高温同体积 */
 s+=`<rect x="420" y="100" width="180" height="160" rx="14" fill="#e0f2fe" stroke="${IC_RED}" stroke-width="2" data-tip="${esc('体积不变、温度升高：数密度不变，但每个分子撞壁更剧烈。')}"/>`;
 s+=icParticles(434,116,152,124,8,IC_RED,1.45);
 /* 撞壁闪点 */
 for(let i=0;i<6;i++)s+=`<circle cx="600" cy="${118+i*24}" r="3.4" fill="${IC_ORANGE}" data-tip="${esc('闪点示意分子撞击器壁：温度升高，撞击更剧烈，压强增大。')}"/>`;
 s+=icT(510,278,'温度高：撞壁更剧烈','tm')+icT(510,300,'压强增大','ts');
 s+=icArrow(272,178,408,178,IC_ORANGE,3.5,'等容升温：体积被锁住。')+icT(340,158,'等容升温','ts');
 s+=`<rect x="86" y="330" width="508" height="100" rx="15" fill="var(--surface1)" stroke="${IC_PUR}" stroke-width="2"/>`;
 s+=icT(340,354,'体积不变 → 分子数密度保持不变','tm');
 s+=icT(340,382,'温度升高 → 分子平均动能增大','tm');
 s+=icT(340,410,'撞壁更剧烈 → 压强增大（教材“拓展学习”）','th');
 /* 适用范围 */
 s+=`<rect x="96" y="446" width="488" height="56" rx="14" fill="var(--surface1)" stroke="${IC_ORANGE}" stroke-width="2"/>`;
 s+=icT(340,464,'适用边界（教材旁批原意）：大气压的几倍仍可算“压强不太大”','tm');
 s+=icT(340,488,'零下几十摄氏度仍可算“温度不太低”；超出范围偏差明显','ts');
 return s;
}
/* 第12步：理想气体模型 */
function icIdealGasSvg(){
 let s='';
 s+=icT(340,43,'理想气体：一种在任何温度、任何压强下都遵从实验定律的设想气体','th');
 /* 左：偏差实例 */
 s+=`<rect x="60" y="86" width="270" height="180" rx="15" fill="var(--surface1)" stroke="${IC_RED}" stroke-width="2.2"/>`;
 s+=icT(195,112,'定律的偏差（教材实例）','th');
 s+=icT(195,142,'0 ℃、1 m³、压强=大气压的氦气','tm');
 s+=icT(195,168,'等温加压到大气压的 500 倍','tm');
 s+=icT(195,200,'按定律：体积 = 1/500 m³','tm');
 s+=icT(195,228,'实测：体积 = 1.36/500 m³','th','middle','教材原文数据：压强很大、温度很低时，由实验定律计算的结果与实际测量结果有很大差别。');
 s+=icT(195,252,'压强很大、温度很低时偏差明显','ts');
 /* 右：理想气体三特征 */
 s+=`<rect x="352" y="86" width="278" height="180" rx="15" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2.2"/>`;
 s+=icT(491,112,'理想气体的三条假设','th');
 s+=icT(491,142,'分子大小 忽略不计','tm');
 s+=icT(491,168,'分子间相互作用力 忽略不计','tm');
 s+=icT(491,194,'分子与器壁碰撞的动能损失 不计','tm');
 s+=icT(491,228,'任何温度、任何压强下','ts');
 s+=icT(491,250,'都遵从气体实验定律','th');
 s+=icArrow(334,176,348,176,IC_GRAY,3);
 /* 底部 */
 s+=`<rect x="86" y="306" width="508" height="100" rx="15" fill="var(--surface1)" stroke="${IC_BLUE}" stroke-width="2"/>`;
 s+=icT(340,330,'真实气体分子有大小、有相互作用力——这是偏差的来源','tm');
 s+=icT(340,358,'但温度不低于零下几十摄氏度、压强不超过大气压的几倍时','tm');
 s+=icT(340,384,'把实际气体当成理想气体处理，误差很小（教材原文）','th');
 /* 理想模型方法 */
 s+=`<rect x="96" y="440" width="488" height="62" rx="14" fill="var(--surface1)" stroke="${IC_PUR}" stroke-width="2"/>`;
 s+=icT(340,462,'这是一种理想模型：抓住主要特征、忽略次要因素','tm');
 s+=icT(340,486,'和质点、点电荷一样，理想气体在现实中并不存在','ts');
 return s;
}
/* 第13步：理想气体状态方程 */
function icStateEquationSvg(){
 let s='';
 s+=icT(340,43,'理想气体状态方程：pV/T = C，三条实验定律都是它的特例','th');
 /* 中央方程 */
 s+=`<rect x="190" y="88" width="300" height="110" rx="16" fill="var(--surface1)" stroke="${IC_BLUE}" stroke-width="2.6" data-tip="${esc('一定质量的某种理想气体，从某一状态变化到另一状态时，压强 p 跟体积 V 的乘积与热力学温度 T 之比保持不变。')}"/>`;
 s+=icT(340,124,'pV / T = C','th');
 s+=icT(340,156,'或 p₁V₁/T₁ = p₂V₂/T₂','tm');
 s+=icT(340,182,'C 与 p、V、T 无关，与气体质量、种类有关','ts');
 /* 三个特例卡 */
 const cards=[
  [120,360,'T 不变','pV = C','玻意耳定律',IC_CYAN],
  [340,360,'p 不变','V/T = C','盖-吕萨克定律',IC_BLUE],
  [560,360,'V 不变','p/T = C','查理定律',IC_PUR]
 ];
 cards.forEach(([x,y,a,b,c,col])=>{
  s+=`<rect x="${x-100}" y="${y-58}" width="200" height="116" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+icT(x,y-30,a,'th')+icT(x,y,b,'tm')+icT(x,y+30,c,'ts');
 });
 s+=icArrow(300,200,160,296,IC_GRAY,2.6)+icArrow(340,200,340,296,IC_GRAY,2.6)+icArrow(380,200,520,296,IC_GRAY,2.6);
 s+=`<rect x="96" y="452" width="488" height="50" rx="14" fill="var(--surface1)" stroke="${IC_GREEN}" stroke-width="2"/>`;
 s+=icT(340,472,'按住一个参量，状态方程就退化成相应的实验定律','tm')+icT(340,494,'例题的联立式 p₁V₁/T₁ = p₂V₂/T₂ 正是这个方程本身','th');
 return s;
}

/* 第14步：总结 */
function icSummarySvg(){
 let s='';
 s+=icT(340,43,'本节主线：两条正比定律，一根底线——热力学温度','th');
 const cards=[
  [165,148,'等压变化','盖-吕萨克定律：V = CT',IC_BLUE,'V₁/T₁ = V₂/T₂；V-T 图过原点'],
  [515,148,'等容变化','查理定律：p = CT',IC_PUR,'p₁/T₁ = p₂/T₂；p-T 图过原点'],
  [165,316,'底线：热力学温度','T = t + 273.15 K',IC_RED,'摄氏温度直接代入必错'],
  [515,316,'微观解释','升温 → 平均动能增大',IC_GREEN,'等压靠膨胀稀释；等容压强涨']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+icT(x,y-38,a,'th')+icT(x,y-8,b,'tm')+icT(x,y+28,c,'ts')});
 s+=`<rect x="86" y="424" width="508" height="78" rx="14" fill="var(--surface1)" stroke="${IC_ORANGE}" stroke-width="2"/>`;
 s+=icT(340,444,'提醒：两条定律的 C 与玻意耳定律的 C 是三个不同的常量','tm');
 s+=icT(340,468,'C 随气体质量、种类和所固定的参量而变，不是普适常量','tm');
 s+=icT(340,490,'三条实验定律都是理想气体状态方程 pV/T = C 的特例','ts');
 return s;
}

chapter('1 · 等压变化');
step(12,'烧瓶通过橡胶塞连接一根玻璃管，管中注入一段水柱。用手捂住烧瓶，会观察到水柱缓慢向外移动——这是教材本节的“问题”栏目。想一想：水柱外移，说明瓶内气体的体积增大了；手捂着，温度升高了；而水柱一侧连瓶内气体、另一侧通外界，气体的压强始终保持等于外界大气压。实验表明：在保持气体压强不变的情况下，一定质量气体的体积随温度的升高而增大。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'intro1',icSvg(icIntroSvg(),'引入实验取自教材本节“问题”栏目。',{tag:'intro'}),.07,.56);
 icPut(S,u,'intro1c',icCard(340,536,600,42,['压强不变 + 温度升高 → 体积增大','这三个参量的定量关系就是本节要研究的问题'],'质量一定仍是前提。',{stroke:IC_GREEN,bold:true}),.7,.95);
});
step(12,'先研究第一种情况：一定质量的某种气体，在压强不变时，体积随温度变化的过程，叫作气体的等压变化。怎样让压强保持不变？用一只活塞可以自由移动的气缸：气体压强始终与外界平衡——等于外界大气压加活塞产生的附加压强，加热时气体膨胀、把活塞向上推，压强却不会变大。这个“活塞可动”的装置，就是研究等压变化的天然容器。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'defp2',icSvg(icIsobaricDefSvg(),'活塞可动时气体压强等于外界压强，是等压条件的实现方式。',{tag:'isobaric-def'}),.07,.57);
 icPut(S,u,'defp2c',icCard(340,536,600,42,['等压变化：压强不变时 V 随 T 变化的过程','活塞可自由移动 → 压强与外界平衡、保持不变'],'装置为教学示意，活塞很轻、摩擦忽略。',{stroke:IC_CYAN,bold:true}),.7,.95);
});
step(12,'用实验研究压强不变时体积 V 与热力学温度 T 的关系，把数据描进图象：在 V-T 图象中，等压线是一条过原点的直线（教材图 2.3-1）。请注意横轴——这里的 T 是热力学温度，单位是开尔文，不是摄氏温度。直线过原点意味着 V 与 T 成正比：热力学温度变为几倍，体积就变为几倍。这是本节的底线，后面会看到摄氏温度没有这个性质。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'vt3',icSvg(icVTGraphSvg(),'V-T 图象过原点按教材图 2.3-1 及正文；数据点为示意。',{tag:'vt-graph'}),.07,.57);
 icPut(S,u,'vt3c',icCard(340,536,600,42,['V-T 图象：等压线是过原点的一条直线','横轴 T 是热力学温度，单位 K——底线'],'用摄氏温度不成正比。',{stroke:IC_RED,bold:true}),.7,.95);
});
step(12,'法国科学家盖-吕萨克首先通过实验发现了这一线性关系。这个规律可以表述为：一定质量的某种气体，在压强不变的情况下，其体积 V 与热力学温度 T 成正比，即 V=CT，其中 C 是常量；或者写成 V₁/T₁=V₂/T₂，V₁、T₁ 和 V₂、T₂ 分别表示气体在不同状态下的体积和热力学温度。这个规律叫作盖-吕萨克定律。记住它的三个前提：一定质量、压强不变、温度用热力学温度。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'gay4',icSvg(icGayLussacSvg(),'定律表述按教材原文。',{tag:'gay-lussac'}),.07,.57);
 icPut(S,u,'gay4c',icCard(340,536,600,42,['盖-吕萨克定律：V = CT，V₁/T₁ = V₂/T₂','条件：一定质量、压强不变、T 用热力学温度'],'定律名字别与查理定律记混。',{stroke:IC_BLUE,bold:true}),.7,.95);
});

chapter('2 · 等容变化');
step(12,'第二种情况：一定质量的某种气体，在体积不变时，压强随温度变化的过程，叫作气体的等容变化。把活塞锁定，体积就动不了了。加热升温，测量压强，把数据按摄氏温度 t 描进 p-t 图象（教材图 2.3-2 甲）——得到的是一条直线，但它不经过原点：p 与摄氏温度 t 只是一次函数关系，不是简单的正比例关系。想想为什么：0 ℃ 时气体明明还有压强，摄氏零度并不代表“没有温度”。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'pt5',icSvg(icIsochoricPtSvg(),'p-t 一次函数关系按教材图 2.3-2 甲及正文。',{tag:'pt-linear'}),.07,.57);
 icPut(S,u,'pt5c',icCard(340,536,600,42,['等容变化：体积不变时 p 随 T 变化的过程','p-t 图象是一次函数，不过原点'],'摄氏零度不是温度的零点。',{stroke:IC_ORANGE,bold:true}),.7,.95);
});
step(12,'不过原点怎么办？教材的做法很巧妙：把这条直线向低温方向延长，与横轴相交（图 2.3-2 乙），把交点作为新的坐标原点，建立新的坐标系（图 2.3-2 丙）——这时压强与温度的关系就是正比例关系了。可以证明，在气体压强不太大、温度不太低时，这个交点代表的温度就是热力学温度的 0 K，也称绝对零度，换算过来是 -273.15 ℃。新坐标系里的温度，正是热力学温度 T：T = t + 273.15。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'az6',icSvg(icAbsoluteZeroSvg(),'延长线交点即绝对零度的论证按教材图 2.3-2 乙、丙及正文。',{tag:'absolute-zero'}),.07,.57);
 icPut(S,u,'az6c',icCard(340,536,600,42,['p-t 直线延长交横轴于 -273.15 ℃ = 0 K（绝对零度）','平移原点后 p 与热力学温度 T 成正比'],'这是温标的物理根源。',{stroke:IC_GREEN,bold:true}),.7,.95);
});
step(12,'法国科学家查理分析了实验事实后发现：当一定质量的气体体积一定时，各种气体的压强与温度之间都有线性关系。换成热力学温度后，规律干净利落：一定质量的某种气体，在体积不变的情况下，压强 p 与热力学温度 T 成正比，写成等式就是 p=CT，C 是常量；或者 p₁/T₁=p₂/T₂。这个规律叫作查理定律。在 p-T 图象中，等容线是一条通过坐标原点的直线。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'charles7',icSvg(icCharlesSvg(),'定律表述按教材原文。',{tag:'charles-law'}),.07,.57);
 icPut(S,u,'charles7c',icCard(340,536,600,42,['查理定律：p = CT，p₁/T₁ = p₂/T₂','条件：一定质量、体积不变、T 用热力学温度'],'与盖-吕萨克定律对照记忆。',{stroke:IC_PUR,bold:true}),.7,.95);
});

chapter('3 · 例题与应用');
step(12,'看教材例题：某种气体压强 2×10⁵ Pa、体积 1 m³、温度 200 K，先经过等温过程体积变为 2 m³，再经过等容过程温度变为 300 K，求此时的压强。气体质量不变，可以分步用定律：等温过程用玻意耳定律 p₁V₁=pV，等容过程用查理定律 p/T=p₂/T₂；联立消去中间状态，得到 p₁V₁/T₁=p₂V₂/T₂，代入数字：p₂=2×10⁵×1×300/(2×200) Pa=1.5×10⁵ Pa。注意题目给的温度本来就是热力学温度，不用换算。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'ex8',icSvg(icExampleSvg(),'数值与答案（1.5×10⁵ Pa）按教材例题核对。',{tag:'example'}),.07,.57);
 icPut(S,u,'ex8c',icCard(340,536,600,42,['等温用玻意耳定律、等容用查理定律，联立求解','p₂ = 1.5×10⁵ Pa'],'题给温度已是 K，不用换算。',{stroke:IC_BLUE,bold:true}),.7,.95);
});
step(12,'再用查理定律解决一个真实问题（练习第 1 题）：氧气钢瓶在 17 ℃ 的室内压强 9.31×10⁶ Pa，搬到 -13 ℃ 的工地后压强变成 8.15×10⁶ Pa，钢瓶是不是漏气？假设不漏气，体积不变，用查理定律：先把摄氏温度换成热力学温度，T₁=290 K、T₂=260 K，则 p₂=p₁T₂/T₁=9.31×10⁶×260/290 Pa≈8.35×10⁶ Pa。可是实测只有 8.15×10⁶ Pa，比“不漏气应有的值”小，所以钢瓶确实漏气了。这道题的全部关键，就在先把 17 ℃ 和 -13 ℃ 换成 290 K 和 260 K。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'leak9',icSvg(icCylinderLeakSvg(),'数值与结论（漏气，不漏气应为约 8.35×10⁶ Pa）按练习第 1 题习题答案核对。',{tag:'cylinder-leak'}),.07,.57);
 icPut(S,u,'leak9c',icCard(340,536,600,42,['假设不漏气 → 查理定律算出应有压强','8.35×10⁶ Pa > 实测 8.15×10⁶ Pa → 漏气'],'热力学温度换算是关键。',{stroke:IC_GREEN,bold:true}),.7,.95);
});

chapter('4 · 微观解释与边界');
step(12,'为什么压强不变时体积必须随温度增大？用分子动理论定性解释（教材“拓展学习”）：一定质量的理想气体温度升高时，分子的平均动能增大，每个分子撞壁更剧烈，压强本要增大；只有气体的体积同时增大，使分子的数密度减小、撞壁变稀，才能保持压强不变。这就是盖-吕萨克定律的微观解释——升温更凶猛，膨胀来稀释，两者正好相抵。这也和分子运动速率分布的规律呼应：温度越高，高速运动的分子比例越大。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'microp10',icSvg(icMicroIsobaricSvg(),'微观解释引自本节“拓展学习”栏目；分子和撞壁为示意。',{tag:'micro-isobaric'}),.07,.57);
 icPut(S,u,'microp10c',icCard(340,536,600,42,['温度升 → 平均动能增大；体积胀 → 数密度减小','两者相抵，压强不变'],'盖-吕萨克定律的微观解释。',{stroke:IC_GREEN,bold:true}),.7,.95);
});
step(12,'等容变化的微观解释更直接：体积保持不变时，分子的数密度保持不变；温度升高时，分子的平均动能增大，撞壁更剧烈，气体的压强就增大——这就是查理定律的微观解释。最后记住适用边界：三条实验定律都是在压强不太大、温度不太低的条件下总结的；教材旁批说，在我们的计算中，相当于大气压几倍的压强都可以算作“压强不太大”，零下几十摄氏度的温度也可以算作“温度不太低”；超出这个范围，计算结果与实际测量会有明显差别。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'microv11',icSvg(icMicroIsochoricSvg(),'微观解释引自本节“拓展学习”；适用边界按教材旁批原文。',{tag:'micro-isochoric'}),.07,.57);
 icPut(S,u,'microv11c',icCard(340,536,600,42,['体积不变 → 数密度不变；升温 → 撞壁更猛 → 压强增大','边界：压强不太大、温度不太低'],'查理定律的微观解释。',{stroke:IC_PUR,bold:true}),.7,.95);
});
chapter('5 · 理想气体');
step(12,'三条实验定律都是在压强不太大、温度不太低的条件下总结出来的，压强很大、温度很低时偏差明显。教材举了氦气的例子：0 ℃、体积 1 m³、压强与大气压相等的氦气，温度不变时把压强增大到大气压的 500 倍，按等温变化规律体积应缩至 1/500 m³，实验结果却是 1.36/500 m³。偏差从何而来？实际气体的分子有大小、分子之间有相互作用力。为了研究方便，物理学设想有一种气体：分子大小和相互作用力可以忽略不计，分子与器壁碰撞的动能损失也不计——这样的气体在任何温度、任何压强下都遵从气体实验定律，叫作理想气体。在温度不低于零下几十摄氏度、压强不超过大气压的几倍时，把实际气体当成理想气体来处理，误差很小。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'ideal12',icSvg(icIdealGasSvg(),'理想气体模型定义与氦气偏差实例按教材原文。',{tag:'ideal-gas'}),.07,.57);
 icPut(S,u,'ideal12c',icCard(340,536,600,42,['理想气体：分子大小、相互作用力、碰撞动能损失均不计','任何温度压强下遵从实验定律；实际气体可近似处理'],'一种理想模型。',{stroke:IC_GREEN,bold:true}),.7,.95);
});
step(12,'把三条实验定律合起来，能得到更一般的规律：一定质量的某种理想气体，从某一状态变化到另一状态时，尽管压强、体积、温度都可能改变，但是压强 p 跟体积 V 的乘积与热力学温度 T 之比保持不变，即 pV/T=C，式中 C 是与 p、V、T 无关的常量，它与气体的质量、种类有关。这就是理想气体的状态方程。其实第 8 步例题联立出的 p₁V₁/T₁=p₂V₂/T₂ 就是它；而三条实验定律都是它的特例——温度不变时是玻意耳定律，压强不变时是盖-吕萨克定律，体积不变时是查理定律。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'stateeq13',icSvg(icStateEquationSvg(),'状态方程表述按教材原文；与三定律的特例关系为直接推论。',{tag:'state-equation'}),.07,.57);
 icPut(S,u,'stateeq13c',icCard(340,536,600,42,['pV/T = C（一定质量的理想气体）','三条实验定律都是它按住一个参量后的特例'],'C 与气体质量、种类有关。',{stroke:IC_BLUE,bold:true}),.7,.95);
});
step(12,'本节收束：压强不变时，盖-吕萨克定律 V=CT、V₁/T₁=V₂/T₂，V-T 图象是过原点的直线；体积不变时，查理定律 p=CT、p₁/T₁=p₂/T₂，p-T 图象过原点，而 p-t 摄氏图象只是一次函数——平移原点到 -273.15 ℃ 才成正比例，那个原点就是绝对零度。贯穿全节的底线是热力学温度：用摄氏温度直接列比例必错。还要提醒：两条定律里的 C 和上一节玻意耳定律的 C 是三个不同的常量，含义不同。三条实验定律都是理想气体状态方程 pV/T=C 的特例——压强、体积、温度还可能三个一起变。',(S,u)=>{
 icWipe(S,u);
 icPut(S,u,'sum12',icSvg(icSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 icPut(S,u,'sum12c',icCard(340,540,600,42,['V/T=C（等压）与 p/T=C（等容）','T 一律用热力学温度：T = t + 273.15 K'],'收束全节。',{stroke:IC_BLUE,bold:true}),.7,.95);
});
