# 題圖與詳解示意圖（Claude 製作，座標用程式計算）
from math import *
n2=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')
def T(x,y,s,a='middle',c='',e=''): return f'<text x="{n2(x)}" y="{n2(y)}" text-anchor="{a}"'+(f' class="{c}"' if c else '')+e+f'>{s}</text>'
def L(x1,y1,x2,y2,c='ln',e=''): return f'<line class="{c}" x1="{n2(x1)}" y1="{n2(y1)}" x2="{n2(x2)}" y2="{n2(y2)}"{e}/>'
def A(x1,y1,x2,y2,c='ln',f='fi',h=7):
    a=atan2(y2-y1,x2-x1); p=[(x2,y2)]+[(x2-h*cos(a+s*.42),y2-h*sin(a+s*.42)) for s in(1,-1)]
    return L(x1,y1,x2-h*.6*cos(a),y2-h*.6*sin(a),c)+f'<polygon class="{f}" points="'+' '.join(f'{n2(x)},{n2(y)}' for x,y in p)+'"/>'
def D(x1,x2,y,s,c='ln',f='fi',below=False):
    m=(x1+x2)/2; return A(m,y,x1,y,c,f)+A(m,y,x2,y,c,f)+T(m,y+(16 if below else -6),s)
def svg(w,h,body,label): return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">{body}</svg>'
I=lambda s:f'<tspan font-style="italic" font-family="Literata,serif">{s}</tspan>'
# 單狹縫強度曲線。marks:[(位置Δy, 標籤, 線class)], dims:[(x1,x2,標籤)]
def sinc(marks,dims,label,xm=3.8,double=False):
    W,x0,y0,H=480,240,158,118; X=lambda q:x0+q*218/xm
    def f(q):
        if double: return cos(pi*q)**2
        return 1 if abs(q)<1e-9 else (sin(pi*q)/(pi*q))**2
    pts=[(q:=-xm+2*xm*i/400,f(q)) for i in range(401)]
    b=L(12,y0,468,y0,'th')+'<polyline class="ns" points="'+' '.join(f'{n2(X(q))},{n2(y0-H*v**(1 if double else .62))}' for q,v in pts)+'"/>'
    for q,s,c in marks: b+=L(X(q),28,X(q),y0+5,c)+T(X(q),y0+20,s,c='s')
    for i,(a,c,s) in enumerate(dims): b+=D(X(a),X(c),y0+40+i*24,s,below=True)
    if not double: b+=T(468,16,'側邊亮帶已放大','end','s')
    return svg(W,y0+34+len(dims)*30,b,label)
# 尺規：rows=[(列名,[(位置,標籤,'d'|'b')])]
def ruler(rows,xmax,unit,label,hl=(),ticks=None):
    W=480;x0=84;X=lambda v:x0+v*(W-x0-26)/xmax;n=len(rows);h=26+n*62+24;b=''
    for v in hl:b+=L(X(v),14,X(v),h-28,'dsh')
    for i,(nm,ms) in enumerate(rows):
        y=48+i*62;b+=T(8,y+5,nm,'start')+L(x0,y,W-10,y,'th')
        for v,s,t in ms:
            b+=(f'<rect class="fi" x="{n2(X(v)-3)}" y="{y-12}" width="6" height="24"/>' if t=='d' else f'<circle class="kf" cx="{n2(X(v))}" cy="{y}" r="7"/>')+T(X(v),y-17,s,c='s')
    y=h-22;b+=L(x0,y,W-10,y,'th')
    for v in (ticks or range(0,int(xmax)+1)): b+=L(X(v),y,X(v),y+4,'th')+T(X(v),y+17,n2(v) if v>=1 or v==0 else f'{v:g}',c='s')
    b+=T(8,y+6,unit,'start','s')
    return svg(W,h+4,b,label)
