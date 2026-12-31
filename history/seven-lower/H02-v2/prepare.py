"""Align authorised Gemini H02 v2 narration by its original clauses. Keep raw input private."""
from pathlib import Path
from hashlib import sha256
from polish import polish
from shutil import copyfile
import json, re, sys, subprocess
base=Path(sys.argv[1])
timing={
6:'''0:0 1:3.05 2:6.04 4:9.08 5:11.85 6:14.92 7:18.78 8:21.42 9:25.65 10:28.46 11:32.25 12:33.27 13:34.35 14:36.58 15:38.91 16:40.50 17:42.70 18:46.08 19:47.49 20:48.82 21:51.21 23:53.81 24:55.77 25:57.78 26:61.15 27:61.98 28:66.86 29:69.79 30:71.54 31:72.64 32:74.21 33:77.35 35:79.56 36:81.85 37:85.23 38:86.77 39:88.41 40:90.33 41:94.76 42:98.75 43:101.82 44:105.98 45:108.29 46:111.86 47:113.37 49:117.17 51:120.57 52:122.45 53:125.08 54:126.14 55:131.79 56:133.19 57:134.86 58:137.52 59:142.69 60:145.06 61:147.61 62:150.74 63:151.95 64:154.43''',
10:'''0:0 1:1.83 2:6.05 3:9.02 5:12.78 6:14.62 7:16.43 8:19.39 9:21.71 11:23.96 12:25.21 13:27.51 14:28.85 15:31.71 16:32.82 17:34.91 18:36.78 19:37.85 20:39.23 21:41.44 22:43.50 23:45.97 24:48.21 25:52.02 26:55.96 27:57.97 28:60.13 29:63.94 30:69.15 31:71.28 32:74.21 33:78.20 34:81.44 35:83.84 36:88.18 37:89.88 38:93.96 39:96.55 40:100.74 41:106.455 42:109.76 43:114.18 44:115.80 45:119.56 46:125.75 47:128.98 48:134.37 49:136.95'''
}
editions={
 6:('f2ca18bedce1210a25f30af9ba0ae8690f24875b8f5fa3dad00e00626cf29560','2cfedaf5c4a572b09f53f240396b0f1f6835ed4d2c9d817284a047feb3fdee40',126.75475,131.7815),
 10:('c346715d47a3bbeaced665f711886e6ab297481486311891c713cd8722574ca4','d1d3b79da3531e8a7b98f78a679078e56d66c3e2dce3553a6db750095009604a',101.379208,106.453958),
}
subprocess.run(['node','assets.mjs','--prepare-assets'],check=True)
deck={}
for n,marks in timing.items():
    key=f'7B{n:02}'
    audio,script=base/(key+'.mp3'),base/(key+'.md')
    ha,hs,start,end=editions[n]
    if sha256(audio.read_bytes()).hexdigest()!=ha or sha256(script.read_bytes()).hexdigest()!=hs:
        raise ValueError(key+' source changed')
    sound=key+('.wav' if n==6 else '.mp3')
    if n==6:
        polish(audio,'public/'+sound)
    else:
        copyfile(audio,'public/'+sound)
    duration=len(subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(audio),'-f','s16le','-']))/48000
    src=script.read_text().split('## 口播定稿')[1].split('---')[0]
    src=re.sub(r'【净静音 .*?】','',src).replace('\n','')
    clauses=re.findall(r'[^，。！？：；]+[，。！？：；]',src)
    assert ''.join(clauses)==src
    cues=[]
    pairs=[(int(a),float(b)) for a,b in (mark.split(':') for mark in marks.split())]+[(len(clauses),duration)]
    for (a,t),(b,u) in zip(pairs,pairs[1:]):
        line=''.join(clauses[a:b])
        if t<start<u:u=start
        assert 0<=t<u and line
        cues.append([t,u,line])
        if len(line)>25:print(key,t,line)
    assert ''.join(c[-1] for c in cues)==src
    assert 0<=min(c[0] for c in cues if c[0]>=end)-end<0.03
    deck[key]=dict(sound=sound,cues=cues,duration=duration,start=start,end=end)
    print(key,len(cues),len(src),duration)
Path('deck.json').write_text(json.dumps(deck,ensure_ascii=False,indent=2))
