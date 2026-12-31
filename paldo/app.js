{
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const by = Object.fromEntries(PLACES.map(p => [p.id, p])), josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b; };
const order = ['daegwal', 'cheomseong', 'gwangan', 'boseong', 'palace', 'seongsan', 'geobuk', 'jeonju', 'ganwol', 'suncheon', 'hwaseong', 'maisan', 'dodam', 'jeongnim', 'ulsan', 'dokdo'];
let lit = {}; try { lit = JSON.parse(sessionStorage.paldoLit || '{}'); } catch {}
const keep = () => { try { sessionStorage.paldoLit = JSON.stringify(lit); } catch {} };
const im = {}, load = s => im[s] ||= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete im[s]; r(null); }; (self.PACK ? PACK(s) : Promise.resolve(s)).then(u => i.src = u, i.onerror); });
const F = (id, k) => `img/${id}_${k}.webp`, btn = (t, f, c = 'lite') => { const b = el('button', c, t); b.onclick = f; return b; };
const next = () => order.find(i => !lit[i]);

// ---- 소리
let ac; const sound = f => { try { ac ||= new (self.AudioContext || self.webkitAudioContext)(); ac.resume(); f(ac, ac.currentTime); } catch {} };
const tone = (N, g = .1, gap = .09, d = .9) => sound((a, t) => N.forEach((n, i) => { const o = a.createOscillator(), v = a.createGain(), s = t + i * gap; o.type = 'sine'; o.frequency.value = n; v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + .02); v.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(v).connect(a.destination); o.start(s); o.stop(s + d); }));
const S = { found: () => tone([659, 988, 1319]), lit: () => tone([262, 330, 392, 523, 659], .09, .07, 1.6), name: () => tone([523, 784], .1, .1, 1.1), map: () => tone([784, 1047], .08) };

