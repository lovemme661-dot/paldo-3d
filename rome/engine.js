// 로마 트램 디오라마 그리기 엔진 (WebGL2, 외부 라이브러리 없음)
// 세계 좌표: x 동쪽, y 북쪽, z 위쪽 (미터)
'use strict';
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm(a){const l=V3.len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const M4={mul(a,b){const r=new Float32Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s}return r},
  persp(f,as,n,fa){const t=1/Math.tan(f/2),r=new Float32Array(16);r[0]=t/as;r[5]=t;r[10]=(fa+n)/(n-fa);r[11]=-1;r[14]=2*fa*n/(n-fa);return r},
  ortho(l,r,b,t,n,f){const m=new Float32Array(16);m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);m[15]=1;return m},
  look(e,c,u){const z=V3.norm(V3.sub(e,c)),x=V3.norm(V3.cross(u,z)),y=V3.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1])},
  pt(m,p){const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,(m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14])/w,w]}};
const COMMON=`
uniform vec3 uEye,uSun,uSunC,uSkyT,uSkyH; uniform vec4 uMist; uniform highp sampler2D uEdge; uniform float uTime,uExpo,uStu;
vec3 skyc(vec3 d){float z=max(d.z,0.);float h=pow(1.-z,3.2);vec3 c=mix(uSkyT,uSkyH,h);float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,6.)*.035+pow(s,40.)*.06);return c;}
vec3 mist(vec3 d){return mix(uSkyH,skyc(vec3(d.xy,0.)),.5);}
vec3 fog(vec3 c,vec3 p){vec3 d=p-uEye;float l=length(d);d/=l;float f=1.-exp(-l*uMist.w*(1.-.72*clamp(uEye.z/260.,0.,1.)));return mix(c,mist(d),f*.85*(1.-uStu));}
vec3 studio(vec3 d){float a=.5+.5*dot(normalize(d.xy+1e-5),normalize(uSun.xy));return mix(vec3(.060,.052,.046),vec3(.20,.165,.135),exp(-abs(d.z)*5.)*(.35+.65*a*a));}
vec3 tone(vec3 c){c*=uExpo;vec3 x=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);x=clamp(x,0.,1.);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,.96);return pow(x,vec3(1./2.2));}
`;
const SHADOW=`
uniform highp sampler2DShadow uSh0,uSh1,uSh2; uniform mat4 uShM0,uShM1,uShM2; uniform vec4 uTram[2]; uniform vec4 uTramA[2]; uniform float uShTx,uDynS;
float sh1(highp sampler2DShadow s,vec3 q){vec2 o=vec2(uShTx);float a=0.;a+=texture(s,q+vec3(-.6*o.x,-.9*o.y,0.));a+=texture(s,q+vec3(.9*o.x,-.5*o.y,0.));a+=texture(s,q+vec3(.5*o.x,.9*o.y,0.));a+=texture(s,q+vec3(-.9*o.x,.6*o.y,0.));return a*.25;}
float tramSh(vec3 p){float s=1.;for(int i=0;i<2;i++){vec3 d=p-uTram[i].xyz;if(dot(d.xy,d.xy)>420.)continue;vec2 a=uTramA[i].xy;vec3 q=vec3(dot(d.xy,a),dot(d.xy,vec2(-a.y,a.x)),d.z);vec3 r=vec3(dot(uSun.xy,a),dot(uSun.xy,vec2(-a.y,a.x)),uSun.z);vec3 b=uDynS>.5?vec3(4.6,1.1,1.25):vec3(5.1,1.2,1.45);vec3 iv=1./(r+vec3(1e-4));vec3 t0=(-b-q)*iv,t1=(b-q)*iv;vec3 mn=min(t0,t1),mx=max(t0,t1);float tn=max(max(mn.x,mn.y),max(mn.z,0.)),tf=min(mx.x,min(mx.y,mx.z));s*=1.-smoothstep(0.,.5,tf-tn);}return s;}
float sh2(vec3 q){float a=0.;vec2 o=vec2(1./2048.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=texture(uSh2,q+vec3(vec2(i,j)*o*1.25,0.));return a/9.;}
float shadow(vec3 p,vec3 n){vec3 g=(uShM2*vec4(p+n*.035+uSun*.03,1.)).xyz*.5+.5;vec2 e=abs(g.xy-.5);float k=smoothstep(.49,.44,max(e.x,e.y));if(k>=1.)return sh2(g);float m=1.;vec3 q=p+n*.09+uSun*.05;vec4 a=uShM0*vec4(q,1.);vec4 b=uShM1*vec4(q,1.);vec3 u=a.xyz*.5+.5,v=b.xyz*.5+.5;float s=1.;
 if(all(greaterThan(u.xy,vec2(.004)))&&all(lessThan(u.xy,vec2(.996))))s=sh1(uSh0,u);else if(all(greaterThan(v.xy,vec2(.004)))&&all(lessThan(v.xy,vec2(.996))))s=sh1(uSh1,v);
 return k>0.?mix(s,sh2(g),k):s;}
`;
const FS_MAIN=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 vP;in vec3 vN;in vec2 vU;in vec4 vC;in vec3 vA;flat in int vM;
uniform sampler2DArray uAlb,uNrm;uniform sampler2D uGL;uniform vec4 uWb;uniform float uLand,uDyn,uDetail;uniform vec3 uProbe;
out vec4 o;
${COMMON}${SHADOW}
void main(){
 vec3 n=normalize(vN);int l=vM;float d=length(vP-uEye);
 vec3 t=abs(n.z)>.998?vec3(1,0,0):normalize(vec3(-n.y,n.x,0.));vec3 b=cross(n,t);
 vec3 alb;vec4 tx=texture(uAlb,vec3(vU,float(l)));vec3 nm=texture(uNrm,vec3(vU,float(l))).xyz;
 vec3 c=vC.rgb;float gl=vC.a;
 if(l==12){float sat=max(tx.r,max(tx.g,tx.b))-min(tx.r,min(tx.g,tx.b));float dk=step(dot(tx.rgb,vec3(.333)),.36);float k=max(smoothstep(.03,.06,sat),dk*step(.95,nm.z));vec3 a=tx.rgb*2.;alb=mix(a*c,tx.rgb*1.25,k);gl=max(gl,step(.95,nm.z)*.85);nm.z=mix(nm.z,.5,step(.95,nm.z));}
 else{alb=tx.rgb*2.*c;float mv=texture(uAlb,vec3(vU*.137+.31,10.)).r;alb*=.93+.14*mv;if(l==4||l==5||l==6||l==7||l==11){vec2 w=mat2(.8,.6,-.6,.8)*vU;float m2=texture(uAlb,vec3(w*.29,float(l))).r,m3=texture(uAlb,vec3(w*.043+.5,10.)).r;float far=smoothstep(9.,65.,d);alb=mix(alb,c,far*.94);alb*=(.90+.20*m2)*(.90+.20*m3);}}
 alb=pow(max(alb,vec3(0.)),vec3(2.2));if(l==1||l==8)alb*=.80;else if(l==0)alb*=.92;
 float ds=uDetail*(1.-smoothstep(14.,75.,d)*.95);vec2 nx=(nm.xy*2.-1.)*ds;vec3 N=normalize(n+t*nx.x+b*nx.y);
 vec3 amb=vA;
 if(uLand>.5){amb=texture(uGL,(vP.xy-uWb.xy)/(uWb.zw-uWb.xy)).rgb;amb=amb*amb*1.5;}
 if(uDyn>.5)amb=uProbe*(vA*.9+.10)+vec3(.045,.042,.038);
 float cav=mix(1.,.55+nm.z*.9,.8);amb*=cav*(.82+.18*N.z+.18*(dot(N,n)-1.)*3.);
 float ndl=max(dot(N,uSun),0.)*smoothstep(-.02,.08,dot(n,uSun));float s=ndl>0.?shadow(vP,n):0.;s*=tramSh(vP);
 vec3 L=amb*1.06+uSunC*ndl*s*min(cav,1.);
 vec3 col=alb*L;
 if(gl>.02){vec3 v=normalize(uEye-vP);vec3 r=reflect(-v,N);float f=.04+.96*pow(1.-max(dot(N,v),0.),5.);float hh=max(dot(N,normalize(v+uSun)),0.);vec3 env=r.z>0.?skyc(r):mix(uSkyH*.35,vec3(.12,.11,.09),min(-r.z*3.,1.));float oc=clamp(dot(amb,vec3(.5)),.15,1.);col+=(env*f*1.6*oc+uSunC*s*pow(hh,40.+gl*260.)*(.15+gl*1.6)*f*6.)*gl;}
 o=vec4(tone(fog(col,vP)),uDyn>.5?0.:1.);}
