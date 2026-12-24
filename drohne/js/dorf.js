/* Das Weihnachtsdorf: alles, was fest steht, landet im Netz W */
const W=new Netz(400000),glueh=[],rauch=[],LAMPEN=[],HAUS=[],BAUM=[];
const leucht=(x,y,z,f,g=1.6)=>glueh.push(x,y,z,f[0],f[1],f[2],g,zufall());
const schein=(x,z,r,f=[1,.62,.26],k=.8)=>LAMPEN.push([x,z,r,f,k]);
const birne=(p,f,r=.1,g=.8)=>{const q=W.p(p);W.okta(...p,r,f,1);leucht(...q,f,g)};
const START=[0,27],DEPOT=[9,8];

/* Boden: im Tal weich, in den Bergen kantig */
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const P=(a,b)=>{const x=(i+a)*ZE-HALB,z=(j+b)*ZE-HALB;return[x,HF[(j+b)*(N+1)+i+a],z]};
 for(const[a,b,c]of[[P(0,0),P(1,0),P(0,1)],[P(1,1),P(1,0),P(0,1)]]){
  let n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));if(n[1]<0)n=V.mal(n,-1);
  const r=hypot(a[0],a[2]),k=smooth(150,230,r),g=p=>V.norm(V.mix(steigung(p[0],p[2],7),n,k));
  const f=n[1]<.66+rausch(a[0]/22,a[2]/22)*.14?(hash(i,j)>.5?F.fels:F.fels2):F.schnee;
  W.ecke(a,g(a),f,0);W.ecke(b,g(b),f,0);W.ecke(c,g(c),f,0)}}

/* Schürze am Rand, dahinter geht es mit den Kacheln aus weite.js weiter */
for(let i=0;i<N;i++)for(const[a,b,c,d]of[[i,0,i+1,0],[i,N,i+1,N],[0,i,0,i+1],[N,i,N,i+1]]){const P=(p,q,t)=>{const x=p*ZE-HALB,z=q*ZE-HALB;return[x,HF[q*(N+1)+p]-t,z]},n=[0,1,0];for(const q of[P(a,b,0),P(c,d,0),P(c,d,20),P(a,b,0),P(c,d,20),P(a,b,20)])W.ecke(q,n,F.schnee,0)}

/* Wege */
const WEGE=[[[[-118,6],[-80,10],[-40,3],[0,2],[42,-3],[84,4],[128,-14]],5],[[[0,62],[0,30],[0,-22]],5],[[[-40,3],[-52,30],[-60,44]],3.6],[[[42,-3],[50,-34],[36,-62]],3.6]];
const PFAD=farbe(0xc4cedd);
for(const[pts,b]of WEGE)for(let k=0;k<pts.length-1;k++){const[a,c]=[pts[k],pts[k+1]],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(l/2)),q=[-(c[1]-a[1])/l*b/2,(c[0]-a[0])/l*b/2];
 const P=(t,s)=>{const x=mix(a[0],c[0],t)+q[0]*s,z=mix(a[1],c[1],t)+q[1]*s;return[x,boden(x,z)+.07,z]};
 for(let i=0;i<n;i++){const A=P(i/n,-1),B=P(i/n,1),C=P((i+1)/n,1),E=P((i+1)/n,-1),u=[A[0],-99,A[2]];W.tri(A,B,C,u,PFAD);W.tri(A,C,E,u,PFAD);
  if(i%2){for(const s of[-1,1]){const p=P((i+.5)/n,s*1.08);W.ort(p[0],p[1]-.15,p[2],i);W.kugel(0,0,0,.5+hash(i,k)*.35,F.schnee,0,8,5,.42)}}}}

/* Kleine Bausteine */
const kranz=(x,y,z,r=.42)=>{W.ring(x,y,z,r,.17,10,[F.tanne,F.tanne3],0,2);for(let i=0;i<5;i++){const a=i/5*2*PI+.3;W.okta(x+cos(a)*r,y+sin(a)*r,z+.1,.07,F.rot)}W.box(x-.12,y-r-.12,z+.09,.2,.2,.06,F.rot);W.box(x+.12,y-r-.12,z+.09,.2,.2,.06,F.rot)};
const geschenk=(n,x,y,z,s,f,g=F.gold)=>{n.box(x,y,z,s,s,s,f);n.box(x,y-.005,z,s*1.03,s*1.02,s*.18,g);n.box(x,y-.005,z,s*.18,s*1.02,s*1.03,g);n.box(x-s*.16,y+s,z,s*.28,s*.17,s*.1,g);n.box(x+s*.16,y+s,z,s*.28,s*.17,s*.1,g)};
const mensch=(n,x,y,z,rot,jacke,muetze,arm=0)=>{const c=cos(rot),s=sin(rot),p=(a,b,d)=>[x+a*c+d*s,y+b,z-a*s+d*c];for(const i of[-1,1]){n.stab(p(i*.09,0,0),p(i*.09,.5,0),.13,F.dunkel);n.stab(p(i*.2,1.22,0),p(i*(.26+arm*.2),.82+arm*.75,.16),.11,jacke);n.okta(...p(i*(.27+arm*.2),.78+arm*.8,.18),.07,F.dunkel)}
 n.kegel(x,y+.42,z,.27,.86,7,jacke,0,.15);n.kugel(...p(0,1.46,0),.16,F.haut,0,7,5);n.kegel(x,y+1.26,z,.19,.13,7,muetze,0,.17);n.kegel(...p(0,1.53,-.02),.18,.3,7,muetze,0,.03);n.okta(...p(0,1.86,-.02),.07,F.weiss)};
const JACKE=[0x2c6e8f,0xb5402e,0x3f7a4b,0x7d4b86,0xc78a2e,0x44566e,0xa8455f].map(h=>farbe(h)),MUETZE=[F.rot,F.gruen,F.gold,F.weiss,F.blau];
const stehen=(x,z,rot,i,arm)=>mensch(W.ort(0,0,0),x,boden(x,z)+.05,z,rot,JACKE[i%7],MUETZE[i*3%5],arm);
const kette=(a,b,durch=1.2,bunt=false,schritt=.9)=>{const l=V.weit(a,b),n=max(2,floor(l/schritt));let v;W.ort(0,0,0);for(let i=0;i<=n;i++){const t=i/n,p=V.mix(a,b,t);p[1]-=sin(t*PI)*durch;if(v)W.stab(v,p,.035,F.dunkel);v=p;const f=(bunt?BUNT:WARM)[i%(bunt?5:1)];birne([p[0],p[1]-.13,p[2]],f,.1,.85)}};

/* Fenster mit Läden, Schnee auf dem Sims und Schwibbogen */
const fenster=(P,laden,bogen,w=.95,h=1.15)=>{ /* P(a,y,d): seitlich, hoch, nach außen */
 const q=(a,y,d,wi,hh,t,f,e=0)=>{const k=[];for(const Y of[y,y+hh])for(const[s,o]of[[-1,0],[1,0],[1,1],[-1,1]])k.push(P(a+s*wi/2,Y,d+o*t));W.hex(k,f,e)};
 q(0,-.12,0,w+.26,h+.24,.07,F.weiss);q(0,0,.03,w,h,.08,F.fenster,1);q(0,0,.09,.07,h,.05,F.holz2);q(0,h*.6,.09,w,.06,.05,F.holz2);q(-w/2-.36,-.06,0,.42,h+.12,.12,laden);q(w/2+.36,-.06,0,.42,h+.12,.12,laden);
 for(const s of[-1,1])for(const y of[.18,.68])q(s*(w/2+.36),y,.1,.24,.3,.05,F.weiss);q(0,-.24,0,w+.6,.14,.3,F.schnee);
 if(bogen)for(let i=0;i<5;i++){const a=(i-2)*.17,y=.12+.2*cos((i-2)*.62);q(a,.02,.12,.045,y,.03,F.weiss,.4);q(a,.02+y,.12,.055,.09,.04,F.licht,1)}
 leucht(...W.p(P(0,h/2,.3)),[1,.62,.25],1.45)};

