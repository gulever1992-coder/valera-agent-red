from PIL import Image, ImageFilter; import numpy as np, sys
SP='C:/Users/gulev/AppData/Local/Temp/claude/42ba1602f9930cef/fd3bf886-dbc0-427e-8153-70fecdaa6774/scratchpad'
g=np.array(Image.open('art_src/l7_chalk_digits.png').convert('RGB')).astype(float); Lg=g.mean(2)
segs=[(36,143),(165,236),(261,350),(366,473),(492,593),(606,707),(729,827),(840,937),(951,1049),(1068,1163)]
y0,y1=364,532; k=37/(y1-y0)
CW=29; at=Image.new('RGBA',(128+CW*10,56),(0,0,0,0))
clean=np.load('tools/p7v4/chalk_clean.npy')
at.paste(Image.fromarray(np.clip(clean,0,255).astype('uint8')).convert('RGBA'),(0,0))
for d,(a,b) in enumerate(segs):
    al=np.clip((Lg[y0:y1,a:b+1]-58)/(200-58),0,1)
    A=Image.fromarray((al*255).astype('uint8'),'L')
    w=max(1,round(A.width*k)); h=round(A.height*k); A=A.resize((w,h),Image.LANCZOS)
    A=A.point(lambda v: int(min(255,v*1.6)*0.86))
    im=Image.merge('RGBA',[Image.new('L',(w,h),c) for c in (222,194,152)]+[A])
    at.alpha_composite(im,(128+d*CW+(CW-w)//2,10))
at.save('assets/l7v4/chalk.png',optimize=True)
prev=Image.new('RGBA',at.size,(30,50,40,255)); prev.alpha_composite(at)
demo=prev.crop((0,0,128,56)).copy()
for i,ch in enumerate('0258'): demo.alpha_composite(at.crop((128+int(ch)*CW,0,128+int(ch)*CW+CW,56)),(int(6+i*28.75),0))
s=Image.new('RGB',(128*2+10,56)); s.paste(Image.fromarray(np.array(Image.open('assets/l7v4/af2.png').convert('RGB'))[162:218,2872:3000]),(0,0)); s.paste(demo.convert('RGB'),(138,0))
s.resize((s.width*3,s.height*3),Image.NEAREST).save(SP+'/chalkdemo.png')
