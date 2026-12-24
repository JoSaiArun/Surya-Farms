/* Farm clip bank: the family films short clips once (hens, eggs, buffalo, packing…) and files each under a scene type.
   AI videos then use these real clips instead of drawings wherever a scene matches. Everything stays on the phone (IndexedDB). */
(() => {
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  /* what to film for each scene type, most useful first */
  const SHOTS = [
    ['hens', 'కోళ్లు పొలంలో మేత ఏరుకుంటూ'], ['eggs', 'ట్రేలో / బుట్టలో తాజా గుడ్లు, దగ్గరగా'], ['nest', 'గూటిలో కోడి, గుడ్లు'], ['chicks', 'తల్లి కోడి వెనక కోడిపిల్లలు'],
    ['farm', 'ఫార్మ్ మొత్తం కనిపించేలా, ఫోన్ నెమ్మదిగా తిప్పుతూ'], ['sunrise', 'తెల్లవారుజామున సూర్యోదయం, పొలం'], ['farmer', 'మీరు పనిచేస్తూ – మేత వేయడం, శుభ్రం చేయడం'], ['delivery', 'ట్రేలు ప్యాక్ చేసి బండిలో పెట్టడం'],
    ['phone', 'ఫోన్ లో వాట్సాప్ ఆర్డర్ చూస్తూ (చేతులు మాత్రమే)'], ['cooking', 'గుడ్డు ఆమ్లెట్ / కూర వండుతూ'], ['family', 'కుటుంబం కలిసి భోజనం'], ['dairy', 'గేదెలు, ఆవు మేత తింటూ'],
    ['milk', 'పాలు పితకడం / గిన్నెలో పోయడం'], ['ghee', 'పెరుగు, వెన్న, నెయ్యి కుండలు'], ['village', 'మీ ఊరు, సాయంత్రం దృశ్యం'], ['rain', 'వర్షం పడుతున్నప్పుడు పొలం'],
    ['soil', 'చేతిలో మట్టి, వానపాములు'], ['jeevamrutham', 'జీవామృతం డ్రమ్ లో కలపడం'], ['veg', 'కూరగాయల మొక్కలు, కాయలు'], ['greens', 'ఆకుకూరల మడులు'],
    ['millets', 'చిరుధాన్యాల కంకులు / గింజలు'], ['paddy', 'వరి పొలం గాలికి ఊగుతూ'], ['trees', 'చెట్లు, మొక్క నాటడం'], ['bees', 'పూల మీద తేనెటీగలు'],
    ['grow', 'మొలకెత్తిన విత్తనాలు, చిన్న మొక్కలు'], ['market', 'సంత / దుకాణంలో అమ్మకం'], ['children', 'పిల్లలు కోళ్లకు గింజలు వేస్తూ']];
  const TAGSET = new Set(SHOTS.map(s => s[0]));
  const name = t => window.GenArt ? GenArt.name(t) : t;

  /* ---------- storage ---------- */
  let dbp = null, list = [], subs = [];
  const open = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('sf-clips', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('meta', { keyPath: 'id' }); d.createObjectStore('blob'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const done = t => new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
  const fire = () => subs.forEach(f => { try { f(list); } catch (e) {} });
  const ready = (async () => { try { const d = await open(); list = await req(d.transaction('meta').objectStore('meta').getAll()); list.sort((a, b) => a.added - b.added); } catch (e) { list = []; } fire(); return list; })();
  async function blob(id) { const d = await open(); return req(d.transaction('blob').objectStore('blob').get(id)); }
  async function put(meta, b) { const d = await open(), t = d.transaction(['meta', 'blob'], 'readwrite'); t.objectStore('meta').put(meta); if (b) t.objectStore('blob').put(b, meta.id); await done(t); const i = list.findIndex(m => m.id === meta.id); if (i < 0) list.push(meta); else list[i] = meta; fire(); }
  async function del(id) { const d = await open(), t = d.transaction(['meta', 'blob'], 'readwrite'); t.objectStore('meta').delete(id); t.objectStore('blob').delete(id); await done(t); list = list.filter(m => m.id !== id); fire(); }
  const forTag = tag => list.filter(m => m.tag === tag);
  const meta = id => list.find(m => m.id === id) || null;

  /* ---------- reading a new clip or photo ---------- */
  let persisted = false;
  function frameOf(src, w, h, max) { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
  async function read(f, tag) {
    if (f.size > 400 * 1048576) throw new Error('big');
    if (!persisted && navigator.storage && navigator.storage.persist) { persisted = true; try { await navigator.storage.persist(); } catch (e) {} }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (/^video\//.test(f.type) || /\.(mp4|mov|webm|3gp|mkv)$/i.test(f.name || '')) {
      const url = URL.createObjectURL(f), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      try {
        await new Promise((ok, no) => { v.onloadedmetadata = ok; v.onerror = () => no(new Error('video')); setTimeout(() => no(new Error('video')), 20000); });
        await new Promise(ok => { v.onseeked = ok; v.currentTime = Math.min(1, (v.duration || 2) / 3); setTimeout(ok, 4000); });
        const c = frameOf(v, v.videoWidth, v.videoHeight, 360);
        const b = f.type ? f : new Blob([f], { type: 'video/mp4' });
        return [{ id, tag, type: 'vid', dur: +v.duration.toFixed(2), w: v.videoWidth, h: v.videoHeight, thumb: c.toDataURL('image/jpeg', .72), size: f.size, added: Date.now() }, b];
      } finally { URL.revokeObjectURL(url); v.removeAttribute('src'); v.load(); }
    }
    if (!/^image\//.test(f.type)) throw new Error('type');
    const u = URL.createObjectURL(f), img = new Image();
    try { await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = u; }); } finally { URL.revokeObjectURL(u); }
    const big = frameOf(img, img.naturalWidth, img.naturalHeight, 1920), b = await new Promise(r => big.toBlob(r, 'image/jpeg', .88));
    return [{ id, tag, type: 'img', dur: 0, w: big.width, h: big.height, thumb: frameOf(big, big.width, big.height, 360).toDataURL('image/jpeg', .72), size: b.size, added: Date.now() }, b];
  }
  async function addFiles(files, tag, onP) {
    let ok = 0, bad = 0, big = 0;
    for (let i = 0; i < files.length; i++) { onP && onP(i + 1, files.length); try { const [m, b] = await read(files[i], tag); await put(m, b); ok++; } catch (e) { if (e.message === 'big') big++; else bad++; } }
    return { ok, bad, big };
  }

  /* ---------- which clip goes in which scene (same answer for the AI preview and the studio) ---------- */
  function assign(tags) {
    const used = {}, out = []; let prev = null;
    tags.forEach(tag => {
      const c = TAGSET.has(tag) ? forTag(tag) : [];
      if (!c.length) { out.push(null); prev = null; return; }
      const k = used[tag] || 0; let m = c[k % c.length];
      if (prev && m.id === prev && c.length > 1) { used[tag] = k + 1; m = c[(k + 1) % c.length]; }
      used[tag] = (used[tag] || 0) + 1; out.push({ id: m.id, use: Math.floor(k / c.length), same: prev === m.id }); prev = m.id;
    });
    return out;
  }

  /* ---------- screens ---------- */
  let el = null, focusTag = '', picker = null;
  let cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true; const s = document.createElement('style');
    s.textContent = `.cb{position:fixed;inset:0;z-index:88;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch}
.cbtop{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));background:var(--bg);border-bottom:1px solid var(--line)}
.cbtop b{flex:1;font-family:var(--hf);font-size:20px;font-weight:400}.cbtop small{color:var(--mute);font-weight:700}
.cbx{width:44px;height:44px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;flex:none}
.cbw{max-width:760px;margin:0 auto;padding:12px 14px 48px}
.cbnote{font-size:14px;color:var(--mute);line-height:1.55;margin:6px 0}
.cbtips{background:var(--card);border-radius:14px;padding:8px 12px;margin:10px 0}.cbtips summary{font-weight:700;cursor:pointer;min-height:32px;display:flex;align-items:center}.cbtips ul{margin:6px 0;padding-inline-start:20px;font-size:14px;line-height:1.6}
.cbbar{height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:6px 0 2px}.cbbar i{display:block;height:100%;background:var(--leaf);border-radius:6px}
.cbcard{background:var(--card);border-radius:16px;padding:10px;margin:10px 0;border:2px solid transparent}.cbcard.focus{border-color:var(--sun)}
.cbhd{display:flex;gap:10px;align-items:center}.cbhd img{width:52px;height:52px;border-radius:10px;object-fit:cover;flex:none;background:#3a2a18}.cbhd div{flex:1;min-width:0}.cbhd b{display:block;font-size:16px}.cbhd small{display:block;color:var(--mute);font-size:13px;line-height:1.35}
.cbn{flex:none;min-width:30px;height:30px;border-radius:15px;display:grid;place-items:center;font-weight:800;background:var(--line);color:var(--mute);padding:0 8px}.cbn.ok{background:var(--leaf);color:light-dark(#fff,#10200c)}
.cbclips{display:flex;gap:8px;overflow-x:auto;padding:8px 2px 2px}.cbclip{flex:none;width:78px;height:104px;border-radius:10px;border:0;padding:0;background:#222 center/cover no-repeat;position:relative;color:#fff}
.cbclip span{position:absolute;left:4px;bottom:4px;font-size:11px;font-weight:700;background:rgba(0,0,0,.6);border-radius:6px;padding:1px 5px}
.cbacts{display:flex;gap:8px;margin-top:8px}.cbacts label{flex:1;position:relative;min-height:44px;font-size:15px}.cbacts input{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer}
.cbsheet{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}
.cbsh{background:var(--bg);color:var(--ink);width:100%;max-width:560px;max-height:88vh;overflow-y:auto;border-radius:20px 20px 0 0;padding:14px 14px max(16px,env(safe-area-inset-bottom))}
.cbsh video,.cbsh img.pv{width:100%;max-height:52vh;border-radius:12px;background:#000;display:block}
.cbsh h4{margin:4px 0 10px;font-size:17px}.cbsh select{width:100%;min-height:46px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:15px;padding:0 8px;margin:8px 0}
.cbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;margin:6px 0 12px}.cbgrid .cbclip{width:100%}
.cbbusy{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99;background:#2b1d0f;color:#fff;border-radius:14px;padding:10px 16px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35)}`;
    document.head.append(s);
  }
  const mm = s => { s = Math.round(s); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + ' సె'; };
  const clipBtn = m => `<button class="cbclip" data-clip="${m.id}" style="background-image:url('${m.thumb}')" aria-label="${esc(name(m.tag))} క్లిప్ చూడండి"><span>${m.type === 'vid' ? '▶ ' + mm(m.dur) : 'ఫోటో'}</span></button>`;
  function toast(t, ms) { let b = $('cbbusy'); if (!b) { b = document.createElement('div'); b.id = 'cbbusy'; b.className = 'cbbusy'; document.body.append(b); } b.textContent = t; b.hidden = false; clearTimeout(toast.t); if (ms) toast.t = setTimeout(() => { b.hidden = true; }, ms); }
  function build() {
    css(); el = document.createElement('div'); el.className = 'cb'; el.id = 'cb'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'నా ఫార్మ్ క్లిప్స్');
    el.innerHTML = `<div class="cbtop"><button class="cbx" id="cbx" aria-label="మూసేయి">✕</button><b>🎬 నా ఫార్మ్ క్లిప్స్</b><small id="cbcount"></small></div>
      <div class="cbw"><p class="cbnote">మీ ఫార్మ్ లో ఒక్కసారి చిన్న వీడియోలు తీసి ఇక్కడ పెట్టండి. AI వీడియోలో ఆ సీన్ వచ్చినప్పుడు బొమ్మ బదులు <b>మీ అసలైన వీడియో</b> వస్తుంది – కస్టమర్లకు నమ్మకం, సినిమా లాంటి లుక్. ఒక్కో సీన్ కి 2–3 క్లిప్స్ ఉంటే వీడియోలో అదే క్లిప్ మళ్లీ మళ్లీ రాదు.</p>
      <details class="cbtips"><summary>📷 ఎలా తీయాలి? (చిట్కాలు)</summary><ul>
        <li>ఒక్కో క్లిప్ 5–15 సెకన్లు చాలు.</li><li>ఫోన్ కదపకుండా పట్టుకోండి, లేదా చాలా నెమ్మదిగా తిప్పండి.</li><li>ఉదయం లేదా సాయంత్రం వెలుతురులో తీస్తే అందంగా వస్తుంది. ఎండకు ఎదురుగా తీయకండి.</li>
        <li>రీల్ / స్టేటస్ కోసం ఫోన్ నిలువుగా, YouTube కోసం అడ్డంగా. రెండూ తీస్తే ఇంకా మంచిది.</li><li>కోళ్లు, గుడ్లు దగ్గరగా కూడా తీయండి – చిన్న విషయాలే బాగా ఆకట్టుకుంటాయి.</li><li>వేరే వాళ్ల ముఖం కనిపిస్తే వారి అనుమతి తీసుకోండి.</li></ul></details>
      <p class="cbnote" id="cbprog"></p><div class="cbbar"><i id="cbbar" style="width:0"></i></div><p class="cbnote" id="cbstore"></p>
      <div id="cblist"></div></div>`;
    document.body.append(el);
    $('cbx').onclick = () => close();
    el.addEventListener('change', async e => {
      const inp = e.target.closest('input[data-add]'); if (!inp || !inp.files.length) return;
      const tag = inp.dataset.add, files = [...inp.files]; inp.value = '';
      const r = await addFiles(files, tag, (i, n) => toast(`క్లిప్ సేవ్ అవుతోంది… ${i}/${n}`));
      toast(r.ok ? `${r.ok} క్లిప్స్ "${name(tag)}" లో సేవ్ అయ్యాయి ✓` + (r.bad ? ` · ${r.bad} తెరవలేకపోయాం` : '') + (r.big ? ` · ${r.big} చాలా పెద్దవి (400 MB పైన)` : '') : r.big ? 'ఈ వీడియో చాలా పెద్దది. చిన్న క్లిప్ తీయండి.' : 'ఈ ఫైల్ తెరవలేకపోయాం. ఫోన్ కెమెరాతో తీసిన వీడియో / ఫోటో ఎంచుకోండి.', 4000);
    });
    el.addEventListener('click', e => { const c = e.target.closest('[data-clip]'); if (c) preview(c.dataset.clip); });
  }
  async function storeInfo() { try { const e = await navigator.storage.estimate(), used = list.reduce((a, m) => a + (m.size || 0), 0); $('cbstore').textContent = `క్లిప్స్ ${(used / 1048576).toFixed(0)} MB · ఫోన్ లో ఖాళీ సుమారు ${((e.quota - e.usage) / 1073741824).toFixed(1)} GB. క్లిప్స్ ఈ యాప్ లోనే ఉంటాయి; అసలు వీడియోలు మీ గ్యాలరీలో అలాగే ఉంటాయి.`; } catch (er) {} }
  function render() {
    if (!el || el.hidden) return;
    const have = SHOTS.filter(([t]) => forTag(t).length).length;
    $('cbcount').textContent = `${list.length} క్లిప్స్`; $('cbprog').textContent = `${SHOTS.length} రకాల సీన్లలో ${have} కి క్లిప్స్ ఉన్నాయి. ముందు పై వరుసలోవి (కోళ్లు, గుడ్లు, గూడు…) తీయండి.`; $('cbbar').style.width = (have / SHOTS.length * 100).toFixed(0) + '%';
    $('cblist').innerHTML = SHOTS.map(([t, hint]) => { const c = forTag(t); return `<div class="cbcard${t === focusTag ? ' focus' : ''}" data-tag="${t}"><div class="cbhd"><img data-gt="${t}" alt=""><div><b>${esc(name(t))}</b><small>ఏం తీయాలి: ${esc(hint)}</small></div><span class="cbn${c.length ? ' ok' : ''}">${c.length}</span></div>${c.length ? `<div class="cbclips">${c.map(clipBtn).join('')}</div>` : ''}<div class="cbacts"><label class="b sm pri">📷 ఇప్పుడే తీయండి<input type="file" accept="video/*" capture="environment" data-add="${t}" aria-label="${esc(name(t))} – కెమెరాతో వీడియో తీయండి"></label><label class="b sm">🖼️ గ్యాలరీ నుండి<input type="file" accept="video/*,image/*" multiple data-add="${t}" aria-label="${esc(name(t))} – గ్యాలరీ నుండి ఎంచుకోండి"></label></div></div>`; }).join('');
    if (window.GenArt) { const ims = [...el.querySelectorAll('img[data-gt]')]; let i = 0; const step = () => { const end = Math.min(ims.length, i + 6); for (; i < end; i++) ims[i].src = GenArt.thumb(ims[i].dataset.gt, 104, 104); if (i < ims.length) setTimeout(step, 20); }; step(); }
    storeInfo();
    if (focusTag) { const f = el.querySelector(`[data-tag="${focusTag}"]`); if (f) setTimeout(() => f.scrollIntoView({ block: 'center' }), 60); focusTag = ''; }
  }
  subs.push(() => render());
  function sheet(html) { css(); const s = document.createElement('div'); s.className = 'cbsheet'; s.innerHTML = `<div class="cbsh">${html}</div>`; document.body.append(s); s.addEventListener('click', e => { if (e.target === s) s.remove(); }); return s; }
  async function preview(id) {
    const m = meta(id); if (!m) return; const b = await blob(id); if (!b) return; const url = URL.createObjectURL(b);
    const s = sheet(`${m.type === 'vid' ? `<video src="${url}" controls autoplay playsinline muted loop></video>` : `<img class="pv" src="${url}" alt="">`}
      <label class="cbnote" style="display:block;margin-top:10px">ఈ క్లిప్ ఏ సీన్ కి?<select id="cbmv">${SHOTS.map(([t]) => `<option value="${t}"${t === m.tag ? ' selected' : ''}>${esc(name(t))}</option>`).join('')}</select></label>
      <div class="cbacts"><button class="b" id="cbdel">🗑 తీసేయి</button><button class="b pri" id="cbok">సరే</button></div>`);
    const end = () => { URL.revokeObjectURL(url); s.remove(); };
    s.querySelector('#cbok').onclick = async () => { const t = s.querySelector('#cbmv').value; if (t !== m.tag) { await put(Object.assign({}, m, { tag: t })); toast(`"${name(t)}" కి మార్చాం ✓`, 2500); } end(); };
    s.querySelector('#cbdel').onclick = async () => { if (!confirm('ఈ క్లిప్ తీసేయాలా? (మీ గ్యాలరీలోని అసలు వీడియో అలాగే ఉంటుంది)')) return; await del(id); end(); toast('క్లిప్ తీసేశాం.', 2500); };
    s.addEventListener('click', e => { if (e.target === s) URL.revokeObjectURL(url); });
  }
  /* choose a clip for one scene: its own scene type first, then all others */
  function pick(tag) {
    return new Promise(res => {
      if (picker) picker.remove();
      const mine = forTag(tag), rest = list.filter(m => m.tag !== tag);
      picker = sheet(`<h4>🎬 ఈ సీన్ కి నా క్లిప్ (${esc(name(tag))})</h4>${mine.length ? `<div class="cbgrid">${mine.map(clipBtn).join('')}</div>` : `<p class="cbnote">"${esc(name(tag))}" కి ఇంకా క్లిప్స్ లేవు.</p>`}
        ${rest.length ? `<p class="cbnote"><b>మిగతా క్లిప్స్</b></p><div class="cbgrid">${rest.map(clipBtn).join('')}</div>` : ''}
        <div class="cbacts"><button class="b" id="cbpadd">+ కొత్త క్లిప్ జోడించు</button><button class="b" id="cbpx">మూసేయి</button></div>`);
      const p = picker, fin = v => { p.remove(); if (picker === p) picker = null; res(v); };
      p.addEventListener('click', e => { const c = e.target.closest('[data-clip]'); if (c) { e.stopPropagation(); fin(c.dataset.clip); } else if (e.target === p) fin(null); }, true);
      p.querySelector('#cbpx').onclick = () => fin(null);
      p.querySelector('#cbpadd').onclick = () => { fin(null); openBank(tag); };
    });
  }
  function openBank(tag) {
    if (!el) build(); focusTag = tag || ''; el.hidden = false; document.body.style.overflow = 'hidden'; render();
    try { history.pushState({ cb: 1 }, ''); } catch (e) {}
  }
  function close(fromBack) { if (!el || el.hidden) return; el.hidden = true; if (!document.querySelector('.aiv:not([hidden])')) document.body.style.overflow = ''; if (fromBack !== true && history.state && history.state.cb) try { history.back(); } catch (e) {} }
  addEventListener('popstate', () => { if (picker) { picker.remove(); picker = null; } if (el && !el.hidden && !(history.state && history.state.cb)) close(true); });
  window.ClipBank = { ready, open: openBank, close, pick, assign, blob, meta, forTag, addFiles, del, SHOTS, get list() { return list; }, has: t => forTag(t).length, onChange: f => subs.push(f) };
})();
