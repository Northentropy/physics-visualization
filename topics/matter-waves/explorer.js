/* 物质波实验台：德布罗意波长计算、电子衍射环、同动能波长对比。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='calc',rafId=0;
 const H=6.62607015e-34,ME=9.1093837015e-31,MP=1.67262192369e-27,MN=1.67492749804e-27,MA=6.644657345e-27,EB=1.602176634e-19;
 const GRAY='#64748b',BLUE='#2563eb',RED='#dc2626',ORANGE='#f97316',PURPLE='#7c3aed',GREEN='#059669',CYAN='#0891b2',DARK='#1f2937';
 const PARTICLES={e:{m:ME,name:'电子',col:BLUE,sym:'e⁻'},p:{m:MP,name:'质子',col:RED,sym:'p'},n:{m:MN,name:'中子',col:GREEN,sym:'n'},a:{m:MA,name:'α 粒子',col:PURPLE,sym:'α'},b:{m:0.01,name:'子弹',col:ORANGE,sym:'•'}};
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹').replace(/\./g,'·');
 function sci(v,d=3){
  if(!Number.isFinite(v)||v===0)return'0';
  const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);
  return`${m.toFixed(d)}×10${sup(e)}`;
 }
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,dash=false,tip=''){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 /* 对数波长标尺：横轴 log10(λ/m)，范围 -14～-2 */
 function lambdaRuler(x,y,w,h,marks){
  const lo=-14,hi=-2,X=v=>x+(v-lo)/(hi-lo)*w;
  let s=line(x,y,x+w,y,GRAY,1.6)+arrow(x,y,x+w,y,GRAY,2,false,'波长 λ 对数标尺（每格差一个数量级）。');
  for(let e=lo;e<=hi;e+=2){
   const xx=X(e);s+=line(xx,y-6,xx,y+6,GRAY,1)+txt(xx,y+22,'10'+sup(e),'tiny','middle');
  }
  for(const m of marks){
   const xx=clampN(X(Math.log10(m.lam)),x+4,x+w-4);
   s+=line(xx,y-12,xx,y+34,m.col,4,false,1,m.tip);
   s+=txt(xx,y+50,m.label,'th','middle',m.tip);
  }
  /* 原子尺度参考线 10⁻¹⁰ m */
  const xa=X(-10);
  s+=line(xa,y-20,xa,y+30,CYAN,1.8,true,.9,'原子尺度约 10⁻¹⁰ m；落在附近的波长才可能产生可观察的衍射。')+txt(xa,y-28,'原子尺度','tiny','middle');
  return s;
 }
 function verdict(lam){
  if(lam>=1e-8)return'波长远大于原子尺度——但如此长波长只属于极慢的粒子';
  if(lam>=3e-11)return'波长与原子/晶格尺度相当，波动性可能被观察到（衍射尺度）';
  return'波长比原子尺度小很多，波动性实际上不可观察';
 }
 function drawCalc(){
  const key=$('mwPart')?.value||'e',P=PARTICLES[key];
  const lg=val('mwV'),v=Math.pow(10,lg),p=P.m*v,lam=H/p;
  let s=txt(340,24,'λ = h/p：动量越大，波长越短；质量差异会被放大','th','middle','速度用对数滑块覆盖 10⁻¹～10⁸ m/s。');
  s+=txt(110,62,P.name+'：m = '+sci(P.m)+' kg','ts','start','质量取教材/常用值。');
  s+=txt(110,84,'v = '+sci(v)+' m/s，p = mv = '+sci(p)+' kg·m/s','ts','start','p 是动量，不是速度。');
  s+=txt(110,106,'λ = h/p = '+sci(lam)+' m','th','start','德布罗意波长。');
  /* 粒子+波示意 */
  const cx=180,cy=210;
  s+=`<circle cx="${cx}" cy="${cy}" r="13" fill="${P.col}" stroke="var(--border-strong)" data-tip="${esc('粒子图像。')}"/>`;
  s+=line(cx-70,cy+38,cx+70,cy+38,GRAY,1.4,true,.6,'波长示意不按真实比例。');
  const dash=lam<1e-20?' stroke-dasharray="3 4"':'';
  s+=`<path d="${wavePathData(cx-80,cy+38,160,lam)}" fill="none" stroke="${ORANGE}" stroke-width="3"${dash} data-tip="${esc('德布罗意波示意：波长极短时画成密集波纹。')}"/>`;
  s+=txt(cx,cy+86,'λ 示意（不按真实比例）','tiny','middle');
  /* 判定 */
  s+=txt(430,190,verdict(lam),'th','middle','与原子尺度 10⁻¹⁰ m 比较。');
  s+=txt(430,222,'微观粒子 λ≈10⁻¹⁰ m 可观察衍射','ts','middle','宏观物体 λ≈10⁻³⁴ m 完全不可观察。');
  /* 标尺 */
  s+=lambdaRuler(95,320,490,60,[{lam,col:P.col,label:P.sym+' 当前 λ',tip:'当前粒子的德布罗意波长。'}]);
  scene.innerHTML=s;
  readout.innerHTML=metric('粒子',P.name)+metric('速度 v',sci(v)+' m/s')+metric('动量 p=mv',sci(p)+' kg·m/s')+metric('波长 λ=h/p',sci(lam)+' m')+metric('波长数量级','10'+sup(Math.floor(Math.log10(lam)))+' m 量级')+metric('能否观察波动性',verdict(lam));
 }
 function wavePathData(x,y,len,lam){
  /* λ 越短波形越密：以对数波长映射波数 */
  const lg=Math.log10(Math.max(lam,1e-40));
  const nw=clampN((lg+14)/2,0.6,9);
  const pts=[];for(let i=0;i<=80;i++){const xx=x+len*i/80,yy=y-9*Math.sin(2*Math.PI*(i/80*nw));pts.push(xx.toFixed(1)+' '+yy.toFixed(1))}
  return'M'+pts.join(' L');
 }
 /* ---- 电子衍射 ---- */
 let diffT=0;
 function drawDiff(t){
  const U=val('mwU'),lam=H/Math.sqrt(2*ME*EB*U); /* m */
  const lamNm=lam*1e9;
  const cx=340,cry=180,scr=370;
  const scale=lamNm/0.123; /* λ=0.123nm(100V) 时基准环半径 58px */
  const R0=58;
  let s=txt(340,24,'电子束穿过多晶样品 → 衍射环；电压越低 λ 越长、环越大','th','middle','环半径随波长增大是定性示意，不做定量衍射计算。');
  s+=txt(90,52,'电子源','ts','start','电子由电压 U 加速。')+txt(590,52,'探测屏','ts','end','电子落点积累成环。');
  /* 加速区示意 */
  s+=line(120,66,120,110,GRAY,3)+line(560,66,560,110,GRAY,3);
  s+=line(120,88,560,88,CYAN,1.6,true,.7,'加速电场（示意）')+txt(340,80,'U = '+U+' V','th','middle');
  /* 入射束 */
  for(let i=0;i<5;i++){
   const ph=((t*0.35+i*0.19)%1);
   const yy=120+ph*(cry-16-120);
   s+=`<circle cx="${cx}" cy="${yy.toFixed(1)}" r="6" fill="${BLUE}" stroke="var(--border-strong)" data-tip="${esc('加速后的电子。')}"/>`;
  }
  /* 晶体 */
  s+=`<rect x="${cx-78}" y="${cry}" width="156" height="16" rx="5" fill="${CYAN}" opacity=".22" stroke="${CYAN}" stroke-width="1.6" data-tip="${esc('多晶样品：无数小晶粒随机取向，产生各个方向的衍射。')}"/>`;
  s+=txt(cx-90,cry+9,'多晶样品','ts','end','多晶 → 衍射环（不是条纹）。');
  /* 衍射环上的落点（积累图样） */
  for(let k=1;k<=3;k++){
   const r=R0*scale*k;
   if(r>205)break;
   const ry=r*0.42;
   s+=`<ellipse cx="${cx}" cy="${scr}" rx="${r.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${k===1?ORANGE:PURPLE}" stroke-width="2.6" opacity="${.9-k*.18}" data-tip="${esc('衍射环：由大量电子逐个积累形成。')}"/>`;
   const nd=Math.floor(10+6*k);
   for(let j=0;j<nd;j++){
    const th=j/nd*Math.PI*2+t*0.15*k;
    const px=cx+Math.cos(th)*r,py=scr+Math.sin(th)*ry;
    s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.4" fill="${k===1?ORANGE:PURPLE}" opacity=".85"/>`;
   }
  }
  /* 屏 */
  s+=line(150,scr,530,scr,DARK,4,false,1,'探测屏')+txt(cx,scr+22,'λ = '+lamNm.toFixed(3)+' nm','th','middle','由 λ=h/√(2m·e·U) 计算。');
  s+=txt(340,414,'环半径 ∝ λ：电压调低 → 电子变慢 → λ 变长 → 环变大','ts','middle','波长由电压决定；图样由大量电子积累而成。');
  scene.innerHTML=s;
  readout.innerHTML=metric('加速电压 U',U+' V')+metric('电子德布罗意波长 λ',sci(lam)+' m（'+lamNm.toFixed(3)+' nm）')+metric('对应速度 v=√(2eU/m)',sci(Math.sqrt(2*EB*U/ME))+' m/s')+metric('衍射环半径','随 λ 增大而增大')+metric('图样本质','大量电子的概率分布显示出环');
 }
 function startDiffAnim(){
  stopDiffAnim();
  const loop=()=>{diffT+=0.016;drawDiff(diffT);rafId=requestAnimationFrame(loop)};
  rafId=requestAnimationFrame(loop);
 }
 function stopDiffAnim(){if(rafId){cancelAnimationFrame(rafId);rafId=0}}
 /* ---- 同动能对比 ---- */
 function drawKe(){
  const pair=($('mwPair')?.value||'e-p');
  const names={e:'电子',p:'质子',n:'中子'};
  const [a,b]=pair.split('-'),A=PARTICLES[a],B=PARTICLES[b];
  const lg=val('mwLogE'),Eev=Math.pow(10,lg),EJ=Eev*EB;
  const lamA=H/Math.sqrt(2*A.m*EJ),lamB=H/Math.sqrt(2*B.m*EJ);
  const ratio=lamA/lamB; /* = sqrt(mB/mA) */
  let s=txt(340,24,'动能相同的两种粒子：λ = h/√(2mE)，质量小的波长长','th','middle','动能用对数滑块，覆盖 1 eV～10⁶ eV。');
  /* 两条水平条按 log λ 定位（范围放宽到 10⁻¹⁴～10⁻⁷ m） */
  const lo=-14,hi=-7,X=v=>105+(v-lo)/(hi-lo)*470;
  const rows=[[A.name,A.sym,A.col,lamA,150],[B.name,B.sym,B.col,lamB,230]];
  s+=line(95,300,580,300,GRAY,1.6)+arrow(95,300,580,300,GRAY,2,false,'λ 对数标尺（10⁻¹⁴～10⁻⁷ m）');
  for(let e=-14;e<=-7;e+=2){const xx=X(e);s+=line(xx,294,xx,306,GRAY,1)+txt(xx,320,'10'+sup(e),'tiny','middle')}
  rows.forEach((r,ri)=>{
   const xx=clampN(X(Math.log10(r[3])),115,560),yy=r[4];
   s+=txt(80,yy,r[0],'th','end',r[0]+'（'+r[1]+'）')+txt(80,yy+18,sci(r[3])+' m','ts','end');
   s+=line(xx-6,yy,xx+6,yy,r[2],5,false,1,'该粒子的德布罗意波长。')+txt(xx,yy-14,ri===0?'λ₁':'λ₂','th','middle');
  });
  const xa=X(Math.log10(1e-10));
  s+=line(xa,140,xa,310,CYAN,1.8,true,.9,'原子尺度 10⁻¹⁰ m')+txt(xa,132,'原子尺度','tiny','middle');
  s+=txt(340,368,'λ 比值 = √(m'+(a===b?'?':'B')+'/m'+(a===b?'?':'A')+') = '+ratio.toFixed(1)+'，与动能无关','th','middle','同动能下波长之比只由质量之比的平方根决定。');
  s+=txt(340,398,'电子比质子轻约 1836 倍 → λ 大约是质子的 √1836≈43 倍','ts','middle','这正是教材练习“同动能谁波长大”的答案。');
  scene.innerHTML=s;
  readout.innerHTML=metric('比较对象',A.name+' vs '+B.name)+metric('动能 E（两者相同）',sci(Eev)+' eV（'+sci(EJ)+' J）')+metric(A.name+' λ',sci(lamA)+' m')+metric(B.name+' λ',sci(lamB)+' m')+metric('波长之比 λ'+A.sym+'/λ'+B.sym,'≈'+ratio.toFixed(1))+metric('规律','同 E 时 λ∝1/√m');
 }
 function update(){
  $('mwCalcControls').style.display=mode==='calc'?'grid':'none';
  $('mwDiffControls').style.display=mode==='diff'?'grid':'none';
  $('mwKeControls').style.display=mode==='ke'?'grid':'none';
  $('mwOV').textContent=val('mwV').toFixed(2);
  $('mwOU').textContent=Math.round(val('mwU'))+' V';
  $('mwOAnim').textContent=$('mwAnim')?.checked?'动画中':'已暂停';
  $('mwOLogE').textContent=val('mwLogE').toFixed(2);
  $('mwOPair').textContent=($('mwPair')?.value||'e-p').replace('-',' vs ');
  stopDiffAnim();
  if(mode==='calc')drawCalc();else if(mode==='diff'){if($('mwAnim')?.checked)startDiffAnim();else drawDiff(0)}else drawKe();
 }
 document.querySelectorAll('[data-mwmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mwmode;document.querySelectorAll('[data-mwmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input,.explorer select').forEach(el=>el.addEventListener('input',update));
 update();
}