RL='<p class="note">黑色長條＝暗紋中線，圓點＝亮紋（亮帶）中線。</p>'
# 狹縫－光屏幾何
def geo(b='b',r='r',y='y',P='P',note='',order=''):
    xs,xc,cy=96,430,128;e=24;py=44;s=''
    for k in(-44,-15,15,44): s+=A(14,cy+k,62,cy+k,'ks','kf')
    s+=L(xs,18,xs,cy-e,'ln',' style="stroke-width:4"')+L(xs,cy+e,xs,226,'ln',' style="stroke-width:4"')+L(xc,18,xc,226,'ln',' style="stroke-width:3"')+L(xs,cy,xc,cy,'dsh')
    s+=L(xs,cy-e,xc,py,'ns')+L(xs,cy+e,xc,py,'ns')+L(xs,cy,xc,py,'dsh')
    th=atan2(cy+e-py,xc-xs);t=2*e*sin(th);ex,ey=xs+t*cos(th),cy+e-t*sin(th)
    s+=L(xs,cy-e,ex,ey,'dsh')+L(xs,cy+e,ex,ey,'us',' style="stroke-width:4"')
    s+=T(xs-8,cy-e+4,'A','end')+T(xs-8,cy+e+8,'B','end')+T(xs-10,cy+6,I(b),'end')+T(xc+9,py+5,P,'start')+T(xc+9,cy+5,'O','start')+T(xc+9,(py+cy)/2+4,I(y),'start')
    s+=T(xs+56,cy-4,'θ','start')+T(ex+14,ey+24,I(b)+' sin θ'+(f' = {order}' if order else ''),'start')+D(xs,xc,212,I(r),below=False)
    if note:s+=T(263,250,note,c='s')
    return svg(500,258 if note else 234,s,'平行光通過狹縫 AB 到達光屏上 P 點，兩邊緣光線的光程差為縫寬乘以繞射角正弦')
# 狹縫六等分
def div(pts,tot,each):
    s='';x=110;y0,H=34,192;th=radians(22)
    s+=L(x,6,x,y0,'ln',' style="stroke-width:4"')+L(x,y0+H,x,y0+H+26,'ln',' style="stroke-width:4"')
    for i,p in enumerate(pts):
        y=y0+i*H/6;t=i*H/6*sin(th);ex,ey=x+t*cos(th),y-t*sin(th)
        s+=L(x,y,x+230,y-230*tan(th),'th')
        if i:s+=L(x,y,ex,ey,'us',' style="stroke-width:4"')
        s+=f'<circle class="fi" cx="{x}" cy="{n2(y)}" r="3.5"/>'+T(x-14,y+5,p,'end')
    t=H*sin(th);s+=L(x,y0,x+t*cos(th),y0+H-t*sin(th),'dsh')
    s+=T(x+t*cos(th)+12,y0+H-t*sin(th)+20,f'{pts[0]}、{pts[-1]} 光程差 {tot}','start')+T(x+t*cos(th)+12,y0+H-t*sin(th)+42,f'{pts[0]}、{pts[1]} 光程差 {each}','start')
    s+=T(40,y0+H/2-4,'六等分',c='s')
    return svg(470,262,f'<g>{s}</g>','狹縫六等分，相鄰兩點到屏上同一點的光程差相等，紫色粗線為各點多走的路程')
