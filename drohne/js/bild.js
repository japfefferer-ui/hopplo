/* WebGL-2-Bild: Nachthimmel, Materialien, Mondschatten, Lichtkarte, Funken */
const cv=$('welt'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
let zeichne=()=>{},groesse=()=>{},qual=min(devicePixelRatio||1,2),kam=null;
if(gl){
const HIMMEL=`
uniform vec3 uS;uniform float uZt;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 dunst(vec3 d){vec2 q=normalize(d.xz+1e-5);float w=max(-q.x,0.),m=max(dot(q,normalize(uS.xz)),0.);return vec3(.155,.265,.445)+vec3(.55,.20,.05)*pow(w,3.)*.62+vec3(.10,.15,.20)*m*m;}
vec3 himmel(vec3 d){float y=max(d.y,0.);vec3 c=mix(dunst(d),vec3(.075,.165,.355),smoothstep(0.,.32,y));c=mix(c,vec3(.022,.060,.165),smoothstep(.2,.9,y));float s=max(dot(d,uS),0.);return c+vec3(.42,.52,.66)*(pow(s,10.)*.20+pow(s,90.)*.34);}`;
const KOPF='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,KOPF+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 ['aP','aN','aC','aE'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const pWelt=prog(`in vec3 aP;in vec3 aN;in vec3 aC;in vec2 aE;uniform mat4 uVP,uM,uL;uniform vec4 uT;uniform vec3 uAk;uniform float uG;out vec3 vN,vC,vW;out vec4 vL;flat out vec2 vE;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;float m=floor(aE.y*255.+.5);vC=m==9.?aC*uAk:aC;vC=mix(vC,uT.rgb*vC,uT.a);vE=vec2(max(aE.x,uG),m);vL=uL*w;gl_Position=uVP*w;}`,
`in vec3 vN,vC,vW;in vec4 vL;flat in vec2 vE;uniform vec3 uK;uniform vec4 uD,uDf;uniform vec3 uDr;uniform sampler2DShadow uZ;uniform sampler2D uLm;out vec4 o;${HIMMEL}
void main(){vec3 N=normalize(vN),d=vW-uK;float l=length(d);d/=l;int m=int(vE.y+.5);float e=vE.x,nah=1.-smoothstep(10.,60.,l),mitte=1.-smoothstep(50.,170.,l);vec3 c=vC,plus=vec3(0.);bool fluss=N.y>.35;
if(m==6){float a=ns(vW.xz*.35),b=ns(vW.xz*1.7);c*=1.-.13*(a*.6+b*.4*mitte+.2*(1.-mitte));
 if(nah>0.&&fluss){vec2 q=vW.xz*2.3;float g=ns(q);N=normalize(N+vec3(g-ns(q+vec2(.35,0)),0.,g-ns(q+vec2(0,.35)))*.55*nah);vec2 z=floor(vW.xz*17.);float s=h2(z);if(s>.982)plus+=vec3(.75,.85,1.)*smoothstep(.80,1.,sin(s*900.+dot(d,vec3(23.,31.,17.))))*nah*.9;}}
else if(m==1){float k=abs(N.y)>.7?vW.x*.8+vW.z*.6:vW.y,u=k/.27,f=fract(u);c*=.80+.34*h2(vec2(floor(u),3.));c*=1.-.42*mitte*(1.-smoothstep(.0,.10,f));c*=1.-.22*nah*ns(vec2((vW.x+vW.z)*1.3,vW.y*24.));}
else if(m==2){c*=.90+.14*ns(vec2(vW.x+vW.z,vW.y)*2.6);c*=1.-.08*nah*ns(vec2(vW.x-vW.z,vW.y)*15.);}
else if(m==3){float s=ns(vec2(vW.y*.42+ns(vW.xz*.09)*4.,(vW.x+vW.z)*.05));c*=.66+.6*s;c*=.86+.28*ns(vW.xz*.7+vW.y);float w=smoothstep(.50,.62,N.y+ns(vW.xz*.22+vW.y*.1)*.34-.1);c=mix(c,vec3(.93,.95,1.),w*.85);}
else if(m==8){vec2 q=vec2((abs(N.x)>abs(N.z)?vW.z:vW.x)/.62,vW.y/.30);q.x+=step(1.,mod(q.y,2.))*.5;vec2 f=fract(q);float fu=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));c*=.78+.38*h2(floor(q));c*=mix(1.,.62+.38*smoothstep(.03,.13,fu),mitte);}
else if(m==5){float g=ns(vec2(vW.x*2.+vW.z*5.,vW.y*7.));float g2=ns(vec2(vW.x*9.-vW.z*7.,vW.y*5.));c*=.60+.55*g+.35*g2*nah;c=mix(c,vec3(.86,.92,1.),smoothstep(.62,.9,g2*.6+N.y*.5)*.42);}
else if(m==4){float r=ns(vW.xz*.3),k=smoothstep(.485,.5,ns(vW.xz*.55+4.))*smoothstep(.515,.5,ns(vW.xz*.55+4.));N=normalize(vec3((ns(vW.xz*1.4)-.5)*.05,1.,(ns(vW.xz*1.4+9.)-.5)*.05));c=mix(c*.42,c*.62,r)+k*.10;c+=.07*nah*smoothstep(.93,1.,ns(vec2(vW.x*.7+vW.z*.5,(vW.x-vW.z)*13.)));vec3 R=reflect(d,N);float fr=.14+.72*pow(1.-max(dot(-d,N),0.),3.);plus+=himmel(R)*fr+vec3(.9,.95,1.)*pow(max(dot(R,uS),0.),220.)*.8;}
float nl=max(dot(N,uS),0.),sh=1.;vec3 q=vL.xyz*.5+.5;float rand=max(abs(vL.x),abs(vL.y));
if(rand<1.&&q.z<1.&&nl>0.){q.z-=.0008+.0016*(1.-nl);float a=0.;const float t=1./2048.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture(uZ,vec3(q.xy+vec2(i,j)*t,q.z));sh=mix(a/9.,1.,smoothstep(.9,1.,rand));}
vec3 amb=mix(vec3(.15,.18,.30),vec3(.27,.37,.60),N.y*.5+.5);vec3 licht=amb+vec3(.40,.50,.70)*nl*sh;
vec2 lu=vW.xz/300.+.5;if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){vec4 g=texture(uLm,lu);float h=max(vW.y-(g.a*40.-10.)-2.2,0.);vec2 rd=min(lu,1.-lu);float st=exp(-h*.17)*smoothstep(0.,.05,min(rd.x,rd.y));licht*=1.-.42*min(1.,g.r*1.6)*st;licht+=g.rgb*vec3(1.75,1.62,1.25)*st*(.80+.2*N.y);}
vec3 dv=uD.xyz-vW;float dl=length(dv);if(uD.w>0.&&dl<26.){float a=max(dot(N,dv/dl),0.);licht+=uDf.rgb*uDf.a*a/(1.+dl*dl*.5);float keg=dot(-dv/dl,uDr);licht+=vec3(1.,.95,.82)*uD.w*smoothstep(.80,.97,keg)*a/(1.+dl*dl*.022);}
vec3 r=c*licht+plus*(.35+.65*sh);
if(m==12){float g=ns(vec2(vW.x+vW.z,vW.y)*2.2);r=mix(r,c*(.80+.45*g)*(1.05+.05*sin(uZt*3.+vW.x)),e);}
else if(m==13){float t=h2(floor(vW.xz*2.+vW.y));r=mix(r,c*(.62+.62*smoothstep(-.3,.6,sin(uZt*2.2+t*6.283))),e);}
else r=mix(r,c*1.15,e);
float f=1.-exp(-pow(l*.00122,1.5));r=mix(r,dunst(d),clamp(f,0.,.94)*(1.-.5*e));r=r*(1.+r*.10)/(1.+r*.16);o=vec4(r,1.);}`);
const pSch=prog(`in vec3 aP;uniform mat4 uL;void main(){gl_Position=uL*vec4(aP,1.);}`,`out vec4 o;void main(){o=vec4(1.);}`);
const pHim=prog(`uniform vec3 uF,uR,uU;uniform vec4 uX;out vec3 vD;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vD=uF+uR*(p.x-uX.w)*uX.x+uU*(p.y-uX.z)*uX.y;gl_Position=vec4(p,1.,1.);}`,
`in vec3 vD;out vec4 o;${HIMMEL}
void main(){vec3 d=normalize(vD),c=himmel(d);float s=dot(d,uS);
if(d.y>.03){vec2 p=d.xz/(1.+d.y);float hoch=smoothstep(.03,.3,d.y);
 for(int i=0;i<2;i++){float n=i==0?95.:190.;vec2 g=p*n,z=floor(g),f=fract(g)-.5;float h=h2(z+float(i)*7.);if(h>.90){vec2 v=(vec2(h2(z+3.),h2(z+5.))-.5)*.6;float t=.65+.35*sin(uZt*(1.+h*3.)+h*90.);c+=mix(vec3(.75,.85,1.),vec3(1.,.9,.72),h2(z+1.))*smoothstep(.16*(1.4-float(i)*.5),0.,length(f-v))*(h-.90)*9.*t*hoch;}}
 vec2 q=d.xz/(d.y+.22);float zug=ns(q*.9+vec2(uZt*.012,0.))*2.2;float b=q.y*.9+zug+q.x*.25;
 for(int i=0;i<2;i++){float fi=float(i),w=abs(fract(b*.30+fi*.42+ns(q*1.7+fi*5.-uZt*.02)*.32)-.5)*2.;float v=pow(1.-w,7.)*smoothstep(.10,.30,d.y)*smoothstep(.95,.45,d.y)*smoothstep(.35,-.5,d.z);v*=.55+.45*ns(vec2(b*14.+fi*9.,uZt*.25));c+=mix(vec3(.12,.85,.52),vec3(.50,.28,.80),smoothstep(.25,.75,d.y+fi*.12))*v*.42;}
 vec2 w2=vec2(q.x*.7+q.y*.4,q.y*1.9-q.x*.9);float wo=ns(w2*1.1+uZt*.006)*.55+ns(w2*2.7+4.)*.3+ns(w2*5.9)*.15;wo=smoothstep(.56,.86,wo)*smoothstep(.03,.2,d.y);c=mix(c,mix(vec3(.16,.25,.42),vec3(.62,.70,.84),pow(max(s,0.),8.)),wo*.5);}
float r=sqrt(max(0.,2.-2.*s))/.052;if(r<1.){vec3 a=normalize(cross(uS,vec3(0,1,0)));vec2 mq=vec2(dot(d,a),dot(d,cross(a,uS)))/.052;float k=ns(mq*2.2+3.)*.6+ns(mq*5.)*.4;c=mix(c,vec3(1.,.97,.88)*(1.02-.26*smoothstep(.45,.75,k)),smoothstep(1.,.95,r));}
vec2 a=normalize(d.xz);for(int i=0;i<2;i++){float g=float(i),h=(.125-.05*g)*(.35+.9*ns(a*(3.+g*2.)+g*7.)+.28*ns(a*(13.+g*9.))+.1*ns(a*41.));c=mix(c,mix(dunst(d),vec3(.12,.20,.35),.35+.3*g),(1.-smoothstep(h-.0025,h+.0025,d.y))*smoothstep(-.07,.03,d.y));}
o=vec4(c,1.);}`);
const pWeich=prog(`uniform mat4 uVP;uniform vec3 uO,uA,uB;out vec2 vQ;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;gl_Position=uVP*vec4(uO+uA*q.x+uB*q.y,1.);}`,
`in vec2 vQ;uniform vec4 uC;uniform int uArt;out vec4 o;void main(){float a;if(uArt==0){a=max(0.,1.-dot(vQ,vQ));a*=a;}else if(uArt==1){float r=length(vQ);a=smoothstep(1.,.94,r)*(.30+.70*r);}else a=(1.-abs(vQ.x))*(.5-.5*vQ.y);o=vec4(uC.rgb,uC.a*a);}`);
const pPkt=prog(`in vec3 aP,aN;in vec3 aC;uniform mat4 uVP;uniform vec3 uK;uniform float uZt,uPx;uniform int uArt;out vec4 vF;
void main(){vec3 p=aP;float a=1.,g=aC.x;if(uArt==1){float t=fract(aC.y+uZt*.07);p+=vec3(t*3.5+sin(t*9.+aP.x)*.35,t*11.,t*1.6);a=(1.-t)*smoothstep(0.,.12,t)*.30;g*=.5+t*1.6;}
else if(uArt==2){p=mod(aP+vec3(uZt*1.1+sin(uZt+aP.y)*.4,-uZt*2.1,uZt*.4)-uK,44.)-22.;float l=length(p);a=smoothstep(22.,13.,l)*smoothstep(.6,2.5,l)*.9;p+=uK;}
else if(uArt==3){a=aC.y;}
else a=.40+.12*sin(uZt*2.2+aC.y*40.);
vec4 c=uVP*vec4(p,1.);gl_Position=c;float s=uPx*g/max(c.w,.1);gl_PointSize=clamp(s,uArt==2?1.6:1.5,uArt==2?10.:200.);if(uArt==3)a*=(1.-smoothstep(60.,190.,s)*.8)*smoothstep(.9,3.4,c.w);if(uArt==0||uArt==3){gl_Position.z-=.0006*c.w;}if(uArt==0){a*=1.-.8*smoothstep(200.,1500.,c.w);a*=smoothstep(0.,2.5,s)*(1.-smoothstep(120.,240.,s)*.7);}vF=vec4(aN,a);}`,
`in vec4 vF;uniform int uArt;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=1.-r;if(uArt==0)a=a*a*a*.72+pow(a,16.)*.5;else if(uArt==3)a=a*a;o=vec4(vF.rgb,vF.a*a);}`);

/* ---------- Puffer ---------- */
const eckVao=u8=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);for(const[i,n,t,o]of[[0,3,gl.FLOAT,0],[1,3,gl.BYTE,12],[2,3,gl.UNSIGNED_BYTE,16],[3,2,gl.UNSIGNED_BYTE,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,t!=gl.FLOAT,24,o)}return{v,b,n:u8.length/24}};
const G={};for(const k of Object.keys(T)){G[k]=eckVao(T[k].u8.subarray(0,T[k].n*24));T[k]=null}
/* Die feste Welt in Kacheln sortieren, damit nur Sichtbares gezeichnet wird */
const KN=14,KG=2*HALB/KN,kacheln=[];const DREIECKE=W.n/3;
{const n=W.n/3,zelle=new Uint16Array(n),anz=new Uint32Array(KN*KN+1),f=W.f32;for(let i=0;i<n;i++){const j=i*18,x=clamp(floor((f[j]+f[j+6]+f[j+12])/3/KG+KN/2),0,KN-1),z=clamp(floor((f[j+2]+f[j+8]+f[j+14])/3/KG+KN/2),0,KN-1);zelle[i]=z*KN+x;anz[zelle[i]+1]++}for(let i=0;i<KN*KN;i++)anz[i+1]+=anz[i];
 const pos=anz.slice(),neu=new Uint32Array(n*18),alt=new Uint32Array(W.f32.buffer,0,n*18);const box=Array.from({length:KN*KN},()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let i=0;i<n;i++){const z=zelle[i],q=pos[z]++*18,j=i*18,b=box[z];for(let k=0;k<18;k++)neu[q+k]=alt[j+k];for(let k=0;k<18;k+=6)for(let a=0;a<3;a++){const v=f[j+k+a];if(v<b[a])b[a]=v;if(v>b[a+3])b[a+3]=v}}
 for(let i=0;i<KN*KN;i++)if(anz[i+1]>anz[i])kacheln.push({a:anz[i]*3,n:(anz[i+1]-anz[i])*3,b:box[i]});G.W=eckVao(new Uint8Array(neu.buffer));W.u8=W.i8=W.f32=null}
