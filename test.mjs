import assert from 'node:assert/strict';
import {Game} from './dist/core.js';
import {SEA_BOSSES,seaStage} from './dist/sea.js';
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