`;
const VS_STATIC=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=3) in vec4 aC;layout(location=4) in vec4 aA;
uniform mat4 uVP;uniform vec3 uOrg;uniform mat4 uMdl;uniform float uUseM,uUs;
out vec3 vP;out vec3 vN;out vec2 vU;out vec4 vC;out vec3 vA;flat out int vM;
void main(){vec3 p=aP/150.+uOrg;vec3 n=aN.xyz;n=mix(n,n-256.,step(128.,n));n/=127.;if(uUseM>.5){p=(uMdl*vec4(p,1.)).xyz;n=mat3(uMdl)*n;}vP=p;vN=n;vU=aU*uUs;vC=aC;vA=aA.rgb*aA.rgb*1.5;int m=int(aN.w+.5);vM=m>=64?m-64:m;gl_Position=uVP*vec4(p,1.);}
`;
const INST=`
layout(location=5) in vec4 iP;layout(location=6) in vec3 iS;layout(location=7) in vec3 iT;layout(location=8) in vec3 iA;
`;
const VS_INST=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=3) in vec4 aC;layout(location=4) in vec4 aA;
${INST}
uniform mat4 uVP;uniform vec3 uOrg,uEye;uniform float uTime;uniform float uCut;
out vec3 vP;out vec3 vN;out vec2 vU;out vec4 vC;out vec3 vA;flat out int vM;
void main(){vec3 p=(aP/150.+uOrg)*iS;vec3 n=aN.xyz;n=mix(n,n-256.,step(128.,n));n=normalize(n/127./iS);float c=cos(iP.w),s=sin(iP.w);vP=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z)+iP.xyz;vN=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);vU=aU/256.;int m=int(aN.w+.5);vC=aC;if(m>=64){vC.rgb*=iT;m-=64;}vM=m;vA=aA.rgb*aA.rgb*1.5*iA;gl_Position=uVP*vec4(vP,1.);if(uCut>0.&&distance(iP.xyz,uEye)>=uCut)gl_Position=vec4(2.,2.,2.,1.);}
`;
const VS_LEAF=`#version 300 es
precision highp float;
layout(location=0) in vec2 aQ;layout(location=1) in vec3 cP;layout(location=2) in vec3 cN;layout(location=3) in vec2 cS;
${INST}
uniform mat4 uVP;uniform float uTime,uKind;
out vec3 vP;out vec3 vN;out vec2 vU;out vec3 vA;out float vSh;
void main(){float c=cos(iP.w),s=sin(iP.w);vec3 q=cP*iS;vec3 p=vec3(c*q.x-s*q.y,s*q.x+c*q.y,q.z)+iP.xyz;vec3 n=vec3(c*cN.x-s*cN.y,s*cN.x+c*cN.y,cN.z);float h=fract(sin(dot(cP,vec3(12.9,78.2,37.7)))*43758.5);float a=h*6.283;
 vec3 u=normalize(cross(n,vec3(cos(a),sin(a),.35)));vec3 v=cross(n,u);vec3 tl=normalize(n+vec3(cos(a*3.),sin(a*5.),0.)*.55);u=normalize(u-tl*dot(u,tl));v=cross(tl,u);
 p+=(u*aQ.x+v*aQ.y)*cS.x*iS.x*.62;p.xy+=.012*sin(uTime*.6+iP.x*.3+iP.y*.2);vP=p;vN=n;vU=vec2((aQ.x*.5+.5+uKind)*.5,aQ.y*.5+.5);vSh=cS.y;vA=iA;gl_Position=uVP*vec4(p,1.);}
`;
const FS_LEAF=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vP;in vec3 vN;in vec2 vU;in vec3 vA;in float vSh;uniform sampler2D uLeaf;uniform float uKind;out vec4 o;
${COMMON}${SHADOW}
void main(){vec4 t=texture(uLeaf,vU);vec2 tz=vec2(textureSize(uLeaf,0));vec2 dx=dFdx(vU*tz),dy=dFdy(vU*tz);float ml=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));t.a*=1.+ml*.22;float w=fwidth(t.a);float a=clamp((t.a-.42)/max(w,.02)+.5,0.,1.);if(a<.02)discard;
 vec3 n=normalize(vN);vec3 c=uKind<.5?vec3(.085,.120,.045):vec3(.135,.175,.055);c*=mix(.35+t.r*1.9,1.05,smoothstep(12.,70.,length(vP-uEye))*.85);float s=shadow(vP+n*.5,n);float d=dot(n,uSun);float w2=max((d+.35)/1.35,0.);vec3 v=normalize(vP-uEye);float tr=pow(max(dot(v,uSun),0.),4.)*.55;
 vec3 col=c*(vA*vSh*1.25+uSunC*s*(w2*w2*.95+tr*.8)*(.35+.65*vSh));col+=uSunC*s*.010*max(d,0.);o=vec4(tone(fog(col,vP)),a);}
`;
const VS_DEP=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec3 uOrg;void main(){gl_Position=uVP*vec4(aP/150.+uOrg,1.);}`;
const VS_DEPI=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;${INST}uniform mat4 uVP;uniform vec3 uOrg;void main(){vec3 p=(aP/150.+uOrg)*iS;float c=cos(iP.w),s=sin(iP.w);gl_Position=uVP*vec4(vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z)+iP.xyz,1.);}`;
const FS_DEP=`#version 300 es
precision highp float;void main(){}`;
const FS_DEPL=`#version 300 es
precision highp float;in vec2 vU;in vec3 vP;in vec3 vN;in vec3 vA;in float vSh;uniform sampler2D uLeaf;void main(){if(texture(uLeaf,vU).a<.45)discard;}`;
const VS_SKY=`#version 300 es
precision highp float;out vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p;gl_Position=vec4(p,.99999,1.);}`;
const FS_SKY=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 q;uniform mat4 uInv;uniform sampler2DArray uAlb;out vec4 o;
${COMMON}
void main(){vec4 a=uInv*vec4(q,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);vec3 c;
 if(d.z<.0)c=mist(d);else{c=skyc(d);float z=d.z+.06;vec2 u=d.xy/z*.045+uTime*.00035;float f=texture(uAlb,vec3(u,10.)).r*1.1+texture(uAlb,vec3(u*2.7+.3,10.)).r*.55+texture(uAlb,vec3(u*7.1+.7,0.)).r*.3;float m=smoothstep(.98,1.22,f)*smoothstep(.02,.22,d.z)*.62;float e=texture(uAlb,vec3(u*1.02+uSun.xy*.012,10.)).r;vec3 cl=uSkyH*.95+uSunC*(.22+.25*clamp((.55-e)*3.,-.5,1.));c=mix(c,cl,m);float s=max(dot(d,uSun),0.);c+=uSunC*(smoothstep(.99988,.99996,s)*8.+pow(s,900.)*.5);c=mix(mist(d),c,smoothstep(0.,.10,d.z));}
 c=mix(c,studio(d),uStu);o=vec4(tone(c),1.);}`;
const FS_WATER=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 vP;in vec3 vN;in vec2 vU;in vec4 vC;in vec3 vA;flat in int vM;uniform sampler2DArray uNrm;uniform sampler2D uRef;uniform float uHasRef;uniform vec2 uRes;out vec4 o;
${COMMON}${SHADOW}
void main(){float pool=step(.5,vC.a);vec2 u=vP.xy*mix(.05,.35,pool);float t=uTime*mix(.018,.05,pool);vec2 a=texture(uNrm,vec3(u+vec2(t,t*.6),10.)).xy+texture(uNrm,vec3(u*2.3+vec2(-t*.8,t*1.1),10.)).xy-1.;float d=length(vP-uEye);a*=mix(.55,.7,pool)/(1.+d*.006);vec3 N=normalize(vec3(a,1.));vec3 v=normalize(uEye-vP);float f=.025+.975*pow(1.-max(dot(N,v),0.),5.);
 vec3 r=reflect(-v,N);r.z=abs(r.z);vec3 env=skyc(r);if(uHasRef>.5&&pool<.5){vec2 s=gl_FragCoord.xy/uRes+N.xy*.045;vec3 q=texture(uRef,clamp(s,.002,.998)).rgb;env=q*q*1.9;}
 float s=shadow(vP,vec3(0,0,1))*tramSh(vP);vec3 deep=mix(vec3(.070,.092,.052),vec3(.10,.24,.25),pool);vec3 col=deep*(uSkyH*.55+uSunC*s*uSun.z*.55)*mix(1.,1.15,pool);col=mix(col,env,clamp(f*1.15+.05,0.,1.));float h=max(dot(N,normalize(v+uSun)),0.);col+=uSunC*s*pow(h,420.)*2.2;o=vec4(tone(fog(col,vP)),1.);}`;
