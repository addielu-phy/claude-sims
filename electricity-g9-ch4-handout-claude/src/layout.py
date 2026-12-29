"""每題切線、按鈕、答案白塊：L[(頁,key)]=dict(cut,btn,mask)；python3 layout.py 輸出 view/lay*.png"""
import re,sys
from q import lines,D
from figs import B
BW,BH=52,15
L={}
STOP=r'(二、|一、選擇|三、求|【解答】|練習題)'
def spans(i):
    for b in D[i-1].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                c=s['color'];r,g,bl=c>>16,(c>>8)&255,c&255
                if s['text'].strip() and max(r,g,bl)-min(r,g,bl)>60: yield s['bbox'],s['text'].strip(),(r,g,bl)
def color_masks(i,y0,y1):
    """紅字、綠字答案：整行的合併，【】內只遮中間"""
    row={}
    for (x0,a,x1,b),t,c in spans(i):
        m=(a+b)/2
        if not y0<=m<y1 or t.startswith('三、') or (258<m<270 and i==36): continue
        if t in '【】' : continue
        if t.startswith('【') and t.endswith('】') and '答案' not in t: row[(round(m),x0)]=[x0+11.5,a-1,x1-11.5,b+1]; continue
        full='答案' in t or '解析' in t or c[1]>100
        k=None
        for q,v in row.items():
            if abs((v[1]+v[3])/2-m)<5 and (x0-v[2]<9) and x0>=v[0]-1: k=q
        if k: v=row[k];v[2]=max(v[2],x1);v[1]=min(v[1],a-1);v[3]=max(v[3],b+1)
        else: row[(round(m),x0)]=[x0-.5,a-1,x1+.5,b+1]
    return [tuple(round(z,1) for z in v) for v in row.values()]
def starts(i):
    ls=[l for l in lines(i) if l[0]<768 and l[0]>30]; out=[]
    for k,l in enumerate(ls):
        s=l[4]
        m=re.match(r'^(?:[\(（]\s*[\)）]\s*)?(\d{1,2})\s*\.(?!\d)',s)
        if m and l[2]<72: out.append((k,int(m[1])))
        elif s.replace(' ','').startswith('【解答】') or (i in(19,28) and '一、選擇' in s): ls=ls[:k]; break
        elif re.match(STOP,s.replace(' ','')): out.append((k,None))
    return ls,out
PG={7:'a',8:'a',9:'a',10:'a',16:'b',17:'b',18:'b',19:'b',22:'c',23:'c',24:'c',25:'ct',26:'ct',27:'ct',28:'cg',34:'ds',35:'ds',36:'df',37:'dp',38:'dp',39:'dp',40:'dp',41:'dq',42:'dq'}
CROSS={7:[],9:['a16'],10:['a26'],23:['c2'],27:['ct14'],28:['cg1'],36:['df4'],39:['dp12'],40:['dp18'],42:['dq18']}  # 開頭延續前頁的題
SKIP={(8,16),(9,26),(22,2),(26,14),(38,12),(39,18),(41,18),(35,-4)}
def run():
    for i,pre in PG.items():
        ls,st=starts(i)
        if CROSS.get(i): st=[(0,CROSS[i][0])]+st
        for j,(k,nm) in enumerate(st):
            if nm is None:
                t=ls[k][4]
                if '填充' in t: pre={35:'df',40:'dq'}.get(i,pre)
                if '題組' in t: pre='cg'
                continue
            key=nm if isinstance(nm,str) else pre+str(nm)
            e=st[j+1][0] if j+1<len(st) else len(ls)
            nxt=ls[e][0] if e<len(ls) else 768
            seg=ls[k:e]
            if i==28 and nm==3: seg=[s for s in seg if s[0]<640]; nxt=640
            if not seg: continue
            if (i,nm) in SKIP or key in('cg1',) and i==27 or (key=='df4' and i==35): continue
            bot=max(s[1] for s in seg); top=seg[0][0]
            fg=[b for n,b in B.items() if int(n.split('_')[0])==i]
            ms=color_masks(i,top-2,nxt-2) if i>33 else []
            def free(x,y):
                if x+BW>591: return False
                for b in fg:
                    if x<b[2] and x+BW>b[0] and y<b[3] and y+BH>b[1]: return False
                for s in ls:
                    if y<s[1]-2 and y+BH>s[0]+2 and x<s[3]+2 and x+BW>s[2]-2: return False
                return True
            last=max((s for s in seg if s[1]>bot-13),key=lambda s:s[3]); c=[]
            am=[m for m in ms if m[0]<58 and '】' ]
            if am and i>=34: c=[(am[0][0]+4,am[0][1]-.5)]
            else: c=[(last[3]+8,(last[0]+last[1])/2-7.5)]+[(s[3]+8,(s[0]+s[1])/2-7.5) for s in seg[::-1]]
            btn=c[0] if am and i>=34 else next(((x,y) for x,y in c if free(x,y)),None) or (3,(last[0]+last[1])/2-7.5)
            f=[b[3] for b in fg if b[1]<bot+30 and b[1]>=top-16 and b[3]<nxt+14]
            low=max([bot,btn[1]+BH]+f+[m[3] for m in ms])
            cut=(low+min(nxt,low+16))/2 if nxt>=low else (bot+nxt)/2
            if nxt<low: print('擠',i,key,'low',round(low),'next',nxt)
            L[key]=dict(pg=i,cut=round(cut,1),btn=(round(btn[0]),round(btn[1],1)),mask=ms)
