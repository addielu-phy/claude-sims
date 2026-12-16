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

/* ================= 直線等加速度運動模擬引擎（Claude 製作） ================= */
const COL=k=>C[k]||k;
const niceStep=r=>{const e=10**Math.floor(Math.log10(r/5));const m=r/5/e;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*e};
const ff=(x,d=2)=>{if(!isFinite(x))return'—';let s=x.toFixed(d);if(d>0)s=s.replace(/\.?0+$/,'');if(s==='-0')s='0';return s.replace('-','−')};
/* 物體：分段等加速度。ph:[[a, 持續時間, 該段開始時設定的速度(可省)]] */
function mkBody(b,Tm){
 const ph=(b.ph||[[b.a||0,1e9]]);let t=0,x=b.x0||0,v=b.v0||0;const seg=[];
 for(const q of ph){const a=q[0],d=q[1]??1e9;if(q[2]!=null)v=q[2];seg.push({t0:t,x0:x,v0:v,a});if(d>=1e8)break;x+=v*d+0.5*a*d*d;v+=a*d;t+=d}
 if(seg[seg.length-1].t0<t)seg.push({t0:t,x0:x,v0:v,a:0});
 const raw=tt=>{let s=seg[0];for(const q of seg){if(tt>=q.t0-1e-12)s=q;else break}const u=tt-s.t0;return{x:s.x0+s.v0*u+0.5*s.a*u*u,v:s.v0+s.a*u,a:s.a}};
 let tl=Infinity;const fl=b.floor||0;
 if(b.land){const N=6000;let lo=0;for(let i=1;i<=N;i++){const tt=Tm*1.6*i/N;if(raw(tt).x<fl-1e-9){let a=lo,c=tt;for(let k=0;k<60;k++){const m=(a+c)/2;if(raw(m).x<fl)c=m;else a=m}tl=c;break}lo=tt}}
 const vl=isFinite(tl)?raw(tl).v:NaN;
 return Object.assign({},b,{tl,vl,raw,at:tt=>tt>=tl?{x:fl,v:0,a:0,landed:true}:raw(Math.max(0,tt))});
}
function ctlHTML(cfg,mode){
 return `<button class="sm" data-a="play">▶ 播放</button><button class="sm" data-a="reset">重設</button>`+
 `<label><span><i>t</i></span><input type="range" min="0" max="1" step="0.001" value="0" data-t aria-label="時間"></label>`+
 (cfg.nog?'':`<button class="sm${mode==='x'?' on':''}" data-m="x">${cfg.xg||'x–t 圖'}</button><button class="sm${mode==='v'?' on':''}" data-m="v">${cfg.vg||'v–t 圖'}</button>`)+
 `<span data-jw style="display:contents"></span>`+
 (cfg.sl||[]).map(s=>`<label><span>${s.l}</span><input type="range" min="${s.min}" max="${s.max}" step="${s.st}" value="${s.v}" data-k="${s.k}"><b data-kv="${s.k}"></b></label>`).join('');
}
function simShell(el,cfg,api){
 const c=cvs(el),out=el.querySelector('.out'),ctl=el.querySelector('.ctl');
 const p={};(cfg.sl||[]).forEach(s=>p[s.k]=s.v);
 let mode=cfg.gm||'x';ctl.innerHTML=ctlHTML(cfg,mode);
 const st={t:0,mode,p,M:null};
 const ts=$('input[data-t]',ctl),jw=$('[data-jw]',ctl);
 let leg=el.querySelector('.leg');if(!leg){leg=document.createElement('div');leg.className='leg';out.before(leg)}
 function rebuildM(){st.M=api.make(p);ts.max=st.M.T;ts.step=st.M.T/1000;if(st.t>st.M.T)st.t=st.M.T;ts.value=st.t;
  jw.innerHTML=(st.M.ev||[]).map((e,i)=>`<button class="sm" data-j="${i}">${e[1]}</button>`).join('');
  $$('[data-j]',jw).forEach(b=>b.addEventListener('click',()=>{lp.stop();st.t=Math.min(st.M.T,st.M.ev[+b.dataset.j][0]);ts.value=st.t;draw()}));
  leg.innerHTML=(st.M.leg||[]).map(l=>`<span style="color:${COL(l[0])}">${l[1]}</span>`).join('');
  (cfg.sl||[]).forEach(s=>{const b=$(`[data-kv="${s.k}"]`,ctl);if(b)b.textContent=(s.f?s.f(p[s.k]):ff(p[s.k],3))+(s.u||'')})}
 const lp=loop(dt=>{const M=st.M;st.t=Math.min(M.T,st.t+dt*(M.rate||M.T/6));ts.value=st.t;draw();if(st.t>=M.T){setPlay(false);return false}});
 const pb=$('[data-a=play]',ctl);const setPlay=on=>{pb.textContent=on?'❚❚ 暫停':'▶ 播放'};
 $('[data-a=play]',ctl).addEventListener('click',()=>{if(lp.on){lp.stop();setPlay(false)}else{if(st.t>=st.M.T-1e-9)st.t=0;lp.start();setPlay(true)}});
 $('[data-a=reset]',ctl).addEventListener('click',()=>{lp.stop();setPlay(false);st.t=0;ts.value=0;draw()});
 ts.addEventListener('input',()=>{lp.stop();setPlay(false);st.t=+ts.value;draw()});
 $$('[data-m]',ctl).forEach(b=>b.addEventListener('click',()=>{st.mode=b.dataset.m;$$('[data-m]',ctl).forEach(x=>x.classList.toggle('on',x===b));draw()}));
 $$('input[data-k]',ctl).forEach(i=>i.addEventListener('input',()=>{p[i.dataset.k]=+i.value;rebuildM();draw()}));
 function draw(){const{g,w,h}=c;if(w<40||h<40)return;g.clearRect(0,0,w,h);api.draw(c,st);out.innerHTML=api.out(st)}
 rebuildM();
 return{c,draw,stop:()=>{lp.stop();setPlay(false)},st,lp};
}
/* 時間軸圖 */
function tGraph(g,b,T,fs,o){
 // fs:[{f,col,to,lw,dash}]
 let lo=Infinity,hi=-Infinity;for(const s of fs){const end=Math.min(T,s.to??T);for(let i=0;i<=300;i++){const y=s.f(end*i/300);if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y)}}}
 if(o.yr){lo=o.yr[0];hi=o.yr[1]}else{lo=Math.min(lo,0);hi=Math.max(hi,0);if(hi-lo<1e-9)hi=lo+1;const pd=(hi-lo)*0.1;if(lo<0)lo-=pd;hi+=pd}
 const xs=niceStep(T*(b.w<240?2.2:1)),ys=niceStep((hi-lo)*(b.h<170?2:1));const xt=[];for(let v=xs;v<=T*1.0001;v+=xs){if(v/T*b.w<b.w-44)xt.push([v,ff(v,3)])}
 const P=panel(g,b,[0,T],[lo,hi],{xl:o.xl||'t（s）',yl:o.yl,xt});
 for(let v=Math.ceil(lo/ys)*ys;v<=hi;v+=ys){if(Math.abs(v)<ys*1e-6)continue;line(g,b.x,P.Y(v),b.x+b.w,P.Y(v),C.grid,1);txt(g,ff(v,3),b.x-5,P.Y(v)+4,{al:'right',col:C.mute,size:11})}
 txt(g,'0',b.x-5,P.Y(0)+4,{al:'right',col:C.mute,size:11});
 if(o.area){const s=o.area;const t1=Math.min(o.t,s.to??T);if(t1>0){g.save();g.fillStyle=COL(s.col);g.globalAlpha=.2;g.beginPath();g.moveTo(P.X(0),P.Y(0));for(let i=0;i<=200;i++){const tt=t1*i/200;g.lineTo(P.X(tt),P.Y(s.f(tt)))}g.lineTo(P.X(t1),P.Y(0));g.closePath();g.fill();g.restore()}}
 (o.marks||[]).forEach(m=>{if(m[0]<=T){line(g,P.X(m[0]),b.y,P.X(m[0]),b.y+b.h,C.mute,1,[3,4]);if(m[1])txt(g,m[1],P.X(m[0])+3,b.y+24,{col:C.mute,size:11})}});
 (o.hl||[]).forEach(m=>{line(g,b.x,P.Y(m[0]),b.x+b.w,P.Y(m[0]),COL(m[2]||'mute'),1,[3,4]);if(m[1])txt(g,m[1],b.x+b.w-4,P.Y(m[0])-4,{al:'right',col:COL(m[2]||'mute'),size:11})});
 for(const s of fs)curve(g,P,s.f,COL(s.col),s.lw||2.4,{from:s.from??0,to:Math.min(T,s.to??T),dash:s.dash});
 line(g,P.X(o.t),b.y,P.X(o.t),b.y+b.h,C.ink,1.2,[5,4]);
 for(const s of fs){if(o.t<=(s.to??T)+1e-9&&o.t>=(s.from??0)){const y=s.f(o.t);if(isFinite(y))dot(g,P.X(o.t),P.Y(y),4.5,COL(s.col))}}
 return P;
}
/* ---------- 一維運動：水平軌道或鉛直方向 ---------- */
function kin(el,cfg){
 return simShell(el,cfg,{
  make(p){const M=cfg.make(p);if(cfg.nog)M.nog=true;M.B=M.bodies.map(b=>mkBody(b,M.T));M.leg=M.leg||M.B.filter(b=>b.nm).map(b=>[b.col,b.nm]);return M},
  draw(c,st){const{g,w,h}=c,M=st.M,t=st.t,B=M.B,vert=M.dir==='v';
   const S=B.map(b=>b.at(t));
   // 世界範圍
   let lo=Infinity,hi=-Infinity;for(const b of B)for(let i=0;i<=200;i++){const s=b.at(M.T*i/200);lo=Math.min(lo,s.x-(b.len||0));hi=Math.max(hi,s.x)}
   (M.pts||[]).forEach(q=>{lo=Math.min(lo,q.x);hi=Math.max(hi,q.x)});
   if(M.wr){lo=M.wr[0];hi=M.wr[1]}else{const pd=(hi-lo||1)*0.06;lo-=pd;hi+=pd}
   let tb,gb;const narrow=w<560;
   if(vert){const tw=Math.max(118,Math.min(230,w*(narrow?0.36:0.3)));tb={x:8,y:12,w:tw,h:h-24};gb=M.nog?null:{x:tw+56,y:16,w:w-tw-74,h:h-48}}
   else{const th=M.th||Math.max(96,B.length*30+60);tb={x:14,y:10,w:w-28,h:th};gb=M.nog?null:{x:52,y:th+26,w:w-72,h:h-th-56}}
   if(M.nog){if(vert)tb.w=w-16;else tb.h=h-20}
   // 軌道
   if(!vert){
    const X=x=>tb.x+12+(x-lo)/(hi-lo)*(tb.w-24),ry=tb.y+tb.h-22;
    line(g,tb.x,ry,tb.x+tb.w,ry,C.mute,1.2);const sp=niceStep(hi-lo);
    for(let v=Math.ceil(lo/sp)*sp;v<=hi;v+=sp){line(g,X(v),ry,X(v),ry+5,C.mute,1);txt(g,ff(v,3),X(v),ry+17,{al:'center',col:C.mute,size:11})}
    txt(g,M.ul||'m',tb.x+tb.w,ry-5,{al:'right',col:C.mute,size:11});
    (M.pts||[]).forEach(q=>{line(g,X(q.x),tb.y+4,X(q.x),ry,C.mute,1,[3,3]);txt(g,q.l,X(q.x)+(q.al==='right'?-4:4),tb.y+14,{col:C.ink,b:1,size:12,al:q.al||'left'})});
    if(M.strobe){const s=M.strobe,b=B[0],yy=ry-14;const n=Math.floor(t/s.dt+1e-9);
     for(let k=0;k<=n&&k<=(s.n??1e9);k++){const x=b.at(k*s.dt).x;const hi2=(s.hi||[]).some(r=>k>=r[0]&&k<=r[1]);dot(g,X(x),yy,hi2?4:3,hi2?COL(b.col):C.ink);if(s.lab&&s.lab[k]!=null)txt(g,s.lab[k],X(x),yy-9,{al:'center',size:11,col:C.mute})}}
    B.forEach((b,i)=>{const s=S[i],ly=tb.y+26+(b.lane??i)*30;const col=COL(b.col);
     if(b.len){const x1=X(s.x),x0=X(s.x-b.len);g.save();g.fillStyle=col;g.globalAlpha=.85;g.beginPath();g.roundRect(x0,ly-7,Math.max(3,x1-x0),14,4);g.fill();g.restore();txt(g,b.nm||'',x0+3,ly-11,{col,b:1,size:12})}
     else if(!M.strobe||i>0){dot(g,X(s.x),ly,7,col);if(b.nm)txt(g,b.nm,X(s.x),ly-11,{al:'center',col,b:1,size:12})}
     else{dot(g,X(s.x),ry-14,6,col)}
     if(M.varr!==false&&Math.abs(s.v)>1e-6&&!M.strobe){const vm=M.vmax||Math.max(...B.map(bb=>{let m=0;for(let k=0;k<=100;k++)m=Math.max(m,Math.abs(bb.at(M.T*k/100).v));return m}));const L=Math.max(8,Math.abs(s.v)/vm*46)*Math.sign(s.v);const x0=b.len?X(s.x):X(s.x)+Math.sign(s.v)*9;const xe=Math.max(tb.x+2,Math.min(tb.x+tb.w-2,x0+L));if(Math.abs(xe-x0)>6)arrow(g,x0,ly,xe,ly,col,2,7)}
    });
   }else{
    const flip=!!M.flip;const Y=x=>flip?tb.y+10+(x-lo)/(hi-lo)*(tb.h-20):tb.y+tb.h-10-(x-lo)/(hi-lo)*(tb.h-20);
    const ax=tb.x+30;line(g,ax,tb.y,ax,tb.y+tb.h,C.mute,1);const sp=niceStep(hi-lo);
    for(let v=Math.ceil(lo/sp)*sp;v<=hi;v+=sp){line(g,ax-4,Y(v),ax,Y(v),C.mute,1);txt(g,ff(v,3),ax-6,Y(v)+4,{al:'right',col:C.mute,size:11})}
    txt(g,M.ul||'m',ax+4,flip?tb.y+tb.h-2:tb.y+10,{col:C.mute,size:11});
    if(B.some(b=>b.land)&&!flip){g.save();g.fillStyle=C.line;g.fillRect(ax,Y(0),tb.w-30,5);g.restore();line(g,ax,Y(0),tb.x+tb.w,Y(0),C.ink,1.6)}
    (M.pts||[]).forEach(q=>{line(g,ax,Y(q.x),tb.x+tb.w,Y(q.x),COL(q.col||'mute'),1,[3,3]);txt(g,q.l,tb.x+tb.w-2,Y(q.x)-4,{al:'right',col:COL(q.col||'ink'),b:1,size:11})});
    if(M.bld){const bl=M.bld;g.save();g.fillStyle=C.paper;g.strokeStyle=C.mute;g.fillRect(ax+2,Y(bl),26,Y(0)-Y(bl));g.strokeRect(ax+2,Y(bl),26,Y(0)-Y(bl));g.restore()}
    const nb=B.length,cx=i=>ax+(M.bld?34:8)+((tb.w-(M.bld?34:8)-30-8)*((B[i].lane??i)+0.5)/(M.lanes||nb));
    if(M.strobe){const s=M.strobe,b=B[0];const n=Math.floor(t/s.dt+1e-9);for(let k=0;k<=n&&k<=(s.n??1e9);k++){const y=Y(b.at(k*s.dt).x);dot(g,cx(0),y,3.2,C.mute);if(s.lab&&s.lab[k]!=null)txt(g,s.lab[k],cx(0)+(k%2?-12:12),y+4,{size:12,b:1,al:k%2?'right':'left'})}}
    B.forEach((b,i)=>{const s=S[i],col=COL(b.col),x=cx(i),y=Y(s.x);
     if(b.len){g.save();g.fillStyle=col;g.globalAlpha=.3;g.fillRect(x-14,y-(flip?0:0),28,4);g.restore()}
     if(b.box){g.save();g.fillStyle=col;g.globalAlpha=.25;g.beginPath();g.ellipse(x,y-16,15,18,0,0,Math.PI*2);g.fill();g.restore();line(g,x,y-1,x,y-6,col,1)}
     dot(g,x,y,b.r||7,col);if(b.nm)txt(g,b.nm,x+10,y-8,{col,b:1,size:12});
     if(M.varr!==false&&Math.abs(s.v)>1e-6){const vm=M.vmax||Math.max(...B.map(bb=>{let m=0;for(let k=0;k<=100;k++)m=Math.max(m,Math.abs(bb.at(M.T*k/100).v));return m}));const L=Math.max(8,Math.abs(s.v)/vm*40)*(flip?1:-1)*Math.sign(s.v);arrow(g,x-12,y,x-12,y+L,col,2,7)}
    });
   }
   if(gb){const fs=B.map(b=>({f:tt=>b.at(tt)[st.mode],col:b.col,to:isFinite(b.tl)?b.tl:M.T,from:b.gfrom||0}));
    const yl=st.mode==='x'?(M.xl||'x')+'（'+(M.ul||'m')+'）':'v（'+(M.vu||'m/s')+'）';
    tGraph(g,gb,M.T,fs,{t,yl,xl:'t（'+(M.tu||'s')+'）',area:M.area&&st.mode==='v'?{f:tt=>B[0].at(tt).v,col:B[0].col,to:B[0].tl}:null,marks:M.marks,hl:st.mode==='x'?M.hlx:M.hlv,yr:st.mode==='x'?M.yrx:M.yrv});}
   if(M.extra)M.extra(g,{w,h,t,S,tb,gb});
  },
  out(st){const M=st.M,t=st.t,S=M.B.map(b=>b.at(t));const head=`<i>t</i> = <b>${ff(t,3)} ${M.tu||'s'}</b>　`;
   if(M.out)return head+M.out(t,S,st.p,M);
   return head+M.B.map((b,i)=>`<span style="color:${COL(b.col)}">${b.nm||''}</span>：<i>${M.xs||'x'}</i> = ${ff(S[i].x,2)} ${M.ul||'m'}，<i>v</i> = ${ff(S[i].v,2)} ${M.vu||'m/s'}`).join('　')}
 });
}
/* ---------- 光滑斜面 ---------- */
function incl(el,cfg){
 const cfg2=Object.assign({xg:'s–t 圖',vg:'v–t 圖'},cfg);
 return simShell(el,cfg2,{
  make(p){const M=cfg.make(p);const g0=M.g||10;
   M.K=M.tracks.map(k=>{const dx=k.B[0]-k.A[0],dy=k.B[1]-k.A[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L],a=-g0*u[1];const s0=k.s0??0,v0=k.v0??0;
    const raw=t=>({x:s0+v0*t+0.5*a*t*t,v:v0+a*t});let tl=Infinity;
    for(let i=1;i<=4000;i++){const tt=M.T*1.5*i/4000;const s=raw(tt).x;if(s<-1e-9||s>L+1e-9){let lo2=tt-M.T*1.5/4000,hi2=tt;for(let j=0;j<60;j++){const m=(lo2+hi2)/2;const sm=raw(m).x;if(sm<0||sm>L)hi2=m;else lo2=m}tl=hi2;break}}
    const end=isFinite(tl)?raw(tl):null;
    return Object.assign({},k,{L,u,a,tl,raw,vend:end?end.v:NaN,at:t=>t>=tl?{x:Math.min(L,Math.max(0,end.x)),v:0,stop:true}:raw(Math.max(0,t))})});
   M.leg=M.leg||M.K.map(k=>[k.col,k.nm]);return M},
  draw(c,st){const{g,w,h}=c,M=st.M,t=st.t;const narrow=w<620;
   const wb=narrow?{x:10,y:8,w:w-20,h:Math.min(160,h*0.42)}:{x:10,y:10,w:w*0.46,h:h-20};
   const gb=narrow?{x:52,y:wb.y+wb.h+18,w:w-72,h:h-wb.h-58}:{x:w*0.46+62,y:16,w:w*0.54-82,h:h-48};
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;const add=q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])};
   M.K.forEach(k=>{add(k.A);add(k.B)});(M.box||[]).forEach(add);
   const sc=Math.min((wb.w-40)/(x1-x0||1),(wb.h-40)/(y1-y0||1));const ox=wb.x+(wb.w-(x1-x0)*sc)/2,oy=wb.y+wb.h-20-((wb.h-40)-(y1-y0)*sc)/2;
   const W=q=>[ox+(q[0]-x0)*sc,oy-(q[1]-y0)*sc];
   if(M.ground!==false){const a=W([x0,y0]),b=W([x1,y0]);g.save();g.fillStyle=C.line;g.fillRect(a[0]-10,a[1],b[0]-a[0]+20,5);g.restore();line(g,a[0]-10,a[1],b[0]+10,a[1],C.ink,1.6)}
   if(M.extra0)M.extra0(g,W,sc);
   M.K.forEach(k=>{const a=W(k.A),b=W(k.B);line(g,a[0],a[1],b[0],b[1],COL(k.lc||'ink'),2.6)});
   if(M.extra)M.extra(g,W,sc,t);
   M.K.forEach(k=>{const s=k.at(t);let n=[-k.u[1],k.u[0]];if(n[1]<0)n=[-n[0],-n[1]];const q=[k.A[0]+k.u[0]*s.x,k.A[1]+k.u[1]*s.x];const P=W(q);const r=7;
    dot(g,P[0]+n[0]*r,P[1]-n[1]*r,r,COL(k.col));if(k.lab)txt(g,k.lab,P[0]+n[0]*(r+14),P[1]-n[1]*(r+14)+4,{al:'center',col:COL(k.col),b:1,size:12})});
   const fs=M.K.map(k=>({f:tt=>k.at(tt)[st.mode],col:k.col,to:isFinite(k.tl)?k.tl:M.T}));
   tGraph(g,gb,M.T,fs,{t,yl:st.mode==='x'?'沿斜面位置 s（m）':'沿斜面速度 v（m/s）',marks:M.marks});
  },
  out(st){const M=st.M,t=st.t;return`<i>t</i> = <b>${ff(t,3)} s</b>　`+(M.out?M.out(t,M.K.map(k=>k.at(t)),st.p,M):M.K.map(k=>{const s=k.at(t);return`<span style="color:${COL(k.col)}">${k.nm}</span>：<i>s</i> = ${ff(s.x,2)} m，<i>v</i> = ${ff(s.v,2)} m/s`}).join('　'))}
 });
}

