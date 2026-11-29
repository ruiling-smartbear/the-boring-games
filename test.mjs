import assert from 'node:assert/strict';
import {Game} from './dist/core.js';
import {SEA_BOSSES,seaStage} from './dist/sea.js';
import {OfficeGame} from './dist/office-core.js';
import {GAMES} from './dist/catalog.js';
import {ART} from './dist/assets.js';
import {existsSync} from 'node:fs';
const step=(g,seconds)=>{for(let i=0;i<seconds*60;i++)g.update(1/60);};
const bird=new Game('bird',600,()=>.5);bird.start();bird.obstacles.push({type:'pipe',x:190,w:46,gap:180});bird.press();step(bird,.5);bird.release();assert.equal(bird.status,'running');assert.equal(bird.obstacles[0].dead,true);assert.ok(bird.score>=2);assert.ok(bird.cooldown>0);assert.equal(bird.waves.length,1);
const cooldown=bird.cooldown;bird.press();step(bird,.1);bird.release();assert.ok(bird.cooldown<cooldown);assert.equal(bird.waves.length,1);
bird.status='paused';const paused={t:bird.t,score:bird.score,y:bird.y};step(bird,5);assert.deepEqual({t:bird.t,score:bird.score,y:bird.y},paused);
const dino=new Game('dino',600,()=>.5);dino.start();dino.spawn=100;for(let i=0;i<2;i++){dino.press();step(dino,.75);dino.release();}dino.obstacles.push({type:'cactus',x:310,y:250,w:24,h:40});dino.press();assert.equal(dino.jumps,3);assert.equal(dino.obstacles[0].dead,true);assert.equal(dino.waves.length,1);
const crash=new Game('dino',600);crash.start();crash.obstacles.push({type:'cactus',x:100,y:250,w:24,h:40});step(crash,.1);assert.equal(crash.status,'over');const end=crash.score;step(crash,2);assert.equal(crash.score,end);crash.start();assert.equal(crash.score,0);assert.equal(crash.status,'running');
const shark=new Game('shark',600,()=>.5);shark.start();shark.spawn=100;shark.obstacles.push({type:'fish',x:100,y:180,w:23,h:17});step(shark,.05);assert.equal(shark.foods,1);assert.ok(shark.score>=20);
// Exercise 90 seconds of an endless run, including a boss and its defeat.
shark.inv=200;for(let i=0;i<90*60;i++){shark.held=shark.y>175;shark.update(1/60);if(shark.boss){shark.boss.y=shark.y;shark.bubbles.push({x:shark.boss.x,y:shark.boss.y});}}
assert.equal(shark.status,'running');assert.ok(shark.t>89);assert.ok(shark.nextBoss>26);assert.ok(shark.score>300);
const boundary=new Game('shark',400);boundary.start();boundary.y=25;boundary.v=-100;step(boundary,.05);assert.equal(boundary.hearts,2);step(boundary,.05);assert.equal(boundary.hearts,2);
// Complete all three bosses at narrow and wide screen sizes. Stage progression
// must happen only on a defeat, clear hostile projectiles, and recover one life.
for(const width of [400,960]){
  const run=new Game('shark',width,()=>.5);run.start();run.spawn=100;run.inv=100;
  for(const expected of ['puffer','octopus','crab']){
    run.spawnBoss();assert.equal(run.boss.kind,expected);
    run.hearts=2;const previousSea=run.sea;
    run.boss.hp=1;run.boss.x=width-80;run.boss.y=170+Math.sin(run.t*1.2)*80;
    run.bubbles.push({x:run.boss.x,y:run.boss.y});run.update(1/60);
    assert.equal(run.boss,null);assert.equal(run.sea,previousSea+1);
    assert.equal(run.hearts,3);assert.equal(run.bullets.length,0);
    assert.equal(run.transition,2);assert.equal(run.status,'running');
  }
  assert.equal(seaStage(run.sea).id,'reef');
}
// Each telegraph fires once, after its warning, with a distinct attack shape.
for(const [kind,expectedCount] of [['puffer',1],['octopus',2],['crab',1]]){
  const fight=new Game('shark',600,()=>.5);fight.start();fight.spawn=100;fight.inv=100;
  fight.boss={kind,hp:SEA_BOSSES[kind].hp,max:SEA_BOSSES[kind].hp,x:520,y:170,clock:10,warn:.1,target:180,hit:0};
  fight.update(.05);assert.equal(fight.bullets.length,0);
  fight.update(.05);assert.equal(fight.bullets.length,expectedCount);
  fight.update(.05);assert.equal(fight.bullets.length,expectedCount);
  assert.equal(fight.bullets[0].type,SEA_BOSSES[kind].attack);
}
assert.ok(shark.foods>0);
const snack=new Game('shark',600,()=>.5);snack.start();snack.spawn=100;
snack.obstacles.push({type:'fish',species:1,x:100,y:180,w:23,h:17});snack.update(.01);
assert.equal(snack.bites.length,1);assert.equal(snack.popups[0].text,'+20');assert.ok(snack.bite>0);
step(snack,.9);assert.equal(snack.bites.length,0);assert.equal(snack.popups.length,0);
console.log('Passed: three boss victories, warning timing, unique attacks, endless stages, life recovery, eating effects, shockwave, pause, collisions and restart.');

const worker=new OfficeGame('slack',960,()=>.5);worker.start();worker.press();step(worker,2.6);assert.ok(worker.score>20);worker.release();step(worker,2);assert.equal(worker.hearts,3);assert.equal(worker.bossPhase,'watch');worker.press();step(worker,.65);assert.equal(worker.hearts,2);assert.equal(worker.bossPhase,'away');worker.release();
worker.status='paused';const workSnapshot=[worker.t,worker.score,worker.phaseClock];step(worker,3);assert.deepEqual([worker.t,worker.score,worker.phaseClock],workSnapshot);worker.start();assert.equal(worker.hearts,3);assert.equal(worker.score,0);

const boasts=new OfficeGame('brag',500,()=>.5);boasts.start();boasts.spawn=100;boasts.balloons=[];
boasts.balloons.push({x:180,y:150,r:40,color:'#f00',label:'马上加薪',speed:0,age:1,phase:0});boasts.press({x:20,y:20});assert.equal(boasts.score,0);boasts.press({x:180,y:150});assert.equal(boasts.popped,1);assert.ok(boasts.score>0);boasts.press({x:180,y:150});assert.equal(boasts.popped,1);boasts.release();
for(let i=0;i<9;i++){boasts.balloons.push({x:180,y:150,r:40,color:'#f00',label:'十倍增长',speed:0,age:1,phase:0});boasts.press({x:180,y:150});boasts.release();}assert.equal(boasts.round,2);assert.ok(boasts.toast.includes('蒸发'));

const monkey=new OfficeGame('monkey',600,()=>.5);monkey.start();monkey.spawn=100;
monkey.balloons=[170,210,250].map(x=>({x,y:259,r:22,hp:1,color:'#f00',speed:0,phase:0,age:0}));monkey.press();step(monkey,.3);monkey.release();assert.equal(monkey.popped,3);assert.ok(monkey.score>=30);assert.equal(monkey.hearts,5);
const gold=new OfficeGame('monkey',600,()=>.5);gold.start();gold.spawn=100;gold.balloons=[{x:190,y:259,r:25,hp:2,tough:true,color:'#ff0',speed:0,phase:0,age:0}];gold.press();gold.release();step(gold,.23);assert.equal(gold.balloons[0].hp,1);assert.equal(gold.popped,0);gold.press();gold.release();step(gold,.23);assert.equal(gold.popped,1);

for(const width of [400,960]){
  const paper=new OfficeGame('wrap',width,()=>.5);paper.start();const first=paper.cells[0];paper.press({x:first.x,y:first.y});paper.release();assert.equal(paper.score,1);paper.press({x:first.x,y:first.y});paper.release();assert.equal(paper.score,1);
  const count=paper.cells.length;for(const cell of paper.cells){if(!cell.popped){paper.press({x:cell.x,y:cell.y});paper.release();}}
  assert.equal(paper.score,count+20);step(paper,.8);assert.equal(paper.sheet,2);assert.ok(paper.cells.every(c=>!c.popped));assert.equal(paper.status,'running');assert.ok(paper.cells.every(c=>c.x-c.r>=0&&c.x+c.r<=width));
}
console.log('Passed: safe/caught slacking, paused clocks, boss-balloon hits and combos, monkey piercing, armored balloons, wrap drag targets, infinite sheet refill and narrow layouts.');

for(const width of [400,960])for(const mode of ['chain','row']){
  const sheet=new OfficeGame('wrap',width,()=>.5);sheet.wrapMode=mode;sheet.start();const first=sheet.cells[0];sheet.press(first);sheet.release();step(sheet,.5);assert.ok(sheet.score>=3);assert.ok(sheet.popQueue.length===0);assert.equal(sheet.status,'running');if(mode==='row')assert.ok(sheet.cells.filter(c=>c.y===first.y).every(c=>c.popped));
}
const duck=new OfficeGame('duck',400,()=>.5);duck.start();duck.press();step(duck,.9);duck.release();assert.equal(duck.duckCount,1);assert.equal(duck.miniDucks.length,7);assert.ok(duck.score>=35);assert.ok(duck.events.includes('quack'));step(duck,1.5);assert.equal(duck.miniDucks.length,0);
const keyboard=new OfficeGame('keys',400,()=>.5);keyboard.start();keyboard.tapKey(null,'a');assert.equal(keyboard.popped,1);assert.ok(keyboard.keys.find(k=>k.label==='A').pulse>0);keyboard.press();keyboard.release();assert.ok(keyboard.score>=7);assert.ok(keyboard.keys.every(k=>k.pulse>0));step(keyboard,.2);assert.ok(keyboard.keys.every(k=>k.pulse===0));

const ninja=new OfficeGame('fruit',600,()=>.5);ninja.start();ninja.spawn=100;ninja.fruits=[160,240].map((x,i)=>({x,y:180,r:30,species:i,bomb:false,vx:0,vy:0,angle:0,spin:0,entered:true}));ninja.press({x:100,y:180});ninja.move({x:300,y:180});ninja.release();assert.equal(ninja.popped,2);assert.equal(ninja.cuts.length,4);assert.equal(ninja.combo,2);assert.ok(ninja.score>=30);
ninja.fruits=[{x:200,y:180,r:28,bomb:true,vx:0,vy:0,angle:0,spin:0,entered:true}];ninja.slice({x:150,y:180},{x:250,y:180});assert.equal(ninja.hearts,2);assert.ok(ninja.events.includes('blast'));
for(const mode of ['zen','storm']){const chill=new OfficeGame('fruit',400,()=>0);chill.fruitMode=mode;chill.start();step(chill,12);assert.equal(chill.hearts,3);assert.equal(chill.status,'running');assert.ok(chill.fruits.every(f=>!f.bomb));}

