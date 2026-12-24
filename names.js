/* ───── 미리 써 둔 편지 글 ─────
   링크에는 순서 번호만 담기므로 글을 고치면 이미 보낸 카드도 함께 바뀐다.
   순서는 바꾸지 말고, 새 글은 맨 뒤에 붙인 뒤 아래 GROUPS 에서 보일 자리를 정한다. */
const PRESETS = [
  ['기본', `올 한 해 함께해 주셔서 고마웠어요.
우리를 위해 오신 예수님의 사랑이
오늘 마음 가득 머물기를 기도할게요.
따뜻한 성탄 보내시고,
새해에도 기쁜 얼굴로 만나요.`],
  ['친구에게', `올해도 네가 있어서 참 든든했어.
함께 웃고 기도해 준 시간 고마워.
예수님 사랑 안에서
따뜻한 성탄 보내고,
새해에도 자주 보자!`],
  ['부모님께', `늘 기도와 사랑으로
품어 주셔서 감사해요.
기쁜 성탄에 예수님의 평안이 함께하고,
새해에도 건강하시기를 기도할게요.
사랑해요.`],
  ['교회 어른께', `올 한 해 기도와 사랑으로
이끌어 주셔서 감사합니다.
기쁨으로 오신 예수님의 은혜가
가정에 가득하시기를 기도합니다.
복된 성탄과 새해 맞으세요.`],
  ['교회가 처음인 분께', `크리스마스는 예수님이
우리를 사랑해서 오신 날이에요.
그 사랑이 오늘
따뜻하게 닿기를 바라요.
언젠가 함께 예배드리면 좋겠어요.`],
  ['성경 말씀', `오늘 다윗의 동네에
너희를 위하여 구주가 나셨으니
곧 그리스도 주시니라
(누가복음 2:11)

이 기쁜 소식이 마음에 머물기를 바라요.`],
  ['짧게', `예수님의 사랑으로
따뜻하고 기쁜 성탄 보내세요.`],
  ['기본', `올 한 해 함께해 주셔서 고마웠어요.
덕분에 따뜻한 순간이 참 많았어요.
사랑하는 사람들과
포근한 크리스마스 보내시고,
새해에도 기쁜 얼굴로 만나요.`],
  ['친구에게', `올해도 네가 있어서 참 든든했어.
같이 웃고 떠든 시간 고마워.
맛있는 거 많이 먹고
따뜻한 크리스마스 보내.
새해에도 자주 보자!`],
  ['부모님께', `늘 곁에서 아껴 주셔서 감사해요.
표현은 서툴러도 마음은 늘 가득해요.
따뜻한 크리스마스 보내시고,
새해에도 건강하세요.
사랑해요.`],
  ['연인에게', `올해 가장 좋았던 건
너와 함께한 모든 날이었어.
추운 겨울도 네 덕분에 따뜻해.
내년에도 잘 부탁해.
사랑해!`],
  ['고마운 분께', `올 한 해 세심하게
챙겨 주셔서 감사했습니다.
덕분에 많이 배우고 힘을 얻었습니다.
따뜻한 연말 보내시고,
새해 복 많이 받으세요.`],
  ['짧게', `따뜻하고 행복한
크리스마스 보내세요!`],
];
const GROUPS = [['누구에게나', [7, 8, 9, 10, 11, 12]], ['교회에서', [0, 1, 2, 3, 4, 5, 6]]];
const DEFAULT_PRESET = 7, DEFAULT_SCENE = 3;   // 꼬리표 없는 기본 주소의 글과 그림 (트리와 선물)
const ANYONE = '소중한 당신';   // 받는 사람을 적지 않은 카드의 이름
const LETTER = PRESETS[DEFAULT_PRESET][1];
const presetOf = t => PRESETS.findIndex(p => p[1] === t);

/* 이름 ↔ 링크 꼬리표. 한 글자를 네 자리로 바꿔 # 뒤에 붙인다 (# 뒤는 서버로 전송되지 않는다). */
const MAX_NAME = 20;
const cleanName = t => t.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
const nameToTag = n => [...Array(n.length)].map((_, i) => n.charCodeAt(i).toString(16).padStart(4, '0')).join('');
const tagToName = t => /^([0-9a-f]{4})+$/i.test(t) ? cleanName(t.match(/.{4}/g).map(h => String.fromCharCode(parseInt(h, 16))).join('')) : '';