// ---- 그림 한 장을 살아 있게: 물결, 흔들리는 잎, 구름과 구름 그림자, 도는 날개, 손전등
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D H,I;uniform float t,lit,near,hint,R,bm;uniform vec2 L,O,T;uniform vec3 hub[3];
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.15+ns(p*8.7)*.07;}
void main(){vec2 a=vec2(1.7778,1.);vec2 uv=(v-.5)*.988+.5;vec3 i=texture2D(I,uv).rgb;uv+=vec2(sin(t*.21),.4*cos(t*.17))*.0036*(.5-min(i.r,.9));
i=texture2D(I,uv).rgb;float fr=1.-.75*min(i.r,1.);
vec2 q=uv;q.x+=i.b*(sin(t*1.5+uv.x*46.+uv.y*17.)+.5*sin(t*2.7+uv.x*90.))*.00075;
vec2 w=vec2(sin(uv.y*210.+t*1.6)+.6*sin(uv.x*70.-t*1.1),.6*sin(uv.x*95.+uv.y*180.+t*1.4))*.00125*fr;
vec2 qw=uv+w;float gw=smoothstep(.6,1.,i.g)*smoothstep(.6,1.,texture2D(I,qw).g);
vec3 c=mix(texture2D(H,q).rgb,texture2D(H,qw).rgb,gw);
float sky=smoothstep(.93,.985,i.r);
float gn=ns(vec2(uv.x*150.+t*.5,uv.y*420.-t*.9))*ns(vec2(uv.x*90.-t*.7,uv.y*300.+t*.4));c+=gw*smoothstep(.5,.85,gn)*vec3(1.,.93,.78)*.30*smoothstep(.75,.15,i.r);
float sh=smoothstep(.50,.72,fb(vec2(uv.x*2.2-t*.020,uv.y*3.6+t*.006)));c*=1.-.15*sh*(1.-sky)*(1.-gw*.6);
float cl=smoothstep(.50,.80,fb(vec2(uv.x*3.2-t*.012,uv.y*8.5+2.)))*smoothstep(.0,.10,uv.y);c=mix(c,vec3(1.,.985,.96),cl*sky*.62);
for(int k=0;k<3;k++){if(hub[k].z<.001)continue;vec2 d=(uv-hub[k].xy)*a;float l=length(d);if(l>hub[k].z*1.05)continue;float an=t*(.75+.12*float(k))+float(k)*1.3;float m=0.;
for(int j=0;j<3;j++){float b=an+float(j)*2.0944;vec2 e=vec2(cos(b),sin(b));float x=dot(d,e)/hub[k].z,y=dot(d,vec2(-e.y,e.x))/hub[k].z;float wd=mix(.075,.018,clamp(x,0.,1.))*smoothstep(-.02,.12,x);float px=.0011/hub[k].z;m=max(m,smoothstep(wd+px,wd-px,abs(y-.02))*step(0.,x)*smoothstep(1.,.985,x));}
m=max(m,smoothstep(.075,.06,l/hub[k].z));c=mix(c,vec3(.93,.90,.86)*(.86+.12*sin(an)),m);}
float lum=dot(c,vec3(.3,.59,.11));vec3 dk=(mix(vec3(lum),c,.35)*vec3(.115,.165,.27)+vec3(.008,.014,.028))*(1.-.35*length((v-.5)));
float d=length((v-L)*a)/R;float b=smoothstep(1.,.62,d);float rr=lit*2.4;float o=length((v-O)*a);float rv=lit<.001?0.:smoothstep(rr,rr-.28,o);
vec3 wm=c*vec3(1.10,1.02,.88)+vec3(.022,.014,0.);vec3 z=mix(dk,wm,b*(1.-rv)*bm);z=mix(z,c,rv);
z+=vec3(1.,.72,.28)*exp(-pow((d-.93)*(10.-4.*near),2.))*(.05+.65*near)*(1.-rv)*bm;
z+=vec3(1.,.8,.4)*rv*(1.-lit)*smoothstep(.30,.0,abs(o-rr+.14))*.35;
float s=length((v-T)*a);z+=vec3(1.,.84,.48)*hint*(.55+.45*sin(t*5.))*(exp(-s*s*900.)*.75+exp(-s*s*130.)*.22)*(1.-rv);
gl_FragColor=vec4(z,1.);}`;
const cv = $('gl'); let G = null, U = {}, tx = [], ready = '';
function boot() {
  G = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!G) return;
  const mk = (t, s) => { const x = G.createShader(t); G.shaderSource(x, s); G.compileShader(x); if (!G.getShaderParameter(x, G.COMPILE_STATUS)) { console.warn(G.getShaderInfoLog(x)); return null; } return x; }, a = mk(G.VERTEX_SHADER, VS), b = mk(G.FRAGMENT_SHADER, FS); if (!a || !b) { G = null; return; }
  const p = G.createProgram(); G.attachShader(p, a); G.attachShader(p, b); G.linkProgram(p); if (!G.getProgramParameter(p, G.LINK_STATUS)) { G = null; return; } G.useProgram(p);
  G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); const l = G.getAttribLocation(p, 'p'); G.enableVertexAttribArray(l); G.vertexAttribPointer(l, 2, G.FLOAT, false, 0, 0);
  for (const n of ['H', 'I', 't', 'lit', 'near', 'hint', 'R', 'bm', 'L', 'O', 'T', 'hub']) U[n] = G.getUniformLocation(p, n); G.uniform1i(U.H, 0); G.uniform1i(U.I, 1);
  tx = [0, 1].map(i => { const t = G.createTexture(); G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, t); for (const [k, v] of [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR]]) G.texParameteri(G.TEXTURE_2D, k, v); return t; }); ready = '';
}
boot(); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { boot(); if (cur) paint(cur); });
async function paint(id) { const [h, i] = await Promise.all([load(F(id, 'hero')), load(F(id, 'i'))]); if (cur !== id) return false; if (!h) return null; if (G && i) { G.activeTexture(G.TEXTURE0); G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, h); G.activeTexture(G.TEXTURE1); G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, i); } else { G = null; cv.hidden = true; $('still').hidden = $('dark').hidden = false; $('still').src = h.src; fans(); } ready = id; return true; }

// 그래픽 기능이 꺼진 컴퓨터에서는 날개를 그림 위에 따로 얹는다
function fans() { const s = $('fan'); s.toggleAttribute('hidden', !!G || cur !== 'daegwal'); if (G || cur !== 'daegwal') return; s.innerHTML = [0, 3, 6].map((k, i) => { const x = HUB[k] * 1600, y = HUB[k + 1] * 900, r = HUB[k + 2] * 900; return `<g transform="translate(${x} ${y}) scale(${r})"><g>${[0, 120, 240].map(d => `<path transform="rotate(${d})" d="M0-.03L.14-.07L1 0L.98.03L.1.06Z"/>`).join('')}<circle r=".07"/>${still ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${8 - i}s" repeatCount="indefinite"/>`}</g></g>`; }).join(''); }

// ---- 손전등
let cur = null, phase = 'map', B = [0, 0, 1, 1], L = [.5, .4], A = [.5, .4], O = [.5, .5], near = 0, hint = 0, hintOn = 0, litv = 0, beam = 0, touched = false, dwell = 0, t0 = 0, last = 0, idle = 0;
function lay() { const w = innerWidth, h = innerHeight, k = w / h < 1.25 ? w / 16 : Math.max(w / 16, h / 9), W = k * 16, H = k * 9; B = [(w - W) / 2, w / h < 1.25 ? Math.max(0, h * .36 - H / 2) : (h - H) * .5, W, H]; for (const e of [cv, $('still'), $('fan')]) Object.assign(e.style, { left: B[0] + 'px', top: B[1] + 'px', width: W + 'px', height: H + 'px' }); const d = Math.min(devicePixelRatio || 1, 1920 / W); cv.width = Math.round(W * d); cv.height = Math.round(H * d); layMap(); }
const RAD = .20, goal = () => FIND[cur].at, dist = (p, q) => Math.hypot((p[0] - q[0]) * 16 / 9, p[1] - q[1]);
const nearest = p => goal().reduce((m, g) => dist(p, g) < dist(p, m) ? g : m);
function aim(e) { const x = (e.clientX - B[0]) / B[2], y = (e.clientY - B[1]) / B[3], up = e.pointerType === 'touch' ? .085 * Math.min(1, Math.max(0, (.98 - y) / .3)) : 0; A = [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y - up))]; touched = true; idle = 0; }
$('pic').addEventListener('pointermove', e => phase === 'dark' && (e.pointerType !== 'touch' || e.isPrimary) && aim(e));
$('pic').addEventListener('pointerdown', e => { if (phase !== 'dark' || e.target.closest('button')) return; aim(e); if (dist(A, nearest(A)) < .085) { L = [...A]; found(); } });
function frame(n) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (n - last) / 1000); last = n; if (!cur || ready !== cur || document.hidden) return; const t = still ? 0 : (n - t0) / 1000 + 20;
  if (phase === 'dark') {
    idle += dt; if (!touched && !still) A = [.5 + .26 * Math.sin(n / 2300), .42 + .16 * Math.sin(n / 1500)];
    const f = 1 - Math.pow(.0006, dt); L = [L[0] + (A[0] - L[0]) * f, L[1] + (A[1] - L[1]) * f]; beam = Math.min(1, beam + dt * 1.6); const g = nearest(L), d = dist(L, g); near += ((touched ? Math.max(0, 1 - d / .26) : 0) - near) * Math.min(1, dt * 7);
    dwell = touched && d < .075 ? dwell + dt : 0; if (idle > 25 || (hintOn -= dt) > 0) hint = Math.min(1, hint + dt * 2); else hint = Math.max(0, hint - dt * 2); if (dwell > .65) found();
  } else { hint = Math.max(0, hint - dt * 3); near = Math.max(0, near - dt * 2); if (phase !== 'found') litv = still ? 1 : Math.min(1, litv + dt / 1.7); }
  const e = litv * litv * (3 - 2 * litv), T = goal()[0];
  if (!G) { const c = $('dark').style; c.background = litv > .5 ? 'none' : `radial-gradient(circle ${RAD * B[3]}px at ${B[0] + L[0] * B[2]}px ${B[1] + L[1] * B[3]}px,transparent 55%,rgba(9,15,26,.86) 100%)`; return; }
  G.viewport(0, 0, cv.width, cv.height); G.uniform1f(U.t, t); G.uniform1f(U.lit, e); G.uniform1f(U.near, near); G.uniform1f(U.hint, hint); G.uniform1f(U.R, RAD * (1 + .12 * near)); G.uniform1f(U.bm, beam); G.uniform2f(U.L, L[0], L[1]); G.uniform2f(U.O, O[0], O[1]); G.uniform2f(U.T, T[0], T[1]); G.uniform3fv(U.hub, new Float32Array(cur === 'daegwal' ? HUB : 9)); G.drawArrays(G.TRIANGLES, 0, 3);
}

