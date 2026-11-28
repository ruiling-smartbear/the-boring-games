import {PIANO_SCORES} from './piano-scores.js';
import {audioContext} from './sounds.js';

export const PIANO_MODES=['free','bumblebee','moonlight','gymnopedie','interstellar'];
const pentatonic=[60,62,64,67,69,72,74,76,79,81,84,86,88,91];
export function pianoCue(cue,mode){
  if(mode==='interstellar')return {notes:[],durations:[]};
  const track=PIANO_SCORES[mode];
  if(track){const event=track.events[cue.step%track.events.length];return {notes:event.notes,durations:event.noteDurations??event.notes.map(()=>event.duration)};}
  const notes=[pentatonic[cue.index%pentatonic.length]],durations=[1.3];
  if(cue.step%4===0){const root=[48,45,41,43][Math.floor(cue.step/8)%4];notes.push(root,root+7);durations.push(2,1.6);}
  return {notes,durations};
}
let wave,bus,voices=[];
function note(context,midi,duration,time,volume){
  const frequency=440*2**((midi-69)/12),gain=context.createGain(),filter=context.createBiquadFilter(),osc=context.createOscillator();
  if(!wave){const real=new Float32Array(9),imaginary=new Float32Array([0,1,.42,.2,.11,.065,.035,.018,.009]);wave=context.createPeriodicWave(real,imaginary,{disableNormalization:false});}
  if(!bus){bus=context.createDynamicsCompressor();bus.threshold.value=-17;bus.ratio.value=5;bus.connect(context.destination);}
  if(voices.length>42){const old=voices.shift();try{old.gain.gain.setTargetAtTime(.00001,time,.015);old.osc.stop(time+.06);}catch{}}
  const length=Math.max(.22,Math.min(2.5,duration)),level=volume*(midi<55?.6:1);
  osc.setPeriodicWave(wave);osc.frequency.value=frequency;osc.detune.value=(midi%3-1)*1.2;
  filter.type='lowpass';filter.frequency.setValueAtTime(Math.min(10000,frequency*10),time);filter.frequency.exponentialRampToValueAtTime(Math.max(800,frequency*2.3),time+length);
  gain.gain.setValueAtTime(.00001,time);gain.gain.exponentialRampToValueAtTime(level,time+.006);gain.gain.exponentialRampToValueAtTime(level*.38,time+.13);gain.gain.exponentialRampToValueAtTime(.00001,time+length+.22);
  osc.connect(filter);filter.connect(gain);gain.connect(bus);osc.start(time);osc.stop(time+length+.25);
  const voice={osc,gain};voices.push(voice);osc.onended=()=>{voices=voices.filter(v=>v!==voice);osc.disconnect();filter.disconnect();gain.disconnect();};
}
export function playPianoCue(cue,mode,enabled){
  const result=pianoCue(cue,mode),context=audioContext();
  if(!enabled||!context||context.state!=='running')return result;
  try{for(let i=0;i<result.notes.length;i++)note(context,result.notes[i],result.durations[i]??.5,context.currentTime+.008+i*.009,.13/Math.sqrt(result.notes.length));}catch{}
  return result;
}
