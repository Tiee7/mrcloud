"""Run in the render directory after render.cjs and encode.sh.
python3 verify.py <original-mp3-directory> <episodes-root>
"""
import hashlib,json,subprocess as sp,sys
from pathlib import Path
import numpy as np

def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))
def ff(path,*args):
    return sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-threads','2','-i',str(path),*args])
def audio(path):
    return np.frombuffer(ff(path,'-map','0:a','-ar','24000','-ac','1','-f','s16le','-'),dtype='<i2').astype(float)
def summary(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def check(n):
    id=f'CIVICS-EPC{n:03d}'
    source=Path(sys.argv[1])/f'EPC{n:03d}.mp3'
    path=Path(sys.argv[2])/id
    movie=path/(id+'-v1.0.mp4')
    streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(movie)]))['streams']
    assert len(streams)==2
    v,a=streams
    assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'])==('h264',1920,1080,'25/1')
    assert a['codec_name']=='aac' and a['channels']==1
    x,y=audio(source),audio(movie)
    assert abs(len(x)-len(y))<1024
    duration=len(x)/24000
    assert abs(float(v['duration'])-duration)<.041 and abs(float(a['duration'])-duration)<.025
    size=min(len(x),len(y))
    corr=np.corrcoef(x[:size],y[:size])[0,1]
    assert corr>.99
    pos=round(({11:112.32,12:114.082,13:114.968,15:110.232}[n])*24000)
    assert max(abs(y[pos+1200:pos+120000-1200]))<32
    assert max(abs(x[pos:pos+120000]))<32
    nums=sorted(int(p.stem) for p in Path(f'frames{n}').glob('*.jpeg') if "frames%d/%s.jpeg"%(n,p.stem) in Path(f'video{n}.ffconcat').read_text())
    assert nums[0]==0 and nums[-1]==int(v['nb_frames'])-1
    groups=[]
    for k in nums:
        if groups and groups[-1][1]+1==k: groups[-1][1]=k
        else: groups.append([k,k])
    assert len(groups)<100
    allchecks='+'.join(r'between(n\,%d\,%d)'%(l,r) for l,r in groups)
    scale='scale=320:180:flags=area,format=gray'
    pix=ff(movie,'-vf','select='+allchecks+','+scale,'-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-')
    result=np.frombuffer(pix,dtype=np.uint8).reshape(len(nums),180,320)
    # Compare the compressed frame sequence to each changed Remotion state.
    refs=sp.Popen(['ffmpeg','-v','error','-xerror','-threads','2','-f','image2pipe','-vcodec','mjpeg','-i','-','-vf',scale,'-pix_fmt','gray','-f','rawvideo','-'],stdin=sp.PIPE,stdout=sp.PIPE)
    from threading import Thread
    def supply():
        for f in nums:refs.stdin.write(Path(f'frames{n}/{f}.jpeg').read_bytes())
        refs.stdin.close()
    runner=Thread(target=supply);runner.start()
    expected=np.frombuffer(refs.stdout.read(),dtype=np.uint8).reshape(result.shape)
    runner.join()
    assert refs.wait()==0
    diff=abs(result.astype(float)-expected.astype(float))
    err=diff.mean(axis=(1,2))
    cap=diff[:,151:].mean(axis=(1,2))
    print(id,'states',len(nums),'frame MAE',err.max(),'caption MAE',cap.max(),'audio corr',corr,flush=True)
    assert err.max()<4 and cap.max()<4
    cues=read(f'cues{n}.json')
    assert all(z[0]<z[1] and (not i or z[0]>=cues[i-1][1]) for i,z in enumerate(cues))
    assert all(not (z[0]<pos/24000+4.999 and z[1]>pos/24000+.001) for z in cues)
    assert [z[2] for z in cues]==(path/'subtitles-v1.0.srt').read_text().splitlines()[2::4]
    return dict(id=id,video_sha256=summary(movie),video_bytes=movie.stat().st_size,frames=int(v['nb_frames']),
        changed_frames_checked=len(nums),max_frame_MAE_320x180=round(err.max(),4),max_caption_MAE_320x180=round(cap.max(),4),
        audio_correlation_decoded_24k=round(float(corr),6),audio_seconds=duration,video_seconds=float(v['duration']),
        subtitles=len(cues),panels=len(read('scenes.json')[str(n)]))
rows=[check(n) for n in [11,12,13,15]]
result=Path('verified.json') if '--local-report' in sys.argv else Path(sys.argv[2])/'verified.json'
result.write_text(json.dumps(rows,indent=2)+'\n')
