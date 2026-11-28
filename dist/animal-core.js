import {clamp} from './core.js';

export const ANIMAL_GAMES=['capybara','pouch','alpaca','seal','hamster'];
export const POUCH_ITEMS=[
  {icon:'🩴',name:'一只拖鞋',short:'拖鞋',line:'另一只呢？袋鼠说不知道。'},
  {icon:'🌙',name:'一整个月亮',short:'月亮',line:'今晚的月亮先借我用一下。'},
  {icon:'🦘',name:'另一只袋鼠',short:'袋鼠',line:'袋鼠里面还有袋鼠。'},
  {icon:'🍉',name:'半个西瓜',short:'西瓜',line:'李小姐在隔壁等这个。'},
  {icon:'🧻',name:'一卷厕纸',short:'厕纸',line:'出门在外，有备无患。'},
  {icon:'🦆',name:'嘎嘎叫的鸭',short:'鸭子',line:'嘎。它只说了一个字。'},
  {icon:'🧱',name:'一块砖',short:'砖头',line:'随身带块砖，很合理吧。'},
  {icon:'🍜',name:'一碗热拉面',short:'拉面',line:'怎么还冒着热气？'},
  {icon:'🛸',name:'迷你飞碟',short:'飞碟',line:'乘客要求立刻退票。'},
  {icon:'🧦',name:'神秘臭袜子',short:'臭袜子',line:'袋鼠自己也后退了半步。'},
  {icon:'🥦',name:'一棵西兰花',short:'西兰花',line:'它说这是一棵小树。'},
  {icon:'🦛',name:'口袋李小姐',short:'李小姐',line:'请勿往袋子里扔南瓜。'}
];
export function pouchButtons(width){const gap=10,w=Math.min(178,(width-48-gap*2)/3),left=(width-w*3-gap*2)/2;return Array.from({length:3},(_,i)=>({x:left+i*(w+gap),y:280,w,h:64}));}
export const alpacaMouth=g=>({x:g.width*.23+33,y:165});
export function stableTower(stack){
  let mass=0,moment=0;
  for(let i=stack.length-1;i>0;i--){
    const lower=stack[i-1],upper=stack[i];mass+=upper.w;moment+=upper.x*upper.w;
    const center=moment/mass,left=Math.max(lower.x-lower.w/2,upper.x-upper.w/2)+5,right=Math.min(lower.x+lower.w/2,upper.x+upper.w/2)-5;
    if(left>=right||center<left||center>right)return false;
  }
  return true;
}
export class AnimalGame{
  constructor(kind,width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
  reset(){
    Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,round:1,cooldown:0});
    if(this.kind==='pouch'){this.guesses=0;this.correct=0;this.pouchFinish=0;this.pouchCursor=0;this.newPouch();}
    if(this.kind==='capybara'){
      this.stack=[{x:this.width/2,y:301,w:100,h:36,face:1}];this.height=1;this.score=1;this.perfects=0;this.camera=0;this.wobble=0;this.towerState='moving';this.fallClock=0;this.newCapy();
    }
    if(this.kind==='alpaca'){this.bubbles=[];this.clouds=[];this.popped=0;this.hair=0;this.cloudClock=0;for(let i=0;i<6;i++)this.newCloud();}
    if(this.kind==='seal'){this.caught=0;this.stolen=0;this.avoided=0;this.bestReaction=null;this.sealState='wait';this.sealTimer=.8+this.random()*1.3;this.bait='fish';this.reaction=0;}
    if(this.kind==='hamster'){this.cheeks=[0,0];this.stored=0;this.flights=0;this.hamsterState='stuff';this.hamsterTimer=0;this.feedClock=0;this.lean=1;}
  }
  start(){this.reset();this.status='running';}
  say(text){this.toast=text;this.toastTimer=1.9;}
  burst(x,y,color,n=16){for(let i=0;i<n;i++)this.particles.push({x,y,vx:(this.random()-.5)*260,vy:-70-this.random()*180,life:.6+this.random()*.5,size:3+this.random()*5,color});}
  move(p){this.pointer=p;}
  press(p){
    if(this.status!=='running')return;
    if(p)this.move(p);else this.pointer=null;
    if(this.kind==='pouch'){
      if(this.pouchState==='reveal'){if(this.guesses>=15)return;this.round++;this.newPouch();return;}
      const buttons=pouchButtons(this.width),index=p?buttons.findIndex(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h):this.pouchCursor;
      this.guess(index);return;
    }
    if(this.kind==='capybara'){
      if(this.towerState==='moving'){this.towerState='dropping';this.mover.vy=0;this.events.push('drop');}return;
    }
    if(this.kind==='seal'){this.grabFish();return;}
    if(this.held)return;this.held=true;
    if(this.kind==='alpaca'&&this.cooldown<=0)this.charge=.07;
    if(this.kind==='hamster')this.feed();
  }
  release(){
    if(this.status==='running'&&this.held){
      if(this.kind==='alpaca'&&this.charge>0){
        const mouth=alpacaMouth(this),target=this.pointer??{x:this.width*.8,y:155},dx=Math.max(40,target.x-mouth.x),dy=target.y-mouth.y,length=Math.hypot(dx,dy),speed=330+this.charge*130;
        this.bubbles.push({x:mouth.x,y:mouth.y,vx:dx/length*speed,vy:dy/length*speed,r:12+this.charge*43,life:5});
        this.events.push('bubble');this.cooldown=.15;
      }
      if(this.kind==='hamster'&&this.hamsterState==='stuff'&&this.cheeks[0]+this.cheeks[1]>0){this.hamsterState='bank';this.hamsterTimer=.65;this.events.push('squish');}
    }
    this.held=false;this.charge=0;
  }
  keyDown(code){
    if(this.kind!=='pouch')return false;
    if(['Digit1','Digit2','Digit3'].includes(code)){this.guess(Number(code.slice(-1))-1);return true;}
    if(['ArrowLeft','ArrowRight'].includes(code)){this.pouchCursor=(this.pouchCursor+(code==='ArrowRight'?1:2))%3;return true;}
    return false;
  }
  newPouch(){
    // Shuffle only the suggestions. The actual reveal is a separate uniform draw
    // after a guess: no timing, choice, score, streak or pity adjustment.
    const pool=POUCH_ITEMS.map((_,i)=>i);
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    this.options=pool.slice(0,3);this.pouchState='guess';this.pouchTimer=0;this.pouchChoice=-1;this.pouchResult=-1;this.pouchCursor=0;
  }
  guess(index){
    if(this.status!=='running'||this.pouchState!=='guess'||index<0||index>2)return;
    this.pouchChoice=index;this.pouchState='shake';this.pouchTimer=.72;this.events.push('rattle');
  }
  newCapy(){
    const top=this.stack[this.stack.length-1],side=this.random()>.5,speed=(110+Math.min(135,this.height*6))*this.width/600;this.mover={x:this.width*(side?.2:.8),y:top.y-111,w:100,h:36,vx:(side?1:-1)*speed,vy:0,face:this.height%2?1:-1};
  }
  landCapy(){
    const top=this.stack[this.stack.length-1],block={...this.mover,y:top.y-36};
    const perfect=Math.abs(block.x-top.x)<7;if(perfect)block.x=top.x;
    if(!stableTower([...this.stack,block])){
      this.towerState='falling';this.fallClock=1.3;this.mover={...block,vx:Math.sign(block.x-top.x||1)*140,vy:-80};this.shake=5;this.say('歪了歪了！大家下水泡澡。');this.events.push('splash');return;
    }
    this.stack.push(block);this.height++;this.score=this.height;this.wobble=Math.min(.13,Math.abs(block.x-top.x)*.004);
    if(perfect){this.perfects++;this.say(this.height%5===0?'叠这么高，还是面无表情。':'严丝合缝，情绪稳定。');this.events.push('chime');}else this.events.push('thud');
    this.towerState='moving';this.newCapy();
  }
  newCloud(){this.clouds.push({x:this.width*(.53+this.random()*.36),y:95+this.random()*168,r:21+this.random()*10,phase:this.random()*6,label:['烦','累','困','急','班味'][Math.floor(this.random()*5)],dead:false});}
  grabFish(){
    if(this.status!=='running'||this.cooldown>0)return;this.cooldown=.17;
    if(this.sealState==='fish'){
      this.sealState='result';this.sealTimer=.85;
      if(this.bait==='rotten'){this.sealState='sick';this.status='over';this.held=false;this.say('烂鱼下肚，饭局结束。');this.events.push('hurt');}
      else if(this.bait==='sock'){this.say('抢到一只袜子。海豹笑出声。');this.events.push('quack');this.shake=2;}
      else{this.caught++;this.score+=20;const reaction=Math.round(this.reaction*1000);this.bestReaction=Math.min(this.bestReaction??Infinity,reaction);this.say(`${reaction} 毫秒！海豹：我鱼呢？`);this.events.push('chime');this.burst(this.width*.5,215,'#f4c764');}
    }else if(this.sealState==='wait'){this.sealTimer=Math.max(.35,this.sealTimer);this.say('还没上菜！你先把手缩回去。');this.events.push('key');}
  }
  feed(){
    if(this.hamsterState!=='stuff'||this.feedClock>0)return;
    const side=this.pointer?(this.pointer.x<this.width/2?0:1):(this.cheeks[0]<=this.cheeks[1]?0:1);
    this.cheeks[side]++;this.score++;this.feedClock=.1;this.events.push('nibble');
    if(this.cheeks[0]+this.cheeks[1]>=20){this.hamsterState='launch';this.hamsterTimer=1.35;this.lean=this.cheeks[1]>=this.cheeks[0]?1:-1;this.events.push('boing');this.say('仓鼠：我只是想多带点！');this.shake=3;}
  }
  resize(old,width){
    const ratio=width/old;this.width=width;this.pointer=null;
    for(const b of this.stack??[])b.x=width/2+(b.x-old/2)*ratio;
    if(this.mover)this.mover.x*=ratio;
    for(const b of this.bubbles??[])b.x*=ratio;
    for(const cloud of this.clouds??[])cloud.x*=ratio;
  }
  update(dt){
    if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.toastTimer-=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.shake=Math.max(0,this.shake-dt*20);
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=310*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);
    if(this.kind==='pouch'&&this.pouchState==='reveal'&&this.guesses>=15){this.pouchFinish-=dt;if(this.pouchFinish<=0){this.status='over';return;}}
    if(this.kind==='pouch'&&this.pouchState==='shake'){
      this.pouchTimer-=dt;if(this.pouchTimer<=0){this.pouchResult=Math.floor(this.random()*3);this.guesses++;const won=this.pouchResult===this.pouchChoice;this.correct+=Number(won);this.score+=won?20:0;this.pouchState='reveal';this.pouchFinish=this.guesses>=15?1.5:0;this.say(won?'猜对了':'猜错了');this.events.push(won?'chime':'boing');this.burst(this.width/2,160,'#e5aa59',22);}
    }
    if(this.kind==='capybara'){
      const top=this.stack[this.stack.length-1];this.camera+=(Math.max(0,165-top.y)-this.camera)*Math.min(1,dt*6);this.wobble*=Math.exp(-dt*3);
      if(this.towerState==='moving'){this.mover.x+=this.mover.vx*dt;const margin=62;if(this.mover.x<margin||this.mover.x>this.width-margin){this.mover.x=clamp(this.mover.x,margin,this.width-margin);this.mover.vx*=-1;}}
      if(this.towerState==='dropping'){this.mover.vy+=620*dt;this.mover.y+=this.mover.vy*dt;if(this.mover.y>=top.y-36)this.landCapy();}
      if(this.towerState==='falling'){this.fallClock-=dt;this.mover.x+=this.mover.vx*dt;this.mover.y+=this.mover.vy*dt;this.mover.vy+=600*dt;if(this.fallClock<=0){this.status='over';this.held=false;}}
    }
    if(this.kind==='alpaca'){
      this.hair=Math.max(0,this.hair-dt);
      if(this.held&&this.cooldown<=0){this.charge+=dt*.85;if(this.charge>1.3){this.charge=0;this.held=false;this.hair=2.5;this.score+=2;this.shake=5;this.events.push('pop');const m=alpacaMouth(this);this.burst(m.x,m.y,'#ec9bc1',28);this.say('吹过头了，给自己烫了个头。');}}
      for(const b of this.bubbles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy-=12*dt;b.life-=dt;if(b.y<50){b.y=50;b.vy=Math.abs(b.vy)*.6;}
        for(const cloud of this.clouds){const y=cloud.y+Math.sin(this.t*1.4+cloud.phase)*8;if(!cloud.dead&&Math.hypot(b.x-cloud.x,b.y-y)<b.r+cloud.r){cloud.dead=true;this.popped++;this.score+=15;this.events.push('pop');this.burst(cloud.x,y,'#b6dfe9',12);}}
      }
      this.bubbles=this.bubbles.filter(b=>b.life>0&&b.x<this.width+b.r&&b.y<380);this.clouds=this.clouds.filter(c=>!c.dead);this.cloudClock-=dt;
      if(this.clouds.length<6&&this.cloudClock<=0){this.newCloud();this.cloudClock=.45;}
    }
    if(this.kind==='seal'){
      this.sealTimer-=dt;
      if(this.sealState==='fish')this.reaction+=dt;
      if(this.sealTimer<=0){
        if(this.sealState==='wait'){this.sealState='fish';const roll=this.random();this.bait=roll<.25?'rotten':roll<.37?'sock':'fish';this.reaction=0;this.sealTimer=Math.max(.32,.85-this.caught*.014);this.events.push('drop');}
        else if(this.sealState==='fish'){this.stolen++;this.sealState='stolen';this.sealTimer=.8;if(this.bait==='rotten')this.avoided++;this.say(this.bait==='rotten'?'没抢就对了！海豹：yue……':this.bait==='sock'?'海豹把袜子叼走了。它也没看清。':'慢半拍，鱼已经进海豹肚子了。');this.events.push(this.bait==='rotten'?'quack':'nibble');}
        else{this.sealState='wait';this.sealTimer=.65+this.random()*1.7;this.round++;}
      }
    }
    if(this.kind==='hamster'){
      this.feedClock=Math.max(0,this.feedClock-dt);
      if(this.hamsterState==='stuff'){if(this.held)this.feed();}
      else{this.hamsterTimer-=dt;if(this.hamsterTimer<=0){const total=this.cheeks[0]+this.cheeks[1];this.stored+=total;this.score+=total*2+(this.hamsterState==='launch'?50:0);if(this.hamsterState==='launch'){this.flights++;this.burst(this.width/2,190,'#dfae5a',26);this.events.push('splash');this.say('落地了，瓜子一粒没少。');}this.cheeks=[0,0];this.hamsterState='stuff';this.round++;}}
    }
  }
}
