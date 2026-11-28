import {paperOval as oval,paperBox as box,line,text} from './playhouse-view.js';
import {DOG_WORLD,dogBreed} from './dog.js';
const cream='#F3E2B9',blue='#1756B8',ink='#333b41',gold='#E5A623';
function poly(c,p,col){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();}
export function drawRaceDog(c,d,id,t,number=1,sprint=false){const b=dogBreed(id),left=Math.cos(d.face)<0,long=id==='dachshund',short=id==='corgi'||long,fluffy=id==='poodle',rx=long?34:id==='corgi'?26:23,leg=short?10:17,stride=Math.sin(t*(sprint?23:14)+number)*4;c.save();c.translate(d.x,d.y);c.scale(left?-1:1,1);const bob=Math.abs(stride)*.4;c.translate(0,-bob);
 for(const [i,x]of [-rx*.55,rx*.55].entries())line(c,[[x,-2],[x+stride*(i?1:-1),leg-2]],b.dark,6);
 oval(c,0,-10,rx,14,b.coat,2);oval(c,9,-5,rx*.61,8,b.trim,2,false);
 for(const [i,x]of [-rx*.5,rx*.58].entries()){line(c,[[x,0],[x-stride*(i?1:-1),leg]],b.coat,6);oval(c,x-stride*(i?1:-1)+3,leg,6,3,b.trim,i,false);}
 const hx=rx*.85,hy=-22;oval(c,hx,hy,16,id==='corgi'?15:16,b.coat,3);
 if(id==='shiba'||id==='corgi'||id==='husky'){const size=id==='corgi'?18:13;poly(c,[[hx-11,hy-9],[hx-10,hy-size-16],[hx+1,hy-12]],b.coat);poly(c,[[hx+7,hy-11],[hx+16,hy-size-13],[hx+18,hy-4]],b.dark);if(id==='husky'){poly(c,[[hx-12,hy-10],[hx-3,hy-4],[hx+5,hy-10],[hx+8,hy+10],[hx-7,hy+11]],b.trim);}else oval(c,hx+6,hy+7,12,8,b.trim,1,false);}
 else if(fluffy){for(const [x,y]of [[hx-10,hy-13],[hx,hy-18],[hx+11,hy-12]])oval(c,x,y,10,10,b.trim,x);oval(c,hx-12,hy+1,8,15,b.dark,1);for(const x of [-rx*.5,rx*.6])oval(c,x,leg-3,7,7,b.trim,2);}
 else oval(c,hx-9,hy+6,7,18,b.dark,1);
 oval(c,hx+15,hy+7,long?14:11,7,b.coat,2);oval(c,hx+24,hy+5,4,3,ink,0,false);oval(c,hx+9,hy-3,1.7,2.2,ink,0,false);if(sprint)oval(c,hx+18,hy+12,3,5,'#d49b8e',0,false);
 if(id==='shiba'){line(c,[[-rx+2,-13],[-rx-12,-23],[-rx-14,-32],[-rx-4,-35],[-rx+1,-27]],b.coat,7);}else if(id==='corgi')oval(c,-rx,-13,6,7,b.trim,1);else if(fluffy){line(c,[[-rx,-12],[-rx-9,-29]],b.dark,4);oval(c,-rx-10,-31,8,8,b.trim,2);}else line(c,[[-rx,-10],[-rx-11,-14+Math.sin(t*13)*9]],b.coat,5);
 box(c,-8,-24,17,13,b.color,1);text(c,String(number),0,-13,10,ink);c.restore();
 if(sprint)for(let i=0;i<3;i++)line(c,[[d.x-(left?-1:1)*(38+i*5),d.y-4-i*7],[d.x-(left?-1:1)*(49+i*6),d.y-4-i*7]],b.color,2);
}
function human(c,r,t){const h=r.human,b=dogBreed(r.breed);c.save();c.translate(h.x,h.y);if(h.slip>0)c.rotate(Math.sin(t*18)*.7);else if(r.sprinting)c.rotate(-.16);const walk=Math.sin(t*11+r.seed)*3;line(c,[[-6,2],[-8+walk,15]],blue,5);line(c,[[6,2],[8-walk,15]],blue,5);box(c,-11,-22,22,26,b.color,1);oval(c,0,-31,11,13,cream,2);oval(c,-4,-34,1.2,1.7,ink,0,false);oval(c,4,-34,1.2,1.7,ink,0,false);line(c,[[9,-16],[17,-4]],cream,5);if(h.stamina<.35)line(c,[[-4,-25],[4,-25]],ink,1);c.restore();}
function flag(c,p,i,active,done){line(c,[[p.x,p.y-17],[p.x,p.y-64]],blue,3);box(c,p.x,p.y-64,35,24,done?'#91CDB6':active?gold:'#e0d0ae',i);text(c,done?'✓':String(i+1),p.x+17,p.y-46,15,blue);oval(c,p.x,p.y,47,15,active?'#e7d386':'#b9c6a4',i);}
export function drawDog(c,g,w){c.fillStyle='#c4d5b4';c.fillRect(0,0,w,360);const visible=(p,pad=70)=>p.x>g.camera.x-pad&&p.x<g.camera.x+w+pad&&p.y>g.camera.y-pad&&p.y<g.camera.y+360+pad;c.save();c.translate(-g.camera.x,-g.camera.y);
 box(c,150,180,1640,130,'#e9dbb8',1);box(c,1585,180,130,1010,'#e9dbb8',2);box(c,150,1060,1565,130,'#e9dbb8',3);for(let i=0;i<110;i++){const x=(i*137)%2000,y=(i*291)%1400;if(visible({x,y},10))line(c,[[x,y],[x+8,y-3]],'#9dbd94',1.4);}for(const p of g.puddles)if(visible(p))oval(c,p.x,p.y,43,27,'#68B7D4',2);
 for(const b of g.benches)if(visible(b)){box(c,b.x-35,b.y-15,70,24,'#bd9562',2);for(const d of [-1,1])line(c,[[b.x+d*25,b.y+6],[b.x+d*25,b.y+21]],ink,3);line(c,[[b.x-32,b.y-4],[b.x+32,b.y-3]],cream,2);}
 for(const [i,p]of g.trees.entries())if(visible(p)){box(c,p.x-5,p.y-5,10,37,'#b08b5c',i);oval(c,p.x,p.y-17,p.r,p.r*.9,i%2?'#9cb98a':'#91CDB6',i);line(c,[[p.x-13,p.y-13],[p.x+5,p.y-26]],cream,2);}
 for(let i=0;i<12;i++)box(c,283,140+i*19,14,19,i%2?ink:cream,i);for(let i=0;i<7;i++)for(let j=0;j<2;j++)box(c,194+i*18,1082+j*18,18,18,(i+j)%2?ink:cream,i);
 for(const [i,p]of g.goals.entries())if(visible(p,90))flag(c,p,i,i===g.checkpoint,i<g.checkpoint);
 const all=[g.player,...g.rivals];for(const [i,r]of all.entries()){const d=r.dog,h=r.human;if(!visible(d)&&!visible(h))continue;const b=dogBreed(r.breed),tension=Math.hypot(d.x-h.x,d.y-h.y);c.beginPath();c.moveTo(d.x+Math.cos(d.face)*11,d.y-12);c.quadraticCurveTo((d.x+h.x)/2,(d.y+h.y)/2+(tension<90?12:0),h.x+13,h.y-10);c.strokeStyle=tension>105?'#EF6D5A':b.color;c.lineWidth=3;c.stroke();if(i===0)oval(c,d.x,d.y+13,34,10,'#e6d29b',2,false);human(c,r,g.t);drawRaceDog(c,d,r.breed,g.t,i+1,r.sprinting);}
 c.restore();
 if(g.racePhase==='countdown'){box(c,w/2-32,39,64,43,cream,2);text(c,String(Math.max(1,Math.ceil(g.countdown))),w/2,69,27,blue);}
 else if(g.racePhase!=='lineup'){for(const [i,r]of g.rankings.entries()){const y=65+i*20;box(c,13,y-14,112,18,r.id==='you'?'#f2d88c':'#f1e9d0',i);oval(c,25,y-5,4,4,dogBreed(r.breed).color,i,false);text(c,`${i+1} ${r.name}${r.id==='you'?' · 你':''}`,76,y,12,ink);}}
 if(g.racePhase==='lineup')return;
 const mw=105,mh=74,mx=w-mw-12,my=274;box(c,mx,my,mw,mh,cream,2);line(c,[[mx+12,my+12],[mx+87,my+12],[mx+87,my+61],[mx+12,my+61]],'#c5b995',2);for(const [i,p]of g.goals.entries())oval(c,mx+p.x/2000*mw,my+p.y/1400*mh,3,3,i<g.checkpoint?'#91CDB6':gold,i,false);for(const r of all)oval(c,mx+r.dog.x/2000*mw,my+r.dog.y/1400*mh,r.id==='you'?3.6:2.7,dogBreed(r.breed).color,0,true);
 oval(c,18,314,5,6,cream,1);box(c,14,320,8,8,dogBreed(g.breed).color,1);box(c,29,319,102,9,'#d4c39c',1);box(c,29,319,Math.max(1,102*g.human.stamina),9,g.human.stamina<.3?'#EF6D5A':'#91CDB6',1);
}
