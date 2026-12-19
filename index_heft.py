"""Add a new issue to the search index. Run from repository root with PyMuPDF."""
import argparse,json,re,unicodedata
from pathlib import Path
import pymupdf

parser=argparse.ArgumentParser()
parser.add_argument('issue')
parser.add_argument('pdf')
parser.add_argument('--extras',type=Path,help='JSON with page numbers and [text, label] overrides')
parser.add_argument('--replace',action='store_true')
args=parser.parse_args()
target=Path('suchindex.json')
data=json.loads(target.read_text('utf8'))
if args.issue in data and not args.replace:
    parser.error('Ausgabe existiert. --replace überschreibt auch Fotobeschreibungen und OCR dieser Ausgabe.')
books=json.loads(Path('katalog.js').read_text('utf8').split('=',1)[1].strip().rstrip(';'))
book=next((x for x in books if x['id']==args.issue),None)
if not book:parser.error('Ausgabe fehlt in katalog.js')
extras=json.loads(args.extras.read_text('utf-8-sig')) if args.extras else {}
pages=[]
with pymupdf.open(args.pdf) as doc:
    for page in doc:
        width,height=page.rect.width,page.rect.height
        halves=2 if width>height else 1
        for col in range(halves):
            rect=pymupdf.Rect(col*width/halves,0,(col+1)*width/halves,height)
            raw=unicodedata.normalize('NFKC',page.get_text(clip=rect,sort=True))
            raw=re.sub(r'(?<=\w)\xad\s*','',raw)
            raw=re.sub(r'(?<=\w)-\s*\n\s*(?=[a-zäöü])','',raw)
            n=str(len(pages)+1)
            item=extras.pop(n,[' '.join(raw.split()),''])
            if not isinstance(item,list) or len(item)!=2 or not isinstance(item[0],str) or item[1] not in ('','Foto','Bildtext'):
                parser.error('Ungültiger Eintrag auf Seite '+n)
            if not item[1] and len(re.findall('[A-Za-zÄÖÜäöüß]',item[0]))<45:
                print('Wenig Text, Foto oder OCR prüfen:',n)
            pages.append(item)
if len(pages)!=book['pages'] or extras:parser.error('Seitenzahlen prüfen')
if any(not any(c.isalpha() for c in text) for text,label in pages):
    parser.error('Fehlende Texte über --extras ergänzen')
data[args.issue]=pages
target.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),'utf8')
