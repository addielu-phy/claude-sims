/* 電路共用函式（Claude 製作）：節點分析＋講義樣式繪圖。流動點速度正比於電流，顏色代表電位（紅高藍低） */
(function(){const{M,C}=OP;
const at=(g,x,y,k,f)=>{const c=g.c;c.save();c.translate(x,y);c.scale(k,k);f();c.restore();};
/* 支路 b：{a,b,p:[[x,y]…],it:[元件],hid} 元件 r 電阻、e 電動勢（由 a 到 b 為升壓取正） */
function solve(bs){const nm=[];bs.forEach(b=>{for(const k of[b.a,b.b])if(!nm.includes(k))nm.push(k);});const n=nm.length-1,A=[...Array(n)].map(()=>new Float64Array(n+1)),id=k=>nm.indexOf(k)-1;
 for(let i=0;i<n;i++)A[i][i]=1e-12;
 const R=bs.map(b=>Math.max(1e-5,(b.it||[]).reduce((s,i)=>s+(i.r||0),0)+(b.r||0))),E=bs.map(b=>(b.it||[]).reduce((s,i)=>s+(i.s||1)*(i.e||0),0)+(b.e||0));
 bs.forEach((b,i)=>{const x=id(b.a),y=id(b.b),g=1/R[i],j=E[i]*g;if(x>=0){A[x][x]+=g;A[x][n]-=j;if(y>=0)A[x][y]-=g;}if(y>=0){A[y][y]+=g;A[y][n]+=j;if(x>=0)A[y][x]-=g;}});
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<n;r++)if(r!==c){const f=A[r][c]/A[c][c];if(f)for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k];}}
 const V={};nm.forEach((k,i)=>V[k]=i?A[i-1][n]/A[i-1][i-1]:0);return{V,I:bs.map((b,i)=>(V[b.a]-V[b.b]+E[i])/R[i])};}
function zig(g,x1,y1,x2,y2,n,h,w,c){n=n||4;h=h||2.2;const l=Math.hypot(x2-x1,y2-y1),u=[(x2-x1)/l,(y2-y1)/l],v=[-u[1],u[0]],p=[[x1,y1]],N=n*2;g.L(x1,y1,x2,y2,'#fff',2.4);for(let i=0;i<N;i++){const s=l*(i+.5)/N,k=i%2?-h:h;p.push([x1+u[0]*s-v[0]*k,y1+u[1]*s-v[1]*k]);}p.push([x2,y2]);g.P(p,{nz:1,w:w||.95,c});}
/* 電池：d＝負極指向正極的角度；長細為正、短粗為負 */
function bat(g,x,y,d,o={}){const u=[M.cos(d),M.sin(d)],v=[-u[1],u[0]],L=o.L||6,S=o.S||3,G=o.G||1.8,m=o.m||1,st=G*2+(o.sp||2.2),tot=(m-1)*st;g.L(x-u[0]*(tot/2+G),y-u[1]*(tot/2+G),x+u[0]*(tot/2+G),y+u[1]*(tot/2+G),'#fff',2.6);
 for(let i=0;i<m;i++){const k=-tot/2+i*st,q=(s,h,w)=>{const cx=x+u[0]*(k+s),cy=y+u[1]*(k+s);g.L(cx-v[0]*h,cy-v[1]*h,cx+v[0]*h,cy+v[1]*h,C.K,w);};q(G,L,o.wl||.8);q(-G,S,o.ws||2);if(i<m-1&&!o.nl)g.L(x+u[0]*(k+G),y+u[1]*(k+G),x+u[0]*(k+G+(st-2*G)),y+u[1]*(k+G+(st-2*G)),C.K,.8);}}
