/* ───── 기본 편지 글: 글을 따로 고치지 않은 모든 카드에 나온다 ───── */
const LETTER = `올 한 해 함께해 주셔서 고마웠어요.
우리를 위해 오신 예수님의 사랑이
오늘 마음 가득 머물기를 기도할게요.
따뜻한 성탄 보내시고,
새해에도 기쁜 얼굴로 만나요.`;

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

/* 꼬리표는 "받는사람-보내는사람-편지글". 받는 사람을 비우면 0 (받는 사람이 직접 적는 카드).
   보내는 사람이 없으면 원래 카드, 편지 글이 없으면 기본 글. */
const makeTag = (to, from, letter = '') => (nameToTag(to) || '0') + '-' + nameToTag(from) + (letter && letter !== LETTER ? '-' + letterToTag(letter) : '');
const readTag = t => { const [to, from = '', ...rest] = t.split('-'); return { to: tagToName(to), from: tagToName(from), letter: tagToLetter(rest.join('-')) }; };
