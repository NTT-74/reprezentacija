// Reprezentacija - service worker (offline app shell)
const CACHE = 'repr-v2';
const ASSETS = [
  './', 'index.html', 'manifest.json',
  'jsQR.js', 'jspdf.umd.min.js', 'font.js',
  'icon-192.png', 'icon-512.png'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  const url=new URL(e.request.url);
  // /parse uvek ide na mrežu (uživo sa SUF-a)
  if(url.pathname.endsWith('/parse')) return;
  e.respondWith(
    caches.match(e.request).then(r=>r || fetch(e.request).then(resp=>{
      // keširaj statiku istog origina
      if(e.request.method==='GET' && url.origin===location.origin){
        const cp=resp.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp));
      }
      return resp;
    }).catch(()=>r))
  );
});
