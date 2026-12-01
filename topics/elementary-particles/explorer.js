/* “基本”粒子实验台：夸克组装强子 + 粒子分类浏览。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('epPanel');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b',GOLD='#b45309';
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+`<path d="M${x2} ${y2} L${x2-7*ux+4.3*(-uy)} ${y2-7*uy+4.3*ux} L${x2-7*ux-4.3*(-uy)} ${y2-7*uy-4.3*ux} Z" fill="${color}"/>`}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xrect(x,y,w,h,fill,stroke='',rx=10,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="1.8"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}

/* ---------- 状态 ---------- */
const st={quarks:['u','u','u'],cat:'hadron'};
const QUARK={u:{q:2/3,name:'上夸克',sym:'u',color:BLUE},d:{q:-1/3,name:'下夸克',sym:'d',color:GREEN}};
const CATS={
 hadron:{name:'强子',color:RED,tip:'参与强相互作用的粒子',members:['质子 p：带正电，原子核的组成部分','中子 n：不带电，原子核的组成部分','介子：由夸克和反夸克组成','超子：质量比质子大很多的强子'],note:'质子、中子都是强子；强子有内部结构（夸克）。'},
 lepton:{name:'轻子',color:BLUE,tip:'不参与强相互作用的粒子',members:['电子 e（最早发现的轻子）','电子中微子 νe','μ子','μ子中微子 νμ','τ子（质量比核子还大，仍属轻子）','τ子中微子 ντ'],note:'轻子共 6 种，各有对应反粒子；无内部结构。'},
 gauge:{name:'规范玻色子',color:GREEN,tip:'传递相互作用的粒子',members:['光子 γ → 传递电磁相互作用','W、Z 玻色子 → 传递弱相互作用','胶子 → 传递强相互作用'],note:'规范玻色子是相互作用的“信使”。'},
 higgs:{name:'希格斯玻色子',color:ORANGE,tip:'希格斯场的量子激发',members:['希格斯玻色子：希格斯场的量子激发','基本粒子与希格斯场耦合而获得质量','2012 年由欧洲核子研究中心 LHC 发现'],note:'它是几种粒子中最后一个被发现的。'}
};

