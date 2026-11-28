import {paperOval as oval,paperBox as box,line} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {tanghuluTrays,tanghuluPieces} from './tanghulu-core.js';
const ink='#333b41',cream='#F3E2B9',blue='#1756B8',mint='#91CDB6',coral='#EF6D5A',gold='#E5A623';
function poly(c,p,col,stroke=ink,lw=1.5){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function label(c,s,x,y,size=12,col=ink){c.fillStyle=col;c.font=`700 ${size}px "Chalkboard SE","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(s,x,y);}
function leaves(c){poly(c,[[-12,-12],[-5,-16],[0,-12],[6,-17],[12,-11],[4,-9],[0,-5],[-4,-10]],mint);}
export function drawCandyItem(c,p,x,y,s=1,coated=0,turn=0){
 c.save();c.translate(x,y);c.scale(s,s);const id=p.id;
 if(id==='hawthorn'){oval(c,0,0,15,15,coral,1);line(c,[[0,-13],[2,-19]],'#779670',1.4);for(let i=0;i<5;i++){const a=i*Math.PI*.4;line(c,[[Math.cos(a)*3,9+Math.sin(a)*3],[0,9]],'#976457',1);}}
 if(id==='strawberry'){poly(c,[[-14,-9],[-11,4],[-2,18],[4,16],[13,1],[14,-10],[4,-14],[-5,-14]],coral);leaves(c);for(const [a,b]of [[-6,-3],[5,-4],[-3,6],[4,9],[0,0]])line(c,[[a,b],[a+1,b+2]],cream,1.5);}
 if(id==='milkskin'){poly(c,[[-20,-12],[15,-13],[19,-4],[18,11],[-17,13],[-21,5]],'#f1d79c');for(let i=0;i<4;i++)line(c,[[-16+i*8,-10],[-13+i*8,1],[-14+i*8,9]],'#c8a76d',1.5);oval(c,-18,0,6,11,cream,2);line(c,[[-18,-7],[-20,-2],[-17,5]],'#c8a76d',1);}
 if(id==='grape'){for(const [i,[a,b]]of [[-9,-9],[6,-10],[-12,3],[1,3],[9,4],[-1,15]].entries())oval(c,a,b,8,8,['#a18ca9','#8f7e9f'][i%2],i);leaves(c);}
 if(id==='orange'){oval(c,0,0,15,15,gold,2);poly(c,[[0,-13],[1,-20],[13,-18],[8,-13]],mint);for(let i=0;i<7;i++)oval(c,Math.sin(i*2)*10,Math.cos(i*2)*10,.8,.9,'#b99545',i,false);}
 if(id==='mochi'){oval(c,0,0,17,14,'#fff1d2',3);oval(c,1,1,8,6,'#d5a4a0',1,false);for(let i=0;i<4;i++)line(c,[[-10+i*6,-8],[-8+i*6,-7]],cream,1);}
 if(id==='banana'){poly(c,[[-17,-12],[-16,3],[-6,15],[8,17],[19,8],[9,10],[-2,3],[-6,-10]],'#e4bc4f');line(c,[[-14,-8],[-9,4],[1,11],[12,12]],'#b58e3d',1.3);box(c,-17,-15,12,5,'#9a805c',1);}
 if(id==='chili'){poly(c,[[-11,-11],[0,-15],[9,-8],[8,3],[2,15],[-9,23],[-5,12],[-7,3]],coral);line(c,[[-7,-13],[-8,-20],[1,-21]],'#6c9873',3);line(c,[[3,-5],[2,6]],cream,1.5);}
 if(id==='plane'){poly(c,[[-6,-17],[3,-19],[8,-3],[30,11],[27,16],[5,9],[2,19],[-6,20],[-8,9],[-29,16],[-31,11],[-10,-3]],'#a7c4c6');poly(c,[[-4,-17],[1,-18],[5,14],[-1,19],[-5,12]],blue);line(c,[[-20,8],[-13,10]],coral,4);line(c,[[17,8],[23,10]],coral,4);oval(c,-1,-20,4,3,coral,1);line(c,[[-12,-21],[10,-20]],cream,2);}
 if(id==='ultra'){line(c,[[-7,10],[-10,23]],'#a6b6b8',6);line(c,[[6,10],[10,23]],'#a6b6b8',6);poly(c,[[-10,-1],[9,-1],[9,15],[-8,15]],coral);line(c,[[-8,2],[-18,11]],'#a6b6b8',5);line(c,[[9,2],[18,8]],'#a6b6b8',5);oval(c,0,-13,13,15,'#c2ccca',3);poly(c,[[-2,-29],[3,-27],[3,-4],[-2,-1]],coral);poly(c,[[-11,-15],[-4,-13],[-5,-9],[-10,-10]],cream);poly(c,[[5,-13],[12,-16],[10,-10],[5,-9]],cream);oval(c,0,4,2.8,3,'#68B7D4',1);}
 if(id==='duck'){poly(c,[[-11,2],[-25,-5],[-19,11],[-5,14]],gold);oval(c,-1,7,19,12,gold,2);oval(c,10,-8,10,11,gold,1);poly(c,[[17,-8],[30,-4],[18,0]],coral);oval(c,12,-12,1.3,1.8,ink,1,false);line(c,[[-10,6],[1,3],[7,7]],'#c69a3b',1.5);}
 if(id==='gamepad'){poly(c,[[-19,-13],[17,-12],[24,10],[19,17],[11,12],[-11,12],[-20,17],[-25,9]],'#b8c8c3');line(c,[[-13,-7],[-13,5]],blue,3);line(c,[[-19,-1],[-7,-1]],blue,3);oval(c,12,-4,2.3,2.3,coral,1);oval(c,18,2,2.3,2.3,gold,2);box(c,-3,3,7,3,cream,1);}
 if(id==='gta6'){poly(c,[[-17,-21],[14,-21],[18,-17],[18,21],[-18,21]],'#a5a5ba');box(c,-13,-14,27,27,cream,1);poly(c,[[-11,0],[0,-9],[12,1],[12,8],[-11,8]],'#b6ccbd',false);line(c,[[-8,12],[10,12]],blue,2);label(c,'GTA',0,-2,10,blue);label(c,'6',3,10,12,coral);for(let i=0;i<4;i++)box(c,-10+i*6,17,3,4,gold,i);}
 if(id==='mahjong'){poly(c,[[-15,-19],[13,-18],[17,-13],[16,19],[-14,20]],mint);box(c,-16,-20,29,35,'#fff0cf',2);label(c,'中',-1,5,22,coral);}
 if(id==='slipper'){poly(c,[[-11,-22],[6,-23],[14,-12],[12,15],[6,22],[-6,21],[-13,11],[-15,-11]],'#e2b78e');poly(c,[[-13,-9],[11,-10],[12,4],[-12,3]],blue);line(c,[[-9,-6],[9,-6]],cream,1.5);line(c,[[-9,0],[9,0]],cream,1.5);}
 if(id==='broccoli'){poly(c,[[-5,-2],[7,-4],[9,20],[-8,20]],'#96b687');for(const [i,[a,b]]of [[-13,-6],[-7,-16],[6,-16],[15,-7],[0,-3]].entries())oval(c,a,b,10,10,['#73956d','#8cac79'][i%2],i);line(c,[[0,0],[0,17]],'#5a805f',1.2);}
 if(id==='custom'){box(c,-22,-18,44,35,'#e4c59f',3);poly(c,[[-20,-17],[-5,-21],[20,-17],[7,-11]],cream);line(c,[[-2,-18],[-2,17]],coral,4);box(c,-18,-5,36,18,cream,1);const chars=[...p.name];label(c,chars.slice(0,5).join(''),0,chars.length>5?1:7,8,blue);if(chars.length>5)label(c,chars.slice(5).join(''),0,10,8,blue);}
 if(coated>0){c.globalAlpha=coated;const shine=Math.sin(turn)*3;poly(c,[[8+shine,-13],[12+shine,-9],[9+shine,-5],[7+shine,-10]],'#f6d48a',false);line(c,[[-14,-2],[-16,8],[-10,15]],'#d6a141',1.8);line(c,[[4,16],[8,19]],'#e6bd66',1.5);c.globalAlpha=1;}
 c.restore();
}
function hand(c,x,y,a=0){c.save();c.translate(x,y);c.rotate(a);poly(c,[[-30,-12],[-11,-13],[-6,10],[-30,14]],blue);oval(c,-4,0,12,9,cream,1);line(c,[[0,-6],[7,-3],[4,3]],'#c7b68e',1);c.restore();}
function background(c,g,w){c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-snack-stall',w,360);poly(c,[[14,79],[w-15,77],[w-11,341],[15,343]],'#d4b58a');for(let i=0;i<11;i++)line(c,[[18,99+i*23],[w-17,97+i*23]],'#bb986e',.75);for(let i=0;i<15;i++){const x=25+i*67%Math.max(50,w-50),y=103+i*17%222;line(c,[[x,y],[x+25,y-2]],'#ecd0a1',1);}poly(c,[[w*.37,25],[w*.63,23],[w*.64,63],[w*.36,66]],'#f7e5bb');label(c,'糖 葫 芦',w*.5,51,20,blue);for(const x of [35,w-35]){line(c,[[x,14],[x,35]],ink,1);oval(c,x,50,14,20,coral,1);line(c,[[x,70],[x,79]],gold,2);label(c,'糖',x,55,13,cream);}}
function meter(c,x,y,w,value,good=false){box(c,x,y,w,9,'#d3c3a1',2);if(good)box(c,x+w*.55,y,w*.27,9,mint,1);box(c,x+1,y+1,Math.max(1,Math.min(1,value)*(w-2)),6,good?'#b2864a':gold,3);}
function pot(c,g,x,y,r,rolling=false){
 oval(c,x,y+4,r+5,18,'#b68855',2);poly(c,[[x-r,y-8],[x+r,y-8],[x+r*.8,y+51],[x-r*.8,y+51]],'#b98654');for(const d of [-1,1]){oval(c,x+d*(r+6),y+9,13,9,'#b98654',2);oval(c,x+d*(r+6),y+8,7,5,'#d4b58a',3,false);}oval(c,x,y-8,r,26,'#e7c282',1);oval(c,x,y-10,r-6,21,g.phase==='burnt'?'#725941':g.sugar>.82?'#b8823b':'#e3b65e',1);
 for(let i=0;i<14;i++){const a=i*2.4,rr=(r-16)*(.23+(i%4)*.19),bx=x+Math.sin(a)*rr,by=y-12+Math.cos(a)*rr*.18,sz=1.5+(Math.sin(g.t*(2+g.heat*8)+i)+1)*2;oval(c,bx,by,sz,sz*.5,'#f6db9c',i,false);}
 if(!rolling){poly(c,[[x-r*.62,y+52],[x+r*.62,y+52],[x+r*.56,y+82],[x-r*.56,y+83]],blue);if(g.heat>.05)for(let i=0;i<5;i++){const xx=x+(i-2)*r*.18;poly(c,[[xx-7,y+76],[xx-3,y+59-Math.sin(g.t*13+i)*6*g.heat],[xx+7,y+75]],i%2?coral:gold,false);}}
 line(c,[[x-r*.7,y+26],[x+r*.68,y+28]],'#e1b077',1.5);
}
function verticalString(c,g,x,y,scale=1,coat=0){c.save();c.translate(x,y);c.scale(scale,scale);line(c,[[0,-119],[0,146]],'#8a7450',3);line(c,[[0,-119],[2,-126]],cream,1.5);for(const p of tanghuluPieces(g)){const age=Math.min(1,p.age/.38),ease=1-(1-age)**3,tx=p.x-g.width*.78,ty=p.y-182;let px=tx,py=ty;if(g.phase==='build'&&age<1){px=(p.source.x-g.width*.78)*(1-ease)+tx*ease;py=(p.source.y-182)*(1-ease)+ty*ease-Math.sin(age*Math.PI)*25;}c.save();c.translate(px,py);c.rotate(p.tilt);drawCandyItem(c,p,0,0,p.scale,coat,g.turn);c.restore();}c.restore();}
export function drawTanghulu(c,g,w){background(c,g,w);
 if(g.phase==='build'){
  for(const p of tanghuluTrays(w,g.page)){const mobile=w<500,cy=p.y+p.h*(mobile?.33:.43);oval(c,p.x+p.w/2,cy+1,p.w*.45,p.h*(mobile?.26:.36),'#e9dab9',2);oval(c,p.x+p.w/2,cy,p.w*.4,p.h*(mobile?.22:.3),'#fff0d0',1);drawCandyItem(c,p,p.x+p.w/2,cy-1,Math.min(mobile?26/({ultra:53,plane:44,gta6:44,mahjong:42,slipper:47,broccoli:47,chili:46,grape:45,orange:38,strawberry:37}[p.id]||34):1,p.w/65));}
  const x=w*.78;poly(c,[[w*.63,92],[w-24,88],[w-20,324],[w*.64,326]],'#b2c9b6');for(let i=0;i<12;i++)line(c,[[w*.64,104+i*18],[w-22,99+i*18]],'#9eb7a3',.8);verticalString(c,g,x,182);label(c,g.parts.length+' / 7',x,319,11,blue);if(g.parts.at(-1)?.age<.38)hand(c,x+27,103+Math.sin(g.t*10)*6,-.3);
 }else if(['cook','burnt'].includes(g.phase)){
  verticalString(c,g,w*.18,173,.58);const x=w*.62,y=225,r=Math.min(127,w*.27);pot(c,g,x,y,r);meter(c,x-r*.8,112,r*1.6,g.sugar,true);label(c,'生',x-r*.8,104,10);label(c,'脆',x+r*.28,104,10);label(c,'焦',x+r*.8,104,10);
  const stir=g.held?Math.sin(g.t*5)*20:0;line(c,[[x+stir,y-11],[x+r*.5+stir*.6,y-63]],'#8e6c48',5);hand(c,x+r*.5+stir*.6+15,y-67,-.5);if(g.phase==='burnt'){for(let i=0;i<3;i++){const rise=(g.t*28+i*16)%53;line(c,[[x-18+i*20,y-29-rise],[x-22+i*20,y-37-rise],[x-17+i*20,y-46-rise]],'#92897b',3);}label(c,'糖熬过头了',x,324,13,blue);}
 }else if(g.phase==='coat'){
  const x=w/2,y=237,r=w*.34;pot(c,g,x,y,r,true);line(c,[[w*.12,207],[w*.88,207]],'#8a7450',3);for(const p of tanghuluPieces(g,true)){const dip=Math.sin(g.turn)*2;drawCandyItem(c,p,p.x,p.y+dip,p.scale*(1+Math.sin(g.turn)*.035),g.coating,g.turn);if(g.coating>.1){line(c,[[p.x+7,223],[p.x+6,230+Math.sin(g.t*8+p.serial)*4]],gold,1.5);}}hand(c,w*.1,207,0);meter(c,w*.3,306,w*.4,g.coating);label(c,Math.round(g.coating*100)+'%',w/2,335,12,blue);
 }else{
  const wrapping=['wrap','served'].includes(g.phase),fold=wrapping?Math.min(1,g.phaseAge/1.1):0;
  poly(c,[[w*.18,101],[w*.86,98],[w*.89,321],[w*.16,324]],'#d4d9c9');for(let i=0;i<6;i++)line(c,[[w*.2+i*25,105],[w*.31+i*23,317]],'#c2cabd',1);
  if(wrapping){poly(c,[[w*.47-74*fold,96],[w*.6+74*fold,98],[w*.64+73*fold,322],[w*.43-74*fold,322]],'#e8d2a6');}
  verticalString(c,g,w*.56,181,.88,g.coating);
  if(!wrapping){const fan=g.held?Math.sin(g.t*18)*.3:Math.sin(g.t*8)*g.fan*.3;c.save();c.translate(w*.25,248);c.rotate(fan);line(c,[[0,15],[0,65]],'#8a7450',4);poly(c,[[0,18],[-48,-16],[-34,-34],[0,-49],[35,-33],[47,-14]],mint);for(let i=0;i<7;i++){const a=-2.7+i*.4;line(c,[[0,18],[Math.cos(a)*42,-10+Math.sin(a)*30]],'#6c9680',1);}c.restore();if(g.held||g.fan>.2)for(let i=0;i<4;i++)line(c,[[w*.31,160+i*17],[w*.4+Math.sin(g.t*12+i)*8,155+i*17]],'#f9edcd',2);meter(c,w*.34,326,w*.4,g.cool);}
  if(wrapping){const bx=w*.56;poly(c,[[bx-67,304],[bx-67+fold*39,128],[bx-14,312]],'#dbbd8a');poly(c,[[bx+67,304],[bx+67-fold*39,128],[bx+13,312]],'#ead3a9');line(c,[[bx-61,306],[bx+60,307]],coral,4);box(c,bx-27,278,54,30,cream,2);label(c,'糖 葫 芦',bx,297,10,blue);if(g.phase==='served'){c.save();c.translate(w*.17,116);c.rotate(-.08);box(c,-32,-15,91,143,'#fff0d0',3);label(c,'第 '+g.receipt.number+' 串',13,5,13,blue);line(c,[[-23,15],[50,15]],'#a99775',1);g.receipt.names.slice(0,7).forEach((s,i)=>label(c,s,13,30+i*12,9));label(c,g.receipt.quality,13,120,12,coral);c.restore();for(let i=0;i<4;i++)line(c,[[bx+57+i*8,97+i*9],[bx+61+i*8,92+i*9]],gold,2);}}
 }
}
