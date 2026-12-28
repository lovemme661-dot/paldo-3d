// 이름 부르기, 편지, 행성 그리기, 결과지
const MSG0 = '크면서 좋아하는 게 달라져도 괜찮아. 지금 좋아하는 걸 마음껏 아껴 주면 돼. 선생님은 너랑 늘 함께라서 참 행복해.', NICK = {}, IT = Object.fromEntries(ITEMS.map(i => [i[0], i])), nm = o => o.t || IT[o.id]?.[1] || '';
const josa = (w, a, b) => w + (batchim(w) ? a : b), batchim = w => { const c = (w || ' ').charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0; };
const bare = n => NICK[n] ? (/.이$/.test(NICK[n]) && batchim(NICK[n].slice(0, -1)) ? NICK[n].slice(0, -1) : NICK[n]) : /^[가-힣]{3}$/.test(n) ? n.slice(1) : n, given = n => { const g = bare(n || ''); return batchim(g) ? g + '이' : g; }, call = n => given(n) + '의', hey = n => { const g = bare(n || ''); return g + (batchim(g) ? '아' : '야'); };
const WARM = { 사람: '떠올리기만 해도 마음이 따뜻해지지? 그 마음 오래 간직해.', 동물: '작은 생명을 아끼는 다정한 마음, 오래 간직해.', 음식: '맛있는 걸 먹으며 활짝 웃던 네 얼굴, 오래 기억할게.', 놀이: '좋아하는 일에 푹 빠져서 반짝이던 네 눈, 오래 기억할게.', 자연: '둘레의 예쁜 것을 알아보는 그 눈, 오래 간직해.', 물건: '늘 곁에 있는 것을 아끼는 그 마음, 오래 간직해.' };
const dear = o => o.id === 'note' || ['사람', '동물'].includes(IT[o.id]?.[2]), moons = s => (s.stars || []).filter(o => !dear(o)); // 사람·동물·쪽지는 ‘달’이 되었다고 하지 않는다
function letter(s, S) {
  const b = s.items[s.best] || s.items[0]; if (!b) return ''; let t = `${hey(s.name)}, 지금 너한테 가장 소중한 행복은 ${josa(nm(b), '이구나', '구나')}. ${b.id === 'note' ? '네가 직접 써 준 그 행복, 오래 간직해.' : WARM[IT[b.id]?.[2]]}`; const Q = moons(s).map(nm);
  if (Q.length) t += `\n지난번에 고른 ${josa(Q.join(', '), '은', '는')} 작은 달이 되어 네 곁을 돌고 있어.`; return t + (S.msg ? '\n' + S.msg : '');
}
const SRC = s => self.PACK ? PACK(s) : Promise.resolve(s); // 그림을 묶음 파일에서 꺼낼 때만 PACK을 쓴다
const Im = {}, load = src => Im[src] ||= new Promise(r => { const i = new Image(); i.onload = () => { i.decode ? i.decode().then(() => r(i), () => r(i)) : r(i); Im[src].ok = i; }; i.onerror = () => { delete Im[src]; r(null); }; SRC(src).then(u => i.src = u, i.onerror); }), got = src => (load(src), Im[src].ok);
const pf = (t, f) => `img/p${t}_${f}.webp`, FIT = 5.2 / 1.7, SPREAD = [[], [0], [-26, 26], [-48, 0, 48], [-68, -23, 23, 68], [-80, -41, 0, 41, 80]], TOP5 = [[], [0], [0, 52], [0, -52, 52], [0, -48, 48, 84], [0, -43, 43, -82, 82]];
// 심은 자리: 소중한 것은 꼭대기에 크게
const slots = (n, best) => { if (best == null) return SPREAD[n].map(a => [a, 1]); const L = TOP5[n], o = []; let k = 1; for (let i = 0; i < n; i++) o.push(i === best ? [0, 1.36] : [L[k++], 1]); return o; };
/** 행성 하나를 그린다. o: {t 색, f 돌린 칸, phi 돌린 각, k 색이 찬 정도, items:[{id,a 각도,s 크기,up 뜬 높이,o}], ring 0..1, iz 사물 크기} */
function planet(c, x, y, R, o) {
  const w = R * FIT, f = o.f || 0, P = got(pf(o.t, f)), G = (o.k ?? 1) < 1 && got('img/p8_0.webp'), phi = o.phi || 0, front = [], back = [];
  for (const i of o.items || []) { const a = i.a * Math.PI / 180, s = Math.sin(a), z = s * Math.sin(phi); (z < -.02 ? back : front).push({ i, z, X: s * Math.cos(phi), Y: Math.cos(a) }); }
  const put = q => { const im = got(itemPic(q.i.id)); if (!im || q.i.s < .01) return; const S = R * (o.iz || .74) * q.i.s * (1 + q.z * .16), r = R * (.9 + (q.i.up || 0)), px = x + q.X * r, py = y - q.Y * r + q.z * R * .12; c.save(); c.translate(px, py); c.rotate(Math.atan2(q.X, q.Y) * .62); if (o.shade) { c.fillStyle = 'rgba(20,20,50,.22)'; c.beginPath(); c.ellipse(0, -S * .03, S * .34, S * .07, 0, 0, 7); c.fill(); } c.drawImage(im, -S / 2, -S * .955, S, S); c.restore(); };
  back.sort((a, b) => a.z - b.z).forEach(put); if (G) c.drawImage(G, x - w / 2, y - w / 2, w, w); if (P) { const g = c.globalAlpha; c.globalAlpha = g * (o.k ?? 1); c.drawImage(P, x - w / 2, y - w / 2, w, w); c.globalAlpha = g; }
  const I = o.ring > 0 && got('img/ring.webp'); if (I) { const g = c.globalAlpha, k = 1 + (1 - o.ring) * 1.6; c.globalAlpha = g * Math.min(1, o.ring * 1.4); c.drawImage(I, x - w * k / 2, y - w * k / 2, w * k, w * k); c.globalAlpha = g; }
  front.sort((a, b) => a.z - b.z || Math.abs(b.X) - Math.abs(a.X)).forEach(put);
}
const need = s => [pf((s.no - 1) % 8, 0), 'img/p8_0.webp', 'img/ring.webp', 'img/moon.webp', ...[...s.items, ...s.old, ...(s.stars || [])].map(o => itemPic(o.id))];
const Card = (() => {
  const W = 1654, H = 2339, F = { g: s => `400 ${s}px "Gasoek One","IBM Plex Sans KR",sans-serif`, b: s => `500 ${s}px "IBM Plex Sans KR",sans-serif`, B: s => `700 ${s}px "IBM Plex Sans KR",sans-serif` }, mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;
  const wrap = (c, text, w) => { const out = []; for (const p of text.split('\n')) { let l = ''; for (const d of p.split(' ')) { const t = l ? l + ' ' + d : d; if (c.measureText(t).width > w && l) { out.push(l); l = d; } else l = t; } out.push(l); } return out; };
  const fitf = (c, t, f, s, w) => { do c.font = f(s); while (c.measureText(t).width > w && (s -= 2) > 14); return s; };
  let busy = Promise.resolve();
  async function render(cv, s, S) {
    const t = (s.no - 1) % 8, T = TINTS[t], all = s.name + '의 행복 행성' + s.items.map(nm).join('') + moons(s).map(nm).join('') + (s.msg || letter(s, S)) + S.cls + '다시 연 날 그날의 행복 년월일 0123456789.'; await Promise.all([F.g(90), F.b(40), F.B(40)].map(f => document.fonts.load(f, all))).catch(() => {}); await Promise.all(need(s).map(load));
    const c = cv.getContext('2d'), ink = '#1c2246', deep = mixc(T, [28, 26, 62], .62), pale = mixc(T, [255, 250, 238], .66); cv.width = W; cv.height = H; c.imageSmoothingQuality = 'high'; c.fillStyle = pale; c.fillRect(0, 0, W, H);
    // 하늘: 옅은 궤도와 별
    const px = W / 2, py = 1215, R = 372; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; for (const r of [700, 930, 1160]) { c.beginPath(); c.arc(px, py, r, 0, 7); c.stroke(); } c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 480 + i * 17, x = px + Math.cos(a) * r, y = py + Math.sin(a) * r, q = 5 + i % 4 * 4; if (x < 40 || x > W - 40 || y < 30 || y > 1700) continue; c.beginPath(); for (let k = 0; k < 8; k++) { const b = k * Math.PI / 4, z = k % 2 ? q * .34 : q * 1.5; c[k ? 'lineTo' : 'moveTo'](x + Math.sin(b) * z, y - Math.cos(b) * z); } c.fill(); }
    // 제목
    c.textAlign = 'left'; c.fillStyle = deep; let z = fitf(c, call(s.name), F.g, 150, 900); c.fillText(call(s.name), 96, 222); z = fitf(c, '행복 행성', F.g, 250, W - 192); c.fillStyle = ink; c.fillText('행복 행성', 88, 450); c.textAlign = 'right'; c.fillStyle = deep; c.font = F.B(38); c.fillText(S.cls, W - 96, 150); c.fillText(s.at || '', W - 96, 206);
    // 행성
    const n = s.items.length, bi = Math.min(s.best || 0, Math.max(0, n - 1)), L = slots(n, bi); c.save(); c.filter = 'none'; c.fillStyle = 'rgba(28,34,70,.13)'; c.beginPath(); c.ellipse(px, py + R * 1.33, R * .95, 34, 0, 0, 7); c.fill(); c.restore(); planet(c, px, py, R, { t, ring: 1, iz: .86, shade: true, items: s.items.map((o, i) => ({ id: o.id, a: L[i][0], s: L[i][1] })) });
    // 이름표
    c.textAlign = 'center'; const tag = (x, y, text, big) => { const f = fitf(c, text, F.B, big ? 62 : 46, big ? 460 : 330), w = c.measureText(text).width + (big ? 76 : 50), h = big ? 96 : 72; x = Math.max(w / 2 + 34, Math.min(W - w / 2 - 34, x)); c.fillStyle = big ? '#ffd166' : '#fffdf6'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.strokeStyle = ink; c.lineWidth = big ? 6 : 4; c.stroke(); c.fillStyle = ink; c.fillText(text, x, y + f * .35); };
    s.items.map((o, i) => i).sort((a, b) => (a === bi) - (b === bi)).forEach(i => { const [a, k] = L[i], q = a * Math.PI / 180, r = R * (Math.abs(a) > 60 ? 1.33 : .93), dy = Math.abs(a) > 60 ? R * .46 : 8; tag(px + Math.sin(q) * r, py - Math.cos(q) * r + dy, nm(s.items[i]), k > 1); });
    // 작은 달
    const M = moons(s).slice(0, 4); const mi = await load('img/moon.webp'); const at = [[200, 1590], [W - 200, 1590], [430, 1690], [W - 430, 1690]]; for (let i = 0; i < M.length; i++) { const [x, y] = at[i]; if (mi) c.drawImage(mi, x - 92, y - 92, 184, 184); const p = await load(itemPic(M[i].id)); if (p) c.drawImage(p, x - 62, y - 78, 124, 124); tag(x, y + 78, nm(M[i])); }
    // 편지
    const top = 1812, ph = 366; c.fillStyle = '#fffdf6'; c.beginPath(); c.roundRect(70, top, W - 140, ph, 54); c.fill(); const txt = s.msg || letter(s, S); let f = 50, l; do { c.font = F.b(f); l = wrap(c, txt, W - 290); f--; } while (l.length * f * 1.48 > ph - 54 && f > 24); f++; c.textAlign = 'left'; c.fillStyle = ink; let y = top + (ph - l.length * f * 1.48) / 2 + f * 1.08; for (const q of l) { c.fillText(q, 146, y); y += f * 1.48; }
    c.fillStyle = deep; c.font = F.B(38); const ln = (a, b) => { c.strokeStyle = deep; c.lineWidth = 3; c.beginPath(); c.moveTo(a, 2272); c.lineTo(b, 2272); c.stroke(); }; const Y = 2262; c.fillText('다시 연 날', 96, Y); ln(290, 420); c.fillText('년', 428, Y); ln(474, 560); c.fillText('월', 568, Y); ln(614, 700); c.fillText('일', 708, Y); c.fillText('그날의 행복', 800, Y); ln(1020, W - 96);
  }
  const draw = (cv, s, S) => busy = busy.then(() => render(cv, s, S)).catch(e => console.error(e));
  let lib; const jspdf = () => self.jspdf ? Promise.resolve() : lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(Error('pdf')); }; document.head.append(s); });
  async function pdf(list, S, on) { await jspdf(); const d = new self.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: false }), cv = document.createElement('canvas'); for (let i = 0; i < list.length; i++) { on?.(i + 1, list.length); await draw(cv, list[i], S); if (i) d.addPage(); d.addImage(cv.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 210, 297); await new Promise(r => setTimeout(r, 10)); } return d.output('blob'); }
  return { draw, pdf };
})();
