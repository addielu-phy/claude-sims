# 歷屆試題題圖與示意圖（Claude 製作）
from figbase_Claude import *
W4=' style="stroke-width:4"'
def beams(x1,x2,ys,c='th',f='fi'): return ''.join(A(x1,y,x2,y,c,f,7) for y in ys)
def f1():
    s=T(60,52,'入射光束')+beams(16,104,(82,100,118))+L(120,40,120,94,'ln',' style="stroke-width:7"')+L(120,106,120,160,'ln',' style="stroke-width:7"')
    s+=L(136,94,300,54,'dsh')+L(136,106,300,146,'dsh')+L(136,100,352,100,'dsh')+'<rect class="fi" x="302" y="42" width="24" height="15"/><rect class="fi" x="302" y="143" width="24" height="15"/>'
    s+=A(314,78,314,59)+A(314,78,314,98)+T(306,83,'Δ'+I('y')+'₁','end')+D(120,326,186,I('L'))
    return svg(360,200,s,'平行光通過單狹縫，第一暗紋在屏幕上離中央線 Δy1，屏距 L')
def slitP(up,nA='',nB='',t1='單狹縫',t2='屏幕'):
    s=T(120,18,t1)+T(300,18,t2)+beams(14,84,(84,102,120,138))+L(120,28,120,102)+L(120,120,120,200)+L(300,28,300,200,'ln',' style="stroke-width:3"')
    y=52 if up else 176;s+=A(120,102,298,y,'ns','nf')+A(120,120,298,y,'ns','nf')+T(310,y+5,'P','start')+(T(114,98,nA,'end') if nA else '')+(T(114,136,nB,'end') if nB else '')
    return svg(340,212,s,'平行光通過單狹縫，兩邊緣的光線交會在屏幕上 P 點')
f2=lambda:slitP(True)
f8=lambda:slitP(False,'甲','乙')
def f5():
    s=''.join(f'<rect class="{"fi" if i%2==0 else "mu"}" x="{24+i*36-(4 if i%2==0 else 2)}" y="16" width="{8 if i%2==0 else 4}" height="104"/>' for i in range(9))
    s+=L(96,130,96,146)+L(132,130,132,146)+L(96,138,132,138)+T(114,166,'1.4 cm')
    return svg(336,176,s,'粗線與細線交替的等間隔條紋，相鄰粗線與細線相距 1.4 公分')
def f7():
    s='<path class="met" d="M14 176V142H44V112H150V142H206V112H268V142H306V176Z"/>'
    for x,y,n in((66,112,'甲'),(112,112,'乙'),(178,142,'丙'),(232,112,'丁')): s+=A(x,74,x,40)+A(x,74,x,y-2)+T(x,28,n)
    s+=T(190,194,'凹點底','middle','s')+L(184,182,180,146,'th')+T(306,84,'光碟表面','end','s')+L(268,88,256,110,'th')
    return svg(320,204,s,'光碟側視圖，甲乙丁照在表面，丙照在凹點底')
def f11():
    s='<rect class="ln" x="14" y="46" width="26" height="90"/>'+L(40,80,96,46,'ks')+L(40,102,96,136,'ks')+L(100,34,100,86,'ln',W4)+L(100,96,100,150,'ln',W4)+'<rect class="ln" x="122" y="40" width="9" height="100"/>'
    s+=L(102,91,176,50,'ks')+L(102,91,176,132,'ks')+L(180,30,180,82,'ln',W4)+L(180,88,180,94,'ln',W4)+L(180,100,180,152,'ln',W4)+L(330,30,330,152,'ln',' style="stroke-width:3"')
    s+=T(27,166,'氫燈')+T(92,166,'狹縫')+T(92,184,'S₀')+T(134,24,'濾光鏡')+T(182,172,'雙狹縫')+T(182,190,'S₁')+T(330,172,'屏幕')
    return svg(356,200,s,'氫燈、狹縫 S0、濾光鏡、雙狹縫 S1 與屏幕依序排列')
def f15():
    s='<path class="pap" d="M170 20L310 62V132L170 90Z"/><path class="ln" d="M170 20L310 62V132L170 90Z"/>'
    for i in range(1,17):
        x=170+i*140/17;y=20+i*42/17;s+=L(x,y+2,x,y+68,'th')
    s+='<path class="ln" d="M60 196L176 232A58 62 0 0 0 60 196Z"/><path class="met" d="M60 196L176 232V248L60 212Z"/><path class="ln" d="M60 196L176 232V248L60 212Z"/>'
    s+=A(118,214,170,146)+T(180,150,I('y'),'start')+A(176,240,236,258)+T(244,264,I('x'),'start')+f'<circle class="pf" cx="118" cy="222" r="4"/>'+T(128,252,'O')+A(64,268,110,228,'ps','pf',10)+T(58,284,'雷射光束','start')+T(240,14,'屏幕')
    return svg(330,294,s,'半圓皿直邊中央 O 點內側有雙狹縫，雷射沿 y 軸射入，屏幕在 y=2.0 公尺處')
def f16():
    s=''
    for n,nb,w,g,x in(('甲',4,15,8,10),('乙',5,11,7,134),('丙',6,9,5,252)):
        for i in range(nb): s+=f'<rect class="fi" x="{x+i*(w+g)}" y="14" width="{w}" height="84"/>'
        s+=T(x+(nb*(w+g)-g)/2,120,n)
    return svg(346,130,s,'甲、乙、丙三組條紋，間距由大到小')
