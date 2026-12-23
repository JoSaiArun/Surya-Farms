/* Orders book: orders, customers, payments, egg collection, reminders, automatic posters, backup. Everything stays on this phone. */
(() => {
const SF = window.SF, $ = i => document.getElementById(i), { D, esc } = SF;
const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
let O = get('sf-orders-v1', []); if (!Array.isArray(O)) O = [];
let EGGS = get('sf-eggs-v1', {}); if (!EGGS || typeof EGGS !== 'object') EGGS = {};
let REM = get('sf-remind-v1', {});
const saveO = () => put('sf-orders-v1', O), saveE = () => put('sf-eggs-v1', EGGS);
const z = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, today = () => iso(new Date());
const daysAgo = s => Math.round((new Date(today()) - new Date(s)) / 864e5);
const MON = ['జన', 'ఫిబ్ర', 'మార్చి', 'ఏప్రి', 'మే', 'జూన్', 'జూలై', 'ఆగ', 'సెప్టెం', 'అక్టో', 'నవం', 'డిసెం'];
const nice = s => { const d = new Date(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
const ph10 = p => String(p || '').replace(/\D/g, '').slice(-10);
const sub = o => (+o.trays || 0) * (+o.rate || 0), tot = o => sub(o) + (+o.dc || 0);
const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
const wa = (phone, text) => { const p = ph10(phone); return 'https://api.whatsapp.com/send?' + (p.length === 10 ? 'phone=91' + p + '&' : '') + 'text=' + encodeURIComponent(text); };
const upiLine = () => D.upi ? `UPI: ${D.upi}` : 'UPI / ఫోన్ పే / గూగుల్ పే: ' + SF.phFmt();
const say = t => { $('ohint').textContent = t; };

/* ---------- message texts ---------- */
const MSG = {
  confirm: o => `నమస్తే ${o.name} గారు 🙏\nమీ ఆర్డర్ నిర్ధారించాం ✅\n🥚 ${o.trays} ట్రేలు × ₹${o.rate} = ₹${sub(o)}\n🚚 డెలివరీ ఛార్జీ: ₹${+o.dc || 0}\n💰 మొత్తం: ₹${tot(o)}\n📅 పంపే రోజు: ${o.when || 'త్వరలో'}\n💳 చెల్లింపు: ${upiLine()}\nధన్యవాదాలు – ${D.farm}`,
  sent: o => `నమస్తే ${o.name} గారు, మీ ${o.trays} ట్రేల గుడ్లు ఈరోజు పంపించాం 🚚${o.note ? '\nవివరాలు: ' + o.note : ''}\nగుడ్లు అందగానే ఒక్క మెసేజ్ పెట్టండి 🙏\n– ${D.farm}`,
  remind: o => `నమస్తే ${o.name} గారు 🙏 మీ గుడ్లు బాగా అందాయని ఆశిస్తున్నాం.\nమొత్తం ₹${tot(o)} చెల్లించడానికి: ${upiLine()}\nచెల్లించాక స్క్రీన్ షాట్ పంపండి. ధన్యవాదాలు!\n– ${D.farm}`,
  thanks: o => `నమస్తే ${o.name} గారు, డబ్బులు అందాయి ✅ చాలా ధన్యవాదాలు 🙏\nమా ${D.product} ఎలా ఉన్నాయి? మీ అభిప్రాయం ఒక్క లైన్ లో చెప్పండి.\nనచ్చితే మీ బంధువులు, స్నేహితులకు మా నంబర్ షేర్ చేయండి: ${SF.phFmt()}\n– ${D.farm}`,
  reorder: c => `నమస్తే ${c.name} గారు 🙏 మా నాటు కోడి గుడ్లు అయిపోయాయా?\nఈరోజు తాజా గుడ్లు సిద్ధంగా ఉన్నాయి 🥚\nకావాలంటే ఎన్ని ట్రేలో చెప్పండి, పంపిస్తాం.\n– ${D.farm} (${SF.phFmt()})`
};

/* ---------- customers ---------- */
function customers() {
  const m = new Map();
  O.forEach(o => { const k = ph10(o.phone) || ('n:' + String(o.name).trim().toLowerCase()); const c = m.get(k); if (!c || o.d >= c.last) m.set(k, { key: k, name: o.name, phone: o.phone, place: o.place, rate: o.rate, last: o.d, n: (c ? c.n : 0) + 1 }); else c.n++; });
  return [...m.values()];
}
function fillCustList() { $('custlist').innerHTML = customers().map(c => `<option value="${esc(c.name)}">`).join(''); }

/* ---------- form ---------- */
let editId = null;
const F = ['name', 'phone', 'place', 'trays', 'rate', 'dc', 'when', 'note'];
function clearForm() { editId = null; F.forEach(k => $('of-' + k).value = ''); $('of-rate').value = D.tray || ''; $('osave').textContent = 'ఆర్డర్ సేవ్ చేయండి'; $('ocancel').hidden = true; calc(); }
function calc() { const o = { trays: $('of-trays').value, rate: $('of-rate').value, dc: $('of-dc').value }; $('ocalc').textContent = (+o.trays && +o.rate) ? `${o.trays} × ₹${o.rate}${+o.dc ? ' + ₹' + o.dc : ''} = ${rs(tot(o))}` : ''; }
$('oform').addEventListener('input', e => {
  calc();
  if (e.target.id === 'of-name') { const c = customers().find(c => c.name.trim().toLowerCase() === e.target.value.trim().toLowerCase()); if (c) { if (!$('of-phone').value) $('of-phone').value = c.phone || ''; if (!$('of-place').value) $('of-place').value = c.place || ''; if (c.rate) $('of-rate').value = c.rate; say(`పాత కస్టమర్: ${c.n} సార్లు ఆర్డర్ చేశారు. వివరాలు నింపాం.`); calc(); } }
});
$('oform').addEventListener('submit', e => { e.preventDefault(); });
$('osave').onclick = () => {
  const o = {}; F.forEach(k => o[k] = $('of-' + k).value.trim());
  if (!o.name) { say('కస్టమర్ పేరు రాయండి.'); $('of-name').focus(); return; }
  if (!(+o.trays > 0)) { say('ఎన్ని ట్రేలో రాయండి.'); $('of-trays').focus(); return; }
  o.trays = +o.trays; o.rate = +o.rate || +D.tray || 0; o.dc = +o.dc || 0;
  let rec;
  if (editId) { rec = O.find(x => x.id === editId); Object.assign(rec, o); }
  else { rec = Object.assign({ id: Date.now(), d: today(), st: 'new', paid: false, fb: '' }, o); O.unshift(rec); }
  saveO(); clearForm(); render(); window.Home && Home.track('o');
  $('osaved').hidden = false;
  $('osaved').innerHTML = `<b>సేవ్ అయింది ✓ ${esc(rec.name)} గారు · ${rec.trays} ట్రేలు · ${rs(tot(rec))}</b><div class="acts"><a class="b pri" target="_blank" rel="noopener" href="${esc(wa(rec.phone, MSG.confirm(rec)))}">నిర్ధారణ మెసేజ్ పంపండి</a><button class="b" type="button" data-bill="${rec.id}">బిల్లు ఫోటో</button><button class="b" type="button" data-x>సరే</button></div>`;
  $('osaved').scrollIntoView({ behavior: 'smooth', block: 'center' });
};
$('osaved').addEventListener('click', e => { const bb = e.target.closest('[data-bill]'); if (bb) { const o = O.find(x => x.id === +bb.dataset.bill); if (o) billCard(o); return; } if (e.target.closest('[data-x]') || e.target.closest('a')) setTimeout(() => { $('osaved').hidden = true; }, 400); });
$('ocancel').onclick = clearForm;

/* ---------- eggs ---------- */
function renderEggs() {
  const t = today(), n = +EGGS[t] || 0; $('oeggs').value = n || '';
  $('oeggsays').textContent = n ? `ఈరోజు ${n} గుడ్లు = ${Math.floor(n / 30)} ట్రేలు ${n % 30 ? (n % 30) + ' గుడ్లు' : ''}` : 'ఈరోజు ఎన్ని గుడ్లు సేకరించారో రాయండి (పిల్లలు లెక్కపెట్టొచ్చు!)';
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(iso(d)); }
  const max = Math.max(30, ...days.map(d => +EGGS[d] || 0));
  $('oweek').innerHTML = days.map(d => { const v = +EGGS[d] || 0; return `<div class="bar"><span style="height:${Math.round(v / max * 100)}%"></span><b>${v || ''}</b><small>${['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'][new Date(d).getDay()]}</small></div>`; }).join('');
  const wk = days.reduce((a, d) => a + (+EGGS[d] || 0), 0); $('oeggweek').textContent = wk ? `ఈ 7 రోజుల్లో ${wk} గుడ్లు (${(wk / 30).toFixed(1)} ట్రేలు), రోజుకి సగటు ${Math.round(wk / 7)}` : '';
}
$('oeggsave').onclick = () => { const v = Math.max(0, Math.round(+$('oeggs').value || 0)); EGGS[today()] = v; saveE(); renderEggs(); say('గుడ్ల లెక్క సేవ్ అయింది ✓'); };

/* ---------- summary ---------- */
function renderSum() {
  const t = today(), wk = new Date(); wk.setDate(wk.getDate() - 6); const w0 = iso(wk), m0 = t.slice(0, 8) + '01';
  const week = O.filter(o => o.d >= w0), month = O.filter(o => o.d >= m0), unpaid = O.filter(o => !o.paid);
  const got = O.filter(o => o.paid && (o.pd || o.d) >= m0).reduce((a, o) => a + tot(o), 0);
  $('osum').innerHTML = [
    ['ఈ వారం అమ్మినవి', week.reduce((a, o) => a + (+o.trays || 0), 0) + ' ట్రేలు', `${week.length} ఆర్డర్లు`],
    ['ఈ నెల వచ్చిన డబ్బు', rs(got), `${month.length} ఆర్డర్లు`],
    ['ఇంకా రావాల్సింది', rs(unpaid.reduce((a, o) => a + tot(o), 0)), `${unpaid.length} మంది`],
    ['మొత్తం కస్టమర్లు', customers().length, 'అందరూ']
  ].map(([l, v, s]) => `<div class="stat"><small>${l}</small><b>${v}</b><span>${s}</span></div>`).join('');
}

/* ---------- order list ---------- */
let filt = 'open';
function orderCard(o) {
  const late = !o.paid && daysAgo(o.d) >= 3;
  const qrBtn = `<button class="b sm" data-a="qr">బిల్లు ఫోటో</button>`;
  return `<div class="oc${o.paid && o.st === 'sent' ? ' done' : ''}" data-id="${o.id}">
    <div class="oh"><b>${esc(o.name)}</b><span>${esc(o.place || '')}</span><small>${nice(o.d)}</small></div>
    <p class="ol">${o.trays} ట్రేలు × ₹${o.rate}${+o.dc ? ' + ₹' + o.dc + ' డెలివరీ' : ''} = <b>${rs(tot(o))}</b>${o.when ? ' · పంపే రోజు: ' + esc(o.when) : ''}</p>
    <div class="tags2"><span class="${o.st === 'sent' ? 'ok' : 'todo'}">${o.st === 'sent' ? 'పంపించాం ✓' : 'పంపాలి'}</span><span class="${o.paid ? 'ok' : late ? 'late' : 'todo'}">${o.paid ? 'డబ్బు వచ్చింది ✓' : late ? `డబ్బు బాకీ · ${daysAgo(o.d)} రోజులు` : 'డబ్బు రావాలి'}</span>${o.fb ? '<span class="ok">అభిప్రాయం ఉంది</span>' : ''}</div>
    <div class="acts">
      ${o.st !== 'sent' ? `<a class="b pri sm" data-a="sent" target="_blank" rel="noopener" href="${esc(wa(o.phone, MSG.sent(o)))}">పంపించాం + మెసేజ్</a>` : ''}
      ${!o.paid ? `<a class="b pri sm" data-a="paid" target="_blank" rel="noopener" href="${esc(wa(o.phone, MSG.thanks(o)))}">డబ్బు వచ్చింది + థ్యాంక్స్</a>` : ''}
      ${!o.paid ? `<a class="b sm" target="_blank" rel="noopener" href="${esc(wa(o.phone, MSG.remind(o)))}">డబ్బు గుర్తు చేయండి</a>` : ''}
      ${qrBtn}
      <a class="b sm" target="_blank" rel="noopener" href="${esc(wa(o.phone, MSG.confirm(o)))}">నిర్ధారణ మెసేజ్</a>
      <button class="b sm" data-a="fb">అభిప్రాయం</button><button class="b sm" data-a="edit">సరిచేయి</button><button class="b sm" data-a="del" aria-label="తీసేయి">✕</button>
    </div>
    <div class="fbbox" hidden><label for="fb-${o.id}">కస్టమర్ ఏమన్నారు? (వారి మాటల్లోనే)</label><textarea id="fb-${o.id}" rows="2">${esc(o.fb || '')}</textarea>
      <div class="acts"><button class="b sm pri" data-a="fbsave">సేవ్</button>${o.fb ? '<button class="b sm" data-a="fbposter">ఈ మాటతో పోస్టర్</button>' : ''}</div>
      <p class="small">పోస్టర్ పెట్టే ముందు కస్టమర్ అనుమతి తీసుకోండి. నిజమైన మాటలే వాడండి.</p></div>
    <div class="delask" hidden>ఈ ఆర్డర్ తీసేయాలా? <button class="b sm" data-a="delyes">అవును, తీసేయి</button><button class="b sm" data-a="delno">వద్దు</button></div>
  </div>`;
}
function render() {
  const list = O.filter(o => filt === 'open' ? (o.st !== 'sent' || !o.paid) : filt === 'unpaid' ? !o.paid : daysAgo(o.d) <= 60);
  document.querySelectorAll('#ofilt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filt));
  $('olist').innerHTML = list.length ? list.slice(0, 80).map(orderCard).join('') : `<p class="empty">${O.length ? 'ఇక్కడ ఏమీ లేవు – అన్నీ పూర్తయ్యాయి ✓' : 'ఇంకా ఆర్డర్లు లేవు. పైన మొదటి ఆర్డర్ రాయండి.'}</p>`;
  renderSum(); renderRemind(); fillCustList();
}
$('ofilt').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filt = b.dataset.f; render(); } };
$('olist').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const card = b.closest('[data-id]'), o = O.find(x => x.id === +card.dataset.id); if (!o) return; const a = b.dataset.a;
  if (a === 'sent') { o.st = 'sent'; o.sd = today(); saveO(); setTimeout(render, 500); return; }
  if (a === 'paid') { o.paid = true; o.pd = today(); saveO(); setTimeout(render, 500); return; }
  if (a === 'qr') { billCard(o); return; }
  if (a === 'fb') { const f = card.querySelector('.fbbox'); f.hidden = !f.hidden; return; }
  if (a === 'fbsave') { o.fb = card.querySelector('textarea').value.trim(); saveO(); render(); say('అభిప్రాయం సేవ్ అయింది ✓'); return; }
  if (a === 'fbposter') { reviewPoster(o); return; }
  if (a === 'edit') { editId = o.id; F.forEach(k => $('of-' + k).value = o[k] != null ? o[k] : ''); $('osave').textContent = 'మార్పులు సేవ్ చేయండి'; $('ocancel').hidden = false; calc(); $('oform').scrollIntoView({ behavior: 'smooth' }); return; }
  if (a === 'del') { card.querySelector('.delask').hidden = false; return; }
  if (a === 'delno') { card.querySelector('.delask').hidden = true; return; }
  if (a === 'delyes') { O = O.filter(x => x !== o); saveO(); render(); }
});

