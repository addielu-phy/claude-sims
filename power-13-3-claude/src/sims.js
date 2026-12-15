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

/* ================= 13-2 模擬（Claude 製作） ================= */

/* ---------- 共用電路引擎：節點分析＋電位著色＋電流流動點 ----------
   pts: {名稱:[x,y]}（任意單位，會自動縮放）
   els: [{a,b,t:'R'|'W'|'E',v,lab,lo:[dx,dy],show}]
        'W' 導線（視為 1e-6 Ω）；'E' 電池，b 為正極，v 為電動勢
   回傳 {V:{節點:電位}, I:[各元件由 a 到 b 的電流]} */
function solveCircuit(pts,els){
 const names=Object.keys(pts),id={};names.forEach((n,i)=>id[n]=i);
 const n=names.length,src=[];els.forEach((e,i)=>{if(e.t==='E')src.push(i)});
 const N=n-1+src.length,A=Array.from({length:N},()=>new Float64Array(N+1));
 const G=(a,b,g)=>{if(a>0)A[a-1][a-1]+=g;if(b>0)A[b-1][b-1]+=g;if(a>0&&b>0){A[a-1][b-1]-=g;A[b-1][a-1]-=g}};
 for(let k=1;k<n;k++)A[k-1][k-1]+=1e-12;
 els.forEach(e=>{if(e.t!=='E')G(id[e.a],id[e.b],1/(e.t==='W'?1e-6:e.v))});
 src.forEach((ei,k)=>{const e=els[ei],a=id[e.a],b=id[e.b],r=n-1+k;if(a>0){A[a-1][r]+=1;A[r][a-1]-=1}if(b>0){A[b-1][r]-=1;A[r][b-1]+=1}A[r][N]=e.v});
 for(let c=0;c<N;c++){let p=c;for(let r=c+1;r<N;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c]||1e-30;
  for(let r=0;r<N;r++){if(r===c)continue;const f=A[r][c]/d;if(f)for(let k=c;k<=N;k++)A[r][k]-=f*A[c][k]}}
 const x=A.map((row,i)=>row[N]/(row[i]||1e-30));
 const V={};names.forEach((nm,i)=>V[nm]=i?x[i-1]:0);
 const I=els.map((e,i)=>e.t==='E'?x[n-1+src.indexOf(i)]:(V[e.a]-V[e.b])/(e.t==='W'?1e-6:e.v));
 return{V,I};
}
const mixC=(c1,c2,t)=>{const a=hex(c1),b=hex(c2);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`};
function drawCircuit(g,box,cfg,sol,st){
 const P=cfg.pts,xs=Object.values(P).map(p=>p[0]),ys=Object.values(P).map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const pad=cfg.pad??(box.w<520?46:34),s=Math.min((box.w-2*pad)/Math.max(1,x1-x0),(box.h-2*pad)/Math.max(1,y1-y0),cfg.maxS??999);
 const ox=box.x+(box.w-(x1-x0)*s)/2-x0*s,oy=box.y+(box.h-(y1-y0)*s)/2-y0*s;const X=p=>[ox+P[p][0]*s,oy+P[p][1]*s];
 const Vs=Object.values(sol.V),vmin=Math.min(...Vs),vmax=Math.max(...Vs),span=Math.max(1e-9,vmax-vmin);
 const col=v=>mixC(C.neg,C.pos,(v-vmin)/span);
 const Imax=Math.max(1e-9,...sol.I.map(Math.abs));
 cfg.els.forEach((e,i)=>{const[ax,ay]=X(e.a),[bx,by]=X(e.b);const L=Math.hypot(bx-ax,by-ay);if(L<1)return;const ux=(bx-ax)/L,uy=(by-ay)/L,px=-uy,py=ux;
  const ca=col(sol.V[e.a]),cb=col(sol.V[e.b]);g.save();g.lineCap='round';g.lineJoin='round';g.lineWidth=3;
  if(e.t==='W'){g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()}
  else if(e.d){const mx=(ax+bx)/2,my=(ay+by)/2,rr=e.d==='M'?16:12;g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(mx-ux*rr,my-uy*rr);g.stroke();g.strokeStyle=cb;g.beginPath();g.moveTo(mx+ux*rr,my+uy*rr);g.lineTo(bx,by);g.stroke();
   g.fillStyle=C.bg;g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();if(e.d==='M')g.roundRect(mx-18,my-14,36,28,8);else g.arc(mx,my,rr,0,Math.PI*2);g.fill();g.stroke();
   txt(g,e.d,mx,my+5,{al:'center',b:1,size:14,halo:false})}
  else if(e.t==='R'){const zl=Math.min(38,L*0.62),s0=(L-zl)/2,amp=6,nz=6;g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+ux*s0,ay+uy*s0);g.stroke();
   g.strokeStyle=cb;g.beginPath();g.moveTo(ax+ux*(s0+zl),ay+uy*(s0+zl));g.lineTo(bx,by);g.stroke();
   const gr=g.createLinearGradient(ax+ux*s0,ay+uy*s0,ax+ux*(s0+zl),ay+uy*(s0+zl));gr.addColorStop(0,ca);gr.addColorStop(1,cb);g.strokeStyle=gr;g.lineWidth=2.4;g.beginPath();g.moveTo(ax+ux*s0,ay+uy*s0);
   for(let k=0;k<nz;k++){const t=s0+zl*(k+.5)/nz,sg=k%2?-amp:amp;g.lineTo(ax+ux*t+px*sg,ay+uy*t+py*sg)}g.lineTo(ax+ux*(s0+zl),ay+uy*(s0+zl));g.stroke()}
  else if(e.t==='E'){const m=L/2,gp=5;g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+ux*(m-gp),ay+uy*(m-gp));g.stroke();g.strokeStyle=cb;g.beginPath();g.moveTo(ax+ux*(m+gp),ay+uy*(m+gp));g.lineTo(bx,by);g.stroke();
   g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();const sx=ax+ux*(m-gp),sy=ay+uy*(m-gp);g.moveTo(sx-px*8,sy-py*8);g.lineTo(sx+px*8,sy+py*8);g.stroke();
   g.lineWidth=2;g.beginPath();const lx=ax+ux*(m+gp),ly=ay+uy*(m+gp);g.moveTo(lx-px*15,ly-py*15);g.lineTo(lx+px*15,ly+py*15);g.stroke()}
  g.restore();
  // 電流點（傳統電流方向）
  const I=sol.I[i];if(Math.abs(I)>Imax*1e-4){e._o=e._o||0;const sp=18,dir=Math.sign(I);const o=((e._o%sp)+sp)%sp;
   for(let d=o;d<L;d+=sp){const t=dir>0?d:L-d;dot(g,ax+ux*t,ay+uy*t,2.6,C.k)}}
  // 標籤
  if(e.lab){const mx=(ax+bx)/2,my=(ay+by)/2;const hz=Math.abs(uy)<0.5;const lo=e.lo||(hz?[0,-14]:[14,4]);txt(g,e.lab,mx+lo[0],my+lo[1],{al:e.al||(hz?'center':(lo[0]<0?'right':'left')),size:13,b:1});
   if(st&&st.cur&&e.t==='R'){const lo2=hz?[lo[0],lo[1]<0?lo[1]+34:lo[1]+16]:[lo[0],lo[1]+16];txt(g,f2(Math.abs(I),2)+' A',mx+lo2[0],my+lo2[1],{al:hz?'center':(lo[0]<0?'right':'left'),size:12,col:C.k,b:1})}}
 });
 (cfg.marks||[]).forEach(([p,t,dx,dy,al])=>{const[x,y]=X(p);dot(g,x,y,4,C.ink);txt(g,t,x+(dx??-10),y+(dy??-8),{b:1,size:14,al:al||'center'})});
 return{X,s};
}
function stepDots(cfg,sol,dt){const Imax=Math.max(1e-9,...sol.I.map(Math.abs));cfg.els.forEach((e,i)=>{e._o=(e._o||0)+60*Math.abs(sol.I[i])/Imax*dt})}
/* 建立一個電路模擬：build(state) 回傳 {pts,els,marks}；extra(g,box,sol,state) 可另外畫圖表；out(sol,state) 回傳讀數 HTML */
function circuitSim(el,o){
 const c=cvs(el),out=el.querySelector('.out');const st=o.state||{};let cfg=null,sol=null,key='';
 const rebuildC=()=>{const k=JSON.stringify(st);if(k===key&&cfg)return;key=k;const old=cfg;cfg=o.build(st);if(old)cfg.els.forEach((e,i)=>{if(old.els[i])e._o=old.els[i]._o});sol=solveCircuit(cfg.pts,cfg.els)};
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);rebuildC();const box=o.box?o.box(w,h):{x:0,y:0,w,h};drawCircuit(g,box,cfg,sol,st);if(o.extra)o.extra(g,w,h,sol,st,box);if(out&&o.out)out.innerHTML=o.out(sol,st)}
 const lp=loop(dt=>{rebuildC();stepDots(cfg,sol,dt);draw()});
 if(o.bind)o.bind(el,st,draw);
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
}
const legC=()=>{};


/* ================= 13-3 模擬（Claude 製作） ================= */
/* hero：負載功率 P = ε²R/(R+r)² */
SIM.hero=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input');const E=12,r=2;sl.addEventListener('input',()=>draw());
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const R=+sl.value,I=E/(R+r);
  const P=panel(g,{x:52,y:22,w:w-80,h:h-58},[0,12.5],[0,75],{xl:'R（Ω）',yl:'功率（W）',xt:[[2,'2 = r'],[4,'4'],[6,'6'],[8,'8'],[10,'10'],[12,'12']]});
  [20,40,60].forEach(v=>{line(g,P.X(0),P.Y(v),P.X(12.5),P.Y(v),C.grid,1);txt(g,String(v),P.X(0)-6,P.Y(v)+4,{al:'right',col:C.mute,size:11})});
  curve(g,P,x=>E*E*x/(x+r)**2,C.pos,2.6,{from:.05});curve(g,P,x=>E*E*r/(x+r)**2,C.neg,2.2,{from:.05,dash:[6,4]});curve(g,P,x=>E*E/(x+r),C.mute,1.6,{from:.05,dash:[2,3]});
  line(g,P.X(2),P.Y(0),P.X(2),P.Y(18),C.pos,1,[3,3]);
  const PL=I*I*R,Pr=I*I*r;dot(g,P.X(R),P.Y(PL),6,C.pos);dot(g,P.X(R),P.Y(Pr),5,C.neg);
  txt(g,'負載 R 得到',P.X(7),P.Y(E*E*7/81)-10,{col:C.pos,b:1});txt(g,'內電阻 r 生熱',P.X(1.05)+8,P.Y(36),{col:C.neg,b:1});txt(g,'電池供給 εI',P.X(1.2),P.Y(48)-4,{col:C.mute,b:1,size:12});
  out.innerHTML=`<i>R</i> = ${f2(R,1)} Ω　<i>I</i> = ${f2(I,2)} A　負載功率 <b>${f2(PL,1)} W</b>　內電阻生熱 ${f2(Pr,1)} W　電池供給 ${f2(E*I,1)} W　效率 ${f2(100*R/(R+r),0)}%${Math.abs(R-r)<0.05?'　<span class="ok">R = r：負載功率最大 18 W</span>':''}`;
 }
 return{c,draw,rebuild:()=>{}};
};

/* 例題11：手扶梯 */
SIM.ex11=el=>{
 const c=cvs(el),out=el.querySelector('.out');const sl={};$$('input[data-k]',el).forEach(i=>{sl[i.dataset.k]=i;i.addEventListener('input',()=>draw())});let s=0;
 const lp=loop(dt=>{s=(s+dt*(+sl.v.value)/4)%1;draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const m=+sl.m.value,v=+sl.v.value,a=+sl.a.value*Math.PI/180;
  const P=m*10*v*Math.sin(a),dI=P/220;
  const wide=w>=560,aw=wide?w*0.58:w,ah=wide?h:h*0.62;const L=Math.min((aw-60)/Math.cos(a),(ah-50)/Math.sin(a));
  const x0=30,y0=ah-20,x1=x0+L*Math.cos(a),y1=y0-L*Math.sin(a);
  g.save();g.fillStyle=C.paper;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x1,y0);g.closePath();g.fill();g.restore();
  const ns=14;for(let k=0;k<ns;k++){const t=(k+s*1)/ns;if(t>1)continue;const px=x0+(x1-x0)*t,py=y0+(y1-y0)*t;line(g,px,py,px+L*Math.cos(a)/ns,py,C.mute,1.2);line(g,px+L*Math.cos(a)/ns,py,px+L*Math.cos(a)/ns,py-L*Math.sin(a)/ns,C.mute,1.2)}
  line(g,x0,y0,x1,y1,C.ink,2);line(g,x0,y0,x1+10,y0,C.ink,1.4);
  g.save();g.strokeStyle=C.ink;g.lineWidth=1.2;g.beginPath();g.arc(x0,y0,34,-a,0);g.stroke();g.restore();txt(g,f2(a*180/Math.PI,0)+'°',x0+40,y0-6,{size:12});
  const t=0.15+0.7*s,px=x0+(x1-x0)*t,py=y0+(y1-y0)*t;
  g.save();g.fillStyle=C.u;g.globalAlpha=.85;g.beginPath();g.roundRect(px-9,py-40,18,38,6);g.fill();g.beginPath();g.arc(px,py-48,8,0,7);g.fill();g.restore();
  const vl=60;arrow(g,px+14,py-24,px+14+vl*Math.cos(a),py-24-vl*Math.sin(a),C.k,2.6);txt(g,'v',px+20+vl*Math.cos(a),py-28-vl*Math.sin(a),{font:'italic 600 15px "Literata",serif',col:C.k});
  arrow(g,px-16,py-24,px-16,py-24-vl*Math.sin(a),C.k,2,8);txt(g,'v sinθ',px-22,py-24-vl*Math.sin(a)/2,{al:'right',col:C.k,size:12,b:1});
  arrow(g,px,py-10,px,py+34,C.pos,2.4);txt(g,'mg',px+6,py+30,{col:C.pos,b:1});
  // 功率長條
  const b=wide?{x:aw+20,y:30,w:w-aw-40}:{x:20,y:ah+16,w:w-40};
  txt(g,'馬達需多提供的功率',b.x,b.y,{b:1,size:13});const bw=b.w*Math.min(1,P/600);g.save();g.fillStyle=C.k;g.fillRect(b.x,b.y+10,bw,20);g.restore();g.save();g.strokeStyle=C.line;g.strokeRect(b.x,b.y+10,b.w,20);g.restore();
  txt(g,f2(P,0)+' W',b.x+bw+6>b.x+b.w-50?b.x+b.w-4:b.x+bw+6,b.y+25,{size:13,b:1,al:b.x+bw+6>b.x+b.w-50?'right':'left'});
  txt(g,'電流增加 ΔI = P / 220 V',b.x,b.y+56,{b:1,size:13});const iw=b.w*Math.min(1,dI/2.5);g.save();g.fillStyle=C.neg;g.fillRect(b.x,b.y+66,iw,20);g.restore();g.save();g.strokeStyle=C.line;g.strokeRect(b.x,b.y+66,b.w,20);g.restore();
  txt(g,f2(dI,2)+' A',b.x+iw+6>b.x+b.w-50?b.x+b.w-4:b.x+iw+6,b.y+81,{size:13,b:1,al:b.x+iw+6>b.x+b.w-50?'right':'left'});
  const isQ=m===55&&Math.abs(v-.4)<1e-6&&Math.abs(+sl.a.value-30)<1e-6;
  out.innerHTML=`<i>P</i> = <i>mgv</i> sin<i>θ</i> = ${m} × 10 × ${f2(v)} × ${f2(Math.sin(a),3)} = <b>${f2(P,1)} W</b>　Δ<i>I</i> = <i>P</i>/220 = <b>${f2(dI,3)} A</b>${isQ?'　<span class="ok">題目條件：0.50 A，答 (C)</span>':''}`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* 例題12：電池、電阻、馬達的能量帳 */
SIM.ex12=el=>circuitSim(el,{state:{m:'0'},
 box:(w,h)=>({x:0,y:0,w,h:h*0.56}),
 build:st=>({pts:{BL:[0,160],TL:[0,0],P1:[90,0],N1:[130,0],Q1:[190,0],TR:[250,0],M1:[250,40],M1b:[250,40],M2:[250,120],BR:[250,160],Q2:[190,160],N2:[130,160],P2:[90,160]},
  els:[{a:'TL',b:'P1',t:'W'},{a:'N1',b:'P1',t:'E',v:40,lab:'ε₁ = 40 V',lo:[0,-20]},{a:'N1',b:'Q1',t:'R',v:1,lab:'r₁'},{a:'Q1',b:'TR',t:'W'},{a:'TR',b:'M1',t:'W'},
   {a:'M1',b:'M1b',t:'E',v:st.m==='1'?0:14},{a:'M1b',b:'M2',t:'R',v:2,d:'M',lab:'馬達 2Ω',lo:[-24,4]},{a:'M2',b:'BR',t:'W'},{a:'BR',b:'Q2',t:'W'},{a:'Q2',b:'N2',t:'R',v:1,lab:'r₂',lo:[0,22]},
   {a:'N2',b:'P2',t:'E',v:10,lab:'ε₂ = 10 V',lo:[0,28]},{a:'P2',b:'BL',t:'W'},{a:'BL',b:'TL',t:'R',v:4,lab:'R = 4Ω',lo:[14,4]}],maxS:1.6}),
 extra:(g,w,h,sol,st)=>{const I=Math.abs(sol.I[0]),eb=st.m==='1'?0:14;
  const parts=[['R 生熱',I*I*4,C.pos],['r₁ 生熱',I*I,'#d98a8f'],['r₂ 生熱',I*I,'#d98a8f'],['馬達線圈生熱',I*I*2,'#b5443b'],['馬達作功',I*eb,C.ok],['ε₂ 充電',I*10,C.neg]];
  const tot=40*I,x0=16,bw=w-32,y=h*0.6+8;txt(g,`ε₁ 供給 ${f2(tot,1)} W 的去處`,x0,y+4,{b:1,size:13});
  let x=x0;const sc=bw/150;parts.forEach(([n,p,cl])=>{g.save();g.fillStyle=cl;g.globalAlpha=.85;g.fillRect(x,y+14,p*sc,26);g.restore();x+=p*sc});
  g.save();g.strokeStyle=C.ink;g.lineWidth=1.2;g.strokeRect(x0,y+14,tot*sc,26);g.restore();
  const cols=w>=560?3:2,cw=bw/cols;parts.forEach(([n,p,cl],i)=>{const cx=x0+(i%cols)*cw,cy=y+62+Math.floor(i/cols)*22;g.save();g.fillStyle=cl;g.fillRect(cx,cy-10,12,12);g.restore();txt(g,`${n} ${f2(p,1)} W`,cx+18,cy,{size:12})})},
 bind:(el,st,draw)=>btns(el,'data-m',m=>{st.m=m;draw()}),
 out:(sol,st)=>{const I=Math.abs(sol.I[0]),eb=st.m==='1'?0:14;const VR=I*4;return`<i>I</i> = ${f2(I,2)} A　<i>V</i><sub>R</sub> = ${f2(VR,2)} V　馬達作功 <b>${f2(I*eb,1)} W</b>　ε₂ 轉成化學能 <b>${f2(I*10,1)} W</b>　馬達線圈生熱 ${f2(I*I*2,1)} W${st.m==='0'?'　<span class="ok">(1) 28 W　(2) 20 W</span>':'　<span class="no">卡住：線圈生熱是正常時的 '+f2(I*I*2/8,1)+' 倍</span>'}`}
});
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
