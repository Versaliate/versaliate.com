// Enhance the static game pages. All sections remain readable without JavaScript.
(() => {
  const toggle = document.getElementById('vx-toggle');
  const nav = document.getElementById('vx-nav');
  const header = document.getElementById('site-header');
  if (toggle && nav && header) {
    header.classList.add('vx-ready');
    const setOpen = open => toggle.setAttribute('aria-expanded', String(open));
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', e => {
      if (!toggle.contains(e.target)) setOpen(false);
    });
    header.addEventListener('focusout', e => {
      if (e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
    });
    matchMedia('(max-width: 960px)').addEventListener('change', () => setOpen(false));
  }

  const panorama = document.getElementById('vx-panorama');
  if (!panorama) return;
  const caption = document.querySelector('.vx-caption strong');
  const bindChoices = (query, update) => {
    const choices = [...document.querySelectorAll(query)];
    for (const button of choices) {
      button.addEventListener('click', () => {
        update(button);
        choices.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      });
    }
  };
  bindChoices('.vx-switch', button => {
    panorama.src = button.dataset.scene;
    caption.textContent = button.getAttribute('aria-label');
  });
  const figure = document.querySelector('.vx-start-image');
  bindChoices('.vx-start-option', button => {
    figure.src = button.dataset.step;
    figure.alt = button.lastChild.textContent.trim();
    document.querySelector('.vx-first figcaption span').textContent = figure.alt;
    figure.closest('a').href = button.dataset.step;
  });
  const form = document.querySelector('.vx-finder');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const url = new URL(form.action);
    const term = form.elements.q.value.trim();
    const params = new URLSearchParams({view: 'items'});
    if (term) params.set('q', term);
    url.hash = 'catalog?' + params;
    window.location.assign(url);
  });
  document.querySelector('.vx-horizon').classList.add('vx-ready');
  document.querySelector('.vx-first').classList.add('vx-ready');
})();
