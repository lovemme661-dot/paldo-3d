{
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const by = Object.fromEntries(PLACES.map(p => [p.id, p])), josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b; };
// 문제 번호는 답이 드러나지 않게 섞는다
const order = ['daegwal', 'cheomseong', 'gwangan', 'boseong', 'palace', 'seongsan', 'geobuk', 'jeonju', 'ganwol', 'suncheon', 'hwaseong', 'maisan', 'dodam', 'jeongnim', 'ulsan', 'dokdo'];
const PART = { ganwol: [2, 1], jeongnim: [3, 0], palace: [2, 1], hwaseong: [2, 0], ulsan: [1, 0], daegwal: [3, 1], dodam: [3, 0], jeonju: [3, 1], maisan: [2, 0], boseong: [3, 0], suncheon: [0, 2], cheomseong: [3, 1], dokdo: [0, 3], gwangan: [2, 1], geobuk: [3, 2], seongsan: [3, 0] }; // 어려운 조각, 쉬운 조각
const KIN = [['palace', 'hwaseong', 'jeonju', 'ganwol'], ['jeongnim', 'cheomseong', 'palace', 'hwaseong'], ['ulsan', 'dodam', 'maisan', 'seongsan', 'dokdo'], ['daegwal', 'boseong', 'suncheon'], ['gwangan', 'geobuk', 'dokdo', 'suncheon']]; // 헷갈릴 만한 보기끼리
let won = {}; try { won = JSON.parse(sessionStorage.paldo || '{}'); } catch {}
const keep = () => { try { sessionStorage.paldo = JSON.stringify(won); } catch {} };
let cur = null, step = 0, opts = [], bad = new Set(), open = false, focus = null, real = false, free = false;
const im = {}, load = s => im[s] ||= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete im[s]; r(null); }; (self.PACK ? PACK(s) : Promise.resolve(s)).then(u => i.src = u, i.onerror); });
const hero = id => `img/${id}_hero.webp`, part = (id, i) => `img/${id}_${i}.webp`;

// ---- 그림판
let tok = 0; async function show(src, zoom, note) { const t = ++tok; $('cap').textContent = '사진을 꺼내는 중…'; const ok = await load(src); if (t !== tok) return; $('cap').textContent = ok ? note || '' : '그림을 불러오지 못했어요. 다시 눌러 주세요.'; if (!ok) return; const s = $('shot'); s.classList.remove('zoom'); void s.offsetWidth; s.src = ok.src; s.classList.add('on'); if (zoom && !still) s.classList.add('zoom'); }
function cover(iw, ih) { const w = $('stage').clientWidth, h = $('stage').clientHeight, k = Math.max(w / iw, h / ih); return [k * iw, k * ih, (w - k * iw) / 2, (h - k * ih) / 2]; }
let lm = [0, 0, 0, 0]; function layMap() { const w = $('stage').clientWidth, h = $('stage').clientHeight, k = Math.max(w / MAPW, h / MAPH); let x = Math.max(w - k * MAPW, Math.min(0, w / 2 - k * MAPW * .44)); const y = (h - k * MAPH) / 2; lm = [k * MAPW, k * MAPH, x, y]; const m = $('map'); Object.assign(m.style, { width: lm[0] + 'px', height: lm[1] + 'px', transform: `translate(${x}px,${y}px)` }); }
function zoomTo(id) { const [u, v] = SPOTS[id], k = 4.5, w = $('stage').clientWidth, h = $('stage').clientHeight; $('map').style.transform = `translate(${w / 2 - u * lm[0] * k}px,${h / 2 - v * lm[1] * k}px) scale(${k})`; }
function pinsMap() { const m = $('map'); m.innerHTML = ''; const tags = []; order.forEach((id, i) => { const b = el('button', won[id] || free ? 'ok' : '', won[id] || free ? '' : i + 1); b.style.left = SPOTS[id][0] * 100 + '%'; b.style.top = SPOTS[id][1] * 100 + '%'; if (won[id] || free) { load(`img/${id}_s.webp`).then(i => i && (b.style.backgroundImage = `url(${i.src})`)); const t = el('span', '', by[id].short); t.style.left = b.style.left; t.style.top = `calc(${b.style.top} + 3.1%)`; tags.push(t); } b.setAttribute('aria-label', won[id] || free ? by[id].short : i + 1 + '번 문제'); b.onclick = () => go(id); m.append(b); }); m.append(...tags); }
function pins() { const P = $('pins'); P.innerHTML = ''; if (!open || real || !cur) return; const [W, H, x, y] = cover(1600, 1200); Object.keys(by[cur].pins).forEach((k, i) => { const p = PINS[cur]?.[k]; if (!p || focus != null) return; const b = el('button', '', i + 1); b.style.left = x + p[0] * W + 'px'; b.style.top = y + p[1] * H + 'px'; b.setAttribute('aria-label', by[cur].pins[k][0]); b.onclick = () => look(i); P.append(b); }); }

