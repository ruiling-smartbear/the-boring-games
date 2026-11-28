import {clamp} from './core.js';
export class GuessGame{
 constructor(kind='guesswho',width=960,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.mode='man';this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,shake:0,charge:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,round:1,correct:0,guesses:0});this.newRound();}
 start(){this.reset();this.status='running';}
 newRound(){this.answer=this.random()<.5?0:1;this.fancy=this.random()<.75?1-this.answer:this.answer;this.phase='guess';this.choice=null;this.reveal=0;this.timer=0;}
 setMode(mode){this.mode=mode==='woman'?'woman':'man';this.start();}
 choose(n){if(this.status!=='running'||this.phase!=='guess')return;this.choice=n;this.phase='opening';this.timer=.75;this.events.push('brush');}
 press(p){if(this.status!=='running')return;if(this.phase==='reveal'){this.round++;this.newRound();return;}this.choose(p?p.x<this.width/2?0:1:0);}
 keyDown(code){if(code==='Digit1'||code==='Digit2'){this.choose(code==='Digit1'?0:1);return true;}return false;}
 keyUp(){} move(){} release(){}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;if(this.phase==='opening'){this.timer-=dt;this.reveal=clamp(1-this.timer/.75,0,1);if(this.timer<=0){this.phase='reveal';this.guesses++;if(this.choice===this.answer){this.correct++;this.score+=20;this.events.push('chime');}else this.events.push('boing');}}}
 resize(old,width){this.width=width;}
}
