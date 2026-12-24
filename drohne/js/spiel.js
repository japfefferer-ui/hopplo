/* Spielzustand, Flugphysik, Modi, Schneebälle, Bots, Funken */
let uhr=0,jetzt=()=>performance.now();
const S={modus:null,d:0,f:0,p:[START[0],3,START[1]],v:[0,0,0],yaw:0,nick:0,roll:0,dreh:0,t:0,laeuft:false,start:0,n:0,sterne:STERNORTE.map(()=>true),last:false,fpv:false,schnell:false,ruck:0,cam:null,pendel:[0,0],stossT:0,wurfT:0,hitT:0,ziel:null,zeigt:'menue'};
const EIN={lx:0,ly:0,rx:0,ry:0},tasten=new Set();
const DR=()=>DROHNEN[S.d];
let best={};try{best=JSON.parse(localStorage.getItem('drohne-best')||'{}')||{}}catch{}
const merke=(k,v)=>{try{localStorage.setItem(k,typeof v=='string'?v:JSON.stringify(v))}catch{}},hole=k=>{try{return localStorage.getItem(k)}catch{return null}};
const zeitText=t=>`${floor(t/60)}:${String(floor(t%60)).padStart(2,'0')},${floor(t*10%10)}`;
let rufT;const ruf=(t,ms=1100)=>{$('ruf').textContent=t;$('ruf').classList.add('da');clearTimeout(rufT);rufT=setTimeout(()=>$('ruf').classList.remove('da'),ms)};
const MP=()=>S.modus&&S.modus.startsWith('mp-');

/* ---------- Andere Drohnen: Mitspieler und Bots ---------- */
const andere=new Map();
const drohneNeu=(id,x)=>({id,name:'',d:0,f:0,p:[0,-50,0],v:[0,0,0],yaw:0,nick:0,roll:0,z:null,zt:0,n:0,t:0,fertig:false,rid:0,bot:false,da:false,schuesse:new Set(),spur:0,hitT:0,...x});
const ZACKEN=[];for(const[x,h,z]of STRECKE)ZACKEN.push([x,boden(x,z)+h+3,z]);
const botsNeu=art=>{[['Wichtel Willi',2,2],['Rentier Rita',3,1],['Santa Sepp',4,0]].forEach(([name,d,f],i)=>andere.set('bot'+i,drohneNeu('bot'+i,{name,d,f,bot:true,da:true,rid:runde.id,art,p:platz(i+1),tempo:[8.8,10,11.4][i],wurf:3+i,wp:floor(zufall()*ZACKEN.length),versatz:[(i-1)*.9,(i-1)*.5]})))};
const botsWeg=()=>{for(const[k,a]of andere)if(a.bot)andere.delete(k)};
const platz=i=>{const r=floor(i/5),s=i%5,x=[0,-2.2,2.2,-4.2,4.2][s],z=START[1]+r*2.6;return[START[0]+x,boden(START[0]+x,z)+2.5+r*.7,z]};
const frei=(a,b)=>{const l=V.weit(a,b),n=ceil(l/1.6);for(let i=1;i<n;i++){const p=V.mix(a,b,i/n);if(p[1]<boden(p[0],p[2])||stoss(p,.1))return false}return true};
const botSchritt=(a,dt)=>{
 a.hitT-=dt;let ziel=[0,0,0];const los=S.laeuft;
 if(los&&!a.fertig&&a.hitT<=0){let z,v;
  if(runde.art=='rennen'){const g=TORE[a.n],vor=clamp(1+(S.n-a.n)*.07+(S.schnell?.22:0),.8,1.6);z=[g.p[0]+cos(g.yaw)*a.versatz[0],g.p[1]+a.versatz[1],g.p[2]-sin(g.yaw)*a.versatz[0]];v=a.tempo*vor;if(V.weit(a.p,z)<1.8){a.n++;if(a.n==TORE.length){a.fertig=true;a.t=S.t}}}
  else{z=ZACKEN[a.wp];v=9.5+a.tempo*.15;if(V.weit(a.p,z)<4){a.wp=(a.wp+1+floor(zufall()*3))%ZACKEN.length}
   a.wurf-=dt;if(a.wurf<0){a.wurf=1.5+zufall()*2.2;let best=null,bd=34;for(const q of[{id:mich(),p:S.p},...andere.values()])if(q!==a&&q.id!=a.id&&q.p[1]>-20){const d=V.weit(q.p,a.p)*(q.id==mich()?1.15:1);if(d<bd&&frei(a.p,q.p)){bd=d;best=q}}if(best)ball(a.id,a.p,V.norm(V.sub(best.p,a.p)),a.v,best.id,.55)}}
  ziel=V.mal(V.norm(V.sub(z,a.p)),v)}
 const g=1-exp(-dt*2.3),alt=[...a.v];for(let i=0;i<3;i++){a.v[i]+=(ziel[i]-a.v[i])*g;a.p[i]+=a.v[i]*dt}
 const h=stoss(a.p,.35);if(h)a.p=V.add(a.p,h[1],h[0]);a.p[1]=max(a.p[1],boden(a.p[0],a.p[2])+.6);
 const v=hypot(a.v[0],a.v[2]);if(v>.6){let e=atan2(-a.v[0],-a.v[2])-a.yaw;e=atan2(sin(e),cos(e));a.yaw+=e*(1-exp(-dt*5));a.roll=mix(a.roll,clamp(e*.9,-.7,.7),1-exp(-dt*6))}a.nick=mix(a.nick,-clamp(v/22,0,.6),1-exp(-dt*4))};
