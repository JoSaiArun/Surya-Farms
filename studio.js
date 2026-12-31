/* Surya Farms video studio: photos + videos, Telugu voice-over, background music, captions, render to MP4. */
(() => {
const SF = window.SF, $ = i => document.getElementById(i), { D, esc, LS } = SF;

/* ---------- choices ---------- */
const VOICES = [{ id: 'f1', n: 'ఆడ గొంతు 1', sid: 8 }, { id: 'f2', n: 'ఆడ గొంతు 2', sid: 21 }, { id: 'm1', n: 'మగ గొంతు 1', sid: 38 }, { id: 'm2', n: 'మగ గొంతు 2', sid: 30 }, { id: 'own', n: 'నా సొంత గొంతు' }, { id: 'none', n: 'గొంతు వద్దు' }];
const MORE = []; { let f = 3, m = 3; for (let s = 0; s < 39; s++) { if ([8, 21, 38, 30].includes(s)) continue; MORE.push(s < 24 ? { id: 's' + s, n: 'ఆడ గొంతు ' + (f++), sid: s } : { id: 's' + s, n: 'మగ గొంతు ' + (m++), sid: s }); } }
const isEl = id => /^el:/.test(id || '');
const voiceOf = id => isEl(id) ? { id, n: 'ElevenLabs', sid: id } : VOICES.find(v => v.id === id) || MORE.find(v => v.id === id);
const LOOKS = {
  natural: { n: 'సహజం', f: 'contrast(1.03) saturate(1.06)' },
  warm: { n: 'ఉదయం వెలుగు', f: 'sepia(.12) saturate(1.16) brightness(1.04) contrast(1.04)', tint: 'rgba(255,150,40,.08)', vig: .3 },
  bright: { n: 'ప్రకాశం', f: 'brightness(1.06) contrast(1.08) saturate(1.24)' },
  soft: { n: 'మృదువు', f: 'brightness(1.07) contrast(.93) saturate(1.05)', tint: 'rgba(255,240,220,.07)' },
  vivid: { n: 'రంగుల', f: 'saturate(1.45) contrast(1.1)' },
  cool: { n: 'చల్లని', f: 'saturate(1.08) hue-rotate(-8deg) brightness(1.03)', tint: 'rgba(120,180,255,.06)' },
  vintage: { n: 'పాత కాలం', f: 'sepia(.45) contrast(1.05) saturate(.9)', tint: 'rgba(255,200,120,.08)', vig: .35 },
  bw: { n: 'నలుపు-తెలుపు', f: 'grayscale(1) contrast(1.12)' }
};
{ const F = window.FilmFX; if (F) Object.entries(F.LOOKS).forEach(([k, v]) => { LOOKS[k] = v; }); }
const TANIM = [['pop', 'ఎగిరి'], ['slide', 'కింద నుంచి'], ['fade', 'మెల్లగా'], ['type', 'టైపింగ్'], ['none', 'నేరుగా']];
const TPOS = [['bottom', 'కింద'], ['middle', 'మధ్యలో'], ['top', 'పైన']];
const TCOLS = [['#ffffff', 'తెలుపు'], ['#ffd24a', 'పసుపు'], ['#ffb15c', 'నారింజ'], ['#b8f0a8', 'ఆకుపచ్చ']];
const TRANS = Object.assign({ fade: 'మెల్లగా', slide: 'జారు', zoom: 'జూమ్', cut: 'నేరుగా' }, window.FilmFX ? FilmFX.TRANS : {}, { mix: '🎲 కలగలిపి' });
const TMATS = [['', 'సాదా'], ['gold', '3D బంగారం'], ['ivory', '3D తెలుపు'], ['sun', '3D పసుపు'], ['silver', '3D వెండి'], ['red', '3D ఎరుపు'], ['leaf', '3D ఆకు'], ['neon', 'నియాన్']];
const cine = () => ST.gfx !== 'art' && !!window.CineLib && !!window.FilmFX;
const TEXTS = { auto: 'ఆటో', band: 'పెద్ద మాట', sub: 'ఉపశీర్షికలు', none: 'మాటలు వద్దు' };
const SPEEDS = { slow: 1.12, normal: 1, fast: 0.9 };
const FMTS = { story: ['రీల్ / స్టేటస్', '9:16'], square: ['పోస్ట్', '1:1'], wide: ['YouTube', '16:9'] };

/* ---------- ready video plans ---------- */
const PLANS = [
  { id: 'intro', n: 'మా ఫార్మ్ పరిచయం', e: 'Farm intro · 40 సె', music: 'raga', look: 'warm', s: [
    { k: 'intro', cap: '{farm}', say: 'నమస్తే! {farm} కి స్వాగతం.' },
    { k: 'm', hint: 'పొలం, షెడ్డు మొత్తం కనిపించేలా వీడియో', cap: 'మా పొలం, మా కోళ్లు', say: '{town} లో మా చిన్న పొలంలో, {hens} కి పైగా నాటు కోళ్లను సహజంగా పెంచుతున్నాం.' },
    { k: 'm', hint: 'కోళ్లు బయట తిరుగుతూ మేస్తున్న వీడియో', cap: 'స్వేచ్ఛగా తిరిగే కోళ్లు', say: 'మా కోళ్లు రోజంతా బయట స్వేచ్ఛగా తిరుగుతూ, గింజలు, ఆకుకూరలు తింటాయి.' },
    { k: 'm', hint: 'చేతులతో గుడ్లు సేకరిస్తున్న వీడియో (దగ్గరగా)', cap: 'ప్రతిరోజూ తాజా గుడ్లు', say: 'ప్రతిరోజూ ఉదయం తాజా గుడ్లను చేతులతో జాగ్రత్తగా సేకరిస్తాం.' },
    { k: 'm', hint: 'గుడ్లు ట్రేలలో పెడుతున్న ఫోటో లేదా వీడియో', cap: 'జాగ్రత్తగా ప్యాకింగ్', say: 'పగలకుండా ట్రేలలో ప్యాక్ చేసి, ఆంధ్రప్రదేశ్, తెలంగాణ అంతటా పంపిస్తాం.' },
    { k: 'outro', cap: 'ఇప్పుడే ఆర్డర్ చేయండి', say: 'ఆర్డర్ కోసం ఇప్పుడే కాల్ లేదా వాట్సాప్ చేయండి. {phone}.' }] },
  { id: 'daily', n: 'ఈరోజు తాజా గుడ్లు', e: 'Daily status · 20 సె', music: 'village', look: 'bright', s: [
    { k: 'm', hint: 'ఈరోజు గుడ్ల ట్రే ఫోటో (వెలుతురులో)', cap: 'ఈరోజు తాజా గుడ్లు', say: 'ఈరోజు ఉదయం సేకరించిన తాజా నాటు కోడి గుడ్లు సిద్ధంగా ఉన్నాయి.' },
    { k: 'm', hint: 'గుడ్ల దగ్గరి ఫోటో / వీడియో', cap: '{price}', say: '{price}' },
    { k: 'outro', cap: 'ఇప్పుడే ఆర్డర్ చేయండి', say: 'కావాల్సిన వారు ఇప్పుడే వాట్సాప్ చేయండి. {phone}.' }] },
  { id: 'how', n: 'కోళ్లను ఎలా పెంచుతాం?', e: 'YouTube · 60 సె', music: 'calm', look: 'natural', s: [
    { k: 'intro', cap: 'మా కోళ్లను ఎలా పెంచుతాం?', say: 'నమస్తే! ఈ వీడియోలో మా నాటు కోళ్లను ఎలా పెంచుతామో చూపిస్తాం.' },
    { k: 'm', hint: 'ఉదయం కోళ్లను షెడ్డు నుండి బయటకు వదులుతున్న వీడియో', cap: 'ఉదయం: బయటకు', say: 'ఉదయాన్నే కోళ్లను షెడ్డు నుండి బయటకు వదులుతాం. రోజంతా పొలంలో తిరుగుతాయి.' },
    { k: 'm', hint: 'దాణా / గింజలు వేస్తున్న వీడియో (మీరు నిజంగా పెట్టేదే చెప్పండి)', cap: 'మా దాణా', say: 'వాటికి గింజలు, ఆకుకూరలు, శుభ్రమైన నీళ్లు ఇస్తాం.' },
    { k: 'm', hint: 'శుభ్రమైన షెడ్డు, నీళ్ల పాత్రలు', cap: 'శుభ్రత ముఖ్యం', say: 'షెడ్డు, నీళ్ల పాత్రలు ప్రతిరోజూ శుభ్రం చేస్తాం.' },
    { k: 'm', hint: 'గడ్డితో గుడ్లు పెట్టే గూళ్లు', cap: 'గుడ్లు పెట్టే చోటు', say: 'కోళ్లు గుడ్లు పెట్టడానికి గడ్డితో మెత్తటి గూళ్లు ఏర్పాటు చేశాం.' },
    { k: 'm', hint: 'గుడ్లు సేకరిస్తున్న వీడియో', cap: 'తాజా గుడ్లు', say: 'ఇలా సహజంగా పెరిగిన కోళ్ల గుడ్లనే మీకు పంపిస్తాం.' },
    { k: 'outro', cap: 'మా నంబర్ సేవ్ చేసుకోండి', say: 'మా వీడియోలు నచ్చితే మా నంబర్ సేవ్ చేసుకోండి. ఆర్డర్ కోసం {phone}.' }] },
  { id: 'delivery', n: 'ప్యాకింగ్ & డెలివరీ', e: 'Delivery · 30 సె', music: 'happy', look: 'bright', s: [
    { k: 'm', hint: 'ఆర్డర్ కోసం ట్రేలు సిద్ధం చేస్తున్న వీడియో', cap: 'ఆర్డర్ సిద్ధం', say: 'మీ ఆర్డర్ రాగానే తాజా గుడ్లను ఎంచుకుంటాం.' },
    { k: 'm', hint: 'ప్యాక్ చేస్తున్న వీడియో', cap: 'పగలకుండా ప్యాకింగ్', say: 'ప్రయాణంలో పగలకుండా గట్టిగా ప్యాక్ చేస్తాం.' },
    { k: 'm', hint: 'బస్సు / కొరియర్ కి ఇస్తున్న వీడియో', cap: 'ఈరోజే పంపిస్తాం', say: 'బస్సు లేదా కొరియర్ ద్వారా మీ ఊరికి పంపిస్తాం.' },
    { k: 'outro', cap: 'AP & తెలంగాణ అంతటా', say: 'ఆంధ్రప్రదేశ్, తెలంగాణ ఎక్కడ ఉన్నా ఆర్డర్ చేయండి. {phone}.' }] },
  { id: 'why', n: 'నాటు గుడ్లు ఎందుకు?', e: 'Explain · 40 సె', music: 'raga', look: 'natural', s: [
    { k: 'intro', cap: 'నాటు కోడి గుడ్లు ఎందుకు?', say: 'నాటు కోడి గుడ్లకు, మామూలు గుడ్లకు తేడా ఏమిటి? చూద్దాం.' },
    { k: 'm', hint: 'కోళ్లు బయట తిరుగుతున్న వీడియో', cap: 'బయట తిరిగే కోళ్లు', say: 'నాటు కోళ్లు బోనులో కాకుండా బయట తిరుగుతూ పెరుగుతాయి.' },
    { k: 'm', hint: 'గుడ్ల దగ్గరి ఫోటో', cap: 'చిన్న గుడ్డు, గొప్ప రుచి', say: 'ఈ గుడ్లు కొంచెం చిన్నగా ఉన్నా, రుచి ప్రత్యేకంగా ఉంటుంది.' },
    { k: 'm', hint: 'పగలగొట్టిన గుడ్డు – పచ్చసొన (మీ గుడ్లలో నిజంగా ఇలా ఉంటేనే ఈ మాట వాడండి)', cap: 'ముదురు పచ్చసొన', say: 'పచ్చసొన రంగు ముదురుగా ఉంటుంది. మా కోళ్లు తినే ఆకుకూరలు, గింజల వల్లే అది.' },
    { k: 'outro', cap: 'ఇప్పుడే ఆర్డర్ చేయండి', say: 'సహజమైన నాటు కోడి గుడ్ల కోసం {farm} కి కాల్ చేయండి. {phone}.' }] },
  { id: 'milk', n: 'త్వరలో పాలు', e: 'Dairy soon · 30 సె', music: 'nature', look: 'warm', s: [
    { k: 'm', hint: 'గేదెలు, ఆవు వీడియో', cap: 'మా గేదెలు, ఆవు', say: 'మా ఫార్మ్ లో గేదెలను, ఆవును కూడా ప్రేమగా పెంచుతున్నాం.' },
    { k: 'm', hint: 'పచ్చి గడ్డి వేస్తున్న వీడియో', cap: 'పచ్చి మేత', say: 'వాటికి పచ్చి మేత, శుభ్రమైన నీళ్లు ఇస్తాం.' },
    { k: 'm', hint: 'పాల క్యాన్ / పాలు పితకడం', cap: 'త్వరలో పాలు, పెరుగు, నెయ్యి', say: 'త్వరలో {town} చుట్టుపక్కల స్వచ్ఛమైన పాలు, పెరుగు, నెయ్యి అందిస్తాం.' },
    { k: 'outro', cap: 'ముందుగా పేరు ఇవ్వండి', say: 'ముందుగా పేరు నమోదు చేసుకోవడానికి వాట్సాప్ లో పాలు అని పంపండి. {phone}.' }] },
  { id: 'fest', n: 'పండుగ శుభాకాంక్షలు', e: 'Festival · 20 సె', music: 'festive', look: 'warm', s: [
    { k: 'fest', cap: '{greet}', say: '{farm} కుటుంబం తరఫున మీకు, మీ కుటుంబానికి {greet}!' },
    { k: 'm', hint: 'కుటుంబం / ఫార్మ్ ఫోటో', cap: '{greet}', say: 'ఈ పండుగ మీ ఇంట్లో ఆనందం, ఆరోగ్యం నింపాలని కోరుకుంటున్నాం.' },
    { k: 'outro', cap: 'పండుగకు తాజా గుడ్లు', say: 'పండుగకు తాజా నాటు కోడి గుడ్ల కోసం ఇప్పుడే ఆర్డర్ చేయండి. {phone}.' }] },
  { id: 'free', n: 'నా సొంత వీడియో', e: 'Blank · మీ ఇష్టం', music: 'village', look: 'natural', s: [
    { k: 'intro', cap: '{farm}', say: '' }, { k: 'm', hint: 'మీకు నచ్చిన ఫోటో / వీడియో', cap: '', say: '' }, { k: 'outro', cap: 'ఇప్పుడే ఆర్డర్ చేయండి', say: '' }] }
];
const KIND = { intro: 'మొదటి కార్డు', outro: 'చివరి కార్డు', fest: 'పండుగ కార్డు', m: 'ఫోటో / వీడియో', g: 'AI బొమ్మ' };
const isG = sc => sc.kind === 'g', GA = () => window.GenArt;

/* ---------- state ---------- */
const ST = Object.assign({ plan: 'intro', fmt: 'story', look: 'warm', trans: 'fade', text: 'auto', voice: 'f1', speed: 'normal', music: 'raga', mvol: 0.45, wm: true, orig: true, hd: false, fest: SF.defFest(), tfont: 'Ramabhadra', tcol: '#ffffff', tanim: 'pop', tpos: 'bottom', tmat: '', gfx: 'cine', film: [], hq: true, sfx: true, sfxv: 0.5, safe: true }, LS.get('sf-studio-v1', {}));
let scenes = [], uid = 0, ownMusic = null, busy = false, stopFlag = false, focus = 0, recNow = false;
let curTL = null, tlDirty = true, playT = 0, sHT = 0, sLast = null, sLock = false, prepT = 0, prepping = false, ready0 = false;
const SH = [], SFUT = [];
const save = () => { LS.set('sf-studio-v1', ST); edited(); };
const persistScenes = () => LS.set('sf-studio-scenes-v2', { plan: ST.plan, s: scenes.map(s => ({ kind: s.kind, hint: s.hint, tc: s.tc, ts: s.ts, cap: s.cap, say: s.say, ec: s.ec, es: s.es, sec: s.sec, spd: s.spd, look: s.look, tag: s.tag, pr: s.pr, clip: s.clip || null, cine: s.cine || null, amb: s.amb || '', vo: s.vo || '' })) });
const saveScenes = () => { persistScenes(); edited(); };
function mk(s) { return { id: ++uid, kind: s.kind || s.k, hint: s.hint || '', tc: s.tc != null ? s.tc : s.cap || '', ts: s.ts != null ? s.ts : s.say || '', cap: s.ec ? s.cap : '', say: s.es ? s.say : '', ec: !!s.ec, es: !!s.es, sec: s.sec || 4, start: 0, end: 0, fit: 'auto', motion: 'auto', vol: 0.6, spd: s.spd || 1, look: s.look || '', tag: s.tag || 'farm', cine: s.cine || null, amb: s.amb || '', vo: s.vo || '', pr: s.pr || '', clip: s.clip || null, media: null, own: null }; }
/* every edit: remember it for undo, refresh the timeline, prepare voices in the background */
function sSig() { return JSON.stringify(ST) + JSON.stringify(scenes.map(s => [s.id, s.kind, s.cap, s.say, s.ec, s.es, s.tc, s.ts, s.sec, s.start, s.end, s.fit, s.motion, s.vol, s.spd, s.look, s.tag, s.clip, s.cine, s.amb, s.media ? s.media.thumb.length + s.media.type : 0, !!s.own])); }
function sSnap() { return { sig: sSig(), st: JSON.stringify(ST), sc: scenes.map(x => Object.assign({}, x)), f: focus }; }
function edited() {
  tlDirty = true; clearTimeout(sHT);
  sHT = setTimeout(() => {
    if (!ready0) return;
    if (!sLock) { const n = sSnap(); if (!sLast || n.sig !== sLast.sig) { if (sLast) { SH.push(sLast); if (SH.length > 40) SH.shift(); SFUT.length = 0; } sLast = n; sBtns(); } }
    if (vis()) { renderStrip(); prepVoices(); }
  }, 350);
}
function sBtns() { const u = $('sundo'), r = $('sredo'); if (u) u.disabled = !SH.length; if (r) r.disabled = !SFUT.length; }
function sRestore(n) { sLock = true; Object.assign(ST, JSON.parse(n.st)); LS.set('sf-studio-v1', ST); scenes = n.sc.map(x => Object.assign({}, x)); focus = Math.min(n.f, scenes.length - 1); persistScenes(); tlDirty = true; renderPlans(); renderControls(); renderScenes(); sLast = n; sLock = false; sBtns(); renderStrip(); }
function usePlan(id, keep) {
  const p = PLANS.find(x => x.id === id) || PLANS[0], old = keep ? scenes.filter(s => s.media && s.kind === 'm').map(s => s) : [];
  ST.plan = p.id; ST.music = p.music; ST.look = p.look; save();
  scenes = p.s.map(mk); let i = 0;
  scenes.forEach(s => { if (s.kind === 'm' && old[i]) { const o = old[i++]; Object.assign(s, { media: o.media, start: o.start, end: o.end, fit: o.fit }); } });
  while (i < old.length) { const o = old[i++], s = mk({ k: 'm', cap: '', say: '' }); Object.assign(s, { media: o.media, start: o.start, end: o.end, fit: o.fit }); const oi = scenes.findIndex(x => x.kind === 'outro'); scenes.splice(oi < 0 ? scenes.length : oi, 0, s); }
  saveScenes();
}
{ const saved = LS.get('sf-studio-scenes-v2', null); if (saved && saved.s && saved.s.length) { ST.plan = saved.plan || ST.plan; scenes = saved.s.map(mk); } else usePlan(ST.plan); }

/* ---------- text helpers ---------- */
const DIG = ['సున్నా', 'ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది'];
const phoneWords = () => { const p = SF.ph(); return p.length === 10 ? [p.slice(0, 5), p.slice(5)].map(g => [...g].map(d => DIG[+d]).join(' ')).join(', ') : D.phone; };
const priceSay = () => D.tray ? `ఒక ట్రే, అంటే ముప్పై గుడ్లు, ${D.tray} రూపాయలు.` : D.dozen ? `డజను గుడ్లు ${D.dozen} రూపాయలు.` : D.egg ? `ఒక్కో గుడ్డు ${D.egg} రూపాయలు.` : 'ధర కోసం మాకు కాల్ చేయండి.';
const greet = () => (SF.FEST[ST.fest] || SF.FEST.sankranti).g;
function expand(s, spoken) {
  const v = { farm: D.farm, product: D.product, owner: D.owner, town: SF.town(), hens: D.hens || '300', phone: SF.phFmt(), price: spoken ? priceSay() : SF.priceLine(), greet: greet() };
  return String(s || '').replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);
}
const digitWords = g => [...g].map(d => DIG[+d]).join(' ');
function fill(s, voice) { // voice=true: text for the speech engine
  let out = expand(s, voice);
  if (!voice) return out;
  out = out.replace(/\u200c/g, '').replace(/₹\s?(\d+)/g, '$1 రూపాయలు').replace(/(\+?91[\s-]?)?(\d[\d\s-]{8,13}\d)/g, (m, cc, num) => { const d = num.replace(/\D/g, ''); return d.length === 10 ? digitWords(d.slice(0, 5)) + ', ' + digitWords(d.slice(5)) : m; });
  return out;
}
const capOf = sc => sc.ec ? sc.cap : expand(sc.tc, false), sayOf = sc => sc.es ? sc.say : expand(sc.ts, true);
const fmtT = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- audio graph (one context for the whole session) ---------- */
let AC = null, G = null;
function graph(AC, out) {
  const master = AC.createGain(), lim = AC.createDynamicsCompressor();
  master.gain.value = 0.62; lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.15;
  master.connect(lim); lim.connect(out);
  const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 85;
  const lo = AC.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 200; lo.gain.value = -2;
  const pres = AC.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3200; pres.Q.value = 0.9; pres.gain.value = 3;
  const air = AC.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = 2;
  const vc = AC.createDynamicsCompressor(); vc.threshold.value = -24; vc.ratio.value = 3.5; vc.attack.value = 0.004; vc.release.value = 0.18; vc.knee.value = 8;
  const vg = AC.createGain(); vg.gain.value = 1;
  hp.connect(lo); lo.connect(pres); pres.connect(air); air.connect(vc); vc.connect(vg); vg.connect(master);
  return { master, lim, voiceIn: hp };
}
function audio() {
  if (AC) return AC;
  AC = new (window.AudioContext || window.webkitAudioContext)();
  const dest = AC.createMediaStreamDestination(), mon = AC.createGain(), q = graph(AC, dest); q.lim.connect(mon); mon.connect(AC.destination);
  G = { master: q.master, dest, mon, voiceIn: q.voiceIn };
  return AC;
}
let playing = null;
function stopSound() { if (playing) { try { playing.stop(); } catch (e) {} playing = null; } }
function play(buf, toVoice) { const ac = audio(); stopSound(); const s = ac.createBufferSource(); s.buffer = buf; s.connect(toVoice ? G.voiceIn : G.master); s.start(); playing = s; return s; }

/* ---------- voices ---------- */
const vcache = new Map();
let ttsShown = false;
function ttsProgress(p) { const el = $('svprog'); el.hidden = p >= 1; el.value = p; say('svnote', p >= 1 ? 'గొంతు సిద్ధం ✓' : `గొంతు ఫైల్స్ డౌన్లోడ్ అవుతున్నాయి… ${Math.round(p * 100)}% (మొదటిసారి మాత్రమే, సుమారు 32 MB)`); }
const vflight = new Map();
/* a scene can have its own speaker, so two people can talk to each other */
const VO = [['', 'ఆటో (అందరికీ ఒకటే గొంతు)'], ['f', '👩 ఆడ గొంతు'], ['m', '👨 మగ గొంతు'], ['f2', '👧 ఇంకో ఆడ గొంతు'], ['m2', '👴 ఇంకో మగ గొంతు']];
const sexOf = id => /^f/.test(id) ? 'f' : /^m/.test(id) ? 'm' : /^s\d/.test(id) ? (+id.slice(1) < 24 ? 'f' : 'm') : '';
function vOf(sc) { const v = ST.voice, w = sc && sc.vo; if (!w || v === 'own' || v === 'none') return v; const g = w[0], two = w.length > 1;
  if (isEl(v)) { const L = Eleven.get().voices || [], gg = q => /^f/i.test(q.g) ? 'f' : /^m/i.test(q.g) ? 'm' : '', cur = L.find(q => q.id === v.slice(3)), own = cur && gg(cur) === g; if (own && !two) return v; const c = L.filter(q => gg(q) === g && !(own && q.id === cur.id)); return c.length ? 'el:' + c[two && !own ? Math.min(1, c.length - 1) : 0].id : v; }
  const base = sexOf(v) === g ? v : g + '1'; return two ? (base === g + '2' ? g + '1' : g + '2') : base; }
const elKey = (text, v) => (v || ST.voice) + '|' + (Eleven.get().mood || '') + '|' + text;
function vkey(sc) { const text = fill(sayOf(sc), true).trim(); if (!text) return null; const V = vOf(sc); if (isEl(V)) return { key: elKey(text, V), text, sid: 0, el: V.slice(3) }; const v = voiceOf(V) || VOICES[0]; return { key: v.sid + '|' + ST.speed + '|' + text, text, sid: v.sid }; }
function cachedVoice(sc) { if (ST.voice === 'none') return null; if (ST.voice === 'own') return sc.own || null; const k = vkey(sc); return k && vcache.get(k.key) || null; }
async function voiceBuf(sc) {
  if (ST.voice === 'none') return null;
  if (ST.voice === 'own') return sc.own || null;
  const k = vkey(sc); if (!k) return null;
  if (vcache.has(k.key)) return vcache.get(k.key);
  if (!vflight.has(k.key)) vflight.set(k.key, (async () => {
    if (k.el) { const mp3 = await Eleven.speak(k.text, k.el, Eleven.get().mood || ''), b = await audio().decodeAudioData(await mp3.arrayBuffer()); vcache.set(k.key, b); return b; }
    if (!window.TeluguTTS) throw new Error('voice engine missing');
    if (!TeluguTTS.isReady()) { ttsShown = true; await TeluguTTS.init('tts/', ttsProgress); }
    const { rate, pcm } = await TeluguTTS.speak(k.text, k.sid, SPEEDS[ST.speed] || 1);
    if (!pcm.length) return null;
    const b = new AudioBuffer({ length: pcm.length, sampleRate: rate, numberOfChannels: 1 }); b.copyToChannel(pcm, 0); vcache.set(k.key, b);
    return b;
  })().finally(() => vflight.delete(k.key)));
  return vflight.get(k.key);
}
/* make every scene's voice in the background (only once the voice files are on the phone) */
function prepVoices() { clearTimeout(prepT); prepT = setTimeout(doPrep, 900); }
async function doPrep() {
  if (busy || prepping || !vis() || ST.voice === 'own' || ST.voice === 'none' || isEl(ST.voice) || !window.TeluguTTS) return;
  if (!TeluguTTS.isReady() && !(await TeluguTTS.isCached())) return;
  prepping = true; let made = 0;
  try {
    for (const sc of scenes) {
      if (busy || !vis()) break;
      const k = vkey(sc); if (!k || vcache.has(k.key)) { markVoice(sc); continue; }
      markVoice(sc, 'గొంతు తయారవుతోంది…');
      await voiceBuf(sc); made++; markVoice(sc);
    }
  } catch (e) {} finally { prepping = false; }
  if (made) { tlDirty = true; renderStrip(); idleInfo(); renderControls(); }
}
function markVoice(sc, txt) { const n = document.querySelector(`[data-id="${sc.id}"] [data-vnote]`); if (!n) return; const b = cachedVoice(sc); n.textContent = txt || (b && ST.voice !== 'own' ? `గొంతు సిద్ధం ✓ ${b.duration.toFixed(1)} సె` : ''); }
function cleanRec(buf) { // trim silence, normalise
  const d = buf.getChannelData(0), sr = buf.sampleRate, th = 0.02; let a = 0, b = d.length - 1;
  while (a < d.length && Math.abs(d[a]) < th) a++; while (b > a && Math.abs(d[b]) < th) b--;
  a = Math.max(0, a - Math.round(sr * 0.12)); b = Math.min(d.length - 1, b + Math.round(sr * 0.2));
  const out = new AudioBuffer({ length: Math.max(1, b - a), sampleRate: sr, numberOfChannels: 1 }), o = out.getChannelData(0); let pk = 0;
  for (let i = a; i < b; i++) pk = Math.max(pk, Math.abs(d[i]));
  const g = pk > 0 ? 0.9 / pk : 1; for (let i = a; i < b; i++) o[i - a] = d[i] * g;
  return out;
}

/* ---------- media ---------- */
const hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none'; document.body.append(hold);
const seek = (el, t) => new Promise(ok => { let d = false; const f = () => { if (d) return; d = true; el.removeEventListener('seeked', f); ok(); }; el.addEventListener('seeked', f); el.currentTime = Math.max(0, t); setTimeout(f, 2000); });
function grab(src, w, h, max) { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
async function loadMedia(file) {
  if (/^video\//.test(file.type)) {
    const url = URL.createObjectURL(file), el = document.createElement('video');
    el.src = url; el.muted = true; el.playsInline = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); hold.append(el);
    await new Promise((ok, no) => { el.onloadedmetadata = ok; el.onerror = () => no(new Error('video')); });
    await seek(el, Math.min(0.4, el.duration / 3));
    const still = grab(el, el.videoWidth, el.videoHeight, 720);
    return { type: 'vid', el, url, w: el.videoWidth, h: el.videoHeight, dur: el.duration, still, thumb: grab(still, still.width, still.height, 200).toDataURL('image/jpeg', .7) };
  }
  if (!/^image\//.test(file.type)) throw new Error('type');
  const u = URL.createObjectURL(file), img = new Image();
  await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = u; });
  const cv = grab(img, img.naturalWidth, img.naturalHeight, 2200); URL.revokeObjectURL(u);
  return { type: 'img', cv, w: cv.width, h: cv.height, thumb: grab(cv, cv.width, cv.height, 200).toDataURL('image/jpeg', .7) };
}
function attach(sc, m) { sc.media = m; if (m.type === 'vid') { sc.start = 0; sc.end = Math.min(m.dur, Math.max(4, Math.min(8, sayOf(sc) ? fill(sayOf(sc), true).length / 12 + 1 : 6))); } }
async function updStill(sc) { const m = sc.media; if (!m || m.type !== 'vid') return; await seek(m.el, sc.start + 0.05); m.still = grab(m.el, m.w, m.h, 720); m.thumb = grab(m.still, m.still.width, m.still.height, 200).toDataURL('image/jpeg', .7); const im = document.querySelector(`[data-id="${sc.id}"] .slot img`); if (im) im.src = m.thumb; idle(); }

