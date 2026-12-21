// Retire uniquement les caches du précédent décor de ce domaine.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => /^rf-decor-v\d+$/.test(k)).map(k => caches.delete(k)));
    await self.registration.unregister();
  })());
});
