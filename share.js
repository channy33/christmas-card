/* 친구에게 공유하기 창: 카카오톡, QR, 링크. 카드와 보내기 화면이 함께 쓴다. openShare(받는 사람, 보내는 사람, 링크 꼬리표) */
(() => {
  const $ = id => document.getElementById(id);
  const style = document.createElement('style');
  style.textContent = `
  .sheet { width: min(92vw, 380px); max-height: 92vh; overflow: auto; border: 0; border-radius: 6px; padding: 24px 22px 18px; background: var(--paper); color: var(--ink); font: inherit; text-align: center; }
  .sheet::backdrop { background: rgba(50, 8, 5, .62); }
  .sheet h2 { margin: 0; font-weight: 400; font-size: 30px; line-height: 1.1; color: #a92823; }
  .sheet p { margin: 6px 0 0; font-size: 21px; line-height: 1.25; overflow-wrap: anywhere; word-break: keep-all; }
  .ways { display: flex; gap: 8px; margin: 18px 0 0; }
  .ways button { flex: 1; height: 54px; padding: 2px 0 0; font: inherit; font-size: 24px; white-space: nowrap; color: var(--ink); background: #fffaf0; border: 1px solid #c9ae86; border-radius: 3px; cursor: pointer; }
  .ways #viaKakao { background: #fee500; border-color: #fee500; color: #191600; }
  .sheet button:focus-visible, .sheet input:focus-visible { outline: 3px solid #a92823; outline-offset: 2px; }
  #qr { display: block; width: min(100%, 290px); height: auto; margin: 16px auto 0; }
  #link { width: 100%; margin-top: 10px; padding: 11px 10px; font: 16px system-ui, sans-serif; color: var(--ink); background: #fffaf0; border: 1px solid #c9ae86; border-radius: 3px; }
  #linkBox { padding-top: 8px; }
  #closeSheet { margin-top: 14px; padding: 10px 24px 8px; font: inherit; font-size: 22px; line-height: 1; color: #6d543c; background: none; border: 0; cursor: pointer; }`;
  document.head.append(style);
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="sheet" id="sheet" aria-labelledby="sheetTitle">
  <h2 id="sheetTitle">친구에게 공유하기</h2>
  <p id="whose"></p>
  <div class="ways">
    <button type="button" id="viaKakao">카카오톡</button>
    <button type="button" id="viaQR">QR</button>
    <button type="button" id="viaLink" aria-live="polite">링크 복사</button>
  </div>
  <div id="qrBox" hidden><canvas id="qr" role="img" aria-label="카드로 가는 QR 코드"></canvas><p>휴대폰 카메라로 비추면 카드가 열려요.</p></div>
  <div id="linkBox" hidden><p role="status">복사가 막혀 있어요. 아래 링크를 길게 눌러 복사해 주세요.</p><input id="link" readonly aria-label="카드 링크"></div>
  <button type="button" id="closeSheet">닫기</button>
</dialog>`);
  const sheet = $('sheet');
  let shared;   // 창을 연 때의 카드
  window.openShare = (to, from, tag) => {
    shared = { to, from, photo: readTag(tag).photo, url: new URL('./#' + tag, location.href.split(/[?#]/)[0]).href };
    $('whose').textContent = 'TO. ' + (to || ANYONE);
    $('viaKakao').hidden = !(typeof kakao !== 'undefined' && kakao);
    $('qrBox').hidden = $('linkBox').hidden = true; resetLink();
    sheet.showModal ? sheet.showModal() : sheet.setAttribute('open', '');
  };
  const closeSheet = () => sheet.close ? sheet.close() : sheet.removeAttribute('open');
  $('viaKakao').addEventListener('click', () => { sendKakao(shared.to, shared.from, shared.url, shared.photo); closeSheet(); });
  $('viaQR').addEventListener('click', () => { drawQR($('qr'), shared.url); $('linkBox').hidden = true; $('qrBox').hidden = false; });
  $('viaLink').addEventListener('click', async () => {   // 누르면 바로 복사. 앱 안 브라우저마다 되는 방법이 달라 둘 다 해 본다
    const box = document.createElement('textarea');
    box.value = shared.url; box.readOnly = true; box.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    sheet.append(box); box.focus({ preventScroll: true }); box.setSelectionRange(0, box.value.length);
    let done = false;
    try { done = document.execCommand('copy'); } catch {}
    box.remove(); $('viaLink').focus({ preventScroll: true });
    try { await navigator.clipboard.writeText(shared.url); done = true; } catch {}
    $('qrBox').hidden = true; $('linkBox').hidden = done; $('link').value = shared.url;   // 주소 칸은 복사가 막혔을 때만
    if (done) { $('viaLink').textContent = '복사됨'; clearTimeout(copied); copied = setTimeout(resetLink, 2500); }
  });
  let copied;
  const resetLink = () => { $('viaLink').textContent = '링크 복사'; };
  $('closeSheet').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });   // 창 바깥을 누르면 닫힌다
})();
