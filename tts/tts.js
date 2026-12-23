/* Telugu text-to-speech that runs on the phone itself.
   Note: the voice model (te_IN-google-medium.onnx) and the espeak data pack are stored with a .wasm ending so every host serves them as plain binary files.
   Voice: Piper "te_IN-google-medium" (Google Telugu speech data, CC BY-SA 4.0), 24 female + 15 male speakers.
   Phonemes: espeak-ng (piper-phonemize, GPL-3.0) cut down to the Telugu and English files.
   Engine: ONNX Runtime Web (MIT). Everything loads from this folder and is kept in the browser cache. */
window.TeluguTTS = (() => {
  const FILES = { model: 'voice-te.onnx.wasm', cfg: 'te_IN-google-medium.onnx.json', ort: 'ort.wasm.min.js', ortWasm: 'ort-wasm-simd-threaded.wasm', phJs: 'piper_phonemize.js', phWasm: 'piper_phonemize.wasm', phData: 'piper_phonemize.data.wasm' };
  const SIZES = { model: 20089927, ortWasm: 11246032, phWasm: 635212, phData: 931146 };
  let base = '', cfg = null, sess = null, phWasm = null, phData = null, ready = null;

  async function cached(url, onBytes) {
    let cache = null;
    try { cache = await caches.open('sf-telugu-voice-v1'); const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); onBytes && onBytes(b.byteLength); return b; } } catch (e) { cache = null; }
    const r = await fetch(url);
    if (!r.ok) throw new Error('download failed: ' + url + ' (' + r.status + ')');
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes && onBytes(got); }
    const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
    if (cache) { try { await cache.put(url, new Response(out.slice(0))); } catch (e) {} }
    return out.buffer;
  }
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('could not load ' + src)); document.head.append(s); });

  function init(folder, onProgress) {
    if (ready) return ready;
    base = new URL(folder, location.href).href;
    const total = SIZES.model + SIZES.ortWasm + SIZES.phWasm + SIZES.phData, got = {};
    const tick = k => n => { got[k] = n; onProgress && onProgress(Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / total)); };
    ready = (async () => {
      await Promise.all([script(base + FILES.ort), script(base + FILES.phJs)]);
      const [c, m, ow, pw, pd] = await Promise.all([
        fetch(base + FILES.cfg).then(r => r.json()),
        cached(base + FILES.model, tick('model')), cached(base + FILES.ortWasm, tick('ortWasm')),
        cached(base + FILES.phWasm, tick('phWasm')), cached(base + FILES.phData, tick('phData'))]);
      cfg = c; phWasm = pw; phData = pd;
      const ort = window.ort;
      ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = base; ort.env.wasm.wasmBinary = new Uint8Array(ow);
      sess = await ort.InferenceSession.create(new Uint8Array(m), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
      onProgress && onProgress(1);
      return true;
    })();
    ready.catch(() => { ready = null; });
    return ready;
  }

  async function phonemize(text) {
    const lines = [];
    const mod = await window.createPiperPhonemize({
      print: s => lines.push(s), printErr: () => {}, noInitialRun: true,
      wasmBinary: phWasm, getPreloadedPackage: () => phData.slice(0), locateFile: f => base + f
    });
    mod.callMain(['-l', cfg.espeak.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
    const out = [];
    for (const l of lines) { try { const j = JSON.parse(l); if (j.phonemes) out.push(...(Array.isArray(j.phonemes[0]) ? j.phonemes : [j.phonemes])); } catch (e) {} }
    return out;
  }
  function toIds(ph) {
    const map = cfg.phoneme_id_map, cl = (cfg.vowel_clusters || []).map(c => c.join('')), ids = [map['^'][0], map['_'][0]];
    for (let i = 0; i < ph.length; i++) {
      const two = ph[i] + (ph[i + 1] || '');
      let p = ph[i];
      if (cl.includes(two) && map[two]) { p = two; i++; }
      if (map[p]) ids.push(map[p][0], map['_'][0]);
    }
    ids.push(map['$'][0]);
    return ids;
  }
  /* Returns {rate, pcm: Float32Array}. speaker: speaker number, speed: 0.85 (fast) .. 1.2 (slow). */
  async function speak(text, speaker, speed) {
    await init(base || 'tts/');
    const ort = window.ort, rate = cfg.audio.sample_rate, gap = Math.round(rate * 0.28), parts = [];
    const clean = String(text).replace(/[“”"«»]/g, '').replace(/[–—]/g, ', ').replace(/\s+/g, ' ').trim();
    if (!clean) return { rate, pcm: new Float32Array(0) };
    for (const ph of await phonemize(clean)) {
      const ids = toIds(ph);
      if (ids.length < 5) continue;
      const feeds = {
        input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
        scales: new ort.Tensor('float32', Float32Array.from([0.5, speed || 1, 0.4]), [3]),
        sid: new ort.Tensor('int64', BigInt64Array.from([BigInt(speaker || 0)]), [1])
      };
      const res = await sess.run(feeds);
      parts.push(res.output.data);
    }
    const len = parts.reduce((a, p) => a + p.length, 0) + gap * Math.max(0, parts.length - 1);
    const pcm = new Float32Array(len); let o = 0;
    parts.forEach((p, i) => { pcm.set(p, o); o += p.length + (i < parts.length - 1 ? gap : 0); });
    let peak = 0; for (let i = 0; i < pcm.length; i++) peak = Math.max(peak, Math.abs(pcm[i]));
    if (peak > 0) { const g = 0.89 / peak; for (let i = 0; i < pcm.length; i++) pcm[i] *= g; }
    return { rate, pcm };
  }
  return { init, speak, isReady: () => !!sess, bytes: SIZES.model + SIZES.ortWasm + SIZES.phWasm + SIZES.phData };
})();
