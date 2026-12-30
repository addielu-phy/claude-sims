/* 測量與不確定度：共用工具與講義圖（Claude 製作） */
(function(){const{M,C,F}=OP,f=M.f,cl=M.cl;
const num=(v,n=3)=>{let s=Number(v).toFixed(n);return s.includes('.')?s.replace(/\.?0+$/,''):s;};
function bg(g,id){const b=FIGB[id],w=b[3]-b[1],h=b[4]-b[2],c=g.c,q=window.FIMG&&FIMG[id];if(q){c.drawImage(q,0,0,w,h);return;}
 const e=document.querySelector('#p'+b[0]+' .clip img');if(!e||!e.complete||!e.naturalWidth){if(e&&e.loading==='lazy')e.loading='eager';c.clearRect(0,0,g.W,g.H);if(g.cv._v)g.cv._v.dirty=1;return;}const s=e.naturalWidth/b[5];c.drawImage(e,b[1]*s,b[2]*s,w*s,h*s,0,0,w,h);}
/* 固定亂數：同一編號永遠同值，拖滑桿時不會亂跳 */
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const gau=i=>Math.sqrt(-2*Math.log(1-rnd(2*i+1)))*Math.cos(2*Math.PI*rnd(2*i+2));
const st=a=>{const n=a.length,m=a.reduce((p,q)=>p+q,0)/n,s=n>1?Math.sqrt(a.reduce((p,q)=>p+(q-m)**2,0)/(n-1)):0;return{n,m,s,u:s/Math.sqrt(n)};};
/* 無條件進位取兩位有效數字；回傳 [值, 小數位數] */
const up2=u=>{const e=Math.floor(Math.log10(u)+1e-12);let d=1-e,k=Math.ceil(u*10**d-1e-7);if(k>=100){k=10;d--;}return[k/10**d,d];};
const rep=(x,u)=>{const[a,d]=up2(u),n=Math.max(0,d);return[x.toFixed(n),a.toFixed(n)];};
const A29=1/(2*Math.sqrt(3));
const HL='rgba(255,214,60,.38)',RD='rgba(196,18,47,.16)',BL='rgba(10,92,171,.17)',GR='rgba(0,136,62,.18)';
const box=(g,x0,y0,x1,y1,c)=>{g.c.fillStyle=c;g.c.fillRect(x0,y0,x1-x0,y1-y0);};
const bell=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s));
/* 尺：x0 處為 a（刻度單位），每單位 k 點，畫到 x1 */
function ruler(g,x0,x1,y,h,a,k,o={}){box(g,x0,y,x1,y+h,'#fff3c4');g.L(x0,y,x1,y,C.K,.8);g.L(x0,y+h,x1,y+h,'#b99a3a',.6);
 for(let i=Math.ceil(a-1e-9);x0+(i-a)*k<=x1+.01;i++){const x=x0+(i-a)*k,b=i%10===0,m=i%5===0;g.L(x,y,x,y+(o.cm?h*.42:b?h*.5:m?h*.38:h*.24),C.K,b||o.cm?.9:.55);if(o.cm?1:b)g.T(o.cm?i:i/10,x,y+h*.72,o.z||8);}}
function pencil(g,x0,x1,y,r){const t=Math.min(12*r/4,(x1-x0)*.5);g.P([[x0,y-r],[x1-t,y-r],[x1,y],[x1-t,y+r],[x0,y+r]],{f:'#ffd24d',c:'#8a6100',w:.6});g.P([[x1-t,y-r],[x1,y],[x1-t,y+r]],{f:'#f3d7ac',c:'#8a6100',w:.5});g.P([[x1-t*.3,y-r*.3],[x1,y],[x1-t*.3,y+r*.3]],{f:'#222',c:'no'});g.L(x0,y-r*.3,x1-t,y-r*.3,'#c98f12',.5);}
window.U={num,bg,rnd,gau,st,up2,rep,A29,HL,RD,BL,GR,box,bell,ruler,pencil};

