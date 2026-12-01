/* 分子运动速率分布规律 · 分步导览。底线：统计规律只描述大量分子；升温后分布右移、峰值下降、曲线变宽，绝不表示每个分子都变快。 */
const MSD_RED='#dc2626',MSD_ORANGE='#f97316',MSD_YELLOW='#eab308',MSD_GREEN='#059669',MSD_CYAN='#0891b2',MSD_BLUE='#2563eb',MSD_PUR='#7c3aed',MSD_GRAY='#64748b';
function msdHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function msdArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${msdHead(x2,y2,Math.atan2(dy,dx),color,7)}`;
}
registerType('msdSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('msdCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('msdCurveCompare',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
function msdT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function msdLine(x1,y1,x2,y2,color=MSD_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function msdCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function msdRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function msdWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function msdPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function msdCard(x,y,w,h,rows,tip='',extra={}){return{type:'msdCard',x,y,w,h,rows,tip,...extra}}
function msdSvg(html,tip='',extra={}){return{type:'msdSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function msdPolyline(pts,color,width=3,dash=false,tip=''){return`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
const MSD_BINS=['100以下','100～200','200～300','300～400','400～500','500～600','600～700','700～800','800～900','900以上'];
const MSD_T0=[1.4,8.1,17.0,21.4,20.4,15.1,9.2,4.5,2.0,0.9];
const MSD_T100=[0.7,5.4,11.9,17.4,18.6,16.7,12.9,7.9,4.6,3.9];

