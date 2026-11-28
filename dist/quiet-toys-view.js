import {paperOval as oval,paperBox as box,line} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {hairPositions} from './quiet-toys-core.js';
const cream='#F3E2B9',ink='#333b41',blue='#1756B8',mint='#91CDB6',coral='#EF6D5A',gold='#E5A623';
function poly(c,p,col,stroke=ink,width=1.5){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function text(c,s,x,y,size=14,col=blue){c.fillStyle=col;c.font=`700 ${size}px "Chalkboard SE","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(s,x,y);}
function hand(c,x,y){c.save();c.translate(x,y);poly(c,[[8,6],[30,5],[32,24],[10,21]],blue);oval(c,5,7,12,11,cream,1);line(c,[[-4,3],[1,-3],[7,0]],'#c5b08a',1.5);line(c,[[-3,9],[3,4]],'#c5b08a',1);c.restore();}
function head(c,g,w){const x=w/2,bob=g.watch==='sleep'?Math.sin(g.t*2)*1.7:0,angry=g.phase==='caught',awake=g.watch==='awake'||angry;
 box(c,x-91,188,182,165,'#aabca9',2);oval(c,x,326,102,63,[blue,'#91a88b','#b59784'][g.round%3],1);poly(c,[[x-56,289],[x-11,312],[x-8,354],[x-73,350]],'#d9d4b6');poly(c,[[x+57,290],[x+10,312],[x+8,354],[x+73,350]],'#d9d4b6');
 for(const d of [-1,1])oval(c,x+d*80,229+bob,15,22,'#e5c69a',d);oval(c,x,222+bob,83,81,'#efdab2',2);
 if(g.round%2===0){for(const d of [-1,1]){oval(c,x+d*28,224,25,19,'#efdab2',2);line(c,[[x+d*53,221],[x+d*77,216]],blue,2);}line(c,[[x-3,222],[x+3,222]],blue,2);}
 for(const d of [-1,1]){
  const ex=x+d*27,half=g.watch==='warning'&&d===1;
  if(awake)oval(c,ex,224+bob,2.3,3.2,ink,1,false);else line(c,[[ex-10,224+bob],[ex-4,227+bob],[ex+4,227+bob],[ex+9,224+bob]],ink,1.8);
  if(half)line(c,[[ex-8,224],[ex+8,221]],ink,2);
  line(c,[[ex-11,208+bob],[ex-1,angry?212:205+bob],[ex+10,209+bob]],'#a69f8b',4);
 }
 oval(c,x,239+bob,7,8,'#d6b88e',1,false);if(g.round%3===0){oval(c,x-10,257,12,5,'#b9b5a1',1,false);oval(c,x+10,257,12,5,'#b9b5a1',2,false);}line(c,[[x-11,267+bob],[x,angry?264:270+bob],[x+11,267+bob]],ink,1.6);
 for(let i=0;i<3;i++)line(c,[[x-20,181+i*6],[x+19,180+i*6]],'#d7c39c',.7);
 const hairs=hairPositions(w);for(const [i,h]of hairs.entries()){
  if(g.hairs[i])continue;const pull=g.grabbed===i?g.stretch:0,tx=h.tx+(g.grabbed===i&&g.pointer?(g.pointer.x-h.tx)*.3:0),ty=h.ty-pull*48;
  c.beginPath();c.moveTo(h.x,h.y);c.bezierCurveTo(h.x-12,h.y-30-pull*20,tx+17,ty-11,tx,ty);c.strokeStyle=ink;c.lineWidth=2.5;c.lineCap='round';c.stroke();
  if(g.grabbed===i)hand(c,tx,ty);
 }
 if(g.watch==='warning'){line(c,[[x+91,160],[x+97,149]],gold,3);line(c,[[x+103,169],[x+115,164]],gold,3);}
 if(angry){box(c,x+68,112,34,35,'#f0d38f',1);text(c,'!',x+85,138,26,coral);for(const d of [-1,1]){line(c,[[x+d*77,320],[x+d*110,277]],'#d9d4b6',16);oval(c,x+d*111,271,12,12,cream,d);}}
 else{poly(c,[[x-73,321],[x+70,319],[x+56,359],[x-57,359]],'#f4e4bc');for(let i=0;i<4;i++)line(c,[[x-53,330+i*7],[x+43,328+i*7]],'#b3b5a0',1);}
 if(g.phase==='bald'){for(let i=0;i<5;i++){const xx=x-62+i*31;line(c,[[xx,130],[xx+(i-2)*4,117]],gold,2.5);}line(c,[[x+24,158],[x+41,163]],cream,4);}
}
function tape(c,g,w){poly(c,[[17,83],[w-18,80],[w-15,326],[20,330]],'#d6c1a0');for(let i=0;i<15;i++)line(c,[[24,93+i*16],[w-24,91+i*16]],'#c9b28c',.7);
 for(const [i,t]of g.tapes.entries()){
  box(c,t.x,t.y,t.w,t.h,'#f5e7c7',i);const cx=t.x+t.w/2,cy=t.y+t.h/2;
  if(t.peeled||t.progress>.35){if(i%3===0){for(let k=0;k<5;k++){const a=k*Math.PI*.4;oval(c,cx+Math.cos(a)*9,cy+Math.sin(a)*9,4,6,mint,k);}oval(c,cx,cy,4,4,gold,1);}else if(i%3===1){oval(c,cx,cy+5,9,8,'#b6c7af',1);for(const [dx,dy]of [[-11,-7],[-3,-12],[6,-10],[12,-4]])oval(c,cx+dx,cy+dy,3,4,'#b6c7af',1);}else poly(c,[[cx,cy-12],[cx+4,cy-4],[cx+13,cy-2],[cx+6,cy+4],[cx+8,cy+13],[cx,cy+8],[cx-9,cy+12],[cx-6,cy+3],[cx-13,cy-3],[cx-4,cy-5]],'#d5b56f',null);}
  if(t.peeled)continue;const edge=t.x+t.w*t.progress;
  poly(c,[[edge,t.y],[t.x+t.w-3,t.y-1],[t.x+t.w+1,t.y+t.h*.45],[t.x+t.w-2,t.y+t.h+1],[edge,t.y+t.h]],t.color,'#68776c',1);
  for(let j=0;j<4;j++){const xx=t.x+13+j*t.w*.24;if(xx<edge+4)continue;line(c,[[xx,t.y+8],[xx+6,t.y+t.h-8]],cream,1);}
  if(t.progress>0){poly(c,[[edge,t.y],[edge-22,t.y-16],[edge-30,t.y+t.h-12],[edge,t.y+t.h]],t.color,'#68776c',1);line(c,[[edge-18,t.y-8],[edge-7,t.y+t.h-8]],cream,1.5);}else poly(c,[[t.x,t.y],[t.x+12,t.y],[t.x,t.y+12]],cream,'#68776c',1);
 }
}
export function drawQuietToy(c,g,w){c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-pocket-room',w,360);if(g.kind==='threehairs')head(c,g,w);else tape(c,g,w);
 for(const f of g.flying){c.save();c.globalAlpha=Math.min(1,f.life*2);c.translate(f.x,f.y);c.rotate(f.angle);if(f.kind==='hair'){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-12,-17,15,-26,0,-38);c.strokeStyle=ink;c.lineWidth=2;c.stroke();}else{poly(c,[[0,0],[f.w*.3,-10],[f.w*.5,4],[f.w*.37,f.h*.65],[-8,f.h*.7]],f.color);line(c,[[7,1],[f.w*.26,-5]],cream,1);}c.restore();}
}