const sichtbar=(VP,b)=>{for(let k=0;k<6;k++){const r=k>>1,s=k&1?-1:1,A=VP[3]+s*VP[r],B=VP[7]+s*VP[4+r],C=VP[11]+s*VP[8+r],E=VP[15]+s*VP[12+r];if(A*(A>0?b[3]:b[0])+B*(B>0?b[4]:b[1])+C*(C>0?b[5]:b[2])+E<0)return false}return true};
const pktVao=(f,art=gl.STATIC_DRAW)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,art);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}return{v,b,n:f.length/9}};
const acht=a=>{const o=new Float32Array(a.length/8*9);for(let i=0,j=0;i<a.length;i+=8,j+=9)for(let k=0;k<8;k++)o[j+k]=a[i+k];return pktVao(o)};
const gGl=acht(glueh),gRa=acht(rauch),fl=[];for(let i=0;i<(RUHIG?0:1500);i++)fl.push(zufall()*44,zufall()*44,zufall()*44,.92,.95,1,.045+zufall()*.05,zufall());const gFl=acht(fl),leer=gl.createVertexArray(),fuDat=new Float32Array(900*9),gFu=pktVao(fuDat,gl.DYNAMIC_DRAW);

weite.vao=eckVao;weite.punkte=acht;weite.weg=c=>{for(const g of[c.g,c.licht,c.rauch])if(g){gl.deleteVertexArray(g.v);gl.deleteBuffer(g.b)}};

