import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {films} from './scenes.mjs';

// Archive checks work without the private narration, scripts or render dependencies.
const cases = {
  '7B07': [3844, 133.100, 136.136, '保留乙', '北宋的政治'],
  '7B08': [3903, 131.023, 134.051, '优先选甲', '辽、西夏与北宋并立'],
  '7B09': [3984, 130.304, 135.352, '南下在前，订盟在后', '金与南宋对峙'],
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
    assert.match(picture,/^(?:[ABC][0-3]|flood)$/);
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
  const path = 'films/'+key+'-v1.mp4';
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
const rows=id=>films[id].scenes.flatMap(s=>s[4].map(r=>r.slice(1)));
const bridge=films['7B07'].scenes.filter(s=>s[1]==='flood');
assert.equal(bridge.length,1);
assert.equal(bridge[0][4][1][2],'主拱两肩各开两个小拱');
const layout=fs.readFileSync('index.jsx','utf8');
const holes=JSON.parse(layout.match(/const holes=(.+);/)[1]);
assert.equal(holes.length,4);
for(const [x,y,w,h] of holes){
  assert(holes.some(([xx,yy,ww,hh])=>x+w+xx===790&&y===yy&&w===ww&&h===hh));
  assert(y<325 && 325<y+h && y+h<521);
}
assert(layout.includes('521-196*(p*p*(3-2*p))'));
assert.deepEqual(rows('7B07').filter(r=>r[0]==='发现地'||r[0]==='印制地'),
  [['发现地','敦煌藏经洞'],['印制地','仅凭发现地无法确定']]);
assert.deepEqual(rows('7B08').filter(r=>['枢密院','三衙','通判'].includes(r[0])).slice(0,3),
  [['枢密院','掌管军事机要和调兵权'],['三衙','分掌禁军，负责统兵'],['通判','监督知州']]);
const treaty=films['7B09'].scenes;
assert.deepEqual(treaty.find(s=>s[2]==='比较')[4].map(r=>r.slice(1)),
  [['岁币','北宋 → 辽'],['岁赐','北宋 → 西夏']]);
const question=treaty.find(s=>s[2]==='随堂自测');
assert(!JSON.stringify(question).includes('→'));
assert.equal(question[4][2][2],'谁给谁？');
assert.deepEqual(treaty.find(s=>s[2]==='答案解析')[4].map(r=>r.slice(1)),
  [['1004 年','辽军南下'],['1005 年','宋辽订盟'],['岁币','北宋 → 辽']]);
console.log('Bridge geometry, evidence distinctions, date cards and timing passed.');