const VS_FX=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aU;uniform mat4 uVP;out vec3 vP;out vec3 vU;void main(){vP=aP;vU=aU;gl_Position=uVP*vec4(aP,1.);}`;
const FS_FX=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vP;in vec3 vU;uniform sampler2DArray uAlb;out vec4 o;
${COMMON}
void main(){float a=texture(uAlb,vec3(vU.x*.9,vU.y*.22-uTime*.55,13.)).r+texture(uAlb,vec3(vU.x*2.1+.3,vU.y*.4-uTime*.9,0.)).r*.6;float e=smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x);float k=smoothstep(.55,1.15,a)*e*vU.z;vec3 c=uSkyH*.75+uSunC*.22;o=vec4(tone(fog(c,vP)),k*.8);}`;
const FS_WIRE=`#version 300 es
precision highp float;in vec3 vP;in vec3 vU;out vec4 o;
${COMMON}
void main(){o=vec4(tone(fog(vec3(.02),vP)),vU.x);}`;
const VS_WIRE=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aU;uniform mat4 uVP;uniform vec3 uEye;uniform float uPx;out vec3 vP;out vec3 vU;
void main(){float d=length(aP-uEye);float w=.014;float mn=d*uPx*1.1;float k=min(1.,w/mn*1.6);w=max(w,mn);vec3 t=normalize(aU);vec3 s=normalize(cross(t,aP-uEye));vP=aP+s*w*(float(gl_VertexID&1)*2.-1.)*.5;vU=vec3(k*.9);gl_Position=uVP*vec4(vP,1.);}`;

const SPL=.12,CUT=44,JIT=[[0,-.33],[-.5,.33],[.5,-.78],[-.75,-.11],[.25,.55],[-.25,-.55],[.75,.11],[-.875,.77]];
const LAY=['winO','winC','win2','win3','win0','winG','winP','shop','door'];
const VS_BK=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=3) in vec4 aC;layout(location=4) in vec4 aA;uniform vec3 uOrg;uniform vec4 uBx;out vec2 vU;out vec4 vC;out float vO;flat out int vM;out float vL;
void main(){vec3 p=aP/150.+uOrg;int m=int(aN.w+.5);vM=m;vU=aU/256.;vC=aC;vO=aA.r*aA.r*1.5;vec3 n=aN.xyz;n=mix(n,n-256.,step(128.,n))/127.;vL=.80+.2*max(-n.y,0.)+.12*n.z;gl_Position=vec4((p.x-uBx.x)/(uBx.y-uBx.x)*2.-1.,(p.z-uBx.z)/(uBx.w-uBx.z)*2.-1.,p.y*.4,1.);}`;
const FS_BK=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;in vec2 vU;in vec4 vC;in float vO;in float vL;flat in int vM;uniform sampler2DArray uAlb;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
void main(){int l=vM>=64?vM-64:vM;vec3 t=texture(uAlb,vec3(vU,float(l))).rgb*2.*vC.rgb;a=vec4(clamp(t,0.,1.),1.);b=vec4(vM>=64?1.:0.,vC.a,clamp(vO*vL,0.,1.),1.);}`;
const VS_FAR=`#version 300 es
precision highp float;layout(location=0) in vec2 aQ;
${INST}
layout(location=9) in float iL;uniform mat4 uVP;uniform vec3 uEye;uniform float uCut;uniform vec4 uB[9];out vec3 vP;out vec3 vN;out vec3 vU;out vec3 vT;out vec3 vA;
void main(){vec4 b=uB[int(iL+.5)];vec2 q=aQ*.5+.5;vec3 p=vec3(mix(b.x,b.y,q.x)*iS.x,-.10,mix(b.z,b.w,q.y)*iS.z);float c=cos(iP.w),s=sin(iP.w);vP=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z)+iP.xyz;vN=vec3(s,-c,0.);vU=vec3(q,iL);vT=iT;vA=iA;gl_Position=uVP*vec4(vP,1.);if(distance(iP.xyz,uEye)<uCut||dot(uEye-vP,vN)<0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FS_FAR=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;in vec3 vP;in vec3 vN;in vec3 vU;in vec3 vT;in vec3 vA;uniform sampler2DArray uWa,uWm;out vec4 o;
${COMMON}${SHADOW}
void main(){vec4 a=texture(uWa,vU),m=texture(uWm,vU);if(a.a<.04)discard;float k=1./max(a.a,.01);vec3 c=a.rgb*k;m*=k;c=pow(mix(c,c*vT,m.r),vec3(2.2));vec3 n=normalize(vN);float d=max(dot(n,uSun),0.);float s=d>0.?shadow(vP,n):0.;s*=tramSh(vP);vec3 col=c*(vA*1.06*m.b+uSunC*d*s*min(1.,.45+m.b*.6));
 if(m.g>.02){vec3 v=normalize(uEye-vP);vec3 r=reflect(-v,n);float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 env=r.z>0.?skyc(r):uSkyH*.3;col+=env*f*1.6*clamp(dot(vA,vec3(.5)),.15,1.)*m.g;}
 o=vec4(tone(fog(col,vP)),clamp((a.a-.1)*1.25,0.,1.));}`;
const VS_TBL=`#version 300 es
precision highp float;uniform mat4 uVP;out vec3 vP;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vP=vec3(q*9000.,-52.);gl_Position=uVP*vec4(vP,1.);}`;
const FS_TBL=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vP;uniform sampler2DArray uAlb;out vec4 o;
${COMMON}
float ed(vec2 p){vec2 u=(p-uMist.xy)/uMist.z*.5+.5;vec2 c=clamp(u,0.,1.);return (texture(uEdge,c).r-.5)*660.-length(u-c)*uMist.z*2.;}
void main(){float d=-ed(vP.xy)-19.;d=max(d,0.);vec2 w=vP.xy*mat2(.94,.34,-.34,.94);float pl=floor(w.y/240.);float gr=texture(uAlb,vec3(w.x*.0009+pl*.37,w.y*.008,13.)).r+texture(uAlb,vec3(w.x*.003+pl*.71,w.y*.022,13.)).r*.5;float sm=abs(fract(w.y/240.)-.5);float pv=mix(.7,1.,smoothstep(.5,.492,sm))*(.93+.14*fract(pl*.618));
 vec3 c=mix(vec3(.66,.56,.45)*(.80+.27*gr),vec3(.205,.145,.108)*(.66+.50*gr),uStu)*pv;c*=c*1.35;
 vec2 o2=uSun.xy/uSun.z*26.;float sh=smoothstep(-8.,14.,-ed(vP.xy+o2)-4.);float ao=1.-.55*exp(-d/24.)-.25*exp(-d/110.);float l=length(vP.xy-uMist.xy);vec3 col=c*(uSkyH*.62*ao+uSunC*uSun.z*.62*sh);
 vec3 st=col*(.10+1.25*exp(-l*l/1.5e6));vec3 v=normalize(uEye-vP);float f=pow(1.-max(v.z,0.),5.);st+=vec3(.32,.28,.24)*f*.35*exp(-l*l/6e6);
 col=mix(mix(col,mist(normalize(vP-uEye)),smoothstep(1300.,3600.,l)),mix(st,studio(normalize(vP-uEye)),smoothstep(1900.,5200.,l)),uStu);o=vec4(tone(col),1.);}`;
// ---------- 마무리: 여러 장면을 겹쳐 떨림 없애기, 모형 사진 같은 초점, 은은한 빛 번짐
const PQ=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 q;out vec4 o;
`;
const VS_Q=`#version 300 es
precision highp float;out vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS_TAA=PQ+`uniform sampler2D uC,uD,uHi;uniform mat4 uIW,uPW,uIT,uPT;uniform vec2 uPx;uniform float uRs,uOn;
vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 rg(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
vec3 cat(vec2 u){vec2 s=u/uPx,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(c-1.)*uPx,t3=(c+2.)*uPx,t1=(c+w2/w)*uPx;vec3 r=texture(uHi,vec2(t1.x,t1.y)).rgb*w.x*w.y;float a=w.x*w.y;r+=texture(uHi,vec2(t0.x,t1.y)).rgb*w0.x*w.y;a+=w0.x*w.y;r+=texture(uHi,vec2(t3.x,t1.y)).rgb*w3.x*w.y;a+=w3.x*w.y;r+=texture(uHi,vec2(t1.x,t0.y)).rgb*w.x*w0.y;a+=w.x*w0.y;r+=texture(uHi,vec2(t1.x,t3.y)).rgb*w.x*w3.y;a+=w.x*w3.y;return max(r/a,0.);}
void main(){vec3 c=texture(uC,q).rgb;if(uOn<.5){o=vec4(c,1.);return;}float d=2.;vec2 b=q;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){if(i*j!=0)continue;vec2 u=q+vec2(i,j)*uPx;float e=texture(uD,u).r;if(e<d){d=e;b=u;}}
 bool tr=texture(uC,b).a<.5;float z=uRs>0.?(tr?d/uRs:(d-uRs)/(1.-uRs)):d;vec4 p=(tr?uIT:uIW)*vec4(q*2.-1.,z*2.-1.,1.);p/=p.w;vec4 h=(tr?uPT:uPW)*p;vec2 u=h.xy/h.w*.5+.5;
 vec3 m=vec3(0.),m2=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 e=yc(texture(uC,q+vec2(i,j)*uPx).rgb);m+=e;m2+=e*e;}m/=9.;vec3 sg=sqrt(max(m2/9.-m*m,0.));
 if(h.w<=0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))){o=vec4(rg(m),1.);return;}
 vec3 y=yc(cat(u));vec3 v=(y-m)/max(sg*1.35+.002,1e-4);float a=max(max(abs(v.x),abs(v.y)),abs(v.z));if(a>1.)y=m+(y-m)/a;float mv=length((u-q)/uPx);float k=mix(.055,.13,clamp(mv*.06,0.,1.));float al=texture(uC,q).a;if(al>.02&&al<.98)k=max(k,.16);o=vec4(rg(mix(y,yc(c),k)),1.);}`;
