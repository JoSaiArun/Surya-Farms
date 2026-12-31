/* Offline support: the app opens instantly and works without internet.
   When you upload new files to GitHub, change VERSION below (the update zip already does this),
   and the app shows a "new version" button. The Telugu voice files are cached separately by tts/tts.js. */
const VERSION = 'sf-app-2026-12-31c';
const CINE = 'sf-cine-1'; // 3D backgrounds, clips and the 3D engine: kept after first use, also across app updates
const CORE = ["./", "index.html", "fonts.css", "qrcode.js", "logo.js", "music.js", "sound.js", "eleven.js", "insta.js", "logo-seal.webp", "studio.js", "orders.js", "shop.js", "home.js", "telugu.js", "voice.js", "nature.js", "clips.js", "gen.js", "cinelib.js", "posterpro.js", "filmfx.js", "scripts.js", "scripts2.js", "design.js", "design-tpl.js", "design-ui.js", "aivideo.js", "photo.js", "cineui.js", "ai/ai.js", "manifest.json", "icon-192.png", "icon-512.png", "tts/tts.js", "tts/ort.wasm.min.js", "tts/ort-wasm-simd-threaded.mjs", "tts/piper_phonemize.js", "tts/te_IN-google-medium.onnx.json", "fonts/noto-sans-telugu-latin-400-normal.woff2", "fonts/noto-sans-telugu-latin-700-normal.woff2", "fonts/noto-sans-telugu-latin-900-normal.woff2", "fonts/noto-sans-telugu-latin-ext-400-normal.woff2", "fonts/noto-sans-telugu-latin-ext-700-normal.woff2", "fonts/noto-sans-telugu-latin-ext-900-normal.woff2", "fonts/noto-sans-telugu-telugu-400-normal.woff2", "fonts/noto-sans-telugu-telugu-700-normal.woff2", "fonts/noto-sans-telugu-telugu-900-normal.woff2", "fonts/ramabhadra-latin-400-normal.woff2", "fonts/ramabhadra-telugu-400-normal.woff2"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('sf-app-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/tts\/(voice-te\.onnx|ort-wasm-simd-threaded\.wasm|piper_phonemize\.(wasm|data))|\/ai\/.*\.onnx\.wasm/.test(u.pathname)) return; // big voice / AI files: tts.js and ai.js keep them
  if (/\/cine\//.test(u.pathname)) { // big pictures and clips: fetched when first used, then always from the phone
    if (r.headers.get('range')) return;
    e.respondWith((async () => { const eng = /\.js$/.test(u.pathname), c = await caches.open(eng ? VERSION : CINE), hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit; const res = await fetch(r); if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {}); return res; })());
    return;
  }
  if (/shop\.html$/.test(u.pathname)) return; // customers' shop page: always fresh
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' ? await c.match('index.html') : null);
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok && /\/fonts\/.*\.woff2$/.test(u.pathname)) c.put(r, res.clone()); // extra fonts: keep after first use
    return res;
  })());
});
