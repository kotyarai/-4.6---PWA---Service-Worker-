const $ = (selector) => document.querySelector(selector);
let deferredPrompt = null;

const formatTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleTimeString('ru-RU');
};

function renderNews(payload) {
  const items = payload?.items || [];
  $('#news-list').innerHTML = items.length ? items.map(item => `
    <article class="news-card">
      <span class="card-category">${escapeHtml(item.category)}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.summary)}</p>
    </article>`).join('') : '<p class="loading">Новости пока недоступны.</p>';
  $('#news-time').textContent = `Время ответа: ${formatTime(payload?.serverTime)}`;
}

function renderTips(payload) {
  const items = payload?.items || [];
  $('#tips-list').innerHTML = items.length ? items.map((item, index) => `
    <article class="tip-card">
      <span class="tip-number">${String(index + 1).padStart(2, '0')}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.text)}</p>
    </article>`).join('') : '<p class="loading">Советы пока недоступны.</p>';
  $('#tips-time').textContent = `Обновлено: ${formatTime(payload?.updatedAt)}`;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

async function loadNews() {
  try {
    const response = await fetch('/api/news');
    const data = await response.json();
    if (!response.ok && !data.offline) throw new Error('Новости временно недоступны');
    renderNews(data);
  } catch (error) {
    $('#news-list').innerHTML = '<p class="loading">Не удалось загрузить новости.</p>';
  }
}

async function loadTips() {
  try {
    const response = await fetch('/api/tips');
    const data = await response.json();
    renderTips(data);
  } catch (error) {
    $('#tips-list').innerHTML = '<p class="loading">Не удалось загрузить советы.</p>';
  }
}

function updateNetworkStatus() {
  const online = navigator.onLine;
  const status = $('#network-status');
  status.classList.toggle('status-offline', !online);
  status.classList.toggle('status-online', online);
  status.innerHTML = `<span class="dot"></span>${online ? 'Вы онлайн' : 'Вы офлайн'}`;
  $('#mode-label').textContent = online ? 'Онлайн' : 'Офлайн';
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    $('#sw-status').textContent = 'Service Worker: не поддерживается';
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    $('#sw-status').textContent = 'Service Worker: зарегистрирован ✓';
    console.log('SW зарегистрирован, scope:', registration.scope);
    if (registration.waiting) console.log('Доступна ожидающая версия Service Worker');
  } catch (error) {
    $('#sw-status').textContent = 'Service Worker: ошибка регистрации';
    console.error('Ошибка регистрации SW:', error);
  }
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  $('#install-button').hidden = false;
});

$('#install-button').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('#install-button').hidden = true;
});

window.addEventListener('appinstalled', () => {
  $('#install-button').hidden = true;
  deferredPrompt = null;
  console.log('DevPulse установлено');
});

$('#refresh-button').addEventListener('click', async () => {
  const button = $('#refresh-button');
  button.disabled = true;
  button.textContent = 'Обновление…';
  await Promise.all([loadNews(), loadTips()]);
  button.disabled = false;
  button.textContent = '↻ Обновить данные';
});

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);

updateNetworkStatus();
loadNews();
loadTips();
registerServiceWorker();