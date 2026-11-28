import {paperOval as oval,paperBox as box,line} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {drawCandyItem} from './tanghulu-view.js';
const ink='#333b41',cream='#F3E2B9',blue='#1756B8',mint='#91CDB6',coral='#EF6D5A',gold='#E5A623';
function poly(c,p,col){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();}
function text(c,s,x,y,size=13,col=ink){c.fillStyle=col;c.font=`700 ${size}px "Chalkboard SE","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(s,x,y);}
function food(c,item,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);const id=item.id;
 if(id==='beef'){for(let i=0;i<3;i++){c.save();c.translate((i-1)*12,Math.abs(i-1)*4);c.rotate((i-1)*.35);poly(c,[[-12,-16],[7,-18],[13,-7],[10,14],[-10,15],[-15,4]],'#d98d83');line(c,[[-9,-12],[3,-5],[-6,2],[6,10]],cream,4);c.restore();}}
 if(id==='shrimp'){for(const [i,[dx,dy]]of [[-13,4],[9,3],[-1,-11]].entries()){oval(c,dx,dy,12,9,'#f1d3ad',i);line(c,[[dx-6,dy],[dx+5,dy-3]],'#d9a692',2);}}
 if(id==='tripe'){poly(c,[[-25,-10],[-10,-18],[14,-14],[27,7],[16,18],[-10,15]],'#9b9f94');for(let i=0;i<7;i++)line(c,[[-18+i*6,-10],[-15+i*6,10]],'#626e68',2);}
 if(id==='lotus'){oval(c,0,0,24,21,'#ecd7ad',2);for(let i=0;i<6;i++){const a=i*Math.PI/3;oval(c,Math.cos(a)*13,Math.sin(a)*11,4,5,'#b9956f',i);}oval(c,0,0,3,4,'#b9956f',1);}
 if(id==='noodle'){for(let i=0;i<4;i++)line(c,[[-22+i*10,-20],[-24+i*10,-7],[-17+i*10,6],[-20+i*10,21]],'#efd7a4',6);}
 if(id==='potato'){for(let i=0;i<3;i++){c.save();c.translate((i-1)*12,(i-1)*5);oval(c,0,0,14,20,'#dec06f',i);line(c,[[-6,-10],[-7,5]],cream,1.5);c.restore();}}
 if(id==='mushroom'){box(c,-5,0,11,21,cream,1);oval(c,0,-5,25,17,'#9b805f',2);line(c,[[-11,-12],[10,2]],cream,2);line(c,[[10,-12],[-9,2]],cream,2);}
 if(id==='cabbage'){for(const d of [-1,0,1]){c.save();c.translate(d*10,0);c.rotate(d*.35);oval(c,0,-6,12,23,'#aec797',d);poly(c,[[-5,0],[6,0],[5,25],[-5,25]],cream);line(c,[[0,-23],[0,22]],'#d6dcaf',1.5);c.restore();}}
 if(id==='sock'){poly(c,[[-12,-23],[9,-24],[10,5],[25,9],[25,20],[13,25],[-13,19]],'#a6aaa0');line(c,[[-11,-17],[8,-18]],blue,6);line(c,[[-7,14],[9,18]],'#7d8d82',2);}
 if(id==='eraser'){poly(c,[[-25,-8],[10,-17],[28,-1],[-8,15]],'#d89f9d');poly(c,[[-25,-8],[-8,15],[-9,24],[-26,1]],'#bca7a0');poly(c,[[5,-15],[28,-1],[27,8],[4,3]],'#8aaeba');}
 if(id==='cap'){oval(c,0,5,23,12,blue,1);oval(c,0,-1,23,12,'#8fb4c0',3);for(let i=0;i<8;i++){const x=-19+i*5;line(c,[[x,3],[x,11]],'#5d8397',1.4);}}
 if(id==='receipt'){poly(c,[[-18,-25],[18,-23],[17,22],[10,19],[4,23],[-3,20],[-10,24],[-18,21]],'#f4e6c9');for(let i=0;i<5;i++)line(c,[[-11,-15+i*6],[11-(i%2)*7,-14+i*6]],'#8a907f',1.2);}
 if(id==='ice'){poly(c,[[-17,-18],[16,-20],[23,-9],[20,21],[-15,23],[-23,9]],'#a6c9cb');poly(c,[[-17,-18],[16,-20],[9,-7],[-23,9]],'#d6e3d6');line(c,[[10,-3],[12,14]],cream,2);}
 if(id==='rind'){poly(c,[[-25,8],[-21,-4],[-12,0],[-10,-20],[0,-12],[9,-24],[13,-8],[23,-10],[21,7],[28,12],[8,23],[-11,20]],'#a8b57c');poly(c,[[-17,8],[0,-5],[19,8],[6,19],[-7,17]],cream);}
 if(id==='empty'){line(c,[[-12,4],[-4,-1],[7,2],[14,-2]],'#9daf9e',1.5);}
 if(id==='gta6')drawCandyItem(c,{id:'gta6'},0,0,1.3);
 c.restore();}
function face(c,p,x,y,small=false){const r=small?15:18;c.save();c.translate(x,y);
 if(p.animal==='bear'){for(const d of [-1,1])oval(c,d*r*.75,-r*.7,r*.38,r*.4,'#c5aa7e',d);oval(c,0,0,r,r,'#d6bb8f',1);oval(c,0,7,8,6,cream,1,false);}
 if(p.animal==='pig'){for(const d of [-1,1])poly(c,[[d*8,-10],[d*20,-22],[d*18,-3]],'#dcad9c');oval(c,0,0,r,r,'#e6bcac',2);oval(c,0,8,9,6,'#d7a18e',1);for(const d of [-1,1])oval(c,d*3,8,1,1.6,ink,1,false);}
 if(p.animal==='frog'){for(const d of [-1,1])oval(c,d*11,-11,8,9,mint,d);oval(c,0,1,r+2,r-2,mint,2);}
 if(p.animal==='duck'){oval(c,0,0,r,r,gold,1);poly(c,[[-8,6],[17,4],[24,10],[11,15],[-8,12]],coral);}
 for(const d of [-1,1])oval(c,d*6,-3,1.6,2,ink,d,false);if(p.animal==='bear')oval(c,0,5,2.5,2,ink,2,false);c.restore();}
function drawPot(c,g,w){const x=w/2,y=239,r=Math.min(145,w*.32);oval(c,x,y+34,r*.9,30,'#b2946a',3);poly(c,[[x-r,y],[x+r,y],[x+r*.85,y+47],[x-r*.85,y+47]],'#bb8153');for(const d of [-1,1]){oval(c,x+d*(r+10),y+5,17,10,'#bb8153',1);oval(c,x+d*(r+10),y+4,9,5,'#d4bd94',1,false);}oval(c,x,y,r,45,'#e2bb7d',2);oval(c,x,y-2,r-7,38,'#c97845',1);line(c,[[x,y-37],[x,y+35]],'#e7c78e',4);
 c.save();c.beginPath();c.ellipse(x,y-2,r-10,35,0,0,Math.PI*2);c.clip();c.fillStyle='#d9b574';c.fillRect(x+3,y-40,r,85);c.restore();for(let i=0;i<14;i++){const a=i*2.4,rr=15+(i%5)*(r-30)/5,xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.22;oval(c,xx,yy,2+Math.sin(g.t*3+i)**2*2.5,1.5,'#edd8a8',i,false);}for(let i=0;i<3;i++){const rise=(g.t*22+i*17)%49;line(c,[[x-60+i*57,y-39-rise],[x-64+i*57,y-49-rise],[x-58+i*57,y-57-rise]],'#ebdfbd',2);}
 line(c,[[x-r*.66,y+29],[x+r*.67,y+30]],'#e5b27a',1.5);}
export function drawHotpot(c,g,w){
 c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-snack-stall',w,360);poly(c,[[12,67],[w-13,65],[w-8,355],[15,354]],'#d6bd94');for(let i=0;i<12;i++)line(c,[[18,81+i*23],[w-18,80+i*23]],'#c0a47b',.8);for(let i=0;i<4;i++){const x=w*(.12+i*.253);poly(c,[[x-36,286],[x+38,283],[x+40,349],[x-38,351]],i%2?'#bdcdb8':'#e8ceab');}
 drawPot(c,g,w);const center=w/2,auction=g.phase==='auction',revealing=g.phase==='reveal';
 box(c,18,18,65,25,'#fff0cd',1);text(c,g.round+' / 8 盘',50,35,12,blue);
 if(auction){
  oval(c,center,158,65,15,'#f5e7c7',1);const lift=0;poly(c,[[center-58,156-lift],[center-51,111-lift],[center-28,89-lift],[center+25,87-lift],[center+53,109-lift],[center+59,156-lift]],'#b7c7b7');line(c,[[center-40,111],[center+36,111]],'#95afa1',1.5);oval(c,center,88,9,6,'#b59d73',1);text(c,'?',center,140,32,blue);
  box(c,center-63,174,126,28,cream,1);text(c,g.price+' 锅币',center,193,20,blue);text(c,g.leader===null?'还没人出价':g.guests[g.leader].name+'出价',center,219,11);
  const bw=Math.min(140,w*.3);box(c,center-bw/2,51,bw,6,'#b6a789',1);box(c,center-bw/2,51,Math.max(1,bw*g.remaining/4.5),6,g.remaining<1.4?coral:mint,1);text(c,Math.max(0,g.remaining).toFixed(1)+'s',center,44,12,blue);
  if(g.hintLife>0){c.save();c.translate(center+Math.min(105,w*.24),108);c.rotate(.08);box(c,-30,-15,60,26,'#f5d987',1);text(c,g.hint,0,3,12,blue);c.restore();}
 }else{
  const item=g.lot.item;oval(c,center,151,62,14,'#f5e7c7',2);
  if(revealing){const lift=Math.min(1,g.phaseAge/1.1)*62;food(c,item,center,131,1);c.save();c.globalAlpha=Math.max(0,1-g.phaseAge/.9);poly(c,[[center-59,151-lift],[center-47,100-lift],[center+43,98-lift],[center+60,151-lift]],'#b7c7b7');c.restore();}
  else if(g.phase==='cook'){
   text(c,item.name,center,103,18,blue);food(c,item,g.foodX,g.foodY,1);if(item.kind==='food'){const bw=Math.min(190,w*.48),max=item.late+2;box(c,center-bw/2,120,bw,8,'#c7b492',1);box(c,center-bw/2+bw*item.ready/max,120,bw*(item.late-item.ready)/max,8,mint,1);const xx=center-bw/2+bw*Math.min(1,g.cookAge/max);line(c,[[xx,116],[xx,132]],blue,2);text(c,'生',center-bw/2,147,10);text(c,'刚好',center,147,10);text(c,'老',center+bw/2,147,10);}const px=g.pointer?.x??w*.77,py=g.pointer?.y??193;line(c,[[px+20,py-34],[g.foodX+8,g.foodY-5]],'#8c6a47',3);line(c,[[px+26,py-35],[g.foodX+15,g.foodY-4]],'#8c6a47',3);
  }else if(g.outcome){
   const o=g.outcome,k=Math.min(1,g.phaseAge/.8),x=o.winner===null?center:center+(w*(.12+o.winner*.253)-center)*k,y=138+(275-138)*k;food(c,item,x,y,1-.35*k);text(c,item.name,center,97,17,blue);text(c,o.label,center,125,14);text(c,o.winner===0?'+'+o.points+' 分 · 花了 '+o.price+' 锅币':o.winner===null?'':g.guests[o.winner].name+' · '+o.price+' 锅币',center,153,12,o.points>0?blue:coral);
  }
 }
 for(const [i,p]of g.guests.entries()){
  const x=w*(.12+i*.253);face(c,p,x,302,w<500);text(c,p.name,x,329,12,blue);text(c,p.cash+' 币',x,348,14);
  if(p.bidFlash>0){const raise=Math.sin(Math.min(1,p.bidFlash/.65)*Math.PI)*6;line(c,[[x+16,308],[x+27,281-raise]],'#8c7353',2);box(c,x+13,257-raise,31,22,p.color,1);text(c,String(p.lastBid),x+28,273-raise,12,ink);}
  if(g.phase==='result'&&g.outcome?.winner===i){for(let j=0;j<3;j++)line(c,[[x-21-j*3,290-j*6],[x-25-j*3,286-j*6]],g.outcome.points>0?gold:coral,1.5);}
 }
}
