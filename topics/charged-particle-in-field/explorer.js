/* 带电粒子加速与偏转实验台：逐帧按匀加速、匀速、类平抛和出射直线公式计算。 */
let cpfT=0,cpfLast=null,cpfRunning=false,cpfQSign=-1;
const CPF_ME=9.1093837015e-31,CPF_QE=1.602176634e-19;
const CPF_DA=.04,CPF_GAP=.02,CPF_PL=.06,CPF_PD=.02,CPF_DRIFT=.06,CPF_SCREEN_HALF=.055;
const CPF_SC=588/.18,CPF_X0=42,CPF_Y0=215;
const CPF_XACC=CPF_X0+CPF_DA*CPF_SC,CPF_XPL0=CPF_X0+(CPF_DA+CPF_GAP)*CPF_SC,CPF_XPL1=CPF_XPL0+CPF_PL*CPF_SC,CPF_XSCR=CPF_X0+.18*CPF_SC;
const cpfClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function cpfArrowX(x1,y1,x2,y2,color,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}" data-tip="${esc(tip)}"/>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return`<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function cpfSpeedText(v){return `${(v/1e7).toFixed(2)}×10⁷ m/s`}
function cpfTimeText(v){
 if(!Number.isFinite(v))return'无定义';
 const ex=Math.floor(Math.log10(Math.abs(v))),mant=v/Math.pow(10,ex);
 if(Math.abs(v)<.001)return `${mant.toFixed(2)}×10${String(ex).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹')} s`;
 return fmt(v,'s');
}
function cpfCalc(){
 const vin=+$('cpfVin').value*1e7,ua=+$('cpfUa').value,ud=+$('cpfUd').value;
 const vout=Math.sqrt(vin*vin+2*CPF_QE*ua/CPF_ME);
 const aacc=ua>0?CPF_QE*ua/(CPF_ME*CPF_DA):0;
 const tacc=ua>0?(vout-vin)/aacc:CPF_DA/vin;
 const tgap=CPF_GAP/vout,tplate=CPF_PL/vout,tdrift=CPF_DRIFT/vout;
 const ay=cpfQSign*CPF_QE*ud/(CPF_ME*CPF_PD);
 const tcoll=ay?Math.sqrt(CPF_PD/Math.abs(ay)):Infinity;
 const collides=tcoll<=tplate;
 const plateTime=Math.min(tcoll,tplate);
 const yexit=collides?NaN:.5*ay*tplate*tplate;
 const vyexit=collides?NaN:ay*tplate;
 const theta=collides?NaN:Math.atan(vyexit/vout);
 const yscreen=collides?NaN:yexit+vyexit*tdrift;
 const screenHit=!collides;
 const total=tacc+tgap+(collides?tcoll:tplate+tdrift);
 return{vin,ua,ud,vout,aacc,tacc,tgap,tplate,tdrift,ay,tcoll,collides,plateTime,yexit,vyexit,theta,yscreen,screenHit,total};
}
function cpfState(c,tt){
 tt=Math.max(0,Math.min(tt,c.total));
 if(tt<=c.tacc){
  const x=Math.min(CPF_DA,c.vin*tt+.5*c.aacc*tt*tt);
  return{x,y:0,vx:c.vin+c.aacc*tt,vy:0,zone:'acc'};
 }
 tt-=c.tacc;
 if(tt<=c.tgap){
  return{x:CPF_DA+CPF_GAP*Math.min(1,tt/c.tgap),y:0,vx:c.vout,vy:0,zone:'gap'};
 }
 tt-=c.tgap;
 if(tt<=c.plateTime){
  return{x:CPF_DA+CPF_GAP+c.vout*tt,y:.5*c.ay*tt*tt,vx:c.vout,vy:c.ay*tt,zone:'plate'};
 }
 tt-=c.plateTime;
 if(c.collides)return{x:CPF_DA+CPF_GAP+c.vout*c.plateTime,y:.5*c.ay*c.plateTime*c.plateTime,vx:c.vout,vy:c.ay*c.plateTime,zone:'hit'};
 return{x:CPF_DA+CPF_GAP+CPF_PL+c.vout*tt,y:c.yexit+c.vyexit*tt,vx:c.vout,vy:c.vyexit,zone:'drift'};
}
function cpfXY(st){return[CPF_X0+st.x*CPF_SC,CPF_Y0+st.y*CPF_SC]}
function cpfPath(c,frac){
 const n=90,pts=[];
 for(let i=0;i<=n;i++){
  const tt=c.total*frac*i/n,[x,y]=cpfXY(cpfState(c,tt));
  pts.push([x,y]);
 }
 return pts;
}
function cpfPlateSigns(ud){
 const upper=ud>0?'+':ud<0?'−':'0',lower=ud>0?'−':ud<0?'+':'0';
 return`<text class="th" x="${CPF_XPL0+12}" y="${CPF_Y0-48}" text-anchor="middle" dominant-baseline="central">${upper}</text><text class="th" x="${CPF_XPL0+12}" y="${CPF_Y0+48}" text-anchor="middle" dominant-baseline="central">${lower}</text>`;
}
function cpfRender(dt){
 if(cpfRunning)cpfT+=dt/8;
 const c=cpfCalc();
 if(cpfT>=1){cpfT=1;cpfRunning=false;$('cpfGo').textContent='▶ 开始'}
 const vinSlider=+$('cpfVin').value;
 $('oVin').textContent=`${vinSlider.toFixed(1)}×10⁷ m/s`;
 $('oUa').textContent=fmt(c.ua,'V');
 $('oUd').textContent=(c.ud>0?'+':'')+fmt(c.ud,'V');
 $('oParticle').textContent=cpfQSign<0?'电子 q=−e':'正电子 q=+e';
 $('cpfElectron').classList.toggle('on',cpfQSign<0);
 $('cpfPositron').classList.toggle('on',cpfQSign>0);
 const tt=cpfT*c.total,st=cpfState(c,tt),[px,py]=cpfXY(st);
 let g='';
 g+=`<rect x="20" y="18" width="640" height="382" rx="12" fill="none" stroke="var(--border)" data-tip="真空管道示意。水平与竖直使用同一比例尺。"/>`;
 g+=`<line x1="42" y1="${CPF_Y0}" x2="630" y2="${CPF_Y0}" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="5 5" data-tip="无偏转时的中心线。"/>`;
 const accArrowLeft=cpfQSign<0;
 const accHighX=accArrowLeft?CPF_XACC:CPF_X0,accLowX=accArrowLeft?CPF_X0:CPF_XACC;
 for(const x of [CPF_X0,CPF_XACC]){
  g+=`<g data-tip="加速极板，中央开孔让粒子通过。加速区长度 4.0 cm。"><line x1="${x}" y1="92" x2="${x}" y2="184" stroke="#64748b" stroke-width="6"/><line x1="${x}" y1="246" x2="${x}" y2="338" stroke="#64748b" stroke-width="6"/></g>`;
 }
 const accHighSign=c.ua>0?'+':'0',accLowSign=c.ua>0?'−':'0';
 g+=`<text class="th" x="${accHighX+(accHighX===CPF_X0?-14:14)}" y="104" text-anchor="middle" dominant-baseline="central">${accHighSign}</text><text class="th" x="${accLowX+(accLowX===CPF_X0?-14:14)}" y="104" text-anchor="middle" dominant-baseline="central">${accLowSign}</text>`;
 if(c.ua>0){
  for(let i=0;i<3;i++){
   const yy=155+i*55;
   g+=cpfArrowX(accArrowLeft?CPF_XACC-18:CPF_X0+18,yy,accArrowLeft?CPF_X0+18:CPF_XACC-18,yy,'#0284c7','加速区电场方向。正电荷受力与电场同向，负电荷受力与电场反向；这里电场方向已按粒子符号调整，使粒子向右加速。');
  }
 }else{
  g+=xText((CPF_X0+CPF_XACC)/2,132,'U加=0：匀速通过','ts','middle','加速电压为零时，加速区不改变速率。');
 }
 g+=xText((CPF_X0+CPF_XACC)/2,366,'加速区 4.0 cm','ts','middle','粒子在加速区中沿水平方向加速。');
 const pyu=CPF_Y0-CPF_PD*CPF_SC/2,pyl=CPF_Y0+CPF_PD*CPF_SC/2;
 const upColor=c.ud>0?'#dc2626':c.ud<0?'#2563eb':'#64748b',lowColor=c.ud>0?'#2563eb':c.ud<0?'#dc2626':'#64748b';
 g+=`<g data-tip="偏转极板，长度 6.0 cm，间距 2.0 cm，与教材例题一致。红色表示相对高电势的正极板，蓝色表示相对低电势的负极板；偏转电压为零时两板均为灰色。"><line x1="${CPF_XPL0}" y1="${pyu}" x2="${CPF_XPL1}" y2="${pyu}" stroke="${upColor}" stroke-width="7" stroke-linecap="round"/><line x1="${CPF_XPL0}" y1="${pyl}" x2="${CPF_XPL1}" y2="${pyl}" stroke="${lowColor}" stroke-width="7" stroke-linecap="round"/></g>`;
 g+=cpfPlateSigns(c.ud);
 if(c.ud!==0){
  const down=c.ud>0;
  for(let i=0;i<4;i++){
   const xx=CPF_XPL0+34+i*44;
   g+=cpfArrowX(xx,down?pyu+10:pyl-10,xx,down?pyl-10:pyu+10,'#0284c7','偏转极板间匀强电场的方向。U偏为正时上极板电势高，电场向下；U偏为负时方向相反。');
  }
 }else{
  g+=xText((CPF_XPL0+CPF_XPL1)/2,CPF_Y0-48,'U偏=0：无偏转电场','ts','middle','偏转电压为零时，粒子在两板间沿直线运动。');
 }
 g+=xText((CPF_XPL0+CPF_XPL1)/2,394,'偏转极板 l=6.0 cm，d=2.0 cm','ts','middle','尺寸固定为教材例题数值。');
 const sh=CPF_SCREEN_HALF*CPF_SC;
 g+=`<g data-tip="荧光屏，半高按 5.5 cm 建模。只有落在屏范围内才给出屏上位置。"><line x1="${CPF_XSCR}" y1="${CPF_Y0-sh}" x2="${CPF_XSCR}" y2="${CPF_Y0+sh}" stroke="#059669" stroke-width="7" stroke-linecap="round"/></g>`;
 g+=xText(CPF_XSCR-4,32,'荧光屏','ts','end','荧光屏位于偏转极板右端后 6.0 cm。');
 const full=cpfPath(c,1),done=cpfPath(c,cpfT);
 g+=`<polyline points="${full.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6 5" data-tip="按当前参数计算的完整可达轨迹；若打到极板，就只画到碰撞点。"/>`;
 if(done.length>1)g+=`<polyline points="${done.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round" data-tip="粒子已经走过的轨迹。每一帧都由物理公式计算。"/>`;
 if((st.zone==='plate'||st.zone==='hit'||st.zone==='drift')&&cpfT<1){
  const vs=42/c.vout,vx2=px+st.vx*vs,vy2=py+st.vy*vs;
  g+=cpfArrowX(px,py,vx2,py,'#0284c7','水平分速度 v₀。平行极板方向不受力，所以穿过偏转区时保持不变；同帧内与竖直速度严格按同一比例。');
  if(Math.abs(st.vy)>1)g+=cpfArrowX(px,py,px,vy2,'#059669','垂直分速度 v⊥。方向由 qE 决定，大小随在电场中的时间线性增大。');
  g+=cpfArrowX(px,py,vx2,vy2,'#7c3aed','合速度 v，是水平与竖直分速度的矢量和。出电场后保持不变。');
 }
 if(st.zone==='plate'&&c.ay!==0&&cpfT<1){
  const fy=cpfClampN(py+(c.ay>0?34:-34),28,402);
  g+=cpfArrowX(px,py,px,fy,'#d97706','静电力 F=qE。负电荷受力与电场反向，正电荷受力与电场同向。');
 }
 const fill=cpfQSign<0?'#2563eb':'#dc2626',sign=cpfQSign<0?'−':'+';
 g+=`<g data-tip="${cpfQSign<0?'电子，带负电。':'正电子，带正电。'}"><circle cx="${px}" cy="${py}" r="8" fill="${fill}" stroke="var(--border-strong)"/><text x="${px}" y="${py}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="white">${sign}</text></g>`;
 if(c.collides&&cpfT>=1){
  const hx=CPF_X0+(CPF_DA+CPF_GAP+c.vout*c.tcoll)*CPF_SC,hy=CPF_Y0+.5*c.ay*c.tcoll*c.tcoll*CPF_SC;
  g+=`<circle cx="${hx}" cy="${hy}" r="11" fill="none" stroke="#dc2626" stroke-width="3" data-tip="碰撞点。粒子尚未离开偏转电场就碰到极板。"/>`;
  g+=xText((CPF_XPL0+CPF_XPL1)/2,374,'打在极板上：出射量无定义','th','middle','粒子尚未离开偏转电场就碰到极板，出射偏转位移、偏转角和屏上位置都没有定义。');
 }else if(c.screenHit&&cpfT>=1){
  const sy=CPF_Y0+c.yscreen*CPF_SC;
  g+=`<circle cx="${CPF_XSCR}" cy="${sy}" r="10" fill="none" stroke="#059669" stroke-width="3" data-tip="荧光屏上的亮斑。"/>`;
  g+=xText(CPF_XSCR-14,cpfClampN(sy-20,48,382),'亮斑','ts','end','电子束打到荧光屏形成的亮斑。');
 }
 g+=xText(36,24,'蓝 v₀ · 绿 v⊥ · 紫 v · 橙 F','ts','start','速度箭头同帧同比例；力箭头只表示方向，不与速度共用比例。');
 $('xscene').innerHTML=g;
 const undefinedText='无定义';
 const ycm=v=>fmt(v*100,'cm'),deg=v=>fmt(v*180/Math.PI,'°');
 const stateTxt=c.collides?'打在极板上':'穿过并打在屏上';
 const rows=[
  ['进入偏转极板速度 v₀',cpfSpeedText(c.vout),'由 v₀²=v入²+2eU加/m 计算；加速电压为零时 v₀=v入。'],
  ['穿过偏转极板时间',c.collides?undefinedText:cpfTimeText(c.tplate),c.collides?'粒子未穿出极板。':'由 t=l/v₀ 计算。'],
  ['出射偏转位移 y',c.collides?undefinedText:ycm(Math.abs(c.yexit)),c.collides?'尚未出射就打到极板，因此无定义。':`方向：${c.yexit===0?'无偏转':c.yexit>0?'向下':'向上'}；大小为 ${ycm(Math.abs(c.yexit))}。`],
  ['出射偏转角 θ',c.collides?undefinedText:fmt(Math.abs(c.theta)*180/Math.PI,'°'),c.collides?'尚未出射，偏转角无定义。':`方向：${c.theta===0?'不偏转':c.theta>0?'向下':'向上'}；tanθ=v⊥/v₀。`],
  ['屏上偏移',(!c.collides&&c.screenHit)?ycm(Math.abs(c.yscreen)):undefinedText,c.collides?'打到极板，不能到达荧光屏。':`方向：${c.yscreen===0?'中心':c.yscreen>0?'向下':'向上'}。按本实验台几何，凡穿出极板的粒子都会落在屏范围内。`],
  ['当前状态',stateTxt,`模拟进度 ${(cpfT*100).toFixed(0)}%；偏转电压符号按上极板相对下极板电势定义。`]
 ];
 $('readout').innerHTML=rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function cpfReset(){cpfT=0;cpfRunning=false;$('cpfGo').textContent='▶ 开始'}
function initExplorer(){
 $('cpfGo').onclick=()=>{cpfRunning=!cpfRunning;$('cpfGo').textContent=cpfRunning?'❚❚ 暂停':'▶ 开始'};
 $('cpfReset').onclick=cpfReset;
 $('cpfElectron').onclick=()=>{cpfQSign=-1;cpfReset()};
 $('cpfPositron').onclick=()=>{cpfQSign=1;cpfReset()};
 ['cpfVin','cpfUa','cpfUd'].forEach(id=>$(id).addEventListener('input',cpfReset));
 const loop=ts=>{if(cpfLast==null)cpfLast=ts;const dt=Math.min(.05,(ts-cpfLast)/1000);cpfLast=ts;if(!document.hidden)cpfRender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
