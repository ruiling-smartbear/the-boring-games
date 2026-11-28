import {paperOval,paperBox,line,text,ellipsePath} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {hippoMouth} from './tactile-core.js';
import {POUCH_ITEMS,pouchButtons} from './animal-core.js';
export const MOYU_GAMES=['hippo','piano','croc','pouch','wrap','pigblanket','giraffehat'];
export const WRAP_COLORS=[{id:'blue',name:'湖蓝',base:'#8fc8d7',raised:'#c4e4e8',dark:'#4d8193'},{id:'mint',name:'薄荷',base:'#91CDB6',raised:'#d1e8d2',dark:'#5b8c78'},{id:'coral',name:'珊瑚',base:'#efb49e',raised:'#f8d8bf',dark:'#b8735c'},{id:'gold',name:'奶黄',base:'#e7c579',raised:'#fff0bf',dark:'#ad8b42'},{id:'cream',name:'奶油',base:'#dfd0ae',raised:'#fff4d7',dark:'#a39374'}];
const ink='#333b41',cream='#F3E2B9',blue='#1756B8',mint='#91CDB6',coral='#EF6D5A',gold='#E5A623';
function bg(c,key,w){c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,key,w,360);}
function poly(c,p,color){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.lineWidth=1.7;c.strokeStyle=ink;c.stroke();}
function eyes(c,x,y,d=25){for(const s of [-1,1])paperOval(c,x+s*d/2,y,2.3,3,ink,0,false);}
function slice(c,x,y,r,pumpkin=false,angle=0){c.save();c.translate(x,y);c.rotate(angle);if(pumpkin){paperOval(c,0,0,r,r*.91,'#69885c',2);paperOval(c,0,0,r-4,r*.91-4,gold,3);paperOval(c,0,0,r-10,r*.91-10,'#c9ddc4',1);for(let i=0;i<9;i++){const a=i*2.4;line(c,[[Math.cos(a)*(r-6),Math.sin(a)*(r-6)*.91],[Math.cos(a)*(r-3),Math.sin(a)*(r-3)*.91]],cream,1.5);}}else{poly(c,[[-r,-r*.35],[r,-r*.35],[r*.72,r*.56],[0,r*.8],[-r*.76,r*.5]],'#659b68');poly(c,[[-r*.83,-r*.3],[r*.83,-r*.3],[r*.6,r*.4],[0,r*.6],[-r*.6,r*.38]],coral);for(const s of [-1,0,1])paperOval(c,s*r*.32,r*.05,1.3,2,ink,0,false);}c.restore();}
function hippo(c,g,w){
 bg(c,'moyu-hippo-pond',w);const m=hippoMouth(g),phase=(g.hippoRound-1)%3,water=['#68B7D4','#4d99b5','#6da9b4'][phase];
 paperBox(c,-4,294,w+8,70,water,3);for(let i=0;i<12;i++)line(c,[[i*97-g.t*9%97,316+(i%2)*18],[i*97+32-g.t*9%97,316+(i%2)*18]],'#c7e0cf',2);
 const u=Math.min(1,w/480),hop=g.chew>0?Math.sin(g.t*22)*3:0;c.save();c.translate(m.x,m.y+hop);c.scale(u,u);
 paperOval(c,20,94,91,47,'#78a8ba',1);for(const s of [-1,1]){paperOval(c,s*52,-83,18,21,'#78a8ba',s);paperOval(c,s*52,-83,9,12,'#c6d9c8',s,false);}paperOval(c,0,-15,76,74,'#91b8c4',2);
 eyes(c,0,-52,49);paperOval(c,0,0,59,m.open?43:17,'#333b41',4);if(m.open){paperOval(c,0,23,31,12,coral,1,false);for(const s of [-1,1])paperBox(c,s*29-6,-34,12,21,'#fff3d3',s);}
 for(const s of [-1,1])paperOval(c,s*29,-25,4,2.5,'#5c8191',1,false);
 if(g.pumpkinRing>0){ellipsePath(c,0,0,64,50,4);c.strokeStyle=gold;c.lineWidth=10;c.stroke();ellipsePath(c,0,0,70,56,4);c.strokeStyle='#6f8753';c.lineWidth=3;c.stroke();}
 paperBox(c,-37,100,77,26,cream,2);text(c,'李 小 姐',1,118,15,blue);c.restore();
 const from={x:w*.17,y:290};paperBox(c,from.x-29,from.y+7,58,17,'#b58253',4);slice(c,from.x,from.y-11,23,g.hippoFood==='pumpkin');
 for(const f of g.melons)slice(c,f.x,f.y,22,f.type==='pumpkin',f.angle);
 if(g.held){const p=g.pointer??m;line(c,[[p.x-10,p.y],[p.x+10,p.y]],cream,2);line(c,[[p.x,p.y-10],[p.x,p.y+10]],cream,2);line(c,[[from.x-29,from.y-45],[from.x-29+g.charge*58,from.y-45]],gold,5);}
 if(g.hippoClear>0){paperBox(c,w/2-69,91,138,32,cream,4);text(c,'这一顿，喂饱了！',w/2,113,16,blue);}
 text(c,w<500?`喂到 ${g.hippoFedThisRound} / 8 · 落水扣机会`:`第 ${g.hippoRound} 顿 · 喂到 ${g.hippoFedThisRound} / 8 · 落水会扣机会`,w/2,347,w<500?12:15,blue);
}
function piano(c,g,w){
 bg(c,'moyu-music-room',w);const x=w/2,bounce=g.notes.length?Math.sin(g.t*21)*2:0;c.save();c.translate(x,161+bounce);
 paperOval(c,0,12,66,43,'#caaa74',2);poly(c,[[-53,-22],[-50,-79],[-22,-55],[21,-55],[50,-79],[56,-20]],'#d8bd8d');paperOval(c,0,-25,65,47,'#d8bd8d',1);eyes(c,0,-32,35);poly(c,[[-4,-19],[4,-19],[0,-14]],coral);line(c,[[-7,-9],[0,-5],[7,-9]],ink,1.5);for(const s of [-1,1])for(let i=0;i<2;i++)line(c,[[s*23,-15+i*7],[s*59,-19+i*13]],ink,1.3);c.restore();
 const left=24,kw=(w-48)/14,top=210;paperBox(c,18,204,w-36,111,blue,3);
 for(let i=0;i<14;i++){const active=g.notes.some(n=>n.index===i);paperBox(c,left+i*kw,top,kw-1,93,active?gold:'#fff3d6',i);if(active)text(c,'♪',left+(i+.5)*kw,281,21,blue);}
 for(let i=0;i<13;i++)if(![2,6,9].includes(i))paperBox(c,left+(i+1)*kw-kw*.27,top,kw*.54,54,ink,i);
 for(const s of [-1,1])paperOval(c,x+s*31+(g.lastNote-7)*2,208+bounce,19,12,'#d8bd8d',s);
 for(const n of g.notes){c.save();c.globalAlpha=Math.min(1,n.life*2);text(c,'♫',left+(n.index+.5)*kw,174-(.8-n.life)*105,23,blue);c.restore();}
 text(c,'键盘给你，小猫负责好听。',x,343,14,blue);
}
function croc(c,g,w){
 bg(c,'moyu-hippo-pond',w);const x=w/2,closed=g.crocClosed,shift=closed?47:0;
 paperOval(c,x,285,Math.min(165,w*.4),25,'#739d70',3);paperOval(c,x,131+shift,Math.min(167,w*.41),65,'#8ab77b',1);
 for(const s of [-1,1]){paperOval(c,x+s*66,91+shift,23,29,'#8ab77b',s);paperOval(c,x+s*66,89+shift,9,12,'#e8e0b4',s,false);if(closed)line(c,[[x+s*66-5,89+shift],[x+s*66+5,89+shift]],ink,2);else paperOval(c,x+s*66,89+shift,2.6,3.5,ink,0,false);}
 paperOval(c,x,203,Math.min(149,w*.37),closed?12:73,'#364d3b',3);
 if(!closed){paperOval(c,x,246,68,14,'#cb8c83',2,false);for(const[i,t]of g.crocTeeth.entries())if(!g.crocPressed.has(i))paperBox(c,t.x-t.r,t.y-t.r,t.r*2,t.r*2,'#fff2d0',i);}
 paperOval(c,x,276-shift*.35,Math.min(163,w*.4),23,'#8ab77b',2);text(c,closed?'啪！它又说自己不是故意的。':'随便挑一颗。别看我，我也不知道。',x,340,w<500?12:15,blue);
}
function kangarooBody(c,x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);poly(c,[[44,27],[130,61],[77,66],[37,49]],'#b88850');paperOval(c,0,15,59,52,'#c69c61',1);for(const s of [-1,1]){paperOval(c,s*28,57,32,13,'#ad7a45',s);paperOval(c,s*20,-90,11,40,'#c69c61',s);paperOval(c,s*20,-90,4,26,'#e6b893',s,false);}paperOval(c,0,-48,42,38,'#c69c61',3);paperOval(c,25,-35,28,18,'#dfbc87',2,false);eyes(c,0,-55,23);paperOval(c,47,-40,7,5,ink,1,false);paperOval(c,0,25,39,32,'#f1d8a7',1);paperOval(c,0,7,34,11,'#866342',3);line(c,[[-31,-4],[-40,20]],'#ad7a45',13);line(c,[[31,-4],[40,19]],'#ad7a45',13);c.restore();}
function pouchItem(c,id,x,y,size){c.save();c.translate(x,y);c.scale(size/60,size/60);
 if(id===0){paperOval(c,0,0,15,28,coral,2);line(c,[[-12,-5],[0,-13],[12,-5]],cream,5);}
 else if(id===1){poly(c,[[11,-28],[-8,-25],[-25,-11],[-24,12],[-9,26],[12,27],[25,12],[8,18],[-4,8],[-8,-5],[-1,-19]],gold);}
 else if(id===2)kangarooBody(c,0,4,.28);
 else if(id===3)slice(c,0,0,28);
 else if(id===4){paperBox(c,-19,-21,38,46,'#fff6df',3);paperOval(c,0,-21,19,7,'#e8d8b7',4);paperOval(c,0,-21,6,3,'#96846d',1,false);line(c,[[9,-13],[9,21]],'#d5c49f',1.5);}
 else if(id===5){paperOval(c,-4,8,25,17,gold,3);paperOval(c,12,-11,16,16,gold,4);poly(c,[[23,-9],[36,-6],[23,-2]],coral);paperOval(c,17,-14,2,2,ink,0,false);}
 else if(id===6){paperBox(c,-27,-15,54,31,coral,2);line(c,[[-20,0],[18,-1]],'#c05c47',2);}
 else if(id===7){paperOval(c,0,12,28,16,blue,2);paperOval(c,0,1,28,8,cream,3);for(let i=0;i<6;i++)line(c,[[-18+i*7,-2],[-21+i*7,-12],[-15+i*7,-18]],gold,2.5);}
 else if(id===8){paperOval(c,0,-6,17,14,mint,2);paperOval(c,0,4,32,9,blue,4);for(const s of [-1,1])line(c,[[s*17,10],[s*22,20]],gold,3);}
 else if(id===9){poly(c,[[-12,-27],[10,-27],[8,8],[27,15],[25,28],[6,28],[-12,16]],mint);paperBox(c,-12,-27,22,9,coral,1);}
 else if(id===10){paperBox(c,-6,1,12,27,'#81a368',4);for(let i=0;i<5;i++)paperOval(c,(i-2)*10,-8+Math.abs(i-2)*5,13,14,mint,i);}
 else{paperOval(c,0,9,28,22,'#91b8c4',3);for(const s of [-1,1])paperOval(c,s*17,-18,7,9,'#78a8ba',s);paperOval(c,0,-1,25,22,'#91b8c4',2);eyes(c,0,-8,18);paperOval(c,0,9,18,9,'#c9dccd',1,false);}
 c.restore();}