/* Häuser: x, z, Drehung (Front), halbe Breite, halbe Tiefe, Ladenfarbe */
[[-17,17,PI,4.4,5,'gruen'],[-34,20,PI*.96,4.8,5.4,'rot'],[17,17,PI,4.6,5,'blau'],[33,16,PI*1.03,4.3,5.6,'rot'],[-20,-15,0,4.8,5,'blau'],[-37,-14,.06,4.3,5,'gruen'],[24,-19,-.05,4.8,5.2,'gruen'],
 [58,14,PI*.97,4.6,5,'rot'],[62,-17,.1,5,5.4,'blau'],[78,20,PI,4.3,4.8,'gruen'],[86,-14,-.12,4.6,5,'rot'],[-60,-9,-.05,4.8,5.2,'rot'],[-78,-8,.08,4.4,5,'blau'],[-98,-10,0,4.6,5.2,'gruen'],
 [-13,42,PI/2,4.4,5,'rot'],[13,46,-PI/2,4.6,5.2,'gruen'],[-14,60,PI/2,4.3,5,'blau'],[14,63,-PI/2,4.6,5,'rot'],[-39,41,-1.95,4.2,4.8,'gruen'],[34,-41,1.4,4.6,5,'rot'],[62,-42,-1.4,4.4,5,'gruen'],[24,-70,.5,4.6,5.2,'blau'],[100,20,PI*.98,4.4,4.8,'rot']
].forEach(([x,z,rot,b,t,laden],nr)=>{
 const y=min(boden(x-4,z-4),boden(x+4,z+4),boden(x-4,z+4),boden(x+4,z-4),boden(x,z))-.1,wh=5.6,rh=b*.72,L=F[laden],u=.95,hd=[F.holz,F.holz3,F.holz4][nr%3],pu=[F.putz,F.rosa,F.ocker,F.hellblau,F.putz][nr%5],TT=t+.15,BB=b+.15;W.ort(x,y,z,rot);
 W.box(0,-2,0,b*2+.16,2.7,t*2+.16,F.stein);W.box(0,.6,0,b*2,2.3,t*2,pu);W.box(0,2.9,0,BB*2,2.7,TT*2,hd);
 for(const s of[-1,1])for(const k of[-1,1])W.box(s*BB,2.8,k*TT,.26,2.85,.26,F.holz2);
 for(const s of[-1,1])W.tri(...[[-BB,wh,s*TT],[BB,wh,s*TT],[0,wh+rh,s*TT]].map(p=>W.p(p)),W.p([0,wh,0]),hd);
 const ey=wh-rh/b*u,ex=b+u,ez=t+u;
 for(const s of[-1,1]){const S=(o,d)=>[[0,wh+rh+o,-ez-d],[s*(ex+d),ey+o,-ez-d],[s*(ex+d),ey+o,ez+d],[0,wh+rh+o,ez+d]];
  W.hex([...S(0,0),...S(.22,0)],F.holz2);W.hex([...S(.22,-.12),...S(.62,-.1)],F.schnee);W.hex([...S(.6,-.12),...S(.84,-.5)],F.schnee);
  for(let i=0;i<6;i++)W.stab([s*b*.98,wh-.32,-t+i*t*.4],[s*(ex-.06),ey-.06,-t+i*t*.4],.14,F.holz2);
  /* Eiszapfen und Lichterkette an der Traufe */
  for(let k=-ez+.2;k<ez;k+=.42+zufall()*.5)W.kegel(s*(ex-.02),ey+.12,k,.055,-.22-zufall()*.55,3,F.zapfen,.12,0,0,1,false);
  let i=0;for(let k=-ez+.1;k<=ez;k+=.78)birne([s*(ex+.05),ey+.08,k],nr%2?BUNT[i++%5]:WARM[0],.085,.72);
  for(let k=1;k<9;k++){const q=k/9;birne([s*ex*q,wh+rh-(wh+rh-ey)*q+.05,ez+.06],nr%2?BUNT[(k+(s>0?2:0))%5]:WARM[0],.085,.72)}}
 const vorn=(a0,y0,s,o)=>(a,h,d)=>[(a0+a),y0+h,s*(o+d)],seite=(a0,y0,s,o)=>(a,h,d)=>[s*(o+d),y0+h,a0+a];
 fenster(vorn(-b*.56,1.05,1,t),L,true);fenster(vorn(b*.56,1.05,1,t),L,true);for(const a of[-.56,0,.56])fenster(vorn(b*a,3.75,1,TT),L,!a);
 for(const s of[-1,1]){fenster(seite(-t*.45,1.05,s,b),L);fenster(seite(t*.45,1.05,s,b),L);if(nr%2)fenster(seite(0,3.75,s,BB),L)}
 fenster(vorn(0,3.75,-1,TT),L);fenster(vorn(-b*.45,1.05,-1,t),L);
 { /* rundes Giebelfenster */const c=[0,wh+rh*.38,TT];W.kegel(0,0,0,0,0,3,F.weiss);const n=8;for(let i=0;i<n;i++){const a=i/n*2*PI,e=(i+1)/n*2*PI,m=W.p([0,c[1],0]);W.tri(W.p([cos(a)*.42,c[1]+sin(a)*.42,TT+.06]),W.p([cos(e)*.42,c[1]+sin(e)*.42,TT+.06]),W.p([0,c[1],TT+.06]),m,F.fenster,1)}W.ring(0,c[1],TT+.06,.45,.1,8,F.weiss,0,2)}
 /* Tür mit Kranz, Stufen, Laterne */
 W.box(0,0,t+.04,1.5,2.42,.1,F.weiss);W.box(0,0,t+.1,1.2,2.25,.12,L);W.box(0,1.5,t+.17,.7,.5,.05,F.fenster,1);kranz(0,1.42,t+.24,.36);W.okta(.45,1.02,t+.24,.06,F.gold);
 W.box(0,-.4,t+.85,2.2,.48,1.5,F.stein);W.box(0,.08,t+.95,1.9,.07,1.2,F.schnee);
 for(const s of[-1,1]){W.box(s*1.05,1.75,t+.16,.2,.32,.2,F.licht,1);W.kegel(s*1.05,2.07,t+.16,.18,.16,4,F.dunkel,0,0,PI/4);leucht(...W.p([s*1.05,1.9,t+.2]),[1,.66,.28],1.5)}
 /* Balkon mit Girlande */
 W.box(0,2.95,t+.8,b*2-.3,.16,1.4,F.holz2);W.box(0,3.12,t+1.42,b*2-.3,.1,.1,F.holz2);W.box(0,3.8,t+1.42,b*2-.2,.12,.18,F.holz2);W.box(0,3.92,t+1.42,b*2-.3,.12,.22,F.schnee);
 for(let a=-b+.35;a<b-.2;a+=.42)W.box(a,3.2,t+1.42,.26,.62,.06,L);
 {let v;for(let i=0;i<=16;i++){const q=i/16,p=[mix(-b+.2,b-.2,q),3.78-abs(sin(q*PI*4))*.34,t+1.54];if(v)W.stab(v,p,.15,i%2?F.tanne:F.tanne3);v=p;if(i%2)birne([p[0],p[1]-.05,p[2]+.08],nr%2?WARM[0]:BUNT[i%5],.07,.6)}}
 for(const s of[-1,1])W.stab([s*(b-.5),2.95,t+1.3],[s*(b-.5),1.9,t],.14,F.holz2);
 /* Kamin, Holzstapel, Schlitten oder Ski */
 W.box(b*.45,wh+rh*.4,-t*.4,1,rh*.6+1.3,1,F.stein);W.box(b*.45,wh+rh+1.3,-t*.4,1.25,.14,1.25,F.stein);W.box(b*.45,wh+rh+1.44,-t*.4,1.15,.24,1.15,F.schnee);
 if(nr%2==0){const c=W.p([b*.45,wh+rh+1.75,-t*.4]);for(let i=0;i<9;i++)rauch.push(...c,.52,.57,.70,2.2,i/9)}
 {const s=nr%2?1:-1;for(let j=0;j<4;j++)for(let i=0;i<6-j%2;i++)W.stab([s*(b+.05),.12+j*.24,-t*.62+i*.26+(j%2)*.13],[s*(b+.75),.12+j*.24,-t*.62+i*.26+(j%2)*.13],.21,(i+j)%3?F.holz3:F.holz2);W.box(s*(b+.4),1.05,-t*.62+.65,.85,.16,1.7,F.schnee);
  if(nr%3==0)for(const k of[0,.22])W.stab([-s*(b*.86)+k,0,t+.35],[-s*(b*.86)+k*.9,1.75,t+.1],.075,nr%2?F.rot:F.blau);
  else{const q=-s*(b+1);for(const k of[-.25,.25])W.box(q+k,0,t-1,.05,.12,1.2,F.metall);W.box(q,.24,t-1,.6,.06,1.1,F.holz3);for(const k of[-.4,.4])W.box(q,.1,t-1+k,.5,.16,.06,F.holz2)}}
 /* Bäumchen neben der Tür */
 for(const s of nr%2?[-1]:[1,-1]){const q=[s*(b-.5),0,t+2.2];for(let i=0;i<3;i++)W.kegel(q[0],.25+i*.55,q[2],.72-i*.17,.85,10,i%2?F.tanne:F.tanne3,0,0,i,.72,false);W.kegel(q[0],-.1,q[2],.24,.42,6,F.rot,0,.3);W.okta(q[0],2.28,q[2],.13,F.gold,1);for(let i=0;i<13;i++){const h=i/13,a=i*2.4;birne([q[0]+cos(a)*mix(.72,.12,h),.4+h*1.7,q[2]+sin(a)*mix(.72,.12,h)],BUNT[i%5],.055,.5)}}
 const v=W.p([0,0,t+2.5]),hi=W.p([0,0,0]);schein(v[0],v[2],11,[1,.6,.25],.85);schein(hi[0],hi[2],13,[1,.58,.25],.3);
 HAUS.push({x,z,y,rot,b:b+.2,t:t+.2,wh,rh,u,tuer:W.p([0,0,t+6.5])})});

