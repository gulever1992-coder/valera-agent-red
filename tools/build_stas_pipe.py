"""Pack the 4x3 Google Flow sheet; retain natural proportions of every pose."""
from pathlib import Path
from PIL import Image
from scipy import ndimage
import numpy as np
import json,sys
R=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1])
im=Image.open(src).convert('RGBA')
parts=[]
for i in range(12):
    x,y=i%4,i//4
    part=im.crop((round(x*im.width/4),round(y*im.height/3),round((x+1)*im.width/4),round((y+1)*im.height/3)))
    a=np.array(part)
    labels,n=ndimage.label(a[:,:,3]>24)
    sizes=np.bincount(labels.ravel());sizes[0]=0
    keep=np.where(sizes>max(12,sizes.max()*0.0007))[0]
    a[:,:,3]=np.where(np.isin(labels,keep),a[:,:,3],0)
    part=Image.fromarray(a);part=part.crop(part.getbbox());parts.append(part)
scale=240/max(p.height for p in parts[9:])
parts=[p.resize((round(p.width*scale),round(p.height*scale)),Image.Resampling.LANCZOS) for p in parts]
w=sum(p.width+2 for p in parts)+1;h=max(p.height for p in parts)+2
atlas=Image.new('RGBA',(w,h));frames=[];x=1
for p in parts:
    atlas.paste(p,(x,1));frames.append([x,1,p.width,p.height,p.width//2,p.height]);x+=p.width+2
names=['sit','sit2','reach','wind','throw','laugh','jump','fall','land','run0','run1','run2']
dest=R/'tools/no_passenger_art';dest.mkdir(exist_ok=True)
atlas.save(dest/'stasPipe8.png')
(dest/'stasPipe8.json').write_text(json.dumps({'f':frames,'n':names},separators=(',',':')),encoding='utf-8')
atlas.save(R/'assets/l8/stasPipe8.png')
print('Packed 12 Flow frames:',atlas.size)
