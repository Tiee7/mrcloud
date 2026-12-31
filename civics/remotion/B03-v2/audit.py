"""Offline integrity check for the five approved B03 episodes. No audio input required."""
from pathlib import Path
import csv, hashlib, json, math, re

root = Path(__file__).resolve().parents[2]
read = lambda p: p.read_text(encoding='utf-8-sig')
def stamp(t):
    ms = round(t * 1000)
    return f'00:{ms//60000:02d}:{ms//1000%60:02d},{ms%1000:03d}'

def inspect():
    coverage = list(csv.DictReader(read(root/'curriculum/B03-v2-coverage.csv').splitlines()))
    first = list(csv.DictReader(read(root/'curriculum/B03-coverage.csv').splitlines()))
    assert first == [x for x in coverage if x['课程ID']!='EPC014']
    assert [r['课程ID'] for r in coverage]==sorted(r['课程ID'] for r in coverage)
    project14=root/'remotion'/'B03-v2'
    assets=json.loads(read(project14/'art.json'))
    assert set(assets)=={'1','12','13','15'}
    for key,x in assets.items():
        p=root/'remotion'/x['source']
        assert p.name==f'art{key}.png'
        assert hashlib.sha256(p.read_bytes()).hexdigest()==x['sha256']
    rep=json.loads(read(project14/'repair.json'))
    assert rep['samples']==round(rep['duration']*24000)==4293864
    assert rep['pause']==118.66 and rep['quiet_samples']==5*24000 and rep['peak']<32
    assert min(rep['correlations'])>.999
    assert rep['patch']==[162.767,170.102]
    assert len(coverage) == 112
    assert {row['课程ID'] for row in coverage}=={'EPC011','EPC012','EPC013','EPC014','EPC015'}
    totals = {'panels':0, 'subtitles':0, 'frames':0, 'changed_frames_checked':0}
    for n, pause in [(11,112.320),(12,114.082),(13,114.968),(14,118.66),(15,110.232)]:
        code = f'CIVICS-EPC{n:03d}'
        folder = root/'episodes'/code
        project = project14 if n==14 else root/'remotion'/'B03'
        rows = [r for r in coverage if r['影片ID'] == code]
        manifest = json.loads(read(project/'verified.json'))
        check, = [x for x in manifest if x['id'] == code]
        cues = json.loads(read(project/f'cues{n}.json'))
        cards = json.loads(read(project/'scenes.json'))[str(n)]
        assert len(cards) == len(rows) == check['panels']
        assert {c[1] for c in cards if len(c)==6} == set(range(8 if n==14 else 4))
        assert len(cues) == check['subtitles']
        if n != 14:
            assert (project/f'public/art{n}.png').stat().st_size > 100000
        else:
            assert check['audio_seconds']==rep['duration']
            assert [a for a,b,t in cues if t.startswith('标准透明')]==[rep['patch'][0]]
            assert any(t=='就回到班里继续协商。' and a < rep['patch'][1] <= b for a,b,t in cues)
            assert '大家都会服气' not in read(folder/'narration.txt')
            assert len(''.join(t for a,b,t in cues))==rep['characters_with_punctuation']
            assert check['panels']==26 and check['subtitles']==75
        assert cards[0][0] == cues[0][0] == 0
        assert cards[-1][2] == '下一课'
        assert check['frames'] == math.ceil(check['audio_seconds']*25)
        assert cues[-1][1] == check['audio_seconds']
        assert check['audio_correlation_decoded_24k'] > .99
        assert check['max_caption_MAE_320x180'] < 4
        assert check['max_frame_MAE_320x180'] < 4
        assert abs(check['video_seconds'] - check['audio_seconds']) < .041
        srt = []
        for i,(a,b,t) in enumerate(cues,1):
            assert a<b and t and len(t)<=29
            srt.append(f'{i}\n{stamp(a)} --> {stamp(b)}\n{t}')
        assert '\n\n'.join(srt) == read(folder/'subtitles-v1.0.srt').strip()
        assert [(x[1],y[0]) for x,y in zip(cues,cues[1:]) if x[1]!=y[0]] == [(pause,round(pause+5,3))]
        assert sum(1 for row in cards if row[2]=='想一想' and row[0] <= pause)==1
        assert max(card[0] for card in cards if card[0] <= pause) == next(card[0] for card in cards if card[2]=='想一想')
        assert min(card[0] for card in cards if card[0] > pause)==round(pause+5,3)
        text = read(folder/'narration.txt').strip()
        assert text in read(root/'ALL-NARRATION.md').replace('\n\n','\n')
        assert ''.join(t for a,b,t in cues)==text.replace('\n','')
        assert text.endswith('？') and text.splitlines()[0].endswith('？')
        next_title={11:'朋友的请求',12:'轮到我做记录',13:'重写值日表',14:'一份口述史',15:'先停下比赛'}[n]
        assert next_title in text.splitlines()[-1] and cards[-1][3]==next_title
        at=lambda t:math.floor(25*t+.5)
        states={0,check['frames']-1}|{at(a) for a,b,t in cues}|{at(pause)+i*25 for i in range(6)}
        for j, card in enumerate(cards):
            t, art, label, title, note, extra, *table=card
            assert art in range(8 if n==14 else 4) and len(title.splitlines())<=2
            assert len(note)<=19 and len(extra)<=19
            states.add(at(t))
            if label not in ('开场','想一想','下一课'):
                states.update(range(at(t)+1,at(t)+9))
            if not table: continue
            reveals=[r[0] for r in table[0][1:]]
            assert len(reveals)==3 and t==reveals[0] and reveals==sorted(reveals)
            for seconds in reveals:
                assert seconds in {a for a,b,text in cues}
                if seconds!=t:
                    assert at(seconds)+7<at(cards[j+1][0])
                    states.update(range(at(seconds),at(seconds)+8))
        assert at(pause+5)-at(pause)==125
        assert all(y[0]>=x[1] for x,y in zip(cues,cues[1:]))
        assert len(states)==check['changed_frames_checked']
        assert re.sub(r'\s+','',text)==re.sub(r'\s+','',read(folder/'script.md').split('\n',1)[1].replace('（净 5 秒静音）',''))
        for j, row in enumerate(rows):
            assert row['课程ID']==code[7:]
            assert 1<=int(row['稿件段落'])<=len(text.splitlines())
            assert float(row['切入秒'])==cards[j][0]
            assert float(row['切出秒'])==(cards[j+1][0] if j<len(cards)-1 else check['video_seconds'])
        target = folder/f'{code}-v1.0.mp4'
        assert target.stat().st_size == check['video_bytes']
        assert hashlib.sha256(target.read_bytes()).hexdigest()==check['video_sha256']
        assert check['video_sha256'] in read(folder/'acceptance-v1.0.md')
        for key in totals:
            totals[key] += check[key]
        print(code,'OK')
    print(totals)
if __name__=='__main__':
    inspect()
