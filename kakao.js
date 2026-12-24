// 카카오톡 공유. 공개용 JavaScript 키이고, 카카오 개발자 포털에 등록한 주소(channy33.github.io)에서만 동작한다
try { Kakao.init('2623c86007e535f630cffdf5978efb33'); } catch {}
const kakao = !!(window.Kakao && Kakao.isInitialized());   // 공유할 수 있는지
function sendKakao(to, from, url, photo) {   // photo: 내 사진을 넣은 카드면 미리보기도 그 사진으로
  const link = { mobileWebUrl: url, webUrl: url };
  Kakao.Share.sendDefault({
    objectType: 'feed',
    content: { title: (to ? to.replace(/님$/, '') + '님, ' : '') + 'Merry Christmas!', description: from, ...(photo ? { imageUrl: photo, imageWidth: 1380, imageHeight: 1020 } : { imageUrl: 'https://channy33.github.io/christmas-card/og.png', imageWidth: 1200, imageHeight: 630 }), link },
    buttons: [{ title: '카드 열기', link }],
  });
}
