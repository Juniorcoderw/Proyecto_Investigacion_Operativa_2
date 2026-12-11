from pathlib import Path
import subprocess,json
from pypdf import PdfReader
import pdfplumber
from PIL import Image,ImageOps,ImageDraw
root=Path(__file__).resolve().parents[1]/'output/unidad2-documentos'
qa=root/'revision';qa.mkdir(exist_ok=True)
res=[]
for pdf in root.glob('*.pdf'):
 count=len(PdfReader(pdf).pages);print(pdf.name,count)
 target=qa/pdf.stem;target.mkdir(exist_ok=True)
 subprocess.run(['pdftoppm','-r','100','-png',str(pdf),str(target/'pagina')],check=True)
 with pdfplumber.open(pdf) as doc:
  for i,page in enumerate(doc.pages):
   words=page.extract_words();bad=[w['text'] for w in words if w['x0']<30 or w['x1']>page.width-30 or w['top']<20 or w['bottom']>page.height-18]
   res.append({'archivo':pdf.name,'pagina':i+1,'palabras':len(words),'fuera_margen':bad})
 imgs=sorted(target.glob('pagina-*.png'),key=lambda p:int(p.stem.split('-')[-1]))
 for start in range(0,len(imgs),4):
  canvas=Image.new('RGB',(1600,2320),'#d6dce2');draw=ImageDraw.Draw(canvas)
  for k,img in enumerate(imgs[start:start+4]):
   im=Image.open(img);im.thumbnail((790,1125));x=(k%2)*800+(800-im.width)//2;y=(k//2)*1160+25;canvas.paste(im,(x,y));draw.text((x+10,y-18),f'{pdf.stem} - {start+k+1}',fill='black')
  canvas.save(qa/f'{pdf.stem}-hoja-{start//4+1}.jpg',quality=92)
(qa/'control.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf-8')
print('Anomalías de margen:',[r for r in res if r['fuera_margen']])
