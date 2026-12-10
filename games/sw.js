/* Offline support.
   The app shell (pages, scripts, styles, fonts, icons) is small and is cached in one step when the app installs.
   The 1,700 sound clips are NOT part of that step: one failed download used to stop the whole install, and every
   version bump downloaded all 37 MB again. Clips now live in their own long-lived cache. The page fills it in the
   background a few clips at a time (js/app.js, "offline sounds"), and it can pick up where it left off.
   Bump VERSION when you change shell files. Bump AUDIO only if you re-record clips under the same file names.
   Math Blast's arcade sounds (audio/arcade/*.mp3) are not in SHELL: like the clips, each is kept in the sound cache the first time it is played. */
const VERSION = 'pip-v55';
const AUDIO = 'pip-audio-v1';
const IMG = 'pip-img-v1';   // the Adventure Map's painted pictures: kept like the clips, fetched when first shown
const SHELL = ['./', 'index.html', 'fonts/KidReader-Bold.woff2', 'fonts/KidReader-Regular.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg', 'js/app.js', 'js/art-more.js', 'js/art-spec.js', 'js/art.js', 'js/audio.js', 'js/audiopack-games.js', 'js/audiopack.js', 'audio/lead_silence.mp3', 'js/data.js', 'js/games/cd.js', 'js/games/nn.js', 'js/aq.js', 'js/map/pics.js', 'js/map/math.js', 'js/map/ls.js', 'js/map/mt.js', 'js/map/mt2.js', 'js/map/feel.js', 'js/map/words.js', 'js/map/world.js', 'js/map/art.js', 'js/map/safe.js', 'js/map/guide.js', 'js/trail.js', 'js/games/mt.js', 'js/games/nlr.js', 'js/games/rt.js', 'js/games/snk.js', 'js/games/spy.js', 'js/games/ss.js', 'js/games/sw.js', 'js/games/wb.js', 'js/kit.js', 'js/report.js', 'js/stickers.js', 'js/store.js', 'manifest.json', 'styles-games.css', 'styles.css', 'css/rt.css', 'css/wb.css', 'css/sw.css', 'css/ss.css', 'css/snk.css', 'css/nlr.css', 'css/mt.css', 'css/cd.css', 'css/spy.css', 'css/nn.css', 'css/trail.css', 'css/aq.css', 'css/math.css', 'css/hands.css', 'js/arcade.js', 'css/arcade.css', 'css/th.css', 'js/games/mb.js', 'css/mb.css', 'js/tickets.js', 'css/tix.css', 'js/games/nr.js', 'css/nr.css', 'js/games/bs.js', 'css/bs.css', 'js/games/cr.js', 'css/cr.css', 'js/games/ck.js', 'css/ck.css', 'js/games/pr.js', 'css/pr.css', 'js/games/ww.js', 'css/ww.css', 'js/games/sp.js', 'css/sp.css', 'js/games/wr.js', 'css/wr.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys(), old = keys.filter(k => k !== VERSION && k !== AUDIO && k !== IMG);
    /* Clips an earlier version already downloaded are moved across, not fetched again. */
    const audio = await caches.open(AUDIO);
    for (const k of old) {
      if (!/^pip-v/.test(k)) continue;
      try { const c = await caches.open(k); for (const req of await c.keys()) { if (!/\/audio\//.test(req.url) || await audio.match(req)) continue; const r = await c.match(req); if (r && r.status === 200) await audio.put(req, r); } } catch (err) {}
    }
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // never touch other sites
  const clip = /\/audio\/(?:arcade\/)?[^/]+\.mp3$/.test(url.pathname), paint = /\/img\/map\/[^/]+\.webp$/.test(url.pathname);
  if (clip || paint) {
    /* Clips and pictures never change under the same name: serve the saved copy and do not ask the network again. */
    e.respondWith(caches.open(clip ? AUDIO : IMG).then(async cache => {
      const hit = await cache.match(url.pathname, { ignoreSearch: true }); if (hit) return hit;
      try { const r = await fetch(req); if (r && r.status === 200 && !req.headers.has('range')) cache.put(url.pathname, r.clone()).catch(() => {}); return r; } catch (err) { return Response.error(); }
    }));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.status === 200) cache.put(req, r.clone()).catch(() => {}); return r; }).catch(() => null);
    return hit || (await net) || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
  }));
});
