/* 普朗克黑体辐射理论 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function bbHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function bbArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${bbHead(x2,y2,Math.atan2(dy,dx),color,8)}`;
}
registerType('bbSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('bbCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('bbArrow',(it,T,o,tp)=>`<g${o}${tp}>${bbArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`);

const BB_RED='#dc2626',BB_ORANGE='#f97316',BB_YELLOW='#eab308',BB_BLUE='#2563eb',BB_CYAN='#0891b2',BB_PURPLE='#7c3aed',BB_GREEN='#059669',BB_GRAY='#64748b',BB_DARK='#1f2937';
const bbWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const bbText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const bbCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'bbCard',x,y,w,h,rows,tip,align});
const bbArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3,dash=false)=>({type:'bbArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const bbSvg=(html,tip='')=>({type:'bbSvg',html,tip,x:0,y:0,w:680,h:540});
function bbT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function bbLine(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function bbMix(a,b,f){
 const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));
 return'#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*f).toString(16).padStart(2,'0')).join('');
}
function bbHeatColor(T){
 const stops=[[900,'#32100d'],[1600,'#8f1d12'],[2400,'#d53c16'],[3400,'#f97316'],[4700,'#f6bd45'],[6500,'#f4f7ff']];
 if(T<=stops[0][0])return stops[0][1];
 for(let i=0;i<stops.length-1;i++){
  if(T<=stops[i+1][0])return bbMix(stops[i][1],stops[i+1][1],(T-stops[i][0])/(stops[i+1][0]-stops[i][0]));
 }
 return stops[stops.length-1][1];
}
function bbWavePath(x,y,len,amp,nw,phase=0){
 const pts=[];for(let i=0;i<=80;i++){const xx=x+len*i/80,yy=y-amp*Math.sin(2*Math.PI*(i/80*nw)-phase);pts.push([xx,yy])}
 return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
}
const BB_C2=0.01438776877,BB_WIEN=2.898e-3;
function bbPlanckPeakNorm(lam,T){
 const xm=4.9651142317,x=BB_C2/(lam*T);
 return Math.pow(x/xm,5)*(Math.exp(xm)-1)/(Math.exp(x)-1);
}
function bbRayleighScaled(lam,T){
 const xm=4.9651142317,x=BB_C2/(lam*T);
 return Math.pow(x,4)*(Math.exp(xm)-1)/Math.pow(xm,5);
}
function bbWienScaled(lam,T){
 const x=BB_C2/(lam*T);
 return Math.pow(x/5,5)*Math.exp(5-x);
}
function bbPlotFrame(x,y,w,h,xlabel,ylabel,tip=''){
 let s=`<g${tip?` data-tip="${esc(tip)}"`:''}>`;
 s+=bbLine(x,y,x,y-h,BB_GRAY,1.4)+bbLine(x,y,x+w,y,BB_GRAY,1.4);
 s+=bbHead(x,y-h,-Math.PI/2,BB_GRAY,7)+bbHead(x+w,y,0,BB_GRAY,7);
 s+=bbT(x+w/2,y+38,xlabel,'ts');
 s+=`<text class="ts" x="0" y="0" transform="translate(${x-38} ${y-h/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(ylabel)}</text>`;
 return s;
}
/* 线性纵轴、各曲线峰值归一的光谱分布图：只比较峰的位置与形状，不表示绝对辐射功率。 */
function bbSpecPlotSvg(x,y,w,h,temps,opts={}){
 const xmin=.4,xmax=3;
 const X=lam=>x+(lam-xmin)/(xmax-xmin)*w,Y=v=>y-v*(h-18);
 let s=bbPlotFrame(x,y,w,h,'波长 λ / μm','相对强度（各曲线峰值归一）','横轴是线性波长刻度；纵轴相对强度，各温度曲线分别归一到自己的峰值，只比较形状。');
 for(const z of [.25,.5,.75,1])s+=bbLine(x,Y(z),x+w,Y(z),BB_GRAY,.7,true,.35);
 for(const lam of [.5,1,1.5,2,2.5]){
  const xx=X(lam);s+=bbLine(xx,y,xx,y+5,BB_GRAY,1)+bbT(xx,y+17,String(lam),'tiny');
 }
 for(const [ti,[T,col]] of temps.entries()){
  const pts=[];for(let i=0;i<=150;i++){const lum=xmin+(xmax-xmin)*i/150,v=bbPlanckPeakNorm(lum*1e-6,T);pts.push([X(lum),Y(Math.min(1.03,v))])}
  s+=`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" data-tip="${esc(T+' K 黑体辐射曲线；峰值归一为 1。')}"/>`;
  if(opts.peaks!==false){
   const lp=BB_WIEN/T*1e6;
   if(lp<=xmax)s+=bbLine(X(lp),Y(1),X(lp),Y(.12),col,1.7,true,.9);
  }
 }
 return s+'</g>';
}
/* 经典理论对比图：对数纵轴，实验/普朗克、维恩公式、瑞利—金斯公式。 */
function bbClassicalPlotSvg(x,y,w,h,T=2500){
 const xmin=.4,xmax=3,ymin=-2,ymax=3;
 const X=lam=>x+(lam-xmin)/(xmax-xmin)*w;
 const Y=v=>{const lv=Math.max(ymin,Math.min(ymax,Math.log10(Math.max(1e-8,v))));return y-(lv-ymin)/(ymax-ymin)*h};
 let s=bbPlotFrame(x,y,w,h,'波长 λ / μm','相对强度（对数刻度）','对数纵轴压缩了数值范围；三条曲线各自归一，只比较形状。');
 for(const z of [-2,-1,0,1,2,3]){
  const yy=y-(z-ymin)/(ymax-ymin)*h;
  s+=bbLine(x,yy,x+w,yy,BB_GRAY,.7,true,z%1===0?.32:.18)+bbT(x-7,yy,'10'+['⁻²','⁻¹','⁰','¹','²','³'][z+2],'tiny','end');
 }
 for(const lam of [.5,1,1.5,2,2.5]){const xx=X(lam);s+=bbLine(xx,y,xx,y+5,BB_GRAY,1)+bbT(xx,y+17,String(lam),'tiny')}
 const pathFor=fn=>{
  const parts=[];let cur=[];
  for(let i=0;i<=240;i++){
   const lum=xmin+(xmax-xmin)*i/240,lam=lum*1e-6,v=fn(lam),lv=Math.log10(Math.max(1e-12,v));
   if(Number.isFinite(lv)&&lv>=ymin&&lv<=ymax)cur.push([X(lum),Y(v)]);
   else if(cur.length){if(cur.length>1)parts.push(cur);cur=[]}
  }
  if(cur.length>1)parts.push(cur);
  return parts.map(pts=>`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`).join(' ');
 };
 s+=`<path d="${pathFor(lam=>bbWienScaled(lam,T))}" fill="none" stroke="${BB_GREEN}" stroke-width="2.8" stroke-dasharray="2 5" stroke-linecap="round" data-tip="${esc('维恩公式曲线（1896）：短波区与实验接近，长波区偏离较大。归一化只比较形状。')}"/>`;
 s+=`<path d="${pathFor(lam=>bbRayleighScaled(lam,T))}" fill="none" stroke="${BB_PURPLE}" stroke-width="3" stroke-dasharray="8 6" data-tip="${esc('瑞利—金斯公式曲线（1900，后经金斯修正）：长波区与实验基本一致，短波端持续增大发散。归一化只比较形状。')}"/>`;
 s+=`<path d="${pathFor(lam=>bbPlanckPeakNorm(lam,T))}" fill="none" stroke="${BB_ORANGE}" stroke-width="3.4" stroke-linecap="round" data-tip="${esc('实验测量与普朗克公式相符的黑体辐射曲线。')}"/>`;
 s+=`<rect x="${x+w-196}" y="${y-h+8}" width="190" height="66" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=bbLine(x+w-182,y-h+24,x+w-150,y-h+24,BB_ORANGE,3)+bbT(x+w-142,y-h+24,'实验/普朗克','tiny','start');
 s+=bbLine(x+w-182,y-h+43,x+w-150,y-h+43,BB_GREEN,2.8,true)+bbT(x+w-142,y-h+43,'维恩公式','tiny','start');
 s+=bbLine(x+w-182,y-h+62,x+w-150,y-h+62,BB_PURPLE,3,true)+bbT(x+w-142,y-h+62,'瑞利—金斯','tiny','start');
 return s+'</g>';
}
/* 带小孔的空腔近似黑体。 */
function bbCavitySvg(cx,cy,T=2200,tip=''){
 const col=bbHeatColor(T);
 let s=`<g${tip?` data-tip="${esc(tip)}"`:''}>`;
 s+=`<rect x="${cx-95}" y="${cy-62}" width="190" height="124" rx="10" fill="#111827" stroke="var(--border-strong)" stroke-width="2"/>`;
 s+=`<rect x="${cx-104}" y="${cy-11}" width="14" height="22" rx="4" fill="#111827" data-tip="${esc('小孔：外界电磁波由此进入空腔。')}"/>`;
 s+=bbT(cx,cy+86,'小孔（近似黑体）','th');
 for(let i=0;i<5;i++){
  const yy=cy-44+i*22,x1=cx-72+i*8,x2=cx+72-i*8;
  s+=bbLine(x1,yy,x2,yy,'#334155',1.2,true,.5,'腔内电磁波多次反射，最终不能从小孔射出。');
 }
 s+=`<circle cx="${cx}" cy="${cy}" r="9" fill="${col}" opacity=".9" data-tip="${esc('腔内可看作温度为 T 的热平衡辐射源。')}"/>`;
 return s+'</g>';
}
/* 总辐射功率柱状图：P∝T⁴（相对 1000 K）。 */
function bbPowerBarsSvg(x,y,w,h,temps=[2000,2500,3000,3500,4000]){
 const max=Math.pow(temps[temps.length-1]/temps[0],4);
 const bw=w/temps.length*.62,gap=w/temps.length;
 let s=bbPlotFrame(x,y,w,h,'温度 T / K','相对总辐射功率','纵轴为相对总辐射功率，按斯特藩—玻尔兹曼定律 P∝T⁴ 计算，以最低温度为基准归一。');
 for(const t of temps){
  const i=temps.indexOf(t),bx=x+gap*i+(gap-bw)/2,bh=Math.pow(t/temps[0],4)/max*(h-30);
  s+=`<rect x="${bx}" y="${y-bh}" width="${bw}" height="${bh}" rx="5" fill="${bbHeatColor(t)}" opacity=".9" data-tip="${esc(t+' K：相对总辐射功率 '+(Math.pow(t/temps[0],4)).toFixed(1)+'（相对 '+temps[0]+' K）。')}"/>`;
  s+=bbT(bx+bw/2,y+17,String(t),'tiny');
 }
 s+=bbT(x+w/2,y+62,'温度每翻一倍，总辐射功率约变为原来的 16 倍','ts');
 return s+'</g>';
}
function bbBodySvg(cx,cy,T,compact=false,label=''){
 const col=bbHeatColor(T),scale=compact?.75:1;
 let s=`<g data-tip="${esc('物体颜色只是温度升高时热辐射成分变化的定性示意。')}">`;
 s+=`<ellipse cx="${cx}" cy="${cy+42*scale}" rx="${78*scale}" ry="${16*scale}" fill="${col}" opacity=".18"/>`;
 s+=`<rect x="${cx-70*scale}" y="${cy-25*scale}" width="${140*scale}" height="${55*scale}" rx="16" fill="${col}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=`<rect x="${cx-51*scale}" y="${cy-15*scale}" width="${102*scale}" height="13" rx="7" fill="rgba(255,255,255,.18)"/>`;
 for(let k=0;k<4;k++){
  const xx=cx-54*scale+k*36*scale,ph=(k*.7+T/900)%2;
  s+=`<path d="${bbWavePath(xx,cy-50*scale,28*scale,7*scale,1.2,ph)}" fill="none" stroke="${k<2?BB_ORANGE:BB_YELLOW}" stroke-width="2.3" opacity=".78"/>`;
 }
 s+=bbT(cx,cy+67*scale,label||'发热物体','th','middle','温度越高，热辐射中短波成分越强。');
 return s+'</g>';
}