for(const width of [400,960]){
  const bowl=new OfficeGame('merge',width,()=>.5);bowl.start();bowl.mergeBalls=[{x:width/2-9,y:280,r:12,level:0,vx:0,vy:0,age:1},{x:width/2+9,y:280,r:12,level:0,vx:0,vy:0,age:1}];bowl.update(.016);assert.equal(bowl.mergeBalls.length,1);assert.equal(bowl.mergeBalls[0].level,1);assert.ok(bowl.score>0);step(bowl,2);assert.ok(bowl.mergeBalls[0].y+bowl.mergeBalls[0].r<=bowl.mergeBounds().bottom+.01);
  bowl.mergeBalls=[{x:width/2,y:75,r:55,level:6,vx:0,vy:0,age:4}];bowl.mergeDanger=1.99;bowl.update(.02);assert.equal(bowl.status,'over');
}
const wheel=new OfficeGame('pins',600,()=>.5);wheel.start();wheel.pins=[];wheel.pinsLeft=1;wheel.press();step(wheel,.25);assert.equal(wheel.round,2);assert.ok(wheel.score>=100);
const collisionWheel=new OfficeGame('pins',600,()=>.5);collisionWheel.start();collisionWheel.pins=[Math.PI/2-.165];collisionWheel.press();step(collisionWheel,.2);assert.equal(collisionWheel.hearts,2);assert.equal(collisionWheel.pinsLeft,6);assert.equal(collisionWheel.round,1);
assert.equal(GAMES.length,new Set(GAMES.map(g=>g.id)).size);assert.equal(GAMES.length,49);
for(const path of Object.values(ART))if(path)assert.ok(existsSync(new URL('dist/'+path,import.meta.url)),path);
console.log('Passed: wrap chain/row modes, duck squeeze/audio events, keyboard spring keys, fruit swipes/bombs/zen, merge physics/overflow, pin rounds, 40 distinct games and all artwork paths.');

// New toys: test meaningful input/results, restart and paused state at both widths.
const {TactileGame,TACTILE_GAMES,hippoMouth}=await import('./dist/tactile-core.js');
const {PIANO_SCORES}=await import('./dist/piano-scores.js');
const {pianoCue}=await import('./dist/piano-audio.js');
for(const width of [400,960]){
  const mud=new TactileGame('slime',width,()=>.5);mud.start();const original=mud.nodes.map(n=>({...n}));mud.press({x:width/2,y:94});mud.move({x:width/2+70,y:60});step(mud,1);assert.ok(mud.score>0);assert.ok(mud.nodes.some((n,i)=>Math.hypot(n.x-original[i].x,n.y-original[i].y)>10));mud.release();step(mud,5);assert.ok(mud.nodes.every((n,i)=>Math.hypot(n.x-original[i].x,n.y-original[i].y)<2));
  const noodles=new TactileGame('noodles',width);noodles.start();for(let i=0;i<6;i++){noodles.press();step(noodles,.6);noodles.release();}assert.equal(noodles.round,2);assert.equal(noodles.folds,1);assert.ok(noodles.score>100);
  const magnet=new TactileGame('magnet',width,()=>.5);magnet.start();magnet.press({x:width/2,y:175});step(magnet,3);assert.ok(magnet.grainTotal>50);magnet.release();step(magnet,3);assert.ok(magnet.grains.every(g=>g.y<=313&&g.x>=25&&g.x<=width-25));
  const mochi=new TactileGame('mochi',width);mochi.start();mochi.release();assert.equal(mochi.hits,0);for(let i=0;i<10;i++){mochi.press();step(mochi,.1);mochi.release();}assert.equal(mochi.round,2);assert.equal(mochi.hits,10);
  const rug=new TactileGame('rug',width);rug.start();rug.press({x:27,y:78});for(let y=78;y<302;y+=22)rug.move({x:(Math.round((y-78)/22)%2)?27:width-27,y});rug.release();assert.ok(rug.rugRound>1||rug.washed>250);const washed=rug.washed;rug.move({x:width/2,y:180});assert.equal(rug.washed,washed);
  const piano=new TactileGame('piano',width);piano.start();for(const key of ['KeyK','KeyU','Space','KeyK','KeyU'])piano.playKey(key);assert.equal(piano.pianoIndex,5);assert.equal(piano.musicCues.length,5);assert.equal(pianoCue(piano.musicCues[0],'bumblebee').notes[0],PIANO_SCORES.bumblebee.events[0].notes[0]);
  const magic=new TactileGame('magic',width);magic.start();magic.press();magic.release();step(magic,1.3);assert.equal(magic.magicState,'reveal');assert.equal(magic.score,10);assert.equal(magic.trick,1);
  const brawl=new TactileGame('brawl',width);brawl.start();brawl.brawlers=[{x:brawl.player.x+40,y:270,hp:2,vx:0,vy:0,flash:0,attack:1}];brawl.keyDown('KeyK');assert.equal(brawl.brawlers[0].out,true);assert.ok(brawl.score>=40);brawl.keyDown('KeyD');step(brawl,.2);brawl.keyUp('KeyD');assert.ok(brawl.player.x>width*.3);
  const croc=new TactileGame('croc',width,()=>.5);croc.start();croc.press(croc.crocTeeth[0]);croc.release();assert.equal(croc.score,5);croc.press(croc.crocTeeth[0]);croc.release();assert.equal(croc.score,5);croc.press(croc.crocTeeth[6]);croc.release();assert.equal(croc.crocClosed,true);croc.press();croc.release();assert.equal(croc.crocClosed,true);step(croc,.7);croc.press();croc.release();assert.equal(croc.round,2);assert.equal(croc.crocClosed,false);
  const hippo=new TactileGame('hippo',width);hippo.start();hippo.t=.5;let mouth=hippoMouth(hippo);hippo.melons=[{...mouth,vx:0,vy:0,angle:0,life:1,type:'melon'}];hippo.update(.001);assert.equal(hippo.fed,1);assert.equal(hippo.score,40);
  hippo.t=2.4;mouth=hippoMouth(hippo);hippo.melons=[{...mouth,vx:0,vy:0,angle:0,life:1,type:'melon'}];hippo.update(.001);assert.equal(hippo.fed,1);hippo.t=.5;mouth=hippoMouth(hippo);hippo.melons=[{...mouth,vx:0,vy:0,angle:0,life:1,type:'pumpkin'}];hippo.update(.001);assert.equal(hippo.fed,2);assert.ok(hippo.pumpkinRing>2);
  hippo.melons=[{x:20,y:321,vx:0,vy:0,angle:0,life:1,type:'melon'}];hippo.update(.001);assert.equal(hippo.splashes,1);assert.equal(hippo.status,'running');
  for(const kind of TACTILE_GAMES){const toy=new TactileGame(kind,width);toy.start();toy.press();step(toy,.1);toy.release();toy.status='paused';const snapshot=[toy.t,toy.score];step(toy,2);assert.deepEqual([toy.t,toy.score],snapshot);toy.start();assert.equal(toy.score,0);assert.ok(toy.nodes.every(n=>Number.isFinite(n.x+n.y)));}
}
for(const track of Object.values(PIANO_SCORES)){assert.ok(track.events.length>40);let previous=-1;for(const event of track.events){assert.ok(event.at>=previous);previous=event.at;assert.equal(event.notes.length,event.noteDurations.length);assert.ok(event.notes.every(n=>Number.isInteger(n)&&n>=21&&n<=108));assert.ok(event.noteDurations.every(n=>n>0));}}
assert.deepEqual(pianoCue({step:0,index:0},'interstellar').notes,[]);
console.log('Passed: soft-body recovery, noodle folds, magnet gravity, mochi input, continuous cleaning, score-driven piano, magic reveal, brawler knockout, crocodile trap/reopen, hippo mouth timing/pumpkin ring, all toy pause/restart and score integrity.');

const {AnimalGame,ANIMAL_GAMES,POUCH_ITEMS,pouchButtons,alpacaMouth,stableTower}=await import('./dist/animal-core.js');
assert.equal(POUCH_ITEMS.length,new Set(POUCH_ITEMS.map(i=>i.name)).size);
for(const width of [400,960]){
  // The same RNG result must reveal the same slot for every guess: no rigging.
  for(const result of [0,1,2])for(const choice of [0,1,2]){
    let randomValue=.4;const pouch=new AnimalGame('pouch',width,()=>randomValue);pouch.start();assert.equal(new Set(pouch.options).size,3);randomValue=(result+.5)/3;
    pouch.guess(choice);pouch.guess((choice+1)%3);step(pouch,.8);assert.equal(pouch.pouchResult,result);assert.equal(pouch.guesses,1);assert.equal(pouch.correct,Number(result===choice));assert.equal(pouch.score,result===choice?20:0);
    pouch.press();assert.equal(pouch.pouchState,'guess');assert.equal(pouch.guesses,1);pouch.press({x:0,y:0});assert.equal(pouch.pouchState,'guess');const b=pouchButtons(width)[2];pouch.press({x:b.x+b.w/2,y:b.y+b.h/2});assert.equal(pouch.pouchChoice,2);
  }
  const tower=new AnimalGame('capybara',width,()=>.8);tower.start();
  for(let i=0;i<15;i++){
    let attempts=0;while(Math.abs(tower.mover.x-tower.stack.at(-1).x)>3&&attempts++<1000)tower.update(1/60);
    assert.ok(attempts<1000);tower.press();step(tower,.55);assert.equal(tower.height,i+2);assert.equal(tower.towerState,'moving');
  }
  assert.equal(tower.score,16);assert.equal(tower.perfects,15);assert.ok(tower.camera>300);assert.ok(stableTower(tower.stack));
  tower.mover.x=width-62;tower.press();step(tower,.6);assert.equal(tower.towerState,'falling');const record=tower.score;step(tower,1.4);assert.equal(tower.status,'over');assert.equal(tower.score,record);tower.start();assert.equal(tower.score,1);assert.equal(tower.height,1);
  const alpaca=new AnimalGame('alpaca',width,()=>.5);alpaca.start();const mouth=alpacaMouth(alpaca);alpaca.clouds=[{x:mouth.x+90,y:mouth.y,r:24,phase:-.5,label:'烦'}];alpaca.press({x:width-40,y:mouth.y});step(alpaca,.5);alpaca.release();assert.equal(alpaca.bubbles.length,1);const releaseScore=alpaca.score;alpaca.release();assert.equal(alpaca.bubbles.length,1);step(alpaca,.4);assert.ok(alpaca.popped>=1);assert.ok(alpaca.score>releaseScore);alpaca.press();step(alpaca,1.8);assert.ok(alpaca.hair>0);assert.equal(alpaca.held,false);assert.equal(alpaca.charge,0);
  const seal=new AnimalGame('seal',width,()=>.5);seal.start();seal.press();assert.equal(seal.caught,0);step(seal,1.8);assert.equal(seal.sealState,'fish');seal.press();assert.equal(seal.caught,1);assert.equal(seal.score,20);seal.press();assert.equal(seal.score,20);step(seal,3.4);assert.ok(seal.stolen>=1);seal.sealState='fish';seal.bait='sock';seal.cooldown=0;seal.press();assert.equal(seal.caught,1);assert.equal(seal.score,20);
  const hamster=new AnimalGame('hamster',width);hamster.start();hamster.press({x:width*.2,y:180});step(hamster,.45);assert.ok(hamster.cheeks[0]>0);assert.equal(hamster.cheeks[1],0);hamster.release();const portion=hamster.cheeks[0];step(hamster,.8);assert.equal(hamster.stored,portion);assert.equal(hamster.cheeks[0],0);hamster.press();step(hamster,2.5);assert.equal(hamster.hamsterState,'launch');hamster.release();step(hamster,1.5);assert.equal(hamster.flights,1);assert.equal(hamster.stored,portion+20);assert.ok(hamster.score>70);
  for(const kind of ANIMAL_GAMES){const g=new AnimalGame(kind,width,()=>.5);g.start();g.press();step(g,.2);g.release();g.status='paused';const snapshot=JSON.stringify(g);step(g,3);assert.equal(JSON.stringify(g),snapshot);g.resize(width,width===400?960:400);assert.ok(Number.isFinite(g.width));g.start();assert.equal(g.score,kind==='capybara'?1:0);assert.equal(g.status,'running');}
}
const balanced=[{x:0,w:100},{x:20,w:100},{x:60,w:100}];assert.equal(stableTower(balanced),true);assert.equal(stableTower([...balanced,{x:80,w:100}]),false);
console.log('Passed: independent random pouch outcomes for every guess, 16-cap tower/camera, cumulative center of mass, collapse/restart, bubble hits/overblow, seal timing/decoys, hamster storage/flight, animal pause/resize and 40-game regression.');

