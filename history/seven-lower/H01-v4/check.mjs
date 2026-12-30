import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {films} from './scenes.mjs';

// Archive checks work without the private narration, scripts or render dependencies.
const cases = {
  '7B01': [4802, 154.222, 159.233, '丙、甲、乙', '唐朝建立与“贞观之治”'],
  '7B05': [3890, 131.197, 134.243, '首选乙，唐蕃会盟碑', '隋唐时期的中外文化交流'],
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
    assert.match(picture,/^(?:[STU][0-3]|map)$/);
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
  const path = 'films/'+key+'-v4.mp4';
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
assert.equal(pictures.size,13);
const coast = JSON.parse(fs.readFileSync('coast.json','utf8'));
assert(coast.length && coast.every(r=>r.length>2 && r.every(([x,y])=>x>=106 && x<=127 && y>=26 && y<=44)));
const map = films['7B01'].scenes.filter(s=>s[1]==='map');
assert.deepEqual(map[0][4].map(r=>r[2]),['洛阳','涿郡（今北京一带）','余杭（今杭州一带）']);
assert.equal(map.length,2);
const dates = films['7B05'].scenes.flatMap(s=>s[4]).filter(r=>r[1].endsWith(' 年')).map(r=>r[1]);
assert.deepEqual(dates,['641 年','710 年','823 年','821 年','822 年']);
console.log('Geography, date cards and timing passed.');
