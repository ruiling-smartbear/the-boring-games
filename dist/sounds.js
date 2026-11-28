let context;
let noiseBuffer;
let scratchNoise;
export function unlockSound(){try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}}
export function audioContext(){return context;}
export function sound(event,enabled){
  if(!enabled||!context||context.state!=='running')return;
  if(event==='scratch-drag'){scratchSound();return;}
  if(event.startsWith('pizza-')||event.startsWith('candy-')||event.startsWith('pot-')||event.startsWith('desk-')||event==='race-finish'){kitchenSound(event);return;}
  const notes={kick:[82,38,.16],'race-count':[392,392,.07],'race-start':[523,1046,.18],'race-checkpoint':[659,1175,.14],'race-bump':[140,95,.07],fart:[105,32,.33],rattle:[210,155,.12],bubble:[370,160,.17],nibble:[820,480,.045],boing:[130,420,.24],splash:[250,70,.19],chime:[660,1320,.18],squish:[140,70,.14],stretch:[180,340,.12],pluck:[440,260,.12],grain:[800,500,.04],brush:[310,180,.09],thud:[120,45,.14],magic:[330,660,.17],bonk:[160,75,.1],pop:[590,75,.07],key:[240,90,.035],slice:[880,170,.08],quack:[510,160,.22],merge:[260,720,.15],drop:[190,110,.07],shot:[670,330,.045],eat:[290,560,.11],hurt:[160,65,.16],warning:[520,430,.12],blast:[95,35,.21],sheet:[350,880,.18],jump:[230,430,.08],flap:[310,450,.055],point:[580,780,.045]};
  if(/^gong[123]$/.test(event)){
    try{
      const slot=Number(event.slice(-1))-1,now=context.currentTime;
      // Layer a low cannon-like wooden thump, a sharp impact and copper overtones.
      const bass=context.createOscillator(),body=context.createGain();bass.type='sine';bass.frequency.setValueAtTime([94,82,69][slot],now);bass.frequency.exponentialRampToValueAtTime(34,now+.24);body.gain.setValueAtTime(.00001,now);body.gain.exponentialRampToValueAtTime(.28,now+.004);body.gain.exponentialRampToValueAtTime(.00001,now+.3);bass.connect(body);body.connect(context.destination);bass.start(now);bass.stop(now+.32);
      if(!noiseBuffer){noiseBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.13),context.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/data.length*6);}
      const hit=context.createBufferSource(),filter=context.createBiquadFilter(),snap=context.createGain();hit.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=1500;snap.gain.setValueAtTime(.25,now);snap.gain.exponentialRampToValueAtTime(.00001,now+.09);hit.connect(filter);filter.connect(snap);snap.connect(context.destination);hit.start(now);hit.stop(now+.12);
      for(const [i,ratio]of [1,1.48,2.05,2.72].entries()){const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=[380,460,570][slot]*ratio;g.gain.setValueAtTime(.00001,now);g.gain.exponentialRampToValueAtTime(.1/(i+1),now+.004);g.gain.exponentialRampToValueAtTime(.00001,now+.85-i*.13);o.connect(g);g.connect(context.destination);o.start(now);o.stop(now+.9);}
    }catch{}return;
  }
  const note=event==='syrup'?[220,100,.28]:notes[event];if(!note)return;
  try{
    const now=context.currentTime;
    if(['pop','key','slice','blast','squish','brush','thud','bonk','rattle','splash','nibble'].includes(event)){
      if(!noiseBuffer){noiseBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.13),context.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/data.length*6);}
      const noise=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();noise.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=event==='key'?2300:event==='slice'?3300:1100+Math.random()*500;filter.Q.value=.65;gain.gain.setValueAtTime(event==='key'?.09:event==='slice'?.13:.22,now);gain.gain.exponentialRampToValueAtTime(.0001,now+(event==='key'?.035:.11));noise.connect(filter);filter.connect(gain);gain.connect(context.destination);noise.start(now);noise.stop(now+.13);
    }
    const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type=['blast','quack','fart'].includes(event)?'sawtooth':'triangle';const pitch=event==='pop'?.88+Math.random()*.24:1;oscillator.frequency.setValueAtTime(note[0]*pitch,now);oscillator.frequency.exponentialRampToValueAtTime(note[1]*pitch,now+note[2]);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(event==='shot'?.025:event==='key'?.02:.055,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+note[2]);
    if(event==='quack'){const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(1100,now);filter.frequency.exponentialRampToValueAtTime(450,now+.22);filter.Q.value=4;oscillator.connect(filter);filter.connect(gain);}else oscillator.connect(gain);
    gain.connect(context.destination);oscillator.start(now);oscillator.stop(now+note[2]+.01);
  }catch{}
}

