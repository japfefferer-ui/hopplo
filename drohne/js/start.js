/* Knöpfe, Sticks, Hauptschleife */
const bestZeigen=()=>{for(const[m,t]of[['rennen','14 Tore'],['sterne','20 Sterne'],['pakete','5 Hütten beliefern']])$('b-'+m).textContent=best[m]?`Bestzeit ${zeitText(best[m])}`:t;$('m-dname').textContent=DR().name;lobbyZeichnen()};
{const d=JSON.parse(hole('drohne-wahl')||'null')||[0,0];S.d=clamp(d[0]|0,0,DROHNEN.length-1);S.f=clamp(d[1]|0,0,LACKE.length-1)}

/* ---------- Sticks ---------- */
const RADIUS=58,sticks=[['zl','lx','ly'],['zr','rx','ry']].map(([id,x,y])=>{const z=$(id),s=z.firstElementChild,k=s.querySelector('b'),o={z,id:null};
 const setz=(a,b)=>{s.style.left=a+'px';s.style.top=b+'px'};
 o.heim=()=>{const r=z.getBoundingClientRect();setz(id=='zl'?max(82,r.width*.42):r.width-max(82,r.width*.42),r.height-92);k.style.transform='';o.id=null;EIN[x]=EIN[y]=0};
 const zieh=e=>{let a=e.clientX-o.x,b=e.clientY-o.y;const l=hypot(a,b);if(l>RADIUS){a*=RADIUS/l;b*=RADIUS/l}k.style.transform=`translate(${a}px,${b}px)`;const t=v=>{v/=RADIUS;return abs(v)<.08?0:(v-sign(v)*.08)/.92};EIN[x]=t(a);EIN[y]=-t(b)};
 z.addEventListener('pointerdown',e=>{if(o.id!==null)return;e.preventDefault();o.id=e.pointerId;try{z.setPointerCapture(e.pointerId)}catch{}const r=z.getBoundingClientRect(),a=clamp(e.clientX-r.left,66,r.width-66),b=clamp(e.clientY-r.top,66,r.height-66);setz(a,b);o.x=a+r.left;o.y=b+r.top;s.classList.add('benutzt');zieh(e)});
 z.addEventListener('pointermove',e=>{if(e.pointerId===o.id)zieh(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(t,e=>{if(e.pointerId===o.id)o.heim()});return o});
const sticksHeim=()=>sticks.forEach(s=>s.heim()),loslassen=()=>{tasten.clear();sticks.forEach(s=>{s.id=null});EIN.lx=EIN.ly=EIN.rx=EIN.ry=0};
addEventListener('touchmove',e=>{if(!e.target.closest?.('input,#lobby .unten'))e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!S.modus||S.zeigt!='hud')return;if(/^(Arrow|Key[WASD])/.test(e.code)){tasten.add(e.code);e.preventDefault()}if(e.code=='Space'){werfen();e.preventDefault()}if(e.code=='KeyC'&&!e.repeat)$('k-kamera').click();if(e.code=='Escape')$('k-menue').click()});
addEventListener('keyup',e=>tasten.delete(e.code));addEventListener('blur',()=>{loslassen();if(S.zeigt=='hud')sticksHeim()});

/* ---------- Menü, Hangar, Lobby ---------- */
$('modi').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tonAn();starte(b.dataset.m)}});
const hangar=()=>{const D=DR();$('h-name').textContent=D.name;$('h-text').textContent=D.text;[...$('h-werte').querySelectorAll('i')].forEach((e,i)=>e.style.setProperty('--w',[D.tempo,D.wendig,D.kraft][i]*100+'%'));[...$('h-farben').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==S.f));merke('drohne-wahl',[S.d,S.f]);bestZeigen();mpSenden(true)};
LACKE.forEach((f,i)=>{const b=document.createElement('button');b.style.setProperty('--f',`rgb(${f.map(v=>v*255|0)})`);b.setAttribute('aria-label',LACKNAMEN[i]);b.onclick=()=>{S.f=i;hangar();pling(700+i*70,.1)};$('h-farben').append(b)});
let zurueck='menue';const zumHangar=v=>{zurueck=v;tonAn();zeige('hangar');hangar()};
const blaettern=r=>{S.d=(S.d+r+DROHNEN.length)%DROHNEN.length;hangar();pling(620,.1);for(let i=0;i<26&&gl;i++)funke(.8+(zufall()-.5)*.6,boden(.8,9.5)+2.9+(zufall()-.5)*.4,9.5+(zufall()-.5)*.6,(zufall()-.5)*2.4,zufall()*1.6,(zufall()-.5)*2.4,.8,2,LACKE[i%2?S.f:1],.07)};
$('h-vor').onclick=()=>blaettern(-1);$('h-weiter').onclick=()=>blaettern(1);
{let x0=null;$('hangar').addEventListener('pointerdown',e=>{x0=e.target.closest('button')?null:e.clientX});$('hangar').addEventListener('pointerup',e=>{if(x0!==null&&abs(e.clientX-x0)>45)blaettern(e.clientX<x0?1:-1);x0=null})}
$('h-fertig').onclick=()=>{zeige(zurueck);bestZeigen()};$('m-drohne').onclick=()=>zumHangar('menue');$('l-drohne').onclick=()=>zumHangar('lobby');
$('m-musik').onclick=()=>{tonAn();musik=!musik;merke('drohne-musik',musik?'1':'0');musikZeigen()};const musikZeigen=()=>{$('m-musik').textContent=musik?'Musik an':'Musik aus';$('m-musik').setAttribute('aria-pressed',musik)};musik=hole('drohne-musik')!='0';musikZeigen();
$('m-freunde').onclick=()=>{tonAn();mpAn()};$('l-zurueck').onclick=zumMenue;$('l-name').value=mp.name;
$('l-name').addEventListener('input',e=>{mp.name=e.target.value.trim().slice(0,14);merke('drohne-name',mp.name);lobbyZeichnen();mpSenden(true)});$('l-name').addEventListener('keydown',e=>{if(e.key=='Enter')e.target.blur()});
$('lobby').addEventListener('click',e=>{const r=e.target.closest('[data-r]')?.dataset.r;if(!r)return;tonAn();$('l-name').blur();if(r=='frei'){starte('mp-frei',platz(1+floor(Math.random()*9)));mpSenden(true)}else rundeStarten(r)});
const zurLobby=()=>{S.modus=null;S.laeuft=false;S.start=0;botsWeg();zeige('lobby');lobbyZeichnen();mpSenden(true)};
$('k-menue').onclick=$('e-menue').onclick=()=>MP()?zurLobby():zumMenue();$('nochmal').onclick=()=>MP()?rundeStarten(runde.art):starte(S.modus);
$('schnee').addEventListener('animationend',e=>e.target.classList.remove('da'));
$('wurf').addEventListener('pointerdown',e=>{e.preventDefault();werfen()});
const schalter=(id,f)=>$(id).addEventListener('click',()=>{const b=$(id),v=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',v);f(v)});
schalter('k-tempo',v=>{S.schnell=v;ruf(v?'Schnell':'Gemütlich',800)});schalter('k-kamera',v=>{S.fpv=v;S.cam=null;ruf(v?'FPV-Kamera':'Verfolgerkamera',800)});schalter('k-ton',v=>{ton=v});

/* ---------- Schleife ---------- */
let anz=0,letzteRang=0;const anzeige=()=>{if(S.zeigt=='ende'&&MP()){if(jetzt()-letzteRang>500){letzteRang=jetzt();endeMP()}return}if(!S.modus)return;$('kmh').textContent=round(V.len(S.v)*3.6);$('hoehe').textContent=max(0,round(S.p[1]-boden(S.p[0],S.p[2])));
 if(S.modus=='mp-ball'){const r=max(0,runde.dauer-S.t);$('zeit').textContent=`${floor(r/60)}:${String(floor(r%60)).padStart(2,'0')}`;zielText()}else if(!/frei$/.test(S.modus))$('zeit').textContent=zeitText(S.t);
 if(MP()&&S.modus!='mp-frei'&&jetzt()-letzteRang>300){letzteRang=jetzt();listeZeichnen($('rang'),rangliste(),true)}};
let vorher=0,mitt=16,seit=0,uhrMusik=0;
const bild=t=>{requestAnimationFrame(bild);const roh=t-vorher;vorher=t;if(document.hidden||roh<=0)return;const dt=min(.05,roh/1000);uhr+=dt;
 if(S.modus){const n=ceil(dt/.009);for(let i=0;i<n;i++)schritt(dt/n);spuren(dt)}umwelt(dt);funkenSchritt(dt);zeichne(dt);if(++anz%4==0)anzeige();mpSenden();
 if(mot){const v=S.modus&&ton&&S.zeigt=='hud'?.022+V.len(S.v)*.0009:0,z=AC.currentTime,k=1.35-DR().kraft*.45,f=(118+V.len(S.v)*3.4+max(0,S.v[1])*5)*k;mot.g.gain.setTargetAtTime(v,z,.08);for(const[o,q]of mot.o)o.frequency.setTargetAtTime(f*q,z,.07);if(t-uhrMusik>60){uhrMusik=t;spieluhr()}}
 if(roh<120){mitt=mix(mitt,roh,.04);if(mitt>23&&t-seit>2500&&qual>.75){qual=max(.75,qual*.82);seit=t;mitt=16;groesse()}}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){loslassen();AC?.suspend()}else AC?.resume()});
