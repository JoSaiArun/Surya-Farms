/* Farm logos drawn on the phone: nature-style badges with the farm's own name. */
window.FarmLogo = (() => {
  const FH = '"Ramabhadra","Noto Sans Telugu",sans-serif', FB = '"Noto Sans Telugu",sans-serif';
  const STYLES = [
    { id: 'rise', n: 'సూర్యోదయ ముద్ర', e: 'Sunrise seal' },
    { id: 'nature', n: 'ప్రకృతి ముద్ర', e: 'Nature badge' },
    { id: 'egg', n: 'గుడ్డు & ఆకు', e: 'Egg & leaf' },
    { id: 'hen', n: 'సూర్యుడు & కోడి', e: 'Sun & hen' },
    { id: 'seal', n: 'పాత కాలం ముద్ర', e: 'Classic seal' }
  ];
  const TONES = ['#ead0a8', '#dcb284', '#f0d9b5', '#d6a676', '#e4c094'];

  /* ---------- small helpers ---------- */
  function egg(x, a, b, r, rot, tone) {
    x.save(); x.translate(a, b); x.rotate(rot || 0); x.beginPath(); x.moveTo(0, -1.3 * r);
    x.bezierCurveTo(.72 * r, -1.3 * r, r, -.35 * r, r, .2 * r); x.bezierCurveTo(r, .75 * r, .55 * r, r, 0, r);
    x.bezierCurveTo(-.55 * r, r, -r, .75 * r, -r, .2 * r); x.bezierCurveTo(-r, -.35 * r, -.72 * r, -1.3 * r, 0, -1.3 * r);
    const g = x.createRadialGradient(-.35 * r, -.6 * r, r * .06, 0, 0, r * 1.5); g.addColorStop(0, '#fff8ec'); g.addColorStop(.42, tone); g.addColorStop(1, '#8f5f34');
    x.fillStyle = g; x.fill(); x.restore();
  }
  function fitFont(x, text, fam, w, size, maxW) { let s = size; for (;;) { x.font = `${w} ${s}px ${fam}`; if (x.measureText(text).width <= maxW || s < 14) return s; s -= 2; } }
  function arcText(x, text, cx, cy, r, top, size, color, spacing) {
    x.save(); x.font = `900 ${size}px ${FB}`; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
    const ch = [...text], w = ch.map(c => x.measureText(c).width + spacing), tot = w.reduce((a, b) => a + b, 0) - spacing, ang = tot / r;
    let a = top ? -Math.PI / 2 - ang / 2 : Math.PI / 2 + ang / 2;
    ch.forEach((c, i) => { const half = (w[i] - spacing) / 2 / r, mid = top ? a + half : a - half; x.save(); x.translate(cx + Math.cos(mid) * r, cy + Math.sin(mid) * r); x.rotate(top ? mid + Math.PI / 2 : mid - Math.PI / 2); x.fillText(c, 0, 0); x.restore(); a = top ? a + w[i] / r : a - w[i] / r; });
    x.restore();
  }
  function leafIcon(x, cx, cy, s, col) { x.save(); x.translate(cx, cy); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * .9, s, 0); x.quadraticCurveTo(0, s * .9, -s, 0); x.fillStyle = col; x.fill(); x.restore(); }
  function wheat(x, x0, y0, x1, y1, bend, n, size, col, dark) {
    const cx = (x0 + x1) / 2 + bend, cy = (y0 + y1) / 2, pt = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
    x.save(); x.strokeStyle = dark; x.lineWidth = size * .16; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(cx, cy, x1, y1); x.stroke();
    for (let i = 0; i < n; i++) {
      const t = .45 + .55 * i / n, [px, py] = pt(t), [qx, qy] = pt(Math.min(1, t + .01)), ang = Math.atan2(qy - py, qx - px);
      for (const side of [-1, 1]) {
        x.save(); x.translate(px, py); x.rotate(ang + side * .55); const g = x.createLinearGradient(0, -size * .3, 0, size * .3); g.addColorStop(0, col); g.addColorStop(1, dark);
        x.beginPath(); x.ellipse(size * .55, 0, size * .55, size * .24, 0, 0, 7); x.fillStyle = g; x.fill();
        x.strokeStyle = dark; x.lineWidth = size * .04; x.beginPath(); x.moveTo(size * 1.05, 0); x.lineTo(size * 1.9, -side * size * .05); x.stroke(); x.restore();
      }
    }
    const [tx, ty] = pt(1); x.save(); x.translate(tx, ty); x.beginPath(); x.ellipse(0, -size * .3, size * .22, size * .5, 0, 0, 7); x.fillStyle = col; x.fill(); x.restore();
    x.restore();
  }
  /* a country hen facing right, s = size in px, (cx,cy) = middle of the body */
  function hen(x, cx, cy, s) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round'; x.lineCap = 'round';
    // shadow
    x.fillStyle = 'rgba(40,30,10,.22)'; x.beginPath(); x.ellipse(.02, .64, .5, .07, 0, 0, 7); x.fill();
    // tail
    const tails = [[-.95, -.62, -.70, -.80], [-.98, -.42, -.80, -.66], [-.92, -.22, -.86, -.48], [-.80, -.05, -.88, -.28]];
    tails.forEach(([c1x, c1y, tx, ty], i) => {
      const g = x.createLinearGradient(-.4, 0, tx, ty); g.addColorStop(0, '#2a2216'); g.addColorStop(.6, i % 2 ? '#24463a' : '#1d3a2e'); g.addColorStop(1, '#3f6b54');
      x.beginPath(); x.moveTo(-.36, -.12 + i * .05); x.quadraticCurveTo(c1x, c1y, tx, ty); x.quadraticCurveTo(c1x + .2, c1y + .16, -.30, .02 + i * .06); x.closePath(); x.fillStyle = g; x.fill();
    });
    // legs
    x.strokeStyle = '#e09a2e'; x.lineWidth = .045;
    for (const lx of [-.02, .14]) { x.beginPath(); x.moveTo(lx, .34); x.lineTo(lx + .01, .60); x.stroke(); x.lineWidth = .03; for (const d of [-.07, 0, .08]) { x.beginPath(); x.moveTo(lx + .01, .60); x.lineTo(lx + .01 + .09 + d * .4, .63 + Math.abs(d) * .2); x.stroke(); } x.beginPath(); x.moveTo(lx + .01, .60); x.lineTo(lx - .06, .62); x.stroke(); x.lineWidth = .045; }
    // body
    x.beginPath(); x.moveTo(.08, -.30);
    x.bezierCurveTo(-.10, -.32, -.34, -.24, -.46, -.08);
    x.bezierCurveTo(-.56, .08, -.50, .28, -.32, .36);
    x.bezierCurveTo(-.12, .46, .16, .46, .32, .34);
    x.bezierCurveTo(.50, .22, .56, .02, .47, -.14);
    x.bezierCurveTo(.42, -.24, .40, -.34, .42, -.42);
    x.lineTo(.24, -.50);
    x.bezierCurveTo(.16, -.44, .12, -.36, .08, -.30); x.closePath();
    let g = x.createRadialGradient(.05, .02, .05, .0, .05, .62); g.addColorStop(0, '#d47a36'); g.addColorStop(.6, '#a5481a'); g.addColorStop(1, '#6e2c0d'); x.fillStyle = g; x.fill();
    // feather texture
    x.save(); x.clip(); x.strokeStyle = 'rgba(70,25,5,.28)'; x.lineWidth = .012;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { const px = -.45 + c * .11 + (r % 2) * .05, py = -.22 + r * .09; x.beginPath(); x.arc(px, py, .05, .2, Math.PI - .2); x.stroke(); }
    x.restore();
    // golden neck hackles
    x.beginPath(); x.moveTo(.42, -.42); x.bezierCurveTo(.48, -.26, .52, -.10, .40, .02); x.bezierCurveTo(.30, -.04, .16, -.12, .06, -.26); x.bezierCurveTo(.12, -.36, .18, -.46, .24, -.50); x.closePath();
    g = x.createLinearGradient(.3, -.5, .3, .02); g.addColorStop(0, '#f0b84a'); g.addColorStop(1, '#b8601e'); x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(120,55,10,.5)'; x.lineWidth = .01; for (let i = 0; i < 9; i++) { const sx = .12 + i * .035; x.beginPath(); x.moveTo(sx + .05, -.44 + i * .01); x.quadraticCurveTo(sx + .02, -.2, sx - .04, -.06 + i * .01); x.stroke(); }
    // wing
    x.beginPath(); x.moveTo(.12, -.12); x.bezierCurveTo(-.06, -.16, -.30, -.08, -.38, .06); x.bezierCurveTo(-.30, .18, -.12, .24, .10, .18); x.bezierCurveTo(.20, .12, .22, -.04, .12, -.12); x.closePath();
    g = x.createLinearGradient(-.3, -.1, .1, .2); g.addColorStop(0, '#6a2a0c'); g.addColorStop(1, '#a24a1c'); x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(40,12,2,.55)'; x.lineWidth = .014; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(.08 - i * .07, -.06 + i * .02); x.quadraticCurveTo(.02 - i * .08, .10 + i * .01, -.08 - i * .06, .16 + i * .005); x.stroke(); }
    // head
    x.beginPath(); x.arc(.36, -.55, .13, 0, 7); g = x.createRadialGradient(.33, -.6, .02, .36, -.55, .14); g.addColorStop(0, '#e9a24c'); g.addColorStop(1, '#b0581c'); x.fillStyle = g; x.fill();
    // comb
    x.fillStyle = '#d42a1e'; [[.25, -.66, .05], [.31, -.71, .058], [.38, -.72, .055], [.44, -.69, .045]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
    x.beginPath(); x.moveTo(.22, -.64); x.lineTo(.48, -.66); x.lineTo(.44, -.60); x.lineTo(.26, -.60); x.closePath(); x.fill();
    // face patch + wattle
    x.fillStyle = '#e0452f'; x.beginPath(); x.ellipse(.42, -.53, .06, .05, 0, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.45, -.47); x.quadraticCurveTo(.52, -.36, .46, -.33); x.quadraticCurveTo(.40, -.36, .42, -.47); x.closePath(); x.fill();
    // beak
    x.beginPath(); x.moveTo(.47, -.585); x.quadraticCurveTo(.56, -.57, .60, -.54); x.lineTo(.47, -.515); x.closePath(); x.fillStyle = '#f2b833'; x.fill(); x.strokeStyle = '#b07a16'; x.lineWidth = .008; x.stroke();
    // eye
    x.fillStyle = '#f6c04a'; x.beginPath(); x.arc(.40, -.575, .026, 0, 7); x.fill(); x.fillStyle = '#1b1008'; x.beginPath(); x.arc(.403, -.575, .017, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(.408, -.582, .006, 0, 7); x.fill();
    x.restore();
  }
  function nest(x, cx, cy, w) {
    const h = w * .32; x.save();
    x.fillStyle = 'rgba(40,30,10,.25)'; x.beginPath(); x.ellipse(cx, cy + h * .45, w * .55, h * .28, 0, 0, 7); x.fill();
    x.fillStyle = '#9a6a2c'; x.beginPath(); x.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); x.fill();
    const r = w * .14;[[-.22, -.18, 0], [.2, -.2, 1], [0, -.3, 2]].forEach(([dx, dy, k]) => egg(x, cx + dx * w, cy + dy * w, r, (dx) * .6, TONES[k]));
    x.beginPath(); x.ellipse(cx, cy + h * .08, w / 2, h / 2, 0, 0, Math.PI); x.lineTo(cx - w / 2, cy); x.fillStyle = '#b8873e'; x.fill();
    x.strokeStyle = '#e3c070'; x.lineWidth = w * .012; for (let i = 0; i < 26; i++) { const a = Math.PI * (i / 26), sx = cx - Math.cos(a) * w * .5, sy = cy + Math.sin(a) * h * .45; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + (i % 2 ? 1 : -1) * w * .08, sy - h * .25, sx + (i % 3 - 1) * w * .12, sy - h * .05); x.stroke(); }
    x.strokeStyle = '#6e4818'; x.lineWidth = w * .008; for (let i = 0; i < 14; i++) { const a = Math.PI * (i / 14 + .03), sx = cx - Math.cos(a) * w * .48, sy = cy + Math.sin(a) * h * .4; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + w * .1, sy - h * .12); x.stroke(); }
    x.restore();
  }
  function hills(x, cx, cy, r, sunY) {
    let g = x.createLinearGradient(0, cy - r, 0, cy + r * .3); g.addColorStop(0, '#9fd3f0'); g.addColorStop(.45, '#ffe2a8'); g.addColorStop(1, '#ffd27a'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    const sx = cx + r * .05, sy = sunY, sr = r * .26;
    g = x.createRadialGradient(sx, sy, sr * .4, sx, sy, sr * 3); g.addColorStop(0, 'rgba(255,220,120,.9)'); g.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    x.save(); x.translate(sx, sy); x.fillStyle = 'rgba(255,240,190,.35)'; for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(-sr * .1, 0); x.lineTo(sr * .1, 0); x.lineTo(0, -r * 1.2); x.closePath(); x.fill(); } x.restore();
    g = x.createRadialGradient(sx, sy - sr * .3, sr * .1, sx, sy, sr); g.addColorStop(0, '#fff6c2'); g.addColorStop(1, '#ffb52e'); x.fillStyle = g; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill();
    const hill = (y0, amp, c1, c2, ph) => { x.beginPath(); x.moveTo(cx - r, y0); for (let i = 1; i <= 6; i++) { const xx = cx - r + r * 2 * i / 6; x.quadraticCurveTo(xx - r / 6, y0 - amp * (1 + Math.sin(ph + i)), xx, y0 + amp * .3 * Math.cos(ph + i)); } x.lineTo(cx + r, cy + r); x.lineTo(cx - r, cy + r); x.closePath(); const gg = x.createLinearGradient(0, y0 - amp, 0, y0 + r * .5); gg.addColorStop(0, c1); gg.addColorStop(1, c2); x.fillStyle = gg; x.fill(); };
    hill(sy + r * .06, r * .06, '#b9d98a', '#8cbf5e', .5);
    for (const [tx, ts] of [[-.62, 1], [-.5, .75], [.55, .9], [.68, 1.1]]) { const a = cx + r * tx, s = r * .06 * ts, b = sy + r * .02; x.fillStyle = '#5b3d22'; x.fillRect(a - s * .1, b - s * .3, s * .2, s * 1.1); x.fillStyle = '#5e9a3c'; x.beginPath(); x.arc(a, b - s * .6, s * .8, 0, 7); x.arc(a - s * .5, b - s * .2, s * .55, 0, 7); x.arc(a + s * .5, b - s * .2, s * .55, 0, 7); x.fill(); }
    hill(sy + r * .2, r * .05, '#8cc461', '#5e9e3c', 2);
    hill(sy + r * .38, r * .04, '#6fae48', '#3f7f2a', 3.4);
    x.strokeStyle = 'rgba(255,255,220,.22)'; x.lineWidth = r * .012; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(cx - r, sy + r * (.48 + i * .1)); x.quadraticCurveTo(cx, sy + r * (.40 + i * .12), cx + r, sy + r * (.5 + i * .1)); x.stroke(); }
  }
  function ribbon(x, cx, cy, w, h, text, col, ink, size) {
    x.save(); const tail = h * .9, fold = h * .35;
    for (const s of [-1, 1]) {
      const ex = cx + s * w / 2; x.fillStyle = '#9c6a1f';
      x.beginPath(); x.moveTo(ex - s * fold, cy - h / 2 + h * .35); x.lineTo(ex + s * tail, cy - h / 2 + h * .35); x.lineTo(ex + s * tail * .65, cy + h * .35); x.lineTo(ex + s * tail, cy + h / 2 + h * .35); x.lineTo(ex - s * fold, cy + h / 2 + h * .35); x.closePath(); x.fill();
      x.fillStyle = '#6d4510'; x.beginPath(); x.moveTo(ex, cy + h / 2); x.lineTo(ex - s * fold, cy + h / 2 + h * .35); x.lineTo(ex - s * fold, cy + h / 2); x.closePath(); x.fill();
    }
    x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = h * .25; x.shadowOffsetY = h * .08;
    x.beginPath(); x.moveTo(cx - w / 2, cy - h / 2); x.quadraticCurveTo(cx, cy - h / 2 - h * .22, cx + w / 2, cy - h / 2); x.lineTo(cx + w / 2, cy + h / 2); x.quadraticCurveTo(cx, cy + h / 2 - h * .22, cx - w / 2, cy + h / 2); x.closePath();
    const g = x.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent';
    x.strokeStyle = 'rgba(120,80,20,.55)'; x.lineWidth = h * .035; x.stroke();
    const s = fitFont(x, text, FH, 400, size, w * .86); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${s}px ${FH}`; x.fillText(text, cx, cy - h * .06);
    x.restore();
  }

  /* ---------- the four logos ---------- */
  function draw(x, S, style, o) {
    const te = o.te || 'మా ఫార్మ్', en = (o.en || 'OUR FARM').toUpperCase(), sub = o.sub || 'నాటు కోడి గుడ్లు', c = S / 2, R = S * .49;
    x.clearRect(0, 0, S, S); x.save();
    if (style === 'egg') {
      x.beginPath(); x.arc(c, c, R, 0, 7); let g = x.createRadialGradient(c, c * .8, R * .1, c, c, R); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#f6ead0'); x.fillStyle = g; x.fill();
      x.lineWidth = S * .022; x.strokeStyle = '#2f6b26'; x.stroke(); x.lineWidth = S * .006; x.beginPath(); x.arc(c, c, R * .93, 0, 7); x.stroke();
      x.save(); x.translate(c, c * .78); x.fillStyle = 'rgba(255,190,60,.45)'; for (let i = 0; i < 13; i++) { const a = Math.PI + Math.PI * (i + .5) / 13; x.save(); x.rotate(a); x.beginPath(); x.moveTo(R * .36, -S * .012); x.lineTo(R * .58, 0); x.lineTo(R * .36, S * .012); x.closePath(); x.fill(); x.restore(); } x.restore();
      g = x.createLinearGradient(0, c * .5, 0, c); g.addColorStop(0, '#ffd256'); g.addColorStop(1, '#ffad2e'); x.fillStyle = g; x.beginPath(); x.arc(c, c * .78, R * .33, Math.PI, 0); x.fill();
      x.fillStyle = '#7fb04e'; x.fillRect(c - R * .5, c * .78, R, S * .012);
      x.fillStyle = 'rgba(60,40,10,.18)'; x.beginPath(); x.ellipse(c, c * .9 + R * .22, R * .2, R * .035, 0, 0, 7); x.fill();
      egg(x, c, c * .9, R * .23, 0, '#dcb07a');
      x.fillStyle = 'rgba(120,70,30,.22)'; [[-.08, -.05, .012], [.06, .04, .009], [-.02, .1, .01], [.09, -.1, .008], [-.11, .07, .007]].forEach(([dx, dy, r]) => { x.beginPath(); x.arc(c + dx * R, c * .9 + dy * R, r * S, 0, 7); x.fill(); });
      const lf = (rot, len, col) => { x.save(); x.translate(c + S * .01, c * .9 - R * .29); x.rotate(rot); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * .55, -len * .45, len, 0); x.quadraticCurveTo(len * .55, len * .3, 0, 0); const gg = x.createLinearGradient(0, -len * .3, len, 0); gg.addColorStop(0, col[0]); gg.addColorStop(1, col[1]); x.fillStyle = gg; x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = S * .004; x.beginPath(); x.moveTo(len * .05, 0); x.quadraticCurveTo(len * .5, -len * .08, len * .92, 0); x.stroke(); x.restore(); };
      x.strokeStyle = '#3f7f2a'; x.lineWidth = S * .01; x.beginPath(); x.moveTo(c, c * .9 - R * .27); x.quadraticCurveTo(c + S * .005, c * .9 - R * .36, c + S * .012, c * .9 - R * .4); x.stroke();
      lf(-2.35, R * .3, ['#2f7a2a', '#7cc04e']); lf(-.65, R * .36, ['#3a8a30', '#9ad35c']);
      let s = fitFont(x, te, FH, 400, S * .13, R * 1.5); x.font = `400 ${s}px ${FH}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2f6b26'; x.fillText(te, c, c + R * .42);
      s = fitFont(x, en, FB, 900, S * .05, R * 1.2); x.font = `900 ${s}px ${FB}`; x.fillStyle = '#8a5a2b'; x.fillText([...en].join('\u200a'), c, c + R * .64);
      x.font = `700 ${S * .034}px ${FB}`; x.fillStyle = '#6b8f4a'; x.fillText(sub, c, c + R * .78);
    } else if (style === 'seal') {
      const green = '#24501d', cream = '#fbf1dc';
      x.beginPath(); x.arc(c, c, R, 0, 7); x.fillStyle = green; x.fill();
      x.beginPath(); x.arc(c, c, R * .97, 0, 7); x.strokeStyle = cream; x.lineWidth = S * .006; x.stroke();
      x.beginPath(); x.arc(c, c, R * .74, 0, 7); x.fillStyle = cream; x.fill(); x.lineWidth = S * .012; x.strokeStyle = green; x.stroke();
      x.fillStyle = cream; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; x.beginPath(); x.arc(c + Math.cos(a) * R * .935, c + Math.sin(a) * R * .935, S * .0035, 0, 7); x.fill(); }
      arcText(x, en, c, c, R * .845, true, S * .056, cream, S * .012);
      arcText(x, '100% NATURAL', c, c, R * .845, false, S * .046, cream, S * .01);
      for (const s2 of [-1, 1]) { const a = Math.PI / 2 * 0 + (s2 < 0 ? Math.PI : 0); leafIcon(x, c + Math.cos(a) * R * .83, c, S * .03, '#e9c46a'); }
      x.save(); x.beginPath(); x.arc(c, c, R * .73, 0, 7); x.clip();
      const sy = c - R * .02; x.save(); x.translate(c, sy); x.fillStyle = 'rgba(36,80,29,.13)'; for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(-S * .02, 0); x.lineTo(S * .02, 0); x.lineTo(0, -R); x.closePath(); x.fill(); } x.restore();
      x.fillStyle = '#e9a13b'; x.beginPath(); x.arc(c, sy, R * .2, Math.PI, 0); x.fill();
      x.fillStyle = green; x.beginPath(); x.moveTo(c - R * .8, sy + R * .02); x.quadraticCurveTo(c, sy - R * .08, c + R * .8, sy + R * .02); x.lineTo(c + R * .8, c + R); x.lineTo(c - R * .8, c + R); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(251,241,220,.35)'; x.lineWidth = S * .006; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(c - R * .75, sy + R * (.1 + i * .07)); x.quadraticCurveTo(c, sy + R * (.04 + i * .07), c + R * .75, sy + R * (.1 + i * .07)); x.stroke(); }
      x.fillStyle = '#7fb04e'; for (let i = 0; i < 9; i++) { const gx = c - R * .55 + i * R * .14, gy = sy + R * .3; x.beginPath(); x.moveTo(gx - S * .01, gy); x.quadraticCurveTo(gx - S * .004, gy - S * .03, gx, gy - S * .04); x.quadraticCurveTo(gx + S * .004, gy - S * .03, gx + S * .01, gy); x.closePath(); x.fill(); }
      const hx = c - R * .5, hb = sy + R * .02, hw = R * .28; x.fillStyle = cream; x.fillRect(hx, hb - hw * .5, hw, hw * .5); x.fillStyle = '#b5532a'; x.beginPath(); x.moveTo(hx - hw * .12, hb - hw * .48); x.lineTo(hx + hw / 2, hb - hw * .9); x.lineTo(hx + hw * 1.12, hb - hw * .48); x.closePath(); x.fill(); x.fillStyle = green; x.fillRect(hx + hw * .4, hb - hw * .3, hw * .2, hw * .3);
      x.restore();
      hen(x, c + R * .18, sy - R * .03, R * .38);
      x.fillStyle = cream; let s = fitFont(x, te, FH, 400, S * .1, R * 1.25); x.font = `400 ${s}px ${FH}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = S * .01; x.fillText(te, c, c + R * .4); x.restore();
      x.font = `700 ${S * .036}px ${FB}`; x.fillStyle = '#e9c46a'; x.fillText(sub, c, c + R * .58);
    } else if (style === 'hen') {
      x.beginPath(); x.arc(c, c, R, 0, 7); let g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#2f6b26'); g.addColorStop(1, '#173d12'); x.fillStyle = g; x.fill();
      x.beginPath(); x.arc(c, c, R * .965, 0, 7); x.strokeStyle = '#e9c46a'; x.lineWidth = S * .008; x.stroke();
      arcText(x, en, c, c, R * .86, true, S * .066, '#fff3d6', S * .014);
      const ir = R * .72; x.save(); x.beginPath(); x.arc(c, c, ir, 0, 7); x.clip();
      g = x.createRadialGradient(c, c - ir * .1, ir * .1, c, c, ir); g.addColorStop(0, '#fff3c0'); g.addColorStop(.5, '#ffc861'); g.addColorStop(1, '#f08a2a'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.save(); x.translate(c, c - ir * .05); x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 20; i++) { x.rotate(Math.PI / 10); x.beginPath(); x.moveTo(-S * .02, 0); x.lineTo(S * .02, 0); x.lineTo(0, -ir * 1.2); x.closePath(); x.fill(); } x.restore();
      x.fillStyle = '#4f8f30'; x.beginPath(); x.moveTo(c - ir, c + ir * .45); x.quadraticCurveTo(c, c + ir * .3, c + ir, c + ir * .45); x.lineTo(c + ir, c + ir); x.lineTo(c - ir, c + ir); x.closePath(); x.fill();
      hen(x, c - ir * .08, c + ir * .02, ir * .82);
      nest(x, c + ir * .55, c + ir * .55, ir * .5);
      x.restore();
      x.beginPath(); x.arc(c, c, ir, 0, 7); x.strokeStyle = '#fff3d6'; x.lineWidth = S * .012; x.stroke();
      wheat(x, c - R * .58, c + R * .72, c - R * .9, c - R * .05, -R * .25, 6, S * .028, '#f0c75a', '#b98a2a');
      wheat(x, c + R * .58, c + R * .72, c + R * .9, c - R * .05, R * .25, 6, S * .028, '#f0c75a', '#b98a2a');
      ribbon(x, c, c + R * .72, R * 1.35, S * .13, te, ['#fff6e2', '#f1d9a6'], '#6e2c0d', S * .09);
    } else { // nature
      x.beginPath(); x.arc(c, c, R, 0, 7); let g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#3a7a2c'); g.addColorStop(1, '#1d4a17'); x.fillStyle = g; x.fill();
      x.strokeStyle = '#f4e4bc'; x.lineWidth = S * .006; x.beginPath(); x.arc(c, c, R * .965, 0, 7); x.stroke(); x.beginPath(); x.arc(c, c, R * .77, 0, 7); x.stroke();
      arcText(x, en, c, c, R * .87, true, S * .07, '#fff6dc', S * .016);
      arcText(x, '• COUNTRY EGGS •', c, c, R * .87, false, S * .05, '#f4e4bc', S * .012);
      leafIcon(x, c - R * .87, c, S * .026, '#e9c46a'); leafIcon(x, c + R * .87, c, S * .026, '#e9c46a');
      const ir = R * .755; x.save(); x.beginPath(); x.arc(c, c, ir, 0, 7); x.clip();
      hills(x, c, c, ir, c - ir * .02);
      hen(x, c - ir * .2, c + ir * .14, ir * .6);
      nest(x, c + ir * .5, c + ir * .4, ir * .46);
      wheat(x, c - ir * .95, c + ir, c - ir * .78, c + ir * .2, -ir * .1, 5, S * .024, '#f0c75a', '#a87a24');
      wheat(x, c + ir * .95, c + ir, c + ir * .8, c + ir * .18, ir * .1, 5, S * .024, '#f0c75a', '#a87a24');
      x.restore();
      ribbon(x, c, c + R * .54, R * 1.5, S * .12, te, ['#fff6e2', '#efd49c'], '#2b5a1f', S * .09);
    }
    x.restore();
  }
  /* the round sunrise seal (Telugu + English) is a finished picture, so it shows the name SURYA FARMS as designed */
  const rise = new Image(); let riseOk = false; const ready = new Promise(r => { rise.onload = () => { riseOk = true; r(true); }; rise.onerror = () => r(false); }); rise.src = 'logo-seal.webp';
  const draw0 = draw; draw = function (x, S, style, o) { if (style === 'rise' && riseOk) { x.save(); x.imageSmoothingQuality = 'high'; x.drawImage(rise, 0, 0, S, S); x.restore(); } else draw0(x, S, style === 'rise' ? 'nature' : style, o); };
  function render(style, o, size) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size, style, o); return c; }
  return { STYLES, ready, get riseOk() { return riseOk; }, draw, render, hen, nest, wheat };
})();
