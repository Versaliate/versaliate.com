// Links and disclosures remain usable even without script.
(() => {
  const gallery = document.querySelector('.vx-view');
  if (gallery) {
    const frame = gallery.querySelector('img');
    const label = gallery.querySelector('figcaption span');
    const options = gallery.querySelectorAll('[data-shot]');
    const section = gallery.closest('.vx-show');
    const albums = section.querySelector('.vx-albums');
    const notes = section.querySelectorAll('[data-story]');
    function select(choice) {
      for (const item of options) item.setAttribute('aria-current', String(item === choice));
      frame.src = choice.href;
      label.textContent = frame.alt = choice.textContent;
      for (const anchor of gallery.querySelectorAll('[data-enlarge]')) anchor.href = choice.href;
    }
    function showAlbum(group) {
      for (const tab of albums.children) tab.setAttribute('aria-pressed', String(tab.dataset.album === group));
      for (const item of options) item.hidden = item.dataset.series !== group;
      for (const note of notes) note.hidden = note.dataset.story !== group;
      const visible = [...options].filter(item => !item.hidden);
      select(visible.find(item => item.getAttribute('aria-current') === 'true') || visible[0]);
    }
    for (const choice of options) choice.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button) return;
      e.preventDefault();
      select(choice);
    });
    if (albums) {
      for (const tab of albums.children) tab.addEventListener('click', () => showAlbum(tab.dataset.album));
      showAlbum('0');
      albums.hidden = false;
    }
  }
  const filters = document.querySelector('.vx-track');
  if (!filters) return;
  function apply(group) {
    for (const b of filters.children) b.setAttribute('aria-pressed', b.dataset.group === group);
    for (const row of document.querySelectorAll('.vx-route [data-track]')) {
      row.hidden = group !== '0' && group !== row.dataset.track;
    }
  }
  for (const b of filters.children) b.addEventListener('click', () => apply(b.dataset.group));
  filters.hidden = false;
  function showEra() {
    const row = document.getElementById(location.hash.slice(1));
    if (!row?.matches('details[data-track]')) return;
    if (row.hidden) apply('0');
    row.open = true;
    row.scrollIntoView();
  }
  window.addEventListener('hashchange', showEra);
  showEra();
})();
