/* On-phone AI for photos. Nothing is uploaded: the models run inside the phone's browser.
   - Background removal: U²-Net (small "u2netp" model, Apache-2.0, Xuebin Qin et al.; ONNX file from the rembg project, MIT).
   - Object removal (inpainting): MI-GAN 512 (Picsart AI Research, MIT licence), converted to ONNX.
   Both run with ONNX Runtime Web (MIT) from the tts folder. Model files end in .wasm so every host serves them as plain binary.
   This file runs twice: in the page (window.FarmAI) and inside a background worker that does the heavy work. */
(() => {
  const IN_WORKER = typeof importScripts === 'function' && typeof document === 'undefined';
  const MODELS = { cut: { file: 'u2netp.onnx.wasm', size: 4574861 }, erase: { file: 'migan512.onnx.wasm', size: 13399168 } };
  const ORTW = { file: 'ort-wasm-simd-threaded.wasm', size: 11246032 };
  const VOICE_CACHE = 'sf-telugu-voice-v1', AI_CACHE = 'sf-ai-v1';

  /* ---------- engine (worker, or page as a fallback) ---------- */
  const Engine = (() => {
    let base = '', tts = '', ortP = null; const sess = {}, loading = {};
    async function cached(url, cacheName, onBytes) {
      let cache = null;
      try { cache = await caches.open(cacheName); const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); onBytes && onBytes(b.byteLength); return b; } } catch (e) { cache = null; }
      const r = await fetch(url); if (!r.ok) throw new Error('download failed: ' + url + ' (' + r.status + ')');
      const rd = r.body.getReader(), parts = []; let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes && onBytes(got); }
      const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
      if (cache) { try { await cache.put(url, new Response(out.slice(0))); } catch (e) {} }
      return out.buffer;
    }
    const script = src => IN_WORKER ? Promise.resolve().then(() => importScripts(src))
      : new Promise((ok, no) => { if (self.ort) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('could not load ' + src)); document.head.append(s); });
    function setBase(b) { base = b; tts = new URL('../tts/', b).href; }
    async function load(kind, onP) {
      if (sess[kind]) return sess[kind];
      if (loading[kind]) return loading[kind];
      loading[kind] = (async () => {
        const total = MODELS[kind].size + ORTW.size, got = { o: 0, m: 0 }, tick = k => n => { got[k] = n; onP && onP(Math.min(0.99, (got.o + got.m) / total)); };
        if (!ortP) ortP = (async () => {
          await script(tts + 'ort.wasm.min.js');
          const w = await cached(tts + ORTW.file, VOICE_CACHE, tick('o'));
          const ort = self.ort; ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = tts; ort.env.wasm.wasmBinary = new Uint8Array(w);
        })();
        await ortP; got.o = ORTW.size;
        const m = await cached(base + MODELS[kind].file, AI_CACHE, tick('m'));
        sess[kind] = await self.ort.InferenceSession.create(new Uint8Array(m), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
        onP && onP(1);
        return sess[kind];
      })();
      loading[kind].catch(() => { delete loading[kind]; ortP = null; });
      return loading[kind];
    }
    /* rgba: Uint8ClampedArray 320×320×4 → Uint8Array 320×320 (255 = keep) */
    async function cut(rgba, onP) {
      const s = await load('cut', onP), N = 320 * 320, x = new Float32Array(3 * N);
      let mx = 1; for (let i = 0; i < N; i++) { const a = rgba[i * 4], b = rgba[i * 4 + 1], c = rgba[i * 4 + 2]; if (a > mx) mx = a; if (b > mx) mx = b; if (c > mx) mx = c; }
      const M = [0.485, 0.456, 0.406], S = [0.229, 0.224, 0.225];
      for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) x[k * N + i] = (rgba[i * 4 + k] / mx - M[k]) / S[k];
      const out = await s.run({ [s.inputNames[0]]: new self.ort.Tensor('float32', x, [1, 3, 320, 320]) });
      const o = out[s.outputNames[0]].data; let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < N; i++) { if (o[i] < lo) lo = o[i]; if (o[i] > hi) hi = o[i]; }
      const m = new Uint8Array(N), k = 255 / (hi - lo || 1); for (let i = 0; i < N; i++) m[i] = (o[i] - lo) * k;
      return m;
    }
    /* rgba 512×512×4 + hole mask 512×512 (255 = remove) → rgba 512×512×4 */
    async function erase(rgba, hole, onP) {
      const s = await load('erase', onP), N = 512 * 512, x = new Float32Array(4 * N);
      for (let i = 0; i < N; i++) { const m = hole[i] > 127 ? 1 : 0; x[i] = 0.5 - m; for (let k = 0; k < 3; k++) x[(k + 1) * N + i] = (rgba[i * 4 + k] / 127.5 - 1) * (1 - m); }
      const out = await s.run({ [s.inputNames[0]]: new self.ort.Tensor('float32', x, [1, 4, 512, 512]) });
      const o = out[s.outputNames[0]].data, r = new Uint8ClampedArray(N * 4);
      for (let i = 0; i < N; i++) { r[i * 4] = o[i] * 127.5 + 127.5; r[i * 4 + 1] = o[N + i] * 127.5 + 127.5; r[i * 4 + 2] = o[2 * N + i] * 127.5 + 127.5; r[i * 4 + 3] = 255; }
      return r;
    }
    return { setBase, load, cut, erase };
  })();

  if (IN_WORKER) {
    Engine.setBase(new URL('./', self.location.href).href);
    self.onmessage = async e => {
      const m = e.data, prog = p => self.postMessage({ t: 'prog', id: m.id, p });
      try {
        if (m.t === 'load') { await Engine.load(m.kind, prog); self.postMessage({ id: m.id, ok: true }); }
        else if (m.t === 'cut') { const r = await Engine.cut(m.rgba, prog); self.postMessage({ id: m.id, ok: true, r }, [r.buffer]); }
        else if (m.t === 'erase') { const r = await Engine.erase(m.rgba, m.hole, prog); self.postMessage({ id: m.id, ok: true, r }, [r.buffer]); }
      } catch (err) { self.postMessage({ id: m.id, ok: false, err: String(err && err.message || err) }); }
    };
    return;
  }

  /* ---------- page side ---------- */
  const SRC = document.currentScript ? document.currentScript.src : 'ai/ai.js';
  const BASE = new URL('./', SRC).href;
  let worker = null, mode = '', seq = 0; const pend = new Map();
  function startWorker() {
    worker = new Worker(SRC);
    worker.onmessage = e => { const m = e.data, p = pend.get(m.id); if (!p) return; if (m.t === 'prog') { p.prog && p.prog(m.p); return; } pend.delete(m.id); m.ok ? p.ok(m) : p.no(new Error(m.err)); };
    worker.onerror = e => { e.preventDefault && e.preventDefault(); const err = new Error('ai worker failed'); pend.forEach(p => p.no(err)); pend.clear(); worker = null; mode = 'page'; };
  }
  function call(t, data, prog, transfer) {
    if (!mode) { try { if (!window.Worker) throw 0; startWorker(); mode = 'worker'; } catch (e) { mode = 'page'; } }
    if (mode === 'page') {
      Engine.setBase(BASE);
      const f = t === 'load' ? Engine.load(data.kind, prog).then(() => ({})) : t === 'cut' ? Engine.cut(data.rgba, prog).then(r => ({ r })) : Engine.erase(data.rgba, data.hole, prog).then(r => ({ r }));
      return f;
    }
    return new Promise((ok, no) => { const id = ++seq; pend.set(id, { ok, no, prog }); worker.postMessage(Object.assign({ t, id }, data), transfer || []); })
      .catch(e => { if (/worker failed/.test(String(e.message))) { mode = 'page'; return call(t, data, prog); } throw e; });
  }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* Returns a canvas the size of the photo whose alpha is the subject (white = keep). */
  async function cutout(src, onP) {
    const W = src.width, H = src.height, t = mk(320, 320), x = t.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, 320, 320);
    const rgba = x.getImageData(0, 0, 320, 320).data;
    const { r } = await call('cut', { rgba }, onP);
    const mc = mk(320, 320), mx = mc.getContext('2d'), id = mx.createImageData(320, 320);
    for (let i = 0; i < r.length; i++) { const v = r[i], a = Math.max(0, Math.min(255, (v - 50) * 1.6)); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = a; }
    mx.putImageData(id, 0, 0);
    const out = mk(W, H), ox = out.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(mc, 0, 0, W, H);
    return out;
  }
  /* hole: canvas the size of the photo, painted (any opaque colour) where things must go. Returns a new canvas. */
  async function erase(src, hole, onP) {
    const W = src.width, H = src.height, hx = hole.getContext('2d', { willReadFrequently: true }), hd = hx.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (hd[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) throw new Error('empty mask');
    const side = Math.min(Math.max(W, H), Math.max(256, Math.round(Math.max(x1 - x0, y1 - y0) * 2.2)));
    const sw = Math.min(side, W), sh = Math.min(side, H);
    const ax = Math.round(Math.max(0, Math.min(W - sw, (x0 + x1) / 2 - sw / 2))), ay = Math.round(Math.max(0, Math.min(H - sh, (y0 + y1) / 2 - sh / 2)));
    const c512 = mk(512, 512), cx = c512.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high'; cx.drawImage(src, ax, ay, sw, sh, 0, 0, 512, 512);
    const rgba = cx.getImageData(0, 0, 512, 512).data;
    const m512 = mk(512, 512), mx = m512.getContext('2d', { willReadFrequently: true }); mx.filter = 'blur(2px)'; mx.drawImage(hole, ax, ay, sw, sh, 0, 0, 512, 512); mx.filter = 'none';
    const md = mx.getImageData(0, 0, 512, 512).data, holeA = new Uint8Array(512 * 512);
    for (let i = 0; i < holeA.length; i++) holeA[i] = md[i * 4 + 3] > 8 ? 255 : 0;
    const { r } = await call('erase', { rgba, hole: holeA }, onP);
    const res = mk(512, 512); res.getContext('2d').putImageData(new ImageData(r, 512, 512), 0, 0);
    // paste back only around the painted area, with soft edges
    const patch = mk(sw, sh), px = patch.getContext('2d'); px.imageSmoothingQuality = 'high'; px.drawImage(res, 0, 0, sw, sh);
    const feather = Math.max(3, Math.round(Math.max(sw, sh) / 140));
    const soft = mk(sw, sh), sx = soft.getContext('2d'); sx.filter = `blur(${feather}px)`; sx.drawImage(hole, ax, ay, sw, sh, 0, 0, sw, sh); sx.drawImage(hole, ax, ay, sw, sh, 0, 0, sw, sh); sx.filter = 'none';
    px.globalCompositeOperation = 'destination-in'; px.drawImage(soft, 0, 0);
    const out = mk(W, H), ox = out.getContext('2d'); ox.drawImage(src, 0, 0); ox.drawImage(patch, ax, ay);
    return out;
  }
  async function isCached(kind) { try { const c = await caches.open(AI_CACHE); return !!(await c.match(BASE + MODELS[kind].file)); } catch (e) { return false; } }
  window.FarmAI = { cutout, erase, isCached, load: (kind, onP) => call('load', { kind }, onP), mb: k => Math.round((MODELS[k].size + ORTW.size) / 1048576), mode: () => mode };
})();