// Rotten fish must end the run immediately; leaving it to the seal is safe.
for(const width of [400,960]){
  for(const [roll,bait]of [[.1,'rotten'],[.3,'sock'],[.9,'fish']]){
    const plate=new AnimalGame('seal',width,()=>roll);plate.start();step(plate,plate.sealTimer+.02);assert.equal(plate.sealState,'fish');assert.equal(plate.bait,bait);
  }
  const rotten=new AnimalGame('seal',width,()=>.1);rotten.start();step(rotten,1.05);assert.equal(rotten.bait,'rotten');rotten.caught=2;rotten.score=40;rotten.bestReaction=140;rotten.press();
  assert.equal(rotten.status,'over');assert.equal(rotten.sealState,'sick');assert.equal(rotten.caught,2);assert.equal(rotten.score,40);assert.equal(rotten.bestReaction,140);assert.ok(rotten.events.includes('hurt'));
  const stopped=JSON.stringify(rotten);step(rotten,5);rotten.press();rotten.grabFish();assert.equal(JSON.stringify(rotten),stopped);
  rotten.start();assert.equal(rotten.status,'running');assert.equal(rotten.score,0);assert.equal(rotten.avoided,0);assert.equal(rotten.sealState,'wait');assert.equal(rotten.bestReaction,null);
  const avoid=new AnimalGame('seal',width,()=>.1);avoid.start();step(avoid,1.9);assert.equal(avoid.status,'running');assert.equal(avoid.sealState,'stolen');assert.equal(avoid.avoided,1);assert.equal(avoid.caught,0);assert.equal(avoid.score,0);step(avoid,1.8);assert.equal(avoid.status,'running');assert.ok(avoid.round>1);
}
console.log('Passed: random fresh/rotten/sock plates, instant rotten-fish game over, preserved record, no post-game input/scoring, safe avoidance and clean restart at both widths.');

const {PlayhouseGame,PLAYHOUSE_GAMES,bearFrame,bearPartAt}=await import('./dist/playhouse-core.js');
for(const width of [400,960]){
  const f=bearFrame(width),wash=new PlayhouseGame('bearwash',width,()=>.5);wash.start();assert.equal(wash.bearStage,0);assert.equal(bearPartAt(-200,100),null);
  wash.press({x:0,y:0});step(wash,2);wash.release();assert.equal(wash.score,0);assert.equal(wash.bearClean,0);
  wash.press({x:f.x,y:f.y+165*f.scale});step(wash,4);wash.release();assert.ok(wash.bearClean>0);assert.ok(wash.bearClean<wash.bearRequired*.5);const localScore=wash.score;
  wash.move({x:f.x,y:f.y+40*f.scale});assert.equal(wash.score,localScore);assert.ok(wash.foam.length<=70);
  // A fast continuous stroke must wash the path between pointer samples too.
  wash.newBear();wash.press({x:f.x-55*f.scale,y:f.y+163*f.scale});wash.move({x:f.x+55*f.scale,y:f.y+163*f.scale});wash.release();assert.ok(wash.bearCells.some(c=>Math.abs(c.x)<5&&Math.abs(c.y-163)<5&&c.p>0));
  wash.newBear();wash.press();let pandaSeen=false;for(let i=0;i<24*60;i++){wash.update(1/60);if(wash.bearStage===1){pandaSeen=true;assert.ok(wash.bearCells.filter(c=>!c.black).every(c=>c.p===0));}}
  wash.release();assert.ok(pandaSeen);assert.equal(wash.bearStage,2);assert.equal(wash.bearsWashed,1);assert.equal(wash.status,'running');const finishedScore=wash.score;wash.press();step(wash,3);wash.release();assert.equal(wash.score,finishedScore);assert.equal(wash.bearsWashed,1);wash.newBear();assert.equal(wash.bearStage,0);assert.equal(wash.bearClean,0);assert.equal(wash.score,finishedScore);assert.equal(wash.bearsWashed,1);
  const snack=new PlayhouseGame('sandapao',width,()=>.5);snack.start();snack.release();assert.equal(snack.totalThrows,0);
  const sounds=[],advance=seconds=>{for(let i=0;i<seconds*60;i++){snack.update(1/60);for(const event of snack.events)if(event.startsWith('gong'))sounds.push({event,t:snack.t});snack.events.length=0;}};
  for(let i=0;i<3;i++){snack.press();advance(.5);snack.release();}snack.press();snack.release();assert.equal(snack.batchCount,3);assert.equal(snack.doughs.length,3);advance(3);
  assert.deepEqual(sounds.map(s=>s.event),['gong1','gong2','gong3']);assert.ok(sounds[1].t-sounds[0].t>.15);assert.ok(sounds[2].t-sounds[1].t>.15);assert.equal(snack.gongHits,3);assert.equal(snack.readyCount,3);assert.ok(snack.doughs.every(b=>b.coated&&b.phase==='done'));assert.equal(snack.snackState,'syrup');assert.equal(snack.bowls,0);const unpoured=snack.syrupTimer;advance(1);assert.equal(snack.syrupTimer,unpoured);
  snack.press();advance(.3);snack.release();const partial=snack.syrupTimer;assert.ok(partial>0&&partial<unpoured);advance(1);assert.equal(snack.syrupTimer,partial);snack.press();advance(.7);snack.release();assert.equal(snack.snackState,'present');assert.equal(snack.bowls,0);advance(1.5);assert.equal(snack.bowls,1);assert.equal(snack.score,150);assert.equal(snack.snackState,'served');advance(2.2);assert.equal(snack.snackState,'served');assert.equal(snack.bowls,1);snack.press();advance(1.2);snack.release();advance(1.8);assert.equal(snack.status,'over');assert.equal(snack.bowls,1);assert.ok(snack.failure.includes('太重'));assert.equal(snack.totalThrows,4);
  const weak=new PlayhouseGame('sandapao',width);weak.start();weak.press();weak.release();step(weak,1.8);assert.equal(weak.status,'over');assert.ok(weak.failure.includes('太轻'));assert.equal(weak.gongHits,0);assert.equal(weak.score,0);
  for(const kind of PLAYHOUSE_GAMES){const g=new PlayhouseGame(kind,width,()=>.5);g.start();g.press();step(g,.1);g.release();g.status='paused';const snapshot=JSON.stringify(g);step(g,2);assert.equal(JSON.stringify(g),snapshot);g.resize(width,width===400?960:400);g.start();assert.equal(g.score,0);assert.equal(g.status,'running');}
}
console.log('Passed: local/continuous bear washing, black→panda→polar progression, keyboard completion, no completed-bear score farming, new bears, three distinct timed gongs, flour coating, manual pauseable syrup, single bowl awards, stronger throws, playhouse pause/restart and all 40 games.');

assert.equal(typeof (await import('./dist/playhouse-view.js')).drawPlayhouse,'function');

const {SillyGame,SILLY_GAMES}=await import('./dist/silly-core.js');
for(const width of [400,960]){
  const pig=new SillyGame('pigblanket',width,()=>.5);pig.start();pig.press();step(pig,1);assert.equal(pig.covered,1);assert.equal(pig.pigState,'warning');assert.equal(pig.blanket.vy,0);step(pig,1.1);assert.equal(pig.pigState,'fart');assert.ok(pig.blanket.vy<0);pig.release();step(pig,1.5);assert.equal(pig.pigState,'awake');assert.equal(pig.score,10);
  const giraffe=new SillyGame('giraffehat',width,()=>.5);giraffe.start();giraffe.press();step(giraffe,3);assert.equal(giraffe.hats,1);assert.equal(giraffe.score,100);assert.equal(giraffe.giraffeState,'wear');giraffe.release();step(giraffe,2);assert.equal(giraffe.round,2);

  const misses=new TactileGame('hippo',width);misses.start();assert.equal(misses.hearts,3);for(let i=0;i<3;i++){misses.melons=[{x:20,y:321,vx:0,vy:0,angle:0,life:1,type:'melon'}];misses.update(.001);}assert.equal(misses.status,'over');assert.equal(misses.hearts,0);const ended=misses.t;step(misses,3);assert.equal(misses.t,ended);misses.start();assert.equal(misses.hearts,3);
  misses.press();misses.release();misses.press();misses.release();assert.equal(misses.melons.length,1);
  const fed=new TactileGame('hippo',width);fed.start();fed.hearts=2;for(let i=0;i<8;i++){fed.t=.5;const mouth=hippoMouth(fed);fed.melons=[{...mouth,vx:0,vy:0,angle:0,life:1,type:'melon'}];fed.update(.001);}assert.equal(fed.hippoRound,2);assert.equal(fed.hippoFedThisRound,0);assert.equal(fed.hearts,3);assert.equal(fed.hippoCombo,8);assert.ok(fed.score>420);
  for(const kind of SILLY_GAMES){const g=new SillyGame(kind,width,()=>.5);g.start();g.press();step(g,.2);g.release();g.status='paused';const snap=JSON.stringify(g);step(g,3);assert.equal(JSON.stringify(g),snap);g.resize(width,width===400?960:400);g.start();assert.equal(g.score,0);assert.equal(g.status,'running');}
  const wrap=new OfficeGame('wrap',width);wrap.wrapColor='coral';wrap.start();wrap.press(wrap.cells[0]);wrap.release();const score=wrap.score;wrap.wrapColor='mint';assert.equal(wrap.score,score);assert.equal(wrap.cells[0].popped,true);wrap.start();assert.equal(wrap.wrapColor,'mint');
}
for(const entry of GAMES)if(entry.art)assert.ok(existsSync(new URL('dist/'+entry.art,import.meta.url)),entry.art);
assert.equal(typeof (await import('./dist/moyu-view.js')).drawMoyu,'function');
console.log('Passed: pig blanket launch, giraffe hat escape/catch,  weak/strong snack failures, staged serving reward, hippo lives/one shot/combo/progression/life recovery, color changes preserve bubblewrap state, pause/restart and all 40 entry artwork paths.');

