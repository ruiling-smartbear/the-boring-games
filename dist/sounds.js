let context;
let noiseBuffer;
export function unlockSound(){try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}}
export function audioContext(){return context;}
export function sound(event,enabled){
  if(!enabled||!context||context.state!=='running')return;
  const notes={fart:[105,32,.33],rattle:[210,155,.12],bubble:[370,160,.17],nibble:[820,480,.045],boing:[130,420,.24],splash:[250,70,.19],chime:[660,1320,.18],squish:[140,70,.14],stretch:[180,340,.12],pluck:[440,260,.12],grain:[800,500,.04],brush:[310,180,.09],thud:[120,45,.14],magic:[330,660,.17],bonk:[160,75,.1],pop:[590,75,.07],key:[240,90,.035],slice:[880,170,.08],quack:[510,160,.22],merge:[260,720,.15],drop:[190,110,.07],shot:[670,330,.045],eat:[290,560,.11],hurt:[160,65,.16],warning:[520,430,.12],blast:[95,35,.21],sheet:[350,880,.18],jump:[230,430,.08],flap:[310,450,.055],point:[580,780,.045]};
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
