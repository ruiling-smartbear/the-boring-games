import {PIANO_INSTRUMENTS,pianoInstrument,CHORD_MODES,PIANO_KEYS} from './piano-music.js';
import {PIANO_CATS,pianoCat,drawPianoCat} from './piano-cats.js';
import {QuietToyGame,QUIET_GAMES} from './quiet-toys-core.js';
import {drawQuietToy} from './quiet-toys-view.js';
import {sortedGames,SHELF_SORTS} from './catalog-order.js';
import {DeskToyGame,DESK_GAMES} from './desk-toys-core.js';
import {drawDeskToy} from './desk-toys-view.js';
import {HotpotGame} from './hotpot-core.js';
import {drawHotpot} from './hotpot-view.js';
import {TanghuluGame,TANGHULU_ITEMS,tanghuluTrays} from './tanghulu-core.js';
import {drawTanghulu} from './tanghulu-view.js';
import {DogGame,DOG_BREEDS} from './dog.js';
import {drawDog} from './dog-view.js';
import {DinoGame,DINO_SKILLS,DINO_BOSSES} from './dino-core.js';
import {TilesGame,drawTiles} from './tiles.js';
import {PizzaGame} from './pizza.js';
import {drawPizza} from './pizza-view.js';
import {drawDuck,drawMerge,drawDino as drawMoyuDino,drawMoyuShark,drawBrag} from './moyu-arcade-view.js';
import {GuessGame} from './guess-core.js';
import {drawGuess} from './guess-view.js';
import {MouseGame,MOUSE_LEVELS} from './mouse-core.js';
import {drawMouse} from './mouse-view.js';
import {StreetGame,STREET_SKILLS,STREET_SCENES} from './street-core.js';
import {CritterGame,CRITTER_GAMES} from './critters-core.js';
import {drawCritters} from './critters-view.js';
import {ScratchGame,drawScratch} from './scratch.js';
import {drawExtra,EXTRA_GAMES} from './moyu-extra-view.js';
import {SillyGame,SILLY_GAMES} from './silly-core.js';
import {drawMoyu,MOYU_GAMES,WRAP_COLORS} from './moyu-view.js';
import {PlayhouseGame,PLAYHOUSE_GAMES,BEAR_NAMES} from './playhouse-core.js';
import {drawPlayhouse} from './playhouse-view.js';
import {AnimalGame,ANIMAL_GAMES,POUCH_ITEMS} from './animal-core.js';
import {drawAnimal} from './animal-view.js';
import {TactileGame,TACTILE_GAMES,crocTeeth} from './tactile-core.js';
import {drawTactile} from './tactile-view.js';
import {PIANO_MODES,playPianoCue} from './piano-audio.js';
import {Game,clamp} from './core.js';
import {OfficeGame,OFFICE_GAMES,wrapLayout,keyboardLayout} from './office-core.js';
import {ART,drawArt,preloadArt} from './assets.js';
import {drawShark} from './shark-view.js';
import {drawOffice} from './office-view.js';
import {seaStage,SEA_BOSSES} from './sea.js';
import {GAMES,getGame} from './catalog.js';
import {unlockSound,sound} from './sounds.js';
const $=s=>document.querySelector(s),canvas=$('#canvas'),ctx=canvas.getContext('2d');
let kind='slack',character=0,world=960,game=new OfficeGame(kind,world),last=0,activeSeconds=0,saveClock=0,savedOver=false;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const persist=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
const savedBest=read('little-break-best',{}),best=savedBest&&typeof savedBest==='object'?savedBest:{};
activeSeconds=Number(read('little-break-seconds',0))||0;
const quietPolicy=3;
let soundOn=read('boring-audio-policy',0)===quietPolicy&&read('boring-sound',false)===true;
if(read('boring-audio-policy',0)!==quietPolicy){persist('boring-sound',false);persist('boring-audio-policy',quietPolicy);}
let dogSelection=read('boring-dog-breed','shiba');if(!DOG_BREEDS.some(b=>b.id===dogSelection))dogSelection='shiba';
let pianoMode='free',pianoTone=pianoInstrument(read('boring-piano-instrument','upright')).id,pianoKey=0,pianoPattern='block';let selectedCat=pianoCat(read('boring-piano-cat','ginger')).id;let streetXP=Math.max(0,Number(read('boring-street-xp',0))||0);
let wrapColor=read('boring-wrap-color','blue');if(!WRAP_COLORS.some(c=>c.id===wrapColor))wrapColor='blue';
let wrapMode=read('boring-wrap-mode','classic'),fruitMode=read('boring-fruit-mode','classic');
if(!['classic','chain','row'].includes(wrapMode))wrapMode='classic';if(!['classic','zen','storm'].includes(fruitMode))fruitMode='classic';
$('#game-count').textContent=String(GAMES.length);$('#screen').append($('#street-skills'),$('#dino-tools'),$('#dog-tools'),$('#tanghulu-items'));
function updateSoundButton(){$('#sound').textContent=soundOn?'有耳机':'没耳机';$('#sound').setAttribute('aria-pressed',String(soundOn));}
updateSoundButton();$('#sound').addEventListener('click',()=>{soundOn=!soundOn;persist('boring-sound',soundOn);if(soundOn)unlockSound();updateSoundButton();});
for(const item of GAMES){
  const tab=document.createElement('button');tab.className='game-tab';tab.dataset.game=item.id;tab.setAttribute('aria-pressed','false');tab.setAttribute('aria-label',item.name);
  tab.style.setProperty('--tile',item.color);
  tab.innerHTML=`<span class="game-thumb">${item.art?`<img src="${item.art}" alt="" loading="lazy">`:`<span class="emoji-icon" aria-hidden="true">${item.icon}</span>`}</span><span class="game-name">${item.name}</span><span class="game-tag">${item.tag}</span>`;
  tab.addEventListener('click',()=>{saveProgress();select(item.id);history.replaceState(null,'','#'+item.id);start();});$('#game-shelf').append(tab);
}
let shelfMode=read('boring-shelf-sort','overall');if(!Object.hasOwn(SHELF_SORTS,shelfMode))shelfMode='overall';let shelfExpanded=false;
function arrangeShelf(){const games=sortedGames(GAMES,shelfMode),shelf=$('#game-shelf');for(const [i,item]of games.entries()){const tab=shelf.querySelector(`[data-game="${item.id}"]`);tab.hidden=!shelfExpanded&&i>=12;shelf.append(tab);}for(const b of document.querySelectorAll('[data-shelf-sort]'))b.setAttribute('aria-pressed',String(b.dataset.shelfSort===shelfMode));$('#shelf-more').textContent=shelfExpanded?'收起':'展开全部 '+GAMES.length;$('#shelf-more').setAttribute('aria-expanded',String(shelfExpanded));}
for(const b of document.querySelectorAll('[data-shelf-sort]'))b.addEventListener('click',()=>{shelfMode=b.dataset.shelfSort;persist('boring-shelf-sort',shelfMode);arrangeShelf();});$('#shelf-more').addEventListener('click',()=>{shelfExpanded=!shelfExpanded;arrangeShelf();});arrangeShelf();
function resize(){
  const r=canvas.getBoundingClientRect(),old=world;if(!r.width||!r.height)return;
  world=kind==='merge'?300:Math.max(400,r.width/r.height*360);const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);game.width=world;
  if(old!==world&&(CRITTER_GAMES.includes(kind)||['brawl','scratch','mousetrap','guesswho','walkhuman','tiles2048','pizza','dino','tanghulu','hotpot','corn','sunflower','edamame','thinice','pens','threehairs','peeltape'].includes(kind)))game.resize(old,world);
  if(old!==world&&SILLY_GAMES.includes(kind))game.resize(old,world);
  if(old!==world&&PLAYHOUSE_GAMES.includes(kind))game.resize(old,world);
  if(old!==world&&ANIMAL_GAMES.includes(kind))game.resize(old,world);
  if(old!==world&&TACTILE_GAMES.includes(kind)&&kind!=='brawl'){const ratio=world/old;for(const n of game.nodes)n.x*=ratio;for(const g of game.grains)g.x*=ratio;game.player.x*=ratio;for(const e of game.brawlers)e.x*=ratio;game.pointer=null;game.crocTeeth=crocTeeth(world);for(const m of game.melons)m.x*=ratio;}
  if(old!==world){if(game.status==='running')pause();if(game.kind==='wrap'){game.cells=wrapLayout(world);game.popQueue=[];}if(game.kind==='keys')game.keys=keyboardLayout(world);for(const b of game.balloons??[])b.x=Math.min(b.x,world-45);for(const f of game.fruits??[])f.x=clamp(f.x,35,world-35);if(game.kind==='merge'){const bounds=game.mergeBounds();game.mergeX=world/2;for(const b of game.mergeBalls)b.x=clamp(b.x,bounds.left+b.r,bounds.right-b.r);}}
  if(game.boss)game.boss.x=Math.min(game.boss.x,world-65);
}
new ResizeObserver(resize).observe(canvas);
function refreshTime(){const total=Math.floor(activeSeconds);$('#time').textContent=total>=60?`${Math.floor(total/60)} 分 ${total%60} 秒`:`${total} 秒`;}
function saveProgress(){if(kind==='brawl'){streetXP=Math.max(streetXP,game.experience);persist('boring-street-xp',streetXP);}best[kind]=Math.max(Number(best[kind])||0,Math.floor(game.score));persist('little-break-best',best);persist('little-break-seconds',activeSeconds);}
function showOverlay(title,copy,label){$('#overlay-title').textContent=title;$('#overlay-copy').textContent=copy;$('#start').textContent=label;$('#overlay').hidden=false;$('#pause').hidden=true;}
function select(next){
  candyTrayKey='';
  kind=getGame(next)?next:'slack';const d=getGame(kind);game=QUIET_GAMES.includes(kind)?new QuietToyGame(kind,world):DESK_GAMES.includes(kind)?new DeskToyGame(kind,world):kind==='hotpot'?new HotpotGame(kind,world):kind==='tanghulu'?new TanghuluGame(kind,world):kind==='walkhuman'?new DogGame(kind,world):kind==='tiles2048'?new TilesGame(kind,world):kind==='pizza'?new PizzaGame(kind,world):kind==='dino'?new DinoGame(kind,world):kind==='guesswho'?new GuessGame(kind,world):kind==='mousetrap'?new MouseGame(kind,world):kind==='brawl'?new StreetGame(kind,world):kind==='scratch'?new ScratchGame(kind,world):CRITTER_GAMES.includes(kind)?new CritterGame(kind,world):SILLY_GAMES.includes(kind)?new SillyGame(kind,world):PLAYHOUSE_GAMES.includes(kind)?new PlayhouseGame(kind,world):ANIMAL_GAMES.includes(kind)?new AnimalGame(kind,world):OFFICE_GAMES.includes(kind)?new OfficeGame(kind,world):TACTILE_GAMES.includes(kind)?new TactileGame(kind,world):new Game(kind,world);if(kind==='walkhuman')game.chooseBreed(dogSelection);if(kind==='dino')game.character=character;if(kind==='brawl'){game.experience=streetXP;game.learned=Object.keys(STREET_SKILLS).filter(id=>streetXP>=STREET_SKILLS[id].need);}game.wrapMode=wrapMode;game.wrapColor=wrapColor;game.fruitMode=fruitMode;game.pianoCat=selectedCat;game.pianoInstrument=pianoTone;savedOver=false;
  $('#game-title').textContent=d.name;$('#game-avatar').src=d.art??ART[{slack:'office-worker',brag:'bragging-boss',monkey:'monkey',duck:'squeeze-duck',shark:'shark',bird:'bird',dino:'dino-trex',fruit:'fruit-watermelon',merge:'fruit-watermelon'}[kind]]??'art/moyu-hippo-icon.svg';$('#game-desc').textContent=d.description;$('#game-kicker').textContent=d.tag;$('#controls').textContent=d.controls;$('#hint').textContent=d.hint;
  $('#screen').className='screen '+kind;$('#dino-options').hidden=kind!=='dino';$('#pause-key').textContent=['keys','piano'].includes(kind)?'Esc':'P';$('#lives').hidden=!d.lives;$('#announcement').textContent='';canvas.setAttribute('aria-label',d.name+'，'+d.controls);
  const artKeys={sunflower:['moyu-pocket-room'],edamame:['moyu-pocket-room'],threehairs:['moyu-pocket-room'],peeltape:['moyu-pocket-room'],corn:['moyu-pocket-room'],thinice:['moyu-pocket-room'],pens:['moyu-pocket-room'],hotpot:['moyu-snack-stall'],tanghulu:['moyu-snack-stall'],walkhuman:['moyu-pocket-room'],tiles2048:['moyu-pocket-room'],pizza:['moyu-snack-stall'],dino:['moyu-pocket-room'],guesswho:['moyu-pocket-room'],mousetrap:['moyu-pocket-room'],beaver:['moyu-hippo-pond'],penguin:['moyu-hippo-pond'],fox:['moyu-pocket-room'],octopus:['moyu-hippo-pond'],koi:['moyu-hippo-pond'],brawl:['moyu-pocket-room'],slime:['moyu-bear-bathroom'],mochi:['moyu-snack-stall'],alpaca:['moyu-pocket-room'],hippo:['moyu-hippo-pond'],croc:['moyu-hippo-pond'],piano:['moyu-music-room'],pouch:['moyu-pocket-room'],wrap:['moyu-pocket-room'],pigblanket:['moyu-pocket-room'],giraffehat:['moyu-pocket-room'],pigeon:['moyu-pocket-room'],bearwash:['moyu-bear-bathroom'],sandapao:['moyu-snack-stall'],slack:['office-worker','bragging-boss','office-break'],brag:['moyu-snack-stall'],monkey:['monkey','monkey-jungle'],duck:['moyu-bear-bathroom'],fruit:['fruit-watermelon','fruit-orange','fruit-strawberry','fruit-kitchen'],merge:['moyu-snack-stall'],pins:['bragging-boss','boss-stage'],shark:[]};
  preloadArt(artKeys[kind]??[]);
  for(const tab of document.querySelectorAll('.game-tab')){const on=tab.dataset.game===kind;tab.classList.toggle('selected',on);tab.setAttribute('aria-pressed',String(on));}
  showOverlay(d.name,d.controls,'开玩！');updateModes();scores();resize();
}
function updateModes(){
  $('#quiet-tools').hidden=!QUIET_GAMES.includes(kind);
  $('#desk-tools').hidden=!DESK_GAMES.includes(kind);
  $('#hotpot-tools').hidden=kind!=='hotpot';
  $('#tanghulu-tools').hidden=kind!=='tanghulu';$('#tanghulu-items').hidden=kind!=='tanghulu';
  $('#dog-tools').hidden=kind!=='walkhuman';$('#pizza-tools').hidden=kind!=='pizza';$('#tiles-tools').hidden=kind!=='tiles2048';$('#dino-tools').hidden=kind!=='dino';$('#street-skills').hidden=kind!=='brawl';$('#guess-modes').hidden=kind!=='guesswho';$('#mouse-tools').hidden=kind!=='mousetrap';$('#mouse-levels').hidden=kind!=='mousetrap';$('#koi-food').hidden=kind!=='koi';$('#scratch-tools').hidden=kind!=='scratch';$('#scratch-result').hidden=true;
  if(kind==='scratch'){for(const b of document.querySelectorAll('[data-scratch-size]'))b.setAttribute('aria-pressed',String(Number(b.dataset.scratchSize)===game.brush));for(const b of document.querySelectorAll('[data-scratch-pattern]'))b.setAttribute('aria-pressed',String(b.dataset.scratchPattern===game.pattern));}
  $('#wrap-colors').hidden=kind!=='wrap';
  for(const b of document.querySelectorAll('[data-wrap-color]'))b.setAttribute('aria-pressed',String(b.dataset.wrapColor===wrapColor));
  $('#bear-care').hidden=kind!=='bearwash'||game.bearStage!==2;
  $('#hippo-modes').hidden=kind!=='hippo';
  for(const b of document.querySelectorAll('[data-hippo-food]'))b.setAttribute('aria-pressed',String(b.dataset.hippoFood===game.hippoFood));
  $('#piano-modes').hidden=kind!=='piano';$('#piano-cats').hidden=kind!=='piano';$('#piano-tone').hidden=kind!=='piano';
  for(const b of document.querySelectorAll('[data-piano-cat]'))b.setAttribute('aria-pressed',String(b.dataset.pianoCat===selectedCat));
  const hasTrack=pianoMode==='interstellar'||Boolean(CHORD_MODES[pianoMode]?.sourceUrl);
  if(kind!=='piano'||!hasTrack)$('#official-track').replaceChildren();
  $('#official-track').hidden=kind!=='piano'||!hasTrack;
  if(!$('#official-track').hidden)ensureOfficialTrack();
  $('#wrap-modes').hidden=kind!=='wrap';$('#fruit-modes').hidden=kind!=='fruit';
  for(const b of document.querySelectorAll('[data-wrap-mode]'))b.setAttribute('aria-pressed',String(b.dataset.wrapMode===wrapMode));
  for(const b of document.querySelectorAll('[data-fruit-mode]'))b.setAttribute('aria-pressed',String(b.dataset.fruitMode===fruitMode));
  $('#lives').hidden=!getGame(kind).lives||(kind==='fruit'&&fruitMode!=='classic');
}
for(const button of document.querySelectorAll('[data-wrap-mode]'))button.addEventListener('click',()=>{wrapMode=button.dataset.wrapMode;persist('boring-wrap-mode',wrapMode);game.wrapMode=wrapMode;game.popQueue=[];for(const cell of game.cells)cell.queued=false;updateModes();canvas.focus({preventScroll:true});});
for(const button of document.querySelectorAll('[data-fruit-mode]'))button.addEventListener('click',()=>{saveProgress();fruitMode=button.dataset.fruitMode;persist('boring-fruit-mode',fruitMode);select('fruit');start();});
for(const cat of PIANO_CATS){
 const b=document.createElement('button');b.dataset.pianoCat=cat.id;b.setAttribute('aria-label',cat.name);b.setAttribute('aria-pressed',String(cat.id===selectedCat));
 const thumb=document.createElement('canvas');thumb.width=120;thumb.height=120;thumb.setAttribute('aria-hidden','true');drawPianoCat(thumb.getContext('2d'),{id:cat.id,x:60,y:78,scale:.6});const name=document.createElement('span');name.textContent=cat.name;b.append(thumb,name);
 b.addEventListener('click',()=>{selectedCat=cat.id;persist('boring-piano-cat',selectedCat);game.pianoCat=selectedCat;updateModes();canvas.focus({preventScroll:true});});$('#cat-choices').append(b);
}
for(const item of PIANO_INSTRUMENTS){const b=document.createElement('button');b.textContent=item.name;b.dataset.pianoInstrument=item.id;b.setAttribute('aria-pressed',String(item.id===pianoTone));b.addEventListener('click',()=>{pianoTone=item.id;game.pianoInstrument=pianoTone;persist('boring-piano-instrument',pianoTone);for(const a of document.querySelectorAll('[data-piano-instrument]'))a.setAttribute('aria-pressed',String(a===b));canvas.focus({preventScroll:true});});$('#piano-instruments').append(b);}
for(const item of PIANO_KEYS){const o=document.createElement('option');o.value=item.value;o.textContent=item.name;$('#piano-key').append(o);}
$('#piano-key').addEventListener('change',()=>{pianoKey=Number($('#piano-key').value);canvas.focus({preventScroll:true});});$('#piano-pattern').addEventListener('change',()=>{pianoPattern=$('#piano-pattern').value;canvas.focus({preventScroll:true});});
function ensureOfficialTrack(){
  const container=$('#official-track');if(container.dataset.mode===pianoMode&&container.querySelector('a'))return;
  const track=CHORD_MODES[pianoMode],caption=document.createElement('p');caption.textContent=track?'爱如火 · 那艺娜 · 伴奏练习':'星际穿越 · Hans Zimmer / WaterTower Music';
  const link=document.createElement('a');link.href=track?.sourceUrl??'https://www.youtube.com/watch?v=vPA6T0la6uI';link.target='_blank';link.rel='noopener';link.textContent=track?'听原曲 ↗':'打开官方音源';container.replaceChildren(caption,link);container.dataset.mode=pianoMode;
}
for(const button of document.querySelectorAll('[data-piano-mode]'))button.addEventListener('click',()=>{
  pianoMode=PIANO_MODES.includes(button.dataset.pianoMode)?button.dataset.pianoMode:'free';game.pianoIndex=0;
  for(const b of document.querySelectorAll('[data-piano-mode]'))b.setAttribute('aria-pressed',String(b===button));
  updateModes();
  canvas.focus({preventScroll:true});
});
for(const b of document.querySelectorAll('[data-hippo-food]'))b.addEventListener('click',()=>{game.hippoFood=b.dataset.hippoFood;for(const a of document.querySelectorAll('[data-hippo-food]'))a.setAttribute('aria-pressed',String(a===b));canvas.focus({preventScroll:true});});
$('#new-bear').addEventListener('click',()=>{if(kind==='bearwash'&&game.bearStage===2){game.newBear();game.say('又来一只黑乎乎的，开搓。');canvas.focus({preventScroll:true});}});
for(const b of document.querySelectorAll('[data-wrap-color]'))b.addEventListener('click',()=>{wrapColor=b.dataset.wrapColor;persist('boring-wrap-color',wrapColor);game.wrapColor=wrapColor;updateModes();canvas.focus({preventScroll:true});});
for(const b of document.querySelectorAll('[data-scratch-size]'))b.addEventListener('click',()=>{game.brush=Number(b.dataset.scratchSize);for(const a of document.querySelectorAll('[data-scratch-size]'))a.setAttribute('aria-pressed',String(a===b));canvas.focus({preventScroll:true});});
for(const b of document.querySelectorAll('[data-scratch-pattern]'))b.addEventListener('click',()=>{game.pattern=b.dataset.scratchPattern;game.version++;for(const a of document.querySelectorAll('[data-scratch-pattern]'))a.setAttribute('aria-pressed',String(a===b));canvas.focus({preventScroll:true});});
$('#scratch-new').addEventListener('click',()=>{if(kind==='scratch'){saveProgress();game.start();$('#scratch-result').hidden=true;$('#overlay').hidden=true;$('#pause').hidden=false;canvas.focus({preventScroll:true});}});
$('#scratch-save').addEventListener('click',()=>{if(kind!=='scratch')return;draw();const a=document.createElement('a');a.download='the-boring-games-scratch.png';a.href=canvas.toDataURL('image/png');$('#scratch-preview').src=a.href;$('#scratch-download').href=a.href;$('#scratch-result').hidden=false;a.click();});
for(const b of document.querySelectorAll('[data-mouse-tool]'))b.addEventListener('click',()=>{if(kind==='mousetrap'&&game.phase==='plan'){game.tool=b.dataset.mouseTool;canvas.focus({preventScroll:true});}});
for(const b of document.querySelectorAll('[data-mouse-level]'))b.addEventListener('click',()=>{if(kind==='mousetrap'){saveProgress();game.chooseLevel(Number(b.dataset.mouseLevel));canvas.focus({preventScroll:true});}});
$('#mouse-launch').addEventListener('click',()=>{if(kind==='mousetrap'){game.launch();canvas.focus({preventScroll:true});}});
$('#mouse-replan').addEventListener('click',()=>{if(kind==='mousetrap'){game.newPlan();canvas.focus({preventScroll:true});}});
$('#mouse-next').addEventListener('click',()=>{if(kind==='mousetrap'){game.next();canvas.focus({preventScroll:true});}});
for(const b of document.querySelectorAll('[data-koi-food]'))b.addEventListener('click',()=>{if(kind==='koi'){game.koiFood=b.dataset.koiFood;canvas.focus({preventScroll:true});}});
$('#copy-frame').addEventListener('click',async()=>{const b=$('#copy-frame');try{draw();if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw new Error('clipboard unavailable');const png=new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('no image')),'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);b.textContent='已复制';}catch{b.textContent='请截图';}setTimeout(()=>b.textContent='复制',1600);});
for(const b of document.querySelectorAll('[data-guess-mode]'))b.addEventListener('click',()=>{if(kind==='guesswho'){saveProgress();game.setMode(b.dataset.guessMode);canvas.focus({preventScroll:true});}});
for(const b of document.querySelectorAll('[data-street-skill]'))b.addEventListener('click',()=>{if(kind==='brawl'){game.skill(b.dataset.streetSkill);canvas.focus({preventScroll:true});}});
for(const breed of DOG_BREEDS){const b=document.createElement('button');b.dataset.dogBreed=breed.id;b.setAttribute('aria-pressed','false');b.innerHTML=`<img src="${breed.art}" alt=""><span>${breed.name}</span>`;b.addEventListener('click',()=>{if(kind==='walkhuman'&&game.chooseBreed(breed.id)){dogSelection=breed.id;persist('boring-dog-breed',dogSelection);canvas.focus({preventScroll:true});}});$('#dog-breeds').append(b);}
$('#dog-enter').addEventListener('click',()=>{if(kind==='walkhuman'){game.enterRace();canvas.focus({preventScroll:true});}});
$('#dog-reselect').addEventListener('click',()=>{if(kind==='walkhuman'){saveProgress();game.start();savedOver=false;$('#overlay').hidden=true;$('#pause').hidden=false;canvas.focus({preventScroll:true});}});
for(const b of document.querySelectorAll('[data-pizza-ingredient]'))b.addEventListener('click',()=>{if(kind==='pizza'){game.ingredient=b.dataset.pizzaIngredient;game.events.push('pizza-bowl');canvas.focus({preventScroll:true});}});
$('#pizza-bake').addEventListener('click',()=>{if(kind==='pizza'){game.bake();canvas.focus({preventScroll:true});}});$('#pizza-next').addEventListener('click',()=>{if(kind==='pizza')game.next();});
$('#pizza-blow').addEventListener('pointerdown',e=>{if(kind==='pizza'&&game.phase==='bake'){e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);game.held=true;canvas.focus({preventScroll:true});}});for(const type of ['pointerup','pointercancel','lostpointercapture'])$('#pizza-blow').addEventListener(type,()=>{if(kind==='pizza')game.held=false;});
$('#tiles-undo').addEventListener('click',()=>{if(kind==='tiles2048'){game.undo();savedOver=false;$('#overlay').hidden=true;$('#pause').hidden=false;canvas.focus({preventScroll:true});}});for(const b of document.querySelectorAll('[data-tile-direction]'))b.addEventListener('click',()=>{if(kind==='tiles2048'){game.shift(b.dataset.tileDirection);canvas.focus({preventScroll:true});}});
$('#dino-skill').addEventListener('click',()=>{if(kind==='dino'){game.ability();canvas.focus({preventScroll:true});}});
let candyTrayKey='';
for(const item of TANGHULU_ITEMS){const b=document.createElement('button');b.textContent=item.name;b.dataset.candyItem=item.id;b.addEventListener('click',()=>{if(kind==='tanghulu'){game.add(item.id);canvas.focus({preventScroll:true});}});$('#tanghulu-items').append(b);}
$('#candy-page').addEventListener('click',()=>{if(kind==='tanghulu'){game.changePage();canvas.focus({preventScroll:true});}});
$('#candy-undo').addEventListener('click',()=>{if(kind==='tanghulu'){game.undo();canvas.focus({preventScroll:true});}});
function addCustomCandy(){if(kind==='tanghulu'&&game.add('custom',$('#candy-custom').value)){$('#candy-custom').value='';canvas.focus({preventScroll:true});}}
$('#candy-add').addEventListener('click',addCustomCandy);$('#candy-custom').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();addCustomCandy();}});
$('#candy-next').addEventListener('click',()=>{if(kind==='tanghulu'){game.advance();canvas.focus({preventScroll:true});}});
$('#candy-hold').addEventListener('pointerdown',e=>{if(kind==='tanghulu'&&game.status==='running'){e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);game.press();canvas.focus({preventScroll:true});}});
$('#candy-hold').addEventListener('keydown',e=>{if(['Space','Enter'].includes(e.code)&&kind==='tanghulu'){e.preventDefault();e.stopPropagation();if(!e.repeat)game.press();}});$('#candy-hold').addEventListener('keyup',e=>{if(['Space','Enter'].includes(e.code)&&kind==='tanghulu'){e.preventDefault();e.stopPropagation();game.release();}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('#candy-hold').addEventListener(type,()=>{if(kind==='tanghulu')game.release();});
for(const b of document.querySelectorAll('[data-hotpot-bid]'))b.addEventListener('click',()=>{if(kind==='hotpot'){game.bid(Number(b.dataset.hotpotBid));canvas.focus({preventScroll:true});}});
for(const [id,action]of [['pot-pass','pass'],['pot-scoop','scoop'],['pot-discard','discard'],['pot-next','next']])$('#'+id).addEventListener('click',()=>{if(kind==='hotpot'){game[action]();canvas.focus({preventScroll:true});}});
$('#desk-next').addEventListener('click',()=>{if(DESK_GAMES.includes(kind)){game.next();canvas.focus({preventScroll:true});}});
$('#quiet-next').addEventListener('click',()=>{if(QUIET_GAMES.includes(kind)){game.next();canvas.focus({preventScroll:true});}});
function refreshGameTools(){
 if(QUIET_GAMES.includes(kind)){$('#quiet-next').textContent=kind==='threehairs'?'换个老头':'换张胶带';$('#quiet-next').disabled=game.status!=='running';}

 if(DESK_GAMES.includes(kind)){$('#desk-next').textContent={corn:'换根玉米',sunflower:'换朵向日葵',edamame:'换一盘毛豆',thinice:'换块薄冰',pens:'换一把'}[kind];$('#desk-next').disabled=game.status!=='running';}

 if(kind==='hotpot'){
  for(const b of document.querySelectorAll('[data-hotpot-bid]')){b.hidden=game.phase!=='auction';b.disabled=!game.canBid||game.price+Number(b.dataset.hotpotBid)>game.guests[0].cash;}
  $('#pot-pass').hidden=game.phase!=='auction';$('#pot-pass').disabled=game.status!=='running'||game.passed||game.leader===0;
  $('#pot-scoop').hidden=game.phase!=='cook';$('#pot-discard').hidden=game.phase!=='cook';$('#pot-scoop').disabled=$('#pot-discard').disabled=game.status!=='running';
  $('#pot-next').hidden=game.phase!=='result';$('#pot-next').disabled=game.status!=='running';$('#pot-next').textContent=game.round===8?'结账':'下一盘';
 }

 if(kind==='tanghulu'){
  const build=game.phase==='build',running=game.status==='running',key=world+'/'+game.page;
  $('#tanghulu-items').hidden=!build||!running;
  if(candyTrayKey!==key){candyTrayKey=key;const trays=tanghuluTrays(world,game.page);for(const b of document.querySelectorAll('[data-candy-item]')){const p=trays.find(p=>p.id===b.dataset.candyItem);b.hidden=!p;if(p){b.style.left=p.x/world*100+'%';b.style.top=p.y/360*100+'%';b.style.width=p.w/world*100+'%';b.style.height=p.h/360*100+'%';}}}
  for(const b of document.querySelectorAll('[data-candy-item]'))b.disabled=!running||game.parts.length>=7;
  for(const id of ['candy-page','candy-undo','candy-custom','candy-add'])$('#'+id).hidden=!build;
  $('#candy-undo').disabled=!running||!game.parts.length;$('#candy-page').disabled=!running;$('#candy-add').disabled=!running||game.parts.length>=7;$('#candy-custom').disabled=!running||game.parts.length>=7;
  $('#candy-hold').hidden=!['cook','coat','cool'].includes(game.phase);$('#candy-hold').disabled=!running;$('#candy-hold').textContent={cook:'按住加火',coat:'按住转串',cool:'扇一扇'}[game.phase]||'';
  $('#candy-next').hidden=['cool','wrap'].includes(game.phase);$('#candy-next').textContent={build:'熬糖',cook:'关火裹糖',coat:'提起来',burnt:'重新熬糖',served:'再串一根'}[game.phase]||'';$('#candy-next').disabled=!running||(build&&!game.parts.length)||(game.phase==='cook'&&game.sugar<.36)||(game.phase==='coat'&&game.coating<.7);
 }

 if(kind==='walkhuman'){$('#dog-breeds').hidden=game.racePhase!=='lineup';$('#dog-tools').classList.toggle('dog-selecting',game.racePhase==='lineup');for(const b of document.querySelectorAll('[data-dog-breed]')){b.disabled=game.racePhase!=='lineup';b.setAttribute('aria-pressed',String(b.dataset.dogBreed===game.breed));}$('#dog-enter').hidden=game.racePhase!=='lineup';$('#dog-enter').disabled=game.status!=='running';$('#dog-reselect').hidden=game.racePhase==='lineup';const selected=DOG_BREEDS.find(b=>b.id===game.breed);if($('#game-avatar').getAttribute('src')!==selected.art)$('#game-avatar').src=selected.art;}

 if(kind==='dino'){$('#dino-skill').disabled=game.cooldown>0||game.status!=='running';$('#dino-skill').textContent=DINO_SKILLS[game.character]+' E'+(game.cooldown>0?' · '+game.cooldown.toFixed(1):'');}
 if(kind==='tiles2048')$('#tiles-undo').disabled=!game.history;
 if(kind==='pizza'){for(const b of document.querySelectorAll('[data-pizza-ingredient]')){b.hidden=game.phase!=='topping';b.setAttribute('aria-pressed',String(game.ingredient===b.dataset.pizzaIngredient));}$('#pizza-bake').hidden=!['topping','bake'].includes(game.phase);$('#pizza-bake').disabled=game.phase==='topping'&&game.toppings.length<6;$('#pizza-bake').textContent=game.phase==='bake'?'出炉':'入炉';$('#pizza-blow').hidden=game.phase!=='bake';$('#pizza-next').hidden=game.phase!=='served';}

 if(kind==='brawl'&&game.experience>streetXP){streetXP=game.experience;persist('boring-street-xp',streetXP);}
 if(kind==='brawl')for(const b of document.querySelectorAll('[data-street-skill]')){const id=b.dataset.streetSkill,d=STREET_SKILLS[id],known=game.learned.includes(id),cd=game.skillCooldowns[id];b.disabled=!known||cd>0||game.status!=='running';b.textContent=known?`${d.name} ${d.key}${cd>0?' · '+cd.toFixed(1):''}`:`${d.name} ${Math.min(game.experience,d.need)}/${d.need}`;}
 if(kind==='guesswho'){for(const b of document.querySelectorAll('[data-guess-mode]'))b.setAttribute('aria-pressed',String(b.dataset.guessMode===game.mode));$('#guess-next').hidden=game.phase!=='reveal';}
 if(kind==='mousetrap'){for(const b of document.querySelectorAll('[data-mouse-tool]')){const t=b.dataset.mouseTool;b.disabled=game.phase!=='plan';b.setAttribute('aria-pressed',String(game.tool===t));b.textContent={glue:'粘板',block:'木箱',bait:'诱饵',erase:'橡皮'}[t]+(t==='erase'?'':` ${game.inventory(t)}`);}for(const b of document.querySelectorAll('[data-mouse-level]'))b.setAttribute('aria-pressed',String(Number(b.dataset.mouseLevel)===game.level));$('#mouse-launch').disabled=game.phase!=='plan';$('#mouse-next').hidden=!['caught','escaped'].includes(game.phase);$('#mouse-next').textContent=game.phase==='caught'?'下一只':'再试';$('#mouse-replan').textContent=game.phase==='plan'?'清空':'重摆';}
 if(kind==='koi')for(const b of document.querySelectorAll('[data-koi-food]'))b.setAttribute('aria-pressed',String(b.dataset.koiFood===game.koiFood));
}
$('#guess-next').addEventListener('click',()=>{if(kind==='guesswho'){game.press();canvas.focus({preventScroll:true});}});
$('#random-game').addEventListener('click',()=>{const choices=GAMES.filter(g=>g.id!==kind);const next=choices[Math.floor(Math.random()*choices.length)];saveProgress();select(next.id);history.replaceState(null,'','#'+next.id);start();});
function scores(){
  const d=getGame(kind);if(d.lives){const lives=$('#lives');lives.textContent=d.lives.repeat(Math.max(0,game.hearts));lives.setAttribute('aria-label',`剩余 ${game.hearts} 次机会`);}
  $('#score').textContent=String(Math.floor(game.score)).padStart(5,'0');$('#best').textContent=String(Math.max(Number(best[kind])||0,Math.floor(game.score))).padStart(5,'0');
}
function start(){
  if(soundOn)unlockSound();if(game.status==='paused'){game.status='running';game.held=false;}else{game.start();savedOver=false;}
  $('#overlay').hidden=true;$('#pause').hidden=false;canvas.focus({preventScroll:true});last=performance.now();scores();
  $('#screen').scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function pause(){if(game.status!=='running')return;game.status='paused';game.held=false;game.directions?.clear();game.mergeDirections?.clear();game.charge=0;showOverlay('暂停','','继续');saveProgress();scores();}
$('#start').addEventListener('click',start);$('#pause').addEventListener('click',pause);
$('#choose-game').addEventListener('click',()=>{if(document.body.dataset.standalone){location.href=new URL('./',document.baseURI).href;return;}pause();$('#game-shelf').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
for(const button of document.querySelectorAll('.character'))button.addEventListener('click',()=>{character=Number(button.dataset.char);if(kind==='dino')game.character=character;for(const b of document.querySelectorAll('.character')){const on=b===button;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}canvas.focus({preventScroll:true});});
let pointer=null,keyDown=false;
function point(e){const r=canvas.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*world,0,world),y:clamp((e.clientY-r.top)/r.height*360,0,360)};}
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();if(game.status!=='running')return;pointer=e.pointerId;canvas.setPointerCapture(pointer);canvas.focus({preventScroll:true});if(soundOn)unlockSound();game.press(point(e));});
canvas.addEventListener('pointermove',e=>{if(e.isPrimary&&game.status==='running')game.move?.(point(e));});
function releasePointer(e){if(e.pointerId!==pointer)return;game.release();pointer=null;}
canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',()=>{game.held=false;game.charge=0;pointer=null;});canvas.addEventListener('lostpointercapture',()=>{if(pointer!==null){game.held=false;game.charge=0;pointer=null;}});
window.addEventListener('keydown',e=>{
  const playing=game.status==='running'&&document.activeElement===canvas&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.isComposing;
  if(playing&&soundOn)unlockSound();
  if(playing&&kind==='piano'&&e.code!=='Escape'&&(e.key.length===1||['Enter','Backspace','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))){e.preventDefault();if(!e.repeat)game.playKey(e.code);return;}
  if(playing&&(['brawl','guesswho','walkhuman','tiles2048','dino','merge','tanghulu','hotpot','corn','sunflower','edamame','thinice','pens','threehairs','peeltape'].includes(kind)||ANIMAL_GAMES.includes(kind))&&game.keyDown?.(e.code)){e.preventDefault();return;}
if(e.code==='Escape'&&!e.repeat){if(game.status==='running')pause();else if(game.status==='paused')start();return;}if(kind==='keys'&&game.status==='running'&&/^[a-z]$/i.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.isComposing&&document.activeElement===canvas){e.preventDefault();game.tapKey(null,e.key);return;}if(e.code==='KeyP'&&!e.repeat){if(game.status==='running')pause();else if(game.status==='paused')start();return;}if(!['Space','ArrowUp'].includes(e.code))return;if(document.activeElement?.tagName==='BUTTON')return;e.preventDefault();if(e.repeat||keyDown)return;keyDown=true;if(game.status==='running')game.press();else start();});
window.addEventListener('keyup',e=>{game.keyUp?.(e.code);if(['Space','ArrowUp'].includes(e.code)){keyDown=false;game.release();}});
window.addEventListener('blur',()=>{keyDown=false;pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',saveProgress);
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function line(x,y,x2,y2,c,width=1){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function text(t,x,y,c='#67786d',size=14){if(y>=330)return;ctx.fillStyle=c;ctx.font=`${size}px "PingFang SC",sans-serif`;ctx.textAlign='center';ctx.fillText(t,x,y);}
function cloud(x,y,color){ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+11,y);ctx.lineTo(x+14,y-7);ctx.lineTo(x+23,y-7);ctx.lineTo(x+27,y-14);ctx.lineTo(x+38,y-14);ctx.lineTo(x+45,y-5);ctx.lineTo(x+54,y-5);ctx.lineTo(x+60,y);ctx.closePath();ctx.stroke();}
function dino(x,y){if(drawArt(ctx,['dino-trex','dino-triceratops','dino-longneck'][character],x-34,y-64,76,64))return;const dark=Math.floor(game.t/32)%2===1;const c=dark?'#c1ccc0':['#566a59','#6b7860','#697b77'][character];const run=game.status==='running'&&game.y>=289;const step=run?Math.sin(game.t*22)*5:0;ctx.save();ctx.translate(x,y);if(character===0){rect(-12,-35,24,24,c);rect(5,-56,27,24,c);rect(26,-48,10,10,c);rect(9,-33,11,9,c);rect(-20,-27,12,10,c);rect(-26,-36,7,13,c);rect(9,-22,13,5,c);rect(-10,-12,7,12-step,c);rect(4,-12,7,12+step,c);rect(22,-51,4,4,dark?'#23342e':'#f3f5f2');}else if(character===1){rect(-23,-29,42,21,c);rect(8,-37,19,26,c);rect(23,-29,17,17,c);rect(25,-38,5,11,c);rect(37,-30,5,8,c);rect(-19,-9,7,9-step,c);rect(8,-9,7,9+step,c);rect(29,-27,4,4,'#f3f5f2');rect(-31,-23,10,5,c);}else{rect(-23,-26,37,18,c);rect(6,-55,10,39,c);rect(8,-62,23,14,c);rect(-19,-11,7,11-step,c);rect(3,-11,7,11+step,c);rect(-34,-26,13,5,c);rect(24,-58,3,3,'#f3f5f2');}if(game.jumps>0&&game.jumps%3===0&&game.waves.length){text('嚏',12,-76,c,16);}ctx.restore();}
function drawDino(){const dark=Math.floor(game.t/32)%2===1;rect(0,0,world,360,dark?'#263832':'#f3f5f2');const c=dark?'#4b6255':'#cbd5c9';for(let i=0;i<4;i++)cloud((i*290+170-game.t*12)%(world+220),83+(i%2)*42,c);if(dark){for(let i=0;i<18;i++)rect((i*113+47)%(world+30),35+(i*37)%115,2,2,'#9eae9f');circle(world-70,65,14,'#b4c1aa');circle(world-64,60,13,'#263832');}line(0,291,world,291,dark?'#81917c':'#8b9b87');for(let i=0;i<38;i++){const x=((i*53-game.t*245)%(world+100)+world+100)%(world+100);rect(x,301+(i%4)*7,3+(i%3)*3,1,c);}for(const o of game.obstacles){if(o.dead)continue;if(drawArt(ctx,'cactus',o.x,o.y,o.w,o.h))continue;const color=dark?'#9caf91':'#78886c';rect(o.x+o.w*.4,o.y,o.w*.25,o.h,color);rect(o.x+2,o.y+o.h*.4,6,o.h*.32,color);rect(o.x+5,o.y+o.h*.64,o.w*.4,6,color);rect(o.x+o.w*.73,o.y+o.h*.22,5,o.h*.4,color);rect(o.x+o.w*.5,o.y+o.h*.5,o.w*.35,5,color);}dino(100,game.y);if(game.status==='running')text(`喷嚏 ${game.jumps%3} / 3`,world-85,330,dark?'#a8b9a6':'#899787',12);}
function drawBird(){rect(0,0,world,360,'#f3f5f2');for(let i=0;i<5;i++)cloud(((i*230+170-game.t*13)%(world+250)+world+250)%(world+250),65+(i%3)*35,'#d7dfd2');line(0,333,world,333,'#c1cdb9');for(let i=0;i<world/32;i++)rect(i*32,340,16,2,'#e2e7df');for(const o of game.obstacles){if(o.dead)continue;const top=o.gap-79,bottom=o.gap+79;if(!drawArt(ctx,'pipe-top',o.x-5,0,o.w+10,top)){rect(o.x,0,o.w,top,'#8fa18a');rect(o.x+5,0,6,top,'#a3b19e');rect(o.x-5,top-16,o.w+10,16,'#788d73');}if(!drawArt(ctx,'pipe-bottom',o.x-5,bottom,o.w+10,333-bottom)){rect(o.x,bottom,o.w,333-bottom,'#8fa18a');rect(o.x+5,bottom,6,333-bottom,'#a3b19e');rect(o.x-5,bottom,o.w+10,16,'#788d73');}}
    const y=game.y;ctx.save();ctx.translate(100,y);ctx.rotate(clamp(game.v/1500,-.3,.5));if(!drawArt(ctx,'bird',-20,-17,48,34)){ellipse(0,0,19,15,'#bda15b');ellipse(-5,5+Math.sin(game.t*22)*3,10,6,'#dacc9f');rect(14,0,13,6,'#9a7352');circle(9,-6,6,'#fafafa');circle(11,-6,2.5,'#384237');line(3,-15,15,-12,'#4b513d',2);}ctx.restore();
    if(game.held&&game.cooldown<=0&&game.status==='running'){ctx.strokeStyle='#a89458';ctx.lineWidth=3;ctx.beginPath();ctx.arc(100,y,28,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(game.charge/.85,0,1));ctx.stroke();if(game.charge>=.32)text('松手！',100,y-40,'#8b7948',13);}if(game.status==='running'){const ready=game.cooldown<=0;text(ready?'冲击波就绪':`冷却 ${game.cooldown.toFixed(1)}s`,world-80,330,ready?'#677d5b':'#90988a',12);}}
function draw(){
  ctx.setTransform(canvas.width/world,0,0,canvas.height/360,0,0);ctx.save();
  if(game.shake>0)ctx.translate((Math.random()-.5)*game.shake,(Math.random()-.5)*game.shake);
  if(QUIET_GAMES.includes(kind))drawQuietToy(ctx,game,world);else if(DESK_GAMES.includes(kind))drawDeskToy(ctx,game,world);else if(kind==='hotpot')drawHotpot(ctx,game,world);else if(kind==='tanghulu')drawTanghulu(ctx,game,world);else if(kind==='walkhuman')drawDog(ctx,game,world);else if(kind==='tiles2048')drawTiles(ctx,game,world);else if(kind==='pizza')drawPizza(ctx,game,world);else if(kind==='duck')drawDuck(ctx,game,world);else if(kind==='merge')drawMerge(ctx,game,world);else if(kind==='dino')drawMoyuDino(ctx,game,world);else if(kind==='shark')drawMoyuShark(ctx,game,world);else if(kind==='brag')drawBrag(ctx,game,world);else if(kind==='guesswho')drawGuess(ctx,game,world);else if(kind==='mousetrap')drawMouse(ctx,game,world);else if(kind==='scratch')drawScratch(ctx,game,world);else if(CRITTER_GAMES.includes(kind))drawCritters(ctx,game,world);else if(EXTRA_GAMES.includes(kind))drawExtra(ctx,game,world);else if(MOYU_GAMES.includes(kind))drawMoyu(ctx,game,world);else if(PLAYHOUSE_GAMES.includes(kind))drawPlayhouse(ctx,game,world);else if(ANIMAL_GAMES.includes(kind))drawAnimal(ctx,game,world);else if(TACTILE_GAMES.includes(kind))drawTactile(ctx,game,world);else if(OFFICE_GAMES.includes(kind))drawOffice(ctx,game,world);else if(kind==='bird')drawBird();else if(kind==='dino')drawDino();else drawShark(ctx,game,world);
  for(const w of kind==='shark'?[]:game.waves){ctx.strokeStyle=kind==='shark'?`rgba(222,254,255,${Math.max(0,w.life*2)})`:`rgba(255,245,198,${Math.max(0,w.life*2.5)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,Math.PI*2);ctx.stroke();}
  for(const p of game.particles){ctx.globalAlpha=clamp(p.life*1.8,0,1);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(game.t+p.x*.01);if(kind==='fruit')ellipse(0,0,p.size*.5,p.size*.8,p.color);else rect(-p.size/2,-p.size/2,p.size,p.size,p.color);ctx.restore();}
  ctx.globalAlpha=1;
  if(game.toastTimer>0){ctx.font='700 15px "PingFang SC",sans-serif';ctx.textAlign='center';const width=Math.min(world-40,ctx.measureText(game.toast).width+25);ctx.fillStyle=kind==='shark'?'#104e7bcc':'#fff9e9ed';ctx.beginPath();ctx.roundRect(world/2-width/2,46,width,30,9);ctx.fill();text(game.toast,world/2,66,kind==='shark'?'#e8fbff':'#435369',world<500?12:14);}
  ctx.restore();
}
function level(){
  if(QUIET_GAMES.includes(kind))return '';
  if(DESK_GAMES.includes(kind))return '';
  if(kind==='hotpot')return '';
  if(kind==='tanghulu')return '';
  if(kind==='walkhuman')return game.racePhase==='racing'?`第 ${game.rank} 名 · ${game.checkpoint}/4 · ${Math.ceil(game.remaining)}s`:'';
  if(kind==='tiles2048')return `${game.moves} 步`;
  if(kind==='pizza')return {draw:'1/4 画饼',dough:'2/4 饼皮',topping:'3/4 撒料',bake:'4/4 吹牛加火',present:'出炉',served:'完成'}[game.phase];
  if(kind==='guesswho')return `${game.correct} / ${game.guesses}`;
  if(kind==='pigblanket')return `盖好 ${game.covered} 次`;
  if(kind==='giraffehat')return `${game.hats} 顶`;
  if(kind==='mousetrap')return `${game.phase==='plan'?'摆陷阱':game.phase==='run'?'出洞了':game.phase==='caught'?'抓到了':'逃走了'} · ${game.caught} 只`;
  if(kind==='pigeon')return `${game.fed} 粒`;
  if(kind==='koi')return `${game.fed} 口 · 水位 ${Math.round(Math.min(1,game.waterLevel)*100)}%`;
  if(kind==='scratch')return '';
  if(kind==='beaver')return `第 ${game.round} 轮 · 水位 ${Math.round(game.water*100)}%`;
  if(kind==='penguin')return `叠了 ${game.scoops.length} / 8 球 · 送出 ${game.served} 份`;
  if(kind==='fox')return `偷了 ${game.stolen} 只袜子`;
  if(kind==='octopus')return `${game.lids} 个`;
  if(kind==='bearwash')return `${BEAR_NAMES[game.bearStage]} · ${game.bearStage===2?'洗得白白净净':`洗净 ${Math.min(100,Math.floor(game.bearClean/game.bearRequired*100))}%`}`;
  if(kind==='sandapao')return `已出 ${game.bowls} 碗 · ${game.snackState==='failed'?'甩失手了':game.snackState==='present'?'出碗！':game.snackState==='syrup'?'按住淋红糖':`这碗甩了 ${game.batchCount} / 3 颗`}`;

  if(kind==='capybara')return `${game.height} 只`;
  if(kind==='pouch')return '';
  if(kind==='alpaca')return `${game.popped} 团`;
  if(kind==='seal')return `你 ${game.caught} 盘 · 海豹 ${game.stolen} 盘 · 躲烂鱼 ${game.avoided} 次`;
  if(kind==='hamster')return `${game.stored} 粒 · 起飞 ${game.flights} 次`;

  if(kind==='hippo')return `第 ${game.hippoRound} 顿 · 投中 ${game.hippoFedThisRound} / 8 · 连中 ${game.hippoCombo}`;
  if(kind==='slime')return '';
  if(kind==='noodles')return `第 ${game.round} 碗 · ${game.folds} 根面`;
  if(kind==='magnet')return `吸起 ${game.grainTotal} 粒小烦恼`;
  if(kind==='mochi')return `${game.round} 份 · ${game.hits%10} / 10`;
  if(kind==='rug')return `${Math.floor(game.washed/game.dirt.length*100)}%`;
  if(kind==='piano')return `${game.pianoIndex} 音`;
  if(kind==='brawl')return `${STREET_SCENES[(game.round-1)%4]} · ${game.kos} 击飞 · ${game.combo} 连击`;
  if(kind==='magic')return '';
  if(kind==='croc')return game.crocClosed?'咬到了！再点一下开嘴':`第 ${game.round} 轮 · 哪颗是机关？`;

  if(kind==='slack')return game.bossPhase==='away'?`第 ${game.round} 次摸鱼 · 老板不在`:game.bossPhase==='warning'?'脚步声，快装忙！':'老板正在盯梢';
  if(kind==='brag')return `${game.popped} 个 · 巨牛 ${game.cowPopped} 头`;
  if(kind==='monkey')return `${game.round} 轮 · ${game.popped} 个`;
  if(kind==='wrap')return `${game.sheet} 张`;
  if(kind==='duck')return `${game.duckCount} 声`;
  if(kind==='keys')return `${game.popped} 键`;
  if(kind==='fruit')return `${fruitMode==='classic'?'经典忍者':fruitMode==='zen'?'纯解压':'水果暴雨'} · 切开 ${game.popped} 颗`;
  if(kind==='merge')return '';
  if(kind==='pins')return `第 ${game.round} 张大饼 · 还差 ${game.pinsLeft} 针`;
  if(kind==='bird')return `拆迁中 · 第 ${Math.floor(game.t/25)+1} 段`;
  if(kind==='dino')return game.boss?DINO_BOSSES[game.boss.type]:`${game.stage+1} 段`;
  return game.boss?`Boss · ${SEA_BOSSES[game.boss.kind].name}`:`${seaStage(game.sea).name} · 第 ${game.sea+1} 站`;
}
function frame(now){
  const dt=Math.min((now-last)/1000,.05)||0;last=now;const running=game.status==='running';game.update(dt);
  if(running){activeSeconds+=dt;saveClock+=dt;if(saveClock>=3){saveProgress();saveClock=0;}scores();refreshTime();}
  if(game.status==='over'&&!savedOver){savedOver=true;best[kind]=Math.max(Number(best[kind])||0,Math.floor(game.score));persist('little-break-best',best);persist('little-break-seconds',activeSeconds);showOverlay('结束',`${game.failure||game.result?(game.failure||game.result)+' · ':''}${Math.floor(game.score)} ${getGame(kind).unit??'分'}`,'再玩！');$('#announcement').textContent=`游戏结束，本局 ${Math.floor(game.score)} ${getGame(kind).unit??'分'}。`;}
  const hud=level();$('#level').textContent=hud;$('#level').hidden=!hud;refreshGameTools();
  if(kind==='bearwash'){
    $('#bear-care').hidden=game.bearStage!==2;$('#new-bear').disabled=game.bearStage!==2;
    for(const badge of document.querySelectorAll('[data-bear-stage]')){const active=Number(badge.dataset.bearStage)===game.bearStage;badge.classList.toggle('current',active);if(active)badge.setAttribute('aria-current','step');else badge.removeAttribute('aria-current');}
    if(game.bearAnnounced!==game.bearStage){game.bearAnnounced=game.bearStage;$('#announcement').textContent=`现在是${BEAR_NAMES[game.bearStage]}。${game.bearStage===2?'洗干净了，可以再换一只。':''}`;}
  }
  if(kind==='pouch'){
    canvas.setAttribute('aria-label',game.pouchState==='reveal'?`袋鼠掏出${POUCH_ITEMS[game.options[game.pouchResult]].name}，点击继续`:`袋鼠盲袋：${game.options.map((id,i)=>`${i+1}，${POUCH_ITEMS[id].name}`).join('；')}`);
    const reveal=game.pouchState==='reveal';if(reveal&&!game.pouchAnnounced){$('#announcement').textContent=`袋鼠掏出${POUCH_ITEMS[game.options[game.pouchResult]].name}。${game.toast}`;game.pouchAnnounced=true;}if(!reveal)game.pouchAnnounced=false;
  }

  for(const cue of game.musicCues??[])playPianoCue(cue,pianoMode,soundOn,{instrument:pianoTone,key:pianoKey,pattern:pianoPattern});if(game.musicCues)game.musicCues.length=0;
  for(const event of new Set(game.events))sound(event,soundOn);game.events.length=0;draw();requestAnimationFrame(frame);
}
select(document.body.dataset.standalone||location.hash.slice(1));refreshTime();requestAnimationFrame(frame);
