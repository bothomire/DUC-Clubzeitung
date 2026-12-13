"""Build social metadata and responsive asset sizes using ffmpeg."""
import json,subprocess,sys
from pathlib import Path
base=(sys.argv[1] if len(sys.argv)>1 else 'https://bothomire.github.io/DUC-Clubzeitung').rstrip('/')+'/'
books=json.loads(Path('katalog.js').read_text('utf8').split('=',1)[1].strip().rstrip(';'))
def scale(src,width,dst):
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(src),'-vf',f'scale={width}:-2','-q:v','5',str(dst)],check=True)
scale('logo.png',192,'icon192.png')
sizes={}
for b in books:
 k=b['id'];d=Path('s')/k;d.mkdir(parents=True,exist_ok=True)
 src=Path('hefte')/k
 scale(src/'%d.jpg',480,d/'%d.jpg')
 sizes[k]=round(sum((src/f'{i}.jpg').stat().st_size+(src/f'mini/{i}.jpg').stat().st_size for i in range(1,b['pages']+1))/1e6,1)
 for i in range(1,b['pages']+1):
  name=f"DUC-Goch Clubzeitung · {k.replace('-', ' / ')} · Seite {i}"
  target=f'../../#{k}/{i}/lesen'
  url=f'{base}s/{k}/{i}'
  assert (d/f'{i}.jpg').stat().st_size<300000
  (d/f'{i}.html').write_text(f'''<!doctype html><html lang="de"><meta charset="utf-8">
<title>{name}</title><meta name="robots" content="noindex,nofollow">
<meta property="og:title" content="{name}">
<meta property="og:type" content="article">
<meta property="og:description" content="Diese Seite in der Clubzeitung des DUC Goch lesen">
<meta property="og:url" content="{url}.html">
<meta property="og:image" content="{url}.jpg">
<meta property="og:image:alt" content="{name}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<a href="{target}">{name} öffnen</a>
<script>location.replace("{target}")</script></html>''','utf8')
Path('sizes.js').write_text('window.issueMB='+json.dumps(sizes)+';')
