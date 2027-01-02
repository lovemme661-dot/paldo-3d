// 화면 움직이기: 불러오기, 모형에서 내려오기, 트램 타기, 단추
'use strict';
(()=>{
const $=s=>document.querySelector(s),el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e.addEventListener(k.slice(2),a[k]):a[k]===true?e.setAttribute(k,''):a[k]!==false&&a[k]!=null&&e.setAttribute(k,a[k]);e.append(...c);return e};
const mem={get(k,d){try{const v=localStorage.getItem('rt_'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('rt_'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,qs=new URLSearchParams(location.search);
let lang=qs.get('lang')||mem.get('lang',(navigator.language||'ko').startsWith('ko')?'ko':'en');if(!TEXT[lang])lang='ko';
let T=TEXT[lang],R=null,E=null,gl=null,cv=$('#gl'),names=mem.get('names',true),info=mem.get('info',true),quality=mem.get('q','auto'),lightK='day',started=false,bare=false;
const msg=t=>{$('#msg').textContent=t;$('#msg').hidden=false};
// ---------- 글 넣기
function words(){T=TEXT[lang];document.documentElement.lang=lang;document.title=T.title;$('#title').textContent=T.title;document.querySelectorAll('.langbtn').forEach(b=>{b.textContent=T.other;b.setAttribute('aria-label',T.otherName)});
  $('#bInfo').textContent=T.info;$('#bFull').textContent=T.full;$('#bHide').textContent=T.hide;$('#bMore').textContent=T.more;$('#bShow').textContent=T.show;$('#tip').textContent=T.tip;recWords();$('#cardX').setAttribute('aria-label',T.close);
  $('#views').replaceChildren(...['seat','roof','fol','sky'].map(k=>el('button',{'data-v':k,onclick:()=>setView(k)},T.views[k])));
  $('#dots').replaceChildren(...ORDER.map((k,i)=>el('button',{style:`left:${i*10}%`,'data-i':i,onclick:()=>goStop(i),title:PLACE[k][lang][0]},lang==='en'&&DOT[k]||PLACE[k][lang][0])));
  $('#tags').replaceChildren(...ORDER.map(k=>el('div',{'data-k':k},el('i'),el('b',{onclick:()=>see(k)},PLACE[k][lang][0]))));tagEl=[...$('#tags').children];tagW=null;$('#me').title=T.dragMe;cardKey=null;passKey=null;sync()}
function setLang(l){lang=l;mem.set('lang',l);words();if($('#more').open)fillMore()}
const SP=[1,2,4],DOT={foro:'Forum',trevi:'Trevi',popolo:'Popolo',angelo:'Sant’Angelo',pietro:'St Peter’s',navona:'Navona'};
function sync(){if(!R)return;$('#playIcon').setAttribute('d',R.play&&!(R.hold>0&&R.o.wait)?'M7 5h4v14H7zM13 5h4v14h-4z':'M8 5v14l11-7z');$('#bPlay span').textContent=R.play&&!(R.hold>0&&R.o.wait)?T.pause:T.play;$('#bSpeed').textContent=`${T.speed} ${R.rate}×`;$('#bLight').textContent=T.light[lightK];$('#bInfo').classList.toggle('lit',info);$('#bInfo').setAttribute('aria-pressed',info);document.querySelectorAll('#views button').forEach(b=>{const o=b.dataset.v===R.view;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});back()}
// 돌아가기 단추: 하늘에서는 트램으로, 창가에서는 앞으로
function back(){const b=$('#bBack'),t=!R||!started||R.over?'':R.view==='sky'?T.back:R.man?T.front:'';if(b.textContent!==t)b.textContent=t;b.hidden=!t}
// ---------- 불러오기
const js=(f)=>new Promise((ok,no)=>{const s=el('script',{src:f});s.onload=()=>{s.remove();ok()};s.onerror=()=>no(Error(f));document.head.append(s)});
let meta,parts=[],tex,prog=0,ready=false;window.RT_META=m=>meta=m;window.RT_PART=(i,s)=>parts[i]=s;window.RT_TEX=t=>tex=t;
const bar=p=>{prog=Math.max(prog,p);$('#bar i').style.width=prog*100+'%';$('#loadText').textContent=prog<1?`${T.load} ${Math.round(prog*100)}%`:''};
const bytes=b=>{const s=atob(b),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a};
const rest=()=>new Promise(r=>setTimeout(r,0));
async function image([t,b]){const bl=new Blob([bytes(b)],{type:t});if(window.createImageBitmap)try{return await createImageBitmap(bl,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch{}const im=new Image();im.src=`data:${t};base64,${b}`;await im.decode();return im}
async function load(){
  bar(.02);
  await js('d/meta.js');bar(.06);let n=0;const tot=meta.parts+1;await Promise.all([js('a/tex.js').then(()=>bar(.06+.5*++n/tot)),...Array.from({length:meta.parts},(_,i)=>js(`d/g${i}.js`).then(()=>bar(.06+.5*++n/tot)))]);
  const ch=parts.map(bytes);parts=null;await rest();const ds=new DecompressionStream('deflate'),w=ds.writable.getWriter();(async()=>{for(const c of ch)await w.write(c);await w.close()})().catch(()=>{});
  const raw=new Uint8Array(meta.raw),rd=ds.readable.getReader();let o=0;for(;;){const{done,value}=await rd.read();if(done)break;raw.set(value,o);o+=value.length}bar(.66);
  const I={};for(const k in tex){I[k]=await image(tex[k])}tex=null;bar(.72);
  const A={alpha:false,antialias:false,depth:false,powerPreference:'high-performance',stencil:false};gl=cv.getContext('webgl2',A);if(!gl){msg(T.nogl);throw Error('webgl2')}
  const small=Math.min(screen.width,screen.height)<700||gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192;
  E=new Engine(gl,meta,raw,I,{shadow:quality==='low'||small?2048:4096,reflect:1,aniso:small?4:8},true);let i=0,t=performance.now();const tt=10+Object.keys(meta.m).length+Object.keys(meta.inst).length+1;
  for(const _ of E.work){i++;if(performance.now()-t>14){bar(.72+.26*i/tt);await rest();t=performance.now()}}
  for(const k in I)I[k].close&&I[k].close();R=new Ride(E,{auto:mem.get('auto',!calm),wait:mem.get('wait',false)});if(calm)R.play=false;R.wide=innerWidth<innerHeight?1.5:1;R.home();setLevel();size();
  // 첫 장면이 끊기지 않게, 쓰일 보기들을 한 번씩 미리 그려 둔다
  for(const v of['seat','fol','sky']){E.render(R.cam(v),cv.width,cv.height,0);gl.finish();await rest()}E.cut0();bar(1);ready=true}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();msg(T.lost)});
// ---------- 모형 전체에서 트램 자리로 내려가기
function enter(){if(started)return;started=true;$('#intro').classList.add('out');setTimeout(()=>$('#intro').remove(),900);document.body.classList.remove('intro');if(!mem.get('tip',0))setTimeout(()=>{$('#tip').hidden=false;tipT=setTimeout(()=>{$('#tip').hidden=true},9000)},calm?0:5200);
  // 하늘에서 내려다보다가 트램 자리로 내려간다
  R.view='seat';blend={from:R.cam('sky'),t:0,d:calm?.01:4.6,drop:1};sync()}
// ---------- 그리기
let blend=null,last=0,tagEl=[],tagW=null,cardKey=null,passKey=null,slow=0,fast=0,ema=16,warm=0,sdt=.016,level=0,lock=false,hov=null,tags={};
// 가볍게 하는 차례: 눈에 덜 띄는 것부터 줄이고, 선명함은 끝까지 지킨다
const LV=[{},{msaa:2},{msaa:2,dof:0},{msaa:2,dof:0,scale:.9},{msaa:2,dof:0,scale:.9,reflect:0},{msaa:2,dof:0,scale:.82,reflect:0,bloom:0}];
function setLevel(){const o=LV[quality==='high'?0:quality==='low'?5:level];Object.assign(E.q,{msaa:4,dof:1,reflect:1,bloom:1,scale:1},o)}
function size(){if(!gl||!E)return;let d=Math.min(devicePixelRatio||1,quality==='high'?2:1.5)*E.q.scale;const lim=quality==='high'?8.3e6:quality==='low'?1.3e6:2.4e6,px=innerWidth*innerHeight*d*d;if(px>lim)d*=Math.sqrt(lim/px);const w=Math.max(2,Math.round(innerWidth*d)),h=Math.max(2,Math.round(innerHeight*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(R)R.wide=innerWidth<innerHeight?1.5:1;tagW=null}
addEventListener('resize',size);
function tune(ms){if(quality!=='auto'||document.hidden||ms>300){warm=Math.min(warm,60);return}if(warm++<100)return;ema+=(ms-ema)*.05;if(ema>20.5){slow++;fast=0}else{slow=Math.max(0,slow-2);if(ema<17.4)fast++;else fast=0}
  if(slow>80&&level<LV.length-1){slow=0;warm=20;if(fast===-1)lock=true;level++;setLevel();size()}else if(fast>2400&&level>0&&!lock){fast=0;warm=20;lock=true;level--;setLevel();size()}}
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function mixCam(a,b,u,drop){const k=ease(u),d0=V3.norm(V3.sub(a.at,a.eye)),d1=V3.norm(V3.sub(b.at,b.eye));let e;const lz=(z)=>Math.exp(Math.log(a.eye[2]+4)*(1-z)+Math.log(b.eye[2]+4)*z)-4;
  if(drop){let q=ease(clamp(u*1.45,0,1)),z=ease(clamp(u*1.12-.12,0,1));if(drop<0){q=ease(clamp(u*1.3-.3,0,1));z=ease(clamp(u*1.25,0,1))}e=[a.eye[0]+(b.eye[0]-a.eye[0])*q,a.eye[1]+(b.eye[1]-a.eye[1])*q,lz(z)]}else e=V3.mix(a.eye,b.eye,k);
  const h0=Math.atan2(d0[1],d0[0]),h1=Math.atan2(d1[1],d1[0]),h=h0+wrapA(h1-h0)*k,p=Math.asin(clamp(d0[2],-1,1))*(1-k)+Math.asin(clamp(d1[2],-1,1))*k,L=(x,y)=>x+(y-x)*k,A=a.dof||[60,0,0,0],B=b.dof||[60,0,0,0];
  // 내려갈 때는 트램이 가까워질수록 앞이 잘리지 않게 한다
  const low=clamp(e[2]*.05+.1,.12,20);return{eye:e,at:[e[0]+Math.cos(h)*Math.cos(p),e[1]+Math.sin(h)*Math.cos(p),e[2]+Math.sin(p)],fov:L(a.fov,b.fov),near:Math.min(low,Math.max(a.near,b.near)),far:Math.max(a.far||6500,b.far||6500),stu:L(a.stu||0,b.stu||0),fog:a.fog||b.fog?L(a.fog||.00022,b.fog||.00022):undefined,dof:[Math.exp(L(Math.log(A[0]),Math.log(B[0]))),L(A[1],B[1]),L(A[2],B[2])*(1-.6*Math.sin(Math.PI*u)),L(A[3],B[3])]}}
let cur=null;
function frame(now){requestAnimationFrame(frame);const raw=now-last;last=now;const dt=Math.min(.1,raw/1000);
  if(!started){if(ready)enter();else return}
  if(document.hidden)return;if(raw>120)sdt=.016;else sdt+=(dt-sdt)*.18;R.step(sdt);if(R.arrive!=null){bell();sync()}if(R.left!=null){R.left=null;sync()}let c=R.cam();if(blend){blend.t+=sdt/blend.d;if(blend.t>=1)blend=null;else c=mixCam(blend.from,c,blend.t,blend.drop)}cur=c;
  E.render(c,cv.width,cv.height,now/1000);hover();hud(c);if(rec)film(now);hum();tune(raw)}
const PASS=[['pincio',1030,1290],['tevere1',1488,1560],['prati',1600,1880],['tevere2',2590,2650],['argentina',3610,3700],['marcello',3760,3860],['bocca',3890,3975],['circo',4030,4270]];
function hud(c){ // 작은 설명, 노선 위의 자리, 이름표
  const q=R.near(),sky=R.view==='sky',mk=sky?R.want.mark:null,on=sky?!!mk:q.d>-70&&q.d<34;if(sky&&mk){q.k=mk;q.i=ORDER.indexOf(mk)}const key=on&&info&&!R.over?q.k:null;if(key!==cardKey){cardKey=key;const k=$('#card');if(key){const p=PLACE[key],w=p[lang];$('#cName').textContent=w[0];$('#cIt').textContent=w[0]===p.it?'':p.it;$('#cText').textContent=w[1];$('#cSrc').textContent=`${T.src}: ${p.src[0]}`;$('#cSrc').href=p.src[1];k.hidden=true;void k.offsetWidth;k.hidden=false}else k.hidden=true;document.querySelectorAll('#dots button').forEach((b,i)=>b.classList.toggle('on',on&&ORDER[i]===q.k))}
  if(!info){const d=document.querySelector('#dots .on');const i=on?q.i:-1;if((d?+d.dataset.i:-1)!==i){d&&d.classList.remove('on');i>=0&&$('#dots').children[i].classList.add('on')}}
  const p=info&&!on&&!sky&&!R.over?PASS.find(a=>R.s>a[1]&&R.s<a[2]):null,pk=p?p[0]:null;if(pk!==passKey){passKey=pk;$('#pass').hidden=!pk;if(pk)$('#pass').textContent=T.passing[pk]}
  // 노선: 정류장 사이를 고르게 나눈 줄
  const S=R.stops;let i=0;for(let j=0;j<10;j++){if(R.dist(S[j].s,R.s)<R.dist(S[j].s,S[(j+1)%10].s)){i=j;break}}const f=R.dist(S[i].s,R.s)/R.dist(S[i].s,S[(i+1)%10].s);$('#me').style.left=(i+f)*10+'%';
  // 이름표: 겹치면 깃대를 올려 비켜선다
  const show=!bare&&!blend&&(sky&&names||R.over),W=innerWidth,H=innerHeight,L=[];if(!tagW&&started)tagW=tagEl.map(t=>t.lastChild.offsetWidth||90);
  tagEl.forEach((t,j)=>{const k=ORDER[j],vis=!bare&&!blend&&(show&&(!mk||k===mk||k===hov)||k===hov);const a=vis?M4.pt(E.vp,SEE[k].top):null;if(!a||a[3]<=0||Math.abs(a[0])>1.08||Math.abs(a[1])>1.15){if(t.style.visibility!=='hidden')t.style.visibility='hidden';tags[k]=0;return}L.push({t,k,j,x:(a[0]*.5+.5)*W,y:(.5-a[1]*.5)*H,z:a[3]})});
  L.sort((a,b)=>b.y-a.y);const B=[];shown=L;for(const o of L){const w=(tagW?tagW[o.j]:90)/2+4;let h=26;for(let n=0;n<12;n++){const c=B.find(b=>Math.abs(b.x-o.x)<b.w+w&&Math.abs(b.y-(o.y-h))<35);if(!c)break;h=o.y-c.y+35.5}B.push({x:o.x,y:o.y-h,w});const v=o.h=tags[o.k]=tags[o.k]?tags[o.k]+(h-tags[o.k])*.16:h;o.t.style.visibility='visible';o.t.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`;o.t.style.setProperty('--h',v.toFixed(1)+'px');o.t.style.zIndex=Math.round(9000-o.z);o.t.classList.toggle('hit',o.k===hov||o.k===mk)}}
// 손가락표가 명소 위에 오면 이름이 뜬다
let mx=-1,my=-1,moved=false;
function hover(){if(!moved||!cur)return;moved=false;let k=null;if(mx>=0&&!P.size&&!blend&&!R.over){k=R.pick(cur,mx/innerWidth*2-1,1-my/innerHeight*2,innerWidth/innerHeight,R.view!=='sky')}cv.classList.toggle('hand',!!k);hov=k==='tram'?null:k}
// ---------- 단추
let ride='seat';
function fly(f,d,drop){const a=cur||R.cam();f();blend={from:a,t:0,d:calm?.01:d,drop};hov=null;sync()}
function setView(v){if(!R||!started)return;const sky=R.view==='sky';if(v==='sky'){if(sky){R.home();sync();return}ride=R.view;fly(()=>{R.home();Object.assign(R.sky,R.want,{t:[...R.want.t]});R.view='sky'},2.4,-1);return}if(v===R.view){R.center();sync();return}fly(()=>{R.view=v;ride=v;R.center(true)},sky?2.6:1.1,sky?1:0)}
// 명소 하나를 가까이서 둘러보기
function see(k){if(!R||!started)return;if(R.view==='sky'){R.mark(k);sync();return}ride=R.view;fly(()=>{const a=cur;R.sky.az=Math.atan2(a.eye[1]-SEE[k].look[1],a.eye[0]-SEE[k].look[0]);R.mark(k);Object.assign(R.sky,R.want,{t:[...R.want.t]});R.view='sky'},2,-1)}
function goBack(){if(R.view==='sky')setView(ride);else{R.center();sync()}}
function goStop(i){if(!R||!started)return;if(R.view==='sky'){see(ORDER[i]);return}$('#fade').classList.add('on');setTimeout(()=>{R.go(i);blend=null;E.cut0();sync();requestAnimationFrame(()=>requestAnimationFrame(()=>$('#fade').classList.remove('on')))},calm?0:290)}
function toggle(){if(!R)return;if(R.hold>0&&R.o.wait){R.hold=0;R.play=true}else{R.play=!R.play;if(R.play&&R.hold>0)R.hold=Math.min(R.hold,.6)}sync()}
function speed(d){const i=SP.indexOf(R.rate);R.rate=typeof d==='number'?SP[clamp(i+d,0,2)]:SP[(i+1)%3];sync()}
function light(){lightK={day:'sunset',sunset:'morning',morning:'day'}[lightK];$('#fade').classList.add('on');setTimeout(()=>{E.light(lightK);sync();setTimeout(()=>$('#fade').classList.remove('on'),60)},calm?0:280)}
function setInfo(v){info=v;mem.set('info',v);cardKey=undefined;sync()}
function setBare(v){bare=v;document.body.classList.toggle('bare',v);$('#bShow').hidden=!v}
function full(){const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen()).catch(()=>{})}
$('#bPlay').onclick=toggle;$('#bSpeed').onclick=()=>speed();$('#bBack').onclick=goBack;$('#bLight').onclick=light;$('#bInfo').onclick=()=>setInfo(!info);$('#cardX').onclick=()=>setInfo(false);$('#bHide').onclick=()=>setBare(true);$('#bShow').onclick=()=>setBare(false);$('#bFull').onclick=full;$('#bFull').hidden=!document.fullscreenEnabled;$('#bMore').onclick=()=>{fillMore();$('#more').showModal()};document.querySelectorAll('.langbtn').forEach(b=>b.onclick=()=>setLang(lang==='ko'?'en':'ko'));
$('#more').addEventListener('click',e=>{if(e.target===$('#more'))$('#more').close()});
function fillMore(){const chk=(t,v,f,n)=>{const i=el('input',{type:'checkbox'});i.checked=v;i.onchange=()=>f(i.checked);return el('label',{class:'row'},el('span',{},t,...(n?[el('small',{},n)]:[])),i)};
  const seg=el('span',{class:'seg'},...['auto','high','low'].map(k=>el('button',{class:k===quality?'on':'','aria-pressed':k===quality,onclick:()=>{quality=k;mem.set('q',k);level=0;lock=false;warm=0;setLevel();const s=k==='low'?2048:4096;if(E.q.shadow!==s){E.q.shadow=s;E.sh&&E.sh.forEach(h=>{gl.deleteTexture(h.t);gl.deleteFramebuffer(h.f)});E.sh=null;E.dirty=true}size();fillMore()}},T.q[k])));
  $('#moreIn').replaceChildren(el('h2',{},T.more,el('button',{class:'x','aria-label':T.close,onclick:()=>$('#more').close()},'×')),
    chk(T.wait,R.o.wait,v=>{R.o.wait=v;mem.set('wait',v);sync()},T.waitNote),chk(T.stopAll,R.o.stop,v=>{R.o.stop=v;R.calc();if(!v&&R.hold>0)R.hold=.01}),chk(T.auto,R.o.auto,v=>{R.o.auto=v;mem.set('auto',v)}),chk(T.names,names,v=>{names=v;mem.set('names',v)}),chk(T.sound,snd.on,sound),el('div',{class:'row'},T.quality,seg),
    el('p',{},T.help),el('p',{},T.keys),el('h3',{},T.about),el('p',{},T.real),el('p',{},T.real2),el('p',{},T.made),el('h3',{},T.srcs),el('ul',{},...ORDER.map(k=>el('li',{},PLACE[k][lang][0]+': ',el('a',{href:PLACE[k].src[1],target:'_blank',rel:'noopener noreferrer'},PLACE[k].src[0])))),el('p',{},T.data))}
// ---------- 끌기, 확대, 자판
const P=new Map();let pin=0,tap=null,lastTap=0;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY,e.button]);cv.setPointerCapture(e.pointerId);pin=0;if(blend&&blend.drop===1&&blend.d>3)blend.d=Math.max(.1,blend.d*.3);tap=P.size===1&&e.button===0?{x:e.clientX,y:e.clientY,t:performance.now()}:null;hint()});
const off=e=>{const had=P.delete(e.pointerId);pin=0;if(!P.size)cv.classList.remove('drag');if(had&&tap&&e.type==='pointerup'&&performance.now()-tap.t<450)click(e.clientX,e.clientY);tap=null;moved=true};cv.addEventListener('pointerup',off);cv.addEventListener('pointercancel',off);
function click(x,y){if(!R||!started||blend||R.over)return;const n=performance.now(),two=n-lastTap<330;lastTap=two?0:n;const a=[cur,x/innerWidth*2-1,1-y/innerHeight*2,innerWidth/innerHeight],sky=R.view==='sky',k=R.pick(...a,!sky);if(k==='tram'){setView(ride);return}if(k){if(!(sky&&R.want.mark===k&&!two))see(k);return}if(two){if(!sky){R.center();sync()}else{const g=R.ground(...a);if(g){R.want.mark=null;R.want.fol=false;R.want.t=lim(g);R.want.d=Math.max(90,R.want.d*.5);sync()}}}}
const lim=t=>[clamp(t[0],-960,690),clamp(t[1],-700,700),clamp(t[2],-20,40)];
function pan(dx,dy){const k=R.want,c0=R.sky,f=k.d*2*Math.tan(SKYFOV/2)/innerHeight,c=Math.cos(c0.az),s=Math.sin(c0.az),u=dy*f/Math.max(.4,Math.sin(c0.el));k.fol=false;if(k.mark){k.mark=null;sync()}k.t=lim([k.t[0]+s*dx*f-c*u,k.t[1]-c*dx*f-s*u,k.t[2]])}
function zoom(f,x,y){if(!R||!started)return;if(R.view==='sky'){const k=R.want,d=clamp(k.d*f,k.mark?SEE[k.mark].r*1.7:70,2600),q=d/k.d;if(!k.mark&&x!==undefined&&cur&&q<1){const g=R.ground(cur,x/innerWidth*2-1,1-y/innerHeight*2,innerWidth/innerHeight);if(g)k.t=lim([k.t[0]+(g[0]-k.t[0])*(1-q)*.8,k.t[1]+(g[1]-k.t[1])*(1-q)*.8,k.t[2]])}k.d=d;if(k.mark&&d>SEE[k.mark].r*12){k.mark=null;sync()}}else if(R.view==='fol')R.tfd=clamp(R.tfd*f,18,38);else R.tfov=clamp(R.tfov*(1+(f-1)*.6),.5,1.35)}
cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;moved=true;const p=P.get(e.pointerId);if(!p||!R||!started)return;if(tap){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<5)return;tap=null;cv.classList.add('drag')}const dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(P.size===1&&!R.over){if(R.view==='sky'){if(p[2]===2||p[2]===1||e.shiftKey)pan(dx,dy);else{R.want.az-=dx*.0042;R.want.el=clamp(R.want.el+dy*.0036,.16,1.5)}}else{const k=R.fov/innerHeight*1.1,m=R.man;R.turn(dx*k,dy*k);if(!m)sync()}}
  p[0]=e.clientX;p[1]=e.clientY;if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(pin/d);pin=d;if(R.view==='sky')pan(dx/2,dy/2)}});
cv.addEventListener('pointerleave',()=>{mx=-1;moved=true});
cv.addEventListener('wheel',e=>{e.preventDefault();const m=e.deltaMode===1?33:1;zoom(Math.exp(clamp(e.deltaY*m,-130,130)*.0016),e.clientX,e.clientY)},{passive:false});
// ---------- 노선 위에서 트램 끌기: 모형을 위에서 보며 옮기고, 놓으면 다시 탄다
const ln=$('#line');let sc=null;
const at=x=>{const b=$('#rail').getBoundingClientRect(),f=clamp((x-b.left)/b.width,0,.9999)*10,i=Math.floor(f),S=R.stops;return S[i].s+(f-i)*R.dist(S[i].s,S[(i+1)%10].s)};
ln.addEventListener('pointerdown',e=>{if(!R||!started||e.button)return;sc={x:e.clientX,on:false,btn:e.target.closest('#dots button'),id:e.pointerId}});
addEventListener('pointermove',e=>{if(!sc||e.pointerId!==sc.id)return;if(!sc.on){if(Math.abs(e.clientX-sc.x)<5)return;sc.on=true;lift()}R.drag(at(e.clientX))});
function lift(){if(R.view==='sky'||R.over)return;fly(()=>{R.over='top'},.9,-1);document.body.classList.add('scrub')}
function land(){document.body.classList.remove('scrub');if(R.over)fly(()=>{R.over=null;R.center(true)},1.7,1)}
const end=e=>{if(!sc||e.pointerId!==sc.id)return;const q=sc;sc=null;if(q.on){R.s=R.scrub??R.s;R.drop();land();swallow=performance.now()}else if(!q.btn&&e.type==='pointerup'){lift();R.drag(at(e.clientX));setTimeout(()=>{if(!sc){R.drop();land()}},calm?0:950)}};let swallow=0;
addEventListener('pointerup',end);addEventListener('pointercancel',end);ln.addEventListener('click',e=>{if(performance.now()-swallow<80){e.stopPropagation();e.preventDefault()}},true);
// 처음 한 번만 짧은 도움말
let tipT=0;function hint(){const t=$('#tip');if(!t.hidden){t.hidden=true;mem.set('tip',1)}}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('#more').open||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(!started)return;
  const on=R.near(),i=R.view==='sky'&&R.want.mark?ORDER.indexOf(R.want.mark):on.i,mk=R.view==='sky'&&R.want.mark;const f={' ':()=>{if(e.target.tagName==='BUTTON')return 1;toggle()},'1':()=>setView('seat'),'2':()=>setView('roof'),'3':()=>setView('fol'),'4':()=>setView('sky'),arrowright:()=>goStop(mk?(i+1)%10:R.next()),arrowleft:()=>goStop((i+(!mk&&on.d>8?0:9))%10),arrowup:()=>speed(1),arrowdown:()=>speed(-1),c:goBack,h:()=>setBare(!bare),escape:()=>{if(bare)setBare(false);else if(R.view==='sky')goBack()},i:()=>setInfo(!info),l:()=>setLang(lang==='ko'?'en':'ko'),f:full,n:light,r:()=>{recOk&&record()},'+':()=>zoom(.88),'=':()=>zoom(.88),'-':()=>zoom(1.14)}[k];if(f&&f()!==1)e.preventDefault()});
// 손을 떼고 있으면 단추 줄이 옅어진다
let qt=0;const wake=()=>{document.body.classList.remove('quiet');clearTimeout(qt);qt=setTimeout(()=>{if(started)document.body.classList.add('quiet')},4500)};for(const t of['pointermove','pointerdown','keydown','wheel'])addEventListener(t,wake,{passive:true});wake();
// ---------- 녹화: 단추는 빼고, 그림과 설명만 영상 파일로
let rec=null,shown=[],clip=null;const recOk=!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream);
const saver=window.claude&&window.claude.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function recWords(){$('#bRec').hidden=!recOk;$('#bRec').title=T.recTitle;$('#bRec span').textContent=rec?`${T.recStop} ${mmss(rec.sec)}`:T.rec;$('#bRec').classList.toggle('live',!!rec);$('#bSave').textContent=T.save;$('#bDrop').textContent=T.drop;if(clip)$('#clipText').textContent=clip.note||`${T.clip} ${mmss(clip.sec)}, ${Math.max(.1,clip.b.size/1048576).toFixed(clip.b.size<1e7?1:0)}MB`;$('#clip').hidden=!clip}
function record(){if(rec){rec.m.state!=='inactive'&&rec.m.stop();return}if(!R||!started)return;
  const k=Math.min(1,1920/cv.width,1200/cv.height),c=document.createElement('canvas');c.width=Math.round(cv.width*k/2)*2;c.height=Math.round(cv.height*k/2)*2;const g=c.getContext('2d',{alpha:false}),st=c.captureStream(60),snd1=snd.on&&snd.out;
  if(snd1){const d=snd.c.createMediaStreamDestination();snd.out.connect(d);st.addTrack(d.stream.getAudioTracks()[0]);snd1.tape=d}
  const V=['avc1.64002A','avc1.640028','avc1.42E028'],M=snd1?[...V.flatMap(v=>[`video/mp4;codecs=${v},mp4a.40.2`,`video/mp4;codecs=${v},opus`]),'video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:[...V.map(v=>`video/mp4;codecs=${v}`),'video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  let m=null;for(const t of M){if(!MediaRecorder.isTypeSupported(t))continue;try{m=new MediaRecorder(st,{mimeType:t,videoBitsPerSecond:Math.round(c.width*c.height*6),audioBitsPerSecond:128000});break}catch{}}
  const fail=()=>{clip={b:new Blob([]),sec:0,note:T.recFail};recWords()};if(!m){fail();return}
  clip=null;const o=rec={m,c,g,t0:performance.now(),sec:0,parts:[]};m.ondataavailable=e=>e.data&&e.data.size&&o.parts.push(e.data);m.onerror=()=>{o.bad=true;if(m.state!=='inactive')m.stop()};
  m.onstop=()=>{rec=null;st.getTracks().forEach(t=>t.stop());if(snd1&&snd1.tape){try{snd.out.disconnect(snd1.tape)}catch{}snd1.tape=null}const mp4=/mp4/.test(m.mimeType||''),b=new Blob(o.parts,{type:mp4?'video/mp4':'video/webm'});if(!b.size){fail();return}const d=new Date(),n=x=>String(x).padStart(2,'0');clip={b,sec:o.sec,name:`rome-tram-${d.getFullYear()}${n(d.getMonth()+1)}${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}.${mp4?'mp4':'webm'}`};recWords();saveClip()};
  film(performance.now());try{m.start(1000)}catch{rec=null;fail();return}recWords()}
async function saveClip(){const k=clip;if(!k||!k.b.size)return;const d=await saver;try{if(d)await d.save({filename:k.name,data:k.b});else{const u=URL.createObjectURL(k.b),a=el('a',{href:u,download:k.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}}catch(e){if(clip===k&&!(e&&e.code==='declined'))k.note=T.saveFail}if(clip===k)recWords()}
// 한 장면을 영상 종이에 옮긴다: 그림 → 이름표 → 작은 설명 → 바뀔 때의 밝아짐
function film(now){const{c,g}=rec,W=c.width,H=c.height,q=Math.max(W/cv.width,H/cv.height),w=cv.width*q,h=cv.height*q;g.setTransform(1,0,0,1,0,0);g.drawImage(cv,(W-w)/2,(H-h)/2,w,h);const z=W/innerWidth,F=getComputedStyle(document.body).fontFamily;g.setTransform(z,0,0,z,0,0);g.textBaseline='alphabetic';g.textAlign='left';
  const box=(x,y,w,h,r,f,e)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fillStyle=f;g.fill();if(e){g.lineWidth=1;g.strokeStyle=e;g.stroke()}},txt=(t,x,y,f,c)=>{g.font=f+' '+F;g.shadowColor='#000c';g.shadowBlur=4*z;g.shadowOffsetY=z;g.fillStyle=c;g.fillText(t,x,y);g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0};
  if(!bare)for(const o of shown){if(o.t.style.visibility!=='visible')continue;const t=o.t.lastChild.textContent;g.font='800 16px '+F;const w=g.measureText(t).width+22,y=o.y-o.h;g.fillStyle='#fffaf0';g.fillRect(o.x-1,y,2,o.h);box(o.x-w/2,y-31,w,31,10,o.t.classList.contains('hit')?'#8a4a1f99':'#16211f66');txt(t,o.x-w/2+11,y-10,'800 16px','#fffaf0')}
  if(!bare&&!$('#card').hidden){const X=16,Y=16,CW=Math.min(290,innerWidth-32),L=[];let l='';g.font='15px '+F;for(const a of $('#cText').textContent.split(' ')){const t=l?l+' '+a:a;if(l&&g.measureText(t).width>CW-28){L.push(l);l=a}else l=t}L.push(l);box(X,Y,CW,62+L.length*22,14,'#16211f33','#fffaf02e');const n=$('#cName').textContent;txt(n,X+14,Y+30,'800 19px','#fffaf0');const nw=g.measureText(n).width;txt($('#cIt').textContent,X+22+nw,Y+30,'italic 13px','#fffaf0e6');L.forEach((t,i)=>txt(t,X+14,Y+54+i*22,'15px','#fffaf0'));txt($('#cSrc').textContent,X+14,Y+52+L.length*22,'12px','#fffaf0d0')}
  else if(!bare&&!$('#pass').hidden)txt($('#pass').textContent,16,34,'700 16px','#fffaf0');
  const f=+getComputedStyle($('#fade')).opacity;if(f>.01){g.globalAlpha=f;g.fillStyle='#e9e1d4';g.fillRect(0,0,innerWidth,innerHeight);g.globalAlpha=1}
  const s=(now-rec.t0)/1000;if(Math.floor(s)!==Math.floor(rec.sec)){rec.sec=s;recWords();if(s>1200)rec.m.stop()}else rec.sec=s}
$('#bRec').onclick=record;$('#bSave').onclick=saveClip;$('#bDrop').onclick=()=>{clip=null;recWords()};
// ---------- 소리: 모두 그 자리에서 계산한 소리
const snd={on:false};
function sound(v){snd.on=v;if(v&&!snd.c){const c=snd.c=new(window.AudioContext||window.webkitAudioContext)(),b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);let x=0;for(let i=0;i<d.length;i++){x=x*.985+(Math.random()*2-1)*.06;d[i]=x}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[d.length-4000+i]*(1-i/4000);snd.out=c.createGain();snd.out.connect(c.destination);const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=3-4000/c.sampleRate;snd.f=c.createBiquadFilter();snd.f.type='lowpass';snd.f.frequency.value=220;snd.g=c.createGain();snd.g.gain.value=0;s.connect(snd.f).connect(snd.g).connect(snd.out);s.start();snd.m=c.createOscillator();snd.m.type='triangle';snd.mg=c.createGain();snd.mg.gain.value=0;snd.m.connect(snd.mg).connect(snd.out);snd.m.start()}if(snd.c)v?snd.c.resume():snd.c.suspend()}
function hum(){if(!snd.on||!snd.c)return;const t=snd.c.currentTime,v=R.v;snd.g.gain.setTargetAtTime(Math.min(.5,v*.055),t,.15);snd.f.frequency.setTargetAtTime(160+v*55,t,.2);snd.m.frequency.setTargetAtTime(52+v*17,t,.1);snd.mg.gain.setTargetAtTime(v>.1?.012:0,t,.2)}
function bell(){if(!snd.on||!snd.c)return;for(const q of[0,.34])for(const[f,a]of[[1180,.09],[2790,.035],[4410,.014]]){const c=snd.c,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+q;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.connect(g).connect(snd.out);o.start(t);o.stop(t+1.4)}}
window.__rt={get R(){return R},get E(){return E},enter,setView,goStop,see,get state(){return{level,ema,started,blend,hov}}};
words();bar(0);requestAnimationFrame(t=>{last=t;frame(t)});
load().catch(e=>{console.error(e);if($('#msg').hidden)msg(window.DecompressionStream?T.fail:T.nogl)});
})();
