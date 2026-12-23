/* Online shop page for customers: the app writes a ready shop.html with the farm's details, prices and logo.
   Customers open the link, choose trays, fill name/town and tap one button: the order arrives on the farm's WhatsApp. */
(() => {
const SF = window.SF, $ = i => document.getElementById(i), { D, esc } = SF;
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
function data() {
  const places = (SF.P.v.delivery && SF.P.v.delivery.places) || 'హైదరాబాద్ • విజయవాడ • విశాఖపట్నం • గుంటూరు • రాజమహేంద్రవరం • ఏలూరు • వరంగల్ • తిరుపతి';
  return { farm: D.farm, en: D.farmEn || '', product: D.product, phone: SF.ph(), phFmt: SF.phFmt(), owner: D.owner, place: D.place, hens: D.hens, tray: +D.tray || 0, dozen: +D.dozen || 0, egg: +D.egg || 0, dnote: D.dnote, upi: D.upi, places, logo: D.logo || '', at: new Date().toISOString().slice(0, 10) };
}
function html(d) {
  return `<!DOCTYPE html>
<html lang="te">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.farm)} – ${esc(d.product)} | ఆన్‌లైన్ ఆర్డర్</title>
<meta name="description" content="${esc(d.farm)}: సహజంగా పెంచిన కోళ్ల తాజా ${esc(d.product)}. ఆంధ్రప్రదేశ్ & తెలంగాణ అంతటా డెలివరీ. ఇక్కడే ఆర్డర్ చేయండి.">
<meta property="og:title" content="${esc(d.farm)} – ${esc(d.product)}">
<meta property="og:description" content="తాజా ${esc(d.product)} – ఇక్కడ నొక్కి వాట్సాప్ లో ఆర్డర్ చేయండి">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;700;900&family=Ramabhadra&display=swap">
<style>
:root{--sun:#e8730c;--leaf:#2f6b26;--yolk:#ffc23a;--ink:#2b1d0f;--mute:#6e5a42;--line:#efd9ba;--card:#fff8ec}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#fffdf8;color:var(--ink);font:17px/1.6 "Noto Sans Telugu",system-ui,sans-serif}
header{background:linear-gradient(180deg,#ffcf7a,#ffe9c4 60%,#fff6e4);text-align:center;padding:22px 16px 18px}
header img{width:132px;height:132px;border-radius:50%;box-shadow:0 8px 24px rgba(120,60,0,.25)}
h1{font:400 clamp(32px,8vw,46px)/1.15 "Ramabhadra","Noto Sans Telugu",sans-serif;color:#c2410c;margin:10px 0 2px}
.en{font-weight:900;letter-spacing:.12em;color:var(--leaf);font-size:14px}
.tag{display:inline-block;background:var(--leaf);color:#fff;border-radius:999px;padding:4px 14px;font-weight:700;margin-top:8px}
main{max-width:620px;margin:0 auto;padding:16px}
.card{background:var(--card);border-radius:18px;padding:16px;margin:0 0 14px}
h2{font:400 26px/1.2 "Ramabhadra","Noto Sans Telugu",sans-serif;margin:0 0 6px;color:var(--leaf)}
.why{display:grid;gap:8px;margin:0;padding:0;list-style:none}.why li{background:#fff;border-radius:12px;padding:10px 12px;border:1px solid var(--line)}
.prod{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}.prod:last-child{border:0}
.prod div{flex:1}.prod b{display:block;font-size:18px}.prod small{color:var(--mute)}
.step{display:flex;align-items:center;gap:6px}.step button{width:44px;height:44px;border-radius:12px;border:2px solid var(--line);background:#fff;font:900 22px sans-serif;color:var(--leaf);cursor:pointer}
.step output{min-width:34px;text-align:center;font-weight:900;font-size:20px}
label{display:block;font-weight:700;color:var(--mute);margin:10px 0 4px;font-size:15px}
input,textarea{width:100%;min-height:48px;font:inherit;font-size:17px;padding:10px 12px;border-radius:12px;border:2px solid var(--line);background:#fff;color:var(--ink)}
.chips{display:flex;gap:8px;flex-wrap:wrap}.chips button{flex:1 1 90px;min-height:44px;border-radius:12px;border:2px solid var(--line);background:#fff;font:inherit;font-weight:700;cursor:pointer}
.chips button[aria-pressed=true]{border-color:var(--sun);background:#fff0dc}
.total{font-weight:900;font-size:22px;color:var(--leaf);margin:12px 0 0}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:58px;border-radius:16px;background:var(--leaf);color:#fff;font-weight:900;font-size:19px;text-decoration:none;margin:0 0 10px;text-align:center;padding:8px 14px}
.btn.call{background:#fff;color:var(--leaf);border:2px solid var(--leaf)}
.err{color:#c2410c;font-weight:700;min-height:1.4em}
.soon{background:#eef7ea}
footer{text-align:center;color:var(--mute);font-size:14px;padding:10px 16px 30px}
</style>
</head>
<body>
<header>
  ${d.logo ? `<img src="${d.logo}" alt="${esc(d.farm)} లోగో">` : ''}
  <h1>${esc(d.farm)}</h1>
  ${d.en ? `<div class="en">${esc(d.en.toUpperCase())}</div>` : ''}
  <span class="tag">${esc(d.product)}</span>
</header>
<main>
  <div class="card">
    <h2>ఎందుకు మా గుడ్లు?</h2>
    <ul class="why">
      <li>${d.hens ? esc(d.hens) + ' కి పైగా ' : ''}నాటు కోళ్లు – బయట తిరుగుతూ సహజంగా పెరుగుతాయి</li>
      <li>ప్రతిరోజూ ఉదయం సేకరించిన తాజా గుడ్లు</li>
      <li>పగలకుండా జాగ్రత్తగా ప్యాకింగ్ – ${esc(d.places)}</li>
    </ul>
  </div>
  <div class="card">
    <h2>ఆర్డర్ చేయండి</h2>
    <div id="prods"></div>
    <p class="total" id="total"></p>
    <p style="margin:4px 0 0;color:var(--mute);font-size:15px">${esc(d.dnote || '')}</p>
  </div>
  <div class="card">
    <h2>మీ వివరాలు</h2>
    <label for="n">మీ పేరు</label><input id="n" autocomplete="name">
    <label for="p">ఫోన్ నంబర్</label><input id="p" type="tel" inputmode="numeric" autocomplete="tel">
    <label for="t">ఊరు</label><input id="t" autocomplete="address-level2">
    <label for="a">చిరునామా / బస్ స్టాండ్ (పార్సెల్ ఎక్కడ ఇవ్వాలి?)</label><textarea id="a" rows="2"></textarea>
    <label>ఎప్పుడు కావాలి?</label><div class="chips" id="w"><button type="button" aria-pressed="false">ఈరోజు</button><button type="button" aria-pressed="true">రేపు</button><button type="button" aria-pressed="false">ఈ వారంలో</button></div>
  </div>
  <p class="err" id="err" role="status"></p>
  <a class="btn" id="send" href="#" target="_blank" rel="noopener">వాట్సాప్ లో ఆర్డర్ పంపండి</a>
  <a class="btn call" href="tel:+91${esc(d.phone)}">కాల్ చేయండి: ${esc(d.phFmt)}</a>
  <div class="card soon">
    <h2>త్వరలో: పాలు, పెరుగు, నెయ్యి</h2>
    <p style="margin:0 0 10px">మా గేదెలు, ఆవు నుండి స్వచ్ఛమైన పాలు త్వరలో. ముందుగా పేరు ఇస్తే మొదట మీకే చెబుతాం.</p>
    <a class="btn call" id="milk" href="#" target="_blank" rel="noopener">నాకు చెప్పండి</a>
  </div>
</main>
<footer>${esc(d.farm)} · ${esc(d.owner || '')}<br>${esc(d.place || '')}<br><small>ధరలు ${esc(d.at)} నాటివి</small></footer>
<script>
{
const S=${json(Object.assign({}, d, { logo: '' }))};
const items=[];if(S.tray)items.push(['tray','1 ట్రే (30 గుడ్లు)',S.tray,1]);if(S.dozen)items.push(['dozen','డజను (12 గుడ్లు)',S.dozen,0]);if(!items.length)items.push(['tray','ట్రే (30 గుడ్లు)',0,1]);
const q={};items.forEach(i=>q[i[0]]=i[3]);
const $=i=>document.getElementById(i);
$('prods').innerHTML=items.map(([k,n,p])=>'<div class="prod"><div><b>'+n+'</b><small>'+(p?'₹'+p:'ధర కోసం కాల్ చేయండి')+'</small></div><div class="step"><button type="button" data-k="'+k+'" data-d="-1" aria-label="తగ్గించు">−</button><output id="q-'+k+'">'+q[k]+'</output><button type="button" data-k="'+k+'" data-d="1" aria-label="పెంచు">+</button></div></div>').join('');
let when='రేపు';
const wa=(t)=>'https://api.whatsapp.com/send?phone=91'+S.phone+'&text='+encodeURIComponent(t);
function msg(){const L=['🛒 *కొత్త ఆర్డర్* (షాప్ పేజీ)','పేరు: '+$('n').value.trim(),'ఫోన్: '+$('p').value.trim(),'ఊరు: '+$('t').value.trim()];
  if($('a').value.trim())L.push('చిరునామా: '+$('a').value.trim().replace(/\\n/g,', '));
  let sum=0;items.forEach(([k,n,p])=>{if(q[k]>0){L.push('🥚 '+(k==='tray'?'ట్రేలు':'డజన్లు')+': '+q[k]+(p?' × ₹'+p:''));sum+=q[k]*p}});
  if(sum)L.push('మొత్తం: ₹'+sum+' + డెలివరీ ఛార్జీ');L.push('ఎప్పుడు: '+when);return{t:L.join('\\n'),sum}}
function upd(){items.forEach(([k])=>$('q-'+k).textContent=q[k]);const m=msg();$('total').textContent=m.sum?'మొత్తం: ₹'+m.sum.toLocaleString('en-IN')+' + డెలివరీ':'';$('send').href=wa(m.t)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){q[b.dataset.k]=Math.max(0,Math.min(50,q[b.dataset.k]+ +b.dataset.d));upd();return}
  const c=e.target.closest('#w button');if(c){document.querySelectorAll('#w button').forEach(x=>x.setAttribute('aria-pressed',x===c));when=c.textContent;upd()}});
document.addEventListener('input',upd);
$('send').addEventListener('click',e=>{const n=$('n').value.trim(),t=$('t').value.trim(),any=items.some(([k])=>q[k]>0);
  if(!n||!t||!any){e.preventDefault();$('err').textContent=!any?'కనీసం ఒక ట్రే ఎంచుకోండి.':!n?'మీ పేరు రాయండి.':'మీ ఊరు రాయండి.';return}$('err').textContent='';upd()});
$('milk').href=wa('నమస్తే, మీ ఫార్మ్ పాలు, పెరుగు, నెయ్యి అందుబాటులోకి వచ్చినప్పుడు నాకు చెప్పండి 🙏');
upd();
}
</script>
</body>
</html>`;
}
const url = () => { const s = String(D.site || '').trim(); if (!/^https:\/\//.test(s)) return ''; return s.replace(/\/?$/, '/') + 'shop.html'; };
function shareLink() {
  const u = url(); if (!u) return;
  const t = `🥚 ${D.farm} – ${D.product}\nఇప్పుడు ఆన్‌లైన్ లో ఆర్డర్ చేయండి: ట్రేలు ఎంచుకుని, పేరు రాసి ఒక్క బటన్ నొక్కితే చాలు 👇\n${u}`;
  if (navigator.share) navigator.share({ text: t }).catch(() => SF.copy(t, $('shopcopy'))); else SF.copy(t, $('shopcopy'));
}
function render() {
  const u = url(); $('shoplink').textContent = u || 'పైన మీ వెబ్‌సైట్ లింక్ రాస్తే షాప్ లింక్ ఇక్కడ వస్తుంది';
  $('shopcopy').hidden = !u;
}
$('dsite').value = D.site || '';
$('dsite').addEventListener('input', e => { D.site = e.target.value.trim(); try { localStorage.setItem('sf-details-v1', JSON.stringify(D)); } catch (er) {} render(); });
$('shopmake').onclick = async () => {
  const h = html(data()), b = new Blob([h], { type: 'text/html' });
  $('shopprev').hidden = false; $('shopframe').srcdoc = h;
  SF.save(b, 'shop.html', 'shophint', () => { $('shophint').textContent = 'ఫైల్ సేవ్ కాలేదు. ఫోన్ లో Chrome లో తెరిచి మళ్లీ ప్రయత్నించండి.'; });
};
$('shopcopy').onclick = shareLink;
render();
window.Shop = { url, shareLink, html, data };
})();
