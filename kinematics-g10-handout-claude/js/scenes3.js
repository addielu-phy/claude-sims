/* 第一、三單元與歷屆試題的詳解模擬（Claude 製作） */
(function(){'use strict';
const{C,ff,f2,line,arrow,txt,dot,circ,kin}=KIN,{F,SC,M:Mx}=OP,sq=Math.sqrt,PI=Math.PI;
const ok=(c,s)=>c?`<br><span class="ok">${s}</span>`:'',at=(t,e)=>t>=e-1e-6,nr=(t,e,d=1e-6)=>Math.abs(t-e)<d,gap=s=>`<span class="note">${s}</span>`;
const V=o=>Object.assign({dir:'v',xs:'y',xl:'高度 y',ul:'m'},o);
/* a–t 為折線時的精確積分 */
const fromA=(D,v0,x0)=>t=>{let x=x0,v=v0,a=D[0][1];for(let i=0;i<D.length-1;i++){const[t0,a0]=D[i],[t1,a1]=D[i+1],h=t1-t0;if(h<=0)continue;const k=(a1-a0)/h,u=Math.min(t,t1)-t0;if(u<=0&&i)break;const uu=Math.max(0,u);x+=v*uu+a0*uu*uu/2+k*uu**3/6;v+=a0*uu+k*uu*uu/2;a=a0+k*uu;if(t<=t1)break;}return{x,v,a}};
/* 路徑長（數值） */
const path=(b,t)=>{let s=0,p=b.at(0).x;const n=Math.max(1,Math.ceil(600*t/(b._T||10)));for(let i=1;i<=n;i++){const q=b.at(t*i/n).x;s+=Math.abs(q-p);p=q}return s};
const K=(id,mk,o={})=>kin(id,{am:1,...o,make:mk});
const one=(nm,o)=>[{nm,col:'k',x0:0,v0:0,...o}];
const xva=(S,u='m')=>`<i>x</i> = <b>${ff(S[0].x,2)}</b> ${u}，<i>v</i> = <b>${ff(S[0].v,2)}</b> ${u}/s，<i>a</i> = <b>${ff(S[0].a,2)}</b> ${u}/s²`;

/* ===== 第一單元 例題 ===== */
K('ae1',()=>({T:4,bodies:one('質點',{x0:3,v0:-4,a:4}),pts:[{x:0,l:'原點'}],ev:[[1,'離原點最近'],[4,'t = 4 s']],marks:[[1,'']],
 out:(t,S,p,M)=>xva(S)+(t>0?`<br>位移 ${ff(S[0].x-3,2)} m、路徑長 ${ff(path(M.B[0],t),2)} m`:'')+ok(nr(t,1),'v = 0，x = +1 m，離原點最近')+ok(at(t,4),'平均速度 16/4 = +4 m/s，平均速率 (2 + 18)/4 = 5 m/s')}));
K('ae2',()=>({T:3,bodies:one('物體',{fn:t=>({x:2*t+t*t+t**3/6,v:2+2*t+t*t/2,a:t+2})}),area:true,ev:[[3,'t = 3 s']],
 out:(t,S)=>xva(S)+ok(at(t,3),'v = 2 + 10.5 = 12.5 m/s；平均速度 19.5/3 = 6.5 m/s')}),{gm:'v'});
K('ae3',()=>({T:12,bodies:one('物體',{ph:[[6,2],[0,3],[-4,5],[4,2],[0,1e9]]}),area:true,ev:[[7,'7 s'],[8,'8 s（反向）'],[10,'10 s']],marks:[[8,'']],
 out:(t,S,p,M)=>xva(S)+`<br>路徑長 ${ff(path(M.B[0],t),1)} m`+ok(nr(t,7),'平均加速度 (4 − 0)/7 = 4/7 m/s²')+ok(nr(t,8),'v = 0 開始反向，正向最大位移 66 m')+ok(nr(t,10),'平均速度 58/10 = 5.8 m/s，平均速率 74/10 = 7.4 m/s')}),{gm:'v'});
K('ae4',()=>({T:7,bodies:one('質點',{fn:t=>({x:18*t+3*t*t-t**3/2,v:18+6*t-1.5*t*t,a:6-3*t})}),area:true,ev:[[2,'a = 0'],[4,'4 s'],[6,'6 s']],marks:[[2,''],[6,'']],
 out:(t,S)=>xva(S)+ok(nr(t,2),'a 由正變負，速度最大：24 m/s')+ok(nr(t,4),'v = 18 m/s')+ok(nr(t,6),'v = 0，位移最大 108 m；4～6 s 平均加速度 (0 − 18)/2 = −9 m/s²')}),{gm:'v'});
/* ===== 補充習題(一) ===== */
F('s_a1',{c:'太極圖路徑',W:260,H:270,play:1,p:{s:[0,3,0,.005,'行進','',P=>Mx.f(P.s/3*100,0)+'%']},o:(P,t)=>{P.s=3*Math.min(1,(t%10)/8.5)},t0:P=>P.s>=2.99?0:P.s/3*8.5,d:(g,P)=>{g.c.save();g.c.scale(3.35,3.35);const ts=g.ts;g.ts=1;SC['6_2'].d(g,P);g.ts=ts;g.c.restore()},
 r:P=>{const L=P.s*PI;const cx=0;let d;const s=P.s;if(s<=1)d=2*Math.sin(s*PI/2);else if(s<=1.5){const a=(270-360*(s-1))*PI/180;d=Math.hypot(.5*Math.cos(a),1.5-.5*Math.sin(a))}else if(s<=2){const a=(-90+360*(s-1.5))*PI/180;d=Math.hypot(.5*Math.cos(a),.5-.5*Math.sin(a))}else d=2*Math.sin((s-2)*PI/2);return`路徑長 = <b>${Mx.f(s,2)} πR</b>　位移量值 = <b>${Mx.f(d,2)} R</b>`+ok(s>=2.999,'到達 C：路徑長 3πR，位移 2R')}});
const trip=(v1,t1,v2,t2,d)=>({T:t1+t2,bodies:one('人',{ph:[[0,t1,v1],[0,t2,-v2],[0,1e9,0]]}),pts:[{x:d,l:'山上',al:'right'}],ul:'km',vu:'km/h',tu:'h',ev:[[t1,'到山上']]});
kin('a2',{make:()=>({...trip(6,2,12,1,12),out:(t,S,p,M)=>`<i>x</i> = <b>${ff(S[0].x,2)}</b> km　已走路程 ${ff(path(M.B[0],t),1)} km`+ok(at(t,3),'全程 24 km ÷ 3 h = 8 km/h，答 (D)')+gap('　（取小徑長 12 km）')})});
kin('a3',{make:()=>({...trip(3,2,6,1,6),out:(t,S,p,M)=>`<i>x</i> = <b>${ff(S[0].x,2)}</b> km　已走路程 ${ff(path(M.B[0],t),1)} km`+ok(at(t,3),'全程 12 ÷ 3 = 4 km/h，下山 6 km/h，比值 2/3，答 (E)')+gap('　（取單程 6 km、下山 1 h）')})});
K('a4',()=>({T:4,bodies:one('物體',{fn:t=>({x:2*t*t-t**3/6,v:4*t-t*t/2,a:4-t})}),ev:[[4,'a = 0']],out:(t,S)=>xva(S)+'<br>'+gap('a 一直變小（但仍為正），v 卻一直變大。')+ok(at(t,4),'a 減到 0 時速度最大，不是 a 最大時')}),{gm:'v'});
K('a5',()=>V({T:4,bodies:one('球',{v0:20,a:-10,land:true}),ev:[[2,'最高點']],out:(t,S)=>`<i>v</i> = <b>${ff(S[0].v,2)}</b> m/s，<i>a</i> = <b>−10</b> m/s²`+ok(nr(t,2),'最高點 v = 0，但 a 仍為 −10 m/s²')}),{gm:'v'});
kin('a6',{gm:'v',sl:[{k:'v0',l:'初速 <i>v</i>₀',min:-8,max:8,st:1,v:8,u:' m/s'},{k:'a',l:'加速度 <i>a</i>',min:-3,max:3,st:.5,v:-2,u:' m/s²'}],make:p=>({T:4,wr:[-60,60],bodies:one('物體（向東為正）',p),
 out:(t,S,p)=>{const v=S[0].v,k=v*p.a;return`<i>v</i> = <b>${ff(v,2)}</b> m/s，<i>a</i> = <b>${ff(p.a,2)}</b> m/s²　→　`+(Math.abs(v)<.05?'瞬時靜止':k>1e-9?'<span class="ok">v、a 同向：愈來愈快</span>':k<-1e-9?'<span class="no">v、a 反向：愈來愈慢</span>':'等速')}})});
kin('a7',{make:()=>({T:10,bodies:one('物體',{x0:5,ph:[[0,5,2],[0,2,0],[0,2,-15],[0,1,15],[0,1e9,0]]}),ev:[[5,'5 s'],[9,'9 s'],[10,'10 s']],
 out:(t,S,p,M)=>`<i>x</i> = <b>${ff(S[0].x,2)}</b> m　位移 ${ff(S[0].x-5,2)} m　路徑長 ${ff(path(M.B[0],t),1)} m`+ok(nr(t,5),'位移 10 m，平均速度 2 m/s')+ok(at(t,10),'位移 −5 m、平均速度 −0.5 m/s；路徑長 55 m、平均速率 5.5 m/s')})});
kin('a8',{make:()=>({T:25,bodies:[{nm:'甲',col:'neg',x0:0,ph:[[0,10,0],[0,1e9,2]]},{nm:'乙',col:'pos',x0:0,v0:1},{nm:'丙',col:'ok',x0:10,v0:.5}],pts:[{x:20,l:'A'}],ev:[[20,'同時經過 A']],marks:[[20,'']],
 out:(t,S)=>`速度：甲 <b>${ff(S[0].v,1)}</b>、乙 <b>${ff(S[1].v,1)}</b>、丙 <b>${ff(S[2].v,1)}</b> m/s`+ok(nr(t,20),'經過 A 時甲的斜率最大（2 m/s），答 (A)')})});
K('a9',()=>({T:10,bodies:[{nm:'甲',col:'neg',fn:t=>({x:t*t,v:2*t,a:2})},{nm:'乙',col:'ok',v0:10},{nm:'丙',col:'pos',v0:20,a:-2}],ev:[[10,'相遇']],
 out:(t,S)=>`速度：甲 <b>${ff(S[0].v,1)}</b>、乙 <b>${ff(S[1].v,1)}</b>、丙 <b>${ff(S[2].v,1)}</b> m/s`+ok(at(t,10),'甲愈來愈快、乙等速、丙愈來愈慢：BCDE')+gap('　（取一組符合圖形的數據）')}));
K('a10',()=>({T:4,wr:[0,2],bodies:one('物體',{fn:t=>({x:.75+.25*(t-2)**2,v:.5*(t-2),a:.5})}),yrx:[0,2],ev:[[1,'1 s'],[2,'2 s'],[3,'3 s']],
 out:(t,S)=>`<i>x</i> = <b>${ff(S[0].x,2)}</b> m，<i>v</i> = <b>${ff(S[0].v,2)}</b> m/s`+ok(nr(t,1),'x(1 s) = 1.0 m')+ok(nr(t,2),'圖形最低點，斜率 0：v = 0')+ok(nr(t,3),'x(3 s) = 1.0 m，與 1 s 時相同；切線斜率 0.5 m/s')+gap('　（1 s 以後用拋物線近似）')}));
K('a11',()=>({T:9,bodies:one('物體',{fn:t=>{const w=PI/4;return{x:5*Math.sin(w*t),v:5*w*Math.cos(w*t),a:-5*w*w*Math.sin(w*t)}}}),marks:[[2,'B'],[4,'C'],[6,'D'],[8,'E']],ev:[[3,'BC 段'],[5,'CD 段'],[7,'DE 段']],
 out:(t,S)=>{const n=['AB','BC','CD','DE','EF'][Math.min(4,Math.floor(t/2+1e-9))];const s=x=>Math.abs(x)<.05?'0':x>0?'正':'負';return`<b>${n} 段</b>：速度為 <b>${s(S[0].v)}</b>，加速度為 <b>${s(S[0].a)}</b>`+ok(n==='CD'&&S[0].v<-.05&&S[0].a>.05,'速度負、加速度正，答 (C)')+gap('　（用正弦曲線代表圖形）')}}));
K('a12',()=>({T:4,area:true,bodies:one('物體',{v0:-5,a:2.5}),pts:[{x:0,l:'出發點'}],ev:[[2,'t = 2 s'],[4,'t = 4 s']],marks:[[2,'']],
 out:(t,S)=>xva(S)+ok(nr(t,2),'v = 0，在出發點左方 5 m，負向最遠')+ok(at(t,4),'回到出發點（位移 0）')}),{gm:'v'});
K('a13',()=>({T:8,area:true,bodies:one('物體',{v0:2,a:-1}),ev:[[2,'v = 0'],[8,'v = −6']],out:(t,S,p,M)=>xva(S)+`<br>路徑長 ${ff(path(M.B[0],t),2)} m`+ok(at(t,8),'平均速度量值 16/8 = 2，平均速率 20/8 = 2.5，比值 4/5')+gap('　（取 a = −1 m/s²）')}),{gm:'v'});
K('a14',()=>({T:10,area:true,bodies:one('質點',{ph:[[4,1],[0,1],[-4,2],[0,2],[4,3],[-8,1],[0,1e9]]}),ev:[[3,'第一次反向'],[7,'第二次反向'],[10,'10 s']],marks:[[3,''],[7,'']],
 out:(t,S,p,M)=>xva(S)+`<br>路徑長 ${ff(path(M.B[0],t),1)} m`+ok(nr(t,3),'前進 8 m 後反向')+ok(nr(t,7),'後退 12 m 後反向')+ok(at(t,10),'位移 8 − 12 + 12 = +8 m，路徑長 32 m')}),{gm:'v'});
K('a15',()=>({T:8,area:true,bodies:one('質點',{fn:t=>{const w=PI/4;return{x:4/w*(1-Math.cos(w*t)),v:4*Math.sin(w*t),a:4*w*Math.cos(w*t)}}}),ev:[[1,'T/8'],[2,'T/4'],[4,'T/2'],[6,'3T/4'],[7,'7T/8']],
 out:(t,S)=>`<i>t</i>/T = ${ff(t/8,3)}　`+xva(S)+ok(nr(t,2)||nr(t,6),'T/4 與 3T/4 都在 x = 5.09 m')+ok(nr(t,1)||nr(t,7),'T/8 與 7T/8 都在 x = 1.49 m')+ok(nr(t,4),'v = 0，加速度量值最大')+gap('　（取 T = 8 s、最大速度 4 m/s）')}),{gm:'v'});
K('a16',()=>({T:6,area:true,bodies:one('火箭車',{ph:[[60,5],[-300,1],[0,1e9]]}),ev:[[5,'最高速'],[6,'停止']],out:(t,S)=>xva(S)+ok(nr(t,5),'300/5 = 60 m/s²')+ok(at(t,6),'300/1 = 300 m/s²（約 30 g）')}),{gm:'v'});
K('a17',()=>({T:10,bodies:one('滑車（向東為正）',{v0:4,a:-.6}),ev:[[4/.6,'瞬時靜止'],[10,'10 s']],out:(t,S)=>xva(S)+ok(at(t,10),'v = −2 m/s（向西）；a = (−2 − 4)/10 = −0.6 m/s²，答 (B)')}),{gm:'v'});
K('a18',()=>({T:6.6,bodies:one('跑車',{fn:t=>({x:.27778*t*t+.0010288*t**5,v:.55556*t+.005144*t**4,a:.55556+.020576*t**3})}),ev:[[6,'t = 6 s']],marks:[[6,'P']],
 out:(t,S)=>xva(S)+ok(nr(t,6,1e-4),'P 點切線斜率 10/(6 − 4) = 5 m/s²，答 (C)')+gap('　（曲線為符合題圖切線的近似）'),
 extra:(g,o)=>{}}),{gm:'v'});
K('a19',()=>({T:12,area:true,bodies:one('物體',{v0:10,a:-5/3}),ev:[[6,'v = 0'],[10,'10 s']],marks:[[6,'']],out:(t,S)=>{const v=S[0].v;return xva(S)+`<br>v、a ${Math.abs(v)<.02?'：此刻 v = 0':v>0?'反向（減速）':'同向（加速）'}`+ok(nr(t,6),'正向最大位移 ½ × 6 × 10 = 30 m，a 仍為 −5/3 m/s²')}}),{gm:'v'});
K('a20',()=>({T:10,bodies:[{nm:'甲',col:'neg',fn:t=>({x:t**3/30,v:t*t/10,a:t/5})},{nm:'乙',col:'ok',a:1},{nm:'丙',col:'pos',fn:t=>({x:t*t-t**3/30,v:2*t-t*t/10,a:2-t/5})}],ev:[[10,'t 時刻']],
 out:(t,S)=>`位移：甲 <b>${ff(S[0].x,1)}</b>、乙 <b>${ff(S[1].x,1)}</b>、丙 <b>${ff(S[2].x,1)}</b> m　加速度：${S.map(s=>ff(s.a,1)).join('、')} m/s²`+ok(at(t,10),'速度相同；丙在最前面；加速度 甲 > 乙 > 丙')+gap('　（取一組符合圖形的數據）')}),{gm:'v'});
K('a21',()=>({T:25,bodies:[{nm:'甲車',col:'ok',a:2},{nm:'乙車',col:'k',v0:20}],ev:[[10,'同速'],[20,'追上'],[25,'25 s']],marks:[[10,''],[20,'']],
 out:(t,S)=>`甲 ${ff(S[0].x,1)} m、乙 ${ff(S[1].x,1)} m　甲 − 乙 = <b>${ff(S[0].x-S[1].x,1)} m</b>`+ok(nr(t,10),'速率都是 20 m/s，相距 100 m（甲在後）')+ok(at(t,25),'甲超前 625 − 500 = 125 m，不是 150 m')}),{gm:'v'});
{const D=[[0,0],[2,20],[3,20],[4,0],[5,0],[7,-20],[9,-20],[12,0]];K('a22',()=>({T:12,area:true,bodies:one('質點',{fn:fromA(D,10,0)}),ev:[[4,'4 s'],[7,'7 s'],[9,'9 s'],[12,'12 s']],marks:[[9,'v = 0']],
 out:(t,S)=>xva(S)+ok(nr(t,4),'v = 10 + 50 = 60 m/s')+ok(nr(t,7),'v = 60 − 20 = 40 m/s')+ok(nr(t,9),'v = 40 − 40 = 0，位移最大，答 (D)')}),{gm:'v'});}
K('a23',()=>({T:4,area:true,bodies:one('物體',{v0:4,ph:[[2,1],[0,1],[-1,2],[0,1e9]]}),ev:[[1,'1 s'],[2,'2 s'],[3,'3 s'],[4,'4 s']],
 out:(t,S)=>xva(S)+ok(nr(t,1),'1 秒內位移 5 m')+ok(nr(t,2),'2 秒內位移 11 m，平均速度 5.5 m/s，答 (C)')+ok(nr(t,3),'v = 5 m/s')+ok(at(t,4),'v = 4 m/s，與初速相同，平均加速度 0')}),{gm:'v'});
K('a24',()=>({T:8,area:true,bodies:one('質點',{ph:[[5,4],[-10,4],[0,1e9]]}),pts:[{x:60,l:'最遠'}],ev:[[4,'4 s'],[6,'v = 0'],[8,'8 s']],marks:[[6,'']],out:(t,S)=>xva(S)+ok(nr(t,4),'v = 20 m/s，x = 40 m')+ok(nr(t,6),'v = 0，x = 60 m 最遠，答 (A)')+ok(at(t,8),'退回 x = 40 m')}),{gm:'v'});
K('a25',()=>({T:7,area:true,bodies:one('質點',{ph:[[1,1],[-1,2],[1,2],[-1,2],[0,1e9]]}),ev:[[1,'1 s'],[2,'2 s'],[3,'3 s'],[7,'7 s']],marks:[[2,''],[3,'']],
 out:(t,S,p,M)=>xva(S)+`<br>路徑長 ${ff(path(M.B[0],t),2)} m`+ok(nr(t,1),'v 達最大，方向沒變')+ok(nr(t,3),'第 3 秒內 v 由 0 變 −1：速率變大')+ok(at(t,7),'位移 +0.5 m（正值）')}),{gm:'v'});
K('a26',()=>({T:5,bodies:one('質點',{x0:3,v0:12,a:-4}),ev:[[3,'最遠'],[5,'5 s']],marks:[[3,'']],out:(t,S,p,M)=>xva(S)+`<br>路徑長 ${ff(path(M.B[0],t),2)} m`+ok(nr(t,3),'v = 0，x = 21 m，已走 18 m')+ok(at(t,5),'(18 + 8)/5 = 5.2 m/s，答 (A)')}));
K('a27',()=>({T:2.5,bodies:one('物體',{x0:1,v0:-2,a:2}),pts:[{x:1,l:'出發點'}],ev:[[1,'v = 0'],[2,'2 s']],out:(t,S,p,M)=>xva(S)+`<br>路徑長 ${ff(path(M.B[0],t),2)} m`+ok(nr(t,2),'回到 x = 1 m（出發點），v = 2 m/s，答 (E)')}));
K('a28',()=>({T:3,bodies:one('物體',{fn:t=>({x:t**3+2*t*t-3*t+4,v:3*t*t+4*t-3,a:6*t+4})}),ev:[[1,'1 s'],[3,'3 s']],marks:[[1,'']],out:(t,S)=>xva(S)+ok(nr(t,1),'x = 4 m，v = 4 m/s')+ok(at(t,3),'x = 40 m，v = 36 m/s，a = 22 m/s²')}));
K('a29',()=>({T:3.5,area:true,bodies:one('質點',{x0:-2,v0:-3,a:2}),pts:[{x:-2,l:'出發點'}],ev:[[1.5,'v = 0'],[2,'2 s'],[3,'回出發點']],marks:[[1.5,''],[3,'']],out:(t,S,p,M)=>xva(S)+`<br>距出發點 ${ff(Math.abs(S[0].x+2),2)} m，路徑長 ${ff(path(M.B[0],t),2)} m`+ok(nr(t,1.5),'反向前最遠 9/4 m，時刻 3/2 s')+ok(nr(t,2),'平均速率 2.5/2 = 1.25 m/s')+ok(nr(t,3),'t = 3 s 再次通過出發點')}));
K('a30',()=>({T:3,area:true,bodies:one('質點',{fn:t=>({x:t**3/3-t*t/2-2*t-2,v:t*t-t-2,a:2*t-1})}),pts:[{x:-2,l:'出發點'}],ev:[[.5,'a = 0'],[2,'v = 0']],marks:[[2,'']],out:(t,S)=>xva(S)+`<br>距出發點 ${ff(Math.abs(S[0].x+2),3)} m`+ok(nr(t,2),'v = 0 開始反向；距出發點 10/3 m；平均速率 (10/3)/2 = 5/3 m/s')}));

/* ===== 第三單元 相對運動 ===== */
const brake=(id,va,vb,a,need,d0,rng)=>kin(id,{sl:[{k:'d',l:'發現時距離 <i>d</i>',min:rng[0],max:rng[1],st:.5,v:d0,u:' m'}],make:p=>{const te=(va-vb)/a,T=te*1.5;return{T:Math.min(T,va/a),bodies:[{nm:'甲',col:'pos',x0:0,v0:va,a:-a},{nm:'乙',col:'neg',x0:p.d,v0:vb}],ev:[[te,'兩車同速']],marks:[[te,'']],
 out:(t,S)=>{const m=p.d-need;return`兩車距離 <b>${ff(S[1].x-S[0].x,2)} m</b>，甲對乙速度 <b>${ff(S[0].v-S[1].v,2)} m/s</b>　最近 ${ff(m,2)} m`+(m<-1e-9?'　<span class="no">會撞上</span>':m<1e-9?'　<span class="ok">恰好碰到</span>':'　<span class="ok">不相撞</span>')+'<br>'+gap(`d 至少要大於 ${ff(need,1)} m`)}}}});
brake('ce1',10,4,2,9,12,[5,16]);
const lift=(id,a0,rng,h,fix)=>kin(id,{sl:fix?undefined:[{k:'a',l:'電梯向上加速度 <i>a</i>',min:rng[0],max:rng[1],st:1,v:a0,u:' m/s²'}],make:p=>{const a=fix||p.a,T=sq(2*h/(10+a)),u=3;return V({T,lanes:3,varr:false,bodies:[{nm:'頂板',col:'mute',x0:h,v0:u,a,lane:0},{nm:'物體',col:'pos',x0:h,v0:u,a:-10,lane:1},{nm:'地板',col:'neg',x0:0,v0:u,a,lane:2}],ev:[[T,'碰到地板']],
 out:(t,S)=>`物體離地板 <b>${ff(S[1].x-S[2].x,2)} m</b>，相對速度 ${ff(S[1].v-S[2].v,2)} m/s`+ok(at(t,T),`歷時 ${ff(T,3)} s = √(2h/(g + a)) = √(${ff(2*h,1)}/${ff(10+a,1)})`)+gap(`　（取 h = ${ff(h,1)} m、g = 10、脫落時電梯上升 3 m/s）`)})}});
lift('ce2',2,[0,10],3);
kin('c1',{make:()=>({T:90,bodies:[{nm:'站在扶梯上',col:'neg',v0:.3,ph:[[0,60,.3],[0,1e9,0]]},{nm:'停電時步行',col:'k',ph:[[0,90,.2],[0,1e9,0]]},{nm:'在扶梯上步行',col:'pos',ph:[[0,36,.5],[0,1e9,0]]}],wr:[-2.4,20],pts:[{x:18,l:'樓上',al:'left'}],ev:[[36,'36 s'],[60,'60 s'],[90,'90 s']],
 out:(t,S)=>`位置：${S.map(s=>ff(s.x,1)).join('、')} m`+ok(nr(t,36,.05),'邊走邊搭的人 36 s 到樓上')+gap('　（取扶梯長 18 m：速率 0.3、0.2、0.5 m/s）')})});
kin('c2',{make:()=>({T:10,bodies:one('船',{ph:[[0,2,8],[0,8,-2],[0,1e9,0]]}),pts:[{x:16,l:'下游',al:'right'}],ev:[[2,'到下游'],[10,'回上游']],out:(t,S,p,M)=>`<i>x</i> = <b>${ff(S[0].x,1)} m</b>，對岸速率 ${ff(Math.abs(S[0].v),1)} m/s`+ok(at(t,10),'來回 32 m 用 10 s，平均速率 3.2 m/s，答 (C)')+gap('　（取兩地相距 16 m）')})});
kin('c3',{sl:[{k:'a',l:'船對水 <i>v</i>₁',min:4,max:10,st:.5,v:5,u:' m/s'},{k:'b',l:'水流 <i>v</i>₂',min:0,max:3.5,st:.5,v:3,u:' m/s'}],make:p=>{const d=48,t1=d/(p.a+p.b),t2=d/(p.a-p.b);return{T:t1+t2,bodies:one('船',{ph:[[0,t1,p.a+p.b],[0,t2,p.b-p.a],[0,1e9,0]]}),pts:[{x:d,l:'乙地（下游）',al:'right'}],ev:[[t1,'到乙地']],
 out:(t,S)=>`順流 ${ff(t1,2)} s、逆流 ${ff(t2,2)} s，往返 <b>${ff(t1+t2,2)} s</b>；公式 2v₁d/(v₁² − v₂²) = ${ff(2*p.a*d/(p.a**2-p.b**2),2)} s<br>平均速率 <b>${ff(2*d/(t1+t2),2)}</b> m/s = (v₁² − v₂²)/v₁ = ${ff((p.a**2-p.b**2)/p.a,2)}`+gap('　（取 d = 48 m）')}}});
brake('c4',16,6,2,25,30,[15,35]);
kin('c5',{make:()=>({T:10,bodies:[{nm:'人',col:'pos',v0:6},{nm:'車',col:'neg',x0:25,a:1}],ev:[[6,'同速']],marks:[[6,'']],out:(t,S)=>`人車距離 <b>${ff(S[1].x-S[0].x,2)} m</b>，車速 ${ff(S[1].v,2)} m/s`+ok(nr(t,6),'車速 = 6 m/s 時最近（7 m），答 (A)')})});
kin('c6',{sl:[{k:'a',l:'乙車減速度',min:1,max:5,st:.5,v:3,u:' m/s²'}],make:p=>{const tb=20/p.a,sB=200/p.a;return{T:Math.max(15,tb)+.5,bodies:[{nm:'甲',col:'pos',v0:30,ph:[[-2,15],[0,1e9,0]]},{nm:'乙',col:'neg',x0:300,v0:-20,ph:[[p.a,tb],[0,1e9,0]]}],pts:[{x:225,l:'甲停止處'}],ev:[[15,'甲停'],[tb,'乙停']],
 out:(t,S)=>{const g=S[1].x-S[0].x;return`甲煞停 225 m、乙煞停 ${ff(sB,1)} m，合計 <b>${ff(225+sB,1)} m</b>　`+(225+sB<=300?'<span class="ok">≤ 300 m，不相撞</span>':'<span class="no">＞ 300 m，會相撞</span>')+`<br>目前兩車距離 ${ff(g,1)} m`+(g<0?' <span class="no">（已相撞，圖上只畫出沒有碰撞時的位置）</span>':'')}}}});
kin('c7',{make:()=>({T:8,bodies:[{nm:'A',col:'pos',v0:1,a:1},{nm:'B',col:'neg',x0:10,v0:-3,a:2}],ev:[[4,'同速']],marks:[[4,'']],out:(t,S)=>`距離 <b>${ff(S[1].x-S[0].x,2)} m</b>，v<sub>A</sub> = ${ff(S[0].v,2)}、v<sub>B</sub> = ${ff(S[1].v,2)} m/s`+ok(nr(t,4),'t = 4 s 時同速（5 m/s），最近 2 m')})});
kin('c8',{sl:[{k:'u',l:'氣球上升速度 <i>u</i>',min:2,max:30,st:1,v:10,u:' m/s'}],make:p=>{const h=280-8*p.u;return V({T:8.2,lanes:2,bodies:[{nm:'A',col:'k',x0:h,v0:p.u+5,a:-10,land:true},{nm:'氣球',col:'neg',x0:h,v0:p.u,box:1}],ev:[[8,'A 落地']],
 out:(t,S)=>`A ${ff(S[0].x,1)} m，氣球 <b>${ff(S[1].x,1)} m</b>　（脫離高度 ${ff(h,0)} m）`+ok(at(t,8),'不論 u 多少，A 落地時氣球都在 280 m，答 (A)')})}});
lift('c9',0,null,5,30);
kin('c10',{nog:0,sl:[{k:'k',l:'電梯向下加速度 ÷ <i>g</i>',min:0,max:.9,st:.01,v:.67}],make:p=>{const h=5,g2=10*(1-p.k),T1=1,T2=sq(2*h/g2);return V({T:T2,lanes:2,xl:'離地板高度',bodies:[{nm:'電梯靜止',col:'neg',x0:h,a:-10,land:true},{nm:'電梯加速',col:'pos',x0:h,a:-g2,land:true}],ev:[[T1,'1 s'],[T2,'落到地板']],
 out:()=>`落下時間 1 s 與 <b>${ff(T2,3)} s</b>，比值 ${ff(T2,3)}`+ok(Math.abs(p.k-.667)<.006,'比值 √3 = 1.732 時，電梯加速度是 g 的 2/3（向下）')+gap('　（以電梯為參考系，取高 5 m）')})}});
kin('c11',{sl:[{k:'v',l:'初速 <i>v</i>₀',min:2,max:10,st:1,v:5,u:' m/s'}],make:p=>{const H=40,T=(-p.v+sq(p.v*p.v+20*H))/10;return V({T,lanes:2,bld:H,bodies:[{nm:'A 上拋',col:'pos',x0:H,v0:p.v,a:-10},{nm:'B 下拋',col:'neg',x0:H,v0:-p.v,a:-10}],out:(t,S)=>`相距 <b>${ff(S[0].x-S[1].x,2)} m</b> = 2 × ${p.v} × ${ff(t,2)}`+gap('　（塔高 40 m；B 著地前）')})}});
const duel=(id,h,va,vb,tm,s)=>kin(id,{make:()=>V({T:tm*1.12,lanes:2,bodies:[{nm:'A',col:'pos',x0:h,v0:-va,a:-10,land:true},{nm:'B',col:'neg',x0:0,v0:vb,a:-10}],ev:[[tm/2,'一半時間'],[tm,'相遇']],marks:[[tm,'相遇']],
 out:(t,S)=>`高度 ${ff(S[0].x,2)}、${ff(S[1].x,2)} m　速度 ${ff(S[0].v,1)}、${ff(S[1].v,1)} m/s　相對速度 <b>${ff(S[0].v-S[1].v,1)} m/s</b>`+ok(nr(t,tm),s)})});
duel('c12',40,2,18,2,'2 s 時在 16 m 相遇，高爾夫球速度 2 m/s 向下：ACE');
duel('c13',60,5,25,2,'2 s 時在 30 m 相遇，A 25 m/s 向下、B 5 m/s 向上：BC');

/* ===== 學測 ===== */
K('g1',()=>({T:2,bodies:one('溜溜球（擲出方向為正）',{v0:1,a:-1}),ev:[[1,'最遠'],[2,'回到手中']],out:(t,S)=>xva(S)+ok(at(t,2),'位移 0；Δv = −1 − 1 = −2 m/s，平均加速度量值 1 m/s²，答 (B)')+gap('　（以等加速度代表，平均值與過程無關）')}),{gm:'v'});
kin('g2',{sl:[{k:'v',l:'車速',min:20,max:110,st:5,v:50,u:' km/h'}],make:p=>({T:.5,bodies:one('後車',{v0:p.v/3.6}),wr:[-1,16],out:(t,S)=>`前進 <b>${ff(S[0].x,2)} m</b>`+ok(at(t,.5)&&p.v===50,'50 km/h = 13.9 m/s，0.5 s 前進 6.9 m ≈ 7 m，答 (B)')})});
K('g3',()=>({T:6,area:true,bodies:one('質點',{v0:4,ph:[[-2,3],[2/3,3],[0,1e9]]}),ev:[[2,'2 s'],[3,'3 s'],[6,'6 s']],marks:[[2,'']],out:(t,S,p,M)=>{const L=path(M.B[0],t);return`位移 <b>${ff(S[0].x,2)} m</b>　路徑長 <b>${ff(L,2)} m</b>`+ok(nr(t,2),'0～2 s：一直前進，位移 = 路徑長 = 4 m')+ok(nr(t,3),'0～3 s：位移 3 m ＜ 路徑長 5 m，答 (D)')+ok(at(t,6),'0～6 s：位移 0，路徑長 8 m')}}),{gm:'v'});
K('g4',()=>({T:6,area:true,bodies:one('汽車',{ph:[[0,2,3],[.75,4],[0,1e9]]}),ev:[[2,'2 s'],[6,'6 s']],out:(t,S)=>xva(S)+ok(nr(t,2),'3 × 2 = 6 m')+ok(at(t,6),'6 + (3 + 6)/2 × 4 = 24 m，答 (D)')}),{gm:'v'});
kin('g5',{make:()=>({T:8,bodies:one('質點',{ph:[[0,1,2],[0,2,-2],[0,2,2],[0,2,-2],[0,1,2]]}),ev:[[1,'x = 2'],[3,'x = −2'],[4,'一週期']],marks:[[4,'']],out:(t,S)=>`<i>x</i> = <b>${ff(S[0].x,2)} m</b>，速率 ${Math.abs(Math.abs(S[0].x)-2)<.02?'（轉向瞬間）':'<b>2 m/s</b>'}`+ok(nr(t,4),'一個週期後回到原位置：位移 0，平均速度 0')})});
K('g6',()=>({T:6,bodies:[{nm:'甲',col:'pos',v0:1},{nm:'乙',col:'neg',ph:[[.5,4],[0,1e9]]},{nm:'丙',col:'ok',a:.2}],ev:[[5,'t = 5 s']],marks:[[5,'']],out:(t,S)=>`加速度：甲 <b>${ff(S[0].a,1)}</b>、乙 <b>${ff(S[1].a,1)}</b>、丙 <b>${ff(S[2].a,1)}</b> m/s²`+ok(nr(t,5),'甲 = 乙 = 0 ＜ 丙 = 0.2，答 (A)')}),{gm:'a'});
K('g7',p=>({T:6+p.t0,area:true,wr:[-1,16],bodies:one('電梯',{ph:[[1,2],[0,p.t0],[-.5,4],[0,1e9]]}),pts:[{x:12,l:'一樓'}],marks:[[2,''],[2+p.t0,'']],out:(t,S)=>`下降 <b>${ff(S[0].x,2)} m</b>`+(at(t,6+p.t0)?(Math.abs(S[0].x-12)<1e-6?ok(1,'t₀ = 3.0 s 時恰為 12 m，答 (B)'):`<br><span class="no">總距離 ${ff(S[0].x,1)} m，不是 12 m</span>`):'')}),{gm:'v',sl:[{k:'t0',l:'等速時間 <i>t</i>₀',min:2.5,max:4.5,st:.5,v:3,u:' s'}]});
kin('g8',{make:()=>({T:95,ul:'km',vu:'km/s',bodies:[{nm:'P 波',col:'pos',v0:6},{nm:'S 波',col:'neg',v0:4}],wr:[-20,400],pts:[{x:120,l:'甲站'},{x:360,l:'乙站'}],ev:[[20,'P 到甲'],[30,'S 到甲'],[60,'P 到乙'],[90,'S 到乙']],marks:[[20,''],[30,''],[60,''],[90,'']],yrx:[0,400],
 out:(t,S)=>`P 波 ${ff(S[0].x,0)} km，S 波 ${ff(S[1].x,0)} km`+ok(nr(t,30,.001),'甲站時間差 30 − 20 = 10 s，距震源 120 km')+ok(nr(t,60,.001),'P 波到乙站比到甲站晚 40 s：9:25:30 + 40 s = 9:26:10，答 (D)')+ok(nr(t,90,.001),'乙站時間差 90 − 60 = 30 s，距震源 360 km')})});
{const t1=2-sq(2),t2=2+sq(2);K('g9',()=>V({T:4,bodies:one('小球',{v0:20,a:-10,land:true}),pts:[{x:10,l:'甲、乙的高度',up:1}],ev:[[t1,'甲時刻'],[2,'最高點'],[t2,'乙時刻']],marks:[[t1,'甲'],[t2,'乙']],out:(t,S)=>`高度 <b>${ff(S[0].x,2)} m</b>，<i>v</i> = <b>${ff(S[0].v,2)}</b> m/s，<i>a</i> = −10 m/s²`+ok(nr(t,t1)||nr(t,t2),'同高度：a、位能、動能相同；速度大小同為 14.14 m/s、方向相反')+'<br>'+gap('地面→甲 0.586 s，最高點→乙 1.414 s，並不相等（取 v₀ = 20 m/s、高度 10 m）')}),{gm:'v'});}
K('g10',()=>({T:85,area:true,bodies:one('汽車',{ph:[[.5,20],[0,40],[-.4,25],[0,1e9]]}),ev:[[20,'20 s'],[60,'60 s'],[85,'85 s']],marks:[[20,''],[60,'']],out:(t,S)=>xva(S)+ok(nr(t,20,.001),'v = 10 m/s，走 100 m')+ok(nr(t,60,.001),'等速走 400 m，累計 500 m')+ok(at(t,85),'v = 0 恰好停止，總距離 100 + 400 + 125 = 625 m，答 (A)')}),{gm:'v'});
{const T=[[147.1,117.6],[130,116.2],[113.2,115.3],[100,119.1],[90,115],[80,116.8],[75.6,114.4],[69.1,109.7],[68.5,103.5],[62.4,97.9],[60.3,93.8],[58.2,89.7],[56.2,86.8],[53.8,82.6],[50,75],[50,69.4],[43.8,61.8],[44.4,50],[46.5,41.8],[49.4,29.7],[56.5,23.8]];const L=T.slice(1).map((p,i)=>Math.hypot(p[0]-T[i][0],p[1]-T[i][1])),day=[0,1,2,3,4].map(d=>L.slice(4*d,4*d+4).reduce((a,b)=>a+b)/4),mx=18;
F('s_g11',{c:'由路徑圖量得的每 6 小時移動距離',W:480,H:250,p:{k:[0,20,0,1,'已量到第幾段','']},play:1,o:(P,t)=>{P.k=Math.round(20*Math.min(1,(t%8.5)/7))},t0:P=>P.k>=20?0:P.k/20*7,d:(G,P)=>{const g=G.c;g._ts=G.ts||1;const x0=46,y0=205,w=20,h=165;line(g,x0,y0,x0+415,y0,C.mute,1);line(g,x0,y0,x0,28,C.mute,1);txt(g,'每 6 h 移動距離（圖上長度）∝ 平均速率',x0+4,20,{col:C.mute,size:12});L.forEach((l,i)=>{if(i<P.k){g.fillStyle='#9cc3e6';g.fillRect(x0+4+i*w+1,y0-l/mx*h,w-3,l/mx*h)}});day.forEach((d,i)=>{const X=x0+4+i*80;line(g,X,y0,X,y0+5,C.mute,1);txt(g,'08/'+String(6+i).padStart(2,'0'),X+40,y0+18,{al:'center',size:11,col:C.mute});if(P.k>=4*i+4){line(g,X+4,y0-d/mx*h,X+74,y0-d/mx*h,C.pos,2.6)}});
 if(P.k>=20){g.save();g.strokeStyle=C.pos;g.setLineDash([5,4]);g.lineWidth=1.4;g.beginPath();for(let i=0;i<=60;i++){const u=i/60*4,k=Math.min(3,Math.floor(u)),f=u-k,s=f*f*(3-2*f);const y=day[k]*(1-s)+day[k+1]*s;g[i?'lineTo':'moveTo'](x0+44+u*80,y0-y/mx*h)}g.stroke();g.restore()}},
 r:P=>`每日平均（紅線，圖上單位／6 h）：${day.map((d,i)=>P.k>=4*i+4?'<b>'+ff(d,1)+'</b>':'—').join('、')}`+ok(P.k>=20,'先變小、再變大：最接近 (D)')});}
K('g12',()=>V({T:5.2,lanes:2,bodies:[{nm:'相機',col:'k',x0:100,v0:5,a:-10,land:true},{nm:'熱氣球',col:'neg',x0:100,v0:5,box:1}],ev:[[.5,'相機最高'],[5,'著地']],out:(t,S)=>`相機 ${ff(S[0].x,2)} m`+(at(t,5)?'':`，<i>v</i> = <b>${ff(S[0].v,2)}</b> m/s`)+ok(nr(t,.5),'先升到 101.25 m 才開始下落')+ok(at(t,5),'5 s 著地，v = 5 − 50 = −45 m/s，答 (B)')}));
F('s_g13',{c:'地震波走時曲線（讀時間差）',W:400,H:360,p:{d:[0,90,60,1,'距震源 d',' km']},o:[0,90,9],d:(g,P)=>{g.c.save();g.c.scale(2.6,2.6);const ts=g.ts;g.ts=Math.min(1.1,ts);SC['32_7'].d(g,P);g.ts=ts;g.c.restore()},r:P=>`t<sub>S</sub> = <b>${ff(P.d/3,2)}</b> s，t<sub>P</sub> = <b>${ff(P.d/5,2)}</b> s，時間差 <b>${ff(P.d/3-P.d/5,2)}</b> s`+ok(Math.abs(P.d-60)<.5,'時間差 8 s ↔ 60 km，答 (C)')});

/* ===== 指考、分科 ===== */
{const td=sq(.2),T=sq(.6);kin('h1',{make:()=>V({T,lanes:2,wr:[-.1,3.3],xl:'離地板高度',bodies:[{nm:'甲球',col:'pos',x0:3,a:-10},{nm:'乙球',col:'neg',x0:3,ph:[[0,td,0],[-10,1e9]]}],pts:[{x:2,l:'甲落 1 m'}],ev:[[td,'乙球釋放'],[T,'甲落地板']],marks:[[td,'']],
 out:(t,S)=>`兩球高度差 <b>${ff(S[1].x-S[0].x,2)} m</b>，速度差 ${ff(Math.abs(S[0].v-S[1].v),2)} m/s`+ok(nr(t,td),'釋放瞬間高度差 1 m，但甲已有 4.47 m/s')+ok(at(t,T),'甲落在 Q，高度差 2.46 m ＞ 1 m，答 (A)')+gap('　（取 g = 10 m/s²，以車廂為參考系）')})});}
kin('h3',{gm:'x',make:()=>({T:4,ul:'km',vu:'km/h',tu:'h',bodies:[{nm:'甲',col:'pos',x0:5,v0:40,a:-10},{nm:'乙',col:'neg',v0:60,ph:[[-40,1],[0,2],[-20,1],[0,1e9]]}],ev:[[1/3,'第一次相遇'],[1,'1 h'],[3,'3 h'],[4,'4 h']],marks:[[1/3,''],[1,'']],
 out:(t,S)=>`甲 ${ff(S[0].x,2)} km、乙 ${ff(S[1].x,2)} km　乙 − 甲 = <b>${ff(S[1].x-S[0].x,2)} km</b>`+ok(nr(t,1/3),'20 分鐘時乙第一次追上甲')+ok(nr(t,1),'1 h 末再次並排：這是第二次相遇')+ok(at(t,4),'兩車都停下，乙在甲前方 5 km')})});
{/* a–x 圖 → 數值積分成 x(t)、v(t)、a(t) */const A=x=>x<=100?1.5:x<=200?1.5-.015*(x-100):0;const N=2600,dt=.01,X=[0],W=[0];for(let i=0;i<N;i++){let x=X[i],v=W[i];const v2=v+A(x)*dt/2,x2=x+v2*dt;X.push(x2);W.push(v2+A(x2)*dt/2)}const tx=q=>{const i=X.findIndex(x=>x>=q);return(i-1+(q-X[i-1])/(X[i]-X[i-1]))*dt};const t3=tx(300);
K('h4',()=>({T:t3,bodies:one('汽車',{fn:t=>{const i=Math.min(N-1,Math.floor(t/dt)),u=t/dt-i,x=X[i]+(X[i+1]-X[i])*u;return{x,v:W[i]+(W[i+1]-W[i])*u,a:A(x)}}}),pts:[{x:100,l:'100'},{x:200,l:'200'},{x:300,l:'300',al:'right'}],ev:[[tx(100),'x = 100'],[tx(200),'x = 200'],[t3,'x = 300']],marks:[[tx(100),''],[tx(200),'']],
 out:(t,S)=>xva(S)+ok(S[0].x>200.01,'a = 0，速率固定 21.2 m/s：等速運動，答 (C)')}),{gm:'v'});}
K('h5',p=>{const k=3.6,s3=4200-700-74/k*60,vf=p.v/k,t3=2*s3/(74/k+vf),T=96+t3;return{T,area:true,bodies:one('汽車',{v0:66/k,ph:[[8/k/36,36],[0,60],[(vf-74/k)/t3,t3],[0,1e9]]}),wr:[-150,4500],pts:[{x:4200,l:'第二偵測點',al:'right'}],ev:[[36,'36 s'],[96,'96 s'],[T,'到第二點']],marks:[[36,''],[96,'']],yrv:[0,24],
 out:(t,S)=>`<i>x</i> = ${ff(S[0].x,0)} m，<i>v</i> = <b>${ff(S[0].v*k,1)} km/h</b>　全程平均 <b>${ff(4200/T*k,2)} km/h</b>`+(4200/T*k<=70+1e-6?'　<span class="ok">未超速</span>':'　<span class="no">超過 70</span>')+ok(p.v===62&&at(t,T),'v = 62 km/h 時平均恰為 70 km/h，答 (B)')}},{gm:'v',sl:[{k:'v',l:'通過第二點的速率',min:60,max:68,st:1,v:62,u:' km/h'}]});
{const vP=141/23,vS=141/37;kin('h6',{make:()=>({T:62,ul:'km',vu:'km/s',bodies:[{nm:'P 波',col:'pos',v0:vP},{nm:'S 波',col:'neg',v0:vS}],wr:[-15,390],yrx:[0,390],pts:[{x:141,l:'宜蘭'},{x:215,l:'苗栗'}],ev:[[23,'P 到宜蘭'],[30,'發出預警'],[37,'S 到宜蘭'],[215/vS,'S 到苗栗']],marks:[[30,'預警'],[215/vS,'']],
 out:(t,S)=>`P 波 ${ff(S[0].x,0)} km，S 波 ${ff(S[1].x,0)} km`+(t>=30?`　預警後已過 <b>${ff(t-30,1)} s</b>`:'')+ok(nr(t,215/vS),'S 波 56.4 s 到苗栗：56.4 − 30 ≈ 26 s，答 (C)')})});}
kin('h7',{sl:[{k:'a',l:'煞車減速度 <i>a</i>',min:.5,max:2.5,st:.1,v:.8,u:' m/s²'}],make:p=>{const te=7/p.a,m=24.5-49/(2*p.a);return{T:Math.min(te*1.4,10/p.a),bodies:[{nm:'汽車',col:'pos',v0:10,a:-p.a},{nm:'單車',col:'neg',x0:24.5,v0:3}],ev:[[te,'兩車同速']],marks:[[te,'']],out:(t,S)=>`距離 <b>${ff(S[1].x-S[0].x,2)} m</b>　最近 ${ff(m,2)} m`+(m<-1e-6?'　<span class="no">會相撞</span>':m<1e-6?'　<span class="ok">恰好不撞：a = 1.0 m/s²</span>':'　<span class="ok">不相撞</span>')}}});
F('s_h8',{c:'五球拋接：初速決定飛行時間與空中的球數',W:480,H:320,play:1,keep:['k'],p:{t:[0,5,0,.01,'時間','',P=>Mx.f(P.t,2)+' τ'],k:[1,2.45,2.2,.05,'初速 <i>v</i>₀ ÷ (<i>gτ</i>)','']},o:(P,t)=>{P.t=(t*.9)%5},t0:P=>P.t/.9,
 d:(G,P)=>{const g=G.c;g._ts=G.ts||1;const Tf=2*P.k,Hm=2.45**2/2,s=255/(Hm*1.08),y0=290,x1=330,x0=130,X=u=>x1+(x0-x1)*u,Y=u=>y0-s*(P.k*u*Tf-u*u*Tf*Tf/2);line(g,60,y0,420,y0,C.mute,1);g.strokeStyle='#aeb6be';g.lineWidth=1.4;g.beginPath();for(let i=0;i<=60;i++)g[i?'lineTo':'moveTo'](X(i/60),Y(i/60));g.stroke();
  line(g,70,y0-s*2,410,y0-s*2,C.neg,1,[5,4]);txt(g,'2gτ²',74,y0-s*2-5,{col:C.neg,size:12});let n=0;for(let i=0;i<5;i++){const q=(P.t+i)%5;if(q<Tf){n++;dot(g,X(q/Tf),Y(q/Tf),8,i?C.k:C.pos)}else{const u=(q-Tf)/(5-Tf);dot(g,X(1)+(X(0)-X(1))*u,y0+8,8,i?C.k:C.pos)}}txt(g,'拋出',x1+14,y0-6,{size:12,col:C.mute});txt(g,'接住',x0-14,y0-6,{size:12,al:'right',col:C.mute});P._n=n},
 r:P=>{const Tf=2*P.k,m=Math.floor(Tf+1e-9);return`飛行時間 2v₀/g = <b>${Mx.f(Tf,2)} τ</b>，最高點 v₀²/2g = <b>${Mx.f(P.k**2/2,2)} gτ²</b><br>空中最少有 <b>${m}</b> 顆　`+(m>=4?'<span class="ok">符合「至少四顆」</span>':'<span class="no">不到四顆，不合題意</span>')}});
})();