/* 편지 글 ↔ 꼬리표. 링크가 짧도록 영문·기호는 1바이트, 한글은 2바이트, 나머지(이모지 등)는 3바이트로 담는다.
   끝의 0은 "여기까지 온전함" 표시. 카톡 등이 링크를 잘라 먹으면 표시가 없어 기본 글로 돌아간다. */
const MAX_LETTER = 200;
const cleanLetter = t => t.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_LETTER);
function letterToTag(t) {
  let b = '';
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i), h = c - 0xAC00;
    b += c < 128 ? String.fromCharCode(c) : h >= 0 && h < 11172 ? String.fromCharCode(128 | h >> 8, h & 255) : String.fromCharCode(255, c >> 8, c & 255);
  }
  return btoa(b).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_') + '0';
}
function tagToLetter(t) {
  if (!/^[\w-]+0$/.test(t)) return '';
  try {
    const b = atob(t.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/'));
    let s = '';
    for (let i = 0; i < b.length; i++) {
      const c = b.charCodeAt(i);
      if (c < 128) s += b[i];
      else if (c < 255) s += String.fromCharCode(0xAC00 + ((c & 127) << 8 | b.charCodeAt(++i)));
      else s += String.fromCharCode(b.charCodeAt(++i) << 8 | b.charCodeAt(++i));
    }
    return cleanLetter(s);
  } catch { return ''; }
}

/* 내 사진을 넣은 카드는 꼬리표 앞에 "p경로~" 가 붙는다. 카카오 서버 주소에서 늘 같은 앞뒤는 빼고 담고,
   읽을 때도 그 서버의 사진만 받아들인다 */
const PHOTO_HOST = 'https://k.kakaocdn.net/dn/', PHOTO_FILE = '/kakaolink40_original.jpg';
function photoToPath(url) {
  const m = /^https?:\/\/k\.kakaocdn\.net\/dn\/([\w.\/-]+)$/.exec(url);
  return m ? m[1].endsWith(PHOTO_FILE) ? m[1].slice(0, -PHOTO_FILE.length) : m[1] : '';
}
const pathToPhoto = p => p.includes('..') ? '' : PHOTO_HOST + (/\.\w+$/.test(p) ? p : p + PHOTO_FILE);

/* 꼬리표는 "v그림글귀-받는사람-보내는사람-직접쓴글". 그림과 미리 써 둔 글귀는 순서 번호 한 자리씩 (10부터는 a, b, c…).
   받는 사람을 비우면 0 (ANYONE 으로 보인다), 보내는 사람이 없으면 원래 카드.
   맨 앞의 v.. 가 없는 예전 링크도 계속 읽는다 (첫 그림, 첫 글). */
// 보낸 사람을 부르는 말: '찬영 드림' → '찬영님이', '찬영이가' → '찬영이가'
function senderIs(from) {
  const who = from.replace(/\s*(드림|올림|보냄|씀)$/, '').replace(/님$/, '');
  return who && (/이가$/.test(who) ? who : who + '님이');
}
function makeTag(to, from, letter = LETTER, scene = DEFAULT_SCENE, photo = '') {
  const p = presetOf(letter);
  return (photo && `p${photo}~`) + `v${scene}${(p < 0 ? DEFAULT_PRESET : p).toString(36)}-${nameToTag(to) || '0'}-${nameToTag(from)}` + (p < 0 ? '-' + letterToTag(letter) : '');
}
function readTag(t) {
  const shot = /^p([\w.\/-]+)~(.*)$/.exec(t);
  if (shot) return { ...readTag(shot[2]), photo: pathToPhoto(shot[1]) };
  if (!t) return { to: '', from: '', scene: DEFAULT_SCENE, letter: LETTER };
  const v = /^v(\d)([\da-z])-/.exec(t) || ['', 0, 0];
  const [to, from = '', ...rest] = t.slice(v[0].length).split('-');
  return { to: tagToName(to), from: tagToName(from), scene: +v[1], letter: tagToLetter(rest.join('-')) || (PRESETS[parseInt(v[2], 36)] || PRESETS[0])[1] };
}
