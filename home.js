/* Home: greeting, today's jobs worked out from orders / eggs / festivals, big picture buttons, posting streak and badges. */
(() => {
const SF = window.SF, $ = i => document.getElementById(i), { D, esc } = SF;
const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const z = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, today = () => iso(new Date());
const daysAgo = s => Math.round((new Date(today()) - new Date(s)) / 864e5);
const TMON = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'];
const TDAY = ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'], SDAY = ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'];
const ph10 = p => String(p || '').replace(/\D/g, '').slice(-10);
const IC = {
  today: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="4"/>',
  poster: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="10" cy="9" r="2"/><path d="M20 16l-5-5-9 9"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  order: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  eggs: '<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z"/>',
  msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>',
  ideas: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  shop: '<path d="M4 9l2-5h12l2 5M4 9h16v11H4zM9 20v-6h6v6"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  send: '<path d="M3 12l18-8-8 18-2-8z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4"/>', fest: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/>',
  save: '<path d="M5 3h11l3 3v15H5zM8 3v6h8M8 21v-7h8v7"/>',
  photo: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/><path d="M19 2l.6 1.4L21 4l-1.4.6L19 6l-.6-1.4L17 4l1.4-.6z"/>',
  spark: '<path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  star: '<path d="M12 3l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.3 6.8 19l1-5.8-4.2-4.1 5.8-.8z"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.ideas}</svg>`;

/* ---------- activity (posters shared, videos made, orders written) ---------- */
function track(k) {
  const a = get('sf-act-v1', {}), t = today(); a[t] = a[t] || {}; a[t][k] = (a[t][k] || 0) + 1;
  const keys = Object.keys(a).sort(); while (keys.length > 120) delete a[keys.shift()];
  put('sf-act-v1', a); if (!$('home').hidden) render();
}
function streak(a) { let n = 0; const d = new Date(); const on = k => a[k] && (a[k].p || a[k].v); if (!on(iso(d))) d.setDate(d.getDate() - 1); while (on(iso(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
const BADGES = [
  ['first', 'మొదటి పోస్టర్', a => tot(a, 'p') >= 1], ['s3', '3 రోజులు వరుసగా', a => streak(a) >= 3], ['s7', 'వారం స్టార్ (7 రోజులు)', a => streak(a) >= 7],
  ['p10', '10 పోస్టర్లు', a => tot(a, 'p') >= 10], ['v1', 'మొదటి వీడియో', a => tot(a, 'v') >= 1], ['v5', '5 వీడియోలు', a => tot(a, 'v') >= 5],
  ['o10', '10 ఆర్డర్లు', a => tot(a, 'o') >= 10], ['p50', 'పోస్టర్ మాస్టర్ (50)', a => tot(a, 'p') >= 50]
];
const tot = (a, k) => Object.values(a).reduce((s, d) => s + (d[k] || 0), 0);

/* ---------- today's jobs ---------- */
function jobs() {
  const t = today(), O = get('sf-orders-v1', []), E = get('sf-eggs-v1', {}), A = get('sf-act-v1', {}), done = (get('sf-done-v1', {})[t]) || [], J = [];
  const wd = new Date().getDay();
  J.push({ k: 'eggs', ic: 'eggs', t: 'ఈరోజు గుడ్లు లెక్కపెట్టండి', s: E[t] ? `${E[t]} గుడ్లు రాశారు ✓` : 'పిల్లలు లెక్కపెట్టి రాయొచ్చు', go: 'eggs', auto: !!E[t] });
  J.push({ k: 'post', ic: 'today', t: 'ఈరోజు స్టేటస్ పోస్టర్ పెట్టండి', s: A[t] && A[t].p ? 'ఈరోజు పెట్టేశారు ✓' : 'ఒక్క నొక్కుతో తయారవుతుంది', go: 'today', auto: !!(A[t] && A[t].p) });
  const ig = window.Insta && Insta.today(); if (ig) J.push({ k: 'ig', ic: 'send', t: `ఈరోజు ప్లాన్: ${ig.t}`, s: ig.done ? 'పెట్టేశారు ✓' : ig.k, go: 'insta:plan', auto: ig.done });
  const send = O.filter(o => o.st !== 'sent'); if (send.length) J.push({ k: 'send', ic: 'send', t: `${send.length} ${send.length === 1 ? 'ఆర్డర్' : 'ఆర్డర్లు'} పంపాలి`, s: send.slice(0, 3).map(o => o.name).join(', '), go: 'orders:open' });
  const unpaid = O.filter(o => !o.paid); if (unpaid.length) { const amt = unpaid.reduce((s, o) => s + (+o.trays || 0) * (+o.rate || 0) + (+o.dc || 0), 0); J.push({ k: 'pay', ic: 'money', t: `${unpaid.length === 1 ? unpaid[0].name + ' గారి' : unpaid.length + ' మంది'} నుండి ₹${Math.round(amt).toLocaleString('en-IN')} రావాలి`, s: 'మర్యాదగా గుర్తు చేయండి', go: 'orders:unpaid' }); }
  const last = new Map(); O.forEach(o => { const k = ph10(o.phone); if (k.length === 10 && (!last.has(k) || o.d > last.get(k))) last.set(k, o.d); });
  const REM = get('sf-remind-v1', {}); const due = [...last].filter(([k, d]) => daysAgo(d) >= 10 && !(REM[k] && daysAgo(REM[k]) < 7)).length;
  if (due) J.push({ k: 'rem', ic: 'bell', t: `${due} మందికి మళ్లీ ఆర్డర్ గుర్తు చేయండి`, s: '10 రోజులుగా ఆర్డర్ చేయలేదు', go: 'orders:remind' });
  const f = (SF.upcoming ? SF.upcoming(1) : [])[0]; if (f && f.days <= 7) J.push({ k: 'fest' + f.k, ic: 'fest', t: `${SF.FEST[f.k].n} ${f.days === 0 ? 'ఈరోజే!' : f.days + ' రోజుల్లో'} – పండుగ పోస్టర్`, s: 'పండుగ శుభాకాంక్షలు అందరికీ పంపండి', go: 'fest:' + f.k });
  const vids = Object.entries(A).filter(([d, v]) => v.v && daysAgo(d) < 7).length; if (!vids && (wd === 2 || wd === 3 || wd === 6)) J.push({ k: 'video', ic: 'video', t: 'ఈ వారం ఒక చిన్న వీడియో చేయండి', s: 'కోళ్లు తిరిగే / గుడ్లు సేకరించే వీడియో', go: 'video' });
  const lb = get('sf-lastbackup', ''); if (O.length && (!lb || daysAgo(lb) >= 7)) J.push({ k: 'backup', ic: 'save', t: 'బ్యాకప్ సేవ్ చేయండి', s: lb ? `చివరిది ${daysAgo(lb)} రోజుల క్రితం` : 'ఇంకా ఒక్కసారి కూడా చేయలేదు', go: 'backup' });
  J.forEach(j => { j.done = j.auto || done.includes(j.k); });
  return J;
}
function render() {
  const h = new Date().getHours(), who = D.family || D.owner || '';
  $('hhello').textContent = (h < 12 ? 'శుభోదయం' : h < 17 ? 'నమస్కారం' : 'శుభ సాయంత్రం') + (who ? ', ' + who.split('·')[0].trim() : '') + '!';
  const d = new Date(); $('hdate').textContent = `${d.getDate()} ${TMON[d.getMonth()]}, ${TDAY[d.getDay()]}`;
  const J = jobs(), left = J.filter(j => !j.done).length;
  $('hjobsn').textContent = left ? `${left} పనులు మిగిలాయి` : 'ఈరోజు పనులన్నీ పూర్తి ✓ శభాష్!';
  $('hjobs').innerHTML = J.map(j => `<div class="job${j.done ? ' ok' : ''}"><span class="ji">${svg(j.ic)}</span><div><b>${esc(j.t)}</b><small>${esc(j.s || '')}</small></div>${j.done ? '<span class="tick" aria-label="పూర్తి">✓</span>' : `<button class="b sm pri" data-h="${esc(j.go)}">చేయండి</button>${j.auto === undefined ? `<button class="tickb" data-done="${esc(j.k)}" aria-label="పూర్తయింది">✓</button>` : ''}`}</div>`).join('');
  const A = get('sf-act-v1', {}), s = streak(A);
  $('hstreak').innerHTML = `<div class="fire"><b>${s}</b><span>${s === 1 ? 'రోజు – రేపు కూడా పెట్టండి!' : s ? 'రోజులు వరుసగా' : 'ఈరోజే మొదలుపెట్టండి'}</span></div><div class="dots">${[6, 5, 4, 3, 2, 1, 0].map(i => { const dd = new Date(); dd.setDate(dd.getDate() - i); const a = A[iso(dd)] || {}; const on = a.p || a.v; return `<span class="${on ? 'on' : ''}${i === 0 ? ' now' : ''}"><i>${on ? '✓' : ''}</i>${SDAY[dd.getDay()]}</span>`; }).join('')}</div>`;
  $('hbadges').innerHTML = BADGES.map(([k, n, f]) => { const ok = f(A); return `<span class="bdg${ok ? ' ok' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.fest}</svg>${n}</span>`; }).join('');
  $('htot').textContent = `మొత్తం: ${tot(A, 'p')} పోస్టర్లు · ${tot(A, 'v')} వీడియోలు · ${tot(A, 'o')} ఆర్డర్లు`;
}
const TILES = [['spark', 'aivideo', 'AI వీడియో', 'మాట చెబితే చాలు – స్క్రిప్ట్, 3D సీన్లు, గొంతు అన్నీ'], ['video', 'cine', 'సినిమా స్టూడియో (3D)', 'మీ సొంత సినిమా సీన్ తయారు చేయండి'], ['poster', 'design', 'డిజైన్ బోర్డ్', 'లేబుల్, కార్డు, బ్యానర్, సర్టిఫికెట్, క్యాలెండర్ – ప్రింట్ కూడా'], ['send', 'insta', 'రీల్స్ & పోస్ట్ స్టూడియో', 'వారం ప్లాన్, స్వైప్ పోస్టులు, క్యాప్షన్లు, జవాబులు'], ['today', 'today', 'ఈరోజు పోస్టర్', 'ఒక్క నొక్కుతో'], ['poster', 'poster', 'పోస్టర్ తయారీ', 'మీ ఫోటో, మాటలతో'], ['video', 'video', 'వీడియో / రీల్', 'గొంతు, సంగీతంతో'], ['order', 'neworder', 'కొత్త ఆర్డర్', 'రాస్తే చాలు'],
  ['eggs', 'eggs', 'గుడ్ల లెక్క', 'ఈరోజు ఎన్ని?'], ['msg', 'messages', 'వాట్సాప్ మెసేజ్', 'రెడీ మాటలు'], ['shop', 'shop', 'షాప్ లింక్', 'కస్టమర్లు ఆర్డర్ చేయడానికి'], ['photo', 'photo', 'ఫోటో స్టూడియో', 'AI తో వస్తువు తీసేయి, నేపథ్యం మార్చు'], ['star', 'mysticker', 'నా స్టిక్కర్', 'ఫోటో నుండి కోడి / గుడ్లు కత్తిరించు'], ['ideas', 'ideas', 'ఐడియాలు', 'ఏం పోస్ట్ చేయాలి?']];
