"""Clip the public-domain Natural Earth 110m land v4.1.0 coordinate rings. No political boundaries."""
import json, sys
from pathlib import Path

def cut(poly,axis,edge,sign):
    clipped=[]
    for a,b in zip(poly,poly[1:]+poly[:1]):
        inside=lambda p: (p[axis]-edge)*sign>=0
        if inside(a)!=inside(b):
            t=(edge-a[axis])/(b[axis]-a[axis])
            clipped.append([round(x+(y-x)*t,3) for x,y in zip(a,b)])
        if inside(b):
            clipped.append(b)
    return clipped

source=Path(sys.argv[1]).read_text().split('const land=')[1].strip().rstrip(';')
out=[]
for ring in json.loads(source):
    for a,v,s in [(0,106,1),(0,127,-1),(1,26,1),(1,44,-1)]:
        ring=cut(ring,a,v,s)
    if len(ring)>=3:
        out.append(ring)
Path('coast.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