// ---- 문제
function go(id) {
  cur = id; step = 0; bad.clear(); focus = null; real = false; open = !!won[id] || free; zoomTo(id); $('bar').hidden = false; $('cred').textContent = ''; $('pins').innerHTML = '';
  const sh = a => a.sort(() => Math.random() - .5), kin = sh(KIN.find(k => k.includes(id)).filter(x => x !== id)).slice(0, 2), pool = [...kin, ...sh(order.filter(x => x !== id && !kin.includes(x)))].slice(0, 3); opts = [id, ...pool].sort(() => Math.random() - .5);
  setTimeout(() => cur === id && (open ? full() : look1()), still ? 0 : 620); side(); try { history.replaceState(null, '', location.pathname + location.search); } catch {}
}
const look1 = () => { step < 2 ? show(part(cur, PART[cur][step]), true, step ? '조금 더 보여 줄게요' : '이곳의 한 조각이에요') : show(hero(cur), true, '여기는 어디일까요?'); load(step < 1 ? part(cur, PART[cur][1]) : hero(cur)); };
const full = () => { real = false; focus = null; $('cred').textContent = ''; const id = cur; show(hero(id), false, '').then(() => id === cur && !real && focus == null && pins()); swayLoad(id); };
function guess(id, b) { if (open) return; if (id === cur) return win(3 - step); bad.add(id); snd(-5); b.classList.add('no'); b.disabled = true; const at = cur, st0 = step; if (step < 2) setTimeout(() => { if (cur !== at || open || step !== st0) return; step++; look1(); side(); }, 650); }
function win(st) { won[cur] = Math.max(1, st); keep(); open = true; full(); side(); snd(0); boom(); pinsMap(); }
function look(i) { const k = Object.keys(by[cur].pins)[i]; if (focus === i) return full(), side(); focus = i; real = false; $('pins').innerHTML = ''; $('cred').textContent = ''; show(part(cur, i), true, by[cur].pins[k][1]); side(); }
async function photo() { const p = PHOTO[cur]; if (!p) return; if (real) return full(), side(); const u = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(p[0])}?width=${p[3] || 1600}`; real = true; focus = null; $('pins').innerHTML = ''; side(); const id = cur; await show(u, true, '진짜 모습이에요'); if (cur !== id || !real) return; if (!(await load(u))) { real = false; $('cap').textContent = '이 화면에서는 진짜 사진을 불러올 수 없어요.'; return side(); } const c = $('cred'); c.textContent = '사진 '; const a = el('a', '', `${p[1]} · ${p[2]} · 위키미디어 공용`); a.href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(p[0]); a.target = '_blank'; a.rel = 'noopener'; c.append(a); }
function home() { cur = null; tok++; open = false; focus = null; real = false; $('shot').classList.remove('on', 'zoom'); $('sway').classList.remove('on'); $('cap').textContent = ''; $('cred').textContent = ''; $('pins').innerHTML = ''; $('bar').hidden = true; layMap(); pinsMap(); side(); }
const btn = (x, f, c = 'big') => { const b = el('button', c, x); b.onclick = () => f(b); return b; }, stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function side() {
  const S = $('side'); S.innerHTML = ''; S.scrollTop = 0;
  if (!cur) {
    const n = Object.keys(won).length, sum = Object.values(won).reduce((a, b) => a + b, 0);
    S.append(el('h1', '', n === 16 ? '모두 맞혔어요!' : '여기는 어디일까?'), el('p', 'dim', free ? '보고 싶은 곳을 눌러 보세요.' : n ? `${n}곳을 맞혔어요. 별 ${sum}개!` : '번호를 하나 골라 보세요.'));
    const G = el('div', 'grid'); order.forEach((id, i) => { const ok = won[id] || free; G.append(btn(ok ? by[id].short : i + 1, () => go(id), ok ? 'ok' : '')); }); const T = el('div', 'two');
    T.append(btn('선생님 대본', script), btn(free ? '문제 내기' : '이름 보며 여행', () => { free = !free; pinsMap(); side(); })); S.append(G, el('div', 'sp'), T); if (n) S.append(btn('처음부터 다시', b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = '한 번 더 누르면 지워요'; return; } won = {}; keep(); home(); })); return;
  }
  const p = by[cur], no = order.indexOf(cur) + 1;
  if (!open) {
    S.append(el('h1', '', no + '번 문제'), el('div', 'star', stars(3 - step))); const U = el('ul', 'hint'); p.hints.slice(0, step + 1).forEach(h => U.append(el('li', '', h))); S.append(U); const O = el('div', step > 1 ? 'opt o2' : 'opt'); opts.forEach(id => { const b = btn(by[id].short, x => guess(id, x), bad.has(id) ? 'no' : ''); b.disabled = bad.has(id); O.append(b); }); S.append(O, el('div', 'sp')); const T = el('div', 'two'); if (step < 2) T.append(btn('힌트 더 보기', () => { step++; look1(); side(); }, 'big y')); T.append(btn('정답 보기', () => win(1))); S.append(T); return;
  }
  const H = el('div', 'nm'), e = el('h2', p.name.length > 6 ? 'lg' : '', p.name); H.append(el('p', 'dim', '여기는'), e, el('p', 'dim', josa(p.name, '이에요!', '예요!'))); S.append(H, el('span', 'at', p.at), el('p', '', p.one)); if (won[cur] && !free) S.insertBefore(el('div', 'star', stars(won[cur])), H);
  const D = el('dl'); p.facts.forEach(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); D.append(d); }); S.append(D); const L = el('div', 'two'); Object.values(p.pins).forEach((v, i) => L.append(btn(`${i + 1}. ${v[0]}`, () => look(i), 'big' + (focus === i ? ' r' : '')))); S.append(L, el('div', 'sp'));
  if (PHOTO[cur] && !self.claude) S.append(btn(real ? '모형으로 돌아가기' : '진짜 사진 보기', photo, 'big y')); const left = order.filter(x => !won[x]), T = el('div', 'two'); T.append(btn('선생님 대본', script), btn(left.length || free ? '다음' : '지도로', () => { const L = free ? order : left; L.length ? go(L.find(x => order.indexOf(x) > order.indexOf(cur)) || L[0]) : home(); }, 'big r')); S.append(T);
}

// ---- 손으로 밀어 돌려 보기: 미리 찍어 둔 각도 사이를 넘긴다
let fr = null, frId = null, drag = null; async function swayLoad(id) { if (!SWAY || frId === id) return; frId = id; fr = null; const F = await Promise.all(Array.from({ length: 11 }, (_, i) => load(`img/${id}_t${i}.webp`))); if (frId === id && F.every(Boolean)) fr = F; }
const st = $('stage'); st.onpointerdown = e => { if (e.target.tagName === 'BUTTON' || !open || real || focus != null || !fr || frId !== cur) return; drag = { x: e.clientX, id: e.pointerId }; st.setPointerCapture(e.pointerId); };
st.onpointermove = e => { if (!drag || drag.id !== e.pointerId) return; const i = Math.max(0, Math.min(10, Math.round(5 - (e.clientX - drag.x) / st.clientWidth * 16))); if (Math.abs(e.clientX - drag.x) < 6 && !drag.on) return; drag.on = true; $('pins').innerHTML = ''; const s = $('sway'); if (s.src !== fr[i].src) s.src = fr[i].src; s.classList.add('on'); };
st.onpointerup = st.onpointercancel = () => { if (drag?.on) { $('sway').classList.remove('on'); pins(); } drag = null; };

// ---- 소리와 색종이
let ac; function snd(k) { try { ac ||= new (self.AudioContext || self.webkitAudioContext)(); ac.resume(); (k < 0 ? [[0, 0], [-3, .16]] : [[0, 0], [4, .1], [7, .2], [12, .3], [16, .42]]).forEach(([n, t]) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = k < 0 ? 'triangle' : 'sine'; o.frequency.value = (k < 0 ? 262 : 523) * 2 ** (n / 12); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.25, a + .01); g.gain.exponentialRampToValueAtTime(.001, a + .6); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + .65); }); } catch {} }
function boom() { if (still) return; const c = $('cf'), x = c.getContext('2d'), W = c.width = $('stage').clientWidth, H = c.height = $('stage').clientHeight, C = ['#e2492f', '#ffc247', '#fff4df', '#1f8a72', '#5aa7d6'], P = Array.from({ length: 140 }, (_, i) => ({ x: W / 2, y: H * .55, vx: (Math.random() - .5) * W * .024, vy: -Math.random() * H * .034 - 4, r: Math.random() * 6, w: 10 + Math.random() * 16, c: C[i % 5] })); let t0 = performance.now(), l = t0; (function f(n) { const d = Math.min(3, (n - l) / 16.7); l = n; x.clearRect(0, 0, W, H); if (n - t0 > 2600) return; for (const p of P) { p.vy += .45 * d; p.x += p.vx * d; p.y += p.vy * d; p.r += .12 * d; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w * .3 * Math.abs(Math.cos(p.r * 2)), p.w, p.w * .6 * Math.abs(Math.cos(p.r * 2))); x.restore(); } requestAnimationFrame(f); })(t0); }

// ---- 대본
function script() {
  const R = $('script').firstElementChild, one = cur && open ? [by[cur]] : PLACES; R.innerHTML = ''; R.append(btn('수업 화면으로', () => { $('script').hidden = true; if (location.hash === '#script') history.replaceState(null, '', location.pathname); }, 'x'), el('h1', '', one.length > 1 ? '팔도 명소 수업 대본' : one[0].name)); if (one.length > 1) R.append(el('p', 'say', INTRO.open), el('p', '', INTRO.note));
  one.forEach(p => { const s = el('section'); s.append(el('h2', '', `${one.length > 1 ? order.indexOf(p.id) + 1 + '번. ' : ''}${p.name}`), el('p', '', p.at), el('p', 'say', p.say)); p.qa.forEach(([q, a]) => s.append(el('b', '', q), el('p', '', a))); s.append(el('b', '', '더 들려줄 이야기'), el('p', '', p.more), el('b', '', '근거 자료')); p.src.forEach(([t, u]) => { const w = el('p'), a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; w.append(a); s.append(w); }); R.append(s); }); if (one.length > 1) R.append(el('p', 'say', INTRO.close)); R.append(el('p', '', CHECKED + '에 확인했습니다. 모형은 실제 사진을 보고 만들었고, 크기와 배치는 보기 좋게 바꿨습니다.')); $('script').hidden = false; $('script').scrollTop = 0;
}
$('back').onclick = home; addEventListener('keydown', e => { if (e.key === 'Escape') { $('script').hidden ? cur && home() : $('script').hidden = true; } }); new ResizeObserver(() => { layMap(); if (cur) { zoomTo(cur); pins(); } }).observe($('stage')); home(); if (location.hash === '#script') script(); self.PAL = { go, win, home, get cur() { return cur; }, photo };
}
