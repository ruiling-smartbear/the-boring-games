import {clamp} from './core.js';
export const HOTPOT_ITEMS=[
 {id:'beef',name:'雪花肥牛',kind:'food',value:42,ready:1.8,late:4.6},{id:'shrimp',name:'虾滑',kind:'food',value:38,ready:2.8,late:6},
 {id:'tripe',name:'毛肚',kind:'food',value:45,ready:1.2,late:2.8},{id:'lotus',name:'藕片',kind:'food',value:24,ready:2.5,late:6},
 {id:'noodle',name:'宽粉',kind:'food',value:28,ready:2.2,late:5.5},{id:'potato',name:'土豆片',kind:'food',value:19,ready:2.8,late:6.5},
 {id:'mushroom',name:'香菇',kind:'food',value:25,ready:2.5,late:6},{id:'cabbage',name:'娃娃菜',kind:'food',value:18,ready:1,late:2.8},
 {id:'sock',name:'落单袜子',kind:'junk',value:0},{id:'eraser',name:'半块橡皮',kind:'junk',value:0},{id:'cap',name:'瓶盖',kind:'junk',value:0},
 {id:'receipt',name:'上一桌小票',kind:'junk',value:0},{id:'ice',name:'一块冰',kind:'junk',value:1},{id:'rind',name:'榴莲壳',kind:'junk',value:0},
 {id:'empty',name:'空气',kind:'junk',value:0},{id:'gta6',name:'GTA6 卡带',kind:'prize',value:55}
];
export const HOTPOT_HINTS=['进口','鲜','限量','弹牙','老板私藏','一大块','有点绿','今日特供','老顾客都点','好像挺贵'];
export const HOTPOT_GUESTS=[{name:'你',animal:'bear',color:'#E5A623'},{name:'干饭王',animal:'pig',color:'#EF6D5A'},{name:'省钱蛙',animal:'frog',color:'#91CDB6'},{name:'随缘鸭',animal:'duck',color:'#68B7D4'}];
export class HotpotGame{
 constructor(kind='hotpot',width=640,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,round:0,phase:'auction',phaseAge:0,pointer:null,guests:HOTPOT_GUESTS.map(p=>({...p,cash:88,points:0,eaten:0,bidFlash:0,lastBid:0})),history:[],soundClock:0});this.beginLot();}
 start(){this.reset();this.status='running';}
 beginLot(){
  this.round++;const item=HOTPOT_ITEMS[Math.min(HOTPOT_ITEMS.length-1,Math.floor(this.random()*HOTPOT_ITEMS.length))];
  // Both the sealed contents and the unreliable clue are fixed before any bid.
  const clue=this.random()<.48?HOTPOT_HINTS[Math.min(HOTPOT_HINTS.length-1,Math.floor(this.random()*HOTPOT_HINTS.length))]:null;
  Object.assign(this,{phase:'auction',phaseAge:0,lot:{item,clue,clueAt:.8+this.random()*1.9},hint:'',hintLife:0,price:0,leader:null,remaining:4.5,auctionAge:0,passed:false,paid:false,cookAge:0,outcome:null,revealAge:0,held:false,foodX:this.width*(.43+this.random()*.14),foodY:239});
  this.botTimers=this.guests.map((_,i)=>i? .5+this.random()*.7:0);this.botLimits=this.guests.map((p,i)=>i?Math.min(p.cash,Math.round((i===1?13:i===2?5:7)+this.random()*(i===1?19:i===2?15:23))):0);
 }
 get canBid(){return this.status==='running'&&this.phase==='auction'&&!this.passed&&this.leader!==0;}
 bid(step=2,bidder=0){
  if(this.status!=='running'||this.phase!=='auction'||!Number.isInteger(bidder)||bidder<0||bidder>3||!Number.isFinite(step)||step<1)return false;
  if(this.leader===bidder||(bidder===0&&this.passed))return false;const amount=this.price+step;if(amount>this.guests[bidder].cash)return false;
  this.price=amount;this.leader=bidder;this.guests[bidder].bidFlash=.65;this.guests[bidder].lastBid=amount;this.remaining=Math.max(this.remaining,1.35);this.events.push('pot-bid');return true;
 }
 pass(){if(this.status==='running'&&this.phase==='auction'&&this.leader!==0){this.passed=true;this.remaining=Math.min(this.remaining,1.4);return true;}return false;}
 closeAuction(){
  if(this.status!=='running'||this.phase!=='auction'||this.paid)return false;this.paid=true;this.phase='reveal';this.phaseAge=0;this.held=false;this.hint='';
  if(this.leader!==null)this.guests[this.leader].cash-=this.price;this.events.push('pot-hammer');return true;
 }
 resolve(points,label){
  if(this.status!=='running'||!['cook','reveal'].includes(this.phase))return false;const winner=this.leader;
  if(winner!==null){this.guests[winner].points+=points;if(points>0)this.guests[winner].eaten++;}this.score=this.guests[0].points;
  this.outcome={winner,item:this.lot.item,price:this.price,points,label};this.history.push(this.outcome);this.phase='result';this.phaseAge=0;this.held=false;return true;
 }
 scoop(){
  if(this.status!=='running'||this.phase!=='cook'||this.leader!==0)return false;
  const item=this.lot.item;
  if(item.kind==='junk'){this.events.push('pot-junk');return this.resolve(item.value,item.name);}
  if(item.kind==='prize'){this.events.push('pot-bowl');return this.resolve(item.value,'捞到宝了');}
  const raw=this.cookAge<item.ready,late=this.cookAge>item.late,quality=raw?.25:late?.45:1;this.events.push('pot-scoop');return this.resolve(Math.round(item.value*quality),raw?'还没涮好':late?'煮老了':'刚刚好');
 }
 discard(){if(this.status==='running'&&this.phase==='cook'){this.events.push('pot-junk');return this.resolve(0,'退给锅底');}return false;}
 next(){if(this.status!=='running'||this.phase!=='result')return false;if(this.round>=8){this.phase='finished';this.status='over';const rank=1+this.guests.slice(1).filter(p=>p.points>this.score).length;this.result=`第 ${rank} 名 · 吃到 ${this.guests[0].eaten} 盘`;this.events.push('pot-bowl');}else this.beginLot();return true;}
 press(p){if(this.status!=='running')return;this.pointer=p??null;if(this.phase==='auction')this.bid(2);else if(this.phase==='cook'){if(!p||Math.hypot(p.x-this.foodX,p.y-this.foodY)<42)this.scoop();}else if(this.phase==='result')this.next();}
 move(p){this.pointer=p;}
 release(){this.held=false;}
 keyDown(code){if(!['Space','Enter','KeyX','Digit1','Digit2','Digit3'].includes(code))return false;if(this.status!=='running')return true;if(code==='Space'){if(!this.held){this.press();this.held=true;}}else if(code==='Enter')this.next();else if(code==='KeyX'){if(this.phase==='cook')this.discard();else this.pass();}else if(this.phase==='auction')this.bid({Digit1:2,Digit2:5,Digit3:10}[code]);return true;}
 keyUp(code){if(code==='Space')this.release();}
 update(dt){
  if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.phaseAge+=dt;this.soundClock-=dt;for(const p of this.guests)p.bidFlash=Math.max(0,p.bidFlash-dt);
  if(this.phase==='auction'){
   this.remaining-=dt;this.auctionAge+=dt;this.hintLife=Math.max(0,this.hintLife-dt);if(this.lot.clue&&this.auctionAge>=this.lot.clueAt&&this.auctionAge-dt<this.lot.clueAt){this.hint=this.lot.clue;this.hintLife=1.6;}
   for(let i=1;i<4;i++){this.botTimers[i]-=dt;if(this.botTimers[i]>0)continue;this.botTimers[i]=.6+this.random()*.9;const step=this.random()<.22?4:2;if(this.leader!==i&&this.price+step<=this.botLimits[i]&&this.random()<.76)this.bid(step,i);}
   if(this.remaining<=0||this.auctionAge>=11)this.closeAuction();
  }else if(this.phase==='reveal'){
   if(this.phaseAge>=1.1){this.events.push('pot-open');if(this.leader===0){this.phase='cook';this.phaseAge=0;this.cookAge=0;}else{const item=this.lot.item;this.resolve(this.leader===null?0:Math.round(item.value*(item.kind==='food'?.75+this.random()*.25:1)),this.leader===null?'流拍':item.kind==='junk'?'拍了个寂寞':this.guests[this.leader].name+'拍走了');}}
  }else if(this.phase==='cook'){
   this.cookAge+=dt;this.foodY=236+Math.sin(this.t*2.8)*6;if(this.soundClock<=0){this.events.push('pot-simmer');this.soundClock=.65;}
  }
 }
 resize(old,width){this.width=width;this.foodX*=width/old;this.pointer=null;this.held=false;}
}
