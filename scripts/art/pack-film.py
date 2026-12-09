"""Pack the rendered travel frames into small, independently loadable WebP sheets."""
from pathlib import Path
import json, shutil
from PIL import Image
base=Path(__file__).resolve().parents[2]/'public/story'
folder=base/'frames';out=base/'film';out.mkdir(exist_ok=True)
points=json.loads((folder/'index.json').read_text())
ids=sorted({source for _,source in points});lookup={source:i for i,source in enumerate(ids)}
w,h=Image.open(folder/('%04d.webp'%ids[0])).size
for start in range(0,len(ids),6):
    sheet=Image.new('RGBA',(w*3,h*2))
    for cell,src in enumerate(ids[start:start+6]):
        with Image.open(folder/('%04d.webp'%src)) as im:sheet.paste(im,(cell%3*w,cell//3*h))
    sheet.save(out/('sheet-%d.webp'%(start//6)),quality=86,method=4)
(out/'index.json').write_text(json.dumps({'width':w,'height':h,'frames':[[p,lookup[v]] for p,v in points]},separators=(',',':')))
shutil.rmtree(folder)
