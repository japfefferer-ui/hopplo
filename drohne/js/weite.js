/* Endlose Landschaft: rund um das Dorf entstehen beim Fliegen Kacheln aus Bergen, Wald, Seen und Hütten.
   Jede Kachel hängt nur von ihrer Nummer ab, deshalb sehen alle Mitspieler dieselbe Welt. */
const KZ=28,KM=KZ*ZE,SICHT=10.5; /* Zellen und Meter je Kachel, Sichtweite in Kacheln */
const knr=(i,j)=>(i+100000)*200003+(j+100000),kvon=x=>floor((x+HALB)/KM),imKern=(i,j)=>i>=0&&i<5&&j>=0&&j<5;
const wuerfel=(i,j,k)=>{let s=(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791))>>>0;return()=>{s=(Math.imul(s^s>>>15,2246822519)+0x9e3779b9)>>>0;s=(s^s>>>13)>>>0;return s/4294967296}};

/* Höhenfeld mit einem Rand von einer Zelle, für Kollision und Normalen */
const felder=new Map();
const feld=(i,j)=>{const k=knr(i,j);let f=felder.get(k);if(f)return f;const B=KZ+3,h=new Float32Array(B*B),x0=i*KM-HALB,z0=j*KM-HALB;for(let b=0;b<B;b++)for(let a=0;a<B;a++)h[b*B+a]=roh(x0+(a-1)*ZE,z0+(b-1)*ZE);f={i,j,h,B,x0,z0,t:0};felder.set(k,f);
 if(felder.size>260){let n=0;for(const q of felder.keys()){if(q!=k){felder.delete(q);if(++n>60)break}}}return f};
let feldZ=null;
const weitBoden=(x,z)=>{const i=kvon(x),j=kvon(z);if(!feldZ||feldZ.i!=i||feldZ.j!=j)feldZ=feld(i,j);const f=feldZ,a=clamp((x-f.x0)/ZE,0,KZ-.0001),b=clamp((z-f.z0)/ZE,0,KZ-.0001),m=floor(a),n=floor(b),u=a-m,v=b-n,k=(n+1)*f.B+m+1,h=f.h,p=h[k],q=h[k+1],r=h[k+f.B],s=h[k+f.B+1];return u+v<1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v)};

/* Was auf einer Kachel steht: Bäume, Hütten, Gipfelkreuz */
const dinge=new Map();
const inhalt=(i,j)=>{const k=knr(i,j);let d=dinge.get(k);if(d)return d;d={baum:[],haus:[],tanne:null,kreuz:null};dinge.set(k,d);if(dinge.size>900){let n=0;for(const q of dinge.keys()){if(q!=k){dinge.delete(q);if(++n>200)break}}}
 const x0=i*KM-HALB,z0=j*KM-HALB,w=wuerfel(i,j,1),H=(x,z)=>roh(x,z),flach=(x,z,h)=>max(abs(H(x+5,z)-h),abs(H(x,z+5)-h),abs(H(x-5,z)-h),abs(H(x,z-5)-h));
 /* Siedlung im Tal */
 const p=w();if(p>.72)for(let v=0;v<7;v++){const x=x0+30+w()*(KM-60),z=z0+30+w()*(KM-60),h=H(x,z);if(h<SPIEGEL+.8||h>120||flach(x,z,h)>1.5)continue;
  const n=p>.90?5+floor(w()*3):1+floor(w()*2.4),gross=n>4;if(gross)d.tanne=[x,h-.3,z];
  for(let q=0;q<n;q++){const a=q/n*2*PI+w()*.5,r=gross?15+w()*5:q?13+w()*4:0,X=x+cos(a)*r,Z=z+sin(a)*r,Y=H(X,Z);if(Y<SPIEGEL+.6||flach(X,Z,Y)>2.6)continue;d.haus.push({x:X,z:Z,y:Y-.35,rot:gross?-a-PI/2:w()*2*PI,art:floor(w()*4),b:3.7,t:4.2,wh:4.3,rh:2.6,u:.75})}break}
 /* Wald */
 for(let v=0;v<78;v++){const x=x0+w()*KM,z=z0+w()*KM,g=.85+w()*1.15,r=w();if(rausch(x/95+3,z/95+7)<.42&&r<.82)continue;const h=H(x,z);if(h<SPIEGEL+.7||h>205+r*50)continue;if(abs(H(x+4,z)-h)+abs(H(x,z+4)-h)>6.4)continue;if(d.haus.some(q=>hypot(q.x-x,q.z-z)<10)||d.tanne&&hypot(d.tanne[0]-x,d.tanne[2]-z)<11)continue;d.baum.push({x,z,y:h-.4,r:2.2*g,h:7.6*g,g,k:floor(r*30)%3})}
 /* Gipfelkreuz auf dem höchsten Punkt, wenn es wirklich ein Gipfel ist */
 let m=-1e9,mx=0,mz=0;for(let b=2;b<=12;b++)for(let a=2;a<=12;a++){const x=x0+a*ZE*2,z=z0+b*ZE*2,h=H(x,z);if(h>m){m=h;mx=x;mz=z}}if(m>210&&hash(i*3+1,j*5+2)>.45&&[0,1,2,3,4,5,6,7].every(a=>H(mx+cos(a*PI/4)*24,mz+sin(a*PI/4)*24)<m))d.kreuz=[mx,m,mz];
 return d};
