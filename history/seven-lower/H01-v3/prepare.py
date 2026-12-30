"""Align authorised Gemini H01 v3 narration by its original clauses. Keep raw input private."""
from pathlib import Path
from hashlib import sha256
from shutil import copyfile
import json, re, sys, subprocess
base=Path(sys.argv[1])
timing={
2:'''0:0 1:1.88 2:4.9 5:7.65 6:9.3 8:11.62 9:13.34 10:15.21 11:18 13:20.55 14:25.15 15:27.7 16:29.77 18:33 19:34.85 21:38.5 22:40.65 23:43.5 25:48.43 26:50.92 28:54.58 29:58.2 31:60.87 32:62.85 34:67.08 37:70.71 38:73.1 40:78.05 41:79.83 42:83.74 43:86.13 44:90.8 45:93.05 46:97.03 47:98.87 48:102.22 50:105.13 51:107.46 53:110.45 54:112.7 56:116.1 57:119.74 58:121.21 59:125.06 60:126.8 62:130.56 63:133.04 64:138.15 65:140.49 66:142.85''',
3:'''0:0 1:2.08 2:5.14 3:8.39 4:12.5 5:14.4 6:17.34 7:19.12 8:23.8 10:28.25 11:31.03 12:33.95 14:37.22 15:39.43 16:41.12 17:45 18:46.24 19:50.33 20:53.02 21:54.87 22:57.14 23:61 25:65.76 26:68.42 27:70.02 28:74.27 29:77.91 30:82.28 31:86.42 32:89.87 33:94.95 35:97.65 36:99.22 37:102.84 39:106.21 40:109.39 41:113.39 42:115.65 43:119.64 44:121.13 45:123.2 46:127.22 47:128.48 48:133.63 49:136.39 50:137.75 51:139.5''',
4:'''0:0 1:2.72 2:6.43 4:10.16 5:11.47 6:14.32 7:16.5 9:19.53 10:21.15 11:24.52 12:27.18 13:28.66 14:31.55 15:33.52 17:37.97 18:41.04 19:44.34 20:46.86 21:50 23:55.29 24:58.21 26:60.25 27:61.96 28:64.31 29:67.39 30:72.34 32:74.91 33:78.05 34:81.66 36:85.1 37:89.33 38:94.1 39:97.04 40:100 41:101.18 42:104.82 43:108.18 44:109.99 45:112.13 46:116.97 48:121.1 49:123.5 50:129.52 51:135.9 52:138.84 53:143.13 54:145.31 55:149.6 56:153.25 58:156.86 59:160.2'''
}
editions={
 2:('70fd7bcd783cf2e4c73afaaf5e81f4fafe838e598f6e03a06a45a07c138e1b74','1a91d54227f8378081be816cb897f82460dbfff3fa487a0beaffe25dbc4e003f',122.045,125.058),
 3:('93ccb268e7815f2682653a41e3c1712a5de1a6222616fb1c0f735bbc9fade2d4','d5d17728a1b3e46ae0f4ea2c8863ac9117d91a86346ea54abfc4c46b1b126163',116.540,119.634),
 4:('f05bb3a4958ba8201b083e9a441239c8596a500e8047fc7e2cba488f50a53960','d9a67b00c84f643e814d8e5c00e5998e94255cf50653802b824e5be2fc1e619b',124.427,129.514)
}
deck={}
for n,marks in timing.items():
    key=f'7B0{n}'
    audio,script=base/(key+'.mp3'),base/(key+'.md')
    ha,hs,start,end=editions[n]
    assert sha256(audio.read_bytes()).hexdigest()==ha and sha256(script.read_bytes()).hexdigest()==hs, key+' source changed'
    copyfile(audio,'public/'+key+'.mp3')
    duration=len(subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(audio),'-f','s16le','-']))/48000
    src=script.read_text().split('## 口播定稿')[1].split('---')[0]
    src=re.sub(r'（净 .*?）','',src).replace('\n','')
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