// Exercise the actual Web Audio synthesis path, including the new low impacts.
const audioLog={osc:[],noise:[],gains:[]};
class FakeParam{constructor(){this.value=0;this.points=[];}setValueAtTime(v,t){this.value=v;this.points.push([v,t]);}exponentialRampToValueAtTime(v,t){this.points.push([v,t]);}}
class FakeAudioNode{connect(){}disconnect(){}}
class FakeAudioContext{
 constructor(){this.state='running';this.sampleRate=48000;this.currentTime=1;this.destination={};}
 resume(){return Promise.resolve();}
 createOscillator(){const n=new FakeAudioNode();n.frequency=new FakeParam();n.start=t=>n.started=t;n.stop=t=>n.stopped=t;audioLog.osc.push(n);return n;}
 createGain(){const n=new FakeAudioNode();n.gain=new FakeParam();audioLog.gains.push(n);return n;}
 createBuffer(channels,length){return {getChannelData:()=>new Float32Array(length)};}
 createBufferSource(){const n=new FakeAudioNode();n.start=t=>n.started=t;n.stop=t=>n.stopped=t;audioLog.noise.push(n);return n;}
 createBiquadFilter(){const n=new FakeAudioNode();n.frequency=new FakeParam();n.Q={value:0};return n;}
}
const originalWindow=globalThis.window;globalThis.window={AudioContext:FakeAudioContext};const {unlockSound,sound}=await import('./dist/sounds.js');unlockSound();
for(const event of ['gong1','gong2','gong3'])sound(event,true);
assert.equal(audioLog.osc.length,15);assert.equal(audioLog.noise.length,3);assert.ok(audioLog.osc.every(o=>o.started===1&&o.stopped>1));assert.ok(audioLog.gains.some(g=>g.gain.points.some(([v])=>v>=.25)));assert.deepEqual([audioLog.osc[0],audioLog.osc[5],audioLog.osc[10]].map(o=>o.frequency.points[0][0]),[94,82,69]);sound('gong1',false);assert.equal(audioLog.osc.length,15);
if(originalWindow===undefined)delete globalThis.window;else globalThis.window=originalWindow;
console.log('Passed: all three cannon sounds synthesize bass thumps, noise impacts and copper overtones; muted mode emits none.');

const {CritterGame,CRITTER_GAMES,leakSockets}=await import('./dist/critters-core.js');
const {StreetGame}=await import('./dist/street-core.js');
const {ScratchGame}=await import('./dist/scratch.js');
for(const width of [400,960]){
 for(const kind of ['koi','pigeon']){const g=new CritterGame(kind,width,()=>.5);g.start();g.press({x:width*.7,y:205});g.release();assert.equal(g.food.length,3);const initial=g.animals[0].x;step(g,.2);assert.ok(g.animals[0].x>initial);step(g,5);assert.ok(g.fed>0);assert.equal(g.score,g.fed*5);assert.ok(g.animals.some(a=>a.fat>0)||kind==='koi');if(kind==='koi')assert.ok(g.animals.every(a=>a.fat<.02));const fed=g.fed;g.food=[];step(g,.5);assert.equal(g.fed,fed);}
 const repair=new CritterGame('beaver',width,()=>.5);repair.start();repair.press(leakSockets(width)[0]);repair.release();assert.equal(repair.score,10);step(repair,.15);repair.press(leakSockets(width)[0]);repair.release();assert.equal(repair.score,10);repair.press();step(repair,6);assert.ok(repair.round>1);repair.release();repair.water=.999;repair.leaks.fill(true);step(repair,1.2);assert.equal(repair.status,'over');
 const ice=new CritterGame('penguin',width,()=>.5);ice.start();for(let i=0;i<8;i++){ice.coneX=width/2;ice.pointer={x:width/2,y:250};ice.drop={x:width/2,y:262-ice.scoops.length*18,vy:150,chilli:false,color:0};ice.update(.05);}assert.equal(ice.served,1);assert.equal(ice.state,'serve');step(ice,1.6);for(let i=0;i<3;i++){ice.drop={x:ice.coneX,y:262,vy:150,chilli:true};ice.update(.05);}step(ice,1.1);assert.equal(ice.status,'over');
 const fox=new CritterGame('fox',width);fox.start();fox.release();assert.equal(fox.stolen,0);fox.press();step(fox,1.2);fox.release();assert.equal(fox.stolen,1);fox.release();assert.equal(fox.stolen,1);step(fox,1.4);fox.press();step(fox,2);fox.release();assert.equal(fox.state,'snap');assert.equal(fox.stolen,1);
 const oct=new CritterGame('octopus',width);oct.start();oct.press();step(oct,3);assert.equal(oct.lids,1);step(oct,1.3);assert.equal(oct.state,'play');assert.equal(oct.turn,0);oct.press({x:width/2+55,y:211});oct.move({x:width/2+55*Math.cos(.3),y:211+55*Math.sin(.3)});assert.ok(oct.turn>.29);oct.move({x:width/2+55,y:211});assert.ok(oct.turn<.01);
 const fight=new StreetGame('brawl',width,()=>.5);fight.start();fight.spawn=100;fight.brawlers=[{x:fight.player.x+48,y:fight.player.y,hp:5,maxHp:5,vx:0,vy:0,flash:0,attack:100,stun:0,windup:0,boss:false,variant:0}];for(let i=0;i<3;i++){fight.brawlers[0].x=fight.player.x+48;fight.press();fight.release();step(fight,.4);}assert.equal(fight.brawlers[0].out,true);assert.equal(fight.kos,1);assert.ok(fight.combo>=3);const y=fight.player.y;fight.keyDown('KeyW');step(fight,.25);fight.keyUp('KeyW');assert.ok(fight.player.y<y);fight.keyDown('KeyS');step(fight,.25);fight.keyUp('KeyS');assert.ok(Math.abs(fight.player.y-y)<3);fight.hearts=1;fight.inv=0;fight.hurt(fight.player.x);assert.equal(fight.status,'over');const final=fight.score;fight.press();step(fight,3);assert.equal(fight.score,final);fight.start();fight.spawnEnemy(true);assert.ok(fight.brawlers[0].boss);assert.ok(fight.brawlers[0].hp>=20);
 const scratch=new ScratchGame('scratch',width);scratch.start();scratch.press({x:30,y:100});scratch.move({x:width-30,y:280});scratch.release();assert.ok(scratch.score>50);const artScore=scratch.score;scratch.move({x:100,y:150});assert.equal(scratch.score,artScore);scratch.pattern='flowers';scratch.brush=28;scratch.start();assert.equal(scratch.pattern,'flowers');assert.equal(scratch.brush,28);assert.equal(scratch.strokes.length,0);
 for(const g of [...CRITTER_GAMES.map(k=>new CritterGame(k,width,()=>.5)),new StreetGame('brawl',width),new ScratchGame('scratch',width)]){g.start();g.press();step(g,.1);g.release();g.status='paused';const snap=JSON.stringify(g);step(g,3);assert.equal(JSON.stringify(g),snap);g.resize(width,width===400?960:400);g.start();assert.equal(g.score,0);assert.equal(g.status,'running');}
}
for(const entry of GAMES)if(entry.art)assert.ok(existsSync(new URL('dist/'+entry.art,import.meta.url)),entry.art);
console.log('Passed: feeding competition and finite food, beaver repair/flood, eight-scoop serving/chilli failure, fox release accuracy, clockwise lid turns, WASD lanes/three-hit combo/boss damage/game over, scratch strokes/restart, pause/resize at 400 and 960. 40 games.');

// Boss rewards, wave completion, and clear feedback must survive repeated rounds.
for(const width of [400,960])for(const variant of [0,1,2,3,4,5]){
 const fight=new StreetGame('brawl',width,()=> (variant+.1)/3);fight.start();fight.round=variant+1;fight.spawn=100;fight.waveSpawned=5+Math.min(fight.round,8);fight.hearts=3;fight.spawnEnemy(true);const boss=fight.brawlers[0];assert.equal(boss.variant,variant);
 for(let hit=0;hit<30&&!boss.out;hit++){boss.x=fight.player.x+48;boss.y=fight.player.y;boss.attack=100;boss.specialTimer=100;boss.windup=0;fight.press();fight.release();step(fight,.45);}
 assert.equal(boss.out,true);assert.equal(fight.kos,1);assert.equal(fight.hearts,4);assert.ok(fight.score>=300);step(fight,1.3);assert.equal(fight.round,variant+2);assert.equal(fight.waveSpawned,0);
}
console.log('Passed: all six boss variants can be defeated, award one health/score reward and advance to the next street.');

const {MouseGame,mouseRoute,mouseLayout}=await import('./dist/mouse-core.js');
for(const width of [400,960]){
 const basic=new MouseGame('mousetrap',width);basic.start();const l=mouseLayout(width);basic.press({x:l.left+1.5*l.cell,y:l.top+2.5*l.cell});assert.equal(basic.traps.length,1);step(basic,3);assert.equal(basic.phase,'plan');assert.equal(basic.mouse.c,0);basic.launch();step(basic,2);assert.equal(basic.phase,'caught');assert.equal(basic.score,100);basic.next();assert.equal(basic.level,2);assert.equal(basic.phase,'plan');assert.equal(basic.score,100);
 for(const level of [1,2,3,4,5]){const g=new MouseGame('mousetrap',width);g.chooseLevel(level);assert.equal(g.place(0,2),false);assert.equal(g.place(4,2),false);g.place(1,2);const route=mouseRoute(g);if(level===1)assert.deepEqual(route[0],{c:1,r:2,jump:false});else assert.ok(route[0].c!==1||route[0].r!==2);g.newPlan();g.launch();step(g,15);assert.equal(g.phase,'escaped');assert.equal(g.score,0);}
 const jumper=new MouseGame('mousetrap',width);jumper.chooseLevel(4);jumper.place(4,1);jumper.place(4,3);assert.ok(mouseRoute(jumper).some(p=>p.jump));jumper.launch();step(jumper,15);assert.equal(jumper.phase,'escaped');
 for(const level of [4,5]){const g=new MouseGame('mousetrap',width);g.chooseLevel(level);for(const row of [1,3])for(let col=4;col<4+(level===4?2:3);col++)g.place(col,row);assert.ok(g.inventory('glue')>=1);g.launch();step(g,20);assert.equal(g.phase,'caught');assert.equal(g.score,level*100);const score=g.score;g.place(1,1);g.launch();step(g,2);assert.equal(g.score,score);}
 const box=new MouseGame('mousetrap',width);box.chooseLevel(5);box.tool='block';assert.equal(box.place(4,1),true);assert.equal(box.place(4,3),false);box.launch();step(box,20);assert.equal(box.phase,'escaped');assert.equal(box.traps.length,1);
 const king=new MouseGame('mousetrap',width);king.chooseLevel(5);king.tool='bait';king.place(1,0);king.launch();assert.deepEqual(king.route.at(-1),{c:9,r:2,jump:false});
 const pause=new MouseGame('mousetrap',width);pause.start();pause.launch();step(pause,.4);pause.status='paused';const snap=JSON.stringify(pause);step(pause,4);assert.equal(JSON.stringify(pause),snap);pause.resize(width,width===400?960:400);pause.start();assert.equal(pause.phase,'plan');assert.equal(pause.traps.length,0);
 const pond=new CritterGame('koi',width,()=>.5);pond.start();pond.koiFood='melon';pond.press({x:width/2,y:200});pond.release();assert.equal(pond.food.length,1);assert.equal(pond.food[0].type,'melon');step(pond,3);assert.equal(pond.fed,1);assert.ok(pond.animals.every(a=>a.fat===0));assert.ok(pond.animals.some(a=>a.digested>0));
 for(const a of pond.animals){a.nutrition=200;a.fruitBoost=200;}step(pond,20);const growth=pond.animals.reduce((n,a)=>n+a.fat,0);assert.ok(growth>0&&growth<10);assert.equal(pond.spills,0);step(pond,40);assert.equal(pond.spills,1);assert.ok(pond.overflow>0);assert.ok(pond.waterLevel>=1);const bonus=pond.score;step(pond,5);assert.equal(pond.score,bonus);pond.start();assert.equal(pond.spills,0);assert.equal(pond.waterLevel,.12);
}
for(const entry of GAMES)if(entry.art)assert.ok(existsSync(new URL('dist/'+entry.art,import.meta.url)),entry.art);
assert.equal(GAMES.some(g=>g.id==='fox'),false);assert.equal(GAMES.some(g=>g.id==='mousetrap'),true);
console.log('Passed: five mouse strategies, finite trap inventory, placement restrictions, planning-before-release, jump counters, bait-aware king, crate escape, capture rewards, restart/pause; slow koi digestion, fruit feeding, growth-driven overflow and one-time reward.');