const FS_PRE=PQ+`uniform sampler2D uC,uD;uniform vec2 uPx;uniform vec4 uF;uniform float uRs;uniform vec2 uNF;
float lin(float d,float a){if(a<.5)return -1.;float z=uRs>0.?(d-uRs)/(1.-uRs):d;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));}
void main(){vec3 c=texture(uC,q).rgb;float d=texture(uD,q).r;float z=lin(d,uRs>0.&&d<uRs?0.:1.);float k=z<0.?0.:clamp((z-uF.x)/z*uF.y,-uF.z*uF.w,uF.z);o=vec4(c,k/16.+.5);}`;
const FS_BOK=PQ+`uniform sampler2D uC;uniform vec2 uPx;void main(){vec4 c=texture(uC,q);float k=(c.a-.5)*16.;float R=abs(k);vec3 s=c.rgb;float w=1.;float mx=R;for(int i=0;i<18;i++){float f=sqrt((float(i)+.6)/18.),a=float(i)*2.39996;vec2 v=vec2(cos(a),sin(a))*f*7.;vec4 t=texture(uC,q+v*uPx);float kt=(t.a-.5)*16.;float r=f*7.;float g=kt<0.?abs(kt):min(abs(kt),max(R,.0)+.0);float e=smoothstep(r-1.,r+1.,max(g,0.));if(kt>=0.&&k>=0.)e=smoothstep(r-1.,r+1.,min(R,abs(kt)));s+=t.rgb*e;w+=e;mx=max(mx,kt<0.?abs(kt)*e:0.);}o=vec4(s/w,mx/16.);}`;
const FS_BLM=PQ+`uniform sampler2D uC;uniform vec2 uPx;uniform float uTh;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);vec3 c=texture(uC,q+uPx*float(i)).rgb;if(uTh>0.)c*=smoothstep(uTh,1.,max(c.r,max(c.g,c.b)));s+=c*g;w+=g;}o=vec4(s/w,1.);}`;
const FS_FIN=PQ+`uniform sampler2D uC,uB,uG;uniform vec2 uPx;uniform float uDof,uBl;void main(){vec3 c=texture(uC,q).rgb;vec3 n=(texture(uC,q+vec2(uPx.x,0.)).rgb+texture(uC,q-vec2(uPx.x,0.)).rgb+texture(uC,q+vec2(0.,uPx.y)).rgb+texture(uC,q-vec2(0.,uPx.y)).rgb)*.25;c+=clamp((c-n)*.38,-.05,.05);if(uDof>.5){vec4 b=texture(uB,q);c=mix(c,b.rgb,smoothstep(.45,1.5,b.a*16.));}vec3 g=texture(uG,q).rgb;c=1.-(1.-c)*(1.-g*uBl);c=clamp(c,0.,1.);c*=.955;c=mix(c,c*c*(3.-2.*c),.26);float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,1.10);vec2 v=q-.5;c*=1.-dot(v,v)*.26;o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.,1.);}`;
class Engine{
  constructor(gl,meta,raw,tex,opt={},lazy=false){
    this.gl=gl;this.meta=meta;this.q=Object.assign({shadow:4096,reflect:1,detail:1.0},opt);this.t=0;this.stats={};this.work=this.steps(meta,raw,tex);
    if(!lazy)for(const _ of this.work);
  }
  *steps(meta,raw,tex){ // 나눠서 준비한다: 화면이 멈추지 않게 조금씩
    const gl=this.gl;this.progs={};const P=(n,v,f)=>this.progs[n]=this.prog(n,v,f);
    const L=[['main',VS_STATIC,FS_MAIN],['inst',VS_INST,FS_MAIN],['leaf',VS_LEAF,FS_LEAF],['dep',VS_DEP,FS_DEP],['depi',VS_DEPI,FS_DEP],['depl',VS_LEAF,FS_DEPL],['sky',VS_SKY,FS_SKY],['water',VS_STATIC,FS_WATER],['fx',VS_FX,FS_FX],['wire',VS_WIRE,FS_WIRE],['bk',VS_BK,FS_BK],['far',VS_FAR,FS_FAR],['tbl',VS_TBL,FS_TBL],['taa',VS_Q,FS_TAA],['pre',VS_Q,FS_PRE],['bok',VS_Q,FS_BOK],['blm',VS_Q,FS_BLM],['fin',VS_Q,FS_FIN]];
    for(const l of L){P(...l);yield}
    this.raw=raw;if(meta.pvs){const[,n,w]=meta.pvs;this.pvs={n,w,d:this.dec(meta.pvs)}}this.mesh={};for(const k in meta.m){this.mesh[k]=k.startsWith('f_')?this.leaf(meta.m[k]):this.load(meta.m[k]);yield}
    this.inst={};for(const k in meta.inst){this.inst[k]=this.loadInst(meta.inst[k],k);yield}
    this.textures(tex);yield;this.farWin(meta.inst);this.raw=null;yield;this.edges(meta.far);this.track();this.fx();this.vaoE=gl.createVertexArray();
    this.light('day');gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);this.ready=true;
  }
  prog(name,v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(name+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(name+': '+gl.getProgramInfoLog(p));
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}}
  dec([o,n,c,w]){ // 차이값과 바이트 나누기를 되돌린다
    const r=this.raw,out=w===2?new Uint16Array(n*c):new Uint8Array(n*c);for(let j=0;j<c;j++){let s=0;if(w===2){const a=o+2*j*n,b=a+n;for(let i=0;i<n;i++){s=(s+r[a+i]+(r[b+i]<<8))&65535;out[i*c+j]=s}}else{const a=o+j*n;for(let i=0;i<n;i++){s=(s+r[a+i])&255;out[i*c+j]=s}}}return out}
  buf(d,t){const gl=this.gl,b=gl.createBuffer();t=t||gl.ARRAY_BUFFER;gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b}
  load(m){const gl=this.gl,p3=this.dec(m.p),n=p3.length/3,nn=this.dec(m.n),u=this.dec(m.u),c=this.dec(m.c),a=this.dec(m.a),ix=this.dec(m.i);
    const S=24,ab=new ArrayBuffer(n*S),u16=new Uint16Array(ab),u8=new Uint8Array(ab);
    for(let i=0;i<n;i++){const q=i*12,b=i*S;u16[q]=p3[i*3];u16[q+1]=p3[i*3+1];u16[q+2]=p3[i*3+2];u8[b+8]=nn[i*4];u8[b+9]=nn[i*4+1];u8[b+10]=nn[i*4+2];u8[b+11]=nn[i*4+3];u16[q+6]=u[i*2];u16[q+7]=u[i*2+1];u8[b+16]=c[i*4];u8[b+17]=c[i*4+1];u8[b+18]=c[i*4+2];u8[b+19]=c[i*4+3];u8[b+20]=a[i*3];u8[b+21]=a[i*3+1];u8[b+22]=a[i*3+2]}
    // uv: 타일 반복값이라 부호 있는 16비트로 읽는다
    gl.bindVertexArray(null);const vb=this.buf(ab);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    const ch=m.ch.map(h=>({n:h[3],io:h[2]*2,lo:h.slice(4,7),hi:h.slice(7,10),org:h.slice(10,13),base:h[0]*S,vao:null}));const o={vb,ib,ch,S,tri:ix.length/3};for(const h of ch){h.vao=gl.createVertexArray();gl.bindVertexArray(h.vao);this.attr(o,h.base)}gl.bindVertexArray(null);return o}
  attr(o,b){const gl=this.gl,S=o.S;gl.bindBuffer(gl.ARRAY_BUFFER,o.vb);const A=(i,n,t,nz,off)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nz,S,b+off)};A(0,3,gl.UNSIGNED_SHORT,false,0);A(1,4,gl.UNSIGNED_BYTE,false,8);A(2,2,gl.SHORT,false,12);A(3,4,gl.UNSIGNED_BYTE,true,16);A(4,4,gl.UNSIGNED_BYTE,true,20);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.ib)}
  leaf(m){const r=this.dec(m.q),d=new Int16Array(r.buffer),n=d.length/8,f=new Float32Array(n*8);for(let i=0;i<n;i++){for(let j=0;j<3;j++){f[i*8+j]=d[i*8+j]/500;f[i*8+3+j]=d[i*8+3+j]/8000}f[i*8+6]=d[i*8+6]/2000;f[i*8+7]=d[i*8+7]/8000}
    const v=new Float32Array(n*4*10),ix=new Uint16Array(n*6),q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<n;i++){for(let k=0;k<4;k++){const o=(i*4+k)*10;v[o]=q[k][0];v[o+1]=q[k][1];v.set(f.subarray(i*8,i*8+8),o+2)}ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6)}
    const gl=this.gl;gl.bindVertexArray(null);const ib=gl.createBuffer();const o={vb:this.buf(v),ib,n:ix.length,kind:m.k,leaf:1};gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return o}
  leafAttr(o){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,o.vb);[[0,2,0],[1,3,8],[2,3,20],[3,2,32]].forEach(([i,n,f])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,f)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.ib)}
  loadInst(m,k){const r=this.dec(m.d),n=m.d[1],d=new Float32Array(n*13),s=new Int16Array(r.buffer);for(let i=0;i<n;i++){const a=i*13;for(let j=0;j<3;j++)d[a+j]=s[a+j]/32;d[a+3]=s[a+3]/5000;if(d[a+3]<0)d[a+3]+=65536/5000;for(let j=0;j<3;j++){d[a+4+j]=r[a+4+j]/512;d[a+7+j]=r[a+7+j]/255;const e=r[a+10+j]/255;d[a+10+j]=e*e*1.5}}
    const gl=this.gl,vb=this.buf(d),o={vb,cells:m.cells,n,k,parts:[]};const add=(mesh,leaf,lod)=>{if(!mesh)return;const c=m.cells.map(c=>{const v=gl.createVertexArray();gl.bindVertexArray(v);if(leaf)this.leafAttr(mesh);else this.attr(mesh,0);this.iattr(vb,c[0]);return v});gl.bindVertexArray(null);o.parts.push({mesh,leaf,lod,c})};
    o.d=d;if(LAY.includes(k)){o.lay=LAY.indexOf(k);o.mesh=this.mesh['o_'+k];o.vao=gl.createVertexArray();gl.bindVertexArray(o.vao);this.attr(o.mesh,0);this.iattr(vb,0);gl.bindVertexArray(null);return o}
    const M=this.mesh;if(M['f_'+k]){add(M['t_'+k],0,0);add(M['f_'+k],1,0)}else{add(M['o_'+k],0,0)}return o}
  iattr(vb,st){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,vb);[[5,4,0],[6,3,16],[7,3,28],[8,3,40]].forEach(([i,n,f])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,st*52+f);gl.vertexAttribDivisor(i,1)})}
  textures(T){const gl=this.gl,an=this.an=gl.getExtension('EXT_texture_filter_anisotropic');const arr=(imgs,S,n,srgb)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);const lv=Math.log2(S)+1;gl.texStorage3D(gl.TEXTURE_2D_ARRAY,lv,gl.RGBA8,S,S,n);let z=0;for(const im of imgs){const k=im.height/S;if(im.data)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,z,S,S,k,gl.RGBA,gl.UNSIGNED_BYTE,im.data);else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,z,S,S,k,gl.RGBA,gl.UNSIGNED_BYTE,im);z+=k}gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,this.q.aniso||8);return t};
    const t2=(im,clamp)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(im.data)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,im.width,im.height,0,gl.RGBA,gl.UNSIGNED_BYTE,im.data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(clamp){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}return t};
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);this.tx={alb:arr([T.a0,T.a1],1024,16),nrm:arr([T.n],512,16),leaf:t2(T.leaf,1),ground:t2(T.ground,1)}}
  edges(P){ // 세계 끝까지의 거리(볼록한 둘레): 끝은 안개로 사라진다
    const gl=this.gl,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2,r=Math.max(Math.max(...xs)-x,Math.max(...ys)-y)+160,K=256,d=new Uint8Array(K*K);let A=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1]});const sg=A>0?1:-1,L=P.map((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/l*sg,(q[0]-p[0])/l*sg,p[0],p[1]]});
    for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=x+((i+.5)/K*2-1)*r,b=y+((j+.5)/K*2-1)*r;let m=1e9;for(const l of L)m=Math.min(m,(a-l[2])*l[0]+(b-l[3])*l[1]);d[j*K+i]=Math.max(0,Math.min(255,(m/660+.5)*255))}
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,K,K,0,gl.RED,gl.UNSIGNED_BYTE,d);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);this.edge={t,x,y,r}}
  farWin(mi){ // 창, 문, 가게를 한 장 그림으로 구워 먼 곳에 쓴다(작은 창살이 지글거리지 않게)
    const gl=this.gl,S=256,B=1024,n=LAY.length,mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,S,S,n);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(this.an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,this.an.TEXTURE_MAX_ANISOTROPY_EXT,4);return t};const A=mk(),M=mk();
    const t2=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,11,gl.RGBA8,B,B);return t}),d=gl.createRenderbuffer(),f=gl.createFramebuffer(),f1=gl.createFramebuffer(),f2=gl.createFramebuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,B,B);const P=this.progs.bk;this.wb=new Float32Array(n*4);
    LAY.forEach((k,i)=>{const m=this.mesh['o_'+k];if(!m)return;const lo=m.ch[0].lo,hi=m.ch[0].hi,bx=[lo[0]-.03,hi[0]+.03,lo[2]-.02,hi[2]+.03];this.wb.set(bx,i*4);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t2[0],0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,t2[1],0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,B,B);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P.p);gl.uniform4f(P.u.uBx,...bx);gl.uniform3fv(P.u.uOrg,m.ch[0].org);this.bind(P,'uAlb',0,gl.TEXTURE_2D_ARRAY,this.tx.alb);const v=gl.createVertexArray();gl.bindVertexArray(v);this.attr(m,0);for(const h of m.ch)gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io);gl.bindVertexArray(null);gl.deleteVertexArray(v);
      [A,M].forEach((dst,j)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t2[j]);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f1);gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t2[j],2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,dst);gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,0,0,S,S)})});
    for(const t of[A,M]){gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}t2.forEach(t=>gl.deleteTexture(t));gl.deleteRenderbuffer(d);[f,f1,f2].forEach(x=>gl.deleteFramebuffer(x));gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.CULL_FACE);this.tx.wa=A;this.tx.wm=M;
    // 모든 창을 한 줄로: 130m 칸마다 한 번에 그린다
    const L=[];for(const k of LAY){const o=this.inst[k]||null;if(!o)continue;o.cells.forEach((c,q)=>{for(let i=c[0];i<c[0]+c[1];i++)L.push([Math.floor(o.d[i*13]/130)*1000+Math.floor(o.d[i*13+1]/130),o,i,q,k])})}L.sort((a,b)=>a[0]-b[0]);const D=new Float32Array(L.length*14);L.forEach(([,o,i],j)=>{D.set(o.d.subarray(i*13,i*13+13),j*14);D[j*14+13]=o.lay});const vb=this.buf(D),qb=this.buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),cells=[];
    for(let a=0;a<L.length;){let b=a;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];while(b<L.length&&L[b][0]===L[a][0]){for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],D[b*14+j]-2);hi[j]=Math.max(hi[j],D[b*14+j]+3.5)}b++}const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,vb);[[5,4,0],[6,3,16],[7,3,28],[8,3,40],[9,1,52]].forEach(([i,c,f])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,56,a*56+f);gl.vertexAttribDivisor(i,1)});const u=new Map();for(let j=a;j<b;j++)u.set(L[j][4]+L[j][3],[L[j][4],L[j][3]]);cells.push({v,n:b-a,lo,hi,sub:[...u.values()]});a=b}gl.bindVertexArray(null);this.far={cells};for(const k in this.inst)this.inst[k].d=null}
  track(){const T=this.meta.track;this.N=T.x.length;this.T=T;
    const gl=this.gl,v=[],ix=[];let n=0;const line=(pts)=>{for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=V3.norm(V3.sub(b,a));for(let k=0;k<2;k++)v.push(...pts[i],...d);if(i)ix.push(n-2,n-1,n,n-1,n+1,n);n+=2}};
    const at=(i,o,z)=>{const p=this.at(i);return[p.x-Math.sin(p.h)*o,p.y+Math.cos(p.h)*o,p.z+z]};const P=[];for(let i=0;i<=this.N;i+=5)P.push(at(i,Math.sin(i/30*Math.PI)*.12,5.62));line(P);const Q=[];for(let i=0;i<=this.N;i+=5){const u=(i%30)/30;Q.push(at(i,0,6.35-Math.sin(u*Math.PI)*.35))}line(Q);for(let i=0;i<this.N;i+=10)line([at(i,Math.sin(i/30*Math.PI)*.12,5.62),at(i,0,6.35-Math.sin((i%30)/30*Math.PI)*.35)]);
    const o={n:ix.length,vao:gl.createVertexArray()};gl.bindVertexArray(o.vao);this.buf(new Float32Array(v));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);this.buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);this.wire=o}
  at(s){ // 길 위 s미터 자리
    const N=this.N,T=this.T;s=((s%N)+N)%N;const i=Math.floor(s),f=s-i,j=(i+1)%N,g=(a)=>{const p0=a[(i-1+N)%N],p1=a[i],p2=a[j],p3=a[(i+2)%N];return p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)))},dg=a=>{const p0=a[(i-1+N)%N],p1=a[i],p2=a[j],p3=a[(i+2)%N];return .5*(p2-p0+2*f*(2*p0-5*p1+4*p2-p3)+3*f*f*(3*(p1-p2)+p3-p0))};const dx=dg(T.x),dy=dg(T.y);return{x:g(T.x),y:g(T.y),z:g(T.z),h:Math.atan2(dy,dx),dz:dg(T.z)/Math.hypot(dx,dy)}}
  probe(s){const p=this.meta.probe,n=p.length,u=(((s/8)%n)+n)%n,i=Math.floor(u);return V3.mix(p[i],p[(i+1)%n],u-i)}
  fx(){const gl=this.gl,v=[],ix=[];let n=0;for(const q of this.meta.fx||[]){ // 물줄기: 점들 + 폭
      const{p,w,a}=q;for(let i=0;i<p.length;i++){const k=i?i:1,d=V3.norm(V3.sub(p[k],p[k-1]));const s=q.s||V3.norm(V3.cross(d,[0,0,1]));let l=0;for(let j=1;j<=i;j++)l+=V3.len(V3.sub(p[j],p[j-1]));const wd=Array.isArray(w)?w[0]+(w[1]-w[0])*i/(p.length-1):w;v.push(p[i][0]-s[0]*wd/2,p[i][1]-s[1]*wd/2,p[i][2]-s[2]*wd/2,0,l,a||1,p[i][0]+s[0]*wd/2,p[i][1]+s[1]*wd/2,p[i][2]+s[2]*wd/2,1,l,a||1);if(i)ix.push(n-2,n-1,n,n-1,n+1,n);n+=2}}
    if(!n)return;const o=this.fxo={n:ix.length,vao:gl.createVertexArray()};gl.bindVertexArray(o.vao);this.buf(new Float32Array(v));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);this.buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null)}
  light(k){const L={morning:[112,24,[3.1,2.55,1.85],[.25,.42,.78],[.98,.90,.80],.90],day:[205,40,[3.0,2.55,1.95],[.17,.36,.78],[.72,.80,.92],.80],sunset:[252,11,[3.3,1.85,.95],[.24,.32,.60],[1.18,.80,.55],.95]}[k];const a=L[0]*Math.PI/180,e=L[1]*Math.PI/180;this.L={sun:[Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),Math.sin(e)],c:L[2],t:L[3],h:L[4],ex:L[5]};this.dirty=true;this.sunId=(this.sunId||0)+1;this.cut=1}
  shadowPass(){const gl=this.gl,S=this.q.shadow;if(!this.sh){this.sh=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,S,S);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return{t,f}})}
    const w=this.meta.wb,mx=-210,ov=14,R=[[w[0],mx+ov],[mx-ov,w[2]]];this.shM=[];gl.viewport(0,0,S,S);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);gl.disable(gl.CULL_FACE);
    for(let k=0;k<2;k++){const v=M4.look(V3.add([0,0,0],V3.mul(this.L.sun,1000)),[0,0,0],[0,0,1]);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const x of R[k])for(const y of[w[1],w[3]])for(const z of[-8,k?85:105]){const p=M4.pt(v,[x,y,z]);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}}const m=M4.mul(M4.ortho(lo[0],hi[0],lo[1],hi[1],-hi[2]-60,-lo[2]+20),v);this.shM.push(m);gl.bindFramebuffer(gl.FRAMEBUFFER,this.sh[k].f);gl.clear(gl.DEPTH_BUFFER_BIT);this.depthAll(m)}
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.dirty=false}
  depthAll(m){const gl=this.gl;const fr=this.frustum(m);
      let P=this.progs.dep;gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uVP,false,m);for(const n of['city','land'])for(const h of this.mesh[n].ch)if(this.vis(fr,h.lo,h.hi)){gl.uniform3fv(P.u.uOrg,h.org);gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io)}
      for(const i in this.inst){const o=this.inst[i];if(o.lay>=0||/^(rail|pipe)/.test(i))continue;for(const p of o.parts){if(p.lod===2)continue;P=this.progs[p.leaf?'depl':'depi'];gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uVP,false,m);if(p.leaf){gl.uniform1f(P.u.uKind,p.mesh.kind);this.bind(P,'uLeaf',0,gl.TEXTURE_2D,this.tx.leaf)}else gl.uniform3fv(P.u.uOrg,p.mesh.ch[0].org);o.cells.forEach((c,j)=>{const r=c[5]+9;if(!this.vis(fr,[c[2]-r,c[3]-r,c[4]-20],[c[2]+r,c[3]+r,c[4]+25]))return;gl.bindVertexArray(p.c[j]);if(p.leaf)gl.drawElementsInstanced(gl.TRIANGLES,p.mesh.n,gl.UNSIGNED_SHORT,0,c[1]);else for(const h of p.mesh.ch)gl.drawElementsInstanced(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io,c[1])})}}}
  nearShadow(cam){ // 카메라 둘레 180m만 촘촘하게. 12m 움직일 때마다 한 번 다시 그린다
    const gl=this.gl,S=2048,f=V3.norm(V3.sub(cam.at,cam.eye)),R=cam.eye[2]>60?Math.min(330,cam.eye[2]*1.1):62,k=cam.eye[2]>60?Math.min(cam.eye[2]/Math.max(.25,-f[2]),420):R*.62,c=[cam.eye[0]+f[0]*k,cam.eye[1]+f[1]*k,8];if(this.ns&&this.ns.k===this.sunId&&Math.hypot(c[0]-this.ns.c[0],c[1]-this.ns.c[1])<R*.16&&Math.abs(R-this.ns.R)<R*.12)return;
    if(!this.ns){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,S,S);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);this.ns={t,f:fb}}
    const v=M4.look(V3.mul(this.L.sun,1000),[0,0,0],[0,0,1]),q=M4.pt(v,c),T=2*R/S,x=Math.round(q[0]/T)*T,y=Math.round(q[1]/T)*T,m=M4.mul(M4.ortho(x-R,x+R,y-R,y+R,-q[2]-260,-q[2]+260),v);Object.assign(this.ns,{c,R,k:this.sunId,m});gl.viewport(0,0,S,S);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.4,2.5);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,this.ns.f);gl.clear(gl.DEPTH_BUFFER_BIT);this.depthAll(m);gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  bind(P,n,u,t,x){const gl=this.gl;if(P.u[n]===undefined)return;gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(t,x);gl.uniform1i(P.u[n],u)}
  frustum(m){const r=[];for(const[i,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]])r.push([m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]]);return r}
  vis(f,lo,hi){for(const p of f){if(p[0]*(p[0]>0?hi[0]:lo[0])+p[1]*(p[1]>0?hi[1]:lo[1])+p[2]*(p[2]>0?hi[2]:lo[2])+p[3]<0)return false}return true}
  common(P,vp,cam){const gl=this.gl,u=P.u,L=this.L;gl.useProgram(P.p);if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,vp);const v3=(n,a)=>u[n]&&gl.uniform3fv(u[n],a),f1=(n,a)=>u[n]&&gl.uniform1f(u[n],a);v3('uEye',cam.eye);v3('uSun',L.sun);v3('uSunC',L.c);v3('uSkyT',L.t);v3('uSkyH',L.h);f1('uStu',cam.stu||0);f1('uExpo',L.ex);f1('uTime',this.t);if(u.uMist)(gl.uniform4f(u.uMist,this.edge.x,this.edge.y,this.edge.r,cam.fog||.00036),this.bind(P,'uEdge',7,gl.TEXTURE_2D,this.edge.t));f1('uDetail',this.q.detail);
    if(u.uShM0){gl.uniformMatrix4fv(u.uShM0,false,this.shM[0]);gl.uniformMatrix4fv(u.uShM1,false,this.shM[1]);f1('uShTx',1/this.q.shadow);this.bind(P,'uSh0',4,gl.TEXTURE_2D,this.sh[0].t);this.bind(P,'uSh1',5,gl.TEXTURE_2D,this.sh[1].t);gl.uniformMatrix4fv(u.uShM2,false,this.ns.m);this.bind(P,'uSh2',8,gl.TEXTURE_2D,this.ns.t)}
    if(u.uTram){const a=[],b=[];for(const c of this.tram){a.push(c.c[0],c.c[1],c.c[2]+1.9,0);b.push(Math.cos(c.h),Math.sin(c.h),0,0)}gl.uniform4fv(u.uTram,a);gl.uniform4fv(u.uTramA,b)}
    this.bind(P,'uAlb',0,gl.TEXTURE_2D_ARRAY,this.tx.alb);this.bind(P,'uNrm',1,gl.TEXTURE_2D_ARRAY,this.tx.nrm);this.bind(P,'uGL',2,gl.TEXTURE_2D,this.tx.ground);this.bind(P,'uLeaf',3,gl.TEXTURE_2D,this.tx.leaf);if(u.uWb)gl.uniform4fv(u.uWb,this.meta.wb);return P}
  setTram(s){ // 두 마디: 앞 대차 s+6.6, 이음매 s, 뒤 대차 s-6.6
    const a=this.at(s+6.6),b=this.at(s),c=this.at(s-6.6),mk=(p,q)=>{const h=Math.atan2(p.y-q.y,p.x-q.x),l=Math.hypot(p.x-q.x,p.y-q.y);return{h,pt:Math.atan2(p.z-q.z,l)}};const f=mk(a,b),r=mk(b,c);const mat=(h,pt,o)=>{const ch=Math.cos(h),sh=Math.sin(h),cp=Math.cos(pt),sp=Math.sin(pt);return new Float32Array([ch*cp,sh*cp,sp,0,-sh,ch,0,0,-ch*sp,-sh*sp,cp,0,o.x,o.y,o.z+.05,1])};
    this.tram=[{m:mat(f.h,f.pt,b),h:f.h,pt:f.pt,c:[b.x+5*Math.cos(f.h),b.y+5*Math.sin(f.h),b.z+5*Math.sin(f.pt)],mesh:'v_front'},{m:mat(r.h,r.pt,b),h:r.h,pt:r.pt,c:[b.x-5*Math.cos(r.h),b.y-5*Math.sin(r.h),b.z-5*Math.sin(r.pt)],mesh:'v_rear'}];this.tramS=s}
  world(vp,cam,refl,tvp){const gl=this.gl,fr=this.frustum(vp),sp=!refl&&cam.split;let dc=0,tri=0;const vs=refl?null:this.seen(cam);if(sp)gl.depthRange(SPL,1);
    let P=this.common(this.progs.main,vp,cam);gl.uniform1f(P.u.uUseM,0);gl.uniform1f(P.u.uDyn,0);if(P.u.uDynS)gl.uniform1f(P.u.uDynS,0);
    const far=refl?300:1e9;const L=[];for(const n of['city','land'])this.mesh[n].ch.forEach((h,i)=>{if(vs&&!vs[n][i])return;if(!this.vis(fr,h.lo,h.hi))return;const d=Math.hypot(Math.max(h.lo[0]-cam.eye[0],0,cam.eye[0]-h.hi[0]),Math.max(h.lo[1]-cam.eye[1],0,cam.eye[1]-h.hi[1]));if(d<far)L.push([d+(n==='land'?15:0),h,n==='land'])});L.sort((a,b)=>a[0]-b[0]);
    // 트램을 먼저: 안에서 볼 때 가리는 곳을 일찍 정한다
    const tram=()=>{if(sp){gl.depthRange(0,SPL);gl.uniformMatrix4fv(P.u.uVP,false,tvp)}gl.uniform1f(P.u.uUs,1/256);gl.uniform1f(P.u.uUseM,1);gl.uniform1f(P.u.uDyn,1);if(P.u.uDynS)gl.uniform1f(P.u.uDynS,1);gl.uniform1f(P.u.uLand,0);gl.uniform3fv(P.u.uProbe,this.probe(this.tramS));for(const c of this.tram){gl.uniformMatrix4fv(P.u.uMdl,false,c.m);for(const h of this.mesh[c.mesh].ch){gl.uniform3fv(P.u.uOrg,h.org);gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io);dc++;tri+=h.n/3}}if(sp){gl.depthRange(SPL,1);gl.uniformMatrix4fv(P.u.uVP,false,vp)}gl.uniform1f(P.u.uUseM,0);gl.uniform1f(P.u.uDyn,0);if(P.u.uDynS)gl.uniform1f(P.u.uDynS,0)};tram();
    let ld=-1;for(const[,h,l]of L){if(ld!==+l){ld=+l;gl.uniform1f(P.u.uLand,ld);gl.uniform1f(P.u.uUs,l?.01:1/256)}gl.uniform3fv(P.u.uOrg,h.org);gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io);dc++;tri+=h.n/3}
    // 가까운 창은 입체로, 먼 창은 그림으로
    const cut=refl?.01:(cam.cut||CUT);P=this.common(this.progs.inst,vp,cam);gl.uniform1f(P.u.uLand,0);gl.uniform1f(P.u.uDyn,0);
    if(!refl){gl.uniform1f(P.u.uCut,cut);for(const k of LAY){const o=this.inst[k];if(!o)continue;let on=0;for(let ci=0;ci<o.cells.length;ci++){const c=o.cells[ci],r=c[5]+3;if(vs&&!vs.inst[k][ci]||Math.hypot(c[2]-cam.eye[0],c[3]-cam.eye[1],c[4]-cam.eye[2])-r>cut||!this.vis(fr,[c[2]-r,c[3]-r,c[4]-r],[c[2]+r,c[3]+r,c[4]+r]))continue;if(!on){gl.bindVertexArray(o.vao);gl.uniform3fv(P.u.uOrg,o.mesh.ch[0].org);on=1}this.iattr(o.vb,c[0]);for(const h of o.mesh.ch){gl.drawElementsInstanced(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io,c[1]);tri+=h.n/3*c[1];dc++}}}}
    gl.uniform1f(P.u.uCut,0);const LF=[];
    for(const k in this.inst){const o=this.inst[k];if(o.lay>=0)continue;const small=/^(table|bench|pot|scooter|rail|pipe|lantern|awn)/.test(k);if(refl&&small)continue;const fz=small&&k!=='awn'?cam.eye[2]>60?700:210:1e9,vi=vs&&vs.inst[k];for(const p of o.parts){if(p.leaf){LF.push([o,p,vi]);continue}gl.uniform3fv(P.u.uOrg,p.mesh.ch[0].org);o.cells.forEach((c,j)=>{if(vi&&!vi[j])return;const d=Math.hypot(c[2]-cam.eye[0],c[3]-cam.eye[1],c[4]-cam.eye[2])-c[5];if(d>fz)return;const r=c[5]+7;if(!this.vis(fr,[c[2]-r,c[3]-r,c[4]-12-c[5]*.15],[c[2]+r,c[3]+r,c[4]+12+c[5]*.15]))return;gl.bindVertexArray(p.c[j]);for(const h of p.mesh.ch){gl.drawElementsInstanced(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io,c[1]);tri+=h.n/3*c[1]}dc++})}}
    gl.colorMask(true,true,true,false);if(!refl)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    if(this.far){P=this.common(this.progs.far,vp,cam);gl.disable(gl.CULL_FACE);gl.uniform4fv(P.u.uB,this.wb);gl.uniform1f(P.u.uCut,cut);this.bind(P,'uWa',6,gl.TEXTURE_2D_ARRAY,this.tx.wa);this.bind(P,'uWm',7,gl.TEXTURE_2D_ARRAY,this.tx.wm);this.far.cells.forEach((c,i)=>{if(vs&&!vs.far[i]||!this.vis(fr,c.lo,c.hi))return;gl.bindVertexArray(c.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c.n);dc++;tri+=c.n*2})}
    P=this.common(this.progs.leaf,vp,cam);gl.disable(gl.CULL_FACE);for(const[o,p,vi]of LF){gl.uniform1f(P.u.uKind,p.mesh.kind);o.cells.forEach((c,j)=>{if(vi&&!vi[j])return;const r=c[5]+8;if(!this.vis(fr,[c[2]-r,c[3]-r,c[4]-16],[c[2]+r,c[3]+r,c[4]+30]))return;const d=Math.hypot(c[2]-cam.eye[0],c[3]-cam.eye[1])-c[5];if(refl&&d>260)return;gl.bindVertexArray(p.c[j]);gl.drawElementsInstanced(gl.TRIANGLES,p.mesh.n,gl.UNSIGNED_SHORT,0,c[1]);dc++;tri+=p.mesh.n/3*c[1]})}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.enable(gl.CULL_FACE);gl.colorMask(true,true,true,true);
    if(!refl){this.stats.dc=dc;this.stats.tri=Math.round(tri)}}
  seen(cam){ // 이 자리에서 보이는 조각 표(미리 광선으로 재 둔 것)
    if(cam.pv===undefined||!this.pvs||this.q.pvs===0)return null;const B=this.pvs.n,b=((Math.round(cam.pv/8)%B)+B)%B;if(this.vsB===b)return this.vs;this.vsB=b;const w=this.pvs.w,o=b*w,d=this.pvs.d,g=i=>d[o+(i>>3)]>>(i&7)&1;let k=0;const v={inst:{}};for(const n of['city','land']){const m=this.mesh[n].ch.length,a=v[n]=new Uint8Array(m);for(let i=0;i<m;i++)a[i]=g(k++)}for(const n in this.inst){const m=this.inst[n].cells.length,a=v.inst[n]=new Uint8Array(m);for(let i=0;i<m;i++)a[i]=g(k++);if(n==='pipe'||n==='lantern')a.fill(1)}v.far=this.far.cells.map(c=>c.sub.some(([n,i])=>v.inst[n][i])?1:0);return this.vs=v}
  sky(vp,cam){const gl=this.gl,P=this.common(this.progs.sky,vp,cam);gl.uniformMatrix4fv(P.u.uInv,false,this.inv(vp));gl.bindVertexArray(this.vaoE);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)}
  inv(m){const r=new Float32Array(16),a=m,b=[];const s0=a[0]*a[5]-a[1]*a[4],s1=a[0]*a[6]-a[2]*a[4],s2=a[0]*a[7]-a[3]*a[4],s3=a[1]*a[6]-a[2]*a[5],s4=a[1]*a[7]-a[3]*a[5],s5=a[2]*a[7]-a[3]*a[6],c5=a[10]*a[15]-a[11]*a[14],c4=a[9]*a[15]-a[11]*a[13],c3=a[9]*a[14]-a[10]*a[13],c2=a[8]*a[15]-a[11]*a[12],c1=a[8]*a[14]-a[10]*a[12],c0=a[8]*a[13]-a[9]*a[12],d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
    r[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;r[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;r[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;r[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;r[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;r[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;r[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;r[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;r[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;r[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;r[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;r[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;r[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;r[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;r[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;r[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return r}
  riverSeen(fr,eye){for(const h of this.mesh.water.ch){if(h.lo[2]>-6)continue;if(this.vis(fr,h.lo,h.hi)&&Math.hypot(Math.max(h.lo[0]-eye[0],0,eye[0]-h.hi[0]),Math.max(h.lo[1]-eye[1],0,eye[1]-h.hi[1]))<160)return true}return false}
  targets(W,H){ // 그릴 종이들: 여러 겹 본그림, 깊이, 지난 그림 둘, 초점용 반 크기
    const gl=this.gl;if(this.rt&&this.rt.W===W&&this.rt.H===H&&this.rt.q===(this.q.msaa||4))return this.rt;if(this.rt){for(const t of this.rt.T)gl.deleteTexture(t);for(const f of this.rt.F)gl.deleteFramebuffer(f);for(const r of this.rt.R)gl.deleteRenderbuffer(r)}
    const o=this.rt={W,H,q:this.q.msaa||4,T:[],F:[],R:[],n:0},hf=this.hdr===undefined?(this.hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float')):this.hdr;
    const tex=(w,h,f,lin)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);const m=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);o.T.push(t);return t};
    const fbo=(c,d)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);o.F.push(f);return f};
    const ms=Math.min(this.q.msaa||4,gl.getParameter(gl.MAX_SAMPLES)),rb=f=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,f,W,H);o.R.push(r);return r};
    o.ms=gl.createFramebuffer();o.F.push(o.ms);const c=rb(gl.RGBA8),d=rb(gl.DEPTH_COMPONENT24);gl.bindFramebuffer(gl.FRAMEBUFFER,o.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
    o.c=tex(W,H,gl.RGBA8,1);o.d=tex(W,H,gl.DEPTH_COMPONENT24,0);o.cf=fbo(o.c,o.d);const hw=Math.max(2,W>>1),hh=Math.max(2,H>>1),qw=Math.max(2,W>>2),qh=Math.max(2,H>>2);o.hw=hw;o.hh=hh;o.qw=qw;o.qh=qh;const HF=hf?gl.RGBA16F:gl.RGBA8;o.h=[0,1].map(()=>{const t=tex(W,H,HF,1);return{t,f:fbo(t)}});o.p=tex(hw,hh,gl.RGBA8,1);o.pf=fbo(o.p);o.b=tex(hw,hh,gl.RGBA8,1);o.bf=fbo(o.b);o.g=[0,1].map(()=>{const t=tex(qw,qh,gl.RGBA8,1);return{t,f:fbo(t)}});this.hist=0;return o}
  pass(n,f,w,h,tx,u){const gl=this.gl,P=this.progs[n];gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);let i=0;for(const k in tx)this.bind(P,k,i++,gl.TEXTURE_2D,tx[k]);for(const k in u){const v=u[k],l=P.u[k];if(!l)continue;if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===16)gl.uniformMatrix4fv(l,false,v);else gl['uniform'+v.length+'f'](l,...v)}gl.drawArrays(gl.TRIANGLES,0,3)}
  cut0(){this.hist=0}
  render(cam,W,H,t){const gl=this.gl;this.t=t;if(!gl.taaInit){gl.taaInit=1}if(this.dirty)this.shadowPass();this.nearShadow(cam);const asp=W/H,o=this.targets(W,H),sp=cam.near<.4;cam.split=sp;const nw=sp?.62:cam.near||1,fa=cam.far||6500,pu=M4.persp(cam.fov,asp,nw,fa),pt=sp?M4.persp(cam.fov,asp,.09,60):pu,vw=M4.look(cam.eye,cam.at,[0,0,1]);
    const on=this.q.taa!==0,J=JIT[o.n++%8],jx=on?J[0]/W:0,jy=on?J[1]/H:0,pr=pu.slice(),pj=pt.slice();pr[8]+=jx;pr[9]+=jy;pj[8]+=jx;pj[9]+=jy;const vp=M4.mul(pr,vw),tvp=M4.mul(pj,vw),uv=M4.mul(pu,vw),ut=M4.mul(pt,vw);this.vp=uv;
    // 강 비침(강이 가까이 보일 때만, 절반 크기)
    let ref=0;if(this.q.reflect&&cam.eye[2]<70&&this.riverSeen(this.frustum(vp),cam.eye)){const w=Math.max(2,W>>1),h=Math.max(2,H>>1);if(!this.rf||this.rf.w!==w||this.rf.h!==h)this.refTarget(w,h);const z=this.meta.wz,e=[cam.eye[0],cam.eye[1],2*z-cam.eye[2]],a=[cam.at[0],cam.at[1],2*z-cam.at[2]];const f=V3.norm(V3.sub(a,e));let v2=M4.look(e,a,[0,0,-1]);const fl=new Float32Array([-1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);let p2=pr.slice();// 거울: 세계를 z로 뒤집는다
        const mir=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,2*z,1]);const v3=M4.mul(vw,mir);p2=this.oblique(pr,v3,z+.02);const rv=M4.mul(p2,v3);gl.bindFramebuffer(gl.FRAMEBUFFER,this.rf.f);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);gl.frontFace(gl.CW);const c2={...cam,eye:e};const sv=this.stats;this.world(rv,c2,1);this.sky(M4.mul(pr,v3),c2);gl.frontFace(gl.CCW);ref=1}
    gl.bindFramebuffer(gl.FRAMEBUFFER,o.ms);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    this.world(vp,cam,0,tvp);
    let P=this.common(this.progs.water,vp,cam);gl.uniform1f(P.u.uUseM,0);gl.uniform1f(P.u.uUs,1/256);gl.uniform1f(P.u.uHasRef,ref);gl.uniform2f(P.u.uRes,W,H);this.bind(P,'uRef',6,gl.TEXTURE_2D,ref?this.rf.t:this.tx.leaf);const fr=this.frustum(vp);for(const h of this.mesh.water.ch)if(this.vis(fr,h.lo,h.hi)){gl.uniform3fv(P.u.uOrg,h.org);gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_SHORT,h.io)}
    P=this.common(this.progs.tbl,vp,cam);gl.disable(gl.CULL_FACE);gl.bindVertexArray(this.vaoE);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE);this.sky(vp,cam);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.colorMask(true,true,true,false);gl.depthMask(false);gl.disable(gl.CULL_FACE);
    if(this.fxo){P=this.common(this.progs.fx,vp,cam);gl.bindVertexArray(this.fxo.vao);gl.drawElements(gl.TRIANGLES,this.fxo.n,gl.UNSIGNED_INT,0)}
    if(cam.eye[2]<120&&!cam.nowire){P=this.common(this.progs.wire,vp,cam);gl.uniform1f(P.u.uPx,2*Math.tan(cam.fov/2)/H);gl.bindVertexArray(this.wire.vao);gl.drawElements(gl.TRIANGLES,this.wire.n,gl.UNSIGNED_INT,0)}
    gl.colorMask(true,true,true,true);gl.depthMask(true);gl.disable(gl.BLEND);gl.depthRange(0,1);
    // 마무리
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,o.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,o.cf);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);if(gl.invalidateFramebuffer)gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindVertexArray(this.vaoE);const tm=this.tram[0].m,hi=this.hist&&on?1:0,q=this.pv||{w:uv,t:ut,m:tm},a=o.h[o.k=1-(o.k||0)],b=o.h[1-o.k];
    this.pass('taa',a.f,W,H,{uC:o.c,uD:o.d,uHi:b.t},{uIW:this.inv(uv),uPW:q.w,uIT:this.inv(ut),uPT:M4.mul(q.t,M4.mul(q.m,this.inv(tm))),uPx:[1/W,1/H],uRs:sp?SPL:0,uOn:hi});this.hist=1;this.pv={w:uv,t:ut,m:tm.slice()};
    const F=cam.dof||[0,0,0,0],dof=F[2]>0&&this.q.dof!==0;if(dof){const k=H/1080;this.pass('pre',o.pf,o.hw,o.hh,{uC:a.t,uD:o.d},{uPx:[1/o.hw,1/o.hh],uF:[F[0],F[1]*k,F[2]*k,F[3]],uRs:sp?SPL:0,uNF:[nw,fa]});this.pass('bok',o.bf,o.hw,o.hh,{uC:o.p},{uPx:[1/o.hw,1/o.hh]})}
    const bl=this.q.bloom!==0;if(bl){this.pass('blm',o.g[0].f,o.qw,o.qh,{uC:a.t},{uPx:[1/o.qw,0],uTh:.80});this.pass('blm',o.g[1].f,o.qw,o.qh,{uC:o.g[0].t},{uPx:[0,1/o.qh],uTh:0})}
    this.pass('fin',this.target||null,W,H,{uC:a.t,uB:o.b,uG:o.g[1].t},{uPx:[1/W,1/H],uDof:dof?1:0,uBl:bl?.30:0});gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null)}
  oblique(p,v,z){ // 물 아래를 잘라 낸다
    const r=p.slice();const n=[v[8],v[9],v[10]],pt=[v[8]*z+v[12],v[9]*z+v[13],v[10]*z+v[14]];const pl=[-n[0],-n[1],-n[2],V3.dot(n,pt)].map(x=>x*1);// 거울 세계에서 위쪽은 원래 아래쪽
    const q=[(Math.sign(pl[0])+p[8])/p[0],(Math.sign(pl[1])+p[9])/p[5],-1,(1+p[10])/p[14]];const k=2/(pl[0]*q[0]+pl[1]*q[1]+pl[2]*q[2]+pl[3]*q[3]);r[2]=pl[0]*k;r[6]=pl[1]*k;r[10]=pl[2]*k+1;r[14]=pl[3]*k;return r}
  refTarget(w,h){const gl=this.gl;if(this.rf){gl.deleteTexture(this.rf.t);gl.deleteRenderbuffer(this.rf.d);gl.deleteFramebuffer(this.rf.f)}const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);this.rf={t,d,f,w,h}}
  seat(yaw=0,pitch=0,back=0){ // 트램 앞자리에서 보는 카메라. yaw/pitch는 둘러보기
    // 옆을 볼수록 창가로 다가앉는다: 창틀이 눈앞을 가리지 않게
    const c=this.tram[0],w=Math.max(0,Math.min(1,(Math.abs(yaw)-.30)/.75)),q=w*w*(3-2*w),sd=yaw<0?-1:1,lx=8.95-back-1.55*q,ly=-.28*(1-q)+sd*.78*q,lz=2.07,m=c.m;const tr=(x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];const e=tr(lx,ly,lz),h=c.h+yaw,p=pitch+c.pt*.6;return{eye:e,at:[e[0]+Math.cos(h)*Math.cos(p),e[1]+Math.sin(h)*Math.cos(p),e[2]+Math.sin(p)]}}
}
if(typeof module!=='undefined')module.exports={Engine,V3,M4};
