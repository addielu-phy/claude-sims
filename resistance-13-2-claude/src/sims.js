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

/* ---------- hero：電阻定律與 I–V 圖 ---------- */
SIM.hero=el=>{
 const c=cvs(el),out=el.querySelector('.out');const sl={};$$('input[data-k]',el).forEach(i=>{sl[i.dataset.k]=i;i.addEventListener('input',()=>draw())});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const rho=+sl.rho.value,L=+sl.L.value,A=+sl.A.value,R=rho*L/A;
  const wide=w>=520;const lw=wide?w*0.5:w,lh=wide?h:h*0.45;
  const len=(lw-50)*L/2,th=Math.max(6,(lh*0.42)*A/2),cx=lw/2,cy=lh*0.48;
  const shade=mixC(C.paper,C.k,Math.min(1,0.15+0.35*rho));
  g.save();g.fillStyle=shade;g.strokeStyle=C.ink;g.lineWidth=1.4;g.beginPath();g.roundRect(cx-len/2,cy-th/2,len,th,Math.min(th/2,8));g.fill();g.stroke();g.restore();
  dbl(g,cx-len/2,cy+th/2+16,cx+len/2,cy+th/2+16,C.mute);txt(g,'L',cx,cy+th/2+32,{al:'center',font:'italic 600 15px "Literata",serif'});
  dbl(g,cx+len/2+12,cy-th/2,cx+len/2+12,cy+th/2,C.mute);txt(g,'A',cx+len/2+20,cy+5,{font:'italic 600 15px "Literata",serif'});
  txt(g,'ρ = '+f2(rho),cx,cy-th/2-10,{al:'center',col:C.k,b:1});
  const b=wide?{x:lw+40,y:20,w:w-lw-60,h:h-56}:{x:50,y:lh+10,w:w-70,h:h-lh-40};
  const P=panel(g,b,[0,10.5],[0,10.5],{xl:'V（V）',yl:'I（A）',xt:[[2,'2'],[4,'4'],[6,'6'],[8,'8'],[10,'10']]});
  curve(g,P,v=>v,C.line,1.4,{dash:[4,4]});curve(g,P,v=>v/R,C.pos,2.6);
  txt(g,'斜率 1/R',P.X(Math.min(9,10*R*0.6)),P.Y(Math.min(9,6))-8,{col:C.pos,b:1,al:'center'});
  txt(g,'R = 1 Ω（參考）',P.X(9.8),P.Y(9.8)+16,{col:C.mute,size:11,al:'right'});
  out.innerHTML=`<i>R</i> = <i>ρL</i>/<i>A</i> = ${f2(rho)} × ${f2(L)} / ${f2(A)} = <b>${f2(R)} Ω</b>　（加 10 V 時 <i>I</i> = ${f2(10/R)} A）`;
 }
 return{c,draw,rebuild:()=>{}};
};