/* Empfangene Mitspieler weich nachführen */
const gastSchritt=(a,dt)=>{a.hitT-=dt;if(!a.z)return;const alter=min(.6,(jetzt()-a.zt)/1000),z=V.add(a.z.p,a.z.v,alter),k=1-exp(-dt*11);if(V.weit(z,a.p)>18){a.p=z;a.yaw=a.z.yaw}for(let i=0;i<3;i++)a.p[i]+=(z[i]-a.p[i])*k;a.v=a.z.v;let e=a.z.yaw-a.yaw;e=atan2(sin(e),cos(e));a.yaw+=e*k;a.nick+=(a.z.nick-a.nick)*k;a.roll+=(a.z.roll-a.roll)*k};

/* ---------- Flugzeug-Modus (Komet) ----------
   Langsam schwebt er wie die anderen. Ab etwa 20 km/h tragen die Flügel: lenken heißt Schräglage,
   die Schräglage zieht ihn in die Kurve, und die Nase zeigt immer dahin, wo er hinfliegt. */
const flugAnteil=(d,v)=>DROHNEN[d].flug?smooth(5,15,hypot(v[0],v[2])):0;
const nase=(yaw,st)=>[-sin(yaw)*cos(st),sin(st),-cos(yaw)*cos(st)];
const flugzeug=(dt,lx,ly,rx,ry,vm)=>{const D=DR(),fl=flugAnteil(S.d,S.v),lenk=clamp(rx+lx,-1,1);
 S.steig=mix(S.steig,ly*.95*fl,1-exp(-dt*3.6));
 const gas=ry>=0?ry*vm*(1-sin(S.steig)*.28):ry*vm*.3;S.schub+=(gas-S.schub)*(1-exp(-dt*(gas>S.schub?1.15:ry<0?2.6:1.7)));
 const lage=-lenk*1.22*fl-rx*.28*(1-fl);S.roll=mix(S.roll,lage+(S.hitT>.7?sin(S.hitT*22)*.5:0),1-exp(-dt*(abs(lage)>abs(S.roll)?4.6:3.4)));
 const kurve=sin(S.roll)*D.yaw*mix(1,.72,clamp(S.schub/52,0,1))*fl-lx*D.yaw*(1-fl);S.dreh=mix(S.dreh,kurve,1-exp(-dt*9));S.yaw+=S.dreh*dt;
 S.nick=mix(S.nick,S.steig+abs(sin(S.roll))*.10*fl-ry*.22*(1-fl),1-exp(-dt*7));
 const f=nase(S.yaw,S.steig),q=rx*vm*.3*(1-fl),z=[f[0]*S.schub+cos(S.yaw)*q,f[1]*S.schub+ly*7*(1-fl),f[2]*S.schub-sin(S.yaw)*q],g=1-exp(-dt*mix(3,5.5,fl));for(let i=0;i<3;i++)S.v[i]+=(z[i]-S.v[i])*g};

