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

/* ---------- hero: potential map of +Q and −Q ---------- */
SIM.hero=el=>{
 const c=cvs(el),out=$('#heroOut');const qs=[{x:-.5,y:0,s:1},{x:.5,y:0,s:-1}];
 let P={x:0,y:.55},img=null,view=null,fl=[];
 const V=(x,y)=>qs.reduce((a,q)=>a+q.s/Math.hypot(x-q.x,y-q.y),0);
 const E=(x,y)=>{let ex=0,ey=0;for(const q of qs){const dx=x-q.x,dy=y-q.y,r=Math.hypot(dx,dy);ex+=q.s*dx/r**3;ey+=q.s*dy/r**3}return[ex,ey]};
 function rebuild(){const{w,h}=c;const s=Math.min(w/3.3,h/1.9);view={s,cx:w/2,cy:h/2};
  const W=Math.ceil(w/2),H=Math.ceil(h/2);const off=document.createElement('canvas');off.width=W;off.height=H;const og=off.getContext('2d');const id=og.createImageData(W,H);
  const Pc=hex(C.pos),Nc=hex(C.neg),B=hex(C.paper),I=hex(C.ink);const step=0.5;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i*2-view.cx)/s,y=-(j*2-view.cy)/s;const v=V(x,y);const t=Math.tanh(Math.abs(v)/3)*0.62;const cc=v>0?Pc:Nc;
   let r=B[0]+(cc[0]-B[0])*t,gg=B[1]+(cc[1]-B[1])*t,bb=B[2]+(cc[2]-B[2])*t;
   const[ex,ey]=E(x,y);const gm=Math.hypot(ex,ey)*2/s;const fr=v/step;const dist=Math.abs(fr-Math.round(fr))*step/(gm||1e-9);
   if(Math.abs(v)<7&&dist<0.7){const a=0.38*(1-dist/0.7);r+=(I[0]-r)*a;gg+=(I[1]-gg)*a;bb+=(I[2]-bb)*a}
   const k=(j*W+i)*4;id.data[k]=r;id.data[k+1]=gg;id.data[k+2]=bb;id.data[k+3]=255}
  og.putImageData(id,0,0);img=off;
  fl=[];for(let n=0;n<16;n++){const a=(n+.5)/16*Math.PI*2;let x=qs[0].x+.06*Math.cos(a),y=.06*Math.sin(a);const pts=[[x,y]];for(let i=0;i<900;i++){const[ex,ey]=E(x,y);const m=Math.hypot(ex,ey);x+=ex/m*.012;y+=ey/m*.012;pts.push([x,y]);if(Math.hypot(x-qs[1].x,y-qs[1].y)<.05||Math.abs(x)>2||Math.abs(y)>1.3)break}fl.push(pts)}
 }
 const toPx=(x,y)=>[view.cx+x*view.s,view.cy-y*view.s];
 function draw(){const{g,w,h}=c;if(!img)rebuild();g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.drawImage(img,0,0,w,h);
  g.save();g.strokeStyle=C.mute;g.globalAlpha=.55;g.lineWidth=1.1;for(const pts of fl){g.beginPath();pts.forEach(([x,y],i)=>{const[px,py]=toPx(x,y);i?g.lineTo(px,py):g.moveTo(px,py)});g.stroke()}g.restore();
  qs.forEach(q=>{const[px,py]=toPx(q.x,q.y);charge(g,px,py,13,q.s)});
  const[px,py]=toPx(P.x,P.y);const[ex,ey]=E(P.x,P.y);const m=Math.hypot(ex,ey);const L=18+26*Math.tanh(m/4);
  arrow(g,px,py,px+ex/m*L,py-ey/m*L,C.ink,2.2,9);
  circ(g,px,py,9,C.ink,2.2,null,'#fff');txt(g,'q',px+12,py-10,{font:'italic 600 15px "Literata",serif'});
  const v=V(P.x,P.y);out.innerHTML=`試驗電荷所在處：<b>V = ${f2(v)} kQ/d</b>（d 為兩電荷間距）。${Math.abs(v)<0.05?'位在中垂線上：<b>V = 0，但電場不為零</b>（箭頭）。':v>0?'靠近 +Q，電位為正。':'靠近 −Q，電位為負。'}`;
 }
 let drag=false;const mv=e=>{const r=c.cv.getBoundingClientRect();let x=(e.clientX-r.left-view.cx)/view.s,y=-(e.clientY-r.top-view.cy)/view.s;x=Math.max(-1.6,Math.min(1.6,x));y=Math.max(-.9,Math.min(.9,y));for(const q of qs){const d=Math.hypot(x-q.x,y-q.y);if(d<.09){x=q.x+(x-q.x)/(d||1)*.09;y=q.y+(y-q.y)/(d||1)*.09}}P={x,y};draw()};
 c.cv.addEventListener('pointerdown',e=>{drag=true;c.cv.setPointerCapture(e.pointerId);mv(e)});c.cv.addEventListener('pointermove',e=>{if(drag)mv(e)});c.cv.addEventListener('pointerup',()=>drag=false);c.cv.addEventListener('pointercancel',()=>drag=false);
 return{c,draw,rebuild};
};

