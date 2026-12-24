/* Multiplayer: jeder teilt nur seinen eigenen Zustand (Presence). Es gibt keinen Chef-Rechner.
   Was von anderen kommt, wird immer erst geprüft und begrenzt. */
const mp={room:null,an:false,name:'',ich:'ich',online:0,gesendet:0,maxId:0,geprueft:false};
mp.name=(hole('drohne-name')??(()=>{try{const n=JSON.parse(hole('hopplo.save')||'{}').name;return typeof n=='string'?n:''}catch{return''}})()).slice(0,14); /* wer in Hopplo schon einen Namen hat, behält ihn */
const mich=()=>mp.ich,zahl=(v,a,b,s=0)=>typeof v=='number'&&isFinite(v)?clamp(v,a,b):s,q1=v=>round(v*20)/20,q2=v=>round(v*100)/100;
const mpDa=()=>[...andere.values()].filter(a=>!a.bot&&a.da);
const mpSenden=(sofort=false)=>{if(!mp.room||!mp.an)return;const t=jetzt(),takt=S.modus?68:700;if(!sofort&&t-mp.gesendet<takt)return;mp.gesendet=t;
 const h={};for(const[k,v]of treffer)if(!k.startsWith('bot'))h[k]=v;
 mp.room.presence({an:1,n:mp.name||'Wichtel',d:S.d,f:S.f,s:S.modus?1:0,k:S.modus?[...S.p.map(q1),...S.v.map(q2),q2(S.yaw%(2*PI)),q2(S.nick),q2(S.roll)]:null,
  r:runde.id&&runde.art?[runde.art,runde.id,round(runde.start-t),runde.von]:null,z:MP()&&S.modus!='mp-frei'?[runde.id,S.n,q2(S.t),S.modus=='mp-rennen'&&S.n>=TORE.length?1:0,S.laeuft?1:0]:null,
  b:meineSchuesse.filter(b=>t-b.t<900).map(b=>[b.id,...b.p.map(q1),...b.v.map(q1),round(t-b.t),b.ziel]),h:[runde.id,h]}).catch(()=>{})};
const mpEmpfang=peers=>{const da=new Set();mp.online=0;
 for(const p of peers){if(p.sameTab){mp.ich=p.peer;continue}if(p.kind!='viewer')continue;mp.online++;const q=p.presence||{};if(!mp.an||q.an!==1)continue;da.add(p.peer);
  let a=andere.get(p.peer);if(!a){a=drohneNeu(p.peer,{});andere.set(p.peer,a);if(S.zeigt!='lobby'&&S.modus=='mp-frei')ruf('Jemand ist dazugekommen',900)}
  if(a.roh===q)continue;a.roh=q;a.name=typeof q.n=='string'&&q.n.trim()?q.n.slice(0,14):'Wichtel';a.d=zahl(q.d,0,DROHNEN.length-1)|0;a.f=zahl(q.f,0,LACKE.length-1)|0;
  if(Array.isArray(q.k)&&q.k.length>=9){const k=q.k;a.z={p:[zahl(k[0],-1e6,1e6),zahl(k[1],-20,800),zahl(k[2],-1e6,1e6)],v:[zahl(k[3],-75,75),zahl(k[4],-45,45),zahl(k[5],-75,75)],yaw:zahl(k[6],-7,7),nick:zahl(k[7],-1.5,1.5),roll:zahl(k[8],-1.5,1.5)};a.zt=jetzt();if(!a.da){a.p=[...a.z.p];a.yaw=a.z.yaw}a.da=true}else{a.da=false;a.z=null;a.p=[0,-50,0]}
  if(Array.isArray(q.z)){a.rid=zahl(q.z[0],0,1e9);a.n=zahl(q.z[1],0,TORE.length)|0;a.t=zahl(q.z[2],0,36e3);a.fertig=q.z[3]===1&&a.n>=TORE.length;a.fliegt=q.z[4]===1}else{a.rid=0;a.fertig=false;a.fliegt=false}
  if(Array.isArray(q.h)&&q.h[0]===runde.id&&q.h[1]&&typeof q.h[1]=='object'){a.getroffen??={};for(const k of Object.keys(q.h[1]).slice(0,40))a.getroffen[k]=max(a.getroffen[k]||0,zahl(q.h[1][k],0,400)|0)}
  if(Array.isArray(q.b)&&S.modus)for(const b of q.b.slice(0,4)){if(!Array.isArray(b)||b.length<8)continue;const id=zahl(b[0],0,1e9);if(a.schuesse.has(id))continue;a.schuesse.add(id);const v=[4,5,6].map(i=>zahl(b[i],-70,70)),l=V.len(v)||1,n=ball(p.peer,[zahl(b[1],-1e6,1e6),zahl(b[2],-20,800),zahl(b[3],-1e6,1e6)],[0,0,0],[0,0,0],typeof b[8]=='string'?b[8]:'',1);n.v=v;for(let t=0;t<min(.5,zahl(b[7],0,900)/1000);t+=.03)ballSchritt(n,.03);if(l<5)n.l=9}
  if(Array.isArray(q.r)&&(q.r[0]=='rennen'||q.r[0]=='ball')){const id=zahl(q.r[1],0,1e9),rest=zahl(q.r[2],-36e5,9e3),von=typeof q.r[3]=='string'?q.r[3].slice(0,60):'';mp.maxId=max(mp.maxId,id);
   if(id>runde.id||id==runde.id&&runde.art&&von<runde.von&&S.start>.5){const vorbei=q.r[0]=='rennen'?rest<300:rest<-75e3;if(!vorbei&&(S.zeigt!='hangar')){rundeSetzen(q.r[0],id,von,jetzt()+rest);beginne()}else if(!vorbei||id>runde.id){if(vorbei){runde.id=id;runde.art=null}}}}}
 for(const[k,a]of andere)if(!a.bot&&!da.has(k))andere.delete(k);
 lobbyZeichnen()};