/* Lichtkarte: von oben gesehen, wo Fenster, Laternen und Buden den Schnee anstrahlen. Alpha = Bodenhöhe */
const LK=512,lk=new Float32Array(LK*LK*3),lb=new Uint8Array(LK*LK*4);
for(const[x,z,r,f,k]of LAMPEN){const px=(x/300+.5)*LK,pz=(z/300+.5)*LK,R=r*1.5/300*LK;for(let j=max(0,floor(pz-R));j<min(LK,pz+R);j++)for(let i=max(0,floor(px-R));i<min(LK,px+R);i++){const d=hypot(i+.5-px,j+.5-pz)/R;if(d<1){const w=(1-d*d)**2*k/(1+d*d*5),o=(j*LK+i)*3;lk[o]+=f[0]*w;lk[o+1]+=f[1]*w;lk[o+2]+=f[2]*w}}}
for(let j=0;j<LK;j++)for(let i=0;i<LK;i++){const o=(j*LK+i),a=max(lk[o*3],1e-6),s=1-exp(-a*.9);for(let k=0;k<3;k++)lb[o*4+k]=clamp(lk[o*3+k]/a*s*255*.62,0,255);lb[o*4+3]=clamp((boden((i+.5)/LK*300-150,(j+.5)/LK*300-150)+10)/40*255,0,255)}
const lt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,LK,LK,0,gl.RGBA,gl.UNSIGNED_BYTE,lb);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);