/* ---------- 例題1 ---------- */
SIM.ex1=el=>{
 const c=cvs(el),out=el.querySelector('.out');const k=9e9,Q=-2e-6,q=4e-3,Vr=r=>k*Q/r;
 const A={x:5*Math.SQRT1_2,y:5*Math.SQRT1_2},B={x:A.x,y:-A.y},Cp={x:15,y:0};
 const paths={AC:[['L',A,Cp]],ACB:[['L',A,Cp],['L',Cp,B]],AB:[['arc',45,-45]]};
 const names={AC:'A → C',ACB:'A → C → B',AB:'A 沿等位線 → B'};
 let mode='AC',s=0,hist=[],seg=[],total=1,pos={...A},fin=false;
 const setup=m=>{mode=m;s=0;fin=false;hist=[[0,0]];seg=paths[m].map(g=>g[0]==='L'?Math.hypot(g[2].x-g[1].x,g[2].y-g[1].y):5*Math.abs(g[2]-g[1])*Math.PI/180);total=seg.reduce((a,b)=>a+b,0);pos={...A}};
 const at=sv=>{let acc=0;const Pp=paths[mode];for(let i=0;i<Pp.length;i++){const L=seg[i];if(sv<=acc+L||i===Pp.length-1){const t=Math.max(0,Math.min(1,(sv-acc)/L)),g=Pp[i];if(g[0]==='L')return{x:g[1].x+(g[2].x-g[1].x)*t,y:g[1].y+(g[2].y-g[1].y)*t};const a=(g[1]+(g[2]-g[1])*t)*Math.PI/180;return{x:5*Math.cos(a),y:5*Math.sin(a)}}acc+=L}};
 const W=p=>q*(Vr(Math.hypot(p.x,p.y))-Vr(5));
 const lp=loop(dt=>{s=Math.min(total,s+dt*5);pos=at(s);hist.push([s,W(pos)]);if(s>=total)fin=true;draw();if(fin)return false});
 setup('AC');
 btns(el,'data-p',p=>{$$('[data-p]',el).forEach(b=>b.classList.toggle('on',b.dataset.p===p));lp.stop();setup(p);lp.start()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);
  const topH=h*0.62;const sc=Math.min((w-24)/19.5,(topH-14)/12.6);const ox=(w-19*sc)/2+2*sc,oy=topH/2+2;const X=x=>ox+x*sc,Y=y=>oy-y*sc;
  g.save();g.beginPath();g.rect(0,0,w,topH);g.clip();
  for(const r of [2.5,5,7.5,10,12.5,15]){const main=r===5||r===15;circ(g,X(0),Y(0),r*sc,main?C.mute:C.line,main?1.4:1,[5,5])}
  txt(g,'−3.6×10³ V',X(0),Y(5)-6,{col:C.mute,size:12,al:'center'});
  txt(g,'−1.2×10³ V',X(Math.sqrt(225-4.5*4.5))-6,Y(4.5)+4,{col:C.mute,size:12,al:'right'});
  g.save();g.strokeStyle=C.ink;g.globalAlpha=.35;g.lineWidth=1.5;g.beginPath();
  const Pp=paths[mode];Pp.forEach(sg=>{if(sg[0]==='L'){g.moveTo(X(sg[1].x),Y(sg[1].y));g.lineTo(X(sg[2].x),Y(sg[2].y))}else{g.moveTo(X(A.x),Y(A.y));g.arc(X(0),Y(0),5*sc,-sg[1]*Math.PI/180,-sg[2]*Math.PI/180,false)}});g.stroke();g.restore();
  [[A,'A',-14,-6],[B,'B',-14,16],[Cp,'C',6,-8]].forEach(([p,n,dx,dy])=>{dot(g,X(p.x),Y(p.y),3.5,C.ink);txt(g,n,X(p.x)+dx,Y(p.y)+dy,{b:1,size:14})});
  charge(g,X(0),Y(0),11,-1);txt(g,'Q',X(0)-26,Y(0)+5,{font:'italic 600 15px "Literata",serif'});
  const r=Math.hypot(pos.x,pos.y),ux=-pos.x/r,uy=-pos.y/r;const Lf=Math.min(78,70*(5/r)**2);
  const px=X(pos.x),py=Y(pos.y);
  arrow(g,px,py,px+ux*Lf,py-uy*Lf,C.pos,2.6);arrow(g,px,py,px-ux*Lf,py+uy*Lf,C.ink,2.6);
  charge(g,px,py,7,1);
  if(Lf>20){const nx=-uy,ny=-ux;txt(g,'Fₑ',px+ux*Lf*.55+nx*14,py-uy*Lf*.55+ny*14+4,{col:C.pos,b:1,al:'center'});txt(g,'F外',px-ux*Lf*.55+nx*14,py+uy*Lf*.55+ny*14+4,{b:1,al:'center'})}
  g.restore();line(g,0,topH,w,topH,C.line,1);
  const P=panel(g,{x:52,y:topH+14,w:w-72,h:h-topH-38},[0,Math.max(total,1)],[-12,14],{xl:'沿路徑走過的長度（m）',yl:'外力累計作功 W外（J）'});
  [9.6,-9.6].forEach(v=>{line(g,P.X(0),P.Y(v),P.X(total),P.Y(v),C.line,1,[4,4]);txt(g,f2(v,1)+' J',P.X(0)-4,P.Y(v)+4,{al:'right',col:C.mute,size:11})});
  g.save();g.strokeStyle=C.k;g.lineWidth=2.6;g.beginPath();hist.forEach(([a,b],i)=>i?g.lineTo(P.X(a),P.Y(b)):g.moveTo(P.X(a),P.Y(b)));g.stroke();g.restore();
  const last=hist[hist.length-1];dot(g,P.X(last[0]),P.Y(last[1]),4,C.k);
  const Wn=W(pos);out.innerHTML=`路徑：<b>${names[mode]}</b>　<i>r</i> = ${f2(r,2)} m　<i>V</i> = ${Math.round(Vr(r)).toLocaleString().replace('-','−')} V　外力累計作功 <b><i>W</i><sub>外</sub> = ${f2(Wn,2)} J</b>　（電力作功 = ${f2(-Wn,2)} J）${fin?`　<span class="ok">終點 ${mode==='AC'?'C：W = +9.6 J，答 (A)':'B：W = 0，答 (E)'}</span>`:''}`;
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題1 類題 ---------- */
SIM.ex1s=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input');sl.addEventListener('input',()=>draw());
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const r=+sl.value;
  const P=panel(g,{x:52,y:18,w:w-76,h:h-52},[0,2.2],[0,5.6],{xl:'兩電荷距離 r',yl:'U（單位 kq₁q₂/d）',ylAt:.62,xt:[[0.2,'d/5'],[1,'d'],[2,'2d']]});
  curve(g,P,x=>1/x,C.u,2.6,{from:0.12});
  [[2,.5],[1,1],[.2,5]].forEach(([x,y])=>{line(g,P.X(0),P.Y(y),P.X(x),P.Y(y),C.mute,1,[4,4]);dot(g,P.X(x),P.Y(y),4.5,C.ink)});
  const bx=P.X(0)+16;dbl(g,bx,P.Y(.5),bx,P.Y(1),C.k);txt(g,'W',bx+8,(P.Y(.5)+P.Y(1))/2+5,{col:C.k,b:1,size:14});
  dbl(g,bx,P.Y(1),bx,P.Y(5),C.k);txt(g,'8W',bx+8,(P.Y(1)+P.Y(5))/2+5,{col:C.k,b:1,size:15});
  txt(g,'U = kq₁q₂ / r',P.X(.62),P.Y(1.75),{col:C.u,b:1});
  dot(g,P.X(r),P.Y(1/r),6,C.u);line(g,P.X(r),P.Y(0),P.X(r),P.Y(1/r),C.u,1,[3,3]);
  const Wt=(1/r-.5)/.5;out.innerHTML=`<i>r</i> = ${f2(r)} <i>d</i>　<i>U</i> = ${f2(1/r)} <i>kq</i>₁<i>q</i>₂/<i>d</i>　由 2<i>d</i> 緩慢移到此處，外力共作功 <b>${f2(Wt)} <i>W</i></b>${Math.abs(r-.2)<.006?'（= W + 8W）':''}`;
 }
 return{c,draw};
};

