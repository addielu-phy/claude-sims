/* 運動學共用工具（Claude 製作）：分段等加速度／任意函數運動、斜面、時間圖；沿用 kinematics-p12-24-claude 的模擬核心 */
window.KIN=(function(){'use strict';
const{F}=OP;
const C={bg:'#fff',paper:'#eef1f4',ink:'#1c1f24',mute:'#5f6872',line:'#b9c0c7',grid:'#e6eaee',pos:'#c4122f',neg:'#0a5cab',u:'#7a2fb0',k:'#b35c00',hl:'#ffe08a',ok:'#00702f'};
const FONT='"Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",system-ui,sans-serif';
function line(g,x1,y1,x2,y2,col,lw=1.5,dash){g.save();g.strokeStyle=col;g.lineWidth=lw;if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore()}
function arrow(g,x1,y1,x2,y2,col,lw=2.4,hd=10){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,hl=Math.min(hd,L*0.7);g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2-ux*hl*0.7,y2-uy*hl*0.7);g.stroke();g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-ux*hl-uy*hl*0.42,y2-uy*hl+ux*hl*0.42);g.lineTo(x2-ux*hl+uy*hl*0.42,y2-uy*hl-ux*hl*0.42);g.closePath();g.fill();g.restore()}
function dbl(g,x1,y1,x2,y2,col){arrow(g,(x1+x2)/2,(y1+y2)/2,x1,y1,col,2,8);arrow(g,(x1+x2)/2,(y1+y2)/2,x2,y2,col,2,8)}
function txt(g,s,x,y,o={}){g.save();g.fillStyle=o.col||C.ink;g.font=o.font||((o.b?'700 ':'500 ')+((o.size||13)*(g._ts||1))+'px '+FONT);g.textAlign=o.al||'left';g.textBaseline=o.bl||'alphabetic';if(o.halo!==false){g.lineWidth=4;g.lineJoin='round';g.strokeStyle=o.halo||C.bg;g.strokeText(s,x,y)}g.fillText(s,x,y);g.restore()}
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
const f2=(x,d=2)=>{const v=Math.abs(x)<0.5*10**-d?0:x;return v.toFixed(d).replace('-','−')};
const sci=(x,d=1)=>{if(x===0)return'0';const e=Math.floor(Math.log10(Math.abs(x)));return f2(x/10**e,d)+'×10<sup>'+String(e).replace('-','−')+'</sup>'};

/* ================= 直線等加速度運動模擬引擎（Claude 製作） ================= */
const COL=k=>C[k]||k;
const niceStep=r=>{const e=10**Math.floor(Math.log10(r/5));const m=r/5/e;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*e};
const ff=(x,d=2)=>{if(!isFinite(x))return'—';let s=x.toFixed(d);if(d>0)s=s.replace(/\.?0+$/,'');if(s==='-0')s='0';return s.replace('-','−')};
/* 物體：分段等加速度。ph:[[a, 持續時間, 該段開始時設定的速度(可省)]] */
function mkBody(b,Tm){
 if(b.fn){return Object.assign({},b,{tl:Infinity,vl:NaN,raw:b.fn,at:t=>b.fn(Math.max(0,t))})}
 const ph=(b.ph||[[b.a||0,1e9]]);let t=0,x=b.x0||0,v=b.v0||0;const seg=[];
 for(const q of ph){const a=q[0],d=q[1]??1e9;if(q[2]!=null)v=q[2];seg.push({t0:t,x0:x,v0:v,a});if(d>=1e8)break;x+=v*d+0.5*a*d*d;v+=a*d;t+=d}
 if(seg[seg.length-1].t0<t)seg.push({t0:t,x0:x,v0:v,a:0});
 const raw=tt=>{let s=seg[0];for(const q of seg){if(tt>=q.t0-1e-12)s=q;else break}const u=tt-s.t0;return{x:s.x0+s.v0*u+0.5*s.a*u*u,v:s.v0+s.a*u,a:s.a}};
 let tl=Infinity;const fl=b.floor||0;
 if(b.land){const N=6000;let lo=0;for(let i=1;i<=N;i++){const tt=Tm*1.6*i/N;if(raw(tt).x<fl-1e-9){let a=lo,c=tt;for(let k=0;k<60;k++){const m=(a+c)/2;if(raw(m).x<fl)c=m;else a=m}tl=c;break}lo=tt}}
 const vl=isFinite(tl)?raw(tl).v:NaN;
 return Object.assign({},b,{tl,vl,raw,at:tt=>tt>=tl?{x:fl,v:0,a:0,landed:true}:raw(Math.max(0,tt))});
}

