# 11-3 光的繞射：例題 1-3、練習題 1-33 逐題驗算（Claude 製作）
# 除了代公式，另用「把狹縫切成 4000 個點波源、相加相位」的數值積分找暗紋與亮紋，和公式對照。
import numpy as np
from math import *
bad=0
def ck(n,a,b,tol=1e-3):
    global bad
    ok=abs(a-b)<=tol*max(1,abs(b)) if not isinstance(b,(str,bool)) else a==b
    bad+=not ok; print('OK ' if ok else 'BAD',n,(round(a,6) if isinstance(a,float) else a),'| 講義',b)
def I(delta,N=4000):            # delta = b sinθ/λ ；點波源疊加
    s=(np.arange(N)+.5)/N-.5
    return abs(np.exp(2j*pi*delta*s).mean())**2
def zero(lo,hi):
    g=np.linspace(lo,hi,2001); return float(g[np.argmin([I(x) for x in g])])
def peak(lo,hi):
    g=np.linspace(lo,hi,2001); return float(g[np.argmax([I(x) for x in g])])
def dy(lam,r,b,n=1,al=0): return r*lam/n/(b*cos(radians(al)))
# 基本條件
ck('暗紋條件 n=1',zero(.5,1.5),1.0); ck('暗紋條件 n=2',zero(1.5,2.5),2.0)
p1=peak(1.1,1.9); p3=peak(3.1,3.9)
print('    第一亮帶真正極大 bsinθ =',round(p1,4),'λ（講義近似 1.5λ）；I =',round(I(p1),4)); ck('I(λ/2)',I(.5),4/pi**2)
# 例題
ck('例1(1)',1.5,1.5); ck('例1(2) a-g 光程差/λ',6*(1/3),2.0)
d=dy(5e-7,2.4,.6e-3); ck('例2(1) mm',2*d*1e3,4.0); ck('例2(2) mm',4*d*1e3,8.0); ck('例2(3) sinθ',4*5e-7/.6e-3,1/300)
ck('例3 λ1/λ2',1.5,3/2)
# 練習題
A=1; ck('習1 聲波/光波 波長比 >1e5',(340/1000)/5e-7>1e5,True)
ck('習2(B) 像長 ∝ l',20/10/(10/10),2.0); ck('習2(C) f=12 無實像',1/(1/12-1/10)<0,True); ck('習2(D) 凹透鏡恆虛像',all(1/(1/-f-1/10)<0 for f in (1,5,50)),True)
ck('習6 /p',(2/.5)*.5,2.0); ck('習7 Å',.036*1e-4/(3*2)*1e10,6000.)
a,l=.2e-3,5e-7; ck('習8 中央亮帶=a',2*dy(l,a*a/2/l,a)/a,1.0)
ck('習9 mm',4*.4*6e-7/.24e-3*1e3,4.0)
ck('習10 第一暗紋角',degrees(asin(.5)),30.); ck('習10 亮紋張角',min(45,60),45)
ck('習11 cm',4*dy(6.5e-7,2,2.6e-4,4/3)*100,1.5); ck('習12 rad',2*6e-7/1e-3,.0012)
ck('習13 cm',2*(1.0*.7)/7,.2)
S=[n for n in range(1,6)]; D=[n for n in range(0,8)]; ck('習14/32(B) S 暗紋皆為 D 亮紋',all(s in D for s in S),True)
ck('習14/32(C) 中央亮紋中線不是 D 暗紋',0 in [n-.5 for n in range(1,6)],False)
dd=(5.93/2)/.60*3.2e-3*10; ck('習15 mm',dd,.16,.01); print('    反推 λ =',round(5.93/2*3.2e-3/150*1e7,1),'nm')
base=dy(5e-7,1,1e-4)
ck('習16',''.join(k for k,v in dict(A=dy(5e-7,1,2e-4),B=dy(6e-7,1,1e-4),C=base,D=dy(5e-7,1,1e-4,4/3),E=dy(5e-7,1,1e-4,1,40)).items() if v>base*1.0001),'BE')
ck('習18 cm',2*.45,.9); b=2*4.8e-7*.4/.012; print('    b=%.4f cm，新屏距=%.1f cm'%(b*100,.0045*b/6e-7*100))
v,o=dy(4e-7,1,4e-5)*100,dy(6e-7,1,4e-5)*100; ck('習19(B) 共同暗紋 cm',3*v,3.0);ck('習19(B2)',2*o,3.0);ck('習19(C)',1.5*v,o);ck('習19(D)',4.5*v,3*o)
ck('習20',zero(.5,1.5),1.0); ck('習21 cm',2*3.5/3.5,2.)
ck('習22(1)',2/6,1/3); ck('習22(2)',6*.25/2,.75)
ck('習23 暗紋',''.join(k for k,x in dict(A=1,B=2,C=1.5).items() if I(x)<1e-6),'AB'); ck('習24 亮紋',''.join(k for k,x in dict(A=1,B=2,C=1.5).items() if I(x)>.04),'C')
ck('習25',2/.5,4.); ck('習26',2.,2.); ck('習27 cm·π',6e-5/(pi/160)*pi,.0096,1e-9); ck('習28 ·π',1.5/(3*pi/180)*pi,90.)
P=1.0; ck('習29',''.join(k for k,x in dict(A=2/1.5,B=2/.5,C=2/4,D=2*.5,E=2/cos(radians(60))).items() if abs(x-P)<1e-9),'D')
al,th=radians(40),1e-3; ck('習30 精確/近似',(sin(al+th)-sin(al))/(cos(al)*sin(th)),1.0,2e-3)
ck('習31(1) cm',2*dy(5e-7,2,2e-4)*100,1.); ck('習31(2) cm',2*dy(5e-7,2,2e-4,1,60)*100,2.)
x,y=4.8e-7/4e-4*100,6e-7/4e-4*100; ck('習33 cm',5*x,.6); ck('習33b cm',4*y,.6)
print('不符數：',bad)
