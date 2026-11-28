import {paperOval as oval,paperBox as box,line} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {iceBounds} from './desk-toys-core.js';
const cream='#F3E2B9',blue='#1756B8',mint='#91CDB6',coral='#EF6D5A',gold='#E5A623',ink='#333b41';
function poly(c,p,fill,stroke=ink,width=1.4){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function points(a){return a.map(([x,y])=>({x,y}));}
function kernel(c,x,y,s=1,seed=0){c.save();c.translate(x,y);c.scale(s,s);oval(c,0,0,6.2,7.5,seed%3?'#e7bd57':'#dca745',seed);line(c,[[-3,-4],[2,-5]],cream,.9);c.restore();}
function cloth(c,w){c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-pocket-room',w,360);poly(c,points([[15,77],[w-15,73],[w-12,341],[17,344]]),'#d8c5a0');for(let i=0;i<14;i++)line(c,[[17,84+i*19],[w-16,82+i*19]],'#c9b48c',.8);for(let i=0;i<16;i++)line(c,[[28+i*48,76],[45+i*48,342]],'#e7d4af',1);}
function corn(c,g,w){
 const x=w*.46;poly(c,points([[x-25,287],[x-85,226],[x-105,160],[x-70,203],[x-42,211],[x-10,282]]),'#8da974');poly(c,points([[x+17,286],[x+65,218],[x+104,188],[x+88,248],[x+40,294]]),mint);oval(c,x,184,67,113,'#ecd5a0',1);for(let i=0;i<5;i++)line(c,[[x-38+i*19,93],[x-40+i*20,274]],'#c7a974',1);
 for(const [i,p]of g.cells.entries()){if(p.popped){oval(c,p.x,p.y,5,6.8,'#d4bc8a',i,false);line(c,[[p.x-1,p.y-3],[p.x+2,p.y]],'#ecdbb4',.9);}else kernel(c,p.x,p.y,1+(p.pulse||0)*.5,i);}
 poly(c,points([[x-11,281],[x+8,280],[x+16,307],[x-5,311]]),'#9aaa73');line(c,[[x-2,288],[x+9,306]],cream,1.2);
 const bx=w*.79;oval(c,bx,309,48,17,'#b8c6b1',2);poly(c,points([[bx-47,308],[bx+47,308],[bx+37,338],[bx-32,339]]),'#a1bcb7');oval(c,bx,306,47,16,'#d2d9b9',1);for(let i=0;i<Math.min(32,g.collected);i++){const xx=bx+Math.sin(i*2.4)*31,yy=306+Math.cos(i*2.4)*7;kernel(c,xx,yy,.57,i);}line(c,[[bx-30,325],[bx+31,326]],cream,1.4);
}
function ice(c,g,w){const b=iceBounds(w);box(c,b.x-6,b.y-7,b.w+12,b.h+14,'#b7cbca',1);box(c,b.x,b.y,b.w,b.h,'#71a6b3',1);for(let i=0;i<17;i++){const x=b.x+15+(i*77)%(b.w-20),y=b.y+13+(i*37)%(b.h-20);line(c,[[x,y],[x+16,y-2]],'#a4c7c6',1);}
 for(const [i,p]of g.cells.entries()){if(p.stage===2)continue;poly(c,p.poly,i%3?'#d4e2d6':'#c1d7d3',p.stage?'#7399a6':'#b1cccb',p.stage?1.6:.8);c.save();c.beginPath();p.poly.forEach((q,j)=>j?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.clip();for(let j=0;j<4;j++)line(c,[[p.x-18+j*11,p.y-20],[p.x-8+j*11,p.y-24]],'#f4edcf',1.3);c.restore();if(p.stage===1){const corners=p.poly.filter((_,j)=>j%2===0);for(const q of corners)line(c,[[p.x-4,p.y+3],[p.x+(q.x-p.x)*.4+3,p.y+(q.y-p.y)*.5],[q.x,q.y]],'#7b9eaa',1);}}
 for(let i=0;i<4;i++){const x=b.x+(i+.5)*b.w/4;poly(c,points([[x-12,b.y-2],[x+7,b.y-7],[x+14,b.y+4],[x-8,b.y+9]]),'#ead8ae');}
}
function pens(c,g,w){
 poly(c,points([[25,90],[w-31,85],[w-23,310],[32,316]]),'#fff1d0');for(let i=0;i<12;i++)line(c,[[37,103+i*17],[w-35,99+i*17]],'#d7d4b9',.7);
 for(const [i,p]of g.cells.entries()){const x=p.x,press=Math.sin((1-p.pulse/.2)*Math.PI)*p.pulse*34,capY=115+press+(p.out?3:0);line(c,[[x-3,294],[x+8,290],[x+14,296]],p.color,1.5);box(c,x-9,139,18,120,'#e8d8af',i);box(c,x-6,142,9,87,p.color,i);poly(c,points([[x-8,259],[x+8,259],[x+3,279],[x-2,279]]),'#c3c4b5');line(c,[[x+1,277],[x+1,p.out?288:280]],ink,1.8);box(c,x-6,capY,12,24,p.color,i);box(c,x-4,137,8,4,'#b9bdad',i);line(c,[[x+10,143],[x+15,146],[x+15,185],[x+10,188]],p.color,3);for(let j=0;j<4;j++)line(c,[[x-8,237+j*5],[x+7,237+j*5]],'#a79e81',1);if(p.pulse>.04){for(const d of [-1,1])line(c,[[x+d*16,120],[x+d*22,116]],p.color,1.5);}}
}
export function drawDeskToy(c,g,w){cloth(c,w);if(g.kind==='corn')corn(c,g,w);else if(g.kind==='thinice')ice(c,g,w);else pens(c,g,w);
 for(const b of g.bits){c.save();c.globalAlpha=Math.min(1,b.life*2);c.translate(b.x,b.y);c.rotate(b.angle);if(b.kind==='kernel')kernel(c,0,0,.9,1);else{poly(c,b.poly,'#c9ddd7','#8aacb4',1);line(c,[[-8,-6],[7,-10]],cream,1.2);}c.restore();}
}
