/* 多用电表操作台：换挡、接线、机械调零、欧姆调零和读数都按所接电路计算。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 const RED='#dc2626',BLACK='#1f2937',BLUE='#2563eb',GREEN='#059669',AMBER='#d97706',PURPLE='#7c3aed',CYAN='#0891b2',GRAY='#64748b';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const pol=(cx,cy,r,deg)=>{const a=deg*Math.PI/180;return[cx+r*Math.cos(a),cy-r*Math.sin(a)]};
 const arcPts=(cx,cy,r,a1=170,a2=10,n=48)=>{const p=[];for(let i=0;i<=n;i++)p.push(pol(cx,cy,r,a1+(a2-a1)*i/n));return p.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')};
 const metric=(k,v,tip='')=>`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const line=(x1,y1,x2,y2,color,width=2.5,tip='',dash=false,op=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const poly=(pts,color,width=3,tip='',dash=false,op=1)=>`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const rect=(x,y,w,h,fill,tip='',rx=8,op=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const circ=(x,y,r,fill,tip='',op=1,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" ${extra.includes('stroke=')?'':'stroke="var(--border-strong)"'} ${extra}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const head=(x,y,ang,color,size=7,op=1)=>{const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}" opacity="${op}"/>`};
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';
  const ux=dx/len,uy=dy/len,bx=x2-9*ux,by=y2-9*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}/>${dash?'':head(x2,y2,Math.atan2(dy,dx),color,7)}</g>${label?xText(x2+lx,y2+ly,label,'ts','middle',tip):''}`;
 }
 function sci(v,unit){
  if(!Number.isFinite(v))return'∞ '+unit;
  const a=Math.abs(v);
  if(a>0&&a<.01){const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);return m.toFixed(2)+'×10^'+e+' '+unit}
  return xf(v)+' '+unit;
 }
 const RANGES={
  off:{label:'OFF',cat:'off'},'dcv2.5':{label:'DCV 2.5 V',cat:'dcv',max:2.5},'dcv10':{label:'DCV 10 V',cat:'dcv',max:10},'dcv50':{label:'DCV 50 V',cat:'dcv',max:50},
  'dca50m':{label:'DCA 50 mA',cat:'dca',max:.05},'dca500m':{label:'DCA 500 mA',cat:'dca',max:.5},
  'ohm1':{label:'Ω×1',cat:'ohm',mult:1},'ohm10':{label:'Ω×10',cat:'ohm',mult:10},'ohm100':{label:'Ω×100',cat:'ohm',mult:100},'acv500':{label:'ACV 500 V',cat:'acv',max:500}
 };
 let target='voltage',range='off',probe='none',mechZero=false,powered=true,fuse=false,ohmZeroed={},message='先机械调零，再选挡并接表笔。';
 const restF=()=>mechZero?0:.025;
 const cat=()=>RANGES[range].cat;
 const isOhm=()=>cat()==='ohm';
 const needleAngle=f=>170-160*clampN(f,0,1);
 function ohmScaleValue(f,mult){if(f<=.006)return Infinity;return 15*(1-f)/f*mult}
 function ohmFraction(rx,mult,zeroed){const ri=15*mult,ideal=ri/(ri+rx);return clampN(ideal-(zeroed?0:.08),0,1)}
 function resistorReading(rx,mult,zeroed){return ohmScaleValue(ohmFraction(rx,mult,zeroed),mult)}
 function measure(){
  const rg=RANGES[range],zero=!!ohmZeroed[range];
  let out={f:restF(),display:'—',truth:'—',state:'表笔未接入',tone:GRAY,formula:'',warning:'',scale:''};
  if(fuse){out.state='保险丝已熔断：必须先更换保险丝';out.tone=RED;return out}
  if(range==='off'){out.state='选择开关在 OFF，表内测量电路断开';return out}
  if(probe==='none'){out.state='表笔未接入；指针只在机械零位';return out}
  if(probe==='short'){
   if(!isOhm()){out.state='短接表笔只对欧姆挡调零有意义';out.tone=AMBER;return out}
   out.f=zero?1:.92;
   out.truth='Rx = 0 Ω';
   out.display=zero?'指向 Ω=0':'没有指到 Ω=0，需要欧姆调零';
   out.state=zero?'短接状态：已完成本挡欧姆调零':'短接状态：指针不到欧姆零点';
   out.tone=zero?GREEN:AMBER;
   out.scale='欧姆刻度';
   return out;
  }
  if(target==='voltage'){
   out.truth='灯泡电压 3.0 V';
   if(rg.cat==='dca'&&(probe==='parallelCorrect'||probe==='parallelReverse')){
    fuse=true;out.f=1;out.state='危险：电流挡内阻很小，并联后大电流触发模拟保护熔断';out.tone=RED;out.display='满偏后熔断';return out;
   }
   if(rg.cat!=='dcv'){out.state='功能挡不对：测直流电压应选直流电压挡';out.tone=AMBER;return out}
   const sign=probe==='parallelReverse'?-1:1,value=3*sign;
   const raw=value/rg.max+restF();out.f=clampN(raw,0,1);
   const read=out.f*rg.max;
   out.display=(probe==='parallelReverse'?'反向接线，指针反打；':'')+xf(read)+' V（按 '+rg.label+' 换算）';
   out.state=Math.abs(value)>rg.max?'超量程：指针满偏，应换更大量程':probe==='parallelReverse'?'红、黑表笔接反，实际会反向偏转':'接线正确：红表笔接高电势端 P';
   out.tone=Math.abs(value)>rg.max||probe==='parallelReverse'?RED:GREEN;
   out.formula='U = 3.0 V，刻度比例 = 指针读数 ÷ 50 × 量程';
   out.scale='直流均匀刻度';
   return out;
  }
  if(target==='current'){
   out.truth=probe==='seriesCorrect'?'串入电表后灯泡电流约 0.248 A（未串入时约 0.25 A）':'未串入电表时灯泡电流约 0.25 A';
   if(probe==='parallelBad'){
    if(rg.cat==='dca'){fuse=true;out.f=1;out.state='危险：电流挡直接并联到灯泡两端，模拟保护熔断；实际可能损坏电表';out.tone=RED;out.display='满偏后熔断';return out}
    if(rg.cat==='dcv'){out.state='这实际是在测电压，不是测电流';out.tone=AMBER;out.display='接法错误';return out}
    out.state='功能挡和接法都不符合测电流要求';out.tone=AMBER;return out;
   }
   if(probe!=='seriesCorrect'){out.state='测电流必须断开电路并串联接入';out.tone=AMBER;return out}
   if(rg.cat!=='dca'){out.state='功能挡不对：测直流电流应选直流电流挡';out.tone=AMBER;return out}
   const I=3/(12+.10),raw=I/rg.max+restF();out.f=clampN(raw,0,1);
   const read=out.f*rg.max;
   out.display=(read>=.1?xf(read)+' A':xf(read*1000)+' mA')+'（按 '+rg.label+' 换算）';
   out.state=I>rg.max?'超量程：指针满偏，应换更大量程':'串联正确：电流从红表笔流入';
   out.tone=I>rg.max?RED:GREEN;
   out.formula='I = 3.0 V ÷ (12 Ω + 0.10 Ω) ≈ 0.248 A';
   out.scale='直流均匀刻度';
   return out;
  }
  if(target==='resistor'){
   out.truth='定值电阻 47 Ω';
   if(!isOhm()){out.state='测电阻应选欧姆挡';out.tone=AMBER;return out}
   if(powered){fuse=true;out.f=1;out.state='危险：电阻仍带电，外部电压串入欧姆表，模拟保护熔断；实际读数无意义且可能损坏电表';out.tone=RED;out.display='读数无意义，电表受损';return out}
   const mult=rg.mult,rx=47;out.f=ohmFraction(rx,mult,zero);
   const rd=ohmScaleValue(out.f,mult);
   out.display='约 '+sci(rd,'Ω')+'（刻度数 ×'+mult+'）';
   out.state=zero?'测量有效：外部电源断开，已完成本挡欧姆调零':'未欧姆调零：本模拟中读数系统偏大';
   out.tone=zero?GREEN:AMBER;
   out.formula='本挡中值电阻 = 15×'+mult+' = '+xf(15*mult)+' Ω；Rx 越接近中值，读数越可靠';
   out.scale='欧姆反向不均匀刻度';
   return out;
  }
  if(target==='diode'){
   const forward=probe==='diodeForward';
   out.truth=forward?'二极管正向表观电阻约 80 Ω':'二极管反向电阻很大';
   if(!isOhm()){out.state='测二极管正、反向电阻应选欧姆挡';out.tone=AMBER;return out}
   const mult=rg.mult,rx=forward?80:1e6;out.f=ohmFraction(rx,mult,zero);
   const rd=ohmScaleValue(out.f,mult);
   out.display=forward?'约 '+sci(rd,'Ω')+'（正向表观值）':'接近 ∞ Ω（反向）';
   out.state=(forward?'正向：黑表笔接阳极、红表笔接阴极':'反向：红表笔接阳极、黑表笔接阴极')+(zero?'':'；但未欧姆调零');
   out.tone=zero?GREEN:AMBER;
   out.formula='二极管非线性：不同挡位测出的“电阻”不是固定值，只能比较正、反向差异';
   out.scale='欧姆反向不均匀刻度';
   return out;
  }
  return out;
 }
 function drawMeter(m){
  const x=25,y=22,w=270,h=405,cx=160,py=180,R=98;
  let s=rect(x,y,w,h,'var(--surface1)','指针式多用电表。上方为表盘，下方为选择开关和表笔插孔。',14,.85);
  s+=rect(45,44,230,151,'var(--surface)','表盘。红色是欧姆刻度，蓝色是直流电流、电压刻度。',9,1);
  s+=`<polyline points="${arcPts(cx,py,R)}" fill="none" stroke="${RED}" stroke-width="2.7"/><polyline points="${arcPts(cx,py,R*.76)}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>`;
  const ohms=[[Infinity,'∞'],[100,'100'],[50,'50'],[30,'30'],[20,'20'],[15,'15'],[10,'10'],[5,'5'],[2,'2'],[1,'1'],[0,'0']];
  for(const [rv,lab] of ohms){const f=rv===Infinity?0:15/(15+rv),a=needleAngle(f),p1=pol(cx,py,R,a),p2=pol(cx,py,R*.9,a),pt=pol(cx,py,R*1.1,a);s+=line(p1[0],p1[1],p2[0],p2[1],RED,1.2,'欧姆刻度：左端 ∞，右端 0，不均匀。')+`<text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="600" fill="${RED}">${lab}</text>`}
  for(let k=0;k<=10;k++){const f=k/10,a=needleAngle(f),p1=pol(cx,py,R*.76,a),p2=pol(cx,py,R*.67,a);s+=line(p1[0],p1[1],p2[0],p2[1],BLUE,1.1,'直流均匀刻度：0～50。');if(k%2===0){const pt=pol(cx,py,R*.57,a);s+=`<text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" dominant-baseline="central" font-size="9" fill="${BLUE}">${k*5}</text>`}}
  s+=xText(cx,62,'Ω','ts','middle','最上方红色反向不均匀刻度。');
  s+=xText(cx,104,'A-V-Ω','tiny','middle','直流电流和电压读蓝色均匀刻度。');
  const a=needleAngle(m.f),np=pol(cx,py,R*.9,a);
  s+=line(cx,py,np[0],np[1],m.tone===RED?'#ef4444':RED,3.4,'指针位置按当前接线、挡位和电路数值计算。');
  s+=circ(cx,py,6,RED,'指针转轴。');
  if(!mechZero)s+=xText(cx,232,'未机械调零','tiny','middle','使用前应先调指针定位螺丝。');
  s+=xText(75,218,'指针定位螺丝','tiny','middle','机械调零螺丝；不同于欧姆调零旋钮。');
  s+=circ(160,209,5,'var(--surface)','指针定位螺丝。使用前调节它，使无测量时指针指左侧零刻度。',1,'stroke-width="1.2"')+line(155,209,165,209,GRAY,1.1,'');
  s+=line(88,211,155,209,GRAY,1.2,'指针定位螺丝。');
  s+=circ(160,303,52,'var(--surface)','选择开关。点击下方挡位按钮，相当于旋转选择开关。',1,'stroke-width="2"');
  const angles={off:-125,'dcv2.5':-95,dcv10:-65,dcv50:-35,dca50m:-5,dca500m:25,ohm1:58,ohm10:88,ohm100:118,acv500:150};
  const ka=(angles[range]??-125)*Math.PI/180,kx=160+39*Math.cos(ka),ky=303+39*Math.sin(ka);
  s+=line(160,303,kx,ky,'var(--text)',5,'当前选择开关位置。');
  s+=circ(160,303,9,'var(--surface)','选择开关转轴。',1,'stroke-width="1.5"');
  s+=circ(224,273,10,AMBER,'欧姆调零旋钮。只有短接表笔后调节才有效。')+`<text x="224" y="273" text-anchor="middle" dominant-baseline="central" font-size="7" fill="white">Ω0</text>`;
  const knobLabs=[['OFF',-125],['V',-65],['mA',10],['Ω',88],['ACV',150]];
  for(const [lab,deg] of knobLabs){const aa=deg*Math.PI/180;s+=xText(160+66*Math.cos(aa),303+66*Math.sin(aa),lab,'tiny','middle','选择开关周围的功能区。')}
  s+=circ(104,398,9,BLACK,'黑表笔插孔。',1,'stroke="#f8fafc" stroke-width="1.5"')+circ(216,398,9,RED,'红表笔插孔。');
  s+=xText(104,418,'黑','ts','middle','黑表笔插孔。')+xText(216,418,'红','ts','middle','红表笔插孔。');
  s+=xText(160,448,RANGES[range].label,'th','middle','当前挡位。');
  return s;
 }
 function lead(x1,y1,x2,y2,color,tip=''){
  const left=x2<=535,lane=left?(color===BLACK?306:314):(color===BLACK?670:660),yb=color===BLACK?476:466,off=color===BLACK?-14:-6;
  const bend=x1+58,yy=left?92:y2+off;
  const d=`M${x1} ${y1} C${x1+24} ${y1+20} ${x1+42} ${y1+38} ${bend} ${yb} L${lane} ${yb} L${lane} ${yy} L${x2} ${yy} L${x2} ${y2}`;
  const xh=x2+(x2>400?14:-14);
  const halo=color===BLACK?`<path d="${d}" fill="none" stroke="#f8fafc" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round" opacity=".52"/><line x1="${x2}" y1="${y2}" x2="${xh}" y2="${y2}" stroke="#f8fafc" stroke-width="8" stroke-linecap="round" opacity=".52"/>`:'';
  return`${halo}<path d="${d}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".86"${tip?` data-tip="${esc(tip)}"`:''}/><line x1="${x2}" y1="${y2}" x2="${xh}" y2="${y2}" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
 }
 function shortLead(x1,y1,x2,y2,color,tip=''){
  const dir=color===BLACK?1:-1,xh=x2+dir*14;
  const yb=color===BLACK?476:466,bend=x1+58,join=x2-52;
  const d=`M${x1} ${y1} C${x1+24} ${y1+20} ${x1+42} ${y1+38} ${bend} ${yb} L${join} ${yb} C${join+28} ${yb} ${x2-28} ${y2} ${x2} ${y2}`;
  const halo=color===BLACK?`<path d="${d}" fill="none" stroke="#f8fafc" stroke-width="6.6" stroke-linecap="round" opacity=".52"/><line x1="${x2}" y1="${y2}" x2="${xh}" y2="${y2}" stroke="#f8fafc" stroke-width="8" stroke-linecap="round" opacity=".52"/>`:'';
  return`${halo}<path d="${d}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" opacity=".86"${tip?` data-tip="${esc(tip)}"`:''}/><line x1="${x2}" y1="${y2}" x2="${xh}" y2="${y2}" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
 }
 function drawLeads(){
  const red={x:216,y:398},black={x:104,y:398};
  if(probe==='none')return'';
  if(probe==='short')return shortLead(black.x,black.y,478,486,BLACK,'黑表笔与红表笔直接接触。')+shortLead(red.x,red.y,494,486,RED,'短接表笔：Rx=0，用于欧姆调零。')+circ(486,486,4,AMBER,'两支表笔的金属端直接接触。');
  const P={x:493,y:105},Q={x:577,y:105},ret={x:620,y:172},rl={x:493,y:132},rr={x:577,y:132},an={x:493,y:143},ca={x:577,y:143};
  if(target==='voltage'){
   const rp=probe==='parallelReverse'?Q:P,bp=probe==='parallelReverse'?P:Q;
   return lead(red.x,red.y,rp.x,rp.y,RED,'红表笔。')+lead(black.x,black.y,bp.x,bp.y,BLACK,'黑表笔。');
  }
  if(target==='current'){
   if(probe==='parallelBad')return lead(red.x,red.y,P.x,P.y,RED,'错误：电流挡并联到灯泡两端。')+lead(black.x,black.y,Q.x,Q.y,BLACK,'错误：电流挡并联到灯泡两端。');
   return lead(red.x,red.y,Q.x,Q.y,RED,'串联测电流：电流从红表笔流入。')+lead(black.x,black.y,ret.x,ret.y,BLACK,'黑表笔接回电路另一端。');
  }
  if(target==='resistor')return lead(red.x,red.y,rr.x,rr.y,RED,'红表笔接电阻一端。')+lead(black.x,black.y,rl.x,rl.y,BLACK,'黑表笔接电阻另一端。');
  if(target==='diode'){
   const redEnd=probe==='diodeForward'?ca:an,blackEnd=probe==='diodeForward'?an:ca;
   return lead(red.x,red.y,redEnd.x,redEnd.y,RED,'红表笔。欧姆挡内部电流从红表笔流回表内。')+lead(black.x,black.y,blackEnd.x,blackEnd.y,BLACK,'黑表笔。指针式欧姆表内部电流从黑表笔流出。');
  }
  return'';
 }
 function batt(x,y){
  let s=line(x,y-55,x,y-16,'var(--wire)',4,'电池正极引线。')+line(x,y+16,x,y+55,'var(--wire)',4,'电池负极引线。');
  s+=line(x-20,y-16,x+20,y-16,AMBER,4,'电池正极板。')+line(x-11,y+16,x+11,y+16,AMBER,2.4,'电池负极板。');
  s+=xText(x-31,y-16,'+','th','middle','电源正极，电势较高。')+xText(x-31,y+16,'−','th','middle','电源负极，电势较低。');
  return`<g data-tip="理想直流电源，输出 3.0 V。">${s}</g>`;
 }
 function zig(x1,y,x2,color=AMBER){
  const n=6,d=(x2-x1)/(n*2),pts=[[x1,y]];for(let i=1;i<n*2;i++)pts.push([x1+d*i,y+(i%2?-10:10)]);pts.push([x2,y]);return poly(pts,color,2.5,'电阻符号。');
 }
 function lamp(x,y){
  let s=circ(x,y,30,'var(--surface)','小灯泡。电阻按 12 Ω 计算。',1,'stroke-width="2"');
  s+=line(x-20,y-20,x+20,y+20,AMBER,2.2,'灯丝示意。')+line(x-20,y+20,x+20,y-20,AMBER,2.2,'灯丝示意。');
  s+=xText(x,y+45,'小灯泡 12 Ω','ts','middle','理想化电阻，正常电压 3.0 V。');
  return s;
 }
 function boardFrame(title,sub){
  return rect(322,35,330,425,'var(--surface1)','被测对象区域。',14,.55)+xText(487,58,title,'th','middle',sub)+xText(487,78,sub,'tiny','middle',sub);
 }
 function drawLampCircuit(forCurrent){
  let s=boardFrame(forCurrent?'测电流：必须串联接入':'测电压：并联在灯泡两端','电源 3.0 V · 灯泡 12 Ω');
  const complete=!forCurrent||probe!=='seriesCorrect';
  s+=batt(386,312);
  s+=poly([[386,257],[386,105],[493,105]],'var(--wire)',3.6,'电源正极到灯泡 P 端。');
  s+=line(493,105,505,105,'var(--wire)',3.6,'灯泡 P 端。')+line(565,105,577,105,'var(--wire)',3.6,'灯泡 Q 端。');
  s+=lamp(535,105);
  if(forCurrent&&probe==='seriesCorrect'){
   s+=poly([[620,172],[620,352],[386,352],[386,367]],'var(--wire)',3.6,'串联测电流时，原电路在 Q 端后断开，电流经电表回到电源。');
   s+=xText(608,139,'断开处','tiny','middle','测电流时这里断开，电表串联补上。');
   s+=line(590,130,603,144,RED,2.2,'断开处。')+line(590,144,603,130,RED,2.2,'断开处。');
  }else{
   s+=poly([[577,105],[620,105],[620,352],[386,352],[386,367]],'var(--wire)',3.6,'完整回路的返回导线。');
  }
  s+=arrow(430,105,488,105,GREEN,'','传统电流方向：从电源正极流向灯泡。',2.2,0,0);
  s+=arrow(637,145,637,225,GREEN,'','返回导线中的电流方向向下。',2.2,0,0);
  s+=xText(454,123,'P 高电势端','ts','end','测电压时红表笔应接 P。');
  s+=xText(642,123,'Q 低电势端','ts','end','测电压时黑表笔应接 Q。');
  s+=xText(386,409,'3.0 V','tm','middle','理想电源。');
  s+=xText(535,190,`U灯 ≈ 3.0 V · I灯 ≈ ${forCurrent&&probe==='seriesCorrect'?'0.248':'0.25'} A`,'tm','middle','未串入电表时由 3.0 V ÷ 12 Ω 得出约 0.25 A；串入 0.10 Ω 电流表后约 0.248 A。');
  return s;
 }
 function drawResistorBoard(){
  let s=boardFrame('测电阻：断电后使用欧姆挡','定值电阻 47 Ω · 外部电源可切换');
  s+=zig(493,132,577,AMBER);
  s+=xText(535,105,'R = 47 Ω','th','middle','被测定值电阻。');
  s+=xText(493,153,'左端','tiny','middle','表笔接点。')+xText(577,153,'右端','tiny','middle','表笔接点。');
  s+=batt(390,320);
  if(powered){
   s+=poly([[386,265],[386,132],[493,132]],'var(--wire)',3.2,'外部电源接通时，电阻带电。');
   s+=poly([[577,132],[625,132],[625,370],[386,370],[386,375]],'var(--wire)',3.2,'外部电源接通时，电阻带电。');
   s+=xText(535,220,'外部电源接通：电阻带电','th','middle','此时严禁用欧姆挡测电阻。');
   s+=arrow(425,115,485,115,GREEN,'','外部电源产生的电流方向。',2.2,0,0);
  }else{
   s+=poly([[386,265],[386,132],[455,132]],'var(--wire)',2.2,'外部电源已断开。',true,.55);
   s+=poly([[615,132],[625,132],[625,370],[386,370],[386,375]],'var(--wire)',2.2,'外部电源已断开。',true,.55);
   s+=line(462,118,486,144,RED,2.4,'开关断开。')+line(462,144,486,118,RED,2.4,'开关断开。');
   s+=xText(535,220,'已从外部电路断开一端','th','middle','与电源及其他通路分离，满足欧姆挡测电阻的安全前提。');
  }
  s+=xText(390,417,powered?'外部电源：接通':'外部电源：断开','tm','middle','用下方按钮切换。');
  return s;
 }
 function drawDiodeBoard(){
  let s=boardFrame('测二极管：交换表笔看正反向','黑表笔接内部电源正极一侧');
  s+=line(440,143,493,143,'var(--wire)',3.4,'二极管阳极引线。')+line(577,143,635,143,'var(--wire)',3.4,'二极管阴极引线。');
  s+=`<path d="M493 118 L493 168 L557 143 Z" fill="none" stroke="${GRAY}" stroke-width="2.6" data-tip="二极管符号：三角形一侧是阳极，竖线一侧是阴极。"/>`;
  s+=line(557,118,557,168,GRAY,3,'阴极竖线。');
  s+=xText(470,112,'阳极 A','ts','middle','正向测量时黑表笔接阳极。');
  s+=xText(596,112,'阴极 K','ts','middle','正向测量时红表笔接阴极。');
  s+=arrow(487,196,560,196,GREEN,'正向电流','黑接阳极、红接阴极时导通。',2.4,-12,20);
  s+=xText(535,250,probe==='diodeReverse'?'当前：反向，电阻很大':'当前：正向或未接，正向时电阻较小','tm','middle','交换表笔比较两种接法。');
  s+=xText(535,302,'指针式欧姆表：黑表笔电势较高','th','middle','内部电池使电流从黑表笔流出、红表笔流回。');
  return s;
 }
 function draw(){
  const m=measure();
  let board='';
  if(target==='voltage')board=drawLampCircuit(false);
  else if(target==='current')board=drawLampCircuit(true);
  else if(target==='resistor')board=drawResistorBoard();
  else board=drawDiodeBoard();
  let s=board+drawLeads()+drawMeter(m);
  const statusColor=m.tone===GREEN?'var(--measure)':m.tone===RED?'#ef4444':m.tone===AMBER?'#f59e0b':'var(--border-strong)';
  s+=`<rect x="333" y="425" width="308" height="25" rx="8" fill="var(--surface)" stroke="${statusColor}"/>`
  s+=xText(487,438,m.state.length>38?m.state.slice(0,38)+'…':m.state,'tiny','middle',m.state);
  scene.innerHTML=s;
  $('mmRangeOut').textContent=RANGES[range].label;
  $('mmPowerOut').textContent=powered?'接通':'断开';
  $('mmPower').textContent=powered?'断开外部电源':'接通外部电源';
  const good=$('mmConnectGood'),bad=$('mmConnectBad');
  if(target==='voltage'){good.textContent='并联：红P黑Q';bad.textContent='反接：红Q黑P'}
  else if(target==='current'){good.textContent='断开串联：红进黑出';bad.textContent='错误：并联到灯两端'}
  else if(target==='resistor'){good.textContent='接电阻两端';bad.textContent='危险：带电直接测'}
  else{good.textContent='正向：黑A红K';bad.textContent='交换：红A黑K'}
  $('mmMechZero').classList.toggle('on',mechZero);
  $('mmPower').classList.toggle('on',!powered);
  $('mmFuse').classList.toggle('on',fuse);
  const zero=isOhm()?!!ohmZeroed[range]:false;
  $('mmOhmZero').classList.toggle('on',zero);
  const cards=[
   metric('真实电路值',m.truth,'由右侧电路参数计算，不是随意设定的动画数字。'),
   metric('表盘读数',m.display,'根据指针位置和所选量程或倍率换算。'),
   metric('操作判断',m.state,'符合实际的接线、调零或危险后果提示。'),
   metric('挡位',RANGES[range].label,'选择开关当前位置。'),
   metric('机械零点',mechZero?'已调零':'未调零','使用前先调指针定位螺丝。'),
   metric('欧姆调零',isOhm()?(zero?'本挡已调零':'本挡未调零'):'非欧姆挡','换挡后必须重新短接并调零。'),
   metric('刻度类型',m.scale||'未测量','欧姆刻度反向不均匀；直流刻度均匀。'),
   metric('提示',message,'最近一步操作的反馈。')
  ];
  if(m.formula)cards.push(metric('计算依据',m.formula,'表针位置背后的电路关系。'));
  readout.innerHTML=cards.join('');
  document.querySelectorAll('[data-mmtarget]').forEach(b=>b.classList.toggle('on',b.dataset.mmtarget===target));
  document.querySelectorAll('[data-mmrange]').forEach(b=>b.classList.toggle('on',b.dataset.mmrange===range));
 }
 document.querySelectorAll('[data-mmtarget]').forEach(b=>b.onclick=()=>{
  target=b.dataset.mmtarget;probe='none';
  message={voltage:'测电压：选直流电压挡，并联，红接高电势端。',current:'测电流：选直流电流挡，断开电路串联，红进黑出。',resistor:'测电阻：先断开外部电源，选倍率，短接并欧姆调零。',diode:'测二极管：选欧姆挡，交换表笔比较正反向。'}[target];
  draw();
 });
 document.querySelectorAll('[data-mmrange]').forEach(b=>b.onclick=()=>{
  const nr=b.dataset.mmrange;
  if(nr!==range){range=nr;ohmZeroed={};if(cat()==='ohm')message='已换欧姆倍率：必须重新短接表笔并欧姆调零。';else message='已切换选择开关。'}
  draw();
 });
 $('mmMechZero').onclick=()=>{mechZero=true;message='机械调零完成：无测量时指针指左侧零刻度。';draw()};
 $('mmConnectGood').onclick=()=>{
  if(target==='voltage'){probe='parallelCorrect';message='电压表已并联：红接 P，黑接 Q。'}
  else if(target==='current'){probe='seriesCorrect';message='电流表已串联：电流从红表笔流入。'}
  else if(target==='resistor'){probe='resistorConnected';message='表笔已接电阻两端。'}
  else{probe='diodeForward';message='正向接法：黑表笔接阳极，红表笔接阴极。'}
  draw();
 };
 $('mmConnectBad').onclick=()=>{
  if(target==='voltage'){probe='parallelReverse';message='故意反接：红接 Q，黑接 P。'}
  else if(target==='current'){probe='parallelBad';message='危险演示：没有断开电路，直接把表笔并联到灯泡两端。'}
  else if(target==='resistor'){powered=true;probe='resistorConnected';message='危险演示：电阻仍带电，直接用欧姆挡测。'}
  else{probe='diodeReverse';message='交换表笔：红接阳极，黑接阴极，测反向。'}
  draw();
 };
 $('mmShort').onclick=()=>{probe='short';message='表笔已短接。只有在欧姆挡才能用这一步做欧姆调零。';draw()};
 $('mmOhmZero').onclick=()=>{
  if(probe==='short'&&isOhm()){ohmZeroed[range]=true;message='欧姆调零完成：短接时指针指向右侧 Ω=0。'}
  else message='欧姆调零无效：请先选欧姆挡，并把红、黑表笔短接。';
  draw();
 };
 $('mmUnplug').onclick=()=>{probe='none';message='表笔已拔下。';draw()};
 $('mmPower').onclick=()=>{powered=!powered;message=powered?'外部电源已接通：此时不能用欧姆挡测电阻。':'已从外部电路断开一端：满足测电阻的安全前提。';draw()};
 $('mmFuse').onclick=()=>{if(fuse){fuse=false;message='已更换保险丝。请分析刚才的错误接法后再测。'}else message='保险丝完好。';draw()};
 $('mmReset').onclick=()=>{target='voltage';range='off';probe='none';mechZero=false;powered=true;fuse=false;ohmZeroed={};message='已恢复初始状态。';draw()};
 draw();
}
