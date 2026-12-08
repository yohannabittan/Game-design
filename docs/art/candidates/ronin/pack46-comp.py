import numpy as np, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R='docs/art/candidates/ronin/'; A='games/ronin/assets/'
road=Image.open(R+'road-scroll.png').convert('RGB'); PPU=road.width/1903.0   # painting px per unit
moonim=Image.open(A+'moon.webp').convert('RGBA')
wreath=Image.open(R+'mark44-wreath-A.png').convert('RGBA')
seals={k:Image.open(A+f'seal-{k}.webp').convert('RGBA') for k in ['wind','earth','void']}
KF=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',100)
NF='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
shaf=np.asarray(Image.open(W+'/mark46-shafts.png').convert('L'),dtype=np.float32)/255 if False else None
LIGHT=np.array([255,238,208],np.float32)/255
STOPS={'storm':(378,361,'嵐','storm'),'shadow':(548,302,'影','shadow'),'way':(935,347,'道','the way')}
CW,CH,UP=160,190,95   # crop units; moon centre at UP below top
def rng(seed): return np.random.default_rng(seed)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def shaft_layer(u,W_,H_,cx,cy,seed=1):
    """painted beams, origin at (cx,cy) px; 5 uneven beams from the 3-beam painting and its mirror"""
    sh=Image.open(WD+'/mark46-shafts.png').convert('L'); ox,oy=545,960
    out=np.zeros((H_,W_),np.float32)
    for mirror,ang,scl,gain in [(0,-12,1.0,1.0),(1,8,0.85,0.9),(0,26,0.6,0.7),(1,-30,0.5,0.55)]:
        im=sh.transpose(Image.FLIP_LEFT_RIGHT) if mirror else sh
        px=(1024-ox) if mirror else ox
        s=scl*110*u/ (oy)   # beam length ~ 110*scl units
        im2=im.resize((int(1024*s*1.5),int(1024*s)),Image.LANCZOS).rotate(ang,center=(px*s*1.5,oy*s),resample=Image.BICUBIC)
        a=np.asarray(im2,np.float32)/255
        x0=int(round(cx-px*s*1.5)); y0=int(round(cy-oy*s))
        for yy in range(a.shape[0]):
            Y=y0+yy
            if Y<0 or Y>=H_: continue
            xs=max(0,x0); xe=min(W_,x0+a.shape[1])
            if xe>xs: out[Y,xs:xe]=np.maximum(out[Y,xs:xe],a[yy,xs-x0:xe-x0]*gain)
    out[int(cy):,:]=0   # nothing below the moon's middle
    return out
WD='docs/art/candidates/ronin'

def brush_noise(th,seed,amp):
    r=rng(seed); n=np.zeros_like(th)
    for f,w in [(3,1.0),(5,0.8),(9,0.6),(17,0.4)]:
        n+=w*np.cos(f*th+r.uniform(0,6.28))
    return 1+amp*n/2.0