function msdGaltonSvg(u){
 let s='';
 const cx=245,top=82,bottom=358;
 s+=`<rect x="72" y="55" width="350" height="388" rx="18" fill="var(--surface1)" stroke="${MSD_CYAN}" stroke-width="2"/>`;
 s+=`<path d="M212 55 L278 55 L266 88 L224 88 Z" fill="var(--surface)" stroke="${MSD_GRAY}" stroke-width="1.5"/>`+msdT(cx,40,'伽尔顿板（示意）','th');
 for(let r=0;r<7;r++)for(let c=0;c<=r;c++){
  const x=cx+(c-r/2)*42,y=105+r*29;
  s+=msdCircle(x,y,3.2,MSD_GRAY,'','铁钉。小球碰到铁钉后向左或向右带有偶然性。');
 }
 const heights=[5,14,31,54,39,20,8];
 for(let i=0;i<7;i++){
  const x=cx+(i-3)*42,bh=heights[i]*2.25;
  s+=msdLine(x-19,bottom,x-19,bottom+76,MSD_GRAY,1.2)+msdLine(x+19,bottom,x+19,bottom+76,MSD_GRAY,1.2);
  s+=`<rect x="${x-17}" y="${bottom+76-bh}" width="34" height="${bh}" rx="4" fill="${MSD_BLUE}" opacity=".42" data-tip="${esc('槽内小球多少表示落入该槽的次数。')}"/>`;
 }
 s+=msdLine(90,bottom+76,405,bottom+76,MSD_GRAY,2);
 const f=E(seg(u,.18,.9));
 const path=[[245,62],[226,112],[263,143],[236,177],[270,211],[244,246],[259,285],[246,322],[246,382]];
 const pos=(()=>{let total=0,lens=[];for(let i=0;i<path.length-1;i++){const l=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);lens.push(l);total+=l}let d=f*total;for(let i=0;i<lens.length;i++){if(d<=lens[i]){const k=d/lens[i];return[path[i][0]+(path[i+1][0]-path[i][0])*k,path[i][1]+(path[i+1][1]-path[i][1])*k]}d-=lens[i]}return path.at(-1)})();
 s+=msdPolyline(path,MSD_ORANGE,2.2,true,'一条小球路径：每次碰撞后的左右结果都无法事先确定。')+msdCircle(pos[0],pos[1],7,MSD_ORANGE,'var(--surface)','橙色小球：落入哪个狭槽是随机事件。');
 s+=`<rect x="448" y="105" width="180" height="126" rx="13" fill="var(--surface1)" stroke="${MSD_ORANGE}" stroke-width="2"/>`+msdT(538,135,'一个小球','th')+msdT(538,166,'落入哪一槽？','tm')+msdT(538,196,'无法事先确定','th')+msdT(538,220,'随机事件','ts');
 s+=`<rect x="448" y="258" width="180" height="146" rx="13" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="2"/>`+msdT(538,288,'大量小球','th')+msdT(538,318,'中间多，两头少','th')+msdT(538,348,'重复实验分布相似','tm')+msdT(538,376,'整体有规律','ts');
 return s;
}
function msdCoinSvg(){
 let s='';
 s+=`<rect x="58" y="88" width="230" height="300" rx="16" fill="var(--surface1)" stroke="${MSD_ORANGE}" stroke-width="2"/>`+msdT(173,118,'少数几次：偶然性明显','th');
 const tosses=[['正','反','正','反'],['反','反','正','反'],['正','正','反','正']];
 tosses.forEach((row,r)=>{
  s+=msdT(86,158+r*65,'第'+(r+1)+'轮','tm','start');
  row.forEach((z,c)=>{s+=msdCircle(142+c*35,158+r*65,13,z==='正'?MSD_YELLOW:MSD_GRAY,'var(--surface)',z+'面朝上；每一次都不能事先确定。')+msdT(142+c*35,158+r*65,z,'tiny')});
 });
 s+=msdT(173,355,'4枚硬币每次都有偶然结果','tm');
 s+=`<rect x="335" y="88" width="290" height="300" rx="16" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="2"/>`+msdT(480,118,'大量汇总趋近的典型分布','th');
 const vals=[1,4,6,4,1],x0=382,y0=330;
 for(let i=0;i<5;i++){
  const h=vals[i]*29,x=x0+i*42;
  s+=`<rect x="${x-15}" y="${y0-h}" width="30" height="${h}" rx="4" fill="${MSD_BLUE}" opacity=".46"/>`+msdT(x,y0+18,i+'枚','ts')+msdT(x,y0-h-13,vals[i]+'/16','tiny');
 }
 s+=msdLine(360,y0,600,y0,MSD_GRAY,1.4)+msdT(480,372,'0～4枚正面朝上：中间结果更多','tm');
 s+=msdT(340,440,'个人 10 次可能起伏很大；小组、大组、全班数据更稳定','th','middle','教材复习活动要求比较个人、小组、大组和全班数据。');
 return s;
}
function msdGasSvg(){
 let s='';
 s+=`<rect x="55" y="78" width="570" height="345" rx="20" fill="#e0f2fe" stroke="${MSD_CYAN}" stroke-width="2.5"/>`+msdT(340,54,'气体分子运动图景（夸大示意）','th');
 for(let i=0;i<28;i++){
  const x=92+msdRand(i)*495,y=112+msdRand(i+40)*260,a=msdRand(i+80)*Math.PI*2,l=24+msdRand(i+100)*30;
  const x2=Math.max(66,Math.min(614,x+Math.cos(a)*l)),y2=Math.max(89,Math.min(412,y+Math.sin(a)*l));
  s+=msdLine(x,y,x2,y2,MSD_BLUE,1.3,true,.45,'短线表示碰撞前的一段匀速直线运动，不是完整轨迹。')+msdCircle(x,y,4.2,MSD_BLUE,'','圆点表示气体分子；分子间距和分子大小不按真实比例。',.9);
 }
 s+=`<rect x="84" y="443" width="160" height="78" rx="12" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="1.8"/>`+msdT(164,469,'间距大','th')+msdT(164,497,'约为分子直径10倍','ts');
 s+=`<rect x="260" y="443" width="160" height="78" rx="12" fill="var(--surface1)" stroke="${MSD_GREEN}" stroke-width="1.8"/>`+msdT(340,469,'作用力弱','th')+msdT(340,497,'除碰撞外近似匀速直线','ts');
 s+=`<rect x="436" y="443" width="160" height="78" rx="12" fill="var(--surface1)" stroke="${MSD_ORANGE}" stroke-width="1.8"/>`+msdT(516,469,'速率量级大','th')+msdT(516,497,'氧气表中有几百 m/s','ts');
 return s;
}
function msdDirectionSvg(){
 let s='';
 s+=`<rect x="55" y="88" width="280" height="310" rx="17" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="2"/>`+msdT(195,116,'某一时刻：各方向都有','th');
 const cx=195,cy=245;
 for(let i=0;i<18;i++){
  const a=i*Math.PI*2/18,r1=20,r2=82;
  s+=msdArrowSvg(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,i%2?MSD_BLUE:MSD_CYAN,2);
 }
 s+=msdCircle(cx,cy,8,MSD_ORANGE,'var(--surface)','中心只是观察参考点，不表示分子被固定在中心。')+msdT(cx,365,'向各方向运动的机会均等','tm');
 s+=`<rect x="365" y="88" width="260" height="310" rx="17" fill="var(--surface1)" stroke="${MSD_RED}" stroke-width="2"/>`+msdT(495,116,'碰撞频繁：速度不断改变','th');
 const pts=[[415,175],[470,148],[532,183],[462,220],[545,257],[478,304],[560,342]];
 s+=msdPolyline(pts,MSD_RED,3.2,false,'折线表示一个分子因碰撞而不断改变速度大小和方向；折点是教学化碰撞位置。');
 pts.forEach((p,i)=>s+=msdCircle(p[0],p[1],i?4:6,MSD_ORANGE,'',i?'同一分子碰撞后到达的位置。':'被跟踪的一个分子。'));
 s+=msdT(495,374,'橙色圆点：同一分子的先后位置','tm');
 s+=msdT(340,448,'“各方向数目几乎相等”是对大量分子而言，实际数目可有微小差别','th');
 return s;
}
function msdTableSvg(){
 let s='';
 const x0=60,y0=88,w=570,rh=43,cw=w/10;
 s+=msdT(340,54,'氧气分子的速率分布（教材数据，单位：%）','th');
 s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${rh*3}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(let j=1;j<10;j++)s+=msdLine(x0+j*cw,y0,x0+j*cw,y0+rh*3,MSD_GRAY,.8,false,.45);
 for(let i=1;i<3;i++)s+=msdLine(x0,y0+i*rh,x0+w,y0+i*rh,MSD_GRAY,.9,false,.55);
 for(let j=0;j<10;j++){
  const x=x0+(j+.5)*cw;
  s+=msdT(x,y0+15,MSD_BINS[j],'tiny')+msdT(x,y0+33,'m/s','tiny');
  const c0=j===3?MSD_BLUE:'var(--text)',c100=j===4?MSD_RED:'var(--text)';
  s+=`<text class="${j===3?'th':'tm'}" x="${x}" y="${y0+rh+22}" text-anchor="middle" dominant-baseline="central" fill="${c0}">${MSD_T0[j].toFixed(1)}</text>`;
  s+=`<text class="${j===4?'th':'tm'}" x="${x}" y="${y0+2*rh+22}" text-anchor="middle" dominant-baseline="central" fill="${c100}">${MSD_T100[j].toFixed(1)}</text>`;
 }
 s+=msdT(52,y0+rh+22,'0 ℃','tm','end')+msdT(52,y0+2*rh+22,'100 ℃','tm','end');
 s+=`<rect x="70" y="267" width="245" height="105" rx="12" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="2"/>`+msdT(192,296,'0 ℃最多','th')+msdT(192,327,'300～400 m/s','th')+msdT(192,354,'占 21.4%','tm');
 s+=`<rect x="365" y="267" width="245" height="105" rx="12" fill="var(--surface1)" stroke="${MSD_RED}" stroke-width="2"/>`+msdT(487,296,'100 ℃最多','th')+msdT(487,327,'400～500 m/s','th')+msdT(487,354,'占 18.6%','tm');
 s+=msdT(340,418,'100 ℃时高速尾部总比例增大：600 m/s 以上由 16.6% 增至 29.3%','th');
 s+=msdT(340,448,'但低速分子并没有消失：100 ℃仍有 0.7% 在 100 m/s 以下','tm');
 return s;
}
function msdHistSvg(){
 let s='';
 const x0=72,y0=390,cw=53,scale=10.2;
 s+=msdT(340,48,'“中间多、两头少”：两组柱高都是教材百分比','th');
 for(let j=0;j<10;j++){
  const x=x0+j*cw,h0=MSD_T0[j]*scale,h1=MSD_T100[j]*scale;
  s+=`<rect x="${x+2}" y="${y0-h0}" width="21" height="${h0}" rx="3" fill="${MSD_BLUE}" opacity=".58" data-tip="${esc('0 ℃ '+MSD_BINS[j]+' m/s：'+MSD_T0[j].toFixed(1)+'%')}"/>`;
  s+=`<rect x="${x+26}" y="${y0-h1}" width="21" height="${h1}" rx="3" fill="${MSD_RED}" opacity=".58" data-tip="${esc('100 ℃ '+MSD_BINS[j]+' m/s：'+MSD_T100[j].toFixed(1)+'%')}"/>`;
  if(j%2===1||j===0||j===9)s+=msdT(x+25,y0+18,MSD_BINS[j].replace('～','-'),'tiny');
 }
 s+=msdLine(x0,y0,620,y0,MSD_GRAY,1.5)+msdT(625,y0+18,'速率','ts','end')+msdT(76,72,'占比','ts','start');
 s+=msdLine(455,75,485,75,MSD_BLUE,7)+msdT(500,75,'0 ℃','tm','start')+msdLine(455,98,485,98,MSD_RED,7)+msdT(500,98,'100 ℃','tm','start');
 const x3=x0+3*cw+13,x4=x0+4*cw+37;
 s+=msdCircle(x3,y0-MSD_T0[3]*scale,6,MSD_BLUE,'var(--surface)','0 ℃峰值区间：300～400 m/s，占21.4%。')+msdCircle(x4,y0-MSD_T100[4]*scale,6,MSD_RED,'var(--surface)','100 ℃峰值区间：400～500 m/s，占18.6%。');
 s+=msdArrowSvg(x3+18,y0-MSD_T0[3]*scale-15,x4-13,y0-MSD_T100[4]*scale-14,MSD_ORANGE,2.6)+msdT(388,128,'峰值区间右移','th');
 s+=msdT(340,462,'大多数分子速率居中；速率很大或很小的分子都少','th');
 return s;
}
function msdMaxwell(v,T){
 return v*v*Math.pow(T,-1.5)*Math.exp(-v*v/(500*T));
}
function msdCurveStat(T){
 let peak=0,pv=0,area=0;
 for(let v=0;v<=2000;v+=2){
  const f=msdMaxwell(v,T);area+=f*2;
  if(f>peak){peak=f;pv=v}
 }
 const half=peak/2;let left=0,right=2000,seen=false;
 for(let v=0;v<=2000;v+=1){
  const f=msdMaxwell(v,T);
  if(!seen&&f>=half){left=v;seen=true}
  if(seen&&v>pv&&f<half){right=v;break}
 }
 return{peak,pv,area,halfWidth:right-left,halfLeft:left,halfRight:right};
}
function msdCurveParts(){
 const x0=82,x1=612,y0=395,h=280;
 const X=v=>x0+(x1-x0)*v/950,Y=z=>y0-z;
 const st0=msdCurveStat(273),st100=msdCurveStat(373);
 const sc=h*.78/st0.peak;
 const pts0=[],pts1=[];
 for(let v=1;v<=950;v+=8){pts0.push([X(v),Y(msdMaxwell(v,273)*sc)]);pts1.push([X(v),Y(msdMaxwell(v,373)*sc)])}
 return{pts0,pts1,X,Y,p0:st0.pv,p100:st100.pv,y0,x0,x1,height0:st0.peak*sc,height100:st100.peak*sc,width0:st0.halfWidth,width100:st100.halfWidth,area0:st0.area,area100:st100.area,peakHeightRatio:st100.peak/st0.peak,areaRatio:st100.area/st0.area};
}
function msdCurveSvg(){
 const q=msdCurveParts();
 let s='';
 s+=msdT(340,46,'温度升高：分布整体向速率大的方向移动','th');
 s+=msdLine(q.x0,q.y0,q.x1,q.y0,MSD_GRAY,1.5)+msdHead(q.x1,q.y0,0,MSD_GRAY,6)+msdLine(q.x0,q.y0,q.x0,98,MSD_GRAY,1.5)+msdHead(q.x0,98,-Math.PI/2,MSD_GRAY,6);
 for(const v of [200,400,600,800]){const x=q.X(v);s+=msdLine(x,q.y0,x,q.y0+7,MSD_GRAY,1)+msdT(x,q.y0+22,String(v),'tiny')}
 s+=msdT(625,q.y0+22,'v/(m·s⁻¹)','ts','end')+msdT(66,105,'比例','ts','end');
 s+=msdPolyline(q.pts0,MSD_BLUE,3.6,false,'0 ℃平滑曲线：根据速率分布形状连续化绘制的教学示意。');
 s+=msdPolyline(q.pts1,MSD_RED,3.6,false,'100 ℃平滑曲线：整体右移、峰值下降、曲线变宽。');
 const xp0=q.X(q.p0),xp1=q.X(q.p100);
 const f0=msdMaxwell(q.p0,273),f1=msdMaxwell(q.p100,373),sc=q.height0/f0;
 const yp0=q.Y(f0*sc),yp1=q.Y(f1*sc);
 s+=msdCircle(xp0,yp0,6,MSD_BLUE,'var(--surface)','0 ℃曲线峰值。')+msdCircle(xp1,yp1,6,MSD_RED,'var(--surface)','100 ℃曲线峰值比 0 ℃低，并向右移动。');
 s+=msdLine(xp0,yp0,xp0,q.y0,MSD_BLUE,1.4,true,.7)+msdLine(xp1,yp1,xp1,q.y0,MSD_RED,1.4,true,.7);
 s+=msdArrowSvg(xp0+12,yp0-20,xp1-13,yp1-19,MSD_ORANGE,3)+msdT(390,119,'右移 · 峰低 · 变宽','th');
 s+=msdLine(438,82,468,82,MSD_BLUE,5)+msdT(483,82,'0 ℃','tm','start')+msdLine(438,105,468,105,MSD_RED,5)+msdT(483,105,'100 ℃','tm','start');
 s+=msdT(340,447,'不是每个分子都变快：两条曲线始终重叠，低速尾部仍在','th','middle','温度升高改变的是大量分子的统计分布和平均速率。');
 return{html:s,p0:q.p0,p100:q.p100,xp0,xp1,yp0,yp1,width0:q.width0,width100:q.width100,height0:q.height0,height100:q.height100,area0:q.area0,area100:q.area100,peakHeightRatio:q.peakHeightRatio,areaRatio:q.areaRatio};
}
function msdSingleSvg(){
 let s='';
 s+=`<rect x="58" y="82" width="270" height="300" rx="16" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="2"/>`+msdT(193,111,'一个分子：无法预言','th');
 const pts=[];for(let i=0;i<12;i++)pts.push([88+i*20,250-msdRand(i+300)*130]);
 s+=msdPolyline(pts,MSD_ORANGE,3,false,'折线表示一个分子在不同时刻速率的偶然变化；不是空间轨迹。');
 pts.forEach((p,i)=>{if(i%2===0)s+=msdCircle(p[0],p[1],4,MSD_ORANGE)});
 s+=msdLine(88,250,298,250,MSD_GRAY,1)+msdT(193,282,'速率忽大忽小','tm')+msdT(193,315,'下一刻不能由分布律预言','ts')+msdT(193,350,'少数分子也不服从“平均值”','ts');
 s+=`<rect x="360" y="82" width="265" height="300" rx="16" fill="var(--surface1)" stroke="${MSD_RED}" stroke-width="2"/>`+msdT(492,111,'大量分子：分布稳定','th');
 for(let i=0;i<95;i++){
  const x=388+msdRand(i+500)*205,r=msdRand(i+600),y=325-190*Math.exp(-Math.pow((r-.48)/.22,2));
  s+=msdCircle(x,y,2.6,MSD_BLUE,'','圆点表示大量分子的速率统计；位置只用于显示中间多、两头少。',.75);
 }
 s+=msdT(492,354,'整体呈稳定分布','tm');
 s+=msdT(340,433,'统计规律的对象是“大量”，不是某一个、也不是少数几个','th');
 return s;
}
function msdImpactDerivationSvg(){
 let s='';
 const wallX=475,moleculeR=9;
 s+=`<rect x="${wallX}" y="75" width="34" height="330" rx="8" fill="${MSD_GRAY}" opacity=".72"/>`+msdT(492,432,'器壁','tm');
 const y=205,x1=145,x2=wallX-moleculeR;
 s+=msdArrowSvg(x1,y,x2,y,MSD_BLUE,4)+msdT(260,y-28,'碰前速度 v，动量 +mv','th');
 s+=msdArrowSvg(x2,y+62,x1,y+62,MSD_RED,4)+msdT(268,y+36,'碰后速度方向反向，动量 −mv','th');
 s+=msdCircle(x2,y,moleculeR,MSD_ORANGE,'var(--surface)','与器壁正碰的一个气体分子；圆球右边缘与器壁左边缘接触，碰撞视为弹性碰撞。');
 s+=`<rect x="70" y="310" width="360" height="112" rx="13" fill="var(--surface1)" stroke="${MSD_PUR}" stroke-width="2"/>`;
 s+=msdT(250,338,'取向右为正','tm')+msdT(250,367,'分子受器壁冲量：FΔt = −mv − mv = −2mv','th')+msdT(250,397,'据牛顿第三定律，器壁受力大小：F′ = 2mv/Δt','tm');
 s+=msdT(340,452,'一次碰撞作用很短；压强不是“一个分子一直推着器壁”','th');
 return{html:s,moleculeX:x2,moleculeR,moleculeRight:x2+moleculeR,wallLeft:wallX,contactGap:wallX-(x2+moleculeR)};
}
function msdBeansSvg(){
 let s='';
 let singleContactY=322,manyLowestBottom=0;
 for(const [x,title,many,col] of [[170,'一颗豆粒',false,MSD_ORANGE],[505,'大量豆粒连续落下',true,MSD_BLUE]]){
  s+=`<rect x="${x-132}" y="88" width="264" height="320" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+msdT(x,116,title,'th');
  s+=`<circle cx="${x}" cy="255" r="38" fill="var(--surface)" stroke="${MSD_GRAY}" stroke-width="2"/>`;
  const ang=many?-Math.PI/2:-Math.PI/2+(msdRand(8)-.5)*1.3;
  s+=msdLine(x,255,x+Math.cos(ang)*29,255+Math.sin(ang)*29,MSD_RED,2.5)+msdCircle(x,255,3,MSD_RED);
  if(many){
   const sx=x+54;
   for(let i=0;i<24;i++){
    const xx=sx-6+msdRand(i)*12,yy=i===23?318:130+i*7.7+msdRand(i+9)*7;
    manyLowestBottom=Math.max(manyLowestBottom,yy+4);
    s+=msdCircle(xx,yy,4,col,'','豆粒模拟分子；豆粒流一直延伸到秤盘。');
   }
   for(const dx of [-9,0,9]){
    s+=msdLine(sx+dx-5,315,sx+dx,322,MSD_ORANGE,2.2)+msdLine(sx+dx,322,sx+dx+5,315,MSD_ORANGE,2.2);
   }
   s+=msdT(x-42,310,'频繁碰撞：指针较稳定','tm');
  }else{
   const sx=x-52;
   s+=msdCircle(sx,160,7,col,'var(--surface)','一颗豆粒。');
   s+=msdArrowSvg(sx,171,sx,313,col,2.4)+msdCircle(sx,318,5,col,'var(--surface)','豆粒落到秤盘表面：圆点底边与秤盘接触。',.82);
   s+=msdLine(sx-7,314,sx,322,MSD_RED,2.2)+msdLine(sx,322,sx+7,314,MSD_RED,2.2);
   s+=msdT(x+38,310,'一下撞击：压力小且短','tm');
  }
  s+=`<path d="M${x-75} 322 L${x+75} 322 L${x+64} 342 L${x-64} 342 Z" fill="var(--surface)" stroke="${MSD_GRAY}" stroke-width="2"/>`+msdT(x,363,'台秤','tm');
 }
 s+=msdT(340,430,'大量分子的不断撞击，总效果表现为连续、均匀的压力','th');
 return{html:s,panTopY:322,singleContactY,manyLowestBottom,singleContactGap:322-singleContactY,manyContactGap:322-manyLowestBottom};
}
function msdPressureFactorsSvg(){
 let s='';
 s+=`<rect x="52" y="90" width="270" height="300" rx="16" fill="var(--surface1)" stroke="${MSD_RED}" stroke-width="2"/>`+msdT(187,118,'平均速率更大','th')+msdT(187,146,'温度更高，热运动更剧烈','tm');
 for(let i=0;i<10;i++){const y=180+i*15;s+=msdArrowSvg(92,y,255-msdRand(i)*40,y,MSD_RED,2.4)}
 s+=msdT(187,352,'单位面积碰撞作用更强','tm');
 s+=`<rect x="358" y="90" width="270" height="300" rx="16" fill="var(--surface1)" stroke="${MSD_BLUE}" stroke-width="2"/>`+msdT(493,118,'数密度更大','th')+msdT(493,146,'单位体积内分子数更多','tm');
 for(let i=0;i<24;i++){const x=390+msdRand(i+50)*205,y=176+msdRand(i+90)*145;s+=msdCircle(x,y,5,MSD_BLUE,'','分子数密度示意。',.82)}
 s+=msdT(493,352,'单位时间撞壁次数更多','tm');
 s+=msdArrowSvg(286,246,354,246,MSD_GRAY,3)+msdT(340,431,'两方面共同影响器壁受到的平均作用力','th')
 return s;
}
function msdSummarySvg(){
 let s='';
 const rows=[
  ['统计规律','大量随机事件整体有规律','不能预言单个结果',MSD_BLUE],
  ['速率分布','中间多、两头少','0/100 ℃峰值区间不同',MSD_PUR],
  ['温度升高','分布右移、峰低、变宽','并非每个分子都变快',MSD_RED],
  ['气体压强','大量分子频繁撞壁','单个间断，大量连续均匀',MSD_ORANGE]
 ];
 rows.forEach((r,i)=>{const x=145+(i%2)*390,y=145+Math.floor(i/2)*155;s+=`<rect x="${x-125}" y="${y-58}" width="250" height="116" rx="14" fill="var(--surface1)" stroke="${r[3]}" stroke-width="2"/>`+msdT(x,y-28,r[0],'th')+msdT(x,y+2,r[1],'tm')+msdT(x,y+32,r[2],'ts')});
 s+=msdT(340,486,'判断一句话，先问：说的是大量分子，还是某一个分子？','th');
 return s;
}

chapter('1 · 偶然中的规律');
step(13,'伽尔顿板上部规则地钉有铁钉，下部隔成等宽狭槽。从顶部入口投入一个小球时，小球落入哪个狭槽是偶然的；投入大量小球后，靠近入口的狭槽内小球多，远离入口的狭槽内小球少。重复实验，分布情况遵从一定规律：单个结果不能预言，大量结果整体却稳定。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'galton1',msdSvg(msdGaltonSvg(u),'伽尔顿板为教学示意，重点是一个小球偶然、大量小球有规律。'),.06,.52);
 msdPut(S,u,'def1',msdCard(340,505,600,64,['必然事件一定出现，不可能事件一定不出现，随机事件可能出现也可能不出现','大量随机事件的整体往往会表现出一定的规律性，这种规律叫作统计规律'],'定义按教材。',{stroke:MSD_BLUE,bold:true,gap:24}),.62,.94);
});
step(12,'教材在本章复习活动中安排投掷 4 枚硬币的统计：每一轮哪几枚正面朝上无法预言，个人只投 10 次时数据可能起伏很大；把小组、大组、全班的数据汇总后，0～4 枚正面朝上的次数分布会呈现较稳定的规律。统计规律不是消灭偶然性，而是在大量偶然事件中显现整体确定性。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'coin2',msdSvg(msdCoinSvg(),'硬币活动来自本章“复习与提高”，用于补充理解统计规律。'),.08,.55);
 msdPut(S,u,'key2',msdCard(340,500,600,58,['少量结果：偶然性明显，不能硬找规律','大量结果：整体分布稳定，统计规律才有意义'],'这是理解速率分布的前提。',{stroke:MSD_ORANGE,bold:true}),.64,.93);
});

chapter('2 · 气体分子怎样运动');
step(13,'气体分子间距离比较大，教材指出约为分子直径的 10 倍，分子本身相对空隙很小，可视为质点；分子间作用力很弱，通常认为气体分子除了相互碰撞或与器壁碰撞外，不受力而做匀速直线运动，因而气体能充满整个容器。氧气分子的速率表还显示，分子速率可达几百米每秒量级。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'gas3',msdSvg(msdGasSvg(),'分子大小、间距和速度都为夸大示意。'),.08,.55);
});
step(12,'气体分子虽然比液体稀疏，但数密度仍然巨大，分子之间频繁碰撞，每个分子的速度大小和方向频繁改变，运动杂乱无章。在某一时刻，向着任何方向运动的分子都有；对大量分子来说，向各个方向运动的分子数目几乎相等，微小差别可以忽略。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'dir4',msdSvg(msdDirectionSvg(),'箭头只表示某时刻的运动方向分布，不表示所有分子从同一点出发。'),.08,.56);
 msdPut(S,u,'note4',msdCard(340,493,600,58,['单个分子：速度大小和方向频繁改变','大量分子：各方向运动机会均等，数目几乎相等'],'“几乎相等”不能套用到少数分子。',{stroke:MSD_BLUE,bold:true}),.62,.93);
});

chapter('3 · 速率分布与温度');
step(14,'尽管分子速率有大有小，大量分子的速率却按一定规律分布。教材给出氧气分子在 0 ℃和 100 ℃的速率分布表：两种温度下都呈“中间多、两头少”。0 ℃时 300～400 m/s 区间比例最大，为 21.4%；100 ℃时 400～500 m/s 区间比例最大，为 18.6%。表中每个百分比都是该速率区间分子数占总分子数的百分比。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'table5',msdSvg(msdTableSvg(),'表格数值逐项按教材氧气分子速率分布表。'),.06,.62);
 msdPut(S,u,'read5',msdCard(340,506,600,50,['先找峰值区间，再看高速尾部和低速尾部','表格说的是大量分子的比例，不是某一个分子的速率'],'读表顺序。',{stroke:MSD_PUR,bold:true}),.7,.94);
});
step(13,'把表格画成图象，可以直观看到“中间多、两头少”：大部分分子的速率居中，速率很大或很小的分子都少。100 ℃时高速分子比例较多，分子的平均速率比 0 ℃大，因此可以更剧烈地说成分子热运动更剧烈；但低温下仍有少量高速分子，高温下也仍有低速分子。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'hist6',msdSvg(msdHistSvg(),'柱形高度逐项取教材数据。'),.08,.6);
 msdPut(S,u,'shape6',msdCard(340,500,600,54,['形状：中间多、两头少','升温后：高速比例增加，平均速率增大；低速分子并未消失'],'这两条要同时说完整。',{stroke:MSD_BLUE,bold:true}),.65,.94);
});
step(14,'用平滑曲线表示分布形状时，温度升高使曲线整体向速率大的方向移动；同时峰值下降、曲线变宽。底线是方向不能画反：不是向左移，也不是变得更高更窄。它表示高速分子比例增多、低速分子比例减少、平均速率增大；绝不表示原来每个分子的速率都按同一幅度增加。',(S,u)=>{
 msdWipe(S,u);
 const q=msdCurveSvg();
 msdPut(S,u,'curve7',{type:'msdCurveCompare',html:q.html,tip:'平滑曲线为教学化连续示意；右移、峰低、变宽是本图底线。',x:0,y:0,w:680,h:570,peak0:q.p0,peak100:q.p100,xPeak0:q.xp0,xPeak100:q.xp1,yPeak0:q.yp0,yPeak100:q.yp1,width0:q.width0,width100:q.width100,height0:q.height0,height100:q.height100,area0:q.area0,area100:q.area100,peakHeightRatio:q.peakHeightRatio,areaRatio:q.areaRatio},.08,.6);
 msdPut(S,u,'warn7',msdCard(340,505,600,52,['温度升高 = 分布和平均值改变，≠ 每个分子都变快','曲线右移、峰值下降、变宽，三个特征不能画反'],'本知识点最重要的一条底线。',{stroke:MSD_RED,bold:true}),.66,.94);
});
step(13,'统计规律只能描述大量分子的整体，不能预言某一个分子下一刻的速率。即使温度升高，分布曲线仍然覆盖很宽的速率范围：高温气体中有低速分子，低温气体中也有高速分子。对某一个或少数几个分子谈“符合分布”没有意义；分布律回答的是大量分子中各速率区间大约占多少。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'single8',msdSvg(msdSingleSvg(),'左侧折线是速率随时间变化的示意，不是空间轨迹。'),.08,.56);
 msdPut(S,u,'bottom8',msdCard(340,499,600,58,['统计规律：对大量分子有意义','单个或少数分子：速率具有偶然性，无法由分布律预言'],'这是最容易丢分的边界。',{stroke:MSD_RED,bold:true}),.64,.93);
});

chapter('4 · 气体压强的微观解释');
step(14,'从分子动理论看，气体压强源于分子的热运动。气体分子飞到器壁时与器壁碰撞，可视为弹性碰撞。以正碰为例，取向右为正，分子碰前动量为 +mv，碰后为 −mv，分子受到器壁的冲量为 −2mv；根据牛顿第三定律，器壁受到分子大小为 2mv/Δt 的平均作用力。斜碰也可用同样思路分析。',(S,u)=>{
 msdWipe(S,u);
 const q9=msdImpactDerivationSvg();
 msdPut(S,u,'impact9',msdSvg(q9.html,'公式只针对与器壁正碰的单个分子；斜碰同理分解分析。',{moleculeRight:q9.moleculeRight,wallLeft:q9.wallLeft,contactGap:q9.contactGap}),.08,.58);
 msdPut(S,u,'formula9',msdCard(340,507,600,50,['碰撞给器壁作用力，是压强的微观来源','教材说明：气体压强公式的统计推导，中学阶段不作要求'],'不超纲定量。',{stroke:MSD_PUR,bold:true}),.7,.94);
});
step(13,'单个分子的撞击是间断、不均匀的，为什么器壁受到的力却稳定？教材用豆粒模拟：一颗豆粒落到台秤上，压力很小、作用时间很短；把 100 颗或更多豆粒从相同高度均匀连续倒下，大量豆粒频繁碰撞秤盘，就产生持续、均匀的压力。气体分子数量巨大且不断撞击器壁，总效果同样表现为连续、均匀。',(S,u)=>{
 msdWipe(S,u);
 const q10=msdBeansSvg();
 msdPut(S,u,'beans10',msdSvg(q10.html,'豆粒实验是类比模拟，不能说豆粒就是分子。',{panTopY:q10.panTopY,singleContactY:q10.singleContactY,manyLowestBottom:q10.manyLowestBottom,singleContactGap:q10.singleContactGap,manyContactGap:q10.manyContactGap}),.08,.56);
 msdPut(S,u,'press10',msdCard(340,500,600,84,['单个分子：间断、不均匀','大量分子：频繁碰撞，总作用连续、均匀','器壁单位面积受到的压力，就是气体压强'],'压强定义和微观图景按教材。',{stroke:MSD_ORANGE,bold:true}),.62,.93);
});
step(13,'从微观角度看，影响器壁平均作用的有两方面：一方面，气体分子平均速率越大，单位面积上分子与器壁碰撞时对器壁的作用越大；温度升高意味着分子热运动更剧烈。另一方面，分子的数密度越大，单位时间内与单位面积器壁碰撞的分子数越多，平均作用力也较大。教材在这里只要求定性理解，不要求推导压强公式。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'factor11',msdSvg(msdPressureFactorsSvg(),'箭头长短只表示定性趋势，不是压强定量公式。'),.08,.56);
 msdPut(S,u,'limit11',msdCard(340,500,600,84,['平均速率越大：单次碰撞作用越强','数密度越大：单位时间撞壁次数越多','本节只定性说明，不推导压强公式'],'按教材处理深度。',{stroke:MSD_BLUE,bold:true}),.62,.93);
});
step(14,'本节的主线可以浓缩为四句话：大量随机事件整体表现统计规律；大量气体分子的速率呈“中间多、两头少”分布；温度升高使分布向速率大的方向移动、峰值下降且曲线变宽，但不是每个分子都变快；气体压强来自大量分子频繁撞击器壁，单个撞击间断，大量撞击总效果连续而均匀。接下来在实验台亲手调温度、抽样分子并观察撞壁。',(S,u)=>{
 msdWipe(S,u);
 msdPut(S,u,'sum12',msdSvg(msdSummarySvg(),'总结卡。'),.08,.5);
 msdPut(S,u,'end12',msdCard(340,523,600,40,['先分清“大量分子的统计规律”与“单个分子的偶然性”'],'带着这个问题进入实验台。',{stroke:MSD_RED,bold:true}),.72,.95);
});