function kitchenSound(event){
 try{
  const now=context.currentTime;
  const tone=(from,to,duration,volume=.04,type='triangle',delay=0)=>{const o=context.createOscillator(),g=context.createGain(),t=now+delay;o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+duration+.02);};
  const noise=(duration,volume,cutoff,type='lowpass')=>{const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);const n=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain();n.buffer=buffer;f.type=type;f.frequency.setValueAtTime(cutoff,now);f.frequency.exponentialRampToValueAtTime(Math.max(80,cutoff*.5),now+duration);f.Q.value=.7;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+duration);n.connect(f);f.connect(g);g.connect(context.destination);n.start(now);n.stop(now+duration+.01);};
  if(event==='pizza-chalk'){noise(.055,.028,2400,'highpass');return;}
  if(event==='pizza-sprinkle-cheese'){tone(1100,650,.045,.016);noise(.045,.032,1800,'highpass');return;}
  if(event==='pizza-sprinkle-tomato'){tone(240,95,.095,.045);noise(.055,.028,700);return;}
  if(event==='desk-corn'){noise(.045,.03,1400);tone(145,105,.045,.014,'sine');return;}
  if(event==='desk-ice'){noise(.085,.032,2700,'highpass');tone(920,760,.09,.009,'sine');return;}
  if(event==='desk-pen-down'){noise(.035,.027,1900);tone(310,270,.035,.013,'sine');return;}
  if(event==='desk-pen-up'){noise(.05,.024,1500);tone(220,180,.045,.015,'sine');return;}
  if(event==='desk-refill'){noise(.13,.025,1700,'highpass');return;}
  if(event==='pot-bid'){tone(210,170,.06,.035,'sine');noise(.035,.025,1200);return;}
  if(event==='pot-hammer'){tone(95,55,.15,.06,'sine');noise(.075,.05,1400);return;}
  if(event==='pot-open'){noise(.16,.025,1900,'highpass');return;}
  if(event==='pot-simmer'){noise(.1,.018,700,'bandpass');return;}
  if(event==='pot-scoop'){noise(.13,.03,1000);tone(280,250,.075,.025,'sine');return;}
  if(event==='pot-bowl'){tone(560,530,.16,.028,'sine');return;}
  if(event==='pot-junk'){noise(.08,.035,850);tone(115,85,.12,.035,'sine');return;}
  if(event==='candy-thread'){tone(370,210,.075,.04);noise(.035,.025,1600);return;}
  if(event==='candy-toy'){tone(720,430,.07,.035);tone(185,130,.1,.03);return;}
  if(event==='candy-dish'){tone(680,620,.13,.035,'sine');noise(.04,.018,2400);return;}
  if(event==='candy-boil'){noise(.09,.035,1300,'bandpass');tone(280,110,.1,.02);return;}
  if(event==='candy-dip'||event==='candy-roll'){noise(.13,.035,900);tone(190,260,.11,.023);return;}
  if(event==='candy-lift'){tone(390,710,.16,.025);noise(.09,.02,1700);return;}
  if(event==='candy-fan'){noise(.17,.045,1500);return;}
  if(event==='candy-paper'){noise(.25,.06,2600,'highpass');return;}
  if(event==='candy-crack'){noise(.065,.07,3100,'highpass');tone(1175,880,.16,.03,'sine');tone(1568,1175,.18,.02,'sine',.08);return;}
  if(event==='candy-burn'){noise(.18,.04,600);tone(145,65,.24,.04);return;}
  if(event==='pizza-sprinkle-pepper'){tone(790,410,.055,.026);noise(.035,.02,2100,'highpass');return;}
  if(event==='pizza-sprinkle-meat'){tone(170,75,.075,.04);noise(.045,.025,900,'bandpass');return;}
  if(event==='pizza-dough'){tone(95,45,.16,.065);noise(.11,.045,740);return;}
  if(event==='pizza-bowl'){tone(760,530,.09,.03);return;}
  if(event==='pizza-tray'){tone(150,95,.12,.045);tone(640,610,.18,.018,'sine',.025);noise(.055,.025,1100);return;}
  if(event==='pizza-blow'){noise(.18,.065,1150);tone(145,105,.15,.018);return;}
  if(event==='pizza-fire'){noise(.07,.03,2300,'highpass');tone(160,90,.065,.012);return;}
  if(event==='pizza-bell'||event==='race-finish'){for(const [i,note]of [659.25,830.61,987.77].entries())tone(note,note,.23,.04,'sine',i*.09);return;}
  if(event==='pizza-burn'){tone(180,65,.25,.055);noise(.12,.04,800);}
 }catch{}
}

function scratchSound(){
 try{
  const now=context.currentTime;
  if(!scratchNoise){scratchNoise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);const samples=scratchNoise.getChannelData(0);let smooth=0;for(let i=0;i<samples.length;i++){smooth=.58*smooth+.42*(Math.random()*2-1);samples[i]=smooth;}}
  const source=context.createBufferSource(),low=context.createBiquadFilter(),high=context.createBiquadFilter(),gain=context.createGain();source.buffer=scratchNoise;low.type='lowpass';low.frequency.value=2300;low.Q.value=.35;high.type='highpass';high.frequency.value=380;high.Q.value=.35;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.023,now+.018);gain.gain.exponentialRampToValueAtTime(.0001,now+.14);source.connect(high);high.connect(low);low.connect(gain);gain.connect(context.destination);source.start(now,Math.random(),.15);source.stop(now+.155);
 }catch{}
}
