import json,glob
f=glob.glob('/root/.claude/skills/synced/*/game-edukasi/scripts/data/dunia.json')[0]
D=json.load(open(f)); L0,T0,K=94.0,7.2,30
def pj(lon,lat): return (lon-L0)*K,(T0-lat)*K
W,H=round(47.6*K),round(18.6*K)
def luas(r): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
def sed(r,eps):
    # Douglas-Peucker iteratif sederhana
    if len(r)<8: return r
    keep=[0,len(r)//2,len(r)-1]; st=[(0,len(r)//2),(len(r)//2,len(r)-1)]; k=set(keep)
    while st:
        a,b=st.pop(); 
        if b<=a+1: continue
        ax,ay=r[a];bx,by=r[b];dx,dy=bx-ax,by-ay;n=(dx*dx+dy*dy)**.5 or 1
        m,mi=0,None
        for i in range(a+1,b):
            d=abs((r[i][0]-ax)*dy-(r[i][1]-ay)*dx)/n
            if d>m:m,mi=d,i
        if m>eps:k.add(mi);st+=[(a,mi),(mi,b)]
    return [r[i] for i in sorted(k)]
def jalur(polys):
    o=[]
    for P in polys:
        for i,r in enumerate(P):
            q=[pj(*v) for v in r]
            if all(x<-40 or x>W+40 or y<-40 or y>H+40 for x,y in q): continue
            if luas(q)<2.2: continue
            q=sed(q,.55)
            q=[(max(-60,min(W+60,x)),max(-60,min(H+60,y))) for x,y in q]
            o.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in q)+'Z')
    return ''.join(o)
ind=[P for f in D['asean'] if f['n']=='Indonesia' for P in f['p']]
lain=[P for f in D['asean'] if f['n']!='Indonesia' for P in f['p']]
a,b=jalur(ind),jalur(lain)
open(''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../js/peta-data.js','w').write('// Garis pantai: Natural Earth (domain publik), disederhanakan. Dibuat otomatis, jangan disunting tangan.\nwindow.PETA='+json.dumps({"w":W,"h":H,"l0":L0,"t0":T0,"k":K,"nusantara":a,"tetangga":b},separators=(',',':'))+';\n')
print(W,H,len(a),len(b))
