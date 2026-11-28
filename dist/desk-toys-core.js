import {clamp} from './core.js';
export const DESK_GAMES=['corn','sunflower','edamame','thinice','pens'];
export const PEN_COLORS=['#1756B8','#EF6D5A','#91CDB6','#E5A623','#68B7D4','#b49eaf','#8f9f7a','#cf9c79'];
export function cornLayout(w){const cells=[];for(let row=0;row<25;row++)for(let col=0;col<17;col++){const dx=(col-8)*7.7,dy=(row-12)*8.25;if((dx/65)**2+(dy/111)**2>.95)continue;cells.push({x:w*.46+dx,y:184+dy,rx:3.4,ry:3.8,popped:false,pulse:0});}return cells;}
export function sunflowerLayout(w){return Array.from({length:310},(_,i)=>{const angle=i*2.399963229728653,r=5.4*Math.sqrt(i+.5);return{x:w*.45+Math.cos(angle)*r,y:190+Math.sin(angle)*r,angle:angle+.5,rx:2.8,ry:4.1,popped:false,pulse:0};});}
export function edamameLayout(w){const cols=w<500?2:4,gap=(w-60)/cols;return Array.from({length:8},(_,i)=>({x:30+(i%cols+.5)*gap,y:111+Math.floor(i/cols)*(cols===2?54:118),w:Math.min(125,gap*.82),h:35,count:0,popped:false,pulse:0}));}
export const iceBounds=w=>({x:w/2-Math.min(460,w-54)/2,y:89,w:Math.min(460,w-54),h:214});
function clip(poly,nx,ny,d){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],va=a.x*nx+a.y*ny-d,vb=b.x*nx+b.y*ny-d;if(va<=0)out.push(a);if((va<=0)!==(vb<=0)){const t=va/(va-vb);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}}return out;}
export function iceLayout(w,rng=Math.random){const b=iceBounds(w),sites=Array.from({length:24},(_,i)=>({x:b.x+(i%6+.25+rng()*.5)*b.w/6,y:b.y+(Math.floor(i/6)+.25+rng()*.5)*b.h/4}));return sites.map((s,i)=>{let poly=[{x:b.x,y:b.y},{x:b.x+b.w,y:b.y},{x:b.x+b.w,y:b.y+b.h},{x:b.x,y:b.y+b.h}];for(let j=0;j<sites.length;j++){if(i===j)continue;const p=sites[j];poly=clip(poly,p.x-s.x,p.y-s.y,(p.x*p.x+p.y*p.y-s.x*s.x-s.y*s.y)/2);}return{...s,poly,stage:0,pulse:0};});}
export function penLayout(w,count=w<500?6:8,sheet=1){const gap=Math.min(61,(w-70)/count);return Array.from({length:count},(_,i)=>({x:w/2+(i-(count-1)/2)*gap,y:185,color:PEN_COLORS[(i+sheet-1)%PEN_COLORS.length],out:false,pulse:0,cooldown:0}));}
function inside(p,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;}
export class DeskToyGame{
 constructor(kind,width=640,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,sheet:0,bits:[],collected:0,cooldown:0,refill:0});this.newToy();}
 newToy(){this.sheet++;this.cells=this.kind==='corn'?cornLayout(this.width):this.kind==='sunflower'?sunflowerLayout(this.width):this.kind==='edamame'?edamameLayout(this.width):this.kind==='thinice'?iceLayout(this.width,this.random):penLayout(this.width,undefined,this.sheet);this.held=false;this.pointer=null;this.refill=0;this.cooldown=0;}
 next(){if(this.status!=='running')return false;this.newToy();if(['corn','thinice','pens'].includes(this.kind))this.events.push('desk-refill');return true;}
 start(){this.reset();this.status='running';}
 press(p){if(this.status!=='running')return;this.held=true;this.pointer=p??null;this.hit(p);this.cooldown=.12;}
 move(p){if(this.status!=='running')return;const from=this.pointer;this.pointer=p;if(this.held){const n=from?Math.max(1,Math.min(90,Math.ceil(Math.hypot(p.x-from.x,p.y-from.y)/8))):1;for(let i=1;i<=Math.max(1,n);i++)this.hit(from?{x:from.x+(p.x-from.x)*i/n,y:from.y+(p.y-from.y)*i/n}:p);}}
 release(){this.held=false;this.pointer=null;}
 keyDown(code){if(code!=='Space')return false;if(this.status==='running'&&!this.held)this.press();return true;}
 keyUp(code){if(code==='Space')this.release();}
 hit(p){
  if(this.status!=='running'||this.refill>0)return false;let cell;
  if(['corn','sunflower'].includes(this.kind)){const available=this.cells.filter(c=>!c.popped);cell=p?[...this.cells].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).find(c=>Math.hypot(c.x-p.x,c.y-p.y)<14):available[0];if(!cell||cell.popped)return false;cell.popped=true;cell.pulse=.2;const target=this.width*.79+(this.random()-.5)*34,T=1.1;this.bits.push({x:cell.x,y:cell.y,vx:(target-cell.x)/T,vy:(316-cell.y-300*T*T)/T,angle:this.random(),spin:(this.random()-.5)*9,life:2,kind:this.kind==='sunflower'?'seed':'kernel',landed:false});this.score++;if(this.kind==='corn')this.events.push('desk-corn');}
  else if(this.kind==='edamame'){cell=p?this.cells.find(c=>!c.popped&&Math.abs(c.x-p.x)<c.w/2+5&&Math.abs(c.y-p.y)<24):this.cells.find(c=>!c.popped);if(!cell)return false;cell.count++;cell.popped=cell.count===3;cell.pulse=.25;const T=.9,target=this.width*(.15+this.random()*.7);this.bits.push({x:cell.x+(cell.count-2)*cell.w*.2,y:cell.y,vx:(target-cell.x)/T,vy:(316-cell.y-300*T*T)/T,angle:this.random(),spin:5,life:2,kind:'bean',landed:false});this.score++;}
  else if(this.kind==='thinice'){cell=p?this.cells.find(c=>c.stage<2&&inside(p,c.poly)):this.cells.find(c=>c.stage<2);if(!cell)return false;cell.stage=2;const poly=cell.poly.map(q=>({x:q.x-cell.x,y:q.y-cell.y}));this.bits.push({x:cell.x,y:cell.y,vx:(this.random()-.5)*90,vy:-25-this.random()*55,angle:0,spin:(this.random()-.5)*4,life:.8,kind:'ice',poly});for(const c of this.cells)if(c.stage===0&&Math.hypot(c.x-cell.x,c.y-cell.y)<90){c.stage=1;c.pulse=.3;}this.score++;this.events.push('desk-ice');}
  else{cell=p?this.cells.find(c=>Math.abs(c.x-p.x)<23&&p.y>93&&p.y<295):this.cells[Math.floor(this.score)%this.cells.length];if(!cell||cell.cooldown>0)return false;cell.out=!cell.out;cell.pulse=.2;cell.cooldown=.13;this.score++;this.events.push(cell.out?'desk-pen-down':'desk-pen-up');}
  if(this.kind!=='pens'&&this.cells.every(c=>['corn','sunflower','edamame'].includes(this.kind)?c.popped:c.stage===2))this.refill=.85;
  return true;
 }
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.cooldown=Math.max(0,this.cooldown-dt);for(const c of this.cells){c.pulse=Math.max(0,c.pulse-dt);c.cooldown=Math.max(0,(c.cooldown||0)-dt);}
  if(this.refill>0){this.refill-=dt;if(this.refill<=0){this.newToy();if(['corn','thinice','pens'].includes(this.kind))this.events.push('desk-refill');}}
  else if(this.held&&this.cooldown<=0){this.hit(this.pointer);this.cooldown=this.kind==='pens'?.15:this.kind==='edamame'?.22:['corn','sunflower'].includes(this.kind)?.035:.1;}
  for(const b of this.bits){b.life-=dt;if(b.landed)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.kind==='ice'?420:600)*dt;b.angle+=b.spin*dt;if(b.kind!=='ice'&&b.y>=316){b.y=316;b.landed=true;this.collected++;}}
  this.bits=this.bits.filter(b=>b.life>0).slice(-600);
 }
 resize(old,width){const ratio=width/old;this.width=width;this.pointer=null;this.held=false;
  if(['corn','sunflower','edamame'].includes(this.kind)){const fresh=this.kind==='corn'?cornLayout(width):this.kind==='sunflower'?sunflowerLayout(width):edamameLayout(width);fresh.forEach((c,i)=>{c.popped=this.cells[i]?.popped||false;if(this.kind==='edamame')c.count=this.cells[i]?.count||0;});this.cells=fresh;}
  else if(this.kind==='pens'){const fresh=penLayout(width,this.cells.length,this.sheet);fresh.forEach((c,i)=>{c.out=this.cells[i].out;});this.cells=fresh;}
  else{const before=iceBounds(old),after=iceBounds(width),map=x=>after.x+(x-before.x)/before.w*after.w;for(const c of this.cells){c.x=map(c.x);for(const p of c.poly)p.x=map(p.x);}}
  for(const b of this.bits){b.x*=ratio;b.vx*=ratio;}
 }
}
