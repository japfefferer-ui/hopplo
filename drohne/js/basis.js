/* Grundlagen: Rechnen, Netz-Baukasten, Gelände */
const $=i=>document.getElementById(i),{sin,cos,PI,hypot,min,max,abs,floor,ceil,round,sqrt,exp,tan,atan2,sign}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const RUHIG=matchMedia('(prefers-reduced-motion:reduce)').matches;
let saat=7;const zufall=()=>{saat=(Math.imul(saat,1664525)+1013904223)>>>0;return saat/4294967296};

/* ---------- Vektoren und Matrizen (spaltenweise) ---------- */
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],mal:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},len:a=>hypot(a[0],a[1],a[2]),weit:(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),mix:(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const ansicht=(p,r,u,f)=>new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-V.dot(r,p),-V.dot(u,p),V.dot(f,p),1]);
const modell=(x,y,z,yaw=0,pitch=0,roll=0,sx=1,sy=sx,sz=sx)=>{const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
 return new Float32Array([(a*e+b*d*f)*sx,c*f*sx,(-b*e+a*d*f)*sx,0,(-a*f+b*d*e)*sy,c*e*sy,(b*f+a*d*e)*sy,0,b*c*sz,-d*sz,a*c*sz,0,x,y,z,1])};

/* ---------- Farben. Die vierte Zahl ist das Material, das der Shader zeichnet ---------- */
const M_HOLZ=1,M_PUTZ=2,M_FELS=3,M_EIS=4,M_TANNE=5,M_SCHNEE=6,M_LACK=9,M_MAUER=8,M_FENSTER=12,M_LAMPE=13;
const farbe=(h,m=0)=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255,m];
const F={schnee:farbe(0xf4f8ff,M_SCHNEE),weiss:farbe(0xf7f4ec),holz:farbe(0x80502f,M_HOLZ),holz2:farbe(0x5a3824,M_HOLZ),holz3:farbe(0x9c6a3f,M_HOLZ),holz4:farbe(0x6d4a38,M_HOLZ),
 putz:farbe(0xf0e2cb,M_PUTZ),rosa:farbe(0xe9c3b4,M_PUTZ),ocker:farbe(0xe8c884,M_PUTZ),hellblau:farbe(0xc3d6df,M_PUTZ),stein:farbe(0x8d8f98,M_MAUER),burg:farbe(0xc9c6c4,M_MAUER),fels:farbe(0x78747d,M_FELS),fels2:farbe(0x62626f,M_FELS),
 fenster:farbe(0xffc766,M_FENSTER),licht:farbe(0xffd68a),tanne:farbe(0x2c6048,M_TANNE),tanne2:farbe(0x234e3e,M_TANNE),tanne3:farbe(0x346b4a,M_TANNE),
 rot:farbe(0xc4262a),dunkelrot:farbe(0x8e1a20),gruen:farbe(0x1f6b45),blau:farbe(0x2b5f95),dunkel:farbe(0x1f252d),grau:farbe(0x5a626c),metall:farbe(0xa8b0b8),eis:farbe(0x9cc6de,M_EIS),zapfen:farbe(0xcfe6f5),gold:farbe(0xf5b93c),messing:farbe(0xc98f33),haut:farbe(0xeec1a0),braun:farbe(0x7b4d2c),braun2:farbe(0x5b3720),orange:farbe(0xf07a2a),lack:farbe(0xffffff,M_LACK),leb:farbe(0xa5632f)};
const lampe=h=>farbe(h,M_LAMPE);
const BUNT=[0xff4a36,0xffc94a,0x4fb4ff,0xff7fc0,0x74e88a].map(lampe),WARM=[lampe(0xffc566)];