/* Zäune und Zuckerstangen am Weg nach Süden */
const zaun=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=round(l/1.5);let v;W.ort(0,0,0);for(let i=0;i<=n;i++){const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n),y=boden(x,z);W.box(x,y-.3,z,.14,1.25,.14,F.holz2);W.box(x,y+.95,z,.22,.13,.22,F.schnee);const p=[x,y,z];if(v)for(const h of[.35,.7])W.stab([v[0],v[1]+h,v[2]],[x,y+h,z],.09,F.holz4);v=p}};
zaun([-7.4,30],[-7.4,36.5]);zaun([-7.4,48],[-7.4,54]);zaun([7.2,31],[7.2,40]);zaun([7.2,52],[7.2,57]);zaun([-51,-2.5],[-44,-5]);zaun([68,8],[74,11]);zaun([66,-7],[80,-7]);
const zucker=(x,z,rot,k=1)=>{const y=boden(x,z);W.ort(x,y,z,rot,k);let v,i=0;const P=[];for(let h=0;h<=1.75;h+=.25)P.push([0,h,0]);for(let a=PI;a>=-.35;a-=.5)P.push([.42+cos(a)*.42,1.8+sin(a)*.42,0]);for(const p of P){if(v)W.stab(v,p,.2,i++%2?F.weiss:F.rot,.12);v=p}W.box(0,.95,.12,.42,.26,.08,F.gruen);W.kugel(0,-.05,0,.4,F.schnee,0,6,4,.5)};
for(let z=32;z<=58;z+=5.2){zucker(-3.7,z,0);zucker(3.7,z,PI)}for(const[x,z,r]of[[-46,7.6,PI/2],[-34,6.9,PI/2],[33,4.2,PI/2],[50,5.2,PI/2],[-46,-.6,-PI/2],[36,-6.2,-PI/2],[56,-5,-PI/2]])zucker(x,z,r);