/* Mondschatten, einmal gerechnet */
const LR=V.norm(V.cross(V.mal(MOND,-1),[0,1,0])),LF=V.mal(MOND,-1),LU=V.cross(LR,LF),LB=205;
const LM=mul(new Float32Array([1/LB,0,0,0,0,1/LB,0,0,0,0,-1/420,0,0,0,0,1]),ansicht([-10,0,0],LR,LU,LF));
const zt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,zt);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
{gl.bindFramebuffer(gl.FRAMEBUFFER,gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.viewport(0,0,2048,2048);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pSch.p);gl.uniformMatrix4fv(pSch.u.uL,false,LM);gl.bindVertexArray(G.W.v);gl.drawArrays(gl.TRIANGLES,0,G.W.n);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());

window.flugInfo={dreiecke:DREIECKE,kacheln:kacheln.length};
let bw=1,bh=1;groesse=()=>{bw=max(1,round(innerWidth*qual));bh=max(1,round(innerHeight*qual));if(cv.width!=bw||cv.height!=bh){cv.width=bw;cv.height=bh}};groesse();

/* ---------- Kamera ---------- */
const BUEHNE=[.8,boden(.8,9.500)+2.9,9.5];let bk=3.6,by=.6;
const kamera=dt=>{let p,f,u,r;
 if(!S.modus){const h=S.zeigt=='hangar',hoch=innerWidth<innerHeight,k=1-exp(-dt*5);bk=mix(bk,(h?2.15:3)*(hoch?1:1.12),k);by=mix(by,h?.42:.5,k);const a=.12+(RUHIG?0:sin(uhr*.16)*.16);p=[BUEHNE[0]+sin(a)*bk,BUEHNE[1]+by,BUEHNE[2]+cos(a)*bk];f=V.norm(V.sub(V.add(BUEHNE,[0,h?.0:.42,0]),p));r=V.norm(V.cross(f,[0,1,0]));u=V.cross(r,f)}
 else if(S.fpv){const n=S.nick*(DR().flug?.9:.55)-.02,k=RUHIG?0:S.roll*(DR().flug?.9:.75),c=cos(S.yaw),s=sin(S.yaw);f=[-s*cos(n),sin(n),-c*cos(n)];const r0=[c,0,-s],u0=V.cross(r0,f);r=V.add(V.mal(r0,cos(k)),u0,sin(k));u=V.cross(r,f);p=V.add(V.add(S.p,f,.55),[0,.08,0])}
 else{S.cam??={yaw:S.yaw,d:4,y:S.p[1]};const K=S.cam;K.yaw+=(S.yaw-K.yaw)*(1-exp(-dt*6));K.y+=(S.p[1]-K.y)*(1-exp(-dt*9));let d=3.5+hypot(S.v[0],S.v[2])*.045;const s=sin(K.yaw),c=cos(K.yaw);K.st=mix(K.st||0,DR().flug?S.steig*.62:0,1-exp(-dt*4));const kv=cos(K.st),ks=sin(K.st),P=q=>[S.p[0]+s*q*kv,K.y+.55+q*(.27-ks),S.p[2]+c*q*kv];
  for(let q=.8;q<d;q+=.4){const z=P(q);if(stoss(z,.15)||z[1]<boden(z[0],z[2])+.2){d=max(1.1,q-.4);break}}K.d=d<K.d?mix(K.d,d,1-exp(-dt*16)):mix(K.d,d,1-exp(-dt*3));p=P(K.d);p[1]=max(p[1],boden(p[0],p[2])+.35);
  f=V.norm(V.sub(V.add([S.p[0],K.y+.35,S.p[2]],[-s*kv,ks,-c*kv],3),p));r=V.norm(V.cross(f,[0,1,0]));u=V.cross(r,f);const k=RUHIG?0:S.roll*(DR().flug?.38:.14);r=V.add(V.mal(r,cos(k)),u,sin(k));u=V.cross(r,f)}
 if(S.ruck>.02)p=V.add(p,[sin(uhr*61),sin(uhr*73),sin(uhr*57)],S.ruck*.12);return{p,f,u,r}};