/* ---------- drawing ---------- */
const dims = () => { const hd = ST.hd; return ST.fmt === 'wide' ? (hd ? [1920, 1080] : [1280, 720]) : ST.fmt === 'square' ? (hd ? [1080, 1080] : [720, 720]) : (hd ? [1080, 1920] : [720, 1280]); };
const baseWH = () => ST.fmt === 'wide' ? [1920, 1080] : ST.fmt === 'square' ? [1080, 1080] : [1080, 1920];
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const tiny = document.createElement('canvas'), mid = document.createElement('canvas');
function backdrop(x, src, sw, sh, W, H) {
  const tw = 120, th = Math.max(40, Math.round(120 * H / W));
  if (tiny.width !== tw || tiny.height !== th) { tiny.width = tw; tiny.height = th; }
  const t = tiny.getContext('2d'), s = Math.max(tw / sw, th / sh) * 1.25;
  t.filter = 'blur(7px) saturate(1.15)'; t.drawImage(src, (tw - sw * s) / 2, (th - sh * s) / 2, sw * s, sh * s); t.filter = 'none';
  x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(tiny, 8, 8, tw - 16, th - 16, 0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, W, H); x.restore();
}
function motion(sc, idx, k) {
  const m = sc.motion === 'auto' ? ['in', 'right', 'out', 'left'][idx % 4] : sc.motion, e = ease(k) * 0.35 + k * 0.65;
  return m === 'in' ? { z: 1.02 + 0.1 * e, px: 0 } : m === 'out' ? { z: 1.12 - 0.1 * e, px: 0 } : m === 'left' ? { z: 1.1, px: 0.6 - 1.2 * e } : m === 'right' ? { z: 1.1, px: -0.6 + 1.2 * e } : { z: 1, px: 0 };
}
function fitMode(sc, sw, sh, W, H) { if (sc.fit !== 'auto') return sc.fit; const a = sw / sh, f = W / H; return Math.max(a / f, f / a) > 1.3 ? 'fit' : 'fill'; }
function drawMedia(x, sc, src, sw, sh, W, H, mp) {
  const L = LOOKS[sc.look || ST.look] || LOOKS.natural;
  x.save(); x.filter = L.f;
  if (fitMode(sc, sw, sh, W, H) === 'fill') { const s = Math.max(W / sw, H / sh) * mp.z, dw = sw * s, dh = sh * s; x.drawImage(src, (W - dw) / 2 + mp.px * (dw - W) / 2, (H - dh) / 2, dw, dh); }
  else { backdrop(x, src, sw, sh, W, H); const s = Math.min(W / sw, H / sh) * (0.97 + (mp.z - 1) * 0.4), dw = sw * s, dh = sh * s; x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect((W - dw) / 2 - 6, (H - dh) / 2 - 6, dw + 12, dh + 12); x.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh); }
  x.restore();
  if (L.bl) FilmFX.blend(x, L, W, H);
  if (L.tint) { x.fillStyle = L.tint; x.fillRect(0, 0, W, H); }
  if (L.vig) { const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${L.vig})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
}
function shadeBand(x, W, H, top, h, up) { const g = x.createLinearGradient(0, top, 0, top + h); g.addColorStop(up ? 1 : 0, 'rgba(0,0,0,0)'); g.addColorStop(up ? 0 : 1, 'rgba(0,0,0,.62)'); x.fillStyle = g; x.fillRect(0, top, W, h); }
const easeBack = k => { k = Math.min(1, Math.max(0, k)); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const gseg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('te', { granularity: 'grapheme' }) : null;
const graphemes = t => gseg ? Array.from(gseg.segment(t), q => q.segment) : Array.from(t);
function capText(x, W, H, L0, size, by, u) { // big caption with the chosen font, colour and animation
  const fam = SF.famCss(ST.tfont || 'Ramabhadra'), fw = SF.fontW(ST.tfont || 'Ramabhadra'), A = ST.tanim || 'pop', lh = 1.24, bh = L0.length * size * lh;
  const k = Math.min(1, Math.max(0, u - 0.15) / (A === 'type' ? 1.3 : 0.5));
  let a = 1, z = 1, dy = 0, L = L0;
  if (A === 'fade') a = ease(k); else if (A === 'pop') { a = Math.min(1, k * 2.5); z = 0.55 + 0.45 * easeBack(k); } else if (A === 'slide') { a = ease(k); dy = (1 - ease(k)) * 80; }
  else if (A === 'type') { const g = graphemes(L0.join('\n')), n = Math.ceil(g.length * k); L = g.slice(0, n).join('').split('\n'); a = n ? 1 : 0; }
  if (a <= 0) return bh;
  const cy = by + bh / 2; x.save(); x.globalAlpha *= a; x.translate(W / 2, cy + dy); x.scale(z, z); x.translate(-W / 2, -cy);
  if (ST.tmat && window.PosterPro && A !== 'type') PosterPro.put(x, PosterPro.solid(L, size, fam, fw, lh, ST.tmat, 'center', { K: .8 }), W / 2, by); else SF.lines(x, L, size, fam, fw, W / 2, by, lh, ST.tcol || '#ffffff', null, 1);
  x.restore();
  return bh;
}
const plainT = t => String(t || '').replace(/[\s.,!?…–-]+/g, '');
function overlay(x, W, H, seg, u, noCap) {
  const sc = seg.sc, wide = W > H, story = H > W * 1.4, sf = ST.safe && story, cap = noCap ? '' : fill(capOf(sc), false).trim();
  const style = ST.text === 'auto' ? (seg.voice && ST.voice !== 'none' ? 'both' : 'band') : ST.text;
  const fam = SF.famCss(ST.tfont || 'Ramabhadra'), fw = SF.fontW(ST.tfont || 'Ramabhadra');
  if (style === 'band' && cap) {
    const pos = ST.tpos || 'bottom';
    const f = SF.fit(x, cap, fam, fw, story ? 92 : wide ? 78 : 80, W - (wide ? 400 : 120), 2), bh = f.L.length * f.s * 1.24;
    const by = pos === 'top' ? (sf ? 330 : ST.wm ? (story ? 150 : 110) : 70) : pos === 'middle' ? H / 2 - bh / 2 : H - (sf ? 520 : story ? 300 : wide ? 150 : 170) - bh;
    if (pos === 'top') shadeBand(x, W, H, 0, by + bh + 160, true); else if (pos === 'middle') { x.save(); x.globalAlpha *= Math.min(1, u / 0.4) * 0.6; SF.rr(x, 40, by - 40, W - 80, bh + 80, 40); x.fillStyle = 'rgba(0,0,0,.55)'; x.fill(); x.restore(); } else shadeBand(x, W, H, H * (story ? .55 : .45), H * (story ? .45 : .55), false);
    capText(x, W, H, f.L, f.s, by, u);
    const e = ease(Math.min(1, u / 0.6)); x.save(); x.globalAlpha *= e; x.fillStyle = '#ffc23a'; SF.rr(x, W / 2 - 70 * e, by + bh + 16, 140 * e, 12, 6); x.fill(); x.restore();
  }
  if (style === 'both' && cap) {
    shadeBand(x, W, H, 0, H * (sf ? .34 : .26), true);
    const f = SF.fit(x, cap, fam, fw, story ? (cap.length <= 18 ? 106 : cap.length <= 28 ? 86 : 70) : 60, W - (wide ? 600 : 140), 2);
    capText(x, W, H, f.L, f.s, sf ? 310 : ST.wm ? (story ? 120 : 100) : 50, u);
  }
  /* when the voice says exactly what is already on the screen, do not print it twice */
  const twice = style === 'both' && plainT(fill(capOf(sc), false)) === plainT(fill(sayOf(sc), false));
  if ((style === 'sub' || style === 'both') && !twice && seg.voice && seg.chunks) {
    const vt = u - seg.vStart; let c = null; for (const ch of seg.chunks) if (vt >= ch.a && vt < ch.b + 0.25) c = ch;
    if (c) {
      const size = story ? 50 : wide ? 44 : 44, f = SF.fit(x, c.t, SF.FB, 700, size, W - (wide ? 520 : 140), 2), lh = 1.38, h = f.L.length * f.s * lh + f.s * .7;
      SF.font(x, 700, f.s, SF.FB); const tw = Math.max(...f.L.map(l => x.measureText(l).width)) + f.s * 1.3, y = H - (sf ? 500 : story ? 250 : wide ? 90 : 120) - h;
      x.save(); x.globalAlpha *= Math.min(1, (vt - c.a) / 0.15 + 0.3); SF.rr(x, W / 2 - tw / 2, y, tw, h, 20); x.fillStyle = 'rgba(15,12,8,.62)'; x.fill();
      SF.lines(x, f.L, f.s, SF.FB, 700, W / 2, y + f.s * .35, lh, '#ffffff', null, 0); x.restore();
    }
  }
}
function watermark(x, W, H) {
  const safe = ST.safe && H > W * 1.4, t = `${D.farm} • ${SF.phFmt()}`, s = 30; SF.font(x, 700, s, SF.FB); const tw = x.measureText(t).width + 36, wide = W > H;
  const a = wide ? 40 + tw / 2 : W / 2, y = wide ? 34 : safe ? 236 : 40;
  x.save(); SF.rr(x, a - tw / 2, y, tw, s * 1.7, s * .85); x.fillStyle = 'rgba(0,0,0,.38)'; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, a, y + s * .85); x.restore();
}
const FESTBG = { sankranti: 'kites', newyear: 'newyear', diwali: 'diya', ugadi: 'mango', christmas: 'newyear' };
const cardBg = sc => sc.kind === 'fest' ? FESTBG[ST.fest] || 'diya' : sc.kind === 'outro' ? 'pack' : 'sunrise';
function cardCanvas(sc, W, H) {
  const full = W > H && cine() && window.PosterPro && !!((sc.media && sc.media.type === 'img') || CineLib.img(cardBg(sc), true)), cw = W > H && !full ? 1080 : W, ch = W > H && !full ? 1080 : H, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const x = c.getContext('2d'), cap = fill(capOf(sc), false).trim(); let t, v = {};
  if (sc.kind === 'fest') { t = SF.TPL.festival; v = { fest: ST.fest, l1: 'మీకు, మీ కుటుంబానికి', greet: '', from: '', offer: '' }; }
  else if (sc.kind === 'outro') t = { art: 'truck', els: () => [{ r: 'h1', t: cap || 'ఇప్పుడే ఆర్డర్ చేయండి' }, { r: 'sub', t: 'ఆంధ్రప్రదేశ్ & తెలంగాణ అంతటా డెలివరీ' }] };
  else t = { art: 'basket', els: () => [{ r: 'h1', t: cap || D.farm }, { r: 'sub', t: 'సహజంగా పెంచిన కోళ్ల ' + D.product }] };
  const own = sc.media && sc.media.type === 'img' ? sc.media.cv : null;
  if (cine() && window.PosterPro) {
    const sq = ch / cw < 1.4, id = cardBg(sc), img = own || CineLib.img(id, sq);
    if (img) { if (sc.kind === 'fest') t = Object.assign({}, t, { els: q => SF.TPL.festival.els(q) }); const tp = SF.P.tpl, was = SF.P.v.festival; SF.P.tpl = sc.kind === 'fest' ? 'festival' : 'custom'; const mt = SF.P.mat, ps = SF.P.tp; SF.P.mat = ''; SF.P.tp = own ? 'bottom' : 'top'; try { SF.posterWith({ look: 'cinema', own: !!own }, x, cw, ch, t, v, img, false, sc.kind === 'intro'); } finally { SF.P.tpl = tp; SF.P.mat = mt; SF.P.tp = ps; void was; } c._cine = 1; return c; }
  }
  SF.poster(x, cw, ch, t, v, own, false, sc.kind === 'intro');
  return c;
}
function drawSeg(x, W, H, seg, u) {
  const sc = seg.sc;
  if (isG(sc) && !sc.media && sc.cine !== 'no' && cine() && FilmFX.can(sc.tag)) { x.save(); const ok = FilmFX.card(x, W, H, sc.tag, fill(capOf(sc), false).trim(), stillNow && u < 1.9 ? 1.9 : u, seg.d, seg.idx); x.restore(); if (ok) { overlay(x, W, H, seg, u, true); return; } }
  if (isG(sc) && !sc.media) { const tx = GA() && GA().textual(sc.tag); if (GA()) GA().draw(sc.tag, x, W, H, stillNow && u < 1.4 ? 1.4 : u, seg.d, seg.idx + 1, { text: fill(capOf(sc), false).trim() }); else { x.fillStyle = '#2b1d0f'; x.fillRect(0, 0, W, H); } overlay(x, W, H, seg, u, tx); return; }
  if (sc.kind !== 'm' && !isG(sc)) {
    const c = seg.card || (seg.card = cardFor(sc, W, H)), z = 1 + 0.035 * Math.min(1, u / Math.max(1, seg.d));
    if (W > H && c.width !== W) { backdrop(x, c, c.width, c.height, W, H); const s = H / c.height * 0.98; x.drawImage(c, (W - c.width * s) / 2, (H - c.height * s) / 2, c.width * s, c.height * s); }
    else x.drawImage(c, -(z - 1) * W / 2, -(z - 1) * H / 2, W * z, H * z);
    return;
  }
  const m = sc.media;
  if (!m) { x.fillStyle = '#2b1d0f'; x.fillRect(0, 0, W, H); return; }
  if (m.type === 'img') drawMedia(x, sc, m.cv, m.w, m.h, W, H, motion(sc, seg.idx, Math.min(1, u / seg.d)));
  else { const live = m.el.readyState >= 2 && !m.el.seeking, src = live ? m.el : m.still; drawMedia(x, sc, src, live ? m.w : m.still.width, live ? m.h : m.still.height, W, H, { z: 1, px: 0 }); }
  overlay(x, W, H, seg, u);
}
let stillNow = false;
function frame(x, W, H, TL, t, still) {
  stillNow = !!still;
  let i = TL.segs.findIndex(s => t < s.t + s.d); if (i < 0) i = TL.segs.length - 1;
  const s = TL.segs[i], u = t - s.t, FX = window.FilmFX, tk = ST.trans === 'mix' ? ['leak', 'fade', 'zoomblur', 'dip', 'whip', 'iris'][i % 6] : ST.trans, fxT = FX && FX.TT[tk], TR = tk === 'cut' ? 0 : fxT || 0.5;
  x.save(); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  if (i > 0 && u < TR) {
    const p = TL.segs[i - 1], k = ease(u / TR);
    if (fxT) FX.trans(x, W, H, u / TR, tk, c => drawSeg(c, W, H, p, p.d), c => drawSeg(c, W, H, s, u)); else
    if (tk === 'slide') { x.save(); x.translate(-W * 0.25 * k, 0); drawSeg(x, W, H, p, p.d); x.restore(); x.save(); x.translate(W * (1 - k), 0); drawSeg(x, W, H, s, u); x.restore(); }
    else if (tk === 'zoom') { drawSeg(x, W, H, p, p.d); x.save(); x.globalAlpha = k; const z = 1.12 - 0.12 * k; x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-W / 2, -H / 2); drawSeg(x, W, H, s, u); x.restore(); }
    else { drawSeg(x, W, H, p, p.d); x.save(); x.globalAlpha = k; drawSeg(x, W, H, s, u); x.restore(); }
  } else drawSeg(x, W, H, s, u);
  if (FX && ST.film && ST.film.length) { FX.over(x, W, H, t, ST.film); FX.bars(x, W, H, ST.film); }
  if (ST.wm && (s.sc.kind === 'm' || (isG(s.sc) && (s.sc.media || !(GA() && GA().textual(s.sc.tag)))))) watermark(x, W, H);
  if (!still && t < 0.35) { x.fillStyle = `rgba(0,0,0,${1 - t / 0.35})`; x.fillRect(0, 0, W, H); }
  x.restore();
}

