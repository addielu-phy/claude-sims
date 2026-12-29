"""自動算每題的切線與按鈕位置：L[(頁,題號字串)]=(cut,btn)；overlay 圖輸出 view/lay*.png"""
import re,sys
from q import lines,D
from figs import B
BW,BH=52,15
def starts(i):
    ls=[l for l in lines(i) if not re.match(r'P-\d+$',l[4])]
    out=[]
    for k,l in enumerate(ls):
        s=l[4].translate(str.maketrans('０１２３４５６７８９','0123456789'))
        m=re.match(r'(例\s*\d+|\d+(?: \d)?)\s*、',s)
        if m and l[2]<46: out.append((k,m.group(1).replace(' ','')))
    return ls,out
L={}
def own(i,k,y0,y1): return [b for n,b in B.items() if int(n.split('_')[0])==i]
MAN={}
def run():
    for i in range(4,36):
        ls,st=starts(i)
        pre=[]
        if i in(20,30,32): st=[(0,'續')]+st
        for j,(k,nm) in enumerate(st):
            e=st[j+1][0] if j+1<len(st) else len(ls)
            seg=ls[k:e]
            nxt=ls[e][0] if e<len(ls) else 660
            # 下一題開頭可能有分子行在上面
            if e<len(ls) and seg and len(seg)>1 and seg[-1][0]>ls[e][0]-14 and (seg[-1][3]-seg[-1][2]<60 or seg[-1][2]>300) and '題' not in seg[-1][4]:
                nxt=seg[-1][0]; seg=seg[:-1]
            if any('補充習題' in s[4] or '歷屆' in s[4] for s in seg):
                h=[t for t,s in enumerate(seg) if '補充習題' in s[4] or '歷屆' in s[4]][0]; nxt=seg[h][0]-4; seg=seg[:h]
            bot=max(s[1] for s in seg)
            last=seg[-1]
            m=max((s for s in seg if s[1]>bot-13),key=lambda s:s[3])
            fg=[b for n,b in B.items() if int(n.split('_')[0])==i]
            def free(x,y):
                if x+BW>506: return False
                for b in fg:
                    if x<b[2] and x+BW>b[0] and y<b[3] and y+BH>b[1]: return False
                for s in seg:
                    if y<s[1]-2 and y+BH>s[0]+2 and x<s[3]+2 and x+BW>s[2]-2: return False
                return True
            c=[]
            if '題】' in last[4] or '題 】' in last[4]: c=[(last[2]-BW-10,last[0]-1),(60,last[0]-1)]
            c+=[(m[3]+10,(m[0]+m[1])/2-7.5),(50,bot+2)]
            btn=next(((x,y) for x,y in c if free(x,y) and y+BH<nxt+1),None)
            f=[b[3] for b in fg if b[1]<bot and b[3]>seg[0][0]+6 and b[1]>=seg[0][0]-14]
            low=max([bot,btn[1]+BH if btn else 0]+f)
            nf=[b[1] for b in fg if b[1]>=bot-6]
            hi=min([nxt]+nf)
            cut=(low+min(hi,low+14))/2 if hi>=low else (bot+nxt)/2
            L[(i,nm)]=(round(cut,1),btn and (round(btn[0]),round(btn[1],1)))
            if hi<low or not btn: print('手動',i,nm,'low',low,'hi',hi,btn,last[:4])
run()
if __name__=='__main__':
    import pymupdf
    from PIL import Image,ImageDraw
    ims=[]
    for i in range(4,36):
        if i==12: continue
        p=D[i-1].get_pixmap(matrix=pymupdf.Matrix(1.5,1.5));im=Image.frombytes('RGB',(p.width,p.height),p.samples);d=ImageDraw.Draw(im)
        for (a,n),(c,b) in L.items():
            if a==i:
                d.line((0,c*1.5,800,c*1.5),fill='red',width=1)
                if b:d.rectangle((b[0]*1.5,b[1]*1.5,(b[0]+BW)*1.5,(b[1]+BH)*1.5),outline='blue',width=2)
        for n,b in B.items():
            if int(n.split('_')[0])==i:d.rectangle([v*1.5 for v in b],outline='#0a0')
        ims.append(im.crop((0,40,im.width,1010)))
    for k in range(0,len(ims),6):
        s=ims[k:k+6];W=Image.new('RGB',(774*3,970*2),'white')
        for j,x in enumerate(s):W.paste(x,(774*(j%3),970*(j//3)))
        W.save(f'view/lay{k//6}.png')
    print(len(L))