/* ===== P.1 ===== */
F('1_1',{c:'最小刻度 1 mm 的直尺：準確位數讀到 143 mm，再加一位估計值，記為 14.30 cm。',z:['s_ruler',{},'拖動筆尖，看準確位數和估計位怎麼組成一個讀數。'],
 d(g){const u=.5-.5*Math.cos(g.t*.8),k=5.2,a=127.5,L=143,x1=6+(L-a)*k;pencil(g,0,x1,9.5,4.5);ruler(g,2,132,17,17,a,k);g.L(x1,9,x1,31,C.R,.9);g.c.globalAlpha=.25+.75*u;g.T('14.30',x1+17,8.5,9,{c:C.R,b:1});g.c.globalAlpha=1;}});
F('1_2',{c:'五條規則：紅色是有效數字，灰色不算，橘色的零無法確認。',z:['s_sig',{},'換一個數字，再看寫成科學記號後 a 的位數。'],
 d(g){bg(g,'1_2');const R=[[288,241,'RR.RR'],[288,277,'RRR.RR'],[288,314,'G.GGRRR'],[288,350,'RRR.RR'],[288,387,'RRROO']],ys=[238,274,310.5,347,383.5,420],i=Math.floor(g.t/2.4)%5;if(!g.t)return;
  box(g,1,ys[i]-219+.6,450.4,ys[i+1]-219-.4,'rgba(255,214,60,.2)');const[x,y,s]=R[i];const W=6;[...s].forEach((q,j)=>{if(q==='.')return;box(g,x-90+j*W,y-219+.5,x-90+(j+1)*W-.5,y-219+12,q==='R'?'rgba(196,18,47,.3)':q==='O'?'rgba(224,122,0,.35)':'rgba(120,120,120,.28)');});}});
F('1_3',{c:'平均值是最佳估計值；標準差 s 描述每次測量離平均值有多遠。',z:['s_samp',{},'增加測量次數，看平均值、s 和 u_{A} 怎麼變。'],
 d(g){const t=g.t%9,n=t?Math.min(14,1+Math.floor(t*2)):14,X=v=>38+v*15,a=[];g.L(3,42,73,42,C.K,.7);for(let i=0;i<n;i++){const v=cl(gau(i+3),-2.1,2.1);a.push(v);g.dot(X(v),38-(i%5)*5.2,1.9,C.B);}
  const q=st(a);if(n>3){box(g,X(q.m-q.s),10,X(q.m+q.s),42,RD);g.D(X(q.m),50,X(q.m+q.s),50,'',{c:C.R});g.T('s',X(q.m+q.s/2),56,8,{i:1,c:C.R});}g.L(X(q.m),6,X(q.m),46,C.R,1);g.T('x',X(q.m)-7,53,8,{i:1});g.L(X(q.m)-9.5,49.2,X(q.m)-4.5,49.2,C.K,.6);}});
F('1_4',{c:'左：單次測量的分布（寬度 s）。右：取 N 次平均後，平均值的分布變窄，寬度是 s÷√N。',z:['s_samp',{N:16},'把 N 由 2 拉到 50：s 大致不變，u_{A} 愈來愈小。'],
 d(g){const N=[1,4,9,16][g.t?Math.floor(g.t/1.8)%4:1],cv=(x0,s,h,c,fl)=>{const p=[];for(let i=0;i<=60;i++){const x=-2.6+5.2*i/60;p.push([x0+x*19,40-h*bell(x,0,s)]);}g.P([[x0-49,40],...p,[x0+49,40]],{f:fl,c,w:.9,nz:1});g.L(x0-54,40,x0+54,40,C.K,.7);};
  cv(62,1,24,C.B,BL);cv(192,1/Math.sqrt(N),Math.min(35,24*Math.sqrt(N)**.55),C.R,RD);g.AR(122,24,138,24,C.K,1,5);g.T('單次測量',62,48.5,8);g.T(`${N} 次的平均值`,192,48.5,8);g.T('s',98,20,9,{i:1,c:C.B});g.T(N===1?'s':`s／${Math.sqrt(N)}`,236,20,9,{c:C.R});}});