const nahDinge=p=>{const o=[],i=kvon(p[0]-8),j=kvon(p[2]-8),I=kvon(p[0]+8),J=kvon(p[2]+8);for(let a=i;a<=I;a++)for(let b=j;b<=J;b++)if(!imKern(a,b))o.push(inhalt(a,b));return o};

/* ---------- Bausteine ---------- */
const huette=(n,L,R,h)=>{const{b,t,wh,rh,u}=h,hd=[F.holz,F.holz3,F.holz4,F.holz][h.art],pu=[F.putz,F.rosa,F.hellblau,F.ocker][h.art],la=[F.gruen,F.rot,F.blau,F.dunkelrot][h.art];n.ort(h.x,h.y,h.z,h.rot);
 n.box(0,-3,0,b*2,5.2,t*2,pu);n.box(0,2.1,0,b*2+.24,2.2,t*2+.24,hd);for(const s of[-1,1])n.tri(...[[-b-.12,wh,s*(t+.12)],[b+.12,wh,s*(t+.12)],[0,wh+rh,s*(t+.12)]].map(p=>n.p(p)),n.p([0,wh,0]),hd);
 const ex=b+u,ey=wh-rh/b*u,ez=t+u;for(const s of[-1,1]){const S=(o,d)=>[[0,wh+rh+o,-ez-d],[s*(ex+d),ey+o,-ez-d],[s*(ex+d),ey+o,ez+d],[0,wh+rh+o,ez+d]];n.hex([...S(0,0),...S(.2,0)],F.holz2);n.hex([...S(.2,-.1),...S(.75,-.22)],F.schnee);
  for(let k=-ez+.3;k<=ez;k+=1.15){const p=[s*(ex+.05),ey+.05,k],f=h.art%2?BUNT[floor((k+9)*1.7)%5]:WARM[0];n.okta(...p,.1,f,1);L.push(...n.p(p),f[0],f[1],f[2],.95,hash(floor(k*9),h.art))}
  for(const[a,y]of[[-t*.5,.8],[t*.5,.8],[0,2.7]])fensterKlein(n,L,[s*(b+(y>2?.12:0)),y,a],s,0,la)}
 for(const[a,y]of[[-b*.55,.8],[b*.55,.8],[-b*.4,2.7],[b*.4,2.7]])fensterKlein(n,L,[a,y,t+(y>2?.12:0)],0,1,la);
 n.box(0,-.3,t+.05,1.1,2.3,.14,la);n.box(b*.4,wh+rh*.4,-t*.4,.9,rh*.6+1.1,.9,F.stein);n.box(b*.4,wh+rh+1.1,-t*.4,1.05,.22,1.05,F.schnee);if(R)for(let i=0;i<6;i++)R.push(...n.p([b*.4,wh+rh+1.5,-t*.4]),.52,.57,.70,2.1,i/6)};