function hadronResult(){
 const nu=st.quarks.filter(q=>q==='u').length,nd=3-nu;
 const q=nu*2/3+nd*(-1/3);/* = nu-1 */
 const contents='u'.repeat(nu)+'d'.repeat(nd);
 let name,cls;
 if(nu===2){name='质子 p（uud）';cls='hadron-baryon'}
 else if(nu===1){name='中子 n（udd）';cls='hadron-baryon'}
 else if(nu===3){name='Δ⁺⁺（uuu，拓展）';cls='hadron-excited'}
 else{name='Δ⁻（ddd，拓展）';cls='hadron-excited'}
 return{nu,nd,q,contents,name,cls};
}
function quarkSvg(){
 const r=hadronResult();
 let s=xt(185,52,'夸克组装器：三个槽位组成一个强子','th');
 s+=xt(185,74,'点击槽位按钮在 u（+2/3e）和 d（−1/3e）之间切换','tm');
 /* 强子轮廓 */
 s+=xci(185,290,105,'#fef3c7',GOLD,'强子内部结构示意：三个夸克被禁闭在一起，不能单独出现。');
 const pos=[[185,225],[120,335],[250,335]];
 st.quarks.forEach((q,i)=>{
  const Q=QUARK[q],[x,y]=pos[i];
  s+=xa(x,y,185,290,Q.color,1.6);
  s+=xci(x,y,24,'var(--surface1)',Q.color,'');
  s+=xt(x,y-2,Q.sym,'th');
  s+=xt(x,y+14,(q==='u'?'+2/3':'−1/3')+'e','ts');
 });
 /* 总电荷 */
 const qcol=r.q>0?RED:(r.q<0?BLUE:GREEN);
 s+=xrect(60,430,250,70,'var(--surface1)',qcol,12,'三个夸克电荷之和');
 s+=xt(185,452,'总电荷 = '+(r.q>0?'+':(r.q<0?'−':''))+Math.abs(r.q)+' e','th');
 s+=xt(185,478,r.contents+' → '+r.name,'tm');
 s+=xt(185,512,'质子 = uud，中子 = udd（拓展）；真实强子还有其他组合','ts');
 return s;
}
function catSvg(){
 const c=CATS[st.cat],r=hadronResult();
 let s=xt(505,52,'粒子分类：四类粒子','th');
 /* 四个分类标签（高亮当前） */
 const cats=[['hadron','强子'],['lepton','轻子'],['gauge','规范玻色子'],['higgs','希格斯玻色子']];
 cats.forEach((cc,i)=>{
  const x=390+i*68;
  const on=st.cat===cc[0];
  s+=xrect(x-32,80,64,30,on?'var(--surface1)':CATS[cc[0]].color,on?CATS[cc[0]].color:GRAY,8);
  s+=xt(x,95,cc[1],on?'th':'ts');
 });
 /* 当前类别 */
 s+=xrect(370,140,270,60,'var(--surface1)',c.color,12)+xt(505,162,c.name,'th')+xt(505,184,c.tip,'tm');
 /* 成员列表 */
 c.members.forEach((m,i)=>{
  const y=240+i*52;
  s+=xci(392,y,5,c.color,'','');
  s+=xt(410,y,m,'tm','start');
 });
 s+=xrect(370,520,270,80,'var(--surface)',c.color,10)+xt(505,548,c.note,'tm');
 return s;
}
function render(){
 scene.innerHTML=quarkSvg()+catSvg();
 const r=hadronResult(),c=CATS[st.cat];
 const anti=r.cls==='hadron-baryon'?(r.nu===2?'反质子（电荷 −1e）':'反中子（电中性，不带电）'):'';
 readout.innerHTML=
  metric('组装结果',r.name,'三个夸克电荷之和 = '+(r.q>0?'+':(r.q<0?'−':''))+Math.abs(r.q)+' e。')+
  metric('夸克内容',r.contents,'u=上夸克 +2/3e，d=下夸克 −1/3e；分数电荷相加成整数电荷。')+
  metric('当前分类',c.name,c.tip+'。')+
  metric('反粒子',anti||'每种粒子通常都有电荷相反的反粒子','如：正电子是电子的反粒子，反质子是质子的反粒子。');
 panel.innerHTML='<h3>这个实验台在讲什么？</h3>左边的组装器演示夸克模型的核心：强子由夸克组成，夸克带分数电荷（上夸克 +2/3e、下夸克 −1/3e），三个夸克的电荷相加正好得到质子（+1e）、中子（0）等强子的整数电荷——电子电荷不再是电荷的最小单元。但夸克禁闭：它们不能以自由状态单个出现，所以图中三个夸克始终圈在强子轮廓里。右边是四类粒子的分类：强子参与强相互作用，轻子不参与强相互作用且共 6 种，规范玻色子传递相互作用，希格斯玻色子是希格斯场的量子激发、2012 年才被发现。';
}
document.querySelectorAll('[data-epq]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.epq;st.quarks[i]=st.quarks[i]==='u'?'d':'u';
 b.textContent='槽 '+(i+1)+'：'+(st.quarks[i]==='u'?'上夸克 u':'下夸克 d');
 render();
});
document.querySelectorAll('[data-epcat]').forEach(b=>b.onclick=()=>{st.cat=b.dataset.epcat;render()});
render();
window.elementaryParticlesData=function(){
 const r=hadronResult(),c=CATS[st.cat];
 return{
  quarks:{slots:st.quarks.slice(),contents:r.contents,charge:r.q,
   result:r.name,uCount:r.nu,dCount:r.nd,
   proton:'uud',neutron:'udd',
   note:'拓展：uuu→Δ⁺⁺、ddd→Δ⁻；介子由夸克与反夸克组成；夸克禁闭不能自由出现'},
  category:{key:st.cat,name:c.name,members:c.members.slice(),note:c.note},
  categories:['hadron','lepton','gauge','higgs'],
  antiparticle:{definition:'质量、寿命、自旋相同，电荷等性质相反',examples:['正电子↔电子','反质子↔质子']},
  modelLimits:'只用 u/d 两种夸克演示；分类与成员按教材原文'
 };
};
}
