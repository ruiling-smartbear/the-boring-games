import {clamp} from './core.js';

export const TANGHULU_ITEMS=[
 {id:'hawthorn',name:'山楂',h:29},{id:'strawberry',name:'草莓',h:34},{id:'milkskin',name:'奶皮子',h:28},{id:'grape',name:'葡萄',h:31},
 {id:'orange',name:'橘子',h:29},{id:'mochi',name:'糯米团',h:29},{id:'banana',name:'香蕉',h:30},{id:'chili',name:'辣椒',h:36},
 {id:'plane',name:'玩具飞机',h:30},{id:'ultra',name:'奥特曼',h:43},{id:'duck',name:'小黄鸭',h:31},{id:'gamepad',name:'手柄',h:29},
 {id:'gta6',name:'GTA6 卡带',h:36},{id:'mahjong',name:'麻将',h:31},{id:'slipper',name:'拖鞋',h:37},{id:'broccoli',name:'西兰花',h:34}
];
export function tanghuluTrays(width,page=0){const cols=width<500?2:4,rows=8/cols,left=24,cell=(width*.53-24)/cols,height=196/rows;return TANGHULU_ITEMS.slice(page*8,page*8+8).map((item,i)=>({...item,x:left+(i%cols)*cell,y:95+Math.floor(i/cols)*height,w:cell-5,h:height-5}));}
export function tanghuluPieces(g,horizontal=false){const sum=g.parts.reduce((n,p)=>n+p.h+3,0),scale=Math.min(1,(horizontal?g.width*.66:218)/Math.max(1,sum));let cursor=0;return g.parts.map(p=>{const d=(p.h+3)*scale,mid=cursor+d/2;cursor+=d;return{...p,x:horizontal?g.width/2-sum*scale/2+mid:g.width*.78,y:horizontal?207:292-mid,scale};});}
export class TanghuluGame{
 constructor(kind='tanghulu',width=640,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,round:1,served:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,page:0,cursor:0,serial:0});this.newStick();}
 newStick(){Object.assign(this,{phase:'build',page:0,cursor:0,parts:[],sugar:0,heat:0,quality:1,coatBins:Array(8).fill(0),turn:0,cool:0,fan:0,phaseAge:0,soundClock:0,hand:null,receipt:null,held:false});}
 start(){this.reset();this.status='running';}
 add(id,customName=''){
  if(this.status!=='running'||this.phase!=='build'||this.parts.length>=7)return false;
  const item=id==='custom'?{id,name:customName.trim().slice(0,10),h:34}:TANGHULU_ITEMS.find(p=>p.id===id);if(!item?.name)return false;
  const source=tanghuluTrays(this.width,this.page).find(p=>p.id===id);
  this.parts.push({...item,age:0,serial:this.serial++,source:source?{x:source.x+source.w/2,y:source.y+source.h*.4}:{x:this.width*.35,y:287},tilt:(this.random()-.5)*.16});
  this.events.push(['plane','ultra','gta6','gamepad','mahjong','slipper'].includes(id)?'candy-toy':'candy-thread');return true;
 }
 undo(){if(this.status==='running'&&this.phase==='build'&&this.parts.length){this.parts.pop();this.events.push('pluck');return true;}return false;}
 changePage(){if(this.status==='running'&&this.phase==='build'){this.page=1-this.page;this.cursor=0;this.events.push('candy-dish');}}
 get coating(){return this.coatBins.reduce((n,v)=>n+v,0)/8;}
 go(phase){this.phase=phase;this.phaseAge=0;this.held=false;this.pointer=null;this.soundClock=0;}
 advance(){
  if(this.status!=='running')return false;
  if(this.phase==='build'&&this.parts.length){this.go('cook');this.events.push('candy-dish');return true;}
  if(this.phase==='cook'&&this.sugar>=.36&&this.sugar<1.05){this.quality=this.sugar<.55?.55:this.sugar>.82?.62:1;this.go('coat');this.events.push('candy-dip');return true;}
  if(this.phase==='coat'&&this.coating>=.7){this.go('cool');this.events.push('candy-lift');return true;}
  if(this.phase==='burnt'){this.sugar=0;this.heat=0;this.go('cook');this.events.push('candy-dish');return true;}
  if(this.phase==='served'){this.round++;this.newStick();return true;}return false;
 }
 press(p){if(this.status!=='running')return;this.held=true;this.pointer=p??null;
  if(this.phase==='build'){const tray=p&&tanghuluTrays(this.width,this.page).find(q=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h);if(tray)this.add(tray.id);else if(!p){this.add(TANGHULU_ITEMS[this.page*8+this.cursor%8].id);this.cursor++;}this.held=false;}
 }
 move(p){if(this.status!=='running')return;const before=this.pointer;this.pointer=p;if(!this.held||!before)return;
  if(this.phase==='coat')this.turn+=clamp((p.x-before.x)*.025,-.6,.6);
  if(this.phase==='cool')this.fan=clamp(this.fan+Math.abs(p.x-before.x)/180,0,1);
 }
 release(){this.held=false;this.pointer=null;}
 keyDown(code){if(!['Space','Enter','Backspace','KeyN','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8'].includes(code))return false;if(this.status!=='running')return true;
  if(code==='Enter')this.advance();else if(code==='Backspace')this.undo();else if(code==='KeyN')this.changePage();else if(code.startsWith('Digit')&&this.phase==='build')this.add(TANGHULU_ITEMS[this.page*8+Number(code.slice(-1))-1].id);else if(code==='Space'&&!this.held)this.press();return true;
 }
 keyUp(code){if(code==='Space')this.release();}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.phaseAge+=dt;this.soundClock-=dt;this.fan=Math.max(0,this.fan-dt*1.4);for(const p of this.parts)p.age+=dt;
  if(this.phase==='cook'){
   this.heat=clamp(this.heat+dt*(this.held?.8:-.7),0,1);this.sugar+=this.heat*dt*.155;
   if(this.heat>.15&&this.soundClock<=0){this.events.push('candy-boil');this.soundClock=.32;}
   if(this.sugar>=1.05){this.go('burnt');this.events.push('candy-burn');}
  }
  if(this.phase==='coat'&&this.held){this.turn+=dt*3.4;const bin=Math.floor(((this.turn%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*8);for(const [offset,amount]of [[0,1],[-1,.55],[1,.55]]){const n=(bin+offset+8)%8;this.coatBins[n]=Math.min(1,this.coatBins[n]+dt*1.7*amount);}if(this.soundClock<=0){this.events.push('candy-roll');this.soundClock=.45;}}
  if(this.phase==='cool'){
   const wind=this.held?1:this.fan;this.cool=clamp(this.cool+dt*(.025+wind*.32),0,1);if(wind>.2&&this.soundClock<=0){this.events.push('candy-fan');this.soundClock=.36;}
   if(this.cool>=1){this.go('wrap');this.events.push('candy-paper');}
  }
  if(this.phase==='wrap'&&this.phaseAge>=1.15){
   const points=Math.round(100*this.quality+this.coating*60+new Set(this.parts.map(p=>p.id+':'+p.name)).size*9);this.score+=points;this.served++;this.receipt={points,quality:this.quality===1?'脆壳':this.quality<.6?'软糖衣':'焦香',names:this.parts.map(p=>p.name),number:this.served};this.go('served');this.events.push('candy-crack');
  }
 }
 resize(old,width){this.width=width;const ratio=width/old;for(const p of this.parts)p.source.x*=ratio;this.pointer=null;this.held=false;}
}