def scene(box,stops,g,seed=3):
    """box=(left,top,w,h) in road units; stops=[(name,variant,wreath)]; g px per unit. Returns RGB."""
    bx,by,CW_,CH_=box; u=g; W_,H_=int(CW_*u),int(CH_*u)
    pb=(bx*PPU,by*PPU,(bx+CW_)*PPU,(by+CH_)*PPU)
    img=np.asarray(road.crop(tuple(int(round(v)) for v in pb)).resize((W_,H_),Image.LANCZOS),np.float32)/255
    yy,xx=np.mgrid[0:H_,0:W_].astype(np.float32)
    r=31.0; Rin=r+2.5; info=[]
    base=img.copy(); lum=base@np.array([.3,.59,.11],np.float32)
    for (stop,variant,wr) in stops:
        x0,y0,glyph,word=STOPS[stop]; mx,my=x0,y0-98
        cxp,cyp=(mx-bx)*u,(my-by)*u
        dx=(xx-cxp)/u; dy=(yy-cyp)/u; d=np.hypot(dx,dy); th=np.arctan2(dx,-dy)
        Rout=38.0 if wr else Rin; dim=1.0
        if variant in('corona','land'):
            dim=0.84; e=np.clip(d-Rout,0,None); tex=brush_noise(th,seed,0.16)
            I=(0.85 if variant=='corona' else 0.8)*np.clip(1-e/62,0,1)**2.0*tex*(d>=Rout-1)
            img=1-(1-img)*(1-np.clip(I,0,1)[...,None]*LIGHT)
        if variant=='rim':
            dim=0.78; e=np.clip(d-Rout,0,None); uneven=1-0.25*np.cos(th-0.9)
            line=np.exp(-((d-(Rout+1.3))/1.5)**2)*uneven*(d>=Rout-0.3)
            bloom=0.5*np.exp(-e/7.5)*(d>=Rout)*brush_noise(th,seed,0.12)
            img=1-(1-img)*(1-np.clip(bloom,0,1)[...,None]*LIGHT*0.9)
            img=1-(1-img)*(1-np.clip(line*1.1,0,1)[...,None]*np.array([1,.97,.92],np.float32))
        if variant=='shafts':
            dim=0.9
            sl=np.zeros((H_,W_),np.float32)
            # the layer is built on a local window then placed, so any box works
            win=int(130*u); loc=shaft_layer(u,2*win,win+4,win,win)
            lx=int(round(cxp))-win; ly=int(round(cyp))-win
            for Y in range(loc.shape[0]):
                Yd=ly+Y
                if 0<=Yd<H_:
                    a=max(0,lx); b=min(W_,lx+loc.shape[1])
                    if b>a: sl[Yd,a:b]=loc[Y,a-lx:b-lx]
            e=np.clip(d-Rout,0,None)
            ang=np.abs(th)
            fade=np.clip(1-e/105,0,1)**0.9*(d>=Rout-2)*(1-smooth(0.85,1.2,ang))*(dy<0)
            sl=np.asarray(Image.fromarray((np.clip(sl,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9*u)),np.float32)/255
            I=sl*fade*1.05
            small=0.3*np.exp(-e/6)*(d>=Rout)*np.clip(1.15-ang/1.9,0,1)
            img=1-(1-img)*(1-np.clip(I+small,0,1)[...,None]*LIGHT)
        if variant=='land':
            L=0.95*np.exp(-(np.clip(d-r,0,None)/80)**2)*(d>r)
            la=np.asarray(Image.fromarray((lum*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4*u)),np.float32)/255
            gy,gx=np.gradient(la); edge=np.clip(np.hypot(gx,gy)*u*9,0,1)
            tone=0.10+2.0*smooth(0.04,0.42,lum)+0.3*edge
            img=np.clip(img+(L*tone)[...,None]*LIGHT*np.array([1.0,.82,.66],np.float32)*0.6,0,1)
        info.append((stop,wr,dim,cxp,cyp,glyph,word))
    im=Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).convert('RGBA')
    S=lambda v:int(round(v*u))
    for (stop,wr,dim,cxp,cyp,glyph,word) in info:
        if wr:
            wd=S(71); w=wreath.resize((wd,int(wd*wreath.height/wreath.width)),Image.LANCZOS)
            sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cxp-S(38.5),cyp-S(38.5),cxp+S(38.5),cyp+S(38.5)),outline=(10,7,9,150),width=max(1,S(1.6)))
            im.alpha_composite(sh); im.alpha_composite(w,(int(cxp-w.width/2),int(cyp-w.height/2)))
        ring2=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(ring2).ellipse((cxp-S(r+1.5),cyp-S(r+1.5),cxp+S(r+1.5),cyp+S(r+1.5)),fill=(10,7,9,255)); im.alpha_composite(ring2)
        md=S(2*r*0.97); mo=moonim.resize((md,md),Image.LANCZOS)
        if dim<1:
            a=np.asarray(mo,np.float32).copy(); a[...,:3]*=dim; mo=Image.fromarray(a.astype(np.uint8))
        im.alpha_composite(mo,(int(cxp-md/2),int(cyp-md/2)))
        gl=Image.new('RGBA',(S(60),S(60)),(0,0,0,0)); ImageDraw.Draw(gl).text((S(30),S(30)),glyph,font=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',S(44)),fill=(14,10,12,255),anchor='mm',stroke_width=max(1,S(0.7)),stroke_fill=(14,10,12,255))
        im.alpha_composite(gl,(int(cxp-S(30)),int(cyp-S(30))))
        d2=ImageDraw.Draw(im); f=ImageFont.truetype(NF,S(13))
        d2.text((cxp,cyp+S(58)),word,font=f,fill=(238,228,205,255),anchor='mm',stroke_width=max(1,S(2.2)),stroke_fill=(10,7,9,225))
        for k,(nm,held) in enumerate([('wind',True),('earth',False),('void',False)]):
            sx,sy=cxp+S((k-1)*21),cyp+S(76)
            d2.ellipse((sx-S(10.5),sy-S(10.5),sx+S(10.5),sy+S(10.5)),fill=(10,7,9,int(255*(0.55 if held else 0.82))),outline=(246,187,165,110 if held else 150),width=max(1,S(0.8)))
            if k<2:
                s_=seals[nm].resize((S(19),S(19)),Image.LANCZOS)
                if not held:
                    a=np.asarray(s_,np.float32).copy(); a[...,3]*=0.45; s_=Image.fromarray(a.astype(np.uint8))
                im.alpha_composite(s_,(int(sx-S(9.5)),int(sy-S(9.5))))
            else: d2.ellipse((sx-S(7),sy-S(7),sx+S(7),sy+S(7)),outline=(238,228,205,255),width=max(1,S(1.4)))
        for k in range(3):
            sx,sy=cxp+S(50),cyp+S(-14+k*21)
            d2.ellipse((sx-S(8),sy-S(8),sx+S(8),sy+S(8)),fill=(10,7,9,230),outline=(238,228,205,255),width=max(1,S(0.9)))
            d2.rectangle((sx-S(5),sy-S(1.6),sx+S(5),sy+S(1.6)),fill=(170,40,40,255))
    return im.convert('RGB')

def tile(stop,variant,wr,g,box_w=130,top=-72,bot=92,wide=250):
    """a stop alone on the road, cropped around it; g px per unit; drawn at 3g then brought down"""
    x0,y0=STOPS[stop][:2]; my=y0-98
    big=(x0-wide/2,my-wide*0.55,wide,wide*1.1)
    im=scene(big,[(stop,variant,wr)],3*g)
    c=(wide/2-box_w/2,wide*0.55+top,wide/2+box_w/2,wide*0.55+bot)
    im=im.crop(tuple(int(round(v*3*g)) for v in c))
    return im.resize((round(im.width/3),round(im.height/3)),Image.LANCZOS)