/* ================= 各題模擬設定（Claude 製作） ================= */
const sq=Math.sqrt;
const okIf=(c,s)=>c?`<br><span class="ok">${s}</span>`:'';
const at=(t,te)=>t>=te-1e-6;
const Vt=o=>Object.assign({dir:'v',xs:'y',xl:'高度 y',ul:'m'},o);
const gap=s=>`<span class="note">${s}</span>`;

/* ---------- 頁首：v–t 圖面積 = 位移 ---------- */
SIM.hero=el=>{const s=kin(el,{gm:'v',sl:[{k:'v0',l:'初速 <i>v</i><sub>0</sub>',min:-10,max:20,st:1,v:4,u:' m/s'},{k:'a',l:'加速度 <i>a</i>',min:-4,max:4,st:0.5,v:2,u:' m/s²'}],
 make:p=>({T:6,th:92,area:true,bodies:[{nm:'物體',col:'k',x0:0,v0:p.v0,a:p.a}],
  out:(t,S,p)=>`<i>x</i> = <b>${ff(S[0].x,2)} m</b>，<i>v</i> = <b>${ff(S[0].v,2)} m/s</b><br>公式：<i>v</i><sub>0</sub><i>t</i> + ½<i>at</i>² = ${ff(p.v0*t+0.5*p.a*t*t,2)} m；<i>v</i>² − <i>v</i><sub>0</sub>² = ${ff(S[0].v**2-p.v0**2,2)}，2<i>ax</i> = ${ff(2*p.a*S[0].x,2)}`})});s.rebuild=()=>{};return s};