function pouch(c,g,w){bg(c,'moyu-pocket-room',w);const x=w/2+(g.pouchState==='shake'?Math.sin(g.t*43)*5:0);kangarooBody(c,x,194);
 if(g.pouchState==='reveal'){const item=POUCH_ITEMS[g.options[g.pouchResult]],ix=x+Math.min(150,w*.29);paperBox(c,ix-54,95,108,87,'#fff2d1',3);pouchItem(c,g.options[g.pouchResult],ix,137,55);text(c,item.name,ix,208,w<500?14:17,blue);text(c,item.line,w/2,277,w<500?12:14);text(c,'点一下，再掏一袋',w/2,326,16,blue);}
 else{ text(c,g.pouchState==='shake'?'咚？嘎？':'？',x,234,g.pouchState==='shake'?14:28,blue);for(const[i,b]of pouchButtons(w).entries()){const selected=(g.pouchState==='shake'?g.pouchChoice:g.pouchCursor)===i;paperBox(c,b.x,b.y,b.w,b.h,selected?'#edcf84':'#fff1ce',i);pouchItem(c,g.options[i],b.x+b.w/2,b.y+23,30);text(c,`${i+1} · ${POUCH_ITEMS[g.options[i]].short}`,b.x+b.w/2,b.y+53,14,blue);}}
}
function wrap(c,g,w){bg(c,'moyu-pocket-room',w);const palette=WRAP_COLORS.find(p=>p.id===g.wrapColor)??WRAP_COLORS[0],first=g.cells[0],last=g.cells[g.cells.length-1],left=first.x-first.r-17,right=last.x+last.r+17;
 paperBox(c,left-9,43,right-left+18,286,'#fff3d2',4);paperBox(c,left,49,right-left,272,palette.base,2);
 for(const b of g.cells){if(b.popped){paperOval(c,b.x,b.y+2,b.r*.88,b.r*.8,palette.base,3);line(c,[[b.x-9,b.y-6],[b.x+1,b.y+2],[b.x-2,b.y+10]],palette.dark,1.6);line(c,[[b.x+1,b.y+2],[b.x+9,b.y-6]],palette.dark,1.6);if(b.pulse>0)for(const s of [-1,1]){line(c,[[b.x+s*(b.r+2),b.y-7],[b.x+s*(b.r+9),b.y-13]],cream,3);}}
 else{paperOval(c,b.x,b.y,b.r,b.r,palette.raised,2);c.strokeStyle=palette.dark;c.lineWidth=1.2;ellipsePath(c,b.x,b.y,b.r*.78,b.r*.79,2);c.stroke();line(c,[[b.x-b.r*.44,b.y-b.r*.38],[b.x-b.r*.06,b.y-b.r*.53]],'#fff7dc',3);}}
 text(c,'没有输赢，只有啵啵啵。',w/2,348,14,blue);
}
function blanket(c,x,y,angle=0){c.save();c.translate(x,y);c.rotate(angle);paperBox(c,-69,-42,138,84,'#91CDB6',2);for(let i=0;i<7;i++)line(c,[[-60+i*20,-38],[-58+i*20,38]],'#c4dfc9',3);for(let j=0;j<4;j++)line(c,[[-65,-33+j*20],[65,-32+j*20]],'#e8d9b4',2);c.restore();}
function pig(c,g,w){bg(c,'moyu-pocket-room',w);paperBox(c,w*.46,252,w*.37,46,'#b78c61',1);paperBox(c,w*.45,243,w*.39,14,cream,3);const x=w*.61,asleep=g.pigState==='fart'&&g.covered%5===0;
 paperOval(c,x,224,75+(g.pigState==='warning'?(1.4-g.pigTimer)*8:0),43+(g.pigState==='warning'?(1.4-g.pigTimer)*5:0),'#edb398',1);paperOval(c,x+51,211,39,33,'#edb398',3);poly(c,[[x+27,190],[x+28,165],[x+46,185]],coral);poly(c,[[x+58,184],[x+78,168],[x+76,198]],coral);paperOval(c,x+71,219,24,15,'#d98f7a',1);for(const s of [-1,1])paperOval(c,x+71+s*7,219,2.5,4,'#9d6357',0,false);if(asleep)line(c,[[x+42,203],[x+53,203]],ink,2);else paperOval(c,x+48,203,2.5,3,ink,0,false);
 for(const s of [-1,1])paperBox(c,x+s*40-8,252,16,16,'#bd806d',s);blanket(c,g.blanket.x,g.blanket.y,g.blanket.angle);
 if(g.pigState==='warning'){text(c,`憋气……${Math.max(1,Math.ceil(g.pigTimer*2))}`,x-50,150,20,coral);for(const side of [-1,1])line(c,[[x+side*61,188],[x+side*76,173]],coral,3);}
 if(g.pigState==='awake'){c.save();c.setLineDash([5,6]);ellipsePath(c,x,224,68,36,0);c.strokeStyle=blue;c.lineWidth=2;c.stroke();c.restore();text(c,'把绿被子拖到这里',x,294,w<500?12:14,blue);}
 if(g.pigState==='fart'){for(let i=0;i<4;i++)line(c,[[x-78-i*10,236+i*4],[x-91-i*12,232+i*7]],'#82a67d',3);text(c,asleep?'呼——噜——':'噗。',x-92,209,21,blue);}
 text(c,`盖了 ${g.covered} 次 · 它说再盖最后一次`,w/2,341,w<500?12:15,blue);
}
function giraffe(c,g,w){bg(c,'moyu-pocket-room',w);const x=g.headX,y=g.headY;
 paperOval(c,x-20,277,63,29,gold,2);paperBox(c,x-14,y+16,26,247-y,gold,1);for(let i=0;i<5;i++)paperOval(c,x+(i%2?5:-6),y+35+i*(209-y)/5,6,8,'#bc8a43',i,false);
 for(const s of [-1,1])paperBox(c,x-20+s*34,293,13,35,gold,s);paperOval(c,x+9,y+3,34,24,gold,3);paperOval(c,x+35,y+11,24,14,'#ddba76',4);for(const s of [-1,1]){paperOval(c,x+s*21,y-20,13,7,gold,s);line(c,[[x+s*12,y-17],[x+s*12,y-34]],'#bc8a43',4);paperOval(c,x+s*12,y-35,5,5,'#a98047',s,false);}paperOval(c,x+14,y-1,2.5,3,ink,0,false);paperOval(c,x+48,y+8,2,2,ink,0,false);
 if(g.giraffeState!=='wear'){c.save();c.setLineDash([4,5]);c.strokeStyle=blue;c.lineWidth=2;c.strokeRect(x-25,y-53,50,29);line(c,[[g.hat.x+33,g.hat.y-14],[x-34,y-35]],'#809f9c',1.5);c.restore();text(c,g.giraffeState==='lower'?'它低头了，快戴！':`追到虚线帽子 · ${g.dodges} / 5`,w/2,99,w<500?14:17,blue);}
 c.save();c.translate(g.hat.x,g.hat.y);c.rotate(Math.sin(g.t*3)*.06);paperBox(c,-25,-30,50,28,blue,2);paperOval(c,0,0,37,7,blue,3);line(c,[[-24,-10],[24,-10]],coral,5);c.restore();text(c,g.giraffeState==='wear'?'戴上了！终于。':`脖子又长了 ${g.dodges*25} 厘米`,w/2,342,15,blue);
}
export function drawMoyu(c,g,w){({hippo,piano,croc,pouch,wrap,pigblanket:pig,giraffehat:giraffe}[g.kind])?.(c,g,w);}