chapter('1 · 黑体与黑体辐射');
step(13,'我们周围的一切物体都在向外辐射电磁波，这种辐射与物体的温度有关，叫作热辐射。物体表面还会吸收和反射外界射来的电磁波。对于一般材料，辐射情况除了与温度有关，还与材料种类及表面状况有关。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.05,.2),'obj1',bbSvg(
  bbBodySvg(170,150,900,true,'低温物体')+bbBodySvg(340,150,2600,true,'高温物体')+bbBodySvg(510,150,5000,true,'更高温物体'),
  '三个温度不同的物体都向外辐射电磁波。'));
 add(S,seg(u,.18,.34),'rad1a',bbArrow(170,96,170,58,BB_ORANGE,'热辐射','一切物体都因温度而辐射电磁波；图中波纹表示辐射，不表示声波。',-12,-8,3));
 add(S,seg(u,.18,.34),'rad1b',bbArrow(340,96,340,58,BB_ORANGE,'','温度越高，短波成分越强。',0,0,3));
 add(S,seg(u,.18,.34),'rad1c',bbArrow(510,96,510,58,BB_ORANGE,'','温度越高，短波成分越强。',0,0,3));
 add(S,seg(u,.42,.62),'abs1',bbSvg(`${bbLine(540,310,610,310,BB_CYAN,3)}${bbHead(610,310,0,BB_CYAN,8)}${bbT(610,338,'吸收 / 反射','ts','middle','一般物体的辐射还受材料种类和表面状况影响。')}`,'一般物体既辐射也吸收反射。'));
 add(S,seg(u,.64,.86),'q1',bbCard(340,470,590,80,['那么，怎样才能找到一种“只由温度决定”的辐射？','理想化的办法：让物体对入射辐射完全吸收、不反射'],'这是引出黑体定义的问题。'));
});
step(13,'如果某种物体能够完全吸收入射的各种波长的电磁波而不发生反射，这种物体就叫作绝对黑体，简称黑体。在空腔壁上开一个很小的孔，射入小孔的电磁波在腔内多次反射和吸收、最终不能射出，带小孔的空腔就可以近似为一个绝对黑体。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.22),'cav2',bbSvg(bbCavitySvg(340,240,2200),'小孔让外界电磁波进入后在腔内多次反射、被完全吸收。'));
 const cols=[BB_RED,BB_YELLOW,BB_GREEN,BB_BLUE,BB_PURPLE];
 for(let i=0;i<5;i++){
  const sy=150+i*44,ey=232+i*4;
  add(S,seg(u,.16+i*.025,.4),'in2'+i,bbArrow(90,sy,238,ey,cols[i],'','不同颜色的箭头表示不同波长的入射电磁波，都从小孔进入空腔。',0,0,3.2));
 }
 add(S,seg(u,.36,.52),'noref2',bbSvg(`${bbLine(450,178,505,222,BB_GRAY,3,true,.8)}${bbLine(452,222,503,176,BB_RED,5,false,.95)}${bbT(515,200,'没有反射','th','start','黑体完全吸收入射的各种波长电磁波而不反射。')}`));
 add(S,seg(u,.5,.7),'out2',bbSvg(`${bbArrowSvg(238,240,148,182,BB_ORANGE,3.2)}${bbT(96,150,'黑体辐射','th','end','黑体不反射，但仍从小孔向外辐射电磁波。')}`,'黑体自身向外辐射电磁波，这种辐射叫黑体辐射。'));
 add(S,seg(u,.72,.92),'def2',bbCard(340,452,590,86,['黑体 ≠ “看起来黑的物体”','关键：完全吸收入射的各种波长电磁波，且不反射','黑体自身的辐射叫作黑体辐射'],'自然界中不存在严格的黑体，带小孔的空腔是近似模型。'));
});
step(13,'黑体虽然不反射电磁波，却可以向外辐射电磁波，这种辐射叫作黑体辐射。对于一般材料的物体，辐射还与材料种类及表面状况有关；而黑体辐射电磁波的强度按波长的分布只与黑体的温度有关——可能反映某种普遍规律，因此人们对它进行了深入研究。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.24),'same3',bbSvg(
  `<circle cx="160" cy="140" r="42" fill="#111827" stroke="var(--border-strong)"/><rect x="430" y="98" width="86" height="86" rx="13" fill="#111827" stroke="var(--border-strong)"/>${bbT(160,205,'球形黑体','th')}${bbT(473,205,'方形黑体','th')}`,
  '形状不同的两个黑体只作示意。'));
 add(S,seg(u,.2,.36),'same3t',bbText(340,62,'同一温度 T','th','温度相同是本步比较的控制条件。'));
 add(S,seg(u,.32,.5),'arr3',bbArrow(225,140,435,140,BB_GREEN,'同样温度','黑体辐射按波长的分布只由温度决定，不由形状或材料细节决定。',-8,-17,3.4));
 const temps=[[1500,BB_RED],[2000,BB_ORANGE],[2500,BB_BLUE],[3000,BB_PURPLE]];
 add(S,seg(u,.5,.72),'curve3',bbSvg(bbSpecPlotSvg(92,398,500,160,temps,{peaks:false}),'四条曲线峰值分别归一，只用于比较随温度的变化趋势。'));
 add(S,seg(u,.74,.94),'why3',bbCard(340,505,590,50,['只由温度决定 → 排除了材料、形状、表面状况的干扰','黑体辐射成为研究热辐射规律的理想对象'],'一般物体的辐射测量会被表面反射等因素干扰。'));
});

