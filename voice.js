/* Speak-to-type: a mic button beside every text box. Speech becomes Telugu (or English) text.
   Uses the browser's speech recognition (Chrome on Android: Google's Telugu), or claude.ai's dictation inside the artifact. */
(() => {
  const $ = i => document.getElementById(i);
  const SRC = window.SpeechRecognition || window.webkitSpeechRecognition;
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z"/></svg>';
  const lang = () => { try { return localStorage.getItem('sf-mic-lang') || 'te'; } catch (e) { return 'te'; } };
  let dict = null, cur = null, toastTimer = 0;

  /* ---------- toast with undo ---------- */
  function toast(text, undo, ms) {
    clearTimeout(toastTimer); $('toastt').textContent = text; $('toast').hidden = false;
    const b = $('toastb'); b.hidden = !undo; b.onclick = () => { undo(); hideToast(); };
    if (ms !== 0) toastTimer = setTimeout(hideToast, ms || 6000);
  }
  const hideToast = () => { $('toast').hidden = true; };

  /* ---------- add a mic to every text box ---------- */
  function wants(el) {
    if (el.hasAttribute('data-nomic') || el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('micwrap')) return false;
    if (el.tagName === 'TEXTAREA') return true;
    const t = (el.getAttribute('type') || 'text').toLowerCase();
    return t === 'text' || t === 'search';
  }
  function scan() {
    document.querySelectorAll('input,textarea').forEach(el => {
      if (!wants(el)) return;
      const w = document.createElement('span'); w.className = 'micwrap' + (el.tagName === 'TEXTAREA' ? ' ta' : '');
      const had = document.activeElement === el;
      el.parentNode.insertBefore(w, el); w.append(el);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mic'; b.setAttribute('aria-label', 'మాట్లాడి రాయండి'); b.innerHTML = MIC; w.append(b);
      if (!el.hasAttribute('data-noten')) { const t = document.createElement('button'); t.type = 'button'; t.className = 'tebtn'; t.textContent = 'తె'; t.setAttribute('aria-label', 'ఇంగ్లీష్ ని తెలుగులోకి మార్చండి'); w.append(t); }
      mark(w);
      if (had) el.focus();
    });
  }
  function mark(w) { const el = w.querySelector('input,textarea'); if (el) w.classList.toggle('en', !!w.querySelector('.tebtn') && /[A-Za-z]/.test(el.value)); }
  document.addEventListener('input', e => { const w = e.target.parentNode; if (w && w.classList && w.classList.contains('micwrap')) mark(w); }, true);
  document.addEventListener('click', async e => {
    const t = e.target.closest('.tebtn'); if (!t || !window.TeluguConvert) return; e.preventDefault();
    const w = t.parentNode, el = w.querySelector('input,textarea'), before = el.value; if (!/[A-Za-z]/.test(before)) return;
    t.disabled = true; toast('తెలుగులోకి మారుస్తున్నాం…', null, 0);
    const r = await TeluguConvert.convert(before); t.disabled = false;
    el.value = r.text; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); mark(w);
    const undo = () => { el.value = before; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); mark(w); };
    toast((r.how === 'online' ? 'అనువాదం చేశాం ✓ ' : 'తెలుగులోకి మార్చాం ✓ ') + 'పేర్లు సరిగ్గా రాకపోతే వేలితో సరిచేయండి.', undo, 7000);
  });
  let pend = 0; new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  scan();

  /* ---------- writing into the box ---------- */
  function put(text) {
    if (!cur) return; const el = cur.el;
    el.value = cur.base + text;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const MSG = {
    'not-allowed': 'మైక్ అనుమతి లేదు. Chrome లో పైన తాళం గుర్తు నొక్కి Microphone → Allow చేయండి.',
    'service-not-allowed': 'మైక్ అనుమతి లేదు. Chrome లో పైన తాళం గుర్తు నొక్కి Microphone → Allow చేయండి.',
    not_granted: 'మైక్ అనుమతి లేదు. అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.',
    'no-speech': 'ఏమీ వినిపించలేదు. మైక్ నొక్కి, ఫోన్ దగ్గరగా పెట్టి స్పష్టంగా మాట్లాడండి.',
    network: 'ఇంటర్నెట్ కావాలి. కనెక్షన్ చూసి మళ్లీ ప్రయత్నించండి.', upstream_error: 'ఇంటర్నెట్ కావాలి. కనెక్షన్ చూసి మళ్లీ ప్రయత్నించండి.',
    'audio-capture': 'మైక్ దొరకలేదు. వేరే యాప్ మైక్ వాడుతుందేమో చూడండి.',
    'language-not-supported': 'ఇక్కడ తెలుగు మాట కుదరలేదు. కీబోర్డ్ లోని మైక్ వాడండి ("వివరాలు" లో ఎలాగో చూడండి).',
    unavailable: 'ఇక్కడ మాట్లాడి రాయడం కుదరదు. కీబోర్డ్ లోని మైక్ వాడండి ("వివరాలు" లో ఎలాగో చూడండి).',
    rate_limited: 'కొంచెం ఆగి మళ్లీ నొక్కండి.',
    none: 'ఈ బ్రౌజర్ లో మాట్లాడి రాయడం కుదరదు. ఫోన్ లో Chrome లో తెరవండి, లేదా కీబోర్డ్ లోని మైక్ వాడండి.'
  };
  function finish() {
    if (!cur) return; const c = cur; cur = null; c.b.classList.remove('on'); c.b.setAttribute('aria-label', 'మాట్లాడి రాయండి');
    if (c.err && c.err !== 'aborted' && c.err !== 'stopped' && c.err !== 'viewer_stopped' && c.err !== 'hidden') { if (!c.fin) c.el.value = c.before, c.el.dispatchEvent(new Event('input', { bubbles: true })); toast(MSG[c.err] || 'మళ్లీ ప్రయత్నించండి.', null, 7000); return; }
    if (!c.fin.trim()) { c.el.value = c.before; c.el.dispatchEvent(new Event('input', { bubbles: true })); toast(MSG['no-speech'], null, 5000); return; }
    c.el.value = c.base + c.fin.trim(); c.el.dispatchEvent(new Event('input', { bubbles: true })); c.el.dispatchEvent(new Event('change', { bubbles: true }));
    toast('రాశాం ✓ తప్పు ఉంటే "వెనక్కి" నొక్కండి, లేదా వేలితో సరిచేయండి.', () => { c.el.value = c.before; c.el.dispatchEvent(new Event('input', { bubbles: true })); c.el.dispatchEvent(new Event('change', { bubbles: true })); }, 6000);
  }
  function stop() { if (!cur) return; if (cur.r) { try { cur.r.stop(); } catch (e) { finish(); } } else if (dict) dict.stop().catch(() => finish()); else finish(); }

  function begin(el, b) {
    const area = el.tagName === 'TEXTAREA', before = el.value;
    cur = { el, b, before, fin: '', err: null, base: area && before.trim() ? before.replace(/\s*$/, ' ') : '' };
    b.classList.add('on'); b.setAttribute('aria-label', 'ఆపండి');
    toast('వింటున్నాం… మాట్లాడండి. ఆపడానికి ఎర్ర మైక్ నొక్కండి.', null, 0);
    const L = lang();
    if (dict) { // claude.ai dictation: start straight from the click
      dict.start({ language: L === 'en' ? 'en' : 'te' }).catch(e => { if (cur) { cur.err = e && e.code || 'upstream_error'; finish(); } });
      return;
    }
    if (!SRC) { cur.err = 'none'; finish(); return; }
    const r = new SRC(); cur.r = r;
    r.lang = L === 'en' ? 'en-IN' : 'te-IN'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = ev => { if (!cur) return; let interim = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) cur.fin = (cur.fin + ' ' + t).trim(); else interim += t; } put((cur.fin + ' ' + interim).trim()); };
    r.onerror = ev => { if (cur) cur.err = ev.error; };
    r.onend = () => finish();
    try { r.start(); } catch (e) { cur.err = 'none'; finish(); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.mic'); if (!b) return; e.preventDefault();
    const el = b.parentNode.querySelector('input,textarea'); if (!el) return;
    if (cur) { const same = cur.el === el; stop(); if (same) return; }
    begin(el, b);
  });

  /* ---------- claude.ai dictation, when this page runs there ---------- */
  if (window.claude && window.claude.use) {
    Promise.resolve(window.claude.use('dictation')).then(d => {
      if (!d) return; dict = d;
      d.onPartial(({ text }) => { if (cur && !cur.r && text) put((cur.fin + ' ' + text).trim()); });
      d.onFinal(({ text }) => { if (cur && !cur.r) { cur.fin = (cur.fin + ' ' + text).replace(/\s+/g, ' ').trim(); put(cur.fin); } });
      d.onState(({ state, reason }) => { if (state === 'idle' && cur && !cur.r) { if (reason && reason !== 'stopped' && reason !== 'viewer_stopped') cur.err = reason; finish(); } });
    }).catch(() => {});
  }
})();
