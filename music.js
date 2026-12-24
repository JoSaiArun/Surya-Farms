/* Background music made on the phone itself (no downloads, no copyright problems).
   Every track is synthesised from scratch: tanpura, bansuri-style flute, plucked strings,
   tabla-style drums, soft piano, temple bells, birds and breeze. */
self.FarmMusic = (() => {
  const SR = 44100, SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : 'music.js';
  const TRACKS = [
    { id: 'raga', n: 'ఉదయం రాగం', e: 'Morning raga · flute + tanpura' },
    { id: 'village', n: 'పల్లె పాట', e: 'Village · strings + tabla' },
    { id: 'calm', n: 'ప్రశాంతం', e: 'Calm · soft piano' },
    { id: 'nature', n: 'ప్రకృతి', e: 'Nature · birds + breeze' },
    { id: 'festive', n: 'పండుగ', e: 'Festive · bells + tabla' },
    { id: 'happy', n: 'హుషారు', e: 'Happy · offers & ads' }
  ];
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  /* ---------- helpers ---------- */
  function add(L, R, src, t, g, pan) {
    const i0 = Math.round(t * SR), p = (Math.max(-1, Math.min(1, pan || 0)) + 1) * Math.PI / 4, gl = g * Math.cos(p), gr = g * Math.sin(p);
    const n = Math.min(src.length, L.length - i0);
    for (let i = Math.max(0, -i0); i < n; i++) { L[i0 + i] += src[i] * gl; R[i0 + i] += src[i] * gr; }
  }
  function osc(out, f, amp, envArr, decay, phase) { // additive partial with rotation oscillator
    const w = 2 * Math.PI * f / SR, c = Math.cos(w), s = Math.sin(w); let x = Math.cos(phase || 0), y = Math.sin(phase || 0), e = 1;
    for (let i = 0; i < out.length; i++) { out[i] += amp * e * (envArr ? envArr[i] : 1) * y; const nx = x * c - y * s; y = x * s + y * c; x = nx; e *= decay; }
  }
  const decayK = sec => Math.exp(-1 / (sec * SR));
  function lp1(a, cut) { const k = 1 - Math.exp(-2 * Math.PI * cut / SR); let z = 0; for (let i = 0; i < a.length; i++) { z += k * (a[i] - z); a[i] = z; } return a; }
  function hp1(a, cut) { const k = Math.exp(-2 * Math.PI * cut / SR); let px = 0, py = 0; for (let i = 0; i < a.length; i++) { const y = k * (py + a[i] - px); px = a[i]; py = y; a[i] = y; } return a; }
  function norm(a, peak) { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); if (m > 0) { const g = (peak || 1) / m; for (let i = 0; i < a.length; i++) a[i] *= g; } return a; }

  /* ---------- instruments ---------- */
  const cache = new Map();
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

  function tanpura(m) {
    return memo('tan' + m, () => {
      const f0 = mtof(m), n = Math.round(4.8 * SR), out = new Float32Array(n), env = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / SR; env[i] = (1 - Math.exp(-t / 0.006)) * (t > 4.3 ? Math.max(0, (4.8 - t) / 0.5) : 1); }
      for (let h = 1; h <= 16; h++) {
        const f = f0 * h * (1 + 0.00025 * h * h); if (f > 7000) break;
        const sw = new Float32Array(n), d = 0.35 + 0.08 * h, a = 0.25 + 0.06 * h;
        for (let i = 0; i < n; i++) { const t = i / SR; sw[i] = env[i] * (h <= 2 ? 1 : 0.35 + 0.65 * Math.exp(-Math.pow((t - d) / a, 2))); }
        osc(out, f, (h === 1 ? 0.7 : 1) / Math.pow(h, 0.9), sw, decayK(1.6 + 4 / h), h * 1.7);
      }
      return norm(lp1(out, 4200), 1);
    });
  }
  function pluck(m, dur, bright, seed) { // Karplus-Strong string (veena / guitar feel)
    return memo('pl' + m + '_' + dur + '_' + bright + '_' + (seed % 4), () => {
      const f = mtof(m), N = Math.max(2, Math.round(SR / f)), n = Math.round(dur * SR), out = new Float32Array(n), r = rng(m * 31 + seed), buf = new Float32Array(N);
      for (let i = 0; i < N; i++) buf[i] = r() * 2 - 1; lp1(buf, 1500 + 6000 * bright);
      const dk = Math.pow(0.5, 1 / (f * (0.9 + dur * 0.8))); let idx = 0;
      for (let i = 0; i < n; i++) { const a = buf[idx], b = buf[(idx + 1) % N]; out[i] = a; buf[idx] = dk * (0.5 * (a + b)); idx = (idx + 1) % N; }
      const fade = Math.round(0.08 * SR); for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
      return norm(hp1(out, 60), 1);
    });
  }
  function piano(m, vel) {
    return memo('pi' + m + '_' + vel, () => {
      const f0 = mtof(m), n = Math.round(3.2 * SR), out = new Float32Array(n), env = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / SR; env[i] = (1 - Math.exp(-t / 0.002)) * (t > 2.8 ? (3.2 - t) / 0.4 : 1); }
      for (let h = 1; h <= 10; h++) { const f = f0 * h * Math.sqrt(1 + 0.0003 * h * h); if (f > 9000) break; osc(out, f, Math.pow(h, -1.4) * (h === 2 ? 0.8 : 1), env, decayK(2.2 / Math.pow(h, 0.7) * (f0 < 200 ? 1.4 : 1)), h); }
      const r = rng(m); for (let i = 0; i < 300; i++) out[i] += (r() * 2 - 1) * 0.04 * (1 - i / 300);
      return norm(lp1(out, 2500 + vel * 3500), 1);
    });
  }
  function bell(m) {
    return memo('bell' + m, () => {
      const f = mtof(m), n = Math.round(3.5 * SR), out = new Float32Array(n);
      [[1, 1, 3.2], [2.76, 0.45, 1.6], [5.4, 0.25, 0.9], [8.93, 0.12, 0.5], [0.5, 0.3, 2.5]].forEach(([r, a, d]) => osc(out, f * r, a, null, decayK(d), r));
      for (let i = 0; i < 80; i++) out[i] *= i / 80;
      return norm(out, 1);
    });
  }
  function drum(kind) {
    return memo('dr' + kind, () => {
      const r = rng(kind.length * 97), n = Math.round((kind === 'ge' ? 0.7 : 0.35) * SR), out = new Float32Array(n);
      if (kind === 'ge') { // bayan: low with upward glide
        let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 72 + 26 * (1 - Math.exp(-t / 0.07)); ph += 2 * Math.PI * f / SR; out[i] = Math.sin(ph) * Math.exp(-t / 0.28) * (1 - Math.exp(-t / 0.003)); }
      } else if (kind === 'na' || kind === 'tin') { // dayan: tuned ring
        const f = kind === 'na' ? 587.3 : 880, d = kind === 'na' ? 0.16 : 0.09;
        [[1, 1], [2, 0.5], [2.97, 0.3], [4.1, 0.12]].forEach(([k, a]) => osc(out, f * k, a, null, decayK(d / k * 1.3), k));
        for (let i = 0; i < 250; i++) out[i] += (r() * 2 - 1) * 0.5 * (1 - i / 250);
      } else if (kind === 'ka') { for (let i = 0; i < n; i++) out[i] = (r() * 2 - 1) * Math.exp(-i / SR / 0.018); lp1(out, 1800); }
      else if (kind === 'shk') { for (let i = 0; i < n; i++) out[i] = (r() * 2 - 1) * Math.exp(-i / SR / 0.03) * (1 - Math.exp(-i / SR / 0.004)); hp1(hp1(out, 4500), 4500); }
      else if (kind === 'clap') { for (let i = 0; i < n; i++) { const t = i / SR; out[i] = (r() * 2 - 1) * (Math.exp(-t / 0.05) + (t < 0.025 ? 0.6 * Math.exp(-((t * 100) % 1) * 4) : 0)); } hp1(out, 900); lp1(out, 6000); }
      else if (kind === 'kick') { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 48 + 90 * Math.exp(-t / 0.03); ph += 2 * Math.PI * f / SR; out[i] = Math.sin(ph) * Math.exp(-t / 0.22); } }
      return norm(out, 1);
    });
  }
  const TABLA = { dha: ['ge', 'na'], dhi: ['ge', 'tin'], ge: ['ge'], na: ['na'], tin: ['tin'], ti: ['tin'], ka: ['ka'], '-': [] };
  function stroke(L, R, t, s, g) { const p = TABLA[s] || []; p.forEach(k => add(L, R, drum(k), t, g * (k === 'ge' ? 0.9 : k === 'ka' ? 0.5 : 0.55), k === 'ge' ? -0.15 : 0.15)); }

  function flute(L, R, t0, notes, beat, g, pan, r) { // notes: [[midi, beats], ...]
    const total = notes.reduce((a, x) => a + x[1], 0) * beat + 0.45, n = Math.round(total * SR), out = new Float32Array(n);
    const marks = []; let acc = 0; notes.forEach(([m, b]) => { marks.push([Math.round(acc * beat * SR), mtof(m)]); acc += b; });
    let ni = 0, f = marks[0][1], ph = 0, noteStart = 0; const endS = Math.round((total - 0.45) * SR), gl = 1 - Math.exp(-1 / (0.035 * SR));
    let nz = 0; const rnd = r || Math.random;
    for (let i = 0; i < n; i++) {
      while (ni + 1 < marks.length && i >= marks[ni + 1][0]) { ni++; noteStart = i; }
      f += gl * (marks[ni][1] - f);
      const tn = (i - noteStart) / SR, t = i / SR, vib = 1 + 0.0055 * Math.min(1, Math.max(0, (tn - 0.3) / 0.4)) * Math.sin(2 * Math.PI * 5.1 * t);
      ph += 2 * Math.PI * f * vib / SR;
      let a = Math.min(1, t / 0.07) * (i > endS ? Math.max(0, 1 - (i - endS) / (0.4 * SR)) : 1);
      if (tn < 0.03 && ni > 0) a *= 0.75 + 0.25 * tn / 0.03;
      nz += 0.12 * ((rnd() * 2 - 1) - nz);
      out[i] = a * (Math.sin(ph) + 0.2 * Math.sin(2 * ph + 0.3) + 0.05 * Math.sin(3 * ph) + 0.03 * nz);
    }
    add(L, R, lp1(out, 5000), t0, g, pan);
    return total;
  }
  function melody(r, scale, lo, hi, len, endOn) { // pentatonic random walk
    const pool = []; for (let m = lo; m <= hi; m++) if (scale.includes(((m % 12) + 12) % 12)) pool.push(m);
    let i = Math.floor(pool.length * (0.3 + 0.4 * r())); const out = [], rh = [[1, 1, 2], [0.5, 0.5, 1, 2], [1.5, 0.5, 1, 1], [1, 0.5, 0.5, 2], [2, 1, 1]];
    while (out.length < len) { const p = rh[Math.floor(r() * rh.length)]; for (const b of p) { const st = r() < 0.7 ? (r() < 0.5 ? -1 : 1) : (r() < 0.5 ? -2 : 2); i = Math.max(0, Math.min(pool.length - 1, i + st)); out.push([pool[i], b]); if (out.length >= len) break; } }
    let best = 0, bd = 99; pool.forEach((m, k) => { if (endOn.includes(m % 12) && Math.abs(k - i) < bd) { bd = Math.abs(k - i); best = k; } });
    out.push([pool[best], 2.5 + Math.floor(r() * 2)]);
    return out;
  }
  function birds(L, R, dur, density, r, gm) {
    let t = 0.8 + r() * 2;
    while (t < dur - 1) {
      const calls = 2 + Math.floor(r() * 4), base = 2600 + r() * 2600, pan = r() * 1.6 - 0.8, g = (0.25 + r() * 0.35) * (gm || 1);
      let tt = t;
      for (let c = 0; c < calls; c++) {
        const d = 0.05 + r() * 0.12, n = Math.round(d * SR), out = new Float32Array(n), f1 = base * (0.85 + r() * 0.4), f2 = base * (0.7 + r() * 0.7), tr = 18 + r() * 30; let ph = 0;
        for (let i = 0; i < n; i++) { const x = i / n, f = f1 * Math.pow(f2 / f1, x); ph += 2 * Math.PI * f / SR; out[i] = Math.sin(ph) * Math.sin(Math.PI * x) * (0.6 + 0.4 * Math.sin(2 * Math.PI * tr * i / SR)); }
        add(L, R, out, tt, g, pan); tt += d + 0.03 + r() * 0.08;
      }
      t += (2.2 + r() * 5) / density;
    }
  }
  function breeze(L, R, dur, g, r) {
    const n = L.length; let a = 0, b = 0;
    for (let i = 0; i < n; i++) { const w = r() * 2 - 1; a += 0.02 * (w - a); b += 0.02 * ((r() * 2 - 1) - b); const t = i / SR, m = g * (0.55 + 0.45 * Math.sin(2 * Math.PI * 0.07 * t + 1) * Math.sin(2 * Math.PI * 0.031 * t)); L[i] += a * m; R[i] += b * m; }
  }
  function reverb(L, R, wet, size) { // Freeverb-style
    const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225], fb = 0.74 + 0.2 * (size || 0.5), damp = 0.3;
    const run = (inp, spread) => {
      const out = new Float32Array(inp.length);
      combs.forEach(c => { const len = Math.round((c + spread) * SR / 44100), buf = new Float32Array(len); let idx = 0, f = 0; for (let i = 0; i < inp.length; i++) { const y = buf[idx]; f = y * (1 - damp) + f * damp; buf[idx] = inp[i] * 0.015 + f * fb; out[i] += y; if (++idx >= len) idx = 0; } });
      aps.forEach(a => { const len = Math.round((a + spread) * SR / 44100), buf = new Float32Array(len); let idx = 0; for (let i = 0; i < out.length; i++) { const bo = buf[idx], x = out[i]; out[i] = -x + bo; buf[idx] = x + bo * 0.5; if (++idx >= len) idx = 0; } });
      return out;
    };
    const wl = run(L, 0), wr = run(R, 23);
    for (let i = 0; i < L.length; i++) { L[i] = L[i] * (1 - wet * 0.4) + wl[i] * wet; R[i] = R[i] * (1 - wet * 0.4) + wr[i] * wet; }
  }
  function master(L, R, rms, fadeIn, fadeOut) {
    hp1(L, 35); hp1(R, 35);
    let s = 0; for (let i = 0; i < L.length; i++) s += L[i] * L[i] + R[i] * R[i];
    const cur = Math.sqrt(s / (2 * L.length)) || 1, g = rms / cur;
    const fi = fadeIn * SR, fo = fadeOut * SR, n = L.length;
    for (let i = 0; i < n; i++) { let e = g; if (i < fi) e *= i / fi; if (i > n - fo) e *= Math.max(0, (n - i) / fo); L[i] = Math.tanh(L[i] * e * 1.1) / 1.1; R[i] = Math.tanh(R[i] * e * 1.1) / 1.1; }
  }

  /* ---------- tracks ---------- */
  const MOH = [0, 2, 4, 7, 9]; // Mohanam / major pentatonic
  const T = 62; // Sa = D
  function make(id, dur, seed) {
    dur = Math.max(4, dur); const n = Math.round(dur * SR), L = new Float32Array(n), R = new Float32Array(n), r = rng(seed || 7), sc = MOH.map(x => (x + T) % 12);
    if (id === 'raga' || id === 'festive' || id === 'nature') {
      const gap = id === 'festive' ? 0.75 : 0.95, g = id === 'nature' ? 0.12 : id === 'festive' ? 0.22 : 0.34, seq = [T - 5, T, T, T - 12];
      for (let t = 0, k = 0; t < dur; t += gap, k++) add(L, R, tanpura(seq[k % 4]), t, g * (k % 4 === 3 ? 1.1 : 1), (k % 2 ? 0.25 : -0.25));
    }
    if (id === 'raga') {
      const beat = 60 / 64; let t = 2.2;
      while (t < dur - 3) { const ph = melody(r, sc, T, T + 14, 4 + Math.floor(r() * 4), [T % 12, (T + 7) % 12, (T + 4) % 12]); t += flute(L, R, t, ph, beat, 0.32, 0.1, r) + beat * (1 + r() * 1.5); }
      birds(L, R, dur, 0.35, r, 0.5); reverb(L, R, 0.34, 0.8); master(L, R, 0.11, 2.5, 3);
    }
    if (id === 'nature') {
      birds(L, R, dur, 1.1, r, 0.55); breeze(L, R, dur, 0.8, r); reverb(L, R, 0.2, 0.6); master(L, R, 0.075, 2, 3);
    }
    if (id === 'village' || id === 'festive' || id === 'happy') {
      const bpm = id === 'village' ? 100 : id === 'festive' ? 112 : 118, beat = 60 / bpm, bar = beat * 4;
      const chords = id === 'happy' ? [[T, T + 4, T + 7], [T + 7, T + 11, T + 14], [T + 9, T + 12, T + 16], [T + 5, T + 9, T + 12]] : [[T, T + 4, T + 7], [T + 5, T + 9, T + 12], [T + 7, T + 11, T + 14], [T, T + 4, T + 7]];
      const theka = id === 'festive' ? ['dha', 'tin', 'na', 'dha', 'dha', 'tin', 'na', 'ka'] : ['dha', 'ge', 'na', 'tin', 'na', 'ka', 'dhi', 'na'];
      for (let b = 0, t = 0; t < dur; b++, t += bar) {
        const ch = chords[b % 4], intro = b < 1;
        for (let k = 0; k < 8; k++) {
          const tt = t + k * beat / 2; if (tt >= dur) break;
          if (!intro || k >= 4) stroke(L, R, tt, theka[k], (k % 4 === 0 ? 0.38 : 0.28) * (id === 'happy' ? 0.8 : 1));
          const arp = [ch[0] - 12, ch[1], ch[2], ch[1] + 12, ch[0] + 12, ch[2], ch[1], ch[2] - 12];
          add(L, R, pluck(arp[k], 1.4, 0.45, b * 8 + k), tt, 0.24 * (k % 2 ? 0.75 : 1), k % 2 ? 0.35 : -0.3);
          if (id !== 'village' || k % 2 === 0) add(L, R, drum('shk'), tt, 0.05 * (k % 2 ? 1 : 0.6), 0.5);
        }
        add(L, R, pluck(ch[0] - 24, 1.8, 0.2, b), t, 0.32, 0); add(L, R, pluck(ch[0] - 24, 1.2, 0.2, b + 1), t + beat * 2.5, 0.24, 0);
        if (id === 'happy') { for (let k = 0; k < 4; k++) add(L, R, drum(k % 2 ? 'clap' : 'kick'), t + k * beat, k % 2 ? 0.16 : 0.3, 0); }
        if (id === 'festive') { add(L, R, bell(b % 2 ? T + 19 : T + 24), t, 0.13, b % 2 ? 0.4 : -0.4); }
        if ((id === 'village' && b % 4 === 2) || (id !== 'village' && b % 2 === 1 && b > 1)) {
          const ph = melody(r, sc, T + 7, T + 19, 5 + Math.floor(r() * 3), [T % 12, (T + 7) % 12]);
          flute(L, R, t, ph.map(([m, x]) => [m, Math.min(x, 2)]), beat / 2 * (id === 'village' ? 2 : 1), 0.22, -0.1, r);
        }
      }
      reverb(L, R, 0.22, 0.5); master(L, R, 0.12, 0.8, 2.5);
    }
    if (id === 'calm') {
      const bpm = 72, beat = 60 / bpm, bar = beat * 4, prog = [[T, T + 4, T + 7], [T + 7, T + 11, T + 14], [T + 9, T + 12, T + 16], [T + 5, T + 9, T + 12]];
      for (let b = 0, t = 0; t < dur; b++, t += bar) {
        const ch = prog[b % 4], pat = [ch[0] - 12, ch[2] - 12, ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[2] - 12];
        pat.forEach((m, k) => add(L, R, piano(m, 0.35), t + k * beat / 2, k === 0 ? 0.3 : 0.17, (k % 2 ? 0.25 : -0.2)));
        add(L, R, piano(ch[0] - 24, 0.2), t, 0.22, 0);
        if (b % 2 === 1) { const ph = melody(r, sc, T + 12, T + 24, 3 + Math.floor(r() * 3), [ch[0] % 12, ch[2] % 12]); let tt = t; ph.forEach(([m, x]) => { if (tt < t + bar) add(L, R, piano(m, 0.55), tt, 0.2, 0.1); tt += x * beat * 0.5; }); }
      }
      reverb(L, R, 0.38, 0.75); master(L, R, 0.1, 1.5, 3);
    }
    return { L, R, sr: SR };
  }
  function toAudioBuffer(ctx, d) { const b = ctx.createBuffer(2, d.L.length, d.sr); b.copyToChannel(d.L, 0); b.copyToChannel(d.R, 1); return b; }
  /* makeAsync: the same music, made in a background worker so the screen never freezes (falls back to the page). */
  const done = new Map(); let w = null, wid = 0; const wp = new Map();
  function makeAsync(id, dur, seed) {
    const key = id + '|' + dur.toFixed(1) + '|' + seed;
    if (done.has(key)) return done.get(key);
    const p = new Promise((ok, no) => {
      try {
        if (!w) { w = new Worker(SRC); w.onmessage = e => { const q = wp.get(e.data.id); if (q) { wp.delete(e.data.id); q(e.data); } }; w.onerror = ev => { ev.preventDefault && ev.preventDefault(); w = 'off'; wp.forEach(q => q(null)); wp.clear(); }; }
        if (w === 'off') throw new Error('off');
        const i = ++wid; wp.set(i, d => d ? ok(d) : setTimeout(() => { try { ok(make(id, dur, seed)); } catch (e) { no(e); } }, 0)); w.postMessage({ id: i, track: id, dur, seed });
      } catch (e) { setTimeout(() => { try { ok(make(id, dur, seed)); } catch (x) { no(x); } }, 0); }
    });
    done.set(key, p); if (done.size > 8) done.delete(done.keys().next().value);
    p.catch(() => done.delete(key));
    return p;
  }
  return { TRACKS, make, makeAsync, toAudioBuffer, SR };
})();
if (typeof importScripts === 'function' && typeof document === 'undefined') {
  self.onmessage = e => { const m = e.data, d = self.FarmMusic.make(m.track, m.dur, m.seed); self.postMessage({ id: m.id, L: d.L, R: d.R, sr: d.sr }, [d.L.buffer, d.R.buffer]); };
}
if (typeof module === 'object') module.exports = self.FarmMusic;
