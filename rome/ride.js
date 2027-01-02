// 트램 몰기와 카메라 (화면과 상관없는 계산만)
'use strict';
const ORDER=['colosseo','foro','venezia','trevi','spagna','popolo','angelo','pietro','navona','pantheon'];
// 명소마다 이름표 꼭대기와 바라볼 곳(세계 좌표, 미터)
const SEE={colosseo:{top:[566,-388,44],look:[556,-384,17]},foro:{top:[310,-272,22],look:[300,-268,6]},venezia:{top:[219,-178,70],look:[219,-165,24]},trevi:{top:[226,128,31],look:[226,122,9]},spagna:{top:[262,333,54],look:[243,333,17]},popolo:{top:[-5,540,34],look:[-5,540,12]},angelo:{top:[-338,250,50],look:[-338,246,20]},pietro:{top:[-829,170,112],look:[-770,170,38]},navona:{top:[-123,25,30],look:[-123,28,9]},pantheon:{top:[32,-6,46],look:[31,18,13]}};
const BIG={colosseo:44,foro:42,venezia:34,trevi:17,spagna:26,popolo:22,angelo:30,pietro:58,navona:24,pantheon:22};for(const k in BIG)SEE[k].r=BIG[k];
const SKYFOV=.62;
const HOME={t:[-90,-85,-30],az:-1.66,el:.70,d:2150};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);return(a<0?a+2*Math.PI:a)-Math.PI};
class Ride{
  constructor(E,opt={}){this.E=E;this.N=E.N;this.stops=ORDER.map(k=>({k,s:E.meta.stops[k]}));this.o=Object.assign({dwell:7,wait:false,stop:true,auto:true},opt);this.v=0;this.a=0;this.rate=1;this.play=true;this.hold=0;this.at=-1;this.yaw=0;this.pit=0;this.uy=0;this.up=0;this.idle=99;this.fov=1.12;this.view='seat';this.man=false;this.tuy=this.tup=0;this.tfov=this.fov;this.scrub=null;
    this.sky={t:[...HOME.t],az:HOME.az,el:HOME.el,d:HOME.d,fol:false,mark:null};this.want={...this.sky,t:[...HOME.t]};this.fd=this.tfd=24;this.plan();this.s=this.stops[0].s-62;this.E.setTram(this.s)}
  plan(){ // 길의 굽은 만큼, 정류장 앞에서 미리 늦추는 빠르기 표
    const N=this.N,E=this.E,l=new Float32Array(N),h=[];for(let i=0;i<N;i++)h.push(E.at(i).h);for(let i=0;i<N;i++){const k=Math.abs(wrapA(h[(i+6)%N]-h[(i-6+N)%N]))/12;l[i]=Math.min(9.2,Math.sqrt(1.9/Math.max(k,1e-4)))}this.base=l;this.calc()}
  calc(){const N=this.N,l=Float32Array.from(this.base);if(this.o.stop)for(const q of this.stops)l[q.s%N]=0;for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const n=l[(i+1)%N];l[i]=Math.min(l[i],Math.sqrt(n*n+2*.62))}this.lim=l}
  dist(a,b){let d=(b-a)%this.N;if(d<0)d+=this.N;return d}
  near(){ // 가까운 정류장: {i, d} d<0 아직 앞에 있음
    let b=null;this.stops.forEach((q,i)=>{let d=this.dist(q.s,this.s);if(d>this.N/2)d-=this.N;if(!b||Math.abs(d)<Math.abs(b.d))b={i,d,k:q.k}});return b}
  next(){let b=0,m=1e9;this.stops.forEach((q,i)=>{const d=this.dist(this.s,q.s);if(i!==this.at&&d<m){m=d;b=i}});return b}
  go(i,far=46){const q=this.stops[(i+10)%10];this.s=((q.s-(this.play?far:0))%this.N+this.N)%this.N;this.v=this.play?4:0;this.a=0;this.hold=0;this.at=this.play?-1:(i+10)%10;this.yaw=0;this.pit=0;this.center(true);this.E.setTram(this.s);this.look(9)}
  center(now){this.man=false;this.tuy=this.tup=0;if(now)this.uy=this.up=0}
  // 손으로 둘러보기: 잡은 순간부터는 고개를 저절로 돌리지 않는다
  turn(dy,dp){if(!this.man){this.man=true}this.tuy=wrapA(this.tuy+dy);this.tup=clamp(this.tup+dp,-.95-this.pit,1-this.pit)}
  // 노선 위에서 끌기: 그 자리까지 부드럽게 달려간다
  drag(s){if(this.scrub===null)this.center();this.scrub=((s%this.N)+this.N)%this.N}
  drop(){if(this.scrub===null)return;this.s=(this.s+this.N)%this.N;this.scrub=null;this.v=this.play?3:0;this.a=0;this.hold=0;const q=this.near();this.at=Math.abs(q.d)<3?q.i:-1}
  home(){const w=this.want;w.t=[...HOME.t];w.el=HOME.el;w.d=HOME.d*(this.wide||1);w.az=this.sky.az+wrapA(HOME.az-this.sky.az);w.mark=null;w.fol=false}
  mark(k){const p=SEE[k],w=this.want,q=this.E.at(this.E.meta.stops[k]);w.mark=k;w.fol=false;w.t=[p.look[0],p.look[1],p.look[2]*.55];w.d=(p.r*3.3+46)*(this.wide||1);w.el=.50;const a=Math.atan2(q.y-p.look[1],q.x-p.look[0]);w.az=this.sky.az+wrapA(a-this.sky.az)}
  ease(dt){const r=1-Math.exp(-dt*9),f=1-Math.exp(-dt*5.5),k=this.sky,w=this.want;this.uy=wrapA(this.uy+wrapA(this.tuy-this.uy)*(1-Math.exp(-dt*16)));this.up+=(this.tup-this.up)*(1-Math.exp(-dt*16));this.fov+=(this.tfov-this.fov)*r;this.fd+=(this.tfd-this.fd)*r;k.az+=(w.az-k.az)*r;k.el+=(w.el-k.el)*r;k.d*=Math.exp(Math.log(w.d/k.d)*r);k.mark=w.mark;k.fol=w.fol;if(w.fol){const b=this.E.at(this.s);w.t=[b.x,b.y,b.z]}const o=this.E.at(this.s),z=1-Math.exp(-dt*6);if(!this.sp||!this.over)this.sp=[o.x,o.y,o.z];else{this.sp[0]+=(o.x-this.sp[0])*z;this.sp[1]+=(o.y-this.sp[1])*z;this.sp[2]+=(o.z-this.sp[2])*z}const g=w.fol?Math.max(f,.2):f;for(let i=0;i<3;i++)k.t[i]+=(w.t[i]-k.t[i])*g}
  start(){this.play=true;this.hold=0;this.at=-1}
  step(dt){ // 실제로 흐른 초
    this.idle+=dt;if(this.scrub!==null){let d=this.dist(this.s,this.scrub);if(d>this.N/2)d-=this.N;const m=d*(1-Math.exp(-dt*7));this.s=((this.s+m)%this.N+this.N)%this.N;this.v=0;this.arrive=null;this.E.setTram(this.s);this.look(dt*4);this.ease(dt);return}
    const n=Math.max(1,Math.ceil(dt*this.rate/.02)),h=dt*this.rate/n;this.arrive=null;
    for(let i=0;i<n;i++){
      if(this.hold>0){if(!this.play)break;if(!this.o.wait)this.hold-=h;if(this.hold<=0){this.hold=0;this.left=this.at}continue}
      let want=0;if(this.play){const s=this.s+.6,j=Math.floor(s)%this.N,f=s-Math.floor(s);want=this.lim[j]*(1-f)+this.lim[(j+1)%this.N]*f;if(this.at>=0&&this.dist(this.stops[this.at].s,this.s)<3)want=Math.max(want,1.2);else this.at=-1}
      const a=clamp((want-this.v)*2.2,-1.5,.75);this.a+=(a-this.a)*Math.min(1,h*4);if(want<this.v&&this.a>a)this.a=Math.max(a,this.a-h*6);this.v=Math.max(0,this.v+this.a*h);
      if(this.o.stop&&this.play&&this.at<0){const k=this.next(),d=this.dist(this.s,this.stops[k].s);if(d<2.2)this.v=Math.max(.16,Math.min(this.v,d*.9+.1));if(d<=Math.max(.04,this.v*h*1.05)){this.s=this.stops[k].s;this.v=0;this.a=0;this.hold=this.o.dwell;this.at=k;this.arrive=k;continue}}
      this.s=(this.s+this.v*h)%this.N}
    this.E.setTram(this.s);this.look(dt);this.ease(dt)}
  look(dt){ // 다가오는 명소 쪽으로 고개를 천천히
    if(this.man)return;let ty=0,tp=0;if(this.o.auto){const E=this.E,c=E.tram[0],e=E.seat().eye;const l=wrapA(E.at(this.s+30).h-c.h);ty=clamp(l*.45,-.34,.34);const q=this.near(),w=sm(-100,-45,q.d)*(1-sm(14,44,q.d));if(w>0){const p=SEE[q.k].look,a=wrapA(Math.atan2(p[1]-e[1],p[0]-e[0])-c.h),d=Math.hypot(p[0]-e[0],p[1]-e[1]);const k=w*(1-sm(1.95,2.6,Math.abs(a)));ty=ty*(1-k)+clamp(a,-1.72,1.72)*k;tp=clamp(Math.atan2(p[2]-e[2],d),-.1,.26)*k}}
    const r=1-Math.exp(-dt/1.15),m=dt*.55;this.yaw+=clamp((ty-this.yaw)*r,-m,m);this.pit+=clamp((tp-this.pit)*r,-m*.6,m*.6)}
  cam(view=this.over||this.view){const E=this.E;
    if(view==='top'){const p=this.sp,d=300;return{eye:[p[0],p[1]-d*.72,p[2]+d*.69],at:[...p],fov:.72,near:5,far:9000,fog:.00004,stu:1,dof:[d,12,3,.9]}}
    if(view==='seat'){const c=E.seat(this.yaw+this.uy,this.pit+this.up);return{...c,fov:this.fov,near:.12,pv:this.s+8,dof:[70,2.6,2.2,0]}}
    if(view==='roof'){const m=E.tram[0].m,x=7.1,z=4.35,e=[m[0]*x+m[8]*z+m[12],m[1]*x+m[9]*z+m[13],m[2]*x+m[10]*z+m[14]],h=E.tram[0].h+this.yaw+this.uy,p=this.pit*.8+this.up-.05;return{eye:e,at:[e[0]+Math.cos(h)*Math.cos(p),e[1]+Math.sin(h)*Math.cos(p),e[2]+Math.sin(p)],fov:this.fov,near:.3,pv:this.s+7,dof:[70,2.6,2.2,0]}}
    if(view==='fol'){const a=E.at(this.s-this.fd),b=E.at(this.s+7),e=[a.x,a.y,a.z+7.4],d=V3.norm(V3.sub([b.x,b.y,b.z+3.4],e)),h=Math.atan2(d[1],d[0])+this.uy+this.yaw*.35,p=Math.asin(d[2])+this.up;return{eye:e,at:[e[0]+Math.cos(h)*Math.cos(p),e[1]+Math.sin(h)*Math.cos(p),e[2]+Math.sin(p)],fov:Math.min(this.fov,1.12),near:.5,nowire:1,pv:this.s-this.fd,dof:[34,4,3.4,.6]}}
    const k=this.sky,ce=Math.cos(k.el),e=[k.t[0]+Math.cos(k.az)*ce*k.d,k.t[1]+Math.sin(k.az)*ce*k.d,k.t[2]+Math.sin(k.el)*k.d];if(e[2]<20)e[2]=20;return{eye:e,at:[...k.t],fov:SKYFOV,near:k.d>500?20:5,far:k.d>500?14000:9000,fog:.00004,stu:1,dof:[k.d,clamp(10+1500/k.d,10,20),clamp(1.5+900/k.d,1.8,6.5),.9]}}
  // 화면의 한 점에서 나가는 빛줄기
  ray(c,x,y,asp){const f=V3.norm(V3.sub(c.at,c.eye)),r=V3.norm(V3.cross(f,[0,0,1])),u=V3.cross(r,f),t=Math.tan(c.fov/2),d=[0,1,2].map(i=>f[i]+r[i]*x*t*asp+u[i]*y*t);return V3.norm(d)}
  // 누른 곳의 명소나 트램 찾기
  pick(c,x,y,asp,inside){const d=this.ray(c,x,y,asp);let b=null,m=inside?230:1e9;const hit=(p,r,k)=>{const q=V3.sub(p,c.eye),l=V3.dot(q,d);if(l<2||l>m)return;const o=V3.dot(q,q)-l*l;if(o<r*r){m=l;b=k}};for(const k of ORDER){const p=SEE[k].look,h=SEE[k].top[2];hit([p[0],p[1],Math.min(h*.4,SEE[k].r*.6)],Math.max(SEE[k].r*(k==='popolo'||k==='navona'?.55:.9),9+(inside?0:c.stu?this.sky.d*.009:0)),k)}
    if(!inside)for(const t of this.E.tram.slice(0,2)){const p=[t.m[12],t.m[13],t.m[14]+2],q=V3.sub(p,c.eye),l=V3.dot(q,d),o=V3.dot(q,q)-l*l,r=Math.max(8,l*.018);if(l>2&&o<r*r)return'tram'}return b}
  ground(c,x,y,asp){const d=this.ray(c,x,y,asp);if(d[2]>-.04)return null;const l=(8-c.eye[2])/d[2];return[c.eye[0]+d[0]*l,c.eye[1]+d[1]*l,8]}
}
if(typeof window==='undefined')globalThis.V3=require('./engine.js').V3;
if(typeof module!=='undefined')module.exports={Ride,HOME,ORDER,SEE,clamp,sm,wrapA};