def f19():
    s=T(52,34,'入射光')+beams(14,86,(52,74,96,118,140,162))+L(130,22,130,100,'ln',W4)+L(130,114,130,192,'ln',W4)+L(312,30,312,184,'ln',' style="stroke-width:7"')
    s+=L(130,107,312,30,'dsh')+L(130,107,312,107,'dsh')+T(312,22,'Q')+T(120,112,I('d'),'end')+T(130,210,'單狹縫')+T(312,204,'屏幕')
    a=atan2(77,182);r=60;s+=f'<path class="th" d="M{130+r} 107A{r} {r} 0 0 0 {n2(130+r*cos(a))} {n2(107-r*sin(a))}"/>'+T(200,98,'θ<tspan dy="4" font-size="10">m</tspan>','start')
    return svg(336,220,s,'單狹縫寬 d，屏幕邊緣 Q 與中垂線夾角為 θm')
def f24():
    s=beams(14,110,(40,62,84,106,128))+L(10,84,250,84,'dsh')+'<rect class="met" x="128" y="84" width="20" height="72"/>'+T(138,124,'M')+L(250,16,250,166,'ln',' style="stroke-width:3"')+''.join(L(250,y,264,y+12,'th') for y in range(18,160,10))+A(236,84,236,24)+T(228,34,'y','end')+T(230,79,'0','end')+T(272,22,'N','start')
    return svg(292,176,s,'光水平射向擋板 M，虛線為擋板頂端的水平延伸線，與牆 N 交於 y=0')
FIGQ={'q1':f1,'q2':f2,'q5':f5,'q7':f7,'q8':f8,'q11':f11,'q15':f15,'q16':f16,'q19':f19,'q24':f24}
# --- 詳解示意圖
def s6():
    s=''
    for j,(cx,t,angs) in enumerate(((80,'第 1 次閃光',(0,)),(220,'第 2 次閃光',(60,)),(380,'連續閃光',(0,60)))):
        s+=f'<circle class="th" cx="{cx}" cy="92" r="62"/>'
        for off in angs:
            for k in range(3):
                a=radians(off+120*k-90);s+=L(cx,92,cx+56*cos(a),92+56*sin(a),'ps' if off==0 else 'ns',' style="stroke-width:9;stroke-linecap:round"')
        s+=T(cx,182,t)
    return svg(470,194,s,'第一次閃光三片扇葉，第二次閃光轉過 60 度，合起來看到六片')
def s7():
    s='<path class="met" d="M30 190V96H150V150H330V96H440V190Z"/>'
    s='<path class="met" d="M30 190V96H150V150H330V96H440V190Z"/>'+A(230,28,230,148,'ns','nf')+A(250,148,250,28,'ps','pf')+A(370,28,370,94,'ns','nf')+A(390,94,390,28,'ps','pf')+L(150,96,330,96,'dsh')
    s+=A(180,123,180,97,'us','uf')+A(180,123,180,149,'us','uf')+T(170,128,I('d'),'end')+T(262,128,'下去 d、回來 d','start','s')+T(240,18,'丙')+T(380,18,'丁')
    return svg(470,200,s,'丙比丁多走凹點深度 d 的兩倍')
def s15():
    s='<path class="pap" d="M90 190A110 110 0 0 1 310 190Z"/><path class="ln" d="M90 190A110 110 0 0 1 310 190Z"/>'
    for o,c in((-9,'ps'),(9,'ns')): s+=L(200+o,190,200+o+118*sin(radians(28)),190-118*cos(radians(28)),c)+A(200+o+118*sin(radians(28)),190-118*cos(radians(28)),200+o+184*sin(radians(28)),190-184*cos(radians(28)),c,'pf' if o<0 else 'nf')
    s+=T(200,212,'O（雙狹縫）')+T(106,176,'液體 n = 1.3','start')+T(330,60,'空氣中兩光線的','start')+T(330,80,'波程差忽略','start')+T(330,150,'液體中波長','start')+T(330,170,'650 ÷ 1.3 = 500 nm','start')
    return svg(510,222,s,'兩狹縫發出的光在半圓皿的液體中產生波程差，沿半徑方向射出時不折射')
def s21():
    s=''
    for j,(x0,t,up) in enumerate(((20,'微粒說',1),(260,'實際（波動說）',0))):
        xc,yc=x0+100,100;s+=f'<rect class="met" x="{x0}" y="{yc}" width="200" height="90"/>'+L(x0,yc,x0+200,yc)+L(xc,16,xc,186,'dsh')
        a,b=radians(50),asin(sin(radians(50))/1.5);l=62;m=l*1.5 if up else l/1.5
        s+=A(xc-l*1.2*sin(a),yc-l*1.2*cos(a),xc,yc,'ks','kf')+A(xc,yc,xc+m*sin(b),yc+m*cos(b),'ps' if up else 'ns','pf' if up else 'nf',9)+T(x0+100,208,t)+T(x0+8,178,'變快' if up else '變慢','start')
    return svg(480,218,s,'兩種說法都偏向法線，但微粒說預測玻璃中速率變快，實際是變慢')
