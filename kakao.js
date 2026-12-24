// 카카오톡 공유. 공개용 JavaScript 키이고, 카카오 개발자 포털에 등록한 주소(channy33.github.io)에서만 동작한다
try { Kakao.init('2623c86007e535f630cffdf5978efb33'); } catch {}
const kakao = !!(window.Kakao && Kakao.isInitialized());   // 공유할 수 있는지
// 이름에는 '님'을 붙이고, 엄마·오빠·하나언니네 같은 호칭에는 붙이지 않는다
const called = to => /(엄마|아빠|어머니|아버지|할머니|할아버지|오빠|언니|누나|이모|고모|삼촌|동생|여보|친구들?|분들|가족|여러분|당신|네|님)$|(^|\s)(형|자기|딸|아들)$/.test(to) ? to : to + '님';
function sendKakao(to, from, url, photo) {   // photo: 내 사진을 넣은 카드면 미리보기도 그 사진으로
  const link = { mobileWebUrl: url, webUrl: url };
  Kakao.Share.sendDefault({
    objectType: 'feed',
    content: { title: (to ? called(to) + ', ' : '') + 'Merry Christmas!', description: senderIs(from) ? senderIs(from) + ' 소중한 편지를 보냈어요' : '소중한 편지가 도착했어요', ...(photo ? { imageUrl: photo, imageWidth: 1380, imageHeight: 1020 } : { imageUrl: 'https://channy33.github.io/christmas-card/og.png', imageWidth: 1200, imageHeight: 630 }), link },
    buttons: [{ title: '카드 열기', link }],
  });
}
