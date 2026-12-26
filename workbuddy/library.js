'use strict';
const $ = id => document.getElementById(id);
const video = $('video');
const player = $('overlay');
const storage = 'mrcloud-workbuddy-v1';
const stageLabel = i => '第' + '〇一二三四五六七八九十'[i] + '阶段';
const fmt = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
const ep = n => String(n).padStart(3, '0');
let key, library, rows, current, loader, blob, starsOnly=false;
let state = {pos:{},stars:[],auto:false};
try {
  const data = JSON.parse(localStorage.getItem(storage));
  if (data && Array.isArray(data.stars) && data.pos) state=data;
} catch {}
function save(){
  try { localStorage.setItem(storage,JSON.stringify(state)); } catch {}
}
function decrypt(k,buffer){
  return crypto.subtle.decrypt({name:'AES-GCM',iv:buffer.slice(0,12)},k,buffer.slice(12));
}
function toKey(token){
  const bytes=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
}
async function unlock(raw){
  const token = raw.trim().split('#').pop().replace(/^k=/,'');
  $('feedback').textContent='正在打开课程…';
  if(!window.crypto?.subtle) {
    $('feedback').textContent='请使用支持安全连接的浏览器，通过HTTPS打开预览页。';
    return;
  }
  try {
    const access=await toKey(token);
    const response=await fetch('./catalog.bin',{cache:'no-store'});
    if (!response.ok) throw Error('network');
    const plain=await decrypt(access,await response.arrayBuffer());
    library=JSON.parse(new TextDecoder().decode(plain));
    key=access;
  } catch (err) {
    $('feedback').textContent=err.message==='network'||err.name==='TypeError'?'暂时无法加载课程目录，请检查网络后重试。':'预览码无效，请重新打开完整的专用链接。';
    return;
  }
  // Only the encrypted catalog and video are requested. The key stays in this tab.
  try {sessionStorage.setItem(storage,token);}catch{}
  history.replaceState(null,'',location.pathname);
  $('code').value='';
  $('gate').hidden=true;
  $('library').hidden=$('lockPage').hidden=false;
  rows=library.episodes;
  reviewMemos.init(rows);
  for (const [i,name] of Object.entries(library.stages)){
    $('choose').add(new Option(stageLabel(i)+' · '+name,i));
  }
  $('counts').textContent=Object.keys(library.stages).length+'个阶段 · '+rows.length+'课';
  $('auto').checked=!!state.auto;
  const last=rows.findIndex(x=>x.n===state.last);
  select(Math.max(0,last),false);
}
$('gate').onsubmit=e=>{e.preventDefault();unlock($('code').value)};
$('lockPage').onclick=()=>{
  try{sessionStorage.removeItem(storage);}catch{}
  location.replace(location.pathname);
};
function drawList(){
  const query=$('query').value.trim().replace(/\s/g,'').toLowerCase();
  const match=query.match(/^(?:ep|第)?0*(\d+)(?:课|期|集)?$/);
  const stage=Number($('choose').value);
  const list=$('list'), frag=document.createDocumentFragment();
  let group=0;
  rows.forEach((x,i)=>{
    if (stage && x.stage!==stage) return;
    const marked=state.stars.includes(x.n);
    if (starsOnly&&!marked) return;
    if (match ? x.n!==Number(match[1]) : !x.title.toLowerCase().includes(query)) return;
    if (group!==x.stage){
      group=x.stage;
      const h=document.createElement('h3');
      h.textContent=stageLabel(group)+' · '+library.stages[group];
      frag.append(h);
    }
    const item=document.createElement('button');
    item.className='item';
    item.dataset.i=i;
    item.innerHTML='<b>'+ep(x.n)+'</b><span></span><time>'+fmt(x.seconds)+'</time>';
    const text=item.querySelector('span');
    text.textContent=x.title;
    reviewMemos.mark(item,x.n);
    if (marked){
      const star=document.createElement('em');
      star.textContent='★';
      text.prepend(star);
    }
    if (current===i) item.setAttribute('aria-current','true');
    item.onclick=()=>{
      if (current!==i) select(i,true);
      else if (!player.hidden) play();
      else if (video.paused) startVideo();
      if (matchMedia('(max-width:920px)').matches) document.querySelector('.screen').scrollIntoView({block:'start'});
    };
    frag.append(item);
  });
  if (!group){
    const empty=document.createElement('p');
    empty.className='empty';
    empty.textContent=starsOnly && !state.stars.length?'还没有收藏。点击播放器下方的书签即可收藏。':'没有找到匹配的课程。';
    frag.append(empty);
  }
  const scroll=list.scrollTop;
  list.replaceChildren(frag);
  list.scrollTop=scroll;
  $('stars').setAttribute('aria-pressed',String(starsOnly));
}
function center(){
  const list=$('list'),item=list.querySelector('[aria-current]');
  if(item) list.scrollTop+=item.getBoundingClientRect().top-list.getBoundingClientRect().top-Math.min(70,list.clientHeight*.25);
}
function resetFilters(){
  starsOnly=false;
  $('choose').value=$('query').value='';
  drawList();center();
}
function refreshMark(){
  const marked=state.stars.includes(rows[current].n);
  $('bookmark').setAttribute('aria-pressed',String(marked));
  $('bookmark').setAttribute('aria-label',marked?'取消收藏':'收藏本课');
  $('bookmark').querySelector('span').textContent=marked?'已收藏':'收藏';
}
$('bookmark').onclick=()=>{
  const id=rows[current].n;
  if (state.stars.includes(id)) state.stars=state.stars.filter(n=>n!==id);
  else state.stars.push(id);
  refreshMark();drawList();save();
};
$('auto').onchange=e=>{state.auto=e.target.checked;save()};
$('query').oninput=$('choose').onchange=()=>{drawList();$('list').scrollTop=0};
$('stars').onclick=()=>{starsOnly=!starsOnly;drawList();$('list').scrollTop=0};
$('locate').onclick=resetFilters;

