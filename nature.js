/* Nature stickers, drawn by the app itself (no copyright images). Each sticker is painted once into a 512×512 canvas and reused. */
(() => {
  const S = 512, cache = new Map();
  const rnd = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const lg = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rg = (x, cx, cy, r0, r1, stops, fx, fy) => { const g = x.createRadialGradient(fx ?? cx, fy ?? cy, r0, cx, cy, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const shadow = (x, c, b, oy) => { x.shadowColor = c; x.shadowBlur = b; x.shadowOffsetY = oy || 0; };
  const noShadow = x => { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; };

  /* a glossy leaf from (0,0) pointing along +x, length L, width w */
  function leaf(x, L, w, c1, c2, vein) {
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .25, -w, L * .7, -w * .9, L, 0); x.bezierCurveTo(L * .7, w * .9, L * .25, w, 0, 0); x.closePath();
    x.fillStyle = lg(x, 0, -w, 0, w, [[0, c1], [.5, c2], [1, c1]]); x.fill();
    x.strokeStyle = vein || 'rgba(255,255,230,.45)'; x.lineWidth = Math.max(1.5, w * .08); x.beginPath(); x.moveTo(L * .02, 0); x.quadraticCurveTo(L * .5, -w * .06, L * .96, 0); x.stroke();
    x.lineWidth = Math.max(1, w * .04); for (let i = 1; i < 7; i++) { const t = i / 7; x.beginPath(); x.moveTo(L * t, -w * .03); x.quadraticCurveTo(L * (t + .06), -w * .45, L * (t + .12), -w * .62 * Math.sin(Math.PI * t)); x.moveTo(L * t, w * .03); x.quadraticCurveTo(L * (t + .06), w * .45, L * (t + .12), w * .62 * Math.sin(Math.PI * t)); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(L * .45, -w * .38, L * .28, w * .14, -.08, 0, 7); x.fill();
  }
  const ART = {
    mango(x) { // mango leaf sprig
      x.translate(250, 470); x.rotate(-1.35);
      x.strokeStyle = '#6b4a22'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(200, 10, 400, -20); x.stroke();
      shadow(x, 'rgba(0,0,0,.25)', 14, 6);
      [[60, -1, .55], [110, 1, .6], [170, -1, .5], [220, 1, .55], [280, -1, .45], [320, 1, .5], [390, 0, 0]].forEach(([p, side, a], i) => { x.save(); x.translate(p, -p * .05); x.rotate(side * (Math.PI / 2 - a) * .9 + (side ? 0 : -.05)); leaf(x, 190 - i * 8, 34, i % 2 ? '#2f7d32' : '#3d8b37', i % 2 ? '#5aa646' : '#6cbf52'); x.restore(); });
    },
    marigold(x) { // banthi
      x.translate(256, 256); shadow(x, 'rgba(0,0,0,.28)', 22, 10);
      for (let ring = 0; ring < 5; ring++) {
        const r = 200 - ring * 38, n = 22 - ring * 3, c1 = ['#e65c00', '#ef6c00', '#f57c00', '#fb8c00', '#ffa000'][ring], c2 = ['#ff9800', '#ffa726', '#ffb300', '#ffc107', '#ffca28'][ring];
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2 + ring * .4; x.save(); x.rotate(a);
          x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(r * .3, -r * .22, r * .85, -r * .3, r, -r * .05); for (let k = 0; k < 4; k++) x.quadraticCurveTo(r * (1.05 - k * .02), r * (-.02 + k * .06), r * (1 - k * .03), r * (.02 + k * .07)); x.bezierCurveTo(r * .8, r * .32, r * .3, r * .22, 0, 0);
          x.fillStyle = lg(x, 0, 0, r, 0, [[0, c1], [1, c2]]); x.fill(); x.restore();
        }
        if (ring === 0) noShadow(x);
      }
      x.fillStyle = rg(x, 0, 0, 2, 40, [[0, '#ffb300'], [1, '#e65100']]); x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fill();
    },
    hibiscus(x) { // mandara
      x.translate(256, 256); shadow(x, 'rgba(0,0,0,.3)', 22, 10);
      for (let i = 0; i < 5; i++) {
        x.save(); x.rotate(i * Math.PI * 2 / 5 - Math.PI / 2);
        x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-120, 40, -150, 180, -40, 215); x.quadraticCurveTo(0, 235, 40, 215); x.bezierCurveTo(150, 180, 120, 40, 0, 0);
        x.fillStyle = rg(x, 0, 60, 10, 230, [[0, '#7f0010'], [.25, '#c2001c'], [.7, '#e53935'], [1, '#ff6f60']]); x.fill(); x.restore();
        if (!i) noShadow(x);
      }
      for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * Math.PI * 2 / 5 - Math.PI / 2); x.strokeStyle = 'rgba(120,0,10,.35)'; x.lineWidth = 3; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(k * 30, 120, k * 45, 200); x.stroke(); } x.restore(); }
      x.strokeStyle = '#ffd54f'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(60, -80, 110, -170); x.stroke();
      x.fillStyle = '#ffca28'; for (let i = 0; i < 14; i++) { const t = .55 + i * .03, px = 110 * t * 1.05 + Math.sin(i) * 14, py = -170 * t + Math.cos(i * 2) * 14; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); }
      x.fillStyle = '#d32f2f'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(112 + Math.cos(i * 1.26) * 12, -178 + Math.sin(i * 1.26) * 12, 7, 0, 7); x.fill(); }
    },
    paddy(x) { // paddy stalks
      const r = rnd(7);
      for (let s = 0; s < 5; s++) {
        x.save(); x.translate(256 + (s - 2) * 22, 500); x.rotate((s - 2) * .1);
        x.strokeStyle = s % 2 ? '#7a8f2a' : '#8ea13a'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(10, -230, 70 + s * 10, -380); x.stroke();
        for (let g = 0; g < 16; g++) { const t = .55 + g * .028, px = 10 * 2 * t * (1 - t) + (70 + s * 10) * t * t + (g % 2 ? 14 : -10), py = -230 * 2 * t * (1 - t) - 380 * t * t + 30;
          x.save(); x.translate(px, py); x.rotate(g % 2 ? .6 : -.5); x.fillStyle = lg(x, 0, -10, 0, 10, [[0, '#f5c542'], [1, '#c8901a']]); x.beginPath(); x.ellipse(0, 0, 13, 6.5, 0, 0, 7); x.fill(); x.restore(); }
        x.restore();
      }
      for (let i = 0; i < 4; i++) { x.save(); x.translate(256 + (i - 1.5) * 40, 500); x.rotate(-Math.PI / 2 + (i - 1.5) * .35); leaf(x, 260, 14, '#6d8f2f', '#9bbf4f', 'rgba(255,255,220,.3)'); x.restore(); }
      void r;
    },
    banana(x) { // banana leaf
      x.translate(60, 440); x.rotate(-.75); shadow(x, 'rgba(0,0,0,.25)', 18, 8);
      const L = 560, w = 150; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .2, -w, L * .75, -w * 1.05, L, -10); x.bezierCurveTo(L * .75, w * .95, L * .2, w * .95, 0, 0);
      x.fillStyle = lg(x, 0, -w, 0, w, [[0, '#2e7d32'], [.48, '#66bb6a'], [.52, '#43a047'], [1, '#1b5e20']]); x.fill(); noShadow(x);
      x.strokeStyle = 'rgba(230,255,200,.35)'; x.lineWidth = 2; for (let i = 1; i < 34; i++) { const t = i / 34; x.beginPath(); x.moveTo(L * t * .98, -3); x.lineTo(L * (t + .05), -w * Math.sin(Math.PI * Math.min(1, t + .03)) * .95); x.moveTo(L * t * .98, 3); x.lineTo(L * (t + .05), w * Math.sin(Math.PI * Math.min(1, t + .03)) * .9); x.stroke(); }
      x.strokeStyle = '#c5e1a5'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(-30, 2); x.quadraticCurveTo(L * .5, -8, L, -10); x.stroke();
      x.fillStyle = '#fff'; x.globalCompositeOperation = 'destination-out'; [[.35, -1], [.62, 1], [.8, -1]].forEach(([t, s]) => { x.beginPath(); x.moveTo(L * t, s * w * .2); x.lineTo(L * (t + .015), s * w); x.lineTo(L * (t + .035), s * w); x.lineTo(L * (t + .02), s * w * .2); x.fill(); }); x.globalCompositeOperation = 'source-over';
    },
    coconut(x) { // coconut tree
      x.translate(60, 110); x.scale(.78, .78); x.save(); shadow(x, 'rgba(0,0,0,.25)', 16, 6);
      x.strokeStyle = lg(x, 200, 0, 280, 0, [[0, '#6d4c2f'], [.5, '#a07850'], [1, '#5d3f25']]); x.lineWidth = 34; x.lineCap = 'round'; x.beginPath(); x.moveTo(230, 505); x.bezierCurveTo(250, 380, 300, 280, 290, 170); x.stroke();
      noShadow(x); x.strokeStyle = 'rgba(60,40,20,.5)'; x.lineWidth = 3; for (let i = 0; i < 16; i++) { const t = i / 16, px = 230 + (290 - 230) * t + Math.sin(t * 3) * 20, py = 505 - (505 - 170) * t; x.beginPath(); x.moveTo(px - 16, py); x.lineTo(px + 16, py - 4); x.stroke(); }
      x.restore(); x.translate(290, 165);
      for (let f = 0; f < 9; f++) {
        const a = -Math.PI + f * Math.PI / 8 + (f > 4 ? .2 : -.2), L = 210 - Math.abs(f - 4) * 8; x.save(); x.rotate(a);
        x.strokeStyle = '#3e6b1f'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, -40, L, 30); x.stroke();
        for (let k = 0; k < 18; k++) { const t = .1 + k * .05, px = L * t, py = -40 * 4 * t * (1 - t) * .9 + 30 * t * t; x.save(); x.translate(px, py); x.rotate(.9 + t * .5); x.fillStyle = k % 2 ? '#4f8f2a' : '#3f7d22'; x.beginPath(); x.ellipse(28, 0, 30, 6, 0, 0, 7); x.fill(); x.restore(); x.save(); x.translate(px, py); x.rotate(-.9 - t * .2 + Math.PI); x.fillStyle = k % 2 ? '#5a9e32' : '#468a28'; x.beginPath(); x.ellipse(-26, 0, 28, 6, 0, 0, 7); x.fill(); x.restore(); }
        x.restore();
      }
      [[-14, 18], [12, 22], [0, 34]].forEach(([a, b]) => { x.fillStyle = rg(x, a - 5, b - 6, 2, 22, [[0, '#9ccc65'], [1, '#558b2f']]); x.beginPath(); x.arc(a, b, 19, 0, 7); x.fill(); });
    },
    sun(x) {
      x.translate(256, 256);
      x.fillStyle = rg(x, 0, 0, 60, 250, [[0, 'rgba(255,214,90,.9)'], [.45, 'rgba(255,170,40,.35)'], [1, 'rgba(255,150,30,0)']]); x.beginPath(); x.arc(0, 0, 250, 0, 7); x.fill();
      for (let i = 0; i < 16; i++) { x.save(); x.rotate(i * Math.PI / 8); x.fillStyle = lg(x, 0, 0, 0, -230, [[0, 'rgba(255,200,60,.9)'], [1, 'rgba(255,200,60,0)']]); x.beginPath(); x.moveTo(-14, -100); x.lineTo(0, i % 2 ? -200 : -235); x.lineTo(14, -100); x.fill(); x.restore(); }
      shadow(x, 'rgba(255,140,0,.7)', 40, 0); x.fillStyle = rg(x, 0, 0, 10, 110, [[0, '#fff7c2'], [.6, '#ffd54f'], [1, '#ffa000']], -30, -30); x.beginPath(); x.arc(0, 0, 105, 0, 7); x.fill();
    },
    butterfly(x) {
      x.translate(256, 256); x.rotate(-.15); shadow(x, 'rgba(0,0,0,.28)', 18, 10);
      const wing = (sx, top) => { x.save(); x.scale(sx, 1); x.beginPath(); if (top) { x.moveTo(6, -10); x.bezierCurveTo(60, -190, 230, -200, 215, -70); x.bezierCurveTo(205, -10, 110, 10, 6, 8); } else { x.moveTo(6, 10); x.bezierCurveTo(140, 20, 190, 120, 140, 180); x.bezierCurveTo(90, 220, 30, 140, 6, 30); }
        x.fillStyle = rg(x, 70, top ? -70 : 70, 10, 200, [[0, '#ffb74d'], [.55, '#f57c00'], [1, '#3e2723']]); x.fill(); noShadow(x);
        x.lineWidth = 12; x.strokeStyle = '#2b1a12'; x.stroke(); x.fillStyle = '#fff'; [[180, top ? -110 : 140, 9], [195, top ? -80 : 120, 7], [150, top ? -150 : 165, 7]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a * (top ? 1 : .85), b, r, 0, 7); x.fill(); });
        x.strokeStyle = 'rgba(43,26,18,.7)'; x.lineWidth = 5; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(12, 0); x.lineTo(top ? 60 + k * 45 : 50 + k * 30, top ? -60 - k * 25 : 60 + k * 30); x.stroke(); } x.restore(); };
      wing(1, true); wing(-1, true); wing(1, false); wing(-1, false);
      x.fillStyle = lg(x, -10, 0, 10, 0, [[0, '#3e2723'], [1, '#5d4037']]); x.beginPath(); x.ellipse(0, 20, 13, 120, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, -105, 18, 0, 7); x.fill();
      x.strokeStyle = '#3e2723'; x.lineWidth = 4; x.beginPath(); x.moveTo(-5, -118); x.quadraticCurveTo(-30, -180, -60, -200); x.moveTo(5, -118); x.quadraticCurveTo(30, -180, 60, -200); x.stroke(); x.fillStyle = '#3e2723'; [[-60, -200], [60, -200]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); });
    },
    bird(x) { // little sparrow
      x.translate(250, 280); shadow(x, 'rgba(0,0,0,.25)', 16, 8);
      x.fillStyle = rg(x, -20, -20, 10, 200, [[0, '#d7b98e'], [.6, '#a1784a'], [1, '#6d4c2f']]); x.beginPath(); x.ellipse(0, 0, 150, 105, -.2, 0, 7); x.fill(); noShadow(x);
      x.fillStyle = '#f3e3c8'; x.beginPath(); x.ellipse(30, 45, 95, 55, -.25, 0, 7); x.fill();
      x.fillStyle = rg(x, -110, -90, 5, 90, [[0, '#a57a4f'], [1, '#6b4426']]); x.beginPath(); x.arc(-110, -85, 78, 0, 7); x.fill();
      x.fillStyle = '#5a3a22'; x.beginPath(); x.moveTo(-40, -40); x.bezierCurveTo(60, -110, 170, -60, 230, 10); x.bezierCurveTo(140, 0, 40, 30, -30, 20); x.fill();
      x.strokeStyle = 'rgba(255,240,220,.6)'; x.lineWidth = 4; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0 + i * 40, -40 + i * 5); x.quadraticCurveTo(50 + i * 40, -50, 90 + i * 40, -20 + i * 6); x.stroke(); }
      x.fillStyle = '#4a2f1a'; x.beginPath(); x.moveTo(130, 20); x.lineTo(250, 60); x.lineTo(240, 90); x.lineTo(120, 50); x.fill();
      x.fillStyle = '#ffb300'; x.beginPath(); x.moveTo(-180, -95); x.lineTo(-235, -80); x.lineTo(-180, -70); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.arc(-140, -100, 13, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-144, -105, 4, 0, 7); x.fill();
      x.strokeStyle = '#e0a03a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, 95); x.lineTo(-20, 160); x.moveTo(40, 95); x.lineTo(40, 160); x.stroke();
    },
    chick(x) {
      x.translate(256, 290); shadow(x, 'rgba(0,0,0,.25)', 18, 10);
      x.fillStyle = rg(x, -40, -40, 10, 200, [[0, '#fff59d'], [.6, '#ffe04d'], [1, '#f5b800']]); x.beginPath(); x.ellipse(0, 40, 160, 140, 0, 0, 7); x.fill(); noShadow(x);
      x.fillStyle = rg(x, -30, -150, 5, 120, [[0, '#fff9c4'], [1, '#ffd740']]); x.beginPath(); x.arc(-10, -120, 105, 0, 7); x.fill();
      x.strokeStyle = 'rgba(230,170,0,.5)'; x.lineWidth = 3; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, r = 150; x.beginPath(); x.moveTo(Math.cos(a) * r * .95, 40 + Math.sin(a) * r * .85); x.lineTo(Math.cos(a) * (r + 10), 40 + Math.sin(a) * (r * .9 + 8)); x.stroke(); }
      x.fillStyle = '#f0b400'; x.beginPath(); x.ellipse(90, 60, 70, 45, -.6, 0, 7); x.fill();
      x.fillStyle = '#ff8f00'; x.beginPath(); x.moveTo(-95, -120); x.lineTo(-150, -100); x.lineTo(-95, -88); x.fill();
      x.fillStyle = '#222'; x.beginPath(); x.arc(-55, -140, 13, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-59, -145, 4.5, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,138,101,.45)'; x.beginPath(); x.arc(-40, -100, 16, 0, 7); x.fill();
      x.strokeStyle = '#ff8f00'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(-30, 175); x.lineTo(-40, 215); x.lineTo(-70, 222); x.moveTo(-40, 215); x.lineTo(-20, 225); x.moveTo(40, 175); x.lineTo(40, 215); x.lineTo(15, 225); x.moveTo(40, 215); x.lineTo(62, 225); x.stroke();
    },
    hen(x) { if (window.FarmLogo && FarmLogo.hen) { FarmLogo.hen(x, 275, 250, 215); } },
    eggs(x) {
      const egg = (a, b, r, rot, tone) => { x.save(); x.translate(a, b); x.rotate(rot); shadow(x, 'rgba(60,30,10,.3)', 18, 10); x.beginPath(); x.moveTo(0, -1.3 * r); x.bezierCurveTo(.72 * r, -1.3 * r, r, -.35 * r, r, .2 * r); x.bezierCurveTo(r, .75 * r, .55 * r, r, 0, r); x.bezierCurveTo(-.55 * r, r, -r, .75 * r, -r, .2 * r); x.bezierCurveTo(-r, -.35 * r, -.72 * r, -1.3 * r, 0, -1.3 * r);
        x.fillStyle = rg(x, 0, 0, r * .08, r * 1.45, [[0, '#fff6e6'], [.45, tone], [1, '#93633a']], -.35 * r, -.55 * r); x.fill(); x.restore(); };
      x.fillStyle = 'rgba(200,160,80,.9)'; const r = rnd(3); x.strokeStyle = '#c9a25a'; x.lineWidth = 4; for (let i = 0; i < 70; i++) { const a = r() * Math.PI, l = 60 + r() * 90, cx = 256 + (r() - .5) * 300, cy = 410 + (r() - .5) * 50; x.beginPath(); x.moveTo(cx - Math.cos(a) * l / 2, cy - Math.sin(a) * l / 6); x.lineTo(cx + Math.cos(a) * l / 2, cy + Math.sin(a) * l / 6); x.stroke(); }
      egg(170, 330, 82, -.25, '#e7b98a'); egg(345, 330, 82, .25, '#d9a372'); egg(258, 300, 92, 0, '#efc79a');
    },
    nest(x) { if (window.FarmLogo && FarmLogo.nest) { FarmLogo.nest(x, 256, 300, 420); } },
    grass(x) {
      const r = rnd(11);
      for (let i = 0; i < 90; i++) { const bx = 40 + r() * 432, h = 120 + r() * 240, lean = (r() - .5) * 120; x.fillStyle = ['#2e7d32', '#388e3c', '#43a047', '#558b2f', '#689f38'][i % 5]; x.beginPath(); x.moveTo(bx - 7, 500); x.quadraticCurveTo(bx + lean * .4, 500 - h * .6, bx + lean, 500 - h); x.quadraticCurveTo(bx + lean * .4 + 4, 500 - h * .6, bx + 7, 500); x.fill(); }
      const fl = [['#fff', '#ffd54f'], ['#ffeb3b', '#f57f17'], ['#f8bbd0', '#c2185b']]; for (let i = 0; i < 9; i++) { const fx = 70 + r() * 370, fy = 250 + r() * 170, [p, c] = fl[i % 3]; x.fillStyle = p; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(fx + Math.cos(k) * 14, fy + Math.sin(k) * 14, 11, 7, k, 0, 7); x.fill(); } x.fillStyle = c; x.beginPath(); x.arc(fx, fy, 8, 0, 7); x.fill(); }
    },
    cloud(x) {
      shadow(x, 'rgba(80,110,150,.35)', 26, 12); x.fillStyle = rg(x, 230, 200, 20, 260, [[0, '#ffffff'], [1, '#e3edf7']]);
      x.beginPath(); [[150, 300, 85], [240, 250, 115], [345, 285, 95], [420, 320, 65], [95, 335, 55]].forEach(([a, b, r]) => { x.moveTo(a + r, b); x.arc(a, b, r, 0, 7); }); x.rect(95, 300, 330, 85); x.fill();
    },
    rangoli(x) { // muggu
      x.translate(256, 256); const cols = ['#e91e63', '#ff9800', '#ffeb3b', '#4caf50', '#2196f3'];
      for (let ring = 4; ring >= 0; ring--) { const r = 45 + ring * 48, n = 8 + ring * 4; x.fillStyle = cols[ring]; for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * Math.PI * 2); x.beginPath(); x.moveTo(0, -r + 30); x.quadraticCurveTo(r * .22, -r + 5, 0, -r - 26); x.quadraticCurveTo(-r * .22, -r + 5, 0, -r + 30); x.fill(); x.restore(); } }
      x.strokeStyle = '#fff'; x.lineWidth = 6; for (let ring = 0; ring < 5; ring++) { x.beginPath(); x.arc(0, 0, 45 + ring * 48 - 18, 0, 7); x.setLineDash([2, 16]); x.lineCap = 'round'; x.stroke(); } x.setLineDash([]);
      x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fill(); x.fillStyle = '#e91e63'; x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill();
    },
    diya(x) { // deepam
      x.translate(195, 330); x.fillStyle = rg(x, 215, -150, 5, 150, [[0, 'rgba(255,220,120,.85)'], [1, 'rgba(255,160,40,0)']]); x.beginPath(); x.arc(215, -150, 150, 0, 7); x.fill();
      shadow(x, 'rgba(0,0,0,.3)', 18, 10); x.fillStyle = lg(x, 0, -40, 0, 110, [[0, '#d4733a'], [.6, '#a0461c'], [1, '#6d2c10']]); x.beginPath(); x.moveTo(-190, -30); x.quadraticCurveTo(-160, 110, 0, 115); x.quadraticCurveTo(160, 110, 190, -30); x.quadraticCurveTo(230, -45, 250, -70); x.quadraticCurveTo(150, -10, 0, -20); x.quadraticCurveTo(-150, -10, -190, -30); x.fill(); noShadow(x);
      x.strokeStyle = '#ffd54f'; x.lineWidth = 6; x.beginPath(); x.moveTo(-150, 20); x.quadraticCurveTo(0, 70, 150, 20); x.stroke(); x.fillStyle = '#ffd54f'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.arc(i * 40, 50 - Math.abs(i) * 6, 7, 0, 7); x.fill(); }
      x.fillStyle = rg(x, 210, -150, 4, 90, [[0, '#fff8e1'], [.3, '#ffeb3b'], [.7, '#ff9800'], [1, 'rgba(255,87,34,.2)']], 205, -130); x.beginPath(); x.moveTo(215, -60); x.bezierCurveTo(150, -110, 200, -190, 220, -250); x.bezierCurveTo(250, -180, 280, -110, 215, -60); x.fill();
    },
    milk(x) { // milk pot
      x.translate(256, 270); shadow(x, 'rgba(0,0,0,.3)', 20, 10);
      x.fillStyle = lg(x, -170, 0, 170, 0, [[0, '#8d8d8d'], [.3, '#e8e8e8'], [.55, '#ffffff'], [.8, '#bdbdbd'], [1, '#757575']]);
      x.beginPath(); x.moveTo(-90, -150); x.lineTo(90, -150); x.quadraticCurveTo(110, -100, 80, -70); x.bezierCurveTo(220, -20, 200, 190, 0, 200); x.bezierCurveTo(-200, 190, -220, -20, -80, -70); x.quadraticCurveTo(-110, -100, -90, -150); x.fill(); noShadow(x);
      x.fillStyle = '#fffdf5'; x.beginPath(); x.ellipse(0, -150, 90, 22, 0, 0, 7); x.fill(); x.strokeStyle = '#9e9e9e'; x.lineWidth = 6; x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(60, -158); x.quadraticCurveTo(80, -100, 70, -60); x.quadraticCurveTo(55, -100, 40, -150); x.fill();
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-70, 40, 26, 80, -.2, 0, 7); x.fill();
    },
    basket(x) { if (window.SF && SF.ARTS && SF.ARTS.basket) { SF.ARTS.basket.f(x, 256, 470, 470); } },
    truck(x) { if (window.SF && SF.ARTS && SF.ARTS.truck) { SF.ARTS.truck.f(x, 256, 430, 480); } }
  };
  const LIST = [['mango', 'మామిడి ఆకులు'], ['marigold', 'బంతి పువ్వు'], ['hibiscus', 'మందార'], ['paddy', 'వరి కంకులు'], ['banana', 'అరటి ఆకు'], ['coconut', 'కొబ్బరి చెట్టు'], ['sun', 'సూర్యుడు'], ['butterfly', 'సీతాకోకచిలుక'], ['bird', 'పిచ్చుక'], ['chick', 'కోడిపిల్ల'], ['hen', 'నాటు కోడి'], ['eggs', 'గుడ్లు'], ['nest', 'గూడు'], ['basket', 'గుడ్ల బుట్ట'], ['grass', 'గడ్డి, పూలు'], ['cloud', 'మేఘం'], ['milk', 'పాల చెంబు'], ['truck', 'డెలివరీ'], ['rangoli', 'ముగ్గు'], ['diya', 'దీపం']].map(([id, n]) => ({ id, n }));
  function get(id) {
    if (cache.has(id)) return cache.get(id);
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    try { x.save(); (ART[id] || (() => {}))(x); x.restore(); } catch (e) {}
    cache.set(id, c); return c;
  }
  const tcache = new Map();
  function thumb(id, n) { n = n || 96; const k = id + n; if (tcache.has(k)) return tcache.get(k); const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); if (cache.has(id)) x.drawImage(cache.get(id), 0, 0, n, n); else { x.save(); x.scale(n / S, n / S); try { (ART[id] || (() => {}))(x); } catch (e) {} x.restore(); } const u = c.toDataURL('image/png'); tcache.set(k, u); return u; }
  /* a ring of leaves (and marigolds) around a circle of radius R centred at 0,0 */
  function wreath(x, R, flowers) {
    const n = Math.max(14, Math.round(R / 14));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; x.save(); x.rotate(a); x.translate(R, 0); x.rotate(Math.PI / 2 + (i % 2 ? .5 : -.5)); leaf(x, R * .42, R * .1, i % 3 ? '#2f7d32' : '#3d8b37', i % 3 ? '#5aa646' : '#7cc35c'); x.restore(); }
    if (flowers) { const m = get('marigold'), f = R * .34; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; x.drawImage(m, Math.cos(a) * R - f / 2, Math.sin(a) * R - f / 2, f, f); } }
  }
  window.NatureArt = { LIST, get, thumb, wreath, has: id => !!ART[id] };
})();
