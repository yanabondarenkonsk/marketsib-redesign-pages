function filterCatalog() {
  const input = document.getElementById('decor-search');
  if (!input) return;
  const query = input.value.trim().toLocaleLowerCase('ru');
  const active = document.querySelector('[data-category][aria-pressed="true"]')?.dataset.category || 'all';
  const found = categoryData.filter(item => (active === 'all' || item.id === active) && `${item.name} ${item.tags}`.toLocaleLowerCase('ru').includes(query));
  document.getElementById('decor-results').innerHTML = found.map(categoryMarkup).join('');
  document.getElementById('decor-results').hidden = !found.length;
  document.getElementById('decor-empty').hidden = Boolean(found.length);
  document.getElementById('decor-result-count').textContent = `Показано направлений: ${found.length}`;
}

document.getElementById('stage').addEventListener('input', event => {
  if (event.target.id === 'decor-search') filterCatalog();
});

let journalIndex = 0;
document.getElementById('stage').addEventListener('click', event => {
  const filter = event.target.closest('[data-category]');
  if (filter) {
    document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
    filterCatalog();
  }
  if (event.target.closest('[data-reset-catalog]')) {
    document.getElementById('decor-search').value = '';
    document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === 'all')));
    filterCatalog();
    document.getElementById('decor-search').focus();
  }
  const step = event.target.closest('[data-journal-step]');
  if (step) {
    journalIndex = (journalIndex + Number(step.dataset.journalStep) + journalFeatures.length) % journalFeatures.length;
    const item = journalFeatures[journalIndex];
    const next = journalFeatures[(journalIndex + 1) % journalFeatures.length];
    const image = document.getElementById('journal-image');
    image.src = item.image;
    image.alt = item.alt;
    document.getElementById('journal-feature-title').textContent = item.title;
    document.getElementById('journal-feature-link').href = item.link;
    document.getElementById('journal-feature-action').textContent = item.action;
    document.getElementById('journal-next-preview').src = next.image;
    document.getElementById('journal-next-preview').alt = `Следом: ${next.title}`;
    document.getElementById('journal-count').textContent = `${journalIndex + 1} / ${journalFeatures.length}`;
  }
  const link = event.target.closest('a[href^="#"]');
  if (link) {
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
    }
  }
});

new MutationObserver(() => {
  if (!document.querySelector('#stage .concept-page')) return;
  journalIndex = 0;
  window.scrollTo({top: 0, behavior: 'instant'});
}).observe(document.getElementById('stage'), {childList: true});