/* 時間播放型場景：u 為 0～1 的時間比例，M 由 make(參數) 產生並快取 */
function simShell(id,cfg,api){
 const ps={};const sl=cfg.sl||[];sl.forEach(s=>ps[s.k]=s.v);let ck='',M=null;
 const mk=P=>{const p={};sl.forEach(s=>p[s.k]=P[s.k]);const k=JSON.stringify(p);if(k!==ck){ck=k;M=api.make(p);M._p=p}return M};
 mk(ps);const ev0=(M.ev||[]).map(e=>e[1]);const modes=cfg.nog?null:cfg.am?['x–t 圖','v–t 圖','a–t 圖']:[cfg.xg||'x–t 圖',cfg.vg||'v–t 圖'];
 const p={};const mI=['x','v','a'].indexOf(cfg.gm||'x');
 p._t=[0,1,0,.001,'時間 <i>t</i>','',P=>{const m=mk(P);return ff(P._t*m.T,m.T<1?3:2)+' '+(m.tu||'s')}];
 if(modes)p.md={l:'圖',opt:modes,v:mI};
 if(ev0.length)p.ev={l:'跳到',opt:ev0,v:-1};
 sl.forEach(s=>p[s.k]=[s.min,s.max,s.v,s.st,s.l,s.u||'']);
 const st=P=>{const m=mk(P);if(P.ev>=0){const e=(m.ev||[])[P.ev];if(e)P._t=Math.min(1,e[0]/m.T);P.ev=-1}return{t:P._t*m.T,mode:['x','v','a'][P.md||0],p:m._p,M:m}};
 F('s_'+id,{c:cfg.c||'詳解模擬',W:cfg.W||480,H:cfg.H||(cfg.nog&&!cfg.vert?130:320),p,play:1,keep:['md',...sl.map(s=>s.k)],o:(P,t)=>{P._t=Math.min(1,(t%8.5)/7)},t0:P=>P._t>=.999?0:P._t*7,
  d:(G,P)=>{const s=st(P),g=G.c;g._ts=G.ts||1;g.save();api.draw({g,w:G.W,h:G.H},s);g.restore();g.textBaseline='alphabetic'},
  r:P=>api.out(st(P))});
}
/* 時間軸圖 */
function tGraph(g,b,T,fs,o){
 // fs:[{f,col,to,lw,dash}]
 let lo=Infinity,hi=-Infinity;for(const s of fs){const end=Math.min(T,s.to??T);for(let i=0;i<=300;i++){const y=s.f(end*i/300);if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y)}}}
 if(o.yr){lo=o.yr[0];hi=o.yr[1]}else{lo=Math.min(lo,0);hi=Math.max(hi,0);if(hi-lo<1e-9)hi=lo+1;const pd=(hi-lo)*0.1;if(lo<0)lo-=pd;hi+=pd}
 const xs=niceStep(T*(b.w<240?2.2:1)),ys=niceStep((hi-lo)*(b.h<170?2:1));const xt=[];for(let v=xs;v<=T*1.0001;v+=xs){if(v/T*b.w<b.w-44)xt.push([v,ff(v,3)])}
 const P=panel(g,b,[0,T],[lo,hi],{xl:o.xl||'t（s）',xt});
 for(let v=Math.ceil(lo/ys)*ys;v<=hi;v+=ys){if(Math.abs(v)<ys*1e-6)continue;line(g,b.x,P.Y(v),b.x+b.w,P.Y(v),C.grid,1);txt(g,ff(v,3),b.x-5,P.Y(v)+4,{al:'right',col:C.mute,size:11})}
 txt(g,'0',b.x-5,P.Y(0)+4,{al:'right',col:C.mute,size:11});
 if(o.area){const s=o.area;const t1=Math.min(o.t,s.to??T);if(t1>0){g.save();g.fillStyle=COL(s.col);g.globalAlpha=.2;g.beginPath();g.moveTo(P.X(0),P.Y(0));for(let i=0;i<=200;i++){const tt=t1*i/200;g.lineTo(P.X(tt),P.Y(s.f(tt)))}g.lineTo(P.X(t1),P.Y(0));g.closePath();g.fill();g.restore()}}
 (o.marks||[]).forEach(m=>{if(m[0]<=T){line(g,P.X(m[0]),b.y,P.X(m[0]),b.y+b.h,C.mute,1,[3,4]);if(m[1])txt(g,m[1],P.X(m[0])+3,b.y+24,{col:C.mute,size:11})}});
 (o.hl||[]).forEach(m=>{line(g,b.x,P.Y(m[0]),b.x+b.w,P.Y(m[0]),COL(m[2]||'mute'),1,[3,4]);if(m[1])txt(g,m[1],b.x+b.w-4,P.Y(m[0])-4,{al:'right',col:COL(m[2]||'mute'),size:11})});
 for(const s of fs)curve(g,P,s.f,COL(s.col),s.lw||2.4,{from:s.from??0,to:Math.min(T,s.to??T),dash:s.dash});
 line(g,P.X(o.t),b.y,P.X(o.t),b.y+b.h,C.ink,1.2,[5,4]);
 for(const s of fs){if(o.t<=(s.to??T)+1e-9&&o.t>=(s.from??0)){const y=s.f(o.t);if(isFinite(y))dot(g,P.X(o.t),P.Y(y),4.5,COL(s.col))}}
 if(o.yl)txt(g,o.yl,b.x+6,b.y+6,{col:C.mute,size:12});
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
   else{const pd=(M.pts||[]).length?14:0;const th=pd+(M.th||Math.max(96,B.length*30+60));tb={x:14,y:10,w:w-28,h:th};gb=M.nog?null:{x:52,y:th+26,w:w-72,h:h-th-56}}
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
    B.forEach((b,i)=>{const s=S[i],ly=tb.y+26+((M.pts||[]).length?14:0)+(b.lane??i)*30;const col=COL(b.col);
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
    (M.pts||[]).forEach(q=>{line(g,ax,Y(q.x),tb.x+tb.w,Y(q.x),COL(q.col||'mute'),1,[3,3]);txt(g,q.l,tb.x+tb.w-2,Y(q.x)+(q.up?-4:13),{al:'right',col:COL(q.col||'ink'),b:1,size:11})});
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
    const yl=st.mode==='a'?'a（'+(M.au||'m/s²')+'）':st.mode==='x'?(M.xl||'x')+'（'+(M.ul||'m')+'）':'v（'+(M.vu||'m/s')+'）';
    tGraph(g,gb,M.T,fs,{t,yl,xl:'t（'+(M.tu||'s')+'）',area:M.area&&st.mode!=='x'?{f:tt=>B[0].at(tt)[st.mode],col:B[0].col,to:B[0].tl}:null,marks:M.marks,hl:st.mode==='x'?M.hlx:st.mode==='v'?M.hlv:M.hla,yr:st.mode==='x'?M.yrx:st.mode==='v'?M.yrv:null});}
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
    dot(g,P[0]+n[0]*r,P[1]-n[1]*r,r,COL(k.col));if(k.lab||k.nm){const sg=n[0]<0?-1:1;txt(g,k.lab||k.nm,P[0]+n[0]*r+sg*(r+5),P[1]-n[1]*r+1,{al:sg<0?'right':'left',col:COL(k.col),b:1,size:12})}});
   const fs=M.K.map(k=>({f:tt=>k.at(tt)[st.mode],col:k.col,to:isFinite(k.tl)?k.tl:M.T}));
   tGraph(g,gb,M.T,fs,{t,yl:st.mode==='x'?'沿斜面位置 s（m）':'沿斜面速度 v（m/s）',marks:M.marks});
  },
  out(st){const M=st.M,t=st.t;return`<i>t</i> = <b>${ff(t,3)} s</b>　`+(M.out?M.out(t,M.K.map(k=>k.at(t)),st.p,M):M.K.map(k=>{const s=k.at(t);return`<span style="color:${COL(k.col)}">${k.nm}</span>：<i>s</i> = ${ff(s.x,2)} m，<i>v</i> = ${ff(s.v,2)} m/s`}).join('　'))}
 });
}

return{C,COL,ff,f2,sci,line,arrow,txt,circ,dot,dbl,panel,curve,tGraph,niceStep,mkBody,kin,incl,simShell};
})();
