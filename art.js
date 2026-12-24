/* 카드 그림. 붓질을 하나씩 겹쳐 그리고, 난수 씨앗을 고정해 늘 같은 그림이 나온다. 좌표는 1000×880 기준. */
(() => {
  const W = 1000, H = 880;
  let s = 1;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const r = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];

  function start(canvas, seed) {
    s = seed;
    const k = +canvas.dataset.scale || Math.min(2, (canvas.clientWidth || 500) * (window.devicePixelRatio || 1) / W) || 1;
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

  function tree(c, x, y, h, snowy = true) {
    line(c, x, y + 8, x, y - h * .3, h * .07, '#6b4a33');
    const cols = ['#28533f', '#356a4d', '#1f4435'];
    for (let i = 0; i < h / 3.2; i++) {
      const f = i / (h / 3.2), w = (1 - f) * h * .3 + 3, yy = y - h * .1 - f * h * .9;
      line(c, x, yy - 8, x - w * r(.8, 1.05), yy + r(4, 12), h * .045, pick(cols), 4);
      line(c, x, yy - 8, x + w * r(.8, 1.05), yy + r(4, 12), h * .045, pick(cols), 4);
    }
    if (snowy) for (let i = 0; i < h / 13; i++) { const f = r(.05, .8), w = (1 - f) * h * .24; blob(c, x + r(-w, w), y - h * .1 - f * h * .85, r(4, 8), 3, 'rgba(255,252,242,.92)'); }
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
  // 하늘·벽: 붓질 끝이 들쭉날쭉하게 종이 여백에 남는다
  function wash(c, from, to, y0 = 62, y1 = 700) {
    for (let y = y0; y < y1; y += 11) {
      const f = (y - y0) / (y1 - y0), col = `rgb(${from.map((v, i) => v + f * (to[i] - v) + r(-5, 5))})`;
      line(c, 58 + r(-14, 14), y + r(-4, 4), 942 + r(-14, 14), y + r(-4, 4), 27, col, 7);
    }
  }
  function star(c, x, y, k = 1) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, l = (i % 4 ? (i % 2 ? 34 : 50) : 84) * k; line(c, x + Math.cos(a) * 14 * k, y + Math.sin(a) * 14 * k, x + Math.cos(a) * l, y + Math.sin(a) * l, (i % 4 ? 4 : 7) * k, '#f7d98a', 2); }
    blob(c, x, y, 17 * k, 17 * k, '#fff3c9');
  }
  // 흩뿌린 눈이나 별. 제목 자리는 비운다
  function dots(c, n, lo, hi, bottom, col) {
    for (let i = 0; i < n; i++) { const q = r(lo, hi), x = r(66, 934), y = r(70, bottom); if (y > 95 && y < 225 && x > 125 && x < 875) continue; blob(c, x, y, q, q, col); }
  }
  function glow(c, x, y, q, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, q);
    g.addColorStop(0, `rgba(${col},.75)`); g.addColorStop(.35, `rgba(${col},.3)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, Math.min(q * 2, 824 - y + q)); // 아래 종이 여백으로 새지 않게
  }
  function shape(c, p, f) { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); }

  function churchScene(c) {
    wash(c, [35, 62, 89], [92, 122, 136]);
    star(c, 500, 330);
    hill(c, 630, 26, 1.2, '#b9cdd2'); tree(c, 150, 650, 130); tree(c, 236, 656, 96); tree(c, 868, 640, 118);
    hill(c, 684, 24, 3.4, '#dbe5e1'); church(c, 520, 700);
    tree(c, 330, 716, 190); tree(c, 770, 712, 210);
    hill(c, 738, 16, 5, '#f8f4e8'); tree(c, 126, 780, 236); tree(c, 894, 792, 176);
    for (let i = 0; i < 9; i++) line(c, r(90, 700), r(775, 815), r(180, 900), r(775, 815), 3, 'rgba(150,180,188,.28)', 6);
    dots(c, 95, 2.5, 6.5, 790, 'rgba(255,253,245,.9)');
  }

  function sheep(c, x, y, k, dir) {
    for (const d of [-26, -12, 14, 27]) line(c, x + d * k, y - 14 * k, x + d * k, y + 14 * k, 7 * k, '#4a372c');
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; blob(c, x + Math.cos(a) * 32 * k, y - 32 * k + Math.sin(a) * 17 * k, 17 * k, 16 * k, pick(['#fbf4e4', '#f3e8d2'])); }
    blob(c, x, y - 32 * k, 34 * k, 22 * k, '#fbf4e4');
    blob(c, x + dir * 48 * k, y - 44 * k, 15 * k, 18 * k, '#4a372c'); blob(c, x + dir * 42 * k, y - 60 * k, 14 * k, 9 * k, '#fbf4e4');
    blob(c, x + dir * 52 * k, y - 48 * k, 2.6 * k, 2.6 * k, '#fff');
  }
  function person(c, x, y, h, robe, veil, dir) { // 아기를 내려다보는 사람
    c.fillStyle = robe; c.beginPath(); c.moveTo(x, y - h * .86);
    c.bezierCurveTo(x - h * .2, y - h * .72, x - h * .27, y - h * .2, x - h * .31, y);
    c.lineTo(x + h * .31, y); c.bezierCurveTo(x + h * .27, y - h * .2, x + h * .2, y - h * .72, x, y - h * .86); c.fill();
    line(c, x - dir * h * .05, y - h * .55, x + dir * h * .24, y - h * .4, h * .1, robe, 3);
    blob(c, x + dir * h * .26, y - h * .39, h * .035, h * .035, '#e9b98f');
    blob(c, x, y - h * .84, h * .15, h * .17, veil);
    blob(c, x + dir * h * .05, y - h * .83, h * .095, h * .115, '#e9b98f');
    line(c, x + dir * h * .07, y - h * .82, x + dir * h * .1, y - h * .815, 3, '#3b2a20');
    for (const q of [-.12, .02, .15]) line(c, x + q * h, y - h * .42, x + q * h * 1.4, y - 8, 3, 'rgba(255,245,225,.22)', 4);
  }
  function stableScene(c) {
    wash(c, [31, 32, 70], [128, 92, 108]);
    dots(c, 60, 1.6, 3.8, 560, 'rgba(255,240,200,.85)');
    hill(c, 628, 22, .4, '#75586a');
    for (const [x, y, w, h] of [[92, 640, 58, 50], [146, 640, 46, 78], [188, 642, 62, 44], [800, 640, 54, 62], [850, 642, 66, 42]]) {
      shape(c, [[x, y], [x + 1, y - h], [x + w, y - h - 2], [x + w, y]], pick(['#c9a57f', '#b8926f']));
      shape(c, [[x + w * .4, y - h * .35], [x + w * .4, y - h * .65], [x + w * .62, y - h * .65], [x + w * .62, y - h * .35]], '#f5c462');
    }
    hill(c, 668, 20, 2.6, '#a97c58'); hill(c, 716, 14, 4.4, '#cda06b');
    star(c, 500, 316, 1.15);
    c.fillStyle = 'rgba(255,226,150,.16)'; c.beginPath(); c.moveTo(488, 340); c.lineTo(350, 770); c.lineTo(650, 770); c.lineTo(512, 340); c.fill();
    shape(c, [[318, 772], [322, 548], [678, 546], [682, 772]], '#5d3b25');
    for (let x = 350; x < 680; x += 42) line(c, x, 552, x + r(-3, 3), 768, 3, 'rgba(30,15,5,.35)', 3);
    glow(c, 500, 700, 215, '255,205,110');
    for (const x of [318, 682]) line(c, x, 540, x, 778, 20, '#432817', 3);
    shape(c, [[276, 556], [500, 436], [724, 554], [706, 574], [500, 470], [294, 576]], '#4f301c');
    for (let i = 0; i < 90; i++) { const f = rnd(), q = rnd() < .5 ? -1 : 1, x = 500 + q * f * 218, y = 440 + f * 118; line(c, x, y, x + q * r(8, 24), y + r(18, 34), 4, pick(['#c99a4e', '#b07f3a', '#dcb468']), 3); }
    person(c, 402, 774, 176, '#3d6593', '#5b86b3', 1);
    person(c, 600, 774, 204, '#7d4a2e', '#a56b3f', -1);
    line(c, 456, 780, 492, 732, 9, '#6e4526'); line(c, 544, 780, 508, 732, 9, '#6e4526');
    shape(c, [[442, 706], [558, 706], [540, 748], [460, 748]], '#8a5a33');
    for (let i = 0; i < 34; i++) { const x = r(444, 556); line(c, x, 712, x + r(-16, 16), r(690, 704), 3, pick(['#eac56f', '#d9ab4f']), 2); }
    blob(c, 506, 692, 36, 14, '#fff8e8'); blob(c, 470, 686, 13, 13, '#efc199'); line(c, 494, 682, 500, 703, 2.5, '#dccdb0'); line(c, 514, 681, 520, 702, 2.5, '#dccdb0');
    hill(c, 794, 8, 1, '#e0ba84');
    sheep(c, 216, 790, 1.15, 1); sheep(c, 794, 796, 1.05, -1); sheep(c, 126, 806, .8, 1);
  }

  function snowmanScene(c) {
    wash(c, [30, 70, 84], [142, 172, 172]);
    hill(c, 620, 24, .8, '#b9d0d2'); for (const [x, h] of [[96, 120], [182, 160], [270, 104], [742, 118], [826, 176], [910, 130]]) tree(c, x, 646, h);
    hill(c, 690, 20, 3, '#dde9e6'); tree(c, 150, 742, 250); tree(c, 868, 736, 226);
    hill(c, 748, 12, 5, '#f8f4e8');
    c.globalAlpha = .5; blob(c, 520, 802, 150, 16, '#b8cfd2'); c.globalAlpha = 1;
    line(c, 574, 566, 690, 486, 9, '#5f402b', 6); line(c, 660, 506, 668, 468, 6, '#5f402b'); line(c, 426, 570, 318, 528, 9, '#5f402b', 6); line(c, 344, 536, 322, 502, 6, '#5f402b');
    for (const [y, q] of [[704, 104], [566, 80], [450, 60]]) { blob(c, 500, y, q, q * .95, '#cfdfe0'); blob(c, 494, y - 5, q * .93, q * .88, '#fffcf3'); }
    line(c, 446, 502, 554, 502, 30, '#b92f2a', 5); line(c, 540, 508, 572, 612, 28, '#a92823', 4);
    for (const y of [544, 570, 594]) line(c, 546 + (y - 544) * .3, y, 574 + (y - 544) * .3, y - 5, 5, '#fbecca');
    for (let i = 0; i < 5; i++) line(c, 562 + i * 6, 616, 563 + i * 7, 634, 4, '#a92823');
    blob(c, 478, 438, 6, 7, '#33251d'); blob(c, 522, 438, 6, 7, '#33251d');
    shape(c, [[497, 448], [556, 462], [498, 466]], '#e0812f');
    for (let i = 0; i < 5; i++) { const a = .5 + i * .53; blob(c, 498 + Math.cos(a) * 29, 452 + Math.sin(a) * 25, 3.4, 3.4, '#33251d'); }
    blob(c, 466, 462, 9, 6, 'rgba(230,130,110,.4)'); blob(c, 534, 474, 9, 6, 'rgba(230,130,110,.4)');
    for (const y of [548, 584, 676]) blob(c, 492, y, 7, 7, '#33251d');
    line(c, 430, 402, 570, 398, 17, '#24483a', 3); shape(c, [[452, 402], [458, 312], [544, 310], [550, 400]], '#24483a'); line(c, 460, 384, 542, 382, 17, '#b92f2a', 2);
    for (const [a, d] of [[-.5, 0], [.8, 3]]) holly(c, 536, 380 + d, a, 34); berry(c, 536, 382, 7);
    blob(c, 676, 462, 22, 17, '#c0332c'); blob(c, 694, 446, 13, 12, '#c0332c'); shape(c, [[705, 443], [720, 448], [705, 452]], '#e0a13c'); shape(c, [[660, 460], [630, 446], [636, 470]], '#8f211f'); blob(c, 697, 443, 2.6, 2.6, '#2b1c15');
    dots(c, 120, 2.5, 7.5, 800, 'rgba(255,253,245,.92)');
  }

  function gift(c, x, y, w, h, col, rib) {
    shape(c, [[x, y], [x + 2, y - h], [x + w, y - h + 2], [x + w - 1, y + 1]], col);
    line(c, x + 6, y - h + 14, x + w - 6, y - h + 15, 3, 'rgba(0,0,0,.14)', 2);
    line(c, x + w / 2, y - 6, x + w / 2, y - h + 6, w * .13, rib); line(c, x + 7, y - h * .5, x + w - 7, y - h * .5, w * .1, rib);
    for (const q of [-1, 1]) { c.strokeStyle = rib; c.lineWidth = w * .07; c.beginPath(); c.moveTo(x + w / 2, y - h); c.bezierCurveTo(x + w / 2 + q * w * .1, y - h - w * .34, x + w / 2 + q * w * .46, y - h - w * .26, x + w / 2, y - h); c.stroke(); }
  }
  function treeScene(c) {
    wash(c, [92, 33, 34], [150, 66, 52], 62, 690);
    wash(c, [142, 92, 56], [170, 116, 74], 690, 826);
    line(c, 56, 684, 944, 686, 13, '#e9d3a8', 3);
    glow(c, 500, 520, 400, '255,190,110');
    c.globalAlpha = .9; blob(c, 500, 776, 330, 40, '#f0dcb4'); c.globalAlpha = 1; blob(c, 500, 776, 290, 30, '#b8493c');
    tree(c, 500, 760, 460, false);
    for (let k = 0; k < 5; k++) { // 전구 줄
      const y = 412 + k * 66, w = 40 + k * 26;
      for (let i = 0; i <= 5 + k * 2; i++) { const f = i / (5 + k * 2) * 2 - 1, x = 500 + f * w, yy = y + (1 - f * f) * 20 + f * 8; glow(c, x, yy, 20, '255,215,120'); blob(c, x, yy, 5, 6, '#ffe9a8'); }
    }
    for (const [x, y] of [[488, 392], [530, 452], [462, 474], [508, 524], [572, 560], [436, 566], [488, 606], [612, 662], [392, 660], [544, 646], [456, 690]]) berry(c, x, y, 14);
    star(c, 500, 296, .62);
    gift(c, 262, 796, 116, 92, '#2f5d45', '#f3dfba'); gift(c, 640, 798, 128, 76, '#e9d3a8', '#a92823'); gift(c, 356, 808, 86, 62, '#a92823', '#f7d98a'); gift(c, 596, 812, 74, 54, '#3d6593', '#fbecca');
  }

  function candleScene(c) {
    wash(c, [20, 48, 42], [50, 92, 72], 62, 820);
    for (const [x, top, w] of [[336, 540, 74], [664, 500, 74], [500, 424, 84]]) {
      glow(c, x, top - 52, 230, '255,196,100');
      shape(c, [[x - w / 2, 760], [x - w / 2 + 2, top], [x + w / 2 - 1, top + 2], [x + w / 2, 760]], '#f6e7c8');
      line(c, x + w / 2 - 11, top + 14, x + w / 2 - 10, 740, 14, 'rgba(190,140,80,.28)', 3);
      blob(c, x, top + 2, w / 2, 9, '#fff6df'); line(c, x - w / 2 + 12, top + 6, x - w / 2 + 11, top + r(44, 74), 12, '#fff6df');
      line(c, x, top, x + 1, top - 20, 4, '#4a372c');
      for (const [k, col] of [[1, '#f0a23a'], [.62, '#ffe39a']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x, top - 14 - 82 * k); c.bezierCurveTo(x + 32 * k, top - 14 - 34 * k, x + 22 * k, top - 10, x, top - 10); c.bezierCurveTo(x - 24 * k, top - 10, x - 28 * k, top - 14 - 38 * k, x, top - 14 - 82 * k); c.fill(); }
    }
    for (let i = 0; i < 46; i++) { const x = r(130, 870); pine(c, x, 762 + r(-14, 26), (x < 500 ? 3.14 : 0) + r(-.75, .75), r(70, 104)); }
    for (let i = 0; i < 16; i++) leaf(c, r(150, 850), r(738, 790), r(-3, 0), r(44, 62), pick(['#8fa886', '#a9bb97']));
    for (const x of [214, 418, 584, 786]) { for (const d of [-2.7, -1.5, -.3]) holly(c, x, 766, d, 76); for (const b of [[-14, 4], [13, 6], [0, -15]]) berry(c, x + b[0], 764 + b[1], 15); }
    for (let i = 0; i < 16; i++) berry(c, r(140, 860), r(742, 796), r(6, 9));
  }

  // 순서를 바꾸면 이미 보낸 카드의 그림이 바뀐다. 새 그림은 맨 뒤에 붙인다.
  const SCENES = [['눈 내리는 교회', churchScene], ['아기 예수님', stableScene], ['눈사람', snowmanScene], ['트리와 선물', treeScene], ['촛불', candleScene]];
  function scene(canvas, n = 0) {
    const c = start(canvas, 77);
    c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, W, H);
    (SCENES[n] || SCENES[0])[1](c);
    grain(c, 700, 'rgba(255,250,235,.12)');
  }
  function frame(canvas) { // 내 사진 둘레의 가지 장식. 사진(40~960, 40~720) 바깥 종이 여백을 따라 둘러서 사진은 거의 가리지 않는다
    const c = start(canvas, 2412), L = 24, T = 24, R = W - 24, B = 736;
    const small = (x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); f(); c.restore(); };
    const sides = [[L, T, R, T], [R, T, R, B], [R, B, L, B], [L, B, L, T]];
    for (const [x1, y1, x2, y2] of sides) {
      const len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.round(len / 26);
      for (let i = 0; i < n; i++) small(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, .52, () => pine(c, 0, r(-6, 6), a + r(-.16, .16), r(84, 104)));
      const m = Math.round(len / 78);
      for (let i = 1; i < m; i++) {   // 금빛 전구와 붉은 열매를 번갈아
        const x = x1 + (x2 - x1) * i / m + r(-5, 5), y = y1 + (y2 - y1) * i / m + r(-5, 5);
        if (i % 2) { blob(c, x, y, 9, 9, '#f2c14e'); blob(c, x - 2.5, y - 3, 3, 2.4, 'rgba(255,252,235,.95)'); }
        else { berry(c, x - 7, y + 2, 8); berry(c, x + 7, y - 2, 8); }
      }
    }
    for (const [x, y, q, p] of [[L, T, 1, 1], [R, T, -1, 1], [R, B, -1, -1], [L, B, 1, -1]]) {   // 네 귀퉁이 호랑가시. 잎은 변을 따라 눕힌다
      c.save(); c.translate(x + 6 * q, y + 6 * p); c.scale(q, p);
      holly(c, 4, 0, .02, 74); holly(c, 0, 4, 1.55, 74); holly(c, 2, 2, .78, 46);
      c.restore();
      for (const b of [[0, 0], [17, 3], [3, 17]]) berry(c, x + (6 + b[0]) * q, y + (6 + b[1]) * p, 11);
    }
  }
  function tile() { // 바탕 포장지 무늬 한 조각
    const t = document.createElement('canvas'); t.width = t.height = 240; s = 9;
    const c = t.getContext('2d'); c.scale(2, 2); c.lineCap = 'round';
    const star = (x, y) => { for (let i = 0; i < 3; i++) { const a = i * 1.047 + .2; line(c, x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 1.4, 'rgba(255,232,205,.34)', 1); } };
    star(30, 30); star(90, 90); blob(c, 90, 30, 2, 2, 'rgba(255,232,205,.34)'); blob(c, 30, 90, 2, 2, 'rgba(255,232,205,.34)');
    return t;
  }
  function wrap() {
    const t = tile();
    document.documentElement.style.background = `#a0302a url(${t.toDataURL()}) 0 0 / 120px`;
  }
  window.Art = { cover, scene, frame, tile, wrap, sceneNames: SCENES.map(s => s[0]) };
})();