const {GuessGame}=await import('./dist/guess-core.js');
for(const width of [400,960])for(const answer of [0,1])for(const choice of [0,1]){
 const g=new GuessGame('guesswho',width,()=>answer?.8:.2);g.start();assert.equal(g.answer,answer);g.choose(choice);g.choose(1-choice);step(g,1);assert.equal(g.guesses,1);assert.equal(g.correct,Number(answer===choice));assert.equal(g.score,answer===choice?20:0);const score=g.score;step(g,2);assert.equal(g.score,score);g.press();assert.equal(g.phase,'guess');g.setMode('woman');assert.equal(g.mode,'woman');assert.equal(g.guesses,0);g.keyDown('Digit2');assert.equal(g.choice,1);g.status='paused';const state=JSON.stringify(g);step(g,3);assert.equal(JSON.stringify(g),state);
}
console.log('Passed: preselected guessing outcomes, both sides, both modes, no duplicate reveal rewards, next round and pause. 40 games.');

const {DinoGame}=await import('./dist/dino-core.js');
const {DogGame}=await import('./dist/dog.js');
const {TilesGame}=await import('./dist/tiles.js');
const {PizzaGame}=await import('./dist/pizza.js');
for(const width of [400,960]){
 // Air-time, late jump buffering, the three abilities and real boss damage.
 const short=new DinoGame('dino',width,()=>.5),long=new DinoGame('dino',width,()=>.5);short.start();long.start();short.press();long.press();step(short,.1);step(long,.1);short.release();step(short,.2);step(long,.2);assert.ok(long.y<short.y-15);
 const buffered=new DinoGame('dino',width);buffered.start();buffered.y=286;buffered.v=130;buffered.press();step(buffered,.1);assert.ok(buffered.v<0);assert.ok(buffered.jumps>0);
 for(let character=0;character<3;character++){const d=new DinoGame('dino',width);d.character=character;d.start();assert.equal(d.ability(),true);assert.equal(d.ability(),false);if(character===1){d.hurt();assert.equal(d.hearts,3);}if(character===2){d.press();step(d,.15);d.press();assert.equal(d.airJump,false);assert.ok(d.v<0);}}
 const db=new DinoGame('dino',width,()=>.5);db.start();db.spawn=100;db.nextBoss=0;db.update(.01);assert.ok(db.boss);db.boss.hp=1;db.shots=[{x:db.boss.x,y:db.boss.y,vx:0,vy:0}];db.update(.01);assert.equal(db.boss,null);assert.equal(db.stage,1);assert.ok(db.score>=200);
 // Four outdoor checkpoints, long leash, stamina recovery, slipping and timeout.
 const dog=new DogGame('walkhuman',width);dog.start();dog.enterRace();step(dog,3.1);const dx=dog.dog.x;dog.keyDown('KeyD');step(dog,.3);dog.keyUp('KeyD');assert.ok(dog.dog.x>dx+25);assert.ok(Math.hypot(dog.dog.x-dog.human.x,dog.dog.y-dog.human.y)<=136);
 dog.dog={x:570,y:265,face:0};dog.human={x:560,y:270,stamina:.3,slip:0,cooldown:0};step(dog,1);assert.ok(dog.human.stamina>.4);
 for(const p of dog.goals){dog.dog={...p,face:0};dog.human={...p,stamina:1,slip:0,cooldown:100};step(dog,.85);}assert.equal(dog.finished,true);assert.equal(dog.status,'over');assert.ok(dog.score>=200);
 const timeout=new DogGame('walkhuman',width);timeout.start();timeout.enterRace();step(timeout,3.1);timeout.elapsed=119.99;timeout.update(.02);assert.equal(timeout.status,'over');assert.equal(timeout.failure,'超时');
 // 2048 merges once per tile, valid-move-only spawning, undo and no-move end.
 const tiles=new TilesGame('tiles2048',width,()=>.5);tiles.start();tiles.grid=[2,2,2,2,...Array(12).fill(0)];tiles.shift('left');assert.deepEqual(tiles.grid.slice(0,4),[4,4,0,0]);assert.equal(tiles.score,8);tiles.undo();assert.deepEqual(tiles.grid.slice(0,4),[2,2,2,2]);assert.equal(tiles.score,0);tiles.grid=[2,...Array(15).fill(0)];const before=tiles.grid.slice();assert.equal(tiles.shift('left'),false);assert.deepEqual(tiles.grid,before);
 tiles.grid=[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];tiles.shift('up');assert.equal(tiles.status,'over');
 // Drawing becomes its own shape; toppings stay inside; blowing controls heat.
 const pizza=new PizzaGame('pizza',width);pizza.start();pizza.press();pizza.release();step(pizza,1);assert.equal(pizza.phase,'topping');const toppings=pizza.toppings.length;pizza.press({x:0,y:0});pizza.release();assert.equal(pizza.toppings.length,toppings);
 pizza.press();step(pizza,.6);pizza.release();assert.ok(pizza.toppings.length>=6);pizza.bake();step(pizza,3);assert.equal(pizza.bakeTime,0);pizza.press();step(pizza,5.1);pizza.release();assert.ok(pizza.bakeTime>=4.5&&pizza.bakeTime<=7);pizza.bake();step(pizza,1.3);assert.equal(pizza.phase,'served');assert.equal(pizza.baked,1);assert.ok(pizza.score>=100);
 pizza.next();assert.equal(pizza.phase,'draw');
 for(const g of [new DinoGame('dino',width),new DogGame('walkhuman',width),new TilesGame('tiles2048',width),new PizzaGame('pizza',width)]){g.start();step(g,.15);g.status='paused';const snap=JSON.stringify(g);step(g,2);assert.equal(JSON.stringify(g),snap);g.resize(width,width===400?960:400);g.start();assert.equal(g.status,'running');assert.equal(g.score,0);}
 // Every street skill has a distinct area/motion, unlock threshold and cooldown.
 const fighter=new StreetGame('brawl',width,()=>.5);fighter.start();fighter.spawn=100;assert.equal(fighter.skill('dash'),false);fighter.earn(3);assert.ok(fighter.learned.includes('dash'));const x=fighter.player.x;fighter.skill('dash');step(fighter,.15);assert.ok(fighter.player.x>x+40);assert.equal(fighter.skill('dash'),false);fighter.earn(12);assert.equal(fighter.learned.length,3);fighter.brawlers=[{x:fighter.player.x+20,y:fighter.player.y,hp:4,maxHp:4,vx:0,vy:0,attack:100,stun:0,windup:0}];fighter.skill('spin');assert.equal(fighter.brawlers[0].out,true);fighter.start();assert.equal(fighter.learned.length,3);
 for(let variant=0;variant<6;variant++){const b=new StreetGame('brawl',width,()=>.5);b.start();b.round=variant+1;b.spawn=100;b.spawnEnemy(true);const boss=b.brawlers[0];boss.x=b.player.x+40;boss.y=b.player.y;boss.specialTimer=100;b.bossAttack(boss);assert.ok(b.hazards.length+b.projectiles.length>0);step(b,.25);assert.equal(b.hearts,5);step(b,1.7);assert.ok(b.hearts<5);}
 // Exactly fifteen pouch rounds, then a visible result before final settlement.
 const pouch=new AnimalGame('pouch',width,()=>.5);pouch.start();for(let i=0;i<15;i++){pouch.guess(0);step(pouch,.8);if(i<14)pouch.press();}assert.equal(pouch.guesses,15);assert.equal(pouch.status,'running');const final=pouch.score;pouch.press();assert.equal(pouch.guesses,15);step(pouch,1.6);assert.equal(pouch.status,'over');assert.equal(pouch.score,final);assert.equal(pouch.score,pouch.correct*20);
 const big=new OfficeGame('brag',width,()=>.5);big.start();big.bigCow={r:80,hp:5,max:5};for(let i=0;i<5;i++){big.popBoast();step(big,.15);}assert.equal(big.bigCow,null);assert.equal(big.cowPopped,1);assert.ok(big.score>=250);
}
for(const entry of GAMES)if(entry.art)assert.ok(existsSync(new URL('dist/'+entry.art,import.meta.url)),entry.art);
assert.equal(GAMES.length,49);assert.ok(!GAMES.some(g=>['fox','octopus','pins'].includes(g.id)));
console.log('Passed: 40 games; three dinosaur powers/buffering/boss win, outdoor dog route/stamina/timer, 2048 merge/undo/loss, shaped pizza/toppings/heat/serving, persistent learned skills, all six boss attack telegraphs, 15-round pouch settlement and giant-cow payoff.');
for(const id of ['brag','merge','duck','shark','dino'])assert.equal(GAMES.find(g=>g.id===id).art,`art/moyu-${id}-icon.svg`);
for(const width of [400,960]){
 const p=new PizzaGame('pizza',width);p.start();p.path=[{x:width/2-85,y:98},{x:width/2+100,y:172},{x:width/2-65,y:284}];p.finishDrawing();assert.equal(p.path.length,3);assert.equal(p.phase,'draw');p.path.push({x:width/2-105,y:180});p.finishDrawing();assert.equal(p.phase,'dough');assert.equal(p.path.length,4);
 const burnt=new PizzaGame('pizza',width);burnt.start();burnt.phase='bake';burnt.press();step(burnt,12);assert.equal(burnt.status,'over');assert.equal(burnt.failure,'烤糊了');assert.equal(burnt.score,0);
 const raw=new PizzaGame('pizza',width);raw.start();raw.phase='bake';raw.bake();step(raw,1.3);assert.equal(raw.status,'over');assert.equal(raw.failure,'没烤熟');
}
console.log('Passed: restyled thumbnail paths, freeform dough preservation and both insufficient-fire/overblown burnt-pizza failures.');

