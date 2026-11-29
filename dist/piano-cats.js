// Shared by the arcade and the offline Mac pet. Canvas art stays transparent.
export const PIANO_CATS=[
 {id:'ginger',name:'橘子',coat:'#DBA35B',patch:'#A96339',pattern:'tabby'},
 {id:'tuxedo',name:'燕尾服',coat:'#41464B',patch:'#FFF1D6',pattern:'tuxedo'},
 {id:'calico',name:'三花',coat:'#F5E9CF',patch:'#D18B4C',pattern:'calico'},
 {id:'black',name:'煤球',coat:'#383A40',patch:'#55565B',pattern:'solid'},
 {id:'white',name:'奶盖',coat:'#FFF3DC',patch:'#E7D5BB',pattern:'fluffy'},
 {id:'siamese',name:'挖煤',coat:'#DDCBA8',patch:'#6A584C',pattern:'point'},
 {id:'blue',name:'蓝莓',coat:'#8FADB4',patch:'#5F7E8A',pattern:'solid'},
 {id:'silver',name:'小虎',coat:'#C2C2B6',patch:'#6F7778',pattern:'tabby'},
 {id:'cow',name:'奶牛',coat:'#F3E7CD',patch:'#43494C',pattern:'cow'},
 {id:'tortie',name:'玳瑁',coat:'#55504B',patch:'#C28A50',pattern:'tortie'},
 {id:'fold',name:'年糕',coat:'#C5B1A1',patch:'#948173',pattern:'fold'},
 {id:'ragdoll',name:'布丁',coat:'#EEE1C9',patch:'#969994',pattern:'ragdoll'},
];
export const pianoCat=id=>PIANO_CATS.find(cat=>cat.id===id)??PIANO_CATS[0];
const ink='#333B41',cream='#FFF1D6';
function ovalPath(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,-.025,0,Math.PI*2);}
function paper(c,path,color,seed=0,outline=true){
 c.save();path();c.fillStyle=color;c.fill();c.clip();
 c.strokeStyle=ink;c.globalAlpha=.075;c.lineWidth=1.1;
 for(let i=0;i<40;i++){const y=-120+i*7;const x=-105+((i*23+seed*31)%48);c.beginPath();c.moveTo(x,y+3);c.lineTo(x+150,y-20);c.stroke();}
 c.restore();if(outline){path();c.strokeStyle=ink;c.lineWidth=2.2;c.lineJoin='round';c.stroke();}
}
const oval=(c,x,y,rx,ry,color,seed=0,outline=true)=>paper(c,()=>ovalPath(c,x,y,rx,ry),color,seed,outline);
function polygon(c,points,color,outline=true){paper(c,()=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();},color,2,outline);}
function stroke(c,points,color=ink,width=1.6){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function headPath(c){c.beginPath();c.moveTo(-57,-22);c.bezierCurveTo(-71,-62,-34,-89,0,-78);c.bezierCurveTo(41,-88,72,-57,58,-22);c.bezierCurveTo(49,13,-47,13,-57,-22);c.closePath();}
export function drawPianoCat(c,{id='ginger',x=0,y=0,scale=1,t=0,active=false,note=7,paws=false}={}){
 const cat=pianoCat(id),p=cat.pattern,bop=active?Math.sin(t*22)*2.5:Math.sin(t*1.5)*.8;
 c.save();c.translate(x,y+bop);c.scale(scale,scale);
 // A slow curling tail, with a sharper flick while playing.
 c.save();c.translate(45,31);c.rotate(Math.sin(t*(active?7:1.8))*.15);stroke(c,[[0,0],[25,-5],[31,-22],[23,-31]],ink,15);stroke(c,[[0,0],[25,-5],[31,-22],[23,-31]],cat.coat,11);c.restore();
 oval(c,0,27,58,39,cat.coat,1);
 if(['tuxedo','ragdoll','point','calico','cow'].includes(p))oval(c,0,30,28,33,cream,2,false);
 if(p==='fold'){
  polygon(c,[[-54,-50],[-65,-83],[-24,-67]],cat.coat);polygon(c,[[24,-67],[62,-80],[55,-48]],cat.coat);
 }else{
  polygon(c,[[-54,-40],[-51,-102],[-16,-72]],cat.coat);polygon(c,[[16,-72],[51,-102],[57,-40]],cat.coat);
  polygon(c,[[-46,-69],[-46,-91],[-30,-74]],'#D99C95',false);polygon(c,[[30,-74],[47,-91],[48,-67]],'#D99C95',false);
 }
 paper(c,()=>headPath(c),cat.coat);
 c.save();headPath(c);c.clip();
 if(p==='tabby'){
  for(const s of [-1,1]){stroke(c,[[s*52,-56],[s*39,-47]],cat.patch,5);stroke(c,[[s*58,-33],[s*45,-30]],cat.patch,4);}
  stroke(c,[[-16,-72],[-12,-57],[-3,-65],[6,-55],[14,-73]],cat.patch,5);
 }
 if(p==='point'||p==='ragdoll'){
  oval(c,0,-38,44,39,cat.patch,3,false);
  if(p==='ragdoll')polygon(c,[[0,-77],[-25,0],[29,0]],cream,false);
 }
 if(p==='tuxedo')polygon(c,[[0,-70],[-18,-23],[-33,-2],[35,0],[17,-23]],cream,false);
 if(['calico','cow','tortie'].includes(p)){
  oval(c,-35,-59,28,31,cat.patch,3,false);oval(c,40,-13,25,21,p==='calico'?'#52504B':cat.patch,4,false);
  if(p!=='cow')oval(c,39,-66,19,17,p==='calico'?'#52504B':'#D4A368',1,false);
 }
 if(p==='fluffy'){stroke(c,[[-55,-24],[-65,-15],[-48,-12]],cat.patch,2);stroke(c,[[55,-24],[65,-15],[48,-12]],cat.patch,2);}
 c.restore();
 const dark=['black','tuxedo','tortie'].includes(id),eye=dark?'#F5D78F':ink,blink=Math.sin(t*.9)> .994;
 for(const s of [-1,1]){
  if(active||blink)stroke(c,[[s*20-5,-41],[s*20,-38],[s*20+5,-42]],eye,2.1);
  else oval(c,s*21,-41,2.7,3.5,eye,0,false);
  for(let i=0;i<2;i++)stroke(c,[[s*31,-22+i*7],[s*66,-28+i*16]],dark?'#C2B8A4':ink,1.2);
 }
 polygon(c,[[-4,-28],[4,-28],[0,-23]],'#D98B83',false);stroke(c,[[-7,-18],[0,-14],[7,-18]],dark?cream:ink,1.3);
 if(paws){for(const s of [-1,1])oval(c,s*30+(note-7)*1.6,66+(active?Math.sin(t*25+s)*4:0),17,11,['tuxedo','point','cow','ragdoll'].includes(p)?(p==='point'?cat.patch:cream):cat.coat,s);}
 c.restore();
}
export function drawCatPaws(c,{id='ginger',x=0,y=0,t=0,active=false,note=7,scale=1}={}){
 const cat=pianoCat(id);c.save();c.translate(x,y);c.scale(scale,scale);
 for(const s of [-1,1]){const px=s*30+(note-7)*1.6,py=active?Math.sin(t*25+s)*4:0;oval(c,px,py,18,11,['tuxedo','cow','ragdoll'].includes(cat.pattern)?cream:cat.pattern==='point'?cat.patch:cat.coat,s);for(let i=-1;i<=1;i++)stroke(c,[[px+i*5,py+4],[px+i*5,py+7]],ink,.8);}
 c.restore();
}
export function drawPetPiano(c,{width=400,height=300,id='ginger',t=0,notes=[],lastNote=7}={}){
 c.save();c.scale(width/400,height/300);const active=notes.length>0;
 drawPianoCat(c,{id,x:200,y:164,t,active,note:lastNote});
 polygon(c,[[33,210],[360,210],[370,273],[30,273]],'#285D96');
 polygon(c,[[30,273],[370,273],[362,283],[37,283]],'#254861');
 for(let i=0;i<14;i++){
  const hit=notes.some(n=>n.index===i);const x=43+i*22.4;polygon(c,[[x,215],[x+21.5,215],[x+22.3,263],[x-1,263]],hit?'#EDC267':'#FFF0D0');
 }
 for(let i=0;i<13;i++)if(![2,6,9].includes(i)){const x=61+i*22.4;polygon(c,[[x,214],[x+11,214],[x+12,242],[x,242]],ink);}
 drawCatPaws(c,{id,x:200,y:214,t,active,note:lastNote});
 c.fillStyle='#1756B8';c.font='bold 24px Georgia';c.textAlign='center';
 for(const n of notes){c.save();c.globalAlpha=Math.min(1,n.life*2);c.fillText(n.index%2?'♪':'♫',65+n.index*21,166-(.8-n.life)*115);c.restore();}
 c.restore();
}
