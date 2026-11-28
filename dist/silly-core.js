import {clamp} from './core.js';
export const SILLY_GAMES=['pigblanket','giraffehat'];
export class SillyGame{
 constructor(kind,width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,cooldown:0,round:1,covered:0,dodges:0,hats:0});this.resetPig();this.resetHat();}
 start(){this.reset();this.status='running';}
 say(t){this.toast=t;this.toastTimer=1.5;}
 resetPig(){this.pigState='awake';this.pigTimer=0;this.coverTimer=0;this.blanket={x:this.width*.24,y:179,vx:0,vy:0,angle:0};this.held=false;}
 resetHat(){this.hat={x:this.width*.24,y:114};this.headX=this.width*.61;this.headY=173;this.giraffeState='escape';this.giraffeTimer=0;this.dodges=0;this.dodgeClock=0;this.held=false;}
 move(p){this.pointer=p;if(this.held){if(this.kind==='pigblanket'&&this.pigState==='awake'){this.blanket.x=p.x;this.blanket.y=p.y;}if(this.kind==='giraffehat'&&['escape','bumped','lower'].includes(this.giraffeState)){this.hat.x=p.x;this.hat.y=p.y;}}}
 press(p){if(this.status!=='running')return;this.pointer=p??null;if(this.kind==='pigblanket'&&(this.pigState!=='awake'||p&&(Math.abs(p.x-this.blanket.x)>78||Math.abs(p.y-this.blanket.y)>53)))return;if(this.kind==='giraffehat'&&(this.giraffeState==='wear'||p&&Math.hypot(p.x-this.hat.x,p.y-this.hat.y)>55))return;this.held=true;}
 release(){this.held=false;}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.toastTimer-=dt;this.cooldown=Math.max(0,this.cooldown-dt);
  if(this.kind==='pigblanket'){
   if(this.pigState==='awake'){
    if(this.held&&!this.pointer){this.blanket.x+=(this.width*.61-this.blanket.x)*Math.min(1,dt*10);this.blanket.y+=(224-this.blanket.y)*Math.min(1,dt*10);}
    if(Math.abs(this.blanket.x-this.width*.61)<43&&Math.abs(this.blanket.y-224)<32)this.coverTimer+=dt;else this.coverTimer=Math.max(0,this.coverTimer-dt);
    if(this.coverTimer>.5){this.covered++;this.score+=10;this.pigState='warning';this.pigTimer=1.4;this.blanket.x=this.width*.61;this.blanket.y=224;this.held=false;this.events.push('warning');this.say('它开始憋气了……肚子鼓起来了！');}
   }else if(this.pigState==='warning'){this.pigTimer-=dt;if(this.pigTimer<=0){this.pigState='fart';this.pigTimer=1.35;this.blanket.vx=(this.random()-.5)*180;this.blanket.vy=-260;this.events.push('fart');this.say('噗！被子又飞了。等它落下，再盖。');}}else{this.pigTimer-=dt;this.blanket.x+=this.blanket.vx*dt;this.blanket.y+=this.blanket.vy*dt;this.blanket.vy+=320*dt;this.blanket.angle+=dt*2;if(this.pigTimer<=0)this.resetPig();}
  }else if(this.kind==='giraffehat'){
   this.dodgeClock=Math.max(0,this.dodgeClock-dt);
   if(this.held&&!this.pointer){this.hat.x+=(this.headX-this.hat.x)*Math.min(1,dt*10);this.hat.y+=(this.headY-23-this.hat.y)*Math.min(1,dt*10);}
   if(this.giraffeState==='escape'&&Math.hypot(this.hat.x-this.headX,this.hat.y-(this.headY-23))<33&&this.dodgeClock<=0){this.dodges++;this.headY=Math.max(55,this.headY-25);this.dodgeClock=.35;this.events.push('boing');this.say('帽子近一点，脖子长一点。');if(this.dodges>=5){this.giraffeState='bumped';this.giraffeTimer=.65;this.events.push('bonk');this.say('到天花板了，这回你别跑。');}}
   if(this.giraffeState==='bumped'){this.giraffeTimer-=dt;if(this.giraffeTimer<=0)this.giraffeState='lower';}
   if(this.giraffeState==='lower'){this.headY+=(183-this.headY)*Math.min(1,dt*3);if(Math.hypot(this.hat.x-this.headX,this.hat.y-(this.headY-23))<31){this.giraffeState='wear';this.giraffeTimer=1.5;this.hats++;this.score+=100;this.held=false;this.say('终于戴上了！它现在想换一顶。');this.events.push('chime');}}
   if(this.giraffeState==='wear'){this.hat.x=this.headX;this.hat.y=this.headY-23;this.giraffeTimer-=dt;if(this.giraffeTimer<=0){this.round++;this.resetHat();}}
  }
 }
 resize(old,width){const r=width/old;this.width=width;this.pointer=null;this.blanket.x*=r;this.hat.x*=r;this.headX*=r;}
}
