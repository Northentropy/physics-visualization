/* 向心加速度 · 分步导览。重点：速度沿切线，加速度指向圆心；推导严格按教材拓展学习的深度呈现。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('circleline',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.color||'#94a3b8'}" stroke-width="${it.width||2}"${it.dash?' stroke-dasharray="7 6"':''}/></g>`);
registerType('ellipseline',(it,T,o,tp)=>`<g${o}${tp}><ellipse cx="${it.x}" cy="${it.y}" rx="${it.rx}" ry="${it.ry}" fill="none" stroke="${it.color||'#94a3b8'}" stroke-width="${it.width||2}"${it.dash?' stroke-dasharray="7 6"':''}/></g>`);
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="${it.size||26}" font-weight="700" fill="var(--text)">${esc(it.s)}</text></g>`,{centered:true});
registerType('label',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x,it.y,it.s,it.c,it.a||'middle')}</g>`,{centered:true});
registerType('varrow',(it,T,o,tp)=>{
 const x2=it.x+it.len*Math.cos(it.a),y2=it.y+it.len*Math.sin(it.a);
 const ux=Math.cos(it.a),uy=Math.sin(it.a),px=-uy,py=ux,hl=11,hw=5;
 const bx=x2-hl*ux,by=y2-hl*uy;
 const dash=it.dash?' stroke-dasharray="6 5"':'';
 const label=it.label?T(it.lx??((it.x+x2)/2+px*17),it.ly??((it.y+y2)/2+py*17),it.label,it.lc||'tm',it.la||'middle'):'';
 return `<g${o}${tp}><line x1="${it.x}" y1="${it.y}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${dash}/><path d="M${x2} ${y2} L${bx+px*hw} ${by+py*hw} L${bx-px*hw} ${by-py*hw} Z" fill="${it.color}"/>${label}</g>`;
});
const RED='#dc2626',GREEN='#059669',BLUE='#0284c7',AMBER='#d97706',PURPLE='#7c3aed',GRAYC='#64748b',DARK='#334155',LIGHTRED='#f87171';
const P=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
const FA=(x,y,a,len,color,label,tip,more={})=>({type:'varrow',x,y,a,len,color,label,tip,...more});
const FXY=(x1,y1,x2,y2,color,label,tip,more={})=>FA(x1,y1,Math.atan2(y2-y1,x2-x1),Math.hypot(x2-x1,y2-y1),color,label,tip,more);
const CL=(x,y,r,color='#94a3b8',dash=true,tip)=>({type:'circleline',x,y,r,color,dash,tip});
const LN=(lines,color,width=2.5,dash=false,tip)=>({type:'lines',lines,color,width,dash,tip});
const TXT=(x,y,s,c='tm',a='middle',tip)=>({type:'label',x,y,s,c,a,tip});
const clearAll=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const orbitBase=(S,u,cx,cy,R,prefix)=>{
 add(S,u,prefix+'orbit',CL(cx,cy,R,'#94a3b8',true,'圆周运动轨道。'));
 add(S,u,prefix+'center',{type:'solid',x:cx,y:cy,r:5,fill:DARK,label:'圆心 O',tip:'圆周运动的圆心。'});
};

chapter('1 · 为什么有加速度');
step(13,'天宫二号在轨飞行时，可认为绕地球做匀速圆周运动。虽然线速度的大小不变，速度方向却在时刻变化；速度是矢量，方向变化也是速度变化，所以加速度一定不为 0。',(S,u)=>{
 clearAll(S,u);
 const cx=340,cy=292,R=135,aa=-1.75+u*1.7,[x,y]=P(cx,cy,R,aa);
 add(S,u,'earth1',{type:'solid',x:cx,y:cy,r:48,fill:BLUE,inlabel:'地球',tip:'天宫二号绕地球运动的示意，不按真实比例。'});
 add(S,u,'orbit1',CL(cx,cy,R,'#94a3b8',true,'近似圆形轨道。'));
 add(S,u,'craft1',{type:'solid',x,y,r:13,fill:AMBER,tip:'把天宫二号看成沿圆周运动的一个物体。'});
 add(S,u,'craftlabel1',TXT(x+38*Math.cos(aa),y+38*Math.sin(aa),'天宫二号','ts','middle','沿径向外侧标注，避开速度箭头。'));
 const ta=aa+Math.PI/2;
 add(S,seg(u,.25,.55),'v1',FA(x,y,ta,62,GREEN,'v','绿色箭头表示速度。匀速圆周运动中，速度大小不变，方向沿切线并时刻变化。'));
 add(S,seg(u,.55,.86),'dir1',TXT(340,68,'速率不变 ≠ 速度不变','th','middle','速度是矢量，方向也是速度的一部分。'));
 add(S,seg(u,.72,1),'q1',TXT(340,500,'速度方向在变，加速度的方向和大小怎样确定？','th','middle','这是本节要解决的问题。'));
});
step(13,'物体做匀速圆周运动时，所受合力提供向心力，合力方向总是指向圆心。根据牛顿第二定律，加速度方向与合力方向相同，所以这个加速度总指向圆心，叫作向心加速度。',(S,u)=>{
 clearAll(S,u);
 const cx=255,cy=295,R=118,aa=-.85+u*.45,[x,y]=P(cx,cy,R,aa);
 orbitBase(S,u,cx,cy,R,'d2');
 add(S,u,'obj2',{type:'solid',x,y,r:14,fill:AMBER,label:'物体',tip:'研究对象。'});
 const ia=aa+Math.PI;
 if(u<.55)add(S,seg(u,.18,.5),'f2',FA(x,y,ia,70,RED,'Fₙ','向心力从受力物体出发，指向圆心。'));
 else add(S,seg(u,.52,.75),'a2',FA(x,y,ia,70,PURPLE,'aₙ','加速度方向与合力方向相同，也指向圆心。'));
 add(S,seg(u,.25,.52),'n21',TXT(474,160,'牛顿第二定律','th','middle','加速度方向与合力方向相同。'));
 add(S,seg(u,.32,.6),'n22',TXT(474,208,'F = ma','th','middle','牛顿第二定律对曲线运动同样适用。'));
 add(S,seg(u,.62,.9),'n23',TXT(474,292,'加速度总指向圆心','th','middle','这个加速度叫作向心加速度。'));
 add(S,seg(u,.78,1),'n24',TXT(474,350,'向心加速度 centripetal acceleration','ts','middle','教材给出的名称与英文。'));
});
step(12,'匀速圆周运动中，线速度沿切线方向，向心加速度沿半径指向圆心，二者互相垂直。加速度改变的是速度的方向，而不是速度的大小。',(S,u)=>{
 clearAll(S,u);
 const cx=285,cy=292,R=122,aa=-1.65+u*2.4,[x,y]=P(cx,cy,R,aa);
 orbitBase(S,u,cx,cy,R,'d3');
 add(S,u,'obj3',{type:'solid',x,y,r:14,fill:BLUE,label:'物体',tip:'做匀速圆周运动的物体。'});
 add(S,seg(u,.12,.38),'v3',FA(x,y,aa+Math.PI/2,66,GREEN,'v','速度沿切线方向。'));
 add(S,seg(u,.36,.62),'a3',FA(x,y,aa+Math.PI,58,RED,'aₙ','向心加速度指向圆心。'));
 add(S,seg(u,.58,.82),'perp3',TXT(340,63,'v 与 aₙ 始终互相垂直','th','middle','切线方向与半径方向垂直。'));
 add(S,seg(u,.72,1),'eff3',TXT(340,500,'速率不变，速度方向一直在变','th','middle','向心加速度负责改变速度方向。'));
});
step(13,'由牛顿第二定律和上一节的向心力表达式可直接得到大小：an＝v²/r，也可写成 an＝ω²r；又因为 v＝ωr，所以还能写成 an＝ωv。这些公式都用于匀速圆周运动。',(S,u)=>{
 clearAll(S,u);
 const cx=210,cy=290,R=105,aa=-1+u*.9,[x,y]=P(cx,cy,R,aa);
 orbitBase(S,u,cx,cy,R,'d4');
 add(S,u,'obj4',{type:'solid',x,y,r:13,fill:BLUE,tip:'匀速圆周运动的物体。'});
 add(S,seg(u,0,.25),'v4',FA(x,y,aa+Math.PI/2,54,GREEN,'v','速度沿切线。'));
 add(S,seg(u,.1,.32),'a4',FA(x,y,aa+Math.PI,48,RED,'aₙ','向心加速度指向圆心。'));
 add(S,seg(u,.12,.34),'e41',TXT(450,135,'Fₙ = m v²/r','tm','middle','上一节得到的向心力大小。'));
 add(S,seg(u,.3,.52),'e42',TXT(450,190,'F = ma  ⇒  aₙ = v²/r','th','middle','两边同除以质量 m。'));
 add(S,seg(u,.5,.72),'e43',TXT(450,255,'v = ωr','tm','middle','匀速圆周运动中线速度、角速度和半径的关系。'));
 add(S,seg(u,.68,.9),'e44',{type:'bigtext',x:450,y:330,s:'aₙ = ω²r = ωv',size:25,tip:'由 v=ωr 代入得到。'});
 add(S,seg(u,.82,1),'e45',TXT(450,410,'适用条件：匀速圆周运动','tm','middle','本节公式讨论的是匀速圆周运动。'));
});

chapter('2 · 用速度变化推导');
step(13,'教材的拓展学习用运动学方法再推一次。第一步：物体经过 A、B 两点时，速度方向都沿切线，分别画出 vA 和 vB；匀速圆周运动中二者大小相等。',(S,u)=>{
 clearAll(S,u);
 const cx=245,cy=292,R=122,aA=-1.25,aB=-.55,[xa,ya]=P(cx,cy,R,aA),[xb,yb]=P(cx,cy,R,aB);
 orbitBase(S,u,cx,cy,R,'k5');
 add(S,u,'pa5',{type:'solid',x:xa,y:ya,r:8,fill:AMBER,label:'A',tip:'物体经过的第一个位置。'});
 add(S,u,'pb5',{type:'solid',x:xb,y:yb,r:8,fill:BLUE,label:'B',tip:'物体经过的第二个位置。'});
 add(S,seg(u,.22,.48),'va5',FA(xa,ya,aA+Math.PI/2,60,GREEN,'vA','A 点速度沿切线。',{lx:xa+28,ly:ya+52}));
 add(S,seg(u,.42,.68),'vb5',FA(xb,yb,aB+Math.PI/2,60,GREEN,'vB','B 点速度沿切线。',{lx:xb+48,ly:yb+42}));
 add(S,seg(u,.68,1),'eq5',TXT(500,170,'|vA| = |vB|','th','middle','匀速圆周运动：速率不变。'));
 add(S,seg(u,.78,1),'st5',TXT(500,235,'第一步：画出两处速度','tm','middle','方向分别沿 A、B 两点的切线。'));
});
step(13,'第二步：把 vA 平移到 B 点。平移不改变矢量的大小和方向，只是为了方便在同一个起点比较 vA 与 vB。',(S,u)=>{
 clearAll(S,u);
 const cx=245,cy=292,R=122,aA=-1.25,aB=-.55,[xa,ya]=P(cx,cy,R,aA),[xb,yb]=P(cx,cy,R,aB);
 orbitBase(S,u,cx,cy,R,'k6');
 add(S,u,'pa6',{type:'solid',x:xa,y:ya,r:8,fill:AMBER,label:'A',tip:'原位置 A。'});
 add(S,u,'pb6',{type:'solid',x:xb,y:yb,r:8,fill:BLUE,label:'B',tip:'平移后两个速度共用起点 B。'});
 add(S,seg(u,0,.35),'va6',FA(xa,ya,aA+Math.PI/2,60,GREEN,'vA','原位置的 vA。',{dash:true,width:2.6,lx:xa+24,ly:ya+52}));
 const vx=Math.cos(aA+Math.PI/2)*60,vy=Math.sin(aA+Math.PI/2)*60;
 add(S,seg(u,.28,.55),'vat6',FA(xb,yb,aA+Math.PI/2,60,BLUE,'vA 平移','把 vA 平行移动到 B 点，方向与原来相同。',{lx:xb+78,ly:yb+14}));
 add(S,seg(u,.45,.68),'vb6',FA(xb,yb,aB+Math.PI/2,60,GREEN,'vB','B 点本来的速度。',{lx:xb+25,ly:yb+67}));
 add(S,seg(u,.68,1),'st6',TXT(502,160,'平移矢量：大小、方向不变','th','middle','改变的只是画矢量的起点。'));
 add(S,seg(u,.8,1),'st62',TXT(502,225,'接下来比较两个箭头尖端','tm','middle','速度变化量将由尖端到尖端作出。'));
});
step(13,'第三步：根据矢量运算法则，速度变化量 Δv 从平移后 vA 的箭头尖端指向 vB 的箭头尖端。因为 vA、vB 大小相等，它们与 Δv 构成等腰三角形。',(S,u)=>{
 clearAll(S,u);
 const cx=245,cy=292,R=122,aA=-1.25,aB=-.55,[xa,ya]=P(cx,cy,R,aA),[xb,yb]=P(cx,cy,R,aB);
 orbitBase(S,u,cx,cy,R,'k7');
 add(S,u,'pb7',{type:'solid',x:xb,y:yb,r:8,fill:BLUE,label:'B',tip:'把两个速度矢量都放在同一起点 B。'});
 const aa=aA+Math.PI/2,ab=aB+Math.PI/2,L=62;
 const ax=xb+L*Math.cos(aa),ay=yb+L*Math.sin(aa),bx=xb+L*Math.cos(ab),by=yb+L*Math.sin(ab);
 add(S,seg(u,0,.28),'vat7',FA(xb,yb,aa,L,BLUE,'vA','平移后的 vA。',{lx:xb+80,ly:yb+13}));
 add(S,seg(u,.08,.36),'vb7',FA(xb,yb,ab,L,GREEN,'vB','vB。',{lx:xb+20,ly:yb+79}));
 add(S,seg(u,.36,.65),'dv7',FXY(ax,ay,bx,by,PURPLE,'Δv','Δv 从 vA 的箭头尖端指向 vB 的箭头尖端。',{width:4,lx:(ax+bx)/2+15,ly:(ay+by)/2+28}));
 add(S,seg(u,.62,.88),'tri7',TXT(505,155,'等腰三角形','th','middle','两腰分别是大小相等的 vA 与 vB。'));
 add(S,seg(u,.76,1),'dvtext7',TXT(505,225,'Δv 表示速度的变化量','tm','middle','方向从 vA 尖端指向 vB 尖端。'));
});
step(13,'第四步：让 A 到 B 的时间间隔极短，A、B 两点非常接近。此时 Δv 几乎与 vA、vB 都垂直，方向几乎沿半径指向圆心；加速度 a 与 Δv 的方向一致，所以加速度指向圆心。',(S,u)=>{
 clearAll(S,u);
 const cx=190,cy=292,R=112,mid=-Math.PI/2,d=.24-.08*seg(u,.15,.75),aA=mid-d/2,aB=mid+d/2,[xa,ya]=P(cx,cy,R,aA),[xb,yb]=P(cx,cy,R,aB);
 orbitBase(S,u,cx,cy,R,'k8');
 add(S,u,'pa8',{type:'solid',x:xa,y:ya,r:7,fill:AMBER,label:'A',tip:'A、B 时间间隔极短，位置非常接近。'});
 add(S,u,'pb8',{type:'solid',x:xb,y:yb,r:7,fill:BLUE,label:'B',tip:'A、B 时间间隔极短，位置非常接近。'});
 add(S,seg(u,.12,.34),'va8',FA(xa,ya,aA+Math.PI/2,38,GREEN,null,'速度沿切线。',{width:2.5}));
 add(S,seg(u,.18,.4),'vb8',FA(xb,yb,aB+Math.PI/2,38,GREEN,null,'速度沿切线。',{width:2.5}));
 add(S,seg(u,.44,.66),'rad8',FA(xb,yb,mid+Math.PI,48,RED,'圆心方向','Δv 的方向几乎沿半径指向圆心。',{dash:true,width:2.7,lx:xb+8,ly:yb+65}));
 /* 右侧把很小的矢量三角形放大，只放大图形，不改变方向关系。 */
 const ox=455,oy=205,angA=-.10,angB=.17,L=108;
 const tax=ox+L*Math.cos(angA),tay=oy+L*Math.sin(angA),tbx=ox+L*Math.cos(angB),tby=oy+L*Math.sin(angB);
 add(S,seg(u,.22,.42),'magtitle8',TXT(510,88,'把矢量图放大看','th','middle','只放大图形以便观察，方向关系不变。'));
 add(S,seg(u,.3,.5),'mva8',FA(ox,oy,angA,L,BLUE,'vA 平移','放大图中的 vA。',{width:3,lx:ox+38,ly:oy-28}));
 add(S,seg(u,.38,.58),'mvb8',FA(ox,oy,angB,L,GREEN,'vB','放大图中的 vB。',{width:3,lx:ox+68,ly:oy+48}));
 add(S,seg(u,.56,.78),'mdv8',FXY(tax,tay,tbx,tby,PURPLE,'Δv','从 vA 尖端指向 vB 尖端；时间间隔极短时几乎竖直向下，也就是指向圆心。',{width:4.2,lx:tbx+42,ly:(tay+tby)/2+5}));
 add(S,seg(u,.74,.9),'lim8',TXT(510,355,'Δt 极短：Δv 几乎垂直于 v','th','middle','也就是沿半径、指向圆心。'));
 add(S,seg(u,.86,1),'lim82',TXT(510,414,'a 与 Δv 同向','tm','middle','所以匀速圆周运动的加速度指向圆心。'));
});
step(14,'继续看大小：当 Δt 足够小，vA、vB 的夹角 θ 足够小，弦与弧的长度近似相等，有 θ≈Δv/v；又 θ＝ωΔt。于是 Δv≈vωΔt，代入 a＝Δv/Δt，得到 an＝ωv＝ω²r＝v²/r。',(S,u)=>{
 clearAll(S,u);
 const ox9=120,oy9=165,L9=145,angA9=65*Math.PI/180,angB9=25*Math.PI/180;
 const xa9=ox9+L9*Math.cos(angA9),ya9=oy9+L9*Math.sin(angA9),xb9=ox9+L9*Math.cos(angB9),yb9=oy9+L9*Math.sin(angB9);
 add(S,seg(u,0,.2),'tri9',LN([[[ox9,oy9],[xa9,ya9]],[[ox9,oy9],[xb9,yb9]],[[xa9,ya9],[xb9,yb9]]],GRAYC,2.5,false,'速度矢量构成的等腰三角形，示意推导中的几何关系。'));
 add(S,seg(u,.05,.24),'tva9',FA(ox9,oy9,angA9,L9,BLUE,'vA','平移后的 vA；与 vB 严格等长。',{width:3,lx:145,ly:250}));
 add(S,seg(u,.12,.3),'tvb9',FA(ox9,oy9,angB9,L9,GREEN,'vB','vB；与 vA 严格等长。',{width:3,lx:150,ly:165}));
 add(S,seg(u,.25,.43),'tdv9',FXY(xa9,ya9,xb9,yb9,PURPLE,'Δv','速度变化量。',{width:4,lx:290,ly:238}));
 add(S,seg(u,.22,.42),'theta9',TXT(178,178,'θ','tm','middle','vA 与 vB 的夹角。'));
 add(S,seg(u,.2,.38),'m91',TXT(470,122,'θ ≈ Δv / v','th','middle','θ 很小时，弦和弧的长度近似相等。'));
 add(S,seg(u,.38,.55),'m92',TXT(470,178,'θ = ωΔt','tm','middle','角速度乘时间等于转过的角度。'));
 add(S,seg(u,.54,.7),'m93',TXT(470,236,'Δv ≈ vωΔt','tm','middle'));
 add(S,seg(u,.68,.84),'m94',TXT(470,300,'aₙ = Δv/Δt = ωv','th','middle'));
 add(S,seg(u,.82,1),'m95',{type:'bigtext',x:470,y:378,s:'aₙ = ω²r = v²/r',size:25,tip:'与由牛顿第二定律得到的结果一致。'});
});