/* ---------- Schneebälle ---------- */
const baelle=[];let ballNr=0;const meineSchuesse=[],treffer=new Map(),botTreffer=new Map();
const plus=(m,k)=>m.set(k,(m.get(k)||0)+1);
const ball=(von,p,r,v,ziel,lenk=1,alter=0)=>{const b={von,p:V.add(p,r,.7),v:V.add(V.mal(r,34),v,.6),l:0,ziel,lenk};baelle.push(b);if(alter)for(let t=0;t<alter;t+=.03)ballSchritt(b,.03);return b};
const ballSchritt=(b,dt)=>{b.l+=dt;const q=b.ziel&&(b.ziel==mich()?S:andere.get(b.ziel));if(q&&b.l<1.5){const d=V.norm(V.sub(q.p,b.p)),v=V.len(b.v);if(V.dot(d,V.norm(b.v))>.35)b.v=V.mal(V.norm(V.add(V.mal(b.v,1/v),d,min(1,dt*7*b.lenk))),v)}else b.v[1]-=9*dt;b.p=V.add(b.p,b.v,dt)};
const platsch=(p,n=16)=>{for(let i=0;i<n;i++)funke(p[0],p[1],p[2],(zufall()-.5)*6,zufall()*4,(zufall()-.5)*6,.5+zufall()*.4,9,[.95,.97,1],.13,1)};
const ballSpiel=dt=>{for(let i=baelle.length-1;i>=0;i--){const b=baelle[i];ballSchritt(b,dt);let weg=b.l>2.6;
  if(!weg&&(b.p[1]<boden(b.p[0],b.p[2])||stoss(b.p,.05))){platsch(b.p,10);weg=true}
  if(!weg&&b.von!=mich()&&S.modus&&V.weit(b.p,S.p)<.95){weg=true;platsch(b.p,24);if(S.hitT<=0){S.hitT=1.4;S.ruck=RUHIG?0:1;S.v=V.add(V.mal(S.v,.35),b.v,.12);plus(treffer,b.von);pling(140,.2,'square',.09);wusch();$('schnee').classList.remove('da');void $('schnee').offsetWidth;$('schnee').classList.add('da');const a=andere.get(b.von);ruf(a?.name?`Erwischt von ${a.name}!`:'Erwischt!',900)}}
  if(!weg)for(const a of andere.values())if(a.id!=b.von&&V.weit(b.p,a.p)<1){weg=true;platsch(b.p,24);if(b.von==mich())melodie([1047,1319]);if(a.bot&&a.hitT<=0){a.hitT=1.2;a.v=V.add(V.mal(a.v,.2),b.v,.15);if(!botTreffer.has(a.id))botTreffer.set(a.id,new Map());plus(botTreffer.get(a.id),b.von)}break}
  if(weg)baelle.splice(i,1)}};
const punkte=id=>{let n=treffer.get(id)||0;for(const m of botTreffer.values())n+=m.get(id)||0;for(const a of andere.values())if(a.getroffen)n+=a.getroffen[id]||0;return n};
const blick=()=>{const n=S.nick*.4;return[-sin(S.yaw)*cos(n),sin(n),-cos(S.yaw)*cos(n)]};
const zielSuche=()=>{if(S.modus!='mp-ball'&&S.modus!='mp-frei')return null;const f=blick();let b=null,w=.9;for(const a of andere.values()){if(!a.da)continue;const d=V.sub(a.p,S.p),l=V.len(d);if(l>46||l<1.5)continue;const c=V.dot(V.mal(d,1/l),f);if(c>w){w=c;b=a}}return b};
const werfen=()=>{if(S.wurfT>0||!S.modus||S.start>0||!S.laeuft)return;S.wurfT=.5;const z=S.ziel,r=z?V.norm(V.add(V.sub(z.p,S.p),z.v,V.weit(z.p,S.p)/40)):V.norm(V.add(blick(),[0,.1,0]));const b=ball(mich(),S.p,r,S.v,z?.id);wusch();meineSchuesse.push({id:++ballNr,p:[...b.p],v:[...b.v],t:jetzt(),ziel:z&&!z.bot?z.id:''});if(meineSchuesse.length>4)meineSchuesse.shift()};