function meter(g,x,y,r,s,f){g.C(x,y,r,{f:f||'#fff',w:.95});g.T(s,x,y+.4,r*1.35);}
function seg(p){const L=[];let T=0;for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);L.push([T,l]);T+=l;}return{L,T,q:s=>{let i=L.length-1;while(i&&L[i][0]>s)i--;const u=L[i][1]?(s-L[i][0])/L[i][1]:0;return[M.mix(p[i][0],p[i+1][0],u),M.mix(p[i][1],p[i+1][1],u)];}};}
const prj=(p,x,y)=>{let b=[1e9,0,0];const z=seg(p);for(let i=0;i<p.length-1;i++){const dx=p[i+1][0]-p[i][0],dy=p[i+1][1]-p[i][1],l=dx*dx+dy*dy;if(!l)continue;const u=M.cl(((x-p[i][0])*dx+(y-p[i][1])*dy)/l,0,1),d=Math.hypot(p[i][0]+u*dx-x,p[i][1]+u*dy-y);if(d<b[0])b=[d,z.L[i][0]+u*z.L[i][1],Math.atan2(dy,dx)/M.RD];}return b;};
const hot=u=>{const a=[24,96,214],m=[250,200,60],b=[222,32,40];u=M.cl(u,0,1);const[x,y,k]=u<.5?[a,m,u*2]:[m,b,u*2-1];return`rgb(${x.map((q,i)=>Math.round(M.mix(q,y[i],k)))})`;};
/* 沿路徑移動的點；g._q 累積位移，所以電流改變時不會跳動 */
function flow(g,key,p,v,o={}){const Q=g._q||(g._q={}),q=Q[key]||(Q[key]={s:0,t:0});let dt=g.t-q.t;if(dt<0||dt>20)dt=0;q.t=g.t;q.s+=dt*v;if(Math.abs(v)<.12)return;const z=seg(p),gap=o.gap||13;for(let s=((q.s%gap)+gap)%gap;s<z.T;s+=gap){const[x,y]=z.q(s);g.E(x,y,o.r||1.45,o.r||1.45,{f:o.f?o.f(s,z.T):'#ffd83a',c:'#333',w:.4});}}
/* 事先決定電池方向與電路解 */
function prep(S){S.b.forEach(b=>(b.it||[]).forEach(i=>{const c=i.p?[(i.p[0]+i.p[2])/2,(i.p[1]+i.p[3])/2]:[i.x,i.y];if(b.p&&c[0]!=null){const q=prj(b.p,...c);i.at=q[1];if(i.t==='E')i.s=Math.cos((i.d-q[2])*M.RD)>0?1:-1;}}));return solve(S.b);}
function ck(g,S,key=''){const R=S.sol||prep(S),vs=Object.values(R.V),lo=Math.min(...vs),hi=Math.max(...vs),ref=S.ref||Math.max(...R.I.map(Math.abs),1e-9),w=S.w||.95;
 S.b.forEach(b=>{if(b.hid)return;g.P(b.p,{nz:1,w:b.w||w,c:b.c,d:b.d});});
 S.b.forEach(b=>{if(!b.hid)(b.it||[]).forEach(i=>{if(i.t==='R')zig(g,...i.p,i.n,i.h,i.w||w,i.c);else if(i.t==='E')bat(g,i.x,i.y,i.d,i);});});
 if(g.open&&!S.still)S.b.forEach((b,k)=>{if(b.hid||b.nf)return;const it=(b.it||[]).filter(i=>i.at!=null).sort((x,y)=>x.at-y.at),I=R.I[k];flow(g,key+k,b.p,24*M.cl(I/ref,-2.6,2.6),{r:S.r,gap:S.gap,f:s=>{let v=R.V[b.a];for(const i of it)if(i.at<s)v+=(i.s||1)*(i.e||0)-I*(i.r||0);return hot((v-lo)/Math.max(1e-9,hi-lo));}});});
 (S.dots||[]).forEach(q=>g.dot(q[0],q[1],q[2]||1.6));(S.o||[]).forEach(q=>g.C(q[0],q[1],q[2]||1.7,{f:'#fff',w:.8}));
 S.b.forEach(b=>{if(!b.hid)(b.it||[]).forEach(i=>{if(/^[AVG]$/.test(i.t))meter(g,i.x,i.y,i.q||7,i.ch||i.t);else if(i.f)i.f(g,i);});});
 (S.tx||[]).forEach(q=>g.T(q[0],q[1],q[2],q[3]||9,q[4]));return R;}
const R=(x1,y1,x2,y2,r,n,h)=>({t:'R',p:[x1,y1,x2,y2],r,n,h}),E=(x,y,d,e,r,o)=>({t:'E',x,y,d,e,r:r||0,...o}),Me=(t,x,y,r,q)=>({t,x,y,r,q});
/* 圖表軸 */
function plot(g,b,x,y,o={}){const[X0,Y0,X1,Y1]=b,fx=v=>X0+(v-x[0])/(x[1]-x[0])*(X1-X0),fy=v=>Y1-(v-y[0])/(y[1]-y[0])*(Y1-Y0);g.AR(X0,Y1,X1+10,Y1,C.K,1,6);g.AR(X0,Y1,X0,Y0-10,C.K,1,6);(o.xt||[]).forEach(v=>{g.L(fx(v),Y1,fx(v),Y1+3,C.K,.8);g.T(o.xf?o.xf(v):v,fx(v),Y1+10,11);});(o.yt||[]).forEach(v=>{g.L(X0-3,fy(v),X0,fy(v),C.K,.8);g.T(o.yf?o.yf(v):v,X0-5,fy(v),11,{a:'r'});});if(o.xl)g.T(o.xl,X1+8,Y1+(o.xd||24),12,{a:'r'});if(o.yl)g.T(o.yl,X0+6,Y0-12,12,{a:'l'});
 return{x:fx,y:fy,c:(f,p={})=>{const q=[];for(let i=0;i<=100;i++){const v=M.mix(p.a??x[0],p.b??x[1],i/100),u=f(v);if(isFinite(u))q.push([fx(v),fy(M.cl(u,y[0],y[1]*1.06))]);}g.P(q,{nz:1,w:p.w||1.6,c:p.c||C.B,d:p.d});}};}
const ok=(c,a,b)=>c?`<b class="ok">${a}</b>`:`<span>${b||''}</span>`;
Object.assign(OP,{at,solve,zig,bat,meter,flow,hot,prep,ck,Rz:R,Eb:E,Me,plot,ok,seg});
})();
