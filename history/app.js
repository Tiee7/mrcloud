(() => {
  const $ = (selector) => document.querySelector(selector);
  const player = $('#video-player');
  const list = $('#episode-list');
  const chapters = $('#chapter-list');
  const filters = $('#era-filters');
  const search = $('#episode-search');
  const error = $('#player-error');
  const config = window.HISTORY_VIEWER_CONFIG || {};
  const groups = [
    ['全部', () => true],
    ['史前', (e) => e.id <= '02'],
    ['夏商周', (e) => e.id === '03'],
    ['春秋战国', (e) => ['04', '05'].includes(e.id)],
    ['秦汉', (e) => e.id >= '06' && e.id <= '09'],
    ['魏晋', (e) => e.id >= '10' && e.id <= '12'],
    ['答题加餐', (e) => e.id === '13'],
  ];
  let episodes = [];
  let selected = null;
  let activeGroup = groups[0];

  const stamp = (seconds) => {
    const total = Math.round(seconds);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };

  function videoUrl(episode) {
    const template = config.videoTemplate;
    return template ? template.replaceAll('{id}', episode.id) : `./${episode.video}?v=4`;
  }

  function seek(seconds) {
    if (!selected) return;
    const go = () => {
      player.currentTime = Math.min(seconds, Math.max(0, player.duration - .2));
      player.play().catch(() => {});
      player.focus({ preventScroll: true });
    };
    if (player.readyState >= 1) go();
    else player.addEventListener('loadedmetadata', go, { once: true });
  }

  function renderFilters() {
    filters.replaceChildren();
    for (const group of groups) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `filter-chip${group === activeGroup ? ' active' : ''}`;
      button.textContent = group[0];
      button.setAttribute('aria-pressed', String(group === activeGroup));
      button.addEventListener('click', () => {
        activeGroup = group;
        renderFilters();
        renderEpisodeList();
      });
      filters.append(button);
    }
  }

  function renderEpisodeList() {
    const term = search.value.trim().toLowerCase();
    const visible = episodes.filter((episode) => {
      const haystack = `${episode.id} ${episode.title} ${episode.era} ${episode.lead} ${episode.chapters.map(c => c.title).join(' ')}`.toLowerCase();
      return activeGroup[1](episode) && (!term || haystack.includes(term));
    });
    $('#episode-count').textContent = `${visible.length} 讲`;
    list.replaceChildren();

    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-search';
      empty.textContent = '没有找到这门课，试试其他关键词。';
      list.append(empty);
      return;
    }

    for (const episode of visible) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `episode-card${selected?.id === episode.id ? ' selected' : ''}`;
      button.setAttribute('aria-current', selected?.id === episode.id ? 'true' : 'false');
      button.setAttribute('aria-label', `第 ${episode.id} 讲，${episode.title}，${episode.durationLabel}`);

      const thumb = document.createElement('span');
      thumb.className = 'episode-thumb';
      const image = document.createElement('img');
      image.src = `./${episode.poster}?v=4`;
      image.alt = '';
      image.loading = 'lazy';
      thumb.append(image);

      const text = document.createElement('span');
      text.className = 'episode-card-text';
      const top = document.createElement('span');
      top.className = 'episode-card-top';
      top.textContent = `第 ${episode.id} 讲  ·  ${episode.era}`;
      const title = document.createElement('strong');
      title.textContent = episode.title;
      const duration = document.createElement('small');
      duration.textContent = episode.durationLabel;
      text.append(top, title, duration);
      button.append(thumb, text);
      button.addEventListener('click', () => selectEpisode(episode.id, true));
      list.append(button);
    }
  }

  function renderChapters(episode) {
    chapters.replaceChildren();
    for (const chapter of episode.chapters) {
      const details = document.createElement('details');
      details.className = 'chapter-card';
      const summary = document.createElement('summary');
      const time = document.createElement('span');
      time.className = 'chapter-time';
      time.textContent = stamp(chapter.time);
      const title = document.createElement('span');
      title.className = 'chapter-title';
      title.textContent = chapter.title;
      const chevron = document.createElement('span');
      chevron.className = 'chapter-chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.textContent = '›';
      summary.append(time, title, chevron);

      const body = document.createElement('div');
      body.className = 'chapter-body';
      const source = document.createElement('p');
      source.textContent = chapter.source;
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'chapter-seek';
      jump.textContent = `从 ${stamp(chapter.time)} 播放`;
      jump.addEventListener('click', () => seek(chapter.time));
      body.append(source, jump);
      details.append(summary, body);
      chapters.append(details);
    }
  }

  function selectEpisode(id, scroll = false, updateUrl = true) {
    const episode = episodes.find((item) => item.id === id) || episodes[0];
    if (!episode) return;
    const changed = selected?.id !== episode.id;
    selected = episode;
    $('#current-number').textContent = `第 ${episode.id} 讲`;
    $('#current-era').textContent = episode.era;
    $('#current-title').textContent = episode.title;
    $('#current-lead').textContent = episode.lead;
    $('#current-duration').textContent = episode.durationLabel;
    $('#quiz-time').textContent = episode.quizLabel;
    $('#answer-time').textContent = episode.answerLabel;
    const href = videoUrl(episode);
    $('#video-download').href = href;
    $('#video-download').download = `${episode.id}-${episode.title}.mp4`;
    $('#narration-download').href = `./episodes/${episode.id}/narration.txt`;
    $('#narration-download').download = `${episode.id}-${episode.title}-口播稿.txt`;
    $('#subtitle-download').href = `./episodes/${episode.id}/subtitles.srt`;
    $('#subtitle-download').download = `${episode.id}-${episode.title}.srt`;
    $('#player-error-link').href = href;
    error.hidden = true;
    if (changed) {
      player.pause();
      player.poster = `./${episode.poster}?v=4`;
      player.src = href;
      player.load();
    }
    renderEpisodeList();
    renderChapters(episode);
    document.title = `第 ${episode.id} 讲 · ${episode.title} | 七上历史`;
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('ep', episode.id);
      history.replaceState(null, '', url);
    }
    if (scroll && window.matchMedia('(max-width: 860px)').matches) {
      $('#course').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  player.addEventListener('error', () => { error.hidden = false; });
  player.addEventListener('loadeddata', () => { error.hidden = true; });
  $('#quiz-jump').addEventListener('click', () => selected && seek(selected.quiz));
  $('#answer-jump').addEventListener('click', () => selected && seek(selected.answer));
  search.addEventListener('input', renderEpisodeList);
  window.addEventListener('popstate', () => {
    selectEpisode(new URLSearchParams(location.search).get('ep') || '01', false, false);
  });

  fetch('./episodes.json')
    .then((response) => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
    .then((data) => {
      if (!Array.isArray(data) || data.length !== 13) throw new Error('Missing episode data');
      episodes = data;
      renderFilters();
      selectEpisode(new URLSearchParams(location.search).get('ep') || '01');
    })
    .catch(() => {
      list.textContent = '课程列表暂时无法加载，请刷新页面。';
      error.hidden = false;
    });
})();