// ---- 진행: 지도 → 어둠 → 찾음 → 불 켜기 → 이름 → 이야기 → 지도
const say = (x, c = 'ask', small) => { $('pic').classList.toggle('f', phase === 'found'); const s = $('say'), n = s.cloneNode(false); n.removeAttribute('style'); n.className = c; n.textContent = x; if (small) n.append(el('small', '', small)); s.replaceWith(n); if (c === 'ask' && phase !== 'found' && innerWidth / innerHeight > 1.1) { n.style.whiteSpace = 'nowrap'; for (let f = 4.6; f >= 3.4 && (n.style.setProperty('--f', f), n.scrollWidth > innerWidth * .735 || n.offsetWidth > innerWidth * .735); f -= .1); if (n.scrollWidth > n.offsetWidth + 2) n.style.whiteSpace = ''; } }, acts = (...b) => $('bts').replaceChildren(...b);
let main = null; const big = (t, f) => { main = f; return btn(t, f, 'go'); };
function bar() { const T = $('top'); T.replaceChildren(); if (cur) T.append(btn('지도', () => home())); T.append(btn('선생님', menu)); }
const shut = () => { $('iris').hidden = $('ph').hidden = $('cred').hidden = true; $('ph').removeAttribute('src'); };
async function go(id) {
  if (cur) shut(); cur = id; phase = 'wait'; litv = 0; beam = 0; near = hint = hintOn = dwell = idle = 0; touched = false; L = [.5, .42]; A = [.5, .42]; ready = ''; $('menu').hidden = true; bar(); acts(); say(''); main = null; const ok = await paint(id); if (ok === false) return; if (ok === null) { cur = null; bar(); alert('그림을 불러오지 못했어요. 다시 눌러 주세요.'); return home(); }
  t0 = performance.now(); $('pic').classList.add('on'); phase = 'dark'; load(F(id, 'z')); say(FIND[id].ask); acts(btn('힌트', () => { hintOn = 4; idle = 0; })); main = () => { hintOn = 4; };
}
async function found() {
  if (phase !== 'dark') return; phase = 'found'; O = [...nearest(L)]; A = [...O]; S.found(); const id = cur, z = await load(F(id, 'z')); if (cur !== id || phase !== 'found') return; const I = $('iris'), i = I.firstChild; if (z) { i.src = z.src; const n = i.cloneNode(); i.replaceWith(n); I.style.setProperty('--x', B[0] + O[0] * B[2] + 'px'); I.style.setProperty('--v', B[1] + O[1] * B[3] + 'px'); I.hidden = true; void I.offsetWidth; I.hidden = false; } say(FIND[id].wow); acts(big('불 켜기', light));
}
function light() { if (phase !== 'found') return; phase = 'lit'; shut(); S.lit(); say('여기는 어디일까요?'); acts(btn('진짜 모습', photo), big('이름 보기', name)); }
function name() { phase = 'name'; shut(); S.name(); const p = by[cur]; say(p.short, 'nm' + (p.short.length > 5 ? ' lg' : ''), p.at); acts(btn('진짜 모습', photo), big('이야기하기', talk)); }
function talk() { phase = 'talk'; shut(); say(FIND[cur].talk); acts(big('지도에 불 켜기', () => home(cur))); }
async function photo() {
  if (!$('ph').hidden) { shut(); return; } const id = cur, p = PHOTO[id], ph = phase, b = $('bts').firstChild; if (!p) return; b.textContent = '가져오는 중'; const m = await load(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(p[0])}?width=1600`); if (cur !== id || phase !== ph) return; b.textContent = m ? '진짜 모습' : '인터넷이 없어요'; if (!m) return;
  $('ph').src = m.src; $('ph').hidden = false; const c = $('cred'); c.textContent = '사진 '; const a = el('a', '', `${p[1]} · ${p[2]} · 위키미디어 공용`); a.href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(p[0]); a.target = '_blank'; a.rel = 'noopener'; c.append(a); c.hidden = false;
}

// ---- 지도: 다녀온 곳마다 불이 켜진다
function layMap() { const w = innerWidth, h = innerHeight, tall = w / h < 1.1, k = tall ? Math.min(w / MAPW / .62, h * .62 / MAPH) : h / MAPH * 1.02, W = k * MAPW, H = k * MAPH; Object.assign($('land').style, { width: W + 'px', height: H + 'px', left: (tall ? w * .5 : w * .225) - W * .375 + 'px', top: (tall ? h * .29 : h * .5) - H * .47 + 'px', fontSize: W * .012 + 'px' }); }
function home(id) {
  const fresh = id && !lit[id] ? id : null; if (fresh) { lit[id] = 1; keep(); } cur = null; phase = 'map'; shut(); $('pic').classList.remove('on'); bar(); const n = Object.keys(lit).length, nx = next(), D = $('land'); D.replaceChildren(el('div', 'g')); D.style.setProperty('--b', .36 + .64 * n / order.length);
  for (const i of order) { const b = btn('', () => go(i), lit[i] ? 'lit' + (i === fresh ? ' new' : '') : i === nx ? 'next' : ''); b.style.left = SPOTS[i][0] * 100 + '%'; b.style.top = SPOTS[i][1] * 100 + '%'; b.setAttribute('aria-label', lit[i] ? by[i].short : '불 꺼진 곳'); if (lit[i]) load(F(i, 's')).then(m => m && (b.style.backgroundImage = `url(${m.src})`)); D.append(b); }
  const M = $('mt'), T = !n ? ['불 꺼진 팔도를\n우리 반이 켜요', '손전등으로 비춰서 찾아봐요.'] : !nx ? ['팔도에 불이\n다 켜졌어요!', ''] : fresh ? [`${by[fresh].short}에\n불이 켜졌어요`, ''] : ['다음은\n어디로 갈까요?', '']; const h = el('h1', '', T[0]); h.style.whiteSpace = 'pre-line'; M.replaceChildren(h); if (T[1]) M.append(el('p', '', T[1])); M.append(nx ? big(n ? '다음 여행' : '출발', () => go(nx)) : big('가고 싶은 곳', wish)); if (nx) { load(F(nx, 'hero')); load(F(nx, 'i')); } if (fresh) { S.map(); if (!nx) boom(); }
}
function wish() { const R = $('fin'), h = el('header'); h.append(el('h2', '', '나는 어디에 가고 싶어요?'), btn('닫기', () => R.hidden = true)); const g = el('div', 'gr'); order.forEach(i => { const b = btn('', () => { R.hidden = true; cur = i; phase = 'wish'; litv = 1; ready = ''; paint(i).then(ok => { if (!ok) return; $('pic').classList.add('on'); bar(); const s = by[i].short; say(`나는 ${s}에 가고 싶어요. 왜냐하면…`); acts(big('다른 친구', () => { home(); wish(); })); }); }, ''); b.append(el('span', '', by[i].short)); load(F(i, 's')).then(m => m && (b.style.backgroundImage = `url(${m.src})`)); g.append(b); }); R.replaceChildren(h, g); R.hidden = false; }
function menu() { const R = $('menu'), h = el('header'); h.append(el('h2', '', '이름 보고 고르기'), btn('닫기', () => R.hidden = true)); const g = el('div', 'names'); order.forEach(i => { const b = btn(by[i].short, () => go(i), lit[i] ? 'lit' : ''); g.append(b); }); const r = el('div', 'row'); r.append(btn('수업 대본', script), btn('가고 싶은 곳 고르기', () => { R.hidden = true; wish(); }), btn('처음부터', () => { lit = {}; keep(); R.hidden = true; home(); }), btn('크게 보기', () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch {} })); R.replaceChildren(h, g, r); R.hidden = false; }
function script() { const D = $('script'), R = D.firstElementChild, add = (p, t, c, x) => { const e = el(t, c, x); p.append(e); return e; }; R.replaceChildren(btn('닫기', () => D.hidden = true, 'x')); add(R, 'h1', '', '팔도 명소 수업 대본'); add(R, 'p', 'say', INTRO.open); add(R, 'p', '', INTRO.note);
  add(R, 'p', '', '한 곳에 2분쯤 걸려요. 한 아이가 칠판에서 손전등을 움직이고, 나머지는 자리에서 말로 도와요. 찾으면 ‘불 켜기’, 아이들이 이름을 말하면 ‘이름 보기’, 짝과 이야기한 뒤 ‘지도에 불 켜기’를 눌러요. 키보드나 발표용 리모컨의 다음 단추로도 넘어가요.');
  for (const i of order) { const p = by[i], s = add(R, 'section'); add(s, 'h2', '', `${p.name} · ${p.at}`); add(s, 'b', '', '찾기'); add(s, 'p', '', FIND[i].ask); add(s, 'b', '', '찾으면'); add(s, 'p', '', FIND[i].wow); add(s, 'b', '', '이름을 연 뒤'); add(s, 'p', 'say', p.say); add(s, 'b', '', '짝과 이야기'); add(s, 'p', '', FIND[i].talk); add(s, 'b', '', '아이들이 물어보면'); p.qa.forEach(([q, a]) => add(s, 'p', '', `${q} ${a}`)); add(s, 'p', '', p.more); const r = add(s, 'p', '', '출처: '); p.src.forEach(([t, u], k) => { if (k) r.append(', '); const a = add(r, 'a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; }); }
  add(R, 'p', 'say', INTRO.close); add(R, 'p', '', `내용 확인: ${CHECKED}`); D.hidden = false; D.scrollTop = 0; }
function boom() { if (still) return; const c = $('cf'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, C = ['#e2492f', '#ffc247', '#fff4df', '#1f8a72', '#5aa7d6'], P = Array.from({ length: 150 }, (_, i) => ({ x: W / 2, y: H * .5, vx: (Math.random() - .5) * W * .024, vy: -Math.random() * H * .034 - 4, r: Math.random() * 6, w: 10 + Math.random() * 16, c: C[i % 5] })); const s = performance.now(); let l = s; (function f(n) { const d = Math.min(3, (n - l) / 16.7); l = n; x.clearRect(0, 0, W, H); if (n - s > 3200) return; for (const p of P) { p.vy += .4 * d; p.x += p.vx * d; p.y += p.vy * d; p.r += .12 * d; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; const q = Math.abs(Math.cos(p.r * 2)); x.fillRect(-p.w / 2, -p.w * .3 * q, p.w, p.w * .6 * q); x.restore(); } requestAnimationFrame(f); })(s); }
addEventListener('keydown', e => { const O = ['script', 'fin', 'menu'].find(i => !$(i).hidden); if (O) { if (e.key === 'Escape') $(O).hidden = true; return; } if ([' ', 'Enter', 'ArrowRight', 'PageDown'].includes(e.key)) { if (e.repeat) return; if ((e.key === ' ' || e.key === 'Enter') && document.activeElement?.closest?.('button')) return; e.preventDefault(); main?.(); } else if (['ArrowLeft', 'PageUp', 'Escape'].includes(e.key) && cur) { e.preventDefault(); home(); } });
addEventListener('resize', lay); lay(); home(); requestAnimationFrame(frame);
self.PAL = { go, home, get at() { return { cur, phase, ready, gl: !!G, litv, L }; }, aim: (x, y) => { A = [x, y]; touched = true; } };
}
