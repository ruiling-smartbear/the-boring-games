import {clamp,hit} from './core.js';
export const DINO_SCALE=.75;
export const DINO_SKILLS=['咆哮','护盾冲撞','轻飘飘'];
export const DINO_BOSSES=['盘旋翼龙','滚石甲龙','火羽翼龙'];
export class DinoGame{
 constructor(kind='dino',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.character=0;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,y:290,v:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,hearts:3,inv:0,buffer:0,coyote:.08,airJump:true,jumps:0,cooldown:0,power:0,crouch:false,landing:0,spawn:1.4,obstacles:[],shots:[],enemyShots:[],boss:null,nextBoss:18,stage:0,shoot:.4});}
 start(){this.reset();this.status='running';}
 press(){if(this.status!=='running')return;this.held=true;if(this.character===2&&this.y<288&&this.airJump){this.v=-430;this.airJump=false;this.events.push('jump');}else this.buffer=.13;}
 release(){this.held=false;if(this.status!=='running')return;if(this.v< -150)this.v*=.55;}
 keyDown(code){if(['KeyS','ArrowDown'].includes(code)){this.crouch=true;return true;}if(code==='KeyE'){this.ability();return true;}return false;}
 keyUp(code){if(['KeyS','ArrowDown'].includes(code))this.crouch=false;}
 ability(){if(this.status!=='running'||this.cooldown>0)return false;this.cooldown=[5,7,6][this.character];this.power=[.6,2.8,2][this.character];this.events.push('blast');this.shake=5;if(this.character===0){for(const o of this.obstacles)if(o.x<390){o.dead=true;this.score+=10;}if(this.boss)this.boss.hp-=4;}return true;}
 hurt(){if(this.inv>0||this.character===1&&this.power>0)return;this.hearts--;this.inv=1.3;this.shake=8;this.events.push('hurt');if(!this.hearts){this.status='over';this.held=false;}}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.score+=dt*9;this.buffer=Math.max(0,this.buffer-dt);this.cooldown=Math.max(0,this.cooldown-dt);this.power=Math.max(0,this.power-dt);this.inv=Math.max(0,this.inv-dt);this.landing=Math.max(0,this.landing-dt);this.shake=Math.max(0,this.shake-dt*25);const grounded=this.y>=289;if(grounded){this.coyote=.08;this.airJump=true;}else this.coyote=Math.max(0,this.coyote-dt);if(this.buffer>0&&this.coyote>0){this.v=-550;this.buffer=0;this.coyote=0;this.y=288;this.jumps++;this.events.push('jump');}
 const float=this.character===2&&this.power>0&&this.v>0;this.v+=dt*(float?330:this.crouch?2200:1580);if(float)this.v=Math.min(this.v,95);this.y+=this.v*dt;if(this.y>=290){if(!grounded)this.landing=.14;this.y=290;this.v=0;}const speed=Math.min(390,235+this.t*.7);this.spawn-=dt;
 if(!this.boss&&this.t>=this.nextBoss){const type=this.stage%3;this.boss={type,x:this.width-87,y:type===1?253:124,hp:16+this.stage*2,max:16+this.stage*2,clock:1.2,warn:0,target:250};this.obstacles=[];this.events.push('warning');}
 if(this.boss){const b=this.boss;b.x=this.width-88+Math.sin(this.t*1.2)*27;b.y=b.type===1?253:125+Math.sin(this.t*2)*45;b.clock-=dt;if(b.warn>0){b.warn-=dt;if(b.warn<=0){if(b.type===1)this.obstacles.push({x:b.x,y:250,w:42,h:40,type:'stone'});else this.enemyShots.push({x:b.x,y:b.target,vx:-270,w:34,h:17,type:b.type});}}if(b.clock<=0){b.warn=.8;b.target=b.type===2?(this.random()<.5?239:268):242;b.clock=b.type===0?2.1:2.6;this.events.push('warning');}
 this.shoot-=dt;if(this.shoot<=0){const x=131,y=this.y-30,dx=b.x-x,dy=b.y-y,n=Math.hypot(dx,dy)||1;this.shots.push({x,y,vx:dx/n*370,vy:dy/n*370});this.shoot=.65;}for(const q of this.shots){q.x+=q.vx*dt;q.y+=q.vy*dt;if(Math.hypot(q.x-b.x,q.y-b.y)<40){q.dead=true;b.hp--;this.events.push('point');}}this.shots=this.shots.filter(q=>!q.dead&&q.x<this.width+30);if(b.hp<=0){this.score+=200;this.stage++;this.hearts=Math.min(3,this.hearts+1);this.boss=null;this.enemyShots=[];this.shots=[];this.nextBoss=this.t+18;this.spawn=1.3;this.events.push('chime');}}
 else if(this.spawn<=0){const high=this.t>12&&this.random()<.24;this.obstacles.push({x:this.width+35,y:high?216:250,w:high?38:27,h:high?19:40,type:high?'fly':'cactus'});this.spawn=1.2+this.random()*.55;}
 const player={x:104-12.5*DINO_SCALE,y:this.y-(this.crouch?23:38)*DINO_SCALE,w:25*DINO_SCALE,h:(this.crouch?21:34)*DINO_SCALE};for(const o of this.obstacles){o.x-=speed*dt;if(o.dead)continue;if(hit(player,{x:o.x+4,y:o.y+4,w:o.w-8,h:o.h-6})){if(this.character===1&&this.power>0){o.dead=true;this.score+=15;this.events.push('thud');}else{this.hurt();o.dead=true;}}}this.obstacles=this.obstacles.filter(o=>!o.dead&&o.x>-80);
 for(const q of this.enemyShots){q.x+=q.vx*dt;if(hit(player,{x:q.x-q.w/2,y:q.y-q.h/2,w:q.w,h:q.h})){this.hurt();q.dead=true;}}this.enemyShots=this.enemyShots.filter(q=>!q.dead&&q.x>-40);
 }
 resize(old,width){const r=width/old;this.width=width;for(const o of this.obstacles)o.x*=r;for(const q of [...this.shots,...this.enemyShots])q.x*=r;if(this.boss)this.boss.x*=r;}
}
