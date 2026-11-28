import {clamp} from './core.js';
export const DOG_WORLD={w:2000,h:1400};
export const DOG_BREEDS=[
 {id:'shiba',art:'art/moyu-dog-shiba-icon.svg',name:'柴犬',pace:166,sprint:242,drain:1,coat:'#c59b61',dark:'#a47748',trim:'#f0ddae',color:'#E5A623'},
 {id:'corgi',art:'art/moyu-dog-corgi-icon.svg',name:'柯基',pace:153,sprint:225,drain:.72,coat:'#d5ac72',dark:'#a98254',trim:'#f5e7c8',color:'#91CDB6'},
 {id:'husky',art:'art/moyu-dog-husky-icon.svg',name:'哈士奇',pace:181,sprint:268,drain:1.35,coat:'#9daeb0',dark:'#536e7b',trim:'#f2e8cb',color:'#68B7D4'},
 {id:'poodle',art:'art/moyu-dog-poodle-icon.svg',name:'贵宾',pace:163,sprint:236,drain:.8,coat:'#bca082',dark:'#947252',trim:'#ddc6a3',color:'#EF6D5A'},
 {id:'dachshund',art:'art/moyu-dog-dachshund-icon.svg',name:'腊肠',pace:159,sprint:238,drain:.88,coat:'#a47c51',dark:'#71583f',trim:'#ceb18a',color:'#b7a5bb'}
];
export const dogBreed=id=>DOG_BREEDS.find(b=>b.id===id)??DOG_BREEDS[0];

