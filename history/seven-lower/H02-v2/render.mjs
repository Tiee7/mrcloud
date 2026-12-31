import {bundle} from '@remotion/bundler';
import {getCompositions,renderFrames} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {locations,years} from './geography.mjs';
import {films} from './scenes.mjs';

const deck=JSON.parse(fs.readFileSync('deck.json'));
const ids=process.argv.slice(2).filter(k=>k.startsWith('7B'));
const sample=process.argv.includes('--sample');
const source=await bundle({entryPoint:path.resolve('index.jsx')});
const base={serveUrl:source,browserExecutable:process.env.CHROMIUM_PATH||'/usr/bin/chromium',inputProps:{withAudio:false}};
const comps=await getCompositions(source,base);
for(const id of ids.length?ids:Object.keys(films)){
  const comp=comps.find(c=>c.id==='History-'+id);
  const {fps,durationInFrames:total}=comp;
  const {cues,start,end}=deck[id];
  const {scenes}=films[id];
  const frame=t=>Math.ceil(t*fps);
  const list=new Set([0,total-1]);
  // Remotion draws every changing frame. All static intervals use the last rendered frame.
  if(!sample){

    for(const [t,pic] of scenes) {
      const ons=locations[pic]?.points||(pic==='years'?years:[]);
      for(const [at] of ons)for(let a=0;a<=10;a++)list.add(frame(at)+a);
    }
    for(const cue of cues)list.add(frame(cue[0]));
    for(let n=frame(start);n<=frame(end);n++)list.add(n);
  }
  for(const [i,[t,,,,rows]] of scenes.entries()){
    if(sample)list.add(frame(scenes[i+1]?.[0]??total/fps)-4);
    else for(const time of [t,...rows.map(row=>row[0])])for(let a=0;a<=10;a++)list.add(frame(time)+a);
  }
  if(sample){list.add(frame(start)+7);}
  const frames=[...list].sort((a,b)=>a-b);
  const dir=path.resolve('frames',id);
  fs.mkdirSync(dir,{recursive:true});
  fs.mkdirSync('output',{recursive:true});
  const filename=n=>path.join(dir,String(n).padStart(5,'0')+'.jpeg');
  console.log(id,total,frames.length,'frames to paint');
  const todo=frames.filter(n=>!process.argv.includes('--resume')||!fs.existsSync(filename(n)));
  if(todo.length)await renderFrames({...base,composition:comp,frames:todo,concurrency:2,muted:true,outputDir:null,
    imageFormat:'jpeg',jpegQuality:95,onStart:()=>{},
    onFrameBuffer:(buffer,n)=>fs.writeFileSync(filename(n),buffer),
    onFrameUpdate:num=>{if(num%100===0)console.log(id,num)}});
  for(const n of frames)if(!fs.existsSync(filename(n)))throw Error('missing frame '+n);
  if(sample)continue;
  const manifest=frames.map((n,i)=>"file '"+filename(n)+"'\noption framerate 24\nduration "+(((frames[i+1]??total)-n)/fps).toFixed(9)).join('\n');
  fs.writeFileSync(dir+'/list.txt',manifest+'\n');
  // Some ffmpeg builds apply the penultimate image span again at EOF. Trim on the video clock only.
  const target='output/'+id+'-v2.mp4';
  execFileSync('ffmpeg',['-nostdin','-y','-v','error','-xerror','-f','concat','-safe','0','-i',dir+'/list.txt',
    '-i','public/'+deck[id].sound,'-map','0:v:0','-map','1:a:0','-vf',`fps=24:round=near,trim=end_frame=${total},scale=in_range=full:out_range=tv,format=yuv420p`,'-c:v','libx264',
    '-preset','veryfast','-crf','17','-threads','2','-c:a','aac','-ar','48000','-b:a','160k','-movflags','+faststart',
    '-metadata','title=历史 七下 第'+Number(id.slice(-2))+'课　'+films[id].title,
    '-metadata','artist=云先生课堂',target],{stdio:'inherit'});
  const report=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,nb_frames','-of','json',target]));
  console.log(id,report.streams,fs.statSync(target).size);
  if(Number(report.streams[0].nb_frames)!==total)throw Error('frame count mismatch');
}
