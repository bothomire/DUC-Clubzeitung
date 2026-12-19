"""Add a new issue to the search index. Run from repository root with PyMuPDF."""
import argparse,json,re,unicodedata
from pathlib import Path
import pymupdf

def page_text(page, rect):
    """Keep PDF paragraphs intact. Read columns separately between wide headings."""
    middle=(rect.x0+rect.x1)/2
    blocks=[b for b in page.get_text('blocks',clip=rect,sort=False) if b[6]==0 and b[4].strip()]
    def column(b):
        if b[2]<=middle+2: return 0
        if b[0]>=middle-2: return 1
        return 2
    sides=[b for b in blocks if column(b)!=2]
    two=all(any(column(b)==c and len(b[4])>=45 for b in sides) for c in (0,1))
    if two:
        # A heading spans the gutter. Captions beside body text should not split it.
        breaks=sorted(b[3] for b in blocks if column(b)==2 and b[2]-b[0]>rect.width*.40
                      and not any(s[1]+2<(b[1]+b[3])/2<s[3]-2 for s in sides))
        def order(b):
            band=sum(y<b[1]+1 for y in breaks)
            return band,column(b),b[1],b[0]
        blocks.sort(key=order)
    else:
        blocks.sort(key=lambda b:(b[1],b[0]))
    raw='\n'.join(b[4].strip() for b in blocks)
    raw=re.sub(r'(?<=\w)-[ \t]*\n[ \t]*(?=[A-ZÄÖÜ])','-',raw)
    raw=unicodedata.normalize('NFKC',raw).replace('\u200b','')
    raw=re.sub(r'(?<=\w)\xad\s*','',raw)
    raw=re.sub(r'(?<=[^\W\d_])[-‐]\s*\n\s*(?!(?:und|oder|bzw|sowie)\b)(?=[a-zäöüß])','',raw)
    raw=re.sub(r'\b([A-Za-zÄÖÜäöüß]{3,})\1\b',r'\1',raw)
    raw=re.sub(r'\bDE\d\d(?:\s*\d){18}\b','',raw)
    return ' '.join(raw.split())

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
            raw=page_text(page,rect)
            n=str(len(pages)+1)
            item=extras.pop(n,[raw,''])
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
