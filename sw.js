const CACHE = 'iruka-blast-v9';
const FILES = ['./', 'index.html', 'style.css', 'engine.js', 'levels.js', 'art.js', 'music.js', 'game.js', 'manifest.webmanifest', 'img/mascot.webp', 'img/st/anzendaiichi.webp', 'img/st/arigato.webp', 'img/st/chui.webp', 'img/st/hokoku.webp', 'img/st/kakunin.webp', 'img/st/kanryo.webp', 'img/st/kyukei.webp', 'img/st/modorimashita.webp', 'img/st/ohayo.webp', 'img/st/osakini.webp', 'img/st/otsukare.webp', 'img/st/ryokai.webp', 'img/st/shinkochu.webp', 'img/st/shochi.webp', 'img/st/shuppatsu.webp', 'img/st/taio.webp', 'img/st/tochaku.webp', 'img/st/yoroshiku.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
const AUDIO = ['audio/harbor-lights-swing.mp3', 'audio/saturday-night-sway.mp3', 'audio/clarinet-under-the-streetlight.mp3', 'audio/trombone-after-hours.mp3', 'audio/last-call-blues.mp3', 'audio/midnight-at-the-old-lounge.mp3', 'audio/snowy-station-ballad.mp3'];
// v1.1.7: title screen can copy the game URL and return to the profile homepage. Cache name bumped so installed copies drop v8.
// BGM songs (audio/*.mp3) — cached separately so one slow file can't break the install; served cache-first
// with byte-range support (media elements ask for ranges; Safari needs a 206 reply, also offline).
function cacheAudio(c) { return Promise.all(AUDIO.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))); }
async function audioResponse(req) {
  const c = await caches.open(CACHE); const url = new URL(req.url); url.search = '';
  let res = await c.match(url.href);
  if (!res) {
    let full;
    try { full = await fetch(url.href, { cache: 'no-cache' }); } catch (x) { return Response.error(); }
    if (!full.ok || full.status !== 200) return full;
    c.put(url.href, full.clone()).catch(() => {}); res = full;
  }
  const range = req.headers.get('range'); if (!range) return res;
  const buf = await res.arrayBuffer(), len = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range);
  let a = 0, b = len - 1;
  if (m && m[1] !== '') { a = +m[1]; if (m[2] !== '') b = Math.min(+m[2], len - 1); } else if (m && m[2] !== '') a = Math.max(0, len - +m[2]);
  if (a >= len) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${len}` } });
  return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${len}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))).then(() => cacheAudio(c))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// network-first (so a new version shows up on the next launch), cache fallback for offline play
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Profile homepage is outside this game. Do not answer that navigation with the game page.
  if (e.request.mode === 'navigate' && !new URL(e.request.url).pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (/\/audio\/[^/]+\.mp3$/.test(new URL(e.request.url).pathname)) { e.respondWith(audioResponse(e.request)); return; }
  const req = e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