/* ---------- timeline ---------- */
function chunks(text, dur) {
  const words = text.split(/\s+/).filter(Boolean), out = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 30 && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); if (/[.!?]$/.test(w) && cur.length > 12) { out.push(cur); cur = ''; } }
  if (cur) out.push(cur);
  const tot = out.reduce((a, c) => a + c.length, 0) || 1; let a = 0;
  return out.map(c => { const d = dur * c.length / tot, r = { t: c, a, b: a + d }; a += d; return r; });
}
async function timeline(withVoice, onVoice) {
  const segs = []; let t = 0, n = 0, k = 0;
  const list = scenes.filter(s => s.kind !== 'm' || s.media);
  for (const sc of list) {
    let voice = null;
    if (withVoice === true) { if (stopFlag) throw new Error('stopped'); onVoice && onVoice(++n, list.length); voice = await voiceBuf(sc); }
    else if (withVoice === 'cached') voice = cachedVoice(sc);
    const vEst = !voice && withVoice !== true && ST.voice !== 'none' && sayOf(sc) ? (ST.voice === 'own' ? (sc.own ? sc.own.duration : 0) : fill(sayOf(sc), true).length / 12) : 0;
    const baseD = sc.kind !== 'm' && !isG(sc) ? 3.2 : sc.media ? (sc.media.type === 'vid' ? Math.max(0.6, (sc.end - sc.start) / (sc.spd || 1)) : sc.sec) : sc.sec;
    const vd = voice ? voice.duration : vEst, vStart = sc.kind === 'm' || isG(sc) ? 0.35 : 0.5, d = Math.max(baseD, vd ? vStart + vd + 0.45 : 0);
    const seg = { sc, t, d, voice, vStart, idx: k++ };
    if (voice) seg.chunks = chunks(fill(sayOf(sc), false), voice.duration);
    segs.push(seg); t += d;
  }
  return { segs, total: t };
}

