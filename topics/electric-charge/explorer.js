/* 电荷实验台：静电感应模拟 + 验电器检测 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='induct';
 const POSC='#ef4444',NEGC='#3b82f6',GRAY='#64748b',AMBERC='#d97706';
 const line=(x1,y1,x2,y2,color,width=2.5,dash=false,tip='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 6"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const rect=(x,y,w,h,fill,tip='',rx=4,stroke='var(--border-strong)')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const circ=(x,y,r,fill,tip='',stroke='var(--border-strong)',sw=1.2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const txt=(x,y,s,c='ts',tip='')=>xText(x,y,s,c,'middle',tip);
 const metric=(k,v,tip='')=>`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 /* 符号串：在 (cx,cy) 附近网格摆 count 个 sign */
 const signs=(cx,cy,sign,count,tip)=>{
  let s='';
  for(let i=0;i<count;i++){
   const gx=(i%3-1)*26,gy=(Math.floor(i/3)-.5)*22;
   s+=txt(cx+gx,cy+gy,sign,'tm',tip);
  }
  return s;
 };
 const lvl=q=>{
  const a=Math.abs(q);
  if(a<.25)return'中性';
  const w=a<1.6?'少量':a<3.4?'中等':'较多';
  return w+(q>0?'正电':'负电');
 };

 /* ---------------- 静电感应模式 ---------------- */
 let joined=true,grounded=false;
 let qA=0,qB=0; /* 净电荷（相对单位，正=正电） */
 function inductTargets(){
  const qc=+$('xqC').value,dist=+$('xqD').value;
  const prox=Math.max(0,1-dist/6);
  const s=qc*prox*.8; /* 感应强度，正表示 C 带正电把电子吸向 A */
  if(joined){
   if(grounded)return{tA:-s*1.35,tB:0}; /* 接地：远端电荷被大地中和 */
   const Q=qA+qB;
   return{tA:Q/2-s,tB:Q/2+s};
  }
  if(grounded)return{tA:qA,tB:0}; /* 接地线连在 B 上 */
  return{tA:qA,tB:qB};
 }
 let simT=0;
 function drawInduct(dt){
  simT+=dt;
  const qc=+$('xqC').value,dist=+$('xqD').value;
  const prox=Math.max(0,1-dist/6);
  const t=inductTargets(),rate=Math.min(1,dt*3.2);
  qA+=(t.tA-qA)*rate;qB+=(t.tB-qB)*rate;
  if(Math.abs(qA)<.02&&Math.abs(t.tA)<.02)qA=0;
  if(Math.abs(qB)<.02&&Math.abs(t.tB)<.02)qB=0;
  /* 布局 */
  const sep=joined?0:1;
  const ax=270-48*sep,bx=460+48*sep,by=150,bh=64;
  const cx=76-dist*22,cy=by;
  let g='';
  /* 标题行 */
  g+=txt(340,22,'导体 A、B 用绝缘柱支持，起初不带电','ts','装置与教材图 9.1-3 相同。');
  /* 台面与绝缘柱 */
  g+=line(110,308,570,308,GRAY,3,false,'实验台面。');
  g+=rect(ax-8,by+bh/2,16,86,'#94a3b8','绝缘柱：电荷不能经它流走。',3);
  g+=rect(bx-8,by+bh/2,16,86,'#94a3b8','绝缘柱：电荷不能经它流走。',3);
  /* 接地线 */
  if(grounded){
   const gx=bx+95;
   g+=line(gx-6,by,gx+30,by,GRAY,2.6,false,'接地线：导体与大地相连，可以交换电子。');
   g+=line(gx+30,by,gx+30,by+40,GRAY,2.6);
   g+=line(gx+18,by+40,gx+42,by+40,GRAY,2.6,false,'接地符号：接通大地。');
   g+=line(gx+23,by+47,gx+37,by+47,GRAY,2.2);
   g+=line(gx+27,by+54,gx+33,by+54,GRAY,2);
   g+=txt(gx+34,by-14,'接地','ts','导体与大地相连。');
   /* 接地时电子在大地与导体之间流动 */
   if(prox>0&&qc!==0){
    const up=qc>0; /* C 带正电：电子从大地流入导体 */
    const path=[[gx+30,by+54],[gx+30,by],[gx-4,by]];
    for(let i=0;i<3;i++){
     const ft=((simT*.5+i/3)%1);
     const f2=up?ft:1-ft;
     const[x,y]=pointOnPath(path,f2);
     g+=circ(x,y,4.5,NEGC,up?'电子从大地流入导体，中和远端正电荷。':'电子被排斥，经接地线流向大地。',NEGC,1);
    }
    g+=txt(gx+30,by+72,up?'电子从大地流入导体':'电子流向大地','ts',up?'C 带正电：电子经接地线向上进入导体。':'C 带负电：电子经接地线向下流入大地。');
   }
  }
  /* 导体 AB */
  const conn=joined?'接触，是一个导体':'已分开，各自独立';
  g+=rect(ax-95,by-bh/2,190,bh,'rgba(148,163,184,.25)','导体 A（'+conn+'）。内部自由电子可以移动。',30);
  g+=rect(bx-95,by-bh/2,190,bh,'rgba(148,163,184,.25)','导体 B（'+conn+'）。内部自由电子可以移动。',30);
  g+=txt(ax,by-bh/2-14,'导体 A','ts','导体 A。');
  g+=txt(bx,by-bh/2-14,'导体 B','ts','导体 B。');
  /* 电荷符号：接触且 C 在近旁时，电荷聚在近端/远端；分开或移开后均匀分布在各自一半 */
  const na=Math.min(6,Math.round(Math.abs(qA)*1.7)),nb=Math.min(6,Math.round(Math.abs(qB)*1.7));
  const crowd=joined&&prox>0;
  const sax=crowd?ax-58:ax,sbx=crowd?bx+58:bx;
  if(na)g+=signs(sax,by,qA>0?'+':'−',na,crowd?(qA>0?'近端带正电荷（缺电子）。':'近端带负电荷：自由电子被'+(qc>0?'吸引':'排斥')+'到靠 C 的一侧。'):(qA>0?'A 上正电荷较多（缺电子）。':'A 上负电荷较多（多电子）。'));
  if(nb)g+=signs(sbx,by,qB>0?'+':'−',nb,crowd?(qB>0?'远端带正电荷：自由电子被'+(qc>0?'吸走':'推来')+'，这里缺少电子。':'远端带负电荷。'):(qB>0?'B 上正电荷较多（缺电子）。':'B 上负电荷较多（多电子）。'));
  /* 箔片 */
  const foil=(x,q,tipT)=>{
   const ang=Math.min(1,Math.abs(q)/3.4)*32*Math.PI/180,fy=by+bh/2+6,L=34;
   const x1=x-Math.sin(ang)*L,y1=fy+Math.cos(ang)*L,x2=x+Math.sin(ang)*L,y2=fy+Math.cos(ang)*L;
   return line(x,fy,x1,y1,AMBERC,3,false,tipT)+line(x,fy,x2,y2,AMBERC,3,false,tipT);
  };
  g+=foil(ax-42,qA,'A 下的金属箔：张开说明 A 带了电。');
  g+=foil(bx+42,qB,'B 下的金属箔：张开说明 B 带了电。');
  /* C 球 */
  if(prox>0){
   const csign=qc>0?'+':qc<0?'−':'';
   const ccol=qc>0?POSC:qc<0?NEGC:'#94a3b8';
   g+=circ(cx,cy,30,qc===0?'#94a3b8':ccol,'带电体 C：用滑杆调它的电荷和距离。',ccol,2.4);
   if(csign){for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.6;g+=txt(cx+15*Math.cos(a),cy+15*Math.sin(a),csign,'ts','C 所带电荷的符号。')}}
   g+=txt(cx,cy+48,qc===0?'C（不带电）':'C（带'+(qc>0?'正':'负')+'电）','ts','带电体 C。');
   if(dist===0)g+=txt(cx+8,cy-44,'最近（不接触）','ts','C 靠近但不接触导体。');
  }else{
   g+=txt(70,40,'C 已移开到很远','ts','距离拉到最大相当于移开带电体。');
  }
  scene.innerHTML=g;
  /* 读数 */
  const stA=lvl(qA),stB=lvl(qB);
  const netQ=qA+qB,hasNet=Math.abs(netQ)>=.25;
  let story;
  if(grounded&&prox>0)story=qc>=0?'接地中：电子从大地流入导体，中和远端正电荷，导体正从大地获得净负电荷。':'接地中：电子被带负电的 C 排斥，经接地线流向大地，导体正失去电子。';
  else if(!joined&&Math.abs(qA)+Math.abs(qB)>.25)story='A、B 已分开：电荷被困在各自一半上，移开 C 也不会消失——这就是感应起电。';
  else if(prox>0&&joined&&!hasNet)story='静电感应中：近端带异种电荷，远端带同种电荷，总电荷仍为零。';
  else if(prox>0&&joined&&hasNet)story='静电感应中：导体已在之前接地时从大地转移了净电荷，总电荷不为零。';
  else if(prox===0&&hasNet)story='C 已移开：导体上的电荷是接地时“剩下”的净电荷，箔片保持张开。';
  else if(prox===0)story='导体整体电中性，箔片闭合。';
  else story='观察电荷分布的变化。';
  $('xoC').textContent=(qc>0?'+':'')+qc+(qc===0?'（不带电）':'');
  $('xoD').textContent=['最近','很近','较近','中等','较远','很远','已移开'][dist];
  readout.innerHTML=metric('A 的净电荷',stA,'相对等级，不对应库仑数。')
   +metric('B 的净电荷',stB,'相对等级，不对应库仑数。')
   +metric('A+B 总电荷',lvl(qA+qB),'不与大地接触时，总量保持不变。')
   +metric('当前现象',story,'跟着任务卡的顺序操作，对比不同结果。');
 }

 /* ---------------- 验电器模式 ---------------- */
 let scopeQ=0; /* 验电器上的净电荷 */
 let op='away'; /* near / touch / away */
 function drawScope(dt){
  const qs=+$('xqS').value;
  /* 目标箔片电荷 */
  let target;
  if(op==='near')target={net:scopeQ,ind:qs*.9}; /* 感应：箔片得到与 C 同种电荷 */
  else if(op==='touch')target={net:scopeQ,ind:qs*.9};
  else target={net:scopeQ,ind:0};
  if(op==='touch'){ /* 接触：电荷转移，验电器与带电体分电荷 */
   scopeQ+=(qs*.62-scopeQ)*Math.min(1,dt*2.6);
  }
  const foilQ=target.net+ (op==='away'?0:qs*.9);
  const rate=Math.min(1,dt*3.5);
  drawScopeState(foilQ,qs);
  $('xoS').textContent=(qs>0?'+':'')+qs+(qs===0?'（不带电）':'');
  const ang=Math.min(1,Math.abs(foilQ)/3.4);
  let story;
  if(op==='near')story='靠近不接触：静电感应，箔片张开；移开后会重新闭合。';
  else if(op==='touch')story='接触：电荷转移到验电器上。';
  else if(Math.abs(scopeQ)>.25)story='移开后箔片仍张开：接触时已经有电荷转移到验电器上——这是接触起电。';
  else story='验电器不带电，箔片闭合。';
  readout.innerHTML=metric('验电器净电荷',lvl(scopeQ),'接触起电转移来的电荷。')
   +metric('箔片张角',ang<.05?'闭合':ang<.4?'较小':ang<.75?'较大':'很大','张角大小反映电荷多少，只做定性比较。')
   +metric('当前现象',story,'对比“靠近”和“接触”两种方式的差别。');
 }
 function drawScopeState(foilQ,qs){
  const x=330,y=72,fy=y+100;
  let g='';
  /* 带电体位置：接触时球面与验电器顶球相碰 */
  const bx2=op==='away'?580:op==='near'?x-96:x-38;
  const bcol=qs>0?POSC:qs<0?NEGC:'#94a3b8';
  const bsign=qs>0?'+':qs<0?'−':'';
  g+=circ(bx2,y,26,qs===0?'#94a3b8':bcol,'带电体：靠近、接触或移开由按钮控制。',bcol,2.4);
  if(bsign)for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.6;g+=txt(bx2+13*Math.cos(a),y+13*Math.sin(a),bsign,'ts','带电体电荷符号。')}
  g+=txt(bx2,y+42,'带电体','ts','带电体。');
  /* 玻璃瓶与绝缘瓶塞 */
  g+=rect(x-80,fy-16,160,172,'rgba(148,163,184,.12)','玻璃瓶：内部有金属箔。',16);
  g+=rect(x-24,fy-26,48,14,'#a08454','绝缘瓶塞：导体棒穿过它伸入瓶内，电荷不能经瓶塞流走。',4);
  /* 顶端球、棒 */
  g+=circ(x,y,13,'var(--surface1)','导体棒上端的金属球。');
  g+=line(x,y+13,x,fy,GRAY,4,false,'导体棒。电荷沿棒移动。');
  g+=line(x-26,fy,x+26,fy,GRAY,4,false,'金属丝悬挂两片金属箔。');
  /* 靠近=感应：顶端出现异种电荷；接触=起电：同种电荷转移到验电器上 */
  if(op==='near'&&qs!==0){
   const topSign=qs>0?'−':'+';
   g+=txt(x,y,topSign,'tm','静电感应：自由电子'+(qs>0?'被吸引向上':'被排斥向下')+'，顶端带异种电荷。');
  }
  if(op==='touch'&&qs!==0){
   g+=txt(x,y,bsign,'tm','接触起电：'+ (qs>0?'电子从验电器流向带正电的物体，验电器带上同种正电荷。':'电子从带电体流入验电器，验电器带上同种负电荷。'));
   g+=txt(x-20,y-30,bsign,'ts','同种电荷转移到验电器上。');
  }
  /* 箔片 */
  const ang=Math.min(1,Math.abs(foilQ)/3.4)*36*Math.PI/180,L=52;
  const x1=x-Math.sin(ang)*L,y1=fy+Math.cos(ang)*L,x2=x+Math.sin(ang)*L,y2=fy+Math.cos(ang)*L;
  g+=line(x,fy,x1,y1,AMBERC,3.4,false,'两片金属箔带同种电荷，互相排斥而张开。');
  g+=line(x,fy,x2,y2,AMBERC,3.4,false,'两片金属箔带同种电荷，互相排斥而张开。');
  /* 箔片电荷符号 */
  const fq=Math.min(3,Math.round(Math.abs(foilQ)));
  if(fq>0){
   const fsign=foilQ>0?'+':'−';
   g+=txt(x1-8,y1+6,fsign,'tm','箔片上的电荷。');
   g+=txt(x2+8,y2+6,fsign,'tm','箔片上的电荷。');
  }
  g+=txt(x,fy+172,'验电器','ts','带电体靠近或接触上端时，箔片张开。');
  g+=txt(340,366,'张角大小只作定性比较：电荷越多，张角越大','ts','验电器只能检测是否带电和粗略多少。');
  scene.innerHTML=g;
 }

 /* ---------------- 主循环 ---------------- */
 let lastTs=null;
 const loop=ts=>{
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden){if(mode==='induct')drawInduct(dt);else drawScope(dt)}
  requestAnimationFrame(loop);
 };
 /* 控件事件 */
 $('xbJoin').onclick=()=>{joined=true;$('xbJoin').classList.add('on');$('xbSplit').classList.remove('on')};
 $('xbSplit').onclick=()=>{joined=false;$('xbSplit').classList.add('on');$('xbJoin').classList.remove('on')};
 $('xbGndOn').onclick=()=>{grounded=true;$('xbGndOn').classList.add('on');$('xbGndOff').classList.remove('on')};
 $('xbGndOff').onclick=()=>{grounded=false;$('xbGndOff').classList.add('on');$('xbGndOn').classList.remove('on')};
 const setOp=(o,btn)=>{op=o;['xsNear','xsTouch','xsAway'].forEach(id=>$(id).classList.toggle('on',id===btn))};
 $('xsNear').onclick=()=>setOp('near','xsNear');
 $('xsTouch').onclick=()=>setOp('touch','xsTouch');
 $('xsAway').onclick=()=>setOp('away','xsAway');
 $('xsReset').onclick=()=>{scopeQ=0};
 document.querySelectorAll('[data-xecmode]').forEach(b=>b.onclick=()=>{
  mode=b.dataset.xecmode;
  document.querySelectorAll('[data-xecmode]').forEach(q=>q.classList.toggle('on',q===b));
  $('xec-induct').hidden=mode!=='induct';$('xec-scope').hidden=mode!=='scope';
 });
 requestAnimationFrame(loop);
}