/* ---------- 例題 ---------- */
SIM.ex1=el=>kin(el,{nog:true,make:()=>({T:1.3,th:110,ul:'cm',vu:'cm/s',bodies:[{nm:'紙帶上的點',col:'k',x0:0,v0:5,a:100}],
 strobe:{dt:0.02,n:65,hi:[[10,15],[60,65]],lab:{12:'10～15',62:'60～65'}},ev:[[0.3,'打到第 15 點'],[1.3,'打到第 65 點']],
 out:(t,S)=>{const x=k=>5*0.02*k+50*(0.02*k)**2;let s='';if(at(t,0.3))s+=`第 10→15 點：<b>${ff(x(15)-x(10),2)} cm</b>　`;if(at(t,1.3)){s+=`第 60→65 點：<b>${ff(x(65)-x(60),2)} cm</b><br><i>a</i> = (13.0 − 3.0) ÷ (0.1 × 1.0) = <b>100 cm/s²</b>`;s+=okIf(1,'答 (D)')}else s+=gap('（繼續播放，打到第 65 點）');return s}})});
SIM.ex2=el=>kin(el,{gm:'v',sl:[{k:'u',l:'車頭過站速率 <i>u</i>',min:4,max:15,st:1,v:6,u:' m/s'},{k:'v',l:'車尾過站速率 <i>v</i>',min:16,max:30,st:1,v:18,u:' m/s'}],
 make:p=>{const L=100,a=(p.v*p.v-p.u*p.u)/(2*L),tm=(sq((p.u*p.u+p.v*p.v)/2)-p.u)/a,T=(p.v-p.u)/a;
  return{T,th:100,pts:[{x:0,l:'站點'}],bodies:[{nm:'火車（長 100 m）',col:'neg',x0:0,v0:p.u,a,len:L}],wr:[-105,110],ev:[[tm,'中央過站'],[T,'車尾過站']],marks:[[tm,'中央']],
   hlv:[[sq((p.u*p.u+p.v*p.v)/2),'√((u²+v²)/2)','pos']],
   out:(t,S)=>`車頭位置 ${ff(S[0].x,1)} m，速率 <b>${ff(S[0].v,2)} m/s</b>`+okIf(Math.abs(t-tm)<1e-6,`火車中央在站點：速率 ${ff(S[0].v,2)} m/s = √((${p.u}² + ${p.v}²)/2)`)}}});