/* Kirche mit Krippe und Nussknackern */
{const x=0,z=-38,y=boden(x,z)-.2;W.ort(x,y,z);
 W.box(0,-2,-3,9.3,2.9,16.3,F.stein);W.box(0,.9,-3,9,6.1,16,F.putz);
 for(const s of[-1,1]){const S=(o,d)=>[[0,11.6+o,-11.6-d],[s*(5.3+d),6.4+o,-11.6-d],[s*(5.3+d),6.4+o,5+d],[0,11.6+o,5+d]];W.hex([...S(0,0),...S(.2,0)],F.holz2);W.hex([...S(.2,-.1),...S(.8,-.25)],F.schnee);
  for(let k=-11.4;k<5;k+=.75)birne([s*5.35,6.45,k],WARM[0],.09,.75);for(let i=0;i<5;i++)W.box(s*4.65,-1,-10.6+i*3.6,.5,6,.6,F.stein)}
 W.tri(...[[-4.5,7,-11],[4.5,7,-11],[0,11.6,-11]].map(p=>W.p(p)),W.p([0,7,0]),F.putz);
 W.box(0,-2,7.5,5.5,3.4,5.5,F.stein);W.box(0,1.4,7.5,5.2,14.6,5.2,F.putz);for(const h of[5.6,10.2,16])W.box(0,h,7.5,5.6,.35,5.6,F.stein);W.box(0,16.35,7.5,5.4,.18,5.4,F.schnee);
 for(const[a,b]of[[-2.2,5.3],[2.2,5.3],[-2.2,9.7],[2.2,9.7]])W.box(a,16.5,b,.7,3,.7,F.putz);W.kegel(0,17,7.5,1,1.4,10,F.gold,.15,.45);
 W.box(0,19.5,7.5,5.7,.4,5.7,F.holz2);W.kegel(0,19.9,7.5,3.9,9.5,4,F.dunkelrot,0,0,PI/4);W.kegel(0,24.2,7.5,2.15,5.25,4,F.schnee,0,0,PI/4);
 for(let s=0;s<4;s++)for(let i=0;i<11;i++){const a=PI/4+s*PI/2,q=i/11,r=mix(3.95,.1,q);birne([cos(a)*r,19.95+q*9.4,7.5+sin(a)*r],WARM[0],.1,.95)}
 W.box(0,29.2,7.5,.16,2.1,.16,F.gold,.6);W.box(0,30.3,7.5,1,.16,.16,F.gold,.6);leucht(0,y+30.2,z+7.5,[1,.8,.4],3);
 W.box(0,0,10.15,2.5,3.6,.18,F.stein);W.box(0,0,10.25,1.9,3.1,.18,F.holz2);kranz(-.48,1.9,10.42,.34);kranz(.48,1.9,10.42,.34);W.box(0,-.3,11.2,3.4,.42,2,F.stein);W.box(0,.12,11.2,3,.07,1.7,F.schnee);
 { /* Uhr und Rosette */const kreis=(r,h,d,f,e)=>{for(let i=0;i<16;i++){const a=i/16*2*PI,b=(i+1)/16*2*PI;W.tri(W.p([cos(a)*r,h+sin(a)*r,d]),W.p([cos(b)*r,h+sin(b)*r,d]),W.p([0,h,d]),W.p([0,h,0]),f,e)}};
  W.ring(0,13.2,10.16,1.18,.16,16,F.gold,.2,2);kreis(1.15,13.2,10.14,F.weiss,.75);W.box(0,13.2,10.2,.1,.88,.05,F.dunkel);W.box(.3,13.16,10.2,.62,.1,.05,F.dunkel);
  kreis(.95,8,10.14,farbe(0xd85a4a,M_FENSTER),.95);kreis(.55,8,10.18,farbe(0x5f9fe0,M_FENSTER),.95);kreis(.22,8,10.22,F.fenster,1);W.ring(0,8,10.18,.98,.14,16,F.stein,0,2)}
 for(const s of[-1,1])for(let i=0;i<4;i++){const q=-8.8+i*3.6;W.box(s*4.53,2,q,.1,3,1.2,F.stein);W.box(s*4.58,2.1,q,.1,2.7,.95,[farbe(0xe07a4a,M_FENSTER),farbe(0xe8b84c,M_FENSTER),farbe(0x5a96d8,M_FENSTER),farbe(0x66b27a,M_FENSTER)][i],1);for(const h of[2.9,3.8])W.box(s*4.63,h,q,.06,.07,.95,F.dunkel);leucht(s*4.95,y+3.5,z+q,[1,.6,.3],2);schein(s*7,z+q,7,[1,.6,.3],.5)}
 leucht(0,y+18,z+7.5,[1,.7,.3],4.5);schein(0,z+14,12,[1,.62,.28],1);
 HAUS.push({x,z:z-3,y,rot:0,b:4.5,t:8.2,wh:7,rh:4.6,u:.8},{x,z:z+7.5,y,rot:0,b:2.7,t:2.7,wh:20,rh:9,u:0,spitz:1});
 /* Nussknacker */
 for(const s of[-1,1]){const a=s*2.6,b=z+11.4;W.ort(a,boden(a,b),b,0,1.15);W.box(0,-.3,0,1,.55,1,F.gruen);W.box(0,.25,0,.95,.05,.95,F.schnee);for(const q of[-.17,.17]){W.box(q,.3,0,.26,.2,.36,F.dunkel);W.box(q,.5,0,.22,.65,.24,F.weiss)}W.box(0,1.15,0,.72,.78,.42,F.rot);W.box(0,1.12,0,.75,.12,.45,F.dunkel);for(const h of[1.35,1.55,1.75])W.box(0,h,.22,.4,.05,.03,F.gold);for(const q of[-.46,.46]){W.box(q,1.15,0,.2,.75,.24,F.rot);W.kugel(q,1.93,0,.16,F.gold,0,6,4);W.box(q,1,0,.17,.15,.2,F.haut)}
  W.box(0,1.95,0,.46,.46,.4,F.haut);W.box(0,1.98,.19,.4,.13,.07,F.weiss);W.box(0,1.75,.2,.22,.28,.06,F.weiss);for(const q of[-.11,.11])W.box(q,2.22,.2,.08,.09,.03,F.dunkel);W.box(0,2.41,0,.54,.55,.48,F.dunkel);W.box(0,2.41,0,.58,.1,.52,F.gold);W.box(0,2.55,.26,.16,.2,.03,F.gold);W.box(0,2.96,0,.5,.08,.44,F.schnee)}
 /* Krippe */
 {const a=-9.2,b=-27;W.ort(a,boden(a,b),b,.25);for(const[p,q,h]of[[-1.9,1.1,2.1],[1.9,1.1,2.1],[-1.9,-1.1,2.9],[1.9,-1.1,2.9]])W.box(p,-.4,q,.18,h+.4,.18,F.holz2);W.box(0,-.2,-1.15,3.9,2.9,.12,F.holz4);W.box(-1.9,-.2,0,.1,1.5,2.2,F.holz4);W.box(1.9,-.2,0,.1,1.5,2.2,F.holz4);
  W.hex([[-2.4,2,1.6],[2.4,2,1.6],[2.4,2.95,-1.5],[-2.4,2.95,-1.5],[-2.4,2.12,1.6],[2.4,2.12,1.6],[2.4,3.07,-1.5],[-2.4,3.07,-1.5]],F.holz2);W.hex([[-2.35,2.12,1.55],[2.35,2.12,1.55],[2.35,3.07,-1.45],[-2.35,3.07,-1.45],[-2.3,2.42,1.4],[2.3,2.42,1.4],[2.3,3.37,-1.4],[-2.3,3.37,-1.4]],F.schnee);
  W.box(0,0,0,3.6,.08,2.1,farbe(0xd9b25a));W.box(0,.3,.35,.75,.2,.42,F.holz3);for(const s of[-.3,.3])W.stab([s,0,.2],[s,.35,.5],.07,F.holz2);W.kugel(0,.55,.35,.16,F.weiss,.4,6,4);W.okta(.2,.6,.35,.1,F.haut,.3);
  mensch(W,-.75,.05,.1,.6,F.blau,F.weiss);W.t=[a,boden(a,b),b,cos(.25),sin(.25),1];mensch(W,.8,.05,.05,-.6,F.braun,F.braun2);
  for(const[s,f]of[[-1.3,F.braun],[1.35,F.grau]]){W.box(s,.35,-.6,.42,.45,.9,f);W.box(s,.65,0,.28,.32,.4,f);for(const q of[-.14,.14])for(const w of[-.95,-.25])W.box(s+q,0,w,.09,.4,.09,f);for(const q of[-.1,.1])W.box(s+q,.95,-.1,.05,.16,.05,f)}
  const st=[0,4.1,.2];for(let i=0;i<8;i++){const w=i/8*2*PI,l=i%2?.35:.75;W.stab(st,[st[0]+cos(w)*l,st[1]+sin(w)*l,st[2]],.13,F.gold,1,.02)}leucht(...W.p(st),[1,.8,.35],4);const q=W.p([0,0,.8]);schein(q[0],q[2],8,[1,.7,.3],1);HAUS.push({x:a,z:b,y:boden(a,b),rot:.25,b:2.2,t:1.4,wh:3,rh:.1,u:0})}}

/* Großer Christbaum */
{const x=-8.5,z=-4,y=boden(x,z);W.ort(x,y,z);W.kegel(0,-.5,0,.5,2,8,F.holz2,0,.4);
 for(let i=0;i<8;i++){const q=i/7,r=mix(3.9,.85,q);W.kegel(0,1.1+i*1.28,0,r,2.5-q*.7,20,[F.tanne,F.tanne3,F.tanne2][i%3],0,.08,i*.4,.76,i<2);W.kegel(0,1.35+i*1.28,0,r*.93,.5,20,F.schnee,0,r*.72,i*.4,.7,false)}
 for(let i=0;i<150;i++){const h=i/150,a=i*.72,r=mix(3.95,.3,h),p=[cos(a)*r,1.35+h*10.6,sin(a)*r];if(i%3==1){const f=[F.rot,F.gold,F.metall,F.blau][i%4];W.kugel(p[0]*.97,p[1]-.2,p[2]*.97,.23,f,.12,7,5)}else birne(p,i%2?BUNT[i%5]:WARM[0],.11,mix(1,.5,h))}
 let v;for(let i=0;i<=150;i++){const h=i/150,a=i*.2+1,r=mix(4,.35,h),p=[cos(a)*r,1.3+h*10.5-.12*abs(sin(i*.8)),sin(a)*r];if(v&&i%2)W.stab(v,p,.07,F.gold,.35);v=p}
 for(let i=0;i<10;i++){const w=i/10*2*PI+PI/2,l=i%2?.38:.95,w2=(i+1)/10*2*PI+PI/2,l2=(i+1)%2?.38:.95;for(const d of[-.2,.2])W.tri(W.p([cos(w)*l,12.7+sin(w)*l,0]),W.p([cos(w2)*l2,12.7+sin(w2)*l2,0]),W.p([0,12.7,d]),W.p([0,12.7,0]),F.gold,1)}
 leucht(x,y+12.7,z,[1,.75,.3],3.6);BAUM.push({x,z,y,r:3.8,h:13});schein(x,z,16,[1,.66,.32],1.1);
 for(let i=0;i<15;i++){const a=i*.95+.3,r=3.1+(i%3)*.75;geschenk(W,cos(a)*r,.02,sin(a)*r,.45+zufall()*.6,[F.rot,F.gruen,F.blau,F.weiss,JACKE[3]][i%5],i%5==3?F.rot:F.gold)}}

