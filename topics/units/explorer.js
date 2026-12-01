/* 实验台：单位推导机 + 量纲检验员 */
let mode='build',curQ='v';
const SUP={'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³'};
function supN(n){return String(Math.abs(n)).split('').map(d=>SUP[d]).join('')}
function unitStr(em,ek,es){
 const pos=[],neg=[];
 const put=(sym,e)=>{if(e>0)pos.push(sym+(e>1?supN(e):''));else if(e<0)neg.push(sym+(e<-1?supN(e):''))};
 put('kg',ek);put('m',em);put('s',es);
 if(!pos.length&&!neg.length)return'1（无单位）';
 const num=pos.length?pos.join('·'):'1';
 const den=neg.join('·');
 return neg.length?num+'/'+(neg.length>1?`(${den})`:den):num;
}
const QUANT={
 v:{name:'速度 v',formula:'v = Δx / Δt',hint:'位移（m）除以时间（s）',target:[1,0,-1],unit:'m/s'},
 a:{name:'加速度 a',formula:'a = Δv / Δt',hint:'速度（m/s）除以时间（s）',target:[1,0,-2],unit:'m/s²'},
 F:{name:'力 F',formula:'F = m·a（牛顿第二定律）',hint:'质量（kg）乘加速度（m/s²）',target:[1,1,-2],unit:'N = kg·m/s²'},
 rho:{name:'密度 ρ',formula:'ρ = m / V',hint:'质量（kg）除以体积（m³）',target:[-3,1,0],unit:'kg/m³'},
 p:{name:'压强 p',formula:'p = F / S',hint:'力（N）除以面积（m²）',target:[-1,1,-2],unit:'Pa = kg/(m·s²)'},
 W:{name:'功 W',formula:'W = F·l',hint:'恒力且力沿位移方向时，力（N）乘位移大小（m）',target:[2,1,-2],unit:'J = kg·m²/s²'}};

