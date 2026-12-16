import sys,numpy as np
from PIL import Image
from scipy import ndimage as ndi
R='/home/user/Game-design/docs/art/final/ronin/'
def key(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(float)
    r,g,b=im[...,0],im[...,1],im[...,2]
    green=(g>150)&(g-np.maximum(r,b)>80)
    lab,n=ndi.label(green); border=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    bg=np.isin(lab,list(border))|green
    fg=~bg
    # soft edge: distance of pixel to green
    gd=np.clip((g-np.maximum(r,b))/255.0,0,1)
    a=np.where(fg,1.0,0.0)
    a=ndi.gaussian_filter(a,0.7)
    # keep largest parts
    lab2,n2=ndi.label(a>0.5); sizes=ndi.sum(a>0.5,lab2,range(1,n2+1))
    keep=np.isin(lab2,[i+1 for i,s in enumerate(sizes) if s>1500])
    keep=ndi.binary_dilation(keep,iterations=2)
    a=a*keep
    # despill
    g2=np.minimum(g,np.maximum(r,b)); out=np.dstack([r,g2,b,a*255]).astype(np.uint8)
    return Image.fromarray(out,'RGBA')
def bbox(a):
    ys,xs=np.where(a>128); return xs.min(),ys.min(),xs.max(),ys.max()
def process(man,pose,tag,cut,feather=26,rect=None):
    orig=Image.open(R+man+'-walk.png').convert('RGBA'); oa=np.asarray(orig)[...,3]
    new=key(f'raw-{man}-{pose}-{tag}.png'); na=np.asarray(new)[...,3]
    # register: search scale/shift minimising mismatch above cut
    best=None
    for s in np.arange(0.96,1.045,0.01):
        t=new.resize((round(1024*s),round(1024*s)),Image.LANCZOS)
        for dy in range(-14,15,2):
            for dx in range(-14,15,2):
                c=Image.new('RGBA',(1024,1024)); 
                ox=round((1024-t.width)/2)+dx; oy=round((1024-t.height)/2)+dy
                c.paste(t,(ox,oy)); ca=np.asarray(c)[...,3]>128
                m=(ca[:cut]^(oa[:cut]>128)).sum()
                if best is None or m<best[0]: best=(m,s,ox,oy)
    m,s,ox,oy=best; t=new.resize((round(1024*s),round(1024*s)),Image.LANCZOS)
    c=Image.new('RGBA',(1024,1024)); c.paste(t,(ox,oy)); ca=np.asarray(c).astype(float)
    # ground line: shift so lowest row = original's
    ob=bbox(oa)[3]; nb=bbox(ca[...,3])[3]; sh=ob-nb
    if sh: ca=np.roll(ca,sh,axis=0)
    wt=np.zeros(1024); wt[:cut-feather//2]=1; 
    ramp=np.linspace(1,0,feather); wt[cut-feather//2:cut+feather//2][:len(ramp)]=ramp
    w=wt[:,None,None]*np.ones((1,1024,1))
    if rect:
        x0,y0,x1,y1=rect; mk=np.zeros((1024,1024))
        mk[y0:y1,x0:x1]=1; mk=ndi.gaussian_filter(mk,6)
        w=np.maximum(w,mk[:,:,None])
    o=np.asarray(orig).astype(float)
    # premultiplied blend
    oa_=o[...,3:4]/255*w; na_=ca[...,3:4]/255*(1-w)
    A=oa_+na_-oa_*na_*0  # union-ish
    A=np.clip(oa_+na_,0,1)
    rgb=(o[...,:3]*oa_+ca[...,:3]*na_)/np.maximum(oa_+na_,1e-6)
    res=np.dstack([rgb,A*255]).clip(0,255).astype(np.uint8)
    return Image.fromarray(res,'RGBA'),dict(scale=round(float(s),3),ox=ox,oy=oy,mism=int(m),sh=int(sh))
if __name__=='__main__':
    man,pose,tag,cut=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
    im,info=process(man,pose,tag,cut); print(info)
    im.save(f'out-{man}-{pose}-{tag}.png')
