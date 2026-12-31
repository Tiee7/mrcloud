import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {films} from './scenes.mjs';
const deck=JSON.parse(fs.readFileSync('deck.json'));
for (const key of (process.argv.length>2?process.argv.slice(2):Object.keys(films))){
 const {duration,start,end}=deck[key],{scenes}=films[key];
 const n=[...scenes.map(([t],j)=>Math.ceil((scenes[j+1]?.[0]??duration)*24)-5),Math.ceil(start*24)-2,Math.ceil(start*24)+8,Math.ceil(end*24)-1,Math.ceil(end*24)+15].sort((a,b)=>a-b);
 const filter='select='+n.map(i=>'eq(n\\,'+i+')').join('+')+',scale=426:-2,tile=3x'+Math.ceil(n.length/3)+':padding=3:color=white';
 execFileSync('ffmpeg',['-v','error','-y','-nostdin','-threads','1','-i','output/'+key+'-v2.mp4','-vf',filter,'-frames:v','1','-q:v','2','output/'+key+'-check.jpg']);
 console.log(key,n);
}