/* ---------- render (preview or record) ---------- */
const MIMES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
let vblob = null, vname = '', lastTL = null;
const say = (id, t) => { $(id).textContent = t; };
function setBusy(b, rec) { busy = b; recNow = !!(b && rec); $('smake').hidden = b; $('sstop').hidden = !(b && rec); $('sprog').hidden = !b; const p = $('splay'); p.textContent = b && !rec ? '❚❚' : '▶'; p.setAttribute('aria-label', b && !rec ? 'ఆపు' : 'ప్లే'); p.disabled = !!(b && rec); $('video').classList.toggle('playing', b); document.querySelectorAll('#video .lockable').forEach(e => e.classList.toggle('locked', b)); }
async function run(record, from) {
  if (busy) return;
  if (!scenes.some(s => s.kind === 'm' ? s.media : true)) { say('shint', 'ముందుగా సీన్లకు ఫోటోలు / వీడియోలు జోడించండి.'); return; }
  const empty = scenes.filter(s => s.kind === 'm' && !s.media).length;
  const ac = audio(); try { await ac.resume(); } catch (e) {}
  stopSound(); stopFlag = false; setBusy(true, record); if (record) $('sres').hidden = true;
  if (record) $('scv').scrollIntoView({ behavior: 'smooth', block: 'center' });
  let wake = null; try { wake = await navigator.wakeLock.request('screen'); } catch (e) {}
  try {
    { const w = SF.needFont(ST.tfont || 'Ramabhadra'); if (w) await w; }
    say('shint', 'గొంతులు సిద్ధం అవుతున్నాయి…'); $('sprog').value = 0;
    const TL = await timeline(true, (i, n) => { say('shint', `గొంతులు సిద్ధం అవుతున్నాయి… ${i}/${n}`); $('sprog').value = i / n * 0.3; });
    if (stopFlag) throw new Error('stopped');
    lastTL = TL; curTL = TL; tlDirty = false; renderStrip();
    const F = record ? 0 : (from > 0.05 && from < TL.total - 0.3 ? from : 0), at = tt => T0x + tt - F; let T0x = 0, lastT = F;
    say('shint', 'సంగీతం సిద్ధం అవుతోంది…'); await new Promise(r => setTimeout(r, 30));
    let mbuf = null;
    if (ST.music === 'own' && ownMusic) mbuf = ownMusic;
    else if (ST.music !== 'none' && ST.music !== 'own') mbuf = FarmMusic.toAudioBuffer(ac, await FarmMusic.makeAsync(ST.music, Math.ceil(TL.total + 1.5), 7 + scenes.length));
    const [CW, CH] = dims(), [W, H] = baseWH(), c = $('scv'), x = c.getContext('2d'); c.width = CW; c.height = CH; x.setTransform(CW / W, 0, 0, CH / H, 0, 0);
    TL.segs.forEach(s => { if (s.sc.kind !== 'm' && !isG(s.sc)) s.card = cardFor(s.sc, W, H); });
    // sources
    await prepSounds(TL); const T0 = ac.currentTime + 0.3, nodes = []; T0x = T0;
    if (mbuf) { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = mbuf; src.loop = ST.music === 'own'; src.connect(g); g.connect(G.master); const base = ST.mvol, low = ST.mvol * 0.28;
      const talking = TL.segs.some(s => s.voice && F >= s.t + s.vStart - 0.3 && F < s.t + s.vStart + s.voice.duration + 0.15); g.gain.setValueAtTime(talking ? low : base, T0);
      TL.segs.forEach(s => { if (s.voice) { const a = at(s.t + s.vStart - 0.3), b = at(s.t + s.vStart + s.voice.duration + 0.15); if (a > T0) g.gain.setTargetAtTime(low, a, 0.1); if (b > T0) g.gain.setTargetAtTime(base, b, 0.3); } });
      g.gain.setTargetAtTime(0, Math.max(T0, at(TL.total - 1)), 0.4); src.start(T0, ST.music === 'own' ? F % mbuf.duration : Math.min(F, Math.max(0, mbuf.duration - 0.05))); nodes.push(src); }
    TL.segs.forEach(s => { if (!s.voice) return; const st = s.t + s.vStart - F; if (st < 0 && -st >= s.voice.duration) return; const v = ac.createBufferSource(); v.buffer = s.voice; v.connect(G.voiceIn); if (st >= 0) v.start(T0 + st); else v.start(T0, -st); nodes.push(v); });
    soundPlan(TL).forEach(q => { if (q.fx) { if (q.a >= F) nodes.push(FarmSound.hit(ac, G.master, q.fx, at(q.a), q.g)); } else if (q.b > F + .4) { const n = playBed(ac, G.master, q, Math.max(T0, at(q.a)), at(Math.min(TL.total, q.b))); if (n) nodes.push(n); } });
    const vids = TL.segs.filter(s => s.sc.media && s.sc.media.type === 'vid');
    vids.forEach(s => { const el = s.sc.media.el; if (!el._g) { try { el._s = ac.createMediaElementSource(el); el._g = ac.createGain(); el._s.connect(el._g); el._g.connect(G.master); } catch (e) {} } if (el._g) { el._g.gain.value = ST.orig ? s.sc.vol : 0; el.muted = false; } else el.muted = true; el.pause(); el.playbackRate = s.sc.spd || 1; s.prep = s.go = s.done = false; });
    // recorder
    let rec = null, chunksArr = [], done = null, mime = '';
    if (record) {
      mime = MIMES.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
      if (!window.MediaRecorder || !c.captureStream || !mime) throw new Error('norec');
      const vs = c.captureStream(30), ms = new MediaStream([...vs.getVideoTracks(), ...G.dest.stream.getAudioTracks()]);
      rec = new MediaRecorder(ms, { mimeType: mime, videoBitsPerSecond: TL.total > 150 ? (ST.hd ? 5e6 : 2.6e6) : ST.hd ? 9e6 : 5.5e6, audioBitsPerSecond: TL.total > 150 ? 128000 : 160000 });
      rec.ondataavailable = e => { if (e.data && e.data.size) chunksArr.push(e.data); };
      done = new Promise(r => rec.onstop = r); rec._vs = vs;
    }
    G.mon.gain.value = 1;
    frame(x, W, H, TL, F);
    if (rec) rec.start(1000);
    say('shint', record ? 'వీడియో రికార్డ్ అవుతోంది… ఈ పేజీ లోనే ఉండండి.' : 'ప్రివ్యూ నడుస్తోంది…');
    await new Promise(res => {
      const loop = () => {
        const t = F + Math.max(0, ac.currentTime - T0); lastT = t;
        vids.forEach(s => { const sc = s.sc, el = sc.media.el, st = s.t, en = s.t + s.d;
          if (!s.prep && t >= st - 1.2 && t < st) { s.prep = true; el.pause(); el.currentTime = sc.start; }
          if (t >= st && t < en + 0.6) {
            const spd = sc.spd || 1, want = sc.start + (t - st) * spd;
            if (!s.go) { s.go = true; el.playbackRate = spd; if (Math.abs(el.currentTime - want) > 0.3) el.currentTime = Math.min(want, sc.end - 0.05); el.play().catch(() => { el.muted = true; el.play().catch(() => {}); }); }
            else if (el.currentTime >= sc.end - 0.04) { if (s.d > (sc.end - sc.start) / spd + 0.15) el.currentTime = sc.start; else el.pause(); }
          }
          if (!s.done && t >= en + 0.6) { s.done = true; el.pause(); } });
        frame(x, W, H, TL, Math.min(t, TL.total - 0.001));
        $('sprog').value = 0.3 + 0.7 * Math.min(1, t / TL.total); playT = Math.min(t, TL.total); setPH();
        say('sinfo', `${fmtT(t)} / ${fmtT(TL.total)}`);
        if (t >= TL.total + 0.15 || stopFlag) { res(); return; }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    nodes.forEach(n => { try { n.stop(); } catch (e) {} });
    vids.forEach(s => s.sc.media.el.pause());
    playT = !record && stopFlag && lastT < TL.total - 0.2 ? lastT : 0; setPH();
    if (rec) {
      rec.stop(); await done; rec._vs.getTracks().forEach(t => t.stop());
      if (stopFlag) { say('shint', 'రికార్డింగ్ ఆపేశారు.'); }
      else {
        const type = mime.split(';')[0]; finish(new Blob(chunksArr, { type }), type, TL.total, empty);
      }
    } else say('shint', stopFlag ? 'ప్రివ్యూ ఆపేశారు.' : 'ప్రివ్యూ అయిపోయింది. బాగుంటే "వీడియో తయారు చేయండి" నొక్కండి.');
  } catch (e) {
    const m = String(e && e.message || e);
    say('shint', e && e.code && window.Eleven ? e.message + ' "గొంతు" లో ఉచిత గొంతు ఎంచుకోవచ్చు.' : m === 'stopped' ? 'ఆపేశారు.' : m === 'norec' ? 'ఈ బ్రౌజర్ లో వీడియో తయారీ కుదరదు. ఫోన్ లో Chrome లో తెరవండి.' : /download|load|voice/.test(m) ? 'గొంతు లోడ్ కాలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి, లేదా "గొంతు వద్దు" ఎంచుకోండి.' : 'ఏదో సమస్య వచ్చింది: ' + m);
  } finally { setBusy(false); try { wake && wake.release(); } catch (e) {} tlDirty = true; idleInfo(); renderStrip(); prepVoices(); }
}
function finish(blob, type, total, empty) {
  vblob = blob; vname = `${ST.plan}-${SF.stamp()}.${type === 'video/mp4' ? 'mp4' : 'webm'}`;
  const v = $('sout'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(vblob); buildYT(); $('sres').hidden = false; window.Home && Home.track('v'); setTimeout(() => $('sres').scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  say('shint', `వీడియో సిద్ధం ✓ ${fmtT(total)} నిమిషాలు · ${(vblob.size / 1048576).toFixed(1)} MB. ప్లే చేసి చూసి, షేర్ లేదా సేవ్ నొక్కండి.` + (empty ? ` (${empty} ఖాళీ సీన్లు వదిలేశాం)` : ''));
}
/* film sound: a bed for every picture, a sound for every cut, a hit under titles */
function soundPlan(TL) {
  const out = []; if (!ST.sfx || !window.FarmSound || !ST.sfxv) return out; const V = ST.sfxv; let open = null;
  TL.segs.forEach((s, i) => { const sc = s.sc, real = sc.media && sc.media.type === 'vid' && !sc.media.cine, card = sc.kind !== 'm' && !isG(sc), key = card ? (sc.kind === 'fest' ? (cardBg(sc) === 'newyear' ? 'newyear' : cardBg(sc) === 'kites' ? 'kites' : 'festival') : sc.kind === 'intro' ? 'sunrise' : '') : sc.cine && sc.cine !== 'no' ? sc.cine : sc.media && sc.media.type === 'img' && sc.kind === 'm' ? '' : sc.tag, own = sc.amb && sc.amb !== 'none' ? sc.amb : '', k = sc.amb === 'none' ? '' : own || (real ? '' : FarmSound.kindOf(key)), g = V * (s.voice ? .34 : .62) * (k === 'rain' || k === 'works' ? .9 : k === 'room' ? 1.1 : 1);
    if (k) { if (open && open.k === k) { open.b = s.t + s.d; open.g = Math.max(open.g, g); } else { if (open) out.push(open); open = { k, a: Math.max(0, s.t - .15), b: s.t + s.d + .1, g }; } } else if (open) { out.push(open); open = null; }
    const tk = i && (ST.trans === 'mix' ? ['leak', 'fade', 'zoomblur', 'dip', 'whip', 'iris'][i % 6] : ST.trans), c = tk && FarmSound.CUT[tk]; if (c) out.push({ fx: c, a: Math.max(0, s.t - (c === 'swell' ? .75 : .18)), g: V * (c === 'boom' ? .5 : .55) });
    if (sc.kind === 'intro' || sc.kind === 'fest' || sc.tag === 'title') out.push({ fx: 'boom', a: s.t + .3, g: V * .62 }, { fx: 'shimmer', a: s.t + .85, g: V * .5 }); else if (sc.kind === 'outro' || sc.tag === 'cta') out.push({ fx: 'shimmer', a: s.t + .25, g: V * .6 }); else if (sc.tag === 'chapter' || sc.tag === 'number') out.push({ fx: 'boom', a: s.t + .1, g: V * .4 }); if ((sc.cine === 'sunrise' || sc.tag === 'sunrise') && !real) out.push({ fx: 'crow', a: s.t + .7, g: V * .16 }); });
  if (open) out.push(open); return out;
}
const xsnd = new Map(); /* own effects, decoded before the sound is scheduled */
async function prepSounds(TL) { for (const s of TL.segs) { const a = s.sc.amb; if (a && a.startsWith('x:') && !xsnd.has(a)) try { const b = await Eleven.sound(a.slice(2)); xsnd.set(a, b ? await audio().decodeAudioData(await b.arrayBuffer()) : null); } catch (e) { xsnd.set(a, null); } } }
const playBed = (ac, out, q, a, b) => q.k.startsWith('x:') ? (xsnd.get(q.k) ? FarmSound.bed(ac, out, xsnd.get(q.k), a, b, q.g * 1.4) : null) : FarmSound.bed(ac, out, q.k, a, b, q.g);
/* the whole sound track, mixed faster than real time */
async function mixOffline(TL) {
  const rate = 48000, oc = new OfflineAudioContext(2, Math.ceil((TL.total + .05) * rate), rate), g2 = graph(oc, oc.destination); let mbuf = null, any = false;
  if (ST.music === 'own' && ownMusic) mbuf = ownMusic; else if (ST.music !== 'none' && ST.music !== 'own') mbuf = FarmMusic.toAudioBuffer(oc, await FarmMusic.makeAsync(ST.music, Math.ceil(TL.total + 1.5), 7 + scenes.length));
  if (mbuf) { any = true; const src = oc.createBufferSource(), g = oc.createGain(), low = ST.mvol * 0.28; src.buffer = mbuf; src.loop = ST.music === 'own'; src.connect(g); g.connect(g2.master); g.gain.setValueAtTime(ST.mvol, 0); TL.segs.forEach(s => { if (s.voice) { g.gain.setTargetAtTime(low, Math.max(0, s.t + s.vStart - 0.3), 0.1); g.gain.setTargetAtTime(ST.mvol, s.t + s.vStart + s.voice.duration + 0.15, 0.3); } }); g.gain.setTargetAtTime(0, Math.max(0, TL.total - 1), 0.4); src.start(0); }
  TL.segs.forEach(s => { if (!s.voice) return; any = true; const v = oc.createBufferSource(); v.buffer = s.voice; v.connect(g2.voiceIn); v.start(s.t + s.vStart); });
  { await prepSounds(TL); const fxs = soundPlan(TL); if (fxs.length) { any = true; fxs.forEach(q => q.fx ? FarmSound.hit(oc, g2.master, q.fx, q.a, q.g) : playBed(oc, g2.master, q, q.a, Math.min(TL.total, q.b))); } }
  if (ST.orig) for (const s of TL.segs) { const m = s.sc.media; if (!m || m.type !== 'vid' || m.cine || !s.sc.vol) continue; try { if (m._ab === undefined) m._ab = await oc.decodeAudioData(await (await fetch(m.url)).arrayBuffer()); } catch (e) { m._ab = null; } if (!m._ab) continue; any = true; const a = oc.createBufferSource(), g = oc.createGain(); a.buffer = m._ab; a.playbackRate.value = s.sc.spd || 1; g.gain.value = s.sc.vol; a.loop = true; a.loopStart = s.sc.start; a.loopEnd = s.sc.end; a.connect(g); g.connect(g2.master); a.start(s.t, s.sc.start); a.stop(s.t + s.d); }
  return any ? oc.startRendering() : null;
}
/* film quality: every frame is drawn in full before the next, so a slow phone still gives a smooth video */
async function renderHQ() {
  if (busy) return; if (!scenes.some(s => s.kind === 'm' ? s.media : true)) { say('shint', 'ముందుగా సీన్లకు ఫోటోలు / వీడియోలు జోడించండి.'); return; }
  let X = null; const [CW, CH] = dims(), fps = 30; try { X = await CineLib.vidx(); const k = await X.can(CW, CH, fps); if (!k.video || !(k.audio || (ST.voice === 'none' && ST.music === 'none' && !ST.sfx))) X = null; } catch (e) { X = null; }
  const est = await getTL(), longOwn = scenes.some(s => s.media && s.media.type === 'vid' && !s.media.cine && s.media.dur > 240 && s.vol && ST.orig); if (!X || est.total > 330 || longOwn) return run(true);
  const empty = scenes.filter(s => s.kind === 'm' && !s.media).length; stopSound(); stopFlag = false; setBusy(true, true); $('sres').hidden = true; $('scv').scrollIntoView({ behavior: 'smooth', block: 'center' }); let wake = null; try { wake = await navigator.wakeLock.request('screen'); } catch (e) {}
  let fall = false; try {
    { const w = SF.needFont(ST.tfont || 'Ramabhadra'); if (w) await w; } audio();
    const TL = await timeline(true, (i, n) => { say('shint', `గొంతులు సిద్ధం అవుతున్నాయి… ${i}/${n}`); $('sprog').value = i / n * 0.12; }); if (stopFlag) throw new Error('stopped'); curTL = TL; tlDirty = false; renderStrip();
    if (cine()) { const need = new Set(); TL.segs.forEach(s => { if (s.sc.kind !== 'm' && !isG(s.sc)) need.add(cardBg(s.sc)); else if (isG(s.sc) && !s.sc.media && FilmFX.can(s.sc.tag)) need.add(FilmFX.bgOf(s.sc.tag, s.idx)); }); for (const id of need) await CineLib.load(id, ST.fmt !== 'story').catch(() => {}); }
    say('shint', 'సంగీతం, గొంతు కలుపుతున్నాం…'); const sound = await mixOffline(TL); if (stopFlag) throw new Error('stopped');
    const [W, H] = baseWH(), c = $('scv'), x = c.getContext('2d'); c.width = CW; c.height = CH; x.setTransform(CW / W, 0, 0, CH / H, 0, 0); cardCache.clear(); TL.segs.forEach(s => { if (s.sc.kind !== 'm' && !isG(s.sc)) s.card = cardFor(s.sc, W, H); });
    TL.segs.forEach(s => { const m = s.sc.media; if (m && m.type === 'vid') { m.el.pause(); m.el.muted = true; m.el.playbackRate = 1; } });
    const at = (s, u) => { const sc = s.sc, len = Math.max(.1, sc.end - sc.start), v = u * (sc.spd || 1); return Math.min(sc.end - .03, sc.start + (v < len ? v : v % len)); }, put = async (s, u) => { const m = s.sc.media; if (!m || m.type !== 'vid') return; const want = at(s, u); if (Math.abs(m.el.currentTime - want) > .012 || m.el.readyState < 2) await seekTo(m.el, want); };
    const t0 = performance.now(), N = Math.round(TL.total * fps); let si = 0;
    const blob = await X.encode({ W: CW, H: CH, fps, dur: TL.total, canvas: c, audio: sound, bitrate: TL.total > 150 ? (ST.hd ? 6e6 : 3.2e6) : ST.hd ? 11e6 : 6.5e6, stop: () => stopFlag,
      onP: (k, i) => { $('sprog').value = .15 + .85 * k; const e = (performance.now() - t0) / 1000, left = k > .03 ? e / k - e : 0; say('shint', `⭐ సినిమా క్వాలిటీలో తయారవుతోంది… ${Math.round(k * 100)}%` + (left ? ` · ఇంకా ${left > 90 ? Math.ceil(left / 60) + ' నిమిషాలు' : Math.ceil(left) + ' సెకన్లు'}` : '')); playT = Math.min(i / fps, TL.total); setPH(); },
      draw: async (i, t) => { t = Math.min(t, TL.total - .001); while (si < TL.segs.length - 1 && t >= TL.segs[si].t + TL.segs[si].d) si++; const s = TL.segs[si]; await put(s, t - s.t); frame(x, W, H, TL, t); return c; } });
    void N; playT = 0; setPH(); finish(blob, 'video/mp4', TL.total, empty);
  } catch (e) {
    const m = String(e && e.message || e); if (m === 'stopped') say('shint', 'ఆపేశారు.'); else if (e && typeof e.code === 'string' && Eleven.TEXT[e.code]) say('shint', e.message + ' "గొంతు" లో ఉచిత గొంతు ఎంచుకోవచ్చు.'); else if (/nocodec|noaudio|encod|codec/i.test(m + (e && e.name))) fall = true; else { console.warn(e); say('shint', /download|load|voice/.test(m) ? 'గొంతు లోడ్ కాలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి, లేదా "గొంతు వద్దు" ఎంచుకోండి.' : 'తయారీ ఆగిపోయింది. కింద "⚡ వేగంగా" ఎంచుకుని మళ్లీ ప్రయత్నించండి.'); }
  } finally { setBusy(false); try { wake && wake.release(); } catch (e) {} tlDirty = true; idleInfo(); renderStrip(); prepVoices(); }
  if (fall) return run(true);
}
/* exact seek: waits until that very frame can be drawn */
const seekTo = (el, t) => new Promise(ok => { let d = false; const f = () => { if (d) return; d = true; el.removeEventListener('seeked', f); ok(); }; el.addEventListener('seeked', f); el.currentTime = Math.max(0, t); setTimeout(f, 1200); });
function buildYT() {
  if (ST.plan === 'ai' && ST.ai && ST.ai.title) { $('yttitle').value = ST.ai.title; $('ytdesc').value = `${ST.ai.desc || ''}\n\n${ST.ai.tags || ''}`.trim(); return; }
  const p = PLANS.find(x => x.id === ST.plan) || PLANS[0], caps = scenes.map(s => fill(capOf(s), false).trim()).filter(Boolean);
  const title = `${fill(p.n, false)} | ${D.farm} – ${D.product}`;
  const desc = `${scenes.map(s => fill(sayOf(s), false).trim()).filter(Boolean).join('\n')}\n\n📞 ఆర్డర్ కోసం కాల్ / వాట్సాప్: ${SF.phFmt()}\n👉 ${SF.waLink()}\n📍 ${D.place}\n\n${caps.length ? '' : ''}#నాటుకోడిగుడ్లు #natukodiguddu #countryeggs #desieggs #naturalfarming #farmfresh #andhrapradesh #telangana`;
  $('yttitle').value = title; $('ytdesc').value = desc;
}

/* ---------- own voice recording (teleprompter) ---------- */
let recSc = null, mr = null, mstream = null, rt = 0, rtTimer = 0;
function openTele(sc) {
  recSc = sc; $('teletext').textContent = fill(sayOf(sc), false) || '(ఈ సీన్ కి గొంతు మాట రాయలేదు – మీకు నచ్చింది మాట్లాడండి)';
  $('tele').hidden = false; $('telerec').hidden = false; $('telestop').hidden = true; say('telenote', 'సిద్ధంగా ఉన్నప్పుడు "రికార్డ్" నొక్కి, పై మాటలు నెమ్మదిగా, స్పష్టంగా చదవండి.');
  $('telemic').hidden = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !SF.inClaude; $('telefile').value = '';
}
async function teleStart() {
  try {
    mstream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    const ch = []; mr = new MediaRecorder(mstream); mr.ondataavailable = e => e.data.size && ch.push(e.data);
    mr.onstop = async () => { mstream.getTracks().forEach(t => t.stop()); clearInterval(rtTimer); try { const buf = await audio().decodeAudioData(await new Blob(ch).arrayBuffer()); setOwn(cleanRec(buf)); } catch (e) { say('telenote', 'రికార్డింగ్ చదవలేకపోయాం. మళ్లీ ప్రయత్నించండి.'); } };
    mr.start(); rt = 0; rtTimer = setInterval(() => say('telenote', `● రికార్డ్ అవుతోంది… ${++rt} సె`), 1000);
    $('telerec').hidden = true; $('telestop').hidden = false; say('telenote', '● రికార్డ్ అవుతోంది…');
  } catch (e) { $('telemic').hidden = false; say('telenote', 'మైక్ అనుమతి రాలేదు. ఫోన్ రికార్డర్ లో రికార్డ్ చేసి కింద "ఆడియో ఫైల్" ఎంచుకోండి.'); }
}
function setOwn(buf) { if (!recSc) return; recSc.own = buf; $('tele').hidden = true; renderScenes(); idleInfo(); }
$('telerec').onclick = teleStart;
$('telestop').onclick = () => { if (mr && mr.state === 'recording') mr.stop(); };
$('teleclose').onclick = () => { if (mr && mr.state === 'recording') { mr.onstop = () => mstream.getTracks().forEach(t => t.stop()); mr.stop(); clearInterval(rtTimer); } $('tele').hidden = true; };
$('telefile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { setOwn(cleanRec(await audio().decodeAudioData(await f.arrayBuffer()))); } catch (er) { say('telenote', 'ఈ ఆడియో ఫైల్ తెరవలేకపోయాం. MP3 / M4A / WAV ఫైల్ ఎంచుకోండి.'); } };

/* ---------- ElevenLabs panel ---------- */
let elOpen = false, elMsg = '';
function elPanel() {
  const g = Eleven.get(), on = Eleven.on(), left = Math.max(0, (g.limit || 0) - (g.used || 0)), need = Studio0().chars, w = $('selv');
  w.innerHTML = `<button class="b" id="elt" style="width:100%;justify-content:space-between;display:flex;align-items:center"><span>🎙️ ElevenLabs గొంతులు ${on ? '<small style="color:var(--leaf)">✓ కనెక్ట్ అయింది</small>' : '<small>(ఐచ్ఛికం)</small>'}</span><span>${elOpen ? '▴' : '▾'}</span></button>${!elOpen ? '' : `<div class="card" style="margin-top:8px;padding:12px">${on ? `
    <p class="sub2" style="margin-top:0">గొంతు</p><div class="chipz" id="elvs">${(g.voices || []).map(v => `<button data-v="el:${esc(v.id)}" aria-pressed="${ST.voice === 'el:' + v.id}">${v.own ? '★ ' : ''}${esc(v.n)}<small>${/fem/i.test(v.g) ? 'ఆడ' : /male/i.test(v.g) ? 'మగ' : ''}</small></button>`).join('') || '<p class="small">ఈ ఖాతాలో గొంతులు కనిపించలేదు.</p>'}</div>
    <p class="sub2">ఎలా మాట్లాడాలి?</p><div class="chipz" id="elmd">${Eleven.MOODS.map(([k, n]) => `<button data-v="${k}" aria-pressed="${(g.mood || '') === k}">${n}</button>`).join('')}</div>
    <p class="small" style="margin-top:10px">${g.limit ? `ఈ నెల మిగిలినవి: <b>${left.toLocaleString('en-IN')}</b> / ${(+g.limit).toLocaleString('en-IN')} అక్షరాలు. ` : ''}ఈ వీడియోకి సుమారు <b>${need().toLocaleString('en-IN')}</b> అక్షరాలు. ఒకసారి చేసిన మాట ఫోన్ లోనే దాచుకుంటాం – మళ్లీ ఖర్చు కాదు.</p>
    ${/free/i.test(g.tier || '') ? '<div class="warn">మీది ఉచిత ప్లాన్. దీని గొంతును <b>ప్రకటనలకు / వ్యాపారానికి వాడకూడదు</b> (ElevenLabs నియమం). ప్రకటనల కోసం వాళ్ల పెయిడ్ ప్లాన్ (Starter నుండి) కావాలి, లేదా యాప్ లోని ఉచిత గొంతులు వాడండి.</div>' : ''}
    <p class="sub2">🔊 కొత్త శబ్దం తయారు చేయండి</p><div style="display:flex;gap:8px"><input id="elsx" placeholder="ఉదా: rooster crowing at dawn in a village" style="flex:1"><button class="b sm" id="elsb">చేయి</button></div><p class="small">ఇంగ్లీష్ లో రాస్తే బాగా వస్తుంది. వచ్చిన శబ్దం ప్రతి సీన్ లో "సీన్ శబ్దం" లో కనిపిస్తుంది.</p>${(g.sfx || []).length ? `<div class="chipz" id="elsl">${g.sfx.map(q => `<button data-p="${q.id}">▶ ${esc(q.n)}</button>`).join('')}</div>` : ''}
    <div class="acts"><button class="b sm" id="elre">↻ గొంతులు, లెక్క తాజా చేయి</button><button class="b sm" id="eloff">కీ తీసేయి</button></div>`
    : `<p class="small" style="margin-top:0">యాప్ లోని ఉచిత తెలుగు గొంతులు ఇంటర్నెట్ లేకపోయినా పనిచేస్తాయి. ఇంకా సహజమైన, భావోద్వేగాలు ఉన్న గొంతు కావాలంటే మీ సొంత ElevenLabs ఖాతా కలపండి.</p><ol class="small"><li>elevenlabs.io లో ఖాతా తెరిచి, Developers → API Keys లో కొత్త కీ చేయండి.</li><li>కీ కి <b>Text to Speech, Voices (read), Sound Effects, User (read)</b> అనుమతులు మాత్రమే ఇచ్చి, నెలకు క్రెడిట్ పరిమితి పెట్టండి.</li><li>కీ ఇక్కడ పేస్ట్ చేయండి. ఇది ఈ ఫోన్ లోనే ఉంటుంది. ఎవరికీ పంపకండి, GitHub ఫైల్స్ లో పెట్టకండి.</li></ol><div class="warn">ఉచిత ప్లాన్ గొంతును ప్రకటనలకు వాడకూడదు; వ్యాపారానికి పెయిడ్ ప్లాన్ కావాలి (2026 లో Starter నెలకు సుమారు $6).</div><input id="elkey" type="password" autocomplete="off" data-nomic data-noten placeholder="ElevenLabs API కీ"><div class="acts"><button class="b pri" id="elgo">కనెక్ట్ చేయండి</button></div>`}<p class="hint" id="elmsg">${esc(elMsg)}</p></div>`}`;
  $('elt').onclick = () => { elOpen = !elOpen; elMsg = ''; elPanel(); }; const m = t => { elMsg = t || ''; const n = $('elmsg'); if (n) n.textContent = elMsg; }; if (!elOpen) return;
  if (on) {
    $('elvs').onclick = e => { const b = e.target.closest('[data-v]'); if (!b || busy) return; ST.voice = b.dataset.v; save(); renderControls(); renderScenes(); m('గొంతు ఎంచుకున్నాం ✓ ఏదైనా సీన్ లో "▶ వినండి" నొక్కి వినండి.'); };
    $('elmd').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; Eleven.set({ mood: b.dataset.v }); tlDirty = true; elPanel(); };
    $('elre').onclick = async () => { m('చూస్తున్నాం…'); try { await Eleven.connect(Eleven.get().key); elMsg = 'తాజా చేశాం ✓'; } catch (e) { elMsg = e.message; } elPanel(); };
    $('eloff').onclick = () => { if (isEl(ST.voice)) ST.voice = 'f1'; Eleven.off(); save(); elMsg = 'కీ తీసేశాం.'; renderControls(); renderScenes(); };
    $('elsb').onclick = async () => { const t = $('elsx').value.trim(); if (!t) return; m('శబ్దం తయారవుతోంది…'); try { const id = await Eleven.effect(t, 6), b = await Eleven.sound(id); play(await audio().decodeAudioData(await b.arrayBuffer())); elMsg = 'శబ్దం సిద్ధం ✓ సీన్ లో "సీన్ శబ్దం" లో ఎంచుకోండి.'; renderScenes(); } catch (e) { elMsg = e.message; } elPanel(); };
    if ($('elsl')) $('elsl').onclick = async e => { const b = e.target.closest('[data-p]'); if (!b) return; const q = await Eleven.sound(b.dataset.p); if (q) { await audio().resume(); play(await audio().decodeAudioData(await q.arrayBuffer())); } };
  } else $('elgo').onclick = async () => { m('కనెక్ట్ అవుతోంది…'); $('elgo').disabled = true; try { const v = await Eleven.connect($('elkey').value); elMsg = `కనెక్ట్ అయింది ✓ ${v.length} గొంతులు ఉన్నాయి.`; elPanel(); } catch (e) { m(e.message); $('elgo').disabled = false; } };
}
const Studio0 = () => ({ chars: () => scenes.reduce((a, s) => a + fill(sayOf(s), true).trim().length, 0) });

/* ---------- UI ---------- */
function chips(id, items, cur, extra) { $(id).innerHTML = items.map(([k, n, s]) => `<button data-v="${k}" aria-pressed="${k === cur}"${extra || ''}>${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); }
function renderPlans() { $('plans').innerHTML = PLANS.map(p => `<button class="tp${p.id === ST.plan ? ' on' : ''}" data-p="${p.id}" aria-pressed="${p.id === ST.plan}"><b>${p.n}</b><small>${p.e}</small></button>`).join(''); }
function renderControls() {
  chips('svoice', VOICES.map(v => [v.id, v.n]), ST.voice);
  if (window.Eleven && $('selv')) elPanel();
  $('svmore').innerHTML = '<option value="">ఇంకా గొంతులు…</option>' + MORE.map(v => `<option value="${v.id}"${v.id === ST.voice ? ' selected' : ''}>${v.n}</option>`).join('');
  chips('sspeed', [['slow', 'నెమ్మది'], ['normal', 'మామూలు'], ['fast', 'వేగం']], ST.speed);
  $('smusic').innerHTML = [...FarmMusic.TRACKS.map(t => [t.id, t.n, t.e]), ['own', 'నా పాట', ownMusic ? 'ఫైల్ ✓' : 'ఫైల్ ఎంచుకోండి'], ['none', 'సంగీతం వద్దు', '']].map(([k, n, s]) => `<div class="mu${k === ST.music ? ' on' : ''}"><button class="mpick" data-v="${k}" aria-pressed="${k === ST.music}"><b>${n}</b><small>${s}</small></button>${k !== 'none' && k !== 'own' ? `<button class="mplay" data-play="${k}" aria-label="${n} వినండి">▶</button>` : ''}</div>`).join('');
  chips('sfmt', Object.entries(FMTS).map(([k, [n, s]]) => [k, n, s]), ST.fmt);
  chips('slook', Object.entries(LOOKS).map(([k, v]) => [k, v.n]), ST.look);
  chips('strans', Object.entries(TRANS), ST.trans);
  if ($('sfilm') && window.FilmFX) $('sfilm').innerHTML = Object.entries(FilmFX.OVER).map(([k, n]) => `<button data-v="${k}" aria-pressed="${(ST.film || []).includes(k)}">${n}</button>`).join('');
  if ($('ssfx')) { $('ssfx').checked = ST.sfx; $('ssfxv').value = ST.sfxv; } if ($('ssafe')) $('ssafe').checked = ST.safe; if ($('stmat')) chips('stmat', TMATS, ST.tmat || ''); if ($('shq')) chips('shq', [['1', '⭐ సినిమా క్వాలిటీ', 'ఒక్కో ఫ్రేమ్ – సాఫీగా'], ['0', '⚡ వేగంగా', 'నడుస్తూనే రికార్డ్']], ST.hq === false ? '0' : '1');
  if ($('sgfx')) { chips('sgfx', [['cine', '🎬 3D సినిమా', 'నిజంలా కనిపించే సీన్లు'], ['art', '🎨 బొమ్మలు', 'పాత యానిమేషన్']], ST.gfx || 'cine'); $('sgfxrow').hidden = !scenes.some(isG); }
  chips('stext', Object.entries(TEXTS), ST.text);
  $('stfont').innerHTML = SF.FONTS.map(([f, w, n]) => `<button data-v="${esc(f)}" aria-pressed="${f === ST.tfont}" style="font-family:${esc(SF.famCss(f))};font-weight:${w}">${n}</button>`).join('');
  $('stcol').innerHTML = TCOLS.map(([c, n]) => `<button data-v="${c}" aria-pressed="${c === ST.tcol}"><i class="sw" style="background:${c}"></i>${n}</button>`).join('');
  chips('stanim', TANIM, ST.tanim); chips('stpos', TPOS, ST.tpos);
  chips('sfest', Object.entries(SF.FEST).map(([k, f]) => [k, f.n]), ST.fest);
  $('sfestrow').hidden = !scenes.some(s => s.kind === 'fest' || /\{greet\}/.test(s.tc + s.ts));
  $('smvol').value = ST.mvol; $('swm').checked = ST.wm; $('sorig').checked = ST.orig; $('shd').checked = ST.hd;
  const own = ST.voice === 'own', none = ST.voice === 'none';
  say('svnote', own ? 'ప్రతి సీన్ లో "● నా గొంతు" నొక్కి మాట చదవండి. మీ సహజమైన గొంతే కస్టమర్లకు బాగా నమ్మకం ఇస్తుంది.' : none ? 'వీడియోలో గొంతు ఉండదు – సంగీతం, తెర మీద మాటలు మాత్రమే.' : (window.TeluguTTS && TeluguTTS.isReady() ? 'గొంతు సిద్ధం ✓ ప్రతి సీన్ లో "▶ వినండి" నొక్కి వినొచ్చు.' : 'మొదటిసారి గొంతు వాడినప్పుడు గొంతు ఫైల్స్ (సుమారు 32 MB) ఒక్కసారి డౌన్లోడ్ అవుతాయి. తర్వాత ఇంటర్నెట్ లేకున్నా పనిచేస్తుంది.'));
}
function sceneHTML(sc, i, n) {
  const m = sc.media, own = ST.voice === 'own', tts = ST.voice !== 'own' && ST.voice !== 'none';
  const gsel = isG(sc) && GA() ? `<label>బొమ్మ (దృశ్యం)<select data-k="tag">${GA().TAGS.map(t => `<option value="${t}"${t === sc.tag ? ' selected' : ''}>${GA().name(t)}</option>`).join('')}</select></label>` : '';
  const slot = isG(sc)
    ? `<label class="slot gslot">${m ? `<img src="${m.thumb}" alt="">${m.type === 'vid' ? `<span class="tag">వీడియో ${((sc.end - sc.start) / (sc.spd || 1)).toFixed(1)} సె</span>` : `<span class="tag">నా ఫోటో</span>`}` : `<img data-g="${esc(sc.tag)}" alt="${esc(GA() ? GA().name(sc.tag) : '')}"><span class="tag">${esc(GA() ? GA().name(sc.tag) : '')}</span>`}<input type="file" accept="image/*,video/*" data-media="${sc.id}" aria-label="సీన్ ${i + 1} కి నా ఫోటో లేదా వీడియో పెట్టండి"></label>`
    : sc.kind === 'm'
    ? `<label class="slot${m ? '' : ' empty'}">${m ? `<img src="${m.thumb}" alt="">${m.type === 'vid' ? `<span class="tag">వీడియో ${((sc.end - sc.start) / (sc.spd || 1)).toFixed(1)} సె${(sc.spd || 1) !== 1 ? ' · ' + sc.spd + 'x' : ''}</span>` : ''}` : '<span>+ ఫోటో / వీడియో</span>'}<input type="file" accept="image/*,video/*" data-media="${sc.id}" aria-label="సీన్ ${i + 1} ఫోటో లేదా వీడియో"></label>`
    : `<div class="slot card-slot"><span>${KIND[sc.kind]}</span><small>${sc.kind === 'outro' ? 'ఫోన్ నంబర్ తో' : sc.kind === 'fest' ? esc(greet()) : 'ఫార్మ్ పేరు తో'}</small></div>`;
  const opts = isG(sc) && !m ? `<details class="adv"><summary>బొమ్మ మార్చు / సర్దుబాటు</summary><div class="advg">${gsel}<label>కనీసం ఎన్ని సెకన్లు?<select data-k="sec">${[3, 4, 5, 6, 8, 10, 12].map(v => `<option${v == sc.sec ? ' selected' : ''}>${v}</option>`).join('')}</select></label>${ambSel(sc)}</div><p class="small">నా ఫోటో / వీడియో పెట్టాలంటే పై బొమ్మ మీద నొక్కండి.${sc.pr ? ' AI వీడియో టూల్ కోసం: ' + esc(sc.pr) : ''}</p></details>`
    : (sc.kind !== 'm' && !isG(sc)) || !m ? '' : m.type === 'img'
    ? `<details class="adv"><summary>సర్దుబాటు</summary><div class="advg">
        <label>ఎన్ని సెకన్లు?<select data-k="sec">${[2, 3, 4, 5, 6, 8, 10].map(s => `<option${s == sc.sec ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>కదలిక<select data-k="motion">${[['auto', 'ఆటో'], ['in', 'దగ్గరకు'], ['out', 'దూరంగా'], ['left', 'ఎడమకు'], ['right', 'కుడికి'], ['none', 'కదలిక వద్దు']].map(([k, l]) => `<option value="${k}"${k === sc.motion ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>ఫ్రేమ్ లో ఎలా?<select data-k="fit">${[['auto', 'ఆటో'], ['fill', 'నింపు (కత్తిరించు)'], ['fit', 'పూర్తిగా చూపించు']].map(([k, l]) => `<option value="${k}"${k === sc.fit ? ' selected' : ''}>${l}</option>`).join('')}</select></label>${lookSel(sc)}${ambSel(sc)}</div></details>`
    : `<details class="adv" open><summary>వీడియో కత్తిరించు / సర్దుబాటు</summary><div class="advg">
        <label>మొదలు: <b data-o="start">${sc.start.toFixed(1)}</b> సె<input type="range" data-k="start" min="0" max="${m.dur.toFixed(1)}" step="0.1" value="${sc.start}"></label>
        <label>ముగింపు: <b data-o="end">${sc.end.toFixed(1)}</b> సె<input type="range" data-k="end" min="0.5" max="${m.dur.toFixed(1)}" step="0.1" value="${sc.end}"></label>
        <label>ఫ్రేమ్ లో ఎలా?<select data-k="fit">${[['auto', 'ఆటో'], ['fill', 'నింపు (కత్తిరించు)'], ['fit', 'పూర్తిగా చూపించు']].map(([k, l]) => `<option value="${k}"${k === sc.fit ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>వేగం<select data-k="spd">${[[0.5, '0.5x నెమ్మది (స్లో మోషన్)'], [0.75, '0.75x'], [1, '1x మామూలు'], [1.5, '1.5x'], [2, '2x వేగం']].map(([v, l]) => `<option value="${v}"${v == (sc.spd || 1) ? ' selected' : ''}>${l}</option>`).join('')}</select></label>${lookSel(sc)}${ambSel(sc)}
        <label>వీడియో అసలు శబ్దం<input type="range" data-k="vol" min="0" max="1" step="0.05" value="${sc.vol}"></label></div></details>`;
  return `<div class="sc${i === focus ? ' cur' : ''}" data-id="${sc.id}">
    <div class="schead"><b>సీన్ ${i + 1}</b><span>${KIND[sc.kind]}</span><div class="scb">${m && m.type === 'vid' ? `<button class="ib" data-split aria-label="ఈ వీడియోని రెండుగా కత్తిరించు" title="రెండుగా కత్తిరించు">✂</button>` : ''}<button class="ib" data-dup aria-label="ఈ సీన్ నకలు" title="నకలు">⧉</button><button class="ib" data-mv="-1" aria-label="పైకి"${i ? '' : ' disabled'}>▲</button><button class="ib" data-mv="1" aria-label="కిందకు"${i < n - 1 ? '' : ' disabled'}>▼</button><button class="ib" data-del aria-label="తీసేయి">✕</button></div></div>
    ${sc.hint ? `<p class="shot">ఏం తీయాలి: ${esc(sc.hint)}</p>` : ''}
    <div class="scm"><div>${slot}${m && m.type === 'img' && window.PhotoStudio ? `<button class="b sm" data-psedit style="margin-top:6px;width:100%;padding:0 6px">✨ మార్చు (AI)</button>` : ''}${isG(sc) && m ? `<button class="b sm" data-gclear style="margin-top:6px;width:100%;padding:0 6px">↺ బొమ్మకి వెనక్కి</button>` : ''}${(isG(sc) || sc.kind === 'm') && window.CineLib ? `<button class="b sm" data-gcine style="margin-top:6px;width:100%;padding:0 6px">🎬 3D సీన్</button>` : ''}${isG(sc) && window.ClipBank ? `<button class="b sm" data-gclip style="margin-top:6px;width:100%;padding:0 6px">🎬 నా క్లిప్</button>` : ''}</div><div class="scf">
      <label for="cap-${sc.id}">తెర మీద మాట${isG(sc) && !m && GA() && GA().textual(sc.tag) ? ' <small>(బొమ్మ లోనే వస్తుంది' + (/points|compare|health/.test(sc.tag) ? ', | తో వేరు చేయండి' : '') + ')</small>' : ''}</label><input id="cap-${sc.id}" data-k="cap" value="${esc(capOf(sc))}" placeholder="చిన్న మాట (ఖాళీగా వదలొచ్చు)">
      <label for="say-${sc.id}">గొంతు మాట (వాయిస్ ఓవర్)</label><textarea id="say-${sc.id}" data-k="say" rows="3" placeholder="ఈ సీన్ లో ఏం చెప్పాలి?">${esc(sayOf(sc))}</textarea>
      <div class="vrow">${tts ? `<button class="b sm" data-hear>▶ వినండి</button><select data-k="vo" aria-label="ఈ సీన్ లో ఎవరి గొంతు?" style="width:auto;min-height:40px;flex:0 1 auto">${VO.map(([k, n]) => `<option value="${k}"${k === (sc.vo || '') ? ' selected' : ''}>${n}</option>`).join('')}</select>` : ''}${own ? `<button class="b sm rec" data-rec>● నా గొంతు</button>${sc.own ? `<button class="b sm" data-hearown>▶ ${sc.own.duration.toFixed(1)} సె</button><button class="b sm" data-delown aria-label="రికార్డింగ్ తీసేయి">✕</button>` : ''}` : ''}<small class="vnote" data-vnote></small></div>
    </div></div>${opts}</div>`;
}
const ambSel = sc => !window.FarmSound ? '' : `<label>సీన్ శబ్దం<select data-k="amb"><option value="">ఆటో</option><option value="none"${sc.amb === 'none' ? ' selected' : ''}>శబ్దం వద్దు</option>${Object.entries(FarmSound.NAMES).map(([k, n]) => `<option value="${k}"${k === sc.amb ? ' selected' : ''}>${n}</option>`).join('')}${window.Eleven && Eleven.on() ? (Eleven.get().sfx || []).map(q => `<option value="x:${q.id}"${'x:' + q.id === sc.amb ? ' selected' : ''}>★ ${esc(q.n)}</option>`).join('') : ''}</select></label>`;
const lookSel = sc => `<label>ఈ సీన్ రంగు<select data-k="look"><option value="">అన్నిటికీ ఒకటే</option>${Object.entries(LOOKS).map(([k, v]) => `<option value="${k}"${k === sc.look ? ' selected' : ''}>${v.n}</option>`).join('')}</select></label>`;
const thumbCache = new Map(); let tt = 0;
const cardKey = sc => [cine() ? 'c' + (CineLib.img(cardBg(sc), ST.fmt !== 'story') ? 1 : 0) : 'a', sc.kind, capOf(sc), ST.fmt, ST.fest, D.farm, D.phone, D.place, D.product, D.logo ? D.logo.length : 0, sc.media ? sc.media.thumb.length : 0].join('|');
const cardCache = new Map();
function cardFor(sc, W, H) { const k = cardKey(sc) + W + 'x' + H; let c = cardCache.get(k); if (!c) { c = cardCanvas(sc, W, H); cardCache.set(k, c); if (cardCache.size > 10) cardCache.delete(cardCache.keys().next().value); } return c; }
function cardThumb(sc) { const key = cardKey(sc); let u = thumbCache.get(key); if (!u) { const [W, H] = baseWH(), c = cardFor(sc, W, H); u = grab(c, c.width, c.height, 220).toDataURL('image/jpeg', .75); thumbCache.set(key, u); } return u; }
function gThumb(sc) { const [W, H] = baseWH(), w = 180, h = Math.round(180 * H / W); return GA().thumb(sc.tag, w, h, GA().textual(sc.tag) ? { text: fill(capOf(sc), false).trim() } : null); }
function gThumbs() { if (!GA()) return; const todo = scenes.filter(sc => isG(sc) && !sc.media); let i = 0; const step = () => { const end = Math.min(todo.length, i + 5); for (; i < end; i++) { const im = document.querySelector(`[data-id="${todo[i].id}"] img[data-g]`); if (im) im.src = gThumb(todo[i]); } if (i < todo.length) setTimeout(step, 16); }; step(); }
function cardThumbs() { gThumbs(); scenes.forEach(sc => { if (sc.kind === 'm' || isG(sc)) return; const el = document.querySelector(`[data-id="${sc.id}"] .card-slot`); if (!el) return; el.innerHTML = `<img src="${cardThumb(sc)}" alt="${esc(KIND[sc.kind])}">`; }); }
let sDirty = false; const vis = () => !$('video').hidden;
function renderScenes() { if (!vis()) { sDirty = true; return; } sDirty = false; $('scenes').innerHTML = scenes.map((s, i) => sceneHTML(s, i, scenes.length)).join(''); idleInfo(); clearTimeout(tt); tt = setTimeout(cardThumbs, 60); }
const byId = id => scenes.find(s => s.id === +id);
let it = 0; const idle = () => { clearTimeout(it); it = setTimeout(drawIdle, 150); };
async function getTL() { if (!curTL || tlDirty) { tlDirty = false; curTL = await timeline('cached'); } return curTL; }
async function drawIdle() { return drawAt(playT); }
let drawing = false, drawAgain = null;
async function drawAt(t) {
  if (busy || !vis()) return;
  if (drawing) { drawAgain = t; return; } drawing = true;
  try {
    const [CW, CH] = dims(), [W, H] = baseWH(), c = $('scv'), x = c.getContext('2d'); if (c.width !== CW || c.height !== CH) { c.width = CW; c.height = CH; } x.setTransform(CW / W, 0, 0, CH / H, 0, 0);
    const TL = await getTL();
    if (!TL.segs.length) { x.fillStyle = '#f4e6cf'; x.fillRect(0, 0, W, H); SF.font(x, 700, 44, SF.FB); x.fillStyle = '#6e5a42'; x.textAlign = 'center'; x.fillText('ఫోటోలు / వీడియోలు జోడించండి', W / 2, H / 2); return; }
    t = Math.max(0, Math.min(t, TL.total - 0.01)); playT = t; setPH();
    let i = TL.segs.findIndex(s => t < s.t + s.d); if (i < 0) i = TL.segs.length - 1;
    const s = TL.segs[i];
    for (const q of [s, TL.segs[i - 1]]) if (q && !q.voice && sayOf(q.sc) && ST.voice !== 'none') { q.chunks = chunks(fill(sayOf(q.sc), false), Math.max(1, q.d - 1)); q.voice = { duration: Math.max(1, q.d - 1) }; q.fake = true; }
    const m = s.sc.media; if (m && m.type === 'vid') { const want = Math.min(s.sc.start + (t - s.t) * (s.sc.spd || 1), s.sc.end - 0.05); if (Math.abs(m.el.currentTime - want) > 0.06 || m.el.readyState < 2) await seek(m.el, want); }
    frame(x, W, H, TL, t, true);
    markCur(scenes.indexOf(s.sc));
  } finally { drawing = false; if (drawAgain != null) { const n = drawAgain; drawAgain = null; drawAt(n); } }
}
async function idleInfo() {
  if (busy || !vis()) return;
  const TL = await getTL(), m = scenes.filter(s => s.kind === 'm'), f = m.filter(s => s.media).length;
  say('sinfo', `సుమారు ${fmtT(TL.total)} నిమిషాలు · ${scenes.length} సీన్లు` + (m.length ? ` · ${f}/${m.length} ఫోటో/వీడియోలు జోడించారు` : ''));
  idle();
}
async function addMany(files) {
  say('shint', 'ఫైల్స్ తెరుస్తున్నాం…');
  for (const f of files) {
    let m; try { m = await loadMedia(f); } catch (e) { continue; }
    let sc = scenes.find(s => s.kind === 'm' && !s.media);
    if (!sc) { sc = mk({ k: 'm', cap: '', say: '' }); const oi = scenes.findIndex(x => x.kind === 'outro'); scenes.splice(oi < 0 ? scenes.length : oi, 0, sc); }
    attach(sc, m);
  }
  say('shint', ''); saveScenes(); renderScenes();
}

/* ---------- events ---------- */
$('plans').onclick = e => { const b = e.target.closest('[data-p]'); if (!b || busy) return; usePlan(b.dataset.p, true); renderPlans(); renderControls(); renderScenes(); const p = PLANS.find(x => x.id === ST.plan); say('plandesc', `"${p.n}" ప్లాన్: ${scenes.filter(s => s.kind === 'm').length} సీన్లకు ఫోటో/వీడియో జోడించండి. ప్రతి సీన్ లో "ఏం తీయాలి" చూడండి.`); };
$('scenes').addEventListener('input', e => {
  const el = e.target, card = el.closest('[data-id]'); if (!card) return; const sc = byId(card.dataset.id), k = el.dataset.k; if (!sc || !k) return;
  focus = scenes.indexOf(sc);
  if (k === 'cap' || k === 'say') { sc[k] = el.value; sc[k === 'cap' ? 'ec' : 'es'] = true; saveScenes(); idleInfo(); if (k === 'cap' && isG(sc) && !sc.media && GA() && GA().textual(sc.tag)) { clearTimeout(sc._tt); sc._tt = setTimeout(() => { const im = card.querySelector('img[data-g]'); if (im) im.src = gThumb(sc); }, 500); } return; }
  if (k === 'start' || k === 'end') { let v = +el.value; if (k === 'start') v = Math.min(v, sc.end - 0.5); else v = Math.max(v, sc.start + 0.5); sc[k] = v; el.value = v; card.querySelector(`[data-o="${k}"]`).textContent = v.toFixed(1); const tg = card.querySelector('.slot .tag'); if (tg) tg.textContent = `వీడియో ${((sc.end - sc.start) / (sc.spd || 1)).toFixed(1)} సె`; saveScenes(); idleInfo(); return; }
  if (k === 'vol') { sc.vol = +el.value; saveScenes(); return; }
});
$('scenes').addEventListener('change', async e => {
  const el = e.target, card = el.closest('[data-id]'); if (!card) return; const sc = byId(card.dataset.id); if (!sc) return; focus = scenes.indexOf(sc);
  if (el.dataset.media) { const f = el.files[0]; if (!f) return; say('shint', 'ఫైల్ తెరుస్తున్నాం…'); try { attach(sc, await loadMedia(f)); sc.clip = null; sc.cine = null; saveScenes(); say('shint', ''); } catch (er) { say('shint', 'ఈ ఫైల్ తెరవలేకపోయాం. ఫోన్ కెమెరాతో తీసిన ఫోటో / వీడియో ఎంచుకోండి.'); } renderScenes(); return; }
  const k = el.dataset.k;
  if (k === 'sec') { sc.sec = +el.value; saveScenes(); idleInfo(); }
  if (k === 'amb') { sc.amb = el.value; saveScenes(); }
  if (k === 'vo') { sc.vo = el.value; saveScenes(); markVoice(sc, ' '); prepVoices(); }
  if (k === 'motion' || k === 'fit' || k === 'look') { sc[k] = el.value; saveScenes(); idle(); }
  if (k === 'tag') { sc.tag = el.value; saveScenes(); const im = card.querySelector('img[data-g]'); if (im) { im.dataset.g = sc.tag; im.src = gThumb(sc); const tg = im.parentNode.querySelector('.tag'); if (tg) tg.textContent = GA().name(sc.tag); } renderStrip(); jumpTo(scenes.indexOf(sc)); }
  if (k === 'spd') { sc.spd = +el.value; saveScenes(); renderScenes(); }
  if (k === 'start') updStill(sc);
});
$('scenes').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const card = b.closest('[data-id]'); const sc = card && byId(card.dataset.id); if (!sc) return; const i = scenes.indexOf(sc); focus = i;
  if (b.dataset.mv) { const j = i + +b.dataset.mv; if (j < 0 || j >= scenes.length) return; [scenes[i], scenes[j]] = [scenes[j], scenes[i]]; focus = j; saveScenes(); renderScenes(); return; }
  if (b.hasAttribute('data-del')) { scenes.splice(i, 1); focus = Math.max(0, i - 1); saveScenes(); renderScenes(); return; }
  if (b.hasAttribute('data-dup')) { scenes.splice(i + 1, 0, cloneScene(sc)); focus = i + 1; saveScenes(); renderScenes(); say('shint', `సీన్ ${i + 1} నకలు చేశాం ✓`); return; }
  if (b.hasAttribute('data-split')) { splitScene(sc, i); return; }
  if (b.hasAttribute('data-gcine')) { const id = await FilmFX.pick(sc.tag); if (!id) return; if (id === 'own') { CineUI.open({ to: 'video' }); return; } say('shint', '3D సీన్ తెరుస్తున్నాం…'); const near = [scenes[i - 1], scenes[i + 1]].some(q => q && q.cine === id); if (await useCine(sc, id, 0, near)) { tlDirty = true; saveScenes(); renderScenes(); jumpTo(i); say('shint', '3D సీన్ పెట్టాం ✓'); } else say('shint', 'ఈ 3D సీన్ రాలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.'); return; }
  if (b.hasAttribute('data-gclear')) { if (sc.media && sc.media.el) sc.media.el.pause(); sc.cine = sc.media && sc.media.cine ? 'no' : null; sc.media = null; sc.clip = null; saveScenes(); renderScenes(); return; }
  if (b.hasAttribute('data-gclip')) { const id = await ClipBank.pick(sc.tag); if (!id) return; const prev = scenes[i - 1], next = scenes[i + 1]; if (await useClip(sc, id, 0, (prev && prev.clip === id) || (next && next.clip === id))) { tlDirty = true; saveScenes(); renderScenes(); jumpTo(i); say('shint', 'మీ క్లిప్ పెట్టాం ✓'); } else say('shint', 'ఈ క్లిప్ తెరవలేకపోయాం.'); return; }
  if (b.hasAttribute('data-psedit') && sc.media && window.PhotoStudio) { PhotoStudio.open(sc.media.cv, { title: 'సీన్ ఫోటో మార్చు', onDone: c => { const m = sc.media; m.cv = c; m.w = c.width; m.h = c.height; m.thumb = grab(c, c.width, c.height, 200).toDataURL('image/jpeg', .7); cardCache.clear(); saveScenes(); renderScenes(); idle(); say('shint', 'ఫోటో మార్చాం ✓'); } }); return; }
  if (b.hasAttribute('data-rec')) { openTele(sc); return; }
  if (b.hasAttribute('data-hearown')) { if (sc.own) play(sc.own, true); return; }
  if (b.hasAttribute('data-delown')) { sc.own = null; renderScenes(); return; }
  if (b.hasAttribute('data-hear')) {
    const note = card.querySelector('[data-vnote]'); if (!fill(sayOf(sc), true).trim()) { note.textContent = 'ముందు గొంతు మాట రాయండి.'; return; }
    audio().resume(); b.disabled = true; note.textContent = window.TeluguTTS && TeluguTTS.isReady() ? 'గొంతు తయారవుతోంది…' : 'గొంతు ఫైల్స్ డౌన్లోడ్ అవుతున్నాయి…';
    try { const buf = await voiceBuf(sc); if (buf) { play(buf, true); note.textContent = `${buf.duration.toFixed(1)} సె`; } renderControls(); } catch (er) { note.textContent = er && er.code ? er.message : 'గొంతు లోడ్ కాలేదు. ఇంటర్నెట్ చూడండి.'; }
    b.disabled = false; idleInfo();
  }
});
$('scenes').addEventListener('focusin', e => { const card = e.target.closest('[data-id]'); if (card) { const i = scenes.indexOf(byId(card.dataset.id)); if (i !== focus) { focus = i; jumpTo(i); } } });
$('sfiles').onchange = e => { addMany([...e.target.files]); e.target.value = ''; };
$('saddm').onclick = () => { const oi = scenes.findIndex(x => x.kind === 'outro'); scenes.splice(oi < 0 ? scenes.length : oi, 0, mk({ k: 'm', cap: '', say: '' })); saveScenes(); renderScenes(); };
$('saddc').onclick = () => { scenes.push(mk({ k: 'outro', cap: 'ఇప్పుడే ఆర్డర్ చేయండి', say: 'ఆర్డర్ కోసం ఇప్పుడే కాల్ లేదా వాట్సాప్ చేయండి. {phone}.' })); saveScenes(); renderScenes(); };
$('sreset').onclick = () => { scenes.forEach(s => { s.ec = s.es = false; s.cap = s.say = ''; }); saveScenes(); renderScenes(); };
const pick = (id, key, after) => { $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b || busy) return; ST[key] = b.dataset.v; save(); renderControls(); (after || idle)(); }; };
pick('svoice', 'voice', () => { renderScenes(); }); pick('sspeed', 'speed'); pick('sfmt', 'fmt'); pick('slook', 'look'); pick('strans', 'trans'); pick('stext', 'text'); pick('sfest', 'fest', () => renderScenes());
pick('stmat', 'tmat', () => previewAnim()); $('sfilm').onclick = e => { const b = e.target.closest('[data-v]'); if (!b || busy) return; const on = new Set(ST.film || []), k = b.dataset.v; on.has(k) ? on.delete(k) : on.add(k); ST.film = [...on]; save(); renderControls(); idle(); }; $('shq').onclick = e => { const b = e.target.closest('[data-v]'); if (!b || busy) return; ST.hq = b.dataset.v === '1'; save(); renderControls(); };
$('sgfx').onclick = e => { const b = e.target.closest('[data-v]'); if (!b || busy || b.dataset.v === ST.gfx) return; ST.gfx = b.dataset.v; scenes.forEach(sc => { if (isG(sc) && sc.media && sc.media.cine) { sc.media = null; } if (ST.gfx === 'cine' && sc.cine === 'no') sc.cine = null; }); cardCache.clear(); thumbCache.clear(); save(); renderControls(); renderScenes(); if (ST.gfx === 'cine') fillCine(scenes); };
pick('stfont', 'tfont', () => { const w = SF.needFont(ST.tfont); w ? w.then(() => previewAnim()) : previewAnim(); }); pick('stcol', 'tcol'); pick('stanim', 'tanim', () => previewAnim()); pick('stpos', 'tpos');
$('svmore').onchange = e => { if (!e.target.value) return; ST.voice = e.target.value; save(); renderControls(); renderScenes(); };
$('smusic').onclick = async e => {
  const pl = e.target.closest('[data-play]'), pk = e.target.closest('.mpick');
  if (pl) { const ac = audio(); await ac.resume(); if (playing && playing._id === pl.dataset.play) { stopSound(); pl.textContent = '▶'; return; } document.querySelectorAll('#smusic [data-play]').forEach(b => b.textContent = '▶'); pl.textContent = '…'; const d = await FarmMusic.makeAsync(pl.dataset.play, 20, 5); if (pl.textContent !== '…') return; pl.textContent = '■'; const s = play(FarmMusic.toAudioBuffer(ac, d)); s._id = pl.dataset.play; s.onended = () => { if (pl.isConnected) pl.textContent = '▶'; }; return; }
  if (pk) { if (pk.dataset.v === 'own' && !ownMusic) { $('smfile').click(); return; } ST.music = pk.dataset.v; save(); renderControls(); }
};
$('smfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { ownMusic = await audio().decodeAudioData(await f.arrayBuffer()); ST.music = 'own'; save(); renderControls(); } catch (er) { say('shint', 'ఈ పాట ఫైల్ తెరవలేకపోయాం. MP3 ఫైల్ ఎంచుకోండి.'); } e.target.value = ''; };
$('smvol').oninput = e => { ST.mvol = +e.target.value; save(); };
$('ssfx').onchange = e => { ST.sfx = e.target.checked; save(); }; $('ssfxv').oninput = e => { ST.sfxv = +e.target.value; save(); }; $('ssafe').onchange = e => { ST.safe = e.target.checked; save(); idle(); };
$('swm').onchange = e => { ST.wm = e.target.checked; save(); idle(); };
$('sorig').onchange = e => { ST.orig = e.target.checked; save(); };
$('shd').onchange = e => { ST.hd = e.target.checked; save(); idle(); };
$('sprev').onclick = () => run(false, 0);
$('smake').onclick = () => ST.hq === false || !window.CineLib ? run(true) : renderHQ();
$('sstop').onclick = () => { stopFlag = true; };
const vFallback = () => say('shint', 'ఈ లింక్ లో సేవ్ బటన్ పనిచేయదు. వీడియో మీద ⋮ నొక్కి "Download" ఎంచుకోండి.');
$('sshare').onclick = () => { if (vblob) SF.share(vblob, vname, `${D.farm} – ${D.product}\n📞 ${SF.phFmt()}\n👉 ${SF.waLink()}`, 'shint', vFallback); };
$('ssave').onclick = () => { if (vblob) SF.save(vblob, vname, 'shint', vFallback); };
$('ytcopy1').onclick = e => SF.copy($('yttitle').value, e.currentTarget);
$('ytcopy2').onclick = e => SF.copy($('ytdesc').value, e.currentTarget);

/* ---------- player: timeline strip, scrub, play from anywhere, reorder ---------- */
function setPH() { const tot = curTL && curTL.total || 0, k = tot ? Math.min(1, playT / tot) : 0; const ph = $('sph'); if (ph) ph.style.left = (k * 100).toFixed(2) + '%'; const st = $('stime'); if (st) st.textContent = `${fmtT(playT)} / ${fmtT(tot)}`; }
function markCur(i) { if (i < 0) return; focus = i; document.querySelectorAll('#scenes .sc').forEach(el => el.classList.toggle('cur', el.dataset.id == (scenes[i] && scenes[i].id))); document.querySelectorAll('#stl .tb').forEach(el => el.classList.toggle('cur', +el.dataset.i === i)); }
async function renderStrip() {
  if (!vis()) return; const TL = await getTL(), el = $('stl');
  el.innerHTML = TL.segs.map(s => { const i = scenes.indexOf(s.sc), th = s.sc.media ? s.sc.media.thumb : isG(s.sc) ? (GA() ? gThumb(s.sc) : '') : cardThumb(s.sc); return `<div class="tb${i === focus ? ' cur' : ''}" data-i="${i}" style="flex:${Math.max(0.8, s.d).toFixed(2)} 1 0;background-image:url('${th}')"><b>${i + 1}</b><small>${s.d.toFixed(1)}s${s.voice && !s.fake ? ' 🎙' : ''}${s.sc.spd && s.sc.spd !== 1 && s.sc.media && s.sc.media.type === 'vid' ? ' ' + s.sc.spd + 'x' : ''}</small></div>`; }).join('') || '<p class="small" style="margin:auto">ఫోటోలు / వీడియోలు జోడిస్తే ఇక్కడ టైమ్‌లైన్ వస్తుంది</p>';
  if (playT > TL.total) playT = 0; setPH();
}
let scrubReq = 0, scrubT = 0;
function scrubTo(t) { playT = Math.max(0, t); setPH(); scrubT = playT; if (!scrubReq) scrubReq = requestAnimationFrame(() => { scrubReq = 0; drawAt(scrubT); }); }
async function jumpTo(i) { const TL = await getTL(), s = TL.segs.find(q => q.sc === scenes[i]); if (s) scrubTo(s.t + Math.min(s.d * 0.55, 1.6)); }
function previewAnim() { const TL = curTL; if (!TL || !TL.segs.length) return idle(); let i = TL.segs.findIndex(s => playT < s.t + s.d); if (i < 0) i = 0; const s = TL.segs[i], keep = playT, t0 = s.t + 0.05, t1 = performance.now(); const step = () => { const t = t0 + (performance.now() - t1) / 1000; if (busy) return; if (t > t0 + 1.8) { drawAt(keep); return; } drawAt(t); requestAnimationFrame(step); }; step(); }
function cloneVid(m) { const el = m.el.cloneNode(); el.muted = true; el.playsInline = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); hold.append(el); return Object.assign({}, m, { el }); }
function cloneScene(sc) { const c = Object.assign({}, sc, { id: ++uid }); if (sc.media && sc.media.type === 'vid') c.media = cloneVid(sc.media); return c; }
async function splitScene(sc, i) {
  if (sc.end - sc.start < 1.2) { say('shint', 'ఈ వీడియో ముక్క చాలా చిన్నది – ఇంకా కత్తిరించలేం.'); return; }
  const TL = await getTL(), seg = TL.segs.find(s => s.sc === sc), spd = sc.spd || 1; let cut = (sc.start + sc.end) / 2;
  if (seg && playT > seg.t + 0.3 && playT < seg.t + seg.d - 0.3) cut = sc.start + (playT - seg.t) * spd;
  cut = Math.min(sc.end - 0.5, Math.max(sc.start + 0.5, cut));
  const b = cloneScene(sc); b.start = cut; sc.end = cut; Object.assign(b, { cap: '', say: '', ec: true, es: true, own: null });
  scenes.splice(i + 1, 0, b); saveScenes(); renderScenes(); say('shint', `వీడియోని ${cut.toFixed(1)} సె దగ్గర రెండు సీన్లుగా కత్తిరించాం ✓ రెండో దానికి మాటలు కావాలంటే రాయండి.`);
  const el = b.media.el; if (el.readyState < 1) await new Promise(r => el.addEventListener('loadedmetadata', r, { once: true })); updStill(b);
}
{ const w = $('stlw'); let down = null, lp = 0, lift = null;
  const tAt = e => { const r = $('stl').getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (curTL ? curTL.total : 0); };
  w.addEventListener('pointerdown', e => {
    if (busy) { if (!recNow) stopFlag = true; return; }
    if (!curTL || !curTL.segs.length) return;
    down = { x: e.clientX, id: e.pointerId, moved: false, blk: e.target.closest('.tb') };
    try { w.setPointerCapture(e.pointerId); } catch (er) {}
    lp = setTimeout(() => { if (down && !down.moved && down.blk) { lift = down.blk; lift.classList.add('lift'); down.from = +lift.dataset.i; down.to = down.from; try { navigator.vibrate && navigator.vibrate(25); } catch (er) {} say('shint', 'ఇప్పుడు అటూ ఇటూ జరిపి వదలండి – సీన్ వరుస మారుతుంది.'); } }, 420);
    scrubTo(tAt(e));
  });
  w.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    if (Math.abs(e.clientX - down.x) > 7) down.moved = true;
    if (lift) { lift.style.transform = `translateX(${e.clientX - down.x}px) scale(1.08)`; const over = [...$('stl').children].find(b => { const q = b.getBoundingClientRect(); return b !== lift && e.clientX >= q.left && e.clientX < q.right; }); document.querySelectorAll('#stl .tb').forEach(b => b.classList.toggle('drop', b === over)); if (over) down.to = +over.dataset.i; return; }
    if (down.moved) { clearTimeout(lp); scrubTo(tAt(e)); }
  });
  const up = e => {
    clearTimeout(lp); if (!down) return;
    if (lift) { lift.classList.remove('lift'); lift.style.transform = ''; lift = null; const { from, to } = down; down = null; if (to !== from) { const [m] = scenes.splice(from, 1); scenes.splice(to, 0, m); focus = to; saveScenes(); renderScenes(); say('shint', 'సీన్ వరుస మార్చాం ✓'); } else { renderStrip(); say('shint', ''); } return; }
    if (!down.moved && down.blk) { const i = +down.blk.dataset.i; markCur(i); const card = document.querySelector(`#scenes [data-id="${scenes[i].id}"]`); card && card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    down = null;
  };
  w.addEventListener('pointerup', up); w.addEventListener('pointercancel', () => { clearTimeout(lp); if (lift) { lift.classList.remove('lift'); lift.style.transform = ''; lift = null; renderStrip(); } down = null; });
}
$('splay').onclick = () => { if (busy) { if (!recNow) stopFlag = true; return; } run(false, playT); };
$('sundo').onclick = () => { if (busy) return; clearTimeout(sHT); const cur = sSnap(); if (sLast && cur.sig !== sLast.sig) { SH.push(sLast); sLast = cur; } if (!SH.length) return; SFUT.push(sLast); sRestore(SH.pop()); };
$('sredo').onclick = () => { if (busy || !SFUT.length) return; SH.push(sLast); sRestore(SFUT.pop()); };
$('sresx').onclick = () => { $('sres').hidden = true; };
$('video').addEventListener('focusin', e => { if (e.target.matches('textarea,input:not([type]),input[type=text]')) $('video').classList.add('typing'); });
$('video').addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!a || !$('video').contains(a) || !a.matches('textarea,input:not([type]),input[type=text]')) $('video').classList.remove('typing'); }, 50));

{ const o = $('saiopen'); if (o) o.onclick = () => window.AIVideo && AIVideo.open(); }
{ const a = $('saddm'); if (a && window.ClipBank) { const b = document.createElement('button'); b.className = 'b'; b.id = 'sclips'; b.textContent = '📁 నా ఫార్మ్ క్లిప్స్'; a.parentNode.append(b); b.onclick = () => ClipBank.open(); } }
{ const a = $('saddm'); if (a && window.CineLib) { const b = document.createElement('button'); b.className = 'b'; b.id = 'sadd3d'; b.textContent = '🎬 + 3D సీన్'; a.after(b); b.onclick = async () => { const id = await FilmFX.pick(''); if (!id) return; if (id === 'own') { CineUI.open({ to: 'video' }); return; } const at = Math.min(scenes.length, focus + 1), c = CineLib.CLIPS.find(q => q.id === id), sc = mk({ k: 'g', tag: GA() && GA().TAGS.includes(c.tag) ? c.tag : 'farm', cap: '', say: '' }); scenes.splice(at, 0, sc); say('shint', '3D సీన్ తెరుస్తున్నాం…'); await useCine(sc, id, 0, [scenes[at - 1], scenes[at + 1]].some(q => q && q.cine === id)); saveScenes(); renderScenes(); jumpTo(at); say('shint', '3D సీన్ జోడించాం ✓ ఇప్పుడు మాట రాయండి.'); }; } }
{ const a = $('saddm'); if (a) { const b = document.createElement('button'); b.className = 'b'; b.id = 'saddg'; b.textContent = '+ బొమ్మ సీన్'; a.after(b); b.onclick = () => { const at = Math.min(scenes.length, focus + 1); scenes.splice(at, 0, mk({ k: 'g', tag: 'farm', cap: '', say: '', sec: 4 })); focus = at; saveScenes(); renderScenes(); jumpTo(at); }; } }
const aiDesc = () => say('plandesc', `✨ AI స్క్రిప్ట్: "${(ST.ai && ST.ai.name) || ''}" · ప్రతి సీన్ బొమ్మ మార్చొచ్చు, మీ ఫోటో / వీడియో పెట్టొచ్చు, మాటలు మార్చొచ్చు.`);
/* the family's own farm clips (clips.js) in place of drawings */
const clipCache = new Map();
function clipMedia(id) { if (!clipCache.has(id)) clipCache.set(id, (async () => { const b = window.ClipBank && await ClipBank.blob(id); if (!b) throw new Error('gone'); return loadMedia(b); })().catch(e => { clipCache.delete(id); throw e; })); return clipCache.get(id); }
async function useClip(sc, id, k, same) {
  let m; try { m = await clipMedia(id); } catch (e) { return false; }
  if (same && m.type === 'vid') m = cloneVid(m);
  sc.media = m; sc.clip = id; sc.cine = null; sc.fit = 'auto'; sc.vol = 0.25;
  if (m.type === 'vid') { const need = Math.max(4, Math.min(9, sayOf(sc) ? fill(sayOf(sc), true).length / 12 + 1 : sc.sec || 5)), len = Math.min(m.dur, need), room = Math.max(0, m.dur - len); sc.start = room > 0.6 ? +(((k || 0) * 2.7) % room).toFixed(1) : 0; sc.end = +Math.min(m.dur, sc.start + len).toFixed(2); }
  return true;
}
async function fillClips(list, restore) {
  if (!window.ClipBank) return 0; await ClipBank.ready;
  const todo = restore ? list.filter(sc => sc.clip && !sc.media).map(sc => [sc, { id: sc.clip, use: 0, same: false }]) : (() => { const a = ClipBank.assign(list.map(sc => isG(sc) && !sc.media ? sc.tag : '')); return list.map((sc, i) => [sc, a[i]]).filter(x => x[1]); })();
  if (!todo.length) return 0; let n = 0, i = 0;
  for (const [sc, a] of todo) { if (!restore) say('shint', `మీ ఫార్మ్ క్లిప్స్ పెడుతున్నాం… ${++i}/${todo.length}`); if (await useClip(sc, a.id, a.use, a.same)) n++; else if (restore) sc.clip = null; }
  tlDirty = true; persistScenes(); renderScenes(); renderStrip(); idle(); return n;
}
/* ready 3D clips for scenes that have no real footage */
const cineCache = new Map();
function cineMedia(id) { if (!cineCache.has(id)) { const p = (async () => { const b = await CineLib.clip(id), m = await loadMedia(new File([b], id + '.mp4', { type: 'video/mp4' })); m.cine = id; return m; })(); cineCache.set(id, p); p.catch(() => cineCache.delete(id)); } return cineCache.get(id); }
async function useCine(sc, id, k, same) {
  let m; try { m = await cineMedia(id); } catch (e) { return false; }
  if (same) { m = cloneVid(m); m.cine = id; }
  const need = Math.max(3.5, sayOf(sc) && ST.voice !== 'none' ? fill(sayOf(sc), true).length / 12 + .9 : sc.sec || 5), len = Math.min(m.dur, need), room = m.dur - len;
  sc.media = m; sc.clip = null; sc.cine = id; sc.fit = 'fill'; sc.vol = 0; sc.start = room > .8 ? +(((k || 0) * 1.7) % room).toFixed(1) : 0; sc.end = +Math.min(m.dur, sc.start + len).toFixed(2); sc.spd = need > m.dur ? Math.max(.62, +(m.dur / need).toFixed(2)) : 1; return true;
}
async function fillCine(list, restore) {
  if (!cine()) return 0; const own = restore ? list.map(sc => sc.cine && sc.cine !== 'no' && !sc.media ? { id: sc.cine, use: 0, same: false } : null) : (() => { const q = FilmFX.assign(list.map(sc => isG(sc) && !sc.media && !sc.cine && !FilmFX.can(sc.tag) ? sc.tag : '')); return list.map((sc, i) => isG(sc) && !sc.media && sc.cine && sc.cine !== 'no' ? { id: sc.cine, use: 0, same: i > 0 && list[i - 1].cine === sc.cine } : q[i]); })();
  const todo = list.map((sc, i) => [sc, own[i]]).filter(q => q[1]); if (!todo.length) return 0; let n = 0, i = 0, miss = 0;
  for (const [sc, a] of todo) { if (list !== scenes && !list.some(q => scenes.includes(q))) return n; say('shint', `🎬 3D సీన్లు వస్తున్నాయి… ${++i}/${todo.length}` + (restore ? '' : ' (మొదటిసారి మాత్రమే డౌన్లోడ్)')); if (sc.media) continue; if (await useCine(sc, a.id, a.use, a.same)) n++; else if (++miss > 2) break; }
  say('shint', miss ? 'కొన్ని 3D సీన్లు రాలేదు (ఇంటర్నెట్ చూడండి) – వాటికి బొమ్మలు వస్తాయి.' : ''); tlDirty = true; persistScenes(); renderScenes(); renderStrip(); idle(); return n;
}
function loadAI(d) {
  if (busy || !d || !d.scenes || !d.scenes.length) return false;
  ST.plan = 'ai'; if (d.music) ST.music = d.music; if (d.fmt) ST.fmt = d.fmt;
  ST.ai = { name: d.title || '', title: d.yt ? d.yt.title : d.title, desc: d.yt ? d.yt.desc : '', tags: d.yt ? d.yt.tags : '' }; save();
  scenes = d.scenes.map(x => mk({ k: 'g', tag: x.tag, cap: x.cap || '', say: x.say || '', pr: x.pr || '', sec: x.sec || (x.tag === 'title' ? 3.5 : 4), cine: x.cine || null, vo: x.vo || '' }));
  focus = 0; playT = 0; cardCache.clear(); saveScenes(); renderPlans(); renderControls(); renderScenes(); aiDesc();
  const doneMsg = n => say('shint', `✨ ${scenes.length} సీన్ల స్క్రిప్ట్ వచ్చింది${n ? ` · ${n} సీన్లకు మీ ఫార్మ్ క్లిప్స్ పెట్టాం 🎬` : ''}. ▶ తో చూడండి, బాగుంటే "వీడియో తయారు చేయండి".`);
  doneMsg(0); { const mine = scenes, own = d.useClips !== false && window.ClipBank && ClipBank.list.length ? fillClips(mine) : Promise.resolve(0); own.then(async n => { if (scenes !== mine) return; await fillCine(mine); if (scenes === mine) doneMsg(n); }); }
  return true;
}
renderPlans(); renderControls(); renderScenes(); ready0 = true; sLast = sSnap(); sBtns();
if (scenes.some(sc => sc.clip)) fillClips(scenes, true);
let cineBack = false; const backCine = () => { if (cineBack || !vis() || !cine()) return; cineBack = true; if (scenes.some(sc => sc.cine && sc.cine !== 'no' && !sc.media)) fillCine(scenes, true); };
if (window.CineLib) CineLib.on(() => { if (!cine()) return; cardCache.clear(); thumbCache.clear(); tlDirty = true; if (vis() && !busy) { cardThumbs(); renderStrip(); idle(); } });
{ const p = PLANS.find(x => x.id === ST.plan); if (p) say('plandesc', `"${p.n}" ప్లాన్: ప్రతి సీన్ లో "ఏం తీయాలి" చూసి ఫోటో / వీడియో జోడించండి.`); else if (ST.plan === 'ai') aiDesc(); }
/* what the reel checker looks at, and the small fixes it can make */
const tagOf = s => s.kind === 'outro' ? 'cta' : s.kind === 'intro' ? 'title' : isG(s) ? s.tag : 'own';
function report() {
  const list = scenes.filter(s => s.kind !== 'm' || s.media), segs = list.map((sc, i) => { const say = fill(sayOf(sc), true).trim(), v = cachedVoice(sc), vd = v ? v.duration : ST.voice !== 'none' && say ? (ST.voice === 'own' ? (sc.own ? sc.own.duration : 0) : say.length / 12) : 0, st = sc.kind === 'm' || isG(sc) ? .35 : .5, base = sc.kind !== 'm' && !isG(sc) ? 3.2 : sc.media && sc.media.type === 'vid' ? Math.max(.6, (sc.end - sc.start) / (sc.spd || 1)) : sc.sec; return { i, tag: tagOf(sc), cap: fill(capOf(sc), false).trim(), say: expand(sayOf(sc), false).trim(), d: Math.max(base, vd ? st + vd + .45 : 0) }; });
  const pl = PLANS.find(x => x.id === ST.plan); return { segs, total: segs.reduce((a, s) => a + s.d, 0), fmt: ST.fmt, safe: !!ST.safe, voice: ST.voice !== 'none', music: ST.music !== 'none', empty: scenes.length - list.length, title: ST.plan === 'ai' && ST.ai ? ST.ai.name : pl ? pl.n : '', cat: '' };
}
/* a strong opening line: it replaces the title card's words, or becomes a new first scene */
function hook(cap, line) { const f = scenes[0]; if (busy) return false; if (f && (f.kind === 'intro' || (isG(f) && f.tag === 'title'))) Object.assign(f, { cap, say: line, ec: true, es: true }); else { const t = scenes.find(s => isG(s)); scenes.unshift(mk({ k: 'g', tag: t && !['cta', 'title', 'chapter', 'points'].includes(t.tag) ? t.tag : 'hens', cap, say: line, sec: 3, cine: null })); if (cine()) fillCine(scenes); } focus = 0; playT = 0; cardCache.clear(); saveScenes(); renderScenes(); say('shint', 'మొదటి మాట పెట్టాం ✓ ▶ తో చూడండి.'); return true; }
function addCta() { scenes = scenes.filter(s => tagOf(s) !== 'cta'); scenes.push(mk({ k: 'outro', cap: 'ఇప్పుడే ఆర్డర్ చేయండి', say: 'ఆర్డర్ కోసం ఇప్పుడే వాట్సాప్ చేయండి. {phone}.' })); saveScenes(); renderScenes(); }
window.Studio = { report, hook, addCta, setSafe: v => { ST.safe = !!v; save(); renderControls(); idle(); }, playBuf: async b => { await audio().resume(); return play(b, true); }, cine: () => cine(), fest: k => { ST.fest = k; save(); usePlan('fest', true); renderPlans(); renderControls(); renderScenes(); }, shown: () => requestAnimationFrame(() => setTimeout(() => { if (sDirty) { renderControls(); renderScenes(); } else { idleInfo(); cardThumbs(); } renderStrip(); prepVoices(); backCine(); }, 0)), refresh: () => { renderControls(); renderScenes(); }, loadAI, addFiles: f => addMany(f), voiceText: async t => { const v = ST.voice; if (v === 'none' || v === 'own') ST.voice = 'f1'; try { return await voiceBuf({ es: true, say: t, kind: 'm' }); } finally { ST.voice = v; } }, setVoice: v => { ST.voice = v; save(); renderControls(); renderScenes(); }, ST, chars: () => scenes.reduce((a, s) => a + fill(sayOf(s), true).trim().length, 0), spoken: t => fill(t, true), expand: t => fill(t, false), _test: { scenes: () => scenes, ST, addMany, run, renderHQ, mixOffline, soundPlan, fillCine, useCine, frame, timeline, getTL, play: () => playT, scrubTo, drawAt, vcache } };
})();