const {DOG_BREEDS,dogPath}=await import('./dist/dog.js');
const {pizzaPose,pizzaBowls,insidePizza}=await import('./dist/pizza.js');
assert.equal(new Set(DOG_BREEDS.map(b=>b.id)).size,5);
for(const breed of DOG_BREEDS)assert.ok(existsSync(new URL('dist/'+breed.art,import.meta.url)));
for(const width of [400,960]){
 const lobby=new DogGame('walkhuman',width,()=>.5);lobby.start();step(lobby,5);assert.equal(lobby.racePhase,'lineup');assert.equal(lobby.elapsed,0);assert.equal(lobby.remaining,120);
 lobby.chooseBreed('corgi');assert.equal(lobby.player.breed,'corgi');assert.equal(lobby.rivals.length,3);assert.equal(new Set(lobby.rivals.map(r=>r.breed)).size,3);assert.ok(lobby.rivals.every(r=>r.breed!=='corgi'));
 const linedUp=JSON.stringify([lobby.dog,...lobby.rivals.map(r=>r.dog)]);assert.equal(lobby.enterRace(),true);assert.equal(lobby.enterRace(),false);assert.equal(lobby.chooseBreed('husky'),false);lobby.keyDown('KeyD');step(lobby,2.8);assert.equal(lobby.racePhase,'countdown');assert.equal(JSON.stringify([lobby.dog,...lobby.rivals.map(r=>r.dog)]),linedUp);assert.equal(lobby.elapsed,0);
 lobby.status='paused';const paused=JSON.stringify(lobby);step(lobby,5);assert.equal(JSON.stringify(lobby),paused);lobby.status='running';step(lobby,.3);assert.equal(lobby.racePhase,'racing');assert.ok(lobby.dog.x>230);lobby.keyUp('KeyD');
 // Every opponent actually navigates all four checkpoints before the player finishes.
 for(const breed of DOG_BREEDS){const race=new DogGame('walkhuman',width,()=>.5);race.start();race.chooseBreed(breed.id);race.enterRace();step(race,3.1);for(let i=0;i<40*60;i++){const positions=race.rivals.map(r=>({...r.dog}));race.update(1/60);assert.ok(race.rivals.every((r,j)=>Math.hypot(r.dog.x-positions[j].x,r.dog.y-positions[j].y)<12));}assert.ok(race.rivals.every(r=>r.checkpoint===4&&r.finishTime>10&&r.finishTime<40));assert.equal(race.rank,4);
  for(const p of race.goals){race.dog={...p,face:0};race.human={...p,stamina:1,slip:0,cooldown:100};step(race,.85);}assert.equal(race.finished,true);assert.equal(race.rank,4);assert.equal(race.result,'第 4 名');const earned=race.score;step(race,3);assert.equal(race.score,earned);race.start();assert.equal(race.breed,breed.id);assert.equal(race.racePhase,'lineup');assert.equal(race.score,0);
 }
 const first=new DogGame('walkhuman',width,()=>.5);first.start();first.enterRace();step(first,3.1);for(const p of first.goals){first.dog={...p,face:0};first.human={...p,stamina:1,slip:0,cooldown:100};step(first,.85);}assert.equal(first.rank,1);assert.equal(first.result,'第 1 名');
 const distance=[],stamina=[];for(const breed of ['corgi','husky']){const r=new DogGame('walkhuman',width,()=>.5);r.start();r.chooseBreed(breed);r.trees=[];const x=r.dog.x;for(let i=0;i<60;i++)r.moveRacer(r.player,{dx:1,dy:0,sprint:false},1/60,true);distance.push(r.dog.x-x);for(let i=0;i<180;i++)r.moveRacer(r.player,{dx:1,dy:0,sprint:true},1/60,true);stamina.push(r.human.stamina);}assert.ok(distance[1]>distance[0]+20);assert.ok(stamina[0]>stamina[1]);
 const rest=new DogGame('walkhuman',width,()=>.5);rest.start();rest.enterRace();step(rest,3.1);const tired=rest.rivals[0];tired.dog={x:570,y:265,face:0};tired.human={x:560,y:270,stamina:.2,slip:0,cooldown:100};step(rest,3);assert.ok(tired.human.stamina>.6);
 // A bowl is selectable; ingredients fall, settle, bounce and remain in custom dough.
 const p=new PizzaGame('pizza',width,()=>.5);p.start();p.press();p.release();assert.ok(p.flour.length>0);assert.ok(p.events.includes('pizza-dough'));step(p,1);const bowl=pizzaBowls(width)[2];p.press(bowl);p.release();assert.equal(p.ingredient,'pepper');assert.equal(p.toppings.length,0);assert.ok(p.events.includes('pizza-bowl'));
 const pose=pizzaPose(p);for(const type of ['cheese','tomato','pepper','meat']){p.ingredient=type;p.press({x:pose.cx,y:pose.cy});p.release();step(p,.08);assert.ok(p.events.includes('pizza-sprinkle-'+type));}assert.equal(p.toppings.length,4);assert.ok(p.toppings.some(t=>t.drop>0));assert.ok(p.toppings.every(t=>insidePizza(t,p.path)));step(p,.4);assert.ok(p.toppings.every(t=>t.landed&&t.drop===0));
 p.press();step(p,.3);p.release();p.bake();assert.equal(p.phase,'bake');assert.ok(p.events.includes('pizza-tray'));p.press();step(p,1);assert.ok(p.puffs.length>0&&p.puffs.length<=4);assert.ok(p.events.includes('pizza-blow'));assert.ok(p.events.includes('pizza-fire'));p.status='paused';const kitchenSnapshot=JSON.stringify(p);step(p,3);assert.equal(JSON.stringify(p),kitchenSnapshot);p.status='running';step(p,4.1);p.release();p.bake();step(p,1.3);assert.equal(p.phase,'served');assert.equal(p.baked,1);assert.ok(p.events.includes('pizza-bell'));const score=p.score;step(p,2);assert.equal(p.score,score);
 const fighter=new StreetGame('brawl',width,()=>.5);fighter.start();fighter.spawn=100;fighter.brawlers=[{x:fighter.player.x+40,y:fighter.player.y,hp:50,maxHp:50,vx:0,vy:0,attack:100,stun:0,windup:0}];const poses=[];for(let i=0;i<6;i++){fighter.brawlers[0].x=fighter.player.x+40;fighter.punch();poses.push(fighter.player.move);step(fighter,.4);}assert.deepEqual(poses,['left','right','kick','left','right','roundkick']);assert.ok(fighter.events.includes('kick'));
 // Shrinking the runner also shrinks its collision box, rather than only its art.
 const small=new DinoGame('dino',width);small.start();small.spawn=100;small.obstacles=[{x:81,y:255,w:12,h:20,type:'cactus'}];small.update(.001);assert.equal(small.hearts,3);small.obstacles=[{x:100,y:264,w:20,h:20,type:'cactus'}];small.update(.001);assert.equal(small.hearts,2);
}
const kitchenEvents=['pizza-chalk','pizza-dough','pizza-bowl','pizza-tray','pizza-sprinkle-cheese','pizza-sprinkle-tomato','pizza-sprinkle-pepper','pizza-sprinkle-meat','pizza-blow','pizza-fire','pizza-bell','pizza-burn','race-count','race-start','race-checkpoint','race-finish','race-bump','kick'];
const audioBefore={osc:audioLog.osc.length,noise:audioLog.noise.length};for(const event of kitchenEvents)sound(event,true);assert.ok(audioLog.osc.length>audioBefore.osc+10);assert.ok(audioLog.noise.length>audioBefore.noise+5);assert.ok(audioLog.osc.slice(audioBefore.osc).every(o=>Number.isFinite(o.started)&&o.stopped>o.started));const mutedCount=[audioLog.osc.length,audioLog.noise.length];for(const event of kitchenEvents)sound(event,false);assert.deepEqual([audioLog.osc.length,audioLog.noise.length],mutedCount);
console.log('Passed: five selectable breeds, fair countdown, every AI dog completes the same course without teleporting, genuine finish order and breed stats, rest/pause/reselect; ingredient bowls/falling food/steam timing, kitchen and race audio with mute; alternating fists/kicks and smaller dinosaur collisions.');

// Watermelon: the full progression, real contacts, input timing and stable piles.
const {MERGE_RADII,MERGE_POINTS}=await import('./dist/merge-core.js');
const fruitBall=(level,x,y,extra={})=>({level,x,y,r:MERGE_RADII[level],vx:0,vy:0,age:2,angle:0,omega:0,...extra});
assert.equal(MERGE_RADII.length,11);
for(const width of [300,400,960])for(let level=0;level<11;level++){
 const g=new OfficeGame('merge',width,()=>.5);g.start();const r=MERGE_RADII[level];g.mergeBalls=[fruitBall(level,width/2-r+.1,260),fruitBall(level,width/2+r-.1,260)];g.update(.02);
 assert.equal(g.mergeBalls.length,level===10?2:1);assert.equal(g.score,level===10?0:MERGE_POINTS[level+1]);assert.equal(g.melonCount,level===9?1:0);
 if(level<10){assert.equal(g.mergeBalls[0].level,level+1);assert.equal(g.events.filter(e=>e==='merge').length,1);}
}
{
 const g=new OfficeGame('merge',300,()=>.99);g.start();const preview=g.mergeAfter;g.press({x:40,y:50});assert.equal(g.mergeBalls.length,0);g.move({x:225,y:180});g.release();assert.equal(g.mergeBalls.length,1);assert.equal(g.mergeBalls[0].x,225);assert.equal(g.mergeNext,preview);g.release();g.press();g.release();assert.equal(g.mergeBalls.length,1);step(g,.5);g.keyDown('ArrowLeft');const aim=g.mergeX;step(g,.3);g.keyUp('ArrowLeft');assert.ok(g.mergeX<aim-30);g.keyDown('Space');g.keyDown('Space');g.keyUp('Space');assert.equal(g.mergeBalls.length,2);g.status='paused';const snapshot=JSON.stringify(g.mergeBalls);g.update(.05);g.press();g.release();assert.equal(JSON.stringify(g.mergeBalls),snapshot);g.start();assert.equal(g.mergeBalls.length,0);assert.equal(g.score,0);
}
{
 const g=new OfficeGame('merge',300,()=>.5);g.start();g.mergeBalls=[fruitBall(0,142,300),fruitBall(0,157,300),fruitBall(0,142,315),fruitBall(0,157,315)];step(g,.3);assert.equal(g.mergeBalls.length,1);assert.equal(g.mergeBalls[0].level,2);assert.equal(g.score,5);assert.equal(g.mergeCombo,3);
 const roll=new OfficeGame('merge',300,()=>.5);roll.start();roll.mergeBalls=[fruitBall(8,150,301),fruitBall(5,162,238)];step(roll,2);assert.ok(roll.mergeBalls[1].x>195);assert.ok(Math.abs(roll.mergeBalls[1].angle)>.3);for(const f of roll.mergeBalls){const wall=roll.mergeWalls(f.y);assert.ok(f.x-f.r>=wall.left-.1&&f.x+f.r<=wall.right+.1);assert.ok(f.y+f.r<=roll.mergeBounds().bottom+.01);}
}
{
 function falling(dt){const g=new OfficeGame('merge',300,()=>.5);g.start();g.mergeBalls=[fruitBall(5,150,316),fruitBall(4,175,110,{age:0,vx:17})];for(let i=0;i<Math.round(2/dt);i++)g.update(dt);return g;}
 const fast=falling(1/120),slow=falling(1/30);for(let i=0;i<2;i++){assert.ok(Math.abs(fast.mergeBalls[i].x-slow.mergeBalls[i].x)<.2);assert.ok(Math.abs(fast.mergeBalls[i].y-slow.mergeBalls[i].y)<.2);}
 const g=new OfficeGame('merge',300,()=>.5);g.start();g.mergeBalls=[fruitBall(10,150,288),fruitBall(9,150,191),fruitBall(8,150,106),fruitBall(7,150,33)];step(g,3.5);assert.equal(g.status,'over');const score=g.score;g.press();g.release();step(g,.5);assert.equal(g.score,score);
}
console.log('Passed: 11-fruit progression, maximum watermelon, single awards and chain reactions, queued preview and drag release, keyboard aiming, rolling/rotation, container contacts, frame-rate consistency, overflow, pause and restart.');