/* Lichtschrift über dem Platz */
{const A={F:'### #.. ##. #.. #..',R:'##. #.# ##. #.# #.#',O:'### #.# #.# #.# ###',H:'#.# #.# ### #.# #.#',E:'### #.. ##. #.. ###',W:'#...# #...# #.#.# #.#.# .#.#.',I:'# # # # #',N:'#..# ##.# #.## #..# #..#',A:'.#. #.# ### #.# #.#',C:'### #.. #.. #.. ###',T:'### .#. .#. .#. .#.'},px=.31,z=13,y0=boden(0,z)+8.4;
 const wort=[...'FROHE WEIHNACHTEN'],breite=wort.reduce((s,c)=>s+(c==' '?3:A[c].split(' ')[0].length+1),-1);let x=-breite*px/2;W.ort(0,0,0);
 let rot=true;for(const c of wort){if(c==' '){x+=3*px;rot=false;continue}const zeilen=A[c].split(' ');zeilen.forEach((r,j)=>[...r].forEach((k,i)=>{if(k!='#')return;const p=[x+(i+.5)*px,y0+(4-j)*px,z];W.box(...p,px*.82,px*.82,.12,rot?farbe(0xff4a38):farbe(0xffd987),1);if((i+j)%2==0)leucht(p[0],p[1]+.12,z+.1,rot?[1,.2,.14]:[1,.62,.22],.62)}));x+=(zeilen[0].length+1)*px}
 for(const h of[y0-.12,y0+5*px+.05])W.stab([-13.2,h-.3,z],[13.2,h-.3,z],.05,F.dunkel);for(const s of[-1,1]){W.stab([s*13.2,boden(s*13.2,z)-.3,z],[s*13.2,y0+1.7,z],.2,F.holz2);kranz(s*12.2,y0+.7,z,.7)}schein(0,14,13,[1,.6,.28],.7)}

/* Weihnachtsmarkt */
const bude=(x,z,rot,i)=>{const y=boden(x,z);W.ort(x,y,z,rot);const G=i%2?F.rot:F.gruen;
 W.box(0,-.4,.95,3.4,1.45,.14,F.holz3);W.box(0,1.05,.95,3.6,.1,.6,F.holz2);for(const s of[-1,1]){W.box(s*1.65,-.4,0,.12,3,2,F.holz);W.box(s*1.68,-.4,1.05,.16,3.2,.16,F.holz2)}W.box(0,-.4,-1,3.4,3,.12,F.holz);W.box(0,0,0,3.2,.1,1.9,F.holz2);
 for(let k=0;k<8;k++){const a=-2+k*.5,f=k%2?F.weiss:G;W.hex([[a,2.6,1.75],[a+.5,2.6,1.75],[a+.5,3.55,-.1],[a,3.55,-.1],[a,2.7,1.75],[a+.5,2.7,1.75],[a+.5,3.65,-.1],[a,3.65,-.1]],f);W.hex([[a,2.75,-1.4],[a+.5,2.75,-1.4],[a+.5,3.55,-.1],[a,3.55,-.1],[a,2.85,-1.4],[a+.5,2.85,-1.4],[a+.5,3.65,-.1],[a,3.65,-.1]],f);W.box(a+.25,2.38,1.76,.5,.25,.05,f)}
 W.hex([[-1.9,3.2,.75],[1.9,3.2,.75],[1.9,3.62,-.1],[-1.9,3.62,-.1],[-1.8,3.42,.7],[1.8,3.42,.7],[1.8,3.95,-.1],[-1.8,3.95,-.1]],F.schnee);W.hex([[-1.9,2.95,-1.25],[1.9,2.95,-1.25],[1.9,3.62,-.1],[-1.9,3.62,-.1],[-1.8,3.2,-1.15],[1.8,3.2,-1.15],[1.8,3.95,-.1],[-1.8,3.95,-.1]],F.schnee);
 for(let k=0;k<9;k++)birne([-1.9+k*.475,2.3,1.82],i%2?WARM[0]:BUNT[k%5],.08,.75);
 for(let k=0;k<9;k++){const a=-1.45+k*.36;if(i%4==0)W.kugel(a,1.28,.95,.13,[F.rot,F.gold,F.gruen,F.blau][k%4],.1,6,4);else if(i%4==1){W.box(a,1.15,.95,.2,.26,.05,F.leb);W.box(a,1.24,.99,.12,.07,.02,F.weiss)}else if(i%4==2){W.kegel(a,1.15,.95,.08,.2,6,k%2?F.rot:F.weiss,0,.09);if(k%3==0)leucht(...W.p([a,1.5,.95]),[.8,.8,.85],.8)}else{W.kegel(a,1.15,.95,.08,.3,6,k%2?F.weiss:F.dunkelrot,0,.08);W.okta(a,1.52,.95,.06,F.licht,1);leucht(...W.p([a,1.53,.95]),[1,.7,.3],.6)}}
 for(let k=0;k<5;k++){W.box(-1.2+k*.6,1.95,.4,.03,.4,.03,F.rot);W.box(-1.2+k*.6,1.72,.4,.24,.24,.06,k%2?F.leb:F.rot)}
 W.box(0,2.1,-.2,.24,.28,.24,F.licht,1);leucht(...W.p([0,2,.2]),[1,.68,.3],3.2);
 const c=cos(rot),s=sin(rot),w=(a,b)=>[x+a*c+b*s,z-a*s+b*c];mensch(W.ort(0,0,0),...[w(.2,-.2)].map(q=>[q[0],y+.1,q[1]])[0],rot,F.weiss,F.rot,i%2);
 const v=w(0,2.6);schein(v[0],v[1],8,[1,.66,.3],1);for(let k=0;k<2+i%2;k++){const q=w(-1+k*1.1,2.7+(k%2)*.5);stehen(q[0],q[1],rot+PI+(k-.5)*.4,i*2+k,k%3==2?1:0)}
 HAUS.push({x,z,y,rot,b:1.9,t:1.6,wh:2.8,rh:.9,u:0})};
[[-9.3,6,PI/2],[-9.6,-13.6,PI/2],[9.2,-3.4,-PI/2],[9.6,-9.6,-PI/2],[15.6,-6.6,0],[21,-7.2,0],[-17,-5.2,0],[-23,-5,0],[-17.5,8.8,PI],[-24.5,9,PI],[19,8.4,PI]].forEach((b,i)=>bude(...b,i));
for(const[x,z,r,i]of[[-3.6,-9,1,3],[-4.3,-8.4,2.6,8],[4.6,1,2,5],[5.2,1.7,-1,11],[-13.5,1.2,.4,4],[4,-13,3,1],[3.3,-12.4,1.2,9],[-3.4,12.8,2.4,2],[27,1,1,7],[-36,8,3,12],[56,0,0,6],[12.5,-1.5,-2,13]])stehen(x,z,r,i,i%5==3?1:0);
/* Feuerkörbe */
const FEUER=[];for(const[x,z]of[[-4.5,-16.5],[5,-16.8],[12.8,3.2],[-29,-2.5],[-70,48]]){const y=boden(x,z);W.ort(x,y,z);W.kegel(0,.1,0,.34,.5,8,F.dunkel,0,.46);for(let i=0;i<5;i++)W.stab([cos(i)*.3,.45,sin(i*1.3)*.3],[sin(i*2)*.15,.85,cos(i*2)*.15],.1,F.holz2);W.kegel(0,.55,0,.26,.75,6,lampe(0xff9a30),1);leucht(x,y+.95,z,[1,.5,.15],4);schein(x,z,10,[1,.5,.18],1.2);FEUER.push([x,y+.9,z])}

