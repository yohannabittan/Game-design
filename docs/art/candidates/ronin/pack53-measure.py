import json,sys,numpy as np
from PIL import Image,ImageDraw
ANN=json.load(open('ann.json'))
def ring(a,cx,cy,R,n=360):
    th=np.linspace(0,2*np.pi,n,endpoint=False)
    x=np.clip((cx+R*np.cos(th)).round().astype(int),0,1023); y=np.clip((cy+R*np.sin(th)).round().astype(int),0,1023)
    return ~a[y,x]
def longest_arc(clear):
    n=len(clear); 
    if clear.all(): return n
    k=np.argmin(clear); c=np.roll(clear,-k); best=cur=0
    for v in c:
        cur=cur+1 if v else 0; best=max(best,cur)
    return best
def measure(name,path):
    a=np.asarray(Image.open(path).convert('RGBA'))[...,3]>128
    ys,xs=np.where(a); H=int(ys.max()-ys.min())
    A=ANN[name]; hy,hx=np.where(a); hm=(hy<A['neck_y'])&(hx>=A['head_x0']); hy,hx=hy[hm],hx[hm]
    out=[]
    for cx,cy,r in A['fists']:
        row=dict(fist=[cx,cy,r])
        for D,key in [(8,'r+8'),(20,'r+20'),(40,'r+40')]:
            c=ring(a,cx,cy,r+D); row['clear_'+key]=round(float(c.mean()),2)
            if D==20: row['longest_clear_arc_deg_r+20']=int(longest_arc(c))
        dh=np.hypot(hx-cx,hy-cy)-r; row['gap_to_head_px']=round(float(dh.min()),1) if len(dh) else None
        row['gap_to_head_pct_height']=round(100*float(dh.min())/H,1) if len(dh) else None
        out.append(row)
    return dict(name=name,height_px=H,fists=out)
def overlay(name,path,out):
    im=Image.open(path).convert('RGBA'); bg=Image.new('RGBA',im.size,(170,170,170,255)); bg.alpha_composite(im)
    c=bg.convert('RGB'); d=ImageDraw.Draw(c)
    for cx,cy,r in ANN[name]['fists']:
        for R,col in [(r,(255,0,0)),(r+20,(255,255,0))]: d.ellipse([cx-R,cy-R,cx+R,cy+R],outline=col,width=2)
    c.save(out)
if __name__=='__main__':
    tag=sys.argv[1]; res=[]
    for n in ANN:
        res.append(measure(n,f'reg/{n}-{tag}.png')); overlay(n,f'reg/{n}-{tag}.png',f'ov-{n}.png')
    json.dump(res,open(f'meas-{tag}.json','w'),indent=1)
    for o in res:
        print(o['name'],o['height_px'])
        for f in o['fists']: print('  ',f)

def runs(a,cx,cy,r):
    def run(x,y0,dy):
        n=0; y=y0
        while 0<=y<1024 and not a[y,x]: n+=1; y+=dy
        return n
    out={}
    for lab,dx in [('at_fist',0),('under_forearm',-int(1.6*r))]:
        x=int(np.clip(cx+dx,0,1023))
        out['air_below_'+lab]=run(x,int(cy+r+2),1) if not a[int(cy+r+2),x] else 0
        out['air_above_'+lab]=run(x,int(cy-r-2),-1) if not a[int(cy-r-2),x] else 0
    return out