F('1_5',{c:'讀數在最小刻度 a 的範圍內，每個值機會相同；這種均勻分布的標準差是 a÷(2√3)≈0.29a。',z:['s_B',{},'換一種儀器，看 0.29a 是多少。'],
 d(g){const x0=70,w=100,y=26,u=.5+.42*Math.sin(g.t*1.3);box(g,x0,8,x0+w,y,BL);g.B(x0,8,w,18,{c:C.B,w:.8});box(g,x0+w*(.5-A29),8,x0+w*(.5+A29),y,RD);g.L(x0-18,y,x0+w+18,y,C.K,.7);g.L(x0+w/2,6,x0+w/2,y,C.R,.9);g.dot(x0+w*u,y-4,2,C.K);g.T('a',x0+w/2,31.5,8,{i:1});g.D(x0,31.5,x0+w/2-6,31.5,'',{});g.D(x0+w/2+6,31.5,x0+w,31.5,'',{});g.T('±0.29a',x0+w+22,14,8.5,{c:C.R,a:'l'});}});
/* ===== P.2 ===== */
F('2_1',{c:'兩組數據的平均值相同，但乙的數據比較分散。',z:['s_e1',{},'切換甲、乙，比較分散程度。'],
 d(g){bg(g,'2_1');const D=[[178.4,179,178.5,178.8],[176.7,181.4,177.2,179.4]],X=(j,v)=>(j?346:151)-63+(j?53:53)*(.5+(v-178.675)/6.4);D.forEach((a,j)=>{const c=j?C.O:C.B,x0=X(j,178.675);if(!g.t)return;g.L(x0,21,x0,92,C.R,.7,1);a.forEach((v,i)=>{const y=29+i*18,u=cl(g.t*1.4-i*.5,0,1),x=x0+(X(j,v)-x0)*u*(.94+.06*Math.cos(g.t*3+i));g.L(x0,y,x,y,c,2.2,0,.5);g.dot(x,y,2.4,c);});});}});
/* ===== P.3 ===== */
F('3_1',{c:'放大 a 倍時，測量值和不確定度同乘 a。',z:['s_scale',{},'量一疊紙再除以張數，單張的不確定度也除以張數。'],
 d(g){const a=1+1.2*(.5-.5*Math.cos(g.t*.9)),x=48,d=5;[[1,4,'x±Δx'],[a,22,'a(x±Δx)']].forEach(([k,y,s],i)=>{const L=x*k,D=d*k,c=i?C.R:C.B;box(g,0,y,L,y+11,i?RD:BL);box(g,L-D,y,L+D,y+11,i?'rgba(196,18,47,.4)':'rgba(10,92,171,.4)');g.B(0,y,L,11,{c,w:.7});g.T(s,L+D+5,y+5.5,8.5,{a:'l',c,i:1});});}});
F('3_2',{c:'加減時，兩個不確定度像直角三角形的兩股，合成的是斜邊，不是直接相加。',z:['s_add',{},'改變兩個不確定度，比較斜邊與直接相加。'],
 d(g){const a=44+12*Math.sin(g.t*.9),b=30+9*Math.sin(g.t*1.3),x=34,y=47;g.P([[x,y],[x+a,y],[x+a,y-b]],{f:HL,c:C.K,w:.6});g.L(x,y,x+a,y,C.B,2);g.L(x+a,y,x+a,y-b,C.GN,2);g.L(x,y,x+a,y-b,C.R,2.2);g.RA(x+a,y,180,5);g.T('Δx',x+a/2,y+8,9,{i:1,c:C.B});g.T('Δy',x+a+10,y-b/2,9,{i:1,c:C.GN});g.T('Δz',x+a/2-10,y-b/2-6,9,{i:1,c:C.R});
  const L=Math.hypot(a,b),y1=18,y2=34;g.L(116,y1,116+a*.72,y1,C.B,3);g.L(116+a*.72,y1,116+(a+b)*.72,y1,C.GN,3);g.L(116,y2,116+L*.72,y2,C.R,3);g.T('直接相加（太大）',116,y1-8,7.5,{a:'l'});g.T('合成 Δz',116,y2+8,7.5,{a:'l',c:C.R});}});
