import {clamp} from './core.js';

export function insidePizza(p,path){let inside=false;for(let i=0,j=path.length-1;i<path.length;j=i++){const a=path[i],b=path[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}
export function pizzaBounds(path){if(!path.length)return {x:0,y:0,w:1,h:1,cx:0,cy:0};const xs=path.map(p=>p.x),ys=path.map(p=>p.y),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(1,Math.max(...xs)-x),h=Math.max(1,Math.max(...ys)-y);return{x,y,w,h,cx:x+w/2,cy:y+h/2};}
export function pizzaPose(g){const b=pizzaBounds(g.path);return{cx:g.width/2,cy:181,scale:Math.min((g.width-112)/b.w,172/b.h,1.4),source:b};}
export const pizzaBowls=w=>['cheese','tomato','pepper','meat'].map((type,i)=>({type,x:w/2+(i-1.5)*Math.min(81,(w-84)/4),y:302,r:24}));

export class PizzaGame{
 constructor(kind='pizza',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,round:1,baked:0,failure:''});this.newPizza();}
 newPizza(){Object.assign(this,{phase:'draw',path:[],toppings:[],ingredient:'cheese',bakeTime:0,heat:0,timer:0,cooldown:0,burnt:false,ovenAge:0,serveAge:0,blowClock:0,fireClock:0,chalkClock:0,hand:null,puffs:[],flour:[],particles:[]});}
 start(){this.reset();this.status='running';}
 press(p){if(this.status!=='running')return;this.held=true;
  if(this.phase==='draw'){if(p){this.path=[];this.move(p);}else{this.path=Array.from({length:50},(_,i)=>{const a=i*Math.PI/25;return{x:this.width/2+Math.cos(a)*Math.min(126,this.width*.31),y:192+Math.sin(a)*99};});this.finishDrawing();}}
  else if(this.phase==='topping'){const bowl=p&&pizzaBowls(this.width).find(b=>Math.hypot(p.x-b.x,p.y-b.y)<b.r+5);if(bowl){this.ingredient=bowl.type;this.held=false;this.events.push('pizza-bowl');return;}this.pointer=p??null;if(p)this.sprinkle(p);}
 }
 move(p){this.pointer=p;if(!this.held||this.status!=='running')return;
  if(this.phase==='draw'){const q={x:clamp(p.x,25,this.width-25),y:clamp(p.y,80,278)},last=this.path.at(-1);if(!last||Math.hypot(last.x-q.x,last.y-q.y)>3){if(this.path.length<500)this.path.push(q);if(this.chalkClock<=0){this.events.push('pizza-chalk');this.chalkClock=.08;}}}
  else if(this.phase==='topping')this.sprinkle(p);
 }
 sprinkle(p){if(this.cooldown>0||this.toppings.length>=150)return;const pose=pizzaPose(this),q={x:(p.x-pose.cx)/pose.scale+pose.source.cx,y:(p.y-pose.cy)/pose.scale+pose.source.cy};if(!insidePizza(q,this.path))return;
  this.toppings.push({...q,type:this.ingredient,drop:.34,angle:(this.random()-.5)*2,size:.85+this.random()*.3,landed:false,bounce:0});this.hand={x:p.x+10,y:p.y-44,life:.3};this.cooldown=.065;this.events.push('pizza-sprinkle-'+this.ingredient);
 }
 release(){if(this.status!=='running'){this.held=false;return;}this.held=false;if(this.phase==='draw')this.finishDrawing();}
 finishDrawing(){if(this.path.length<4)return;let area=0;for(let i=0;i<this.path.length;i++){const a=this.path[i],b=this.path[(i+1)%this.path.length];area+=a.x*b.y-b.x*a.y;}if(Math.abs(area)<2000){this.path=[];return;}this.phase='dough';this.timer=.75;this.held=false;this.events.push('pizza-dough');
  const p=pizzaPose(this);for(let i=0;i<20;i++)this.flour.push({x:p.cx+(this.random()-.5)*160,y:p.cy+(this.random()-.5)*90,vx:(this.random()-.5)*90,vy:-25-this.random()*50,life:.7,size:2+this.random()*4});
 }
 bake(){if(this.status!=='running')return;if(this.phase==='topping'&&this.toppings.length>=6){this.phase='bake';this.bakeTime=0;this.ovenAge=0;this.held=false;this.events.push('pizza-tray');}
  else if(this.phase==='bake'){this.burnt=this.bakeTime<4.5||this.bakeTime>7;this.phase='present';this.timer=1.15;this.serveAge=0;this.held=false;this.events.push('pizza-tray');}
 }
 next(){if(this.phase!=='served'||this.status!=='running')return;this.round++;this.newPizza();}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.chalkClock=Math.max(0,this.chalkClock-dt);
  if(this.hand)this.hand.life=Math.max(0,this.hand.life-dt);for(const f of this.flour){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=70*dt;f.life-=dt;}this.flour=this.flour.filter(f=>f.life>0);
  for(const t of this.toppings){t.drop=Math.max(0,t.drop-dt);if(t.drop===0&&!t.landed){t.landed=true;t.bounce=.16;}t.bounce=Math.max(0,t.bounce-dt);}
  for(const p of this.puffs){p.age+=dt;p.life-=dt;}this.puffs=this.puffs.filter(p=>p.life>0);
  if(this.phase==='dough'){this.timer-=dt;if(this.timer<=0)this.phase='topping';}
  if(this.phase==='topping'&&this.held){if(this.pointer)this.sprinkle(this.pointer);else{const p=pizzaPose(this),a=this.t*8;this.sprinkle({x:p.cx+Math.cos(a)*(20+(this.t*73)%85)*p.scale,y:p.cy+Math.sin(a)*(15+(this.t*61)%60)*p.scale});}}
  if(this.phase==='bake'){this.ovenAge+=dt;this.heat=clamp(this.heat+dt*(this.held?.42:-.4),0,1.5);this.bakeTime+=dt*this.heat;this.blowClock-=dt;this.fireClock-=dt;
   if(this.held&&this.blowClock<=0){this.puffs.push({age:0,life:.75,seed:this.random()});this.events.push('pizza-blow');this.blowClock=.28;}
   if(this.heat>.25&&this.fireClock<=0){this.events.push('pizza-fire');this.fireClock=.65;}
   if(this.bakeTime>8)this.bake();
  }
  if(this.phase==='present'||this.phase==='served')this.serveAge+=dt;
  if(this.phase==='present'){this.timer-=dt;if(this.timer<=0){if(this.burnt){this.failure=this.bakeTime<4.5?'没烤熟':'烤糊了';this.events.push('pizza-burn');this.status='over';}
   else{this.baked++;this.score+=100+Math.min(100,this.toppings.length*2)+Math.round((1-Math.min(1,Math.abs(5.7-this.bakeTime)/1.5))*50);this.phase='served';this.events.push('pizza-bell');}}
  }
 }
 resize(old,width){const r=width/old;this.width=width;for(const p of [...this.path,...this.toppings])p.x*=r;if(this.hand)this.hand.x*=r;for(const f of this.flour)f.x*=r;this.pointer=null;}
}
