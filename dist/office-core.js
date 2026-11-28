import {clamp} from './core.js';

export const OFFICE_GAMES=['slack','brag','monkey','wrap','duck','keys','fruit','merge','pins'];
export const BOASTS=['明天上市','年薪百万','行业第一','改变世界','十倍增长','马上加薪','五分钟搞定','下个独角兽','工资下次一定','团队就是家人','格局打开一点','饼是零卡的','融资在路上了','先干再说','对标宇宙第一','这需求很简单','我有个小想法','加班就是福利','年底人人分红','AI会自己写','下周就财务自由','先别谈钱'];
export const BRAG_SHAPES=['cow','speech','burst','pancake','round'];
export const FRUITS=[{art:'fruit-watermelon',color:'#fb7891',name:'西瓜'},{art:'fruit-orange',color:'#ffbd56',name:'橙子'},{art:'fruit-strawberry',color:'#fa738a',name:'草莓'}];
export const MERGE_RADII=[12,16,21,27,34,43,55];
export function keyboardLayout(width){
  const unit=Math.min(71,(width-32)/10),gap=5,left=width/2-unit*5;
  const keys=[];for(const [row,chars]of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].entries())for(const [col,char]of [...chars].entries())keys.push({label:char,x:left+(10-chars.length)*unit/2+col*unit,y:83+row*53,w:unit-gap,h:43,pulse:0});
  keys.push({label:'下班！',x:width/2-unit*3,y:251,w:unit*6-gap,h:43,pulse:0});return keys;
}
export function wrapLayout(width){
  const columns=clamp(Math.floor((width-32)/72),5,12),spacing=Math.min(72,(width-32)/columns);
  return Array.from({length:columns*4},(_,i)=>({x:width/2+(i%columns-(columns-1)/2)*spacing,y:84+Math.floor(i/columns)*65,r:Math.min(25,spacing*.39),popped:false,pulse:0}));
}
function segmentHit(x1,y1,x2,y2,b){
  const dx=x2-x1,dy=y2-y1,length=dx*dx+dy*dy;
  const t=length?clamp(((b.x-x1)*dx+(b.y-y1)*dy)/length,0,1):0;
  return Math.hypot(x1+dx*t-b.x,y1+dy*t-b.y)<b.r+3;
}
export class OfficeGame{
  constructor(kind,width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
  reset(){
    Object.assign(this,{status:'ready',t:0,score:0,held:false,shake:0,charge:0,events:[],particles:[],waves:[],popups:[],toast:'',toastTimer:0,hearts:this.kind==='monkey'?5:3,inv:0,round:1,combo:0,comboTime:0,popped:0,balloons:[],bigCow:null,cowPopped:0,darts:[],spawn:.3,shot:0,aim:{x:this.width*.7,y:120},pointer:null,keyboardAim:true,bossPhase:'away',phaseClock:3,suspicion:0,fishProgress:0,slackSeconds:0,chomp:0,sheet:1,reload:0,cells:wrapLayout(this.width),wrapMode:this.wrapMode??'classic',popQueue:[],squeeze:0,duckBounce:0,duckCount:0,miniDucks:[],keys:keyboardLayout(this.width),fruitMode:this.fruitMode??'classic',fruits:[],cuts:[],sliceTrail:[],lastSlice:null,mergeBalls:[],mergeNext:0,mergeX:this.width/2,mergeDanger:0,melonCount:0,wheel:0,pins:[0,Math.PI],pinsLeft:6,pinShots:[],wheelDirection:1});
  }
  start(){
    this.reset();this.status='running';
    if(this.kind==='brag')this.balloons=Array.from({length:3},(_,i)=>({x:this.width*(.24+i*.2),y:125+(i%2)*55,r:42,color:['#f9a4b7','#a4d6ee','#ffce72'][i],shape:BRAG_SHAPES[i],label:BOASTS[[0,5,2][i]],speed:25,phase:i,age:1.5}));
    if(this.kind==='monkey')this.balloons=Array.from({length:5},(_,i)=>({x:this.width*(.35+i*.11),y:125+(i%2)*43,r:23,color:['#ff7e87','#73cde0','#b2db85','#bda8e8','#ffb46f'][i],speed:33,phase:i,age:0,hp:1,tough:false}));
    if(this.kind==='fruit')for(let i=0;i<3;i++)this.launchFruit(this.width*(.25+i*.25),285);
  }
  move(point){
    this.pointer=point;
    if(this.kind==='monkey'){this.aim={x:Math.max(110,point.x),y:point.y};this.keyboardAim=false;}
    if(this.kind==='wrap'&&this.held)this.popWrap(point);
    if(this.kind==='fruit'&&this.held){if(this.lastSlice)this.slice(this.lastSlice,point);this.lastSlice=point;this.sliceTrail.push({...point,life:.2});}
    if(this.kind==='merge'){const bounds=this.mergeBounds();this.mergeX=clamp(point.x,bounds.left+60,bounds.right-60);}
  }
  press(point){
    if(this.status!=='running')return;
    this.held=true;
    if(point)this.move(point);
    if(this.kind==='brag')this.popBoast(point);
    if(this.kind==='monkey'){this.keyboardAim=!point;this.fire();}
    if(this.kind==='wrap'){this.pointer=point??null;this.popWrap(point);this.shot=.1;}
    if(this.kind==='duck')this.squeeze=Math.max(.2,this.squeeze);
    if(this.kind==='keys'){this.tapKey(point);this.shot=.1;}
    if(this.kind==='fruit'){this.pointer=point??null;this.lastSlice=point??null;if(point)this.slice(point,point);else this.autoSlice();this.shot=.2;}
    if(this.kind==='merge')this.dropFruit();
    if(this.kind==='pins'&&this.shot<=0&&this.pinsLeft>0){this.pinShots.push({y:330});this.shot=.2;}
  }
  release(){if(this.kind==='duck'&&this.status==='running'&&this.held)this.releaseDuck();this.held=false;this.lastSlice=null;}
  say(text){this.toast=text;this.toastTimer=1.6;}
  burst(x,y,color,count=12){
    for(let i=0;i<count;i++)this.particles.push({x,y,vx:(this.random()-.5)*330,vy:(this.random()-.8)*280,life:.4+this.random()*.45,size:3+this.random()*6,color});
  }
  popup(text,x,y){this.popups.push({text,x,y,life:.85});}
  end(){if(this.status==='running'){this.status='over';this.held=false;this.events.push('over');}}
  loseLife(){
    if(this.inv>0||this.status!=='running')return;
    this.hearts--;this.inv=.9;this.shake=5;this.events.push('hurt');
    if(this.hearts<=0)this.end();
  }
  popEffect(b,color,points){
    b.dead=true;this.popped++;this.combo=this.comboTime>0?this.combo+1:1;this.comboTime=1.4;
    this.score+=points;this.shake=Math.min(4,this.combo*.25);
    this.burst(b.x,b.y,color,14);this.waves.push({x:b.x,y:b.y,r:5,max:b.r*1.6,life:.28});
    this.popup('+'+points,b.x,b.y-12);this.events.push('pop');
    if(this.combo>3&&this.combo%3===0)this.say(`${this.combo} 连爆！`);
  }
  popBoast(point){
    if(this.bigCow&&(!point||Math.hypot(point.x-this.width*.45,point.y-177)<this.bigCow.r+30)){if(this.shot>0)return;this.shot=.13;this.bigCow.hp--;this.bigCow.r+=7;this.events.push('boing');this.shake=3;if(this.bigCow.hp<=0){this.score+=250;this.cowPopped++;this.burst(this.width*.45,177,'#E5A623',60);this.burst(this.width*.45,177,'#F3E2B9',40);this.bigCow=null;this.events.push('blast','fart');}return;}
    const candidates=this.balloons.filter(b=>!b.dead);
    const b=point?candidates.slice().reverse().find(b=>Math.hypot((point.x-b.x),((point.y-b.y)*.85))<b.r+9):candidates.sort((a,b)=>a.y-b.y)[0];
    if(!b)return;
    this.popEffect(b,b.color,20+Math.min(50,this.combo*5));this.chomp=.45;
    if(this.popped%12===0&&!this.bigCow)this.bigCow={r:Math.min(85,this.width*.19),hp:5,max:5};
    if(this.popped%10===0){this.round++;this.score+=100;this.shake=9;this.burst(this.width-85,200,'#ffdc70',35);this.say('估值蒸发 10 个亿！');this.events.push('blast');}
  }
  fire(){
    if(this.shot>0)return;
    let target=this.aim;
    if(this.keyboardAim){const nearest=this.balloons.filter(b=>!b.dead).sort((a,b)=>a.y-b.y)[0];if(nearest){const travel=Math.hypot(nearest.x-83,nearest.y-259)/680;target={x:nearest.x,y:nearest.y-(nearest.speed||0)*travel};}}
    const origin={x:83,y:259},dx=target.x-origin.x,dy=target.y-origin.y,length=Math.hypot(dx,dy)||1;
    this.darts.push({x:origin.x,y:origin.y,vx:dx/length*680,vy:dy/length*680,pierce:3});
    this.shot=.17;this.events.push('shot');
  }
  popWrap(point){
    if(this.reload>0)return;
    const b=point?this.cells.find(b=>!b.popped&&!b.queued&&Math.hypot(point.x-b.x,point.y-b.y)<b.r+5):this.cells.find(b=>!b.popped&&!b.queued);
    if(!b)return;
    const targets=this.wrapMode==='row'?this.cells.filter(c=>!c.popped&&!c.queued&&c.y===b.y):this.wrapMode==='chain'?this.cells.filter(c=>!c.popped&&!c.queued&&Math.hypot(c.x-b.x,c.y-b.y)<b.r*3.9):[b];
    targets.sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y));
    targets.forEach((cell,i)=>{if(!i)this.popCell(cell);else{cell.queued=true;this.popQueue.push({cell,delay:i*.035});}});
  }
  popCell(b){
    if(b.popped)return;b.queued=false;
    b.popped=true;b.pulse=.3;this.score++;this.popped++;
    this.burst(b.x,b.y,['#8ecde0','#ffb68e','#ffd269'][(this.sheet-1)%3],5);this.events.push('pop');
    if(this.cells.every(c=>c.popped)){this.reload=.7;this.score+=20;this.say('整张捏完！换一张。');this.burst(this.width/2,180,'#ffd369',32);this.events.push('sheet');}
  }
  update(dt){
    if(this.status!=='running')return;
    dt=clamp(dt,0,.05);this.t+=dt;this.inv=Math.max(0,this.inv-dt);this.shake=Math.max(0,this.shake-dt*25);this.toastTimer-=dt;this.comboTime-=dt;this.shot=Math.max(0,this.shot-dt);this.chomp=Math.max(0,this.chomp-dt);this.duckBounce=Math.max(0,this.duckBounce-dt);
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;p.life-=dt;}
    this.particles=this.particles.filter(p=>p.life>0);
    for(const p of this.popups){p.life-=dt;p.y-=30*dt;}this.popups=this.popups.filter(p=>p.life>0);
    for(const w of this.waves){w.r+=(w.max-w.r)*dt*13;w.life-=dt;}this.waves=this.waves.filter(w=>w.life>0);
    if(this.kind==='slack')this.slack(dt);
    else if(this.kind==='brag')this.brag(dt);
    else if(this.kind==='monkey')this.monkey(dt);
    else if(this.kind==='wrap')this.wrap(dt);
    else if(this.kind==='duck')this.duck(dt);
    else if(this.kind==='keys'){for(const key of this.keys)key.pulse=Math.max(0,key.pulse-dt);if(this.held&&this.shot<=0){this.tapKey(this.pointer);this.shot=.09;}}
    else if(this.kind==='fruit')this.fruit(dt);
    else if(this.kind==='merge')this.merge(dt);
    else if(this.kind==='pins')this.spinPins(dt);
    this.balloons=this.balloons.filter(b=>!b.dead);
  }
  slack(dt){
    this.phaseClock-=dt;
    if(this.phaseClock<=0){
      if(this.bossPhase==='away'){this.bossPhase='warning';this.phaseClock=.95;this.say('脚步声！老板要回头了。');this.events.push('warning');}
      else if(this.bossPhase==='warning'){this.bossPhase='watch';this.phaseClock=1.7+this.random()*.9;}
      else{this.bossPhase='away';this.phaseClock=2.3+this.random()*2;this.round++;this.say('老板去开会了，快摸！');}
    }
    if(this.held){
      if(this.bossPhase==='watch'){
        this.suspicion+=dt*1.8;
        if(this.suspicion>=1){this.loseLife();this.suspicion=0;this.fishProgress=0;this.bossPhase='away';this.phaseClock=3;this.say('老板：你这条鱼是什么需求？');}
      }else{
        this.slackSeconds+=dt;this.score+=dt*12;this.fishProgress+=dt*.32;
        if(this.fishProgress>=1){this.fishProgress=0;this.score+=60;this.burst(this.width*.45,190,'#ffcc7b',20);this.popup('+60',this.width*.45,160);this.say('成功摸到一条大鱼！');this.events.push('eat');}
      }
    }else this.suspicion=Math.max(0,this.suspicion-dt*2.5);
  }
  brag(dt){
    if(this.held&&this.shot<=0){this.popBoast(this.pointer);this.shot=.14;}
    this.spawn-=dt;
    if(this.spawn<=0){
      const margin=Math.min(125,this.width*.22);
      this.balloons.push({x:margin+this.random()*(this.width-margin-75),y:345,r:41+this.random()*5,color:['#f9a4b7','#a4d6ee','#ffce72','#b5d993'][Math.floor(this.random()*4)],shape:BRAG_SHAPES[Math.floor(this.random()*BRAG_SHAPES.length)],label:BOASTS[Math.floor(this.random()*BOASTS.length)],speed:25+Math.min(28,this.t*.16),phase:this.random()*6,age:0});
      this.spawn=Math.max(.55,1.25-this.t*.004);
    }
    for(const b of this.balloons){if(b.dead)continue;b.age+=dt;b.y-=b.speed*dt;b.x+=Math.sin(b.age*1.7+b.phase)*dt*8;if(b.y<-b.r){b.dead=true;this.loseLife();this.say('这张饼飞走了！');}}
  }
  monkey(dt){
    this.spawn-=dt;if(this.held)this.fire();
    if(this.spawn<=0){
      const tough=this.popped>15&&this.random()>.76;
      this.balloons.push({x:Math.max(145,this.width*.3)+this.random()*Math.max(60,this.width*.64-25),y:395,r:tough?25:20+this.random()*5,color:tough?'#ffd05b':['#ff7e87','#73cde0','#b2db85','#bda8e8','#ffb46f'][Math.floor(this.random()*5)],speed:33+Math.min(43,this.t*.4),phase:this.random()*6,age:0,hp:tough?2:1,tough});
      this.spawn=Math.max(.3,.7-this.t*.003);
    }
    for(const b of this.balloons){if(b.dead)continue;b.age+=dt;b.y-=b.speed*dt;b.x+=Math.sin(b.age*2+b.phase)*dt*12;if(b.y<-b.r){b.dead=true;this.loseLife();}}
    for(const d of this.darts){
      const x=d.x,y=d.y;d.x+=d.vx*dt;d.y+=d.vy*dt;
      for(const b of this.balloons){
        if(b.dead||d.pierce<=0||!segmentHit(x,y,d.x,d.y,b))continue;
        // A dart can pierce several balloons, but hits each balloon only once.
        d.hit??=new Set();if(d.hit.has(b))continue;d.hit.add(b);b.hp--;d.pierce--;
        if(b.hp<=0)this.popEffect(b,b.color,b.tough?30:10);
        else{b.color='#ffbd78';this.burst(b.x,b.y,'#fff0b0',5);this.events.push('point');}
      }
    }
    this.darts=this.darts.filter(d=>d.pierce>0&&d.x>-30&&d.x<this.width+30&&d.y>-30&&d.y<390);
    this.round=Math.floor(this.popped/15)+1;
  }
  wrap(dt){
    for(const item of this.popQueue){item.delay-=dt;if(item.delay<=0&&!item.done){item.done=true;this.popCell(item.cell);}}this.popQueue=this.popQueue.filter(item=>!item.done);
    for(const c of this.cells)c.pulse=Math.max(0,c.pulse-dt);
    if(this.reload>0){this.reload-=dt;if(this.reload<=0){this.sheet++;this.cells=wrapLayout(this.width);}return;}
    if(this.held&&this.shot<=0){this.popWrap(this.pointer);this.shot=.09;}
  }
  releaseDuck(){
    const power=this.squeeze,points=5+Math.round(power*15);this.score+=points;this.duckCount++;this.popped++;this.duckBounce=.65;this.squeeze=0;this.events.push('quack');this.popup('嘎！ +'+points,this.width/2,125);
    if(power>.85){this.score+=20;this.burst(this.width/2,170,'#ffda68',30);for(let i=0;i<7;i++)this.miniDucks.push({x:this.width/2,y:180,vx:(this.random()-.5)*330,vy:-150-this.random()*170,life:1.3,angle:this.random()*3});}
  }
  duck(dt){
    if(this.held)this.squeeze=Math.min(1,this.squeeze+dt*1.2);
    for(const d of this.miniDucks){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=330*dt;d.angle+=dt*4;d.life-=dt;}this.miniDucks=this.miniDucks.filter(d=>d.life>0);
  }
  tapKey(point,label){
    const key=label?this.keys.find(k=>k.label===label.toUpperCase()):point?this.keys.find(k=>point.x>=k.x&&point.x<=k.x+k.w&&point.y>=k.y&&point.y<=k.y+k.h):this.keys.find(k=>k.label==='下班！');
    if(!key)return;key.pulse=.16;this.score++;this.popped++;this.events.push('key');
    this.popup(key.label,key.x+key.w/2,key.y);
    if(key.label==='下班！'){this.score+=5;this.shake=3;for(const k of this.keys)k.pulse=.16;this.burst(this.width/2,225,'#ffd05c',12);}
    if(this.popped%25===0)this.say('班味 -25，快乐 +25。');
  }
  launchFruit(x,y=395){
    const species=Math.floor(this.random()*FRUITS.length),bomb=this.fruitMode==='classic'&&this.t>5&&this.random()<.13;
    this.fruits.push({x,y,vx:(this.random()-.5)*85,vy:-330-this.random()*110,r:bomb?26:26+this.random()*8,species,bomb,angle:this.random()*3,spin:(this.random()-.5)*3,entered:y<360});
  }
  slice(from,to){
    for(const f of this.fruits){
      if(f.dead||!segmentHit(from.x,from.y,to.x,to.y,f))continue;
      f.dead=true;
      if(f.bomb){this.loseLife();this.burst(f.x,f.y,'#46485b',28);this.shake=12;this.say('轰！这颗不是水果。');this.events.push('blast');continue;}
      const spec=FRUITS[f.species],points=10*Math.min(5,this.comboTime>0?this.combo+1:1);
      this.popEffect(f,spec.color,points);
      for(const side of [-1,1])this.cuts.push({...f,dead:false,vx:f.vx+side*100,vy:f.vy-35,side,angle:f.angle,life:.9});
      if(this.combo>2)this.say(`${this.combo} 连切！果汁管够。`);
      this.events.push('slice');
    }
  }
  autoSlice(){const f=this.fruits.filter(f=>!f.dead&&!f.bomb).sort((a,b)=>a.y-b.y)[0];if(f){const a={x:f.x-f.r*1.5,y:f.y},b={x:f.x+f.r*1.5,y:f.y};this.slice(a,b);this.sliceTrail.push({...a,life:.2},{...b,life:.2});}}
  fruit(dt){
    this.spawn-=dt;if(this.spawn<=0){this.launchFruit(70+this.random()*(this.width-140));if(this.fruitMode==='storm')this.launchFruit(70+this.random()*(this.width-140));this.spawn=this.fruitMode==='storm'?.36:.7+this.random()*.45;}
    if(this.held&&!this.pointer&&this.shot<=0){this.autoSlice();this.shot=.16;}
    for(const f of this.fruits){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=480*dt;f.angle+=f.spin*dt;if(f.y<340)f.entered=true;if(f.y>420&&f.entered&&!f.dead){f.dead=true;if(!f.bomb&&this.fruitMode==='classic'){this.loseLife();this.say('漏了一颗，下一颗接住！');}}}
    this.fruits=this.fruits.filter(f=>!f.dead&&f.y<440);
    for(const f of this.cuts){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=480*dt;f.angle+=f.side*dt*2;f.life-=dt;}this.cuts=this.cuts.filter(f=>f.life>0);
    for(const p of this.sliceTrail)p.life-=dt;this.sliceTrail=this.sliceTrail.filter(p=>p.life>0).slice(-16);
    this.round=Math.floor(this.popped/20)+1;
  }
  mergeBounds(){const size=Math.min(570,this.width-40);return {left:this.width/2-size/2,right:this.width/2+size/2,top:80,bottom:331};}
  mergeWalls(y){const b=this.mergeBounds(),inset=34*clamp((y-b.top)/(b.bottom-b.top),0,1);return {left:b.left+inset,right:b.right-inset};}
  dropFruit(){if(this.shot>0)return;const bounds=this.mergeBounds(),r=MERGE_RADII[this.mergeNext];this.mergeBalls.push({x:clamp(this.mergeX,bounds.left+r,bounds.right-r),y:85,r,level:this.mergeNext,vx:0,vy:0,age:0});this.mergeNext=Math.floor(this.random()*3);this.shot=.5;this.events.push('drop');}
  merge(dt){
    const bounds=this.mergeBounds(),sub=dt/4;
    for(let step=0;step<4;step++){
      for(const b of this.mergeBalls){b.age+=sub;b.vy+=650*sub;b.x+=b.vx*sub;b.y+=b.vy*sub;b.vx*=.993;
        const wall=this.mergeWalls(b.y);if(b.x-b.r<wall.left){b.x=wall.left+b.r;b.vx=Math.abs(b.vx)*.3+5;}if(b.x+b.r>wall.right){b.x=wall.right-b.r;b.vx=-Math.abs(b.vx)*.3-5;}
        if(b.y+b.r>bounds.bottom){b.y=bounds.bottom-b.r;b.vy=-Math.abs(b.vy)*.12;if(Math.abs(b.vy)<12)b.vy=0;}
      }
      const additions=[];
      for(let i=0;i<this.mergeBalls.length;i++)for(let j=i+1;j<this.mergeBalls.length;j++){
        const a=this.mergeBalls[i],b=this.mergeBalls[j];if(a.dead||b.dead)continue;
        const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy)||.001,overlap=a.r+b.r-distance;if(overlap<=0)continue;
        if(a.level===b.level&&a.level<6){a.dead=b.dead=true;const level=a.level+1;additions.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:MERGE_RADII[level],level,vx:(a.vx+b.vx)*.25,vy:Math.min(0,(a.vy+b.vy)*.25),age:0});this.score+=2**level*5;this.popped++;this.events.push('merge');this.burst(a.x,a.y,['#f99da5','#ffd15b','#9dd78a'][level%3],9);if(level===6){this.melonCount++;this.say('大西瓜！今天这瓜保熟。');this.score+=300;}continue;}
        const nx=distance===.001?1:dx/distance,ny=dy/distance,m1=a.r*a.r,m2=b.r*b.r,total=m1+m2;
        a.x-=nx*overlap*m2/total;a.y-=ny*overlap*m2/total;b.x+=nx*overlap*m1/total;b.y+=ny*overlap*m1/total;
        const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(speed<0){const impulse=-speed*1.15;a.vx-=impulse*nx*m2/total;a.vy-=impulse*ny*m2/total;b.vx+=impulse*nx*m1/total;b.vy+=impulse*ny*m1/total;}
      }
      this.mergeBalls=this.mergeBalls.filter(b=>!b.dead).concat(additions);for(const b of this.mergeBalls){const wall=this.mergeWalls(b.y);b.x=clamp(b.x,wall.left+b.r,wall.right-b.r);b.y=Math.min(b.y,bounds.bottom-b.r);}
    }
    const danger=this.mergeBalls.some(b=>b.age>1.1&&b.y-b.r<bounds.top+4);this.mergeDanger=danger?this.mergeDanger+dt:Math.max(0,this.mergeDanger-dt*2);if(this.mergeDanger>2)this.end();
  }
  spinPins(dt){
    this.wheel+=dt*this.wheelDirection*(.8+Math.min(1,this.round*.1));
    for(const pin of this.pinShots){pin.y-=700*dt;if(pin.y>204||pin.done)continue;pin.done=true;
      const angle=Math.PI/2-this.wheel,close=this.pins.some(p=>Math.abs(Math.atan2(Math.sin(p-angle),Math.cos(p-angle)))<.18);
      if(close){this.loseLife();this.say('扎到自己人了！');}else{this.pins.push(angle);this.pinsLeft--;this.score+=10;this.events.push('key');if(this.pinsLeft<=0){this.score+=100;this.round++;this.wheelDirection*=-1;this.pins=Array.from({length:Math.min(5,2+Math.floor(this.round/2))},(_,i)=>i*Math.PI*2/Math.min(5,2+Math.floor(this.round/2)));this.pinsLeft=Math.min(10,5+this.round);this.say('这张大饼，扎完了！');this.burst(this.width/2,155,'#ffe084',25);}}
    }this.pinShots=this.pinShots.filter(p=>!p.done);
  }
}