# 傾斜與有效寬度
def eff(al,lab='α',b='b',txt='',inc=True):
    cx,cy,H=210,118,78;a=radians(al);s='';ux,uy=sin(a),-cos(a)   # 沿縫方向
    P=lambda t:(cx+t*ux,cy+t*uy)
    h=H;A1,B1=P(h/1),P(-h/1);s+=''
    for q in(1,-1):
        p,k=P(q*h),P(q*(h+30));s+=L(*p,*k,'ln',' style="stroke-width:5"')
    y1,y2=A1[1],B1[1]
    s+=L(26,y1,A1[0],y1,'dsh')+L(26,y2,B1[0],y2,'dsh')
    for i in range(5):
        y=y1+(i+.5)*(y2-y1)/5;xx=cx+(cy-y)*tan(a)
        s+=A(40,y,xx-6,y,'ks','kf')
    s+=L(*A1,*B1,'us',' style="stroke-width:2"')
    nx,ny=cos(a),sin(a);s+=L(cx,cy,cx+100*nx,cy+100*ny,'dsh')+L(cx,cy,cx+110,cy,'dsh')
    r=44;s+=f'<path class="th" d="M{n2(cx+r)} {cy}A{r} {r} 0 0 1 {n2(cx+r*nx)} {n2(cy+r*ny)}"/>'+T(cx+60*cos(a/2),cy+60*sin(a/2)+5,lab)+T(cx+106*nx,cy+106*ny+14,'法線','start','s')
    s+=A(22,cy,22,y1)+A(22,cy,22,y2)
    s+=T(cx-ux*h*.5+12,cy-uy*h*.5+14,I(b),'start')+T(300,30,'有效縫寬',"start")+T(300,52,txt or f'{I(b)} cos {lab}','start')
    return svg(470,236,s,'狹縫法線與入射光夾角時，光束實際看到的縫寬變成縫寬乘以夾角餘弦')
def q3():
    s='';
    def opt(x,y,l,n,hv,vert,eq):
        r=T(x,y+6,f'({l})','start')+f'<rect class="th" x="{x+34}" y="{y-16}" width="44" height="44"/>'
        cx,cy=x+56,y+6
        for o in ([0] if n==1 else [-5,5]): r+=L(cx-9,cy+o,cx+9,cy+o,'ln') if hv=='h' else L(cx+o,cy-9,cx+o,cy+9,'ln')
        px,py=(x+118,y+6) if vert else (x+146,y+6)
        r+=L(px,py-50,px,py+50,'th') if vert else L(px-58,py,px+58,py,'th')
        for i in range(-2,3):
            big=(not eq) and i==0;o=i*13 if eq else (0 if i==0 else (1 if i>0 else -1)*(20+(abs(i)-1)*13));a,b=(13,7) if big else (6.5,4.5)
            r+=f'<ellipse class="fi" cx="{px+(0 if vert else o)}" cy="{n2(py+(o if vert else 0))}" rx="{b if vert else a}" ry="{a if vert else b}"/>'
        return r
    s+=opt(6,58,'A',2,'h',False,True)+opt(232,58,'B',2,'v',True,False)+opt(6,170,'C',2,'h',False,False)+opt(232,170,'D',1,'h',True,True)+opt(6,268,'E',1,'v',False,False)
    return svg(400,304,s,'五個選項：A 橫置雙縫配左右等寬條紋；B 直立雙縫配上下展開且中央較寬；C 橫置雙縫配左右展開且中央較寬；D 橫置單縫配上下等寬條紋；E 直立單縫配左右展開且中央較寬')
def q10():
    s='';cy=120;x0=138
    for k in range(-5,6): s+=A(66,cy+k*13,108,cy+k*13,'th','fi',6)
    s+=L(x0,24,x0,cy-17,'ln',' style="stroke-width:3"')+L(x0,cy+17,x0,216,'ln',' style="stroke-width:3"')
    s+=L(44,cy-17,x0,cy-17,'dsh')+L(44,cy+17,x0,cy+17,'dsh')+A(50,cy,50,cy-17)+A(50,cy,50,cy+17)+T(42,cy+5,I('d'),'end')+T(8,cy+38,I('d')+' = 2λ','start')
    xb=304;t=(xb-x0)*tan(radians(22.5));s+=L(x0,cy,xb,cy-t,'dsh')+L(x0,cy,xb,cy+t,'dsh')
    s+=f'<rect class="met" x="{xb-5}" y="18" width="10" height="{n2(cy-t-18)}"/><rect class="met" x="{xb-5}" y="{n2(cy+t)}" width="10" height="{n2(216-cy-t)}"/>'+L(xb+5,18,xb+5,cy-t)+L(xb+5,cy+t,xb+5,216)+L(340,12,340,222,'ln',' style="stroke-width:3"')
    r=40;a=radians(22.5);s+=f'<path class="th" d="M{n2(x0+r*cos(a))} {n2(cy-r*sin(a))}A{r} {r} 0 0 1 {n2(x0+r*cos(a))} {n2(cy+r*sin(a))}"/>'
    s+=T(x0+8,cy+30,'O','start')+T(x0+54,cy+5,'φ')+T(x0,234,'A')+T(xb,234,'B')+T(346,234,'C','start')
    return svg(370,244,s,'平行光通過寬 2λ 的狹縫 A，遮闌 B 的缺口對 O 的張角為 φ，後方是屏幕 C')
