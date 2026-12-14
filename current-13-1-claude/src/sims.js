{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const C={};
const readC=()=>{const s=getComputedStyle(document.documentElement);for(const n of ['bg','paper','ink','mute','line','grid','pos','neg','u','k','hl','ok'])C[n]=s.getPropertyValue('--'+n).trim()||'#888';};
readC();
const live=new Set();
const vis=s=>s.c&&s.c.fig.clientWidth>=40&&s.c.fig.clientHeight>=40;
const redraw=()=>{readC();live.forEach(s=>{if(!vis(s))return;try{s.rebuild&&s.rebuild();s.draw()}catch(e){console.error(e)}})};
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw)}catch(e){}

/* ---------- drawing helpers ---------- */
const FONT='"Noto Sans TC",system-ui,sans-serif';
const hex=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
function cvs(el){const fig=el.querySelector('.fig')||el;const cv=fig.querySelector('canvas');const g=cv.getContext('2d');
 const o={fig,cv,g,w:300,h:200,fit(){const d=window.devicePixelRatio||1;const r=fig.getBoundingClientRect();o.w=Math.max(10,r.width);o.h=Math.max(10,r.height);cv.width=Math.round(o.w*d);cv.height=Math.round(o.h*d);g.setTransform(d,0,0,d,0,0)}};o.fit();return o}
function line(g,x1,y1,x2,y2,col,lw=1.5,dash){g.save();g.strokeStyle=col;g.lineWidth=lw;if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore()}
function arrow(g,x1,y1,x2,y2,col,lw=2.4,hd=10){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,hl=Math.min(hd,L*0.7);g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2-ux*hl*0.7,y2-uy*hl*0.7);g.stroke();g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-ux*hl-uy*hl*0.42,y2-uy*hl+ux*hl*0.42);g.lineTo(x2-ux*hl+uy*hl*0.42,y2-uy*hl-ux*hl*0.42);g.closePath();g.fill();g.restore()}
function dbl(g,x1,y1,x2,y2,col){arrow(g,(x1+x2)/2,(y1+y2)/2,x1,y1,col,2,8);arrow(g,(x1+x2)/2,(y1+y2)/2,x2,y2,col,2,8)}
function txt(g,s,x,y,o={}){g.save();g.fillStyle=o.col||C.ink;g.font=o.font||((o.b?'700 ':'500 ')+(o.size||13)+'px '+FONT);g.textAlign=o.al||'left';g.textBaseline=o.bl||'alphabetic';if(o.halo!==false){g.lineWidth=4;g.lineJoin='round';g.strokeStyle=o.halo||C.bg;g.strokeText(s,x,y)}g.fillText(s,x,y);g.restore()}
function circ(g,x,y,r,col,lw=1.5,dash,fill){if(r<=0)return;g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(col){g.strokeStyle=col;g.lineWidth=lw;if(dash)g.setLineDash(dash);g.stroke()}g.restore()}
function dot(g,x,y,r,col){g.save();g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.restore()}
function charge(g,x,y,r,sign,alpha=1){g.save();g.globalAlpha=alpha;g.fillStyle=sign>0?C.pos:sign<0?C.neg:C.mute;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(r>=5){g.strokeStyle='#fff';g.lineWidth=Math.max(1.4,r/5);g.lineCap='round';g.beginPath();g.moveTo(x-r*.48,y);g.lineTo(x+r*.48,y);if(sign>0){g.moveTo(x,y-r*.48);g.lineTo(x,y+r*.48)}g.stroke()}g.restore()}
function sym(g,x,y,sign,s=4){g.save();g.strokeStyle=sign>0?C.pos:C.neg;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(x-s,y);g.lineTo(x+s,y);if(sign>0){g.moveTo(x,y-s);g.lineTo(x,y+s)}g.stroke();g.restore()}
function panel(g,b,xr,yr,o={}){
 const X=v=>b.x+(v-xr[0])/(xr[1]-xr[0])*b.w, Y=v=>b.y+b.h-(v-yr[0])/(yr[1]-yr[0])*b.h;
 const y0=(yr[0]<=0&&yr[1]>=0)?Y(0):b.y+b.h, x0=(xr[0]<=0&&xr[1]>=0)?X(0):b.x;
 line(g,b.x,y0,b.x+b.w,y0,C.mute,1);line(g,x0,b.y,x0,b.y+b.h,C.mute,1);
 const atBot=Math.abs(y0-(b.y+b.h))<3;let xlw=0;
 if(o.xl){g.save();g.font='500 12px '+FONT;xlw=g.measureText(o.xl).width;g.restore();txt(g,o.xl,b.x+b.w,atBot?y0+15:b.y+b.h+13,{al:'right',col:C.mute,size:12})}
 if(o.yl)txt(g,o.yl,o.ylAt!=null?X(o.ylAt):x0+6,b.y+11,{col:o.ycol||C.mute,size:12});
 (o.xt||[]).forEach(([v,s])=>{line(g,X(v),y0-3,X(v),y0+3,C.mute,1);if(!(atBot&&X(v)>b.x+b.w-xlw-16))txt(g,s,X(v),y0+15,{al:'center',col:C.mute,size:11})});
 return{X,Y,b,xr,yr};
}
function curve(g,P,f,col,lw=2.2,o={}){const{X,Y,b,xr,yr}=P;const span=yr[1]-yr[0];g.save();g.beginPath();g.rect(b.x-1,b.y-4,b.w+2,b.h+8);g.clip();g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=o.alpha??1;if(o.dash)g.setLineDash(o.dash);g.beginPath();let pen=false;const n=o.n||500,a=o.from??xr[0],c=o.to??xr[1];
 for(let i=0;i<=n;i++){const x=a+(c-a)*i/n;let y=f(x);if(!isFinite(y)){pen=false;continue}y=Math.max(yr[0]-span,Math.min(yr[1]+span,y));const px=X(x),py=Y(y);if(pen)g.lineTo(px,py);else{g.moveTo(px,py);pen=true}}g.stroke();g.restore()}
