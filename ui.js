const $=s=>document.querySelector(s);
const load=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let muted=load("muted","0")==="1",paused=false,ac,theme=load("theme","");
if(theme)document.documentElement.style.colorScheme=theme;
function audio(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume();return ac}
function tone(f,d,at=0,type="triangle",vol=.15,to=f){const a=audio(),t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
function noise(d,freq,vol,at=0,to=freq){const a=audio(),t=a.currentTime+at,n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),f=a.createBiquadFilter(),g=a.createGain();b.getChannelData(0).forEach((_,i,x)=>x[i]=Math.random()*2-1);n.buffer=b;f.type="bandpass";f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f).connect(g).connect(a.destination);n.start(t)}
const SFX={card:()=>noise(.14,3500,.5,0,1200),move:()=>tone(240,.05),turn:()=>tone(420,.08,0,"triangle",.15,640),drop:()=>{tone(120,.15,0,"sine",.5,40);noise(.08,500,.3)},swerve:()=>noise(.18,900,.35,0,2200),crash:()=>{noise(.7,900,.9,0,80);tone(110,.5,0,"sawtooth",.3,30)},boom:()=>{noise(1,400,1,0,50);tone(80,.8,0,"sine",.5,25)},flag:()=>tone(700,.09,0,"square",.07),dig:()=>noise(.09,1400,.35),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,i*.1)),lose:()=>[300,220,150].forEach((f,i)=>tone(f,.25,i*.16))};
function sfx(n){if(!muted&&!(navigator.userActivation&&!navigator.userActivation.hasBeenActive))SFX[n]()}
function overlay(title,html,label,cb){const o=document.createElement("div");o.className="ov";o.innerHTML=`<div><h1>${title}</h1>${html}<button>${label}</button><a href="index.html">All games</a></div>`;document.body.append(o);o.querySelector("button").onclick=()=>{o.remove();cb&&cb()};return o}
const keys=list=>`<dl>${list.map(([k,v])=>`<dt><kbd>${k}</kbd></dt><dd>${v}</dd>`).join("")}</dl>`;
let pauseBox;
function pause(){if($(".ov")&&!paused)return;paused=!paused;if(paused)pauseBox=overlay("Paused","<p>Press P or Esc to resume.</p>","Resume",()=>paused=false);else pauseBox.remove();document.dispatchEvent(new Event("pausechange"))}
function shake(){$("main").animate([-10,9,-7,5,0].map(x=>({transform:`translateX(${x}px)`})),350)}
function bar(canPause,restart){const n=document.createElement("nav"),add=(t,f)=>{const b=document.createElement("button");b.textContent=t();b.onclick=()=>{f();b.textContent=t();b.blur()};n.append(b)};
 n.innerHTML=canPause?'<a href="index.html">‹ Games</a>':"<a></a>";
 if(canPause){add(()=>"Pause (P)",pause);const again=()=>{document.querySelectorAll(".ov").forEach(o=>o.remove());paused=false;restart()};add(()=>"Restart (R)",again);addEventListener("keydown",e=>{if(e.key.toLowerCase()==="r"&&!e.repeat&&!e.ctrlKey&&!e.metaKey)again()});}
 add(()=>muted?"Sound off":"Sound on",()=>{muted=!muted;save("muted",muted?"1":"0")});
 const dark=()=>theme?theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
 add(()=>dark()?"Light mode":"Dark mode",()=>{theme=dark()?"light":"dark";save("theme",theme);document.documentElement.style.colorScheme=theme});
 n.firstChild.insertAdjacentHTML("afterend",'<span id="bal"></span>');$("main").prepend(n);showCoins();
 if(canPause){addEventListener("keydown",e=>{if(e.key==="p"||e.key==="Escape")pause()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&!paused)pause()})}}
let coins=+load("coins",1000);
function showCoins(){const e=$("#bal");if(e)e.textContent=`● ${coins.toLocaleString()}`}
function earn(n){coins+=Math.floor(n);save("coins",coins);showCoins()}
function betBox(){$(".status").insertAdjacentHTML("beforebegin",'<div class="bet">Bet <input id="amt" type="number" inputmode="numeric" min="1" value="50"><button onclick="amt.value=Math.max(1,amt.value>>1)">½</button><button onclick="amt.value=amt.value*2">2×</button></div>')}
function takeBet(){if(coins<10){earn(500);alertLine("Free refill: 500 coins. ")}const b=Math.floor(+amt.value);if(!(b>0&&b<=coins)){alertLine("Not enough coins for that bet.");return 0}earn(-b);return b}
function alertLine(t){$(".status").textContent=t}
