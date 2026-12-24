/* Motorgeräusch, Effekte und eine kleine Spieluhr mit alten Weihnachtsliedern */
let AC,mot,ton=true,musik=true,halle;
const tonAn=()=>{try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.value=850;g.gain.value=0;f.connect(g).connect(AC.destination);
 mot={g,o:[1,1.013,2.02].map(k=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=110*k;o.connect(f);o.start();return[o,k]})};
 halle=AC.createGain();const d=AC.createDelay(1),r=AC.createGain(),t=AC.createBiquadFilter();d.delayTime.value=.27;r.gain.value=.34;t.type='lowpass';t.frequency.value=2400;halle.connect(AC.destination);halle.connect(d).connect(t).connect(r).connect(d);r.connect(AC.destination)}AC.resume()}catch{}};
const pling=(f=880,d=.16,typ='triangle',l=.13)=>{if(!AC||!ton)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=typ;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(l,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)};
const melodie=a=>a.forEach((f,i)=>setTimeout(()=>pling(f,.3),i*110));
const wusch=()=>{if(!AC||!ton)return;const n=AC.sampleRate*.16|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=1300;g.gain.value=.16;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start()};
/* Noten: Tonname mit Oktave und Länge in Schlägen. Alle Melodien stammen aus dem 18. und 19. Jahrhundert */
const TOENE={C:0,D:2,E:4,F:5,G:7,A:9,B:10,H:11};
const LIEDER=[
 {tempo:176,n:'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4',b:'C C C C F C D G C C C C F C G C',takt:4},
 {tempo:132,n:'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 H4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 H4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 H4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 H4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 6',b:'C C C C G G C C F F C C F F C C G G C C C G C C',takt:3},
 {tempo:120,n:'C4 .5 F4 .75 F4 .25 F4 1.5 G4 .5 A4 .75 A4 .25 A4 1.5 A4 .5 G4 .5 A4 .5 B4 1 E4 1 G4 1 F4 1.5 C5 .5 C5 .5 A4 .5 D5 1.5 C5 .5 C5 .75 B4 .25 B4 1.5 B4 .5 B4 .5 G4 .5 C5 1.5 B4 .5 B4 .75 A4 .25 A4 1.5 C4 .5 F4 .75 F4 .25 F4 1.5 G4 .5 A4 .75 A4 .25 A4 1.5 A4 .5 G4 .5 A4 .5 B4 1 E4 1 G4 1 F4 2',b:'F F C F F C C F F F C F',takt:3,auf:.5}];
let liedNr=0,naechste=0,plan=[];
const hz=(n,o)=>440*2**((TOENE[n]+(o-4)*12-9)/12);
const glocke=(f,t,l,d)=>{for(const[k,s,e]of[[1,1,1],[2,.32,.6],[4.1,.1,.25]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(l*s,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+d*e);o.connect(g).connect(halle);o.start(t);o.stop(t+d*e+.02)}};
const spieluhr=()=>{if(!AC||AC.state!='running')return;const an=ton&&musik;halle.gain.setTargetAtTime(an?1:0,AC.currentTime,.15);if(!an){plan=[];naechste=0;return}
 const t=AC.currentTime;if(!plan.length&&naechste<t+.3){const L=LIEDER[liedNr++%LIEDER.length],s=60/L.tempo,w=L.n.split(' ');let z=max(t+.4,naechste);const anf=z+(L.auf||0)*s;for(let i=0;i<w.length;i+=2){const d=+w[i+1]*s;plan.push([z,hz(w[i][0],+w[i][1]+1),.055,min(2.4,.9+d)]);z+=d}
  L.b.split(' ').forEach((b,i)=>{const q=anf+i*L.takt*s,m=b=='D'?[2,6,9]:[0,4,7];if(q>z-.1)return;const g=hz(b,3);plan.push([q,g,.05,2.2]);for(let k=1;k<L.takt;k++)plan.push([q+k*s,g*2*2**((m[k%3]-m[0])/12),.017,1.1])});plan.sort((a,b)=>a[0]-b[0]);naechste=z+3.2}
 while(plan.length&&plan[0][0]<t+.35){const[z,f,l,d]=plan.shift();if(z>t-.1)glocke(f,max(z,t),l,d)}};