function renderBuild(){
 const q=QUANT[curQ];
 const em=+$('inEm').value,ek=+$('inEk').value,es=+$('inEs').value;
 $('oem').textContent=em;$('oek').textContent=ek;$('oes').textContent=es;
 const mine=unitStr(em,ek,es);
 const ok=em===q.target[0]&&ek===q.target[1]&&es===q.target[2];
 let g='';
 g+=xText(340,30,`目标：${q.name} ｜ ${q.formula}`,'th','middle','目标物理量和它的定义公式——单位就从这个公式推导。');
 g+=xText(340,58,q.hint,'ts','middle','公式里的每个物理量换成它的单位。');
 /* 三块积木 */
 const bricks=[['m',em,'#b45309',150,'长度 · 米'],['kg',ek,'#047857',340,'质量 · 千克'],['s',es,'#0369a1',530,'时间 · 秒']];
 for(const[sym,e,c,x,lab]of bricks){
  g+=`<g data-tip="${esc(lab)}的指数：在公式分子里每出现一次加 1，分母里每出现一次减 1。"><rect x="${x-70}" y="90" width="140" height="70" rx="12" fill="${c}" opacity=".95"/>`;
  g+=`<text x="${x}" y="118" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">${sym}</text>`;
  g+=`<text x="${x}" y="145" text-anchor="middle" font-size="15" font-weight="650" fill="#fff">指数 ${e>0?'+'+e:e}</text></g>`;
 }
 /* 拼出的单位 */
 const col=ok?'var(--ok)':'var(--bad)';
 g+=`<rect x="140" y="190" width="400" height="64" rx="14" fill="none" stroke="${col}" stroke-width="2.5" data-tip="你当前拼出的单位。"/>`;
 g+=`<text x="340" y="224" text-anchor="middle" font-size="24" font-weight="700" fill="${col}">${esc(mine)}</text>`;
 g+=xText(340,286,ok?`✔ 拼对了！${q.unit} 正是 ${q.name} 的单位`:`继续调指数——对照公式 ${q.formula}`,ok?'th':'ts','middle',ok?'目标达成。试试换一个物理量。':'还没拼对。数一数公式里 m、kg、s 各乘除了几次。');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  ['你拼出的单位',mine,'由三个指数组合而成。'],
  ['目标单位',q.unit,'由定义公式推导出来的正确单位。'],
  ['状态',ok?'✔ 一致':'✘ 还不一致',ok?'等号两边对上了。':'对照定义公式再数一数。']
 ].map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`).join('');
}

/* ---------- 量纲检验员 ---------- */
const CKQ=[
 {f:'x = v·t（匀速直线运动：位移 = 速度 × 时间）',a:true,why:'右边：m/s × s = m，和位移的单位一致。这个形式只适用于匀速直线运动。'},
 {f:'v = a·t²（速度 = 加速度 × 时间²）',a:false,why:'右边：m/s² × s² = m，是长度不是速度，单位对不上。匀变速直线运动中正确的是 v = v₀ + at（或 Δv = aΔt）。'},
 {f:'F = m·a（力 = 质量 × 加速度）',a:true,why:'右边：kg × m/s² = kg·m/s²，正是牛顿 N。'},
 {f:'V = ⅓πR³h（圆锥体积）',a:false,why:'右边单位是 m³·m = m⁴，体积应该是 m³，公式肯定错。正确的是 V = ⅓πR²h。'},
 {f:'x = ½at²（初速度为零的匀加速直线运动）',a:true,why:'右边：m/s² × s² = m，½ 是纯数没有单位，两边一致。这个形式要求初速度为零且加速度恒定。'},
 {f:'ρ = m·V（密度 = 质量 × 体积）',a:false,why:'右边单位是 kg·m³，密度应该是 kg/m³。正确的是 ρ = m/V。'},
 {f:'W = F·l（恒力且力沿位移方向：功 = 力 × 位移大小）',a:true,why:'右边：N × m = kg·m²/s²，正是焦耳 J。这个形式要求力恒定并沿位移方向。'}];
let ci=0,cscore=0,canswered=0,clock=false,cfinished=false;

function renderCk(){
 if(cfinished){
  const pct=Math.round(cscore/CKQ.length*100);
  $('ckquiz').innerHTML=`<div class="card" style="padding:18px;margin:10px 0">
  <p style="font-size:17px;line-height:1.6;margin:0 0 6px"><b>已完成全部 ${CKQ.length} 题</b></p>
  <p style="font-size:22px;line-height:1.5;margin:8px 0"><b>总成绩：${cscore} / ${CKQ.length}（${pct} 分）</b></p>
  <p style="font-size:15px;line-height:1.6;margin:0 0 12px">${cscore===CKQ.length?'全部答对。量纲检验的关键就是：等号两边单位必须完全相同。':'答错的题可以重新判断一遍；记住只看单位是否一致，不需要真的算出数值。'}</p>
  <div class="modebar" style="margin-top:6px"><button id="ckrestart" data-tip="清空本次成绩，从第 1 题重新开始。">重新开始</button></div></div>`;
  $('ckrestart').onclick=()=>{ci=0;cscore=0;canswered=0;clock=false;cfinished=false;renderCk()};
  ckScore();
  return;
 }
 const it=CKQ[ci];
 $('ckquiz').innerHTML=`<div class="card" style="padding:18px;margin:10px 0">
 <p style="font-size:17px;line-height:1.6;margin:0 0 6px"><b>第 ${ci+1} / ${CKQ.length} 题</b></p>
 <p style="font-size:18px;line-height:1.6;margin:0 0 14px">${esc(it.f)}</p>
 <p style="font-size:15px;margin:0 0 10px">等号两边的单位一致吗？</p>
 <div class="modebar"><button id="ckyes" data-tip="两边单位完全相同。">一致 ✔</button><button id="ckno" data-tip="两边单位对不上，公式肯定错。">不一致 ✘</button></div>
 <p id="ckfb" style="min-height:48px;font-size:16px;line-height:1.6;margin:12px 0 0"></p>
 <div class="modebar" style="margin-top:6px"><button id="cknext" hidden>${ci===CKQ.length-1?'完成并查看成绩':'下一题 →'}</button></div></div>`;
 $('ckyes').onclick=()=>ckAnswer(true);$('ckno').onclick=()=>ckAnswer(false);
 $('cknext').onclick=()=>{if(ci===CKQ.length-1){cfinished=true;clock=false;renderCk();return}ci++;clock=false;renderCk()};
 ckScore();
}
function ckAnswer(yes){
 if(clock)return;clock=true;
 const it=CKQ[ci],ok=yes===it.a;
 canswered++;if(ok)cscore++;
 $('ckfb').innerHTML=(ok?'<span style="color:var(--ok,#5fd08a)">✔ 答对了。</span>':'<span style="color:var(--bad,#e86a6a)">✘ 不对。</span>')+esc(it.why);
 $('cknext').hidden=false;
 ckScore();
}
function ckScore(){
 $('ckscore').innerHTML=`<div class="metric" data-tip="答对题数 / 已答题数。"><div class="k">成绩</div><div class="v">${cscore} / ${canswered}</div></div><div class="metric" data-tip="把每个物理量换成单位算一遍，等号两边必须完全相同。"><div class="k">检验标准</div><div class="v">两边单位必须一致</div></div>`;
}

function initExplorer(){
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;mode=b.dataset.mode;[...$('modes').children].forEach(x=>x.classList.toggle('on',x===b));
  $('xp-build').hidden=mode!=='build';$('xp-check').hidden=mode!=='check'};
 $('qpick').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;curQ=b.dataset.q;[...$('qpick').children].forEach(x=>x.classList.toggle('on',x===b));renderBuild()};
 ['inEm','inEk','inEs'].forEach(id=>$(id).addEventListener('input',renderBuild));
 renderCk();
 renderBuild();
}