const {TanghuluGame,TANGHULU_ITEMS,tanghuluTrays,tanghuluPieces}=await import('./dist/tanghulu-core.js');
assert.equal(GAMES.find(g=>g.id==='walkhuman').name,'遛狗');assert.equal(TANGHULU_ITEMS.length,16);assert.ok(TANGHULU_ITEMS.some(p=>p.id==='gta6'));
for(const width of [400,960]){
 const g=new TanghuluGame('tanghulu',width,()=>.5);g.start();assert.equal(g.advance(),false);assert.equal(g.add('missing'),false);assert.equal(g.add('custom','  '),false);
 for(const id of ['hawthorn','strawberry','milkskin','plane','ultra','gta6'])assert.ok(g.add(id));assert.ok(g.add('custom','键盘侠'));assert.equal(g.parts.length,7);assert.equal(g.add('mahjong'),false);g.undo();assert.ok(g.add('mahjong'));
 assert.ok(tanghuluPieces(g).every(p=>p.y>65&&p.y<300));for(const p of tanghuluTrays(width,1))assert.ok(p.x>=0&&p.x+p.w<width*.6&&p.y+p.h<300);
 assert.ok(g.advance());assert.equal(g.phase,'cook');assert.equal(g.add('duck'),false);assert.equal(g.advance(),false);g.press();step(g,4.8);g.release();assert.ok(g.sugar>=.55&&g.sugar<=.82);assert.ok(g.events.includes('candy-boil'));assert.ok(g.advance());assert.equal(g.quality,1);assert.equal(g.advance(),false);
 g.press();step(g,4);g.release();assert.ok(g.coating>.9);assert.ok(g.coatBins.every(x=>x>.8));assert.ok(g.advance());assert.equal(g.phase,'cool');g.press();step(g,3.1);g.release();assert.equal(g.phase,'wrap');assert.equal(g.score,0);step(g,1.2);assert.equal(g.phase,'served');assert.equal(g.served,1);assert.equal(g.receipt.names.length,7);assert.ok(g.receipt.names.includes('GTA6 卡带'));assert.ok(g.score>=200);const points=g.score;step(g,10);g.press();g.release();assert.equal(g.score,points);assert.ok(g.advance());assert.equal(g.parts.length,0);assert.equal(g.score,points);assert.equal(g.round,2);assert.equal(g.page,0);
 for(const phase of ['build','cook','coat','cool','wrap','served']){g.phase=phase;g.status='paused';const snap=JSON.stringify(g);g.update(.05);assert.equal(JSON.stringify(g),snap);g.status='running';}g.resize(width,width===400?960:400);g.start();assert.equal(g.score,0);assert.equal(g.phase,'build');assert.equal(g.parts.length,0);
 const burnt=new TanghuluGame('tanghulu',width);burnt.start();burnt.add('gta6');burnt.advance();burnt.press();step(burnt,8);assert.equal(burnt.phase,'burnt');assert.equal(burnt.score,0);assert.equal(burnt.parts[0].id,'gta6');assert.ok(burnt.advance());assert.equal(burnt.phase,'cook');assert.equal(burnt.sugar,0);
 const keyboard=new TanghuluGame('tanghulu',width);keyboard.start();keyboard.keyDown('Digit1');keyboard.keyDown('KeyN');keyboard.keyDown('Digit5');assert.deepEqual(keyboard.parts.map(p=>p.id),['hawthorn','gta6']);keyboard.keyDown('Backspace');assert.equal(keyboard.parts.length,1);keyboard.keyDown('Enter');assert.equal(keyboard.phase,'cook');keyboard.keyDown('Space');step(keyboard,.2);keyboard.keyUp('Space');assert.equal(keyboard.held,false);
}
for(const event of ['candy-thread','candy-toy','candy-dish','candy-boil','candy-dip','candy-roll','candy-lift','candy-fan','candy-paper','candy-crack','candy-burn']){const before=audioLog.osc.length+audioLog.noise.length;sound(event,true);assert.ok(audioLog.osc.length+audioLog.noise.length>before,event);const muted=audioLog.osc.length+audioLog.noise.length;sound(event,false);assert.equal(audioLog.osc.length+audioLog.noise.length,muted);}
console.log('Passed: 41 games; 16 mixable tanghulu materials and custom labels, bounded skewer/undo, simmer/sweet-spot/burn recovery, full rotational coating, fan/cool/wrap, single score settlement, keyboard, pause/resize/restart and every new sound with mute.');

const {HotpotGame,HOTPOT_ITEMS}=await import('./dist/hotpot-core.js');
for(const width of [400,960]){
 const g=new HotpotGame('hotpot',width,()=>0);g.start();const sealed=g.lot.item;assert.equal(sealed.id,'beef');assert.equal(g.bid(89),false);assert.equal(g.bid(-2),false);assert.equal(g.bid(34),true);assert.equal(g.bid(2),false);assert.equal(g.pass(),false);assert.equal(g.guests[0].cash,88);assert.equal(g.closeAuction(),true);assert.equal(g.closeAuction(),false);assert.equal(g.lot.item,sealed);assert.equal(g.guests[0].cash,54);step(g,1.2);assert.equal(g.phase,'cook');const before=g.score;g.press({x:0,y:0});assert.equal(g.score,before);assert.equal(g.phase,'cook');step(g,2);assert.equal(g.scoop(),true);assert.equal(g.score,42);assert.equal(g.history.length,1);assert.equal(g.scoop(),false);assert.equal(g.score,42);assert.equal(g.guests[0].cash,54);assert.equal(g.next(),true);assert.equal(g.round,2);assert.equal(g.guests[0].cash,54);
 const junk=new HotpotGame('hotpot',width,()=>.51);junk.start();assert.equal(junk.lot.item.kind,'junk');junk.bid(12);junk.closeAuction();step(junk,1.2);assert.equal(junk.phase,'cook');junk.scoop();assert.equal(junk.score,0);assert.equal(junk.guests[0].cash,76);assert.equal(junk.history.length,1);assert.equal(junk.lot.item.id,'sock');
 const low=new HotpotGame('hotpot',width,()=>0);low.start();low.bid(10);low.closeAuction();step(low,1.2);low.scoop();assert.ok(low.score>0&&low.score<42);
 const old=new HotpotGame('hotpot',width,()=>0);old.start();old.bid(10);old.closeAuction();step(old,1.2);step(old,6);old.scoop();assert.ok(old.score>0&&old.score<42);
 const game=new HotpotGame('hotpot',width,()=>.5);game.start();for(let round=0;round<8;round++){game.pass();step(game,12);assert.equal(game.phase,'result');assert.ok(game.guests.every(p=>p.cash>=0&&p.cash<=88));assert.equal(game.history.length,round+1);game.next();}assert.equal(game.status,'over');assert.equal(game.history.length,8);assert.equal(game.guests.reduce((n,p)=>n+88-p.cash,0),game.history.reduce((n,o)=>n+o.price,0));assert.equal(game.bid(2),false);assert.equal(game.next(),false);const snap=JSON.stringify(game);step(game,3);assert.equal(JSON.stringify(game),snap);
 const paused=new HotpotGame('hotpot',width);paused.start();paused.status='paused';const frozen=JSON.stringify(paused);step(paused,3);assert.equal(paused.bid(2),false);assert.equal(paused.closeAuction(),false);assert.equal(JSON.stringify(paused),frozen);paused.resize(width,width===400?960:400);paused.start();assert.equal(paused.round,1);assert.equal(paused.score,0);assert.ok(paused.guests.every(p=>p.cash===88));
}
// The same optimistic clue can accompany either good food or literal rubbish.
for(const itemRoll of [0,.51]){const g=new HotpotGame('hotpot',400);g.start();const sequence=[itemRoll,.1,0,.1,.5];g.random=()=>sequence.shift()??.5;g.beginLot();assert.equal(g.lot.clue,'进口');assert.equal(g.lot.item.kind,itemRoll===0?'food':'junk');const item=g.lot.item;g.bid(20);assert.equal(g.lot.item,item);step(g,1.2);assert.equal(g.hint,'进口');}
assert.ok(HOTPOT_ITEMS.some(p=>p.kind==='prize'));
{
 const s=new ScratchGame('scratch',400);s.start();s.press({x:60,y:120});assert.equal(s.events.length,0);s.move({x:140,y:120});assert.deepEqual(s.events,['scratch-drag']);s.events=[];s.update(.1);s.move({x:140,y:120});assert.equal(s.events.length,0);s.release();step(s,.2);s.press({x:60,y:120});s.move({x:140,y:120});assert.equal(s.events.length,0);s.move({x:1,y:1});const count=s.strokes.length;step(s,.4);assert.equal(s.strokes.length,count);s.release();
 const oscillators=audioLog.osc.length,grains=audioLog.noise.length,gains=audioLog.gains.length;sound('scratch-drag',true);assert.equal(audioLog.osc.length,oscillators);assert.equal(audioLog.noise.length,grains+1);assert.ok(audioLog.gains.slice(gains).every(g=>g.gain.points.every(([v])=>v<=.023)));sound('scratch-drag',false);assert.equal(audioLog.noise.length,grains+1);
}
for(const event of ['pot-bid','pot-hammer','pot-open','pot-simmer','pot-scoop','pot-bowl','pot-junk']){const count=audioLog.osc.length+audioLog.noise.length;sound(event,true);assert.ok(audioLog.osc.length+audioLog.noise.length>count);const muted=audioLog.osc.length+audioLog.noise.length;sound(event,false);assert.equal(audioLog.osc.length+audioLog.noise.length,muted);}
console.log('Passed: 42 games; locked mystery contents and independent misleading clues, real finite bid budgets, single payments, eight-round settlement, cooking timing, junk/prize reveals, NPC spending, pause/restart; quiet unpitched scratch noise only on fresh movement, no stationary or out-of-bounds drawing/sound, mute and hotpot audio.');

