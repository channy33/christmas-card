/* 내리는 눈. 카드 윗면·단추·페이지 바닥에 닿은 눈송이가 그 자리에 쌓이고, 카드를 여닫으면 털려 나간다.
   카드 뒤로 내리므로 편지 글을 가리지 않는다.
   화면이 아니라 페이지에 붙인 그림이라, 휴대폰에서 화면을 내리거나 주소창이 접혀도 카드와 어긋나지 않는다. */
(() => {
  const STEP = 4, SNOW = '#fffaf0';
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;z-index:4;pointer-events:none';
  document.body.append(cv);

  const card = document.getElementById('card'), isOpen = () => document.body.classList.contains('open');
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, D = 0, flakes = [], moving = 0, wasOpen = isOpen(), last = 0;

  // 눈이 쌓이는 자리: box()는 페이지 좌표 {x, y, w}
  const rect = el => {
    const r = el.getBoundingClientRect(), o = cv.getBoundingClientRect();
    return { left: r.left - o.left, top: r.top - o.top, bottom: r.bottom - o.top, width: r.width };
  };
  const place = (max, box) => ({ max, box, h: [], cap: [] });
  const cardTop = place(17, () => { const r = rect(card); return { x: r.left, y: isOpen() ? r.top : r.top + r.width * .88, w: r.width, bottom: r.bottom }; });
  const under = (closed, open) => place(8, () => { const r = rect(document.getElementById(isOpen() ? open : closed)); return { x: r.left, y: r.top, w: r.width }; });
  const left = under('share', 'make'), right = under('share', 'share2');   // 덮였을 때는 단추가 하나라 right 를 쓰지 않는다
  let sink = isOpen() ? 1 : 0;   // 닫힌 카드에서는 눈밭이 화면 바닥에 보이고, 열면 페이지 끝으로 내려간다
  const ground = place(26, () => {
    const near = Math.min(document.documentElement.clientHeight + Math.max(0, scrollY), H);   // 지금 보이는 화면의 바닥
    return { x: 0, y: near + (H - near) * sink, w: W, floor: true };
  });
  const places = () => isOpen() ? [cardTop, left, right, ground] : [cardTop, left, ground];

  function fit(p, w, floor) {
    const n = Math.round(w / STEP) + 1;
    if (p.h.length === n) return;
    const a = rnd(0, 6), b = rnd(0, 6);
    p.cap = Array.from({ length: n }, (_, i) => {   // 높이가 들쭉날쭉하고, 모서리로 갈수록 낮아진다
      const x = i * STEP, edge = floor ? 1 : Math.min(1, Math.sqrt(Math.min(x, w - x) / 22) || 0);
      return p.max * edge * (.7 + .18 * Math.sin(x / 47 + a) + .12 * Math.sin(x / 19 + b));
    });
    p.h = p.cap.map(() => 0);
  }
  function settle(p, x, r) {
    const m = Math.round(x / STEP);
    for (let k = -4; k <= 4; k++) {
      const i = m + k;
      if (p.h[i] !== undefined) p.h[i] = Math.min(p.cap[i], p.h[i] + r * .95 * Math.exp(-k * k / 5));
    }
  }
  function shake(p) {   // 쌓인 눈을 털어 낸다
    p.h.forEach((v, i) => {
      if (v > 1.5 && i % 2 === 0) flakes.push({ x: p.x + i * STEP, y: p.y - v / 2, r: rnd(1.4, 3.4), vx: rnd(-70, 70), vy: rnd(-130, -10), s: rnd(45, 85), t: rnd(0, 6), once: true });
      p.h[i] = 0;
    });
  }
  let story = 9.5;   // 9.5초: 처음부터 두 아이가 다 보이는 때
  function level(x) {   // 바닥 눈의 높이를 둘레와 고르게 해서, 걷는 아이가 덜컥거리지 않게 한다
    const m = Math.round(x / STEP); let s = 0, n = 0;
    for (let i = m - 5; i <= m + 5; i++) if (ground.h[i] !== undefined) { s += ground.h[i]; n++; }
    return ground.y - (n ? s / n : ground.max * .3);
  }
  const flake = y => ({ x: rnd(-20, W + 20), y, r: rnd(1.3, 3.8), vx: 0, vy: 0, s: rnd(32, 78), t: rnd(0, 6), back: Math.random() < .5 });   // back: 카드 뒤로 지나가 바닥까지 가는 눈

  function size() {
    const d = Math.min(3, devicePixelRatio || 1), w = document.body.clientWidth, h = document.body.offsetHeight;
    if (w === W && h === H && d === D) return;
    if (w !== W) flakes = [];
    W = w; H = h; D = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(150, Math.round(W * H / 4200));
    while (flakes.length < n) flakes.push(flake(rnd(-H * .4, H)));
  }
  function drift(p) {
    let any = false;
    c.beginPath(); c.moveTo(p.x, p.y + 1.5);
    for (let i = 0; i < p.h.length; i++) {
      const v = (p.h[i] * 2 + (p.h[i - 1] ?? p.h[i]) + (p.h[i + 1] ?? p.h[i])) / 4;
      if (v > .3) any = true;
      c.lineTo(p.x + Math.min(i * STEP, p.w), p.y - v);
    }
    c.lineTo(p.x + p.w, p.y + 1.5); c.closePath();
    if (!any) return;
    c.fill();
    if (p !== ground) { c.fillStyle = 'rgba(120, 85, 55, .16)'; c.fillRect(p.x + 2, p.y + 1, p.w - 4, 1.5); c.fillStyle = SNOW; }   // 종이와 눈의 경계
  }

  function frame(time) {
    const dt = Math.min(.05, (time - last) / 1000 || 0); last = time;
    size();
    const now = places();
    if (isOpen() !== wasOpen) { shake(cardTop); shake(left); shake(right); wasOpen = isOpen(); moving = 1.6; }
    moving = Math.max(0, moving - dt);
    sink += ((isOpen() ? 1 : 0) - sink) * Math.min(1, dt * 3);
    for (const p of now) { const b = p.box(); Object.assign(p, b); fit(p, b.w, b.floor); }
    c.clearRect(0, 0, W + 2, H + 2); c.fillStyle = SNOW;

    flakes = flakes.filter(f => {
      const y0 = f.y;
      f.t += dt; f.vx *= 1 - 1.4 * dt; f.vy += (f.s - f.vy) * Math.min(1, 2.2 * dt);
      f.x += (f.vx + Math.sin(f.t * 1.3) * 13) * dt; f.y += f.vy * dt;
      let landed = f.y > H + 12;
      for (const p of now) {
        if (landed || ((moving || f.back) && p !== ground) || f.x < p.x || f.x > p.x + p.w) continue;
        const top = p.y - (p.h[Math.round((f.x - p.x) / STEP)] || 0);
        if (y0 <= top + 2 && f.y >= top) { settle(p, f.x - p.x, f.r); landed = true; }
      }
      if (landed) { if (f.once) return false; Object.assign(f, flake(rnd(-40, -5))); return true; }
      const behind = !moving && f.x > cardTop.x && f.x < cardTop.x + cardTop.w && f.y > cardTop.y && f.y < cardTop.bottom;
      if (!behind) { c.globalAlpha = .45 + f.r * .14; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.283); c.fill(); }
      return true;
    });
    c.globalAlpha = 1;
    if (!moving) { drift(cardTop); drift(left); if (isOpen()) drift(right); }
    story += dt;   // 표지에서부터 내내 눈사람을 만든다
    Kids.draw(c, story, W, level); c.fillStyle = SNOW;
    drift(ground);
    requestAnimationFrame(frame);
  }
  size(); requestAnimationFrame(frame);
})();
