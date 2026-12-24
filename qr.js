/* 링크를 QR 그림으로. 이름이 담긴 링크가 바깥 서비스로 나가지 않도록 여기서 직접 만든다.
   바이트 모드, 오류 복구 L (긴 편지 링크도 담기게), 버전 1~40. qrMatrix(글) → 줄마다 0/1 배열 */
(() => {
  const EC = [7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30];   // 블록마다 붙는 복구 바이트
  const BLOCKS = [1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
  const total = v => {   // 데이터와 복구 바이트를 더한 수
    let n = (16 * v + 128) * v + 64;
    if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; }
    return n >> 3;
  };
  const exp = [], log = [];
  for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
  const mul = (a, b) => a && b ? exp[(log[a] + log[b]) % 255] : 0;
  function remainder(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) g = [...g, 0].map((c, k) => c ^ (k ? mul(g[k - 1], exp[i]) : 0));
    const r = [...data, ...Array(n).fill(0)];
    for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) for (let k = 0; k <= n; k++) r[i + k] ^= mul(g[k], f); }
    return r.slice(data.length);
  }
  function codewords(bytes) {
    let v = 1, room;
    for (; ; v++) {
      if (v > 40) throw new Error('too long');
      room = total(v) - EC[v - 1] * BLOCKS[v - 1];
      if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= room * 8) break;
    }
    const bits = [], put = (x, n) => { while (n--) bits.push(x >> n & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, room * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0xec; data.length < room; p ^= 0xec ^ 0x11) data.push(p);
    const count = BLOCKS[v - 1], short = Math.floor(room / count), longFrom = count - room % count, blocks = [];
    for (let i = 0, at = 0; i < count; i++) { const n = short + (i >= longFrom); blocks.push(data.slice(at, at + n)); at += n; }
    const checks = blocks.map(b => remainder(b, EC[v - 1])), out = [];
    for (let i = 0; i <= short; i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
    for (let i = 0; i < EC[v - 1]; i++) for (const b of checks) out.push(b[i]);
    return { v, out };
  }
  const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

  function qrMatrix(text) {
    const { v, out } = codewords([...new TextEncoder().encode(text)]), size = v * 4 + 17;
    const m = Array.from({ length: size }, () => Array(size).fill(0)), fixed = m.map(r => r.slice());
    const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) { m[y][x] = +on; fixed[y][x] = 1; } };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
    if (v > 1) {
      const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((size - 13) / (n * 2 - 2)) * 2, pos = [6];
      for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      pos.forEach((cx, i) => pos.forEach((cy, k) => {
        if ((!i && !k) || (!i && k === n - 1) || (i === n - 1 && !k)) return;
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
      }));
    }
    if (v > 6) {
      let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25;
      const b = v << 12 | r;
      for (let i = 0; i < 18; i++) { const x = size - 11 + i % 3, y = Math.floor(i / 3); set(x, y, b >> i & 1); set(y, x, b >> i & 1); }
    }
    function format(mask) {
      const d = 1 << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537;
      const b = (d << 10 | r) ^ 0x5412, on = i => b >> i & 1;
      for (let i = 0; i < 6; i++) set(8, i, on(i));
      set(8, 7, on(6)); set(8, 8, on(7)); set(7, 8, on(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, on(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, on(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, on(i));
      set(8, size - 8, 1);
    }
    format(0);
    let at = 0;
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right = 5;
      for (let k = 0; k < size; k++) for (let j = 0; j < 2; j++) {
        const x = right - j, y = (right + 1 & 2) === 0 ? size - 1 - k : k;
        if (!fixed[y][x] && at < out.length * 8) { m[y][x] = out[at >> 3] >> 7 - (at & 7) & 1; at++; }
      }
    }
    const flip = mask => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && !MASKS[mask](x, y)) m[y][x] ^= 1; };
    function penalty() {   // 카메라가 헷갈릴 무늬가 적을수록 낮다
      let p = 0, dark = 0;
      const col = m[0].map((_, x) => m.map(r => r[x]));
      for (const lines of [m, col]) for (const l of lines) {
        const s = l.join('');
        for (const run of s.match(/0+|1+/g)) if (run.length > 4) p += run.length - 2;
        for (const f of ['10111010000', '00001011101']) for (let i = -1; (i = s.indexOf(f, i + 1)) >= 0;) p += 40;
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { dark += m[y][x]; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; }
      return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    }
    let best = 0, low = Infinity;
    for (let k = 0; k < 8; k++) { flip(k); format(k); const p = penalty(); flip(k); if (p < low) { low = p; best = k; } }
    flip(best); format(best);
    return m;
  }
  window.qrMatrix = qrMatrix;
  window.drawQR = (canvas, text) => {
    const m = qrMatrix(text), n = m.length + 8, k = Math.max(3, Math.ceil(900 / n)), c = canvas.getContext('2d');   // 둘레 네 칸은 비워 둔다
    canvas.width = canvas.height = n * k; c.fillStyle = '#fff'; c.fillRect(0, 0, n * k, n * k); c.fillStyle = '#000';
    m.forEach((r, y) => r.forEach((on, x) => { if (on) c.fillRect((x + 4) * k, (y + 4) * k, k, k); }));
  };
})();
