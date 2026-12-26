// One cloud of dots drawn with WebGL. Each scene says where every dot belongs, and the dots fly there.
const Scene=(()=>{
const TAU=Math.PI*2,ink=[.043,.05,.063],blue=[.49,.83,.97],org=[1,.52,.13],wht=[1,1,1];
// roles in each palette: 0 main, 1 accent, 2 strong, 3 faint
const PAL={blue:[ink,org,wht,[.27,.63,.80]],ink:[blue,org,wht,[.17,.27,.33]],orange:[ink,wht,wht,[.80,.36,.03]],white:[ink,org,[.16,.62,.85],[.80,.85,.88]]};
const cv=document.getElementById('dots'),lab=document.getElementById('labels'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
const small=innerWidth<760,N=small?3600:6000;
const st={speed:7.5,metric:'Distance',player:0,scrub:-1,chaseT:0};
if(!gl)return{st,on:false,refresh(){},say(){return''}};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec2 a;uniform mat4 m;uniform vec2 off,mouse;uniform float asp,px;uniform vec4 pal[8];varying vec4 c0,c1;
void main(){vec4 q=m*vec4(p,1.);q.xy+=off*q.w;vec2 n=q.xy/q.w,d=(n-mouse)*vec2(asp,1.);float f=exp(-dot(d,d)*26.);n+=normalize(d+1e-4)*f*.1/vec2(asp,1.);
gl_Position=vec4(n*q.w,q.zw);gl_PointSize=a.y*px/q.w*(1.+f*.5);int r=int(a.x+.5);for(int i=0;i<4;i++){if(i==r){c0=pal[i];c1=pal[i+4];}}}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec4 c0,c1;uniform float edge;void main(){vec4 c=gl_FragCoord.y>edge?c0:c1;float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.4,r)*c.a;if(a<.05)discard;gl_FragColor=vec4(c.rgb*a,a);}`));
gl.linkProgram(pr);gl.useProgram(pr);
const U=n=>gl.getUniformLocation(pr,n),u={m:U('m'),off:U('off'),mouse:U('mouse'),asp:U('asp'),px:U('px'),pal:U('pal'),edge:U('edge')};
const pos=new Float32Array(N*3),tgt=new Float32Array(N*3),at=new Float32Array(N*2),wz=new Float32Array(N),kk=new Float32Array(N),bp=gl.createBuffer(),ba=gl.createBuffer();
const R=rnd(77);for(let i=0;i<N;i++){kk[i]=.05+R()*.11;for(let j=0;j<3;j++)pos[i*3+j]=(R()-.5)*[9,6,5][j]+(j==1?1:0)}
gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(gl.getAttribLocation(pr,'p'));gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),3,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ARRAY_BUFFER,ba);gl.bufferData(gl.ARRAY_BUFFER,at,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(gl.getAttribLocation(pr,'a'));gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);

let k=0,eye=[0,0,5],marks=[];
const put=(x,y,z,role,s)=>{if(k>=N)return;const j=k*3;tgt[j]=x;tgt[j+1]=y;tgt[j+2]=z;at[k*2]=role;wz[k++]=s};
const mark=(x,y,z,t,big)=>marks.push([x,y,z,t,big]);

// ---- a person made of capsules
const dir=(o,a,l,z)=>[o[0]+Math.sin(a)*l,o[1]-Math.cos(a)*l,z===undefined?o[2]:z];
const upper=(hip,lean,arms)=>{const sx=Math.sin(lean),cy=Math.cos(lean),at=(h,b=0,z=0)=>[hip[0]+sx*h-cy*b,hip[1]+cy*h+sx*b,z],ch=at(.47),hd=at(.76,-.04),B=[];
arms.forEach(([a,e],i)=>{const z=i?-.2:.2,s=at(.5,0,z),el=dir(s,a,.28,z*1.35),h=dir(el,a+e,.25,z*1.1);B.push([s,el,.058,.044,0],[el,h,.043,.032,0],[h,dir(h,a+e,.07),.04,.03,0]);B['h'+i]=h});
B.push([at(0),at(.2),.135,.125,2],[at(.2),at(.5),.13,.17,2],[at(.5),at(.62),.07,.055,0],[at(.7,-.03),at(.8,-.045),.095,.1,0],[at(.47,.17),at(.56,.16),.045,.045,1]);
[[.86,.2],[.93,.1],[.8,.24],[.95,-.02],[.73,.22],[.9,.16]].forEach(([h,b],i)=>B.push([at(.8+i%3*.03,-.02),at(h,b,(i%3-1)*.05),.06,.008,0]));return B};
const run=(ph,v)=>{const amp=.42+.058*v,lean=.06+.022*v,hip=[0,.95,0],L=[],J={};
[0,Math.PI].forEach((o,i)=>{const p=ph+o,z=i?-.095:.095,th=.2+amp*Math.sin(p),kn=.22+(.45+.14*v)*Math.pow(.5+.5*Math.cos(p+.3),1.5),h=[0,.95,z],kj=dir(h,th,.44),an=dir(kj,th-kn,.43),to=dir(an,th-kn+1.45-.75*Math.max(0,-Math.sin(p)),.17);L.push([h,kj,.095,.062,0],[kj,an,.062,.036,0],[an,to,.042,.03,1]);J['f'+i]=an});
const B=upper(hip,lean,[0,Math.PI].map(o=>[-.12-amp*1.05*Math.sin(ph+o),1.35+.35*Math.sin(ph+o+Math.PI)]));const all=[...L,...B];
let lo=9;L.forEach(b=>lo=Math.min(lo,b[1][1]-b[3]));const up=-lo+.011*v*Math.max(0,Math.cos(2*ph+.5));all.forEach(b=>{b[0]=[b[0][0],b[0][1]+up,b[0][2]];b[1]=[b[1][0],b[1][1]+up,b[1][2]]});
J.h0=[B.h0[0],B.h0[1]+up,B.h0[2]];J.h1=[B.h1[0],B.h1[1]+up,B.h1[2]];['f0','f1'].forEach(q=>J[q]=[J[q][0],J[q][1]+up,J[q][2]]);all.J=J;return all};
const seeds=rng(4000,()=>[R(),R(),R()]),CA=new Float32Array(N),SA=new Float32Array(N);for(let i=0;i<N;i++){const an=i*2.39996+R()*.5;CA[i]=Math.cos(an);SA[i]=Math.sin(an)}
// a stride is worked out once in 64 steps, then looked up
const strides={},stride=(ph,v)=>{const q=v.toFixed(1),L=strides[q]||(strides[q]=rng(64,i=>run(i/64*TAU,v)));return L[((ph/TAU*64|0)%64+64)%64]},joint=(ph,v,j,o)=>{const q=v.toFixed(1),L=strides[q]||(stride(0,v),strides[q]),x=((ph/TAU*64)%64+64)%64,i=x|0,g=x-i,a=L[i].J[j],b=L[(i+1)%64].J[j];o[0]=a[0]+(b[0]-a[0])*g;o[1]=a[1]+(b[1]-a[1])*g;o[2]=a[2]+(b[2]-a[2])*g;return o};
const body=(B,n,s,ox,oy,oz,sz,tint)=>{const w=B.map(b=>(Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2])+(b[2]+b[3])*.6)*(b[2]+b[3])),W=w.reduce((a,b)=>a+b);let c=0;
B.forEach((b,bi)=>{const m=bi==B.length-1?n-c:Math.round(w[bi]/W*n),[p,q,r1,r2,role]=b,dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz)||1e-4,X=dx/l,Y=dy/l,Z=dz/l;
let ax=-Y,ay=X,az=0,al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;const bx=Y*az-Z*ay,by=Z*ax-X*az,bz=X*ay-Y*ax,ext=r2/l*.8,ex0=r1/l*.6;
for(let i=0;i<m;i++,c++){const g=(i+.5)/m,t=-ex0+(1+ext+ex0)*g;let r=t<0?r1*Math.sqrt(Math.max(0,1-(t/ex0)**2)):t>1?r2*Math.sqrt(Math.max(0,1-((t-1)/ext)**2)):r1+(r2-r1)*t;const ca=CA[c%N],sa=SA[c%N],nx=ax*ca+bx*sa,ny=ay*ca+by*sa,nz=az*ca+bz*sa,x=p[0]+dx*t+nx*r,y=p[1]+dy*t+ny*r,z=p[2]+dz*t+nz*r,wx=ox+x*s,wy=oy+y*s,wzz=oz+z*s;
const face=nx*(eye[0]-wx)+ny*(eye[1]-wy)+nz*(eye[2]-wzz)>0,lit=.55+.45*Math.max(0,-.35*nx+.7*ny+.6*nz);put(wx,wy,wzz,role==0&&tint!==undefined?tint:role,face?sz*lit:0)}})};
const turf=(n,w,d,shift,every,s=.026)=>{const nx=Math.max(8,Math.round(Math.sqrt(n*w/d))),nz=Math.max(2,Math.floor(n/nx)),g=w/nx;for(let i=0;i<nx;i++){const base=((i*g-shift)%w+w)%w-w/2;for(let j=0;j<nz;j++)put(base,0,(j/(nz-1)-.5)*d,every&&i%every==0?2:3,every&&i%every==0?s*1.25:s)}};
const rest=(role=3)=>{while(k<N)put((k%97/97-.5)*8,-3,-2,role,0)};

// ---- made-up data, the same as the project pages use
const GP=(()=>{const r=rnd(4);return rng(12,i=>({i,Distance:4200+r()*1900,'High speed':150+r()*520,'Top speed':78+r()*20,Accels:18+r()*34}))})();
const HR=(()=>{const r=rnd(8),n=180,sp=rng(n,i=>{const c=i%30;return c<18?3.6+1.6*Math.sin(i/2.3)+r()*1.1:1+r()*.7}),go=(g,b,t,h)=>sp.map(v=>h+=(b+g*v-h)*(5/t));return{n,tr:go(19,82,55,110).map(v=>v+gs(r)*1.6),md:go(16.5,94,65,112)}})();
const CH=(()=>{const r=rnd(21);return rng(8,i=>({m:8.3+r()*1.7,t:1.1+r()*.6,c:rng(8,j=>Math.min(94,88-i*2.6-j*(.4+r()*1.3)+gs(r)*2.4))}))})();
let hrC=0,hrG=-1;const hrFill=()=>{if(hrG==S.hr.g)return hrC;hrG=S.hr.g;return hrC=hrWork()},hrWork=()=>{const g=Math.round(S.hr.g*12),a=70,z=Math.min(HR.n-6,a+g),e0=HR.tr[a]-HR.md[a],e1=HR.tr[z]-HR.md[z],L=[],M=[];for(let i=a;i<=z;i++){const u=(i-a)/(z-a);L.push(HR.tr[a]+(HR.tr[z]-HR.tr[a])*u);M.push(HR.md[i]+e0+(e1-e0)*u)}const er=q=>mean(q.map((v,j)=>Math.abs(v-HR.tr[a+j])));return{a,z,L,M,em:er(M),el:er(L)}};
const jumper=(dip,dd,pd)=>{const dt=.004;let q=1.4,o;const sim=q=>{const F=[];for(let t=0;t<.3;t+=dt)F.push(1);for(let t=0;t<dd;t+=dt)F.push(1-dip*Math.sin(Math.PI*t/dd)**2);for(let t=0;t<pd;t+=dt)F.push(1+q*Math.sin(Math.PI*t/pd)**.9);let v=0,x=0;const Y=[];F.forEach(f=>{v+=9.81*(f-1)*dt;x+=v*dt;Y.push(x)});return{F,Y,v,x}};
let lo=.5,hi=4;for(let i=0;i<30;i++){q=(lo+hi)/2;o=sim(q);if(o.v>Math.sqrt(2*9.81*.42))hi=q;else lo=q}
const off=o.F.length,x0=o.x,fl=2*o.v/9.81;for(let t=0;t<fl;t+=dt){o.F.push(0);o.Y.push(x0+o.v*t-4.905*t*t)}const land=o.F.length;for(let t=0;t<1;t+=dt){o.F.push(1+2.4*Math.exp(-(((t-.06)/.045)**2))-Math.exp(-t/.012));o.Y.push(x0*Math.exp(-t/.1)-.24*Math.sin(Math.min(1,t/.5)*Math.PI)**1)}
return{...o,off,land,dt,low:o.Y.slice(0,off).reduce((b,y,i,a)=>y<a[b]?i:b,0)}},JA=jumper(.8,.26,.27),JB=jumper(.55,.42,.44);
const squat=(j,t)=>{const i=Math.min(j.Y.length-1,Math.floor(t/j.dt)),y=j.Y[i],h=Math.max(.42,.9+Math.min(y,.02)),lift=Math.max(0,y-.02),c=.92-h,air=i>j.off&&i<j.land,sw=i<=j.low?-1.1*Math.min(1,i*j.dt>.3?(i*j.dt-.3)/.2:0):i<j.off?-1.1+3.7*(i-j.low)/(j.off-j.low):i<j.land?2.6:Math.max(.1,2.6-(i-j.land)*j.dt*5);
const hx=-c*.5,L=[];[-.12,.12].forEach(z=>{const H=[hx,h+lift,z],A=[0,.08+lift,z],dx=A[0]-H[0],dy=A[1]-H[1],d=Math.min(.86,Math.hypot(dx,dy)),m=Math.sqrt(Math.max(0,.1936-d*d/4)),K=[(H[0]+A[0])/2+m*-dy/d,(H[1]+A[1])/2+m*dx/d,z*1.15],T=air?[.07,lift-.03,z]:[.16,.03+lift,z];L.push([H,K,.095,.062,0],[K,A,.062,.036,0],[A,T,.042,.03,1])});
return[...L,...upper([hx,h+lift,0],Math.min(.95,c*1.75)+.03,[[sw,.35],[sw,.35]])]};

// ---- the scenes
let dist=0,phase=0;const JN=['h0','h1','f0','f1'],jt=[0,0,0];
const F={
run:{w:2.9,h:2.12,c:[0,.9,0],yaw:.42,pitch:.1,rigid:1,draw(t,dt){const v=st.speed;dist+=v*dt*.42;phase+=dt*(3.1+v*.5);const B=run(phase,v),nb=Math.round(N*.58),nt=Math.round(N*.1);body(B,nb,1,0,0,0,small?.05:.042);
const rate=3.1+v*.5;for(let i=0;i<nt;i++){const e=seeds[i],d=((i/4|0)%15+e[0])*.03,o=joint(phase-d*.667*rate,v,JN[i%4],jt);put(o[0]-d*v*.42-.04,o[1]+(e[1]-.5)*.05,o[2]+(e[2]-.5)*.05,1,.03*(1-d/.48))}
turf(N-k,9,4.4,dist,12)}},
bars:{key:()=>st.metric,w:4.7,h:3,c:[0,1.12,0],yaw:-.32,pitch:.2,draw(){const m=st.metric,a=[...GP].sort((x,y)=>y[m]-x[m]),mx=a[0][m],lo=m=='Top speed'?60:0,rank={};a.forEach((p,i)=>rank[p.i]=i);const per=Math.floor(N*.86/12),rows=Math.floor(per/12);
GP.forEach(p=>{const x=(rank[p.i]-5.5)*.37,h=(p[m]-lo)/(mx-lo)*2.2+.05,need=p['Top speed']<90;for(let i=0;i<rows*12;i++){const c=i%12,y=(i/12|0)/(rows-1)*h;put(x+(c%4-1.5)*.066,y,((c/4|0)-1)*.09,need?1:0,.042)}
mark(x,-.17,.1,String(p.i+1).padStart(2,'0'));if(rank[p.i]%(small?6:3)==0||rank[p.i]==11)mark(x,h+.16,0,f(p[m])+{Distance:' m','High speed':' m','Top speed':'%'}[m],1)});turf(N-k,5.6,1.6,0,0)}},
profile:{key:()=>S.insitu.a+'|'+S.insitu.s,w:4.9,h:3,c:[.05,1.1,0],yaw:.3,pitch:.12,draw(t){const{a,s}=S.insitu,r=rnd(11),X=v=>v/11*4.6-2.3,Y=q=>q/10*2.5,nc=Math.round(N*.42),nl=Math.round(N*.2);for(let i=0;i<nc;i++){const v=r()*s*.97,q=(a-a/s*v)*Math.pow(r(),1.6)*.93;put(X(v),Y(q),(r()-.5)*.9,3,.034)}
for(let i=0;i<Math.round(N*.1);i++){const v=.6+r()*(s-.9),q=a-a/s*v-Math.abs(gs(r))*.22;put(X(v),Y(Math.max(.05,q)),gs(r)*.12,0,.05)}
for(let i=0;i<nl;i++){const g=(i>>2)/(nl/4),an=i*1.571;put(X(s*g)+Math.cos(an)*.018,Y(a*(1-g))+Math.sin(an)*.018,Math.sin(an+1)*.02,2,.04)}
const ax=N-k;for(let i=0;i<ax;i++){const g=(i>>1)/(ax/2);i%2?put(X(11*g),0,0,0,.022):put(X(0),Y(10*g),0,0,.022)}mark(X(0),Y(a)+.17,0,f(a,1)+' m/s²',1);mark(X(s),-.17,0,f(s,1)+' m/s',1);mark(X(5),-.17,0,'Speed');mark(X(0),Y(10)+.02,0,'Acceleration')}},
pulse:{w:5.1,h:2.9,c:[0,1.05,0],yaw:-.36,pitch:.16,draw(t){const q=hrFill(),X=i=>i/179*4.9-2.45,Y=h=>(h-100)/85*2.1,D=5,out=[],nm=Math.round(N*.5),nf=Math.round(N*.2),nl=Math.round(N*.08),nt=N-nm-nf-nl,A=(arr,x)=>{const i=Math.min(arr.length-2,Math.floor(x)),g=x-i;return arr[i]+(arr[i+1]-arr[i])*g},beat=x=>1+1.1*Math.exp(-(((x-((t*1.5)%6.4-3.1))/.16)**2)),tot=179-(q.z-q.a);
for(let i=0;i<nm;i++){let x=Math.floor(i/D)/(nm/D)*tot;if(x>q.a)x+=q.z-q.a;put(X(x),Y(A(HR.tr,x)),(i%D-2)*.075,0,.036*beat(X(x)))}
for(let i=0;i<nf;i++){const x=Math.floor(i/D)/(nf/D)*(q.z-q.a);put(X(x+q.a),Y(A(q.M,x)),(i%D-2)*.075,1,.044*beat(X(x+q.a)))}
for(let i=0;i<nl;i++){const x=i/nl*(q.z-q.a);put(X(x+q.a),Y(A(q.L,x)),0,2,.03)}for(let i=0;i<nt;i++)put(X(i/nt*179),0,(i%3-1)*.15,3,.026);mark(X((q.a+q.z)/2),-.17,0,'Strap off for '+f(S.hr.g)+' min',1);mark(X(12),Y(188),0,'Heart rate')}},
chase:{w:5.5,h:4,c:[0,.2,0],yaw:-.22,pitch:.72,rigid:1,draw(t,dt){st.chaseT+=dt;const T=st.chaseT%6.5,c=CH[st.player].c,X=v=>(v-35)/65*4.9-2.5,nb=Math.floor(N*.55/8),nt=Math.floor(N*.12/8);
c.forEach((v,j)=>{const z=(j-3.5)*.56,e=Math.min(1,T/2.6),g=1-(1-e)**2.2,x=X(35+(v-35)*g),fast=T<2.6?8.5:1.2;body(stride(T<2.6?T*9.5+j:2.6*9.5+j+(T-2.6)*2.6,fast),nb,.4,x,0,z,small?.032:.026,v>=80?0:1);for(let i=0;i<nt;i++)put(X(35+(v-35)*g*(i/nt)),.02+.16*(i%2),z,v>=80?2:1,.024*(i/nt));if(T>2.3&&(!small||j%2==0))mark(x+.42,.34,z,f(v)+'%',1)});
const nw=Math.round(N*.08);for(let i=0;i<nw;i++)put(X(80)+(i%2)*.04,.01,(i/nw-.5)*4.7,2,.05);mark(X(80),.02,2.55,'80% of own best',1);turf(N-k,5.6,4.6,0,0,.022)}},
jump:{w:4.4,h:4.15,c:[0,.62,0],yaw:.36,pitch:.04,rigid:1,draw(t){const T=st.scrub>=0?st.scrub*2.1:Math.min(2.1,(t*.42)%2.5),nb=Math.round(N*.31);[[JA,-1.05,0],[JB,1.05,1]].forEach(([j,x,role])=>body(squat(j,T),nb,1,x,0,0,small?.05:.042,role));
const Y=f=>-1.42+f*.3,X=s=>s/2.1*4.2-2.1,nc=Math.round(N*.13);[[JA,0],[JB,1]].forEach(([j,role],s)=>{for(let i=0;i<nc;i++){const u=(i>>1)/(nc/2)*2.1,q=Math.min(j.F.length-1,Math.floor(u/j.dt)),now=Math.exp(-(((u-T)/.05)**2));put(X(u),Y(j.F[q])+(i%2)*.022,s*.12,role,.03*(1+now*1.6))}});
const nw=Math.round(N*.02);for(let i=0;i<nw;i++)put(X(T),-1.42+i/nw*1.1,.06,2,.026);mark(X(1.05),-1.66,0,'Force through the ground');turf(Math.round((N-k)*.95),4.6,1.3,0,0);rest()}}};
F.run.name='run';

// ---- camera, scroll and pointer
const ptr={x:9,y:9,tx:9,ty:9,yaw:0,pit:0,dyaw:0,drag:0,lx:0};
addEventListener('pointermove',e=>{ptr.tx=e.clientX/innerWidth*2-1;ptr.ty=1-e.clientY/innerHeight*2;if(ptr.drag){ptr.dyaw+=(e.clientX-ptr.lx)*.009;ptr.lx=e.clientX}},{passive:true});
addEventListener('pointerdown',e=>{if(e.target.closest('[data-scene]')&&!e.target.closest('a,button,input,label,p,h1,h2')){ptr.drag=1;ptr.lx=e.clientX;document.body.classList.add('drag')}});
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,e=>{ptr.drag=0;document.body.classList.remove('drag');if(e.pointerType=='touch'){ptr.tx=ptr.ty=9}}));document.addEventListener('pointerleave',()=>ptr.tx=ptr.ty=9);
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
let labOn=null,secs=[],cur='',age=0,last=0,T=0,dirty=1,cam=null,gone=1,shown=0;const pool=[];
let W=0,H=0,page=0,kept='',settle=0,res=2,slow=0,seen=0,avg=16,was=0,tried=0;const nil=[];
// the canvas uses the tallest screen size, so a phone's sliding address bar never resizes it
const measure=()=>{W=innerWidth;H=cv.clientHeight||innerHeight;const y=scrollY;page=!!document.querySelector('.top[data-scene]');document.body.classList.toggle('page',page);secs=[...document.querySelectorAll('[data-scene]')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return{el:e,id:e.dataset.scene,ground:e.dataset.ground,plain:e.dataset.plain,top:r.top+y,h:r.height}});
const d=Math.min(devicePixelRatio||1,res,Math.sqrt(3.2e6/(W*H))),cw=Math.round(W*d),chh=Math.round(H*d);if(cv.width!=cw||cv.height!=chh){cv.width=cw;cv.height=chh;gl.viewport(0,0,cw,chh)}dirty=1};
const refresh=()=>{measure()};let mq=0;const later=()=>{if(!mq)mq=requestAnimationFrame(()=>{mq=0;measure()})};new ResizeObserver(later).observe(document.body);addEventListener('resize',()=>{if(innerWidth!=W||cv.clientHeight!=H)later()});
// if a device can't keep up, draw fewer pixels; if that doesn't help, put them back
const pace=ms=>{if(ms>100){seen=0;return}avg+=(ms-avg)*.06;if(++seen<70)return;if(slow&&!tried){tried=1;if(avg>was*.9){res=slow;slow=0;seen=-1e9;measure();return}slow=0}if(avg>21&&res>1){slow=res;was=avg;tried=0;res=Math.max(1,Math.min(devicePixelRatio||1,res)*.75);seen=0;measure()}};
const frame=now=>{requestAnimationFrame(frame);const raw=now-last,dt=Math.min(.05,raw/1000||.016);last=now;const sy0=page?0:scrollY,vis=!page||scrollY<(secs[0]?secs[0].top+secs[0].h:0),rs=vis?secs.filter(q=>q.top+q.h>sy0&&q.top<sy0+H).map(q=>[q,{top:q.top-sy0,bottom:q.top+q.h-sy0,height:q.h}]):nil;
if(!rs.length){if(!gone){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);lab.hidden=true;gone=1}return}if(gone){gone=0;lab.hidden=false;seen=0}else pace(raw);
if(calm&&!dirty&&shown==scrollY+'|'+W+'|'+H)return;shown=scrollY+'|'+W+'|'+H;dirty=0;
const mid=rs.find(q=>q[1].top<=H*.56&&q[1].bottom>H*.56)||rs[0],id=mid[0].id,s=F[id];if(cur!=id+mid[0].el.id){cur=id+mid[0].el.id;age=0;ptr.dyaw=0;if(id=='chase')st.chaseT=0}age+=dt;T+=calm?0:dt;if(calm)st.chaseT=3;
const d=cv.height/H,chh=cv.height;const asp=W/H,wide=W>=860,fv=.63,tp=page?mid[1]:null,hr=tp?Math.min(1,tp.height/H):1,need=Math.max(s.w/(fv*asp*(wide?.54:.84)),s.h/(fv*(wide?.8:.43)*hr)),ez=calm?1:1-Math.pow(.02,dt);
ptr.x+=(ptr.tx-ptr.x)*.2;ptr.y+=(ptr.ty-ptr.y)*.2;const on=Math.abs(ptr.tx)<=1;ptr.yaw+=((on?ptr.tx*.22:0)-ptr.yaw)*.08;ptr.pit+=((on?-ptr.ty*.07:0)-ptr.pit)*.08;
const goal=[need,s.yaw,s.pitch,...s.c,wide?.42:0,wide?0:.45];cam=cam&&!calm?cam.map((v,i)=>v+(goal[i]-v)*ez):goal;
const[D,y0,p0,cx,cy,cz,ox,oc]=cam,oy=tp?1-2*(tp.top+tp.height*(wide?.55:.29))/H:oc,yaw=y0+ptr.yaw+ptr.dyaw,pit=Math.max(.02,p0+ptr.pit),cp=Math.cos(pit),sp=Math.sin(pit),sy=Math.sin(yaw),cyw=Math.cos(yaw);eye=[cx+D*cp*sy,cy+D*sp,cz+D*cp*cyw];
const X=[cyw,0,-sy],Y=[-sp*sy,cp,-sp*cyw],Z=[cp*sy,sp,cp*cyw],dot=(a)=>-(a[0]*eye[0]+a[1]*eye[1]+a[2]*eye[2]),V=[X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,dot(X),dot(Y),dot(Z),1],fl=2/fv,P=[fl/asp,0,0,0,0,fl,0,0,0,0,-1.002,-1,0,0,-.2002,0],M=mul(P,V);
const key=s.key&&cur+s.key(),same=key&&key==kept;kept=key;if(!same){k=0;marks=[];s.draw(T,calm?0:dt);rest();settle=0}else settle+=dt;const still=same&&settle>3;const snap=calm||(s.rigid&&age>1.5),lk=s.rigid?Math.max(0,(age-.5)/1):0;
if(!still)for(let i=0;i<N;i++){const j=i*3,g=snap?1:Math.min(1,(1-Math.pow(1-kk[i],dt*60))+lk*lk);pos[j]+=(tgt[j]-pos[j])*g;pos[j+1]+=(tgt[j+1]-pos[j+1])*g;pos[j+2]+=(tgt[j+2]-pos[j+2])*g;const z=at[i*2+1];at[i*2+1]=snap?wz[i]:z+(wz[i]-z)*Math.min(1,g*1.6)}
// colours flip exactly where one coloured section meets the next
const top=rs[0],b=top[1].top>0?top[1].top:top[1].bottom,A=top[1].top>0?null:top[0],B=top[1].top>0?top[0]:rs[1]&&rs[1][0],pal=new Float32Array(32);[A,B].forEach((e,q)=>{if(e)PAL[e.ground].forEach((c,i)=>pal.set([...c,1],q*16+i*4))});
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(u.m,false,M);gl.uniform2f(u.off,ox,oy);gl.uniform2f(u.mouse,ptr.x,ptr.y);gl.uniform1f(u.asp,asp);gl.uniform1f(u.px,chh/2*fl);gl.uniform1f(u.edge,chh-b*d);gl.uniform4fv(u.pal,pal);
if(!still){gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);gl.bindBuffer(gl.ARRAY_BUFFER,ba);gl.bufferSubData(gl.ARRAY_BUFFER,0,at)}gl.drawArrays(gl.POINTS,0,N);
const show=(age>.7||calm)&&!mid[0].plain&&mid[1].top<H*.25&&mid[1].bottom>H*.75;const cl=mid[0].ground=='ink'?'lt':'';if(lab.className!=cl)lab.className=cl;if(show!=labOn){labOn=show;lab.style.opacity=show?1:0}if(show){for(let i=0;i<marks.length;i++){const m=marks[i];let e=pool[i];if(!e){const n=document.createElement('span');lab.append(n);e=pool[i]={n,t:'',b:0,x:0,y:0,o:1}}
const w=M[3]*m[0]+M[7]*m[1]+M[11]*m[2]+M[15],px=((M[0]*m[0]+M[4]*m[1]+M[8]*m[2]+M[12])/w+ox+1)/2*W,py=(1-(M[1]*m[0]+M[5]*m[1]+M[9]*m[2]+M[13])/w-oy)/2*H;if(e.t!=m[3])e.n.textContent=e.t=m[3];if(e.b!=!!m[4]){e.b=!!m[4];e.n.className=e.b?'big':''}if(!e.o){e.o=1;e.n.style.visibility=''}if(Math.abs(px-e.x)+Math.abs(py-e.y)>.15){e.x=px;e.y=py;e.n.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-50%)`}}
for(let i=marks.length;i<pool.length;i++)if(pool[i].o){pool[i].o=0;pool[i].n.style.visibility='hidden'}}};
gl.clearColor(0,0,0,0);measure();requestAnimationFrame(frame);
return{st,on:true,refresh,poke(){dirty=1},hrFill,CH,JA,JB}})();
