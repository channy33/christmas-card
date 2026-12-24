/* 바닥 눈밭에서 두 아이가 눈을 굴려 눈사람을 만드는 장면. 45초쯤에 완성되고, 그 뒤로는 곁에서 가끔 폴짝 뛴다.
   Kids.draw(캔버스, 지난 초, 화면 너비, x자리의 눈 높이를 주는 함수) */
(() => {
  const R1 = 14, R2 = 10, R3 = 7;                        // 몸통, 가슴, 머리
  const Y2 = R1 * 1.72 + R2 * .8, Y3 = Y2 + R2 * .75 + R3 * .8;   // 가슴과 머리의 중심 높이
  const DONE = 44;
  const RED = { hat: '#c0332c', coat: '#3d6593', scarf: '#f3dfba', leg: '#33415a' };
  const GREEN = { hat: '#e0a13c', coat: '#2f6d4c', scarf: '#c0332c', leg: '#5a4030' };
  const mix = (a, b, f) => a + (b - a) * f;
  const part = (t, a, b) => { const f = Math.max(0, Math.min(1, (t - a) / (b - a))); return f * f * (3 - 2 * f); };

  function dot(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); c.fill(); }
  function limb(c, x1, y1, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }

  function ball(c, x, y, r, turn = 0) {
    dot(c, x, y, r, r * .96, '#c9d8da'); dot(c, x - r * .07, y - r * .09, r * .92, r * .87, '#fffdf6');
    c.strokeStyle = 'rgba(150, 178, 184, .55)'; c.lineWidth = 1.1;   // 구르는 게 보이도록 남긴 자국
    for (const a of [0, 2.2, 4.1]) { c.beginPath(); c.arc(x, y, r * .55, turn + a, turn + a + .8); c.stroke(); }
  }
  // dir: 바라보는 쪽(1 오른쪽), arms: push·up·down, step: 걸음
  function kid(c, x, y, dir, look, arms, step, hop = 0) {
    c.save(); c.translate(x, y - hop); c.scale(dir, 1);
    const s = Math.sin(step) * 3.6;
    limb(c, -2.4, -11, -2.4 + s, -2, 4.6, look.leg); limb(c, 2.4, -11, 2.4 - s, -2, 4.6, look.leg);
    dot(c, -1.4 + s, -1, 3.8, 2.3, '#3b2a20'); dot(c, 3.4 - s, -1, 3.8, 2.3, '#3b2a20');
    if (arms === 'push') c.transform(1, 0, -.22, 1, 0, 0);
    const up = arms === 'up', bob = Math.abs(Math.sin(step)) * .8;
    c.translate(0, -bob);
    const far = up ? [-7.5, -33] : arms === 'push' ? [10, -18] : [-6.5, -12.5];
    limb(c, -3, -21, far[0], far[1], 4.4, look.coat); dot(c, far[0], far[1], 2.5, 2.5, look.scarf);
    c.fillStyle = look.coat; c.beginPath(); c.moveTo(-4.6, -24); c.quadraticCurveTo(0, -26, 4.6, -24); c.lineTo(7.4, -9.5); c.quadraticCurveTo(0, -7, -7.4, -9.5); c.closePath(); c.fill();
    limb(c, -4, -23.4, 4.2, -23.4, 3.6, look.scarf); limb(c, -4.4, -23, -8.4, -19.5 + bob, 3, look.scarf);
    dot(c, .4, -30, 6.9, 6.6, '#f0c19a');
    dot(c, 3.2, -30, .95, 1.2, '#3b2a20'); dot(c, 6.2, -30, .8, 1.2, '#3b2a20'); dot(c, 2, -27.6, 1.7, 1.1, 'rgba(222, 110, 90, .55)');
    c.strokeStyle = '#8a4a35'; c.lineWidth = .9; c.beginPath(); c.arc(4.6, -28, 1.6, .3, 2.6); c.stroke();
    c.fillStyle = look.hat; c.beginPath(); c.moveTo(-6.9, -31.5); c.bezierCurveTo(-7, -41.5, 7.4, -41.5, 7.2, -31.8); c.closePath(); c.fill();
    limb(c, -6.4, -32, 6.8, -32.2, 2.8, look.scarf); dot(c, 0, -40, 2.6, 2.6, '#fffaf0');
    const near = up ? [7.5, -34] : arms === 'push' ? [11, -21] : [6.8, -12.5];
    limb(c, 3, -21, near[0], near[1], 4.4, look.coat); dot(c, near[0], near[1], 2.6, 2.6, look.scarf);
    c.restore();
  }
  function pop(t, at) { const f = Math.max(0, Math.min(1, (t - at) / .5)); return f * (1 + .35 * Math.sin(f * 3.14)); }   // 톡 하고 나타난다
  function put(c, x, y, k, f) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); f(); c.restore(); }

  function draw(c, t, W, level) {
    const cx = W / 2, half = Math.min(W / 2, 260), y0 = level(cx) + 2.5;
    const a1 = part(t, 0, 15), a2 = part(t, 4, 18), a3 = part(t, 26, 34);
    const up2 = part(t, 18.6, 21.4), up3 = part(t, 34.6, 37.2);

    // 눈덩이
    const r1 = mix(3.5, R1, a1), x1 = mix(cx - half - 12, cx, a1);
    const r2 = mix(3, R2, a2), sx2 = mix(cx + half + 12, cx + R1 + R2 + 3, a2);
    const far = Math.min(half - 26, 130), r3 = mix(2.5, R3, a3), sx3 = mix(cx + far - 12, cx + R1 + R3 + 3, a3);
    // 먼저 위로 들고, 그다음 옆으로 옮겨 얹는다
    const x2 = mix(sx2, cx, part(t, 19.4, 21.4)), y2 = mix(r2, Y2, part(t, 18.6, 20.4)) + Math.sin(up2 * 3.14) * 6;
    const x3 = mix(sx3, cx, part(t, 35.5, 37.2)), y3 = mix(r3, Y3, part(t, 34.6, 36.1)) + Math.sin(up3 * 3.14) * 6;
    const floor = (x, f) => mix(level(x) + 2.5, y0, f);   // 굴릴 때는 그 자리의 눈 높이, 올릴 때는 눈사람 자리의 높이

    // 나뭇가지 팔은 몸 뒤에
    put(c, cx, y0 - Y2 - 2, pop(t, 41), () => { for (const q of [-1, 1]) { limb(c, q * 8, 0, q * 19, -8, 1.8, '#3f2a1c'); limb(c, q * 15, -5, q * 16, -10, 1.3, '#3f2a1c'); } });
    ball(c, x1, floor(x1, a1) - r1 * .94, r1, x1 / r1 * .8);
    if (t > 4) ball(c, x2, floor(x2, up2) - y2, r2, up2 ? 0 : x2 / r2 * .8);
    if (t > 26) ball(c, x3, floor(x3, up3) - y3, r3, up3 ? 0 : x3 / r3 * .8);

    // 꾸미기
    const hy = y0 - Y3;
    put(c, cx, y0 - Y2, pop(t, 38), () => { for (const v of [-2, 3]) dot(c, 0, v, 1.2, 1.2, '#33251d'); });
    put(c, cx, hy, pop(t, 39), () => { dot(c, -2.4, -1.4, 1, 1.2, '#33251d'); dot(c, 2.4, -1.4, 1, 1.2, '#33251d'); c.fillStyle = '#e0812f'; c.beginPath(); c.moveTo(-.4, 0); c.lineTo(7, 1.8); c.lineTo(-.2, 2.4); c.fill(); });
    put(c, cx, hy + R3 * .95, pop(t, 40), () => { limb(c, -6, 0, 6, 0, 3.6, '#b92f2a'); limb(c, 4.5, 1, 7, 9, 3.2, '#a92823'); });
    put(c, cx, hy - R3 * .72, pop(t, 42.4), () => { limb(c, -7, 0, 7, 0, 2.4, '#24483a'); c.fillStyle = '#24483a'; c.fillRect(-4.6, -8.5, 9.2, 9); c.fillStyle = '#e0a13c'; c.fillRect(-4.6, -3, 9.2, 2); });

    // 빨간 모자 아이: 몸통을 굴려 오고, 가슴을 같이 올리고, 꾸민다
    const cheer = t > DONE, hop = q => {   // 완성되면 신나게, 그 뒤로는 가끔 폴짝
      if (!cheer) return 0;
      const e = t - DONE - q; if (e < 0) return 0;
      return (e < 5 || e % 7 < 1.1) ? Math.abs(Math.sin(e * 5.7)) * (e < 5 ? 8 : 5) : 0;
    };
    const ax = x1 - r1 - 9 - part(t, 15.4, 17.6) * 10 + part(t, 37.4, 38.4) * 5 - part(t, 43, 44) * 5;
    const aWalk = (t < 15 || (t > 15.4 && t < 17.6)), aUp = (t > 18.4 && t < 21.8) || (t > 38 && t < 43) || hop(0) > 0;
    kid(c, ax, level(ax) + 3, 1, RED, t < 15 ? 'push' : aUp ? 'up' : 'down', aWalk ? ax / 3.4 : 0, hop(0));

    // 노란 모자 아이: 가슴을 굴려 와 올리고, 머리를 굴리러 다녀온다
    let bx, dir = -1, arms = 'down', walk = true;
    if (t < 18) { bx = sx2 + r2 + 9; arms = 'push'; }
    else if (t < 22) { bx = mix(cx + R1 + R2 * 2 + 12, cx + 31, up2); arms = t > 18.4 && t < 21.8 ? 'up' : 'down'; walk = up2 > 0 && up2 < 1; }
    else if (t < 26) { bx = mix(cx + 31, cx + far, part(t, 22, 25.6)); dir = t < 25.6 ? 1 : -1; }
    else if (t < 34) { bx = sx3 + r3 + 9; arms = 'push'; }
    else { bx = mix(cx + R1 + R3 * 2 + 12, cx + 33, up3); arms = (t > 34.4 && t < 37.6) || hop(.3) > 0 ? 'up' : 'down'; walk = up3 > 0 && up3 < 1; }
    const lift = t > 34.6 && t < 37.2 ? Math.sin(up3 * 3.14) * 7 : 0;   // 머리는 높아서 폴짝 뛰어 올린다
    kid(c, bx, level(bx) + 3, dir, GREEN, arms, walk ? bx / 3.4 : 0, hop(.3) + lift);
  }
  window.Kids = { draw, DONE };
})();
