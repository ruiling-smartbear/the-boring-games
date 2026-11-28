import {clamp} from './core.js';
export const QUIET_GAMES=['threehairs','peeltape'];
export function hairPositions(w){return [-1,0,1].map((d,i)=>({x:w/2+d*29,y:143+Math.abs(d)*5,tx:w/2+d*39,ty:[88,68,83][i]}));}
export function tapeLayout(w){const gap=Math.min(165,(w-52)/3);return Array.from({length:9},(_,i)=>({x:w/2+(i%3-1)*gap-gap*.42,y:100+Math.floor(i/3)*67,w:gap*.84,h:43,progress:0,peeled:false,color:['#EF6D5A','#91CDB6','#E5A623','#68B7D4'][i%4]}));}
export class QuietToyGame{
 constructor(kind,width=640,random=Math.random){this.kind=kind;this.width=width;this.random=random;this.reset();}
 reset(){Object.assign(this,{status:'ready',t:0,score:0,held:false,charge:0,shake:0,events:[],particles:[],waves:[],toast:'',toastTimer:0,pointer:null,round:0,totalPlucked:0,caught:0,flying:[]});this.fresh();}
 fresh(){this.round++;this.held=false;this.pointer=null;this.grabbed=-1;this.startPoint=null;this.refill=0;if(this.kind==='threehairs'){this.hairs=[false,false,false];this.stretch=0;this.phase='play';this.watch='sleep';this.watchClock=3.2+this.random()*1.8;this.phaseClock=0;}else{this.tapes=tapeLayout(this.width);this.phase='play';}}
 start(){this.reset();this.status='running';}
 next(){if(this.status!=='running')return false;this.fresh();return true;}
 catchHand(){if(this.phase!=='play')return;this.caught++;this.phase='caught';this.phaseClock=1.1;this.held=false;this.grabbed=-1;this.stretch=0;this.shake=4;}
 press(p){if(this.status!=='running'||this.phase!=='play'||this.refill>0)return false;this.pointer=p??null;this.startPoint=p??null;
  if(this.kind==='threehairs'){
   if(this.watch==='awake'){this.catchHand();return false;}
   const positions=hairPositions(this.width);let i=p?positions.map((h,i)=>({i,d:Math.min(Math.hypot(p.x-h.tx,p.y-h.ty),Math.hypot(p.x-h.x,p.y-h.y))})).filter(h=>!this.hairs[h.i]&&h.d<43).sort((a,b)=>a.d-b.d)[0]?.i:this.hairs.findIndex(h=>!h);
   if(i===undefined||i<0)return false;this.grabbed=i;this.held=true;this.stretch=0;return true;
  }
  const i=p?this.tapes.findIndex(t=>!t.peeled&&p.x>=t.x-8&&p.x<=t.x+t.w&&p.y>=t.y-6&&p.y<=t.y+t.h+8):this.tapes.findIndex(t=>!t.peeled);if(i<0)return false;this.grabbed=i;this.grabBase=this.tapes[i].progress;this.held=true;return true;
 }
 move(p){if(this.status!=='running')return;this.pointer=p;if(!this.held||this.grabbed<0||!this.startPoint)return;
  if(this.kind==='threehairs'){if(this.watch==='awake'){this.catchHand();return;}this.stretch=clamp((this.startPoint.y-p.y)/48,0,1);if(this.stretch>=1)this.pluck();}
  else{const tape=this.tapes[this.grabbed],distance=Math.hypot(p.x-this.startPoint.x,p.y-this.startPoint.y);tape.progress=clamp(this.grabBase+distance/Math.min(70,tape.w*.65),0,1);if(tape.progress>=1)this.peel();}
 }
 pluck(){if(this.phase!=='play'||this.grabbed<0||this.hairs[this.grabbed]||this.watch==='awake')return false;const h=hairPositions(this.width)[this.grabbed];this.hairs[this.grabbed]=true;this.totalPlucked++;this.score+=10;this.flying.push({kind:'hair',x:h.tx,y:h.ty-36,vx:(this.random()-.5)*35,vy:-60,angle:0,life:1.2});this.held=false;this.grabbed=-1;this.stretch=0;if(this.hairs.every(Boolean)){this.phase='bald';this.phaseClock=1.3;this.score+=30;}return true;}
 peel(){if(this.grabbed<0||this.tapes[this.grabbed].peeled)return false;const t=this.tapes[this.grabbed];t.peeled=true;t.progress=1;this.score++;this.flying.push({kind:'tape',x:t.x+t.w,y:t.y,vx:40,vy:-45,angle:0,life:.85,color:t.color,w:t.w,h:t.h});this.held=false;this.grabbed=-1;if(this.tapes.every(t=>t.peeled))this.refill=.8;return true;}
 release(){this.held=false;this.grabbed=-1;this.startPoint=null;this.pointer=null;}
 keyDown(code){if(code!=='Space')return false;if(this.status==='running'&&!this.held)this.press();return true;}
 keyUp(code){if(code==='Space')this.release();}
 update(dt){if(this.status!=='running')return;dt=clamp(dt,0,.05);this.t+=dt;this.shake=Math.max(0,this.shake-dt*8);
  if(this.kind==='threehairs'){
   if(this.phase==='play'){
    this.watchClock-=dt;if(this.watchClock<=0){this.watch=this.watch==='sleep'?'warning':this.watch==='warning'?'awake':'sleep';this.watchClock=this.watch==='sleep'?2.6+this.random()*1.7:this.watch==='warning'?1:1.6;}
    if(this.held&&this.watch==='awake')this.catchHand();
    if(this.held&&this.grabbed>=0&&!this.startPoint){this.stretch+=dt*.78;if(this.stretch>=1)this.pluck();}
    if(!this.held)this.stretch=Math.max(0,this.stretch-dt*6);
   }else{this.phaseClock-=dt;if(this.phaseClock<=0){if(this.phase==='bald')this.fresh();else{this.phase='play';this.watch='sleep';this.watchClock=3.5;}}}
  }else{
   if(this.held&&this.grabbed>=0&&!this.startPoint){this.tapes[this.grabbed].progress=clamp(this.tapes[this.grabbed].progress+dt*.8,0,1);if(this.tapes[this.grabbed].progress>=1)this.peel();}
   if(this.refill>0){this.refill-=dt;if(this.refill<=0)this.fresh();}
  }
  for(const f of this.flying){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=180*dt;f.angle+=dt*1.3;f.life-=dt;}this.flying=this.flying.filter(f=>f.life>0);
 }
 resize(old,width){const ratio=width/old;this.width=width;this.release();for(const f of this.flying)f.x*=ratio;if(this.kind==='peeltape'){const fresh=tapeLayout(width);fresh.forEach((t,i)=>{t.progress=this.tapes[i].progress;t.peeled=this.tapes[i].peeled;});this.tapes=fresh;}}
}
