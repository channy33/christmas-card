/* 이름 ↔ 링크 꼬리표. 한 글자를 네 자리로 바꿔 # 뒤에 붙인다 (# 뒤는 서버로 전송되지 않는다). */
const MAX_NAME = 20;
const cleanName = t => t.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
const nameToTag = n => [...Array(n.length)].map((_, i) => n.charCodeAt(i).toString(16).padStart(4, '0')).join('');
const tagToName = t => /^([0-9a-f]{4})+$/i.test(t) ? cleanName(t.match(/.{4}/g).map(h => String.fromCharCode(parseInt(h, 16))).join('')) : '';
/* 꼬리표는 "받는사람-보내는사람". 받는 사람을 비우면 0 (받는 사람이 직접 적는 카드), 보내는 사람이 없으면 원래 카드. */
const makeTag = (to, from) => (nameToTag(to) || '0') + '-' + nameToTag(from);
const readTag = t => { const [to, from = ''] = t.split('-'); return { to: tagToName(to), from: tagToName(from) }; };