$('htiles').innerHTML = TILES.map(([ic, h, t, s]) => `<button class="tile${h === 'aivideo' ? ' big' : h === 'cine' ? ' big cine' : h === 'insta' ? ' big insta' : h === 'design' ? ' big design' : ''}" data-h="${h}">${svg(ic)}<b>${t}</b><small>${s}</small></button>`).join('');
const focusLater = id => setTimeout(() => { const e = $(id); if (e) { e.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => e.focus({ preventScroll: true }), 350); } }, 250);
function act(h) {
  if (h === 'today') return SF.go('today');
  if (h === 'photo') return SF.photoStudio && SF.photoStudio();
  if (h === 'aivideo') return window.AIVideo && AIVideo.open();
  if (h === 'insta' || h.startsWith('insta:')) return window.Insta && Insta.open({ tab: h.split(':')[1] });
  if (h === 'design' || h.startsWith('design:')) return window.DesignBoard && DesignBoard.open(h.split(':')[1]);
  if (h === 'cine') return window.CineUI && CineUI.open({});
  if (h === 'mysticker') return SF.makeSticker && SF.makeSticker();
  if (h === 'neworder') { SF.go('orders'); return focusLater('of-name'); }
  if (h === 'eggs') { SF.go('orders'); return focusLater('oeggs'); }
  if (h === 'backup') { SF.go('orders'); return focusLater('obackup'); }
  if (h === 'shop') { const u = window.Shop && Shop.url(); if (u) { Shop.shareLink(); return; } SF.go('details'); return focusLater('dsite'); }
  if (h.startsWith('orders:')) { SF.go('orders'); const f = h.split(':')[1]; setTimeout(() => window.Orders && Orders.filter(f), 60); if (f === 'remind') focusLater('oremcard'); return; }
  if (h.startsWith('fest:')) { const k = h.split(':')[1]; const P = SF.P; (P.v.festival = P.v.festival || {}).fest = k; P.v.festival.greet = ''; SF.saveP(); return SF.go('poster:festival'); }
  SF.go(h);
}
$('home').addEventListener('click', e => {
  const d = e.target.closest('[data-done]'); if (d) { const all = get('sf-done-v1', {}), t = today(); all[t] = [...new Set([...(all[t] || []), d.dataset.done])]; Object.keys(all).forEach(k => { if (k !== t) delete all[k]; }); put('sf-done-v1', all); render(); return; }
  const b = e.target.closest('[data-h]'); if (b) act(b.dataset.h);
});
render();
{ const n = $('hnew'); if (n) { let seen = false; try { seen = localStorage.getItem('sf-new-v8') === '1'; } catch (e) {} n.hidden = seen; $('hnewok').onclick = () => { n.hidden = true; try { localStorage.setItem('sf-new-v8', '1'); } catch (e) {} }; } }
window.Home = { render, track };
})();
