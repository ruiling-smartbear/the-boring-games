import {clamp} from './core.js';
import {paperBox as box,text} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
export class TilesGame{
 constructor(kind='tiles2048',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,grid:Array(16).fill(0),moves:0,spawned:-1,pulse:0,pointer:null,won:false,history:null});this.spawn();this.spawn();}
 start(){this.reset();this.status='running';}
 spawn(){const empty=this.grid.map((n,i)=>n? -1:i).filter(i=>i>=0);if(!empty.length)return;this.spawned=empty[Math.floor(this.random()*empty.length)];this.grid[this.spawned]=this.random()<.9?2:4;this.pulse=.18;}
 shift(direction){if(this.status!=='running')return false;const next=this.grid.slice(),old=this.grid.slice();let points=0;
 for(let lane=0;lane<4;lane++){const indices=Array.from({length:4},(_,i)=>direction==='left'?lane*4+i:direction==='right'?lane*4+3-i:direction==='up'?i*4+lane:(3-i)*4+lane);const values=indices.map(i=>old[i]).filter(Boolean),out=[];for(let i=0;i<values.length;i++){if(values[i]===values[i+1]){out.push(values[i]*2);points+=values[i]*2;i++;}else out.push(values[i]);}indices.forEach((id,i)=>next[id]=out[i]??0);}
 if(next.every((v,i)=>v===old[i])){if(!this.canMove())this.status='over';return false;}this.history={grid:old,score:this.score,moves:this.moves};this.grid=next;this.score+=points;this.moves++;this.spawn();this.events.push(points?'merge':'key');if(this.grid.some(n=>n>=2048)&&!this.won){this.won=true;this.events.push('chime');}if(!this.canMove())this.status='over';return true;
 }
 canMove(){return this.grid.some(n=>!n)||this.grid.some((v,i)=>(i%4<3&&v===this.grid[i+1])||(i<12&&v===this.grid[i+4]));}
 undo(){if(!this.history)return;this.grid=this.history.grid;this.score=this.history.score;this.moves=this.history.moves;this.history=null;this.status='running';}
 keyDown(code){const d={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'}[code];if(!d)return false;this.shift(d);return true;}
 keyUp(){} press(p){if(this.status==='running')this.pointer=p??null;this.last=p??null;}move(p){this.last=p;}release(){if(!this.pointer||!this.last){this.pointer=null;this.last=null;return;}const dx=this.last.x-this.pointer.x,dy=this.last.y-this.pointer.y;if(Math.hypot(dx,dy)>20)this.shift(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');this.pointer=this.last=null;}
 update(dt){if(this.status!=='running')return;this.t+=clamp(dt,0,.05);this.pulse=Math.max(0,this.pulse-dt);}
 resize(old,width){this.width=width;this.pointer=this.last=null;}
}
export function drawTiles(c,g,w){c.fillStyle='#F3E2B9';c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-pocket-room',w,360);const size=Math.min(278,w-44),cell=size/4,x=(w-size)/2,y=65;box(c,x-7,y-7,size+14,size+14,'#b3ad91',2);const colors=['#e8d9b4','#ebd09c','#e4b26b','#e99369','#e2785b','#c36b55','#91b5a5','#6b9b99','#6d91a7','#587d99','#416b92','#E5A623'];for(let i=0;i<16;i++){const value=g.grid[i],level=value?Math.log2(value):0,px=x+i%4*cell+4,py=y+Math.floor(i/4)*cell+4,extra=i===g.spawned?Math.sin(g.pulse/.18*Math.PI)*2:0;box(c,px-extra,py-extra,cell-8+extra*2,cell-8+extra*2,colors[Math.min(level,colors.length-1)],i);if(value)text(c,String(value),px+cell/2-4,py+cell/2+5,level>9?21:level>6?24:29,level>4?'#fff3d2':'#333b41');}}
