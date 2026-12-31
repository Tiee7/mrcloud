"""Check the two scoped local edits and the original narration against the approved H02 delivery."""
from hashlib import sha256
from pathlib import Path
import sys,numpy as np
from polish import pcm
def require(ok,why):
    if not ok: raise ValueError(why)
def text(d,key):
    return (d/(key+'.md')).read_text().split('## 口播定稿')[1].split('---')[0].strip()
d=Path(sys.argv[1])
for key in ['7B06','7B10']:
    source=d/(key+'.mp3')
    if len(sys.argv)>2:
        prior=text(Path(sys.argv[2]),key)
        if key=='7B06':
            before='学习唐朝的典章制度和文化'
            require(prior.count(before)==1,'old text changed')
            prior=prior.replace(before,'学习中国的典章制度和文化')
        require(text(d,key)==prior,'unplanned script change in '+key)
    if key=='7B10':
        require(source.read_bytes()==Path('public/7B10.mp3').read_bytes(),'unexpected edit to 7B10')
        print('7B10 unmodified MP3 verified')
        continue
    x=pcm(source)
    y=pcm('public/7B06.wav')
    require(len(x)==len(y)==3772512,'sample count mismatch')
    changed=(x!=y)
    for a,b in [(52.109,52.578),(108.712,109.152)]:
        lo,hi=round(a*24000),round(b*24000)
        donor=round(145.507*24000)
        corr=np.corrcoef(x[donor+168:donor+hi-lo-168],y[lo+168:hi-168])[0,1]
        require(corr>.99999 and np.any(changed[lo:hi]),'inexact donor')
        print(key,a,b,'changed samples',int(changed[lo:hi].sum()),'donor correlation',round(corr,8))
        changed[lo:hi]=False
    require(not changed.any(),'unexpected edit outside the two name windows')
    print(key,'outside windows unchanged, local WAV SHA256',sha256(Path('public/7B06.wav').read_bytes()).hexdigest())
