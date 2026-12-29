import pymupdf as fitz,re,sys
D=fitz.open('source.pdf')
def lines(pg):
    p=D[pg-1];L=[]
    for w in p.get_text('words'):
        x0,y0,x1,y1,t=w[:5]
        L.append([y0,y1,x0,x1,t])
    L.sort(key=lambda a:(a[0]+a[1])/2);R=[]
    for a in L:
        m=(a[0]+a[1])/2
        if R and abs((R[-1][0]+R[-1][1])/2-m)<5: r=R[-1];r[4].append((a[2],a[4]));r[0]=min(r[0],a[0]);r[1]=max(r[1],a[1]);r[2]=min(r[2],a[2]);r[3]=max(r[3],a[3])
        else: R.append([a[0],a[1],a[2],a[3],[(a[2],a[4])]])
    return [(round(r[0]),round(r[1]),round(r[2]),round(r[3]),' '.join(t for _,t in sorted(r[4]))) for r in R]
if __name__=='__main__':
    print(D[0].rect)
    for i in range(4,36):
        print('=== p',i)
        for l in lines(i):print(l[:4],l[4][:26])