SIM.ex3=el=>kin(el,{gm:'v',make:()=>({T:40,th:92,bodies:[{nm:'列車',col:'k',x0:0,v0:0,ph:[[2,10],[0,10],[-1,20],[0,1e9]]}],area:true,marks:[[10,'T/4'],[20,'T/2']],hlv:[[12.5,'平均 5V/8','pos']],
 out:(t,S)=>`位移 <b>${ff(S[0].x,1)} m</b>，<i>v</i> = ${ff(S[0].v,2)} m/s`+(at(t,40)?`<br>全程平均速度 = 500 ÷ 40 = <b>12.5 m/s</b> = (5/8)×20`+okIf(1,'答 (C) 5V/8'):'')+gap('　（取 V = 20 m/s、T = 40 s）')})});
SIM.ex4=el=>kin(el,{make:()=>Vt({T:5.2,bodies:[{nm:'物體',col:'k',x0:125,v0:0,a:-10,land:true}],pts:[{x:45,l:'t = 4 s'}],ev:[[4,'t = 4 s'],[5,'著地']],marks:[[4,'']],
 out:(t,S)=>`已落下 <b>${ff(125-S[0].x,2)} m</b>，速率 ${ff(Math.abs(S[0].v),2)} m/s`+okIf(at(t,5),'最後 1 秒落下 125 − 80 = 45 m = 全程的 9/25；歷時 5 s，高 125 m')})});
SIM.ex5=el=>kin(el,{make:()=>Vt({T:4.3,lanes:2,bodies:[{nm:'包裹',col:'k',x0:39.2,v0:9.8,a:-9.8,land:true},{nm:'氣球',col:'neg',x0:39.2,v0:9.8,a:0,box:1}],pts:[{x:39.2,l:'脫落點 39.2 m'}],ev:[[1,'包裹最高點'],[4,'著地']],
 out:(t,S)=>`包裹 <i>y</i> = <b>${ff(S[0].x,2)} m</b>，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(at(t,4),'包裹著地：t = 4 s（脫落瞬間仍向上 9.8 m/s）')})});
SIM.ex6=el=>kin(el,{sl:[{k:'k',l:'<i>v</i><sub>0</sub> ÷ √(<i>gh</i>)',min:0.4,max:1.6,st:0.01,v:0.85}],
 make:p=>{const h=20,g=10,v0=p.k*sq(g*h),tm=h/v0,ok=tm<2-1e-9&&tm<2*v0/g;const top=v0/g;
  const st=!ok?'不相遇（A 先著地）':Math.abs(tm-top)<0.02?'相遇時 B 恰在最高點':tm<top?'相遇時 B 在上升':'相遇時 B 在下降';
  return Vt({T:Math.max(2,2*v0/g)+0.1,lanes:2,bodies:[{nm:'A 石',col:'pos',x0:h,v0:0,a:-g,land:true},{nm:'B 石',col:'neg',x0:0,v0,a:-g,land:true}],ev:ok?[[tm,'相遇']]:[],marks:ok?[[tm,'相遇']]:[],
   out:(t,S)=>`<i>v</i><sub>0</sub> = ${ff(v0,2)} m/s（√(gh/2) = 10，√(gh) = 14.14）　<b>${st}</b>`+(ok?`，相遇時刻 ${ff(tm,3)} s、高度 ${ff(h-5*tm*tm,2)} m`:'')+gap('　（取 h = 20 m、g = 10 m/s²）')})}});
SIM.ex7=el=>incl(el,{sl:[{k:'th',l:'斜角 θ',min:30,max:60,st:1,v:37,u:'°'}],
 make:p=>{const r=p.th*Math.PI/180,L=60,a=10*Math.sin(r);return{T:2*24/a+0.15,tracks:[{nm:'物體',col:'k',A:[0,0],B:[L*Math.cos(r),L*Math.sin(r)],s0:0,v0:24}],marks:[[24/a,'最高點']],
  out:(t,K)=>`<i>s</i> = <b>${ff(K[0].x,2)} m</b>，<i>v</i> = ${ff(K[0].v,2)} m/s；最大位移 ${ff(24*24/(2*a),1)} m，往返 ${ff(48/a,2)} s`+okIf(p.th===37,'θ = 37°：往返 8 s、最大位移 48 m，答 (B)')+gap('　（初速 24 m/s）')}}});

/* ---------- 補充習題(二) ---------- */
SIM.p1=el=>kin(el,{nog:true,make:()=>({T:8/60,th:110,ul:'cm',vu:'cm/s',tu:'s',bodies:[{nm:'紙帶',col:'k',x0:0,v0:33,a:180}],strobe:{dt:1/60,n:8,hi:[[2,2]],lab:{0:'1',1:'2',2:'第三點'}},ev:[[2/60,'第三點']],
 out:(t,S)=>`<i>v</i> = <b>${ff(S[0].v,1)} cm/s</b>　每 2 滴答（1/30 s）位移差 Δ<i>s</i> = 0.2 cm → <i>a</i> = 0.2 ÷ (1/30)² = 180 cm/s²`+okIf(Math.abs(t-2/60)<1e-6,'第三點：v = (1.2 + 1.4) ÷ (4/60) = 39 cm/s')})});
SIM.p2=el=>kin(el,{make:()=>({dir:'v',flip:true,xs:'落下距離',xl:'落下距離',T:0.36,ul:'cm',vu:'cm/s',wr:[0,66],bodies:[{nm:'鋼珠',col:'neg',x0:0,v0:0,a:1000}],strobe:{dt:0.05,n:7,lab:{0:'O',1:'A',2:'B',3:'C',4:'D',5:'E',6:'F',7:'G'}},ev:[[0.15,'C 點'],[0.2,'落下 20 cm']],varr:true,
 out:(t,S)=>`落下 <b>${ff(S[0].x,2)} cm</b>，速度 <b>${ff(S[0].v,1)} cm/s</b>`+okIf(Math.abs(t-0.15)<1e-6,'C 點：v = (10 + 20) cm ÷ 0.2 s = 150 cm/s')+okIf(Math.abs(t-0.2)<1e-6,'落下 20 cm 歷時 0.2 s')})});
SIM.p3=el=>kin(el,{make:()=>{const tP=-1+sq(7);return{T:4,th:100,bodies:[{nm:'質點',col:'k',x0:0,v0:2,a:2}],pts:[{x:0,l:'A'},{x:6,l:'P'},{x:24,l:'B',al:'right'}],ev:[[tP,'到 P'],[4,'到 B']],
 out:(t,S)=>`<i>x</i> = ${ff(S[0].x,2)} m，<i>v</i> = <b>${ff(S[0].v,3)} m/s</b>`+okIf(Math.abs(t-tP)<1e-6,'P 點：v = √28 = 5.29 m/s = √7 × 2，答 (A)')+gap('　（取 v = 2 m/s、AB = 24 m）')}}});
SIM.p4=el=>kin(el,{make:()=>({T:2.3,th:100,bodies:[{nm:'質點',col:'k',x0:0,v0:9,ph:[[-4.5,2],[0,1e9]]}],pts:[{x:0,l:'起點'},{x:8,l:'行進 d'}],ev:[[4/3,'速度變 v/3'],[2,'停止']],marks:[[4/3,'']],
 out:(t,S)=>`<i>x</i> = ${ff(S[0].x,2)} m，<i>v</i> = <b>${ff(S[0].v,2)} m/s</b>`+okIf(at(t,2),'再滑 2 − 4/3 = 0.667 s = 3d/(4v)，答 (D)')+gap('　（取 v = 9 m/s、d = 8 m）')})});
SIM.p5=el=>kin(el,{make:()=>({T:5,th:100,bodies:[{nm:'質點',col:'k',x0:0,v0:2,a:0.8}],pts:[{x:10,l:'10 m'},{x:20,l:'20 m',al:'right'}],ev:[[(-2+sq(20))/0.8,'位移 10 m'],[5,'位移 20 m']],
 out:(t,S)=>`<i>x</i> = ${ff(S[0].x,2)} m，<i>v</i> = <b>${ff(S[0].v,3)} m/s</b>`+okIf(Math.abs(S[0].x-10)<1e-6,'位移 10 m：v = √20 = 2√5 = √5 v')+gap('　（取 v = 2 m/s）')})});
SIM.p6=el=>kin(el,{sl:[{k:'a',l:'加速度 <i>a</i>',min:-0.9,max:2,st:0.1,v:1,u:' m/s²'}],
 make:p=>{const a=p.a,d=16+8*a,tm=Math.abs(a)<1e-9?d/8:(-4+sq(16+a*d))/a;const v1=4+a*tm,v2=4+2*a;
  return{T:4,th:100,bodies:[{nm:'物體',col:'k',x0:0,v0:4,a}],pts:[{x:d/2,l:'中間位置'}],ev:[[tm,'中間位置'],[2,'中間時刻']],marks:[[2,'t/2']],
   out:()=>`<i>v</i><sub>1</sub>（中間位置）= <b>${ff(v1,3)}</b>，<i>v</i><sub>2</sub>（中間時刻）= <b>${ff(v2,3)}</b> m/s　→ `+(Math.abs(a)<1e-9?'<span class="ok">等速：v₁ = v₂</span>':`<span class="ok">${a>0?'加速':'減速'}都有 v₁ &gt; v₂</span>`)+gap('　（初速 4 m/s、t = 4 s）')}}});
SIM.p7=el=>kin(el,{nog:true,make:()=>({T:6,th:110,bodies:[{nm:'物體',col:'k',x0:0,v0:0,a:2}],strobe:{dt:1,n:6,lab:{0:'0',1:'1',2:'2',3:'3',4:'4',5:'5',6:'6 s'}},
 out:(t,S)=>{const n=Math.floor(t+1e-9);let r=[];for(let k=1;k<=n;k++)r.push(k*k-(k-1)*(k-1));return`第 1、2、3… 秒內位移：<b>${r.join(' : ')||'—'}</b> m`+okIf(n>=6,'第 1、2、6 秒 = 1 : 3 : 11')+gap('　（a = 2 m/s²）')}})});
SIM.p8=el=>kin(el,{gm:'v',make:()=>({T:18,th:92,area:true,bodies:[{nm:'物體',col:'k',x0:0,v0:0,ph:[[4,6],[-2,12],[0,1e9]]}],marks:[[6,'6 s']],
 out:(t,S)=>`位移 <b>${ff(S[0].x,1)} m</b>，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(at(t,18),'18 s 停止，面積 ½ × 18 × 24 = 216 m，答 (D)')})});