F('3_3',{c:'面積 xy 的誤差來自兩條邊：各看自己占幾成（相對不確定度），再平方相加開根號。',z:['s_mul',{},'調整長、寬和各自的不確定度。'],
 d(g){const x=100,y=66,X=18,Y=88,dx=9+3*Math.sin(g.t*1.1),dy=7+3*Math.sin(g.t*1.7);box(g,X,Y-y,X+x,Y,BL);box(g,X+x-dx,Y-y-dy,X+x+dx,Y,'rgba(10,92,171,.25)');box(g,X,Y-y-dy,X+x+dx,Y-y+dy,GR);g.B(X,Y-y,x,y,{c:C.K,w:.9});g.T('xy',X+x/2-4,Y-y/2+6,12,{i:1});g.D(X,Y+8,X+x,Y+8,'x',{z:9});g.T('±Δx',X+x+14,Y+8,8.5,{i:1,c:C.B});g.T('y',X-8,Y-y/2,9,{i:1});g.T('±Δy',X+x+16,Y-y,8.5,{i:1,c:C.GN,a:'l'});
  const u=dx/x,v=dy/y,k=330,x0=36,y0=129;g.L(x0,y0,x0+u*k,y0,C.B,2);g.L(x0+u*k,y0,x0+u*k,y0-v*k*.62,C.GN,2);g.L(x0,y0,x0+u*k,y0-v*k*.62,C.R,2);g.T('Δx／x',x0-2,y0-3,7.5,{a:'r',c:C.B});g.T('Δy／y',x0+u*k+4,y0-v*k*.3,7.5,{a:'l',c:C.GN});g.T('Δz／z',116,118,9,{a:'l',c:C.R});}});
F('3_4',{c:'由標準差平方求 A 類，由最小刻度平方的 1/12 求 B 類，再合成。',
 d(g){bg(g,'3_4');if(!g.open||!g.t)return;const s=Math.floor(g.t/2)%4,j=Math.floor(g.t/8)%2,y=j?56:34;const h=(a,b,c)=>box(g,a-63,y,b-63,y+21,c);h(63,133,HL);if(s===0)h(134,306,BL);if(s===1)h(307,355,HL);if(s===2)h(356,431,RD);if(s===3){h(356,431,RD);h(432,512,GR);}}});
/* ===== P.4 ===== */
F('4_1',{c:'四種量法：紅色粗線是實際量過的地方，粗線愈多次，各次誤差愈能互相抵消。',z:['s_sq',{},'比較四種量法的合成不確定度。'],
 d(g){const n=[1,2,4,0],t=g.t?(g.t*.9)%5:4.9;['甲','乙','丙','丁'].forEach((s,i)=>{const x=22+i*80,y=18,a=44,S=[[x,y+a,x+a,y+a],[x+a,y+a,x+a,y],[x+a,y,x,y],[x,y,x,y+a]];S.forEach(q=>g.L(...q,'#999',1));
   if(i<3)S.slice(0,n[i]).forEach((q,k)=>{const u=cl(t-k,0,1);if(u>0)g.L(q[0],q[1],q[0]+(q[2]-q[0])*u,q[1]+(q[3]-q[1])*u,C.R,3);});
   else{let u=cl(t,0,4);S.forEach((q,k)=>{const w=cl(u-k,0,1);if(w>0)g.L(q[0],q[1],q[0]+(q[2]-q[0])*w,q[1]+(q[3]-q[1])*w,C.O,3);});}
   g.T(s,x+a/2,y+a/2-6,12,{k:1});g.T(['×4','×2','四邊相加','軟尺繞一圈'][i],x+a/2,y+a/2+9,i>1?8:10,{c:i===3?C.O:C.R});g.T(['量 1 次','量 2 次','量 4 次','量 1 次'][i],x+a/2,y+a+13,8.5);});}});
