# 題圖 SVG 產生器（Claude 製作）：座標先用 Python 算，再輸出 inline SVG
import math
def f(x): return f"{x:.1f}".rstrip('0').rstrip('.')
def svg(w,h,body,label): return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">{body}</svg>'
def T(x,y,s,cls='',anc='start'): return f'<text x="{f(x)}" y="{f(y)}"{" class=%s"%chr(34)+cls+chr(34) if cls else ""}{" text-anchor=%s"%chr(34)+anc+chr(34) if anc!="start" else ""}>{s}</text>'
def L(x1,y1,x2,y2,cls='ln'): return f'<line class="{cls}" x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}"/>'
def D(x,y,r=3.2,cls='fi'): return f'<circle class="{cls}" cx="{f(x)}" cy="{f(y)}" r="{r}"/>'
def A(x1,y1,x2,y2,cls='ln',fill='fi',hd=8):
    dx,dy=x2-x1,y2-y1;Ln=math.hypot(dx,dy);ux,uy=dx/Ln,dy/Ln
    bx,by=x2-ux*hd,y2-uy*hd;p=f"{f(x2)},{f(y2)} {f(bx-uy*hd*.45)},{f(by+ux*hd*.45)} {f(bx+uy*hd*.45)},{f(by-ux*hd*.45)}"
    return L(x1,y1,bx,by,cls)+f'<polygon class="{fill}" points="{p}"/>'

def ex1():
    s=18;xk=lambda k:0.1*k+0.02*k*k;b=''
    # 左段紙帶與尺（4～9 cm）
    X=lambda c:24+(c-3.6)*s
    b+=f'<rect class="pap" x="14" y="28" width="{f(X(9.6)-14)}" height="26"/><rect class="th" x="14" y="28" width="{f(X(9.6)-14)}" height="26"/>'
    for n in range(10,16):
        x=X(4.5+xk(n)-xk(10));b+=D(x,41)
        if n in(10,15):b+=T(x,20,str(n),'s','middle')
    b+=L(X(3.6),70,X(9.6),70,'th')
    for c in range(4,10):b+=L(X(c),70,X(c),78,'th')+T(X(c),94,str(c),'s','middle')
    for c in range(4,10):b+=L(X(c+.5),70,X(c+.5),74,'th')
    # 右段
    x0=X(9.6)+40;Y=lambda c:x0+10+(c)*s
    b+=f'<rect class="pap" x="{f(x0)}" y="28" width="{f(13.6*s)}" height="26"/><rect class="th" x="{f(x0)}" y="28" width="{f(13.6*s)}" height="26"/>'
    for n in range(60,66):
        x=Y(xk(n)-xk(60));b+=D(x,41)
        if n in(60,65):b+=T(x,20,str(n),'s','middle')
    b+=L(x0,70,x0+13.6*s,70,'th')
    for c in range(0,14):b+=L(Y(c),70,Y(c),78,'th')
    b+=T(14,120,'尺（刻度為公分）','s')+T(x0,120,'右段的尺未標數字，刻度同為 1 cm','s')
    return svg(f(x0+13.6*s+14),130,b,'紙帶打點：編號 10 到 15 的點在尺上約 4.5 到 7.5 公分；編號 60 到 65 的點距離約 13 公分')

def ex3():
    ox,oy,W,H=40,150,240,100;b=''
    b+=A(ox,oy,ox+W+20,oy,'th')+A(ox,oy,ox,oy-H-24,'th')+T(ox+W+24,oy+5,'t','v')+T(ox-6,oy-H-28,'v','v','end')
    P=[(0,0),(W/4,H),(W/2,H),(W,0)]
    b+='<polyline class="ks" points="'+' '.join(f"{f(ox+x)},{f(oy-y)}" for x,y in P)+'"/>'
    b+=L(ox,oy-H,ox+W/4,oy-H,'dsh')+L(ox+W/4,oy-H,ox+W/4,oy,'dsh')+L(ox+W/2,oy-H,ox+W/2,oy,'dsh')
    b+=T(ox-6,oy-H+5,'V','v','end')+T(ox+W/4,oy+20,'T/4','s','middle')+T(ox+W/2,oy+20,'T/2','s','middle')+T(ox+W,oy+20,'T','v','middle')+T(ox-6,oy+16,'0','s','end')
    return svg(320,180,b,'速度時間圖：由 0 線性增加到 T/4 時的 V，維持到 T/2，再線性減到 T 時為 0')

def p1():
    s=62;xk=lambda k:0.55*k+0.025*k*k;X=lambda c:24+c*s;b=''
    b+=f'<rect class="pap" x="10" y="46" width="{f(X(6.2)-10)}" height="28"/><rect class="th" x="10" y="46" width="{f(X(6.2)-10)}" height="28"/>'
    for k in range(9):b+=D(X(xk(k)),60)
    b+=f'<rect class="bgf" x="{f(X(xk(2))-30)}" y="6" width="60" height="24" rx="6"/><rect class="th" x="{f(X(xk(2))-30)}" y="6" width="60" height="24" rx="6"/>'+T(X(xk(2)),23,'第三點','s','middle')+L(X(xk(2)),30,X(xk(2)),54,'th')
    for k in range(0,9,2):b+=L(X(xk(k)),82,X(xk(k)),96,'th')
    for i,v in enumerate(['1.2','1.4','1.6','1.8']):b+=T((X(xk(2*i))+X(xk(2*i+2)))/2,96,v,'s','middle')
    b+=T(10,122,'每 2 滴答（1/30 秒）的距離，單位 cm','s')
    return svg(f(X(6.2)+12),130,b,'紙帶上九個點，每兩個點間隔的距離依序為 1.2、1.4、1.6、1.8 公分，左邊數來第三點有標示')