/* ---------- Funken: klein, viele, rein optisch ---------- */
const FU=[];const funke=(x,y,z,vx,vy,vz,l,g,f,gr,art=0,br=.6)=>{if(FU.length>850)return;FU.push({x,y,z,vx,vy,vz,l,L:l,g,f,gr,art,br})};
const funkenSchritt=dt=>{for(let i=FU.length-1;i>=0;i--){const q=FU[i];q.l-=dt;if(q.l<=0){FU[i]=FU[FU.length-1];FU.pop();continue}const k=exp(-dt*q.br);q.vx*=k;q.vy=q.vy*k-q.g*dt;q.vz*=k;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt}};
const rakete=(x,y,z,f)=>{for(let i=0;i<70;i++){const a=zufall()*2*PI,b=Math.acos(2*zufall()-1),v=9+zufall()*3;funke(x,y,z,cos(a)*sin(b)*v,cos(b)*v,sin(a)*sin(b)*v,1.3+zufall()*.8,3,i%4?f:[1,.95,.8],.95,0,1.2)}pling(70+zufall()*30,.5,'sine',.16)};
const feuerwerk=n=>{for(let i=0;i<n;i++)setTimeout(()=>{const a=S.yaw+PI+(zufall()-.5)*1.1,d=38+zufall()*22;rakete(S.p[0]+sin(a)*d,S.p[1]+12+zufall()*13,S.p[2]+cos(a)*d,LACKE[floor(zufall()*5)])},i*420)};
const spuren=dt=>{const spur=(a,d,f,gross,sicht)=>{a.spur=(a.spur||0)-dt;if(a.spur>0)return;a.spur=.035;const v=V.len(a.v||[0,0,0]);if(v<3||!sicht)return;const c=cos(a.yaw),s=sin(a.yaw);for(const i of[2,3]){const q=DROHNEN[d].props[i],x=q[0]*gross,z=q[2]*gross;funke(a.p[0]+x*c+z*s,a.p[1]+.02,a.p[2]-x*s+z*c,0,-.15,0,.45+v*.015,.3,LACKE[f],.15)}if(zufall()<.35)funke(a.p[0],a.p[1]-.1,a.p[2],(zufall()-.5)*1.5,-.4,(zufall()-.5)*1.5,1.1,.8,[1,.85,.5],.11)};
 const schweif=(a,d)=>{if(DROHNEN[d].id!='komet'||V.len(a.v||[0,0,0])<8)return;a.glanz=(a.glanz||0)+dt*46;const h=V.add(a.p,nase(a.yaw,a.nick*.9),-1.15);while(a.glanz>1){a.glanz--;funke(h[0]+(zufall()-.5)*.14,h[1]+(zufall()-.5)*.14,h[2]+(zufall()-.5)*.14,a.v[0]*.1+(zufall()-.5)*1.5,a.v[1]*.1+(zufall()-.5)*1.5,a.v[2]*.1+(zufall()-.5)*1.5,.7+zufall()*.6,.6,zufall()<.6?[1,.76,.3]:[1,.93,.75],.05+zufall()*.07)}
  a.kondens=(a.kondens||0)-dt;if(abs(a.roll)>.45&&a.kondens<0){a.kondens=.022;const g=DROHNEN[d].gross*.64,c=cos(a.roll);for(const s of[-1,1])funke(a.p[0]+cos(a.yaw)*c*g*s,a.p[1]+sin(a.roll)*g*s,a.p[2]-sin(a.yaw)*c*g*s,0,0,0,.6,0,[.8,.9,1],.07)}};if(S.modus&&!S.fpv)schweif(S,S.d);for(const a of andere.values())if(a.da)schweif(a,a.d);
 if(S.modus)spur(S,S.d,S.f,DR().gross,!S.fpv);for(const a of andere.values())if(a.da)spur(a,a.d,a.f,DROHNEN[a.d].gross,true)};

