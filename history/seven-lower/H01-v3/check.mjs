import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {films} from './scenes.mjs';

// Archive checks work without the private narration, scripts or render dependencies.
const cases = {
  '7B02': [3517, 122.045, 125.058, '先用乙，理由在农时', '“开元盛世”'],
  '7B03': [3419, 116.540, 119.634, '甲需要修改', '安史之乱与唐朝衰亡'],
  '7B04': [3910, 124.427, 129.514, '755—763 年是转折期', '隋唐时期的民族交往与交融'],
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
    assert.match(picture,/^[234X][0-3]$/);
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
  const path = 'films/'+key+'-v3.mp4';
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
assert.equal(pictures.size,16);
