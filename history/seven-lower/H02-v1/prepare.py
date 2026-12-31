"""Align authorised Gemini H02 v1 narration by its original clauses. Keep raw input private."""
from pathlib import Path
from hashlib import sha256
from shutil import copyfile
import json, re, sys, subprocess
base=Path(sys.argv[1])
timing={
7:'''0:0 1:3.18 2:6.36 3:11.02 4:15.47 5:18.71 6:20.62 7:23.57 8:24.58 9:27.89 10:30.51 11:33.14 13:37.23 14:40.67 15:43.83 16:46.27 17:49.05 18:53.72 19:56.19 20:58.91 21:63.13 22:65.8 23:69.02 24:72.91 26:76.46 27:77.4 28:82.82 29:84.77 30:85.65 31:88.65 32:93.06 34:95.61 35:99.23 36:102.16 37:104.25 38:104.85 39:109.11 40:115.32 41:117.08 43:120.53 44:124.58 45:128.98 46:132.46 47:136.14 48:137.68 49:140.85 50:144.45 51:150.23 52:152.1 53:154.65''',
8:'''0:0 1:7 2:7.96 3:10.86 5:13.83 6:15.83 7:19.69 8:26.55 9:27.66 10:32.21 11:33.15 12:35.75 14:38.18 15:39.67 16:42.02 18:45.89 19:49.22 20:52.49 21:55.06 22:56.71 23:58.44 24:59.95 25:62.86 26:64.94 27:68.42 28:69.69 29:71.05 30:74.56 31:76.91 32:81.23 33:81.99 34:84.4 35:86.73 36:89.62 37:93.22 38:96.75 39:100.38 40:103.57 41:107.65 42:108.88 43:110.38 44:113.63 45:117.16 46:118.67 47:122.18 48:124.89 49:128.75 50:130.43 51:134.06 52:135.91 53:141.1 54:145.36 55:151.51 56:154.86 57:157.91''',
9:'''0:0 1:6.08 2:8.75 3:13.51 4:14.61 5:15.65 6:19.27 7:21.69 8:22.89 9:24.92 10:27.6 11:30.6 13:34.27 14:35.49 15:37.13 16:40.74 17:44.31 18:46.45 19:48.75 20:52.18 21:53.88 22:54.88 23:56.32 24:58.22 25:62.09 26:64.35 27:69.14 28:70.35 29:71.46 30:74.37 31:76.53 32:78.19 33:79.87 34:82.32 35:84.73 36:86.71 37:88.85 38:91.9 39:93.41 40:95.8 41:100.23 42:104.15 44:107.29 45:108.92 46:110.71 48:114.83 49:116.72 50:121.19 51:125.23 52:127.96 53:129.73 54:135.36 55:138.78 56:142.59 57:145.92 58:149.34 59:153.97 60:157.49 61:160.18 62:161.74'''
}
editions={
 7:('bfc1a229579af01ed91421a337291e6033b5026da46761f90957ca3704a7c861','dd7c25d49b1d23082489101158ad6460c0c9cb3cfe78143bc4ef46908444d37a',133.100,136.136),
 8:('7e08be13abc220b479523efcef2d400d20e73d439c1870704e9c0b248da2fa99','50a62768842260613dfaabc4ff5aa31b66f68fbaab3f841e866012b4ce799fb6',131.023,134.051),
 9:('b65ad511665a881ecef35b43ef0615cddee660fbbbba666dc3b0cf7afc287f79','2d2f6c4cf1f8d619e192a229cf8961ef078559dabcfe5abbb32af872f6e55439',130.304,135.352)
}
deck={}
for n,marks in timing.items():
    key=f'7B0{n}'
    audio,script=base/(key+'.mp3'),base/(key+'.md')
    ha,hs,start,end=editions[n]
    if sha256(audio.read_bytes()).hexdigest()!=ha or sha256(script.read_bytes()).hexdigest()!=hs:
        raise ValueError(key+' source changed')
    copyfile(audio,'public/'+key+'.mp3')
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
    deck[key]=dict(cues=cues,duration=duration,start=start,end=end)
    print(key,len(cues),len(src),duration)
Path('deck.json').write_text(json.dumps(deck,ensure_ascii=False,indent=2))
