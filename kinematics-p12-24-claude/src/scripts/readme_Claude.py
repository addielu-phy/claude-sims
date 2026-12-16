# 產生 README 與題目表（Claude 製作）
import re,html,os
HERE=os.path.dirname(os.path.abspath(__file__))
ns={}
for f in ['content1_Claude.py','content2_Claude.py']:
    exec(open(os.path.join(HERE,f)).read(),ns)
P=ns['P']
def plain(s):
    s=re.sub(r'<[^>]+>','',s);s=html.unescape(s)
    s=re.sub(r'\\dfrac\{([^}]*)\}\{([^}]*)\}',r'(\1)/(\2)',s);s=re.sub(r'\\frac\{([^}]*)\}\{([^}]*)\}',r'(\1)/(\2)',s)
    s=re.sub(r'\\d?frac(\d)(\d)',r'\1/\2',s);s=re.sub(r'\\sqrt(\d)',r'√\1',s)
    s=re.sub(r'\\sqrt\{([^}]*)\}',r'√(\1)',s);s=re.sub(r'\\mathrm\{([^}]*)\}',r'\1',s);s=re.sub(r'\\text\{([^}]*)\}',r'\1',s)
    s=re.sub(r'\\\(|\\\)|\\\[|\\\]','',s);s=s.replace('\\ ',' ').replace('\\,',' ').replace('\\times','×').replace('\\circ','°').replace('^\\circ','°').replace('\\','')
    s=s.replace('^{2}','²').replace('^2','²').replace('{','').replace('}','')
    return re.sub(r'\s+',' ',s.replace('答案：','').replace('|','／')).strip()
rows='\n'.join(f"| {d['tag']} | {plain(d['title'])} | {plain(d['src'])} | {plain(d['ans'])} |" for d in P)
D=os.path.join(HERE,'..','..')
t=open(D+'/README.md').read()
t=re.sub(r'(\|---\|---\|---\|---\|\n)(.*?)(\n\n## 檔案)',lambda m:m.group(1)+rows+m.group(3),t,flags=re.S)
open(D+'/README.md','w').write(t);print(len(P))