const fensterKlein=(n,L,[x,y,z],sx,sz,la)=>{const w=.85,h=1,q=(a,b,wi,hh,d,f,e)=>sz?n.box(x+a,y+b,z+d/2,wi,hh,d,f,e):n.box(x+sx*d/2,y+b,z+a,d,hh,wi,f,e);q(0,0,w,h,.1,F.fenster,1);q(-w/2-.25,-.05,.3,h+.1,.09,la);q(w/2+.25,-.05,.3,h+.1,.09,la);q(0,-.2,w+.4,.13,.24,F.schnee);L.push(...n.p([x+sx*.3,y+h/2,z+sz*.3]),1,.62,.25,1.6,hash(floor(x*7),floor(y*5)))};
const lichterbaum=(n,L,[x,y,z])=>{n.ort(x,y,z);n.kegel(0,-.5,0,.4,2,6,F.holz2,0,.3);for(let i=0;i<5;i++)n.kegel(0,1+i*1.45,0,mix(3,.8,i/4),2.5,14,i%2?F.tanne3:F.tanne,0,0,i,.76,!i);for(let i=0;i<46;i++){const h=i/46,a=i*1.3,r=mix(3,.3,h),p=[cos(a)*r,1.2+h*7.6,sin(a)*r],f=i%2?BUNT[i%5]:WARM[0];n.okta(...p,.12,f,1);L.push(...n.p(p),f[0],f[1],f[2],mix(1.2,.7,h),hash(i,3))}n.kugel(0,9.5,0,.4,F.gold,1,8,5);L.push(...n.p([0,9.5,0]),1,.78,.3,4,.3)};
const gipfelkreuz=(n,L,[x,y,z])=>{n.ort(x,y,z,(x+z)%3);n.box(0,-1.5,0,2.2,1.9,2.2,F.fels);n.box(0,.3,0,2,.2,2,F.schnee);n.box(0,0,0,.4,5.4,.4,F.holz3);n.box(0,3.5,0,2.8,.4,.4,F.holz3);n.box(0,3.9,0,2.8,.12,.42,F.schnee);for(let i=0;i<8;i++){const a=i*PI/4;n.stab([0,3.7,.25],[cos(a)*(i%2?.5:1),3.7+sin(a)*(i%2?.5:1),.25],.12,F.gold,1,.02)}L.push(...n.p([0,3.7,.5]),1,.78,.35,6.5,.5)};

