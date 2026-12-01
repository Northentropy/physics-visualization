/* 气体的等温变化 · 分步导览。教材边界：定律本身只按“一定质量、温度不变”处理；“压强不太大、温度不太低”的定量适用范围属第3节理想气体部分，只在结尾提一句。 */
const IT_RED='#dc2626',IT_ORANGE='#f97316',IT_GREEN='#059669',IT_CYAN='#0891b2',IT_BLUE='#2563eb',IT_PUR='#7c3aed',IT_GRAY='#64748b';
registerType('itSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('itCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function itT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function itLine(x1,y1,x2,y2,color=IT_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function itHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function itArrow(x1,y1,x2,y2,color=IT_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+itHead(x2,y2,Math.atan2(dy,dx),color,7)}
function itCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function itPolyline(pts,color,width=3,dash=false,tip=''){return`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function itRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function itWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function itPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function itSvg(html,tip='',extra={}){return{type:'itSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function itCard(x,y,w,h,rows,tip='',extra={}){return{type:'itCard',x,y,w,h,rows,tip,...extra}}
function itParticles(x0,y0,w,h,n,color,fast=1){
 let s='';
 for(let i=0;i<n;i++){
  const x=x0+12+itRand(i+x0)*Math.max(1,w-24),y=y0+12+itRand(i+40+y0)*Math.max(1,h-24),a=itRand(i+80)*Math.PI*2,l=(9+itRand(i+120)*10)*fast;
  s+=itArrow(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,color,1.4)+itCircle(x,y,3.6,color,'','圆点表示分子，箭头表示无规则热运动；数量、位置和速率只作示意。',.82);
 }
 return s;
}
/* 注射器：水平放置，x从110到470为针筒，活塞左端是封闭空气柱 */
function itSyringe(x0,y0,len,gasFrac,opts={}){
 /* len: 针筒像素长；gasFrac: 气体柱占针筒比例 */
 const H=64,gasW=len*gasFrac;
 let s='';
 s+=`<rect x="${x0}" y="${y0}" width="${len}" height="${H}" rx="10" fill="#e0f2fe" stroke="${IT_CYAN}" stroke-width="2.2" data-tip="${esc('注射器筒；刻度尺读出空气柱长度 l，体积 V=l·S。')}"/>`;
 for(let i=1;i<10;i++){const x=x0+len*i/10;s+=itLine(x,y0,x,y0+(i%5?10:16),IT_GRAY,1.2)}
 s+=`<rect x="${x0}" y="${y0+6}" width="${gasW}" height="${H-12}" fill="${IT_BLUE}" opacity=".13" data-tip="${esc('被封闭的空气柱：本实验的研究对象，质量一定。')}"/>`;
 const n=Math.max(4,Math.round(11*gasFrac+3));
 s+=itParticles(x0+4,y0+10,Math.max(20,gasW-8),H-20,n,IT_BLUE,1);
 /* 活塞 */
 const px=x0+gasW;
 s+=`<rect x="${px}" y="${y0+2}" width="16" height="${H-4}" rx="4" fill="${IT_ORANGE}" opacity=".9" stroke="var(--surface)" stroke-width="1" data-tip="${esc('柱塞：缓慢下压或上拉，改变空气柱体积。')}"/>`;
 s+=`<rect x="${px+16}" y="${y0+H/2-7}" width="${Math.max(18,x0+len-gasW-16)}" height="14" rx="6" fill="${IT_ORANGE}" opacity=".55"/>`;
 /* 橡胶套 */
 s+=`<rect x="${x0-14}" y="${y0+H/2-11}" width="15" height="22" rx="5" fill="${IT_PUR}" opacity=".8" data-tip="${esc('橡胶套：和柱塞一起把空气柱封闭，保证气体质量不变。')}"/>`;
 if(opts.labels!==false){
  s+=itT(x0+gasW/2,y0+H+20,'封闭空气柱（研究对象）','tm');
  s+=itArrow(x0+8,y0+H+36,px-6,y0+H+36,IT_GREEN,2.5,'空气柱长度 l；体积 V = l·S，S 是针筒横截面积。');
  s+=itT((x0+px)/2,y0+H+52,'长度 l，体积 V = l·S','ts');
 }
 return s;
}
/* 双曲线采样：p=C/V */
function itHyperbola(x0,y0,gw,gh,C,vstart,vmax,pmax){
 /* 横轴为真实 V=0 原点：x=x0+gw·v/vmax；曲线从小的正体积 vstart 画起，与纵轴留真实间隔 */
 const pts=[];
 for(let i=0;i<=140;i++){
  const v=vstart+(vmax-vstart)*i/140,p=C/v;
  const x=x0+gw*v/vmax,y=y0-gh*p/pmax;
  if(y<y0-gh)continue;
  pts.push([x,y]);
 }
 return pts;
}
function itAxes(x0,y0,gw,gh,xlab,ylab){
 let s=itLine(x0,y0,x0+gw,y0,IT_GRAY,1.6)+itHead(x0+gw,y0,0,IT_GRAY,6)+itLine(x0,y0,x0,y0-gh,IT_GRAY,1.6)+itHead(x0,y0-gh,-Math.PI/2,IT_GRAY,6);
 s+=itT(x0+gw-2,y0+18,xlab,'tm','end')+itT(x0-12,y0-gh+4,ylab,'tm','end');
 s+=itT(x0-4,y0+2,'O','tiny','end');
 return s;
}

function itIntroSvg(){
 let s='';
 s+=itT(340,43,'气球升空：压强、体积、温度同时在变，先从最简单的情况入手','th');
 /* 气球 */
 s+=`<ellipse cx="150" cy="150" rx="52" ry="62" fill="${IT_RED}" opacity=".78" data-tip="${esc('教材开篇：庆典中放飞的气球，随高度增加大气压减小、温度降低、气球膨胀。')}"/>`;
 s+=`<path d="M150 212 L144 226 L156 226 Z" fill="${IT_RED}" opacity=".78"/>`;
 s+=itArrow(222,120,296,100,IT_GRAY,3)+itT(304,96,'大气压减小','tm','start');
 s+=itArrow(222,168,296,170,IT_GRAY,3)+itT(304,166,'温度降低','tm','start');
 s+=itArrow(222,205,296,225,IT_GRAY,3)+itT(304,240,'体积增大','tm','start');
 const rows=[[510,108,'压强 p','在变化',IT_ORANGE],[510,196,'体积 V','在变化',IT_BLUE],[510,284,'温度 T','在变化',IT_RED]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-100}" y="${y-38}" width="200" height="76" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+itT(x,y-12,a,'th')+itT(x,y+16,b,'tm')});
 s+=`<rect x="78" y="330" width="524" height="86" rx="15" fill="var(--surface1)" stroke="${IT_GREEN}" stroke-width="2.2"/>`+itT(340,357,'先研究特殊情况：一定质量的气体，温度不变','th')+itT(340,388,'压强与体积变化时的关系 —— 气体的等温变化','tm');
 s+=itT(340,450,'“一定质量”“温度不变”是本节全部结论的前提','th');
 return s;
}
function itApparatusSvg(){
 let s='';
 s+=itT(340,43,'实验装置：注射器、橡胶套、柱塞和压力表（教材图 2.2-1）','th');
 s+=itSyringe(120,120,340,.55);
 /* 压力表：按教材图 2.2-1，压力表经柱塞推杆内的中空通道与封闭空气柱相连 */
 const px0=120+340*.55;
 s+=`<path d="M${px0+2} 152 L506 152 L506 152 L520 152" fill="none" stroke="${IT_PUR}" stroke-width="5" opacity=".55" data-tip="${esc('连接通道：压力表经柱塞推杆内的中空通道与封闭空气柱相连（对照教材图 2.2-1）。')}"/>`;
 s+=itCircle(552,152,34,'var(--surface1)',IT_ORANGE,'压力表：经柱塞推杆内的通道与空气柱相连，读出空气柱的压强 p。');
 for(let i=0;i<7;i++){const a=-Math.PI*.82+i*Math.PI*.27;s+=itLine(552+Math.cos(a)*24,152+Math.sin(a)*24,552+Math.cos(a)*29,152+Math.sin(a)*29,IT_GRAY,1.3)}
 s+=itLine(552,152,552+Math.cos(-.5)*20,152+Math.sin(-.5)*20,IT_RED,2.2)+itT(552,206,'压力表读数 p','tm');
 /* 标注卡 */
 const rows=[[128,352,'橡胶套 + 柱塞','把一段空气柱封闭',IT_PUR,'保证气体质量不变'],[340,352,'刻度尺','读空气柱长度 l',IT_BLUE,'体积 V = l·S'],[552,352,'压力表','读空气柱压强 p',IT_ORANGE,'经柱塞内通道相连']];
 rows.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-100}" y="${y-52}" width="200" height="104" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+itT(x,y-24,a,'th')+itT(x,y+4,b,'tm')+itT(x,y+30,c,'ts')});
 s+=itT(340,462,'研究对象：注射器内封闭的一定质量空气柱','th');
 return s;
}
function itOperationSvg(){
 let s='';
 s+=itT(340,43,'操作关键：缓慢地压或拉柱塞，让气体温度跟上外界、不明显变化','th');
 s+=itSyringe(120,110,340,.62,{labels:false});
 s+=itArrow(566,142,510,142,IT_ORANGE,4,'压缩时柱塞向封闭端（左）缓慢推进；推得太快气体来不及与外界交换热量，温度会明显变化。');
 s+=itT(566,120,'缓慢向左压','th')+itT(566,168,'不是猛压','ts');
 s+=itSyringe(120,268,340,.34,{labels:false});
 s+=itT(248,240,'压缩后：体积变小，压强变大','tm');
 const rows=[[168,428,'为什么慢？','气体与外界充分热交换','温度不发生明显变化',IT_GREEN],[512,428,'测什么？','长度 l（刻度尺）× S = 体积 V','压强 p（压力表），多测几组',IT_BLUE]];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-148}" y="${y-56}" width="296" height="112" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+itT(x,y-28,a,'th')+itT(x,y+2,b,'tm')+itT(x,y+30,c,'ts')});
 return s;
}
function itPvGuessSvg(){
 let s='';
 s+=itT(340,43,'数据分析第一步：把各组数据描进 p-V 图象','th');
 const x0=110,y0=380,gw=380,gh=270,C=1,vmax=2.2,pmax=2.2;
 s+=itAxes(x0,y0,gw,gh,'V','p');
 s+=itPolyline(itHyperbola(x0,y0,gw,gh,C,.42,vmax,pmax),IT_BLUE,3,false,'温度不变时压强与体积关系的曲线叫作等温线；形状类似双曲线。');
 /* 描点 */
 const data=[[.55,1.8],[.7,1.43],[.9,1.11],[1.15,.87],[1.5,.67],[1.9,.53]];
 data.forEach(([v,p],i)=>{
  const x=x0+gw*v/vmax,y=y0-gh*p/pmax;
  s+=itCircle(x,y,5,IT_RED,'var(--surface)','实验中采集的一组（V，p）数据点；要多测几组，不能只用两组。');
 });
 s+=`<rect x="520" y="150" width="120" height="130" rx="14" fill="var(--surface1)" stroke="${IT_BLUE}" stroke-width="2"/>`+itT(580,178,'曲线形状','tm')+itT(580,206,'类似双曲线','th')+itT(580,240,'先猜想：','ts')+itT(580,262,'p 与 V 成反比','ts');
 s+=`<rect x="130" y="430" width="420" height="54" rx="13" fill="var(--surface1)" stroke="${IT_GREEN}" stroke-width="2"/>`+itT(340,448,'这条曲线叫等温线：描述温度不变时 p 与 V 的关系','tm')+itT(340,472,'“类似双曲线”只是猜想，还需要进一步检验','ts');
 return s;
}
function itPinvSvg(){
 let s='';
 s+=itT(340,43,'检验猜想：改画 p - 1/V 图象，看点是否在过原点的一条直线上','th');
 /* 左：p-V */
 const ax=92,ay=330,aw=200,ah=200;
 s+=itAxes(ax,ay,aw,ah,'V','p');
 s+=itPolyline(itHyperbola(ax,ay,aw,ah,1,.42,2.2,2.0),IT_BLUE,2.6);
 s+=itT(ax+aw/2,ay+42,'p-V 图象：曲线，只能“猜想”','tm');
 /* 右：p-1/V */
 const bx=400,by=330,bw=220,bh=200;
 s+=itAxes(bx,by,bw,bh,'1/V','p');
 const line=[[bx,by],[bx+bw*.9,by-bh*.88]];
 s+=itLine(line[0][0],line[0][1],line[1][0],line[1][1],IT_GREEN,3,false,1,'若各点位于过原点的同一条直线上，说明 p 与 1/V 成正比，即 p 与 V 成反比。');
 for(const f of [.18,.33,.5,.68,.85]){
  s+=itCircle(bx+bw*.9*f,by-bh*.88*f,4.5,IT_RED,'var(--surface)','同一批数据改按（1/V，p）描点。');
 }
 s+=itT(bx+bw/2,by+42,'p-1/V 图象：过原点直线 → 检验成立','tm');
 s+=itArrow(ax+aw+18,230,bx-14,230,IT_ORANGE,3.5,'把同一批数据换一种坐标再描点。')+itT(345,212,'同一批数据','ts');
 s+=`<rect x="112" y="404" width="456" height="78" rx="14" fill="var(--surface1)" stroke="${IT_GREEN}" stroke-width="2"/>`+itT(340,426,'各点在过原点的一条直线上：p 与 1/V 成正比','th')+itT(340,454,'也就是 p 与 V 成反比；若不在同一直线上，再尝试其他关系','tm');
 return s;
}
function itBoyleLawSvg(){
 let s='';
 s+=itT(340,43,'玻意耳定律：一定质量的某种气体，温度不变时 p 与 V 成反比','th');
 s+=`<rect x="140" y="92" width="400" height="118" rx="16" fill="var(--surface1)" stroke="${IT_BLUE}" stroke-width="2.6" data-tip="${esc('英国科学家玻意耳和法国科学家马略特各自通过实验发现。')}"/>`;
 s+=itT(340,124,'p ∝ 1/V　　即　　pV = C（常量）','th');
 s+=itT(340,158,'或写作　p₁V₁ = p₂V₂','th');
 s+=itT(340,188,'玻意耳与马略特各自独立通过实验发现','ts');
 const rows=[[170,318,'p₁、V₁','初状态的压强和体积',IT_ORANGE],[510,318,'p₂、V₂','另一个状态的压强和体积',IT_GREEN]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-130}" y="${y-48}" width="260" height="96" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+itT(x,y-16,a,'th')+itT(x,y+16,b,'tm')});
 s+=itArrow(300,318,380,318,IT_GRAY,3)+itT(340,296,'等温变化','ts');
 s+=`<rect x="96" y="418" width="488" height="66" rx="14" fill="var(--surface1)" stroke="${IT_RED}" stroke-width="2.2"/>`+itT(340,440,'适用条件（底线）：一定质量 + 温度不变','th')+itT(340,466,'不满足这两条，就不能直接套用 p₁V₁ = p₂V₂','tm');
 return s;
}
function itConstantCSvg(){
 let s='';
 s+=itT(340,43,'“C 是常量”：p、V 变化时 C 不变，但换一个前提 C 就变了','th');
 const rows=[
 [180,150,'同一气体、同一温度','C 不变',IT_GREEN,'p 增大几倍，V 就缩小到几分之一'],
 [500,150,'温度不同','C 一般不同',IT_RED,'教材旁批原文：温度不同 C 数值一般不同'],
 [180,300,'质量不同','C 一般不同',IT_ORANGE,'漏气或打气后乘积改变'],
 [500,300,'气体种类不同','C 一般不同',IT_PUR,'C 不是普适常量']
 ];
 rows.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-135}" y="${y-62}" width="270" height="124" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+itT(x,y-32,a,'th')+itT(x,y-2,b,'tm')+itT(x,y+30,c,'ts')});
 s+=`<rect x="100" y="428" width="480" height="58" rx="14" fill="var(--surface1)" stroke="${IT_BLUE}" stroke-width="2"/>`+itT(340,448,'所以用玻意耳定律解题，第一句先写清：','tm')+itT(340,472,'研究对象是“一定质量”的气体，且过程“温度不变”','th');
 return s;
}
function itExampleSvg(){
 let s='';
 s+=itT(340,43,'教材练习第 3 题：给足球打气 20 次，压强变成多少倍？','th');
 /* 足球 */
 s+=itCircle(150,170,64,'var(--surface1)',IT_GRAY,'足球容积 2.5 L；打气前球内压强已等于大气压 p₀。');
 for(const a of [0,1.05,2.1]){s+=`<path d="M150 170 m-64 0 a64 64 0 0 1 128 0" fill="none" stroke="var(--border-strong)" stroke-width="1" transform="rotate(${a*57.3} 150 170)"/>`}
 s+=itT(150,170,'2.5 L','th')+itT(150,252,'足球容积 V₂ = 2.5 L','tm');
 /* 打气筒 */
 s+=`<rect x="282" y="140" width="34" height="90" rx="8" fill="var(--surface1)" stroke="${IT_ORANGE}" stroke-width="2"/>`+`<rect x="292" y="112" width="14" height="30" rx="5" fill="${IT_ORANGE}"/>`+itT(299,258,'打气筒','tm')+itT(299,280,'每次 125 mL','ts');
 s+=itArrow(316,184,236,184,IT_ORANGE,3.5,'共打 20 次：把打进的气和球内原有的气合起来当研究对象。')+itT(276,164,'20 次','ts');
 /* 分析 */
 s+=`<rect x="400" y="100" width="232" height="220" rx="15" fill="var(--surface1)" stroke="${IT_BLUE}" stroke-width="2"/>`;
 s+=itT(516,128,'整体作研究对象','th');
 s+=itT(516,160,'p₁ = p₀','tm');
 s+=itT(516,188,'V₁ = 2.5 + 20×0.125','tm');
 s+=itT(516,212,'= 5.0 L','tm');
 s+=itT(516,244,'V₂ = 2.5 L','tm');
 s+=itT(516,282,'p₂ = p₁V₁/V₂ = 2p₀','th','middle','答案：球内压强是大气压的 2 倍。');
 s+=`<rect x="90" y="398" width="500" height="90" rx="14" fill="var(--surface1)" stroke="${IT_RED}" stroke-width="2.2"/>`;
 s+=itT(340,422,'前提：打气过程中温度保持不变','th');
 s+=itT(340,450,'实际打气时压缩气体做功，气体温度会升高','tm');
 s+=itT(340,474,'所以等温前提只是近似成立，2p₀ 是等温近似的结果','ts');
 return s;
}
function itIsothermShapeSvg(){
 let s='';
 s+=itT(340,43,'等温线是双曲线的一支，不是直线，也永远碰不到坐标轴','th');
 const x0=110,y0=400,gw=400,gh=290,C=1,vmax=2.3,pmax=2.6;
 s+=itAxes(x0,y0,gw,gh,'V','p');
 s+=itPolyline(itHyperbola(x0,y0,gw,gh,C,.34,vmax,pmax),IT_BLUE,3.2,false,'等温线：温度不变时 p 与 V 的关系曲线，是双曲线的一支。V 越小曲线越贴近纵轴，但在任何有限压强下都不会碰到它。');
 /* 压缩方向：沿曲线向左上 */
 const xA=x0+gw*1.5/vmax,yA=y0-gh*(1/1.5)/pmax,xB=x0+gw*.78/vmax,yB=y0-gh*(1/.78)/pmax;
 s+=itArrow(xA,yA,xB+14,yB+8,IT_ORANGE,3.5,'压缩时沿曲线向左上移动：V 越小，p 越大。');
 s+=itT(430,214,'体积压缩一半','tm')+itT(430,238,'压强约增大一倍','tm');
 /* 渐近行为：说明放在右上空白区，引线指向贴轴段，不画假渐近线 */
 s+=itT(586,148,'V → 0 时 p → ∞','tm','middle','纵轴就是 V=0；体积趋近零时压强趋于无穷大，所以体积不可能压到零。');
 s+=itT(586,172,'曲线无限贴近纵轴却碰不到它','ts');

 s+=`<rect x="100" y="428" width="480" height="56" rx="14" fill="var(--surface1)" stroke="${IT_RED}" stroke-width="2"/>`+itT(340,448,'反比关系是曲线：p-V 图象绝不能画成斜直线','th')+itT(340,472,'压缩不能无限进行：体积不能为零','tm');
 return s;
}
function itTwoIsothermsSvg(){
 let s='';
 s+=itT(340,43,'不同温度的等温线不同：温度越高，等温线离原点越远','th');
 const x0=104,y0=400,gw=390,gh=290,vmax=2.3,pmax=3.2;
 s+=itAxes(x0,y0,gw,gh,'V','p');
 s+=itPolyline(itHyperbola(x0,y0,gw,gh,1,.3,vmax,pmax),IT_BLUE,3.2,false,'T₁ 温度下的等温线。');
 s+=itPolyline(itHyperbola(x0,y0,gw,gh,1.55,.3,vmax,pmax),IT_RED,3.2,false,'T₂ 温度下的等温线，离原点更远。');
 /* T₁/T₂ 标签加短引线指到对应曲线 */
 const lv=2.05,lx=x0+gw*lv/vmax;
 const ly1=y0-gh*(1/lv)/pmax,ly2=y0-gh*(1.55/lv)/pmax;
 s+=itT(560,296,'T₂','th','middle','教材练习第 2 题：T₂ 对应温度较高。')+itLine(lx+8,ly2,545,296,IT_RED,1.4);
 s+=itT(560,356,'T₁','th')+itLine(lx+8,ly1,545,356,IT_BLUE,1.4);
 /* 同体积比较 */
 const vtest=1.7,x=x0+gw*vtest/vmax;
 const y1=y0-gh*(1/vtest)/pmax,y2=y0-gh*(1.55/vtest)/pmax;
 s+=itLine(x,y0,x,y0-gh+30,IT_GREEN,1.8,true,.9,'取相同的体积比较：温度高的气体压强大。');
 s+=itCircle(x,y1,5,IT_BLUE,'var(--surface)')+itCircle(x,y2,5,IT_RED,'var(--surface)');
 s+=itT(x-10,y0-gh+16,'同一 V','ts','end');
 s+=itT(x-10,y0-gh+38,'同 V 时 T₂ 压强大','tiny','end');
 s+=`<rect x="100" y="430" width="480" height="56" rx="14" fill="var(--surface1)" stroke="${IT_GREEN}" stroke-width="2"/>`+itT(340,450,'判断方法：画一条竖线取相同体积','tm')+itT(340,474,'压强大的那条等温线温度更高（教材练习第 2 题）','th');
 return s;
}
function itMicroSvg(){
 let s='';
 s+=itT(340,43,'微观解释：温度不变，分子的平均动能不变；变的是数密度','th');
 /* 大体积 */
 s+=`<rect x="70" y="92" width="250" height="170" rx="14" fill="#e0f2fe" stroke="${IT_BLUE}" stroke-width="2" data-tip="${esc('体积较大：分子数密度小。')}"/>`;
 s+=itParticles(84,108,222,120,8,IT_BLUE,1);
 s+=itT(195,278,'体积大：数密度小','tm')+itT(195,300,'撞壁次数少 → 压强小','ts');
 /* 小体积 */
 s+=`<rect x="420" y="92" width="130" height="170" rx="14" fill="#e0f2fe" stroke="${IT_RED}" stroke-width="2" data-tip="${esc('体积减小：同样数量的分子挤在更小空间里，数密度增大。')}"/>`;
 s+=itParticles(428,108,114,120,8,IT_RED,1);
 s+=itT(485,278,'体积小：数密度大','tm')+itT(485,300,'撞壁次数多 → 压强大','ts');
 s+=itArrow(330,178,408,178,IT_ORANGE,3.5,'等温压缩。')+itT(369,158,'压缩','ts');
 /* 撞壁闪点 */
 for(let i=0;i<5;i++)s+=`<circle cx="550" cy="${112+i*30}" r="3.4" fill="${IT_ORANGE}" data-tip="${esc('闪点示意分子撞击器壁；单位时间、单位面积上碰撞的分子数增多，压强就增大。')}"/>`;
 for(let i=0;i<2;i++)s+=`<circle cx="320" cy="${120+i*70}" r="3.4" fill="${IT_ORANGE}"/>`;
 s+=`<rect x="86" y="340" width="508" height="118" rx="15" fill="var(--surface1)" stroke="${IT_GREEN}" stroke-width="2"/>`;
 s+=itT(340,364,'温度不变 → 分子平均动能一定（每次撞击的“力度”不变）','tm');
 s+=itT(340,392,'体积减小 → 分子数密度增大','tm');
 s+=itT(340,418,'单位时间、单位面积上撞壁的分子数增多 → 压强增大','th');
 s+=itT(340,480,'微观解释引自本章第 3 节“拓展学习”','tiny');
 return s;
}
function itSummarySvg(){
 let s='';
 s+=itT(340,43,'本节主线：实验探究 → 图象检验 → 玻意耳定律 → 图象与微观','th');
 const cards=[
 [165,152,'实验探究','封闭空气柱，缓慢移动柱塞',IT_CYAN,'V=l·S，p 从压力表读；多测几组'],
 [515,152,'图象检验','p-V 类似双曲线只是猜想',IT_BLUE,'p-1/V 过原点直线才确认反比'],
 [165,322,'玻意耳定律','pV = C，p₁V₁ = p₂V₂',IT_GREEN,'底线条件：一定质量、温度不变'],
 [515,322,'等温线','双曲线一支；温度越高离原点越远',IT_RED,'微观：数密度增大 → 撞壁增多 → 压强大']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+itT(x,y-38,a,'th')+itT(x,y-8,b,'tm')+itT(x,y+28,c,'ts')});
 s+=`<rect x="100" y="436" width="480" height="54" rx="14" fill="var(--surface1)" stroke="${IT_ORANGE}" stroke-width="2"/>`+itT(340,456,'补充：定律在压强不太大、温度不太低时与实际符合得很好','tm')+itT(340,478,'压强很大、温度很低时偏差明显（第 3 节理想气体再讨论）','ts');
 return s;
}

chapter('1 · 实验探究');
step(12,'庆典中放飞的气球越升越高：大气压在减小，温度在降低，气球在膨胀。看来一定质量气体的压强、体积和温度三个状态参量是有联系的。三个量一起变太复杂，教材的办法是先研究一种特殊情况：一定质量的气体，在温度不变的条件下，压强与体积变化时的关系，这种变化叫作气体的等温变化。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'intro1',itSvg(itIntroSvg(),'引入问题取自教材本节开篇。',{tag:'intro'}),.07,.56);
 itPut(S,u,'intro1c',itCard(340,516,600,46,['等温变化：一定质量的气体，温度不变时','压强 p 与体积 V 变化的关系'],'“一定质量”“温度不变”是前提。',{stroke:IT_GREEN,bold:true}),.66,.94);
});
step(12,'要研究等温变化，需要一个既能改变气体体积、又能测出压强的封闭容器。教材用图 2.2-1 的装置：注射器下端的开口套着橡胶套，它和柱塞一起把一段空气柱封闭在注射器里。这段封闭的空气柱就是研究对象——它的质量不变；压力表与空气柱相连，读出压强。请想：橡胶套和柱塞的作用是什么？正是保证“一定质量”这个前提。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'app2',itSvg(itApparatusSvg(),'装置按教材图 2.2-1：注射器、柱塞、橡胶套、压力表。',{tag:'apparatus'}),.07,.57);
 itPut(S,u,'app2c',itCard(340,520,600,42,['研究对象：被封闭的一定质量空气柱','橡胶套 + 柱塞保证气体不漏进漏出'],'装置与测量对象按教材。',{stroke:IT_CYAN,bold:true}),.7,.95);
});
step(12,'测量这样做：空气柱的长度 l 用刻度尺读取，l 与横截面积 S 的乘积就是体积 V；压强 p 从压力表读取。操作时把柱塞缓慢地向下压或向上拉，读取几组长度和压强数据。为什么要“缓慢”？压得太快，气体来不及与外界交换热量，温度就会发生明显变化，等温的前提就被破坏了。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'op3',itSvg(itOperationSvg(),'“缓慢”是保证温度不发生明显变化的关键操作，教材正文强调。',{tag:'operation'}),.07,.57);
 itPut(S,u,'op3c',itCard(340,520,600,42,['体积 V = 长度 l × 横截面积 S；压强 p 读压力表','缓慢移动柱塞，采集多组数据'],'两组数据不足以定论。',{stroke:IT_BLUE,bold:true}),.7,.95);
});
step(12,'数据处理从画图开始：把采集的各组数据以 V 为横坐标、p 为纵坐标在坐标纸上描点，绘出曲线。因为它描述的是温度不变时气体压强与体积的关系，所以叫作等温线。如果你画出的曲线类似双曲线，自然会猜想：空气柱的压强是否跟体积成反比？注意，曲线形状只能支持猜想，还不能算作证明。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'pv4',itSvg(itPvGuessSvg(),'描点数据为示意；p-V 图象类似双曲线是教材原文表述。',{tag:'pv-guess'}),.07,.57);
 itPut(S,u,'pv4c',itCard(340,520,600,42,['等温线：温度不变时 p 与 V 的关系曲线','类似双曲线 → 猜想 p 与 V 成反比'],'猜想还需检验。',{stroke:IT_BLUE,bold:true}),.7,.95);
});

chapter('2 · 玻意耳定律');
step(12,'怎样检验猜想？教材的方法是换一个坐标：仍以压强 p 为纵坐标，但改用体积的倒数 1/V 作横坐标，把同一批数据重新描点。如果 p-1/V 图象中的各点位于过原点的同一条直线上，就说明压强跟体积的倒数成正比，也就是压强与体积成反比。如果各点不在同一条直线上，就再尝试其他关系——这正是实验探究的诚实做法。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'pinv5',itSvg(itPinvSvg(),'p-1/V 过原点直线的检验方法按教材图 2.2-3 及正文。',{tag:'pinv-check'}),.07,.57);
 itPut(S,u,'pinv5c',itCard(340,516,600,46,['p-1/V 图象各点在过原点的一条直线上','⇔ p 与 V 成反比'],'不在同一直线就再尝试其他关系。',{stroke:IT_GREEN,bold:true}),.66,.94);
});
step(12,'英国科学家玻意耳和法国科学家马略特各自通过实验发现：一定质量的某种气体，在温度不变的情况下，压强 p 与体积 V 成反比，即 p∝1/V。写成公式就是 pV = C，式中 C 是常量；也可以写成 p₁V₁ = p₂V₂，其中 p₁、V₁ 和 p₂、V₂ 分别表示气体在两个不同状态下的压强和体积。这个规律叫作玻意耳定律。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'boyle6',itSvg(itBoyleLawSvg(),'定律表述按教材原文。',{tag:'boyle-law'}),.07,.57);
 itPut(S,u,'boyle6c',itCard(340,516,600,46,['玻意耳定律：pV = C（常量）','p₁V₁ = p₂V₂'],'条件：一定质量、温度不变。',{stroke:IT_BLUE,bold:true}),.66,.94);
});
step(12,'“C 是常量”要读懂：当 p、V 变化时，C 的值不变；但教材旁批提醒，对于温度不同、质量不同、种类不同的气体，C 的数值一般不同。所以 C 不是普适常量，它只在“这份气体、这个温度”下不变。这也是玻意耳定律适用条件的另一种说法：一定质量、温度不变，两条缺一不可。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'const7',itSvg(itConstantCSvg(),'C 的含义与前提按教材旁批原文整理。',{tag:'constant-c'}),.07,.57);
 itPut(S,u,'const7c',itCard(340,520,600,42,['C 只在同一气体、同一温度下不变','温度、质量、种类变了，C 一般就变了'],'解题先确认前提。',{stroke:IT_RED,bold:true}),.7,.95);
});
step(12,'用定律解一道教材练习题：足球容积 2.5 L，打气前球内压强就等于大气压；每打一次把 125 mL、压强与大气压相同的气体压进球内，打 20 次后球内压强是大气压的多少倍？诀窍是把球内原有气体和 20 次打入的气体整体作为研究对象：初态 p₁=p₀、V₁=2.5+20×0.125=5.0 L，末态 V₂=2.5 L，由 p₁V₁=p₂V₂ 得 p₂=2p₀。但注意前提——温度保持不变；实际打气时压缩气体做功，气体温度会升高，所以 2p₀ 是等温近似下的结果。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'ex8',itSvg(itExampleSvg(),'数值与答案（2 倍大气压）按教材练习第 3 题及习题答案核对。',{tag:'example'}),.07,.57);
 itPut(S,u,'ex8c',itCard(340,516,600,46,['技巧：把原有气体和打入气体整体作研究对象','p₂ = p₀×5.0/2.5 = 2p₀'],'前提：温度不变；实际压缩会生热。',{stroke:IT_ORANGE,bold:true}),.66,.94);
});

chapter('3 · 等温线与微观解释');
step(12,'回到图象：等温线是双曲线的一支，这带来两个必须记住的几何事实。第一，它不是向下倾斜的直线——压强增大一倍，体积精确缩小一半，变化率处处不同。第二，体积越压缩，曲线越陡地向上冲：V 趋近于零时 p 趋于无穷大，所以压缩不能无限进行，气体的体积绝不可能为零。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'shape9',itSvg(itIsothermShapeSvg(),'双曲线一支及渐近行为是反比关系的直接推论。',{tag:'isotherm-shape'}),.07,.57);
 itPut(S,u,'shape9c',itCard(340,520,600,42,['等温线是双曲线的一支，不是直线','V 不能为零：压缩不能无限进行'],'两个几何事实常考。',{stroke:IT_RED,bold:true}),.7,.95);
});
step(12,'一定质量的气体在不同温度下，等温线是不同的。教材练习第 2 题问：两条等温线哪条温度高？判断方法是画一条竖线取相同的体积——温度高的气体压强大，所以压强较大的那条等温线 T₂ 温度更高。也就是说，温度越高，等温线离原点越远。这正对应“C 随温度升高而增大”：同一体积下，温度高压强就大。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'two10',itSvg(itTwoIsothermsSvg(),'比较方法取自教材练习第 2 题答案：体积相等时温度高的气体压强大。',{tag:'two-isotherms'}),.07,.57);
 itPut(S,u,'two10c',itCard(340,520,600,42,['同一 V 比较：压强大的等温线温度更高','温度越高，等温线离原点越远'],'教材练习第 2 题结论。',{stroke:IT_GREEN,bold:true}),.7,.95);
});
step(12,'为什么体积减小压强就增大？用分子动理论可以定性解释（这是本章第 3 节“拓展学习”的内容）。一定质量的气体温度保持不变时，分子的平均动能是一定的——每次撞壁的“力度”不变。体积减小时，分子的数密度增大，单位时间内、单位面积上碰撞器壁的分子数就更多，于是气体的压强增大。宏观的反比关系，微观上就是撞壁次数的增减。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'micro11',itSvg(itMicroSvg(),'微观解释引自本章第 3 节“拓展学习”，分子数量和撞壁闪点为示意。',{tag:'micro'}),.07,.57);
 itPut(S,u,'micro11c',itCard(340,516,600,46,['温度不变 → 分子平均动能一定','体积减小 → 数密度增大 → 撞壁增多 → 压强增大'],'玻意耳定律的微观解释。',{stroke:IT_PUR,bold:true}),.66,.94);
});
step(12,'本节主线收束：先用注射器封闭一定质量的空气，缓慢改变体积、测压强；p-V 图象类似双曲线只是猜想，p-1/V 图象过原点的直线才确认反比；于是得到玻意耳定律 pV=C、p₁V₁=p₂V₂，它的底线条件是一定质量、温度不变。等温线是双曲线一支，温度越高离原点越远；微观上，压强增大来自撞壁次数增多。最后补一句：定律在压强不太大、温度不太低时与实际符合得很好，偏差情形留到理想气体部分讨论。',(S,u)=>{
 itWipe(S,u);
 itPut(S,u,'sum12',itSvg(itSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 itPut(S,u,'sum12c',itCard(340,519,600,43,['探究方法：固定温度，只变一个量','核心结论：pV = C（一定质量、温度不变）'],'收束全节。',{stroke:IT_BLUE,bold:true}),.68,.95);
});