chapter('3 · 大小不变，方向变化');
step(13,'匀速圆周运动的向心加速度大小不变，但方向时刻变化：物体转到哪里，加速度就在哪里沿半径指向圆心。“大小不变”并不等于“加速度不变”，因为加速度是矢量。',(S,u)=>{
 clearAll(S,u);
 const cx=285,cy=292,R=118,aa=-Math.PI/2+u*Math.PI*2,[x,y]=P(cx,cy,R,aa);
 orbitBase(S,u,cx,cy,R,'d10');
 for(let k=0;k<3;k++){const ag=-Math.PI/2+k*Math.PI*2/3,[gx,gy]=P(cx,cy,R,ag);
  add(S,seg(u,0,.2),'ghost'+k,{type:'solid',x:gx,y:gy,r:7,fill:'#94a3b8',tip:'同一圆周上的其他位置，用来比较加速度方向。',op:.45});
  add(S,seg(u,.15,.35),'ga'+k,FA(gx,gy,ag+Math.PI,40,LIGHTRED,null,'不同位置的向心加速度都指向圆心。',{width:2.5,op:.55}));
 }
 add(S,u,'obj10',{type:'solid',x,y,r:14,fill:BLUE,tip:'正在做匀速圆周运动。'});
 add(S,u,'objlabel10',TXT(x+34*Math.cos(aa),y+34*Math.sin(aa),'物体','ts','middle','沿径向外侧标注，避开速度和加速度箭头。'));
 add(S,seg(u,.2,.45),'v10',FA(x,y,aa+Math.PI/2,58,GREEN,'v','速度沿切线。'));
 add(S,seg(u,.3,.55),'a10',FA(x,y,aa+Math.PI,55,RED,'aₙ','加速度指向圆心。'));
 add(S,seg(u,.6,.85),'c10',TXT(340,65,'大小不变：|aₙ| = ω²r','th','middle','匀速圆周运动中 ω、r 不变。'));
 add(S,seg(u,.78,1),'c102',TXT(340,500,'方向时刻变化 ⇒ 加速度矢量时刻变化','th','middle','矢量要同时看大小和方向。'));
});
step(14,'一个经典易错点：a 与 r 到底成正比还是反比？先看前提。线速度 v 一定时，a＝v²/r，a 与 r 成反比；角速度 ω 一定时，a＝ω²r，a 与 r 成正比。两种说法都不能脱离前提。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.2),'p111',TXT(180,82,'v 一定','th','middle','第一种前提：线速度相同。'));
 add(S,seg(u,0,.2),'p112',TXT(500,82,'ω 一定','th','middle','第二种前提：角速度相同。'));
 add(S,seg(u,.08,.25),'small11',CL(120,240,42,BLUE,false,'小半径圆周。'));
 add(S,seg(u,.08,.25),'large11',CL(250,260,76,BLUE,false,'大半径圆周。'));
 add(S,seg(u,.18,.38),'vp1',FA(120,198,0,44,GREEN,'相同 v','线速度沿切线；两箭头长度相同，表示 v 相同。',{lx:142,ly:182}));
 add(S,seg(u,.18,.38),'vp2',FA(250,184,0,44,GREEN,'相同 v','线速度沿切线；两箭头长度相同，表示 v 相同。',{lx:273,ly:168}));
 add(S,seg(u,.38,.55),'ap1',FA(120,198,Math.PI/2,56,RED,'a 大','v 一定时，半径越小，向心加速度越大。',{lx:98,ly:240}));
 add(S,seg(u,.38,.55),'ap2',FA(250,184,Math.PI/2,28,RED,'a 小','v 一定时，半径越大，向心加速度越小。',{lx:228,ly:207}));
 add(S,seg(u,.58,.78),'rel11',TXT(180,390,'a = v²/r  ⇒  反比','th','middle','前提：v 一定。'));
 const cxx=500,cyy=245,rot=-.8+u*.9;
 add(S,seg(u,.1,.28),'disk11',CL(cxx,cyy,82,'#94a3b8',false,'大半径圆周。'));
 add(S,seg(u,.1,.28),'diskin11',CL(cxx,cyy,38,'#94a3b8',true,'小半径圆周。两个圆周角速度相同，相位不同不影响比较大小。'));
 for(const cfg of [{rr:38,off:-1.35,fill:AMBER,lab:'a 小'},{rr:82,off:0,fill:PURPLE,lab:'a 大'}]){
  const ang=rot+cfg.off,qx=cxx+cfg.rr*Math.cos(ang),qy=cyy+cfg.rr*Math.sin(ang),len=cfg.rr*.62;
  add(S,seg(u,.18,.34),'sp'+cfg.rr,LN([[[cxx,cyy],[qx,qy]]],GRAYC,1.7,true,'半径线。两个圆周角速度相同。'));
  add(S,seg(u,.32,.52),'op'+cfg.rr,{type:'solid',x:qx,y:qy,r:8,fill:cfg.fill,tip:'角速度相同、半径不同的点。'});
  add(S,seg(u,.42,.62),'oa'+cfg.rr,FA(qx,qy,ang+Math.PI,len,RED,cfg.lab,'ω 一定时，半径越大，向心加速度越大。',{width:2.8}));
 }
 add(S,seg(u,.66,.86),'rel12',TXT(500,390,'a = ω²r  ⇒  正比','th','middle','前提：ω 一定。'));
 add(S,seg(u,.82,1),'warn11',TXT(340,493,'没有“v 一定”或“ω 一定”的前提，不能单说 a 与 r 成什么比','th','middle','这是本节最常见的错误。'));
});

