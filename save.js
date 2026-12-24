/* 저장하기 창: 펼친 카드를 그림 한 장으로 그리거나, 넣은 사진만 저장한다. openSave({ to, letter, from, scene, photo }) */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
  #saveSheet [hidden] { display: none; }
  #saveShot { display: block; width: auto; max-width: 100%; max-height: 50vh; margin: 14px auto 0; border-radius: 3px; -webkit-touch-callout: default; }
  #saveSheet .ways button[aria-pressed=true] { background: #a92823; border-color: #a92823; color: #fff; }
  #saveSheet .main { width: 100%; height: 54px; margin-top: 14px; padding: 2px 0 0; font: inherit; font-size: 26px; border: 0; border-radius: 3px; background: #f2c14e; color: #4a1512; cursor: pointer; }
  #saveSheet .main:disabled { opacity: .55; cursor: default; }
  #saveSheet p { font-size: 20px; color: #6d543c; }
  #saveSheet .plain { margin-top: 8px; padding: 10px 20px 8px; font: inherit; font-size: 22px; line-height: 1; color: #6d543c; background: none; border: 0; cursor: pointer; }
  </style>`);
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="sheet" id="saveSheet" aria-labelledby="saveTitle">
  <h2 id="saveTitle">저장하기</h2>
  <div class="ways" id="saveWhat"><button type="button" id="saveCard">카드 전체</button><button type="button" id="savePhoto">사진만</button></div>
  <img id="saveShot" alt="저장할 그림" hidden>
  <p id="saveHelp" role="status"></p>
  <button type="button" class="main" id="saveGo">저장하기</button>
  <button type="button" class="plain" id="saveOut">브라우저로 열기</button>
  <button type="button" class="plain" id="saveClose">닫기</button>
</dialog>`);
  const $ = id => document.getElementById(id), sheet = $('saveSheet'), FONT = '"Nanum Pen Script", "Gaegu", cursive';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const kakaoApp = /KAKAOTALK/i.test(navigator.userAgent);
  let card, ready = null, turn = 0;   // 저장할 카드, 준비된 파일, 늦게 끝난 앞의 그림을 버리기 위한 차례

  // 카카오 서버의 원본 주소는 다른 그림과 합치는 걸 막아서, 그걸 허락하는 카카오의 축소 이미지 주소로 받는다
  async function photoBlob() {
    const r = await fetch('https://img1.kakaocdn.net/thumb/R1380x0/?fname=' + encodeURIComponent(card.photo));
    if (!r.ok) throw new Error(r.status);
    return r.blob();
  }
  async function picture(blob) {
    const url = URL.createObjectURL(blob), img = new Image();
    try { img.src = url; await img.decode(); return img; } finally { URL.revokeObjectURL(url); }
  }
  const layer = (draw, ...more) => { const c = document.createElement('canvas'); c.dataset.scale = 1; draw(c, ...more); return c; };
  function wrapText(c, text, width) {   // 화면처럼 띄어쓴 곳에서 줄을 바꾸고, 너무 긴 낱말만 자른다
    const out = [];
    for (const row of text.split('\n')) {
      let line = '';
      for (const word of row.split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (c.measureText(next).width <= width) { line = next; continue; }
        if (line) out.push(line);
        line = '';
        for (const ch of word) { if (line && c.measureText(line + ch).width > width) { out.push(line); line = ''; } line += ch; }
      }
      out.push(line);
    }
    return out;
  }
  async function drawCard() {
    const W = 1000, H = 880, M = 60, k = W / 345;   // 휴대폰 화면의 카드(345px)를 그대로 키운다
    const words = 'TO. Merry Christmas' + card.to + card.letter + card.from;
    await Promise.all([document.fonts.load(`40px "Nanum Pen Script"`, words).catch(() => {}), card.photo && photoBlob().then(picture).then(p => { card.image = p; })]);
    const c = document.createElement('canvas').getContext('2d'), font = px => { c.font = `${px}px ${FONT}`; };
    const pad = 28 * k, inner = W - pad * 2, toLine = 31 * k * 1.1, line = 24 * k * 1.34, fromLine = 25 * k * 1.3;
    font(31 * k); const to = wrapText(c, 'TO. ' + card.to, inner);
    font(24 * k); const rows = wrapText(c, card.letter, inner);
    const paper = Math.max(H, 22 * k + to.length * toLine + 8 * k + rows.length * line + 8 * k + fromLine + 20 * k);
    c.canvas.width = W + M * 2; c.canvas.height = Math.round(H + paper + M * 2);
    c.fillStyle = '#a0302a'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.fillStyle = c.createPattern(Art.tile(), 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.translate(M, M);
    const sheetOf = (y, h, blur, drop) => { c.save(); c.shadowColor = 'rgba(50, 5, 0, .4)'; c.shadowBlur = blur; c.shadowOffsetY = drop; c.fillStyle = '#fbf3e2'; c.fillRect(0, y, W, h); c.restore(); };
    const write = (text, x, top, height, align = 'left') => {   // 줄 높이 한가운데에
      const m = c.measureText('가'), up = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent, down = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent;
      c.textAlign = align; c.fillText(text, x, top + (height - up - down) / 2 + up);
    };
    sheetOf(H, paper, 60, 26); sheetOf(0, H, 30, 14);
    if (card.photo) {
      const x = W * .04, y = H * .045, w = W * .92, h = H * .773, p = card.image, z = Math.max(w / p.naturalWidth, h / p.naturalHeight);
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      c.drawImage(p, x + (w - p.naturalWidth * z) / 2, y + (h - p.naturalHeight * z) / 2, p.naturalWidth * z, p.naturalHeight * z); c.restore();
      c.drawImage(layer(Art.frame), 0, 0, W, H);
      font(W * .1); c.fillStyle = '#a92823'; write('Merry Christmas', W / 2, H * .865, W * .1, 'center');
    } else {
      c.drawImage(layer(Art.scene, card.scene), 0, 0, W, H);
      font(W * .125); c.fillStyle = '#fff3d6'; write('Merry Christmas', W / 2, H * .12, W * .125, 'center');
    }
    let y = H + 22 * k;
    font(31 * k); c.fillStyle = '#a92823'; for (const t of to) { write(t, pad, y, toLine); y += toLine; }
    y += 8 * k; font(24 * k); c.fillStyle = '#3b2a20'; for (const t of rows) { write(t, pad, y, line); y += line; }
    font(25 * k); write(card.from, W - pad, H + paper - 20 * k - fromLine, fromLine, 'right');
    return new Promise((yes, no) => c.canvas.toBlob(b => b ? yes(b) : no(new Error('blob')), 'image/jpeg', .92));
  }
  const dataURL = blob => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = no; r.readAsDataURL(blob); });

  async function show(what) {
    const mine = ++turn, whole = what === 'card';
    ready = null; $('saveGo').disabled = true; $('saveGo').textContent = '그림 만드는 중…'; $('saveGo').hidden = false; $('saveHelp').textContent = '';
    $('saveCard').setAttribute('aria-pressed', whole); $('savePhoto').setAttribute('aria-pressed', !whole);
    const hold = '저장이 안 되면 그림을 길게 눌러 저장해 주세요.';
    try {
      const blob = await (whole ? drawCard() : photoBlob()), url = await dataURL(blob);
      if (mine !== turn) return;
      const name = `크리스마스 ${whole ? '카드' : '사진'} ${card.to}`.replace(/[\\/:*?"<>|]/g, '') + '.jpg';
      ready = new File([blob], name, { type: 'image/jpeg' });
      $('saveShot').src = url; $('saveShot').hidden = false; $('saveHelp').textContent = hold;
      $('saveGo').disabled = false; $('saveGo').textContent = '저장하기';
    } catch {
      if (mine !== turn) return;
      $('saveGo').hidden = true;
      $('saveShot').hidden = whole; if (!whole) $('saveShot').src = card.photo;
      $('saveHelp').textContent = whole ? '카드 그림을 만들지 못했어요. 화면을 캡처해 주세요.' : '사진을 길게 눌러 저장해 주세요.';
    }
  }
  const close = () => { turn++; sheet.close ? sheet.close() : sheet.removeAttribute('open'); };
  $('saveCard').addEventListener('click', () => show('card'));
  $('savePhoto').addEventListener('click', () => show('photo'));
  $('saveClose').addEventListener('click', close);
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  $('saveOut').hidden = !kakaoApp;   // 카톡 안에서는 저장이 막힐 수 있어 바깥 브라우저로 나갈 길을 둔다
  $('saveOut').addEventListener('click', () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); });
  $('saveGo').addEventListener('click', async () => {
    if (!ready) return;
    if (ios && navigator.canShare?.({ files: [ready] })) {   // 아이폰은 이 창의 '이미지 저장'이라야 사진첩에 들어간다
      try { await navigator.share({ files: [ready] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'), url = URL.createObjectURL(ready);
    a.href = url; a.download = ready.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    $('saveHelp').textContent = '저장했어요. 보이지 않으면 그림을 길게 눌러 저장해 주세요.';
  });
  window.openSave = c => {
    card = c; $('saveWhat').hidden = !card.photo; $('saveShot').hidden = true; $('saveShot').removeAttribute('src');
    sheet.showModal ? sheet.showModal() : sheet.setAttribute('open', '');
    show('card');
  };
})();