addEventListener('resize',()=>{groesse();if(S.zeigt=='hud')sticksHeim()});

/* ?ohne3d: nur zum Testen der Verbindung in Browsern ohne WebGL */
if(!gl&&!/[?&]ohne3d\b/.test(location.search)){const f=document.createElement('div');f.id='fehler';f.textContent='Dein Browser kann hier kein 3D (WebGL 2) anzeigen. Probier es mit einem aktuellen Safari oder Chrome.';document.body.append(f);$('m-laden').remove()}
else{$('m-laden').remove();$('m-unten').hidden=false;bestZeigen();mpVerbinden();
 const los=d=>{if(d?.modus){starte(d.modus);Object.assign(S,{p:d.p,yaw:d.yaw,n:d.n,t:d.t,last:d.last,sterne:d.sterne,start:0,laeuft:true});zielText()}else if(d?.lobby)mpAn();funkZeigen();funkAusLink();requestAnimationFrame(bild);zeichne(.016);cv.classList.add('da')};
 const heiss=window.claude?.hot;heiss?.snapshot?.(()=>({modus:S.laeuft&&!MP()?S.modus:null,lobby:mp.an,p:S.p,yaw:S.yaw,n:S.n,t:S.t,last:S.last,sterne:S.sterne}));
 heiss?.ready?heiss.ready(los):los(heiss?.data)}
