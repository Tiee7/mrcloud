'use strict';
const episodes = [
  {id:58, title:'两台洗衣机相差800元，贵在哪儿？', A:'02:18', B:'02:08'},
  {id:60, title:'两份装修报价差了3000元，差在哪儿？', A:'02:40', B:'02:08'},
  {id:66, title:'家人视频催你转账，怎么确认是本人？', A:'02:28', B:'02:14'}
];
const $ = selector => document.querySelector(selector);
const storageKey = 'mrcloud:preview:58-60-66:v1';
const choices = {};
let current = 0;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  episodes.forEach(({id}) => {
    if (['A','B'].includes(saved?.[id])) choices[id] = saved[id];
  });
} catch { storageOff(); }
function storageOff(){
  $('#local').textContent = '选择仅在本次打开期间保留';
}
function stopOthers(except){
  document.querySelectorAll('video').forEach(v => {
    if (v !== except && !v.paused) v.pause();
  });
}

function makeCard(episode, index, version){
  const card = $('#card').content.firstElementChild.cloneNode(true);
  const video = card.querySelector('video');
  const cover = card.querySelector('.cover');
  const vote = card.querySelector('.vote');
  const failure = card.querySelector('.failure');
  const title = '第' + episode.id + '期' + version + '版';
  const src = 'videos/ep' + episode.id + '-' + version.toLowerCase() + '.mp4';
  const poster = 'assets/' + (version === 'A' ? 'sunset' : 'dusk') + '.webp';
  // The cover is a real button. Don't fetch MP4 data until a student plays this version.
  video.hidden = true;
  video.setAttribute('aria-label', title);
  video.poster = poster;
  cover.style.setProperty('--poster','url("' + poster + '")');
  cover.setAttribute('aria-label','播放' + title);
  cover.querySelector('.tag').textContent = version + ' 版';
  cover.querySelector('.time').textContent = episode[version];
  video.addEventListener('loadedmetadata', () => {
    if (video.dataset.resume) {
      video.currentTime = Number(video.dataset.resume);
      delete video.dataset.resume;
    }
  });
  function error(){
    video.hidden = true;
    cover.hidden = true;
    failure.hidden = false;
  }
  async function play(){
    stopOthers(video);
    failure.hidden = cover.hidden = true;
    video.hidden = false;
    if (!video.hasAttribute('src')) video.src = src;
    else if (video.error) video.load();
    try {
      await video.play();
    } catch (err) {
      if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') error();
    }
  }
  cover.onclick = play;
  failure.querySelector('button').onclick = play;
  video.addEventListener('error', error);
  video.addEventListener('play', () => {
    if (index !== current || $('dialog[open]')) video.pause();
    else stopOthers(video);
  });
  video.addEventListener('ended', () => {
    video.hidden = true;
    cover.hidden = false;
  });
  vote.dataset.version = version;
  vote.querySelector('span').textContent = '我更喜欢 ' + version + ' 版';
  vote.onclick = () => {
    choices[episode.id] = version;
    try { localStorage.setItem(storageKey, JSON.stringify(choices)); } catch { storageOff(); }
    $('#hint').textContent = '';
    render();
  };
  return card;
}

const panels = episodes.map((episode,index) => {
  const nav = document.createElement('button');
  nav.onclick = () => select(index);
  $('#episodes').append(nav);
  const panel = document.createElement('div');
  panel.className = 'pair';
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label','第' + episode.id + '期版本对比');
  for (const v of ['A','B']) panel.append(makeCard(episode,index,v));
  $('#players').append(panel);
  return {panel, nav};
});

function render(){
  $('#intro').textContent = '分别看看两个版本，选出你更喜欢的讲法。';
  $('#intro').style.color = '';
  $('#question').textContent = episodes[current].title;
  panels.forEach(({panel,nav},i) => {
    const ep = episodes[i], selected = choices[ep.id];
    const active = current === i;
    const label = '第' + ep.id + '期';
    nav.innerHTML = (selected ? '<svg aria-hidden="true"><use href="#check"/></svg>' : '') + label;
    nav.setAttribute('aria-label',label + (selected ? '，已选' + selected + '版' : '，未选'));
    if (active) nav.setAttribute('aria-current','page');
    else nav.removeAttribute('aria-current');
    panel.hidden = !active;
    panel.querySelectorAll('.vote').forEach(vote => {
      const chosen = vote.dataset.version === selected;
      vote.setAttribute('aria-pressed', String(chosen));
      vote.closest('article').classList.toggle('voted',chosen);
    });
  });
  $('#prev').disabled = current === 0;
  $('#next').disabled = current === episodes.length-1;
  const count = Object.keys(choices).length;
  $('#progress').innerHTML = '已选 <strong>' + count + '</strong> / ' + episodes.length + ' 期';
  document.querySelectorAll('#meter i').forEach((item,i)=>item.classList.toggle('filled',i<count));
}
function select(index){
  if (index !== current) {
    stopOthers();
    // Release paused downloads on mobile while keeping a separate timestamp for each cut.
    panels[current].panel.querySelectorAll('video[src]').forEach(video => {
      if (video.currentTime > 0 && !video.ended) video.dataset.resume = String(video.currentTime);
      video.removeAttribute('src');
      video.load();
      video.hidden = true;
      video.parentElement.querySelector('.cover').hidden = false;
      video.parentElement.querySelector('.failure').hidden = true;
    });
  }
  current = index;
  $('#hint').textContent = '';
  render();
  if ($('.steps').getBoundingClientRect().top < 0) window.scrollTo(0,0);
}
$('#prev').onclick = () => select(current-1);
$('#next').onclick = () => select(current+1);

function showDialog(dialog){
  stopOthers();
  dialog.showModal();
  dialog.querySelector('.primary').focus();
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('.done,.dismiss').forEach(btn => btn.onclick=()=>dialog.close());
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const b=dialog.getBoundingClientRect();
    if (event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom) dialog.close();
  };
});
$('#instructions').onclick = () => showDialog($('#guide'));
$('#summary').onclick = () => {
  const missing = episodes.findIndex(({id}) => !choices[id]);
  if (missing !== -1) {
    select(missing);
    const message = '第' + episodes[missing].id + '期还没选，请先选出你喜欢的版本。';
    $('#hint').textContent = message;
    $('#intro').textContent = message;
    $('#intro').style.color='var(--accent)';
    $('#question').focus({preventScroll:true});
    return;
  }
  $('#copyHint').textContent = '';
  $('#copy span').textContent = '复制反馈';
  $('#sentence').textContent = '我更喜欢' + episodes.map(({id})=>'第'+id+'期的'+choices[id]+'版').join('、') + '。';
  showDialog($('#result'));
};
$('#copy').onclick = async () => {
  const sentence = $('#sentence');
  let ok = false;
  try {
    await navigator.clipboard.writeText(sentence.textContent);
    ok = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(sentence);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { ok = document.execCommand('copy'); } catch {}
    if (ok) selection.removeAllRanges();
  }
  if (ok) $('#copy span').textContent = '已复制';
  $('#copyHint').textContent = ok ? '已复制，可以粘贴发给云先生了。' : '请选中上面的文字，手动复制。';
};
render();