F('4_2',{c:'質量和體積都有不確定度；密度是質量除以體積。',z:['s_rho',{},'先看題目數值，再改變不確定度。'],
 d(g){const s=Math.sin(g.t*1.4),b=(x,v,d,n,U,c)=>{const X=q=>x+(q-v+4)*13;g.L(x,38,x+104,38,C.K,.7);for(let i=-4;i<=4;i++){g.L(X(v+i),38,X(v+i),34,C.K,.5);if(i%2===0)g.T(v+i,X(v+i),45,7.5);}box(g,X(v-d),18,X(v+d),38,c===C.B?BL:GR);g.L(X(v+d*s),16,X(v+d*s),38,c,1.6);g.T(`${n}（${U}）`,x+52,57,8.5,{c});};
  g.P([[8,26],[30,26],[30,46],[8,46]],{f:'#cfe3f7',c:C.B,w:.8});g.P([[8,26],[14,20],[36,20],[30,26]],{f:'#e6f1fb',c:C.B,w:.8});g.P([[30,26],[36,20],[36,40],[30,46]],{f:'#b4d1ee',c:C.B,w:.8});b(52,30,.9,'質量','g',C.B);b(190,20,.8,'體積','cm^3',C.GN);}});
/* ===== P.5 ===== */
F('5_1',{c:'最小刻度為 1 公分的直尺：公分以下只能估計。',z:['s_ruler',{u:1},'切換成公分刻度的尺，看估計位在哪裡。'],
 d(g){const a=8.6,k=52,L=12+.55*Math.sin(g.t*.7),x1=4+(L-a)*k;pencil(g,0,x1,5,3.6);ruler(g,0,286,10,14,a,k,{cm:1,z:7.5});g.L(x1,3,x1,20,C.R,.9);}});
/* ===== P.6 ===== */
F('6_1',{c:'把 36.5～37.5 mm 分成 2n 格，格線愈密，標準差愈接近 a÷(2√3)。',z:['s_p6',{},'拉動 n，看標準差收斂到 0.2887 mm。'],
 d(g){const n=g.open&&g.t?[1,2,4,8,16][Math.floor(g.t/1.5)%5]:4,X=v=>90+(v-37)*140,y=70;const sg=Math.sqrt((n+1)/(12*n));if(g.open)box(g,X(37-sg),y-34,X(37+sg),y,RD);g.L(8,y,172,y,C.K,.8);for(let i=-n;i<=n;i++){const x=X(37+i/(2*n));g.L(x,y-8,x,y,'#777',.5);g.dot(x,y-11,n>8?1.3:2.1,C.B);}g.L(X(37),y-34,X(37),y,C.R,1);g.T('36.5',X(36.5),y+9,9);g.T('37',X(37),y+9,9);g.T('37.5',X(37.5),y+9,9);g.T(`n = ${n}，共 ${2*n+1} 個數據`,90,22,10);
  if(g.open){g.T(`σ = ${f(sg,4)} mm`,90,96,11,{c:C.R,b:1});const x=m=>24+cl(Math.log2(m)/5,0,1)*140,Y=v=>212-(v-.25)*430;g.L(20,Y(.25),172,Y(.25),C.K,.7);g.L(20,Y(.25),20,116,C.K,.7);g.L(20,Y(.288675),172,Y(.288675),C.GN,.9,1);g.T('0.2887',150,Y(.288675)+9,9,{c:C.GN});[1,2,4,8,16].forEach(m=>{const s=Math.sqrt((m+1)/(12*m));g.dot(x(m),Y(s),m===n?3.4:1.9,m===n?C.R:C.B);g.T(m,x(m),Y(.25)+8,8);});g.T('σ',12,122,10,{i:1});g.T('n',177,Y(.25)+1,10,{i:1});}}});
/* ===== P.7 ===== */
F('7_1',{c:'每次實驗量 10 次完整擺動的時間，再除以 10 得到週期。',z:['s_pend',{},'比較量 10 T 與單一週期的不確定度。'],
 d(g){const th=16*Math.cos(2*Math.PI*g.t/1.59),x=48+44*M.sin(th),y=6+44*M.cos(th);g.L(28,6,68,6,C.K,1.4);g.hatch(28,6,68,6,[3,-4],5);g.L(48,6,x,y,C.K,.8);g.C(x,y,4.6,{f:'#7a8fa6',c:C.K,w:.7});g.E(48,6,44,44,{a0:72,a1:108,c:C.G,w:.5});const n=Math.floor(g.t/1.59)%10;g.T(`第 ${n+1} 次`,94,24,8.5);g.T(`${f((g.t%15.9),1)} s`,94,37,9,{c:C.R});}});
})();
