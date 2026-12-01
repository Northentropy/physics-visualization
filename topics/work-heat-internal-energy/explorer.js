/* 功、热和内能的改变实验台：绝热拖活塞（T·V^0.4=C）与单纯传热（温度向热源渐近）两种模式对比。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('whPanel'),cmp=$('whCmp');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',GRAY='#64748b',BROWN='#92400e';
/* 模型：一定质量的理想气体，U∝T（开尔文温度）；初态 T0=300K、V0=16mL、U0=100%。
   绝热：T·V^0.4=C（γ≈1.4 → γ−1=0.4），进入本模式时以当前状态为起点确定 C；
   传热：活塞锁定体积不变，T 向热源温度按指数规律渐近。 */
const T0=300,V0=16,VMIN=8,VMAX=24,GASBOT=322,PX=13;
const st={mode:'work',V:V0,T:T0,C:T0*Math.pow(V0,.4),Ts:80,time:0,hist:[],uEntry:100,rec:{work:null,heat:null}};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
function sgn(v){if(Math.abs(v)<0.049)return'0.0';return(v>0?'+':'-')+Math.abs(v).toFixed(1)}
function uPct(){return st.T/T0*100}
function gasH(){return 30+(st.V-VMIN)*PX}
function surfY(){return GASBOT-gasH()}
function pistonY(){return surfY()-13}
function svgY(e){const r=document.getElementById('xsvg').getBoundingClientRect();return(e.clientY-r.top)*430/r.height}

/* 分子：圆点+运动箭头，颜色按温度分冷/温/热三档 */
function molecules(surf){
 const gx0=110,gx1=200,gyT=surf+7,gyB=GASBOT-9,n=12;
 const sp=Math.sqrt(Math.max(.3,st.T/T0));
 const col=st.T>=370?RED:(st.T>=320?ORANGE:BLUE);
 let s='';
 for(let i=0;i<n;i++){
  const fx=rnd(i+3),fy=rnd(i+53);
  const x=gx0+5+fx*(gx1-gx0-10),y=gyT+3+fy*Math.max(4,gyB-gyT-3);
  const a=rnd(i+80)*Math.PI*2,l=(5+rnd(i+120)*6)*Math.min(1.3,Math.max(.65,sp));
  s+=xa(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,col,1.2,'圆点表示气体分子，数量固定表示气体质量一定；箭头长短定性表示温度高低——温度越高运动越剧烈（示意）。')+xci(x,y,3,col,'','',.95);
 }
 return s;
}

function flame(cx,y,sc,col,tip){
 return `<path d="M${cx} ${y} q${-13*sc} ${-10*sc} ${-6*sc} ${-26*sc} q${2*sc} ${7*sc} ${7*sc} ${8*sc} q${-2*sc} ${-12*sc} ${6*sc} ${-20*sc} q${12*sc} ${12*sc} ${-7*sc} ${38*sc} Z" fill="${col}" opacity=".85" data-tip="${esc(tip)}"/>`;
}

function cmpHTML(){
 const rw=st.rec.work,rh=st.rec.heat;
 let h='<h3>两条途径对比</h3>';
 if(!rw&&!rh){
  h+='<p>点“记录做功结果 / 记录传热结果”把当前温度和内能存下来：先走一条途径记录，再切换另一条途径走到相近温度再记录，就能看到两次 ΔU 是否相同。</p>';
  return h;
 }
 if(rw)h+=`<span class="whRec"><b>做功记录</b>：T≈${rw.T.toFixed(0)} K，U≈${rw.U.toFixed(1)}%（自初态 ΔU≈${sgn(rw.U-100)}%）</span>`;
 if(rh)h+=`<span class="whRec"><b>传热记录</b>：T≈${rh.T.toFixed(0)} K，U≈${rh.U.toFixed(1)}%（自初态 ΔU≈${sgn(rh.U-100)}%）</span>`;
 if(rw&&rh){
  const same=Math.abs(rw.U-rh.U)<1.5;
  h+=`<p><b>对比：</b>${same?`两次内能几乎相同（U≈${((rw.U+rh.U)/2).toFixed(0)}%）⇒ 自初态出发 ΔU 相同：殊途同归，效果等效；但做功是能量转化、传热是能量转移，本质不同。`:`两次内能不同（U 分别 ${rw.U.toFixed(1)}%、${rh.U.toFixed(1)}%）——内能是状态量，温度不同则 U 不同。把另一条途径的终点温度调到相同再记录，ΔU 就会相同。`}</p>`;
 }
 return h;
}

