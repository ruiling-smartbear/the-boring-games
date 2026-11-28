import {clamp} from './core.js';
export const STREET_NAMES=['西瓜头','纸箱侠','蘑菇帽','弹簧腿'];
export const BOSS_NAMES=['作业本大王','巨型蘑菇头','纸箱校车','滑板小霸王','气球头','橡皮擦队长'];
export const STREET_SCENES=['纸箱街','滑梯公园','夜市','天台'];
export const STREET_SKILLS={dash:{name:'冲拳',key:'J',need:3,cooldown:2.8},spin:{name:'旋风',key:'K',need:8,cooldown:5},slam:{name:'震地',key:'L',need:15,cooldown:7}};
class StreetBase{
 constructor(kind='brawl',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,hearts:5,inv:0,round:1,combo:0,comboTimer:0,kos:0,cooldown:0,freeze:0,spawn:.4,waveSpawned:0,clearTimer:0,attackId:0,impacts:[],directions:new Set(),pointer:null,player:{x:this.width*.4,y:250,face:1,attack:0},brawlers:[]});}
 start(){this.reset();this.status='running';}
 say(s){this.toast=s;this.toastTimer=1.4;}
 press(p){if(this.status!=='running')return;this.held=true;this.pointer=p??null;this.punch();}
 move(p){this.pointer=p;}
 release(){this.held=false;this.pointer=null;}
 keyDown(code){if(!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(code))return false;if(this.status==='running'){if(code==='Space'){this.held=true;this.pointer=null;this.punch();}else this.directions.add(code);}return true;}
 keyUp(code){this.directions.delete(code);if(code==='Space')this.release();}
 punch(){if(this.status!=='running'||this.cooldown>0||this.freeze>0)return;const p=this.player;this.comboTimer=1.8;this.attackId++;const heavy=this.attackId%3===0;this.cooldown=heavy?.29:.19;p.attack=heavy?.26:.16;p.attackDuration=p.attack;p.move=heavy?(this.attackId%6===0?'roundkick':'kick'):(this.attackId%3===1?'left':'right');let hits=0;
  for(const e of this.brawlers){if(e.out)continue;const dx=e.x-p.x,dy=e.y-p.y;if(Math.abs(dx)> (heavy?111:83)||Math.abs(dy)>43||dx*p.face< -23)continue;hits++;e.hp-=heavy?3:1;e.flash=.16;e.vx=p.face*(heavy?530:240);e.stun=heavy?.55:.3;this.combo++;this.score+=heavy?12:5;this.impact(e.x,e.y-29,heavy);if(e.hp<=0){e.out=true;e.life=1;e.vy=-260;e.vx=p.face*(e.boss?420:570);this.kos++;this.score+=e.boss?300:30;if(e.boss){this.hearts=Math.min(5,this.hearts+1);this.say('Boss 飞了！补一格体力。');}}}
  if(hits){this.freeze=heavy?.085:.045;this.shake=heavy?11:5;this.events.push(heavy?'kick':'thud');}else this.events.push('slice');
 }
 impact(x,y,heavy){this.impacts.push({x,y,life:.3,max:.3,heavy,label:heavy?'咚！！':['啪！','砰！','咚！'][this.attackId%3]});for(let i=0;i<(heavy?18:9);i++)this.particles.push({x,y,vx:(this.random()-.5)*430,vy:-50-this.random()*220,life:.35+this.random()*.3,size:3+this.random()*5,color:['#EF6D5A','#E5A623','#F3E2B9'][i%3]});}
 spawnEnemy(boss=false){const side=this.random()>.5;this.brawlers.push({x:side?this.width+36:-36,y:199+this.random()*99,hp:boss?18+this.round*2:2+Math.floor(this.round/4),maxHp:boss?18+this.round*2:2+Math.floor(this.round/4),vx:0,vy:0,flash:0,attack:1.5,stun:0,windup:0,out:false,boss,variant:Math.floor(this.random()*(boss?3:4)),phase:this.random()*6.28});if(boss){this.say('Boss 来了！躲开地上的红色预警。');this.events.push('warning');}}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.toastTimer-=dt;this.shake=Math.max(0,this.shake-dt*35);for(const f of this.impacts)f.life-=dt;this.impacts=this.impacts.filter(f=>f.life>0);for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=430*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);
  if(this.freeze>0){this.freeze-=dt;return;}this.cooldown=Math.max(0,this.cooldown-dt);this.inv-=dt;this.player.attack=Math.max(0,this.player.attack-dt);this.comboTimer-=dt;if(this.comboTimer<=0)this.combo=0;
  const p=this.player;let dx=Number(this.directions.has('KeyD')||this.directions.has('ArrowRight'))-Number(this.directions.has('KeyA')||this.directions.has('ArrowLeft')),dy=Number(this.directions.has('KeyS')||this.directions.has('ArrowDown'))-Number(this.directions.has('KeyW')||this.directions.has('ArrowUp'));
  if(this.held&&this.pointer){dx=Math.abs(this.pointer.x-p.x)>13?Math.sign(this.pointer.x-p.x):0;dy=Math.abs(this.pointer.y-p.y)>12?Math.sign(this.pointer.y-p.y):0;}
  const len=Math.hypot(dx,dy)||1;p.x=clamp(p.x+dx/len*195*dt,27,this.width-27);p.y=clamp(p.y+dy/len*135*dt,191,312);if(dx)p.face=Math.sign(dx);else{const target=this.brawlers.filter(e=>!e.out&&Math.abs(e.y-p.y)<45).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(target)p.face=Math.sign(target.x-p.x)||p.face;}if(this.held)this.punch();
  const count=4+Math.min(this.round,8);this.spawn-=dt;if(this.waveSpawned<count&&this.spawn<=0){this.spawnEnemy(false);this.waveSpawned++;this.spawn=Math.max(.5,1.3-this.round*.05);}if(this.waveSpawned===count&&!this.brawlers.some(e=>!e.out)){this.spawnEnemy(true);this.waveSpawned++;}
  for(const e of this.brawlers){e.flash=Math.max(0,e.flash-dt);if(e.out){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=550*dt;e.life-=dt;continue;}e.stun=Math.max(0,e.stun-dt);e.x=clamp(e.x+e.vx*dt,-40,this.width+40);e.vx*=Math.exp(-dt*10);if(e.stun>0)continue;
   if(e.windup>0){e.windup-=dt;if(e.windup<=0){const range=e.boss?100:44;if(Math.abs(p.x-e.x)<range&&Math.abs(p.y-e.y)<(e.boss?49:30)&&this.inv<=0){this.hearts--;this.inv=.95;this.shake=9;this.combo=0;this.events.push('hurt');p.x=clamp(p.x+Math.sign(p.x-e.x||1)*35,27,this.width-27);if(this.hearts<=0){this.status='over';this.held=false;this.directions.clear();return;}}this.impact(e.x,e.y-10,e.boss);e.attack=e.boss?1.6:1.2;}continue;}
   e.attack-=dt;const ex=p.x-e.x,ey=p.y-e.y;if(Math.abs(ex)>(e.boss?74:37)||Math.abs(ey)>19){e.x+=Math.sign(ex)*(e.boss?46:65+this.round*3)*dt;e.y+=Math.sign(ey)*40*dt;}else if(e.attack<=0){e.windup=e.boss?.85:.42;this.events.push('warning');}
  }
  this.brawlers=this.brawlers.filter(e=>!e.out||e.life>0);if(this.waveSpawned>count&&!this.brawlers.length){this.round++;this.waveSpawned=0;this.spawn=.8;this.say('下一条街，更离谱。');this.events.push('chime');}
 }
 resize(old,width){const r=width/old;this.width=width;this.player.x*=r;for(const e of this.brawlers)e.x*=r;for(const f of this.impacts)f.x*=r;this.pointer=null;this.directions.clear();}
}

