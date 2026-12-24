/* 그림 대신 넣는 내 사진. 1~4장을 고르면 콜라주로 짜고, 칸마다 자리를 맞춰 사진 한 장으로 합친다.
   미리 보거나 공유할 때 카카오 서버(최대 100일 보관)에 올린다. 새로 그려서 올리므로 찍은 장소 같은 사진 속 정보는 남지 않는다.
   Photo.image 카드에 넣을 모양(없으면 ''), Photo.edit() 고르기·맞추기, Photo.upload() → 링크에 담을 경로 */
(() => {
  const W = 920, H = 680, GAP = 14, MAX = 2000, MOST = 4, KEY = 'card-photo';
  // 장수마다 고를 수 있는 모양. 칸은 [왼쪽, 위, 너비, 높이] 비율
  const h = 1 / 2, t = 1 / 3, SHAPES = {
    1: [[[0, 0, 1, 1]]],
    2: [[[0, 0, h, 1], [h, 0, h, 1]], [[0, 0, 1, h], [0, h, 1, h]]],
    3: [[[0, 0, .58, 1], [.58, 0, .42, h], [.58, h, .42, h]], [[0, 0, 1, .58], [0, .58, h, .42], [h, .58, h, .42]], [[0, 0, t, 1], [t, 0, t, 1], [2 * t, 0, t, 1]]],
    4: [[[0, 0, h, h], [h, 0, h, h], [0, h, h, h], [h, h, h, h]], [[0, 0, .6, 1], [.6, 0, .4, t], [.6, t, .4, t], [.6, 2 * t, .4, t]], [[0, 0, 1, .62], [0, .62, t, .38], [t, .62, t, .38], [2 * t, .62, t, .38]]],
  };
  document.head.insertAdjacentHTML('beforeend', `<style>
  .crop { width: min(94vw, 420px); max-height: 96vh; overflow: auto; border: 0; border-radius: 6px; padding: 18px 18px 16px; background: var(--paper); color: var(--ink); font: inherit; text-align: center; }
  .crop::backdrop { background: rgba(50, 8, 5, .7); }
  .crop h2 { margin: 0 0 2px; font-weight: 400; font-size: 28px; line-height: 1.15; color: #a92823; }
  .crop p { margin: 0 0 10px; font-size: 20px; line-height: 1.25; color: #6d543c; }
  .crop canvas { display: block; width: 100%; height: auto; border-radius: 2px; touch-action: none; cursor: grab; }
  .crop label { display: flex; align-items: center; gap: 12px; margin: 10px 0; font-size: 22px; }
  .crop input[type=range] { flex: 1; min-width: 0; height: 32px; accent-color: #a92823; }
  .crop div { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 0 0 8px; }
  .crop button { height: 46px; padding: 2px 6px 0; font: inherit; font-size: 22px; border: 1px solid #c9ae86; border-radius: 3px; background: #fffaf0; color: var(--ink); cursor: pointer; }
  .crop button:disabled { opacity: .45; cursor: default; }
  .crop #dropAll { color: #a92823; }
  .crop #dropAll.sure { background: #a92823; border-color: #a92823; color: #fff; }
  .crop .use { width: 100%; height: 52px; font-size: 25px; border-color: #f2c14e; background: #f2c14e; color: #4a1512; }
  .crop p.about { margin: 10px 0 0; font-size: 19px; }
  </style>`);
  document.body.insertAdjacentHTML('beforeend', `
  <input type="file" accept="image/*" id="photoFile" hidden>
  <dialog class="crop" id="crop" aria-labelledby="cropTitle">
    <h2 id="cropTitle">사진 자리 맞추기</h2>
    <p id="cropHelp" role="status"></p>
    <canvas id="cropView" width="${W}" height="${H}" role="img" aria-label="카드에 들어갈 사진"></canvas>
    <label>크기 <input type="range" id="zoom" min="1" max="4" step="0.01" value="1"></label>
    <div>
      <button type="button" id="addShot">사진 추가</button><button type="button" id="shape">모양 바꾸기</button>
      <button type="button" id="other">이 사진 바꾸기</button><button type="button" id="dropShot">이 사진 빼기</button>
    </div>
    <div><button type="button" id="dropAll">전부 삭제</button><button type="button" id="cropClose">닫기</button></div>
    <button type="button" class="use" id="use">이대로 넣기</button>
    <p class="about">링크를 받은 사람은 사진을 볼 수 있고, 100일이 지나면 사라져요.</p>
  </dialog>`);
  const $ = id => document.getElementById(id), dialog = $('crop'), view = $('cropView'), file = $('photoFile');
  let shots = [], now = 0, shape = 0, mode = 'new';   // 사진들 { src 줄여 둔 원본, x·y 칸 한가운데 올 곳(0~1), z 확대 }, 고른 칸, 모양, 파일을 고른 까닭
  let drag = null;   // 한 손가락으로 끄는 중 { 처음 손가락 자리, 처음 사진 자리, over 놓일 칸(-1 이면 칸 안에서 옮기기), 지금 자리 }

  const Photo = window.Photo = { image: '', path: '', onchange() {}, onerror() {} };
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ image: Photo.image, path: Photo.path })); } catch {} };   // 미리 보고 돌아와도 남게
  try { Object.assign(Photo, JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch {}

  const cells = () => SHAPES[shots.length][shape % SHAPES[shots.length].length].map(([x, y, w, h]) => {   // 칸 사이만 GAP 만큼 띄운다
    const g = GAP / 2, l = x > .001 ? g : 0, u = y > .001 ? g : 0, r = x + w < .999 ? g : 0, d = y + h < .999 ? g : 0;
    return { x: x * W + l, y: y * H + u, w: w * W - l - r, h: h * H - u - d };
  });
  const size = (s, c) => { const k = Math.max(c.w / s.src.width, c.h / s.src.height) * s.z; return [s.src.width * k, s.src.height * k]; };
  const within = (v, part) => Math.max(part / 2, Math.min(1 - part / 2, v));   // 빈 곳이 보이지 않게

  function paint(canvas) {
    const c = canvas.getContext('2d'), k = canvas.width / W, all = cells();
    c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high';
    c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, W, H);
    shots.forEach((s, i) => {
      const b = all[i], [w, h] = size(s, b);
      s.x = within(s.x, b.w / w); s.y = within(s.y, b.h / h);
      c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip(); c.fillStyle = '#fff'; c.fill();
      c.drawImage(s.src, b.x + b.w / 2 - s.x * w, b.y + b.h / 2 - s.y * h, w, h); c.restore();
    });
    if (canvas === view && drag && drag.over >= 0) {   // 다른 칸으로 끄는 중: 놓일 칸과, 손가락을 따라오는 사진
      const from = all[now], to = all[drag.over], s = shots[now], [w, h] = size(s, from), q = .5;
      c.fillStyle = 'rgba(251, 243, 226, .6)'; c.fillRect(from.x, from.y, from.w, from.h);
      c.strokeStyle = '#a92823'; c.lineWidth = 14; c.strokeRect(to.x + 7, to.y + 7, to.w - 14, to.h - 14);
      c.save(); c.globalAlpha = .9; c.translate(drag.x, drag.y); c.scale(q, q); c.beginPath(); c.rect(-from.w / 2, -from.h / 2, from.w, from.h); c.clip();
      c.drawImage(s.src, -s.x * w, -s.y * h, w, h); c.strokeStyle = '#fff'; c.lineWidth = 24; c.strokeRect(-from.w / 2, -from.h / 2, from.w, from.h); c.restore();
    } else if (canvas === view && shots.length > 1) { const b = all[now]; c.strokeStyle = '#f2c14e'; c.lineWidth = 10; c.strokeRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10); }
  }
  function show(note) {
    const n = shots.length; now = Math.min(now, n - 1); drag = null; calm();
    $('zoom').value = shots[now].z;
    $('addShot').disabled = n >= MOST; $('addShot').textContent = n >= MOST ? `${MOST}장까지 돼요` : '사진 추가';
    $('shape').disabled = $('dropShot').disabled = n < 2;
    $('cropHelp').textContent = note || (n > 1 ? '사진을 다른 칸으로 끌면 자리가 바뀌어요' : '손가락으로 밀어서 옮겨 보세요');
    paint(view);
    if (!dialog.open) dialog.showModal ? dialog.showModal() : dialog.setAttribute('open', '');
  }
  function zoomTo(v) { shots[now].z = Math.max(1, Math.min(4, v)); $('zoom').value = shots[now].z; paint(view); }

  async function read(f) {
    const url = URL.createObjectURL(f), img = new Image();
    try {
      img.src = url; await img.decode();
      const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { src: c, x: .5, y: .4, z: 1 };   // 얼굴이 있을 조금 위쪽을 먼저 보여 준다
    } catch { return null; } finally { URL.revokeObjectURL(url); }
  }
  async function load(files) {
    const room = mode === 'new' ? MOST : mode === 'add' ? MOST - shots.length : 1, got = [];
    for (const f of files.slice(0, room)) got.push(await read(f));   // 휴대폰 메모리를 아끼려고 한 장씩
    const good = got.filter(Boolean);
    if (!good.length) {
      const sorry = '이 사진은 열 수 없어요. 다른 사진을 골라 주세요.';
      return dialog.open ? show(sorry) : Photo.onerror(sorry);
    }
    if (mode === 'replace') shots[now] = good[0];
    else { if (mode === 'new') { shots = []; } now = shots.length; shots.push(...good); shape = 0; }
    show(good.length < got.length ? '열 수 없는 사진은 뺐어요' : files.length > room ? `${MOST}장까지만 넣었어요` : '');
  }
  const close = () => dialog.close ? dialog.close() : dialog.removeAttribute('open');
  const choose = why => { mode = why; file.multiple = why !== 'replace'; file.value = ''; file.click(); };
  file.addEventListener('change', () => { if (file.files.length) load([...file.files]); });
  $('addShot').addEventListener('click', () => choose('add'));
  $('other').addEventListener('click', () => choose('replace'));
  $('dropShot').addEventListener('click', () => { shots.splice(now, 1); shape = 0; show(); });
  $('shape').addEventListener('click', () => { shape = (shape + 1) % SHAPES[shots.length].length; show(); });
  $('cropClose').addEventListener('click', close);
  $('zoom').addEventListener('input', () => zoomTo(+$('zoom').value));
  $('use').addEventListener('click', () => {
    const c = document.createElement('canvas'); c.width = W * 1.5; c.height = H * 1.5; paint(c);
    Photo.image = c.toDataURL('image/jpeg', .86); Photo.path = ''; keep(); close(); Photo.onchange();
  });

  // 전부 삭제: 잘못 눌러도 괜찮게 한 번 더 묻는다
  let asked;
  function calm() { clearTimeout(asked); $('dropAll').classList.remove('sure'); $('dropAll').textContent = '전부 삭제'; }
  $('dropAll').addEventListener('click', () => {
    if (!$('dropAll').classList.contains('sure')) {
      $('dropAll').classList.add('sure'); $('dropAll').textContent = '정말 지울까요?'; asked = setTimeout(calm, 4000); return;
    }
    calm(); shots = []; now = shape = 0; Photo.image = Photo.path = ''; keep(); close(); Photo.onchange();
  });

  const fingers = new Map();
  const point = e => { const r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const cellAt = (p, slack = 0) => cells().findIndex(b => p.x >= b.x - slack && p.x <= b.x + b.w + slack && p.y >= b.y - slack && p.y <= b.y + b.h + slack);
  const grab = e => { const p = point(e), s = shots[now]; drag = { px: p.x, py: p.y, sx: s.x, sy: s.y, over: -1, ...p }; };
  view.addEventListener('pointerdown', e => {
    if (!fingers.size) {   // 첫 손가락이 닿은 칸을 고른다
      const i = cellAt(point(e), GAP);
      if (i >= 0 && i !== now) { now = i; show(); }
      grab(e);
    } else if (drag) { drag = null; paint(view); }   // 두 손가락이면 크기 조절
    fingers.set(e.pointerId, e); view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return;
    const other = [...fingers.values()].find(p => p.pointerId !== e.pointerId), s = shots[now];
    if (other) {   // 두 손가락으로 벌리면 커진다
      const gap = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      if (gap(old) > 10) zoomTo(s.z * gap(e) / gap(old));
    } else {
      if (!drag) grab(e);
      const p = point(e), i = cellAt(p), [w, h] = size(s, cells()[now]);
      Object.assign(drag, p, { over: i === now ? -1 : i });
      s.x = drag.over < 0 ? drag.sx - (p.x - drag.px) / w : drag.sx;
      s.y = drag.over < 0 ? drag.sy - (p.y - drag.py) / h : drag.sy;
      paint(view);
    }
    fingers.set(e.pointerId, e);
  });
  const lift = e => {
    if (!fingers.delete(e.pointerId)) return;
    const to = drag && e.type === 'pointerup' ? drag.over : -1;
    drag = null;
    if (to >= 0) { [shots[now], shots[to]] = [shots[to], shots[now]]; now = to; show(); } else if (shots.length) paint(view);
  };
  for (const type of ['pointerup', 'pointercancel']) view.addEventListener(type, lift);

  Photo.edit = async () => {
    if (!shots.length && Photo.image) {   // 새로고침한 뒤라 원본이 없으면, 넣어 둔 모양 그대로 이어서 고친다
      const s = await read(await (await fetch(Photo.image)).blob()); if (s) shots = [s];
    }
    if (shots.length) show(); else choose('new');
  };
  Photo.upload = async () => {
    if (Photo.path) return Photo.path;
    const image = Photo.image, blob = await (await fetch(image)).blob(), box = new DataTransfer();
    box.items.add(new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
    const late = new Promise((_, no) => setTimeout(no, 30000, new Error('timeout')));
    const { infos } = await Promise.race([Kakao.Share.uploadImage({ file: box.files }), late]);
    const path = photoToPath(infos.original.url);
    if (!path) throw new Error('unexpected address');
    if (Photo.image === image) { Photo.path = path; keep(); }
    return path;
  };
})();
