"""Align authorised Gemini H01 v4 narration by its original clauses. Keep raw input private."""
from pathlib import Path
from hashlib import sha256
from shutil import copyfile
import json, re, sys, subprocess
base=Path(sys.argv[1])
timing={
1:'''0:0 1:2.92 2:6.84 3:9.19 5:11.92 7:14.14 8:16.9 10:19.37 11:20.57 12:23.2 14:26.41 15:28.2 16:30.98 18:34.52 20:37.28 21:39.32 22:41.35 23:43.1 25:45.52 26:50.96 29:54 30:56.98 32:59.93 33:62.9 34:64.43 35:66.87 37:70.44 38:75.13 39:76.65 40:79.35 41:82.31 42:85.4 43:89.64 44:91.7 45:94.1 46:97.61 47:98.96 48:103.94 49:109.08 50:112.04 51:115.1 52:119.44 53:121.48 54:122.58 56:125.28 58:127.14 59:130.58 60:132.85 61:135.33 62:137.17 63:139.33 64:142.29 65:145.15 66:148.28 67:151.36 68:153.62 69:159.24 70:163.29 71:165.52 72:167.63 73:171 74:173.4 75:174.33 76:179.2 77:180.18 78:184.45 79:187.49 80:189.4 81:193 82:194.43 83:196.78''',
5:'''0:0 1:1.94 2:5.58 3:6.92 4:10.22 6:12.34 7:14.51 8:17.32 9:21.56 11:24.1 12:25.08 13:29.53 14:32.81 15:35.55 16:38.28 17:41.43 18:45.55 19:47.71 20:51.35 21:53.67 22:55.69 23:57.87 24:62.06 25:64.29 26:68.26 27:71.42 28:72.5 29:77.08 31:81.63 32:84.06 33:87.26 34:90.96 35:95.18 36:99 37:103.85 38:107.72 39:111.34 40:114.9 41:116.72 42:118.67 43:120.21 44:124.51 45:129.03 46:130.6 47:134.25 48:136.19 49:140.99 50:144.27 51:146.68 52:149.69 53:153.16 54:157.21 55:159.3'''
}
editions={
 1:('f716f1dcbe43f102bc4a2e9c00674a0c5d55ad07b089d14a5a11659bcca76458','5ad13ade7c257a85c31007a1839206f005dd6a17ce1be028761508030e090aa4',154.222,159.233),
 5:('7710881d2ca72719dc0b6e3517de6d4077a934e71c3b7da98198295c388d3c58','b343e870d81b5c810d9f9180cdc3f3b10ef73776e703244e7bb2597d6d472aae',131.197,134.243)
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