function render(){
 const T=st.T,U=uPct(),dU=U-st.uEntry,V=st.V,work=st.mode==='work';
 const surf=surfY(),py=pistonY(),tC=T-273.15,TsK=st.Ts+273.15;
 let s=xt(340,24,work?'绝热做功：拖动活塞压缩或膨胀气体，不换热':'单纯传热：活塞锁定，温度向热源温度渐近','th');
 /* ---------- 左：气缸装置 ---------- */
 const pistonTip=work?'活塞：按住上下拖动改变体积——外界对气体做功。':'活塞已锁定：单纯传热不做功，体积不能改变。';
 s+=`<rect x="100" y="62" width="110" height="268" rx="8" fill="#e0f2fe" stroke="${work?BROWN:GRAY}" stroke-width="${work?4:2.2}" data-tip="${esc(work?'厚壁绝热容器：气体与外界不交换热量，Q 恒为 0。':'容器底部与恒温源接触，只允许传热、不做功。')}"/>`;
 s+=`<rect x="107" y="${surf+4}" width="96" height="${GASBOT-6-surf}" fill="${BLUE}" opacity=".13" data-tip="${esc('被封闭的一定质量气体。')}"/>`;
 s+=molecules(surf);
 s+=`<rect x="102" y="${py}" width="106" height="13" rx="4" fill="${work?ORANGE:GRAY}" opacity=".9" stroke="var(--surface)" stroke-width="1" data-tip="${esc(pistonTip)}"/>`;
 if(!work)s+=`<rect x="104" y="${py+2}" width="9" height="9" rx="2" fill="${RED}" opacity=".85"/><rect x="197" y="${py+2}" width="9" height="9" rx="2" fill="${RED}" opacity=".85"/>`;
 if(work)s+=`<rect id="whPiston" x="100" y="${py-22}" width="110" height="50" fill="${ORANGE}" opacity="0" data-tip="${esc(pistonTip)}"/>`;
 /* 温度计 */
 const tH=clampNum((T-200)/300,0,1)*186;
 s+=`<rect x="56" y="104" width="15" height="196" rx="7.5" fill="var(--surface)" stroke="${GRAY}" stroke-width="1.6" data-tip="${esc('温度计：红柱高度表示温度高低（示意，非精确刻度）。')}"/>`;
 s+=`<rect x="59.5" y="${300-tH}" width="8" height="${tH+4}" fill="${RED}" opacity=".85"/>`;
 s+=`<circle cx="63.5" cy="306" r="9" fill="${RED}" opacity=".85"/>`;
 s+=xt(63.5,95,'T','tiny','middle','温度计：红色表示温度，越热越红（示意）。');
 s+=xt(63.5,321,T.toFixed(0)+' K','tiny','middle','气体的热力学温度。摄氏温度 = K − 273.15。');
 /* 状态标签（气缸右侧空档） */
 s+=xt(218,84,'V = '+V.toFixed(1)+' mL','tm','start',work?'体积：拖动活塞或用滑块改变；体积变化就是外界对气体做功。':'体积：活塞锁定，单纯传热不做功，体积保持切换时的值。');
 s+=xt(218,102,'T = '+T.toFixed(1)+' K','tm','start','热力学温度；一切比例计算都用 K。');
 s+=xt(218,120,'t = '+tC.toFixed(1)+' ℃','tm','start','摄氏温度 = K − 273.15；热源温度滑块用的就是 ℃。');
 s+=xt(218,140,'U = '+U.toFixed(1)+'%','th','start','内能：相对初态 300 K 的百分数；理想气体内能与热力学温度成正比。');
 /* 底部：绝热说明 或 恒温源+热流 */
 if(work){
  s+=xt(150,362,'绝热：不吸热、不放热（Q＝0）','tm','middle','厚壁绝热容器：气体与外界不交换热量，内能变化全部来自做功。');
 }else{
  const heating=TsK>T+1.5,cooling=TsK<T-1.5;
  s+=flame(150,400,.72,heating?ORANGE:(cooling?CYAN:GRAY),heating?'恒温源比气体热：热量从热源传入气体（Q>0，吸热）。':cooling?'恒温源比气体冷：热量从气体传向热源（Q<0，放热）。':'恒温源与气体温度相同：无净热传递。');
  s+=xt(150,414,'t_s = '+st.Ts+' ℃','tm','middle','热源（恒温源）温度，用摄氏输入；内部换算开尔文温度后与气体温度比较。');
  const ac=heating?ORANGE:(cooling?BLUE:GRAY);
  for(const fx of[128,150,172]){
   if(heating)s+=`<path d="M${fx} 360 q 4 -5.5 0 -11 q -4 -5.5 0 -11" fill="none" stroke="${ac}" stroke-width="2.4" stroke-linecap="round"/>`+xh(fx,338,-Math.PI/2,ac,5.5);
   else if(cooling)s+=`<path d="M${fx} 338 q 4 5.5 0 11 q -4 5.5 0 11" fill="none" stroke="${ac}" stroke-width="2.4" stroke-linecap="round"/>`+xh(fx,360,Math.PI/2,ac,5.5);
  }
  if(heating||cooling)s+=xt(190,346,heating?'Q>0 吸热':'Q<0 放热','tiny','start',heating?'热流方向：从恒温源流向气体——热总是从高温处传向低温处。':'热流方向：从气体流向恒温源——热总是从高温处传向低温处。');
  else s+=xt(150,346,'温差≈0：无净热传递','tiny','middle','两边温度相同，宏观上不再有热量传递（动态平衡）。');
 }
 /* ---------- 右：状态卡 ---------- */
 const c1=work?GREEN:RED;
 s+=`<rect x="335" y="56" width="330" height="66" rx="12" fill="var(--surface)" stroke="${c1}" stroke-width="1.6"/>`;
 s+=xt(500,74,work?'绝热过程：ΔU = W':'单纯传热：ΔU = Q','th','middle','教材结论：绝热过程中内能变化量等于外界对系统做的功；单纯传热过程中内能变化量等于传递的热量。');
 s+=xt(500,97,work?'做功＝能量转化':'传热＝能量转移','tm','middle',work?'做功时内能与机械能等其他形式的能相互转化。':'传热只是内能在不同物体（或同一物体不同部分）之间转移，能量形式不变。');
 s+=xt(500,115,work?'W＞0 外界对系统做功 · W＜0 系统对外做功':'Q＞0 系统吸热 · Q＜0 系统放热','tiny','middle','功以“外界对系统做功”为正；热量以“系统吸热”为正。');
 /* ---------- 右：能量本质卡 ---------- */
 s+=`<rect x="335" y="132" width="330" height="78" rx="12" fill="var(--surface)" stroke="${GRAY}" stroke-width="1.4"/>`;
 if(work){
  s+=`<rect x="352" y="152" width="108" height="34" rx="10" fill="${BROWN}" opacity=".14" stroke="${BROWN}" stroke-width="1.6"/>`+xt(406,169,'机械能','th','middle');
  s+=xa(466,169,540,169,BROWN,2.6,'外界通过活塞对气体做功 W。');
  s+=`<rect x="546" y="152" width="108" height="34" rx="10" fill="${RED}" opacity=".12" stroke="${RED}" stroke-width="1.6"/>`+xt(600,169,'内能','th','middle');
  s+=xt(500,196,'能量转化：机械能 → 内能（形式改变）','tiny','middle','做功把其他形式的能转化为内能——这就是“转化”。');
 }else{
  s+=`<rect x="352" y="152" width="108" height="34" rx="10" fill="${RED}" opacity=".12" stroke="${RED}" stroke-width="1.6"/>`+xt(406,169,'高温物体内能','th','middle');
  s+=xa(466,169,540,169,ORANGE,2.6,'热量 Q：从高温物体传向低温气体。');
  s+=`<rect x="546" y="152" width="108" height="34" rx="10" fill="${BLUE}" opacity=".14" stroke="${BLUE}" stroke-width="1.6"/>`+xt(600,169,'气体内能','th','middle');
  s+=xt(500,196,'能量转移：内能 → 内能（形式不变）','tiny','middle','传热只是内能在物体间转移——这就是“转移”，不是转化。');
 }
 /* ---------- 右：图 ---------- */
 const GX0=372,GX1=636,GY0=378,GY1=240;
 s+=xl(GX0,GY0,GX1+8,GY0,'var(--muted)',1.4)+xl(GX0,GY0,GX0,GY1-8,'var(--muted)',1.4);
 if(work){
  s+=xt(504,225,'T–V 图：点沿绝热线移动','tiny','middle','横轴体积、纵轴温度；拖动活塞时当前点沿这条绝热线移动。');
  s+=xt(GX1+2,390,'V/mL','tiny','end')+xt(GX0-8,233,'T/K','tiny','end')+xt(GX0-8,382,'O','tiny','end');
  const cst=st.C,tAtV=v=>cst/Math.pow(v,.4);
  const tLo=tAtV(VMAX),tHi=tAtV(VMIN),pad=Math.max(6,(tHi-tLo)*.12);
  const yT=t=>GY0-(t-(tLo-pad))/((tHi-tLo)+2*pad)*(GY0-GY1);
  const xV=v=>GX0+(v-VMIN)/(VMAX-VMIN)*(GX1-GX0);
  let d='';
  for(let i=0;i<=60;i++){const v=VMIN+(VMAX-VMIN)*i/60;d+=(i?'L':'M')+xV(v).toFixed(1)+' '+yT(tAtV(v)).toFixed(1)+' '}
  s+=`<path d="${d}" fill="none" stroke="${GREEN}" stroke-width="2.6" stroke-linejoin="round" data-tip="${esc('绝热线：T·V^0.4=C。体积减半温度约升高三成，不是线性翻倍。')}"/>`;
  if(T0>tLo-pad&&T0<tHi+pad){
   s+=xl(GX0,yT(T0),GX1,yT(T0),'var(--muted)',1.1,true,.65)+xt(GX1-4,yT(T0)-9,'初态 300 K','tiny','end');
  }
  s+=xci(xV(V),yT(T),6.5,RED,'','当前状态（体积、温度）：圆点表示气体当前所处的状态点。');
 }else{
  s+=xt(504,225,'T–t 图：温度向热源温度渐近','tiny','middle','横轴为本次传热经过的模型时间；曲线越平缓说明离热源温度越近。');
  s+=xt(GX1+2,390,'t/s','tiny','end')+xt(GX0-8,233,'T/K','tiny','end')+xt(GX0-8,382,'O','tiny','end');
  const t1=Math.max(14,st.time),t0=t1-14;
  let lo=st.T,hi=st.T;if(TsK<lo)lo=TsK;if(TsK>hi)hi=TsK;
  for(const h of st.hist)if(h.t>=t0-1){if(h.T<lo)lo=h.T;if(h.T>hi)hi=h.T}
  const pad=Math.max(10,(hi-lo)*.15);lo-=pad;hi+=pad;
  const yT=t=>GY0-(t-lo)/(hi-lo)*(GY0-GY1),tx=t=>GX0+(t-t0)/(t1-t0)*(GX1-GX0);
  s+=xl(GX0,yT(TsK),GX1,yT(TsK),'var(--muted)',1.1,true,.7)+xt(GX1-4,yT(TsK)-9,'T_s = '+TsK.toFixed(0)+' K','tiny','end');
  if(st.hist.length>1){
   let d='';
   for(const h of st.hist){if(h.t<t0-0.5)continue;const px=tx(h.t),pyy=yT(h.T);d+=(d?'L':'M')+px.toFixed(1)+' '+pyy.toFixed(1)+' '}
   s+=`<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="2.4" stroke-linejoin="round" data-tip="${esc('温度随时间逐渐向热源温度靠近——渐近过程，不会跳变。')}"/>`;
  }
  if(st.hist.length)s+=xci(tx(st.hist[0].t),yT(st.hist[0].T),4.5,GRAY,'','本次传热起点（切换模式时的温度）：灰点表示进入传热模式时的初始温度。');
  s+=xci(tx(st.time),yT(st.T),6,RED,'','当前温度：圆点表示当前温度。');
 }
 scene.innerHTML=s;
 /* ---------- 读数 ---------- */
 const dirTxt=work?(dU>0.5?'外界→气体（W>0）':dU<-0.5?'气体→外界（W<0）':'≈无净功'):(Math.abs(TsK-T)<1.5?'≈无净传递':TsK>T?'热源→气体（吸热）':'气体→热源（放热）');
 readout.innerHTML=
  metric('温度 T',T.toFixed(1)+' K','热力学温度；摄氏温度 = K − 273.15，实验台左侧同时标出 ℃。')+
  metric('体积 V',V.toFixed(1)+' mL'+(work?'':'（锁定）'),work?'拖动活塞或滑块改变；体积变化就是做功。':'活塞锁定：单纯传热不做功，体积保持切换时的值。')+
  metric('内能 U',U.toFixed(1)+'%','相对初态 300 K 内能的百分数；理想气体内能与热力学温度成正比。')+
  metric('ΔU 自初态',sgn(U-100)+'%','内能是状态量：只由温度决定，与到达路径无关——同温必同 U。')+
  metric(work?'净功 W（外界对系统）':'净热量 Q（系统吸热）',sgn(dU)+'% U₀',work?'绝热 Q=0：ΔU=W。正＝外界对系统做功（压缩），负＝系统对外做功（膨胀）。':'单纯传热 W=0：ΔU=Q。正＝系统吸热，负＝系统放热。单位为相对初态内能的百分数。')+
  metric('能量流向',dirTxt,work?'净功符号与体积变化方向一致：压缩外界对系统做功为正、膨胀为负。':'热量总是从高温处传向低温处；温度相同则无净热传递。')+
  (work?'':metric('热源 t_s',st.Ts+' ℃ ≈ '+TsK.toFixed(0)+' K','恒温源温度；气体温度逐渐向它靠近。'));
 /* ---------- 面板 ---------- */
 if(work){
  panel.innerHTML='<h3>绝热做功：没有传热，只有功</h3><p>拖动活塞（或用体积滑块）改变体积时，筒内气体与外界不交换热量——Q 恒为 0，内能的变化全部等于外界对系统做的净功：压缩时外界对气体做功、内能增加、温度升高（引火仪原理）；膨胀时气体对外做功、内能减少、温度降低（瓶塞跳出、瓶内出现白雾的原理）。温度按绝热关系 T·V<sup>0.4</sup>=C 估算（空气 γ≈1.4 的近似）：体积减半温度约升高三成，不是线性翻倍。注意体积回到同一值时温度必回到同一值——这正是“做功的数量只由始末状态决定”的体现。内能用相对百分数显示：100% 对应初态 300 K；理想气体模型下内能与热力学温度成正比，所以内能是状态量——同一温度必同一内能，无论走做功还是传热，到达同一温度 ΔU 都相同，这就是“殊途同归”。</p>';
 }else{
  panel.innerHTML='<h3>单纯传热：没有做功，只有热量</h3><p>切换后活塞锁定、体积不变，气体只与热源交换热量。热量总是从高温处传向低温处：热源比气体热时热传入气体（Q＞0、系统吸热、内能增加）；热源比气体冷时热传出（Q＜0、系统放热、内能减少）；两边温度相同时无净热传递。温度不是瞬间跳变，而是逐渐向热源温度靠近——等读数稳定后才谈“最终温度”。ΔU=Q：这一过程中系统内能的变化量等于传递的热量。热量是过程量：只能说“本次传热传了多少热”，不能说气体“含有”热量。做功与传热殊途同归：到达同一温度 ΔU 相同，但做功是机械能转化成内能、传热是内能在物体间转移——效果等效，本质不同。</p>';
 }
 cmp.innerHTML=cmpHTML();
}

