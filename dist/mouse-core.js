import {clamp} from './core.js';
export const MOUSE_LEVELS=[{name:'饭桶鼠',hint:'只看奶酪，沿最短路直冲。',jump:0},{name:'谨慎鼠',hint:'只看眼前一步，会临时绕开粘板。',jump:0},{name:'导航鼠',hint:'会看整张地图，绕开所有看得见的粘板。',jump:0},{name:'弹簧鼠',hint:'会寻路，还能跳过一格粘板。连续摆两格试试。',jump:1},{name:'鼠王',hint:'不吃诱饵，能跳两格粘板。三连板才封得住。',jump:2}];
export const mouseLayout=w=>{const cell=Math.min(48,(w-40)/10);return {cell,left:(w-cell*10)/2,top:(360-cell*5)/2+20};};
const key=(c,r)=>`${c},${r}`;
export const mouseWalls=()=>Array.from({length:5},(_,r)=>r).filter(r=>r!==1&&r!==3).map(r=>({c:4,r}));
// Re-plan at every tile. Young mice see only the next tile; older ones plan globally.
export function mouseRoute(g,target=g.goal){
 const start={c:g.mouse.c,r:g.mouse.r},front=[{...start,cost:0}],costs=new Map([[key(start.c,start.r),0]]),previous=new Map(),walls=new Set(g.walls.map(p=>key(p.c,p.r)));
 while(front.length){front.sort((a,b)=>a.cost-b.cost);const at=front.shift(),atKey=key(at.c,at.r);if(at.cost!==costs.get(atKey))continue;if(at.c===target.c&&at.r===target.r){const route=[];let k=atKey;while(k!==key(start.c,start.r)){const edge=previous.get(k);if(!edge)return [];route.unshift(edge.to);k=edge.from;}return route;}
  for(const [dc,dr] of [[1,0],[0,1],[0,-1],[-1,0]])for(let distance=1;distance<=MOUSE_LEVELS[g.level-1].jump+1;distance++){
   const c=at.c+dc*distance,r=at.r+dr*distance,k=key(c,r);if(c<0||c>9||r<0||r>4||walls.has(k))continue;let jump=distance>1;
   if(jump){let valid=true;for(let step=1;step<distance;step++){const pc=at.c+dc*step,pr=at.r+dr*step;if(walls.has(key(pc,pr))||!g.traps.some(p=>p.c===pc&&p.r===pr&&p.type==='glue'))valid=false;}if(!valid||g.traps.some(p=>p.c===c&&p.r===r&&p.type!=='bait'))continue;}
   const trap=g.traps.find(p=>p.c===c&&p.r===r),visible=g.level>=3||g.level===2&&Math.abs(c-start.c)+Math.abs(r-start.r)<=1;let price=jump?1.25:1;
   if(trap?.type==='glue')price+=visible?80:0;if(trap?.type==='block')price+=150;price+=(g.visits.get(k)??0)*(g.level===2?4:.12);
   const cost=at.cost+price;if(cost<(costs.get(k)??Infinity)){costs.set(k,cost);previous.set(k,{from:atKey,to:{c,r,jump}});front.push({c,r,cost});}
  }
 }return [];
}
export function mouseHasRoute(traps,walls){const blocked=new Set([...walls,...traps.filter(t=>t.type==='block')].map(p=>key(p.c,p.r))),seen=new Set(['0,2']),queue=[{c:0,r:2}];while(queue.length){const p=queue.shift();if(p.c===9&&p.r===2)return true;for(const [dc,dr]of [[1,0],[-1,0],[0,1],[0,-1]]){const c=p.c+dc,r=p.r+dr,k=key(c,r);if(c<0||c>9||r<0||r>4||blocked.has(k)||seen.has(k))continue;seen.add(k);queue.push({c,r});}}return false;}
export class MouseGame{
 constructor(kind='mousetrap',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.level=1;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,round:1,caught:0,escaped:0});this.newPlan();}
 newPlan(){Object.assign(this,{phase:'plan',tool:'glue',traps:[],walls:mouseWalls(),goal:{c:9,r:2},mouse:{c:0,r:2,x:0,y:2},step:null,stepTime:0,wait:0,resultTimer:0,visits:new Map(),route:[]});}
 start(){this.reset();this.status='running';}
 chooseLevel(n){this.level=clamp(n,1,5);this.start();this.say(MOUSE_LEVELS[this.level-1].hint);}
 say(t){this.toast=t;this.toastTimer=1.9;}
 inventory(type){return {glue:7,block:2,bait:2}[type]-this.traps.filter(t=>t.type===type).length;}
 press(p){if(this.status!=='running')return;if(!p){if(this.phase==='plan')this.launch();else if(['caught','escaped'].includes(this.phase))this.next();return;}if(this.phase!=='plan')return;const l=mouseLayout(this.width),c=Math.floor((p.x-l.left)/l.cell),r=Math.floor((p.y-l.top)/l.cell);this.place(c,r);}
 place(c,r){if(this.status!=='running'||this.phase!=='plan'||c<0||c>9||r<0||r>4)return false;if((c===0&&r===2)||(c===9&&r===2)||this.walls.some(p=>p.c===c&&p.r===r)){this.say('门口、奶酪和墙上不能放。');return false;}const old=this.traps.findIndex(p=>p.c===c&&p.r===r);if(this.tool==='erase'||old>=0&&this.traps[old].type===this.tool){if(old>=0)this.traps.splice(old,1);return true;}if(this.inventory(this.tool)<=0){this.say('用完了，先点橡皮收回一块。');return false;}const next=this.traps.filter((t,i)=>i!==old);next.push({c,r,type:this.tool});if(!mouseHasRoute(next,this.walls)){this.say('留一条路');return false;}this.traps=next;this.events.push('drop');return true;}
 move(){} release(){this.held=false;}
 launch(){if(this.status!=='running'||this.phase!=='plan')return;this.phase='run';this.say(`${MOUSE_LEVELS[this.level-1].name}出洞了！`);this.events.push('rattle');this.planStep();}
 next(){if(this.status!=='running'||!['caught','escaped'].includes(this.phase))return;if(this.phase==='caught'){this.level=Math.min(5,this.level+1);this.round++;}this.newPlan();}
 planStep(){let target=this.goal;if(this.level<5){const bait=this.traps.filter(t=>t.type==='bait').sort((a,b)=>Math.abs(a.c-this.mouse.c)+Math.abs(a.r-this.mouse.r)-Math.abs(b.c-this.mouse.c)-Math.abs(b.r-this.mouse.r))[0];if(bait)target=bait;}
  this.route=mouseRoute(this,target);const to=this.route[0];if(!to){this.wait=.5;return;}const block=this.traps.find(p=>p.c===to.c&&p.r===to.r&&p.type==='block');if(block){this.traps.splice(this.traps.indexOf(block),1);this.wait=.7;this.say('路堵死了，它把木箱推走了。');this.events.push('thud');return;}this.step={from:{x:this.mouse.x,y:this.mouse.y},to};this.stepTime=0;
 }
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.toastTimer-=dt;this.shake=Math.max(0,this.shake-dt*20);for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);if(this.phase!=='run')return;if(this.wait>0){this.wait-=dt;if(this.wait<=0)this.planStep();return;}if(!this.step){this.planStep();return;}
  const duration=this.step.to.jump ? .46 :Math.max(.18,.42-this.level*.025);this.stepTime+=dt;const t=Math.min(1,this.stepTime/duration),s=t*t*(3-2*t);this.mouse.x=this.step.from.x+(this.step.to.c-this.step.from.x)*s;this.mouse.y=this.step.from.y+(this.step.to.r-this.step.from.y)*s;if(t<1)return;
  this.mouse.c=this.step.to.c;this.mouse.r=this.step.to.r;this.mouse.x=this.mouse.c;this.mouse.y=this.mouse.r;this.step=null;const at=key(this.mouse.c,this.mouse.r);this.visits.set(at,(this.visits.get(at)??0)+1);const trap=this.traps.find(p=>p.c===this.mouse.c&&p.r===this.mouse.r);
  if(trap?.type==='glue'){this.phase='caught';this.caught++;this.score+=this.level*100;this.shake=4;this.events.push('squish','chime');this.say(`粘住了！第 ${this.level} 级，抓到了。`);return;}if(trap?.type==='bait'){this.traps.splice(this.traps.indexOf(trap),1);this.wait=.65;this.events.push('nibble');this.say('假奶酪也吃得挺香。');return;}if(this.mouse.c===this.goal.c&&this.mouse.r===this.goal.r){this.phase='escaped';this.escaped++;this.events.push('nibble');this.say('奶酪被偷了！调整陷阱再试。');return;}this.planStep();
 }
 resize(old,width){this.width=width;}
}
