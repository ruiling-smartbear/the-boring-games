import {paperOval as oval,paperBox as box,line,text} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
const cream='#F3E2B9',ink='#333b41',blue='#1756B8',coral='#EF6D5A',gold='#E5A623';
export function drawGuess(c,g,w){c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-pocket-room',w,360);const pw=Math.min(216,w*.4),h=214,y=91;
 for(let side=0;side<2;side++){const x=w*(side===0?.28:.72),young=side===g.answer,woman=g.mode==='woman',fancy=side===g.fancy;box(c,x-pw/2-5,y-8,pw+10,h+17,'#ab936f',side);box(c,x-pw/2,y-2,pw,h+7,'#e8dab8',side);
  c.save();c.beginPath();c.rect(x-pw/2,y-2,pw,h+8);c.clip();const scale=Math.min(1,pw/180);c.translate(x,278);c.scale(scale,scale);
  for(const d of [-1,1]){box(c,d*19-7,-12,15,33,fancy?blue:'#a3bdb0',d);oval(c,d*19+4,25,18,7,fancy?ink:coral,d);if(!fancy)line(c,[[d*19-9,22],[d*19+10,23]],cream,4);}
  box(c,-41,-90,82,88,fancy?blue:'#91CDB6',2);for(const d of [-1,1])line(c,[[d*34,-76],[d*46,-19]],cream,11);
  if(!young&&woman){for(let i=0;i<5;i++){const sx=-28+i*14,sy=-48+(i%2)*20;oval(c,sx,sy,6,6,coral,i);oval(c,sx,sy,2,2,gold,i,false);}}
  oval(c,0,-121,34,40,cream,2);for(const d of [-1,1]){oval(c,d*33,-120,6,10,cream,d);oval(c,d*11,-122,2,3,ink,0,false);}line(c,[[-7,-102],[7,-103]],ink,2);
  if(young){if(woman){for(const d of [-1,1]){oval(c,d*30,-127,12,40,ink,d);oval(c,d*31,-92,7,9,coral,d);}oval(c,-10,-156,27,14,ink,2);oval(c,17,-155,17,13,ink,3);}else{c.beginPath();c.moveTo(-34,-135);c.lineTo(-29,-168);c.lineTo(-12,-158);c.lineTo(9,-172);c.lineTo(33,-152);c.lineTo(34,-136);c.lineTo(10,-145);c.lineTo(-10,-144);c.closePath();c.fillStyle=blue;c.fill();c.strokeStyle=ink;c.stroke();}}
  else{for(const d of [-1,1]){line(c,[[d*24,-143],[d*31,-150]],'#84938b',3);line(c,[[d*11-6,-131],[d*11+6,-132]],ink,1);line(c,[[d*17,-108],[d*23,-105]],'#a59072',1);c.beginPath();c.ellipse(d*14,-120,11,10,0,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=1.4;c.stroke();}line(c,[[-3,-121],[3,-121]],ink,1);if(woman)oval(c,0,-162,24,17,'#84938b',1);else{line(c,[[-6,-96],[0,-91],[6,-96]],'#84938b',3);oval(c,18,-148,4,2,'#b09d7c',0,false);}}
  c.restore();
  const curtainHeight=h-26,raised=g.reveal*curtainHeight;const bottom=y+curtainHeight-raised;if(bottom>y){c.save();c.beginPath();c.rect(x-pw/2,y,pw,Math.max(0,curtainHeight-raised));c.clip();box(c,x-pw/2,y,pw,h,side?'#a5bbb0':'#c5b493',side);for(let i=0;i<9;i++)line(c,[[x-pw/2+12+i*pw/9,y+2],[x-pw/2+9+i*pw/9,y+h-4]],side?'#829f96':'#a99371',2);line(c,[[x-pw/2,bottom-4],[x+pw/2,bottom-4]],cream,4);c.restore();}
  text(c,g.phase==='reveal'?(young?(g.mode==='woman'?'美女':'帅哥'):(g.mode==='woman'?'阿姨':'大爷')):side?'右':'左',x,321,17,blue);
 }
 if(g.phase==='reveal'){box(c,w/2-47,97,94,30,cream,2);text(c,g.choice===g.answer?'猜对了':'猜错了',w/2,118,17,g.choice===g.answer?blue:coral);}
}