chapter('4 · 教材应用');
step(13,'教材“思考与讨论”：自行车大齿轮边缘 A 与小齿轮边缘 B 由同一链条带动，线速度相同，适用“v 一定时 a 与 r 成反比”；小齿轮边缘 B 与后轮边缘 C 同轴转动，角速度相同，适用“ω 一定时 a 与 r 成正比”。',(S,u)=>{
 clearAll(S,u);
 const gx=175,gy=292,gr=55,sx=400,sy=292,sr=31,wr=96;
 add(S,seg(u,0,.2),'big12',CL(gx,gy,gr,AMBER,false,'大齿轮。'));
 add(S,seg(u,0,.2),'small12',CL(sx,sy,sr,PURPLE,false,'小齿轮，与后轮同轴。'));
 add(S,seg(u,0,.2),'wheel12',CL(sx,sy,wr,'#64748b',false,'后轮。'));
 add(S,seg(u,.08,.28),'chain12',LN([[[gx,gy-gr+5],[sx,sy-sr-2]],[[gx,gy+gr-5],[sx,sy+sr+2]]],GRAYC,4,false,'链条不打滑，因此两齿轮边缘线速度相同。'));
 const aa=-.65+u*.7;
 const [ax,ay]=P(gx,gy,gr,aa),[bx,by]=P(sx,sy,sr,aa),[ccx,ccy]=P(sx,sy,wr,aa);
 add(S,seg(u,.2,.4),'pa12',{type:'solid',x:ax,y:ay,r:8,fill:AMBER,label:'A',tip:'大齿轮边缘上的点。'});
 add(S,seg(u,.2,.4),'pb12',{type:'solid',x:bx,y:by,r:7,fill:PURPLE,label:'B',tip:'小齿轮边缘上的点。'});
 add(S,seg(u,.2,.4),'pc12',{type:'solid',x:ccx,y:ccy,r:8,fill:BLUE,label:'C',tip:'后轮边缘上的点。'});
 add(S,seg(u,.42,.66),'samev12',TXT(274,180,'A、B：同一链条 ⇒ v 相同','th','middle','比较 A、B 时用 a=v²/r，半径小者加速度大。'));
 add(S,seg(u,.65,.88),'samew12',TXT(405,435,'B、C：同轴 ⇒ ω 相同','th','middle','比较 B、C 时用 a=ω²r，半径大者加速度大。'));
 add(S,seg(u,.85,1),'key12',TXT(340,505,'先判断“什么量相同”，再选公式','th','middle','这就是正反比辨析的关键。'));
});
step(14,'教材例题：圆锥摆小球在水平面内做圆周运动。受力分析得向心力 Fn＝mgtanθ，所以 an＝gtanθ；又 r＝lsinθ、an＝ω²r，联立得 cosθ＝g/(lω²)。角速度 ω 增大时，夹角 θ 也增大。',(S,u)=>{
 clearAll(S,u);
 const px=220,py=98,ox=220,oy=285,bx=342,by=285;
 add(S,seg(u,0,.2),'piv13',{type:'solid',x:px,y:py,r:7,fill:DARK,label:'悬点',tip:'捏住绳子的上端。'});
 add(S,seg(u,.05,.24),'vert13',LN([[[px,py],[ox,oy]]],GRAYC,1.8,true,'竖直方向。'));
 add(S,seg(u,.1,.3),'string13',LN([[[px,py],[bx,by]]],GRAYC,3,false,'细绳，长度 l。'));
 add(S,seg(u,.16,.35),'plane13',{type:'ellipseline',x:ox,y:oy,rx:122,ry:30,color:'#94a3b8',dash:true,tip:'小球在水平面内的圆周轨迹；侧视时画成椭圆。'});
 add(S,seg(u,.16,.35),'rad13',LN([[[ox,oy],[bx,by]]],BLUE,2,true,'圆周半径 r。'));
 add(S,seg(u,.22,.42),'ball13',{type:'solid',x:bx,y:by,r:13,fill:AMBER,label:'小球',tip:'质量 m 的小球。'});
 add(S,seg(u,.32,.5),'g13',FA(bx,by,Math.PI/2,62,DARK,'G=mg','重力竖直向下。',{lx:bx+50,ly:by+35}));
 add(S,seg(u,.38,.56),'t13',FA(bx,by,Math.atan2(py-by,px-bx),Math.hypot(px-bx,py-by)*.72,BLUE,'F','绳的拉力沿绳指向悬点。',{lx:bx-33,ly:by-90}));
 add(S,seg(u,.5,.68),'fn13',FA(bx,by,Math.PI,65,RED,'Fₙ','水平指向圆心的分力提供向心力。',{lx:bx-48,ly:by+24}));
 add(S,seg(u,.22,.4),'th13',TXT(250,205,'θ','tm','middle','绳与竖直方向的夹角。'));
 add(S,seg(u,.2,.38),'cp1',TXT(505,130,'Fₙ = mg tanθ','th','middle','由受力分析得到。'));
 add(S,seg(u,.4,.58),'cp2',TXT(505,190,'aₙ = Fₙ/m = g tanθ','tm','middle','质量 m 会约去。'));
 add(S,seg(u,.58,.76),'cp3',TXT(505,255,'r = l sinθ','tm','middle','几何关系。'));
 add(S,seg(u,.74,.92),'cp4',TXT(505,325,'cosθ = g/(lω²)','th','middle','把 aₙ=ω²r 与 r=l sinθ 联立。'));
 add(S,seg(u,.88,1),'cp5',TXT(505,395,'ω 增大 ⇒ θ 增大','tm','middle','教材例题结论。'));
});
step(14,'用教材练习核对数量级：月球公转半径 3.84×10⁸ m、周期约 2.36×10⁶ s，an＝(2π/T)²r≈2.72×10⁻³ m/s²。皮带轮练习中，电动机皮带轮边缘为 0.30 m/s²，机器皮带轮半径一半处的 A 点为 0.050 m/s²。最后回顾本节的三个关键词。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.18),'t141',TXT(340,62,'教材练习数值','th','middle','用公式检查数量级。'));
 add(S,seg(u,.08,.28),'moonbox',{type:'box',x:55,y:88,w:570,h:105,c:'frame',tip:'教材练习：月球绕地球公转的向心加速度。'});
 add(S,seg(u,.14,.34),'moon1',TXT(340,123,'月球：r = 3.84×10⁸ m，T ≈ 2.36×10⁶ s','tm','middle','把 27.3 d 换算成秒。'));
 add(S,seg(u,.28,.48),'moon2',TXT(340,165,'aₙ = (2π/T)²r ≈ 2.72×10⁻³ m/s²','th','middle','约为重力加速度的三千分之一量级。'));
 add(S,seg(u,.38,.56),'beltbox',{type:'box',x:55,y:216,w:570,h:103,c:'frame',tip:'教材练习：皮带与两轮之间不打滑。'});
 add(S,seg(u,.44,.62),'belt1',TXT(340,248,'皮带轮：边缘 v 相同，转速比 n1:n2 = 3:1','tm','middle','电动机轮半径是机器轮的 1/3，因此转得更快。'));
 add(S,seg(u,.58,.75),'belt2',TXT(340,292,'电动机轮边缘 a = 0.30 m/s²；机器轮 A 点 a = 0.050 m/s²','th','middle','A 到转轴的距离为机器轮半径的一半。'));
 add(S,seg(u,.72,.86),'sum141',TXT(340,374,'① 方向：指向圆心','th','middle','向心加速度名称的来源。'));
 add(S,seg(u,.78,.92),'sum142',TXT(340,425,'② 大小：aₙ = v²/r = ω²r = ωv','th','middle','适用于匀速圆周运动。'));
 add(S,seg(u,.86,1),'sum143',TXT(340,476,'③ 关系：先看 v 一定还是 ω 一定','th','middle'));
});
