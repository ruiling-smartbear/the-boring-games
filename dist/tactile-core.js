import {clamp} from './core.js';

export const TACTILE_GAMES=['slime','noodles','magnet','mochi','rug','piano','brawl','magic','croc','hippo'];
export const TRICKS=[['大变活人','人还没来。'],['读心术','我猜你正在摸鱼。'],['消失的硬币','掉桌子底下了。'],['隔空取物','成功挪了两厘米。'],['帽子里的兔子','兔子请假，胡萝卜代班。'],['预言明天','明天还要上班。']];
export function crocTeeth(width){const gap=Math.min(48,(width-110)/6),left=width/2-gap*2.5;return Array.from({length:12},(_,i)=>({x:left+i%6*gap,y:i<6?155:246,r:Math.min(18,gap*.37)}));}
export const hippoMouth=g=>{const speed=1+Math.min(1,((g.hippoRound??1)-1)*.14);return{x:g.width*.72+Math.sin(g.t*1.1*speed)*g.width*.045,y:183+Math.sin(g.t*1.7*speed)*12,open:Math.sin(g.t*2*speed)>.2};};
export class TactileGame{
  constructor(kind,width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
  reset(){
    Object.assign(this,{status:'ready',t:0,score:0,held:false,shake:0,charge:0,events:[],particles:[],waves:[],popups:[],toast:'',toastTimer:0,hearts:5,inv:0,pointer:null,lastPointer:null,cooldown:0,round:1,pulses:[],stretch:0,folds:1,hits:0,mochiPower:0,mochiServe:0,impact:0,selected:0,grainTotal:0,washed:0,rugRound:1,trick:0,magicTimer:0,magicState:'idle',pianoIndex:0,notes:[],musicCues:[],lastNote:0,player:{x:this.width*.3,y:270,face:1,attack:0},directions:new Set(),brawlers:[],spawn:1,combo:0});
    this.nodes=Array.from({length:40},(_,i)=>{const a=i*Math.PI*2/40;return {x:this.width/2+Math.cos(a)*Math.min(160,this.width*.32),y:185+Math.sin(a)*91,vx:0,vy:0};});
    this.grains=Array.from({length:150},(_,i)=>({x:35+this.random()*(this.width-70),y:110+this.random()*195,vx:0,vy:0,seen:false,angle:i*2.4}));
    this.crocTeeth=crocTeeth(this.width);this.crocBad=Math.floor(this.random()*12);this.crocPressed=new Set();this.crocClosed=false;this.crocWait=0;this.hippoFood??='melon';this.pumpkinRing=0;this.melons=[];this.fed=0;this.melonsFed=0;this.pumpkinsCaught=0;this.splashes=0;this.chew=0;this.hippoRound=1;this.hippoFedThisRound=0;this.hippoCombo=0;this.hippoClear=0;if(this.kind==='hippo')this.hearts=3;
    this.dirt=Array.from({length:28*14},()=>true);
  }
  start(){this.reset();this.status='running';}
  say(text){this.toast=text;this.toastTimer=1.7;}
  burst(x,y,color,n=12){for(let i=0;i<n;i++)this.particles.push({x,y,vx:(this.random()-.5)*270,vy:-this.random()*200,life:.5+this.random()*.5,size:3+this.random()*6,color});}
  move(p){
    const previous=this.pointer;this.pointer=p;
    if(this.kind==='rug'&&this.held){if(previous){const d=Math.hypot(p.x-previous.x,p.y-previous.y);for(let i=0;i<=Math.ceil(d/12);i++){const f=i/Math.max(1,Math.ceil(d/12));this.scrub({x:previous.x+(p.x-previous.x)*f,y:previous.y+(p.y-previous.y)*f});}}else this.scrub(p);}
    if(this.kind==='slime'&&this.held&&previous){this.score+=Math.min(10,Math.hypot(p.x-previous.x,p.y-previous.y))*.035;}
  }
  press(p){
    if(this.status!=='running'||(this.kind==='hippo'&&this.melons.length>0))return;this.held=true;if(p)this.move(p);else this.pointer=null;
    if(this.kind==='croc'){
      if(this.crocClosed){if(this.crocWait>0)return;this.crocClosed=false;this.crocPressed.clear();this.crocBad=Math.floor(this.random()*12);this.round++;return;}
      const index=p?this.crocTeeth.findIndex(t=>Math.hypot(t.x-p.x,t.y-p.y)<t.r+9):this.crocTeeth.findIndex((_,i)=>!this.crocPressed.has(i));
      if(index<0||this.crocPressed.has(index))return;
      this.crocPressed.add(index);
      if(index===this.crocBad){this.crocClosed=true;this.crocWait=.65;this.events.push('bonk');this.shake=7;this.say('啪！这颗是机关牙。');}else{this.score+=5;this.events.push('key');}
    }
    if(this.kind==='hippo')this.charge=.15;
    if(this.kind==='slime'){const point=p??{x:this.width/2,y:100};this.selected=this.nodes.reduce((best,n,i)=>Math.hypot(n.x-point.x,n.y-point.y)<Math.hypot(this.nodes[best].x-point.x,this.nodes[best].y-point.y)?i:best,0);this.events.push('squish');}
    if(this.kind==='mochi')this.mochiPower=.18;
    if(this.kind==='rug')this.scrub(p??{x:this.width/2,y:180});
    if(this.kind==='piano')this.playKey(p?'Pointer':'Space',p?clamp(Math.floor((p.x-24)/(this.width-48)*14),0,13):undefined);
    if(this.kind==='magic'&&this.magicTimer<=0){this.magicState='building';this.magicTimer=1.1;this.events.push('magic');}
    if(this.kind==='brawl')this.punch();
  }
  release(){
    if(this.status==='running'&&this.held){
      if(this.kind==='noodles'&&this.stretch>.18){this.folds*=2;this.score+=this.folds*3;this.stretch=0;this.impact=.6;this.events.push('pluck');if(this.folds>=64){this.say('六十四根，下锅！');this.folds=1;this.round++;this.score+=100;this.burst(this.width/2,190,'#E5A623',24);}}
      if(this.kind==='mochi'){this.hits++;this.score+=Math.round(this.mochiPower*20)+5;this.impact=.5;this.events.push('thud');this.burst(this.width/2,230,'#F3E2B9',8);if(this.hits%10===0){this.round++;this.score+=60;this.mochiServe=1.8;this.events.push('chime');this.say('一份软乎乎年糕，出锅。');}this.mochiPower=0;}
      if(this.kind==='hippo'){
        const t=.58+this.charge*.3,from={x:this.width*.17,y:290},target=this.pointer??hippoMouth(this),gravity=560;
        this.melons.push({x:from.x,y:from.y,vx:(target.x-from.x)/t,vy:(target.y-from.y-.5*gravity*t*t)/t,angle:0,life:3,type:this.hippoFood});this.events.push('pluck');this.charge=0;
      }
      if(this.kind==='magnet')for(const g of this.grains)g.seen=false;
    }
    this.held=false;this.lastPointer=null;
  }
  scrub(p){
    const w=Math.min(510,this.width-54),left=(this.width-w)/2,top=72;
    let changed=0;
    for(let i=0;i<this.dirt.length;i++){if(!this.dirt[i])continue;const x=left+(i%28+.5)/28*w,y=top+(Math.floor(i/28)+.5)/14*229;if(Math.hypot(x-p.x,y-p.y)<30){this.dirt[i]=false;this.washed++;this.score++;changed++;}}
    if(changed&&this.cooldown<=0){this.events.push('brush');this.cooldown=.1;}
    if(this.washed>=this.dirt.length*.985){this.score+=100;this.rugRound++;this.dirt.fill(true);this.washed=0;this.say('洗干净了！再来一张。');this.burst(this.width/2,170,'#91CDB6',20);}
  }
  playKey(key,indexOverride){
    if(this.status!=='running')return;
    const code=[...String(key)].reduce((sum,c)=>sum+c.charCodeAt(0),0),index=indexOverride??code%14;
    this.score++;this.pianoIndex++;this.lastNote=index;
    this.notes.push({index,life:.8,angle:(code%9-4)*.1});
    this.musicCues.push({key,index,step:this.pianoIndex-1,...(/^(Digit|Numpad)[1-7]$/.test(key)?{degree:Number(key.at(-1))}:{})});
    if(this.notes.length>22)this.notes.shift();
  }
  keyDown(code){
    if(this.kind!=='brawl')return false;
    if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(code)){this.directions.add(code);return true;}
    if(['KeyJ','KeyK'].includes(code)){this.punch(code==='KeyK');return true;}return false;
  }
  keyUp(code){this.directions.delete(code);}
  punch(heavy=false){
    if(this.status!=='running'||this.cooldown>0)return;
    this.cooldown=heavy?.4:.2;this.player.attack=.18;this.events.push('bonk');
    for(const enemy of this.brawlers){
      if(enemy.out||Math.abs(enemy.x-this.player.x)>88||Math.sign(enemy.x-this.player.x)!==this.player.face)continue;
      enemy.hp-=heavy?2:1;enemy.vx=this.player.face*260;enemy.flash=.15;this.combo++;this.score+=10;
      this.burst(enemy.x,215,'#E5A623',9);
      if(enemy.hp<=0){enemy.out=true;enemy.vy=-220;enemy.life=.9;this.score+=30;}
      if(this.combo%6===0)this.say(`${this.combo} 连击！纸片飞起来。`);
    }
  }
  update(dt){
    if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.mochiServe=Math.max(0,this.mochiServe-dt);this.impact=Math.max(0,this.impact-dt);this.inv=Math.max(0,this.inv-dt);this.shake=Math.max(0,this.shake-dt*20);this.toastTimer-=dt;
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=320*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);
    for(const n of this.notes)n.life-=dt;this.notes=this.notes.filter(n=>n.life>0);
    this.crocWait=Math.max(0,this.crocWait-dt);this.chew=Math.max(0,this.chew-dt);this.pumpkinRing=Math.max(0,this.pumpkinRing-dt);this.hippoClear=Math.max(0,this.hippoClear-dt);
    if(this.kind==='hippo'){
      if(this.held)this.charge=Math.min(1,this.charge+dt);
      const mouth=hippoMouth(this);
      for(const m of this.melons){m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy+=560*dt;m.angle+=dt*5;m.life-=dt;
        if(m.life>0&&Math.abs(m.x-mouth.x)<(m.type==='pumpkin'?37:21)&&Math.abs(m.y-mouth.y)<(m.type==='pumpkin'?31:19)&&mouth.open){
          m.life=0;this.fed++;this.hippoFedThisRound++;this.hippoCombo++;if(m.type==='pumpkin')this.pumpkinsCaught++;else this.melonsFed++;this.score+=(m.type==='pumpkin'?15:40)+Math.min(20,Math.max(0,this.hippoCombo-1)*5);this.chew=1;if(m.type==='pumpkin')this.pumpkinRing=2.8;this.events.push(m.type!=='pumpkin'&&this.melonsFed%3===0?'quack':'squish');this.burst(m.x,m.y,m.type==='pumpkin'?'#edaa3e':'#f16e72',18);this.say(m.type==='pumpkin'?'套住了！李小姐：这是什么项圈？':this.melonsFed%3===0?'李小姐：嗝～':'李小姐：再来一块！');
          if(this.hippoFedThisRound>=8){this.hippoRound++;this.hippoFedThisRound=0;this.hearts=Math.min(3,this.hearts+1);this.score+=100;this.hippoClear=1.6;this.say('这一顿喂饱了！补一次机会，下一顿更挑。');this.events.push('chime');}
        }else if(m.life>0&&!mouth.open&&!m.blocked&&Math.abs(m.x-mouth.x)<42&&Math.abs(m.y-mouth.y)<31){m.blocked=true;m.vx=-Math.abs(m.vx)*.45;m.vy=-90;this.events.push('bonk');this.say('嘴还没张开！');}
        else if(m.life>0&&(m.y>320||m.x<-40||m.x>this.width+80)){
          m.life=0;this.splashes++;this.hearts--;this.hippoCombo=0;this.events.push('splash');this.burst(Math.max(15,Math.min(this.width-15,m.x)),318,'#68B7D4',12);
          this.say(this.hearts>0?'扑通！少一次机会。':'三次都喂进河里了，李小姐还饿着。');
          if(this.hearts<=0){this.status='over';this.held=false;this.events.push('hurt');break;}
        }
      }this.melons=this.melons.filter(m=>m.life>0);
    }
    if(this.kind==='slime')this.slime(dt);
    if(this.kind==='noodles'&&this.held){this.stretch=clamp(this.pointer?Math.abs(this.pointer.x-this.width/2)/Math.min(260,this.width*.42):this.stretch+dt*.85,.02,1);if(this.cooldown<=0){this.events.push('stretch');this.cooldown=.22;}}
    if(this.kind==='magnet')this.magnet(dt);
    if(this.kind==='mochi'&&this.held)this.mochiPower=Math.min(1,this.mochiPower+dt*.95);
    if(this.kind==='rug'&&this.held){const p=this.pointer??{x:this.width/2+Math.sin(this.t*2.2)*Math.min(210,this.width*.38),y:78+(this.t*43)%216};this.scrub(p);}
    if(this.kind==='magic'&&this.magicTimer>0){this.magicTimer-=dt;if(this.magicTimer<=0){this.magicState='reveal';this.score+=10;this.say(TRICKS[this.trick][1]);this.trick=(this.trick+1)%TRICKS.length;this.events.push('pluck');this.burst(this.width/2,190,'#E5A623',12);}}
    if(this.kind==='brawl')this.brawl(dt);
  }
  slime(dt){
    const radius=Math.min(160,this.width*.32),target=this.pointer??{x:this.width/2+Math.sin(this.t*2)*130,y:105+Math.sin(this.t*3)*45};
    for(let sub=0;sub<3;sub++)for(let i=0;i<this.nodes.length;i++){
      const n=this.nodes[i],a=i*Math.PI*2/this.nodes.length,rest={x:this.width/2+Math.cos(a)*radius,y:185+Math.sin(a)*91};
      const distance=Math.min(Math.abs(i-this.selected),this.nodes.length-Math.abs(i-this.selected)),influence=this.held?Math.exp(-distance*distance/30):0;
      const x=rest.x+(clamp(target.x,35,this.width-35)-rest.x)*influence*.85,y=rest.y+(clamp(target.y,55,305)-rest.y)*influence*.85;
      n.vx+=(x-n.x)*32*dt/3;n.vy+=(y-n.y)*32*dt/3;n.vx*=Math.exp(-dt*10/3);n.vy*=Math.exp(-dt*10/3);n.x+=n.vx*dt/3;n.y+=n.vy*dt/3;
    }
    if(this.held&&!this.pointer)this.score+=dt*3;
    if(this.held&&this.cooldown<=0){this.events.push('squish');this.cooldown=.3;}
  }
  magnet(dt){
    const target=this.pointer??{x:this.width/2+Math.sin(this.t*1.4)*Math.min(190,this.width*.3),y:175+Math.sin(this.t*2)*65};
    for(const [i,g]of this.grains.entries()){
      if(this.held){const angle=i*2.4,r=5+Math.sqrt(i)*1.9,tx=target.x+Math.cos(angle)*r,ty=target.y+Math.sin(angle)*r;g.vx+=(tx-g.x)*dt*25;g.vy+=(ty-g.y)*dt*25;g.vx*=Math.exp(-dt*8);g.vy*=Math.exp(-dt*8);if(!g.seen&&Math.hypot(g.x-target.x,g.y-target.y)<35){g.seen=true;this.grainTotal++;this.score++;if(this.cooldown<=0){this.events.push('grain');this.cooldown=.12;}}}
      else{g.vy+=250*dt;g.vx*=Math.exp(-dt*3);}
      g.x=clamp(g.x+g.vx*dt,25,this.width-25);g.y+=g.vy*dt;if(g.y>313){g.y=313;g.vy*=-.12;}if(g.y<55){g.y=55;g.vy=0;}
    }
  }
  brawl(dt){
    const p=this.player;p.attack=Math.max(0,p.attack-dt);let direction=(this.directions.has('ArrowRight')||this.directions.has('KeyD')?1:0)-(this.directions.has('ArrowLeft')||this.directions.has('KeyA')?1:0);
    if(this.held&&this.pointer&&Math.abs(this.pointer.x-p.x)>65)direction=Math.sign(this.pointer.x-p.x);
    if(this.held&&this.pointer&&Math.abs(this.pointer.x-p.x)>8)p.face=Math.sign(this.pointer.x-p.x);
    if(direction){p.face=direction;p.x=clamp(p.x+direction*180*dt,35,this.width-35);}
    if(this.held)this.punch();this.spawn-=dt;
    if(this.spawn<=0){const side=this.random()>.5;this.brawlers.push({x:side?this.width+25:-25,y:270,hp:2+Math.floor(this.round/3),vx:0,vy:0,flash:0,attack:1,color:['#68B7D4','#EF6D5A','#91CDB6'][Math.floor(this.random()*3)]});this.spawn=Math.max(.8,2.2-this.round*.08);}
    for(const e of this.brawlers){e.flash=Math.max(0,e.flash-dt);e.attack-=dt;if(e.out){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=500*dt;e.life-=dt;continue;}e.x+=e.vx*dt;e.vx*=Math.exp(-dt*9);const distance=p.x-e.x;if(Math.abs(distance)>38)e.x+=Math.sign(distance)*60*dt;else if(e.attack<=0&&this.inv<=0){this.hearts--;this.inv=.9;e.attack=1.5;this.events.push('bonk');this.shake=4;if(this.hearts<=0){this.status='over';this.held=false;}}}
    this.brawlers=this.brawlers.filter(e=>!e.out||e.life>0);this.round=Math.floor(this.score/300)+1;
  }
}