run()
def M(key,pg,cut,btn,mask=()): L[key]=dict(pg=pg,cut=cut,btn=btn,mask=list(mask))
M('ae1',2,765,(420,738)); M('ae2',3,484,(57,461)); M('ae3',3,668,(57,647))
M('ka',10,470,(116,379.5),[(58,398,537,452)])
M('be1',12,474,(480,451),[(427,450,541,467)]); M('bl1',12,768,(350,751),[(424,751,541,767.5)])
M('be2',13,240,(486,221.5),[(466,221,541,236)]); M('be3',13,472,(486,452.5),[(484,452,541,467)]); M('be4',13,765,(486,743.5),[(446,743,541,758.5)])
M('be5',14,254,(486,235),[(503,235,541,250)]); M('be6',14,534,(486,513.5),[(484,513,541,528.5)]); M('bl2',14,768,(420,750.5),[(505,751,541,766)])
M('be7',15,228,(486,207.5),[(474,207,541,222.5)]); M('bl3',15,588,(208,566.5),[(285,566,541,582)]); M('be8',15,769,(476,752.5),[(427,752,541,767.5)])
M('kb',19,218,(116,125.5),[(51,144,540,197)])
M('kc1',28,768,(116,644),[(56,660.5,540,763)]); M('kc2',29,532,(486,454),[(50,33,541,466),(70,481,300,526)])
M('de1',33,216,(486,197),[(425,196,541,212)]); M('de2',33,436,(486,416),[(445,412,541,433)]); M('de3',33,682,(486,662),[(505,661,541,677)]); M('de4',34,212,(486,190.5),[(505,190,541,206)])
M('dr1',36,384,(186,364.5),[(60,364,170,380)]); M('dr2',36,533,(186,512.5),[(60,512,178,528)]); M('dr3',36,690,(186,658),[(60,633,170,674)]); M('dr4',37,150,(230,127),[(60,104,218,145)])
M('ct14',27,124,(282,60))
L['b5']['cut']=514.5; L['ct9']['cut']=230.6
L['ds5']['mask'].append((168,255,433,294)); L['dq1']['mask']=[(182,311,240,330)]; L['dq6']['mask'].append((343,572,362,608))
L['df4']['xm']={35:[(203,734,216.5,748),(203,752,216.5,766)]}
for k in ('cg4','cg5','cg6'): L.pop(k,None)
L['c2']['btn']=(470,8); L['ct3']['btn']=(536,308); L['ct8']['btn']=(462,149); L['dq12']['btn']=(275,200); L['ct3']['btn']=(536,309); L['ct13']['btn']=(523,617.5); L['ct18']['btn']=(499,442); L['b24']['btn']=(271,367)
if __name__=='__main__':
    import pymupdf
    from PIL import Image,ImageDraw
    ims=[]
    for i in sorted({v['pg'] for v in L.values()}):
        p=D[i-1].get_pixmap(matrix=pymupdf.Matrix(1.4,1.4));im=Image.frombytes('RGB',(p.width,p.height),p.samples);d=ImageDraw.Draw(im);z=1.4
        for n,b in B.items():
            if int(n.split('_')[0])==i:d.rectangle([v*z for v in b],outline='#0a0')
        for k,v in L.items():
            if v['pg']!=i: continue
            d.line((0,v['cut']*z,840,v['cut']*z),fill='red');b=v['btn']
            for m in v['mask']:d.rectangle([q*z for q in m],outline='#f0f')
            d.rectangle((b[0]*z,b[1]*z,(b[0]+BW)*z,(b[1]+BH)*z),outline='blue',width=2);d.text((b[0]*z+4,b[1]*z+4),k,fill='blue')
        ims.append(im.crop((50,40,im.width,1110)))
    for k in range(0,len(ims),3):
        s=ims[k:k+3];W=Image.new('RGB',(790*3,1072),'white')
        for j,x in enumerate(s):W.paste(x,(790*j,0))
        W.save(f'view/lay{k//3}.png')
    print(len(L),'題',len(ims))
