/* Photo Studio: make a farm photo better before using it in a poster or video.
   Enhance & filters, remove things (AI), change the background (AI), add nature stickers / words, crop & rotate.
   Also PhotoStore: photos and own stickers kept on the phone (IndexedDB), so they are there next time. */
(() => {
  const $ = i => document.getElementById(i);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const copyCv = c => { const o = mk(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o; };
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* ---------- PhotoStore ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('sf-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
  const req = (mode, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('p', mode), q = f(t.objectStore('p')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error); }));
  const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
  const hasAlpha = c => { const s = mk(64, 64), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true; return false; };
  const PhotoStore = {
    async add(c, kind, extra) { const alpha = kind === 'cut' || hasAlpha(c), blob = await toBlob(c, alpha ? 'image/png' : 'image/jpeg', .9), id = Date.now() * 1000 + Math.floor(Math.random() * 1000); await req('readwrite', s => s.put(Object.assign({ id, kind: kind || 'photo', blob, t: Date.now() }, extra || {}))); return id; },
    async replace(id, c) { const alpha = hasAlpha(c), blob = await toBlob(c, alpha ? 'image/png' : 'image/jpeg', .9); const all = await PhotoStore.all(); const r = all.find(q => q.id === id); if (!r) return; r.blob = blob; await req('readwrite', s => s.put(r)); },
    del: id => req('readwrite', s => s.delete(id)),
    all: () => req('readonly', s => s.getAll()).then(a => a || []).catch(() => []),
    async canvas(blob, max) { const u = URL.createObjectURL(blob), im = new Image(); try { im.src = u; await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); } const k = Math.min(1, (max || 2048) / Math.max(im.naturalWidth, im.naturalHeight)), c = mk(im.naturalWidth * k, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
  };

  /* ---------- look presets ---------- */
  const PRE = [['none', 'అసలు', {}], ['natural', 'సహజం', { c: 8, s: 10 }], ['warm', 'ఉదయం', { b: 5, s: 16, w: 30, v: 25 }], ['bright', 'ప్రకాశం', { b: 14, c: 14, s: 22 }], ['vivid', 'రంగుల', { c: 18, s: 45 }],
    ['cool', 'చల్లని', { w: -30, s: 8 }], ['soft', 'మృదువు', { b: 10, c: -14, s: 4 }], ['vintage', 'పాత కాలం', { sp: 45, c: 6, s: -10, v: 40 }], ['bw', 'నలుపు-తెలుపు', { g: 100, c: 16 }]];
  const enhDef = () => ({ b: 0, c: 0, s: 0, w: 0, v: 0, g: 0, sp: 0, pre: 'none' });
  const filt = e => `brightness(${1 + e.b / 200}) contrast(${1 + e.c / 200}) saturate(${Math.max(0, 1 + e.s / 100)}) grayscale(${e.g / 100}) sepia(${e.sp / 100})`;
  function applyEnh(src, e) {
    const W = src.width, H = src.height, a = mk(W, H), x = a.getContext('2d'); x.filter = filt(e); x.drawImage(src, 0, 0); x.filter = 'none';
    if (!e.w && !e.v) return a;
    const b = mk(W, H), y = b.getContext('2d'); y.drawImage(a, 0, 0);
    if (e.w) { y.globalCompositeOperation = 'soft-light'; y.fillStyle = e.w > 0 ? `rgba(255,150,40,${e.w / 120})` : `rgba(60,140,255,${-e.w / 120})`; y.fillRect(0, 0, W, H); }
    if (e.v) { y.globalCompositeOperation = 'multiply'; const g = y.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .32, W / 2, H / 2, Math.hypot(W, H) * .55); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, `rgba(${255 - e.v * 1.6},${255 - e.v * 1.7},${255 - e.v * 1.8},1)`); y.fillStyle = g; y.fillRect(0, 0, W, H); }
    y.globalCompositeOperation = 'destination-in'; y.drawImage(a, 0, 0); return b;
  }
  function autoEnh(src) {
    const s = mk(96, 96), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, 96, 96); const d = x.getImageData(0, 0, 96, 96).data;
    let n = 0, L = 0, L2 = 0, R = 0, B = 0, S = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, l = .299 * r + .587 * g + .114 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b); n++; L += l; L2 += l * l; R += r; B += b; S += mx ? (mx - mn) / mx : 0; }
    if (!n) return enhDef(); L /= n; const sd = Math.sqrt(Math.max(0, L2 / n - L * L)); R /= n; B /= n; S /= n;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
    return Object.assign(enhDef(), { pre: 'auto', b: clamp((0.5 - L) * 120, -30, 40), c: clamp((0.23 - sd) * 220, -10, 35), s: clamp((0.42 - S) * 90, 0, 35), w: clamp((B - R) * 160, -20, 25), v: 15 });
  }

  /* ---------- backgrounds ---------- */
  const BGS = [['clear', 'పారదర్శకం'], ['blur', 'మసక'], ['scene:sunrise', 'ఉదయం పొలం'], ['scene:field', 'పచ్చని పొలం'], ['scene:sky', 'నీలి ఆకాశం'], ['scene:evening', 'సాయంత్రం'], ['scene:festive', 'పండుగ'], ['garden', 'పూల తోట'], ['leaves', 'అరటి ఆకులు'], ['white', 'తెలుపు'], ['grad:#fff3d6,#ffc46b', 'పసుపు'], ['grad:#e8f5e2,#8bc34a', 'ఆకుపచ్చ'], ['photo', 'మరో ఫోటో…']];
  function paintBg(kind, W, H, orig, photo) {
    const c = mk(W, H), x = c.getContext('2d');
    if (kind === 'clear') return c;
    if (kind === 'blur') { x.filter = `blur(${Math.round(Math.max(W, H) / 45)}px) saturate(1.1)`; x.drawImage(orig, -W * .05, -H * .05, W * 1.1, H * 1.1); x.filter = 'none'; return c; }
    if (kind === 'white') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); return c; }
    if (kind.startsWith('grad:')) { const [a, b] = kind.slice(5).split(','), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); return c; }
    if (kind.startsWith('scene:') && window.SF && SF.sceneWith) { SF.sceneWith(kind.slice(6), x, W, H, H * .6); return c; }
    if (kind === 'garden') {
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfe8b0'); g.addColorStop(.55, '#7fb35a'); g.addColorStop(1, '#3f7d2a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < 40; i++) { const px = r() * W, py = r() * H * .75, rad = (0.03 + r() * .07) * Math.max(W, H); g = x.createRadialGradient(px, py, 0, px, py, rad); const col = r() < .3 ? '255,240,180' : r() < .6 ? '200,255,170' : '255,255,255'; g.addColorStop(0, `rgba(${col},.45)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, 7); x.fill(); }
      if (window.NatureArt) { const gr = NatureArt.get('grass'); for (let i = -1; i < 4; i++) x.drawImage(gr, i * W / 3, H - W * .42, W * .45, W * .45); ['marigold', 'hibiscus', 'marigold'].forEach((k, i) => x.drawImage(NatureArt.get(k), W * (.05 + i * .36), H - W * .3 - (i % 2) * W * .06, W * .2, W * .2)); }
      return c;
    }
    if (kind === 'leaves') { x.fillStyle = '#1b4d1f'; x.fillRect(0, 0, W, H); if (window.NatureArt) { const lf = NatureArt.get('banana'), z = Math.max(W, H) * .6; for (let i = 0; i < 9; i++) { x.save(); x.translate((i % 3) * W / 2.2 - W * .1, Math.floor(i / 3) * H / 2.4 - H * .1); x.rotate(i * 1.3); x.drawImage(lf, -z / 2, -z / 2, z, z); x.restore(); } } x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 0, W, H); return c; }
    if (kind === 'photo' && photo) { const k = Math.max(W / photo.width, H / photo.height); x.drawImage(photo, (W - photo.width * k) / 2, (H - photo.height * k) / 2, photo.width * k, photo.height * k); return c; }
    return c;
  }

  /* ---------- studio state ---------- */
  let built = false, base = null, hist = [], fut = [], tool = 'enh', opts = {}, dirty = false;
  let view = { z: 1, px: 0, py: 0 }, enh = enhDef(), cmp = false;
  const er = { mask: null, size: 46, mode: 'paint' };
  const bg = { orig: null, mask: null, subj: null, kind: 'clear', photo: null, t: { dx: 0, dy: 0, s: 1 }, shadow: true, mode: 'move', size: 40 };
  const add = { layers: [], sel: -1 };
  const crop = { r: null, ratio: 'free' };
  const EMO = ['🥚', '🐔', '🐣', '🌾', '🌿', '🌻', '🌸', '☀️', '❤️', '⭐', '✨', '🎉', '🙏', '👍', '✅', '🚚', '🥛', '🐄', '🏡', '🪔'];

  function build() {
    if (built) return; built = true;
    const st = document.createElement('style');
    st.textContent = `.ps{position:fixed;inset:0;z-index:90;background:#14110c;color:#f6eee0;display:flex;flex-direction:column;touch-action:none}
.pstop{display:flex;align-items:center;gap:6px;padding:8px 10px;padding-top:max(8px,env(safe-area-inset-top))}.pstop b{flex:1;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pstop button,.pspanel button,.pstabs button{font:inherit;cursor:pointer}
.psib{width:42px;height:42px;border-radius:12px;border:1px solid #4a3f2e;background:#241e15;color:#fff;display:grid;place-items:center;flex:none}.psib:disabled{opacity:.35}.psib svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.psok{height:42px;border-radius:12px;border:0;background:#2f8a2a;color:#fff;font-weight:800;padding:0 14px;flex:none}
.psview{position:relative;flex:1;min-height:0}.psview canvas{position:absolute;inset:0;width:100%;height:100%}
.psbusy{position:absolute;inset:0;background:rgba(10,8,5,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px}.psbusy p{margin:0;font-weight:700;font-size:17px;max-width:320px;line-height:1.5}.psbusy progress{width:220px}
.spin{width:46px;height:46px;border-radius:50%;border:5px solid rgba(255,255,255,.2);border-top-color:#ffc23a;animation:psr 1s linear infinite}@keyframes psr{to{transform:rotate(360deg)}}
.pspanel{background:#1d1811;border-top:1px solid #3a3122;padding:10px 12px;max-height:38vh;overflow:auto;overscroll-behavior:contain}
.pspanel .row{display:flex;gap:8px;overflow-x:auto;padding:2px 0 8px;align-items:center}.pspanel .row>*{flex:none}
.pspanel .pb{min-height:42px;border-radius:12px;border:1px solid #4a3f2e;background:#2a2318;color:#f6eee0;padding:0 12px;font-weight:700}.pspanel .pb.pri{background:#e8730c;border-color:#e8730c;color:#fff}.pspanel .pb[aria-pressed=true]{border-color:#ffc23a;background:#3d3017;color:#ffd56b}
.pspanel .hint{font-size:13px;color:#cbb994;margin:0 0 8px;line-height:1.5}
.pspanel label.sl{display:grid;grid-template-columns:92px 1fr 38px;align-items:center;gap:8px;font-size:14px;margin:2px 0}.pspanel label.sl input{width:100%;accent-color:#e8730c}.pspanel label.sl span{text-align:end;color:#cbb994;font-size:12px}
.pspanel .th{width:66px;height:66px;border-radius:12px;border:2px solid #4a3f2e;background:#2a2318 center/cover;display:flex;align-items:flex-end;justify-content:center;font-size:11px;color:#fff;text-shadow:0 1px 2px #000;padding:2px;line-height:1.2;text-align:center}.pspanel .th[aria-pressed=true]{border-color:#ffc23a}
.pspanel .nat{width:64px;height:64px;border-radius:12px;border:1px solid #4a3f2e;background:#f6efe2 center/80% no-repeat}
.pspanel .emo{width:48px;height:48px;border-radius:12px;border:1px solid #4a3f2e;background:#2a2318;font-size:28px}
.pspanel input[type=text]{min-height:44px;border-radius:12px;border:1px solid #4a3f2e;background:#120f0a;color:#fff;padding:0 12px;font-size:17px;width:100%}
.pstabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:#14110c;border-top:1px solid #3a3122;padding-bottom:env(safe-area-inset-bottom)}
.pstabs button{background:none;border:0;color:#cbb994;padding:8px 2px 10px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;font-weight:700}.pstabs button i{font-style:normal;font-size:22px;line-height:1.1}.pstabs button[aria-current=true]{color:#ffc23a}
.pstoast{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:rgba(0,0,0,.75);color:#fff;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;pointer-events:none;white-space:nowrap}`;
    document.head.append(st);
    const U = '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>', Rd = '<svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>';
    const d = document.createElement('div'); d.className = 'ps'; d.id = 'ps'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'ఫోటో స్టూడియో');
    d.innerHTML = `<div class="pstop"><button class="psib" id="psx" aria-label="మూసేయి">✕</button><b id="pstitle">ఫోటో స్టూడియో</b><button class="psib" id="psundo" aria-label="వెనక్కి" disabled>${U}</button><button class="psib" id="psredo" aria-label="ముందుకు" disabled>${Rd}</button><button class="psib" id="pssave" aria-label="ఫోన్ లో సేవ్"><svg viewBox="0 0 24 24"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg></button><button class="psok" id="psok">పూర్తయింది ✓</button></div>
      <div class="psview" id="psview"><canvas id="pscv" aria-label="ఫోటో"></canvas><div class="pstoast" id="pstoast" hidden></div><div class="psbusy" id="psbusy" hidden><div class="spin"></div><p id="psbusyt"></p><progress id="psprog" max="1" value="0" hidden></progress></div></div>
      <div class="pspanel" id="pspanel"></div>
      <div class="pstabs" id="pstabs"><button data-tool="enh"><i>✨</i>మెరుగు</button><button data-tool="erase"><i>🧽</i>తీసేయి AI</button><button data-tool="bg"><i>🖼️</i>నేపథ్యం AI</button><button data-tool="add"><i>🌼</i>జోడించు</button><button data-tool="crop"><i>✂️</i>కత్తిరించు</button></div>`;
    document.body.append(d);
    $('pstabs').onclick = e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); };
    $('psx').onclick = close; $('psok').onclick = done; $('psundo').onclick = undo; $('psredo').onclick = redo;
    $('pssave').onclick = async () => { commit(); const a = hasAlpha(base), b = await toBlob(base, a ? 'image/png' : 'image/jpeg', .92); if (window.SF) SF.save(b, `photo-${SF.stamp ? SF.stamp() : Date.now()}.${a ? 'png' : 'jpg'}`, null, () => toast('సేవ్ కాలేదు')); toast('ఫోన్ లో సేవ్ చేస్తున్నాం…'); };
    $('pspanel').addEventListener('input', onPanelInput); $('pspanel').addEventListener('click', onPanelClick);
    pointers(); addEventListener('resize', () => { if (!$('ps').hidden) render(); });
  }

  /* ---------- helpers ---------- */
  let toastT = 0; function toast(t) { const el = $('pstoast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2600); }
  function busy(t, p) { const b = $('psbusy'); if (t == null) { b.hidden = true; return; } b.hidden = false; $('psbusyt').textContent = t; const pr = $('psprog'); pr.hidden = p == null; if (p != null) pr.value = p; }
  function push(c) { hist.push(base); if (hist.length > 10) hist.shift(); fut.length = 0; base = c; dirty = true; btns(); }
  function btns() { $('psundo').disabled = !hist.length; $('psredo').disabled = !fut.length; }
  function undo() { commit(true); if (!hist.length) return; fut.push(base); base = hist.pop(); resetTool(); btns(); panel(); render(); }
  function redo() { if (!fut.length) return; hist.push(base); base = fut.pop(); resetTool(); btns(); panel(); render(); }
  function resetTool() { enh = enhDef(); er.mask = null; bg.orig = bg.mask = bg.subj = null; bg.t = { dx: 0, dy: 0, s: 1 }; add.layers = []; add.sel = -1; crop.r = null; crop.touched = false; }

  /* what the photo looks like right now, including the tool's unsaved changes */
  function current() {
    if (tool === 'enh' && JSON.stringify(enh) !== JSON.stringify(enhDef())) return applyEnh(base, enh);
    if (tool === 'bg' && bg.subj) return bgComposite();
    if (tool === 'add' && add.layers.length) { const c = copyCv(base); drawLayers(c.getContext('2d'), c.width, c.height, -1); return c; }
    if (tool === 'crop' && crop.r && crop.touched) return cropped();
    return base;
  }
  function commit(silent) { const c = current(); if (c !== base) { push(c); } resetTool(); if (!silent) btns(); }
  function setTool(t) { if (t === tool) return; commit(); tool = t; document.querySelectorAll('#pstabs [data-tool]').forEach(b => b.setAttribute('aria-current', b.dataset.tool === t)); if (t === 'crop') crop.r = null; panel(); render(); if (t === 'erase') aiNote('erase'); if (t === 'bg' && !bg.subj) aiNote('cut'); if (t === 'bg' && opts.autoCut && !bg.subj) { opts.autoCut = false; doCut(); } }

  /* ---------- view ---------- */
  function geom() { const cv = $('pscv'), r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = base.width, H = base.height, fit = Math.min(r.width * dpr / W, r.height * dpr / H) * .94, k = fit * view.z; return { cv, r, dpr, k, ox: (r.width * dpr - W * k) / 2 + view.px * dpr, oy: (r.height * dpr - H * k) / 2 + view.py * dpr }; }
  let pat = null;
  function render() {
    if (!base) return; const g = geom(), cv = g.cv, w = Math.round(g.r.width * g.dpr), h = Math.round(g.r.height * g.dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    const W = base.width, H = base.height; x.save(); x.translate(g.ox, g.oy); x.scale(g.k, g.k);
    if (!pat) { const p = mk(16, 16), px = p.getContext('2d'); px.fillStyle = '#8a8a8a'; px.fillRect(0, 0, 16, 16); px.fillStyle = '#c8c8c8'; px.fillRect(0, 0, 8, 8); px.fillRect(8, 8, 8, 8); pat = x.createPattern(p, 'repeat'); }
    x.save(); x.fillStyle = pat; x.scale(1 / g.k, 1 / g.k); x.fillRect(0, 0, W * g.k, H * g.k); x.restore();
    if (cmp) x.drawImage(tool === 'bg' && bg.orig ? bg.orig : base, 0, 0);
    else if (tool === 'enh') { if (JSON.stringify(enh) === JSON.stringify(enhDef())) x.drawImage(base, 0, 0); else if (enh.w || enh.v) x.drawImage(applyEnh(small(), enh), 0, 0, W, H); else { x.save(); x.filter = filt(enh); x.drawImage(base, 0, 0); x.restore(); } }
    else if (tool === 'bg' && bg.subj) x.drawImage(bgComposite(true), 0, 0, W, H);
    else x.drawImage(base, 0, 0);
    if (!cmp && tool === 'erase' && er.mask) { x.globalAlpha = .5; x.drawImage(er.mask, 0, 0); x.globalAlpha = 1; }
    if (!cmp && tool === 'add') drawLayers(x, W, H, add.sel, g.k);
    x.restore();
    if (tool === 'crop') drawCrop(x, g);
    if (brushAt && (tool === 'erase' || (tool === 'bg' && bg.mode !== 'move'))) { x.beginPath(); x.arc(brushAt[0], brushAt[1], (tool === 'erase' ? er.size : bg.size) * g.dpr / 2, 0, 7); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1; x.stroke(); }
  }
  let smallC = null, smallOf = null; function small() { if (smallOf !== base) { const k = Math.min(1, 900 / Math.max(base.width, base.height)); smallC = mk(base.width * k, base.height * k); smallC.getContext('2d').drawImage(base, 0, 0, smallC.width, smallC.height); smallOf = base; } return smallC; }

  /* ---------- panels ---------- */
  const sl = (k, lab, v, min, max) => `<label class="sl">${lab}<input type="range" data-e="${k}" min="${min}" max="${max}" value="${v}"><span>${v}</span></label>`;
  function panel() {
    const p = $('pspanel'); let h = '';
    if (tool === 'enh') h = `<div class="row"><button class="pb pri" data-a="auto">✨ ఆటో మెరుగు</button>${PRE.map(([k, n]) => `<button class="pb" data-pre="${k}" aria-pressed="${enh.pre === k}">${n}</button>`).join('')}</div>
      ${sl('b', 'వెలుగు', enh.b, -60, 60)}${sl('c', 'కాంట్రాస్ట్', enh.c, -50, 60)}${sl('s', 'రంగు', enh.s, -100, 100)}${sl('w', 'వెచ్చదనం', enh.w, -60, 60)}${sl('v', 'అంచు నీడ', enh.v, 0, 80)}
      <p class="hint">ఫోటో మీద వేలు పెట్టి పట్టుకుంటే అసలు ఫోటో కనిపిస్తుంది. రెండు వేళ్లతో పెద్దది చేసి చూడొచ్చు.</p>`;
    if (tool === 'erase') h = `<p class="hint">తీసేయాల్సిన దాని మీద (మనిషి, బకెట్, చెత్త, తీగ…) వేలితో <b style="color:#ff8a80">ఎరుపు</b> రంగు పూయండి, తర్వాత "తీసేయి" నొక్కండి. AI చుట్టూ ఉన్నట్టే నింపుతుంది. రెండు వేళ్లతో జూమ్ చేయొచ్చు.${''}</p>
      <div class="row"><button class="pb" data-a="ermode" data-v="paint" aria-pressed="${er.mode === 'paint'}">🖌️ రంగు పూయి</button><button class="pb" data-a="ermode" data-v="rub" aria-pressed="${er.mode === 'rub'}">🧼 చెరుపు</button><button class="pb" data-a="erclear">మొత్తం చెరుపు</button></div>
      <label class="sl">బ్రష్ సైజు<input type="range" data-er="size" min="12" max="140" value="${er.size}"><span>${er.size}</span></label>
      <div class="row"><button class="pb pri" data-a="erase" style="flex:1">🧽 తీసేయి (AI)</button></div><p class="hint" id="psaihint"></p>`;
    if (tool === 'bg') h = !bg.subj ? `<p class="hint">AI ఫోటోలో ముఖ్యమైన దాన్ని (కోడి, గుడ్లు, మనిషి, ఉత్పత్తి) గుర్తించి, వెనక ఉన్న నేపథ్యాన్ని వేరు చేస్తుంది. తర్వాత కొత్త నేపథ్యం పెట్టొచ్చు లేదా స్టిక్కర్ గా సేవ్ చేయొచ్చు.</p><div class="row"><button class="pb pri" data-a="cut" style="flex:1">🪄 నేపథ్యం వేరు చేయి (AI)</button></div><p class="hint" id="psaihint"></p>`
      : `<div class="row">${BGS.map(([k, n]) => `<button class="th" data-bg="${k}" aria-pressed="${bg.kind === k}" style="${thumbStyle(k)}">${n}</button>`).join('')}</div>
      <div class="row"><button class="pb" data-a="bgmode" data-v="move" aria-pressed="${bg.mode === 'move'}">✋ జరుపు / పెంచు</button><button class="pb" data-a="bgmode" data-v="keep" aria-pressed="${bg.mode === 'keep'}">🖌️ ఉంచు</button><button class="pb" data-a="bgmode" data-v="cut" aria-pressed="${bg.mode === 'cut'}">🧼 తీసేయి</button><button class="pb" data-a="shadow" aria-pressed="${bg.shadow}">నీడ</button></div>
      ${bg.mode !== 'move' ? `<label class="sl">బ్రష్ సైజు<input type="range" data-bgs="size" min="10" max="120" value="${bg.size}"><span>${bg.size}</span></label><p class="hint">"ఉంచు" తో కోడి / వస్తువులో తప్పిపోయిన భాగం మీద రుద్దండి; "తీసేయి" తో మిగిలిన నేపథ్యం మీద రుద్దండి.</p>` : `<p class="hint">ఒక వేలితో జరపండి, రెండు వేళ్లతో పెద్దది / చిన్నది చేయండి. అంచులు సరిగ్గా లేకపోతే "ఉంచు" / "తీసేయి" బ్రష్ వాడండి.</p>`}
      <div class="row"><button class="pb" data-a="sticker">⭐ నా స్టిక్కర్ గా సేవ్</button><button class="pb" data-a="recut">మళ్లీ మొదలు</button></div>`;
    if (tool === 'add') { const L = add.layers[add.sel];
      h = `<div class="row">${(window.NatureArt ? NatureArt.LIST : []).map(it => `<button class="nat" data-nat="${it.id}" aria-label="${esc(it.n)}" style="background-image:url(${NatureArt.thumb(it.id, 96)})"></button>`).join('')}</div>
      <div class="row">${EMO.map(e => `<button class="emo" data-emo="${e}">${e}</button>`).join('')}</div>
      <div class="row" style="flex-wrap:nowrap"><div style="flex:1 1 auto;min-width:0"><input type="text" id="psword" placeholder="ఫోటో మీద మాట రాయండి"></div><button class="pb pri" data-a="word">+ మాట</button></div>
      ${L ? `<div class="row"><button class="pb" data-a="ls" data-v="0.85">− చిన్న</button><button class="pb" data-a="ls" data-v="1.18">+ పెద్ద</button><button class="pb" data-a="lr" data-v="-0.2">↺</button><button class="pb" data-a="lr" data-v="0.2">↻</button><button class="pb" data-a="lflip">⇋</button><button class="pb" data-a="ldel">తీసేయి</button></div>` : '<p class="hint">ప్రకృతి బొమ్మ / ఎమోజీ నొక్కితే ఫోటో మీద వస్తుంది. దాన్ని వేలితో జరపండి, రెండు వేళ్లతో పెద్దది చేసి తిప్పండి.</p>'}`; }
    if (tool === 'crop') h = `<div class="row">${[['free', 'స్వేచ్ఛ'], ['1:1', '1:1 చతురస్రం'], ['4:5', '4:5 పోస్ట్'], ['9:16', '9:16 స్టేటస్'], ['16:9', '16:9 YouTube']].map(([k, n]) => `<button class="pb" data-ratio="${k}" aria-pressed="${crop.ratio === k}">${n}</button>`).join('')}</div>
      <div class="row"><button class="pb" data-a="rot">↻ 90° తిప్పు</button><button class="pb" data-a="flip">⇋ అద్దం</button></div><p class="hint">మూలలను లాగి కావాల్సిన భాగం ఎంచుకోండి. మధ్యలో పట్టుకుని జరపొచ్చు.</p>`;
    p.innerHTML = h;
  }
  const thumbStyle = k => k === 'clear' ? 'background:repeating-conic-gradient(#8a8a8a 0 25%,#c8c8c8 0 50%) 0 0/16px 16px' : k === 'blur' ? 'background:#6b7b5a' : k === 'white' ? 'background:#fff;color:#333;text-shadow:none' : k.startsWith('grad:') ? `background:linear-gradient(${k.slice(5)})` : k === 'garden' ? 'background:linear-gradient(#cfe8b0,#3f7d2a)' : k === 'leaves' ? 'background:#1b4d1f' : k === 'photo' ? 'background:#3a3122' : k.startsWith('scene:') && window.SF ? `background:linear-gradient(${(SF.THEMES[k.slice(6)] || SF.THEMES.sunrise).sky.join(',')})` : '';
  function onPanelInput(e) {
    const t = e.target;
    if (t.dataset.e) { enh[t.dataset.e] = +t.value; enh.pre = 'custom'; t.nextElementSibling.textContent = t.value; document.querySelectorAll('#pspanel [data-pre]').forEach(b => b.setAttribute('aria-pressed', 'false')); render(); }
    if (t.dataset.er) { er.size = +t.value; t.nextElementSibling.textContent = t.value; }
    if (t.dataset.bgs) { bg.size = +t.value; t.nextElementSibling.textContent = t.value; }
  }
  async function onPanelClick(e) {
    const b = e.target.closest('button'); if (!b || b.closest('.micwrap') && !b.dataset.a) return;
    if (b.dataset.pre) { const p = PRE.find(q => q[0] === b.dataset.pre); enh = Object.assign(enhDef(), p[2], { pre: p[0] }); panel(); render(); return; }
    if (b.dataset.bg) { if (b.dataset.bg === 'photo') { pickPhoto(); return; } bg.kind = b.dataset.bg; panel(); render(); return; }
    if (b.dataset.nat) { addLayer({ k: 'n', v: b.dataset.nat }); return; }
    if (b.dataset.emo) { addLayer({ k: 'e', v: b.dataset.emo }); return; }
    if (b.dataset.ratio) { crop.ratio = b.dataset.ratio; crop.r = fitRatio(crop.ratio); crop.touched = true; panel(); render(); return; }
    const a = b.dataset.a;
    if (a === 'auto') { enh = autoEnh(base); panel(); render(); toast('ఆటో మెరుగు ✓ నచ్చకపోతే స్లైడర్లతో మార్చండి'); }
    if (a === 'ermode') { er.mode = b.dataset.v; panel(); }
    if (a === 'erclear') { er.mask = null; render(); }
    if (a === 'erase') doErase();
    if (a === 'cut') doCut();
    if (a === 'recut') { bg.orig = bg.mask = bg.subj = null; bg.t = { dx: 0, dy: 0, s: 1 }; panel(); render(); }
    if (a === 'bgmode') { bg.mode = b.dataset.v; panel(); }
    if (a === 'shadow') { bg.shadow = !bg.shadow; panel(); render(); }
    if (a === 'sticker') saveSticker();
    if (a === 'word') { const i = $('psword'), v = (i.value || '').trim(); if (!v) { i.focus(); return; } addLayer({ k: 't', v, c: '#ffffff' }); i.value = ''; }
    const L = add.layers[add.sel];
    if (L && a === 'ls') { L.s = Math.max(.15, Math.min(6, L.s * +b.dataset.v)); render(); }
    if (L && a === 'lr') { L.r += +b.dataset.v; render(); }
    if (L && a === 'lflip') { L.f = !L.f; render(); }
    if (L && a === 'ldel') { add.layers.splice(add.sel, 1); add.sel = -1; panel(); render(); }
    if (a === 'rot' || a === 'flip') { commit(); const W = base.width, H = base.height, c = a === 'rot' ? mk(H, W) : mk(W, H), x = c.getContext('2d'); if (a === 'rot') { x.translate(H, 0); x.rotate(Math.PI / 2); } else { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(base, 0, 0); push(c); crop.r = null; render(); }
  }

  /* ---------- AI: remove things ---------- */
  const aiNote = async kind => { if (!window.FarmAI) return; const c = await FarmAI.isCached(kind); const h = $('psaihint'); if (h) h.textContent = c ? '' : `మొదటిసారి AI ఫైల్ (${FarmAI.mb(kind)} MB) ఒక్కసారి డౌన్లోడ్ అవుతుంది – Wi-Fi ఉంటే మంచిది. తర్వాత ఇంటర్నెట్ లేకపోయినా పనిచేస్తుంది.`; };
  async function doErase() {
    if (!er.mask) { toast('ముందు తీసేయాల్సిన దాని మీద రంగు పూయండి'); return; }
    if (!window.FarmAI) { toast('AI లోడ్ కాలేదు'); return; }
    try {
      busy('AI సిద్ధం అవుతోంది…', 0);
      await FarmAI.load('erase', p => busy(p < 1 ? `AI ఫైల్ డౌన్లోడ్ అవుతోంది… ${Math.round(p * 100)}%` : 'AI సిద్ధం ✓', p));
      busy('తీసేస్తున్నాం… కొన్ని సెకన్లు');
      const out = await FarmAI.erase(base, er.mask);
      er.mask = null; push(out); busy(null); render(); toast('తీసేశాం ✓ ఇంకా ఏదైనా ఉంటే మళ్లీ రంగు పూసి తీసేయండి');
    } catch (e) { busy(null); toast(/download/.test(String(e.message)) ? 'ఇంటర్నెట్ కావాలి (మొదటిసారి మాత్రమే)' : 'కుదరలేదు, మళ్లీ ప్రయత్నించండి'); }
  }
  /* ---------- AI: background ---------- */
  async function doCut() {
    if (!window.FarmAI) { toast('AI లోడ్ కాలేదు'); return; }
    try {
      busy('AI సిద్ధం అవుతోంది…', 0);
      await FarmAI.load('cut', p => busy(p < 1 ? `AI ఫైల్ డౌన్లోడ్ అవుతోంది… ${Math.round(p * 100)}%` : 'AI సిద్ధం ✓', p));
      busy('ఫోటోలో ముఖ్యమైనది గుర్తిస్తున్నాం…');
      const m = await FarmAI.cutout(base);
      bg.orig = base; bg.mask = m; bg.kind = opts.sticker ? 'clear' : (bg.kind === 'clear' && !opts.sticker ? 'scene:sunrise' : bg.kind); bg.t = { dx: 0, dy: 0, s: 1 }; makeSubj();
      busy(null); panel(); render(); toast('నేపథ్యం వేరు చేశాం ✓ కింద కొత్త నేపథ్యం ఎంచుకోండి');
    } catch (e) { busy(null); toast(/download/.test(String(e.message)) ? 'ఇంటర్నెట్ కావాలి (మొదటిసారి మాత్రమే)' : 'కుదరలేదు, మళ్లీ ప్రయత్నించండి'); }
  }
  function makeSubj() { const c = copyCv(bg.orig), x = c.getContext('2d'); x.globalCompositeOperation = 'destination-in'; x.drawImage(bg.mask, 0, 0); bg.subj = c; }
  function bgComposite(preview) {
    const W = bg.orig.width, H = bg.orig.height, k = preview ? Math.min(1, 1100 / Math.max(W, H)) : 1, w = W * k, h = H * k;
    const c = paintBg(bg.kind, w, h, bg.orig, bg.photo), x = c.getContext('2d'), t = bg.t;
    x.save(); x.translate(w / 2 + t.dx * k, h / 2 + t.dy * k); x.scale(t.s, t.s);
    if (bg.shadow && bg.kind !== 'clear') { x.save(); x.filter = `blur(${Math.round(Math.max(w, h) / 70)}px)`; x.globalAlpha = .45; x.translate(0, h * .015); x.drawImage(silhouette(), -w / 2, -h / 2, w, h); x.restore(); }
    x.drawImage(bg.subj, -w / 2, -h / 2, w, h); x.restore();
    return c;
  }
  let silC = null, silOf = null; function silhouette() { if (silOf !== bg.subj) { silC = mk(bg.subj.width, bg.subj.height); const x = silC.getContext('2d'); x.drawImage(bg.subj, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, silC.width, silC.height); silOf = bg.subj; } return silC; }
  function trimmed(c) { const s = mk(Math.min(256, c.width), Math.min(256, c.height)), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, s.width, s.height); const d = x.getImageData(0, 0, s.width, s.height).data; let x0 = s.width, y0 = s.height, x1 = -1, y1 = -1; for (let y = 0; y < s.height; y++) for (let i = 0; i < s.width; i++) if (d[(y * s.width + i) * 4 + 3] > 24) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return c; const kx = c.width / s.width, ky = c.height / s.height, pad = 6, a = Math.max(0, (x0 - 1) * kx - pad), b = Math.max(0, (y0 - 1) * ky - pad), w = Math.min(c.width - a, (x1 - x0 + 3) * kx + pad * 2), h = Math.min(c.height - b, (y1 - y0 + 3) * ky + pad * 2); const o = mk(w, h); o.getContext('2d').drawImage(c, a, b, w, h, 0, 0, w, h); return o; }
  async function saveSticker() {
    if (!bg.subj) return; const c = trimmed(bg.subj), k = Math.min(1, 900 / Math.max(c.width, c.height)), s = mk(c.width * k, c.height * k); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
    try { const id = await PhotoStore.add(s, 'cut'); toast('నా స్టిక్కర్లలో సేవ్ చేశాం ⭐ పోస్టర్ లో "నా స్టిక్కర్లు" లో ఉంటుంది'); window.dispatchEvent(new CustomEvent('sf-stickers', { detail: { id } })); }
    catch (e) { toast('సేవ్ కాలేదు'); }
  }
  async function pickPhoto() {
    const all = (await PhotoStore.all()).filter(r => r.kind === 'photo');
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    const use = async c => { bg.photo = c; bg.kind = 'photo'; panel(); render(); };
    if (!all.length) { inp.onchange = async () => { const f = inp.files[0]; if (f) use(await PhotoStore.canvas(f, 2048)); }; inp.click(); return; }
    const p = $('pspanel'); p.innerHTML = `<p class="hint">నేపథ్యానికి ఏ ఫోటో?</p><div class="row">${all.slice(-12).reverse().map(r => `<button class="th" data-pp="${r.id}" style="background-image:url(${URL.createObjectURL(r.blob)})"></button>`).join('')}<button class="pb" data-pp="new">+ ఫోన్ నుండి</button><button class="pb" data-pp="back">వెనక్కి</button></div>`;
    p.onclick = async e => { const b = e.target.closest('[data-pp]'); if (!b) return; p.onclick = null; const v = b.dataset.pp; if (v === 'back') { panel(); return; } if (v === 'new') { inp.onchange = async () => { const f = inp.files[0]; if (f) use(await PhotoStore.canvas(f, 2048)); else panel(); }; inp.click(); return; } const r = all.find(q => q.id === +v); if (r) use(await PhotoStore.canvas(r.blob, 2048)); };
  }

  /* ---------- add layers ---------- */
  function addLayer(L) { const W = base.width, H = base.height; add.layers.push(Object.assign({ x: W / 2 + (Math.random() - .5) * W * .2, y: H / 2 + (Math.random() - .5) * H * .2, s: 1, r: 0, f: false }, L)); add.sel = add.layers.length - 1; panel(); render(); }
  function layerSize(L, W, H) { const u = Math.min(W, H) * .28 * L.s; if (L.k === 't') return [u * Math.max(1, L.v.length * .32), u * .55]; return [u, u]; }
  function drawLayers(x, W, H, sel, k) {
    add.layers.forEach((L, i) => {
      const [w, h] = layerSize(L, W, H); x.save(); x.translate(L.x, L.y); x.rotate(L.r); if (L.f) x.scale(-1, 1);
      if (L.k === 'n' && window.NatureArt) { x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = w * .04; x.shadowOffsetY = w * .02; x.drawImage(NatureArt.get(L.v), -w / 2, -h / 2, w, h); }
      else if (L.k === 'e') { x.font = `${h * .85}px "Noto Color Emoji","Apple Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.v, 0, h * .05); }
      else if (L.k === 't') { const fs = h * .62, fam = window.SF ? SF.famCss('Ramabhadra') : 'sans-serif'; x.font = `400 ${fs}px ${fam}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = fs * .16; x.strokeStyle = 'rgba(30,20,10,.85)'; x.strokeText(L.v, 0, 0); x.fillStyle = L.c || '#fff'; x.fillText(L.v, 0, 0); const tw = x.measureText(L.v).width; L._w = tw + fs * .4; }
      if (i === sel) { const ww = (L.k === 't' && L._w ? L._w : w) + 16 / (k || 1), hh = h + 16 / (k || 1); x.setLineDash([12 / (k || 1), 8 / (k || 1)]); x.lineWidth = 3 / (k || 1); x.strokeStyle = '#ffc23a'; x.strokeRect(-ww / 2, -hh / 2, ww, hh); }
      x.restore();
    });
  }
  function hitLayer(p) { for (let i = add.layers.length - 1; i >= 0; i--) { const L = add.layers[i], [w0, h] = layerSize(L, base.width, base.height), w = L.k === 't' && L._w ? L._w : w0, dx = p[0] - L.x, dy = p[1] - L.y, c = Math.cos(-L.r), s = Math.sin(-L.r), lx = dx * c - dy * s, ly = dx * s + dy * c; if (Math.abs(lx) <= w / 2 + 20 && Math.abs(ly) <= h / 2 + 20) return i; } return -1; }

  /* ---------- crop ---------- */
  function fitRatio(r) { const W = base.width, H = base.height; if (r === 'free') return { x: W * .06, y: H * .06, w: W * .88, h: H * .88 }; const [a, b] = r.split(':').map(Number), k = a / b; let w = W, h = W / k; if (h > H) { h = H; w = H * k; } w *= .92; h *= .92; return { x: (W - w) / 2, y: (H - h) / 2, w, h }; }
  function cropped() { const r = crop.r, c = mk(r.w, r.h); c.getContext('2d').drawImage(base, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h); return c; }
  function drawCrop(x, g) {
    if (!crop.r) crop.r = fitRatio(crop.ratio); const r = crop.r, X = g.ox + r.x * g.k, Y = g.oy + r.y * g.k, W = r.w * g.k, H = r.h * g.k, cw = x.canvas.width, ch = x.canvas.height;
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, cw, Y); x.fillRect(0, Y + H, cw, ch - Y - H); x.fillRect(0, Y, X, H); x.fillRect(X + W, Y, cw - X - W, H);
    x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(X, Y, W, H); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1; for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(X + W * i / 3, Y); x.lineTo(X + W * i / 3, Y + H); x.moveTo(X, Y + H * i / 3); x.lineTo(X + W, Y + H * i / 3); x.stroke(); }
    x.fillStyle = '#ffc23a'; const hs = 14 * g.dpr; [[X, Y], [X + W, Y], [X, Y + H], [X + W, Y + H]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, hs, 0, 7); x.fill(); });
  }

  /* ---------- touch ---------- */
  let brushAt = null;
  function pointers() {
    const cv = $('pscv'), pts = new Map(); let act = null, pinch = null;
    const img = (e, g) => { g = g || geom(); return [((e.clientX - g.r.left) * g.dpr - g.ox) / g.k, ((e.clientY - g.r.top) * g.dpr - g.oy) / g.k]; };
    const scr = e => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); return [(e.clientX - r.left) * d, (e.clientY - r.top) * d]; };
    const stroke = (m, a, b, size, erase, col) => { const x = m.getContext('2d'); x.save(); x.globalCompositeOperation = erase ? 'destination-out' : 'source-over'; x.strokeStyle = col || '#ff2a2a'; x.lineWidth = size; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + .01, b[1]); x.stroke(); x.restore(); };
    cv.addEventListener('pointerdown', e => {
      if (!base || !$('psbusy').hidden) return; cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, e);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const L = tool === 'add' ? add.layers[add.sel] : null; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), ang: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), mx: (a.clientX + b.clientX) / 2, my: (a.clientY + b.clientY) / 2, z: view.z, px: view.px, py: view.py, L, s: L ? L.s : 1, r: L ? L.r : 0, bs: bg.t.s }; act = null; cmp = false; render(); return; }
      const g = geom(), p = img(e, g);
      if (tool === 'enh') { cmp = true; render(); act = { k: 'cmp' }; return; }
      if (tool === 'erase') { if (!er.mask) er.mask = mk(base.width, base.height); stroke(er.mask, p, p, er.size * g.dpr / g.k, er.mode === 'rub'); act = { k: 'er', last: p }; brushAt = scr(e); render(); return; }
      if (tool === 'bg' && bg.subj) { if (bg.mode === 'move') act = { k: 'mv', p0: [e.clientX, e.clientY], dx: bg.t.dx, dy: bg.t.dy, g }; else { act = { k: 'bb', last: null }; brushAt = scr(e); bgBrush(p, p, g); act.last = p; } return; }
      if (tool === 'add') { const i = hitLayer(p); add.sel = i; panel(); if (i >= 0) { const L = add.layers[i]; act = { k: 'lay', L, ox: p[0] - L.x, oy: p[1] - L.y }; } render(); return; }
      if (tool === 'crop') { const r = crop.r || (crop.r = fitRatio(crop.ratio)), hs = 26 / g.k, c = [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]].findIndex(([a, b]) => Math.hypot(p[0] - a, p[1] - b) < hs * 1.6); act = { k: 'crop', c, p0: p, r0: Object.assign({}, r) }; crop.touched = true; return; }
    });
    function bgBrush(a, b, g) { const sz = bg.size * g.dpr / g.k; const x = bg.mask.getContext('2d'); x.save(); x.globalCompositeOperation = bg.mode === 'keep' ? 'source-over' : 'destination-out'; x.strokeStyle = '#fff'; x.lineWidth = sz; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + .01, b[1]); x.stroke(); x.restore(); makeSubj(); render(); }
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) { if (tool === 'erase' || (tool === 'bg' && bg.mode !== 'move')) { brushAt = scr(e); render(); } return; }
      pts.set(e.pointerId, e);
      if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), ang = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), f = d / pinch.d;
        if (pinch.L) { pinch.L.s = Math.max(.15, Math.min(6, pinch.s * f)); pinch.L.r = pinch.r + ang - pinch.ang; }
        else if (tool === 'bg' && bg.subj && bg.mode === 'move') bg.t.s = Math.max(.2, Math.min(4, pinch.bs * f));
        else { view.z = Math.max(1, Math.min(8, pinch.z * f)); view.px = pinch.px + ((a.clientX + b.clientX) / 2 - pinch.mx); view.py = pinch.py + ((a.clientY + b.clientY) / 2 - pinch.my); if (view.z === 1) { view.px = view.py = 0; } }
        render(); return; }
      if (!act) return; const g = geom(), p = img(e, g);
      if (act.k === 'er') { stroke(er.mask, act.last, p, er.size * g.dpr / g.k, er.mode === 'rub'); act.last = p; brushAt = scr(e); render(); }
      if (act.k === 'bb') { bgBrush(act.last, p, g); act.last = p; brushAt = scr(e); }
      if (act.k === 'mv') { bg.t.dx = act.dx + (e.clientX - act.p0[0]) * g.dpr / g.k; bg.t.dy = act.dy + (e.clientY - act.p0[1]) * g.dpr / g.k; render(); }
      if (act.k === 'lay') { act.L.x = p[0] - act.ox; act.L.y = p[1] - act.oy; render(); }
      if (act.k === 'crop') { const r = crop.r, r0 = act.r0, dx = p[0] - act.p0[0], dy = p[1] - act.p0[1], W = base.width, H = base.height, min = Math.min(W, H) * .08;
        if (act.c < 0) { r.x = Math.max(0, Math.min(W - r0.w, r0.x + dx)); r.y = Math.max(0, Math.min(H - r0.h, r0.y + dy)); }
        else { let x0 = r0.x, y0 = r0.y, x1 = r0.x + r0.w, y1 = r0.y + r0.h; if (act.c % 2 === 0) x0 = Math.min(x1 - min, Math.max(0, x0 + dx)); else x1 = Math.max(x0 + min, Math.min(W, x1 + dx)); if (act.c < 2) y0 = Math.min(y1 - min, Math.max(0, y0 + dy)); else y1 = Math.max(y0 + min, Math.min(H, y1 + dy));
          if (crop.ratio !== 'free') { const [a, b] = crop.ratio.split(':').map(Number), k = a / b, w = x1 - x0, h = w / k; if (act.c < 2) y0 = y1 - h; else y1 = y0 + h; if (y0 < 0 || y1 > H) return; }
          Object.assign(r, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); }
        render(); }
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { if (act && act.k === 'cmp') { cmp = false; render(); } act = null; } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (brushAt) { brushAt = null; render(); } });
  }

  /* ---------- open / close ---------- */
  async function toCanvas(src) {
    if (src instanceof Blob) return PhotoStore.canvas(src, 2048);
    const w = src.naturalWidth || src.videoWidth || src.width, h = src.naturalHeight || src.videoHeight || src.height, k = Math.min(1, 2048 / Math.max(w, h)), c = mk(w * k, h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c;
  }
  async function open(src, o) {
    build(); opts = o || {}; base = await toCanvas(src); hist = []; fut = []; dirty = false; view = { z: 1, px: 0, py: 0 }; resetTool(); bg.kind = 'clear'; bg.mode = 'move'; bg.photo = null;
    $('pstitle').textContent = opts.title || 'ఫోటో స్టూడియో'; $('ps').hidden = false; document.documentElement.style.overflow = 'hidden';
    tool = ''; btns(); setTool(opts.tool || 'enh'); requestAnimationFrame(render);
  }
  let xArm = 0;
  function close() { if (dirty || hist.length) { if (Date.now() - xArm > 3000) { xArm = Date.now(); toast('మార్పులు వద్దా? మళ్లీ ✕ నొక్కండి'); return; } } $('ps').hidden = true; document.documentElement.style.overflow = ''; base = null; opts.onCancel && opts.onCancel(); }
  function done() { commit(); const c = base, cb = opts.onDone; $('ps').hidden = true; document.documentElement.style.overflow = ''; base = null; cb && cb(c); }
  const _t = { state: () => ({ tool, hist: hist.length, w: base && base.width, h: base && base.height, bg: { kind: bg.kind, has: !!bg.subj }, layers: add.layers.length, enh: Object.assign({}, enh) }), base: () => base, er, bg, render };
  window.PhotoStudio = { open, isOpen: () => built && !$('ps').hidden, _t };
  window.PhotoStore = PhotoStore;
})();
