const path=require('node:path');
const fs=require('node:fs');
const {bundle}=require('@remotion/bundler');
const {renderFrames,selectComposition}=require('@remotion/renderer');
const scenes=require('./scenes.json');
const at=t=>Math.round(t*25);
(async()=>{
 const serveUrl=await bundle({entryPoint:path.resolve('index.jsx')});
 const opts={serveUrl,browserExecutable:process.env.CHROMIUM||'/usr/bin/chromium'};
 const lesson=process.argv.find(x=>x.startsWith('--lesson='));
 const subset=lesson?[Number(lesson.split('=')[1])]:[6,9,10];
 if(subset.some(n=>![6,9,10].includes(n)))throw Error('Choose 6, 9 or 10');
 for(const n of subset){
  const id='CIVICS-EPC'+String(n).padStart(3,'0');
  const c=await selectComposition({...opts,id});
  const cues=require('./cues'+n+'.json');
  const sample=new Set([0,c.durationInFrames-1]);
  for(const [time] of cues)sample.add(at(time));
  for(const [t,,tag,,,,card] of scenes[n]){
   if(card)for(const [cue] of card.slice(1)){
     if(cue!==t)for(let i=0;i<=7;i++)sample.add(at(cue)+i);
   }
   const start=at(t);
   sample.add(start);
   if(t>0&&tag!=='下一课'&&tag!=='想一想')for(let i=1;i<=8;i++)sample.add(start+i);
  }
  for(let j=0;j<6;j++)sample.add(at(({6:106.987,9:96.748,10:95.47}[n])+j));
  const frames=[...sample].sort((a,b)=>a-b);
  const dest=path.resolve('frames'+n);
  fs.mkdirSync(dest,{recursive:true});
  const selected=process.argv.includes('--preview')?[0,at({6:109,9:98,10:97}[n]),at({6:158,9:149,10:149}[n]),c.durationInFrames-1]:frames;
  console.log(id,selected.length,c.durationInFrames);
  await renderFrames({...opts,composition:c,frames:selected,concurrency:2,imageFormat:'png',outputDir:null,muted:true,
   onStart:()=>{},onFrameUpdate:t=>{if(t%50===0)console.log(id,t);},
   onFrameBuffer:async(buf,f)=>fs.writeFileSync(path.join(dest,f+'.png'),buf)});
  if(process.argv.includes('--preview'))continue;
  const lines=[];
  for(const [i,f] of selected.entries()){
    if(!fs.existsSync(path.join(dest,f+'.png')))throw Error('missing frame '+f);
    lines.push("file 'frames"+n+"/"+f+".png'","duration "+(((selected[i+1]??c.durationInFrames)-f)/25).toFixed(3));
  }
  lines.push("file 'frames"+n+"/"+selected.at(-1)+".png'");
  fs.writeFileSync('video'+n+'.ffconcat',lines.join('\n')+'\n');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
