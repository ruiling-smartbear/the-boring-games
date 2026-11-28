import {paperOval as oval,paperBox as box,line,text} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {pizzaPose,pizzaBowls} from './pizza.js';
import {clamp} from './core.js';
const cream='#F3E2B9',ink='#333b41',blue='#1756B8',gold='#E5A623',coral='#EF6D5A',mint='#91CDB6';
function poly(c,p,col){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();}
function path(c,points){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();}
function topping(c,type,x,y,angle=0,size=1,melt=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 if(type==='cheese'){if(melt>.2)oval(c,0,0,9+melt*3,5+melt*3,'#f4dda0',2,false);for(let i=0;i<3;i++)line(c,[[-7+i*3,-4+i*3],[4+i*3,-1+i*3]],'#f8e3a4',2.6);}
 else if(type==='tomato'){oval(c,0,0,9,8,coral,1);oval(c,0,0,6.3,5.8,'#de8b64',1,false);for(const d of [-1,1]){line(c,[[d*2,-3],[d*4,3]],cream,1);oval(c,d*4,0,1,1,gold,0,false);}}
 else if(type==='pepper'){line(c,[[-6,4],[-6,-4],[-1,-7],[5,-4],[6,4]],'#6d9571',4);line(c,[[-3,-4],[1,-5]],'#bdd2a4',1.3);}
 else{oval(c,0,0,8,7,'#a36c54',2);oval(c,0,0,6,5,'#ba8b69',1,false);for(const [x,y]of [[-2,-2],[3,1],[-3,3]])oval(c,x,y,1,1,cream,0,false);}
 c.restore();}
function rollingPin(c,x,y,angle=0){c.save();c.translate(x,y);c.rotate(angle);line(c,[[-60,0],[60,0]],'#98704c',8);box(c,-42,-12,84,24,'#d6b67a',2);for(let i=0;i<4;i++)line(c,[[-32+i*18,-8],[-30+i*18,8]],'#b28e59',1);c.restore();}
function hand(c,x,y,t=0){c.save();c.translate(x,y);c.rotate(-.24);box(c,-15,-22,30,22,blue,1);oval(c,0,3,13,19,cream,2);line(c,[[-6,10],[3,17],[10,10]],'#b89a73',2);c.restore();}
function drawFood(c,g,target){if(g.path.length<4)return;const pose=pizzaPose(g),s=target.scale??pose.scale,done=clamp(g.bakeTime/5.8,0,1),over=g.bakeTime>7;
 c.save();c.translate(target.x,target.y);c.rotate(target.angle??0);c.scale(s*(target.sx??1),s*(target.sy??1));c.translate(-pose.source.cx,-pose.source.cy);
 path(c,g.path);c.fillStyle=over?'#846340':done>.8?'#d3a15e':'#e8cb90';c.fill();c.lineWidth=11;c.lineJoin='round';c.strokeStyle=over?'#765b40':'#c99e5f';c.stroke();
 c.save();c.clip();c.translate(pose.source.cx,pose.source.cy);c.scale(.9,.88);c.translate(-pose.source.cx,-pose.source.cy);path(c,g.path);c.fillStyle=done>.8?'#c76e4d':'#d98866';c.fill();c.restore();
 c.save();path(c,g.path);c.clip();for(let i=0;i<65;i++){const b=pose.source,x=b.x+(i*43.37)%b.w,y=b.y+(i*37.19)%b.h;line(c,[[x,y],[x+4,y-2]],i%3?'#ead2a4':'#b99057',.8);}
 for(const p of g.toppings){if(p.drop>0)continue;const bounce=p.bounce>0?Math.sin(p.bounce/.16*Math.PI)*3:0;topping(c,p.type,p.x,p.y-p.drop*90-bounce,p.angle,p.size*(1+Math.sin(p.bounce/.16*Math.PI)*.1),done);}
 c.restore();
 for(const p of g.toppings)if(p.drop>0)topping(c,p.type,p.x,p.y-p.drop*90,p.angle,p.size,0);
 for(let i=0;i<g.path.length;i+=Math.max(1,Math.floor(g.path.length/20))){const p=g.path[i];line(c,[[p.x-1,p.y-2],[p.x+2,p.y+1]],'#eac68d',1.3);}
 c.restore();}
