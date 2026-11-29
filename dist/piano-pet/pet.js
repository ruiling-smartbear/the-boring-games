import {PIANO_CATS,pianoCat,drawPianoCat,drawPetPiano} from '../piano-cats.js';
import {playPianoCue} from '../piano-audio.js';
import {unlockSound} from '../sounds.js';
const $=s=>document.querySelector(s),canvas=$('#piano'),c=canvas.getContext('2d');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
let cat=pianoCat(read('boring-piano-cat','ginger')).id,enabled=read('piano-pet-audio',true)===true,mode='free',step=0,notes=[],lastNote=7,t=0,last=0;
const native=Boolean(window.__nativePet);if(native){document.documentElement.classList.add('native-root');document.body.classList.add('native');$('#close').hidden=false;}
function refresh(){
 $('#cats').textContent=pianoCat(cat).name+' ▾';$('#audio').textContent=enabled?'有耳机':'没耳机';$('#audio').setAttribute('aria-pressed',String(enabled));
 for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(b.dataset.cat===cat));
}
for(const item of PIANO_CATS){
 const b=document.createElement('button');b.dataset.cat=item.id;b.setAttribute('aria-label',item.name);
 const thumb=document.createElement('canvas');thumb.width=120;thumb.height=110;drawPianoCat(thumb.getContext('2d'),{id:item.id,x:60,y:79,scale:.67});thumb.setAttribute('aria-hidden','true');const name=document.createElement('span');name.textContent=item.name;b.append(thumb,name);
 b.addEventListener('click',()=>{cat=item.id;save('boring-piano-cat',cat);$('#drawer').hidden=true;$('#cats').setAttribute('aria-expanded','false');refresh();canvas.focus();});$('#choices').append(b);
}
function play(index){
 if(enabled)unlockSound();lastNote=Math.max(0,Math.min(13,index));const cue={index:lastNote,step:step++};notes.push({index:lastNote,life:.8});if(notes.length>22)notes.shift();playPianoCue(cue,mode,enabled);$('#hint').textContent='♪';
}
let pointer;
function point(e){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/400,r.height/300);return {x:(e.clientX-r.left-(r.width-400*scale)/2)/scale,y:(e.clientY-r.top-(r.height-300*scale)/2)/scale};}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.focus();pointer=e.pointerId;canvas.setPointerCapture(pointer);const p=point(e);play(Math.floor((p.x-43)/22.4));});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const p=point(e),i=Math.max(0,Math.min(13,Math.floor((p.x-43)/22.4)));if(i!==lastNote)play(i);});
const release=()=>pointer=undefined;canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('#drawer').hidden=true;$('#cats').setAttribute('aria-expanded','false');canvas.focus();return;}
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.isComposing||e.target instanceof HTMLSelectElement||e.target instanceof HTMLButtonElement)return;
 if(e.key.length===1||['Enter','Backspace','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();play([...e.code].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%14);
 }
});
$('#audio').addEventListener('click',()=>{enabled=!enabled;save('piano-pet-audio',enabled);if(enabled)unlockSound();refresh();canvas.focus();});
$('#cats').addEventListener('click',()=>{$('#drawer').hidden=!$('#drawer').hidden;$('#cats').setAttribute('aria-expanded',String(!$('#drawer').hidden));});
$('#song').addEventListener('change',()=>{mode=$('#song').value;step=0;canvas.focus();});
$('#close').addEventListener('click',()=>window.webkit?.messageHandlers?.pet?.postMessage('quit'));
$('#popup').addEventListener('click',()=>window.open(location.href,'boring-piano-cat','popup,width=420,height=485'));
document.addEventListener('visibilitychange',()=>{last=0;notes=[];});window.addEventListener('blur',()=>pointer=undefined);
refresh();
function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;t+=dt;for(const n of notes)n.life-=dt;notes=notes.filter(n=>n.life>0);c.clearRect(0,0,800,600);drawPetPiano(c,{width:800,height:600,id:cat,t,notes,lastNote});requestAnimationFrame(frame);}
requestAnimationFrame(frame);
