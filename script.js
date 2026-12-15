// Навигация внутри макета: после перехода фокус оказывается у нужного раздела.
// Внешние ссылки остаются обычными ссылками; товары и отправка заявок не имитируются.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});

const heroImage = document.getElementById('hero-image');
const materialOptions = document.querySelectorAll('.material-option');
const materialGroup = document.querySelector('.material-options');
const materialStatus = document.getElementById('picker-status');
let lastMaterialRequest = 0;

materialOptions.forEach((button) => {
  button.addEventListener('click', async () => {
    const request = ++lastMaterialRequest;
    if (button.getAttribute('aria-pressed') === 'true') {
      materialGroup.removeAttribute('aria-busy');
      materialStatus.classList.remove('has-error');
      materialStatus.textContent = '';
      return;
    }
    materialGroup.setAttribute('aria-busy', 'true');
    materialStatus.classList.remove('has-error');
    materialStatus.textContent = '';

    try {
      const nextImage = new Image();
      nextImage.src = button.dataset.image;
      await nextImage.decode();
      if (request !== lastMaterialRequest) return;

      heroImage.src = button.dataset.image;
      heroImage.alt = button.dataset.alt;
      heroImage.classList.remove('material-changed');
      // Начать короткое проявление уже загруженного кадра.
      void heroImage.offsetWidth;
      heroImage.classList.add('material-changed');
      materialOptions.forEach((option) => {
        option.setAttribute('aria-pressed', String(option === button));
      });
      document.getElementById('hero-material-name').textContent = `${button.dataset.name} декоры`;
      document.getElementById('hero-material-link').href = button.dataset.link;
      materialStatus.textContent = `Показаны ${button.dataset.name.toLowerCase()} декоры.`;
    } catch {
      if (request !== lastMaterialRequest) return;
      materialStatus.classList.add('has-error');
      materialStatus.textContent = 'Не удалось открыть фактуру. Нажмите на образец ещё раз.';
    } finally {
      if (request === lastMaterialRequest) materialGroup.removeAttribute('aria-busy');
    }
  });
});

// В галерею добавляются только реальные фотографии готовых изделий.
// Пустой блок остаётся явно обозначенным до получения фотографий владельца.
const galleryGrid = document.getElementById('gallery-grid');
const galleryEmpty = document.getElementById('gallery-empty');
const galleryDialog = document.getElementById('gallery-dialog');
const galleryPhoto = document.getElementById('gallery-photo');
const galleryPhotoError = document.getElementById('gallery-photo-error');
const galleryPrevious = document.querySelector('.gallery-prev');
const galleryNext = document.querySelector('.gallery-next');
let galleryIndex = 0;
let galleryTrigger = null;

function galleryItems() {
  return Array.from(galleryGrid.querySelectorAll('.gallery-item'));
}

function syncGalleryState() {
  const hasPhotos = galleryItems().length > 0;
  galleryGrid.hidden = !hasPhotos;
  galleryEmpty.hidden = hasPhotos;
}

function showGalleryPhoto(index) {
  const items = galleryItems();
  if (!items.length) return;
  galleryIndex = (index + items.length) % items.length;
  const item = items[galleryIndex];
  const thumbnail = item.querySelector('img');
  galleryPhotoError.hidden = true;
  galleryPhoto.hidden = false;
  galleryPhoto.alt = thumbnail.alt;
  galleryPhoto.src = item.dataset.full || thumbnail.src;
  document.getElementById('gallery-dialog-title').textContent = item.dataset.title || thumbnail.alt;
  document.getElementById('gallery-counter').textContent = `${galleryIndex + 1} / ${items.length}`;
  galleryPrevious.disabled = items.length < 2;
  galleryNext.disabled = items.length < 2;
}

galleryPhoto.addEventListener('error', () => {
  galleryPhoto.hidden = true;
  galleryPhotoError.hidden = false;
});
galleryPhoto.addEventListener('load', () => {
  galleryPhoto.hidden = false;
  galleryPhotoError.hidden = true;
});
galleryGrid.addEventListener('click', (event) => {
  const item = event.target.closest('.gallery-item');
  if (!item || !galleryGrid.contains(item)) return;
  galleryTrigger = item;
  showGalleryPhoto(galleryItems().indexOf(item));
  galleryDialog.showModal();
  document.body.classList.add('gallery-is-open');
});
galleryPrevious.addEventListener('click', () => showGalleryPhoto(galleryIndex - 1));
galleryNext.addEventListener('click', () => showGalleryPhoto(galleryIndex + 1));
document.querySelector('.gallery-close').addEventListener('click', () => galleryDialog.close());
galleryDialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showGalleryPhoto(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
galleryDialog.addEventListener('close', () => {
  document.body.classList.remove('gallery-is-open');
  galleryTrigger?.focus({ preventScroll: true });
});
syncGalleryState();
