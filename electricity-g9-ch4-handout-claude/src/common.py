import sys,json,os,glob
sys.path.insert(0,os.getcwd())
import pymupdf as fitz
from PIL import Image,ImageDraw,ImageFont
CFG=json.load(open('project.json'));DOC=fitz.open(CFG['pdf'])
FT=lambda n:ImageFont.load_default(n)
def crop(page,rect,z):
    pm=DOC[page-1].get_pixmap(matrix=fitz.Matrix(z,z),clip=fitz.Rect(rect) if rect else None)
    return Image.frombytes('RGB',(pm.width,pm.height),pm.samples)
def pack(ims,prefix,MW=1900,MH=1600,gap=6):
    """把小圖排進大張總表，供 Read 檢視"""
    os.makedirs(os.path.dirname(prefix) or '.',exist_ok=True)
    for f in glob.glob(prefix+'[0-9]*.png'):os.remove(f)
    sh=[];cur=None;x=y=h=0
    for o in ims:
        if o.width>MW:o=o.resize((MW,round(o.height*MW/o.width)))
        if cur is None:cur=Image.new('RGB',(MW,MH),'white')
        if x+o.width>MW:x=0;y+=h+gap;h=0
        if y+o.height>MH and (x or y):sh.append(cur);cur=Image.new('RGB',(MW,MH),'white');x=y=h=0
        cur.paste(o,(x,y));x+=o.width+gap;h=max(h,o.height)
    if cur:sh.append(cur)
    for i,s in enumerate(sh):s.save(f'{prefix}{i}.png')
    print(f'{prefix}0..{len(sh)-1}.png',len(ims),'張')