/* Weihnachtspyramide (Drehteil PY kommt in teile.js) */
const PYR=[15.2,-14.2];{const[x,z]=PYR,y=boden(x,z);W.ort(x,y,z);W.kegel(0,-.4,0,2.3,.75,8,F.stein,0,2.2,PI/8);for(const[h,r]of[[.35,2],[2.15,1.5],[3.75,1.05]]){W.kegel(0,h,0,r,.14,8,F.holz3,0,r,PI/8);W.ring(0,h+.2,0,r,.08,8,F.rot)}
 for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8;W.stab([cos(a)*1.9,.4,sin(a)*1.9],[cos(a)*1.45,2.2,sin(a)*1.45],.1,F.holz2);W.stab([cos(a)*1.4,2.2,sin(a)*1.4],[cos(a)*1,3.8,sin(a)*1],.09,F.holz2);if(i%2){W.stab([cos(a)*.95,3.85,sin(a)*.95],[0,5.15,0],.08,F.holz2)}
  for(const[h,r]of[[.75,2.05],[2.45,1.6]]){const p=[cos(a)*r,h,sin(a)*r];W.kegel(...p,.07,.3,6,F.weiss,0,.07);birne([p[0],p[1]+.38,p[2]],F.licht,.07,.9)}}
 schein(x,z,10,[1,.68,.32],1);BAUM.push({x,z,y,r:2.4,h:6.5})}

/* Laternen mit Schleife, Lichterketten */
for(const[x,z]of[[-52,-1],[-28,6.5],[5.3,-6.3],[27,4],[46,2],[70,-3],[-4.6,24],[4.6,38],[-4.6,50],[-70,14],[-90,3],[92,9],[-4,-21],[41,-30]]){const y=boden(x,z);W.ort(x,y,z);W.kegel(0,-.3,0,.24,.6,8,F.dunkel,0,.14);W.box(0,-.3,0,.12,3.6,.12,F.dunkel);W.kegel(0,3.25,0,.2,.62,6,F.fenster,1,.32);W.kegel(0,3.87,0,.44,.34,6,F.dunkel);W.kegel(0,3.98,0,.36,.32,6,F.schnee);kranz(0,2.75,.12,.3);for(let i=0;i<9;i++)W.box(cos(i*1.3)*.08,.4+i*.24,sin(i*1.3)*.08,.12,.12,.12,i%2?F.tanne:F.rot);leucht(x,y+3.55,z,[1,.66,.28],3.4);schein(x,z,11,[1,.62,.27],1.1)}
const H=(x,z,h)=>[x,boden(x,z)+h,z];
kette(H(-16,-10,7),H(-14,12,7));kette(H(29,11,7),H(25,-14,7),1.3,true);kette(H(-32,14,7),H(-35,-9,7),1.3,true);kette(H(-8.7,40,7),H(8.8,44,7),1.2,true);kette(H(-9,58,7),H(9,60,7));kette(H(55,9.5,7),H(60,-12,7));kette(H(-57,-4,7),H(-53,12,4),.8,true);kette(H(13,12,7),H(-8.5,-4,10.5),1.6);kette(H(19,-14,7),H(2.6,-28,12),1.4);kette(H(-15.4,-10,7),H(-2.6,-28,12),1.4,true);kette(H(82,14,7),H(84,-9,7),1.3,true);

/* Schneemänner, Startplatz, Paketplatz */
for(const[x,z,r,k]of[[6.4,14.6,.3,1],[-28,28,2.6,1.1],[50,20,3.4,1],[-66,40,-1,1.2],[-26,-9,.6,.9],[72,10,2,1],[8,33,-2,1],[40,-24,.4,.8],[-88,16,0,1.1]]){W.ort(x,boden(x,z),z,r,k);W.kugel(0,.7,0,.85,F.schnee,0,12,8);W.kugel(0,1.85,0,.6,F.schnee,0,12,8);W.kugel(0,2.7,0,.42,F.schnee,0,10,7);W.kegel(0,2.98,0,.54,.08,12,F.dunkel,0,.54);W.kegel(0,3.05,0,.32,.55,12,F.dunkel,0,.3);W.kegel(0,3.08,0,.335,.12,12,F.rot,0,.33);
 W.stab([0,2.68,.38],[0,2.64,.85],.13,F.orange,0,.02);for(const s of[-1,1]){W.okta(s*.15,2.82,.37,.055,F.dunkel);W.stab([s*.5,1.95,0],[s*1.15,2.45,.1],.06,F.holz2);W.stab([s*.95,2.3,.07],[s*1.2,2.2,.15],.04,F.holz2)}for(let i=0;i<5;i++)W.okta((i-2)*.09,2.5-(i%4?0:-.05)+abs(i-2)*.03,.39,.035,F.dunkel);W.kegel(0,2.22,0,.47,.2,12,F.rot,0,.43);W.box(.2,1.75,.5,.2,.55,.1,F.rot);for(const h of[1.6,1.9,2.1])W.okta(0,h,.6-abs(h-1.85)*.25,.06,F.dunkel)}
{const y=boden(...DEPOT);W.ort(DEPOT[0],y,DEPOT[1]);W.kegel(0,-.6,0,2.8,.82,24,F.gruen,0,2.7);W.kegel(0,.2,0,2.3,.06,24,F.schnee,0,2.3);W.ring(0,.25,0,2.4,.12,24,[F.rot,F.weiss],.2);for(let i=0;i<12;i++){const a=i/12*2*PI;birne([cos(a)*2.72,.3,sin(a)*2.72],WARM[0],.08,.7)}
 for(let i=0;i<4;i++)W.box(cos(i*PI/2)*0,.26,0,i%2?1.9:.36,.05,i%2?.36:1.9,F.rot);schein(DEPOT[0],DEPOT[1],8,[1,.66,.3],.9);
 W.ort(DEPOT[0]+4.6,y,DEPOT[1]+.5,-.5);for(const[a,b,c,s,f]of[[0,0,0,1.3,F.rot],[1.4,0,.2,1,F.gruen],[.6,0,1.3,.9,F.blau],[.1,1.3,0,.8,F.weiss],[1.5,1,.2,.55,F.rot],[-.2,0,1.3,.6,JACKE[3]]])geschenk(W,a,b,c,s,f,f==F.weiss?F.rot:F.gold);
 W.ort(START[0],boden(...START),START[1]);W.kegel(0,-.5,0,2,.62,20,F.stein,0,1.95);W.kegel(0,.12,0,1.75,.05,20,F.schnee,0,1.75);W.ring(0,.16,0,1.55,.1,20,[F.rot,F.weiss],.25)}

/* Riesenrad: Gestell (Rad und Gondeln drehen sich in teile.js) */
{const y=boden(RAD.x,RAD.z);RAD.y=y+RAD.r+3.2;W.ort(RAD.x,y,RAD.z);for(const s of[-1,1])for(const k of[-1,1]){W.stab([s*2.6,-1,k*5.5],[s*1.35,RAD.y-y,0],.45,F.weiss);for(let i=1;i<12;i++){const q=i/12;birne([mix(s*2.6,s*1.35,q)+s*.25,mix(-1,RAD.y-y,q),k*mix(5.5,0,q)],i%2?lampe(0xff4a36):WARM[0],.1,.95)}}for(const s of[-1,1])W.stab([s*2.1,5,-3.7],[s*2.1,5,3.7],.25,F.rot);W.box(0,-.5,0,8,.9,6,F.stein);W.box(0,.4,0,7.8,.12,5.8,F.schnee);W.ort(RAD.x+5.5,y,RAD.z+6,PI/2);W.box(0,0,0,1.6,2.2,1.4,F.rot);W.box(0,1,.72,1,.7,.05,F.fenster,1);W.kegel(0,2.2,0,1.3,.8,4,F.schnee,0,0,PI/4);schein(RAD.x,RAD.z,22,[1,.55,.35],1.1);schein(RAD.x+6,RAD.z,12,[1,.62,.3],.9)}

/* Karussell: Sockel */
{const y=boden(KARU.x,KARU.z);KARU.y=y;W.ort(KARU.x,y,KARU.z);W.kegel(0,-.6,0,5,.95,24,F.dunkelrot,0,4.9);W.kegel(0,.35,0,4.7,.05,24,F.holz3,0,4.7);W.ring(0,.38,0,4.85,.14,24,[F.gold,F.weiss],.2);schein(KARU.x,KARU.z,15,[1,.66,.34],1.2);BAUM.push({x:KARU.x,z:KARU.z,y,r:5.3,h:9,dick:1});for(const[a,i]of[[.8,2],[1.5,6],[2.4,10],[4,3]])stehen(KARU.x+cos(a)*6.6,KARU.z+sin(a)*6.6,-a-PI/2,i,i%2)}