/* ---------- Santas Runde und der Zug ---------- */
const santa=t=>{const a=t*.085+2.2,p=b=>[sin(b)*125-8,62+sin(b*2+.6)*13,cos(b)*98-52],A=p(a),B=p(a+.02),d=V.norm(V.sub(B,A));return{p:A,yaw:atan2(-d[0],-d[2]),nick:Math.asin(d[1]),d,p2:p,a}};
const zug=t=>-(t*.105)%(2*PI);
let hohoT=0;
const umwelt=dt=>{const s=santa(uhr);if(!RUHIG&&zufall()<dt*45){const q=V.add(s.p,s.d,-2.2);funke(q[0]+(zufall()-.5)*1.6,q[1]+zufall()*.6,q[2]+(zufall()-.5)*1.6,0,-.7,0,2.8,.35,[1,.85,.5],.75)}
 hohoT-=dt;if(S.modus&&hohoT<0&&V.weit(s.p,S.p)<13){hohoT=25;ruf('Ho ho ho!',1800);melodie([392,392,392]);for(let i=0;i<60;i++)funke(s.p[0],s.p[1],s.p[2],(zufall()-.5)*12,zufall()*8,(zufall()-.5)*12,2.4,5,LACKE[i%5],.8)}
 if(zufall()<dt*9){const a=zug(uhr)-.03,p=gleis(a);funke(p[0],p[1]+2.7,p[2],(zufall()-.5)*.5,1.9,(zufall()-.5)*.5,2.4,-.25,[.62,.66,.76],1.3,1,.4)}
 for(const f of FEUER)if(zufall()<dt*7)funke(f[0]+(zufall()-.5)*.3,f[1],f[2]+(zufall()-.5)*.3,(zufall()-.5)*.7,1.6+zufall(),(zufall()-.5)*.7,1.1,-.4,[1,.55,.15],.14)};

/* ---------- Ablauf ---------- */
const runde={art:null,id:0,von:'',start:0,dauer:90};
const zielText=()=>{const m=S.modus;$('ziel').textContent=m=='rennen'||m=='mp-rennen'?`Tor ${min(S.n+1,TORE.length)} von ${TORE.length}`:m=='sterne'?`${S.n} von ${STERNORTE.length} Sternen`:m=='pakete'?(S.last?`Bring Geschenk ${S.n+1} zur Lichtsäule`:`Hol Geschenk ${S.n+1} von 5 am Platz`):m=='mp-ball'?`${punkte(mich())} Treffer`:m=='mp-frei'?'Zusammen unterwegs':'Frei fliegen'};
const zeige=was=>{S.zeigt=was;for(const i of['menue','hangar','lobby','hud','ende'])$(i).hidden=i!=was;if(was=='hud')sticksHeim();else loslassen()};
const starte=(m,ort)=>{S.modus=m;S.p=ort||[START[0],boden(...START)+2.5,START[1]];S.v=[0,0,0];S.yaw=S.nick=S.roll=S.dreh=S.schub=S.steig=0;S.t=0;S.n=0;S.last=false;S.sterne=STERNORTE.map(()=>true);S.cam=null;S.hitT=S.wurfT=0;S.zahl=9;S.ruck=0;baelle.length=0;$('schnee').classList.remove('da');
 const zaehlt=m=='rennen'||m=='mp-rennen'||m=='mp-ball';S.laeuft=!zaehlt;S.start=zaehlt?3.4:0;if(!m.startsWith('mp-'))botsWeg();
 $('zeit').textContent=/frei$/.test(m)?'':m=='mp-ball'?'':zeitText(0);$('wurf').hidden=!(m=='frei'||m=='mp-ball'||m=='mp-frei');$('rang').hidden=!MP();$('rang').textContent='';zielText();zeige('hud');{const e=document.querySelectorAll('.stick em'),f=DR().flug;e[0].textContent=f?'Steigen und Lenken':'Höhe und Drehen';e[1].textContent=f?'Gas und Lenken':'Fliegen'}
 const t={frei:'Guten Flug!',sterne:'Los geht’s!',pakete:'Erst zum Platz!','mp-frei':'Guten Flug!'}[m];if(t)ruf(t)};