function remember(){
  if (current==null || !video.currentSrc || !Number.isFinite(video.duration)) return;
  state.pos[rows[current].n]=video.ended||video.duration-video.currentTime<2?0:Math.floor(video.currentTime);
  save();
}
function release(){
  loader?.abort();
  loader=null;
  if(video.hasAttribute('src')){
    remember();
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  if(blob) URL.revokeObjectURL(blob);
  blob=null;
  video.hidden=true;
  player.hidden=false;
  $('start').hidden=false;
  $('loading').hidden=true;
}
function select(i,playNow){
  if(i<0||i>=rows.length)return;
  release();
  current=i;
  const x=rows[i];
  state.last=x.n;
  save();
  $('title').textContent=x.title;
  $('coverNo').textContent='第'+x.n+'课';
  $('duration').textContent=fmt(x.seconds);
  $('currentStage').textContent='第'+x.n+'课　·　'+library.stages[x.stage];
  const pos=state.pos[x.n];
  $('message').textContent=pos?'从 '+fmt(pos)+' 继续观看':'';
  $('before').disabled=i===0;
  $('after').disabled=i===rows.length-1;
  reviewMemos.select(x.n);
  showPractice(x);
  refreshMark();drawList();center();
  if(playNow)play();
}
async function encryptedFile(x,signal){
  const res=await fetch(x.asset,{signal,credentials:'omit'});
  if(!res.ok) throw Error('HTTP '+res.status);
  if (!res.body?.getReader) return res.arrayBuffer();
  const reader=res.body.getReader();
  const bytes=new Uint8Array(x.bytes+28);
  let offset=0;
  while (true){
    const {done,value}=await reader.read();
    if(done)break;
    bytes.set(value,offset);
    offset+=value.byteLength;
    $('loading').value=100*offset/bytes.length;
  }
  if (offset!==bytes.length) throw Error('incomplete');
  return bytes.buffer;
}
function retry(){
  release();
  $('message').textContent='加载失败，请检查网络后点播放重试。';
}
function startVideo(){
  video.play().catch(err=>{
    // Some mobile browsers require another tap after an asynchronous download.
    if(err.name==='NotAllowedError'||err.name==='AbortError')return;
    if(video.hasAttribute('src'))retry();
  });
}
async function play(){
  if(loader)return;
  const x=rows[current];
  const request=loader=new AbortController();
  const {signal}=request;
  $('start').hidden=true;
  $('message').textContent='正在加载第'+x.n+'课…';
  try{
    let src=x.local;
    if (!src){
      $('loading').value=0;
      $('loading').hidden=false;
      let file;
      try { file=await encryptedFile(x,signal); }
      catch (err){
        if (signal.aborted) return;
        await new Promise(resolve=>setTimeout(resolve,700));
        if (signal.aborted) return;
        $('message').textContent='正在重试…';
        file=await encryptedFile(x,signal);
      }
      const plain=await decrypt(key,file);
      if(signal.aborted)return;
      src=blob=URL.createObjectURL(new Blob([plain],{type:'video/mp4'}));
    }
    if(signal.aborted)return;
    video.src=src;
    video.hidden=false;
    player.hidden=true;
    $('message').textContent='';
    loader=null;
    startVideo();
  }catch(err){
    console.warn(err.message,err.name); if(!signal.aborted) retry();
  }
}
video.onloadedmetadata=()=>{
  const pos=seekTo??state.pos[rows[current].n];
  seekTo=null;
  if(pos>0 && pos<video.duration-2)video.currentTime=pos;
};
video.onerror=()=>{if(video.hasAttribute('src')&&video.error)retry()};
video.onended=()=>{
  remember();
  // Keep the current lesson in place while the reviewer is typing.
  if(state.auto && current<rows.length-1 && !reviewMemos.editing())select(current+1,true);
};
video.onpause=()=>{if(video.hasAttribute('src')&&video.paused)remember()};
video.ontimeupdate=()=>{
  if (!video.paused && Math.abs((state.pos[rows[current].n]||0)-video.currentTime)>=4) remember();
};
window.addEventListener('pagehide',remember);
$('start').onclick=play;
$('before').onclick=()=>select(current-1,true);
$('after').onclick=()=>select(current+1,true);
let seekTo=null;
function showPractice(x){
  seekTo=null;
  for (const k of ['goal','prompt','answer','voice']) $(k).textContent=x[k];
  $('copy').textContent='复制指令';
  $('answerBox').open=$('voiceBox').open=false;
  $('cuts').replaceChildren(...x.times.map((time,i)=>{
    const b=document.createElement('button');
    b.textContent=['问题','概念','实例','原理'][i]+' '+fmt(time);
    b.onclick=()=>{
      if(video.readyState>=1){video.currentTime=time;startVideo()}
      else {seekTo=time;if(!loader)play()}
    };
    return b;
  }));
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('prompt').textContent);$('copy').textContent='已复制'}
  catch{getSelection().selectAllChildren($('prompt'));$('copy').textContent='已选中，请复制'}
};
$('download').onclick=async()=>{
  const b=$('download');
  b.disabled=true;
  try{
    const f=await fetch(library.practice);
    if(!f.ok) throw Error('network');
    const data=await decrypt(key,await f.arrayBuffer());
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data],{type:'application/zip'}));
    a.download='WorkBuddy-Lessons.zip';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    b.textContent='下载练习与讲稿';
  }catch{b.textContent='重新下载练习与讲稿'}
  finally{b.disabled=false}
};
let token=location.hash.slice(1);
try {token=token||sessionStorage.getItem(storage);}catch{}
if (token) unlock(token);
window.addEventListener('hashchange',()=>{
  if (!key && location.hash) unlock(location.hash.slice(1));
});
