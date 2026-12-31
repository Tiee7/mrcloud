"""Copy only the two names in the v2 master from its own quiz answer. Never change timing."""
import numpy as np
from pathlib import Path
import wave,subprocess
def pcm(path):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(path),'-ac','1','-ar','24000','-f','s16le','-']),dtype='<i2')
def polish(audio,target):
    x=pcm(audio)
    y=x.copy()
    def segment(a,b):return slice(round(24000*a),round(24000*b))
    for start,stop,gain in [(52.109,52.578,.91),(108.712,109.152,.84)]:
        clip=x[segment(145.507,145.507+stop-start)].astype(float)
        # 7 ms raised-cosine edges, in the gaps before the next consonant.
        w=np.ones(len(clip))
        w[:168]=.5-.5*np.cos(np.linspace(0,np.pi,168))
        w[-168:]=w[:168][::-1]
        k=segment(start,stop)
        y[k]=np.rint(x[k]*(1-w)+clip*gain*w).astype('<i2')
    with wave.open(str(target),'wb') as out:
        out.setparams((1,2,24000,0,'NONE','not compressed'))
        out.writeframes(y.tobytes())
    assert len(x)==len(y)
    return y
if __name__=='__main__': polish('7B06.mp3','7B06.wav')