/* ---------- reorder reminders ---------- */
function renderRemind() {
  const list = customers().filter(c => ph10(c.phone).length === 10 && daysAgo(c.last) >= 10 && !(REM[c.key] && daysAgo(REM[c.key]) < 7)).sort((a, b) => a.last.localeCompare(b.last)).slice(0, 10);
  $('oremcard').hidden = !list.length;
  $('orem').innerHTML = list.map(c => `<div class="rem"><div><b>${esc(c.name)}</b><small>${esc(c.place || '')} · చివరి ఆర్డర్ ${daysAgo(c.last)} రోజుల క్రితం · ${c.n} సార్లు</small></div><a class="b sm pri" data-k="${esc(c.key)}" target="_blank" rel="noopener" href="${esc(wa(c.phone, MSG.reorder(c)))}">గుర్తు చేయండి</a></div>`).join('');
}
$('orem').addEventListener('click', e => { const a = e.target.closest('[data-k]'); if (a) { REM[a.dataset.k] = today(); put('sf-remind-v1', REM); setTimeout(renderRemind, 500); } });

/* ---------- automatic posters ---------- */
function toPoster(tpl, vals) { const P = SF.P; P.v[tpl] = Object.assign({}, P.v[tpl] || {}, vals); SF.saveP(); SF.go('poster:' + tpl); setTimeout(() => SF.buildFields(), 50); }
$('ostock').onclick = () => { const n = +EGGS[today()] || 0; if (!n) { say('ముందు ఈరోజు గుడ్ల లెక్క రాయండి.'); return; } toPoster('fresh', { stock: String(Math.floor(n / 30)) }); };
$('oweekp').onclick = () => {
  const wk = new Date(); wk.setDate(wk.getDate() - 6); const w0 = iso(wk), week = O.filter(o => o.d >= w0);
  if (!week.length) { say('ఈ వారం ఆర్డర్లు ఇంకా లేవు. ఆర్డర్లు రాస్తే రిపోర్ట్ పోస్టర్ తయారవుతుంది.'); return; }
  const trays = week.reduce((a, o) => a + (+o.trays || 0), 0), fams = new Set(week.map(o => ph10(o.phone) || o.name)).size;
  const cnt = {}; week.forEach(o => { const p = String(o.place || '').trim(); if (p) cnt[p] = (cnt[p] || 0) + 1; });
  const places = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3);
  toPoster('dispatch', { head: `ఈ వారం ${fams} ${fams === 1 ? 'కుటుంబానికి' : 'కుటుంబాలకు'} తాజా గుడ్లు!`, count: String(trays), place: places.join(' • ') || SF.town(), sub: 'మీ నమ్మకానికి ధన్యవాదాలు' });
};
function reviewPoster(o) { toPoster('review', { quote: o.fb, who: o.name + ' గారు', place: o.place || '' }); }
$('oreview').onclick = () => { const o = O.find(x => x.fb); if (!o) { say('ఇంకా అభిప్రాయాలు లేవు. ఆర్డర్ లో "అభిప్రాయం" నొక్కి కస్టమర్ మాట రాయండి.'); return; } reviewPoster(o); };