/* ---------- Netz-Baukasten: konvexe Teile, Normalen zeigen vom Mittelpunkt weg. 24 Byte je Ecke ---------- */
class Netz{
 constructor(kap=3000){this.n=0;this.gross(kap);this.ort(0,0,0)}
 gross(k){const b=new ArrayBuffer(k*24),u=new Uint8Array(b);if(this.u8)u.set(this.u8);this.kap=k;this.u8=u;this.i8=new Int8Array(b);this.f32=new Float32Array(b)}
 ort(x,y,z,rot=0,k=1){this.t=[x,y,z,cos(rot),sin(rot),k];return this}
 p(a){const[x,y,z,c,s,k]=this.t;return[x+(a[0]*c+a[2]*s)*k,y+a[1]*k,z+(-a[0]*s+a[2]*c)*k]}
 ecke(p,n,f,e){if(this.n==this.kap)this.gross(this.kap*2);const i=this.n++*24,j=i>>2,F3=this.f32,U=this.u8,I=this.i8;F3[j]=p[0];F3[j+1]=p[1];F3[j+2]=p[2];I[i+12]=n[0]*127;I[i+13]=n[1]*127;I[i+14]=n[2]*127;U[i+16]=f[0]*255;U[i+17]=f[1]*255;U[i+18]=f[2]*255;U[i+20]=e*255;U[i+21]=f[3]||0}
 tri(a,b,c,m,f,e=0){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z);if(l<1e-9)return;if(x*(a[0]-m[0])+y*(a[1]-m[1])+z*(a[2]-m[2])<0)l=-l;const n=[x/l,y/l,z/l];this.ecke(a,n,f,e);this.ecke(b,n,f,e);this.ecke(c,n,f,e)}
 hex(q,f,e=0,oben){const p=q.map(v=>this.p(v)),m=[0,0,0];for(const v of p){m[0]+=v[0]/8;m[1]+=v[1]/8;m[2]+=v[2]/8}
  for(let i=0;i<6;i++){const s=Netz.S[i],g=i==1&&oben||f;this.tri(p[s[0]],p[s[1]],p[s[2]],m,g,e);this.tri(p[s[0]],p[s[2]],p[s[3]],m,g,e)}}
 box(x,y,z,w,h,d,f,e,oben){const a=w/2,b=d/2;this.hex([[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b],[x-a,y+h,z-b],[x+a,y+h,z-b],[x+a,y+h,z+b],[x-a,y+h,z+b]],f,e,oben)}
 /* Kegel, Kegelstumpf, Zylinder; zack<1 macht einen Zackenrand (Tannenäste) */
 kegel(x,y,z,r,h,n,f,e=0,r2=0,dreh=0,zack=1,unten=true){const m=this.p([x,y+h*.3,z]),o=this.p([x,y+h,z]),u=this.p([x,y,z]),R=[],Q=[];
  for(let i=0;i<=n;i++){const a=i/n*2*PI+dreh,k=i%2?zack:1;R.push(this.p([x+cos(a)*r*k,y+(k<1?r*.13:0),z+sin(a)*r*k]));if(r2)Q.push(this.p([x+cos(a)*r2,y+h,z+sin(a)*r2]))}
  if(n>=10&&zack==1&&h>0){ /* rund: weiche Normalen */const nr=i=>{const a=i/n*2*PI+dreh,q=V.sub(this.p([cos(a)*h,r-r2,sin(a)*h]),this.p([0,0,0]));return V.norm(q)};for(let i=0;i<n;i++){const A=nr(i),B=nr(i+1);if(r2){this.ecke(R[i],A,f,e);this.ecke(R[i+1],B,f,e);this.ecke(Q[i+1],B,f,e);this.ecke(R[i],A,f,e);this.ecke(Q[i+1],B,f,e);this.ecke(Q[i],A,f,e);this.tri(Q[i],Q[i+1],o,m,f,e)}else{this.ecke(R[i],A,f,e);this.ecke(R[i+1],B,f,e);this.ecke(o,V.norm(V.add(A,B)),f,e)}if(unten)this.tri(R[i],R[i+1],u,m,f,e)}return}
  for(let i=0;i<n;i++){if(r2){this.tri(R[i],R[i+1],Q[i+1],m,f,e);this.tri(R[i],Q[i+1],Q[i],m,f,e);this.tri(Q[i],Q[i+1],o,m,f,e)}else this.tri(R[i],R[i+1],o,m,f,e);if(unten)this.tri(R[i],R[i+1],u,m,f,e)}}
 kugel(x,y,z,r,f,e=0,n=8,m=5,sy=1){const c=this.p([x,y,z]),P=(j,i)=>{const w=-PI/2+j/m*PI,k=i/n*2*PI;return this.p([x+cos(k)*cos(w)*r,y+sin(w)*r*sy,z+sin(k)*cos(w)*r])};
  if(n>=8){const E=p=>this.ecke(p,V.norm(V.sub(p,c)),f,e);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const A=P(j,i),B=P(j,i+1),C=P(j+1,i+1),D=P(j+1,i);if(j){E(A);E(B);E(C)}if(j<m-1){E(A);E(C);E(D)}}return}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const A=P(j,i),B=P(j,i+1),C=P(j+1,i+1),E=P(j+1,i);if(j)this.tri(A,B,C,c,f,e);if(j<m-1)this.tri(A,C,E,c,f,e)}}
 okta(x,y,z,r,f,e=0){const c=this.p([x,y,z]),q=[[r,0,0],[0,0,r],[-r,0,0],[0,0,-r]].map(v=>this.p([x+v[0],y,z+v[2]])),o=this.p([x,y+r,z]),u=this.p([x,y-r,z]);for(let i=0;i<4;i++){this.tri(q[i],q[(i+1)%4],o,c,f,e);this.tri(q[i],q[(i+1)%4],u,c,f,e)}}
 stab(a,b,d,f,e=0,d2=d){const r=V.norm(V.sub(b,a)),s=V.norm(V.cross(r,abs(r[1])>.9?[1,0,0]:[0,1,0])),u=V.cross(r,s),q=[];for(const[o,w]of[[a,d],[b,d2]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])q.push(V.add(V.add(o,s,i*w/2),u,j*w/2));this.hex(q,f,e)}
 ring(x,y,z,r,d,n,f,e=0,achse=1){let v;for(let i=0;i<=n;i++){const a=i/n*2*PI,p=achse==1?[x+cos(a)*r,y,z+sin(a)*r]:achse==2?[x+cos(a)*r,y+sin(a)*r,z]:[x,y+sin(a)*r,z+cos(a)*r];if(v)this.stab(v,p,d,typeof f[0]=='number'?f:f[i%f.length],e);v=p}}
}
Netz.S=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];