def p2():
    s=3.4;y0=26;x=120;b='';lab='OABCDEFG'
    b+=f'<rect class="pap" x="{x-12}" y="{y0-12}" width="24" height="{f(64*s+24)}"/>'
    for k in range(8):
        y=y0+1.25*k*k*s;b+=D(x,y,3.4,'pf');b+=T(x+18,y+5,lab[k],'s')
    def br(ka,kb,t):
        ya,yb=y0+1.25*ka*ka*s,y0+1.25*kb*kb*s;return L(x-34,ya,x-34,yb,'th')+L(x-38,ya,x-30,ya,'th')+L(x-38,yb,x-30,yb,'th')+T(x-42,(ya+yb)/2+5,t,'s','end')
    b+=br(1,3,'10')+br(3,5,'20')+br(5,7,'30')+T(20,16,'距離（cm）','s')
    return svg(180,f(y0+64*s+24),b,'閃光照片：鋼珠由 O 落下，A 到 C 相距 10 公分、C 到 E 20 公分、E 到 G 30 公分')

def p14():
    b=L(20,40,300,40,'th')
    for x,l in [(60,'A'),(160,'B'),(260,'C')]:b+=D(x,40,5)+T(x,66,l,'','middle')
    return svg(320,80,b,'一直線上依序的 A、B、C 三點，AB 等於 BC')
def p15():
    b=L(20,70,320,70,'th')+L(70,64,70,76,'th')+L(280,64,280,76,'th')+T(70,94,'P','','middle')+T(280,94,'Q','','middle')
    b+=D(70,58,9,'kf')+A(84,58,130,58,'ks','kf')+A(110,28,50,28,'ps','pf')+T(54,18,'a = 6 m/s²','s')
    return svg(340,104,b,'物體在 P 點，速度向右，加速度 6 公尺每平方秒向左，右方有 Q 點')
def p16():
    b='';y1,y2=40,96;b+=L(10,y1+14,330,y1+14,'th')+L(10,y2+14,330,y2+14,'th')
    b+=f'<rect class="pf" x="120" y="{y1}" width="140" height="12" rx="3"/>'+T(190,y1-8,'甲車 200 m','s','middle')+A(266,y1+6,316,y1+6,'ps','pf')+T(292,y1-8,'40 m/s','s','middle')
    b+=f'<rect class="nf" x="50" y="{y2}" width="70" height="12" rx="3"/>'+T(85,y2+34,'乙車 100 m（靜止起動）','s','middle')
    b+=L(120,y1-4,120,y2+18,'dsh')+T(126,y2-6,'甲車尾 = 乙車頭','s')
    return svg(340,140,b,'兩條平行軌道，甲車尾端與乙車頭對齊時乙車由靜止起動')
def p49():
    b=L(20,180,140,180,'ln')+L(140,180,140,14,'ln')+L(20,180,140,90,'ns')+L(20,180,140,20,'ps')
    b+=D(140,82,7,'nf')+D(140,12,7,'pf')+T(96,118,'B','','middle')+T(60,96,'A','','middle')
    b+=f'<path class="th" d="M 56 180 A 36 36 0 0 0 48.8 158.4"/>'+T(62,172,'37°','s')
    return svg(170,196,b,'兩光滑斜面共用底端與水平底邊，B 斜面斜角 37 度，A 較陡，鋼球在各頂點')
def p51():
    ox,oy,W=24,236,120;b=L(ox,oy,ox+W+14,oy,'ln')+L(ox+W,oy,ox+W,20,'th')
    for a,l,c in [(15,'a','ps'),(45,'b','ns'),(60,'c','ks')]:
        h=W*math.tan(math.radians(a));b+=L(ox,oy,ox+W,oy-h,c)+T(ox+W+8,oy-h+5,l,'v')
    for r,a,t,dx in [(60,15,'15°',6),(44,45,'45°',4),(28,60,'60°',-30)]:
        x2,y2=ox+r*math.cos(math.radians(a)),oy-r*math.sin(math.radians(a));b+=f'<path class="th" d="M {ox+r} {oy} A {r} {r} 0 0 0 {f(x2)} {f(y2)}"/>'
    b+=T(ox+64,oy-4,'15°','s')+T(ox+46,oy-26,'45°','s')+T(ox+2,oy-48,'60°','s')
    return svg(180,250,b,'三個光滑斜面底邊相同，斜角 15、45、60 度，分別標為 a、b、c')
def p53():
    cx,cy,r=110,120,90;b=f'<circle class="ln" cx="{cx}" cy="{cy}" r="{r}"/>'+L(cx,cy-r,cx,cy+r,'dsh')
    def P(th,s): L_=2*r*math.cos(math.radians(th));return cx+s*L_*math.sin(math.radians(th)),cy-r+L_*math.cos(math.radians(th))
    C=P(35,-1);Dd=P(58,1);b+=L(cx,cy-r,*C,'ns')+L(cx,cy-r,*Dd,'ns')
    b+=T(cx,cy-r-8,'A','','middle')+T(cx,cy+r+18,'B','','middle')+T(C[0]-14,C[1]+6,'C','','middle')+T(Dd[0]+14,Dd[1]+6,'D','','middle')
    b+=T(cx-20,cy-r+42,'θ₁','s')+T(cx+6,cy-r+36,'θ₂','s')
    return svg(230,240,b,'鉛直圓，A 為最高點、B 為最低點，由 A 畫兩條光滑弦到 C 與 D，與鉛直直徑夾角分別為 θ1、θ2')
FIGS=dict(ex1=ex1,ex3=ex3,p1=p1,p2=p2,p14=p14,p15=p15,p16=p16,p49=p49,p51=p51,p53=p53)