/* Gleis rund um den See, Bahnhof, Eisfläche */
const gleisY=[];for(let i=0;i<120;i++){const a=i/120*2*PI;gleisY.push(boden(SEE.x+cos(a)*GLEIS,SEE.z+sin(a)*GLEIS))}
for(let k=0;k<6;k++){const g=[...gleisY];for(let i=0;i<120;i++)gleisY[i]=(g[(i+119)%120]+g[i]*2+g[(i+1)%120])/4}for(let i=0;i<120;i++)gleisY[i]+=.55;
const gleis=a=>{const q=((a/(2*PI)*120)%120+120)%120,i=floor(q);return[SEE.x+cos(a)*GLEIS,mix(gleisY[i],gleisY[(i+1)%120],q-i),SEE.z+sin(a)*GLEIS]};
W.ort(0,0,0);for(let i=0;i<120;i++){const a=i/120*2*PI,b=(i+1)/120*2*PI,p=gleis(a),q=gleis(b),n=[cos(a),0,sin(a)],m=[cos(b),0,sin(b)];const K=(P,N,o,y)=>[P[0]+N[0]*o,P[1]+y,P[2]+N[2]*o];
 W.hex([K(p,n,-1.9,-2.2),K(p,n,1.9,-2.2),K(q,m,1.9,-2.2),K(q,m,-1.9,-2.2),K(p,n,-1.05,-.12),K(p,n,1.05,-.12),K(q,m,1.05,-.12),K(q,m,-1.05,-.12)],F.schnee);
 for(const o of[-.55,.55])W.stab(K(p,n,o,0),K(q,m,o,0),.09,F.metall);W.stab(K(p,n,-.85,-.07),K(p,n,.85,-.07),.17,F.holz2);const h=(a+b)/2,g=gleis(h),hn=[cos(h),0,sin(h)];W.stab(K(g,hn,-.85,-.07),K(g,hn,.85,-.07),.17,F.holz2)}
{const a=-.95,x=SEE.x+cos(a)*(GLEIS+4.4),z=SEE.z+sin(a)*(GLEIS+4.4),y=gleis(a)[1];W.ort(x,y,z,-a-PI/2);W.box(0,-2,1.6,9,2.35,1.7,F.stein);W.box(0,.35,1.6,8.8,.08,1.6,F.schnee);W.box(0,-2,-1,6,5,3,F.ocker);W.box(0,3,-.2,8,.18,5.4,F.holz2);W.box(0,3.18,-.2,7.8,.4,5.2,F.schnee);for(const s of[-1,1]){W.box(s*3.7,.3,2.1,.18,2.8,.18,F.holz2);fenster((p,h,d)=>[s*1.9+p,1.1+h,.5+d],F.gruen,true)}W.box(0,.35,.55,1.1,2.1,.1,F.gruen);kranz(0,1.7,.66,.32);for(let i=0;i<14;i++)birne([-3.9+i*.6,3,2.5],BUNT[i%5],.08,.7);schein(x,z,12,[1,.64,.3],1);HAUS.push({x,z,y:y-1,rot:-a-PI/2,b:4,t:2.8,wh:4.2,rh:.1,u:0});stehen(x-cos(a)*2.2,z-sin(a)*2.2+1.5,a,4);}
for(let i=0;i<16;i++){const a=i/16*2*PI,x=SEE.x+cos(a)*37,z=SEE.z+sin(a)*37,y=boden(x,z);W.ort(x,y,z);W.box(0,-.3,0,.14,3,.14,F.holz2);birne([0,2.8,0],WARM[0],.16,2.4);schein(x-cos(a)*3,z-sin(a)*3,9,[1,.62,.3],.75);const b=(i+1)/16*2*PI;kette([x,y+2.7,z],[SEE.x+cos(b)*37,boden(SEE.x+cos(b)*37,SEE.z+sin(b)*37)+2.7,SEE.z+sin(b)*37],.7,i%2==0,1.5)}
{ /* Eisfläche mit Schneerand */W.ort(SEE.x,SEE.y+.06,SEE.z);for(let i=0;i<72;i++){const P=(k,r)=>W.p([cos(k/72*2*PI)*r,0,sin(k/72*2*PI)*r]),u=[SEE.x,-99,SEE.z];W.tri(P(i,35.6),P(i+1,35.6),[SEE.x,SEE.y+.06,SEE.z],u,F.eis);W.kugel(cos(i/72*2*PI)*35.9,-.12,sin(i/72*2*PI)*35.9,1.5+hash(i,3)*.7,F.schnee,0,8,5,.34)}}
{ /* Iglu */const x=-72,z=88,y=boden(x,z);W.ort(x,y,z,2.4);W.kugel(0,-.2,0,2.3,F.schnee,0,14,10);W.kegel(0,0,2.3,.95,1.35,8,F.schnee,0,.8);W.box(0,0,3.1,.9,1.05,.2,F.fenster,.9);schein(x+2,z-3,7,[1,.66,.34],.8);BAUM.push({x,z,y,r:2.5,h:3,dick:1})}

/* Schloss auf dem Felsen */
{const{x,z,y}=SCHLOSS,turm=(a,b,r,h,f=F.blau,k=9)=>{W.kegel(a,-3,b,r,h+3,k,F.burg,0,r*.96);W.kegel(a,h-.6,b,r*1.16,.9,k,F.burg,0,r*1.16);W.kegel(a,h+.3,b,r*1.3,r*2.7,k,f);W.kegel(a,h+.3+r*1.35,b,r*.67,r*1.38,k,F.schnee);W.stab([a,h+r*2.7,b],[a,h+r*3.4,b],.12,F.gold,.4);for(let i=0;i<4;i++)for(let j=1;j<h/4;j++){const w=i/4*2*PI+PI/4+j;const p=[a+cos(w)*r*.99,j*4-1,b+sin(w)*r*.99];W.box(...p,.55,1.1,.55,F.fenster,1);leucht(...W.p([a+cos(w)*r*1.2,j*4-.4,b+sin(w)*r*1.2]),[1,.62,.26],1.7)}birne([a,h+r*3.45,b],lampe(0xff4a36),.16,2);const q=W.p([a,0,b]);HAUS.push({x:q[0],z:q[2],y,rot:0,b:r,t:r,wh:h,rh:r*2.6,u:.3,spitz:1})};
 W.ort(x,y,z,.35);turm(-7,3,2.4,15);turm(7,4,2.1,12,F.dunkelrot);turm(4.5,-6,3,22);turm(-6,-6,1.8,18,F.dunkelrot);turm(12,-2,1.7,9);
 for(const[a,b,c,d,h]of[[0,3.6,12,3.4,8],[-.8,-6,9,5,12],[8.8,1,5,4,7]]){W.box(a,-3,b,c,h+3,d,F.burg);for(const s of[-1,1])W.hex([[a-c/2-.3,h,b+s*(d/2+.3)],[a+c/2+.3,h,b+s*(d/2+.3)],[a+c/2,h+d*.75,b],[a-c/2,h+d*.75,b],[a-c/2-.3,h+.4,b+s*(d/2+.25)],[a+c/2+.3,h+.4,b+s*(d/2+.25)],[a+c/2,h+d*.75+.5,b],[a-c/2,h+d*.75+.5,b]],F.schnee);
  for(let i=0;i<floor(c/1.6);i++)for(let j=0;j<floor(h/3);j++){const p=[a-c/2+1+i*1.6,1.4+j*3,b+d/2];W.box(...p,.7,1.3,.12,F.fenster,1);if((i+j)%2)leucht(...W.p([p[0],p[1]+.6,p[2]+.4]),[1,.62,.26],1.7)}
  for(let i=0;i<c/.8;i++)birne([a-c/2+i*.8,h+.1,b+d/2+.35],WARM[0],.12,1);const q=W.p([a,0,b]);HAUS.push({x:q[0],z:q[2],y,rot:.35,b:c/2,t:d/2,wh:h,rh:d*.7,u:.2})}
 W.box(0,0,5.35,2,3,.2,F.holz2);kranz(0,4.2,5.5,.9)}

