import {PIANO_INSTRUMENTS,pianoInstrument,CHORD_MODES,PIANO_KEYS} from '../piano-music.js';
import {PIANO_CATS,pianoCat,drawPianoCat,drawPetPiano} from '../piano-cats.js';
import {playPianoCue} from '../piano-audio.js';
import {unlockSound} from '../sounds.js';
import {PIANO_SCORES} from '../piano-scores.js';
import {PianoRound} from '../piano-round.js';
const $=s=>document.querySelector(s),canvas=$('#piano'),c=canvas.getContext('2d');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
let cat=pianoCat(read('boring-piano-cat','ginger')).id,enabled=read('piano-pet-audio',true)===true,mode='free',instrument=pianoInstrument(read('piano-pet-instrument','upright')).id,key=0,pattern='block',round=new PianoRound(),notes=[],lastNote=7,t=0,last=0;
const native=Boolean(window.__nativePet);if(native){document.documentElement.classList.add('native-root');document.body.classList.add('native');$('#close').hidden=false;}
$('#song').replaceChildren();for(const [id,title]of [['free','自由乱弹'],...Object.values(PIANO_SCORES).map(score=>[score.id,score.title]),...Object.entries(CHORD_MODES).map(([id,p])=>[id,p.title])]){const option=document.createElement('option');option.value=id;option.textContent=title;$('#song').append(option);}
function refresh(){
 $('#cats').textContent=pianoCat(cat).name+' ▾';$('#audio').textContent=enabled?'有耳机':'没耳机';$('#audio').setAttribute('aria-pressed',String(enabled));
 $('#instruments').title=pianoInstrument(instrument).name;for(const b of document.querySelectorAll('[data-instrument]'))b.setAttribute('aria-pressed',String(b.dataset.instrument===instrument));
 for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(b.dataset.cat===cat));
 syncDrag();
}
function syncDrag(){window.webkit?.messageHandlers?.pet?.postMessage({action:'drag-zone',enabled:$('#drawer').hidden&&$('#instrument-drawer').hidden&&$('#result').hidden});}
for(const item of PIANO_CATS){
 const b=document.createElement('button');b.dataset.cat=item.id;b.setAttribute('aria-label',item.name);
 const thumb=document.createElement('canvas');thumb.width=120;thumb.height=120;drawPianoCat(thumb.getContext('2d'),{id:item.id,x:60,y:78,scale:.6});thumb.setAttribute('aria-hidden','true');const name=document.createElement('span');name.textContent=item.name;b.append(thumb,name);
 b.addEventListener('click',()=>{cat=item.id;save('boring-piano-cat',cat);$('#drawer').hidden=true;$('#cats').setAttribute('aria-expanded','false');refresh();canvas.focus();});$('#choices').append(b);
}
function play(index,degree){
 const cue=round.press(performance.now()/1000,Math.max(0,Math.min(13,index)),degree);if(!cue)return;
 if(enabled)unlockSound();lastNote=cue.index;notes.push({index:lastNote,life:.8});if(notes.length>22)notes.shift();playPianoCue(cue,mode,enabled,{instrument,key,pattern});$('#hint').textContent=`${round.step} / ${round.total}`;
 if(round.finished){$('#result-score').textContent=round.result.score+' 分';$('#result').hidden=false;syncDrag();save('piano-pet-best-'+mode,Math.max(round.result.score,Number(read('piano-pet-best-'+mode,0))||0));}
}
let pointer;
function point(e){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/400,r.height/300);return {x:(e.clientX-r.left-(r.width-400*scale)/2)/scale,y:(e.clientY-r.top-(r.height-300*scale)/2)/scale};}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.focus();pointer=e.pointerId;canvas.setPointerCapture(pointer);const p=point(e);play(Math.floor((p.x-43)/22.4));});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const p=point(e),i=Math.max(0,Math.min(13,Math.floor((p.x-43)/22.4)));if(i!==lastNote)play(i);});
const release=()=>pointer=undefined;canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('#instrument-drawer').hidden=true;$('#instruments').setAttribute('aria-expanded','false');$('#drawer').hidden=true;$('#cats').setAttribute('aria-expanded','false');syncDrag();canvas.focus();return;}
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.isComposing||e.target instanceof HTMLSelectElement||e.target instanceof HTMLButtonElement)return;
 if(e.key.length===1||['Enter','Backspace','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();play([...e.code].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%14,/^(Digit|Numpad)[1-7]$/.test(e.code)?Number(e.code.at(-1)):undefined);
 }
});
$('#audio').addEventListener('click',()=>{enabled=!enabled;save('piano-pet-audio',enabled);if(enabled)unlockSound();refresh();canvas.focus();});
$('#cats').addEventListener('click',()=>{$('#instrument-drawer').hidden=true;$('#instruments').setAttribute('aria-expanded','false');$('#drawer').hidden=!$('#drawer').hidden;$('#cats').setAttribute('aria-expanded',String(!$('#drawer').hidden));syncDrag();});
for(const piano of PIANO_INSTRUMENTS){const b=document.createElement('button');b.dataset.instrument=piano.id;b.style.setProperty('--piano-color',piano.color);b.textContent=piano.name;b.addEventListener('click',()=>{instrument=piano.id;save('piano-pet-instrument',instrument);refresh();canvas.focus();});$('#instrument-choices').append(b);}
for(const item of PIANO_KEYS){const option=document.createElement('option');option.value=item.value;option.textContent=item.name;$('#key').append(option);}
$('#instruments').addEventListener('click',()=>{$('#drawer').hidden=true;$('#cats').setAttribute('aria-expanded','false');$('#instrument-drawer').hidden=!$('#instrument-drawer').hidden;$('#instruments').setAttribute('aria-expanded',String(!$('#instrument-drawer').hidden));syncDrag();});
$('#key').addEventListener('change',()=>{key=Number($('#key').value);canvas.focus();});$('#pattern').addEventListener('change',()=>{pattern=$('#pattern').value;canvas.focus();});
function restart(){round=new PianoRound(mode);notes=[];$('#result').hidden=true;syncDrag();$('#hint').textContent='0 / '+round.total;const source=CHORD_MODES[mode]?.sourceUrl;$('#original-track').hidden=!source;if(source)$('#original-track').href=source;else $('#original-track').removeAttribute('href');canvas.focus();}
$('#song').addEventListener('change',()=>{mode=$('#song').value;restart();});$('#again').addEventListener('click',restart);
$('#close').addEventListener('click',()=>window.webkit?.messageHandlers?.pet?.postMessage('quit'));
$('#popup').addEventListener('click',()=>window.open(location.href,'boring-piano-cat','popup,width=420,height=485'));
document.addEventListener('visibilitychange',()=>{last=0;notes=[];});window.addEventListener('blur',()=>pointer=undefined);
refresh();
const requestedMode=new URLSearchParams(location.search).get('song');if([...$('#song').options].some(o=>o.value===requestedMode)){mode=requestedMode;$('#song').value=mode;restart();}
function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;t+=dt;for(const n of notes)n.life-=dt;notes=notes.filter(n=>n.life>0);c.clearRect(0,0,800,600);drawPetPiano(c,{width:800,height:600,id:cat,t,notes,lastNote,instrument});requestAnimationFrame(frame);}
requestAnimationFrame(frame);