function setMode(m){
 if(m===st.mode)return;
 if(m==='work'){st.C=st.T*Math.pow(st.V,.4);st.mode='work'}
 else{st.mode='heat';st.time=0;st.hist=[]}
 st.uEntry=uPct();
 sync();
}
function setV(v){
 v=clampNum(v,VMIN,VMAX);
 st.V=v;
 if(st.mode==='work')st.T=st.C/Math.pow(st.V,.4);
 sync();
}
function sync(){
 $('whOV').textContent=st.V.toFixed(1)+' mL';
 $('whOTs').textContent=st.Ts+' ℃';
 $('whV').value=Math.round(st.V*10)/10;
 $('whTs').value=st.Ts;
 $('whV').disabled=st.mode!=='work';
 $('whRec').textContent=st.mode==='work'?'记录做功结果':'记录传热结果';
 $('whVBox').classList.toggle('hidden',st.mode!=='work');
 $('whTsBox').classList.toggle('hidden',st.mode==='work');
 document.querySelectorAll('[data-whmode]').forEach(b=>b.classList.toggle('on',b.dataset.whmode===st.mode));
 document.querySelectorAll('[data-whpreset]').forEach(b=>b.classList.toggle('hidden',st.mode!=='work'));
 render();
}

/* 传热模式：温度按指数规律向热源温度渐近（τ≈1.1s 的教学节奏） */
setInterval(()=>{
 if(st.mode!=='heat')return;
 const TsK=st.Ts+273.15,k=1-Math.exp(-.08/1.1);
 st.T+=(TsK-st.T)*k;
 if(Math.abs(TsK-st.T)<.03)st.T=TsK;
 st.time+=.08;
 st.hist.push({t:st.time,T:st.T});
 if(st.hist.length>400)st.hist.shift();
 render();
},80);

