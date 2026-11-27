import {FISH_TYPES} from './fish-types.js';
import {seaStage,SEA_BOSSES} from './sea.js';
export const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
export const hit = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
export class Game {
  constructor(kind='bird',width=960,random=Math.random) { this.kind=kind;this.width=width;this.random=random;this.reset(); }
  reset(){Object.assign(this,{status:'ready',t:0,score:0,y:this.kind==='dino'?290:180,v:0,held:false,charge:0,cooldown:0,spawn:1.1,shots:0,nextBoss:22,boss:null,sea:0,transition:0,bite:0,bites:[],popups:[],hearts:3,inv:0,foods:0,jumps:0,combo:0,comboTimer:0,shake:0,toast:'',toastTimer:0,obstacles:[],bullets:[],bubbles:[],particles:[],waves:[],events:[]});}
  start(){this.reset();this.status='running';if(this.kind==='bird')this.v=-220;}
  say(text){this.toast=text;this.toastTimer=2.1;this.events.push('notice');}
  press(){if(this.status!=='running')return;this.held=true;if(this.kind==='bird'){this.v=-300;this.events.push('flap');}if(this.kind==='dino'&&this.y>=289){this.v=-590;this.jumps++;this.events.push('jump');if(this.jumps%3===0){this.blast(105,265,260);this.say('阿——嚏！');}}}
  release(){if(this.status!=='running'){this.held=false;return;}if(this.kind==='bird'&&this.charge>=.32&&this.cooldown<=0){const power=clamp(this.charge/.85,.45,1);this.blast(105,this.y,200+power*130);this.cooldown=2.4;this.v=-200;this.say('柱子今天不上班。');}this.held=false;this.charge=0;}
  blast(x,y,r){this.waves.push({x,y,r:5,max:r,life:.5});this.shake=10;this.events.push('blast');let smashed=0;for(const o of this.obstacles){if(o.dead||Math.abs(o.x-x)>r||o.x<x-60)continue;if(this.kind==='bird'){o.dead=true;smashed++;for(const py of [o.gap-100,o.gap+100])this.burst(o.x+20,py,'#748e78',20);this.score+=2;}else if(o.type==='cactus'){o.dead=true;this.score+=15;this.burst(o.x,o.y,'#66836c',16);}}if(smashed){this.comboTimer=3;this.combo+=smashed;this.score+=Math.max(0,this.combo-1);this.say(this.combo>1?`${this.combo} 连拆！`:'拆掉了！');}}
  burst(x,y,color,n=12){for(let i=0;i<n;i++)this.particles.push({x,y,vx:(this.random()-.5)*400,vy:-this.random()*240-50,life:.65+this.random()*.5,color,size:3+this.random()*7});}
  hurt(){if(this.inv>0)return;this.hearts--;this.inv=1.8;this.shake=8;this.burst(95,this.y,'#7398a3');this.events.push('hurt');if(this.hearts<=0)this.end();else this.say('还有 '+this.hearts+' 口气。');}
  end(){if(this.status!=='running')return;this.status='over';this.held=false;this.charge=0;this.events.push('over');this.burst(100,this.y-10,this.kind==='bird'?'#c6a249':'#6e8a70',20);}
  update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.transition=Math.max(0,this.transition-dt);this.bite=Math.max(0,this.bite-dt);for(const b of this.bites)b.life-=dt;this.bites=this.bites.filter(b=>b.life>0);for(const p of this.popups){p.life-=dt;p.y-=26*dt;}this.popups=this.popups.filter(p=>p.life>0);this.cooldown=Math.max(0,this.cooldown-dt);this.inv=Math.max(0,this.inv-dt);this.shake=Math.max(0,this.shake-dt*35);this.toastTimer-=dt;this.comboTimer-=dt;if(this.comboTimer<=0)this.combo=0;this.spawn-=dt;
    if(this.kind==='bird')this.bird(dt);else if(this.kind==='dino')this.dino(dt);else this.shark(dt);
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=650*dt;p.life-=dt;}
    this.particles=this.particles.filter(p=>p.life>0);for(const w of this.waves){w.r+=(w.max-w.r)*dt*10;w.life-=dt;}this.waves=this.waves.filter(w=>w.life>0);this.obstacles=this.obstacles.filter(o=>!o.dead&&o.x>-100);
  }
  bird(dt){if(this.held&&this.cooldown<=0){this.charge=Math.min(1.1,this.charge+dt);this.v=Math.min(this.v+650*dt,65);}else this.v+=880*dt;this.y+=this.v*dt;const speed=Math.min(215,150+this.t*.45);
    if(this.spawn<=0){this.obstacles.push({type:'pipe',x:this.width+40,w:46,gap:135+this.random()*90,passed:false});this.spawn=1.65;}
    const p={x:87,y:this.y-11,w:26,h:22};for(const o of this.obstacles){o.x-=speed*dt;if(o.dead)continue;if(!o.passed&&o.x+o.w<83){o.passed=true;this.score++;this.events.push('point');}const gap=158; if(hit(p,{x:o.x,y:0,w:o.w,h:o.gap-gap/2})||hit(p,{x:o.x,y:o.gap+gap/2,w:o.w,h:360-o.gap-gap/2}))this.end();}if(this.y<13||this.y>318)this.end();
  }
  dino(dt){this.score+=dt*10;this.v+=1750*dt;this.y=Math.min(290,this.y+this.v*dt);if(this.y>=290)this.v=0;const speed=Math.min(420,245+this.t*1.3);if(this.spawn<=0){const tall=this.random()>.55;this.obstacles.push({type:'cactus',x:this.width+25,y:290-(tall?57:39),w:tall?24:34,h:tall?57:39});this.spawn=1.1+this.random()*.6;}
    for(const o of this.obstacles){o.x-=speed*dt;if(!o.dead&&hit({x:87,y:this.y-40,w:23,h:38},{x:o.x+4,y:o.y+3,w:o.w-8,h:o.h-3}))this.end();}
  }
  spawnBoss(){
    const kind=seaStage(this.sea).boss,config=SEA_BOSSES[kind];
    const hp=config.hp+Math.min(8,Math.floor(this.sea/3)*2);
    this.boss={kind,hp,max:hp,x:this.width+70,y:170,clock:2,warn:0,target:170,hit:0};
    this.obstacles=[];this.bullets=[];this.say('前方：'+config.name);
  }
  bossAttack(b){
    const kind=SEA_BOSSES[b.kind].attack;
    const positions=kind==='ink'?[b.target-27,b.target+27]:[b.target];
    for(const y of positions)this.bullets.push({type:kind,x:b.x-32,y,baseY:y,age:0,w:kind==='thorn'?13:20,h:kind==='thorn'?13:20,speed:kind==='shell'?155:175});
  }
  shark(dt){
    this.score+=dt*3;this.v=clamp(this.v+(this.held?-610:360)*dt,-215,205);
    this.y=clamp(this.y+this.v*dt,25,321);
    if(this.y<=25||this.y>=321){this.hurt();this.v=this.y<40?90:-90;}
    if(this.status!=='running')return;
    const speed=165+Math.min(25,this.sea*4);
    const player={x:77,y:this.y-12,w:48+Math.min(28,this.foods*2),h:24};
    this.shots-=dt;
    if(this.shots<=0){this.bubbles.push({x:135,y:this.y});this.shots=.34;}
    if(!this.boss&&this.t>=this.nextBoss)this.spawnBoss();
    if(this.boss){
      const b=this.boss,config=SEA_BOSSES[b.kind];
      b.x=Math.max(this.width-80,b.x-110*dt);
      b.y=170+Math.sin(this.t*(b.kind==='crab'?.8:1.2))*80;
      b.hit=Math.max(0,b.hit-dt);
      if(b.warn>0){b.warn=Math.max(0,b.warn-dt);if(b.warn===0)this.bossAttack(b);}
      b.clock-=dt;
      if(b.clock<=0){b.warn=.8;b.target=clamp(this.y,55,295);b.clock=config.interval;}
      for(const bubble of this.bubbles){
        if(Math.abs(bubble.x-b.x)<40&&Math.abs(bubble.y-b.y)<48){
          b.hp--;b.hit=.12;bubble.x=this.width+100;
          this.burst(b.x-25,bubble.y,config.color,3);this.events.push('point');
        }
      }
      if(b.hp<=0){
        this.score+=150;this.burst(b.x,b.y,config.color,36);
        this.popups.push({x:b.x,y:b.y-30,text:'+150',life:1.2});
        this.boss=null;this.bullets=[];this.sea++;this.transition=2;
        this.nextBoss=this.t+22;this.spawn=1.2;
        // Recover one life after a boss so longer runs stay relaxed.
        this.hearts=Math.min(3,this.hearts+1);
        this.say(config.defeat+' 进入'+seaStage(this.sea).name);this.events.push('blast');
      }
    }else if(this.spawn<=0){
      const food=this.random()>.3;
      const species=food?Math.min(FISH_TYPES.length-1,Math.floor(this.random()*FISH_TYPES.length)):null;
      const top=this.random()>.5;
      this.obstacles.push({type:food?'fish':'rock',species,x:this.width+30,y:food?65+this.random()*220:(top?18:298),w:food?23:40,h:food?17:50,top});
      this.spawn=.85+this.random()*.55;
    }
    for(const o of this.obstacles){
      o.x-=speed*dt;
      if(o.dead||!hit(player,{x:o.x,y:o.y-10,w:o.w,h:o.h}))continue;
      o.dead=true;
      if(o.type==='fish'){
        this.score+=20;this.foods++;this.bite=.25;
        this.bites.push({x:o.x+10,y:o.y,species:o.species??0,life:.28});
        this.popups.push({x:140,y:this.y-23,text:'+20',life:.8});
        const color=FISH_TYPES[o.species??0]?.color??'#ffdd7d';
        this.burst(134,this.y,color,12);this.burst(134,this.y,'#e2fbff',6);
        this.waves.push({x:133,y:this.y,r:4,max:36,life:.3});
        this.events.push('eat');if(this.foods%5===0)this.say('啊呜！再吃一口。');
      }else this.hurt();
    }
    for(const b of this.bullets){
      b.x-=b.speed*dt;b.age+=dt;
      if(b.type==='shell')b.y=b.baseY+Math.sin(b.age*5)*25;
      if(hit(player,{x:b.x-b.w/2,y:b.y-b.h/2,w:b.w,h:b.h})){b.x=-100;this.hurt();}
    }
    this.bullets=this.bullets.filter(b=>b.x>-20);
    for(const b of this.bubbles)b.x+=410*dt;
    this.bubbles=this.bubbles.filter(b=>b.x<this.width+30);
  }
}