/* ---------- bill image (with UPI QR when money is still due) ---------- */
async function billCard(o) {
  const W = 1080, H = 1500, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const amt = tot(o), due = !o.paid, qr = due && D.upi && window.qrcode;
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#2f6b26'); g.addColorStop(1, '#3f8a33'); x.fillStyle = g; x.fillRect(0, 0, W, 250);
  if (D.logo) { const i = new Image(); await new Promise(r => { i.onload = r; i.onerror = r; i.src = D.logo; }); if (i.width) { x.save(); x.beginPath(); x.arc(140, 125, 88, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); x.drawImage(i, 52, 37, 176, 176); x.restore(); } }
  const tx = D.logo ? 620 : W / 2;
  let f = SF.fit(x, D.farm, SF.FH, 400, 78, W - 360, 1); SF.lines(x, f.L, f.s, SF.FH, 400, tx, 82 - f.s * .5, 1.2, '#ffffff', null, 0);
  SF.lines(x, [`ఫోన్: ${SF.phFmt()}`], 34, SF.FB, 700, tx, 172, 1.2, '#fff3c4', null, 0);
  x.fillStyle = '#4a2a0c'; SF.lines(x, ['బిల్లు'], 64, SF.FH, 400, W / 2, 285, 1.2, '#c2410c', null, 0);
  SF.lines(x, [`${o.name} గారు${o.place ? ' · ' + o.place : ''}`], 42, SF.FB, 700, W / 2, 370, 1.25, '#4a2a0c', null, 0);
  SF.lines(x, [`తేదీ: ${nice(o.d)} ${String(o.d).slice(0, 4)}`], 32, SF.FB, 400, W / 2, 428, 1.25, '#6e5a42', null, 0);
  // receipt rows
  const L = 110, Rr = W - 110; let y = 545;
  const row = (a, b, big, col) => { x.font = `${big ? 900 : 700} ${big ? 50 : 38}px ${SF.FB}`; x.fillStyle = col || '#2b1d0f'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText(a, L, y); x.textAlign = 'right'; x.fillText(b, Rr, y); x.textAlign = 'left'; y += big ? 80 : 66; };
  const dash = () => { x.save(); x.strokeStyle = '#d9c29f'; x.lineWidth = 3; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(L, y - 36); x.lineTo(Rr, y - 36); x.stroke(); x.restore(); y += 16; };
  row(`${D.product || 'గుడ్లు'}  ${o.trays} ట్రే × ₹${o.rate}`, rs(sub(o)));
  row('డెలివరీ ఛార్జీ', rs(+o.dc || 0));
  dash(); row('మొత్తం', rs(amt), true, '#c2410c');
  if (o.when) { SF.lines(x, [`పంపే రోజు: ${o.when}`], 32, SF.FB, 400, W / 2, y - 30, 1.2, '#6e5a42', null, 0); y += 30; }
  if (!due) {
    x.save(); x.translate(W / 2, y + 230); x.rotate(-.12); x.strokeStyle = '#2f6b26'; x.lineWidth = 12; SF.rr(x, -330, -110, 660, 220, 40); x.stroke();
    SF.lines(x, ['చెల్లించారు ✓'], 96, SF.FH, 400, 0, -64, 1.2, '#2f6b26', null, 0); x.restore();
    SF.lines(x, [o.pd ? `డబ్బు అందిన రోజు: ${nice(o.pd)}` : 'డబ్బు అందింది'], 34, SF.FB, 700, W / 2, y + 400, 1.3, '#6e5a42', null, 0);
  } else if (qr) {
    const url = `upi://pay?pa=${encodeURIComponent(D.upi)}&pn=${encodeURIComponent(D.farmEn || 'Farm')}&am=${amt.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Eggs ' + o.trays + ' trays')}`;
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), qs = 520, qx = (W - qs) / 2, qy = y, pad = 26, cs = (qs - pad * 2) / n;
    x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.15)'; x.shadowBlur = 30; SF.rr(x, qx, qy, qs, qs, 28); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#111';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(qx + pad + k * cs, qy + pad + r * cs, Math.ceil(cs), Math.ceil(cs));
    SF.lines(x, ['Google Pay / PhonePe / Paytm లో స్కాన్ చేయండి'], 36, SF.FB, 700, W / 2, qy + qs + 24, 1.3, '#2f6b26', null, 0);
    SF.lines(x, [`UPI: ${D.upi}`], 32, SF.FB, 400, W / 2, qy + qs + 78, 1.3, '#6e5a42', null, 0);
  } else {
    SF.lines(x, ['చెల్లించడానికి:'], 40, SF.FB, 700, W / 2, y + 40, 1.3, '#2f6b26', null, 0);
    SF.lines(x, [upiLine()], 40, SF.FB, 700, W / 2, y + 110, 1.3, '#4a2a0c', null, 0);
    SF.lines(x, ['(UPI ID ని "వివరాలు" లో రాస్తే ఇక్కడ QR వస్తుంది)'], 28, SF.FB, 400, W / 2, y + 180, 1.3, '#9a8466', null, 0);
  }
  SF.lines(x, ['మా గుడ్లు కొన్నందుకు ధన్యవాదాలు!'], 38, SF.FB, 700, W / 2, H - 110, 1.3, '#2f6b26', null, 0);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  const msg = due ? `${o.name} గారు, మీ బిల్లు: ${o.trays} ట్రేలు, మొత్తం ${rs(amt)}.${qr ? ' ఈ QR ని Google Pay / PhonePe లో స్కాన్ చేసి చెల్లించొచ్చు' : ' ' + upiLine()} 🙏` : `${o.name} గారు, డబ్బులు అందాయి ✅ మీ బిల్లు ఇదిగో. ధన్యవాదాలు 🙏`;
  SF.share(b, `bill-${o.name}-${amt}.jpg`, msg, 'ohint', () => say('బిల్లు సేవ్ కాలేదు. మళ్లీ ప్రయత్నించండి.'));
}