const EINS=modell(0,0,0),AUS=[1,1,1,0];
zeichne=dt=>{const asp=bw/bh,hoch=asp<1,panel=!S.modus,fov=panel||RUHIG?1:1+smooth(17,52,V.len(S.v))*.32,ty=clamp(max(tan(panel?.42:.52),(panel?.36:.5)/asp),.3,.98)*fov,tx=ty*asp,off=panel?(hoch?(S.zeigt=='hangar'?.30:.18):0):hoch?.16:0,ofx=panel&&!hoch?-.42:0,K=kamera(dt),n=.1,f=2700;kam=K;weite.tick(K.p[0],K.p[2],weite.gebaut<60?14:4.5);
 const P=new Float32Array([1/tx,0,0,0,0,1/ty,0,0,-ofx,-off,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]),VP=mul(P,ansicht(K.p,K.r,K.u,K.f)),zeit=RUHIG?2:uhr;
 gl.viewport(0,0,bw,bh);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(pHim.p);gl.bindVertexArray(leer);{const h=pHim.u;gl.uniform3fv(h.uS,MOND);gl.uniform3fv(h.uF,K.f);gl.uniform3fv(h.uR,K.r);gl.uniform3fv(h.uU,K.u);gl.uniform4f(h.uX,tx,ty,off,ofx);gl.uniform1f(h.uZt,zeit)}gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(pWelt.p);const w=pWelt.u;gl.uniformMatrix4fv(w.uVP,false,VP);gl.uniformMatrix4fv(w.uL,false,LM);gl.uniform3fv(w.uS,MOND);gl.uniform3fv(w.uK,K.p);gl.uniform1f(w.uZt,zeit);gl.uniform1i(w.uZ,0);gl.uniform1i(w.uLm,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lt);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,zt);
 const M=S.p,LA=LACKE[S.f],bp=panel?BUEHNE:M;gl.uniform4f(w.uD,bp[0],bp[1],bp[2],S.modus?.85:0);gl.uniform4f(w.uDf,LA[0],LA[1],LA[2],S.modus?1.5:0);if(S.modus){const c=cos(S.yaw),s=sin(S.yaw);gl.uniform3fv(w.uDr,V.norm([-s,-.22,-c]))}else gl.uniform3f(w.uDr,0,0,-1);
 let ak=[1,1,1];const teil=(g,m,t=AUS,e=0,a=[1,1,1])=>{gl.uniformMatrix4fv(w.uM,false,m);gl.uniform4fv(w.uT,t);gl.uniform1f(w.uG,e);if(a!==ak){gl.uniform3fv(w.uAk,a);ak=a}gl.bindVertexArray(g.v);gl.drawArrays(gl.TRIANGLES,0,g.n)};
 gl.uniform3fv(w.uAk,ak);gl.uniformMatrix4fv(w.uM,false,EINS);gl.uniform4fv(w.uT,AUS);gl.uniform1f(w.uG,0);gl.bindVertexArray(G.W.v);
 {let a=-1,z=0;for(const k of kacheln)if(sichtbar(VP,k.b)){if(k.a==z)z+=k.n;else{if(z>a&&a>=0)gl.drawArrays(gl.TRIANGLES,a,z-a);a=k.a;z=k.a+k.n}}if(z>a&&a>=0)gl.drawArrays(gl.TRIANGLES,a,z-a)}
 const draussen=[];for(const c of weite.kacheln.values())if(sichtbar(VP,c.box)){draussen.push(c);gl.bindVertexArray(c.g.v);gl.drawArrays(gl.TRIANGLES,0,c.g.n)}
 const nahe=(x,z,d)=>{const q=[x-K.p[0],z-K.p[2]];return hypot(...q)<d&&q[0]*K.f[0]+q[1]*K.f[2]>-22};
 /* Bewegtes im Dorf */
 for(const s of[0,1]){const t=(uhr*.012+s*.5)%1,q=s?1-t:t;teil(G.GO,modell(mix(SEIL[0][0],SEIL[1][0],q)+SQ[0]*(s?2:-2),mix(SEIL[0][1],SEIL[1][1],q),mix(SEIL[0][2],SEIL[1][2],q)+SQ[2]*(s?2:-2),atan2(SEIL[1][0]-SEIL[0][0],SEIL[1][2]-SEIL[0][2]),0,RUHIG?0:sin(uhr*.9+s)*.03))}
 if(nahe(RAD.x,RAD.z,420)){const a=uhr*.10;teil(G.RR,modell(RAD.x,RAD.y,RAD.z,0,a));for(let i=0;i<12;i++){const b=i/12*2*PI-a;teil(G.GD,modell(RAD.x,RAD.y+sin(b)*RAD.r,RAD.z+cos(b)*RAD.r,0,0,sin(uhr+i)*.04),AUS,.12)}}
 if(nahe(KARU.x,KARU.z,300))teil(G.KA,modell(KARU.x,KARU.y+.35,KARU.z,-uhr*.42));
 if(nahe(PYR[0],PYR[1],160))teil(G.PY,modell(PYR[0],boden(...PYR),PYR[1],uhr*.5));
 {const a=zug(uhr);if(nahe(SEE.x,SEE.z,420))for(let i=0;i<5;i++){const b=a+i*.083,p=gleis(b),q=gleis(b-.03),d=V.norm(V.sub(q,p));teil(i?i%2?G.WA:G.WG:G.LO,modell(p[0],p[1]+.02,p[2],atan2(-d[0],-d[2]),Math.asin(d[1])),AUS,.05)}}
 if(nahe(SEE.x,SEE.z,170))for(let i=0;i<9;i++){const r=9+i*2.7,q=uhr*(.28-i*.016)*(i%4==3?-1:1)+i*1.9,x=SEE.x+cos(q)*r*1.05,z=SEE.z+sin(q)*r;teil(G['M'+i%4],modell(x,SEE.y+.06,z,-q+(i%4==3?0:PI),0,sin(uhr*1.8+i)*.16,i%3==2?.72:1),AUS,.04)}
 for(let i=0;i<8;i++){const quer=i<5,l=quer?96:44,t=(uhr*(.9+i*.09)+i*37)%(2*l),v=t<l?t:2*l-t,x=quer?-52+v:(i%2?1.6:-1.6),z=quer?mix(3.2,-1.4,(x+40)/82)+(i%2?1.2:-1.1):14+v,h=t<l?1:-1;if(nahe(x,z,120))teil(G['M'+i%4],modell(x,boden(x,z)+.1+abs(sin(uhr*5+i))*.05,z,quer?-h*PI/2:h>0?PI:0,0,sin(uhr*5+i)*.05,i%3==1?.75:1),AUS,.03)}
 /* Santas Schlitten */
 {const s=santa(uhr),A=modell(...s.p,s.yaw,s.nick+sin(uhr*1.4)*.04,0,1.35);teil(G.SL,A,AUS,.18);for(let i=0;i<7;i++){const k=i?ceil(i/2):4,x=i?(i%2?-.75:.75):0,q=mul(A,modell(x,.15+sin(uhr*7+i*1.3)*.14,-1.6-(i?k*2.35:4*2.35),0,sin(uhr*7+i*1.3+.8)*.09,0));teil(G.RE,q,AUS,.12)}}
 /* Modus-Teile */
 if(S.modus=='rennen'||S.modus=='mp-rennen')TORE.forEach((g,i)=>{if(i<S.n)return;const a=i==S.n,b=i==S.n+1,y=boden(g.p[0],g.p[2]);if(!nahe(g.p[0],g.p[2],300)&&!a)return;teil(G.KR,modell(...g.p,g.yaw),AUS,a?.28:.06);teil(G.RI,modell(...g.p,g.yaw),a?[1,.82,.32,1]:b?[1,.36,.26,1]:[.35,.5,.62,1],a?1:b?.7:.25);const h=g.p[1]-TR-.75-y;if(h>0)teil(G.PF,modell(g.p[0],y-.3,g.p[2],g.yaw,0,0,.34,h+.3,.34))});
 if(S.modus=='sterne')STERNORTE.forEach((p,i)=>{if(S.sterne[i])teil(G.ST,modell(p[0],p[1]+sin(uhr*2+i)*.12,p[2],uhr*1.6+i),AUS,.85)});
 const flieger=[];if(panel)flieger.push([BUEHNE[0],BUEHNE[1]+sin(uhr*1.7)*.04,BUEHNE[2],(RUHIG?.6:uhr*(S.zeigt=='hangar'?.7:.35)+.6),sin(uhr*1.1)*.05,cos(uhr*.9)*.05,S.d,S.f,DR().flug&&!RUHIG?smooth(-.2,.5,sin(uhr*.8)):0]);else if(!S.fpv)flieger.push([...M,S.yaw,S.nick,S.roll,S.d,S.f,flugAnteil(S.d,S.v)]);
 for(const a of andere.values())if(a.da&&S.modus&&nahe(a.p[0],a.p[2],260))flieger.push([...a.p,a.yaw,a.nick,a.roll+(a.hitT>.6?sin(a.hitT*22)*.4:0),a.d,a.f,flugAnteil(a.d,a.v)]);
 for(const q of flieger){const d=DROHNEN[q[6]],m=q.m=modell(q[0],q[1],q[2],q[3],q[4],q[5],d.gross),a=LACKE[q[7]];teil(G['D_'+d.id],m,AUS,panel?.10:.16,a);if(hypot(q[0]-K.p[0],q[2]-K.p[2])<40)d.props.forEach((p,i)=>{const sp=uhr*(41+i)*(i%2?1:-1);if(d.flug){const k=mul(m,modell(p[0],p[1],p[2],0,-q[8]*1.5));teil(G.MO,k,AUS,.1,a);teil(G.RO,mul(k,modell(0,.03,0,sp,0,0,p[3])),AUS,.1,a)}else teil(G.RO,mul(m,modell(p[0],p[1]+.02,p[2],sp,0,0,p[3])),AUS,.1,a)})}
 if(S.last){const a=S.pendel,h=S.d==4?.62:.56;teil(G.GE,modell(M[0],M[1]-h,M[2],S.yaw,S.nick+a[0]*.4,S.roll+a[1]*.4,.52),AUS,.12)}
 if(S.modus=='pakete'&&!S.last&&S.n<5)teil(G.GE,modell(DEPOT[0],boden(...DEPOT)+.9+sin(uhr*2)*.06,DEPOT[1],uhr*.6,0,0,.8),AUS,.2);
 for(const b of baelle)teil(G.SB,modell(...b.p,0,0,0,.15),AUS,.5);
 /* Weiche, durchsichtige Flächen */
 gl.enable(gl.BLEND);gl.depthMask(false);gl.useProgram(pWeich.p);gl.bindVertexArray(leer);const q=pWeich.u;gl.uniformMatrix4fv(q.uVP,false,VP);
 const weich=(o,a,b,c,art)=>{gl.uniform3fv(q.uO,o);gl.uniform3fv(q.uA,a);gl.uniform3fv(q.uB,b);gl.uniform4fv(q.uC,c);gl.uniform1i(q.uArt,art);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 const liegend=(x,y,z,r,c,n)=>{const a=V.norm(V.cross(n,[0,0,1])),b=V.cross(n,a);weich([x,y,z],V.mal(a,r),V.mal(b,r),c,0)};
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-3,-6);
 if(S.modus){const y=flaeche(M[0],M[2],M[1]+.3),ho=M[1]-y;liegend(M[0],y+.09,M[2],.7+ho*.035,[.01,.03,.08,clamp(.8-ho*.012,.25,.8)],y>boden(M[0],M[2])+.1?[0,1,0]:steigung(M[0],M[2]))}
 gl.disable(gl.POLYGON_OFFSET_FILL);
 for(const a of flieger){const m=a.m,k=mul(m,modell(0,0,0,0,DROHNEN[a[6]].flug?-a[8]*1.5:0)),A=[k[0],k[1],k[2]],B=[k[8],k[9],k[10]];for(const p of DROHNEN[a[6]].props){const o=DROHNEN[a[6]].flug?mul(mul(m,modell(p[0],p[1],p[2],0,-a[8]*1.5)),modell(0,.035,0)):mul(m,modell(p[0],p[1]+.025,p[2]));weich([o[12],o[13],o[14]],V.mal(A,p[3]),V.mal(B,p[3]),[.85,.92,1,.22],1)}}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 if(S.modus=='pakete'&&S.n<5){const z=S.last?ZIELE[S.n]:[DEPOT[0],boden(...DEPOT),DEPOT[1]],c=S.last?[.35,.9,.6]:[1,.75,.3],d=V.norm([z[0]-K.p[0],0,z[2]-K.p[2]]),s=[-d[2]*2,0,d[0]*2];weich([z[0],z[1]+22,z[2]],s,[0,22,0],[...c,.75],2);liegend(z[0],z[1]+.2,z[2],3.4,[...c,.9],steigung(z[0],z[2]))}
 for(const c of draussen)if(c.lod<2)for(const h of c.haus)if(hypot(h.x-K.p[0],h.z-K.p[2])<330)liegend(h.x,boden(h.x,h.z)+.5,h.z,15,[1,.5,.16,.42],steigung(h.x,h.z,6));
 /* Punkte: Rauch, Lichter, Funken, Schneefall */
 gl.useProgram(pPkt.p);const u=pPkt.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uK,K.p);gl.uniform1f(u.uZt,RUHIG?1:uhr);gl.uniform1f(u.uPx,bh/ty);
 const pkte=(g,art,a=0,n=g.n)=>{gl.uniform1i(u.uArt,art);gl.bindVertexArray(g.v);gl.drawArrays(gl.POINTS,a,n)};
 let na=0;for(const art of[1,0])for(const p of FU)if(p.art==art&&na<900){const o=na++*9,k=p.l/p.L;fuDat[o]=p.x;fuDat[o+1]=p.y;fuDat[o+2]=p.z;fuDat[o+3]=p.f[0];fuDat[o+4]=p.f[1];fuDat[o+5]=p.f[2];fuDat[o+6]=p.gr*(art?1.6-k*.6:1);fuDat[o+7]=art?min(1,k*2)*.7:min(1,k*1.6)}
 const ns=FU.reduce((s,p)=>s+(p.art==1),0);if(na){gl.bindBuffer(gl.ARRAY_BUFFER,gFu.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,fuDat,0,na*9)}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);pkte(gRa,1);for(const c of draussen)if(c.rauch)pkte(c.rauch,1);if(ns)pkte(gFu,3,0,min(ns,na));gl.blendFunc(gl.SRC_ALPHA,gl.ONE);pkte(gGl,0);for(const c of draussen)if(c.licht)pkte(c.licht,0);if(na>ns)pkte(gFu,3,ns,na-ns);
 const punkt=[];{const s=santa(uhr),A=mul(modell(...s.p,s.yaw,s.nick,0,1.35),modell(0,1.95+sin(uhr*7)*.14,-11-1.35));punkt.push(A[12],A[13],A[14],1,.15,.1,3.4,1,0)}for(const a of flieger){const m=a.m,o=mul(m,modell(0,0,-.3)),c=LACKE[a[7]];if(!panel)punkt.push(m[12],m[13],m[14],c[0],c[1],c[2],1.4,.2,0,o[12],o[13],o[14],1,.95,.8,.45,.5,0);if(a[6]==3){const z=mul(m,modell(0,.1,-.35));punkt.push(z[12],z[13],z[14],1,.12,.08,.5,.9,0)}}
 if(nahe(RAD.x,RAD.z,420))for(let i=0;i<36;i++){const a=i/36*2*PI-uhr*.1,f=i%2?[1,.7,.3]:[1,.28,.2];punkt.push(RAD.x+(K.p[0]>RAD.x?1.3:-1.3),RAD.y+sin(a)*RAD.r,RAD.z+cos(a)*RAD.r,...f,1.9,.55,0)}
 if(nahe(KARU.x,KARU.z,260))for(let i=0;i<20;i++){const a=i/20*2*PI+uhr*.42;punkt.push(KARU.x+cos(a)*5,KARU.y+4.45,KARU.z+sin(a)*5,1,.7,.32,1.1,.5,0)}
 if(nahe(SEE.x,SEE.z,420))for(let i=0;i<5;i++){const p=gleis(zug(uhr)+i*.083+(i?0:-.045));punkt.push(p[0],p[1]+1.8,p[2],1,.72,.35,i?2.4:3.2,.45,0)}
 if(S.modus=='sterne')STERNORTE.forEach((p,i)=>{if(S.sterne[i])punkt.push(...p,1,.72,.25,4.5,.55,0)});if(MP())for(const b of baelle)punkt.push(...b.p,.8,.9,1,.8,.6,0);
 {const f=new Float32Array(punkt);gl.bindBuffer(gl.ARRAY_BUFFER,gFu.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,f,0,min(f.length,8100));pkte(gFu,3,0,min(900,f.length/9))}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);if(gFl.n)pkte(gFl,2);
 gl.depthMask(true);gl.bindVertexArray(null);schilder(VP)};
}