/* Rennstrecke: x, Höhe über Boden, z */
const STRECKE=[[0,3.8,10],[1,4.5,-16],[14,8,-56],[43,8,-58],[48,4.5,-22],[44,3.8,3],[70,4.5,6],[68,14,34],[-26,13,31],[-60,9,50],[-94,3.6,60],[-104,7,20],[-68,4.4,7],[-28,3.8,2]];
const TORE=STRECKE.map(([x,h,z],i)=>{const a=i?STRECKE[i-1]:[START[0],0,START[1]],b=STRECKE[i+1]||[0,0,2],e=V.norm([x-a[0],0,z-a[2]]),f=V.norm([b[0]-x,0,b[2]-z]);return{p:[x,boden(x,z)+h,z],yaw:atan2(-(e[0]+f[0]),-(e[2]+f[2]))}});
const abstand=(x,z)=>{let m=1e9,a=[START[0],0,START[1]];for(const b of STRECKE){const dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz),0,1);m=min(m,hypot(x-a[0]-dx*t,z-a[2]-dz*t));a=b}return m};

/* Seilbahn */
const SEIL=[[104,-34],[262,-150]].map(([x,z])=>[x,boden(x,z)+9,z]);
for(const p of SEIL){W.ort(p[0],p[1]-9,p[2],-.65);W.box(0,-3,0,1,12.5,1,F.stein);W.box(0,9,0,5,.5,1.2,F.dunkel);W.box(0,9.5,0,5.2,.25,1.4,F.schnee);W.box(3.5,-1,0,4,4,4,F.holz);W.box(3.5,3,0,4.8,.5,4.8,F.schnee);for(const s of[-1,1])W.box(3.5,.8,s*2,1.8,1.2,.1,F.fenster,1);schein(p[0],p[2],10,[1,.62,.3],.8)}
W.ort(0,0,0);const SQ=V.norm([-(SEIL[1][2]-SEIL[0][2]),0,SEIL[1][0]-SEIL[0][0]]);for(const s of[-2,2])W.stab(V.add(SEIL[0],SQ,s),V.add(SEIL[1],SQ,s),.09,F.dunkel);

/* Wald: nah fein, fern einfach */
const baum=(x,z,g,fein)=>{const y=boden(x,z)-.3,n=fein?14:7,m=fein?5:3,k=F[['tanne','tanne2','tanne3'][floor(zufall()*3)]];W.ort(x,y,z,zufall()*6,g);W.kegel(0,0,0,.35,1.6,5,F.holz2,0,.3,0,1,false);
 for(let i=0;i<m;i++){const q=i/(m-1),r=mix(2.4,.85,q),h=1+i*(5.2/m)*1.05,d=9/m;W.kegel(0,h,0,r,d,n,k,0,0,i*.7,fein?.74:1,i==0);if(fein)W.kegel(0,h+.24,0,r*.86,d*.42,n,F.schnee,0,r*.46,i*.7,.66,false);else W.kegel(0,h+d*.42,0,r*.62,d*.62,n,F.schnee,0,0,i,1,false)}
 BAUM.push({x,z,y,r:2.2*g,h:7.6*g})};
for(let v=0,n=0;v<9000&&n<720;v++){const a=zufall()*2*PI,r=30+sqrt(zufall())*275,x=cos(a)*r,z=sin(a)*r;
 if(rausch(x/38+3,z/38)<.44&&r<200&&zufall()<.75)continue;
 if(steigung(x,z)[1]<.74||hypot(x-SEE.x,z-SEE.z)<GLEIS+5||abstand(x,z)<7||abs(z-3)<9&&abs(x)<130||abs(x)<8&&z>0&&z<70||hypot(x-RAD.x,z-RAD.z)<18||hypot(x-KARU.x,z-KARU.z)<9||hypot(x-SCHLOSS.x,z-SCHLOSS.z)<24)continue;
 if(HAUS.some(h=>hypot(x-h.x,z-h.z)<13||h.tuer&&hypot(x-h.tuer[0],z-h.tuer[2])<8)||BAUM.some(b=>hypot(x-b.x,z-b.z)<b.r+2))continue;
 baum(x,z,.8+zufall()*.95,r<125);n++}

const STERNORTE=[[0,33,-30.5],[-8.5,15.6,-4],[3,2,-2],[-46,3,8],[-92,2.2,62],[-112,2.5,74],[17,14.5,17],[62,14.5,-17],[-20,14.2,-15],[42,3,30],[-26,2.5,1],[70,3,3],[104,14,-34],[183,30,-92],[-13,14,42],[0,3,50],[-60,20,44],[-129,17,8],[8,3.5,-62],[-86,28,-150]].map(([x,h,z])=>[x,boden(x,z)+h,z]);
const ZIELE=[7,18,21,13,9].map(i=>HAUS[i].tuer).map(t=>[t[0],boden(t[0],t[2]),t[2]]);

/* ---------- Kollision ---------- */
const stoss=(p,r)=>{let best=null,H=HAUS,BM=BAUM;const aussen=abs(p[0])>HALB-16||abs(p[2])>HALB-16;if(aussen){const d=nahDinge(p);H=d.flatMap(q=>q.haus);BM=d.flatMap(q=>q.baum)}
 for(const h of H){const dx=p[0]-h.x,dz=p[2]-h.z;if(dx*dx+dz*dz>256)continue;const c=cos(h.rot),s=sin(h.rot),x=dx*c-dz*s,z=dx*s+dz*c,y=p[1]-h.y,u=y>h.wh-1.2?h.u:0,B=h.b+u+r,T=h.t+u+r;
  if(abs(x)>B||abs(z)>T)continue;const q=h.spitz?max(abs(x),abs(z)):abs(x),dach=h.wh+h.rh*(1-q/(h.b+.01))+.8+r;if(y>dach)continue;
  const w=[[B-abs(x),[sign(x)*c,0,-sign(x)*s]],[T-abs(z),[sign(z)*s,0,sign(z)*c]],[dach-y,[0,1,0]]].sort((a,b)=>a[0]-b[0])[0];if(!best||w[0]>best[0])best=w}
 for(const b of BM){const dx=p[0]-b.x,dz=p[2]-b.z,l=hypot(dx,dz),y=p[1]-b.y;if(y>b.h||l>b.r+r)continue;const R=(b.dick?b.r:b.r*(1-max(0,y-1)/b.h)*.85)+r;if(l<R&&(!best||R-l>best[0]))best=[R-l,[dx/(l||1),0,dz/(l||1)]]}
 if(!aussen){const dx=p[0]-RAD.x,dy=p[1]-RAD.y,dz=p[2]-RAD.z,q=hypot(dy,dz);if(abs(dx)<1.1+r&&q>RAD.r-1&&q<RAD.r+1.2+r){const w=1.1+r-abs(dx);if(!best||w>best[0])best=[w,[sign(dx)||1,0,0]]}}
 return best};
const flaeche=(x,z,ab)=>{let y=boden(x,z);for(const h of abs(x)>HALB-16||abs(z)>HALB-16?nahDinge([x,0,z]).flatMap(q=>q.haus):HAUS){const dx=x-h.x,dz=z-h.z;if(dx*dx+dz*dz>225)continue;const c=cos(h.rot),s=sin(h.rot),a=dx*c-dz*s,b=dx*s+dz*c;if(abs(a)<h.b+h.u&&abs(b)<h.t+h.u){const d=h.y+h.wh+h.rh*(1-(h.spitz?max(abs(a),abs(b)):abs(a))/h.b)+.8;if(d<ab)y=max(y,d)}}return y};