/* ---------- paste an order from WhatsApp ---------- */
const TD = { 'ఒక': 1, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'తొమ్మిది': 9, 'పది': 10, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'ten': 10 };
function parseOrder(t) {
  t = String(t || '').replace(/[*_~]/g, '').replace(/\r/g, '');
  const r = {}, pick = re => { const m = t.match(re); return m ? m[1].trim() : ''; };
  r.name = pick(/(?:పేరు|name)\s*[:：-]\s*([^\n]+)/i);
  let p = pick(/(?:ఫోన్|phone|mobile|నంబర్)\s*[:：-]\s*([+\d][\d\s-]{8,})/i);
  if (!p) { const m = t.replace(/(\d)[\s-](?=\d)/g, '$1').match(/(?:\+?91)?([6-9]\d{9})(?!\d)/); if (m) p = m[1]; }
  r.phone = ph10(p);
  r.place = pick(/(?:ఊరు|town|city|place|village)\s*[:：-]\s*([^\n]+)/i);
  const addr = pick(/(?:చిరునామా|address)\s*[:：-]\s*([^\n]+)/i);
  let n = pick(/(?:ట్రేలు|trays?)\s*[:：-]\s*(\d+)/i);
  if (!n) { const m = t.match(/(\d+)\s*(?:ట్రే|tray)/i); if (m) n = m[1]; }
  if (!n) { const m = t.match(new RegExp('(' + Object.keys(TD).join('|') + ')\\s*(?:ట్రే|tray)', 'i')); if (m) n = String(TD[m[1].toLowerCase()] || TD[m[1]]); }
  r.trays = n;
  const rate = t.match(/ట్రేలు\s*[:：-]\s*\d+\s*[×x*]\s*₹?\s*(\d+)/i); if (rate) r.rate = rate[1];
  r.when = pick(/(?:ఎప్పుడు|when)\s*[:：-]\s*([^\n]+)/i);
  const dz = pick(/(?:డజన్లు|dozens?)\s*[:：-]\s*(\d+)/i);
  r.note = [dz ? 'డజన్లు: ' + dz : '', addr ? 'చిరునామా: ' + addr : ''].filter(Boolean).join(' · ');
  return r;
}
function fillFromPaste(t) {
  const r = parseOrder(t), got = [];
  [['name', 'పేరు'], ['phone', 'ఫోన్'], ['place', 'ఊరు'], ['trays', 'ట్రేలు'], ['rate', 'ధర'], ['when', 'ఎప్పుడు'], ['note', 'చిరునామా']].forEach(([k, l]) => { if (r[k]) { $('of-' + k).value = r[k]; got.push(l); } });
  if (r.phone && !r.name) { const c = customers().find(c => ph10(c.phone) === r.phone); if (c) { $('of-name').value = c.name; if (!r.place && c.place) $('of-place').value = c.place; got.push('పేరు (పాత కస్టమర్)'); } }
  calc();
  if (!got.length) { say('ఈ మెసేజ్ లో ఆర్డర్ వివరాలు దొరకలేదు. చేత్తో రాయండి.'); return; }
  const miss = !$('of-name').value ? ' పేరు రాయండి.' : !$('of-trays').value ? ' ఎన్ని ట్రేలో రాయండి.' : ' సరిచూసి "ఆర్డర్ సేవ్ చేయండి" నొక్కండి.';
  say('నిండింది ✓ ' + got.join(', ') + '.' + miss);
  $('opastebox').open = false; $('opaste').value = '';
  $('oform').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('oparse').onclick = () => fillFromPaste($('opaste').value);
$('opastebtn').onclick = async () => { try { const t = await navigator.clipboard.readText(); if (t) { $('opaste').value = t; fillFromPaste(t); } else say('క్లిప్‌బోర్డ్ ఖాళీగా ఉంది. ముందు వాట్సాప్ లో మెసేజ్ Copy చేయండి.'); } catch (e) { say('ఈ ఫోన్ క్లిప్‌బోర్డ్ ఇవ్వలేదు. పెట్టెలో నొక్కి పట్టి "Paste" చేయండి.'); $('opaste').focus(); } };
$('opaste').addEventListener('paste', () => setTimeout(() => { if ($('opaste').value.trim()) fillFromPaste($('opaste').value); }, 50));

/* ---------- backup ---------- */
$('obackup').onclick = () => {
  const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('sf-')) data[k] = localStorage.getItem(k); }
  const blob = new Blob([JSON.stringify({ app: 'surya-farms', v: 1, at: new Date().toISOString(), data })], { type: 'text/plain' });
  try { localStorage.setItem('sf-lastbackup', JSON.stringify(today())); } catch (e) {}
  SF.share(blob, `farm-backup-${today()}.txt`, `${D.farm} యాప్ బ్యాకప్ (${nice(today())})`, 'ohint', () => say('బ్యాకప్ సేవ్ కాలేదు.'));
};
$('orestore').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const j = JSON.parse(await f.text()); if (j.app !== 'surya-farms' || !j.data) throw 0; $('oask').hidden = false; $('oask').innerHTML = `ఈ బ్యాకప్ (${esc(String(j.at).slice(0, 10))}) తో ఇప్పుడున్న వివరాలన్నీ మారిపోతాయి. సరేనా? <div class="acts"><button class="b pri" id="oyes">అవును, తెచ్చుకో</button><button class="b" id="ono">వద్దు</button></div>`;
    $('oyes').onclick = () => { Object.entries(j.data).forEach(([k, v]) => { try { localStorage.setItem(k, v); } catch (er) {} }); location.reload(); }; $('ono').onclick = () => { $('oask').hidden = true; };
  } catch (er) { say('ఇది ఈ యాప్ బ్యాకప్ ఫైల్ కాదు.'); }
};

clearForm(); renderEggs(); render();
window.Orders = { filter: f => { filt = ['open', 'unpaid', 'all'].includes(f) ? f : 'open'; render(); $('olist').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, parse: parseOrder, refresh: () => { if (!editId && !$('of-rate').value && D.tray) { $('of-rate').value = D.tray; calc(); } renderEggs(); render(); }, _test: { O: () => O } };
})();