/* ---------- 例題5：質量、密度 → 截面積 → 電阻 ---------- */
SIM.ex5=el=>{
 const c=cvs(el),out=el.querySelector('.out');const sl={};$$('input[data-k]',el).forEach(i=>{sl[i.dataset.k]=i;i.addEventListener('input',()=>draw())});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const m=+sl.m.value,d=+sl.d.value,r=+sl.r.value;const Ar=m/d,Rr=r/Ar;
  const x0=70,len=w-110,hmax=56,hA=hmax*Math.min(1,Ar),hB=hmax*Math.min(1,1/Ar);
  [['A',hA,12,r],['B',hB,80,1]].forEach(([n,hh,y,rr])=>{g.save();g.fillStyle=mixC(C.paper,C.k,Math.min(1,0.15+0.25*rr));g.strokeStyle=C.ink;g.lineWidth=1.2;g.beginPath();g.roundRect(x0,y+(hmax-hh)/2,len,Math.max(3,hh),4);g.fill();g.stroke();g.restore();txt(g,n,x0-16,y+hmax/2+5,{b:1,size:16,al:'right'})});
  txt(g,'截面積 A : B = '+f2(Ar,3)+' : 1（= m/d 的比）',x0,158,{size:13});
  const by=176,bw=w-110;const scale=bw/Math.max(8,Rr*1.1);
  const bar=(x,v,cl,lb)=>{g.save();g.fillStyle=cl;g.globalAlpha=.85;g.fillRect(x,by,v*scale,22);g.restore();txt(g,lb,x+4,by+16,{size:12,b:1,col:'#fff',halo:false})};
  txt(g,'電阻比',x0-8,by+16,{al:'right',size:12,col:C.mute});
  g.save();g.fillStyle=C.u;g.globalAlpha=.85;g.fillRect(x0,by,Rr*scale,22);g.restore();txt(g,`= ${f2(r)} × ${f2(1/Ar,2)} = ${f2(Rr,2)}`,x0+6,by+40,{size:13,b:1,col:C.u});txt(g,'（ρ 比 × 截面積反比）',x0+6,by+58,{size:12,col:C.mute});
  for(let k=1;k<=Math.floor(Math.max(8,Rr*1.1));k++){line(g,x0+k*scale,by-3,x0+k*scale,by+25,C.bg,1)}
  const isQ=Math.abs(m-.5)<1e-6&&Math.abs(d-1.5)<1e-6&&Math.abs(r-2)<1e-6;
  out.innerHTML=`<i>A</i><sub>A</sub>/<i>A</i><sub>B</sub> = ${f2(Ar,3)}　<b><i>R</i><sub>A</sub> : <i>R</i><sub>B</sub> = ${f2(Rr,2)} : 1</b>${isQ?'　<span class="ok">題目條件：6 : 1</span>':''}`;
 }
 return{c,draw};
};