/* ---------- Zielmarke und Namensschilder ---------- */
const mk=$('marke'),mkP=mk.querySelector('svg'),mkT=mk.querySelector('span'),namen=new Map();
const bildpunkt=(VP,z)=>[0,1,3].map(i=>VP[i]*z[0]+VP[4+i]*z[1]+VP[8+i]*z[2]+VP[12+i]);
const schilder=VP=>{const b=innerWidth,h=innerHeight;
 for(const[k,e]of namen)if(!andere.get(k)?.da||!S.modus){e.remove();namen.delete(k)}
 if(S.modus)for(const a of andere.values()){if(!a.da)continue;let e=namen.get(a.id);if(!e){e=document.createElement('div');e.className='name';$('hud').prepend(e);namen.set(a.id,e)}if(e.textContent!=a.name)e.textContent=a.name;e.style.borderColor=`rgb(${LACKE[a.f].map(v=>v*255|0)})`;const c=bildpunkt(VP,V.add(a.p,[0,.75,0])),da=c[2]>.5&&abs(c[0])<c[2]*1.05&&abs(c[1])<c[2];e.style.visibility=da?'visible':'hidden';if(da){e.style.transform=`translate(${(c[0]/c[2]+1)/2*b}px,${(1-c[1]/c[2])/2*h}px) translate(-50%,-100%) scale(${clamp(9/c[2],.93,1)})`}}
 const z=S.modus&&(S.laeuft||S.start>0)&&zielpunkt(),ball=!!S.ziel&&(S.modus=='mp-ball'||S.modus=='mp-frei');mk.hidden=!z;if(!z)return;const c=bildpunkt(VP,z);let x=c[0]/abs(c[2]),y=c[1]/abs(c[2]);const hint=c[2]<0;mk.className=ball?'visier':'';
 if(ball){if(hint){mk.hidden=true;return}mk.style.transform=`translate(${(x+1)/2*b}px,${(1-y)/2*h}px)`;mk.style.opacity=1;mkT.textContent='';mkP.style.transform='';return}
 if(hint)y=-abs(y)-.2;const unten=b<h?1-2*230/h:.35,X=1-2*(z===DORFZIEL?54:34)/b,Yo=1-2*112/h,Yu=-max(-.2,unten);let draussen=hint||abs(x)>X||y>Yo||y<Yu,w=PI;
 if(draussen){const cy=(Yo+Yu)/2,dy=y-cy,k=min(X/(abs(x)||1e-6),(Yo-Yu)/2/(abs(dy)||1e-6));x*=k;y=cy+dy*k;w=atan2(x*b,dy*k*h)}
 const d=V.weit(z,S.p);mk.style.transform=`translate(${(x+1)/2*b}px,${(1-y)/2*h-(draussen?0:min(120,3.9/max(c[2],1)*h*.5)+26)}px)`;mkP.style.transform=`rotate(${w}rad)`;mk.style.opacity=!draussen&&d<7?0:1;mkT.textContent=(z===DORFZIEL?'Dorf ':'')+(d<1000?round(d)+' m':(d/1000).toFixed(1).replace('.',',')+' km')};