/* ---------- Kachel bauen: Stufe 0 fein, 1 mittel, 2 fern ---------- */
const kachelBauen=(i,j,lod)=>{const x0=i*KM-HALB,z0=j*KM-HALB,s=[1,2,4][lod],m=KZ/s,d=ZE*s,n=new Netz([14000,5000,1600][lod]),L=[],R=lod?null:[];
 const B=m+3,h=new Float32Array(B*B);if(lod==0)h.set(feld(i,j).h);else for(let b=0;b<B;b++)for(let a=0;a<B;a++)h[b*B+a]=roh(x0+(a-1)*d,z0+(b-1)*d);
 const P=(a,b)=>[x0+a*d,h[(b+1)*B+a+1],z0+b*d],NO=(a,b)=>{const k=(b+1)*B+a+1;return V.norm([h[k-1]-h[k+1],2*d,h[k-B]-h[k+B]])};let lo=1e9,hi=-1e9;
 for(let b=0;b<m;b++)for(let a=0;a<m;a++)for(const T3 of[[[a,b],[a+1,b],[a,b+1]],[[a+1,b+1],[a+1,b],[a,b+1]]]){const[A,C,D]=T3.map(q=>P(...q));let f=V.norm(V.cross(V.sub(C,A),V.sub(D,A)));if(f[1]<0)f=V.mal(f,-1);lo=min(lo,A[1],C[1],D[1]);hi=max(hi,A[1],C[1],D[1]);
  const eis=max(A[1],C[1],D[1])<SPIEGEL+.02,k=1-smooth(.80,.95,f[1]),fa=eis?F.eis:f[1]<.64+rausch(A[0]/22,A[2]/22)*.14?(hash(i*31+a,j*31+b)>.5?F.fels:F.fels2):F.schnee;T3.forEach((q,w)=>n.ecke([A,C,D][w],eis?[0,1,0]:V.norm(V.mix(NO(...q),f,k)),fa,0))}
 /* Schürze gegen Ritzen zwischen verschieden feinen Kacheln */
 const tief=[7,16,34][lod];for(let a=0;a<m;a++)for(const[p,q]of[[[a,0],[a+1,0]],[[a,m],[a+1,m]],[[0,a],[0,a+1]],[[m,a],[m,a+1]]]){const A=P(...p),C=P(...q),A2=[A[0],A[1]-tief,A[2]],C2=[C[0],C[1]-tief,C[2]],na=NO(...p),nc=NO(...q);n.ecke(A,na,F.schnee,0);n.ecke(C,nc,F.schnee,0);n.ecke(C2,nc,F.schnee,0);n.ecke(A,na,F.schnee,0);n.ecke(C2,nc,F.schnee,0);n.ecke(A2,na,F.schnee,0)}
 const D=inhalt(i,j),TF=[F.tanne,F.tanne2,F.tanne3];
 for(const[q,b]of D.baum.entries()){const f=TF[b.k];n.ort(b.x,b.y,b.z,b.k*2+b.g,b.g);if(lod==2){if(q%2)continue;n.kegel(0,.4,0,2.5,7.4,4,f,0,0,0,1,false);n.kegel(0,4.2,0,1.25,3.7,4,F.schnee,0,0,0,1,false)}
  else if(lod==1){for(let c=0;c<2;c++){n.kegel(0,1+c*2.6,0,2.4-c*.8,4.2,5,f,0,0,c,1,false);n.kegel(0,2.7+c*2.6,0,1.45-c*.5,2.6,5,F.schnee,0,0,c,1,false)}}
  else{n.kegel(0,0,0,.35,1.6,5,F.holz2,0,.3,0,1,false);for(let c=0;c<4;c++){const v=c/3;n.kegel(0,1+c*1.5,0,mix(2.4,.95,v),2.5,10,f,0,0,c*.7,.76,!c);n.kegel(0,1.35+c*1.5,0,mix(2.4,.95,v)*.84,1.05,10,F.schnee,0,mix(2.4,.95,v)*.42,c*.7,.7,false)}}}
 for(const q of D.haus)huette(n,L,R,q);if(D.tanne)lichterbaum(n,L,D.tanne);if(D.kreuz)gipfelkreuz(n,L,D.kreuz);
 return{i,j,lod,n,L,R,box:[x0-3,lo-tief,z0-3,x0+KM+3,hi+20,z0+KM+3]}};

/* ---------- Nachladen rund um die Kamera, nur ein paar Millisekunden je Bild ---------- */
const weite={kacheln:new Map(),liste:[],mitte:'',vao:null,punkte:null,weg:null,gebaut:0,
 planen(x,z){const ci=kvon(x),cj=kvon(z);this.liste=[];const R=ceil(SICHT);for(let i=ci-R;i<=ci+R;i++)for(let j=cj-R;j<=cj+R;j++){if(imKern(i,j))continue;const d=hypot((i+.5)*KM-HALB-x,(j+.5)*KM-HALB-z);if(d>SICHT*KM)continue;let l=d<390?0:d<930?1:2;const da=this.kacheln.get(knr(i,j));if(da){if(l>da.lod&&d<(da.lod?930:390)+150)l=da.lod;if(l==da.lod)continue}this.liste.push([da?d+400*(l>da.lod?4:0):d,i,j,l])}
  this.liste.sort((a,b)=>b[0]-a[0]);for(const[k,c]of this.kacheln)if(hypot((c.i+.5)*KM-HALB-x,(c.j+.5)*KM-HALB-z)>(SICHT+1.6)*KM){this.weg(c);this.kacheln.delete(k)}},
 tick(x,z,ms){const m=floor(x/60)+'|'+floor(z/60);if(m!=this.mitte){this.mitte=m;this.planen(x,z)}const t=performance.now();while(this.liste.length&&performance.now()-t<ms){const[,i,j,l]=this.liste.pop(),k=knr(i,j),a=this.kacheln.get(k),r=kachelBauen(i,j,l),c={i,j,lod:l,box:r.box,g:this.vao(r.n.u8.subarray(0,r.n.n*24)),licht:r.L.length?this.punkte(r.L):null,rauch:r.R?.length?this.punkte(r.R):null,haus:inhalt(i,j).haus};if(a)this.weg(a);this.kacheln.set(k,c);this.gebaut++}}};