def a10():
    s='';x,y=60,150
    for a,c,l in((30,'ps','第一暗紋 30°'),(22.5,'ks','遮闌邊緣 22.5°')):
        t=radians(a);R=240 if a==30 else 290
        for q in(1,-1): s+=L(x,y,x+R*cos(t),y-q*R*sin(t),c)
        s+=T(x+R*cos(t)+6,y-R*sin(t)+(0 if a==30 else 8),l,'start')
    s+=L(x,y,400,y,'dsh');r=110;p=radians(22.5);s+=f'<path class="ks" d="M{n2(x+r*cos(p))} {n2(y-r*sin(p))}A{r} {r} 0 0 1 {n2(x+r*cos(p))} {n2(y+r*sin(p))}"/>'+T(x+r+8,y-6,'45°','start')
    r=70;p=pi/6;s+=f'<path class="ps" d="M{n2(x+r*cos(p))} {n2(y-r*sin(p))}A{r} {r} 0 0 1 {n2(x+r*cos(p))} {n2(y+r*sin(p))}"/>'+T(x+r-6,y-6,'60°','end')+T(x-8,y+5,'O','end')
    return svg(480,300,s,'中央亮帶張角 60 度，遮闌只放行其中 45 度')
def a2():
    s='';yc=100
    s+=L(20,yc,450,yc,'dsh')+A(40,yc,40,40,'ks','kf')+L(190,20,190,yc-3,'ln',' style="stroke-width:4"')+L(190,yc+3,190,180,'ln',' style="stroke-width:4"')+L(400,16,400,186,'ln',' style="stroke-width:3"')
    k=210/150;s+=L(40,40,400,yc+60*k,'ps')+A(400,yc,400,yc+60*k,'ks','kf')+T(30,66,I('h'),'end')+T(410,150,I('h′'),'start')+D(40,190,206,'10 cm')+D(190,400,206,I('ℓ'))
    return svg(470,216,s,'針孔成像的相似三角形：像高比物高等於 ℓ 比 10 公分')
def fan():
    s='';
    for i,(nm,c,w,a) in enumerate((('聲波 λ ≈ 門寬','ns',0,60),('光波 λ ≪ 門寬','ks',0,0))):
        x=24+i*236;xb=x+66;cy=96
        s+=L(xb,14,xb,cy-26,'ln',' style="stroke-width:4"')+L(xb,cy+26,xb,178,'ln',' style="stroke-width:4"')
        if i==0:
            for k in range(3):s+=L(x+6+k*24,cy-50,x+6+k*24,cy+50,c)
            for k in range(1,5):
                r=24*k;p=radians(72);s+=f'<path class="{c}" d="M{n2(xb+r*cos(p))} {n2(cy-r*sin(p)*.85)}A{r} {r} 0 0 1 {n2(xb+r*cos(p))} {n2(cy+r*sin(p)*.85)}"/>'
        else:
            for k in range(-4,5):s+=A(x,cy+k*11,(x+176 if abs(k)<3 else xb-4),cy+k*11,'ks','kf',6)
        s+=T(x+90,202,nm)
    return svg(480,212,s,'左：波長與門寬相近的聲波繞過門框散開；右：波長遠小於門寬的光直線前進')
FIGQ={'p3':q3,'p10':q10}
