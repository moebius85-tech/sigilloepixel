# uso: python3 filigrana.py input output  -> sigillo Sigillo&Pixel grande al centro, bianco semitrasparente
import sys, math, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA'); W,H=im.size
S=int(W*0.66); L=Image.new('L',(S,S),0); d=ImageDraw.Draw(L)
c=S/2
# bordo ondulato da ceralacca + anello interno
pts=[(c+(S*0.47+S*0.012*math.sin(a*14))*math.cos(a), c+(S*0.47+S*0.012*math.sin(a*14))*math.sin(a)) for a in [i*2*math.pi/720 for i in range(721)]]
d.line(pts,fill=255,width=max(3,S//110))
d.ellipse([c-S*0.40,c-S*0.40,c+S*0.40,c+S*0.40],outline=255,width=max(2,S//200))
G='/usr/share/fonts/truetype/google-fonts/'
def F(names,size):
    for n in names:
        g=glob.glob(G+n)
        if g: return ImageFont.truetype(g[0],size)
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf',size)
big=F(['GreatVibes*','Lora-Italic*'],int(S*0.30)); mid=F(['Lora-Italic*'],int(S*0.095)); sm=F(['Lora-Italic*','Lora*'],int(S*0.055))
for t,f,y in [('S&P',big,0.44),('Sigillo&Pixel',mid,0.66),('bozza riservata',sm,0.77)]:
    tw=d.textlength(t,font=f); bb=d.textbbox((0,0),t,font=f)
    d.text((c-tw/2,S*y-(bb[1]+bb[3])/2),t,font=f,fill=255)
x,y=(W-S)//2,int(H*0.52-S/2)
halo=Image.new('RGBA',(S,S),(30,30,40,0)); halo.putalpha(L.filter(ImageFilter.GaussianBlur(S/160)).point(lambda v:int(v*0.28)))
white=Image.new('RGBA',(S,S),(255,255,255,0)); white.putalpha(L.point(lambda v:int(v*0.55)))
im.alpha_composite(halo,(x,y)); im.alpha_composite(white,(x,y))
im.convert('RGB').save(dst,quality=90)
