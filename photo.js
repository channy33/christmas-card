/* 그림 대신 넣는 내 사진. 고르고, 자리를 맞추고, 미리 보거나 공유할 때 카카오 서버(최대 100일 보관)에 올린다.
   새로 그려서 올리므로 찍은 장소 같은 사진 속 정보는 남지 않는다.
   Photo.image 카드에 넣을 모양(없으면 ''), Photo.edit() 고르기·맞추기, Photo.upload() → 링크에 담을 경로 */
(() => {
  const W = 920, H = 680, MAX = 2000, KEY = 'card-photo';
  document.head.insertAdjacentHTML('beforeend', `<style>
  .crop { width: min(94vw, 420px); max-height: 94vh; overflow: auto; border: 0; border-radius: 6px; padding: 20px 18px 18px; background: var(--paper); color: var(--ink); font: inherit; text-align: center; }
  .crop::backdrop { background: rgba(50, 8, 5, .7); }
  .crop h2 { margin: 0 0 2px; font-weight: 400; font-size: 28px; line-height: 1.15; color: #a92823; }
  .crop p { margin: 0 0 10px; font-size: 20px; line-height: 1.25; color: #6d543c; }
  .crop canvas { display: block; width: 100%; height: auto; border-radius: 2px; touch-action: none; cursor: grab; }
  .crop label { display: flex; align-items: center; gap: 12px; margin: 12px 0; font-size: 22px; }
  .crop input[type=range] { flex: 1; height: 32px; accent-color: #a92823; }
  .crop div { display: grid; grid-template-columns: 1fr 1.4fr; gap: 8px; }
  .crop button { height: 52px; padding: 2px 6px 0; font: inherit; font-size: 24px; border: 1px solid #c9ae86; border-radius: 3px; background: #fffaf0; color: var(--ink); cursor: pointer; }
  .crop .use { border-color: #f2c14e; background: #f2c14e; color: #4a1512; }
  .crop p.about { margin: 12px 0 0; font-size: 19px; }
  </style>`);
  document.body.insertAdjacentHTML('beforeend', `
  <input type="file" accept="image/*" id="photoFile" hidden>
  <dialog class="crop" id="crop" aria-labelledby="cropTitle">
    <h2 id="cropTitle">사진 자리 맞추기</h2>
    <p>손가락으로 밀어서 옮겨 보세요</p>
    <canvas id="cropView" width="${W}" height="${H}" role="img" aria-label="카드에 들어갈 사진"></canvas>
    <label>크기 <input type="range" id="zoom" min="1" max="4" step="0.01" value="1"></label>
    <div><button type="button" id="other">다른 사진</button><button type="button" class="use" id="use">이대로 넣기</button></div>
    <p class="about">미리 보거나 공유하면 사진이 카카오 서버에 올라가요. 링크를 받은 사람은 볼 수 있고, 100일이 지나면 사라져요.</p>
  </dialog>`);
  const $ = id => document.getElementById(id), dialog = $('crop'), view = $('cropView'), file = $('photoFile');
  let src = null, x = 0, y = 0, z = 1;   // 줄여 둔 원본, 옮긴 거리(보는 창 기준), 확대

  const Photo = window.Photo = { image: '', path: '', onchange() {}, onerror() {} };
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ image: Photo.image, path: Photo.path })); } catch {} };   // 미리 보고 돌아와도 남게
  try { Object.assign(Photo, JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch {}

  function paint(canvas) {
    const c = canvas.getContext('2d'), k = canvas.width / W, s = Math.max(W / src.width, H / src.height) * z, w = src.width * s, h = src.height * s;
    x = Math.max((W - w) / 2, Math.min((w - W) / 2, x)); y = Math.max((H - h) / 2, Math.min((h - H) / 2, y));   // 빈 곳이 보이지 않게
    c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high';
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.drawImage(src, (W - w) / 2 + x, (H - h) / 2 + y, w, h);
  }
  function zoomTo(v) { v = Math.max(1, Math.min(4, v)); x *= v / z; y *= v / z; z = v; $('zoom').value = v; paint(view); }

  async function load(f) {
    const url = URL.createObjectURL(f), img = new Image();
    try {
      img.src = url; await img.decode();
      const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      src = c; x = 0; z = 1; y = Infinity;   // 세로 사진은 얼굴이 있을 위쪽을 먼저 보여 준다
      const h = c.height * Math.max(W / c.width, H / c.height); y = (h - H) / 4;
      $('zoom').value = 1; paint(view);
      if (!dialog.open) dialog.showModal ? dialog.showModal() : dialog.setAttribute('open', '');
    } catch { close(); Photo.onerror('이 사진은 열 수 없어요. 다른 사진을 골라 주세요.'); }
    finally { URL.revokeObjectURL(url); }
  }
  const close = () => dialog.close ? dialog.close() : dialog.removeAttribute('open');
  const choose = () => { file.value = ''; file.click(); };
  file.addEventListener('change', () => { if (file.files[0]) load(file.files[0]); });
  $('other').addEventListener('click', choose);
  $('zoom').addEventListener('input', () => zoomTo(+$('zoom').value));
  $('use').addEventListener('click', () => {
    const c = document.createElement('canvas'); c.width = W * 1.5; c.height = H * 1.5; paint(c);
    Photo.image = c.toDataURL('image/jpeg', .86); Photo.path = ''; keep(); close(); Photo.onchange();
  });

  const fingers = new Map();
  view.addEventListener('pointerdown', e => { fingers.set(e.pointerId, e); view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return;
    const k = W / view.clientWidth, other = [...fingers.values()].find(p => p.pointerId !== e.pointerId);
    if (other) {   // 두 손가락으로 벌리면 커진다
      const gap = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      if (gap(old) > 10) zoomTo(z * gap(e) / gap(old));
    } else { x += (e.clientX - old.clientX) * k; y += (e.clientY - old.clientY) * k; paint(view); }
    fingers.set(e.pointerId, e);
  });
  for (const t of ['pointerup', 'pointercancel']) view.addEventListener(t, e => fingers.delete(e.pointerId));

  Photo.edit = () => { if (src && Photo.image) { paint(view); dialog.showModal ? dialog.showModal() : dialog.setAttribute('open', ''); } else choose(); };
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
