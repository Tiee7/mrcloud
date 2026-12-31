import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {prepareImages} from './assets.mjs';
import {locations,years} from './geography.mjs';
import {films} from './scenes.mjs';

// Archive checks work without the private narration, scripts or render dependencies.
const cases = {
  '7B06': [3773,126.75475,131.7815,'甲是玄奘，乙是鉴真','隋唐时期的科技与文化'],
  '7B10': [3367,101.379208,106.453958,'郾城之战发生在 1140 年','元朝的建立与统一'],
};
const pictures = new Set();
const sums = fs.readFileSync('SHA256SUMS','utf8').trim().split('\n');
assert.deepEqual(Object.keys(films),Object.keys(cases));
assert.equal(sums.length,Object.keys(cases).length);
for (const [key,[frames,start,end,answer,next]] of Object.entries(cases)) {
  const {scenes} = films[key];
  assert.equal(scenes[0][0],0);
  assert.equal(scenes[0][2],'本课问题');
  assert.equal(scenes.at(-1)[2],'下一课');
  assert.equal(scenes.at(-1)[3],next);
  for (const [i,[t,picture,,,rows]] of scenes.entries()) {
    const until = scenes[i+1]?.[0] ?? frames/24;
    assert(t<until);
    pictures.add(picture);
    assert.match(picture,/^(?:[ABCDUT][0-3]|years|east|west|capitals|battle)$/);
    const ons=locations[picture]?.points||(picture==='years'?years:[]);
    for(const [on] of ons)assert(on>=t&&on+10/24<until);
    for (const [j,[reveal]] of rows.entries()) {
      assert(reveal>=t && reveal+10/24<until);
      if (j) assert(rows[j-1][0]<reveal);
    }
  }
  const quiz = scenes.findIndex(s=>s[2]==='随堂自测');
  assert(quiz>0 && scenes[quiz][4].at(-1)[0]+10/24<start);
  const reveal = scenes.findIndex(s=>s[2]==='答案解析');
  assert.equal(reveal,quiz+1);
  assert.equal(scenes[reveal][3],answer);
  assert(scenes[reveal][0]>=end && scenes[reveal][0]-end<1/24);
  assert.equal(Math.ceil(scenes[reveal][0]*24),Math.ceil(end*24));
  assert(end-start>=5&&end-start<5.1);
  const path = 'films/'+key+'-v2.mp4';
  const sha = createHash('sha256').update(fs.readFileSync(path)).digest('hex');
  assert(sums.includes(sha+'  '+path));
  const {streams} = JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',path]));
  assert.deepEqual(streams.map(s=>s.codec_name),['h264','aac']);
  const [v,a]=streams;
  assert.deepEqual([v.width,v.height,v.avg_frame_rate,Number(v.nb_frames)],[1920,1080,'24/1',frames]);
  assert.equal(a.channels,1);
  assert(Math.abs(a.duration-v.duration)<1/24);
  console.log(key,scenes.length,'scenes',frames,'frames, answer frame',Math.ceil(scenes[reveal][0]*24),sha);
}
prepareImages();
const rows=id=>films[id].scenes.flatMap(s=>s[4].map(r=>r.slice(1)));
const coast=JSON.parse(fs.readFileSync('coast.json','utf8'));
assert(coast.length&&coast.every(r=>r.length>=3&&r.every(([x,y])=>x>=72&&x<=147&&y>=9&&y<=55)));
for(const [name,view] of Object.entries(locations)){
  assert(pictures.has(name));
  for(const [,x,y,label] of view.points){
    const px=(x-view.west)*790/view.span;
    const py=393+(view.center-y)*790/view.span/Math.cos(Math.PI*view.center/180);
    assert(px>32&&px<758&&py>118&&py<614,label);
  }
}
assert.deepEqual(years.map(x=>x.slice(1)),[[1115,'金建立'],[1125,'辽灭亡'],[1127,'北宋灭亡']]);
assert.deepEqual(locations.east.points[1].slice(1,4),[135.8,34.7,'奈良']);
assert(locations.west.points[0][1]>locations.west.points[1][1]);
assert.deepEqual(locations.battle.points.map(p=>p[3]),['河南郾城','江苏盐城']);
const a=rows('7B06'),b=rows('7B10');
const exact=(rows,key,value)=>assert(rows.some(([k,v])=>k===key&&v===value),value);
exact(a,'学习内容','中国的典章制度和文化');
exact(a,'754 年','抵达日本奈良');
exact(a,'口述者','玄奘');
exact(a,'编撰者','辩机');
exact(b,'河南郾城','yǎn chéng　·　郾城之战');
exact(b,'江苏盐城','yán chéng　·　另一座城市');
exact(b,'东起','淮水中流');
exact(b,'西至','大散关');
const question=key=>JSON.stringify(films[key].scenes.find(s=>s[2]==='随堂自测'));
assert(!/玄奘|鉴真/.test(question('7B06')));
assert(!/1140|绍兴和议/.test(question('7B10')));
console.log('Four maps, year intervals, names, source limits and answer timing verified.');
