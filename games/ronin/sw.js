// Offline-first service worker.
// Bump CACHE_VERSION on every deploy so phones pick up the new build.
const CACHE_VERSION = 'ronin-v76';
// Only this game's own dev caches are cleaned up; other games and the release channel share the origin.
const CACHE_PREFIX = 'ronin-v';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './src/engine.js',
  './src/game.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
  './assets/katana.webp',
  './assets/ninja-kunai.webp',
  './assets/ninja-reel.webp',
  './assets/ninja-run-1.webp',
  './assets/ninja-run-2.webp',
  './assets/ninja-strike.webp',
  './assets/ninja-tell.webp',
  './assets/ronin-cut-across.webp',
  './assets/ronin-cut-down.webp',
  './assets/ronin-cut-up.webp',
  './assets/ronin-exposed.webp',
  './assets/ronin-fallen.webp',
  './assets/ronin-kneel.webp',
  './assets/ronin-ready.webp',
  './assets/ronin-sheathe.webp',
  './assets/ronin-eat.webp',
  './assets/ronin-windup.webp',
  './assets/shuriken.webp',
  './assets/moon.webp', // v0.11.2: the painted moon
  './assets/seal-void.webp', // v0.12.1: the seven painted seals
  './assets/seal-light.webp',
  './assets/seal-wind.webp',
  './assets/seal-earth.webp',
  './assets/seal-sword.webp',
  './assets/seal-blood.webp',
  './assets/seal-fire.webp',
  './assets/hermitage-back.webp', // v0.12: night 1's place, in three registered layers
  './assets/hermitage-home.webp',
  './assets/hermitage-ground.webp',
  './assets/paint-scroll-falls.webp',
  './assets/paint-scroll-mountain.webp',
  './assets/paint-scroll-circle.webp',
  './assets/paint-scroll-pine-heron.webp',
  './assets/paint-scroll-back.webp',
  './assets/paint-line.webp',
  './assets/oni-ninja-a.webp', // v0.46: each kind's two oni masks, the shogun's demon form
  './assets/oni-ninja-b.webp',
  './assets/oni-swordsman-a.webp',
  './assets/oni-swordsman-b.webp',
  './assets/oni-spearman-a.webp',
  './assets/oni-spearman-b.webp',
  './assets/oni-brute-a.webp',
  './assets/oni-brute-b.webp',
  './assets/oni-armoured-a.webp',
  './assets/oni-armoured-b.webp',
  './assets/oni-heavy-a.webp',
  './assets/oni-heavy-b.webp',
  './assets/lord-oni-seated.webp',
  './assets/lord-oni-raise.webp',
  './assets/lord-oni-point.webp',
  './assets/forest-back.webp', // v0.14: night 2's forest and night 3's pass, three layers each
  './assets/forest-mid.webp',
  './assets/forest-ground.webp',
  './assets/pass-back.webp',
  './assets/pass-mid.webp',
  './assets/pass-ground.webp',
  './assets/road-back.webp', // v0.17: night 4's road down, three layers
  './assets/road-mid.webp',
  './assets/road-ground.webp',
  './assets/gate-back.webp', // v0.31: night 5's city gate, three layers, and the painting of his walk out through it
  './assets/gate-mid.webp',
  './assets/gate-ground.webp',
  './assets/past-gate.webp',
  './assets/palace-back.webp', // v0.36: night 6's palace hall, three layers, the lord on his dais, and the painting of the hall he walked out of
  './assets/palace-mid.webp',
  './assets/palace-ground.webp',
  './assets/lord-seated.webp',
  './assets/lord-point.webp',
  './assets/lord-raise.webp',
  './assets/past-hall.webp',
  './assets/hermitage-top.webp', // v0.33: each place carried up for the dawn (Art Pack 54)
  './assets/forest-top-back.webp',
  './assets/forest-top-mid.webp',
  './assets/pass-top.webp',
  './assets/road-top.webp',
  './assets/gate-top.webp',
  './assets/palace-top.webp',
  './assets/theatre-back.webp', // v0.42: night 7's theatre, three layers, its top piece, the paper screen, and the painting of the theatre he walked past
  './assets/theatre-mid.webp',
  './assets/theatre-ground.webp',
  './assets/theatre-top.webp',
  './assets/theatre-screen.webp',
  './assets/past-theatre.webp',
  './assets/brush.webp', // v0.12: his brush on night 1, and its tassel
  './assets/brush-tassel.webp',
  './assets/katana-wrapped.webp', // v0.12 B: night 1's dawn: the sword taken from the rock, and the past in panels
  './assets/katana-sheathed.webp',
  './assets/ronin-regard.webp',
  './assets/past-master.webp',
  './assets/past-war.webp',
  './assets/past-assault.webp',
  './assets/flashback-1.webp',
  './assets/past-notices.webp',
  './assets/past-death.webp',
  './assets/past-fallen.webp',
  './assets/past-insignia.webp',
  './assets/past-wilderness.webp',
  './assets/past-road-1.webp',
  './assets/past-road-2.webp',
  './assets/past-road-3.webp',
  './assets/past-road-4.webp',
  './assets/face-young.webp',
  './assets/face-old.webp',
  // v0.15: his students; v0.45: the first student's confession
  './assets/past-students.webp',
  './assets/past-disarm.webp',
  './assets/past-punished.webp',
  './assets/past-vow.webp',
  // v0.45: what he feels at each dawn, by road; the student cut down; the three endings
  './assets/forest-earth-1.webp',
  './assets/forest-earth-2.webp',
  './assets/forest-earth-3.webp',
  './assets/forest-mercy-1.webp',
  './assets/forest-mercy-2.webp',
  './assets/forest-mercy-3.webp',
  './assets/forest-venge-1.webp',
  './assets/forest-venge-2.webp',
  './assets/forest-venge-3.webp',
  './assets/pass-earth-1.webp',
  './assets/pass-earth-2.webp',
  './assets/pass-earth-3.webp',
  './assets/pass-mercy-1.webp',
  './assets/pass-mercy-2.webp',
  './assets/pass-mercy-3.webp',
  './assets/pass-venge-1.webp',
  './assets/pass-venge-2.webp',
  './assets/pass-venge-3.webp',
  './assets/village-earth-1.webp',
  './assets/village-earth-2.webp',
  './assets/village-earth-3.webp',
  './assets/village-mercy-1.webp',
  './assets/village-mercy-2.webp',
  './assets/village-mercy-3.webp',
  './assets/village-venge-1.webp',
  './assets/village-venge-2.webp',
  './assets/village-venge-3b.webp',
  './assets/gate-earth-1.webp',
  './assets/gate-earth-2.webp',
  './assets/gate-earth-3.webp',
  './assets/gate-mercy-1.webp',
  './assets/gate-mercy-2.webp',
  './assets/gate-mercy-3.webp',
  './assets/gate-venge-1.webp',
  './assets/gate-venge-2.webp',
  './assets/gate-venge-3.webp',
  './assets/theatre-earth-1.webp',
  './assets/theatre-earth-2.webp',
  './assets/theatre-earth-3.webp',
  './assets/theatre-mercy-1.webp',
  './assets/theatre-mercy-2.webp',
  './assets/theatre-mercy-3.webp',
  './assets/theatre-venge-1.webp',
  './assets/theatre-venge-2.webp',
  './assets/theatre-venge-3.webp',
  './assets/duel-fallen.webp',
  './assets/end-mercy-1.webp',
  './assets/end-mercy-2.webp',
  './assets/end-mercy-3.webp',
  './assets/end-mercy-4.webp',
  './assets/end-mercy-5.webp',
  './assets/end-venge-1.webp',
  './assets/end-venge-3.webp',
  './assets/end-venge-4.webp',
  './assets/end-venge-5.webp',
  './assets/end-earth-1.webp',
  // v0.13: the road, the journey screen
  './assets/road-scroll.webp',
  './assets/memory-scroll.webp',
  './assets/memory-scroll-tied.webp',
  // v0.26: the secrets' wreath and flower
  './assets/secret-flower.webp',
  './assets/secret-wreath.webp',
  // v0.8: the other five, painted
  './assets/swordsman-guard.webp',
  './assets/swordsman-walk.webp',
  './assets/swordsman-tell.webp',
  './assets/swordsman-strike.webp',
  './assets/swordsman-reel.webp',
  './assets/spearman-guard.webp',
  './assets/spearman-walk.webp',
  './assets/spearman-tell.webp',
  './assets/spearman-strike.webp',
  './assets/spearman-reel.webp',
  './assets/brute-guard.webp',
  './assets/brute-walk.webp',
  './assets/brute-tell.webp',
  './assets/brute-strike.webp',
  './assets/brute-reel.webp',
  './assets/armoured-guard.webp',
  './assets/armoured-walk.webp',
  './assets/armoured-tell.webp',
  './assets/armoured-strike.webp',
  './assets/armoured-reel.webp',
  './assets/heavy-guard.webp',
  './assets/heavy-walk.webp',
  './assets/heavy-tell.webp',
  './assets/heavy-strike.webp',
  './assets/heavy-reel.webp',
  // v0.39: the men's second and third walking paintings; the student's rush, lunge and slide, and his three plates
  './assets/swordsman-walk2.webp',
  './assets/swordsman-walk3.webp',
  './assets/spearman-walk2.webp',
  './assets/spearman-walk3.webp',
  './assets/brute-walk2.webp',
  './assets/brute-walk3.webp',
  './assets/armoured-walk2.webp',
  './assets/armoured-walk3.webp',
  './assets/heavy-walk2.webp',
  './assets/heavy-walk3.webp',
  './assets/spearman-rush.webp',
  './assets/spearman-lunge.webp',
  './assets/spearman-slide.webp',
  './assets/plate-shoulder.webp',
  './assets/plate-chest.webp',
  './assets/plate-thigh.webp',
  './assets/swordsman-katana.webp',
  './assets/spearman-halberd.webp',
  './assets/brute-club.webp',
  './assets/armoured-katana.webp',
  './assets/heavy-nodachi.webp',
  './assets/forge.webp', // v0.29: the smith's forge and his swords
  './assets/sword-r1.webp',
  './assets/sword-r1-sheathed.webp',
  './assets/sword-r2.webp',
  './assets/sword-r3.webp',
  './assets/sword-r4.webp',
  './assets/sword-w0.webp',
  './assets/sword-w1.webp',
  './assets/sword-w1-sheathed.webp',
  './assets/sword-w2.webp',
  './assets/sword-w3.webp',
  './assets/sword-w4.webp',
  './assets/sword-w5.webp',
  './assets/sword-w6.webp',
  './assets/sword-e5.webp',
  './assets/sword-e2.webp',
  './assets/sword-e6.webp',
  './assets/sword-e6-sheathed.webp',
  './assets/sword-e7.webp',
  './assets/sword-e4.webp',
  './assets/sword-e8.webp',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores the old files.
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (ADR-0018): online players always get the newest build; the cache answers when the network fails or is
// slower than NET_TIMEOUT, and every good response refreshes it. Never throws.
const NET_TIMEOUT = 3000;
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.includes('/docs/art/candidates/')) return; // dev-channel art candidates are never cached (ADR-0020)
  const fromCache = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
  const fromNet = fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy)); }
    return res;
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, NET_TIMEOUT));
  event.respondWith(
    Promise.race([fromNet.catch(() => null), timeout])
      .then((res) => (res && res.ok ? res : fromCache().then((hit) => hit || fromNet)))
      .catch(() => fromCache().then((hit) => hit || Response.error()))
  );
});
