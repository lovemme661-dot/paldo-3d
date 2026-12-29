// 이름 부르기, 편지, 진열장 그리기, 결과지
const MSG0 = '크면서 좋아하는 게 달라져도 괜찮아. 지금 좋아하는 걸 마음껏 아껴 주면 돼. 선생님은 너랑 늘 함께라서 참 행복해.', NICK = {}, IT = Object.fromEntries(ITEMS.map(i => [i[0], i])), nm = o => o.t || IT[o.id]?.[1] || '';
const josa = (w, a, b) => w + (batchim(w) ? a : b), batchim = w => { const c = (w || ' ').charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0; };
const bare = n => NICK[n] ? (/.이$/.test(NICK[n]) && batchim(NICK[n].slice(0, -1)) ? NICK[n].slice(0, -1) : NICK[n]) : /^[가-힣]{3}$/.test(n) ? n.slice(1) : n, given = n => { const g = bare(n || ''); return batchim(g) ? g + '이' : g; }, call = n => given(n) + '의', hey = n => { const g = bare(n || ''); return g + (batchim(g) ? '아' : '야'); };
const WARM = { 사람: '떠올리기만 해도 마음이 따뜻해지지? 그 마음 오래 간직해.', 동물: '작은 생명을 아끼는 다정한 마음, 오래 간직해.', 음식: '맛있는 걸 먹으며 활짝 웃던 네 얼굴, 오래 기억할게.', 놀이: '좋아하는 일에 푹 빠져서 반짝이던 네 눈, 오래 기억할게.', 자연: '둘레의 예쁜 것을 알아보는 그 눈, 오래 간직해.', 물건: '늘 곁에 있는 것을 아끼는 그 마음, 오래 간직해.' };
const dear = o => o.id === 'note' || ['사람', '동물'].includes(IT[o.id]?.[2]), moons = s => (s.stars || []).filter(o => !dear(o)); // 사람·동물·쪽지는 서랍에 넣는다고 하지 않는다
function letter(s, S) {
  const b = s.items[s.best] || s.items[0]; if (!b) return ''; let t = `${hey(s.name)}, 지금 너한테 가장 소중한 행복은 ${josa(nm(b), '이구나', '구나')}. ${b.id === 'note' ? '네가 직접 써 준 그 행복, 오래 간직해.' : WARM[IT[b.id]?.[2]]}`; const Q = moons(s).map(nm);
  if (Q.length) t += `\n지난번에 고른 ${josa(Q.join(', '), '은', '는')} 추억 서랍에 소중히 넣어 두었어.`; return t + (S.msg ? '\n' + S.msg : '');
}
const SRC = s => self.PACK ? PACK(s) : Promise.resolve(s); // 그림을 묶음 파일에서 꺼낼 때만 PACK을 쓴다
const Im = {}, load = src => Im[src] ||= new Promise(r => { const i = new Image(); i.onload = () => { i.decode ? i.decode().then(() => r(i), () => r(i)) : r(i); Im[src].ok = i; }; i.onerror = () => { delete Im[src]; r(null); }; SRC(src).then(u => i.src = u, i.onerror); }), got = src => (load(src), Im[src].ok);
const CAB = 1.0882, SLOT = [[0.5, 0.7668, 0.3367], [0.2133, 0.5248, 0.249], [0.7867, 0.5248, 0.249], [0.2141, 0.7936, 0.2483], [0.7859, 0.7936, 0.2483]], CELL = [[0.3577, 0.2662, 0.6416, 0.8029], [0.0785, 0.2662, 0.3469, 0.5315], [0.6535, 0.2662, 0.9204, 0.5315], [0.0796, 0.539, 0.3473, 0.8029], [0.6531, 0.539, 0.9194, 0.8029]], GLASS = [0.079, 0.2622, 0.9189, 0.8005], PLATE = [0.5, 0.149], DRAWER = [0.5, 0.8736];
const kf = (t, m) => `img/k${t}${m}.webp`, FILL = [1, 2, 3, 4, 0]; // 칸 번호: 0 가운데, 1·2 위, 3·4 아래
const slots = (n, best) => { if (best == null) return FILL.slice(0, n); let j = 0; return Array.from({ length: n }, (_, i) => i === best ? 0 : FILL[j++]); };
/** 유리문 한 짝. h -1 왼쪽, 1 오른쪽. v 0 활짝 열림 ~ 1 닫힘. 세로 띠로 잘라 앞으로 도는 원근을 만든다 */
function leaf(c, x, y, w, H, h, v) {
  const D = got('img/door.webp'); if (!D) return; const hx = (GLASS[2] - .5) * w * 1.02, a = (1 - v) * 1.78, C = Math.cos(a), N = Math.sin(a), Z = H * 2.4, X = x - w / 2, Y = y - H / 2, [, b, , e] = GLASS;
  const shine = k => { const g = c.createLinearGradient(x + h * hx * .15, Y + b * H, x + h * hx * .85, Y + e * H); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(.28, `rgba(255,255,255,${k * .5})`); g.addColorStop(.281, 'rgba(255,255,255,0)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(.421, `rgba(255,255,255,${k * .55})`); g.addColorStop(.52, 'rgba(255,255,255,0)'); return g; };
  if (v > .999) { c.save(); c.beginPath(); c.rect(h < 0 ? x - hx - 4 : x, Y, hx + 4, H); c.clip(); c.drawImage(D, X, Y, w, H); c.fillStyle = shine(.2); c.fillRect(X, Y + b * H, w, (e - b) * H); c.restore(); return; }
  const px = d => (h * hx - h * d * C) * Z / (Z - d * N), k = d => Z / (Z - d * N), m = c.getTransform().a || 1, sw = D.width / w, n = Math.max(2, Math.min(64, Math.ceil(Math.abs(px(hx) - px(0)) * m / 5))), snap = q => Math.round((x + q) * m) / m;
  for (let i = 0; i < n; i++) { const d0 = hx * i / n, d1 = hx * (i + 1) / n, p0 = snap(px(d0)), p1 = snap(px(d1)), l = Math.min(p0, p1), W0 = Math.abs(p1 - p0); if (W0 < .01) continue; const K0 = k((d0 + d1) / 2); c.drawImage(D, h < 0 ? (w / 2 - hx + d0) * sw : (w / 2 + hx - d1) * sw, 0, (d1 - d0) * sw, D.height, l, y - H / 2 * K0, W0, H * K0); }
  const T = d => [x + px(d), y + (b - .5) * H * k(d), y + (e - .5) * H * k(d)], [ax, at, ab] = T(hx * .06), [bx, bt, bb] = T(hx * .94); c.fillStyle = `rgba(255,250,235,${.05 + .20 * N * N})`; c.beginPath(); c.moveTo(ax, at); c.lineTo(bx, bt); c.lineTo(bx, bb); c.lineTo(ax, ab); c.fill();
}
/** 진열장 하나를 그린다. x, y는 한가운데, H는 높이. o: {t 색, items:[{id, i 칸, u, v, z, l 불}], door 0 열림~1 닫힘(없으면 문 없이), name, lock} */
function cabinet(c, x, y, H, o) {
  const w = H * CAB, X = x - w / 2, Y = y - H / 2, dk = got(kf(o.t, 'd')), lt = got(kf(o.t, 'l')), ga = c.globalAlpha, I = o.items || [], n = I.reduce((a, i) => a + (i.l ?? 1), 0) / 5;
  if (dk) c.drawImage(dk, X, Y, w, H); if (lt && n > 0) { c.globalAlpha = ga * Math.min(1, n) * .8; c.drawImage(lt, X, Y, w, H); for (const q of I) { const [a, b, d, e] = CELL[q.i]; c.globalAlpha = ga * Math.min(1, q.l ?? 1); c.drawImage(lt, a * lt.width, b * lt.height, (d - a) * lt.width, (e - b) * lt.height, X + a * w, Y + b * H, (d - a) * w, (e - b) * H); } c.globalAlpha = ga; }
  for (const q of I) { const im = got(itemPic(q.id)), S = (q.z ?? SLOT[q.i][2]) * H, px = X + (q.u ?? SLOT[q.i][0]) * w, py = Y + (q.v ?? SLOT[q.i][1]) * H; if (!im || S < 1) continue; c.fillStyle = 'rgba(30,14,4,.34)'; c.beginPath(); c.ellipse(px, py - S * .012, S * .36, S * .05, 0, 0, 7); c.fill(); c.drawImage(im, px - S / 2, py - S * .968, S, S); }
  if (o.door != null) for (const h of [-1, 1]) leaf(c, x, y, w, H, h, h < 0 ? o.door : o.dr ?? o.door);
  if (o.name) { let f = H * .062; const t = o.name; c.textAlign = 'center'; do c.font = `400 ${f}px Jua,"IBM Plex Sans KR",sans-serif`; while (c.measureText(t).width > w * .33 && (f -= .5) > 4); c.fillStyle = '#ffeec4'; c.fillText(t, X + PLATE[0] * w, Y + PLATE[1] * H + f * .35); }
  if (o.lock > .01) { const L = got('img/lock.webp'), S = H * .15 * o.lock; if (L) c.drawImage(L, x - S / 2, Y + GLASS[3] * H - S / 2, S, S); }
}
const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; }, clockOf = t => { const d = new Date(t), h = d.getHours(); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시 ${d.getMinutes()}분 ${d.getSeconds()}초`; }, since = t => { let n = Math.max(0, Math.floor((Date.now() - t) / 1000)); const o = []; for (const [k, u] of [[86400, '일'], [3600, '시간'], [60, '분'], [1, '초']]) { const v = Math.floor(n / k); n -= v * k; if (v || o.length || u === '초') o.push(v + u); } return o.join(' '); };
const need = s => [kf((s.no - 1) % 8, 'd'), kf((s.no - 1) % 8, 'l'), 'img/door.webp', 'img/lock.webp', ...[...s.items, ...s.old, ...(s.stars || [])].map(o => itemPic(o.id))];
const Card = (() => {
  const W = 1654, H = 2339, F = { g: s => `400 ${s}px "Gasoek One","IBM Plex Sans KR",sans-serif`, b: s => `500 ${s}px "IBM Plex Sans KR",sans-serif`, B: s => `700 ${s}px "IBM Plex Sans KR",sans-serif` }, mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;
  const wrap = (c, text, w) => { const out = []; for (const p of text.split('\n')) { let l = ''; for (const d of p.split(' ')) { const t = l ? l + ' ' + d : d; if (c.measureText(t).width > w && l) { out.push(l); l = d; } else l = t; } out.push(l); } return out; };
  const fitf = (c, t, f, s, w) => { do c.font = f(s); while (c.measureText(t).width > w && (s -= 2) > 14); return s; };
  let busy = Promise.resolve();
  async function render(cv, s, S) {
    const t = (s.no - 1) % 8, T = TINTS[t], all = s.name + '의 행복 진열장' + s.items.map(nm).join('') + moons(s).map(nm).join('') + (s.msg || letter(s, S)) + S.cls + '추억 서랍 오전오후시분초 잠금 다시 연 날 그날의 행복 년월일 0123456789.'; await Promise.all([F.g(90), F.b(40), F.B(40)].map(f => document.fonts.load(f, all))).catch(() => {}); await Promise.all(need(s).map(load));
    const c = cv.getContext('2d'), ink = '#33200f', deep = mixc(T, [28, 26, 62], .62), pale = mixc(T, [255, 250, 238], .66); cv.width = W; cv.height = H; c.imageSmoothingQuality = 'high'; c.fillStyle = pale; c.fillRect(0, 0, W, H);
    // 옛날 벽지 줄무늬
    c.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 14; i++) c.fillRect(i * 122 + 10, 0, 58, H); const px = W / 2, py = 1130, R = 1230;
    // 제목
    c.textAlign = 'left'; c.fillStyle = deep; let z = fitf(c, call(s.name), F.g, 150, 900); c.fillText(call(s.name), 96, 222); z = fitf(c, '행복 진열장', F.g, 250, W - 192); c.fillStyle = ink; c.fillText('행복 진열장', 88, 450); c.textAlign = 'right'; c.fillStyle = deep; c.font = F.B(42); c.fillText(S.cls, W - 96, 112); c.fillText(s.at || '', W - 96, 168); if (s.ts) c.fillText(clockOf(s.ts) + ' 잠금', W - 96, 224);
    // 진열장
    const n = s.items.length, bi = Math.min(s.best || 0, Math.max(0, n - 1)), L = slots(n, bi), w = R * CAB; c.fillStyle = 'rgba(60,34,14,.20)'; c.beginPath(); c.ellipse(px, py + R * .487, w * .47, 30, 0, 0, 7); c.fill(); cabinet(c, px, py, R, { t, name: given(s.name), items: s.items.map((o, i) => ({ id: o.id, i: L[i] })) });
    // 이름표
    c.textAlign = 'center'; const tag = (x, y, text, big, mw) => { const f = fitf(c, text, F.B, big ? 74 : 56, mw || (big ? 420 : 340)), tw = c.measureText(text).width + (big ? 64 : 44), h = big ? 108 : 82; c.fillStyle = big ? '#ffd166' : '#fffdf6'; c.beginPath(); c.roundRect(x - tw / 2, y - h / 2, tw, h, h / 2); c.fill(); c.strokeStyle = '#3b230c'; c.lineWidth = big ? 6 : 4; c.stroke(); c.fillStyle = '#2a1a0c'; c.fillText(text, x, y + f * .35); };
    s.items.forEach((o, i) => { const q = SLOT[L[i]]; tag(px + (q[0] - .5) * w, py + (q[1] - .5) * R + (L[i] ? 6 : 12), nm(o), !L[i]); });
    const M = moons(s).slice(0, 4); if (M.length) tag(px, py + (DRAWER[1] - .5) * R, '추억 서랍 · ' + M.map(nm).join(', '), false, 900);
    // 편지
    const top = 1778, ph = 414; c.fillStyle = '#fffdf6'; c.beginPath(); c.roundRect(70, top, W - 140, ph, 54); c.fill(); const txt = s.msg || letter(s, S); let f = 62, l; do { c.font = F.b(f); l = wrap(c, txt, W - 250); f--; } while (l.length * f * 1.4 > ph - 40 && f > 24); f++; c.textAlign = 'left'; c.fillStyle = ink; let y = top + (ph - l.length * f * 1.4) / 2 + f * 1.04; for (const q of l) { c.fillText(q, 126, y); y += f * 1.4; }
    c.fillStyle = deep; c.font = F.B(38); const ln = (a, b) => { c.strokeStyle = deep; c.lineWidth = 3; c.beginPath(); c.moveTo(a, 2272); c.lineTo(b, 2272); c.stroke(); }; const Y = 2262; c.fillText('다시 연 날', 96, Y); ln(290, 420); c.fillText('년', 428, Y); ln(474, 560); c.fillText('월', 568, Y); ln(614, 700); c.fillText('일', 708, Y); c.fillText('그날의 행복', 800, Y); ln(1020, W - 96);
  }
  const draw = (cv, s, S) => busy = busy.then(() => render(cv, s, S)).catch(e => console.error(e));
  let lib; const jspdf = () => self.jspdf ? Promise.resolve() : lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(Error('pdf')); }; document.head.append(s); });
  async function pdf(list, S, on) { await jspdf(); const d = new self.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: false }), cv = document.createElement('canvas'); for (let i = 0; i < list.length; i++) { on?.(i + 1, list.length); await draw(cv, list[i], S); if (i) d.addPage(); d.addImage(cv.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 210, 297); await new Promise(r => setTimeout(r, 10)); } return d.output('blob'); }
  return { draw, pdf };
})();