function steam(c,x,y,t,spread=60){for(let i=0;i<4;i++){const rise=(t*27+i*17)%46,px=x-spread/2+i*spread/3;line(c,[[px,y-rise],[px-4,y-rise-8],[px+2,y-rise-15]],'#b8c3ad',1.8);}}
function chef(c,x,y,blowing,t){c.save();c.translate(x,y);const cheek=blowing?Math.sin(t*17)*2+5:0;box(c,-23,9,46,55,blue,1);poly(c,[[-15,13],[15,13],[18,62],[-18,62]],cream);oval(c,0,-16,26,30,cream,2);oval(c,18+cheek,-9,10+cheek,10,cream,2);oval(c,11,-24,2,2.5,ink,0,false);oval(c,27+cheek,-9,blowing?4:2,blowing?5:2,coral,0,false);for(const [dx,dy]of [[-20,-44],[-3,-54],[16,-45]])oval(c,dx,dy,14,13,'#fff2d4',dx);box(c,-23,-43,46,13,'#fff2d4',1);line(c,[[-22,19],[-33,41]],cream,9);line(c,[[21,21],[33,37]],cream,9);c.restore();}
function oven(c,g,w){const ow=Math.min(302,w*.63),ox=w*.62,oy=209;box(c,ox-ow/2-7,101,ow+14,206,'#ad8062',2);for(let row=0;row<4;row++)for(let col=0;col<5;col++){const bw=ow/5,x=ox-ow/2+col*bw+(row%2?bw*.35:0),y=112+row*38;if(x+bw>ox+ow/2+4)continue;box(c,x,y,bw-4,32,row%2?'#cf9a76':'#dfb28a',row+col);}
 oval(c,ox,207,ow*.4,79,'#594d43',2);box(c,ox-ow*.4,207,ow*.8,80,'#594d43',1);box(c,ox-ow*.43,277,ow*.86,13,'#e4cfaa',1);
 for(let i=0;i<7;i++){const x=ox-ow*.3+i*ow*.1,flame=7+g.heat*(19+Math.sin(g.t*12+i)*7);poly(c,[[x-8,278],[x-5,262],[x+1,278-flame],[x+6,265],[x+11,278]],i%2?coral:gold);}
 const load=clamp(g.ovenAge/.65,0,1);drawFood(c,g,{x:g.width/2+(ox-g.width/2)*load,y:180+(224-180)*load,scale:pizzaPose(g).scale*(1-load)+Math.min((ow*.65)/pizzaPose(g).source.w,80/pizzaPose(g).source.h)*load,sy:1-load*.28});
 // A real dial and one short cooking bar communicate heat without extra copy.
 oval(c,ox-ow*.28,126,15,15,cream,2);const a=-Math.PI*.8+g.heat/1.5*Math.PI*1.6;line(c,[[ox-ow*.28,126],[ox-ow*.28+Math.cos(a)*10,126+Math.sin(a)*10]],blue,2);
 const barW=ow*.6,by=306;box(c,ox-barW/2,by,barW,10,'#ac936f',1);box(c,ox-barW/2+barW*4.5/8,by,barW*2.5/8,10,mint,1);const bx=ox-barW/2+Math.min(1,g.bakeTime/8)*barW;line(c,[[bx,by-4],[bx,by+14]],ink,2);
 const cx=Math.max(46,ox-ow/2-62);chef(c,cx,224,g.held,g.t);for(const p of g.puffs){const u=p.age/.75,px=cx+33+u*(ox-ow*.45-cx-28),py=214+Math.sin(u*Math.PI)*-22;oval(c,px,py,6+u*8,4+u*6,p.seed>.5?cream:'#d8dfbe',p.seed,false);}
}
export function drawPizza(c,g,w){c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-snack-stall',w,360);const served=g.phase==='present'||g.phase==='served';
 // Small-scale toy kitchen: cloth, butcher block, bowls, chalk and a rolling pin.
 box(c,12,83,w-24,265,'#d8c39b',2);if(served){box(c,20,91,w-40,246,'#ebdfbd',1);for(let i=0;i<w/32;i++)line(c,[[20+i*32,94],[22+i*32,334]],i%2?'#d9b7a3':'#f5ead1',9);for(let i=0;i<8;i++)line(c,[[21,99+i*32],[w-21,101+i*32]],i%2?'#d9b7a3':'#f5ead1',7);}
 else for(let i=0;i<11;i++)line(c,[[22,103+i*22],[w-22,104+i*22]],'#c6ae82',1);
 if(g.phase==='draw'){box(c,30,93,w-60,191,'#b2946c',1);box(c,37,100,w-74,178,'#4f6e6d',2);for(let i=0;i<20;i++)line(c,[[45+(i*47)%(w-90),111+(i*31)%155],[54+(i*47)%(w-90),108+(i*31)%155]],'#6d8981',1);
  if(g.path.length>1){c.beginPath();g.path.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=cream;c.lineWidth=4;c.lineCap='round';c.stroke();}rollingPin(c,w*.5,316,.035);box(c,w-72,249,22,7,cream,1);if(g.held&&g.pointer)hand(c,g.pointer.x+13,g.pointer.y-24,g.t);
 }
 else if(g.phase==='bake')oven(c,g,w);
 else if(served){const slide=g.phase==='present'?1-clamp(g.serveAge/1.15,0,1):0,px=w/2,py=190+slide*85;box(c,px-13,py+28,26,92,'#b78a56',1);oval(c,px,py,Math.min(165,w*.39),101,'#cba16b',2);oval(c,px,py,Math.min(154,w*.36),92,'#dfbd83',3);drawFood(c,g,{x:px,y:py,scale:pizzaPose(g).scale,angle:Math.sin(slide*Math.PI)*.08});if(g.bakeTime>=4.5)steam(c,px,140,g.t,90);
  const cutx=w-44,cuty=279;line(c,[[cutx-9,cuty+29],[cutx+1,cuty+6]],blue,9);oval(c,cutx+4,cuty-3,15,15,'#b2c5bb',2);oval(c,cutx+4,cuty-3,3,3,ink,0,false);
  if(g.phase==='served'&&g.serveAge<2.6)for(let i=0;i<8;i++){const a=i*Math.PI/4;line(c,[[px+Math.cos(a)*137,185+Math.sin(a)*88],[px+Math.cos(a)*151,185+Math.sin(a)*99]],gold,3);}
 }
 else{const p=pizzaPose(g),rise=g.phase==='dough'?Math.sin((.75-g.timer)/.75*Math.PI)*6:0;box(c,34,94,w-68,179,'#ead8b0',2);drawFood(c,g,{x:p.cx,y:p.cy-rise,scale:p.scale,sx:1+rise*.004,sy:1-rise*.006});rollingPin(c,w-84,104,-.18);
  for(const b of pizzaBowls(w)){if(g.ingredient===b.type){oval(c,b.x,b.y+3,b.r+4,b.r*.63+4,blue,1);}
   oval(c,b.x,b.y+4,b.r,b.r*.61,'#93b8aa',2);oval(c,b.x,b.y-1,b.r-3,b.r*.48,cream,2);for(let i=0;i<4;i++)topping(c,b.type,b.x+Math.sin(i*2.4)*10,b.y-3+Math.cos(i*2.4)*4,i*.7,.6);}
  if(g.hand?.life>0)hand(c,g.hand.x,g.hand.y,g.t);
 }
 for(const f of g.flour){c.save();c.globalAlpha=Math.min(1,f.life*2);oval(c,f.x,f.y,f.size,f.size*.65,cream,0,false);c.restore();}
}