const zumMenue=()=>{S.modus=null;S.laeuft=false;botsWeg();mpAus();zeige('menue');bestZeigen()};
const rangliste=()=>{const l=[{id:mich(),name:mp.name||'Du',f:S.f,n:S.n,t:S.t,fertig:S.modus=='mp-rennen'&&S.n>=TORE.length,ich:true,p:S.p},...[...andere.values()].filter(a=>a.da&&a.rid==runde.id)];
 if(runde.art=='ball')return l.map(a=>({...a,w:punkte(a.id)})).sort((a,b)=>b.w-a.w).map(a=>({...a,text:`${a.w}`}));
 const rest=a=>a.fertig?0:V.weit(a.p,TORE[min(a.n,TORE.length-1)].p);return l.sort((a,b)=>a.fertig&&b.fertig?a.t-b.t:a.fertig?-1:b.fertig?1:b.n-a.n||rest(a)-rest(b)).map(a=>({...a,text:a.fertig?zeitText(a.t):`Tor ${min(a.n+1,TORE.length)}`}))};
const listeZeichnen=(el,l,kurz)=>{el.replaceChildren(...(kurz?l.slice(0,5):l.slice(0,10)).map((a,i)=>{const z=document.createElement('li'),p=document.createElement('i'),n=document.createElement('span'),w=document.createElement('b');p.style.background=`rgb(${LACKE[a.f].map(v=>v*255|0)})`;n.textContent=`${i+1}. ${a.name}${a.ich&&a.name!='Du'?' (du)':''}`;w.textContent=a.text;if(a.ich)z.className='ich';z.append(p,n,w);return z}))};
const fertig=()=>{const m=S.modus;S.laeuft=false;loslassen();
 if(MP()){if(runde.art=='rennen')mpSenden(true);melodie([523,659,784,1047]);feuerwerk(5);setTimeout(()=>{if(S.modus==m&&!S.laeuft&&S.start<=0){endeMP();zeige('ende')}},1700);return}
 const alt=best[m],neu=!alt||S.t<alt;if(neu){best[m]=S.t;merke('drohne-best',best)}
 $('e-titel').textContent={rennen:'Im Ziel!',sterne:'Alle Sterne gefunden!',pakete:'Alles ausgeliefert!'}[m];$('e-zeit').hidden=false;$('e-zeit').textContent=zeitText(S.t);$('e-text').textContent=neu?(alt?`Neue Bestzeit, ${(alt-S.t).toFixed(1).replace('.',',')} s schneller`:'Deine erste Bestzeit'):`Bestzeit: ${zeitText(alt)}`;$('e-liste').replaceChildren();$('nochmal').disabled=false;$('nochmal').textContent='Nochmal';$('e-menue').textContent='Menü';
 melodie([523,659,784,1047]);feuerwerk(4);setTimeout(()=>{if(S.modus==m&&!S.laeuft)zeige('ende')},1700)};
const endeMP=()=>{const l=rangliste(),i=l.findIndex(a=>a.ich);$('e-titel').textContent=i==0?'Gewonnen!':`Platz ${i+1} von ${l.length}`;$('e-zeit').hidden=runde.art=='ball';$('e-zeit').textContent=zeitText(S.t);$('e-text').textContent=runde.art=='ball'?`${punkte(mich())} Treffer mit ${DR().name}`:l.every(a=>a.fertig)?'Alle sind im Ziel':'Die anderen fliegen noch';listeZeichnen($('e-liste'),l);const w=mpWarten();$('nochmal').disabled=!!w;$('nochmal').textContent=w||'Nochmal';$('e-menue').textContent='Zurück'};