/* 活塞拖动（仅绝热模式） */
let dragging=false,grabOff=0;
scene.parentElement.addEventListener('pointerdown',e=>{
 const t=e.target;
 if(t&&t.id==='whPiston'&&st.mode==='work'){dragging=true;grabOff=svgY(e)-surfY();e.preventDefault()}
});
window.addEventListener('pointermove',e=>{
 if(!dragging||st.mode!=='work')return;
 const y=svgY(e)-grabOff;
 setV(VMIN+((GASBOT-y)-30)/PX);
});
window.addEventListener('pointerup',()=>{dragging=false});

$('whV').addEventListener('input',()=>setV(+$('whV').value));
$('whTs').addEventListener('input',()=>{st.Ts=clampNum(+$('whTs').value,-50,200);$('whOTs').textContent=st.Ts+' ℃';sync()});
$('whRec').onclick=()=>{st.rec[st.mode]={T:st.T,U:uPct()};cmp.innerHTML=cmpHTML()};
$('whClear').onclick=()=>{st.rec={work:null,heat:null};cmp.innerHTML=cmpHTML()};
document.querySelectorAll('[data-whmode]').forEach(b=>b.onclick=()=>setMode(b.dataset.whmode));
document.querySelectorAll('[data-whpreset]').forEach(b=>b.onclick=()=>{
 if(st.mode!=='work')return;
 setV(b.dataset.whpreset==='half'?VMIN:V0);
});

