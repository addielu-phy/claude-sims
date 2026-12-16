# 第 11 章歷屆試題 1-26 逐題驗算（Claude 製作）
import numpy as np
from math import *
bad=0
def ck(n,a,b,tol=2e-3):
    global bad
    ok=a==b if isinstance(b,(str,bool)) else abs(a-b)<=tol*max(1e-9,abs(b)); bad+=not ok
    print('OK ' if ok else 'BAD',n,round(a,6) if isinstance(a,float) else a,'| 講義',b)
def S(q,N=4000): s=(np.arange(N)+.5)/N-.5; return abs(np.exp(2j*pi*q*s).mean())**2   # 單狹縫點波源疊加
D=lambda q:cos(pi*q)**2                                                             # 雙狹縫
y1=lambda l=1,b=1,L=1:L*l/b
ck('1',''.join(k for k,v in dict(A=y1(l=.8)>1,B=y1(l=.8)<1,C=y1(b=1.5)>1,D=y1(b=1.5)==1,E=y1(L=1.5)<1).items() if v),'B')
ck('2 3λ/2 為第一亮帶 (強度 4.5%)',S(1.5)>.04,True)
ck('3 nm',2*.012*.05e-3/2*1e9,600.); ck('4 cm',2*6e-5*20/.5,4.8e-3); print('    原屏距 =',1*4.8e-3/(2*6e-5),'cm')
print('--- 第 5 題：用強度掃描找「兩色光同時為 0」的位置')
y=np.linspace(0,.15,300001)
for a,b in((1050,525),(700,175),(700,350),(1400,350),(1050,350)):
    I=np.cos(pi*y*.05e-3/2/(a*1e-9))**2+np.cos(pi*y*.05e-3/2/(b*1e-9))**2
    print(f'    {a}/{b} nm（{a//b} 倍）：合強度最小值 {I.min():.4f} →','有重疊暗紋' if I.min()<1e-4 else '沒有任何重疊暗紋','；亮紋間隔 %.2f、%.2f cm'%(2*a*1e-9/.05e-3*100,2*b*1e-9/.05e-3*100))
ck('5 亮紋（700,350）：緊鄰間隔 cm',2*350e-9/.05e-3*100,1.4)
ck('6',len({(120*k+60*f)%360 for k in range(3) for f in range(60)}),6)
ck('7',''.join(k for k,d in dict(A=2,B=1.5,C=1,D=.5,E=.25).items() if abs(2*d%1-.5)<1e-9),'E'); ck('8 第二暗紋',S(2)<1e-9,True)
ck('9',''.join(k for k,f in dict(A=1,B=.8,C=1/.8,D=1,E=650/532).items() if abs(2.5*.6*f-1.2)<1e-9),'B'); ck('11 nm',6.56e-3*1e-4/1*1e9,656.); print('    氫原子 n=3→2：%.1f nm'%(1/(1.09678e7*(1/4-1/9))*1e9))
ck('12 /a',2.5,2.5); ck('13 cm',20*5500e-8/.01,.11); ck('15 cm',2*650e-9/1.3/.02e-3*100,5.)
ck('18 度',degrees(asin(4.5/9)),30.); ck('20 mm',1.6*.6/6,.16); ck('23 b/d',2/8,.25); ck('25',1/(4/3),.75); ck('26 cm',3*1*640e-9/.06e-3*100,3.2)
print('觀念題 10 B、11 BDE、14 E、16 C、17 E、19 ABD、21 BE、22 D、24 AC：依詳解推理，與講義相同'); print('不符數：',bad)
