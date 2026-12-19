'use strict';

const siteFrame = document.getElementById('siteFrame');
const viewButtons = Array.from(document.querySelectorAll('[data-view]'));
const menuToggle = document.getElementById('menuToggle');
const siteHeader = document.querySelector('.site-header');
const primaryNav = document.getElementById('primaryNav');
const searchForm = document.getElementById('searchForm');
const destinationInput = document.getElementById('destinationInput');
const searchMessage = document.getElementById('searchMessage');
const destinations = Array.from(document.querySelectorAll('.destination-card'));
const emptyState = document.getElementById('emptyState');
const showAllButton = document.getElementById('showAll');
const serviceTabs = Array.from(document.querySelectorAll('[data-service]'));
let manualPreviewSelected = false;

// Images are loaded only from the local images/ folder. Missing files get a clear placeholder.
document.querySelectorAll('.local-photo').forEach((img) => {
  const frame = img.closest('.image-frame');
  if (!frame) return;

  const markLoaded = () => frame.classList.add('has-image');
  const markMissing = () => {
    img.hidden = true;
    frame.classList.remove('has-image');
    frame.classList.add('is-placeholder');
  };

  img.addEventListener('load', markLoaded, { once: true });
  img.addEventListener('error', markMissing, { once: true });

  if (img.complete) {
    if (img.naturalWidth > 0) markLoaded();
    else markMissing();
  }
});

// Manual Desktop / Mobile preview. On first load, Desktop is selected; the media query still adapts to the real viewport until a mode is chosen.
function setView(mode) {
  manualPreviewSelected = true;
  siteFrame.classList.remove('preview-mobile', 'preview-desktop');
  if (mode === 'mobile') siteFrame.classList.add('preview-mobile');
  if (mode === 'desktop') siteFrame.classList.add('preview-desktop');

  viewButtons.forEach((button) => {
    const selected = button.dataset.view === mode;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

viewButtons.forEach((button) => {
  button.addEventListener('click', () => setView(button.dataset.view));
});

// Before the user manually chooses a preview, keep the selected switch in sync
// with the 768 px responsive breakpoint. The actual layout is handled by CSS media queries.
function syncViewSwitchWithViewport() {
  if (manualPreviewSelected) return;
  const mode = window.matchMedia('(max-width: 768px)').matches ? 'mobile' : 'desktop';
  viewButtons.forEach((button) => {
    const selected = button.dataset.view === mode;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

window.addEventListener('resize', syncViewSwitchWithViewport);
syncViewSwitchWithViewport();

// Mobile navigation opens without removing or reordering page content.
menuToggle.addEventListener('click', () => {
  const isOpen = siteHeader.classList.toggle('nav-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
});

primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    siteHeader.classList.remove('nav-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
  });
});

// The tabs change the type of request while preserving all form fields.
serviceTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    serviceTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    searchMessage.textContent = `Выбран раздел «${tab.dataset.service}». Заполните поля и нажмите «Найти».`;
  });
});

function filterDestinations(query) {
  const normalized = query.trim().toLocaleLowerCase('ru');
  let visibleCount = 0;

  destinations.forEach((card) => {
    const searchableText = `${card.dataset.search} ${card.textContent}`.toLocaleLowerCase('ru');
    const matches = !normalized || searchableText.includes(normalized);
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  });

  emptyState.hidden = visibleCount !== 0;
  return visibleCount;
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = destinationInput.value;
  const count = filterDestinations(query);

  if (!query.trim()) {
    searchMessage.textContent = `Показаны все популярные направления. Путешественников: ${searchForm.elements.travelers.value}.`;
  } else if (count) {
    searchMessage.textContent = `Подходящие направления: ${count}. Уточните даты и количество путешественников для планирования поездки.`;
    document.getElementById('destinations').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    searchMessage.textContent = 'Пока не нашли точное совпадение. Войдите в аккаунт — там вас ждёт ещё больше направлений и идей для поездок.';
    document.getElementById('destinations').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

showAllButton.addEventListener('click', () => {
  destinationInput.value = '';
  const count = filterDestinations('');
  searchMessage.textContent = `Снова показываем все направления: ${count}.`;
});

// Destination buttons on cards, package offers and the map prefill the search field.
document.querySelectorAll('[data-choose-destination]').forEach((button) => {
  button.addEventListener('click', () => {
    const destination = button.dataset.chooseDestination;
    destinationInput.value = destination;
    filterDestinations(destination);
    searchMessage.textContent = `Выбрано направление «${destination}». При желании укажите дату и количество путешественников.`;
    document.getElementById('search').scrollIntoView({ behavior: 'smooth', block: 'center' });
    destinationInput.focus({ preventScroll: true });
  });
});

// The form controls and selected service tab remain in the DOM when switching views,
// so their current values are preserved automatically.