function loop(step){let id=0,last=0;const f=t=>{const dt=last?Math.min(0.05,(t-last)/1000):1/60;last=t;let r;try{r=step(dt)}catch(e){console.error(e);r=false}if(r===false){id=0;last=0;return}id=requestAnimationFrame(f)};
 return{start(){if(!id){last=0;id=requestAnimationFrame(f)}},stop(){if(id)cancelAnimationFrame(id);id=0;last=0},get on(){return id!==0}}}
const f2=(x,d=2)=>{const v=Math.abs(x)<0.5*10**-d?0:x;return v.toFixed(d).replace('-','−')};
const sci=(x,d=1)=>{if(x===0)return'0';const e=Math.floor(Math.log10(Math.abs(x)));return f2(x/10**e,d)+'×10<sup>'+String(e).replace('-','−')+'</sup>'};
const btns=(el,attr,fn)=>{const bs=$$('['+attr+']',el);bs.forEach(b=>b.addEventListener('click',()=>{if(b.closest('.ctl')&&attr==='data-m')bs.forEach(x=>x.classList.toggle('on',x===b));fn(b.getAttribute(attr),b)}));return bs};

const SIM={};

/* ================= 13-1 模擬（Claude 製作） ================= */
const ELEC=1.6e-19;

/* ---------- hero：導線中的漂移 I = neAv_d ---------- */
SIM.hero=el=>{
 const c=cvs(el),out=el.querySelector('.out');const sl={};
 let P=[],T=0,t0=0,cnt=0;const L=10,K=14;
 $$('input[data-k]',el).forEach(i=>{sl[i.dataset.k]=i;i.addEventListener('input',()=>{rebuild();draw()})});
 function rebuild(){const n=+sl.n.value,A=+sl.A.value;const N=Math.round(n*A*L*K);P=[];
  for(let i=0;i<N;i++){const p={b:(i+Math.random())/N*L,y:Math.random(),a:.18+Math.random()*.22,w:5+Math.random()*7,ph:Math.random()*6.283,yw:2+Math.random()*4,yp:Math.random()*6.283};p.x=pos(p);P.push(p)}
  t0=T;cnt=0}
 const pos=p=>(((p.b+p.a*Math.sin(p.w*T+p.ph))%L)+L)%L;
 const lp=loop(dt=>{const v=+sl.v.value;T+=dt;
  for(const p of P){p.b-=v*dt;if(p.b<0)p.b+=L;const nx=pos(p);if(Math.abs(nx-p.x)<L/2){if(p.x>=L/2&&nx<L/2)cnt++;else if(p.x<L/2&&nx>=L/2)cnt--}p.x=nx}
  draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);if(!P.length)return;
  const n=+sl.n.value,A=+sl.A.value,v=+sl.v.value;
  const x0=16,x1=w-16,X=x=>x0+x/L*(x1-x0);const cy=h*0.5,bh=A*(h-90),top=cy-bh/2;
  g.save();g.fillStyle=C.paper;g.strokeStyle=C.mute;g.lineWidth=1.2;g.beginPath();g.roundRect(x0-4,top-6,x1-x0+8,bh+12,10);g.fill();g.stroke();g.restore();
  // 截面
  const ex=X(L/2);g.save();g.fillStyle=C.hl;g.globalAlpha=.85;g.beginPath();g.ellipse(ex,cy,Math.max(6,bh*.14),bh/2+5,0,0,Math.PI*2);g.fill();g.restore();
  g.save();g.strokeStyle=C.ink;g.lineWidth=1.4;g.setLineDash([5,4]);g.beginPath();g.ellipse(ex,cy,Math.max(6,bh*.14),bh/2+5,0,0,Math.PI*2);g.stroke();g.restore();
  for(const p of P){const y=top+4+(bh-8)*p.y;dot(g,X(p.x),y,3.2,C.neg)}
  // 標示
  const ay=Math.max(16,top-20);arrow(g,x1-52,ay,x1,ay,C.ink,2.4);txt(g,'電流 I',x1-58,ay+5,{b:1,al:'right'});
  arrow(g,x0+50,ay,x0,ay,C.neg,2.4);txt(g,'電子漂移',x0+56,ay+5,{col:C.neg,b:1});
  txt(g,'截面 A',ex,top+bh+22,{al:'center',col:C.mute});
  const rate=T-t0>0.3?cnt/(T-t0)/K:NaN, th=n*A*v;
  txt(g,'通過截面的電子數（向左為正）：'+cnt,16,h-10,{col:C.mute,size:12});
  out.innerHTML=`<i>n</i> = ${f2(n)}，<i>A</i> = ${f2(A)}，<i>v</i><sub>d</sub> = ${f2(v)}（簡化單位）　理論 <i>I</i> = <i>neAv</i><sub>d</sub> = <b>${f2(th)} <i>e</i></b>／單位時間　截面計數 ≈ <b>${isFinite(rate)?f2(rate):'…'} <i>e</i></b>／單位時間${isFinite(rate)&&T-t0>8&&Math.abs(rate-th)/th<0.08?'　<span class="ok">計數 ≈ neAv<sub>d</sub></span>':''}`;
 }
 rebuild();
 return{c,draw,rebuild:()=>{},stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題1：放電管，電子與質子反向 ---------- */
SIM.ex1=el=>{
 const c=cvs(el),out=el.querySelector('.out');const L=10,re=40,rp=35,ve=4,vp=2.4;
 let E=[],Pp=[],t=0,Ne=0,Np=0,se=0,sp=0,paused=false;
 function reset(){E=[];Pp=[];t=0;Ne=0;Np=0;
  for(let k=0;k<re*L/ve;k++)E.push({x:L-k*ve/re-ve/re*0.5,y:Math.random()});
  for(let k=0;k<rp*L/vp;k++)Pp.push({x:k*vp/rp+vp/rp*0.5,y:Math.random()});
  se=E.reduce((m,p)=>Math.min(m,p.x),L);sp=Pp.reduce((m,p)=>Math.max(m,p.x),0)}
 const lp=loop(dt=>{if(paused){draw();return}t+=dt;
  for(const p of E){const o=p.x;p.x+=ve*dt;if(o<L/2&&p.x>=L/2)Ne++}
  for(const p of Pp){const o=p.x;p.x-=vp*dt;if(o>L/2&&p.x<=L/2)Np++}
  E=E.filter(p=>p.x<L);Pp=Pp.filter(p=>p.x>0);
  while(true){const m=E.reduce((a,p)=>Math.min(a,p.x),L);if(m>ve/re){E.push({x:m-ve/re,y:Math.random()})}else break}
  while(true){const m=Pp.reduce((a,p)=>Math.max(a,p.x),0);if(m<L-vp/rp){Pp.push({x:m+vp/rp,y:Math.random()})}else break}
  draw()});
 btns(el,'data-a',a=>{if(a==='reset'){reset();paused=false}else paused=!paused;draw()});
 reset();
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);
  const x0=40,x1=w-40,X=x=>x0+x/L*(x1-x0);const top=40,bh=h-100;
  g.save();g.fillStyle=C.paper;g.strokeStyle=C.mute;g.lineWidth=1.2;g.beginPath();g.roundRect(x0-28,top,x1-x0+56,bh,bh/2);g.fill();g.stroke();g.restore();
  line(g,x0-12,top+18,x0-12,top+bh-18,C.ink,3);line(g,x1+12,top+18,x1+12,top+bh-18,C.ink,3);
  txt(g,'陰極 −',x0-14,top-10,{col:C.mute,size:12});txt(g,'陽極 +',x1+14,top-10,{col:C.mute,size:12,al:'right'});
  const mx=X(L/2);line(g,mx,top-14,mx,top+bh+8,C.ink,1.4,[5,4]);
  for(const p of E)dot(g,X(p.x),top+12+(bh-24)*p.y,3.4,C.neg);
  for(const p of Pp)dot(g,X(p.x),top+12+(bh-24)*p.y,3.8,C.pos);
  const by=top+bh+24;txt(g,'通過截面的點數',mx,by+20,{col:C.mute,size:12,al:'center'});txt(g,'電子 '+Ne+' →',mx+10,by,{col:C.neg,b:1,size:13});txt(g,'← 質子 '+Np,mx-10,by,{col:C.pos,b:1,size:13,al:'right'});
  arrow(g,mx+40,top-14,mx-40,top-14,C.ink,2.4);txt(g,'I',mx-48,top-9,{font:'italic 600 15px "Literata",serif',al:'right'});
  const dQ=(Ne+Np)*1e17*ELEC,I=t>0.05?dQ/t:0,wrong=t>0.05?Math.abs(Ne-Np)*1e17*ELEC/t:0;
  txt(g,`t = ${f2(t,2)} s`,16,h-10,{col:C.mute,size:12});
  out.innerHTML=`<i>t</i> = ${f2(t,2)} s　電子 ${Ne}×10<sup>17</sup> 個、質子 ${Np}×10<sup>17</sup> 個　Δ<i>Q</i> = (${Ne}+${Np})×10<sup>17</sup>×1.6×10<sup>−19</sup> = ${f2(dQ,3)} C　<b><i>I</i> = Δ<i>Q</i>/Δ<i>t</i> = ${f2(I,3)} A</b>　<span class="note">（錯誤的相減：${f2(wrong,3)} A）</span>${t>=1&&Math.abs(I-1.2)<0.05?'　<span class="ok">≈ 1.2 A</span>':''}`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題2：I–t 圖下面積 ---------- */
SIM.ex2=el=>{
 const c=cvs(el),out=el.querySelector('.out');const st=el.querySelector('input:not([data-k])'),sn=el.querySelector('input[data-k=n]');
 const I=t=>(4+t)/5,Q=t=>(4*t+t*t/2)/5;
 st.addEventListener('input',()=>{lp.stop();draw()});sn.addEventListener('input',()=>draw());
 const lp=loop(dt=>{let t=+st.value+dt*1.25;if(t>=5){t=5;st.value=5;draw();return false}st.value=t;draw()});
 btns(el,'data-a',()=>{st.value=0;lp.stop();lp.start()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const t=+st.value,n=+sn.value;
  const P=panel(g,{x:52,y:22,w:w-80,h:h-60},[0,5.6],[0,2.2],{xl:'t（s）',yl:'I（A）',xt:[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']]});
  [0.5,1,1.5,2].forEach(v=>{line(g,P.X(0),P.Y(v),P.X(5.6),P.Y(v),C.grid,1);txt(g,f2(v,1),P.X(0)-6,P.Y(v)+4,{al:'right',col:C.mute,size:11})});
  if(t>0){g.save();g.fillStyle=C.k;g.globalAlpha=.22;g.beginPath();g.moveTo(P.X(0),P.Y(0));g.lineTo(P.X(0),P.Y(I(0)));g.lineTo(P.X(t),P.Y(I(t)));g.lineTo(P.X(t),P.Y(0));g.closePath();g.fill();g.restore();
   const d=t/n;let S=0;g.save();g.strokeStyle=C.neg;g.lineWidth=1.3;for(let i=0;i<n;i++){const a=i*d,y=I(a);S+=y*d;g.strokeRect(P.X(a),P.Y(y),P.X(a+d)-P.X(a),P.Y(0)-P.Y(y))}g.restore();el._S=S}
  else el._S=0;
  curve(g,P,I,C.k,2.6,{from:0,to:5.5});
  line(g,P.X(t),P.Y(0),P.X(t),P.Y(I(t)),C.ink,1.2,[4,4]);dot(g,P.X(t),P.Y(I(t)),5,C.k);
  txt(g,'I = (4 + t)/5',P.X(2.6),P.Y(2.08),{col:C.k,b:1});
  if(t>0.6)txt(g,'Q = '+f2(Q(t),2)+' C',P.X(t/2),P.Y(I(t/2)*0.45),{al:'center',b:1,size:15});
  out.innerHTML=`<i>t</i> = ${f2(t,2)} s　<i>I</i>(<i>t</i>) = ${f2(I(t),2)} A　面積 <b><i>Q</i> = ${f2(Q(t),3)} C</b>　切 ${n} 段的矩形和 = ${f2(el._S,3)} C${Math.abs(t-5)<0.005?'　<span class="ok">0 → 5 s：Q = 6.5 C</span>':''}`;
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題3：繞核電子的環形電流 ---------- */
SIM.ex3=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input');
 let th=0.3,t=0,N=0;const T1=1.5;
 sl.addEventListener('input',()=>{t=0;N=0;draw()});
 btns(el,'data-a',()=>{t=0;N=0;draw()});
 const lp=loop(dt=>{const r=+sl.value,om=2*Math.PI/(T1*r**1.5);const o=th;th+=om*dt;t+=dt;if(Math.floor(o/(2*Math.PI))!==Math.floor(th/(2*Math.PI)))N++;draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const r=+sl.value;
  const wide=w>=560;const ow=wide?w*0.5:w,oh=wide?h:h*0.56;const cx=ow/2,cy=oh/2+4;const Rm=Math.min(ow,oh)/2-26;const R=Rm*(0.5+0.5*Math.sqrt((r-1)/8));
  circ(g,cx,cy,R,C.mute,1.2,[5,5]);line(g,cx,cy,cx+Rm+14,cy,C.ink,1.2,[3,4]);txt(g,'截面',cx+Rm+12,cy-6,{col:C.mute,size:11,al:'right'});
  charge(g,cx,cy,10,1);
  const ex=cx+R*Math.cos(th),ey=cy+R*Math.sin(th);
  const ux=(cx-ex)/R,uy=(cy-ey)/R;arrow(g,ex,ey,ex+ux*Math.min(36,R*.5),ey+uy*Math.min(36,R*.5),C.pos,2.4);
  const vl=Math.min(34,10+24/Math.sqrt(r)*1.2);arrow(g,ex,ey,ex-Math.sin(th)*vl,ey+Math.cos(th)*vl,C.k,2.4);
  charge(g,ex,ey,7,-1);
  // 電子在畫面上順時針，電流逆時針
  g.save();g.strokeStyle=C.ink;g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,R+14,-2.2,-1.2);g.stroke();g.restore();
  const aa=-2.2;arrow(g,cx+(R+14)*Math.cos(aa+0.15),cy+(R+14)*Math.sin(aa+0.15),cx+(R+14)*Math.cos(aa),cy+(R+14)*Math.sin(aa),C.ink,1.6,8);
  txt(g,'I',cx+(R+24)*Math.cos(-1.7),cy+(R+24)*Math.sin(-1.7),{font:'italic 600 15px "Literata",serif',al:'center'});
  const Ir=1.0546*r**-1.5;
  // I–r 圖
  const b=wide?{x:ow+44,y:24,w:w-ow-64,h:h-62}:{x:52,y:oh+14,w:w-72,h:h-oh-46};
  const P=panel(g,b,[0,9.8],[0,1.2],{xl:'r（a₀）',yl:'I（mA）',xt:[[1,'1'],[4,'4'],[9,'9']]});
  [0.5,1].forEach(v=>txt(g,f2(v,1),P.X(0)-6,P.Y(v)+4,{al:'right',col:C.mute,size:11}));
  curve(g,P,x=>1.0546*x**-1.5,C.u,2.4,{from:0.95});dot(g,P.X(r),P.Y(Ir),5.5,C.u);
  txt(g,'I ∝ r⁻³ᐟ²',P.X(3.2),P.Y(0.55),{col:C.u,b:1});
  const v=2.188e6/Math.sqrt(r),T=1.519e-16*r**1.5;
  out.innerHTML=`<i>r</i> = ${f2(r,2)} <i>a</i><sub>0</sub>　<i>v</i> = ${sci(v,2)} m/s　<i>T</i> = ${sci(T,2)} s　<b><i>I</i> = <i>e</i>/<i>T</i> = ${f2(Ir,3)} mA</b>　畫面上已通過截面 ${N} 次${Math.abs(r-1)<0.006?'　<span class="ok">基態：I ≈ 1.05 mA</span>':''}`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題4：α 粒子束 I = qλv ---------- */
SIM.ex4=el=>{
 const c=cvs(el),out=el.querySelector('.out');const sv=el.querySelector('input[data-k=v]'),sl=el.querySelector('input[data-k=l]');
 let LM=8,G=6.2;let D=[],t=0,N=0;const setL=()=>{const n=c.w<520?5:8;if(n!==LM){LM=n;G=LM*0.78;reset()}};
 function reset(){setL&&0;const lam=2.5*+sl.value;D=[];for(let x=G-0.5/lam;x>-1;x-=1/lam)D.push(x);t=0;N=0}
 [sv,sl].forEach(i=>i.addEventListener('input',()=>{reset();draw()}));
 btns(el,'data-a',()=>{reset();draw()});
 const lp=loop(dt=>{const v=1.2*+sv.value,lam=2.5*+sl.value;t+=dt;
  for(let i=0;i<D.length;i++){const o=D[i];D[i]+=v*dt;if(o<G&&D[i]>=G)N++}
  D=D.filter(x=>x<LM+0.5);let m=Math.min(...D);while(m>-1+1/lam){m-=1/lam;D.push(m)}draw()});
 reset();
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);setL();const v=1.2*+sv.value,lam=2.5*+sl.value;
  const x0=20,x1=w-20,X=x=>x0+x/LM*(x1-x0);const cy=h*0.4;const pr=Math.max(3,Math.min(7,(X(1)-X(0))/lam*0.32));
  for(let m=0;m<=LM;m++){line(g,X(m),cy+34,X(m),cy+42,C.mute,1);if(true)txt(g,m+' m',X(m),cy+56,{al:'center',col:C.mute,size:11})}
  line(g,X(0),cy+38,X(LM),cy+38,C.mute,1);
  const s0=Math.max(0,G-v);g.save();g.fillStyle=C.k;g.globalAlpha=.16;g.fillRect(X(s0),cy-24,X(G)-X(s0),48);g.restore();
  dbl(g,X(s0),cy-34,X(G),cy-34,C.k);txt(g,'v·Δt（Δt = 10⁻⁷ s）',(X(s0)+X(G))/2,cy-42,{al:'center',col:C.k,b:1,size:12});
  line(g,X(0),cy,X(LM),cy,C.line,1);
  for(const x of D)if(x>=0&&x<=LM)charge(g,X(x),cy,pr,1);
  line(g,X(G),cy-28,X(G),cy+28,C.ink,2);txt(g,'截面',X(G)+6,cy+26,{col:C.mute,size:12});
  const n=t>0.05?N*1e7/(t*1e-7):0,I=n*2*ELEC,Ith=2*ELEC*lam*1e7*v*1e7*1;
  txt(g,`畫面時間 ${f2(t,1)} s ＝ 實際 ${f2(t,1)}×10⁻⁷ s　通過 ${N} 點`,16,h-14,{col:C.mute,size:12});
  out.innerHTML=`λ = ${f2(lam,2)}×10<sup>7</sup> /m　<i>v</i> = ${f2(v,2)}×10<sup>7</sup> m/s　理論 <i>I</i> = 2<i>e</i>λ<i>v</i> = <b>${f2(Ith*1e6,1)} μA</b>　計數 ≈ ${t>0.5?f2(I*1e6,1):'…'} μA${Math.abs(+sv.value-1)<1e-6&&Math.abs(+sl.value-1)<1e-6?'　<span class="ok">題目條件：96 μA</span>':''}`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 開關詳解、初始化 ---------- */
function initSims(root){$$('.sim[data-sim]',root).forEach(el=>{if(el._s){if(el._s.auto&&el._s.start)el._s.start();return}const f=SIM[el.dataset.sim];if(!f)return;
 try{const s=f(el);el._s=s;live.add(s);const ro=new ResizeObserver(()=>{if(!vis(s))return;s.c.fit();s.rebuild&&s.rebuild();s.draw()});ro.observe(s.c.fig);if(vis(s))s.draw();if(s.auto&&s.start)s.start()}
 catch(e){console.error(e);(el.querySelector('.fig')||el).insertAdjacentHTML('beforeend','<p class="err">模擬載入失敗：'+String(e.message).replace(/[<>&]/g,'')+'</p>')}})}
function setOpen(b,show){const sol=document.getElementById(b.getAttribute('aria-controls'));if(!sol)return;sol.hidden=!show;b.setAttribute('aria-expanded',String(show));b.textContent=show?'隱藏詳解':'顯示詳解';
 if(show)requestAnimationFrame(()=>initSims(sol));else $$('.sim',sol).forEach(e=>e._s&&e._s.stop&&e._s.stop())}
const revs=$$('button.reveal');revs.forEach(b=>b.addEventListener('click',()=>setOpen(b,b.getAttribute('aria-expanded')!=='true')));
$('#openAll').addEventListener('click',()=>revs.forEach(b=>setOpen(b,true)));
$('#closeAll').addEventListener('click',()=>revs.forEach(b=>setOpen(b,false)));
initSims($('.top'));
}
