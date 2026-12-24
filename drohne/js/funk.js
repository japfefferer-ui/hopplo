/* Räume fürs offene Netz (GitHub Pages): die Geräte verbinden sich direkt über PeerJS.
   Wer den Raum aufmacht, reicht die Zustände an alle weiter. Nach außen sieht ein Raum
   genauso aus wie der von Claude: presence(), peers(), onPeers(). */
const FUNK='drohnendorf-',FUNK_MAX=10,CODEZEICHEN='ABCDEFGHJKLMNPQRSTUVWXYZ';
const neuerCode=()=>Array.from({length:4},()=>CODEZEICHEN[floor(Math.random()*CODEZEICHEN.length)]).join('');
const codeSauber=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
const peerLaden=()=>new Promise((ok,nein)=>{if(window.Peer)return ok();const urls=['https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
 const weiter=()=>{const u=urls.shift();if(!u)return nein(new Error('Der Vermittlungsdienst ist nicht erreichbar.'));const s=document.createElement('script');s.src=u;s.onload=()=>window.Peer?ok():weiter();s.onerror=weiter;document.head.append(s)};weiter()});
const KEIN_NETZ='Keine Verbindung. Bist du online?',KEIN_RAUM='Den Raum finde ich nicht. Stimmt der Code, und ist er noch offen?',KEIN_WEG='Der Raum ist da, aber die Direktverbindung klappt nicht. Geht beide ins selbe WLAN oder probiert mobile Daten.';

const funkRaum=async(code,gastgeber)=>{await peerLaden();
 const ich='d'+Math.random().toString(36).slice(2,11),leute=new Map(),hoerer=[],verb=new Map(),geaendert=new Set();let mein={},nr=0,peer=null,host=null,zu=false,gemeldet=false,zuletzt=jetzt(),takt,versuche=0,neuT;
 const eintrag=(id,p,me)=>({peer:id,by:null,isMe:me,sameTab:me,kind:'viewer',guest:false,presence:p});leute.set(ich,eintrag(ich,{},true));
 const melde=()=>{if(gemeldet||zu)return;gemeldet=true;setTimeout(()=>{gemeldet=false;if(!zu)for(const h of hoerer)h[0]({peers:[...leute.values()]})},12)};
 const gut=m=>m&&typeof m=='object'&&typeof m.id=='string'&&/^d[a-z0-9]{3,12}$/.test(m.id)&&m.p&&typeof m.p=='object'&&!Array.isArray(m.p);
 const senden=(c,m)=>{try{if(c?.open)c.send(m)}catch{}};
 const raum={code,gastgeber,peers:()=>[...leute.values()],onPeers:(h,ende)=>{hoerer.push([h,ende]);melde()},
  presence:async q=>{if(zu)throw new Error('zu');const n={...mein};for(const k in q)if(q[k]===null)delete n[k];else n[k]=q[k];mein=n;leute.set(ich,eintrag(ich,mein,true));nr++;if(gastgeber)geaendert.add(ich);else senden(host,{t:'ich',id:ich,s:nr,p:mein});melde()},
  verlassen:()=>schluss('')};
 const schluss=grund=>{if(zu)return;if(gastgeber)for(const c of verb.keys())senden(c,{t:'ende'});zu=true;clearInterval(takt);clearTimeout(neuT);const p=peer;setTimeout(()=>{try{p?.destroy()}catch{}},gastgeber?250:0);for(const h of hoerer)h[1]?.(grund)};

 /* Gastgeber: nimmt Verbindungen an und verteilt 15-mal pro Sekunde, was sich geändert hat */
 const annehmen=c=>{const v={id:null,s:0,t:jetzt(),voll:true};const auf=()=>{if(verb.has(c))return;if(verb.size>=FUNK_MAX-1){senden(c,{t:'voll'});setTimeout(()=>c.close(),400);return}verb.set(c,v)};if(c.open)auf();else c.on('open',auf);
  c.on('data',m=>{if(!gut(m)||m.t!='ich'||!verb.has(c)||m.id==ich)return;if(!v.id){for(const[k,w]of verb)if(w.id==m.id){verb.delete(k);try{k.close()}catch{}}v.id=m.id}if(m.id!=v.id||!(m.s>v.s))return;if(JSON.stringify(m.p).length>4096)return;v.s=m.s;v.t=jetzt();if(!leute.has(v.id))for(const w of verb.values())w.voll=true;leute.set(v.id,eintrag(v.id,m.p,false));geaendert.add(v.id);melde()});
  const weg=()=>{if(!verb.delete(c))return;if(v.id&&![...verb.values()].some(w=>w.id==v.id)){leute.delete(v.id);melde()}};c.on('close',weg);c.on('error',weg)};
 const verteilen=()=>{const t=jetzt();for(const v of verb.values())if(v.id&&t-v.t>9000&&leute.has(v.id)){leute.delete(v.id);melde()}
  const ruhig=!geaendert.size&&t-zuletzt<900;if(ruhig&&![...verb.values()].some(v=>v.voll))return;zuletzt=t;nr++;const da=[...leute.keys()];for(const[c,v]of verb){if(!v.id)continue;senden(c,{t:'alle',s:nr,da,l:da.filter(i=>i!=v.id&&(v.voll||geaendert.has(i))).map(i=>[i,leute.get(i).presence])});v.voll=false}geaendert.clear()};

 /* Gast: hört dem Gastgeber zu und verbindet sich neu, wenn es hakt */
 const nrVon=new Map();
 const verbinden=()=>new Promise((ok,nein)=>{const c=peer.connect(FUNK+code,{reliable:false,serialization:'json'});let fertig=false;const uhr=setTimeout(()=>{if(!fertig){fertig=true;try{c.close()}catch{}nein(new Error(KEIN_WEG))}},14000);
  c.on('open',()=>{host=c;zuletzt=jetzt();nrVon.clear();senden(c,{t:'ich',id:ich,s:++nr,p:mein})});
  c.on('data',m=>{if(!m||typeof m!='object'||host!=c)return;zuletzt=jetzt();if(m.t=='voll'){fertig=true;clearTimeout(uhr);nein(new Error('Der Raum ist voll.'));return}if(m.t=='ende'){schluss('Der Raum wurde geschlossen.');return}
   if(m.t!='alle'||!Array.isArray(m.da)||!Array.isArray(m.l))return;if(!fertig){fertig=true;clearTimeout(uhr);ok()}const da=new Set(m.da.slice(0,FUNK_MAX).map(String));if(!(m.s<(nrVon.get('')||0))){nrVon.set('',m.s);for(const k of leute.keys())if(k!=ich&&!da.has(k))leute.delete(k)}
   for(const e of m.l.slice(0,FUNK_MAX)){if(!Array.isArray(e)||!gut({id:e[0],p:e[1]})||e[0]==ich||m.s<(nrVon.get(e[0])||0))continue;nrVon.set(e[0],m.s);leute.set(e[0],eintrag(e[0],e[1],false))}melde()});
  c.on('close',()=>{if(host==c)host=null});c.on('error',()=>{if(host==c)host=null})});
 const pruefen=()=>{if(host&&jetzt()-zuletzt<6500){versuche=0;return}if(neuT)return;if(versuche++>5){schluss('Die Verbindung ist abgerissen.');return}raum.hakt?.(true);neuT=setTimeout(async()=>{try{if(!peer||peer.destroyed)await oeffnen();else if(peer.disconnected)peer.reconnect();await verbinden();versuche=0;raum.hakt?.(false)}catch{}neuT=null},600)};

 const oeffnen=()=>new Promise((ok,nein)=>{let da=false;const p=peer=gastgeber?new Peer(FUNK+code,{debug:0}):new Peer({debug:0}),uhr=setTimeout(()=>{if(!da){da=true;nein(new Error(KEIN_NETZ))}},12000);
  p.on('open',()=>{if(!da){da=true;clearTimeout(uhr);ok()}});p.on('disconnected',()=>{setTimeout(()=>{try{if(!zu&&peer==p&&!p.destroyed)p.reconnect()}catch{}},800)});
  p.on('error',e=>{if(da)return;da=true;clearTimeout(uhr);nein(Object.assign(new Error(e?.type=='peer-unavailable'?KEIN_RAUM:KEIN_NETZ),{typ:e?.type}))});if(gastgeber)p.on('connection',annehmen)});
 try{await oeffnen();if(!gastgeber)await new Promise((ok,nein)=>{const f=e=>{if(e?.type=='peer-unavailable')nein(new Error(KEIN_RAUM))};peer.on('error',f);verbinden().then(ok,nein)})}catch(e){zu=true;try{peer?.destroy()}catch{}throw e}
 takt=setInterval(gastgeber?verteilen:pruefen,gastgeber?66:900);addEventListener('pagehide',e=>{if(!e.persisted)schluss('')});return raum};

/* ---------- Raum-Karte in der Lobby ---------- */
const funk={an:!window.claude?.use,laeuft:false,text:''};
const raumLink=()=>location.href.split('#')[0]+'#raum-'+mp.room.code;
const funkZeigen=()=>{if(!funk.an)return;$('l-raum').hidden=false;const r=mp.room;$('r-ohne').hidden=!!r;$('r-mit').hidden=!r;if(r)$('r-code').textContent=r.code;for(const b of $('r-ohne').querySelectorAll('button'))b.disabled=funk.laeuft};
let wach=null;const wachBleiben=async()=>{try{wach??=await navigator.wakeLock?.request('screen');wach?.addEventListener('release',()=>{wach=null})}catch{}};
const funkStart=async(code,gastgeber)=>{if(funk.laeuft)return;funk.laeuft=true;funk.text=gastgeber?'Raum wird geöffnet …':`Verbinde mit ${code} …`;funkZeigen();lobbyZeichnen();
 for(let i=0;;i++)try{const r=await funkRaum(code,gastgeber);funk.text='';Object.assign(runde,{art:null,id:0,von:''});mp.maxId=0;botsWeg();r.hakt=h=>{funk.text=h?'Verbindung hakt, versuche es neu …':'';if(h&&S.zeigt=='hud')ruf('Verbindung hakt',900);lobbyZeichnen()};mpRaum(r);history.replaceState(null,'','#raum-'+code);wachBleiben();break}
  catch(e){if(gastgeber&&e.typ=='unavailable-id'&&i<4){code=neuerCode();continue}funk.text=e.message||KEIN_NETZ;break}
 funk.laeuft=false;funkZeigen();lobbyZeichnen()};
if(funk.an){
 $('r-auf').onclick=()=>{tonAn();funkStart(neuerCode(),true)};
 const rein=()=>{const c=codeSauber($('r-eingabe').value);if(c.length<4){funk.text='Der Code hat vier Buchstaben.';lobbyZeichnen();return}tonAn();$('r-eingabe').blur();funkStart(c,false)};
 $('r-rein').onclick=rein;$('r-eingabe').addEventListener('input',e=>{e.target.value=codeSauber(e.target.value)});$('r-eingabe').addEventListener('keydown',e=>{if(e.key=='Enter')rein()});
 $('r-link').onclick=async()=>{const url=raumLink();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Drohnenflug im Bergdorf',text:`Flieg mit! Raum ${mp.room.code}`,url});else{await navigator.clipboard.writeText(url);$('r-link').textContent='Link kopiert';setTimeout(()=>$('r-link').textContent='Link schicken',1800)}}catch(e){if(e?.name!='AbortError')prompt('Diesen Link verschicken:',url)}};
 $('r-weg').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);mp.room?.verlassen()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mp.room)wachBleiben()});
}
const funkAusLink=()=>{const c=/^#raum-([a-z]{4})$/i.exec(location.hash)?.[1];if(funk.an&&c){mpAn();funkStart(c.toUpperCase(),false)}};