SIM.p9=el=>kin(el,{gm:'v',make:()=>({T:8,th:110,area:true,bodies:[{nm:'A 車',col:'pos',x0:0,v0:0,ph:[[4,6],[-12,2],[0,1e9]]},{nm:'B 車',col:'neg',x0:0,v0:0,a:3}],
 out:(t,S)=>`A：${ff(S[0].x,1)} m　B：${ff(S[1].x,1)} m`+okIf(at(t,8),'同時到站：兩車都走 96 m，B 的 a = 3 m/s²，答 (B)')+gap('　（取全程 8 s）')})});
SIM.p10=el=>kin(el,{gm:'v',sl:[{k:'a1',l:'去程 <i>a</i><sub>1</sub>',min:0.5,max:4,st:0.5,v:1,u:' m/s²'},{k:'a2',l:'回程 <i>a</i><sub>2</sub>',min:0.5,max:4,st:0.5,v:4,u:' m/s²'}],
 make:p=>{const d=100,t1=2*sq(d/p.a1),t2=2*sq(d/p.a2);return{T:Math.max(t1,t2)+0.5,th:110,wr:[-5,105],pts:[{x:100,l:'乙地',al:'right'}],
  bodies:[{nm:'去程',col:'pos',x0:0,v0:0,ph:[[p.a1,t1/2],[-p.a1,t1/2],[0,1e9]]},{nm:'回程',col:'neg',x0:0,v0:0,ph:[[p.a2,t2/2],[-p.a2,t2/2],[0,1e9]]}],
  out:()=>`去程 ${ff(t1,2)} s，回程 ${ff(t2,2)} s，比 = <b>${ff(t1/t2,3)}</b>；√(a₂/a₁) = ${ff(sq(p.a2/p.a1),3)}`+gap('　（兩地相距 100 m）')}}});
SIM.p11=el=>kin(el,{gm:'v',make:()=>({T:55,th:92,area:true,bodies:[{nm:'火車',col:'k',x0:0,v0:0,ph:[[2,10],[0,5],[-0.5,40],[0,1e9]]}],marks:[[10,''],[15,'']],hlv:[[600/55,'平均速率','pos']],
 out:(t,S)=>`位移 ${ff(S[0].x,1)} m（全程 600 m）`+okIf(at(t,55),'平均 600/55 = 10.9 m/s，最大 20 m/s，比 = 6/11')+gap('　（取全程 600 m、最大速率 20 m/s）')})});
SIM.p12=el=>kin(el,{gm:'v',make:()=>({T:1.05,th:92,ul:'km',vu:'km/h',tu:'h',area:true,bodies:[{nm:'車',col:'k',x0:0,v0:0,ph:[[19*19/6,6/19],[0,5/19],[-19*19/8,8/19],[0,1e9]]}],hlv:[[12,'平均 12 km/h','pos']],
 out:(t,S)=>`位移 ${ff(S[0].x,2)} km`+okIf(at(t,1),'全程 12 km 用 1 h，平均 12 km/h，答 (A)')+gap('　（取全程 12 km）')})});
SIM.p13=el=>kin(el,{gm:'v',make:()=>{const D=1600,v=58,t1=2*D/5/v,t2=11*D/20/v,t3=2*D/4/v;return{T:40.5,th:92,area:true,bodies:[{nm:'車',col:'k',x0:0,v0:0,ph:[[v/t1,t1],[0,t2],[-v/t3,t3],[0,1e9]]}],hlv:[[40,'平均 40 m/s','pos']],
 out:(t,S)=>`位移 ${ff(S[0].x,1)} m，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(at(t,40),'全程 1600 m 用 40 s：平均 40 m/s 時最大速率 58 m/s')+gap('　（取全程 1600 m）')}}});
SIM.p14=el=>kin(el,{gm:'v',make:()=>({T:6,th:100,bodies:[{nm:'物體',col:'k',x0:0,v0:1,a:1}],pts:[{x:0,l:'A'},{x:12,l:'B'},{x:24,l:'C',al:'right'}],ev:[[4,'到 B'],[6,'到 C']],marks:[[4,'B']],
 out:(t,S)=>`<i>v</i> = <b>${ff(S[0].v,2)} m/s</b>`+okIf(Math.abs(t-4)<1e-6,'AB 用 4 s、BC 用 2 s：時間比 2（B）；v_B = 5.0 m/s（D）')+gap('　（取 AB = BC = 12 m）')})});
SIM.p15=el=>kin(el,{make:()=>({T:4,th:100,bodies:[{nm:'物體',col:'k',x0:0,v0:12,a:-6}],pts:[{x:0,l:'P'},{x:9,l:'Q'},{x:12,l:'最遠',al:'left'}],ev:[[1,'第一次過 Q'],[2,'最遠'],[3,'第二次過 Q']],
 out:(t,S)=>`<i>x</i> = <b>${ff(S[0].x,2)} m</b>，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(Math.abs(t-2)<1e-6,'t = 2 s 速度為 0，最大位移 12 m，答 (B)')})});