// A small navigation grid gives every rival the same real course and obstacles.
export function dogPath(from,target,trees,puddles=[]){const cell=50,cols=40,rows=28,key=(x,y)=>y*cols+x,sx=clamp(Math.floor(from.x/cell),0,39),sy=clamp(Math.floor(from.y/cell),0,27),tx=clamp(Math.floor(target.x/cell),0,39),ty=clamp(Math.floor(target.y/cell),0,27),start=key(sx,sy),end=key(tx,ty),front=[{x:sx,y:sy,cost:0,f:0}],costs=new Map([[start,0]]),prev=new Map();
 while(front.length){front.sort((a,b)=>a.f-b.f);const n=front.shift(),id=key(n.x,n.y);if(n.cost!==costs.get(id))continue;if(id===end){const out=[{x:target.x,y:target.y}];let k=id;while(k!==start){out.unshift({x:(k%cols+.5)*cell,y:(Math.floor(k/cols)+.5)*cell});k=prev.get(k);if(k===undefined)return [];}return out;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const x=n.x+dx,y=n.y+dy;if(x<0||x>=cols||y<0||y>=rows)continue;const p={x:(x+.5)*cell,y:(y+.5)*cell};if(trees.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<t.r+24))continue;
   if(dx&&dy){const sideA={x:(n.x+dx+.5)*cell,y:(n.y+.5)*cell},sideB={x:(n.x+.5)*cell,y:(n.y+dy+.5)*cell};if(trees.some(t=>Math.hypot(t.x-sideA.x,t.y-sideA.y)<t.r+22||Math.hypot(t.x-sideB.x,t.y-sideB.y)<t.r+22))continue;}
   const next=key(x,y),price=(dx&&dy?1.414:1)+(puddles.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<70)?2.5:0),cost=n.cost+price;if(cost<(costs.get(next)??Infinity)){costs.set(next,cost);prev.set(next,id);front.push({x,y,cost,f:cost+Math.hypot(tx-x,ty-y)});}
  }
 }return [{x:target.x,y:target.y}];
}
function racer(id,breed,y,seed){return{id,breed,name:dogBreed(breed).name,dog:{x:230,y,face:0},human:{x:155,y:y+17,stamina:1,slip:0,cooldown:0},checkpoint:0,sniff:0,finishTime:null,withdrawn:false,route:[],routeTarget:'',resting:false,seed,sprinting:false};}
export class DogGame{
 constructor(kind='walkhuman',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.breed='shiba';this.reset();}
 get dog(){return this.player.dog;}set dog(value){this.player.dog=value;}
 get human(){return this.player.human;}set human(value){this.player.human=value;}
 get checkpoint(){return this.player.checkpoint;}set checkpoint(value){this.player.checkpoint=value;}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,directions:new Set(),camera:{x:0,y:75},remaining:120,elapsed:0,finished:false,failure:'',result:'',racePhase:'lineup',countdown:3,countBeat:3,bumpClock:0});
  this.goals=[{x:950,y:240},{x:1680,y:500},{x:1640,y:1130},{x:250,y:1100}];this.benches=[{x:570,y:265},{x:1210,y:520},{x:1630,y:920},{x:850,y:1100}];this.puddles=[{x:780,y:245},{x:1450,y:500},{x:1650,y:770},{x:950,y:1120}];this.trees=Array.from({length:32},(_,i)=>({x:115+(i%8)*245+(i%2)*55,y:75+Math.floor(i/8)*370,r:27+(i%3)*8})).filter(p=>!this.goals.some(g=>Math.hypot(g.x-p.x,g.y-p.y)<100));
  this.player=racer('you',this.breed,205,0);const choices=DOG_BREEDS.filter(b=>b.id!==this.breed);for(let i=choices.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}this.rivals=choices.slice(0,3).map((b,i)=>racer('ai-'+i,b.id,[150,260,312][i],i+1));
 }
 start(){this.reset();this.status='running';}
 chooseBreed(id){if(this.racePhase!=='lineup'||!DOG_BREEDS.some(b=>b.id===id))return false;const status=this.status;this.breed=id;this.reset();this.status=status;return true;}
 enterRace(){if(this.status!=='running'||this.racePhase!=='lineup')return false;this.racePhase='countdown';this.countdown=3;this.countBeat=3;this.held=false;this.pointer=null;this.directions.clear();this.events.push('race-count');return true;}
 keyDown(code){if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)){if(this.racePhase==='racing'||this.racePhase==='countdown')this.directions.add(code);return true;}if(code==='Space'){if(this.racePhase==='lineup')this.enterRace();else if(this.racePhase==='racing'||this.racePhase==='countdown')this.held=true;return true;}return false;}
 keyUp(code){this.directions.delete(code);if(code==='Space')this.held=false;}
 press(p){if(this.status!=='running')return;if(this.racePhase==='lineup'){if(!p)this.enterRace();return;}if(this.racePhase!=='racing')return;this.held=true;this.pointer=p??null;}
 move(p){if(this.held)this.pointer=p;}
 release(){this.held=false;this.pointer=null;}
 collide(p,r){p.x=clamp(p.x,r,DOG_WORLD.w-r);p.y=clamp(p.y,r,DOG_WORLD.h-r);for(const tree of this.trees){const dx=p.x-tree.x,dy=p.y-tree.y,d=Math.hypot(dx,dy),min=tree.r+r;if(d>0&&d<min){p.x=tree.x+dx/d*min;p.y=tree.y+dy/d*min;}}}
 navigate(r,dt){if(r.finishTime!==null||r.withdrawn)return{dx:0,dy:0,sprint:false};const h=r.human;if(h.stamina<.29)r.resting=true;if(h.stamina>.85)r.resting=false;
  const bench=r.resting?this.benches.slice().sort((a,b)=>Math.hypot(a.x-r.dog.x,a.y-r.dog.y)-Math.hypot(b.x-r.dog.x,b.y-r.dog.y))[0]:null,target=bench??this.goals[r.checkpoint];if(!target)return{dx:0,dy:0,sprint:false};const tag=(bench?'bench:':'goal:')+target.x+':'+target.y;
  if(r.routeTarget!==tag){r.route=dogPath(r.dog,target,this.trees,this.puddles);r.routeTarget=tag;}
  while(r.route.length&&Math.hypot(r.route[0].x-r.dog.x,r.route[0].y-r.dog.y)<24)r.route.shift();const node=r.route[0];if(!node||Math.hypot(target.x-r.dog.x,target.y-r.dog.y)<26)return{dx:0,dy:0,sprint:false};
  return{dx:node.x-r.dog.x,dy:node.y-r.dog.y,sprint:!r.resting&&h.stamina>.45&&(this.elapsed+r.seed*.7)%5<1.3};
 }
 moveRacer(r,input,dt,player=false){if(r.finishTime!==null||r.withdrawn)return;const d=r.dog,h=r.human,b=dogBreed(r.breed),moving=Math.hypot(input.dx,input.dy)>0,len=Math.hypot(input.dx,input.dy)||1,speed=(input.sprint?b.sprint:b.pace)*(player?1:.88+r.seed*.018);r.sprinting=input.sprint&&moving;h.slip=Math.max(0,h.slip-dt);h.cooldown=Math.max(0,h.cooldown-dt);
  if(moving){d.x+=input.dx/len*speed*dt;d.y+=input.dy/len*speed*dt;const target=Math.atan2(input.dy,input.dx);d.face+=Math.atan2(Math.sin(target-d.face),Math.cos(target-d.face))*Math.min(1,dt*13);}this.collide(d,14);
  let dist=Math.hypot(d.x-h.x,d.y-h.y),vx=(d.x-h.x)/(dist||1),vy=(d.y-h.y)/(dist||1);if(dist>62){const follow=h.slip>0?70:Math.min(210,100+(dist-62)*1.5);h.x+=vx*follow*dt;h.y+=vy*follow*dt;}this.collide(h,12);dist=Math.hypot(d.x-h.x,d.y-h.y);if(dist>135){d.x=h.x+(d.x-h.x)/dist*135;d.y=h.y+(d.y-h.y)/dist*135;this.collide(d,14);}const tug=Math.max(0,dist-90)/45;h.stamina=clamp(h.stamina-dt*(tug*.026+(r.sprinting?.006:0))*b.drain,0,1);
  const resting=!moving&&this.benches.some(p=>Math.hypot(p.x-h.x,p.y-h.y)<95);if(resting)h.stamina=Math.min(1,h.stamina+dt*.16);else if(!moving&&dist<80)h.stamina=Math.min(1,h.stamina+dt*.016);
  if(h.cooldown<=0&&this.puddles.some(p=>Math.hypot(p.x-h.x,p.y-h.y)<33)){h.slip=1;h.cooldown=4;h.stamina=Math.max(0,h.stamina-.08);if(player){this.score=Math.max(0,this.score-5);this.events.push('splash');this.shake=5;}}
  const goal=this.goals[r.checkpoint];if(goal&&Math.hypot(d.x-goal.x,d.y-goal.y)<65&&Math.hypot(h.x-goal.x,h.y-goal.y)<100){r.sniff+=dt;if(r.sniff>.7){r.checkpoint++;r.sniff=0;r.routeTarget='';if(player){this.score+=50;this.events.push('race-checkpoint');}}}else r.sniff=0;
  if(r.checkpoint===this.goals.length)r.finishTime=this.elapsed;if(h.stamina<=0)r.withdrawn=true;
 }
 get rankings(){return[this.player,...this.rivals].slice().sort((a,b)=>{if(a.finishTime!==null||b.finishTime!==null)return(a.finishTime??Infinity)-(b.finishTime??Infinity);if(a.withdrawn!==b.withdrawn)return a.withdrawn?1:-1;const ga=this.goals[a.checkpoint],gb=this.goals[b.checkpoint];return (b.checkpoint-a.checkpoint)*10000+Math.hypot(a.dog.x-ga.x,a.dog.y-ga.y)-Math.hypot(b.dog.x-gb.x,b.dog.y-gb.y);});}
 get rank(){return this.rankings.findIndex(r=>r.id==='you')+1;}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.toastTimer-=dt;this.shake=Math.max(0,this.shake-dt*20);this.bumpClock=Math.max(0,this.bumpClock-dt);
  if(this.racePhase==='lineup')return;if(this.racePhase==='countdown'){this.countdown-=dt;const beat=Math.ceil(this.countdown);if(beat>0&&beat!==this.countBeat){this.countBeat=beat;this.events.push('race-count');}if(this.countdown<=0){this.racePhase='racing';this.events.push('race-start');}return;}
  if(this.racePhase!=='racing')return;this.elapsed+=dt;this.remaining=Math.max(0,120-this.elapsed);let dx=Number(this.directions.has('KeyD')||this.directions.has('ArrowRight'))-Number(this.directions.has('KeyA')||this.directions.has('ArrowLeft')),dy=Number(this.directions.has('KeyS')||this.directions.has('ArrowDown'))-Number(this.directions.has('KeyW')||this.directions.has('ArrowUp'));if(this.held&&this.pointer){dx=this.pointer.x+this.camera.x-this.dog.x;dy=this.pointer.y+this.camera.y-this.dog.y;if(Math.hypot(dx,dy)<10)dx=dy=0;}
  this.moveRacer(this.player,{dx,dy,sprint:this.held},dt,true);for(const r of this.rivals)this.moveRacer(r,this.navigate(r,dt),dt);
  const all=[this.player,...this.rivals];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.finishTime!==null||b.finishTime!==null)continue;const dx=b.dog.x-a.dog.x,dy=b.dog.y-a.dog.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<31){const push=(31-dist)*Math.min(.5,dt*8);a.dog.x-=dx/dist*push;a.dog.y-=dy/dist*push;b.dog.x+=dx/dist*push;b.dog.y+=dy/dist*push;if(i===0&&this.bumpClock<=0){this.events.push('race-bump');this.bumpClock=.7;}}}
  const tx=clamp(this.dog.x-this.width/2,0,Math.max(0,DOG_WORLD.w-this.width)),ty=clamp(this.dog.y-180,0,DOG_WORLD.h-360);this.camera.x+=(tx-this.camera.x)*Math.min(1,dt*8);this.camera.y+=(ty-this.camera.y)*Math.min(1,dt*8);
  if(this.player.finishTime!==null){this.finished=true;this.result=`第 ${this.rank} 名`;this.score+=Math.floor(this.remaining)+Math.floor(this.human.stamina*100)+(5-this.rank)*60;this.racePhase='finished';this.status='over';this.held=false;this.directions.clear();this.events.push('race-finish');}
  else if(!this.remaining||this.human.stamina<=0){this.failure=this.human.stamina<=0?'人类罢工':'超时';this.racePhase='finished';this.status='over';this.held=false;this.directions.clear();}
 }
 resize(old,width){this.width=width;this.pointer=null;this.directions.clear();}
}