/* ---------- 例題6：並聯兩導線的電子漂移 ---------- */
SIM.ex6=el=>{
 const c=cvs(el),out=el.querySelector('.out');let t=0;const W1=[{L:2,A:1,E:.5},{L:1,A:4,E:1}];let D=[],cnt=[0,0],t0=0;
 const K=10;function reset(){D=[];W1.forEach((wv,k)=>{const N=Math.round(K*wv.A*wv.L);for(let i=0;i<N;i++)D.push({k,x:Math.random()*wv.L,y:Math.random()})});cnt=[0,0];t0=t}
 reset();
 const lp=loop(dt=>{t+=dt;D.forEach(p=>{const wv=W1[p.k];const o=p.x;p.x+=0.35*wv.E*dt;if(p.x>=wv.L){p.x-=wv.L;cnt[p.k]++}});draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);
  const xl=50,xr=w-30,Lpx=(xr-xl-40)/2;const ys=[h*0.24,h*0.56];
  // 電池與導線
  line(g,xl-25,ys[0],xl-25,h-40,C.pos,3);line(g,xr,ys[0],xr,h-40,C.neg,3);line(g,xl-25,h-40,w/2-8,h-40,C.pos,3);line(g,w/2+8,h-40,xr,h-40,C.neg,3);
  line(g,w/2-6,h-55,w/2-6,h-25,C.ink,2);line(g,w/2+6,h-48,w/2+6,h-32,C.ink,5);txt(g,'+',w/2-14,h-52,{b:1});txt(g,'−',w/2+12,h-52,{b:1});
  W1.forEach((wv,k)=>{const len=Lpx*wv.L,hh=15*wv.A,y=ys[k],x0=xr-len;line(g,xl-25,y,x0,y,C.pos,3);
   g.save();g.fillStyle=mixC(C.pos,C.neg,0.5);g.globalAlpha=.12;g.fillRect(x0,y-hh/2,len,hh);g.restore();
   const gr=g.createLinearGradient(x0,0,xr,0);gr.addColorStop(0,C.pos);gr.addColorStop(1,C.neg);g.save();g.strokeStyle=gr;g.lineWidth=1.5;g.strokeRect(x0,y-hh/2,len,hh);g.restore();
   txt(g,k?'導線 2：L、半徑 2r':'導線 1：2L、半徑 r',x0,y-hh/2-8,{size:12,b:1});
   for(let a=0;a<3;a++){const ax=x0+len*(a+.5)/3;arrow(g,ax-12*wv.E*1.6,y+hh/2+12,ax+12*wv.E*1.6,y+hh/2+12,C.k,2,7)}
   txt(g,'電子流量（相對）：'+(t-t0>1?f2(cnt[k]/(t-t0)/K/0.35,2):'…'),x0,y+hh/2+30,{size:11,col:C.mute})});
  D.forEach(p=>{const wv=W1[p.k],len=Lpx*wv.L,hh=15*wv.A,x0=xr-len;dot(g,xr-p.x/wv.L*len,ys[p.k]-hh/2+2+(hh-4)*p.y,2.2,C.neg)});
  out.innerHTML=`<i>V</i><sub>1</sub> : <i>V</i><sub>2</sub> = 1 : 1　<i>E</i><sub>1</sub> : <i>E</i><sub>2</sub> = 1 : 2　<i>R</i><sub>1</sub> : <i>R</i><sub>2</sub> = 8 : 1　<b><i>I</i><sub>1</sub> : <i>I</i><sub>2</sub> = 1 : 8</b>　（截面積 1 : 4 × 漂移速度 1 : 2）`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題7：等效電阻（兩個電路） ---------- */
SIM.ex7=el=>circuitSim(el,{state:{m:'a',cur:false},
 build:st=>{
  if(st.m==='a')return{pts:{n0:[0,140],a:[0,70],L:[40,70],Lt:[40,40],Lb:[40,100],J:[100,40],Jt:[100,15],Jb:[100,65],M5:[160,65],K:[220,40],Kt:[220,15],Kb:[220,65],Rg:[250,40],Rb:[250,100],b:[290,70],R:[250,70],n1:[290,140]},
   els:[{a:'n0',b:'a',t:'E',v:10,lab:'10 V',lo:[-14,4]},{a:'a',b:'L',t:'W'},{a:'L',b:'Lt',t:'W'},{a:'L',b:'Lb',t:'W'},{a:'Lt',b:'J',t:'R',v:4,lab:'4Ω'},{a:'J',b:'Jt',t:'W'},{a:'J',b:'Jb',t:'W'},
    {a:'Jt',b:'Kt',t:'R',v:10,lab:'10Ω'},{a:'Jb',b:'M5',t:'R',v:5,lab:'5Ω',lo:[0,22]},{a:'M5',b:'Kb',t:'R',v:10,lab:'10Ω',lo:[0,22]},{a:'Kt',b:'K',t:'W'},{a:'Kb',b:'K',t:'W'},{a:'K',b:'Rg',t:'W'},{a:'Rg',b:'R',t:'W'},{a:'R',b:'Rb',t:'W'},
    {a:'Lb',b:'Rb',t:'R',v:10,lab:'10Ω',lo:[0,22]},{a:'R',b:'b',t:'W'},{a:'b',b:'n1',t:'W'},{a:'n1',b:'n0',t:'W'}],marks:[['a','a',-12,-8],['b','b',12,-8]]};
  return{pts:{n0:[0,170],a:[0,130],TL:[0,0],T6:[100,0],TR:[210,0],ML:[0,60],M:[100,60],MR:[210,60],aa:[90,130],bb:[130,130],BR:[210,130],n1:[130,170]},
   els:[{a:'n0',b:'a',t:'E',v:10,lab:'10 V',lo:[-14,4]},{a:'a',b:'ML',t:'W'},{a:'ML',b:'TL',t:'W'},{a:'TL',b:'T6',t:'W'},{a:'T6',b:'TR',t:'R',v:4,lab:'4Ω'},{a:'T6',b:'M',t:'R',v:6,lab:'6Ω',lo:[-12,4]},{a:'TR',b:'MR',t:'R',v:2,lab:'2Ω',lo:[-12,4]},
    {a:'ML',b:'M',t:'R',v:3,lab:'3Ω',lo:[0,22]},{a:'M',b:'MR',t:'R',v:1,lab:'1Ω',lo:[0,22]},{a:'MR',b:'BR',t:'W'},{a:'BR',b:'bb',t:'W'},{a:'a',b:'aa',t:'W'},{a:'bb',b:'n1',t:'W'},{a:'n1',b:'n0',t:'W'}],
   marks:[['aa','a',0,-10],['bb','b',0,-10],['M','M',12,-8]]};
 },
 bind:(el,st,draw)=>{btns(el,'data-m',m=>{st.m=m;draw()});el.querySelector('[data-k=cur]').addEventListener('change',e=>{st.cur=e.target.checked;draw()})},
 out:(sol,st)=>{const I=Math.abs(sol.I[0]);const R=10/I;return`測試電池 10 V，總電流 <i>I</i> = ${f2(I,3)} A　<b><i>R</i><sub>ab</sub> = <i>V</i>/<i>I</i> = ${f2(R,3)} Ω</b>　<span class="ok">${st.m==='a'?'(1) 5 Ω':'(2) 2 Ω'}</span>`}
});

/* ---------- 例題8：梯形網路 ---------- */
SIM.ex8=el=>{const sl=el.querySelector('input[type=range]'),tm=el.querySelector('[data-k=term]');const R8=1+Math.sqrt(3);
 const RN=(N,term)=>{let R=term?R8:Infinity;for(let k=0;k<N;k++)R=2+(isFinite(R)?1*R/(1+R):1);return R};
 return circuitSim(el,{state:{N:3,term:false},
 box:(w,h)=>({x:0,y:0,w,h:h*0.6}),
 build:st=>{const pts={s0:[-50,70],s1:[-50,0],x:[0,0],y:[0,70]},els=[{a:'s0',b:'s1',t:'E',v:10,lab:'10 V',lo:[-12,4]},{a:'s1',b:'x',t:'W'},{a:'s0',b:'y',t:'W'}];
  for(let k=1;k<=st.N;k++){const X=k*60;pts['t'+k]=[X,0];pts['b'+k]=[X,70];const pt=k>1?'t'+(k-1):'x',pb=k>1?'b'+(k-1):'y';
   els.push({a:pt,b:'t'+k,t:'R',v:1,lab:'r'},{a:pb,b:'b'+k,t:'R',v:1,lab:'r',lo:[0,22]},{a:'t'+k,b:'b'+k,t:'R',v:1,lab:'r',lo:[10,4]})}
  if(st.term){const X=st.N*60+50;pts.te=[X,0];pts.be=[X,70];els.push({a:'t'+st.N,b:'te',t:'W'},{a:'b'+st.N,b:'be',t:'W'},{a:'te',b:'be',t:'R',v:R8,lab:'(√3+1)r',lo:[10,4]})}
  return{pts,els,marks:[['x','x',-10,-8],['y','y',-10,20]],maxS:1.6,pad:st.term?62:46}},
 extra:(g,w,h,sol,st)=>{const b={x:56,y:h*0.62+12,w:w-80,h:h*0.38-42};const P=panel(g,b,[0,6.6],[2.5,3.1],{xl:'節數 N',yl:'R（單位 r）',xt:[1,2,3,4,5,6].map(k=>[k,String(k)])});
  [2.6,2.8,3.0].forEach(v=>txt(g,f2(v,1),P.X(0)-6,P.Y(v)+4,{al:'right',col:C.mute,size:11}));
  line(g,P.X(0),P.Y(R8),P.X(6.6),P.Y(R8),C.u,1.4,[5,4]);txt(g,'(√3+1)r ≈ 2.732r',P.X(6.5),P.Y(R8)-6,{al:'right',col:C.u,size:12,b:1});
  for(let k=1;k<=6;k++){const v=RN(k,st.term);dot(g,P.X(k),P.Y(Math.min(3.1,v)),k===st.N?6:4,k===st.N?C.k:C.mute)}},
 bind:(el,st,draw)=>{sl.addEventListener('input',()=>{st.N=+sl.value;draw()});tm.addEventListener('change',()=>{st.term=tm.checked;draw()})},
 out:(sol,st)=>{const I=Math.abs(sol.I[0]),R=10/I;return`<i>N</i> = ${st.N} 節${st.term?'＋末端 (√3+1)<i>r</i>':''}　總電流 ${f2(I,3)} A　<b><i>R</i><sub>xy</sub> = ${f2(R,4)} <i>r</i></b>　（(√3+1)<i>r</i> = ${f2(R8,4)} <i>r</i>）${st.term||Math.abs(R-R8)<1e-4?'　<span class="ok">= (√3+1)r</span>':''}`}
});};

/* ---------- 例題9：A、B 相連 ---------- */
SIM.ex9=el=>circuitSim(el,{state:{m:'0'},
 build:st=>{const pts={P:[0,30],Pt:[0,0],Pb:[0,90],D:[30,0],A:[150,0],Qt:[270,0],B:[150,90],Qb:[270,90],Q:[270,30],o1:[-30,30],o2:[-30,150],bm:[120,150],bp:[150,150],o3:[300,150],o4:[300,30]};
  const els=[{a:'Pt',b:'P',t:'W'},{a:'P',b:'Pb',t:'W'},{a:'Pt',b:'D',t:'W'},{a:'D',b:'A',t:'R',v:2,lab:'2Ω'},{a:'A',b:'Qt',t:'R',v:3,lab:'3Ω'},{a:'Pb',b:'B',t:'R',v:2,lab:'2Ω',lo:[0,24]},{a:'B',b:'Qb',t:'R',v:6,lab:'6Ω',lo:[0,24]},{a:'Qt',b:'Q',t:'W'},{a:'Q',b:'Qb',t:'W'},
   {a:'P',b:'o1',t:'W'},{a:'o1',b:'o2',t:'W'},{a:'o2',b:'bm',t:'W'},{a:'bp',b:'bm',t:'E',v:30,lab:'30 V',lo:[0,24]},{a:'bp',b:'o3',t:'W'},{a:'o3',b:'o4',t:'W'},{a:'o4',b:'Q',t:'W'}];
  if(st.m==='1')els.push({a:'B',b:'A',t:'W'});
  return{pts,els,marks:[['D','D',0,-10],['A','A',0,-10],['B','B',0,-10],['P','P',12,4,'left'],['Q','Q',-12,4,'right']],maxS:2.2}},
 bind:(el,st,draw)=>btns(el,'data-m',m=>{st.m=m;draw()}),
 out:(sol,st)=>{const ID=Math.abs(sol.I[3]),q=sol.V.Q;const VA=sol.V.A-q,VB=sol.V.B-q;const L=st.m==='1'?Math.abs(sol.I[16]):0;
  return`取 Q 為 0 V：<i>V</i><sub>A</sub> = ${f2(VA,2)} V、<i>V</i><sub>B</sub> = ${f2(VB,2)} V　總電流 ${f2(Math.abs(sol.I[12]),2)} A　<b>通過 D 的電流 = ${f2(ID,2)} A</b>${st.m==='1'?`　AB 導線電流 ${f2(L,2)} A（B → A）`:''}　<span class="ok">${st.m==='1'?'答 5 A':'答 6 A'}</span>`}
});

/* ---------- 例題10：R3 減少 ---------- */
SIM.ex10=el=>{const sl=el.querySelector('input[type=range]');let base=null,baseR=6;const E=12,R1=4,R2=6;
 const calc=R3=>{const Rp=R2*R3/(R2+R3),I=E/(R1+Rp),Vbc=I*Rp;return{Vab:I*R1,P:E*I,I1:I,I2:Vbc/R2,I3:Vbc/R3}};
 return circuitSim(el,{state:{R3:6},
 box:(w,h)=>w>=600?{x:0,y:0,w:w*0.45,h}:{x:0,y:0,w,h:h*0.48},
 build:st=>({pts:{c0:[0,170],a:[0,0],b:[120,0],bt:[120,40],L:[80,40],Rr:[160,40],Lb:[80,130],Rb:[160,130],cb:[120,130],c:[120,170]},
  els:[{a:'c0',b:'a',t:'E',v:E,lab:'ε',lo:[-16,4]},{a:'a',b:'b',t:'R',v:R1,lab:'R₁'},{a:'b',b:'bt',t:'W'},{a:'bt',b:'L',t:'W'},{a:'bt',b:'Rr',t:'W'},{a:'L',b:'Lb',t:'R',v:R2,lab:'R₂',lo:[-12,4]},{a:'Rr',b:'Rb',t:'R',v:st.R3,lab:'R₃',lo:[12,4]},
   {a:'Lb',b:'cb',t:'W'},{a:'Rb',b:'cb',t:'W'},{a:'cb',b:'c',t:'W'},{a:'c',b:'c0',t:'W'}],marks:[['a','a',-12,-8],['b','b',12,-8],['c','c',12,14]],maxS:1.6}),
 extra:(g,w,h,sol,st,box)=>{const cur=calc(st.R3);if(!base)base=calc(6);
  const b=w>=600?{x:w*0.47,y:16,w:w*0.5,h:h-30}:{x:12,y:h*0.5,w:w-24,h:h*0.5-12};
  const items=[['V_ab（V）','Vab',12],['P（W）','P',36],['I₁（A）','I1',3],['I₂（A）','I2',3],['I₃（A）','I3',3]];const rh=b.h/items.length;
  items.forEach(([lab,k,mx],i)=>{const y=b.y+i*rh,bx=b.x+78,bw=b.w-140;const v=cur[k],v0=base[k];
   txt(g,lab,b.x,y+rh/2+5,{size:13,b:1});g.save();g.fillStyle=k==='I2'?C.neg:C.k;g.globalAlpha=.8;g.fillRect(bx,y+rh*0.25,bw*Math.min(1,v/mx),rh*0.5);g.restore();
   g.save();g.strokeStyle=C.mute;g.lineWidth=1.4;g.setLineDash([4,3]);g.strokeRect(bx,y+rh*0.2,bw*Math.min(1,v0/mx),rh*0.6);g.restore();
   const d=v-v0,arr=Math.abs(d)<1e-6?'—':d>0?'↑':'↓';txt(g,f2(v,2)+' '+arr,bx+bw+8,y+rh/2+5,{size:13,b:1,col:Math.abs(d)<1e-6?C.mute:d>0?C.pos:C.neg})})},
 bind:(el,st,draw)=>{sl.addEventListener('input',()=>{st.R3=+sl.value;draw()});btns(el,'data-a',()=>{base=calc(st.R3);baseR=st.R3;draw()})},
 out:(sol,st)=>{const cur=calc(st.R3);return`<i>R</i><sub>3</sub> = ${f2(st.R3,1)} Ω　總電流 <i>I</i> = ${f2(cur.I1,3)} A　<i>V</i><sub>bc</sub> = ${f2(cur.I2*R2,2)} V　<i>I</i><sub>2</sub> = ${f2(cur.I2,3)} A　<i>I</i><sub>3</sub> = ${f2(cur.I3,3)} A　（灰框：基準 <i>R</i><sub>3</sub> = ${f2(baseR,1)} Ω）${base&&cur.I2<base.I2-1e-6?'　<span class="ok">R₃ 變小：只有 I₂ 變小，答 (D)</span>':''}`}
});};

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