const trainOut=(L1,e)=>(t,S)=>{const g=(S[1].x-100)-S[0].x;return`乙車尾 − 甲車頭 = <b>${ff(g,1)} m</b>`+okIf(at(t,e),`t = ${e} s 乙車尾超過甲車頭`)};
SIM.p16=el=>kin(el,{make:()=>({T:62,th:110,bodies:[{nm:'甲',col:'pos',x0:200,v0:40,a:0,len:200},{nm:'乙',col:'neg',x0:0,v0:0,ph:[[2,30],[0,1e9]],len:100}],ev:[[30,'乙達最大速'],[60,'超過']],marks:[[30,''],[60,'']],out:trainOut(200,60)})});
SIM.p17=el=>kin(el,{make:()=>({T:82,th:110,bodies:[{nm:'甲',col:'pos',x0:300,v0:30,a:0,len:300},{nm:'乙',col:'neg',x0:0,v0:0,ph:[[2,20],[0,1e9]],len:100}],ev:[[20,'乙達最大速'],[80,'超過']],marks:[[20,''],[80,'']],out:trainOut(300,80)})});
SIM.p18=el=>kin(el,{make:()=>({T:130,th:110,bodies:[{nm:'跑車',col:'pos',x0:0,v0:20,a:0},{nm:'警車',col:'neg',x0:0,v0:0,ph:[[0.5,50],[0,1e9]]}],ev:[[50,'警車 90 km/h'],[125,'相遇']],marks:[[50,''],[125,'']],
 out:(t,S)=>`跑車 ${ff(S[0].x,0)} m，警車 ${ff(S[1].x,0)} m`+okIf(at(t,125),'t = 125 s 在 2500 m 處相遇')})});
SIM.p19=el=>kin(el,{make:()=>({T:16,th:110,bodies:[{nm:'警車',col:'neg',x0:-250,v0:40,a:0},{nm:'匪車',col:'pos',x0:0,v0:0,ph:[[4,10],[0,1e9]]}],ev:[[10,'t = 10 s']],marks:[[10,'']],
 out:(t,S)=>`兩車距離 <b>${ff(S[1].x-S[0].x,1)} m</b>，匪車 ${ff(S[1].v,1)} m/s`+okIf(Math.abs(t-10)<1e-6,'t = 10 s 最近 50 m，匪車走 200 m、速度 40 m/s：BCD')})});
SIM.p20=el=>kin(el,{sl:[{k:'d',l:'發現時距離 <i>d</i>',min:8,max:24,st:1,v:12,u:' m'}],
 make:p=>({T:6,th:110,bodies:[{nm:'甲',col:'pos',x0:0,v0:10,ph:[[-2,5],[0,1e9]]},{nm:'乙',col:'neg',x0:p.d,v0:2,a:0}],ev:[[4,'兩車等速']],marks:[[4,'']],
  out:(t,S)=>{let m=1e9;for(let i=0;i<=600;i++){const tt=6*i/600;const xa=tt<5?10*tt-tt*tt:25,xb=p.d+2*tt;m=Math.min(m,xb-xa)}const g=S[1].x-S[0].x;return`距離 <b>${ff(g,2)} m</b>　最近 ${ff(m,2)} m`+(m<0?'　<span class="no">相撞！</span>':m<1e-6?'　<span class="ok">恰好碰到</span>':'　<span class="ok">不相撞</span>')+gap('　（d 至少要大於 16 m）')}})});
SIM.p21=el=>kin(el,{make:()=>Vt({T:5.2,bodies:[{nm:'質點',col:'k',x0:125,v0:0,a:-10,land:true}],pts:[{x:45,l:'t = 4 s'}],ev:[[4,'t = 4 s'],[5,'著地']],
 out:(t,S)=>`已落下 ${ff(125-S[0].x,2)} m`+okIf(at(t,5),'最後 1 秒 45 m = 125 m 的 36%，共 5 s，答 (E)')+gap('　（取 g = 10 m/s²）')})});
SIM.p22=el=>kin(el,{make:()=>Vt({T:6.2,bodies:[{nm:'物體',col:'k',x0:180,v0:0,a:-10,land:true}],pts:[{x:100,l:'著地前 2 s'}],ev:[[4,'t = 4 s'],[6,'著地']],
 out:(t,S)=>`已落下 ${ff(180-S[0].x,2)} m`+okIf(at(t,6),'最後 2 s 落 100 m = 180 m 的 5/9，答 (D)')})});
