import {clamp} from './core.js';

export const PLAYHOUSE_GAMES=['bearwash','sandapao'];
export const BEAR_NAMES=['黑熊','熊猫','北极熊'];
// Shared silhouettes keep washing hit areas aligned with every fur layer.
export const BEAR_PARTS=[
  {id:'ear',x:-51,y:25,rx:24,ry:24,black:true},{id:'ear',x:51,y:25,rx:24,ry:24,black:true},
  {id:'foot',x:-43,y:222,rx:32,ry:22,black:true},{id:'foot',x:43,y:222,rx:32,ry:22,black:true},
  {id:'body',x:0,y:158,rx:76,ry:70,black:false},
  {id:'arm',x:-78,y:158,rx:23,ry:49,angle:-.23,black:true},{id:'arm',x:78,y:158,rx:23,ry:49,angle:.23,black:true},
  {id:'head',x:0,y:84,rx:69,ry:59,black:false},
  {id:'patch',x:-27,y:81,rx:17,ry:23,angle:.28,black:true},{id:'patch',x:27,y:81,rx:17,ry:23,angle:-.28,black:true}
];
export function bearPartAt(x,y){
  for(let i=BEAR_PARTS.length-1;i>=0;i--){const p=BEAR_PARTS[i],a=-(p.angle??0),dx=x-p.x,dy=y-p.y,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a);if((u/p.rx)**2+(v/p.ry)**2<=1)return p;}
  return null;
}
export const bearFrame=width=>({x:width/2,y:51,scale:Math.min(1.06,(width-60)/222)});
export const snackBoardWidth=width=>Math.min(205,width*.3);
export const snackSweetSpot=width=>{const half=(.5-12/snackBoardWidth(width))/2.2;return{min:(.55-half-.15)/.85,max:(.55+half-.15)/.85};};
export const snackLayout=width=>({handX:width*.13,boardX:width*.39,boardY:225,trayX:width*.76,trayY:210,bowlX:width*.76,bowlY:293});
function pointOnCurve(a,b,d,t){const u=1-t;return{x:u*u*a.x+2*u*t*b.x+t*t*d.x,y:u*u*a.y+2*u*t*b.y+t*t*d.y};}
function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,f=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-f*dx,p.y-a.y-f*dy);}
export class PlayhouseGame{
  constructor(kind,width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
  reset(){
    Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,cooldown:0});
    if(this.kind==='bearwash'){this.bearsWashed=0;this.newBear();}
    else{this.bowls=0;this.totalThrows=0;this.gongHits=0;this.newBatch();}
  }
  start(){this.reset();this.status='running';}
  say(t){this.toast=t;this.toastTimer=1.8;}
  burst(x,y,color,n=14){for(let i=0;i<n;i++)this.particles.push({x,y,vx:(this.random()-.5)*180,vy:-40-this.random()*150,life:.45+this.random()*.5,size:2+this.random()*4,color});}
  newBear(){
    this.bearStage=0;this.bearClean=0;this.bearAuto=0;this.bearBrush=null;this.foam=[];this.foamClock=0;this.bearRevision=(this.bearRevision??0)+1;this.held=false;this.pointer=null;
    this.bearCells=[];
    for(let y=2.5;y<245;y+=5)for(let x=-107.5;x<110;x+=5){const part=bearPartAt(x,y);if(part)this.bearCells.push({x,y,black:part.black,p:0});}
    this.bearRequired=this.bearCells.filter(c=>!c.black).length;
  }
  washPoint(p){const f=bearFrame(this.width);return{x:(p.x-f.x)/f.scale,y:(p.y-f.y)/f.scale};}
  scrubBear(a,b,dt){
    if(this.status!=='running')return;
    const radius=25;let changed=0;
    if(this.bearStage<2)for(const cell of this.bearCells){
      if(cell.black!==(this.bearStage===1)||cell.p>=1)continue;
      const distance=segmentDistance(cell,a,b);if(distance>radius)continue;
      const change=Math.min(1-cell.p,dt*7.8*(.3+.7*(1-distance/radius)));cell.p+=change;changed+=change;
    }
    this.bearBrush=b;
    if(changed>0){this.bearClean+=changed;this.score+=changed*.2;this.bearRevision++;}
    if(bearPartAt(b.x,b.y)&&this.foamClock<=0){
      for(let i=0;i<4;i++)this.foam.push({x:b.x+(this.random()-.5)*35,y:b.y+(this.random()-.5)*30,r:3+this.random()*7,life:.5+this.random()*.5});
      this.foam=this.foam.slice(-70);this.foamClock=.065;if(this.cooldown<=0){this.events.push('brush');this.cooldown=.12;}
    }
    if(this.bearStage<2&&this.bearClean>=this.bearRequired*.98){
      this.bearStage++;this.score+=100;this.bearClean=0;this.bearAuto=0;for(const c of this.bearCells)c.p=0;this.bearRequired=this.bearCells.filter(c=>c.black).length;this.bearRevision++;this.events.push('chime');
      if(this.bearStage===1)this.say('黑熊：原来我还是个熊猫。');
      else{this.bearsWashed++;this.say('北极熊：再洗就不礼貌了。');const f=bearFrame(this.width);this.burst(f.x,150,'#F3E2B9',24);}
    }
  }
  move(p){
    const previous=this.pointer;this.pointer=p;
    if(this.kind==='bearwash'&&this.held)this.scrubBear(this.washPoint(previous??p),this.washPoint(p),.055);
  }
  press(p){
    if(this.status!=='running'||this.held)return;
    if(this.kind==='sandapao'){
      if(this.snackState==='served')this.newBatch();
      if(!['making','syrup'].includes(this.snackState)||(this.snackState==='making'&&this.batchCount>=3))return;
    }
    this.held=true;this.pointer=p??null;this.charge=0;if(this.kind==='sandapao'&&this.snackState==='syrup')this.events.push('syrup');
    if(this.kind==='bearwash'&&p)this.scrubBear(this.washPoint(p),this.washPoint(p),.06);
  }
  release(){
    if(this.status==='running'&&this.held&&this.kind==='sandapao'&&this.snackState==='making'&&this.batchCount<3){
      const slot=this.batchCount++,power=.15+this.charge*.85,launchAt=Math.max(this.t,this.nextLaunch);this.nextLaunch=launchAt+.25;
      const l=snackLayout(this.width);this.doughs.push({slot,power,launchAt,phase:'queued',age:0,x:l.handX,y:138,coated:false,impact:.39+(power-.55)*snackBoardWidth(this.width)*2.2/this.width});this.totalThrows++;this.events.push('pluck');
    }
    this.held=false;this.charge=0;
  }
  newBatch(){this.snackState='making';this.batchCount=0;this.readyCount=0;this.doughs=[];this.nextLaunch=this.t;this.gongPulses=[0,0,0];this.syrupTimer=0;this.serveTimer=0;this.presentTimer=0;this.failTimer=0;this.failure='';this.held=false;this.charge=0;}
  updateSnack(dt){
    const l=snackLayout(this.width);
    if(this.snackState==='failed'){this.failTimer-=dt;for(const b of this.doughs)if(b.phase==='miss'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=560*dt;}if(this.failTimer<=0){this.status='over';this.held=false;}return;}
    if(this.held&&this.snackState==='making')this.charge=Math.min(1,this.charge+dt*.9);
    this.gongPulses=this.gongPulses.map(n=>Math.max(0,n-dt));
    for(const b of this.doughs){
      if(b.phase==='queued'){if(this.t<b.launchAt)continue;b.phase='throw';b.age=0;}
      b.age+=dt;
      if(b.phase==='throw'){
        const f=Math.min(1,b.age/(.34+b.power*.1)),p=pointOnCurve({x:l.handX,y:138},{x:this.width*.25,y:42-b.power*20},{x:this.width*b.impact,y:l.boardY-12},f);Object.assign(b,p);
        if(f>=1){
          if(Math.abs(b.x-l.boardX)>snackBoardWidth(this.width)/2-12){b.phase='miss';b.vx=b.power>.55?160:-90;b.vy=30;this.snackState='failed';this.failTimer=1.05;this.failure=b.power>.55?'太重了，糯米团飞出台子。':'太轻了，没够着木台。';this.say(this.failure);this.held=false;this.charge=0;this.events.push('hurt');break;}
          b.phase='bounce';b.age=0;this.gongHits++;this.gongPulses[b.slot]=.48;this.score+=25;this.events.push('gong'+(b.slot+1));this.burst(b.x,b.y,'#E5A623',8);if(b.power>.85){this.events.push('thud');this.shake=3;this.say('这一炮，豆粉都抖下来了。');}}
      }else if(b.phase==='bounce'){
        const f=Math.min(1,b.age/.46),p=pointOnCurve({x:this.width*b.impact,y:l.boardY-12},{x:this.width*.6,y:36-b.power*17},{x:l.trayX+(b.slot-1)*14,y:l.trayY},f);Object.assign(b,p);
        if(f>=1){b.phase='coat';b.age=0;b.coated=true;this.burst(b.x,b.y,'#E5A623',20);this.events.push('grain');}
      }else if(b.phase==='coat'){
        b.x=l.trayX+(b.slot-1)*14+Math.sin(b.age*20)*9;b.y=l.trayY-2;
        if(b.age>=.35){b.phase='bowl';b.age=0;}
      }else if(b.phase==='bowl'){
        const f=Math.min(1,b.age/.3),p=pointOnCurve({x:l.trayX+(b.slot-1)*14,y:l.trayY},{x:l.bowlX+37,y:230},{x:l.bowlX+(b.slot-1)*20,y:l.bowlY-16-(b.slot===1?12:0)},f);Object.assign(b,p);
        if(f>=1){b.phase='done';b.age=0;this.readyCount++;}
      }
    }
    if(this.snackState==='making'&&this.readyCount===3){this.snackState='syrup';this.syrupTimer=.85;this.say('三颗到齐，按住淋红糖。');this.held=false;this.charge=0;}
    if(this.snackState==='syrup'){
      if(this.held)this.syrupTimer-=dt;if(this.syrupTimer<=0){this.snackState='present';this.presentTimer=1.5;this.held=false;this.charge=0;this.say('三响齐了，端上来咯！');this.events.push('chime');const l=snackLayout(this.width);this.burst(l.bowlX,l.bowlY-30,'#E5A623',28);}
    }else if(this.snackState==='present'){this.presentTimer-=dt;if(this.presentTimer<=0){this.snackState='served';this.serveTimer=2;this.bowls++;this.score+=75;this.say('巴适！点一下，再做一碗。');this.events.push('chime');}}else if(this.snackState==='served'){this.serveTimer=Math.max(0,this.serveTimer-dt);}
  }
  update(dt){
    if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.toastTimer-=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.shake=Math.max(0,this.shake-dt*18);
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=270*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);
    if(this.kind==='sandapao')this.updateSnack(dt);
    else{
      this.foamClock=Math.max(0,this.foamClock-dt);for(const f of this.foam){f.y-=dt*14;f.life-=dt;}this.foam=this.foam.filter(f=>f.life>0);
      if(this.held){
        let p;if(this.pointer)p=this.washPoint(this.pointer);
        else{this.bearAuto+=dt;const distance=this.bearAuto*210,row=Math.floor(distance/216)%11,u=distance%216;p={x:row%2?108-u:-108+u,y:7+row*22};}
        this.scrubBear(p,p,dt);
      }
    }
  }
  resize(old,width){this.width=width;this.pointer=null;for(const b of this.doughs??[])b.x*=width/old;}
}