/* ---------- Gelände ---------- */
const hash=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const rausch=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const SEE={x:-92,z:62,r:40,y:-2.2},SCHLOSS={x:-86,z:-152,y:34},RAD={x:-129,z:8,r:14},KARU={x:36,z:-15.5},GLEIS=47.5,MOND=V.norm([.21,.45,-.87]);
const SPIEGEL=-1;
/* Alles jenseits des Dorftals: gewundene Täler mit zugefrorenen Seen, dazwischen hohe Bergketten */
const fern=(x,z,r)=>{const wx=x+(rausch(x/310+11,z/310)-.5)*190,wz=z+(rausch(x/310,z/310+23)-.5)*190;
 const t=abs(rausch(wx/560+3.7,wz/560+8.2)*2-1),ring=smooth(330,430,r)*(1-smooth(640,900,r))*.8,zumMond=(x*MOND[0]+z*MOND[2])/(r||1)/hypot(MOND[0],MOND[2]),m=max(smooth(.11,.66,t),ring)*(1-.66*smooth(.80,.985,zumMond)*(1-smooth(800,1700,r)));
 const grund=(rausch(x/190+5,z/190+2)-.36)*36+(rausch(x/37,z/37)-.5)*3*smooth(-1,4,(rausch(x/190+5,z/190+2)-.36)*36);if(m<=0)return max(grund,SPIEGEL);
 let g=0,a=1,f=1/330;for(let i=0;i<5;i++){g+=a*(1-abs(rausch(x*f+31,z*f+17)*2-1));a*=.42;f*=2.05}
 return max(grund+m*(g/1.7)**1.7*(300+280*rausch(x/900+2,z/900+4)),SPIEGEL)};
const roh=(x,z)=>{
 const r=hypot(x,z);if(r>=490)return fern(x,z,r);const tal=(rausch(x/55+9,z/55)-.5)*9*smooth(40,150,r)+(rausch(x/18,z/18+4)-.5)*1.1;
 let g=0,a=1,f=1/125;for(let i=0;i<4;i++){g+=a*(1-abs(rausch(x*f+31,z*f+17)*2-1));a*=.47;f*=2.1}
 const mr=hypot(MOND[0],MOND[2]),c=(x*MOND[0]+z*MOND[2])/(r||1)/mr,west=-x/(r||1),auf=1-.66*smooth(.80,.985,c)-.30*smooth(.8,1,west);
 let h=tal+smooth(135,430,r)*(g/1.9)**1.7*(225+75*smooth(250,430,r))*auf;
 if(r>330)h=mix(h,fern(x,z,r),smooth(335,488,r));
 const s=hypot(x-SEE.x,z-SEE.z);h=mix(SEE.y,h,smooth(SEE.r-4,SEE.r+20,s));
 return mix(h,SCHLOSS.y,1-smooth(18,52,hypot(x-SCHLOSS.x,z-SCHLOSS.z)))};
const N=140,ZE=7,HALB=N*ZE/2,HF=new Float32Array((N+1)**2);
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)HF[j*(N+1)+i]=roh(i*ZE-HALB,j*ZE-HALB);
const boden=(x,z)=>{if(x<-HALB||x>=HALB||z<-HALB||z>=HALB)return weitBoden(x,z);const a=clamp((x+HALB)/ZE,0,N-.001),b=clamp((z+HALB)/ZE,0,N-.001),i=floor(a),j=floor(b),u=a-i,v=b-j,k=j*(N+1)+i,p=HF[k],q=HF[k+1],r=HF[k+N+1],s=HF[k+N+2];
 return u+v<1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v)};
const steigung=(x,z,d=3)=>V.norm([boden(x-d,z)-boden(x+d,z),2*d,boden(x,z-d)-boden(x,z+d)]);
