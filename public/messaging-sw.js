self.addEventListener('push', event => {
  let data;
  try { data = event.data.json(); } catch { return; }
  event.waitUntil(self.registration.showNotification(data.title || 'Ministério Deus é VIDA', {
    body: data.body, tag: data.tag, icon: '/icon-192.png', data: { url: data.url },
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const value = event.notification.data?.url;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['www.youtube.com', 'ministeriodeusevida.com'].includes(url.hostname)) return;
    event.waitUntil(self.clients.openWindow(url.href));
  } catch { /* Ignore invalid destinations. */ }
});