SIM.p23=el=>kin(el,{make:()=>Vt({T:3.6,bodies:[{nm:'物體',col:'k',x0:61.25,v0:0,a:-10,land:true}],pts:[{x:50,l:'t = 1.5 s'},{x:30,l:'t = 2.5 s'}],ev:[[1.5,'1.5 s'],[2.5,'2.5 s'],[3.5,'著地']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(at(t,3.5),'倒數第 2 秒 20 m、最後 1 秒 30 m（3 : 2）；共 3.5 s，著地 35 m/s')})});
SIM.p24=el=>kin(el,{make:()=>Vt({T:4.2,bodies:[{nm:'物體',col:'k',x0:80,v0:0,a:-10,land:true}],pts:[{x:60,l:'半時程（落 20 m）'},{x:40,l:'半路程'}],ev:[[2,'半時程'],[2*sq(2),'半路程'],[4,'著地']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m`+okIf(Math.abs(t-2*sq(2))<1e-6,'前半路程 2.83 s、後半 1.17 s，比 = √2 + 1')+okIf(Math.abs(t-2)<1e-6,'前半時程落 20 m、後半 60 m，比 = 1/3')+gap('　（取 H = 80 m）')})});
SIM.p25=el=>kin(el,{make:()=>Vt({T:4.4,bodies:[{nm:'物體',col:'k',x0:90,v0:0,a:-10,land:true}],pts:[{x:60,l:'第一段末'},{x:30,l:'第二段末'}],ev:[[sq(6),'第一段'],[sq(12),'第二段'],[sq(18),'著地']],
 out:(t,S)=>{const a=sq(6),b=sq(12)-sq(6),c=sq(18)-sq(12);return`三段時間 ${ff(a,3)}、${ff(b,3)}、${ff(c,3)} s　平均速度比 = 1 : ${ff(a/b,3)} : ${ff(a/c,3)}`+okIf(at(t,sq(18)),'1 : 2.414 : 3.146 = 1 : (√2+1) : (√3+√2)，答 (A)')}})});
SIM.p26=el=>kin(el,{make:()=>Vt({T:2.2,lanes:2,bodies:[{nm:'甲',col:'pos',x0:20,v0:0,a:-10,land:true},{nm:'乙',col:'neg',x0:5,v0:0,a:-10,land:true}],ev:[[1,'乙著地'],[2,'甲著地']],
 out:(t,S)=>`甲 <i>y</i> = ${ff(S[0].x,2)} m，乙 <i>y</i> = ${ff(S[1].x,2)} m`+okIf(at(t,2),'甲 20 m、2 s、20 m/s；乙 5 m、1 s、10 m/s：ABDE')})});
SIM.p27=el=>kin(el,{make:()=>Vt({T:2.6,lanes:2,bld:31.25,bodies:[{nm:'石 1',col:'pos',x0:31.25,v0:0,a:-10,land:true},{nm:'石 2',col:'neg',x0:11.25,v0:0,ph:[[0,1],[-10,1e9]],land:true}],pts:[{x:26.25,l:'落下 a'},{x:11.25,l:'塔頂下 b'}],ev:[[1,'石 2 放手'],[2.5,'著地']],
 out:(t,S)=>`石 1 <i>y</i> = ${ff(S[0].x,2)} m，石 2 <i>y</i> = ${ff(S[1].x,2)} m`+okIf(at(t,2.5),'同時著地：塔高 (a+b)²/(4a) = 25²/20 = 31.25 m')+gap('　（取 a = 5 m、b = 20 m）')})});
SIM.p28=el=>kin(el,{make:()=>Vt({T:4.2,lanes:2,bodies:[{nm:'第一球',col:'pos',x0:0,v0:19.6,a:-9.8,land:true},{nm:'第二球',col:'neg',x0:0,v0:0,ph:[[0,2,0],[-9.8,1e9,19.6]],land:true}],ev:[[2,'第一球最高'],[3,'相撞']],marks:[[2,''],[3,'']],
 out:(t,S)=>`第一球 ${ff(S[0].x,2)} m，第二球 ${ff(S[1].x,2)} m`+okIf(Math.abs(t-3)<1e-6,'第二球發射 1 s 後在 14.7 m 相撞')})});
SIM.p29=el=>kin(el,{make:()=>Vt({T:8.2,bodies:[{nm:'物體',col:'k',x0:0,v0:40,a:-10,land:true}],pts:[{x:60,l:'60 m'}],ev:[[2,'第一次 60 m'],[6,'第二次 60 m'],[8,'落地']],marks:[[2,''],[6,'']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m`+okIf(at(t,8),'兩次過 60 m 相隔 4 s，飛行 8 s，答 (D)')+gap('　（g 取 10 m/s²）')})});
SIM.p30=el=>kin(el,{make:()=>Vt({T:4.2,bodies:[{nm:'物體',col:'k',x0:0,v0:20,a:-10,land:true}],pts:[{x:15,l:'t = T/2'},{x:20,l:'最高'}],ev:[[1,'T/2'],[2,'T']],
 out:(t,S)=>`<i>y</i> = <b>${ff(S[0].x,2)} m</b>`+okIf(Math.abs(t-1)<1e-6,'T/2 時高 15 m = 3v₀²/(8g)，答 (B)')+gap('　（取 v₀ = 20 m/s、g = 10）')})});
SIM.p31=el=>kin(el,{make:()=>Vt({T:10.2,bodies:[{nm:'石子',col:'k',x0:0,v0:50,a:-10,land:true}],pts:[{x:80,l:'P（80 m）'},{x:125,l:'最高 125 m'}],ev:[[2,'t = 2 s'],[8,'t = 8 s'],[10,'落地']],marks:[[2,''],[8,'']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(Math.abs(t-2)<1e-6||Math.abs(t-8)<1e-6,'過 P：高 80 m、速率 30 m/s（C、D 錯）')})});
SIM.p32=el=>kin(el,{make:()=>{const t1=3*(1-1/sq(3));return Vt({T:3.1,bodies:[{nm:'小石',col:'k',x0:0,v0:30,a:-10}],pts:[{x:30,l:'2H/3'},{x:45,l:'H'}],ev:[[t1,'到 2H/3'],[3,'最高']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m`+okIf(Math.abs(t-t1)<1e-6,'t = 3(1 − 1/√3) = 1.268 s，答 (B)')+gap('　（取 v₀ = 30 m/s）')})}});
SIM.p33=el=>kin(el,{make:()=>{const t1=2-sq(2);return Vt({T:2.1,bodies:[{nm:'物體',col:'k',x0:0,v0:20,a:-10}],pts:[{x:10,l:'H/2'},{x:20,l:'H'}],ev:[[t1,'t₁'],[1,'t₂']],marks:[[t1,'t₁'],[1,'t₂']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m，<i>v</i> = ${ff(S[0].v,2)} m/s　t₁ = ${ff(t1,3)} s，t₂ = 1 s，t₁/t₂ = ${ff(t1,3)} = 2 − √2`})}});
SIM.p34=el=>kin(el,{make:()=>Vt({T:10.3,bld:100,bodies:[{nm:'石',col:'k',x0:100,v0:40,a:-10,land:true}],ev:[[4,'最高 180 m'],[10,'著地']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(at(t,10),'10 s 著地，速率 60 m/s')})});
SIM.p35=el=>kin(el,{make:()=>Vt({T:8.3,lanes:2,bodies:[{nm:'物體 A',col:'k',x0:240,v0:10,a:-10,land:true},{nm:'氣球',col:'neg',x0:240,v0:10,a:0,box:1}],ev:[[8,'A 落地']],
 out:(t,S)=>`A ${ff(S[0].x,1)} m，氣球 <b>${ff(S[1].x,1)} m</b>`+okIf(at(t,8),'A 落地時氣球在 320 m（取上升速度 10 m/s）')})});
SIM.p36=el=>kin(el,{make:()=>Vt({T:46,lanes:2,bodies:[{nm:'小物體',col:'k',x0:0,v0:0,ph:[[1.25,30],[-10,1e9]],land:true},{nm:'氣球',col:'neg',x0:0,v0:0,a:1.25,box:1}],ev:[[30,'放手'],[45,'著地']],marks:[[30,'放手']],
 out:(t,S)=>`小物體 ${ff(S[0].x,1)} m，<i>v</i> = ${ff(S[0].v,2)} m/s`+okIf(at(t,45),'放手後 15 s 著地，答 (E)')})});
SIM.p37=el=>kin(el,{make:()=>Vt({T:(sq(500)+sq(800))/10,bld:30,ev:[[(sq(500)-sq(200))/10,'過樓頂上 h'],[(sq(500)+sq(800))/10,'到樓頂下 h']],bodies:[{nm:'小球',col:'k',x0:30,v0:sq(500),a:-10,land:true}],pts:[{x:45,l:'樓頂上 h'},{x:15,l:'樓頂下 h'},{x:55,l:'最高點'}],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m，速率 <b>${ff(Math.abs(S[0].v),2)} m/s</b>　（上 h：14.14、下 h：28.28 m/s）`+okIf(Math.abs(S[0].x-15)<0.01,'下 h 的速率 28.28 = 上 h 的 14.14 × 2 ✓')+gap('　（h = 15 m，最高點在樓頂上 25 m = 5h/3）')})});
SIM.p38=el=>kin(el,{make:()=>Vt({T:4.5,bld:30,bodies:[{nm:'石',col:'k',x0:30,v0:15,a:-10,land:true}],pts:[{x:40,l:'樓頂上 h'},{x:10,l:'樓頂下 2h'}],ev:[[1,'過上 h'],[4,'過下 2h']],marks:[[1,''],[4,'']],
 out:(t,S)=>`<i>y</i> = ${ff(S[0].x,2)} m`+okIf(Math.abs(t-4)<1e-6,'1 s 與 4 s：比 1/4；t = √(h/g) = 1 s，v₀ = 1.5√(gh) = 15 m/s')+gap('　（取 h = 10 m）')})});
SIM.p39=el=>kin(el,{make:()=>Vt({T:2.2,lanes:2,bodies:[{nm:'物體',col:'k',x0:10,v0:-5,a:-10,land:true},{nm:'降落傘',col:'neg',x0:10,v0:-5,a:0,land:true,box:1}],ev:[[1,'物體著地']],
 out:(t,S)=>`物體 <i>y</i> = ${ff(S[0].x,2)} m`+okIf(at(t,1),'1 s 落地，答 (E)')})});
SIM.p40=el=>kin(el,{make:()=>Vt({T:10.3,bodies:[{nm:'物體',col:'k',x0:600,v0:-10,a:-10,land:true}],pts:[{x:425,l:'t 秒內落 175 m'}],ev:[[5,'t = 5 s'],[10,'2t']],
 out:(t,S)=>`已落下 ${ff(600-S[0].x,1)} m`+okIf(Math.abs(t-5)<1e-6,'t = 5 s：落 175 m（初速 10 m/s 向下）')})});
SIM.p41=el=>kin(el,{make:()=>Vt({T:3.2,bodies:[{nm:'物體',col:'k',x0:75,v0:-10,a:-10,land:true}],pts:[{x:60,l:'下落 h：v = 2v₀'}],ev:[[1,'下落 h'],[3,'v = 4v₀']],
 out:(t,S)=>`速率 <b>${ff(Math.abs(S[0].v),2)} m/s</b>　已落下 ${ff(75-S[0].x,2)} m`+okIf(at(t,3),'再落 60 m = 4h，答 (D)')+gap('　（取 v₀ = 10 m/s，h = 15 m）')})});
SIM.p42=el=>kin(el,{make:()=>Vt({T:3.2,lanes:2,bld:15,bodies:[{nm:'上拋',col:'pos',x0:15,v0:10,a:-10,land:true},{nm:'下拋',col:'neg',x0:15,v0:-10,a:-10,land:true}],ev:[[1,'下拋落地 t₂'],[3,'上拋落地 t₁']],
 out:(t,S)=>`上拋 ${ff(S[0].x,2)} m，下拋 ${ff(S[1].x,2)} m`+okIf(at(t,3),'t₁ = 3 s，t₂ = 1 s：½gt₁t₂ = 15 m、落地 20 m/s、最高 20 m')+gap('　（取樓高 15 m、初速 10 m/s）')})});
SIM.p43=el=>kin(el,{sl:[{k:'v',l:'第二球初速 <i>v</i>',min:10,max:20,st:0.5,v:16,u:' m/s'}],
 make:p=>{const t0=2*sq(2),tau=40/p.v,ok=tau<t0,tc=t0+tau,down=tau>p.v/10;
  return Vt({T:t0+Math.max(2*sq(2),2*p.v/10)+0.1,lanes:2,bodies:[{nm:'第一球',col:'pos',x0:0,v0:20*sq(2),a:-10,land:true},{nm:'第二球',col:'neg',x0:0,v0:0,ph:[[0,t0,0],[-10,1e9,p.v]],land:true}],ev:ok?[[t0,'第二球發射'],[tc,'相撞']]:[[t0,'第二球發射']],
   out:()=>ok?`相撞時第二球 ${down?'<span class="ok">向下</span>':'<span class="no">向上</span>'}（發射後 ${ff(tau,2)} s）`:'<span class="no">第一球先落地，不相撞</span>'})}});
SIM.p44=el=>kin(el,{make:()=>Vt({T:2.2,lanes:2,bld:20,bodies:[{nm:'甲',col:'pos',x0:20,v0:0,a:-10,land:true},{nm:'乙',col:'neg',x0:0,v0:10,a:-10,land:true}],ev:[[1,'乙最高點'],[2,'同時落地']],
 out:(t,S)=>`甲 ${ff(S[0].x,2)} m，乙 ${ff(S[1].x,2)} m`+okIf(at(t,2),'h = 2v₀²/g = 20 m 時同時落地，答 (C)')+gap('　（取 v₀ = 10 m/s）')})});
const meetSim=(h,v0,note)=>el=>kin(el,{make:()=>{const tm=h/v0;return Vt({T:Math.min(2*v0/10,sq(2*h/10))+0.05,lanes:2,bodies:[{nm:'A',col:'pos',x0:h,v0:0,a:-10,land:true},{nm:'B',col:'neg',x0:0,v0,a:-10,land:true}],pts:[{x:h-5*tm*tm,l:'相遇'}],ev:[[tm,'相遇']],marks:[[tm,'相遇']],
 out:(t,S)=>`A ${ff(S[0].x,2)} m，B ${ff(S[1].x,2)} m，B 速度 ${ff(S[1].v,2)} m/s`+okIf(Math.abs(t-tm)<1e-6,note)})}});
SIM.p45=meetSim(40,20*sq(2),'t = √(h/2g) = 1.414 s，在 30 m（3h/4）相遇；v₀ = √(2gh) = 28.28 m/s');
SIM.p46=meetSim(40,sq(300),'相遇高度 13.33 m = h/3');
SIM.p47=meetSim(40,20,'t = h/v₀ = 2 s，在 20 m 相遇，此時 B 速度 0、A 速率 20 m/s');
/* 斜面 */
const R=d=>d*Math.PI/180;
SIM.p48=el=>incl(el,{make:()=>({T:2.5,box:[[-40,0],[25,0]],tracks:[{nm:'甲（30°）',col:'pos',A:[-40*Math.cos(R(30)),40-40*Math.sin(R(30))],B:[0,40],s0:40,v0:0},{nm:'乙（60°）',col:'neg',A:[40*Math.cos(R(60)),40-40*Math.sin(R(60))],B:[0,40],s0:40,v0:0}],
 out:(t,K)=>{const d1=40-K[0].x,d2=40-K[1].x;return`沿斜面位移 ${ff(d1,2)} : ${ff(d2,2)}，鉛直 ${ff(d1/2,2)} : ${ff(d2*sq(3)/2,2)}，水平 ${ff(d1*sq(3)/2,2)} : ${ff(d2/2,2)} m`+(t>0?`<br>比值：沿斜面 1 : ${ff(d2/d1,3)}，鉛直 1 : ${ff(d2*sq(3)/d1,3)}，水平相同 → <span class="ok">ACD</span>`:'')}})});
SIM.p49=el=>incl(el,{sl:[{k:'th',l:'A 斜角',min:40,max:70,st:1,v:53,u:'°'}],
 make:p=>{const r=R(p.th),LA=40/Math.cos(r),LB=50,tA=sq(2*LA/(10*Math.sin(r))),tB=sq(2*LB/6);return{T:Math.max(tA,tB)+0.1,tracks:[{nm:'A',col:'pos',lab:'A',A:[0,0],B:[40,40*Math.tan(r)],s0:LA,v0:0},{nm:'B（37°）',col:'neg',lab:'B',A:[0,0],B:[40,30],s0:LB,v0:0}],
  out:()=>`滑到底：A ${ff(tA,3)} s、B ${ff(tB,3)} s`+okIf(Math.abs(tA-tB)<1e-3,`時間相同：A 斜角 ${p.th}°，末速比 ${ff(10*Math.sin(r)*tA/(6*tB),3)}（= 4 : 3）`)}}});
SIM.p50=el=>incl(el,{make:()=>({T:4.4,tracks:[{nm:'20 m 斜面',col:'pos',A:[0,0],B:[-sq(300),10],s0:20,v0:0},{nm:'30 m 斜面',col:'neg',A:[6,0],B:[6+sq(800),10],s0:30,v0:0}],
 out:(t,K)=>`速率 ${ff(Math.abs(K[0].v),2)} 、${ff(Math.abs(K[1].v),2)} m/s`+okIf(at(t,4.3),'到底速率都 14.14 m/s（1 : 1），時間 2.83 : 4.24 = 2 : 3')+gap('　（取高 10 m）')})});
SIM.p51=el=>incl(el,{make:()=>{const t=a=>sq(4*20/(10*Math.sin(R(2*a))));return{T:4.1,tracks:[15,45,60].map((a,i)=>({nm:['a（15°）','b（45°）','c（60°）'][i],col:['pos','neg','k'][i],A:[0,0],B:[20,20*Math.tan(R(a))],s0:20/Math.cos(R(a)),v0:0})),
 out:()=>`t<sub>A</sub> = ${ff(t(15),3)}、t<sub>B</sub> = ${ff(t(45),3)}、t<sub>C</sub> = ${ff(t(60),3)} s　<span class="ok">tA &gt; tC &gt; tB，答 (A)</span>`+gap('　（底邊 20 m）')}}});
SIM.p52=el=>incl(el,{make:()=>({T:2.1,tracks:[{nm:'物體',col:'k',A:[0,0],B:[4*Math.cos(R(30)),2],s0:2,v0:4}],marks:[[0.8,'最高']],
 out:(t,K)=>`距底端 <b>${ff(K[0].x,2)} m</b>，<i>v</i> = ${ff(K[0].v,2)} m/s`+okIf(at(t,2),'斜面長 4 m，到底 6 m/s，最高 3.6 m，平均速率 2.6 m/s')})});
SIM.p53=el=>incl(el,{sl:[{k:'a',l:'θ₁',min:10,max:70,st:1,v:35,u:'°'},{k:'b',l:'θ₂',min:10,max:70,st:1,v:58,u:'°'}],
 make:p=>{const D=20,ch=(th,s)=>{const L=D*Math.cos(R(th));return{L,P:[s*L*Math.sin(R(th)),D-L*Math.cos(R(th))]}};const c1=ch(p.a,-1),c2=ch(p.b,1);
  return{T:2.1,ground:false,box:[[-10,0],[10,20]],tracks:[{nm:'AC',col:'pos',A:c1.P,B:[0,20],s0:c1.L,v0:0},{nm:'AD',col:'neg',A:c2.P,B:[0,20],s0:c2.L,v0:0}],
   extra0:(g,W,sc)=>{const o=W([0,10]);circ(g,o[0],o[1],10*sc,C.mute,1.4);const a=W([0,20]),b=W([0,0]);line(g,a[0],a[1],b[0],b[1],C.mute,1,[4,4]);txt(g,'A',a[0]+6,a[1]-4,{b:1});txt(g,'B',b[0]+6,b[1]+14,{b:1});const c=W(c1.P),d=W(c2.P);txt(g,'C',c[0]-14,c[1]+4,{b:1,al:'right'});txt(g,'D',d[0]+12,d[1]+4,{b:1})},
   out:(t,K)=>`AC 長 ${ff(c1.L,2)} m、AD 長 ${ff(c2.L,2)} m`+okIf(at(t,2),'兩者都用 √(2D/g) = 2 s：t₁ : t₂ = 1 : 1，答 (A)')+gap('　（直徑 20 m）')}}});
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
