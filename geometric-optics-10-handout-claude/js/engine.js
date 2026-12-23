/* 動態講義引擎（Claude 製作）：每張圖是一個向量場景，座標單位＝原講義的 pt。光點速率依 1/n 變化。 */
(function(){'use strict';
const TAU=Math.PI*2,RD=Math.PI/180;
const M={RD,sin:d=>Math.sin(d*RD),cos:d=>Math.cos(d*RD),tan:d=>Math.tan(d*RD),asin:x=>Math.asin(x)/RD,acos:x=>Math.acos(x)/RD,atan2:(y,x)=>Math.atan2(y,x)/RD,
 cl:(x,a,b)=>x<a?a:x>b?b:x,mix:(a,b,u)=>a+(b-a)*u,
 f:(v,n=1)=>{const s=Number(v).toFixed(n);return /^-0(\.0+)?$/.test(s)?s.slice(1):s;},
 snell:(a,n1,n2)=>{const s=n1*Math.sin(a*RD)/n2;return s>1?null:Math.asin(s)/RD;}};
const C={R:'#c4122f',K:'#111',G:'#777',W:'#dff5fd',B:'#0a5cab',MG:'#e6007e',V:'#7a2fb0',GL:'#ececec',Y:'#fffdd0',GN:'#00883e',NV:'#1b1464',O:'#e07a00'};
const nrm=v=>{const l=Math.hypot(v[0],v[1]);return[v[0]/l,v[1]/l];},dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
/* 射線走到方框邊緣的點 */
function exit(p,d,b){let t=1e9;if(d[0]>1e-9)t=Math.min(t,(b[2]-p[0])/d[0]);if(d[0]<-1e-9)t=Math.min(t,(b[0]-p[0])/d[0]);if(d[1]>1e-9)t=Math.min(t,(b[3]-p[1])/d[1]);if(d[1]<-1e-9)t=Math.min(t,(b[1]-p[1])/d[1]);t=Math.max(0,t);return[p[0]+d[0]*t,p[1]+d[1]*t];}
const poly=V=>V.map((a,i)=>({a,b:V[(i+1)%V.length]}));
/* 光線追跡：E 為邊界（線段 {a,b} 或圓弧 {o,r,ok}），逐一套用司乃耳定律／全反射 */
function trace(E,n,no,p,d,o={}){d=nrm(d);let ins=!!o.ins,pts=[p.slice()],ns=[],ev=[];const refl=o.refl||[],mir=o.mir||[];
 for(let k=0;k<(o.max||9);k++){let bt=1e9,bi=-1,q=null,N=null;
  E.forEach((e,i)=>{if(e.a){const ux=e.b[0]-e.a[0],uy=e.b[1]-e.a[1],D=d[0]*uy-d[1]*ux;if(Math.abs(D)<1e-12)return;const wx=e.a[0]-p[0],wy=e.a[1]-p[1],t=(wx*uy-wy*ux)/D,u=(wx*d[1]-wy*d[0])/D;if(t>1e-4&&t<bt&&u>=-1e-9&&u<=1+1e-9){bt=t;bi=i;N=nrm([uy,-ux]);}}
   else{const ox=p[0]-e.o[0],oy=p[1]-e.o[1],b=ox*d[0]+oy*d[1],c=ox*ox+oy*oy-e.r*e.r,D=b*b-c;if(D<0)return;for(const t of[-b-Math.sqrt(D),-b+Math.sqrt(D)])if(t>1e-3&&t<bt){const x=p[0]+d[0]*t,y=p[1]+d[1]*t;if(!e.ok||e.ok(x,y)){bt=t;bi=i;N=nrm([x-e.o[0],y-e.o[1]]);break;}}}});
  if(bi<0)break;q=[p[0]+d[0]*bt,p[1]+d[1]*bt];pts.push(q);ns.push(ins?n:no);if(dot(N,d)>0)N=[-N[0],-N[1]];
  const c=-dot(N,d),e={i:bi,q,N,a:M.acos(Math.min(1,c)),d0:d};ev.push(e);const rf=()=>{d=[d[0]+2*c*N[0],d[1]+2*c*N[1]];};
  if(mir.includes(bi)){rf();e.mir=1;}
  else{const n1=ins?n:no,n2=ins?no:n,s2=(n1/n2)**2*(1-c*c);e.n1=n1;e.n2=n2;
   if(s2>1+1e-9){rf();e.tir=1;}else if(refl.includes(ev.length)){rf();e.part=1;}
   else{const ct=Math.sqrt(Math.max(0,1-s2)),m=n1/n2;d=nrm([m*d[0]+(m*c-ct)*N[0],m*d[1]+(m*c-ct)*N[1]]);e.b=M.asin(Math.min(1,Math.sqrt(s2)));ins=!ins;}}
  e.d1=d;p=q;}
 if(!o.noend){pts.push(exit(p,d,o.box||[-20,-20,999,999]));ns.push(ins?n:no);}
 return{pts,ns,ev,d,ins};}
class Gfx{
 constructor(cv,W,H){this.cv=cv;this.c=cv.getContext('2d');this.W=W;this.H=H;this.t=0;this.open=true;}
 begin(){const k=this.cv.width/this.W;this.c.setTransform(k,0,0,k,0,0);this.c.globalAlpha=1;this.c.setLineDash([]);this.c.fillStyle='#fff';this.c.fillRect(0,0,this.W,this.H);}
 st(c,w,d,a){const x=this.c;x.strokeStyle=c||C.K;x.lineWidth=w||.8;x.setLineDash(d===1?[2.6,2]:d||[]);x.globalAlpha=a==null?1:a;x.lineJoin='round';}
 L(x1,y1,x2,y2,c,w,d,a){const x=this.c;this.st(c,w,d,a);x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.setLineDash([]);x.globalAlpha=1;}
 P(p,o={}){const x=this.c;this.st(o.c,o.w,o.d,o.a);x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(p.length>2&&(o.z||!o.nz))x.closePath();if(o.f){x.fillStyle=o.f;x.fill();}if(o.c!=='no')x.stroke();x.setLineDash([]);x.globalAlpha=1;}
 S(p,o={}){const x=this.c;this.st(o.c,o.w,o.d,o.a);x.beginPath();x.moveTo(...p[0]);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;x.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]);}if(o.f){x.fillStyle=o.f;x.fill();}if(o.c!=='no')x.stroke();x.setLineDash([]);x.globalAlpha=1;}
 B(x,y,w,h,o={}){this.P([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],{z:1,...o});}
 E(x,y,rx,ry,o={}){const c=this.c;this.st(o.c,o.w,o.d,o.a);c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),o.r||0,(o.a0||0)*RD,(o.a1==null?360:o.a1)*RD,!!o.ccw);if(o.z)c.closePath();if(o.f){c.fillStyle=o.f;c.fill();}if(o.c!=='no')c.stroke();c.setLineDash([]);c.globalAlpha=1;}
 C(x,y,r,o){this.E(x,y,r,r,o);}
 dot(x,y,r,c){this.E(x,y,r||1.8,r||1.8,{c:'no',f:c||C.K});}
 /* 文字：_ 下標、^ 上標，可用 {} 包多字元 */
 T(s,x,y,z,o={}){const c=this.c;s=String(s);z=(z||9)*(this.ts||1);const seg=[];const re=/([_^])(\{[^}]*\}|.)|([^_^]+)/g;let m;while((m=re.exec(s)))seg.push(m[1]?[m[2].replace(/[{}]/g,''),m[1]]:[m[3],'']);
  const fam=o.k?'"DFKai-SB","BiauKai","標楷體","Kaiti TC","KaiTi",serif':'"Times New Roman","Liberation Serif","PMingLiU","Songti TC","Noto Serif TC","Noto Serif CJK TC",serif',fn=q=>`${o.i?'italic ':''}${o.b?'bold ':''}${q}px ${fam}`;
  let w=0;const ws=seg.map(q=>{c.font=fn(q[1]?z*.68:z);const u=c.measureText(q[0]).width;w+=u;return u;});let px=o.a==='l'?x:o.a==='r'?x-w:x-w/2;
  c.globalAlpha=o.al==null?1:o.al;c.textBaseline='middle';c.textAlign='left';if(o.bg){c.fillStyle=o.bg;c.fillRect(px-1,y-z*.55,w+2,z*1.1);}
  c.fillStyle=o.c||C.K;seg.forEach((q,i)=>{c.font=fn(q[1]?z*.68:z);c.fillText(q[0],px,y+(q[1]==='_'?z*.25:q[1]==='^'?-z*.32:0));px+=ws[i];});c.globalAlpha=1;return w;}
 hd(x,y,a,c,s){const g=this.c;s=s||6;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(-s,s*.3);g.lineTo(-s,-s*.3);g.closePath();g.fillStyle=c;g.fill();g.restore();}
 AR(x1,y1,x2,y2,c,w,s,d){c=c||C.K;const a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1);if(l<.3)return;s=Math.min(s||(w||1)*2+4.5,l);this.L(x1,y1,x2-Math.cos(a)*s*.8,y2-Math.sin(a)*s*.8,c,w||1,d);this.hd(x2,y2,a,c,s);}
 /* 光線：折線＋方向箭頭＋沿光程等時距前進的光點 */
 Y(p,o={}){const c=o.c||C.R,w=o.w||.95;if(p.length<2)return;if(!o.no)this.P(p,{c,w,d:o.d,a:o.al,nz:1});
  const L=[],ns=o.n||[];let T=0;for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);L.push([l,T]);T+=l*(ns[i]||1);}
  L.forEach((q,i)=>{const u=o.a?(o.a[i]===undefined?.55:o.a[i]):.55;if(u&&q[0]>9){const a=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0]),s=o.s||6,x=p[i][0]+Math.cos(a)*(u*q[0]+(u<1?s*.5:0)),y=p[i][1]+Math.sin(a)*(u*q[0]+(u<1?s*.5:0));this.c.globalAlpha=o.al==null?1:o.al;this.hd(x,y,a,c,s);this.c.globalAlpha=1;}});
  if(o.np||T<=0)return;const gap=o.gap||54,v=o.v||34;let s=((this.t*v+(o.ph||0))%gap+gap)%gap;const g=this.c;for(;s<T;s+=gap){let i=L.length-1;while(i&&L[i][1]>s)i--;const u=(s-L[i][1])/((ns[i]||1)*L[i][0]);if(u>1)continue;const x=M.mix(p[i][0],p[i+1][0],u),y=M.mix(p[i][1],p[i+1][1],u),r=o.r||1.45;g.globalAlpha=.35*(o.al==null?1:o.al);g.fillStyle='#ffb000';g.beginPath();g.arc(x,y,r*1.9,0,TAU);g.fill();g.globalAlpha=o.al==null?1:o.al;g.fillStyle='#ffd83a';g.strokeStyle=c;g.lineWidth=.55;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();}g.globalAlpha=1;}
 /* 尺寸線 */
 D(x1,y1,x2,y2,s,o={}){const c=o.c||C.K,a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1),z=o.z||9,mx=(x1+x2)/2+(o.dx||0),my=(y1+y2)/2+(o.dy||0);if(l<2)return;const h=Math.min(5,l*.3);this.L(x1,y1,x2,y2,c,o.w||.6);this.hd(x2,y2,a,c,h);this.hd(x1,y1,a+Math.PI,c,h);if(s)this.T(s,mx,my,z,{i:o.i!==0,c,bg:o.dy||o.dx?null:'#fff',a:o.a,b:o.b});}
 /* 夾角弧（度，畫布座標） */
 N(x,y,r,a0,a1,s,o={}){while(a1-a0>180)a1-=360;while(a1-a0<-180)a1+=360;const lo=Math.min(a0,a1),hi=Math.max(a0,a1);this.E(x,y,r,r,{a0:lo,a1:hi,c:o.c||C.K,w:o.w||.6});if(s){const m=(lo+hi)/2,k=o.k||r+7;this.T(s,x+k*M.cos(m)+(o.dx||0),y+k*M.sin(m)+(o.dy||0),o.z||9,{i:1,c:o.c});}}
 RA(x,y,a,s,c){const p=t=>[x+s*M.cos(t),y+s*M.sin(t)],u=p(a),v=p(a+90);this.P([u,[u[0]+v[0]-x,u[1]+v[1]-y],v],{c:c||C.K,w:.6,nz:1});}
 /* 透鏡外形：凸 t>0、凹 t<0 */
 lens(x,y,h,t,o={}){const c=this.c;this.st(o.c,o.w||.8,o.d);c.beginPath();if(t>0){c.moveTo(x,y-h);c.quadraticCurveTo(x+t*2,y,x,y+h);c.quadraticCurveTo(x-t*2,y,x,y-h);}else{const e=-t+1.2;c.moveTo(x-e,y-h);c.lineTo(x+e,y-h);c.quadraticCurveTo(x+2.4-e,y,x+e,y+h);c.lineTo(x-e,y+h);c.quadraticCurveTo(x-2.4+e,y,x-e,y-h);}c.fillStyle=o.f||'rgba(180,220,245,.22)';c.fill();c.stroke();c.setLineDash([]);}
 eye(x,y,s,a,c){const g=this.c;g.save();g.translate(x,y);g.rotate((a||0)*RD);g.scale(s,s);g.strokeStyle=c||C.K;g.lineWidth=1/Math.sqrt(s)*.9;g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(0,-7,7,0);g.quadraticCurveTo(0,5.5,-7,0);g.fillStyle='#fff';g.fill();g.stroke();g.beginPath();g.arc(-1,-.5,2.7,0,TAU);g.fillStyle=c||C.K;g.fill();g.beginPath();g.moveTo(-8,-3);g.quadraticCurveTo(0,-10,8,-3);g.stroke();g.restore();}
 fish(x,y,s,al,c){const g=this.c;g.save();g.globalAlpha=al==null?1:al;g.translate(x,y);g.scale(s,Math.abs(s));g.fillStyle=c||'#9aa7ad';g.strokeStyle='#333';g.lineWidth=.6;g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(-2,-7,7,-.5);g.lineTo(11,-3.5);g.lineTo(11,3.5);g.lineTo(7,.5);g.quadraticCurveTo(-2,6,-10,0);g.fill();g.stroke();g.fillStyle='#111';g.beginPath();g.arc(-6,-1,.9,0,TAU);g.fill();g.restore();}
 hatch(x1,y1,x2,y2,s,d,c){const n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/(d||4)));for(let i=0;i<=n;i++){const u=i/n,x=M.mix(x1,x2,u),y=M.mix(y1,y2,u);this.L(x,y,x+s[0],y+s[1],c||'#444',.5);}}
}
const SC={};
/* 場景定義：c 說明、p 可調參數、o [低,高,週期] 第一個參數來回變化、d 繪圖、r 讀數 */
function F(id,o){SC[id]=o;o.p=o.p||{};}
const init=s=>{const P={};for(const k in s.p)P[k]=s.p[k].opt?s.p[k].v:s.p[k][2];return P;};
function auto(s,P,t){if(!s.o)return;if(typeof s.o==='function')return s.o(P,t);const k=Object.keys(s.p)[0],i=s.p[k][2],u=Math.sin(t*TAU/(s.o[2]||9));P[k]=u>0?M.mix(i,s.o[1],u):M.mix(i,s.o[0],-u);}
window.OP={M,C,F,SC,trace,poly,exit,nrm,dot,Gfx,init,auto,TAU};
})();