chapter('2 · 黑体辐射的实验规律');
step(13,'利用分光技术和热电偶等设备，物理学家测出了黑体辐射强度按波长的分布（图4.1-2）。随着温度升高可以看出两条规律：一方面，各种波长的辐射强度都有增加；另一方面，辐射强度的极大值向波长较短的方向移动。这与日常经验一致——铁块升温后颜色由红转向黄白。',(S,u)=>{
 bbWipe(S,u);
 const temps=[[1500,BB_RED],[2000,BB_ORANGE],[2500,BB_BLUE],[3000,BB_PURPLE]];
 add(S,seg(u,.05,.2),'plot4',bbSvg(bbSpecPlotSvg(92,395,500,165,temps,{peaks:true}),'四条曲线峰值分别归一；虚线标出各曲线峰值位置。'));
 add(S,seg(u,.24,.44),'up4',bbSvg(`${bbLine(120,140,120,300,BB_GREEN,2,true,.9)}${bbHead(120,140,-Math.PI/2,BB_GREEN,8)}${bbT(135,62,'各波长强度都增加','th','start','升温时整条曲线整体抬高；本图各曲线峰值归一，看不出高低，只看形状。')}`,'整条曲线随温度升高而整体抬高。'));
 add(S,seg(u,.46,.66),'left4',bbSvg(`${bbLine(540,140,540,300,BB_GREEN,2,true,.9)}${bbHead(540,140,-Math.PI/2,BB_GREEN,8)}${bbT(575,62,'峰值向短波（左）移动','th','end','横轴向右是波长变长，所以峰值向左就是向短波移动。')}`,'辐射最强处的波长随温度升高而变短。'));
 add(S,seg(u,.68,.9),'iron4',bbCard(340,478,590,64,['铁块升温：辐射最强处从红光向橘、黄、白光方向移动','这正是“各种波长都增强 + 峰值左移”的直接体现'],'颜色是多种波长共同作用的结果。'));
});
step(13,'分布曲线还有第三个特征：当波长足够短时，辐射强度降到零——曲线在短波端落回横轴。若曲线不按峰值归一，曲线下面的面积正比于辐射总功率，温度越高面积越大（本页曲线按峰值归一，只比较形状）。按斯特藩—玻尔兹曼定律，这个总辐射功率与温度的四次方成正比：P∝T⁴。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.24),'tail5',bbSvg(bbSpecPlotSvg(92,310,380,190,[[2000,BB_ORANGE],[3000,BB_PURPLE]],{peaks:false})
  .replace('</g>',`${bbLine(105,310,105,130,BB_RED,2.5,true,.9)}${bbT(150,110,'短波端归零','th','start','当波长足够短时辐射强度降到零。')}${bbT(500,190,'未归一时下面积 ∝ 总辐射功率','tm','start','本图按峰值归一只看形状；面积可比性见右侧 T⁴ 图。')}</g>`),'短波端曲线落回横轴。'));
 add(S,seg(u,.26,.48),'law5',bbSvg(bbPowerBarsSvg(430,310,220,190),'总辐射功率随温度按四次方增长。'));
 add(S,seg(u,.5,.72),'formula5',bbCard(340,430,590,72,['斯特藩—玻尔兹曼定律（定量形式）','P = σT⁴，σ 为常量','温度每翻一倍，总辐射功率约变为 16 倍'],'教材本节只定性描述曲线规律；P∝T⁴ 是其定量补充，σ=5.67×10⁻⁸ W/(m²·K⁴)。'));
 add(S,seg(u,.74,.94),'note5',bbText(340,505,'黑体辐射还满足维恩位移定律：辐射最强处的波长 λmax 与温度 T 成反比','tm','图中可见：温度越高，峰值越靠左（短波）。'));
});
step(13,'辐射最强处的波长 λmax 还满足维恩位移定律：λmax·T=b，b=2.898×10⁻³ m·K 是常数。温度越高，λmax 越短。下表给出几个温度对应的峰值波长。',(S,u)=>{
 bbWipe(S,u);
 const temps=[[1500,BB_RED],[2000,BB_ORANGE],[2500,BB_BLUE],[3000,BB_PURPLE]];
 add(S,seg(u,.06,.24),'plot6',bbSvg(bbSpecPlotSvg(92,285,500,165,temps,{peaks:true}),'虚线标出各曲线的峰值波长位置，颜色与曲线一致。'));
 const rows=[['T / K','1500','2000','2500','3000'],['λmax / μm','1.93','1.45','1.16','0.97']];
 let table=`<g><rect x="110" y="350" width="460" height="78" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,ri)=>{
  r.forEach((c,ci)=>{
   const xx=128+ci*100,yy=ri===0?378:412;
   table+=bbT(xx,yy,c,ri===0?'th':'ts','middle');
   if(ri===1)table+=bbLine(120,395,560,395,'#334155',1,true,.5);
  });
 });
 table+='</g>';
 add(S,seg(u,.22,.44),'tab6',bbSvg(table,'λmax·T=b=2.898×10⁻³ m·K，对所有温度成立。'));
 add(S,seg(u,.46,.68),'check6',bbText(340,336,'验证：3000 K 时 λmax·T≈0.97×10⁻⁶×3000≈2.9×10⁻³ m·K = b','tiny','峰值波长与温度的乘积是常数。'));
 add(S,seg(u,.7,.92),'law6',bbCard(340,475,590,66,['维恩位移定律','λmax · T = b','b = 2.898×10⁻³ m·K'],'温度升高时 λmax 变短，与“峰值向短波移动”一致。'));
});

chapter('3 · 经典理论的困难');
step(13,'物理学家自然想用已有的热学和电磁学理论解释黑体辐射。物体中不停运动的带电微粒振动会产生电磁辐射。德国物理学家维恩在1896年、英国物理学家瑞利在1900年分别提出了辐射强度按波长分布的理论公式。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.22),'mic7',bbSvg(`<circle cx="150" cy="140" r="16" fill="${BB_ORANGE}" stroke="var(--border-strong)" data-tip="${esc('振动着的带电微粒的简化示意。')}"/>${bbWavePath(60,240,180,14,3.5)}${bbT(150,292,'振动带电微粒 → 电磁辐射','th')}`,'微观图像：振动的带电微粒产生变化的电磁场。'));
 add(S,seg(u,.2,.4),'wien7',bbCard(430,140,220,110,['维恩公式','1896 年提出','短波区与实验非常接近'],'但在长波区与实验偏离较大。','start'));
 add(S,seg(u,.38,.58),'ray7',bbCard(430,290,220,110,['瑞利—金斯公式','1900 年提出（后经金斯修正）','长波区与实验基本一致'],'但在短波区与实验严重不符。','start'));
 add(S,seg(u,.6,.82),'both7',bbText(340,420,'两条公式都“对了一半”：没有一个能解释全部实验','th','所以必须寻找新的物理假设。'));
 add(S,seg(u,.8,.96),'need7',bbCard(340,478,590,56,['1900年10月，普朗克先找到了一个与实验完美吻合的数学公式','但要从经典理论推导它，就必须做一个大胆假设'],'接下来看这个假设是什么。'));
});
step(13,'瑞利—金斯公式在短波（紫外）区域预言辐射强度持续增大、趋于发散，而实验测量的曲线在短波端却降到零。这种理论与实验的根本冲突被称为“紫外灾难”。要得到同全部实验相符的公式，必须改变对能量连续性的传统认识。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.24),'plot8',bbSvg(bbClassicalPlotSvg(90,385,510,310,2500),'紫色虚线是瑞利—金斯公式：长波端与橙色实验曲线重合，短波端发散、顶到图上沿被截断。'));
 add(S,seg(u,.26,.46),'uv8',bbSvg(`${bbLine(150,375,150,110,BB_PURPLE,4,true,.9)}${bbT(140,96,'紫外端','th','start','波长很短的区域在图左端。')}`,'紫色曲线在短波端持续上升并超出画布。'));
 add(S,seg(u,.44,.64),'cross8',bbSvg(`${bbLine(140,335,180,375,BB_RED,6)}${bbLine(140,375,180,335,BB_RED,6)}${bbT(215,368,'实验曲线在短波端下降到零','th','start','经典理论曲线发散，与实验不符。')}`,'实验曲线在短波端下降到零，而经典理论曲线发散。'));
 add(S,seg(u,.62,.84),'crisis8',bbCard(340,470,590,70,['“紫外灾难”指理论与实验的根本冲突','不是现实中紫外线真的无限强'],'这个困难说明：经典的“能量连续”观念在微观世界失效了。'));
 add(S,seg(u,.84,1),'need8',bbText(340,517,'普朗克尝试了多种办法，最终在1900年底做出了那个著名假设','tm','这一步正是量子论的起点。'));
});

chapter('4 · 普朗克的能量子假设');
step(13,'1900 年底，普朗克发现：如果想推导出与实验相符的公式，就必须假定组成黑体的振动着的带电微粒，其能量只能是某一最小能量值 ε 的整数倍——可能是 ε、2ε、3ε……他把这个不可再分的最小能量值 ε 叫作能量子。',(S,u)=>{
 bbWipe(S,u);
 const active=1+Math.floor(E(seg(u,.28,.78))*3.999);
 add(S,seg(u,.06,.22),'osc9',bbSvg(`<line x1="150" y1="140" x2="150" y2="310" stroke="${BB_GRAY}" stroke-width="4"/><circle cx="${150+34*Math.sin(u*Math.PI*6)}" cy="310" r="18" fill="${BB_ORANGE}" stroke="var(--border-strong)" data-tip="${esc('振动带电微粒的简化示意。')}"/>${bbT(158,348,'振动带电微粒','th')}`,'黑体内部不停振动的带电微粒。'));
 let stairs='';
 const sx=250,sy=330,sw=340,sh=210,lv=5;
 stairs+=bbLine(sx,sy,sx+sw,sy,BB_GRAY,1.5)+bbLine(sx,sy,sx,sy-sh,BB_GRAY,1.5);
 for(let n=1;n<=lv;n++){
  const yy=sy-sh*n/(lv+.4),on=n===active;
  stairs+=bbLine(sx+14,yy,sx+sw-14,yy,on?BB_ORANGE:BB_PURPLE,on?5:3,false,on?1:.72,'微观振子的能量只能是 ε 的整数倍。');
  stairs+=bbT(sx+4,yy,n+'ε','tiny','end');
 }
 add(S,seg(u,.2,.42),'stair9',bbSvg(stairs,'能量只能取 ε 的整数倍，不能取两级之间的任意值。'));
 add(S,seg(u,.44,.64),'forbid9',bbSvg(`${bbLine(284,262,556,262,BB_RED,3,true,.8)}${bbLine(385,242,455,282,BB_RED,5)}${bbLine(385,282,455,242,BB_RED,5)}${bbT(420,226,'不能有 1.5ε','th','middle','能量不是连续取值的。')}`,'两级能量之间不允许存在中间值。'));
 add(S,seg(u,.66,.9),'def9',bbCard(340,455,590,80,['能量子 ε：不可再分的最小能量值','振子能量 = nε，n = 0、1、2、3……','这是假设，不是推导结果'],'普朗克为解释黑体辐射而提出的大胆假设。'));
});
step(13,'能量子的大小为 ε=hν。ν 是带电微粒的振动频率，也就是它吸收或辐射电磁波的频率；h 是普朗克常量，h=6.62607015×10⁻³⁴ J·s。频率越高，一个能量子携带的能量越大。',(S,u)=>{
 bbWipe(S,u);
 const hi=E(seg(u,.34,.72));
 add(S,seg(u,.06,.2),'low10',bbSvg(`<path d="${bbWavePath(80,165,190,28,2.1,0)}" fill="none" stroke="${BB_BLUE}" stroke-width="3.5" data-tip="${esc('较低频率的波，波形稀疏只是频率高低的示意。')}"/>${bbT(175,218,'较低频率 ν','th')}`));
 add(S,seg(u,.18,.35),'high10',bbSvg(`<path d="${bbWavePath(410,165,190,28,4.4,0)}" fill="none" stroke="${BB_PURPLE}" stroke-width="3.5" data-tip="${esc('较高频率的波，波形密集只是频率高低的示意。')}"/>${bbT(505,218,'较高频率 ν','th')}`));
 add(S,seg(u,.32,.5),'eps10a',bbCard(175,292,210,66,['能量子','ε = hν','较小'],'频率低时，hν 较小。'));
 add(S,seg(u,.46,.64),'eps10b',bbCard(505,292,210,66,['能量子','ε = hν','较大'],'频率高时，hν 较大。'));
 add(S,seg(u,.64,.84),'h10',bbCard(340,405,590,86,['普朗克常量','h = 6.62607015×10⁻³⁴ J·s','ε = hν'],'教材给出的常量值；频率在微观世界研究中常用 ν 表示。'));
 add(S,seg(u,.86,1),'unit10',bbText(340,507,'例如 ν=5.00×10¹⁴ Hz 时，ε≈3.31×10⁻¹⁹ J','tm','由 ε=hν 直接计算。'));
});
step(13,'能量子的观点和宏观经验很不同：宏观弹簧振子的能量是连续的，能取任何值；微观粒子的能量却是量子化的、分立的。正是这个“反常”的假设，使普朗克推导出的黑体辐射公式与实验吻合得非常好。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.22),'pend11',bbSvg(`${bbLine(170,118,140,230,BB_GRAY,3)}<circle cx="140" cy="230" r="20" fill="${BB_BLUE}" stroke="var(--border-strong)"/>${bbT(170,278,'宏观弹簧振子','th')}`));
 let cont='';
 cont+=bbLine(70,402,280,402,BB_GRAY,1.5)+bbLine(70,402,70,297,BB_GRAY,1.5);
 cont+=`<path d="M70 392 C130 372 190 330 280 302" fill="none" stroke="${BB_BLUE}" stroke-width="4" stroke-linecap="round" data-tip="${esc('宏观单摆的能量可以连续减小，这条平滑曲线只表示连续变化。')}"/>`;
 cont+=bbT(175,428,'能量连续变化','th');
 add(S,seg(u,.2,.38),'cont11',bbSvg(cont,'平滑曲线只表示宏观振子能量可以连续减小。'));
 add(S,seg(u,.36,.54),'vs11',bbText(340,236,'对比','th','左边连续，右边分立。'));
 let stair='';
 stair+=bbLine(410,402,620,402,BB_GRAY,1.5)+bbLine(410,402,410,252,BB_GRAY,1.5);
 for(let n=1;n<=4;n++){
  const yy=402-150*n/4.4,on=n===3;
  stair+=bbLine(424,yy,606,yy,on?BB_ORANGE:BB_PURPLE,on?5:3,false,.8,'微观振子的能量只能取分立值。');
  stair+=bbT(404,yy,n+'ε','tiny','end');
 }
 add(S,seg(u,.38,.58),'stair11',bbSvg(stair,'微观振子的能量只能取分立值。'));
 add(S,seg(u,.58,.78),'word11',bbCard(505,190,210,72,['微观振子','能量量子化','不连续（分立）'],'这是普朗克假设与经典观念的根本不同。'));
 add(S,seg(u,.78,.94),'bridge11',bbCard(340,475,590,62,['普朗克公式与实验吻合得非常好 → 假设被实验支持','普朗克本人也曾犹豫，因为它是经典物理观念的一次突破'],'普朗克因此获得1918年诺贝尔物理学奖。'));
});
step(13,'回顾本节：黑体辐射的三条实验规律（升温各波长强度都增、峰值向短波移动、短波端归零）可以用 P∝T⁴、λmax·T=b 和光谱分布曲线概括；维恩公式和瑞利—金斯公式各自只对了一部分实验，短波端的“紫外灾难”暴露了经典理论的困难；普朗克假定微观振子的能量只能是 ε=hν 的整数倍，由此得到与实验完美吻合的公式，量子论由此迈出第一步。',(S,u)=>{
 bbWipe(S,u);
 add(S,seg(u,.06,.22),'sum12a',bbCard(170,145,270,96,['① 黑体与黑体辐射','能完全吸收、不反射','分布只由温度决定'],'带小孔的空腔可近似黑体。'));
 add(S,seg(u,.17,.32),'sum12b',bbCard(510,145,270,96,['② 三条实验规律','P∝T⁴、λmax·T=b','短波端强度归零'],'温度升高，峰值向短波移动。'));
 add(S,seg(u,.31,.47),'sum12c',bbCard(170,306,270,100,['③ 经典困难','维恩公式、瑞利—金斯公式','各对一半，短波端发散'],'“紫外灾难”逼出了新假设。'));
 add(S,seg(u,.43,.6),'sum12d',bbCard(510,306,270,100,['④ 能量子假设','ε = hν','h=6.62607015×10⁻³⁴ J·s'],'微观能量分立，公式与实验吻合。'));
 add(S,seg(u,.62,.84),'future12',bbCard(340,448,590,68,['量子论由此诞生：微观世界有自己的规律','爱因斯坦后来把能量不连续的观念推广到光本身'],'下一节将看到光电效应怎样进一步证实这一点。'));
 add(S,seg(u,.84,1),'go12',bbText(340,511,'接下来在实验台调节温度，亲手验证三条实验规律','tm','重点观察峰值移动、总功率增长和经典曲线的紫外发散。'));
});