const zielpunkt=()=>{const m=S.modus;if(m=='rennen'||m=='mp-rennen')return TORE[S.n]?.p;if(m=='mp-ball'||m=='mp-frei')return S.ziel?.p||null;if(m=='pakete')return S.n<5?(S.last?V.add(ZIELE[S.n],[0,1.5,0]):[DEPOT[0],boden(...DEPOT)+1.5,DEPOT[1]]):null;
 if(m=='sterne'){let b=null,d=1e9;STERNORTE.forEach((p,i)=>{const e=V.weit(p,S.p);if(S.sterne[i]&&e<d){d=e;b=p}});return b}return null};

const schritt=dt=>{
 const k=(a,b)=>(tasten.has(b)?1:0)-(tasten.has(a)?1:0),e=v=>v*abs(v)*.6+v*.4,D=DR();
 let lx=e(clamp(EIN.lx+k('KeyA','KeyD'),-1,1)),ly=e(clamp(EIN.ly+k('KeyS','KeyW'),-1,1)),rx=e(clamp(EIN.rx+k('ArrowLeft','ArrowRight'),-1,1)),ry=e(clamp(EIN.ry+k('ArrowDown','ArrowUp'),-1,1));
 if(S.start>0){if(MP())S.start=max(0,(runde.start-jetzt())/1000);else S.start-=dt;const z=ceil(S.start-.2);if(z!=S.zahl&&z>=0){S.zahl=z;if(z>0&&z<4){ruf(String(z),700);pling(440,.12)}else if(z==0){ruf(S.modus=='mp-ball'?'Schneeballschlacht!':'Los!',900);pling(880,.35);S.laeuft=true;S.start=0}}lx=ly=rx=ry=0}
 if(!S.laeuft)lx=ly=rx=ry=0;S.wurfT-=dt;S.hitT-=dt;
 const vm=D.vm*(S.schnell?1.7:1)*(S.last?D.last:1)*(S.hitT>.7?.35:1),c=cos(S.yaw),s=sin(S.yaw),ziel=[(-s*ry+c*rx*.8)*vm,ly*(ly<0?7:8)*(.8+D.wendig*.3),(-c*ry-s*rx*.8)*vm];
 if(D.flug)flugzeug(dt,lx,ly,rx,ry,vm);else{
 S.dreh=mix(S.dreh||0,-lx*D.yaw,1-exp(-dt*9));S.yaw+=S.dreh*dt;
 const g=1-exp(-dt*(hypot(rx,ry)>.05?D.k:D.k+.7)),gy=1-exp(-dt*5);S.v[0]+=(ziel[0]-S.v[0])*g;S.v[2]+=(ziel[2]-S.v[2])*g;S.v[1]+=(ziel[1]-S.v[1])*gy;
 const ax=(ziel[0]-S.v[0])/vm,az=(ziel[2]-S.v[2])/vm,vor=(-s*ax-c*az)*.45+(-s*S.v[0]-c*S.v[2])/vm*.3,seit=(c*ax-s*az)*.45+(c*S.v[0]-s*S.v[2])/vm*.3,w=1-exp(-dt*8);
 S.nick=mix(S.nick,-clamp(vor,-.7,.7),w);S.roll=mix(S.roll,-clamp(seit,-.7,.7)+S.dreh*.07+(S.hitT>.7?sin(S.hitT*22)*.35:0),w)}
 const alt=[...S.p];for(let i=0;i<3;i++)S.p[i]+=S.v[i]*dt;
 const r=hypot(S.p[0],S.p[2]);if(r>290){const f=(r-290)*.9;S.v[0]-=S.p[0]/r*f*dt*6;S.v[2]-=S.p[2]/r*f*dt*6;if(r>315&&!S.rand){S.rand=1;ruf('Funk wird schwach, umdrehen!',1600)}}else S.rand=0;
 S.p[1]=min(S.p[1],boden(S.p[0],S.p[2])+110,190);
 const b=boden(S.p[0],S.p[2])+(S.last?1.05:.32);if(S.p[1]<b){S.p[1]=b;if(S.v[1]<-5)rums(-S.v[1]);S.v[1]=max(0,-S.v[1]*.2);S.v[0]*=1-dt*2;S.v[2]*=1-dt*2;if(D.flug){S.steig=max(S.steig,0);S.schub*=1-dt*1.2}if(V.len(S.v)>4&&zufall()<dt*30)funke(S.p[0],b-.2,S.p[2],(zufall()-.5)*3,1.8,(zufall()-.5)*3,.7,6,[.95,.97,1],.25,1)}
 const h=stoss(S.p,.4);if(h){S.p=V.add(S.p,h[1],h[0]);const vn=V.dot(S.v,h[1]);if(vn<0){S.v=V.add(S.v,h[1],-vn*1.45);if(vn<-3)rums(-vn);if(D.flug)S.schub=clamp(V.dot(S.v,nase(S.yaw,0)),-6,S.schub*.55)}}
 S.stossT-=dt;S.ruck*=exp(-dt*6);
 S.pendel[0]=mix(S.pendel[0],S.nick*-1.2,1-exp(-dt*3));S.pendel[1]=mix(S.pendel[1],S.roll*-1.2,1-exp(-dt*3));
 for(const a of andere.values())if(a.bot)botSchritt(a,dt);else gastSchritt(a,dt);
 ballSpiel(dt);if(MP()){S.ziel=zielSuche();if(S.modus=='mp-ball'&&S.ziel&&S.wurfT<=-.12&&V.weit(S.ziel.p,S.p)<38&&V.dot(V.norm(V.sub(S.ziel.p,S.p)),blick())>.955)werfen()}
 if(!S.laeuft||S.modus=='frei'||S.modus=='mp-frei')return;S.t=MP()?max(0,(jetzt()-runde.start)/1000):S.t+dt;
 if(S.modus=='mp-ball'){if(S.t>=runde.dauer){fertig();ruf('Zeit ist um!',1500)}return}
 if(S.modus=='rennen'||S.modus=='mp-rennen'){const G=TORE[S.n],n=[-sin(G.yaw),0,-cos(G.yaw)],a=V.dot(V.sub(alt,G.p),n),d=V.dot(V.sub(S.p,G.p),n);
  if(a*d<=0&&a!=d){const q=V.add(alt,V.sub(S.p,alt),a/(a-d));if(V.weit(q,G.p)<TR){S.n++;pling(660+S.n*28,.2);for(let i=0;i<26;i++){const w=i/26*2*PI;funke(G.p[0]+cos(w)*TR*cos(G.yaw),G.p[1]+sin(w)*TR,G.p[2]-cos(w)*TR*sin(G.yaw),S.v[0]*.4,sin(w)*2,S.v[2]*.4,.9,2,i%2?[1,.8,.35]:[1,.35,.25],.5)}zielText();if(S.n==TORE.length)fertig()}}}
 if(S.modus=='sterne')STERNORTE.forEach((p,i)=>{if(S.sterne[i]&&V.weit(p,S.p)<2.1){S.sterne[i]=false;S.n++;zielText();melodie([988,1319]);for(let j=0;j<34;j++)funke(p[0],p[1],p[2],(zufall()-.5)*8,(zufall()-.3)*8,(zufall()-.5)*8,1.1,3,[1,.8,.3],.4);if(S.n==STERNORTE.length)fertig()}});
 if(S.modus=='pakete'){const z=zielpunkt();if(z&&hypot(z[0]-S.p[0],z[2]-S.p[2])<3&&S.p[1]-z[1]<2.2){if(S.last){S.last=false;S.n++;melodie([784,988]);for(let j=0;j<40;j++)funke(z[0],z[1],z[2],(zufall()-.5)*7,zufall()*7,(zufall()-.5)*7,1.2,5,LACKE[j%5],.35);if(S.n==5){zielText();fertig();return}ruf(['Frohe Weihnachten!','Geliefert!','Die freuen sich!','Fast geschafft!'][S.n-1])}else{S.last=true;pling(520,.2);ruf('Geschenk dran!')}zielText()}}
};
const rums=v=>{if(S.stossT>0)return;S.stossT=.35;S.ruck=RUHIG?0:min(1,v/12);pling(90,.22,'square',.1);platsch(S.p,min(20,v*2))};
