const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

app.disable('x-powered-by');
app.use(express.static(publicDir, {
  extensions: ['html'],
  setHeaders(res, filePath) {
    if (filePath.endsWith('sw.js')) {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Service-Worker-Allowed', '/');
    }
    if (filePath.endsWith('manifest.webmanifest')) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    }
  }
}));

app.get('/api/news', (_req, res) => {
  res.json({
    serverTime: new Date().toISOString(),
    items: [
      { id: 1, title: 'Что нового в браузерных API', category: 'Web', summary: 'Краткий обзор возможностей современных браузеров и веб-платформы.' },
      { id: 2, title: 'Практика работы с Service Worker', category: 'PWA', summary: 'Как перехватывать запросы и обеспечивать работу приложения без сети.' },
      { id: 3, title: 'Доступность интерфейсов', category: 'Frontend', summary: 'Основные принципы доступного HTML и понятной навигации.' },
      { id: 4, title: 'Оптимизация загрузки страниц', category: 'Performance', summary: 'Приёмы сокращения времени загрузки и объёма передаваемых данных.' },
      { id: 5, title: 'Современный JavaScript', category: 'JavaScript', summary: 'Полезные возможности языка для повседневной разработки.' },
      { id: 6, title: 'Безопасность веб-приложений', category: 'Security', summary: 'Несколько базовых практик безопасной разработки клиентских приложений.' },
      { id: 7, title: 'Дизайн для мобильных устройств', category: 'Design', summary: 'Адаптивная сетка, удобные касания и читаемая типографика.' }
    ]
  });
});

app.get('/api/tips', (_req, res) => {
  setTimeout(() => {
    res.json({
      updatedAt: new Date().toISOString(),
      items: [
        { id: 1, title: 'Проверяйте response.ok', text: 'Не сохраняйте в Cache Storage ответы с ошибками HTTP.' },
        { id: 2, title: 'Клонируйте Response', text: 'Перед cache.put используйте response.clone(), чтобы не исчерпать поток тела.' },
        { id: 3, title: 'Версионируйте кэш', text: 'Меняйте версию кэша при обновлении App Shell.' },
        { id: 4, title: 'Тестируйте Offline', text: 'Проверяйте приложение через переключатель Offline в DevTools.' },
        { id: 5, title: 'Ограничивайте scope', text: 'Размещайте sw.js в корне public, чтобы контролировать всё приложение.' }
      ]
    });
  }, 700);
});

// SPA/PWA fallback: неизвестные HTML-маршруты отдают index онлайн.
// В офлайне Service Worker покажет offline.html.
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found' });
  res.sendFile(path.join(publicDir, 'index.html'), (err) => {
    if (err) next(err);
  });
});

app.listen(PORT, () => {
  console.log(`DevPulse PWA запущено: http://localhost:${PORT}`);
});