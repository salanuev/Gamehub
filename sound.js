let ac,muted=false;
try{muted=localStorage.getItem("muted")==="1"}catch(e){}
const SOUNDS={move:[[320,.04]],card:[[520,.05]],flag:[[660,.07]],clear:[[523,.08],[659,.08],[784,.12]],win:[[523,.1],[659,.1],[784,.1],[1047,.22]],lose:[[220,.15],[160,.15],[110,.3]]};
function sfx(n){
 if(muted||(navigator.userActivation&&!navigator.userActivation.hasBeenActive))return;
 ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 let t=ac.currentTime;
 for(const [f,d] of SOUNDS[n]){const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);t+=d}
}
addEventListener("DOMContentLoaded",()=>{const b=document.createElement("button"),label=()=>b.textContent=muted?"Sound off":"Sound on";label();
 b.style.cssText="float:right;flex:none;padding:6px 12px;font-size:14px";
 b.onclick=()=>{muted=!muted;label();try{localStorage.setItem("muted",muted?"1":"0")}catch(e){}};document.querySelector("main").prepend(b)});