const rundeSetzen=(art,id,von,start)=>{Object.assign(runde,{art,id,von,start});mp.maxId=max(mp.maxId,id);treffer.clear();botTreffer.clear();for(const a of andere.values())a.getroffen={}};
const beginne=()=>{botsWeg();const alle=[mich(),...mpDaAlle()].sort(),i=alle.indexOf(mich());starte('mp-'+runde.art,platz(mpDaAlle().length?i:0));S.start=max(.01,(runde.start-jetzt())/1000);if(!mpDaAlle().length)botsNeu(runde.art);if(runde.art=='rennen')$('zeit').textContent=zeitText(0);mpSenden(true)};
const mpDaAlle=()=>[...andere.values()].filter(a=>!a.bot).map(a=>a.id);
/* Wartet, bis die laufende Runde vorbei ist, damit niemand aus dem Rennen gerissen wird */
const mpWarten=()=>{const a=[...andere.values()].find(a=>!a.bot&&a.fliegt&&!a.fertig&&a.rid==runde.id&&runde.id);return a&&jetzt()-runde.start<95e3?`Warte auf ${a.name}`:''};
const rundeStarten=art=>{if(mpWarten())return;rundeSetzen(art,max(mp.maxId,runde.id)+1,mich(),jetzt()+(mpDaAlle().length?4600:3600));beginne()};
const mpAn=()=>{mp.an=true;zeige('lobby');lobbyZeichnen();mpSenden(true);if(mp.room)mpEmpfang(mp.room.peers())};
const mpAus=()=>{if(!mp.an)return;mp.an=false;runde.art=null;mp.room?.presence({an:null,k:null,b:null,r:null,z:null,h:null,s:null}).catch(()=>{});for(const k of[...andere.keys()])andere.delete(k)};
const lobbyZeichnen=()=>{if(S.zeigt=='menue'){$('m-online').textContent=mp.online?`${mp.online+1} online`:'';return}if(S.zeigt!='lobby')return;
 const l=[{name:mp.name||'Du',f:S.f,text:DR().name,ich:true},...[...andere.values()].filter(a=>!a.bot).map(a=>({name:a.name,f:a.f,text:a.da?'fliegt gerade':DROHNEN[a.d].name}))];
 $('l-liste').className=l.length>3?'zwei':'';$('l-liste').replaceChildren(...l.slice(0,8).map(a=>{const z=document.createElement('li'),p=document.createElement('i'),n=document.createElement('span'),w=document.createElement('b');p.style.background=`rgb(${LACKE[a.f].map(v=>v*255|0)})`;n.textContent=a.name+(a.ich&&a.name!='Du'?' (du)':'');w.textContent=a.text;z.append(p,n,w);return z}));
 $('l-info').textContent=funk.text||(!mp.geprueft?'Verbinde …':!mp.room?(funk.an?'Öffne einen Raum oder gib einen Code ein. Ohne Raum fliegst du gegen drei Bots.':'Live-Verbindung gibt es hier gerade nicht. Du kannst aber gegen drei Bots antreten.'):l.length>1?'Sobald jemand startet, geht es bei allen los.':(mp.room.gastgeber?'Schick den Link an deine Freunde und lass die Seite offen, sonst geht der Raum zu.':'Noch niemand da. Bis Freunde kommen, fliegst du gegen drei Bots.'));
 const w=mpWarten();for(const b of $('lobby').querySelectorAll('[data-r]'))b.disabled=!!w&&b.dataset.r!='frei'};
const mpRaum=r=>{mp.room=r;const ende=grund=>{if(mp.room!=r)return;mp.room=null;mp.online=0;mp.ich='ich';for(const[k,a]of andere)if(!a.bot)andere.delete(k);if(funk.an){funk.text=typeof grund=='string'?grund:'';if(funk.text&&S.zeigt=='hud')ruf(funk.text,1800);funkZeigen()}lobbyZeichnen()};r.onPeers(c=>{if(mp.room==r)mpEmpfang(c.peers)},ende);if(mp.an)mpSenden(true)};
const mpVerbinden=async()=>{let r=null;if(!funk.an)try{r=await window.claude.use('room')}catch{}mp.geprueft=true;if(r)mpRaum(r);lobbyZeichnen()};