sync();
window.workHeatData=function(){
 const T=st.T,U=uPct(),TsK=st.Ts+273.15;
 return{
  beats:BEATS.length,mode:st.mode,V:st.V,T:T,tCelsius:T-273.15,U:U,
  dUentry:U-st.uEntry,dUfromInitial:U-100,
  adiabaticC:st.C,Ts:st.Ts,TsK:TsK,
  heatDirection:st.mode==='heat'?(Math.abs(TsK-T)<1.5?'equilibrium':TsK>T?'intoGas':'outOfGas'):'none',
  records:{work:st.rec.work,heat:st.rec.heat},
  pistonLocked:st.mode!=='work',
  facts:{
   adiabaticModel:'T·V^0.4=C（γ≈1.4 近似），绝热 Q=0 时 ΔU=W',
   pureHeatModel:'单纯传热 W=0，V 不变，ΔU=Q，T 向热源温度渐近',
   internalEnergy:'理想气体 U∝T（开尔文温度），U% 相对初态 300K',
   stateFunction:'内能是状态量：同温必同 U，自同一初态 ΔU 必相同（殊途同归）',
   essence:'做功＝能量转化（机械能→内能）；传热＝能量转移（内能→内能）',
   signWork:'W 以外界对系统做功为正：压缩为正、膨胀为负',
   signHeat:'Q 以系统吸热为正：吸热为正、放热为负',
   heatDirectionRule:'热量总是从高温处传向低温处；温差为零无净传递'
  }
 };
};
}