export class StreetGame extends StreetBase{
 reset(){super.reset();this.experience??=0;this.learned=Object.keys(STREET_SKILLS).filter(id=>this.experience>=STREET_SKILLS[id].need);Object.assign(this,{skillCooldowns:{dash:0,spin:0,slam:0},skillAnim:0,skillKind:'',skillId:0,dashTime:0,hazards:[],projectiles:[]});}
 earn(n){this.experience+=n;for(const [id,skill] of Object.entries(STREET_SKILLS))if(this.experience>=skill.need&&!this.learned.includes(id)){this.learned.push(id);this.say(`${skill.name} · ${skill.key}`);this.events.push('chime');}}
 punch(){const before=this.kos;super.punch();if(this.kos>before)this.earn(this.kos-before);}
 keyDown(code){const id={KeyJ:'dash',KeyK:'spin',KeyL:'slam'}[code];if(id){this.skill(id);return true;}return super.keyDown(code);}
 skill(id){const def=STREET_SKILLS[id];if(this.status!=='running'||!def||!this.learned.includes(id)||this.skillCooldowns[id]>0)return false;this.skillCooldowns[id]=def.cooldown;this.skillKind=id;this.skillAnim=id==='dash'?.3:.65;this.skillId++;this.inv=Math.max(this.inv,id==='dash'?.3:.55);this.freeze=0;this.events.push(id==='dash'?'shot':'blast');
  if(id==='dash'){this.dashTime=.25;this.dashFace=this.player.face;}else{const rx=id==='spin'?132:180,ry=id==='spin'?68:92;for(const e of this.brawlers)if(!e.out&&Math.abs(e.x-this.player.x)<rx&&Math.abs(e.y-this.player.y)<ry)this.skillHit(e,id==='spin'?5:8);this.shake=id==='spin'?7:13;}
  return true;
 }
 skillHit(e,damage){if(e.out||e.lastSkill===this.skillId)return;e.lastSkill=this.skillId;e.hp-=damage;e.flash=.2;e.stun=.7;e.vx=Math.sign(e.x-this.player.x||this.player.face)*490;this.combo++;this.comboTimer=2;this.score+=15;this.impact(e.x,e.y-30,true);if(e.hp<=0){e.out=true;e.life=1;e.vy=-300;this.kos++;this.earn(1);this.score+=e.boss?300:30;if(e.boss)this.hearts=Math.min(5,this.hearts+1);}}
 spawnEnemy(boss=false){super.spawnEnemy(boss);if(boss){const e=this.brawlers.at(-1);e.variant=(this.round-1)%BOSS_NAMES.length;e.specialTimer=1.4;}}
 hurt(x){if(this.inv>0||this.status!=='running')return;this.hearts--;this.inv=1;this.shake=9;this.combo=0;this.player.x=clamp(this.player.x+Math.sign(this.player.x-x||1)*26,27,this.width-27);this.events.push('hurt');if(this.hearts<=0){this.status='over';this.held=false;this.directions.clear();}}
 bossAttack(e){const p=this.player,add=(x,y,rx,ry,delay,kind='slam')=>this.hazards.push({x:clamp(x,28,this.width-28),y:clamp(y,192,310),rx,ry,delay,life:.3,owner:e,kind,fired:false});e.specialTimer=[2.8,2.6,2.8,2.5,2.9,3.6][e.variant];this.events.push('warning');
  if(e.variant===0){for(const offset of [-.3,0,.3]){const a=Math.atan2(p.y-e.y,p.x-e.x)+offset;this.projectiles.push({x:e.x,y:e.y-20,vx:Math.cos(a)*210,vy:Math.sin(a)*210,delay:.7,life:4,owner:e});}}
  if(e.variant===1)add(e.x,e.y,125,68,.85);
  if(e.variant===2)add(this.width/2,p.y,this.width/2,24,.8,'lane');
  if(e.variant===3)for(let i=0;i<3;i++)add(p.x+(i-1)*55,p.y+(i%2?12:-18),44,25,.45+i*.35,'skate');
  if(e.variant===4)for(let i=0;i<3;i++)add(p.x+(i-1)*65,p.y+(i%2?24:-15),37,29,.8+i*.22,'drop');
  if(e.variant===5){add(p.x,251,25,65,1,'erase');add(this.width/2,p.y,this.width/2,18,1,'lane');if(this.brawlers.filter(b=>!b.out).length<7){this.spawnEnemy();this.spawnEnemy();}}
 }
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);for(const e of this.brawlers)if(e.boss&&!e.out){e.attack=999;e.windup=0;}const frozen=this.freeze>0;super.update(dt);if(frozen||this.status!=='running')return;
  for(const id of Object.keys(STREET_SKILLS))this.skillCooldowns[id]=Math.max(0,this.skillCooldowns[id]-dt);this.skillAnim=Math.max(0,this.skillAnim-dt);
  if(this.dashTime>0){this.dashTime-=dt;this.player.x=clamp(this.player.x+this.dashFace*650*dt,27,this.width-27);for(const e of this.brawlers)if(!e.out&&Math.abs(e.x-this.player.x)<76&&Math.abs(e.y-this.player.y)<45)this.skillHit(e,4);}
  for(const e of this.brawlers)if(e.boss&&!e.out){e.specialTimer=(e.specialTimer??1.4)-dt;if(e.specialTimer<=0&&e.stun<=0&&e.x>10&&e.x<this.width-10)this.bossAttack(e);}
  for(const h of this.hazards){if(h.owner.out){h.life=0;continue;}if(h.delay>0)h.delay-=dt;else{h.life-=dt;if(!h.fired){h.fired=true;this.events.push('thud');if(h.kind==='lane'&&h.owner.variant===2){h.owner.x=this.player.x<h.owner.x?32:this.width-32;h.owner.y=h.y;}if(h.kind==='skate'){h.owner.x=h.x;h.owner.y=h.y;}this.impact(h.x,h.y-10,true);}if(Math.abs(this.player.x-h.x)<h.rx&&Math.abs(this.player.y-h.y)<h.ry)this.hurt(h.x);}}
  this.hazards=this.hazards.filter(h=>h.life>0);for(const q of this.projectiles){if(q.owner.out){q.life=0;continue;}if(q.delay>0){q.delay-=dt;continue;}q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(Math.hypot(this.player.x-q.x,this.player.y-20-q.y)<25){this.hurt(q.x);q.life=0;}}
  this.projectiles=this.projectiles.filter(q=>q.life>0&&q.x>-40&&q.x<this.width+40&&q.y>150&&q.y<350);
 }
 resize(old,width){super.resize(old,width);const r=width/old;for(const h of this.hazards){h.x*=r;h.rx*=r;}for(const q of this.projectiles){q.x*=r;q.vx*=r;}}
}
