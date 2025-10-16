
// A simple service worker for PWA functionality and share target handling.
self.addEventListener('install', (event) => {
  // Skip waiting to ensure the new service worker activates immediately.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Take control of all clients as soon as the service worker is activated.
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Check if this is a share target POST request.
  if (event.request.method === 'POST' && url.pathname.endsWith('/?shared=true')) {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const files = formData.getAll('images'); // 'images' matches the name in manifest.json

        if (files.length > 0) {
          const client = await self.clients.get(event.resultingClientId || event.clientId);
          if (client) {
            client.postMessage({ type: 'shared-files', files: files });
          }
        }
        
        // Redirect to the main page after processing the share.
        return Response.redirect('/', 303);
      } catch (e) {
        console.error('Error handling shared files:', e);
        // If something goes wrong, just redirect to the main page.
        return Response.redirect('/', 303);
      }
    })());
  } else {
    // For all other requests, do nothing and let the browser handle it.
    // A more robust PWA would have caching strategies here.
    return;
  }
});