const {DeskToyGame,DESK_GAMES,iceBounds}=await import('./dist/desk-toys-core.js');
for(const width of [400,960]){
 const corn=new DeskToyGame('corn',width,()=>.5);corn.start();assert.ok(corn.cells.length>=60);const kernel=corn.cells[0];corn.press(kernel);corn.release();assert.equal(corn.score,1);corn.press(kernel);corn.release();assert.equal(corn.score,1);assert.equal(corn.bits.length,1);step(corn,1.2);assert.equal(corn.collected,1);assert.ok(corn.bits[0].landed);for(const c of corn.cells)corn.hit(c);const count=corn.score;assert.equal(count,corn.cells.length);step(corn,1);assert.equal(corn.sheet,2);assert.ok(corn.cells.every(c=>!c.popped));assert.equal(corn.score,count);assert.equal(corn.held,false);
 const ice=new DeskToyGame('thinice',width,()=>.5);ice.start();assert.equal(ice.cells.length,24);const b=iceBounds(width);for(const c of ice.cells){assert.ok(c.poly.length>=3);assert.ok(c.poly.every(p=>p.x>=b.x-.01&&p.x<=b.x+b.w+.01&&p.y>=b.y-.01&&p.y<=b.y+b.h+.01));}const tile=ice.cells[5];ice.press(tile);ice.release();assert.equal(ice.score,1);assert.equal(tile.stage,2);assert.ok(ice.cells.some(c=>c.stage===1));ice.hit(tile);assert.equal(ice.score,1);for(const c of ice.cells)ice.hit(c);assert.equal(ice.score,24);step(ice,1);assert.equal(ice.sheet,2);assert.equal(ice.cells.filter(c=>c.stage===2).length,0);
 const pen=new DeskToyGame('pens',width,()=>.5);pen.start();const p=pen.cells[0];pen.press({x:p.x,y:130});pen.release();assert.equal(p.out,true);assert.equal(pen.score,1);step(pen,.14);pen.press({x:p.x,y:130});pen.release();assert.equal(p.out,false);assert.equal(pen.score,2);pen.keyDown('Space');step(pen,1);pen.keyUp('Space');assert.ok(pen.score>5);const colors=pen.cells.map(p=>p.color);pen.next();assert.notDeepEqual(pen.cells.map(p=>p.color),colors);
 for(const kind of DESK_GAMES){const g=new DeskToyGame(kind,width,()=>.5);g.start();g.press();step(g,.2);g.release();const score=g.score;g.status='paused';const snapshot=JSON.stringify(g);step(g,2);assert.equal(g.next(),false);g.press();assert.equal(JSON.stringify(g),snapshot);g.resize(width,width===400?960:400);assert.equal(g.score,score);assert.ok(g.cells.every(c=>Number.isFinite(c.x)&&Number.isFinite(c.y)));g.start();assert.equal(g.score,0);assert.equal(g.sheet,1);}
}
for(const event of ['desk-corn','desk-ice','desk-pen-down','desk-pen-up','desk-refill']){const before=audioLog.noise.length+audioLog.osc.length;sound(event,true);assert.ok(audioLog.noise.length+audioLog.osc.length>before);const muted=audioLog.noise.length+audioLog.osc.length;sound(event,false);assert.equal(audioLog.noise.length+audioLog.osc.length,muted);}
console.log('Passed: 45 games; corn detachment/ballistic collection, no duplicate kernels, ice polygon hits and crack propagation, independent pen toggles/springs, held keyboard play, automatic fresh sheets, persistent scores, resize/pause/restart and quiet sounds with mute.');

const {sunflowerLayout}=await import('./dist/desk-toys-core.js');
const {QuietToyGame,hairPositions}=await import('./dist/quiet-toys-core.js');
const {sortedGames,SHELF_SORTS}=await import('./dist/catalog-order.js');
assert.equal(GAMES.length,49);assert.ok(new DeskToyGame('corn',400).cells.length>300);assert.equal(sunflowerLayout(400).length,310);
for(const width of [400,960]){
 const sun=new DeskToyGame('sunflower',width,()=>.5);sun.start();const seed=sun.cells[0];sun.press(seed);sun.release();assert.equal(sun.score,1);sun.hit(seed);assert.equal(sun.score,1);for(const p of sun.cells)sun.hit(p);assert.equal(sun.score,310);step(sun,1.2);assert.equal(sun.sheet,2);assert.equal(sun.collected,310);assert.equal(sun.cells.filter(p=>p.popped).length,0);assert.equal(sun.events.length,0);
 const beans=new DeskToyGame('edamame',width,()=>.5);beans.start();const pod=beans.cells[0];for(let i=0;i<3;i++)beans.hit(pod);assert.equal(pod.count,3);assert.equal(pod.popped,true);assert.equal(beans.score,3);beans.hit(pod);assert.equal(beans.score,3);for(const p of beans.cells)for(let i=0;i<3;i++)beans.hit(p);assert.equal(beans.score,24);step(beans,1.2);assert.equal(beans.sheet,2);assert.equal(beans.collected,24);assert.equal(beans.events.length,0);
 const hair=new QuietToyGame('threehairs',width,()=>.5);hair.start();let h=hairPositions(width)[0];hair.press({x:h.tx,y:h.ty});hair.move({x:h.tx,y:h.ty-50});assert.equal(hair.hairs[0],true);assert.equal(hair.score,10);assert.equal(hair.pluck(),false);for(let i=1;i<3;i++){h=hairPositions(width)[i];hair.press({x:h.tx,y:h.ty});hair.move({x:h.tx,y:h.ty-50});}assert.equal(hair.phase,'bald');assert.equal(hair.score,60);assert.equal(hair.totalPlucked,3);step(hair,1.5);assert.equal(hair.round,2);assert.ok(hair.hairs.every(p=>!p));assert.equal(hair.score,60);
 const sneak=new QuietToyGame('threehairs',width,()=>.5);sneak.start();sneak.watch='warning';sneak.watchClock=.01;sneak.press();step(sneak,.03);assert.equal(sneak.phase,'caught');assert.equal(sneak.caught,1);assert.equal(sneak.totalPlucked,0);step(sneak,1.2);assert.equal(sneak.watch,'sleep');sneak.watch='warning';sneak.watchClock=.01;sneak.press();sneak.release();step(sneak,.03);assert.equal(sneak.phase,'play');assert.equal(sneak.watch,'awake');assert.equal(sneak.caught,1);
 const tape=new QuietToyGame('peeltape',width);tape.start();const strip=tape.tapes[0],p={x:strip.x+4,y:strip.y+10};tape.press(p);tape.move({x:p.x+20,y:p.y});tape.release();const partial=strip.progress;assert.ok(partial>0&&partial<1);tape.press(p);tape.move({x:p.x,y:p.y-90});assert.equal(strip.peeled,true);assert.equal(tape.score,1);assert.equal(tape.peel(),false);for(let i=1;i<9;i++){tape.press();step(tape,1.3);tape.release();}assert.equal(tape.score,9);step(tape,1);assert.equal(tape.round,2);assert.ok(tape.tapes.every(t=>!t.peeled));
 for(const kind of ['threehairs','peeltape']){const g=new QuietToyGame(kind,width);g.start();g.press();step(g,.3);g.release();g.status='paused';const snap=JSON.stringify(g);step(g,3);g.press();assert.equal(g.next(),false);assert.equal(JSON.stringify(g),snap);g.resize(width,width===400?960:400);g.start();assert.equal(g.score,0);assert.equal(g.round,1);assert.equal(g.events.length,0);}
}
const catalogBefore=GAMES.map(g=>g.id);for(const mode of Object.keys(SHELF_SORTS)){const games=sortedGames(GAMES,mode);assert.equal(games.length,49);assert.equal(new Set(games.map(g=>g.id)).size,49);assert.deepEqual([...games.map(g=>g.id)].sort(),[...catalogBefore].sort());assert.deepEqual(games.map(g=>g.id),sortedGames(GAMES,mode).map(g=>g.id));}assert.deepEqual(GAMES.map(g=>g.id),catalogBefore);assert.equal(sortedGames(GAMES,'relax')[0].id,'wrap');assert.ok(sortedGames(GAMES,'fun').slice(0,12).some(g=>g.id==='threehairs'));assert.deepEqual(sortedGames(GAMES,'invalid'),sortedGames(GAMES,'overall'));
console.log('Passed: 49 games; 337 corn kernels and 310 sunflower seeds, independent three-bean pods and collected counts, three unique hair pulls with wake warning/catch/recovery, resumable multidirectional tape peeling, silent new toys, pause/resize/restart, and stable lossless three-mode shelf rankings.');

// Piano rounds advance once per deliberate press and settle exactly once.
const {PianoRound}=await import('./dist/piano-round.js');
const steadyCat=new PianoRound();
for(let i=0;i<32;i++)assert.ok(steadyCat.press(i*.3,i%14));
assert.equal(steadyCat.finished,true);assert.equal(steadyCat.result.score,1000);
const finishedCat=JSON.stringify(steadyCat.result);assert.equal(steadyCat.press(100,4),null);assert.equal(JSON.stringify(steadyCat.result),finishedCat);
const rushedCat=new PianoRound();assert.ok(rushedCat.press(0));assert.equal(rushedCat.press(.02),null);assert.equal(rushedCat.step,1);
const slowCat=new PianoRound();for(let i=0;i<32;i++)slowCat.press(i*.6);assert.ok(slowCat.result.score<1000&&slowCat.result.score>=500);
for(const [mode,track]of Object.entries(PIANO_SCORES)){
 const catRound=new PianoRound(mode);let previousTime=-1;
 for(let i=0;i<track.events.length;i++){const event=track.events[i];assert.ok(event.at>=previousTime);previousTime=event.at;assert.ok(event.notes.every(n=>n>=21&&n<=108));assert.equal(event.notes.length,event.noteDurations.length);assert.ok(catRound.press(event.at,i%14));}
 assert.equal(catRound.finished,true);assert.equal(catRound.result.score,1000);assert.equal(catRound.step,track.events.length);
}
console.log('Passed: all nine piano tracks, finite 32-note freestyle, steady/slow rhythm scoring, key-burst rejection and one-time final scores.');
const {CHORD_MODES,chordVoicing,PIANO_INSTRUMENTS}=await import('./dist/piano-music.js');
assert.deepEqual(chordVoicing(4),[53,65,69,72]);assert.deepEqual(chordVoicing(6),[57,69,72,76]);assert.deepEqual(chordVoicing(7),[59,71,74,77]);
for(const [mode,pattern]of Object.entries(CHORD_MODES)){
 const harmonyRound=new PianoRound(mode);for(let i=0;i<pattern.degrees.length*4;i++){const cue=harmonyRound.press(i*(pattern.beat??.6),i%14);assert.ok(cue);assert.deepEqual(pianoCue(cue,mode).notes,chordVoicing(pattern.degrees[i%pattern.degrees.length]));}
 assert.equal(harmonyRound.result.score,1000);assert.equal(harmonyRound.press(100),null);
 assert.deepEqual(pianoCue({step:0,index:0,degree:2},mode,{key:7}).notes,chordVoicing(2,7));
}
assert.equal(new Set(PIANO_INSTRUMENTS.map(p=>p.harmonics.join(','))).size,6);
assert.deepEqual(pianoCue({step:0,index:0},'twinkle',{key:2}).notes,PIANO_SCORES.twinkle.events[0].notes.map(n=>n+2));
console.log('Passed: major/minor/diminished triads, all accompaniment loops and scores, direct degree override, transposition and six distinct timbres.');
