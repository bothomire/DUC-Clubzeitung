import sys,json,re,unicodedata
from pathlib import Path
import pymupdf as pdf
def fold(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.casefold()) if not unicodedata.combining(c))

def boxes(words,rect,text):
    output=[]
    pending=''
    for x,y,r,b,word,*_ in words:
        token=fold(word)
        coords=[round(10000*v/d) for v,d in [(x-rect.x0,rect.width),(y-rect.y0,rect.height),(r-x,rect.width),(b-y,rect.height)]]
        split=token.endswith(('-',chr(173),chr(8208)))
        token=token.rstrip('-'+chr(173)+chr(8208))
        if pending and pending+token in text:
            token=pending+token
            coords=output.pop()[1:]+coords
        pending=token if split else ''
        if token:
            output.append([token,*coords])
    return [row for row in output if any(t in text for t in re.findall('[a-z0-9]+',row[0]))]

def scan(key,n,api):
    from PIL import Image
    from tesserocr import RIL,iterate_level
    with Image.open(f'hefte/{key}/{n}.jpg') as im:
        api.SetImage(im)
        api.Recognize()
        words=[]
        for item in iterate_level(api.GetIterator(),RIL.WORD):
            try:
                word=item.GetUTF8Text(RIL.WORD)
                if word: words.append((*item.BoundingBox(RIL.WORD),word))
            except RuntimeError:
                continue
        return words,pdf.Rect(0,0,*im.size)

def build(api):
    catalog=json.loads(Path('katalog.js').read_text('utf8').split('=',1)[1].strip().rstrip(';'))
    idx=json.loads(Path('suchindex.json').read_text('utf8'))
    Path('positionen').mkdir(exist_ok=True)
    for book in catalog:
        key=book['id']
        pages=[]
        with pdf.open(book.get('pdf') or sys.argv[1]) as doc:
            for page in doc:
                area=page.rect
                if key=='2021-1':area+= (21,21,-21,-21)
                halves=2 if area.width>area.height else 1
                for i in range(halves):
                    x=area.x0+i*area.width/halves
                    rect=pdf.Rect(x,area.y0,x+area.width/halves,area.y1)
                    text,kind=idx[key][len(pages)]
                    if kind=='Foto':
                        pages.append([])
                        continue
                    words=page.get_text('words',clip=rect)
                    if kind=='Bildtext': words,rect=scan(key,len(pages)+1,api)
                    pages.append(boxes(words,rect,fold(text)))
        assert len(pages)==book['pages'],key
        Path(f'positionen/{key}.json').write_text(json.dumps(pages,ensure_ascii=False,separators=(',',':')),'utf8')
        print(key,sum(map(len,pages)),flush=True)

if __name__=='__main__':
    import tesserocr as tr
    with tr.PyTessBaseAPI(path=sys.argv[2],lang='deu',psm=tr.PSM.AUTO) as api:
        build(api)
