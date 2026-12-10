(() => {
  'use strict';
  const journal = window.TRAVEL_JOURNAL;
  if (!journal || !Array.isArray(journal.days)) return;
  const days = journal.days;
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const compactDate = (date) => date.slice(5).replace('-', '.');
  const fullDate = (date) => new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(`${date}T12:00:00`));
  const groups = [
    { id: 'mainz', en: 'MAINZ', city: '마인츠', ko: '첫 도시, 마인츠', country: 'GERMANY', dates: ['2025-06-10'] },
    { id: 'metz', en: 'METZ', city: '메스', ko: '물가에 머문 메스', country: 'FRANCE', dates: ['2025-06-11'] },
    { id: 'paris', en: 'PARIS', city: '파리', ko: '파리, 낮에서 밤까지', country: 'FRANCE', dates: ['2025-06-12', '2025-06-13', '2025-06-14'] },
    { id: 'brussels', en: 'BRUSSELS', city: '브뤼셀', ko: '광장 앞의 브뤼셀', country: 'BELGIUM', dates: ['2025-06-15'] },
    { id: 'cologne', en: 'COLOGNE', city: '쾰른', ko: '라인강에서 귀국편으로', country: 'GERMANY', dates: ['2025-06-16'] },
    { id: 'home', en: 'HOME', city: '귀국', ko: '돌아온 날의 기록', country: 'KOREA', dates: ['2025-06-17'] }
  ];
  const allPhotos = [];
  const globalIndex = new Map();
  days.forEach((day) => (day.photos || []).forEach((photo) => {
    globalIndex.set(photo.src, allPhotos.length);
    allPhotos.push({ ...photo, date: day.date, place: day.place });
  }));
  const image = (photo) => `<img src="${escapeHTML(photo.src)}" alt="${escapeHTML(photo.alt)}" width="${Number(photo.width) || 900}" height="${Number(photo.height) || 1200}" loading="lazy" decoding="async">`;
  const photoFigure = (photo) => {
    const index = globalIndex.get(photo.src);
    const orientation = photo.width > photo.height ? ' landscape' : '';
    return `<figure class="photo-figure${orientation}"><button type="button" class="photo-button" data-photo-index="${index}" aria-label="${escapeHTML(photo.alt)} — 크게 보기">${image(photo)}<span class="expand-icon" aria-hidden="true">↗</span></button><figcaption><span>FIG. ${String(index + 1).padStart(2, '0')}</span><span>${escapeHTML(photo.caption)}</span></figcaption></figure>`;
  };
  const paragraphs = (list) => list.map((p) => `<p>${escapeHTML(p)}</p>`).join('');
  function dayArticle(day) {
    const index = days.indexOf(day);
    const photos = day.photos || [];
    const story = day.paragraphs || [];
    const episode = day.episode;
    const episodeSources = new Set(episode?.photoSources || []);
    const dayPhotos = photos.filter((photo) => !episodeSources.has(photo.src));
    const storyPhotos = dayPhotos.slice(1, 3);
    const albumPhotos = dayPhotos.slice(3);
    const scenes = day.scenes || [];
    const notes = scenes.length || day.note ? `<details class="margin-notes"><summary>이날의 장면 메모${scenes.length ? ` · ${String(scenes.length).padStart(2, '0')}` : ''}</summary>${scenes.length ? `<div class="scene-list">${scenes.map((scene) => `<section><h4>${escapeHTML(scene.title)}</h4><p>${escapeHTML(scene.text)}</p></section>`).join('')}</div>` : ''}${day.note ? `<p class="day-record-note">${escapeHTML(day.note)}</p>` : ''}</details>` : '';
    const continuation = paragraphs(story.slice(2));
    const storyBottom = storyPhotos.length
      ? `<div class="day-bottom"><div class="day-copy">${continuation}</div><div class="day-gallery${storyPhotos.length === 1 ? ' one-photo' : ''}">${storyPhotos.map(photoFigure).join('')}</div></div>`
      : continuation ? `<div class="day-outro">${continuation}</div>` : '';
    const album = albumPhotos.length ? `
      <section class="day-album" aria-labelledby="day-album-${index}">
        <h4 id="day-album-${index}">이날의 사진 더 보기 <span>${albumPhotos.length}장</span></h4>
        <div class="day-album-grid">${albumPhotos.map(photoFigure).join('')}</div>
      </section>` : '';
    const episodeSection = episode ? `
      <section class="day-episode" aria-labelledby="day-episode-${index}">
        <h4 id="day-episode-${index}">${escapeHTML(episode.title)}</h4>
        <div class="day-episode-layout">
          <div class="day-copy">${paragraphs(episode.paragraphs)}</div>
          <div class="day-episode-photos">${photos.filter((photo) => episodeSources.has(photo.src)).map(photoFigure).join('')}</div>
        </div>
      </section>` : '';
    return `<article class="day-article${index % 2 ? ' reverse' : ''}" id="day/${escapeHTML(day.date)}" aria-labelledby="day-title-${index}">
      <header class="day-heading"><div class="day-folio"><strong>${String(index + 1).padStart(2, '0')}</strong><time datetime="${escapeHTML(day.date)}">${compactDate(day.date)}</time></div><div class="day-title"><h3 id="day-title-${index}" tabindex="-1">${escapeHTML(day.title)}</h3><p class="day-place">${escapeHTML(day.place)}</p><p>${escapeHTML(day.lead)}</p></div></header>
      <div class="day-top">${dayPhotos[0] ? photoFigure(dayPhotos[0]) : ''}<div class="day-copy">${paragraphs(story.slice(0, 2))}</div></div>
      ${storyBottom}${episodeSection}${album}${notes}
    </article>`;
  }
  document.querySelector('#chapter-contents').innerHTML = groups.map((group, index) => `<li><a href="#city-${group.id}"><span class="toc-number">${String(index + 1).padStart(2, '0')}</span><span class="toc-city"><strong>${group.city}</strong><small>${group.en}</small></span><span class="toc-date">${compactDate(group.dates[0])}${group.dates.length > 1 ? `–${compactDate(group.dates.at(-1))}` : ''}</span></a></li>`).join('');
  document.querySelector('#date-ribbon').innerHTML = days.map((day, index) => `<a href="#day/${escapeHTML(day.date)}" data-date="${escapeHTML(day.date)}" aria-label="${escapeHTML(fullDate(day.date))} · ${escapeHTML(day.title)}"><span>${String(index + 1).padStart(2, '0')}</span>${compactDate(day.date)}</a>`).join('');
  document.querySelector('#city-chapters').innerHTML = groups.map((group, index) => `<section class="city-chapter page-width" id="city-${group.id}" aria-labelledby="city-title-${group.id}"><header class="city-heading"><div><span class="city-number">CHAPTER ${String(index + 1).padStart(2, '0')} / ${group.country}</span><h2 id="city-title-${group.id}">${group.en}<span>${escapeHTML(group.ko)}</span></h2></div><p>${group.dates.length > 1 ? `${compactDate(group.dates[0])} — ${compactDate(group.dates.at(-1))}` : compactDate(group.dates[0])} / JUNE ${journal.start.slice(0, 4)}</p></header>${group.dates.map((date) => days.find((day) => day.date === date)).filter(Boolean).map(dayArticle).join('')}</section>`).join('');
  document.querySelector('#city-rail').innerHTML = groups.map((group, index) => `<a href="#city-${group.id}" data-city="${escapeHTML(group.ko)}" aria-label="${escapeHTML(group.ko)}">${String(index + 1).padStart(2, '0')}</a>`).join('');
  document.querySelector('#film-strip').innerHTML = allPhotos.map((photo, index) => `<li><button type="button" data-photo-index="${index}" aria-label="${escapeHTML(fullDate(photo.date))} · ${escapeHTML(photo.alt)} — 크게 보기">${image(photo)}<span class="film-meta"><span>${String(index + 1).padStart(2, '0')}</span><time datetime="${escapeHTML(photo.date)}">${compactDate(photo.date)}</time></span></button></li>`).join('');
  const dialog = document.querySelector('#photo-dialog');
  const viewerImage = document.querySelector('#viewer-image');
  let photoIndex = 0;
  let opener = null;
  function renderPhoto() {
    const photo = allPhotos[photoIndex];
    viewerImage.src = photo.src;
    viewerImage.alt = photo.alt;
    document.querySelector('#viewer-counter').textContent = `${String(photoIndex + 1).padStart(2, '0')} / ${String(allPhotos.length).padStart(2, '0')}`;
    document.querySelector('#viewer-caption').textContent = `${fullDate(photo.date)} · ${photo.place} · ${photo.caption}`;
  }
  function openPhoto(index, trigger) {
    if (!allPhotos[index]) return;
    photoIndex = index;
    opener = trigger;
    renderPhoto();
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('photo-open');
    document.querySelector('#photo-close').focus();
  }
  function stepPhoto(direction) {
    photoIndex = (photoIndex + direction + allPhotos.length) % allPhotos.length;
    renderPhoto();
  }
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-photo-index]');
    if (button) openPhoto(Number(button.dataset.photoIndex), button);
  });
  document.querySelector('#photo-prev').addEventListener('click', () => stepPhoto(-1));
  document.querySelector('#photo-next').addEventListener('click', () => stepPhoto(1));
  document.querySelector('#photo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('photo-open');
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const figure = dialog.querySelector('figure').getBoundingClientRect();
    if (event.clientX < figure.left || event.clientX > figure.right || event.clientY < figure.top || event.clientY > figure.bottom) dialog.close();
  });
  function activateDay(date) {
    document.querySelectorAll('#date-ribbon a').forEach((anchor) => {
      if (anchor.dataset.date === date) anchor.setAttribute('aria-current', 'date');
      else anchor.removeAttribute('aria-current');
    });
    const ribbon = document.querySelector('#date-ribbon');
    const activeDate = ribbon?.querySelector('[aria-current="date"]');
    if (ribbon && activeDate) {
      const bounds = ribbon.getBoundingClientRect();
      const rect = activeDate.getBoundingClientRect();
      if (rect.left < bounds.left) ribbon.scrollLeft -= bounds.left - rect.left + 8;
      else if (rect.right > bounds.right) ribbon.scrollLeft += rect.right - bounds.right + 8;
    }
    const group = groups.find((item) => item.dates.includes(date));
    document.querySelectorAll('#city-rail a').forEach((anchor) => {
      if (anchor.getAttribute('href') === `#city-${group?.id}`) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    });
  }
  function followHash() {
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(hash);
    if (!target) return;
    const date = hash.match(/^day\/(\d{4}-\d{2}-\d{2})$/)?.[1];
    if (date) {
      activateDay(date);
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }
  window.addEventListener('hashchange', followHash);
  window.addEventListener('popstate', followHash);
  requestAnimationFrame(followHash);
  if ('IntersectionObserver' in window) {
    const visibleDays = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleDays.set(entry.target.id, entry);
        else visibleDays.delete(entry.target.id);
      });
      const visible = [...visibleDays.values()].sort((a, b) => Math.abs(a.target.getBoundingClientRect().top - 80) - Math.abs(b.target.getBoundingClientRect().top - 80))[0];
      if (visible) activateDay(visible.target.id.slice(4));
    }, { rootMargin: '-80px 0px -45% 0px', threshold: 0 });
    document.querySelectorAll('.day-article').forEach((article) => observer.observe(article));
    const railObserver = new IntersectionObserver(([entry]) => document.querySelector('#city-rail').classList.toggle('is-visible', entry.isIntersecting), { threshold: 0 });
    railObserver.observe(document.querySelector('#city-chapters'));
  }
  document.querySelector('#copy-link').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = '페이지 링크를 복사했습니다.';
    } catch {
      status.textContent = '주소창의 링크를 복사해 주세요.';
    }
  });
})();
