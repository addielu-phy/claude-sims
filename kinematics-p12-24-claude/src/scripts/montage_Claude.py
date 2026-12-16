import sys,glob,os
from PIL import Image,ImageDraw
src,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]);fs=sorted(glob.glob(src+'/*.png'));scale=float(sys.argv[4]) if len(sys.argv)>4 else 0.5
per=int(sys.argv[5]) if len(sys.argv)>5 else 12
for k in range(0,len(fs),per):
    ims=[Image.open(f) for f in fs[k:k+per]];ims=[i.resize((int(i.width*scale),int(i.height*scale))) for i in ims]
    cw=max(i.width for i in ims);rows=(len(ims)+cols-1)//cols;rh=[max(i.height for i in ims[r*cols:(r+1)*cols])+16 for r in range(rows)]
    M=Image.new('RGB',(cw*cols,sum(rh)),'#bbb');d=ImageDraw.Draw(M);y=0
    for r in range(rows):
        for c in range(cols):
            j=r*cols+c
            if j<len(ims):M.paste(ims[j],(c*cw,y+16));d.text((c*cw+4,y+2),os.path.basename(fs[k+j]),fill='black')
        y+=rh[r]
    M.save(f'{out}_{k//per:02d}.png')
