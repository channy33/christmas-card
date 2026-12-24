/* 카드 그림. 붓질을 하나씩 겹쳐 그리고, 난수 씨앗을 고정해 늘 같은 그림이 나온다. 좌표는 1000×880 기준. */
(() => {
  const W = 1000, H = 880;
  let s = 1;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const r = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];

  function start(canvas, seed) {
    s = seed;
    const k = Math.min(2, (canvas.clientWidth || 500) * (window.devicePixelRatio || 1) / W) || 1;
    canvas.width = W * k; canvas.height = H * k;
    const c = canvas.getContext('2d');
    c.scale(k, k); c.lineCap = c.lineJoin = 'round';
    return c;
  }
  function line(c, x1, y1, x2, y2, w, col, bend = 0) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2 + r(-bend, bend), (y1 + y2) / 2 + r(-bend, bend), x2, y2); c.stroke();
  }
  function blob(c, x, y, rx, ry, col) {
    c.fillStyle = col; c.beginPath();
    const n = 9, p = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, j = r(.92, 1.08); p.push([x + Math.cos(a) * rx * j, y + Math.sin(a) * ry * j]); }
    for (let i = 0; i <= n; i++) {
      const a = p[i % n], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]);
    }
    c.fill();
  }
  function grain(c, n, col) {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) c.fillRect(rnd() * W, rnd() * H, r(1, 3), r(1, 2));
  }
  const at = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };

  function pine(c, x, y, a, len) {
    at(c, x, y, a, () => {
      line(c, 0, 0, len, 0, 4, '#6b4a33', 4);
      const cols = ['#234a38', '#2f5d45', '#3f7053', '#1c3d30'];
      for (let d = 4; d < len; d += 5) for (const q of [-1, 1]) {
        const l = (1 - d / len * .55) * r(26, 38);
        line(c, d, 0, d + l * .75, q * l * .8, r(2.4, 4), pick(cols), 3);
      }
    });
  }
  function leaf(c, x, y, a, l, col) {
    at(c, x, y, a, () => {
      const w = l * r(.24, .32);
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0);
      c.quadraticCurveTo(l * .45, -w * 1.5, l, 0); c.quadraticCurveTo(l * .5, w * 1.5, 0, 0); c.fill();
      line(c, 3, 0, l * .85, 0, 1.6, 'rgba(255,250,235,.55)', 2);
    });
  }
  function holly(c, x, y, a, l) {
    at(c, x, y, a, () => {
      c.fillStyle = pick(['#1f5a3c', '#2a6b45']); c.beginPath(); c.moveTo(0, 0);
      const n = 4, w = l * .27;
      for (const q of [-1, 1]) for (let i = 1; i <= n; i++) {
        const f = q < 0 ? i / n : 1 - i / n, m = q < 0 ? f - .5 / n : f + .5 / n;
        const y2 = (f === 0 || f === 1) ? 0 : q * w * 1.25;
        c.quadraticCurveTo(l * m, q * w * .45, l * f, y2);
      }
      c.fill();
      line(c, 4, 0, l * .9, 0, 2, 'rgba(225,240,210,.6)', 2);
    });
  }
  function berry(c, x, y, q) {
    blob(c, x, y, q, q, pick(['#c0332c', '#a92823', '#d0453a']));
    blob(c, x - q * .3, y - q * .35, q * .24, q * .18, 'rgba(255,240,225,.85)');
  }
  function bow(c, x, y) {
    const red = '#b92f2a', dark = '#8f211f', lite = 'rgba(255,190,170,.5)';
    for (const q of [-1, 1]) {
      c.save(); c.translate(x, y); c.scale(q, 1);
      c.fillStyle = red; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(60, 40, 74, 112); c.lineTo(48, 98); c.lineTo(28, 118); c.quadraticCurveTo(24, 50, 0, 8); c.fill();
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(40, -80, 150, -86, 146, -14); c.bezierCurveTo(144, 52, 50, 40, 0, 6); c.fill();
      c.fillStyle = dark; c.beginPath(); c.moveTo(22, -4); c.bezierCurveTo(60, -44, 118, -48, 118, -14); c.bezierCurveTo(112, 20, 60, 16, 22, 2); c.fill();
      line(c, 26, -40, 104, -62, 3, lite, 5); line(c, 30, 36, 54, 88, 3, lite, 4);
      c.restore();
    }
    blob(c, x, y - 2, 25, 27, '#c93b33'); line(c, x - 8, y - 14, x - 9, y + 10, 3, lite, 2);
  }

  function cover(canvas) {
    const c = start(canvas, 1225), X = 500, Y = 408, R = 312;
    c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, W, H); grain(c, 900, 'rgba(150,110,60,.09)');
    const on = (t, q) => [X + Math.cos(t) * q, Y + Math.sin(t) * q];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 34; i++) {
      const t = (i + k / 3) / 34 * 6.283, p = on(t, R + r(-20, 14));
      pine(c, p[0], p[1], t + 1.57 + [-.45, .55, .05][k] + r(-.15, .15), r(70, 96));
    }
    for (let i = 0; i < 30; i++) {
      const t = i / 30 * 6.283 + r(-.05, .05), p = on(t, R + r(-26, 26));
      leaf(c, p[0], p[1], t + 1.57 + r(-.9, .9), r(44, 62), pick(['#8fa886', '#a9bb97', '#7b9a7e']));
    }
    for (const t of [-2.55, -1.5, -.5, .45, 2.65]) {
      const p = on(t, R);
      for (const d of [-.9, .5, 2.4]) holly(c, p[0], p[1], t + d + 1.2, 78);
      for (const b of [[-13, 4], [13, 6], [0, -15]]) berry(c, p[0] + b[0], p[1] + b[1], 15);
    }
    for (let i = 0; i < 22; i++) { const p = on(rnd() * 6.283, R + r(-38, 42)); berry(c, p[0], p[1], r(6, 9)); }
    bow(c, X, Y + R + 26);
  }

  function tree(c, x, y, h) {
    line(c, x, y + 8, x, y - h * .3, h * .07, '#6b4a33');
    const cols = ['#28533f', '#356a4d', '#1f4435'];
    for (let i = 0; i < h / 3.2; i++) {
      const f = i / (h / 3.2), w = (1 - f) * h * .3 + 3, yy = y - h * .1 - f * h * .9;
      line(c, x, yy - 8, x - w * r(.8, 1.05), yy + r(4, 12), h * .045, pick(cols), 4);
      line(c, x, yy - 8, x + w * r(.8, 1.05), yy + r(4, 12), h * .045, pick(cols), 4);
    }
    for (let i = 0; i < h / 13; i++) { const f = r(.05, .8), w = (1 - f) * h * .24; blob(c, x + r(-w, w), y - h * .1 - f * h * .85, r(4, 8), 3, 'rgba(255,252,242,.92)'); }
  }
  function hill(c, y, amp, ph, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(48, 832);
    for (let x = 48; x <= 952; x += 14) c.lineTo(x, y + Math.sin(x / 170 + ph) * amp + r(-1.5, 1.5));
    c.lineTo(952, 832); c.fill();
  }
  function church(c, x, y) {
    const wall = '#f3dfba', roof = '#a83a30';
    const poly = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x + q[0], y + q[1])); c.closePath(); c.fill(); };
    poly([[-30, 0], [-32, -96], [152, -98], [150, 2]], wall);
    poly([[-44, -90], [-8, -160], [130, -158], [168, -92]], roof);
    poly([[-86, 2], [-84, -176], [-14, -178], [-12, 2]], '#fbecca');
    poly([[-100, -168], [-49, -282], [2, -170]], '#93302a');
    line(c, x - 49, y - 336, x - 49, y - 282, 7, '#fff1cc'); line(c, x - 66, y - 318, x - 32, y - 318, 7, '#fff1cc');
    const win = (wx, wy, w, h) => { c.fillStyle = '#eda53c'; c.beginPath(); c.moveTo(x + wx, y + wy); c.lineTo(x + wx, y + wy - h); c.quadraticCurveTo(x + wx + w / 2, y + wy - h - w, x + wx + w, y + wy - h); c.lineTo(x + wx + w, y + wy); c.fill(); line(c, x + wx + w / 2, y + wy, x + wx + w / 2, y + wy - h, 2.5, '#8a5327'); };
    win(-62, -108, 26, 26); win(16, -34, 24, 30); win(62, -34, 24, 30); win(108, -34, 24, 30);
    poly([[-66, 2], [-66, -54], [-49, -74], [-32, -54], [-32, 2]], '#7a4527');
    line(c, x - 6, y - 162, x + 130, y - 160, 11, '#fffaf0', 3); line(c, x - 49, y - 280, x - 84, y - 204, 8, '#fffaf0', 3);
  }
  function scene(canvas) {
    const c = start(canvas, 77);
    c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, W, H);
    // 하늘: 붓질 끝이 들쭉날쭉하게 종이 여백에 남는다
    for (let y = 62; y < 700; y += 11) {
      const f = y / 700, col = `rgb(${30 + f * 62 + r(-5, 5)},${56 + f * 66 + r(-5, 5)},${84 + f * 52 + r(-5, 5)})`;
      line(c, 58 + r(-14, 14), y + r(-4, 4), 942 + r(-14, 14), y + r(-4, 4), 27, col, 7);
    }
    const sx = 500, sy = 330;
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, l = i % 4 ? (i % 2 ? 34 : 50) : 84; line(c, sx + Math.cos(a) * 14, sy + Math.sin(a) * 14, sx + Math.cos(a) * l, sy + Math.sin(a) * l, i % 4 ? 4 : 7, '#f7d98a', 2); }
    blob(c, sx, sy, 17, 17, '#fff3c9');
    hill(c, 630, 26, 1.2, '#b9cdd2'); tree(c, 150, 650, 130); tree(c, 236, 656, 96); tree(c, 868, 640, 118);
    hill(c, 684, 24, 3.4, '#dbe5e1'); church(c, 520, 700);
    tree(c, 330, 716, 190); tree(c, 770, 712, 210);
    hill(c, 738, 16, 5, '#f8f4e8'); tree(c, 126, 780, 236); tree(c, 894, 792, 176);
    for (let i = 0; i < 9; i++) line(c, r(90, 700), r(775, 815), r(180, 900), r(775, 815), 3, 'rgba(150,180,188,.28)', 6);
    for (let i = 0; i < 95; i++) { const q = r(2.5, 6.5), x = r(66, 934), y = r(70, 790); if (y > 95 && y < 225 && x > 190 && x < 810) continue; blob(c, x, y, q, q, 'rgba(255,253,245,.9)'); }
    grain(c, 700, 'rgba(255,250,235,.12)');
  }
  function wrap() { // 바탕 포장지 무늬
    const t = document.createElement('canvas'); t.width = t.height = 240; s = 9;
    const c = t.getContext('2d'); c.scale(2, 2); c.lineCap = 'round';
    const star = (x, y) => { for (let i = 0; i < 3; i++) { const a = i * 1.047 + .2; line(c, x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 1.4, 'rgba(255,232,205,.34)', 1); } };
    star(30, 30); star(90, 90); blob(c, 90, 30, 2, 2, 'rgba(255,232,205,.34)'); blob(c, 30, 90, 2, 2, 'rgba(255,232,205,.34)');
    document.documentElement.style.background = `#a0302a url(${t.toDataURL()}) 0 0 / 120px`;
  }
  window.Art = { cover, scene, wrap };
})();