/* ---------- 例題2 ---------- */
SIM.ex2=el=>{
 const c=cvs(el),out=el.querySelector('.out');let x=1,v=0,done=false;
 const lp=loop(dt=>{let T=dt*1.6;while(T>1e-9){const hh=Math.min(.002,T);T-=hh;v+=hh/(x*x)/2;x+=v*hh;v+=hh/(x*x)/2;if(x>=8){x=8;v=Math.sqrt(2*(1-1/8));done=true;break}}draw();if(done)return false});
 const reset=()=>{lp.stop();x=1;v=0;done=false;draw()};
 btns(el,'data-a',a=>{if(a==='reset')return reset();if(done||x>1)reset();lp.start()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);
  const bx=40,bw=w-64;const X=t=>bx+(t+.3)/8.9*bw;const yT=Math.min(78,h*.22);
  line(g,X(-.3),yT,X(8.6),yT,C.mute,1);for(let i=1;i<=8;i++){line(g,X(i),yT+12,X(i),yT+18,C.mute,1);txt(g,i===1?'r':i+'r',X(i),yT+32,{al:'center',col:C.mute,size:12})}
  g.save();g.strokeStyle=C.mute;g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(X(0)-14+i*7,yT+22);g.lineTo(X(0)-7+i*7,yT+14);g.stroke()}g.restore();
  charge(g,X(0),yT,12,1);txt(g,'固定',X(0),yT-20,{al:'center',col:C.mute,size:12});
  charge(g,X(x),yT,12,1);arrow(g,X(x)+13,yT-4,X(x)+13+Math.min(80,72/(x*x)),yT-4,C.pos,2.6);
  if(v>0.01)arrow(g,X(x),yT+40,X(x)+48*v,yT+40,C.k,2.6);
  const P=panel(g,{x:bx,y:yT+60,w:bw,h:h-yT-86},[-.3,8.6],[0,1.18],{xl:'距離（單位 r）',yl:'能量（單位 kQ²/r）',ylAt:1.6,xt:[[1,'1'],[2,'2'],[4,'4'],[6,'6'],[8,'8']]});
  curve(g,P,t=>1/t,C.u,2.4,{from:.85});curve(g,P,t=>1-1/t,C.k,2.4,{from:1});curve(g,P,()=>1,C.ink,1.6,{dash:[6,4]});
  line(g,P.X(x),P.Y(0),P.X(x),P.Y(1),C.mute,1,[3,3]);dot(g,P.X(x),P.Y(1/x),5,C.u);dot(g,P.X(x),P.Y(1-1/x),5,C.k);
  txt(g,'U',P.X(8.35),P.Y(1/8.35)-8,{col:C.u,b:1});txt(g,'K',P.X(8.35),P.Y(1-1/8.35)+16,{col:C.k,b:1});txt(g,'E',P.X(8.35),P.Y(1)-6,{b:1});
  out.innerHTML=`距離 <b>${f2(x)} <i>r</i></b>　速率 <i>v</i> = ${f2(v,3)} <i>Q</i>√(<i>k</i>/<i>mr</i>)　<i>U</i> = ${f2(1/x,3)}　<i>K</i> = ${f2(1-1/x,3)}（單位 <i>kQ</i>²/<i>r</i>）${done?`　<span class="ok">到達 8r：v = ${f2(v,3)} = ½√7 ≈ 1.323，答 (C)</span>`:''}`;
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題2 類題：帶電圓環 ---------- */
SIM.ring=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input'),vv=el.querySelector('.vv');
 let mode='A',x=0,v=0,t=0,xmax=0,vP=null,esc=false,prev=0;
 const sg=()=>mode==='A'?-1:1;const U=(z,m=mode)=>(m==='A'?-1:1)/Math.sqrt(1+z*z);const F=z=>sg()*z/(1+z*z)**1.5;
 const Etot=()=>mode==='A'?.5*(+sl.value)**2-1:U(.03,'B');
 const lp=loop(dt=>{let T=dt*2.2;while(T>1e-9){const hh=Math.min(.004,T);T-=hh;prev=x;v+=F(x)*hh/2;x+=v*hh;v+=F(x)*hh/2;t+=hh;if(x>xmax)xmax=x;if(mode==='B'&&prev<Math.sqrt(3)&&x>=Math.sqrt(3))vP=Math.abs(v);if(Math.abs(x)>5.4){esc=true;break}}draw();if(esc||t>70)return false});
 const launch=()=>{lp.stop();t=0;xmax=0;vP=null;esc=false;if(mode==='A'){x=0;v=+sl.value}else{x=.03;v=0}draw();lp.start()};
 sl.addEventListener('input',()=>{vv.textContent=f2(+sl.value)+' V';if(mode==='A'){lp.stop();x=0;v=0;t=0;xmax=0;esc=false;draw()}});vv.textContent=f2(+sl.value)+' V';
 btns(el,'data-m',m=>{mode=m;lp.stop();x=m==='A'?0:.03;v=0;xmax=0;vP=null;esc=false;sl.disabled=m==='B';draw()});
 btns(el,'data-a',()=>launch());
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const X=z=>30+(z+4.5)/10*(w-50);const yA=Math.min(96,h*.26);const ry=Math.min(52,yA-14);
  line(g,X(-4.5),yA,X(5.5),yA,C.mute,1);
  g.save();g.strokeStyle=C.pos;g.lineWidth=3;g.beginPath();g.ellipse(X(0),yA,10,Math.max(1,ry),0,0,Math.PI*2);g.stroke();g.restore();
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;sym(g,X(0)+10*Math.cos(a)-0,yA+ry*Math.sin(a)+(Math.sin(a)>0?-0:0),1,3.2)}
  txt(g,'O',X(0)-18,yA-6,{b:1});dot(g,X(Math.sqrt(3)),yA,4,C.ink);txt(g,'P',X(Math.sqrt(3))-4,yA-10,{b:1});txt(g,'E →',X(5.5)-26,yA-10,{b:1,col:C.mute});
  txt(g,'環帶 +Q',X(0)+16,yA-ry+4,{col:C.pos,size:12});
  charge(g,X(x),yA,8,mode==='A'?-1:1);if(Math.abs(v)>.02)arrow(g,X(x),yA+18,X(x)+40*v,yA+18,C.k,2.4);
  const P=panel(g,{x:30,y:yA+ry+16,w:w-50,h:h-yA-ry-42},[-4.5,5.5],[-1.18,1.18],{xl:'x（單位 R）',yl:'電位能（單位 k|Qq|/R）',ylAt:.25,xt:[[-4,'−4'],[-2,'−2'],[Math.sqrt(3),'√3'],[4,'4']]});
  curve(g,P,z=>U(z,'A'),C.u,mode==='A'?2.6:1.2,{alpha:mode==='A'?1:.35});curve(g,P,z=>U(z,'B'),C.u,mode==='B'?2.6:1.2,{alpha:mode==='B'?1:.35});
  txt(g,'U_A：異性，位能谷',P.X(.3),P.Y(-1)+6,{col:C.u,size:12,b:mode==='A'});txt(g,'U_B：同性，位能山',P.X(-4.4),P.Y(U(-4.4,'B'))-8,{col:C.u,size:12,b:mode==='B'});
  const E=Etot();curve(g,P,()=>E,C.ink,1.6,{dash:[6,4]});txt(g,'力學能',P.X(5.4),P.Y(E)-6,{size:12,al:'right'});
  const Ux=U(x);line(g,P.X(x),P.Y(Ux),P.X(x),P.Y(E),C.k,3);dot(g,P.X(x),P.Y(Ux),5,C.u);
  line(g,P.X(Math.sqrt(3)),P.Y(-1.18),P.X(Math.sqrt(3)),P.Y(1.18),C.line,1,[3,3]);
  let s=`位置 <i>x</i> = ${f2(x)} <i>R</i>　速率 = ${f2(Math.abs(v))} <i>V</i>　`;
  if(mode==='A'){const v0=+sl.value;s+=esc?`<span class="ok">逃到無窮遠（需 v₀ ≥ √2 V ≈ 1.414 V）</span>`:xmax>0?`最遠到 <b>x = ${f2(xmax)} R</b>${Math.abs(v0-1)<.006?'（√3 ≈ 1.73，即 P 點）':''}`:'';if(v0>=Math.SQRT2-.004&&!esc&&t===0)s+='射出速率已達 √2 V，按「發射」看它逃逸。'}
  else s+=vP!=null?`<span class="ok">通過 P 時速率 = ${f2(vP)} V，答 (b) V</span>`:'B 在 O 點（位能山頂）幾乎靜止，輕輕一推就往外加速。';
  out.innerHTML=s;
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題3 ---------- */
SIM.ex3=el=>{
 const c=cvs(el),out=el.querySelector('.out');let x=-4,v=0,t=0,tin=0,entered=false,cross=null,trace=[[-4,0]],run=false;
 const acc=z=>Math.abs(z)>3?-Math.sign(z)*6e10/(z*z):0;
 const lp=loop(dt=>{let T=dt*25e-6;while(T>1e-12){const hh=Math.min(2e-8,T);T-=hh;v+=acc(x)*hh/2;x+=v*hh;v+=acc(x)*hh/2;t+=hh;if(x>-3)entered=true;if(entered&&cross===null){if(Math.abs(x)<3)tin+=hh;if(x>=3)cross=tin}const l=trace[trace.length-1];if(Math.abs(x-l[0])>.03)trace.push([x,Math.abs(v)/1e5])}draw();if(t>420e-6)return false});
 const reset=()=>{lp.stop();x=-4;v=0;t=0;tin=0;entered=false;cross=null;trace=[[-4,0]];draw()};
 btns(el,'data-a',a=>{if(a==='reset')return reset();reset();lp.start()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const topH=h*.46;const sc=Math.min((w-40)/10.4,(topH/2-6)/4.15);const cx=w/2,cy=topH/2;const X=z=>cx+z*sc;
  circ(g,cx,cy,3*sc,C.ink,1.6,null,C.line);g.fillStyle=C.paper;g.fillRect(X(-3)-1,cy-6,6*sc+2,12);line(g,X(-3),cy-6,X(3),cy-6,C.ink,1);line(g,X(-3),cy+6,X(3),cy+6,C.ink,1);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.22;sym(g,cx+3*sc*Math.cos(a),cy+3*sc*Math.sin(a)+0,1,3.5)}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8;arrow(g,cx+3.25*sc*Math.cos(a),cy+3.25*sc*Math.sin(a),cx+4.1*sc*Math.cos(a),cy+4.1*sc*Math.sin(a),C.mute,1.4,7)}
  txt(g,'E = 0',cx,cy-3*sc*.45,{al:'center',b:1,col:C.ink,halo:C.line});
  line(g,X(-5),cy,X(-3),cy,C.mute,1);line(g,X(3),cy,X(5),cy,C.mute,1);[-4,4].forEach(i=>{line(g,X(i),cy,X(i),cy+6,C.mute,1);txt(g,(i<0?'−':'')+Math.abs(i)+' m',X(i),cy+20,{al:'center',col:C.mute,size:11})});
  charge(g,X(x),cy,7,-1);if(Math.abs(v)>2e3)arrow(g,X(x),cy-14,X(x)+28*v/1e5,cy-14,C.k,2.4,8);
  const b1={x:40,y:topH+12,w:w-60,h:(h-topH-40)*.52},b2={x:40,y:b1.y+b1.h+18,w:w-60,h:(h-topH-40)*.48-10};
  line(g,0,topH,w,topH,C.line,1);const P1=panel(g,b1,[-5,5],[-1.2,1.2],{yl:'V、Eₓ（各自比例）',ylAt:-4.9});
  curve(g,P1,z=>6/Math.max(Math.abs(z),3)/6,C.pos,2.4);curve(g,P1,z=>Math.abs(z)>3?Math.sign(z)*(9/(z*z))/1:0,C.neg,2.2,{n:800});
  txt(g,'V 最大 6.0×10⁸ V',P1.X(.15),P1.Y(1)-6,{col:C.pos,size:11});txt(g,'Eₓ 最大 2.0×10⁸ V/m',P1.X(4.9),P1.Y(-.85),{col:C.neg,size:11,al:'right'});
  const P2=panel(g,b2,[-5,5],[0,1.25],{xl:'x（m）',yl:'v（10⁵ m/s）',ylAt:-4.9});line(g,P2.X(-5),P2.Y(1),P2.X(5),P2.Y(1),C.line,1,[4,4]);txt(g,'1.0',P2.X(-5)-4,P2.Y(1)+4,{al:'right',col:C.mute,size:11});
  g.save();g.strokeStyle=C.k;g.lineWidth=2.4;g.beginPath();trace.forEach(([a,b],i)=>i?g.lineTo(P2.X(a),P2.Y(b)):g.moveTo(P2.X(a),P2.Y(b)));g.stroke();g.restore();dot(g,P2.X(x),P2.Y(Math.abs(v)/1e5),4.5,C.k);
  [-3,3].forEach(z=>line(g,P1.X(z),b1.y,P2.X(z),b2.y+b2.h,C.mute,1,[3,3]));
  out.innerHTML=`<i>t</i> = ${f2(t*1e6,1)} μs　<i>x</i> = ${f2(x)} m　<i>v</i> = ${f2(Math.abs(v)/1e5,3)}×10<sup>5</sup> m/s　孔道內累計 ${f2(tin*1e6,1)} μs${cross!=null?`　<span class="ok">穿越孔道費時 ${f2(cross*1e6,1)} μs ≈ 6×10⁻⁵ s</span>`:''}`;
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題4：軌道 ---------- */
SIM.ex4=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input'),vv=el.querySelector('.vv');
 let p,vel,trail,marks,tt,T,rmaxRec,apo,prevr,prevdr,v0,paused=false;
 const init=()=>{v0=+sl.value;vv.textContent=f2(v0,3)+' v꜀';p=[0,1];vel=[v0,0];trail=[[0,1]];marks=[0];tt=0;rmaxRec=null;apo=null;prevr=1;prevdr=0;
  const ro=v0*v0/(2-v0*v0);const asm=(1+ro)/2;T=2*Math.PI*asm**1.5};
 const accel=([x,y])=>{const r=Math.hypot(x,y);return[-x/r**3,-y/r**3]};
 const lp=loop(dt=>{if(paused)return false;let S=dt*Math.max(1.1,T/5.5);while(S>1e-9){const hh=Math.min(.002,S);S-=hh;let a=accel(p);vel[0]+=a[0]*hh/2;vel[1]+=a[1]*hh/2;p[0]+=vel[0]*hh;p[1]+=vel[1]*hh;a=accel(p);vel[0]+=a[0]*hh/2;vel[1]+=a[1]*hh/2;tt+=hh;
   const r=Math.hypot(p[0],p[1]);const dr=r-prevr;if(prevdr>0&&dr<=0&&!apo&&tt>.05)apo={r:prevr,v:Math.hypot(vel[0],vel[1])};prevdr=dr;prevr=r;
   const l=trail[trail.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>.01)trail.push([p[0],p[1]]);
   if(tt>=(marks.length)*T/12&&marks.length<=12)marks.push(trail.length-1);
   if(tt>T*1.02){trail=[[p[0],p[1]]];marks=[0];tt=0}}
  draw()});
 sl.addEventListener('input',()=>{init();draw();lp.start()});
 btns(el,'data-v',val=>{sl.value=val;init();lp.start()});
 const pb=btns(el,'data-a',()=>{paused=!paused;pb[0].textContent=paused?'繼續':'暫停';if(!paused)lp.start()});
 init();
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const ro=v0*v0/(2-v0*v0);const sm=Math.sqrt(ro);
  const top=Math.max(1,ro>1?1:1),bot=ro>1?ro:ro;const sc=Math.min((w-40)/(2*Math.max(sm,1)+.9),(h-40)/(1+bot+.9));
  const ox=w/2,oy=20+(1.35)*sc;const X=x=>ox+x*sc,Y=y=>oy-y*sc;
  for(let i=1;i<marks.length;i++){const a=marks[i-1],b=marks[i];if(b<=a)continue;g.save();g.fillStyle=C.u;g.globalAlpha=i%2?.16:.3;g.beginPath();g.moveTo(X(0),Y(0));for(let j=a;j<=b;j++)g.lineTo(X(trail[j][0]),Y(trail[j][1]));g.closePath();g.fill();g.restore()}
  g.save();g.strokeStyle=C.k;g.lineWidth=1.8;g.globalAlpha=.8;g.beginPath();trail.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.restore();
  if(ro<20){g.save();g.strokeStyle=C.mute;g.setLineDash([4,5]);g.lineWidth=1;g.beginPath();g.ellipse(X(0),Y((1-ro)/2),Math.max(0,sm*sc),Math.max(0,(1+ro)/2*sc),0,0,Math.PI*2);g.stroke();g.restore()}
  charge(g,X(0),Y(0),11,1);txt(g,'+Q',X(0)+14,Y(0)+5,{b:1,size:13});
  dot(g,X(0),Y(1),3,C.ink);txt(g,'射出點',X(0)+8,Y(1)-8,{col:C.mute,size:12});
  if(Math.abs(ro-3)<.05||ro>1.02){dot(g,X(0),Y(-ro),3.5,C.ink);txt(g,'A',X(0)+8,Y(-ro)+16,{b:1})}
  line(g,X(0),Y(0),X(p[0]),Y(p[1]),C.mute,1.2,[4,3]);
  const r=Math.hypot(p[0],p[1]);const sp=Math.hypot(vel[0],vel[1]);
  arrow(g,X(p[0]),Y(p[1]),X(p[0])+vel[0]/sp*44*sp,Y(p[1])-vel[1]/sp*44*sp,C.k,2.6);
  const Fl=Math.min(62,36/(r*r));arrow(g,X(p[0]),Y(p[1]),X(p[0])-p[0]/r*Fl,Y(p[1])+p[1]/r*Fl,C.pos,2.6);
  charge(g,X(p[0]),Y(p[1]),8,-1);
  const L=p[0]*vel[1]-p[1]*vel[0];const E=.5*sp*sp-1/r;
  txt(g,'⊗ L 垂直進入紙面',w-14,h-14,{al:'right',col:C.mute,size:12});
  out.innerHTML=`<i>r</i> = ${f2(r,3)} <i>b</i>　<i>v</i> = ${f2(sp,3)} <i>v</i>꜀　<b>|<i>L</i>| = ${f2(Math.abs(L),4)}</b> <i>m v</i>꜀ <i>b</i>（${L<0?'進入紙面':'穿出紙面'}，始終不變）　<i>E</i> = ${f2(E,3)} <i>kQ</i>²/<i>b</i>${apo&&ro>1.02?`　<span class="ok">最遠點 A：a = ${f2(apo.r,2)} b，v<sub>A</sub> = ${f2(apo.v/v0,3)} v₀</span>`:''}${Math.abs(ro-1)<.01?'　<span class="ok">圓軌道：v₀ = √(kQ²/mb)</span>':''}`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題4 類題2：散射 ---------- */
SIM.scat=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input'),vv=el.querySelector('.vv');
 let p,vel,trail,Pp,rp,rpp,done;
 const acc=([x,y])=>{const r=Math.hypot(x,y);return[x/r**3,y/r**3]};
 const stepN=(hh)=>{let a=acc(p);vel[0]+=a[0]*hh/2;vel[1]+=a[1]*hh/2;p[0]+=vel[0]*hh;p[1]+=vel[1]*hh;a=acc(p);vel[0]+=a[0]*hh/2;vel[1]+=a[1]*hh/2};
 const init=()=>{const b=+sl.value;vv.textContent=f2(b,3);const x0=-80;let vs=Math.sqrt(1-2/Math.hypot(x0,b));const y0=b/vs;vs=Math.sqrt(1-2/Math.hypot(x0,y0));p=[x0,b/vs];vel=[vs,0];
  while(p[0]<-10)stepN(.02);trail=[[p[0],p[1]]];Pp=null;rp=Math.hypot(p[0],p[1]);rpp=rp+1;done=false};
 const lp=loop(dt=>{let S=dt*5;while(S>1e-9){const hh=Math.min(.004,S);S-=hh;stepN(hh);const r=Math.hypot(p[0],p[1]);
   if(!Pp&&rp<rpp&&r>rp){const a=acc(p),sp=Math.hypot(vel[0],vel[1]);const an=Math.abs(a[0]*vel[1]-a[1]*vel[0])/sp;const nx=a[0]-(a[0]*vel[0]+a[1]*vel[1])/sp*vel[0]/sp,ny=a[1]-(a[0]*vel[0]+a[1]*vel[1])/sp*vel[1]/sp;const nn=Math.hypot(nx,ny);Pp={x:p[0],y:p[1],d:r,v:sp,rho:sp*sp/an,nx:nx/nn,ny:ny/nn,vx:vel[0],vy:vel[1]}}
   rpp=rp;rp=r;const l=trail[trail.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>.04)trail.push([p[0],p[1]]);
   if(Math.abs(p[0])>12||p[1]>12||p[1]<-6){done=true;break}}draw();if(done)return false});
 sl.addEventListener('input',()=>{lp.stop();init();draw()});
 btns(el,'data-a',a=>{if(a==='def')sl.value='1.3333';lp.stop();init();lp.start()});
 init();
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const sc=Math.min((w-30)/20,(h-24)/12);const ox=w/2,oy=h-12-1.5*sc;const X=x=>ox+x*sc,Y=y=>oy-y*sc;
  const b=+sl.value;line(g,X(-10),Y(b),X(-6),Y(b),C.line,1,[4,4]);line(g,X(-8.5),Y(0),X(-8.5),Y(b),C.mute,1);txt(g,'b',X(-8.5)+5,Y(b/2)+4,{font:'italic 600 14px "Literata",serif'});line(g,X(-10),Y(0),X(10),Y(0),C.line,1,[2,5]);
  g.save();g.strokeStyle=C.neg;g.lineWidth=2;g.beginPath();trail.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.restore();
  charge(g,X(0),Y(0),11,1);txt(g,'+Q（固定）',X(0)+14,Y(0)+18,{size:12});
  if(Pp){const cxp=Pp.x+Pp.nx*Pp.rho,cyp=Pp.y+Pp.ny*Pp.rho;circ(g,X(cxp),Y(cyp),Pp.rho*sc,C.u,1.6,[6,4]);dot(g,X(cxp),Y(cyp),3,C.u);line(g,X(Pp.x),Y(Pp.y),X(cxp),Y(cyp),C.u,1,[2,3]);
   line(g,X(0),Y(0),X(Pp.x),Y(Pp.y),C.mute,1.2,[4,3]);dot(g,X(Pp.x),Y(Pp.y),4,C.ink);txt(g,'P',X(Pp.x)-16,Y(Pp.y)-8,{b:1,size:14});txt(g,'ρ',X((Pp.x+cxp)/2)+6,Y((Pp.y+cyp)/2),{col:C.u,font:'italic 600 15px "Literata",serif'})}
  const r=Math.hypot(p[0],p[1]),sp=Math.hypot(vel[0],vel[1]);
  arrow(g,X(p[0]),Y(p[1]),X(p[0])+vel[0]*46,Y(p[1])-vel[1]*46,C.k,2.6);const Fl=Math.min(60,40/(r*r));arrow(g,X(p[0]),Y(p[1]),X(p[0])+p[0]/r*Fl,Y(p[1])-p[1]/r*Fl,C.pos,2.6);
  charge(g,X(p[0]),Y(p[1]),7,1);
  const dth=1+Math.sqrt(1+b*b),vth=b/dth,rth=vth*vth*dth*dth;const L=p[0]*vel[1]-p[1]*vel[0];
  out.innerHTML=`<i>r</i> = ${f2(r)}　速率 ${f2(sp,3)} <i>v</i>　角動量 |<i>L</i>| = ${f2(Math.abs(L),3)}（= <i>mvb</i>，守恆）　力學能 = ${f2(.5*sp*sp+1/r,3)}（守恆）`+(Pp?`<br><span class="ok">P 點：d = ${f2(Pp.d,3)}，v<sub>P</sub> = ${f2(Pp.v,3)} v，ρ = ${f2(Pp.rho,3)}</span>　理論 d = 1+√(1+b²) = ${f2(dth,3)}，v<sub>P</sub> = b/d = ${f2(vth,3)}，ρ = v<sub>P</sub>²d² = ${f2(rth,3)}`:'');
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題5 ---------- */
SIM.ex5=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input');let mode='pp';
 const cfg={pp:{q:[[-1,1],[1,1]],vr:[0,6],er:[-6,6]},pn:{q:[[-1,1],[1,-1]],vr:[-6,6],er:[-3,8]},ball:{q:[],vr:[0,1.25],er:[-1.25,1.25]}};
 const V=x=>mode==='ball'?1/Math.max(Math.abs(x),1):cfg[mode].q.reduce((a,[p,s])=>a+s/Math.abs(x-p),0);
 const E=x=>mode==='ball'?(Math.abs(x)>1?Math.sign(x)/(x*x):0):cfg[mode].q.reduce((a,[p,s])=>a+s*Math.sign(x-p)/((x-p)**2),0);
 sl.addEventListener('input',()=>draw());btns(el,'data-m',m=>{mode=m;draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const x=+sl.value;const xr=[-3,3];const X=z=>40+(z+3)/6*(w-60);const yT=40;
  line(g,X(-3),yT,X(3),yT,C.mute,1);
  if(mode==='ball'){circ(g,X(0),yT,(X(1)-X(0)),C.ink,1.6,null,C.line);txt(g,'導體球 +Q',X(0),yT-((X(1)-X(0))>26?14:-30),{al:'center',size:12,halo:C.line})}
  else cfg[mode].q.forEach(([p,s])=>charge(g,X(p),yT,11,s));
  const near=mode!=='ball'&&cfg[mode].q.some(([p])=>Math.abs(x-p)<.06);
  if(!near){const e=E(x);const L=Math.sign(e)*Math.min(70,22*Math.abs(e));dot(g,X(x),yT,4.5,C.ink);if(Math.abs(L)>2)arrow(g,X(x),yT+18,X(x)+L,yT+18,C.neg,2.4,9);}
  const H=(h-yT-72)/2;const cf=cfg[mode];
  const P1=panel(g,{x:40,y:yT+24,w:w-60,h:H},xr,cf.vr,{yl:'V（kQ/d）',ycol:C.pos});curve(g,P1,V,C.pos,2.4,{n:1200});
  const P2=panel(g,{x:40,y:yT+44+H,w:w-60,h:H},xr,cf.er,{yl:'Eₓ（kQ/d²）',ycol:C.neg,xl:'x（d）'});curve(g,P2,E,C.neg,2.4,{n:1200});
  line(g,P1.X(x),P1.b.y,P1.X(x),P2.b.y+P2.b.h,C.mute,1,[3,3]);
  if(!near){const v=V(x),e=E(x);dot(g,P1.X(x),P1.Y(v),5,C.pos);dot(g,P2.X(x),P2.Y(e),5,C.neg);
   const dx=.45;const x1=x-dx,x2=x+dx;line(g,P1.X(x1),P1.Y(v+e*dx),P1.X(x2),P1.Y(v-e*dx),C.ink,1.4,[5,3]);
   let note='';const vz=Math.abs(v)<.02,ez=Math.abs(e)<.02;
   if(mode==='ball'&&Math.abs(x)<1)note='<span class="ok">導體內 E = 0，V 處處相等 → (D) 對</span>';else if(ez&&!vz)note='<span class="ok">E = 0，但 V ≠ 0 → (A) 錯</span>';else if(vz&&!ez)note='<span class="ok">V = 0，但 E ≠ 0 → (B) 錯、(C) 對</span>';else if(mode==='ball'&&Math.abs(x)<1)note='<span class="ok">導體內 E = 0，V 處處相等 → (D) 對</span>';
   out.innerHTML=`<i>x</i> = ${f2(x)} <i>d</i>　<b><i>V</i> = ${f2(v)}</b> <i>kQ</i>/<i>d</i>　<b><i>E<sub>x</sub></i> = ${f2(e)}</b> <i>kQ</i>/<i>d</i>²　（虛線是 V 曲線在此點的切線，斜率 = −Eₓ）　${note}`}
  else out.innerHTML='此處是點電荷所在位置，電位與電場無意義。';
 }
 return{c,draw};
};

/* ---------- 同心球殼（例題6、類題、例題8類題2） ---------- */
function shellSim(el,cfg){
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input[type=range]');let layers=cfg.layers;let mi=0;
 const V=r=>layers.reduce((a,L)=>a+L.Q/Math.max(r,L.R),0);const E=r=>layers.reduce((a,L)=>a+(r>L.R?L.Q/(r*r):0),0);
 if(sl)sl.addEventListener('input',()=>draw());
 if(cfg.modes)btns(el,'data-m',m=>{mi=+m;layers=cfg.modes[mi];draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const narrow=w<560;const side=narrow?Math.min(w-20,h*.42):Math.min(h-16,w*.38);
  const cx=narrow?w/2:side/2+8,cy=narrow?side/2+6:h/2;const sc=(side/2-12)/cfg.rmax;
  layers.forEach(L=>{const pr=L.R*sc;const col=L.Q>1e-9?C.pos:L.Q<-1e-9?C.neg:C.mute;circ(g,cx,cy,pr,col,Math.abs(L.Q)>1e-9?3:1.4,Math.abs(L.Q)>1e-9?null:[4,4]);
   const n=Math.round(Math.abs(L.Q)*7);for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2+.3;sym(g,cx+(pr+8)*Math.cos(a),cy+(pr+8)*Math.sin(a),Math.sign(L.Q),3.2)}});
  line(g,cx,cy,cx+cfg.rmax*sc,cy,C.mute,1,[4,3]);dot(g,cx,cy,2.5,C.ink);txt(g,'O',cx-14,cy+16,{size:12});
  (cfg.markers||[]).forEach(([r,n])=>{dot(g,cx+r*sc,cy,3.5,C.ink);txt(g,n,cx+r*sc,cy-8,{al:'center',b:1,size:13})});
  const rt=sl?+sl.value:null;if(rt!=null)charge(g,cx+rt*sc,cy,6,1);
  const gb=narrow?{x:44,y:side+22,w:w-64,h:h-side-50}:{x:side+50,y:16,w:w-side-70,h:h-46};
  let lo=0,hi=0;for(let i=0;i<=200;i++){const v=V(.02+i/200*cfg.rmax);lo=Math.min(lo,v);hi=Math.max(hi,v)}const pad=(hi-lo)*.12||.2;
  const P=panel(g,gb,[0,cfg.rmax],[lo-pad,hi+pad],{xl:'r',yl:cfg.vlab||'V(r)',ycol:C.pos,xt:layers.map((L,i)=>[L.R,(cfg.rl||[])[i]||''])});
  layers.forEach(L=>line(g,P.X(L.R),gb.y,P.X(L.R),gb.y+gb.h,C.line,1,[3,4]));
  if(cfg.showE){curve(g,P,r=>E(r)*cfg.eScale,C.neg,1.8,{dash:[6,3],n:800});const rr=(layers[0].R+layers[layers.length-1].R)/2;txt(g,'E(r)（比例）',P.X(rr)-8,P.Y(E(rr)*cfg.eScale)+16,{al:'right',col:C.neg,size:11})}
  curve(g,P,V,C.pos,2.6,{n:800});
  (cfg.markers||[]).forEach(([r,n])=>{dot(g,P.X(r),P.Y(V(r)),4.5,C.ink);txt(g,n,P.X(r)+5,P.Y(V(r))-8,{b:1,size:12})});
  if(rt!=null){line(g,P.X(rt),gb.y,P.X(rt),gb.y+gb.h,C.mute,1,[3,3]);dot(g,P.X(rt),P.Y(V(rt)),5.5,C.pos)}
  out.innerHTML=cfg.read({rt,V,E,mi});
 }
 return{c,draw};
}
SIM.ex6=el=>shellSim(el,{layers:[{R:1,Q:1},{R:2.5,Q:-1}],rmax:4,rl:['a','b'],showE:true,eScale:.5,vlab:'V(r)（kQ/a）',
 read:({rt,V,E})=>`<i>r</i> = ${f2(rt)} <i>a</i>　<i>V</i>(<i>r</i>) = ${f2(V(rt),3)} <i>kQ</i>/<i>a</i>　<i>E</i>(<i>r</i>) ${E(rt)===0?'= 0':'≠ 0（向外）'}　把 +<i>q</i> 從 ∞ 緩慢推到此處：<b><i>W</i> = <i>qV</i>(<i>r</i>) = ${f2(V(rt),3)} <i>kQq</i>/<i>a</i></b>${rt<1?'　<span class="ok">= kQq(1/a − 1/b) = 0.600（a = 1、b = 2.5）</span>':''}`});
SIM.ex6s1=el=>shellSim(el,{layers:[{R:1,Q:1},{R:2,Q:1.5}],rmax:3.2,rl:['r₁','r₂'],markers:[[2.8,'A'],[1.5,'B'],[.5,'C']],vlab:'V(r)（kq₁/r₁）',
 read:({rt,V})=>`<i>r</i> = ${f2(rt)}　<i>V</i> = ${f2(V(rt),3)}　此區：${rt>=2?'兩殼之外，V = k(q₁+q₂)/r':rt>=1?'兩殼之間，V = kq₁/r + kq₂/r₂':'兩殼之內，V = kq₁/r₁ + kq₂/r₂（定值）'}`});
SIM.ex8s2=el=>shellSim(el,{layers:[{R:1,Q:1},{R:2,Q:1.5}],modes:[[{R:1,Q:1},{R:2,Q:1.5}],[{R:1,Q:0},{R:2,Q:2.5}]],rmax:3.2,rl:['r₁','r₂'],markers:[[.5,'A'],[1,'B'],[1.5,'C'],[2,'D'],[2.8,'E']],vlab:'V（kQ₁/r₁）',
 read:({V,mi})=>`${mi?'連接後':'連接前'}：<i>V<sub>A</sub></i> = ${f2(V(.5),3)}　<i>V<sub>B</sub></i> = ${f2(V(1),3)}　<i>V<sub>C</sub></i> = ${f2(V(1.5),3)}　<i>V<sub>D</sub></i> = ${f2(V(2),3)}　<i>V<sub>E</sub></i> = ${f2(V(2.8),3)}　<b><i>V<sub>BD</sub></i> = ${f2(V(1)-V(2),3)}</b>${mi?'　<span class="ok">內殼電量 = 0，B、D 等電位</span>':'　（= kQ₁(1/r₁ − 1/r₂) = 0.5）'}`});

/* ---------- 例題6 類題2：釋放 +q ---------- */
SIM.ex6s2=el=>{
 const c=cvs(el),out=el.querySelector('.out');const Ls=[{R:1,Q:1},{R:3,Q:-1},{R:6,Q:-1}];
 const V=r=>Ls.reduce((a,L)=>a+L.Q/Math.max(r,L.R),0),E=r=>Ls.reduce((a,L)=>a+(r>L.R?L.Q/(r*r):0),0);const R0=7.6;
 let x,v,rmin,done,phase;const reset0=()=>{x=R0;v=-Math.sqrt(-2*V(R0));rmin=R0;done=false;phase=0};reset0();
 const lp=loop(dt=>{let S=dt*2.6;while(S>1e-9){const hh=Math.min(.003,S);S-=hh;v+=E(x)*hh/2;x+=v*hh;v+=E(x)*hh/2;if(x<rmin)rmin=x;if(v>0&&phase===0)phase=1;if(phase===1&&x>R0){done=true;break}}draw();if(done)return false});
 btns(el,'data-a',a=>{lp.stop();reset0();draw();if(a==='go')lp.start()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const narrow=w<560;const side=narrow?Math.min(w-20,h*.46):Math.min(h-16,w*.42);
  const cx=narrow?w/2-side*.1:side/2,cy=narrow?side/2+4:h/2;const sc=(side/2-6)/R0*1.0;const gap=.2;
  g.save();g.fillStyle=C.line;g.strokeStyle=C.ink;g.lineWidth=1.4;g.beginPath();g.arc(cx,cy,6*sc,gap,Math.PI*2-gap,false);g.arc(cx,cy,3*sc,Math.PI*2-gap*1.6,gap*1.6,true);g.closePath();g.fill();g.stroke();g.restore();
  charge(g,cx,cy,Math.max(7,sc),1);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;sym(g,cx+(3*sc+7)*Math.cos(a),cy+(3*sc+7)*Math.sin(a),-1,3);const b=(i+.5)/8*Math.PI*2+.2;if(Math.abs(Math.sin(b))>.25||Math.cos(b)<0)sym(g,cx+(6*sc+8)*Math.cos(b),cy+(6*sc+8)*Math.sin(b),-1,3)}
  txt(g,'內壁 −Q',cx-3*sc*.2,cy-3*sc+20,{al:'center',size:11,col:C.neg,halo:C.bg});txt(g,'外壁 −Q',cx,cy-6*sc-12,{al:'center',size:11,col:C.neg});
  line(g,cx+2*sc,cy-3*sc*.0-8,cx+2*sc,cy+8,C.u,1.4,[3,3]);txt(g,'2r',cx+2*sc,cy+22,{al:'center',col:C.u,size:12,b:1});
  charge(g,cx+x*sc,cy,6,1);if(Math.abs(v)>.01)arrow(g,cx+x*sc,cy-14,cx+x*sc+v*40,cy-14,C.k,2.3,8);
  const gb=narrow?{x:44,y:side+20,w:w-64,h:h-side-46}:{x:side+44,y:16,w:w-side-62,h:h-46};
  const P=panel(g,gb,[0,R0],[-.3,.6],{xl:'x（r）',yl:'U = qV（kQq/r）',ylAt:2.3,ycol:C.u,xt:[[1,'r'],[2,'2r'],[3,'3r'],[6,'6r']]});
  g.save();g.fillStyle=C.pos;g.globalAlpha=.08;g.fillRect(P.X(1),P.Y(.6),P.X(2)-P.X(1),P.Y(0)-P.Y(.6));g.restore();txt(g,'禁區 U > 0',P.X(1.06),P.Y(.3),{size:11,col:C.mute});
  curve(g,P,r=>V(r),C.u,2.6,{from:1,n:800});curve(g,P,()=>0,C.ink,1.6,{dash:[6,4]});
  const U=V(x);line(g,P.X(x),P.Y(U),P.X(x),P.Y(0),C.k,3);dot(g,P.X(x),P.Y(U),5,C.u);dot(g,P.X(2),P.Y(0),4,C.ink);
  out.innerHTML=`<i>x</i> = ${f2(x)} <i>r</i>　速率 ${f2(Math.abs(v),3)}（單位 √(<i>kQq</i>/<i>mr</i>)）　${x>6?'殼外：被淨電荷 −Q 吸引，加速':x>3?'殼體開口內：E = 0，等速':'空腔內：被 +Q 排斥，減速'}${rmin<2.2&&phase===1?`　<span class="ok">最接近球心 ${f2(rmin,3)} r（理論 2r）</span>`:''}`;
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題7：偏向 ---------- */
SIM.ex7=el=>{
 const c=cvs(el),out=el.querySelector('.out');const base={V1:1000,V2:100,d:2,L1:4,L2:9};let S={...base},tag='基準';let ph=0;
 const sls=$$('input[data-k]',el);const sync=()=>sls.forEach(s=>s.value=S[s.dataset.k]);sync();
 sls.forEach(s=>s.addEventListener('input',()=>{S[s.dataset.k]=+s.value;tag='自訂';draw()}));
 btns(el,'data-x',k=>{S={...base};if(k!=='base'){S[k]*=2;tag='×2 '+k.replace(/(\d)/,'<sub>$1</sub>')}else tag='基準';sync();draw()});
 const Yof=s=>s.V2*s.L1/(2*s.d*s.V1)*(s.L1/2+s.L2);const Y0=Yof(base);
 const lp=loop(dt=>{ph=(ph+dt*.45)%1;draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const tot=32.5;const sx=(w-40)/tot,sy=(h-56)/6.8;
  const x0=20,cy=h/2-4;const X=z=>x0+z*sx,Y=y=>cy-y*sy;const xp=4.5,xs=xp+S.L1+S.L2;
  line(g,X(0),Y(-1.6),X(0),Y(1.6),C.ink,3);line(g,X(3),Y(-1.6),X(3),Y(-.15),C.ink,3);line(g,X(3),Y(.15),X(3),Y(1.6),C.ink,3);txt(g,'V₁ 加速',X(1.5),Y(-1.6)+18,{al:'center',size:12});
  line(g,X(xp),Y(S.d/2),X(xp+S.L1),Y(S.d/2),C.ink,3);line(g,X(xp),Y(-S.d/2),X(xp+S.L1),Y(-S.d/2),C.ink,3);
  txt(g,'−',X(xp)-12,Y(S.d/2)+5,{b:1,size:16,col:C.neg});txt(g,'+',X(xp)-12,Y(-S.d/2)+5,{b:1,size:16,col:C.pos});
  line(g,X(xs),Y(-3.3),X(xs),Y(3.3),C.ink,4);line(g,X(0),Y(0),X(xs),Y(0),C.line,1,[4,4]);dot(g,X(xs),Y(0),3.5,C.ink);txt(g,'O',X(xs)+6,Y(0)+4,{size:12});
  const y1=S.V2*S.L1*S.L1/(4*S.d*S.V1),tn=S.V2*S.L1/(2*S.d*S.V1);const hit=y1>S.d/2;const Y1=Yof(S);
  const path=[];for(let i=0;i<=40;i++){const xi=3+(xp-3)*i/40;path.push([xi,0])}
  let xend=xp+S.L1;if(hit){xend=xp+S.L1*Math.sqrt((S.d/2)/y1)}
  for(let i=0;i<=80;i++){const xi=xp+(xend-xp)*i/80;const u=(xi-xp)/S.L1;path.push([xi,-y1*u*u])}
  if(!hit)for(let i=1;i<=40;i++){const xi=xp+S.L1+S.L2*i/40;path.push([xi,-y1-tn*(xi-xp-S.L1)])}
  g.save();g.strokeStyle=C.neg;g.lineWidth=2.4;g.beginPath();path.forEach(([a,b],i)=>i?g.lineTo(X(a),Y(b)):g.moveTo(X(a),Y(b)));g.stroke();g.restore();
  if(!hit){line(g,X(xp+S.L1/2),Y(0),X(xp+S.L1),Y(-y1),C.mute,1.2,[3,3]);dot(g,X(xp+S.L1/2),Y(0),3,C.mute);dot(g,X(xs),Y(-Y1),4,C.ink);txt(g,'P',X(xs)+6,Y(-Y1)+4,{b:1});
   if(Y1*sy>14){dbl(g,X(xs)-12,Y(0),X(xs)-12,Y(-Y1),C.k);txt(g,'Y',X(xs)-26,Y(-Y1/2)+4,{b:1,col:C.k})}}
  const i=Math.floor(ph*(path.length-1));const[ex,ey]=path[i];charge(g,X(ex),Y(ey),5.5,-1);if(ex>xp&&ex<xend)arrow(g,X(ex),Y(ey)+6,X(ex),Y(ey)+26,C.pos,2.2,7);
  txt(g,'示意圖：垂直方向已放大',w-10,h-8,{al:'right',col:C.mute,size:11});if(!hit&&Y1>3.3)txt(g,'偏移超出圖框',X(xs)-8,Y(-3.1),{al:'right',col:C.pos,size:12});
  out.innerHTML=`<b>${tag}</b>：<i>V</i>₁ = ${S.V1} V，<i>V</i>₂ = ${S.V2} V，<i>d</i> = ${f2(S.d,2)} cm，<i>L</i>₁ = ${f2(S.L1,1)} cm，<i>L</i>₂ = ${f2(S.L2,1)} cm<br>`+(hit?'<span class="no">電子撞上正極板，打不到光屏</span>':`<i>y</i>₁ = ${f2(y1,3)} cm　tan θ = ${f2(tn,3)}　<b><i>Y</i> = ${f2(Y1,3)} cm</b>　<b><i>Y</i>/<i>Y</i>₀ = ${f2(Y1/Y0,3)}</b>${Math.abs(Y1/Y0-2)<.002?'　<span class="ok">恰為兩倍</span>':''}`);
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題7 類題 ---------- */
SIM.ex7s=el=>{
 const c=cvs(el),out=el.querySelector('.out');let mode='K',ph=0;const R={K:[1,2],v:[1,.5],V:[1,1]};
 btns(el,'data-m',m=>{mode=m;draw()});const lp=loop(dt=>{ph=(ph+dt*.5)%1;draw()});
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const x0=50,x1=w-60,cy=h*.32,gap=h*.5;
  line(g,x0,cy-gap*.18,x1,cy-gap*.18,C.ink,3);line(g,x0,cy+gap*.82,x1,cy+gap*.82,C.ink,3);txt(g,'+',x0-16,cy-gap*.18+5,{b:1,size:16,col:C.pos});txt(g,'−',x0-16,cy+gap*.82+5,{b:1,size:16,col:C.neg});
  line(g,10,cy,x1+40,cy,C.line,1,[4,4]);const base=gap*.32;const [a,b]=R[mode];
  [[a,C.pos,'p'],[b,C.u,'α']].forEach(([k,col,n],j)=>{const yE=base*k;g.save();g.strokeStyle=col;g.lineWidth=2.6;g.beginPath();g.moveTo(10,cy);g.lineTo(x0,cy);for(let i=0;i<=60;i++){const u=i/60;g.lineTo(x0+(x1-x0)*u,cy+yE*u*u)}g.stroke();g.restore();
   dbl(g,x1+14+j*20,cy,x1+14+j*20,cy+yE,col);txt(g,'d'+(n==='p'?'ₚ':'α'),x1+18+j*20,cy+yE+18,{col,b:1,size:13});
   const u=ph;charge(g,x0+(x1-x0)*u,cy+yE*u*u,5,1)});
  const lab={K:'同動能：y ∝ q',v:'同速率：y ∝ q/m',V:'同電位差加速：y 與 q、m 無關'}[mode];
  const rr={K:'1/2（答 B）',v:'2',V:'1'}[mode];
  out.innerHTML=`${lab}　→　<b><i>d<sub>p</sub></i> / <i>d</i><sub>α</sub> = ${rr}</b>（質子 <i>q</i> = <i>e</i>、<i>m</i>；α 粒子 <i>q</i> = 2<i>e</i>、<i>m</i> ≈ 4<i>m</i>）`;
 }
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
};

/* ---------- 例題8 ---------- */
SIM.ex8=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input'),vv=el.querySelector('.vv');
 let Qs,QL,con=false,ph=0;const reset=()=>{Qs=-1;QL=+sl.value;con=false;vv.textContent=QL+' q';draw()};
 const lp=loop(dt=>{if(con){for(let i=0;i<10;i++){const dq=1.6*(QL/2-Qs)*dt/10;Qs+=dq;QL-=dq}}ph=(ph+dt*Math.min(1.5,Math.abs(QL/2-Qs)*.8))%1;draw();if(con&&Math.abs(QL/2-Qs)<1e-4)return false});
 sl.addEventListener('input',()=>{lp.stop();reset()});btns(el,'data-a',a=>{if(a==='reset'){lp.stop();return reset()}if(con){lp.stop();reset()}con=true;lp.start()});
 reset();
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const r1=Math.min(32,w*.06),r2=2*r1;const cy=h*.42;const x1=w*.14,x2=Math.min(w*.7,w-70-r2);
  if(con){g.save();g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.moveTo(x1+r1,cy);g.bezierCurveTo(x1+r1+80,cy-70,x2-r2-80,cy+70,x2-r2,cy);g.stroke();g.restore();
   const dV=QL/2-Qs;if(Math.abs(dV)>.01){for(let i=0;i<5;i++){let u=(ph+i/5)%1;if(dV>0)u=u;const t=u,bx=(1-t)**3*(x1+r1)+3*(1-t)**2*t*(x1+r1+80)+3*(1-t)*t*t*(x2-r2-80)+t**3*(x2-r2),by=(1-t)**3*cy+3*(1-t)**2*t*(cy-70)+3*(1-t)*t*t*(cy+70)+t**3*cy;dot(g,bx,by,3.2,C.neg)}txt(g,'電子 →',(x1+x2)/2,cy-46,{al:'center',size:12,col:C.neg})}}
  else txt(g,'（尚未連接）',(x1+x2)/2,cy+4,{al:'center',col:C.mute,size:12});
  [[x1,r1,Qs,'小球 r'],[x2,r2,QL,'大球 2r']].forEach(([x,r,Q,n])=>{circ(g,x,cy,r,C.ink,1.6,null,C.line);const m=Math.round(Math.abs(Q)*3);for(let i=0;i<m;i++){const a=(i+.5)/m*Math.PI*2;sym(g,x+(r-7)*Math.cos(a),cy+(r-7)*Math.sin(a),Math.sign(Q),3.4)}txt(g,n,x,cy+r+18,{al:'center',size:12})});
  const mx=Math.min(w*.86,w-56);const P=panel(g,{x:mx,y:20,w:30,h:h-60},[0,1],[-1.5,5.5],{});txt(g,'電位',mx,14,{size:12,col:C.mute});
  const Vs=Qs/1,VL=QL/2;line(g,P.X(0),P.Y(Vs),P.X(1),P.Y(Vs),C.neg,3);line(g,P.X(0),P.Y(VL),P.X(1),P.Y(VL),C.pos,3);txt(g,'小',P.X(1)+4,P.Y(Vs)+4,{size:11,col:C.neg});txt(g,'大',P.X(1)+4,P.Y(VL)+(Math.abs(VL-Vs)<.4?-8:4),{size:11,col:C.pos});
  const Qf=(+sl.value-1)/3;
  out.innerHTML=`小球 <i>Q</i>₁ = ${f2(Qs)} <i>q</i>，<i>V</i>₁ = ${f2(Vs)}　大球 <i>Q</i>₂ = ${f2(QL)} <i>q</i>，<i>V</i>₂ = ${f2(VL)}（電位單位 <i>kq</i>/<i>r</i>）　總電量 ${f2(Qs+QL)} <i>q</i>`+(con&&Math.abs(VL-Vs)<.005?`<br><span class="ok">穩定：小球 = ${f2(Qf)} q = (Q − q)/3，大球 = ${f2(2*Qf)} q，兩球電位相等</span>`:'');
 }
 return{c,draw,stop:lp.stop};
};

/* ---------- 例題8 類題1：槓桿 ---------- */
SIM.lever=el=>{
 const c=cvs(el),out=el.querySelector('.out'),sl=el.querySelector('input');sl.addEventListener('input',()=>draw());
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);const k=+sl.value;const Vp=(1+5*k)/(1+k);const X=v=>50+(v-1)/4*(w-100);const yb=h*.6;
  line(g,X(1),yb,X(5),yb,C.ink,3);const ticks=()=>{for(let v=1;v<=5;v++){line(g,X(v),yb+6,X(v),yb+12,C.mute,1);txt(g,v===1?'V':v+'V',X(v),yb+28,{al:'center',col:C.ink,size:12})}};
  const r1=16,r2=Math.min(60,16*k);circ(g,X(1),yb-r1-3,r1,C.ink,1.5,null,C.line);circ(g,X(5),yb-r2-3,r2,C.ink,1.5,null,C.line);txt(g,'R₁',X(1),yb-r1-3+4,{al:'center',size:12,halo:C.line});txt(g,'R₂',X(5),yb-r2-3+4,{al:'center',size:12,halo:C.line});
  g.save();g.fillStyle=Math.abs(Vp-4)<.02?C.ok:C.k;g.beginPath();g.moveTo(X(Vp),yb+2);g.lineTo(X(Vp)-12,yb+26);g.lineTo(X(Vp)+12,yb+26);g.closePath();g.fill();g.restore();
  ticks();txt(g,"V′ = "+f2(Vp)+' V',X(Vp),yb+50,{al:'center',b:1,size:14});
  out.innerHTML=`<i>R</i>₂/<i>R</i>₁ = ${f2(k)}　<i>V</i>′ = (<i>R</i>₁·<i>V</i> + <i>R</i>₂·5<i>V</i>)/(<i>R</i>₁ + <i>R</i>₂) = <b>${f2(Vp)} <i>V</i></b>${Math.abs(Vp-4)<.02?'　<span class="ok">恰為 4V：R₁ : R₂ = 1 : 3</span>':''}`;
 }
 return{c,draw};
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
const hero=$('#heroFig');if(hero){try{const s=SIM.hero(hero);live.add(s);const ro=new ResizeObserver(()=>{if(!vis(s))return;s.c.fit();s.rebuild();s.draw()});ro.observe(hero)}catch(e){console.error(e)}}
}
