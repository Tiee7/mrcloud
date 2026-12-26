'use strict';

const reviewMemos = (() => {
  // Keep the existing WorkBuddy keys for notes created before the shared editor.
  const isPreview = document.currentScript.dataset.course === 'preview';
  const courseName = isPreview ? 'AI课堂' : 'WorkBuddy';
  const prefix = isPreview ? 'mrcloud-preview:memo:v1:' : 'mrcloud-workbuddy:memo:v1:';
  const lifetime = 48 * 60 * 60 * 1000;
  const byId = id => document.getElementById(id);
  const input = byId('memoText');
  const dialog = byId('memoDialog');
  const output = byId('memoOutput');
  const video = byId('video');
  const notes = new Map();
  // Keep unsaved edits exportable if storage is full or blocked.
  const unsaved = new Set();
  let lessons = [], currentId, timer;

  function read(id) {
    let raw;
    try {
      raw = localStorage.getItem(prefix + id);
    } catch {
      return;
    }
    let entry;
    try { entry = JSON.parse(raw); } catch { /* Discard invalid records. */ }
    if (typeof entry?.text === 'string' && Number.isFinite(entry.expires) &&
        entry.expires > Date.now()) {
      notes.set(id, entry);
    } else {
      notes.delete(id);
      if (raw !== null) write(id, null);
    }
  }

  function write(id, entry) {
    if (entry) notes.set(id, entry);
    else notes.delete(id);
    try {
      if (entry) localStorage.setItem(prefix + id, JSON.stringify(entry));
      else localStorage.removeItem(prefix + id);
      unsaved.delete(id);
    } catch {
      unsaved.add(id);
    }
  }

  function expire() {
    for (const [id, entry] of notes) {
      if (entry.expires > Date.now()) continue;
      // Another tab may have extended this lesson's lifetime.
      if (!unsaved.has(id)) read(id);
      if (notes.get(id)?.expires <= Date.now()) write(id, null);
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (!notes.size) return;
    const next = Math.min(...Array.from(notes.values(), x => x.expires));
    timer = setTimeout(refresh, Math.max(0, next - Date.now()));
  }

  function has(id) {
    return Boolean(notes.get(id)?.text.trim());
  }

  function mark(item, id) {
    item.classList.toggle('hasMemo', has(id));
    if (has(id)) item.setAttribute('aria-description', '已记备忘录');
    else item.removeAttribute('aria-description');
  }

  function renderExport() {
    const parts = [];
    let count = 0;
    for (const lesson of lessons) {
      if (!has(lesson.n)) continue;
      count++;
      const heading = '【第' + lesson.n + '课 · ' + lesson.title + '】';
      for (const line of notes.get(lesson.n).text.split(/\r?\n/)) {
        if (line.trim()) parts.push(heading + '\n' + line.trim());
      }
    }
    const text = parts.join('\n\n');
    if (output.value !== text) {
      output.value = text;
      byId('memoFeedback').textContent = '';
    }
    output.placeholder = '还没有备忘录。回到播放器，记下第一条问题。';
    byId('memoSummary').textContent = count + ' 课 · ' + parts.length + ' 条，按课时顺序汇总';
    byId('memoCopy').disabled = byId('memoDownload').disabled = !parts.length;
    byId('memoClearAll').disabled = !notes.size && !unsaved.size;
  }

  function refresh() {
    expire();
    schedule();
    if (currentId == null) return;
    const entry = notes.get(currentId);
    const text = entry?.text ?? '';
    // Do not interrupt IME composition or move the caret on ordinary input.
    if (input.value !== text) input.value = text;
    const status = byId('memoStatus');
    status.classList.toggle('warn', unsaved.size > 0);
    if (unsaved.size) {
      status.textContent = '浏览器存储不可用或已满，部分更改未保存。请及时导出。';
    } else if (entry) {
      const until = new Date(entry.expires).toLocaleString('zh-CN', {
        month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
      });
      status.textContent = '已保存 · ' + until + ' 到期';
    } else {
      status.textContent = '';
    }
    byId('memoClear').disabled = !entry && !unsaved.has(currentId);
    byId('memoCount').textContent = lessons.filter(x => has(x.n)).length;
    for (const item of document.querySelectorAll('#list .item')) {
      mark(item, lessons[item.dataset.i].n);
    }
    if (dialog.open) renderExport();
  }

  function saveEdit() {
    if (currentId == null) return;
    const text = input.value;
    write(currentId, text ? {text, expires: Date.now() + lifetime} : null);
    refresh();
  }

  function updateTime() {
    const seconds = Math.floor(video.currentTime || 0);
    const time = [Math.floor(seconds / 60), seconds % 60]
      .map(n => String(n).padStart(2, '0')).join(':');
    if (byId('memoTime').textContent !== time) byId('memoTime').textContent = time;
    byId('memoStamp').disabled = video.hidden || video.readyState < 1;
  }

  input.addEventListener('input', saveEdit);
  for (const event of ['timeupdate', 'loadedmetadata', 'seeked', 'emptied']) {
    video.addEventListener(event, updateTime);
  }
  byId('memoStamp').onclick = () => {
    refresh();
    updateTime();
    const pos = input.selectionStart;
    const newline = pos && input.value[pos - 1] !== '\n' ? '\n' : '';
    input.setRangeText(newline + '[' + byId('memoTime').textContent + '] ', pos, pos, 'end');
    input.focus({preventScroll: true});
    saveEdit();
  };

  byId('memoClear').onclick = () => {
    if (!confirm('清空第' + currentId + '课的备忘录？其他课的记录会保留。')) return;
    write(currentId, null);
    refresh();
  };
  byId('memoClearAll').onclick = () => {
    if (!confirm('清空全部' + courseName + '备忘录？清空后无法恢复。收藏和播放进度会保留。')) return;
    for (const lesson of lessons) write(lesson.n, null);
    refresh();
    if (unsaved.size) byId('memoFeedback').textContent = '浏览器未能清除全部记录，请检查存储权限。';
    else dialog.close();
  };
  byId('memoExport').onclick = () => {
    refresh();
    renderExport();
    dialog.showModal();
  };
  byId('memoClose').onclick = () => dialog.close();
  dialog.onclose = () => {
    output.value = '';
    byId('memoFeedback').textContent = '';
  };
  byId('memoCopy').onclick = async () => {
    refresh();
    if (!output.value) return;
    try {
      await navigator.clipboard.writeText(output.value);
      byId('memoFeedback').textContent = '已复制全文';
    } catch {
      output.focus();
      output.select();
      byId('memoFeedback').textContent = '已选中全文，请手动复制。';
    }
  };
  byId('memoDownload').onclick = () => {
    refresh();
    if (!output.value) return;
    const file = new Blob(['\uFEFF', output.value], {type: 'text/plain;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = courseName + '-审片备忘录.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  };

  function sync() {
    for (const {n} of lessons) if (!unsaved.has(n)) read(n);
    refresh();
  }
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix)) sync();
  });
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });
  // Expire records on a return visit even before the course is unlocked.
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix)) read(Number(key.slice(prefix.length)));
    }
  } catch { /* Editing can still use the in-memory map. */ }
  schedule();

  return {
    init(rows) {
      lessons = rows;
      sync();
    },
    select(id) {
      currentId = id;
      byId('memoNumber').textContent = id;
      input.value = '';
      updateTime();
      refresh();
    },
    mark,
    editing: () => document.activeElement === input || dialog.open
  };
})();
