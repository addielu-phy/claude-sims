import json
from figs import B
open('site/js/scenes00.js','w').write('window.FIGB='+json.dumps({k:[int(k.split('_')[0]),*b,595.32] for k,b in B.items()},separators=(',',':'))+';')
