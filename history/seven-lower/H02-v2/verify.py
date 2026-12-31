"""Check an exported film against the private source and the exact Remotion frame schedule."""
from pathlib import Path
from hashlib import sha256
from math import ceil
import json, re, subprocess as sp, sys
import numpy as np

deck = json.loads(Path("deck.json").read_text())
fps = 24

def require(ok, why):
    if not ok:
        raise ValueError(why)

def waveform(path):
    pcm = sp.check_output(["ffmpeg","-nostdin","-v","error","-xerror","-i",str(path),
                           "-map","0:a:0","-ac","1","-ar","24000","-f","f32le","-"])
    return np.frombuffer(pcm, dtype="<f4")

def check(key):
    movie = Path("output") / (key+"-v2.mp4")
    meta = json.loads(sp.check_output(["ffprobe","-v","error","-show_streams","-of","json",movie]))
    v, a = meta["streams"]
    source = deck[key]
    total = ceil(source["duration"]*fps)
    require((v["codec_name"],v["width"],v["height"],v["avg_frame_rate"],int(v["nb_frames"]))
            == ("h264",1920,1080,"24/1",total), v)
    require((a["codec_name"],a["channels"],a["sample_rate"]) == ("aac",1,"48000"), a)
    require(abs(float(a["duration"])-source["duration"]) < 0.025, "audio duration")
    require(max(abs(float(s["start_time"])) for s in (v,a))<0.001, "unexpected offset")
    original, encoded = waveform(Path("public")/source["sound"]), waveform(movie)
    require(abs(len(original)-len(encoded))<1024, "audio sample count")
    n = min(len(original), len(encoded))
    corr = float(np.corrcoef(original[:n],encoded[:n])[0,1])
    require(corr>0.99, f"audio cross-check {corr}")
    quiet = sp.run(["ffmpeg","-nostdin","-nostats","-hide_banner","-xerror","-i",str(movie),
                    "-vn","-af","silencedetect=noise=-40dB:d=2.5","-f","null","-"],
                   check=True, capture_output=True,text=True)
    span = [float(s) for s in re.findall(r"silence_(?:start|end): ([0-9.]+)",quiet.stderr)]
    require(len(span)==2 and max(abs(x-source[k]) for x,k in zip(span,("start","end")))<0.05,
            f"unexpected pause {span}")
    require(min(x for x,y,t in source["cues"] if x>source["start"]) >= span[1]-0.001, "early answer")
    directory = Path("frames")/key
    expected = {int(p) for p in re.findall(r"/([0-9]+)\.jpeg'",(directory/"list.txt").read_text())}
    important = {0,total-1,*(ceil(t*fps) for t,_,_ in source["cues"]),
                 *range(ceil(source["start"]*fps),ceil(source["end"]*fps)+1)}
    require(important.issubset(expected), "missing caption or countdown frame")
    w,h = 320,180
    command = ["ffmpeg","-v","error","-nostdin","-xerror","-threads","2","-i",str(movie),"-an",
               "-vf",f"scale={w}:{h}:flags=area,format=gray","-f","rawvideo","-"]
    worst = (0,0)
    caption = (0,0)
    # Decode the originals once each, ignoring their durations. Use the frame numbers as
    # an independent clock to verify both changing and held frames in the exported film.
    originals = ["ffmpeg","-v","error","-nostdin","-xerror","-threads","1","-f","concat",
                 "-safe","0","-i",str(directory/"list.txt"),"-an","-vf",
                 f"scale={w}:{h}:flags=area,format=gray","-fps_mode","passthrough","-f","rawvideo","-"]
    with sp.Popen(command,stdout=sp.PIPE) as pipe, sp.Popen(originals,stdout=sp.PIPE) as images:
        for i in range(total):
            packet = pipe.stdout.read(w*h)
            require(len(packet)==w*h, f"truncated frame {i}")
            if i in expected:
                jpeg = images.stdout.read(w*h)
                require(len(jpeg)==w*h, f"missing reference image {i}")
                reference = np.frombuffer(jpeg,dtype=np.uint8).reshape(h,w).astype(np.int16)
            difference = abs(np.frombuffer(packet,dtype=np.uint8).reshape(h,w)-reference)
            worst = max(worst,(float(difference.mean()),i))
            caption = max(caption,(float(difference[161:].mean()),i))
        require(not pipe.stdout.read(1), "extra frame")
        require(not images.stdout.read(1), "extra reference image")
        require(pipe.wait()==images.wait()==0, "decode failed")
    print(key, total,"frames",len(expected),"painted","audio corr",round(corr,7),"pause",span,
          "worst grayscale MAE and frame",worst,"caption",caption,
          "bytes",movie.stat().st_size,"sha256",sha256(movie.read_bytes()).hexdigest(),flush=True)
    require(worst[0]<1 and caption[0]<1, "video schedule or subtitles differ")

for key in sys.argv[1:] or deck:
    check(key)
