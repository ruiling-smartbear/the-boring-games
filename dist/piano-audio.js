import {PIANO_INSTRUMENTS,pianoInstrument,CHORD_MODES,chordVoicing} from './piano-music.js';
import {PIANO_SCORES} from './piano-scores.js';
import {audioContext} from './sounds.js';

export const PIANO_MODES=['free',...Object.keys(PIANO_SCORES),...Object.keys(CHORD_MODES),'interstellar'];
const pentatonic=[60,62,64,67,69,72,74,76,79,81,84,86,88,91];
export function pianoCue(cue,mode,options={}){
  const harmony=CHORD_MODES[mode];if(harmony)return {notes:chordVoicing(cue.degree??harmony.degrees[cue.step%harmony.degrees.length],options.key??0),durations:[1.8,1.3,1.3,1.3]};
  if(mode==='interstellar')return {notes:[],durations:[]};
  const track=PIANO_SCORES[mode];
  if(track){const event=track.events[cue.step%track.events.length];return {notes:event.notes.map(n=>n+(Number(options.key)||0)),durations:event.noteDurations??event.notes.map(()=>event.duration)};}
  const notes=[pentatonic[cue.index%pentatonic.length]],durations=[1.3];
  if(cue.step%4===0){const root=[48,45,41,43][Math.floor(cue.step/8)%4];notes.push(root,root+7);durations.push(2,1.6);}
  return {notes:notes.map(n=>n+(Number(options.key)||0)),durations};
}
const waves=new Map();let bus,voices=[];
function note(context,midi,duration,time,volume,instrument){
  const frequency=440*2**((midi-69)/12),gain=context.createGain(),filter=context.createBiquadFilter(),osc=context.createOscillator();
  let wave=waves.get(instrument.id);if(!wave){const real=new Float32Array(instrument.harmonics.length+1),imaginary=new Float32Array([0,...instrument.harmonics]);wave=context.createPeriodicWave(real,imaginary,{disableNormalization:false});waves.set(instrument.id,wave);}
  if(!bus){bus=context.createDynamicsCompressor();bus.threshold.value=-17;bus.ratio.value=5;bus.connect(context.destination);}
  if(voices.length>42){const old=voices.shift();try{old.gain.gain.setTargetAtTime(.00001,time,.015);old.osc.stop(time+.06);}catch{}}
  const length=Math.max(.22,Math.min(3,duration*instrument.tail)),level=volume*(midi<55?.6:1);
  osc.setPeriodicWave(wave);osc.frequency.value=frequency;osc.detune.value=(midi%3-1)*1.2;
  filter.type='lowpass';filter.frequency.setValueAtTime(Math.min(10000,frequency*instrument.brightness),time);filter.frequency.exponentialRampToValueAtTime(Math.max(800,frequency*2.3),time+length);
  gain.gain.setValueAtTime(.00001,time);gain.gain.exponentialRampToValueAtTime(level,time+instrument.attack);gain.gain.exponentialRampToValueAtTime(level*.38,time+.13);gain.gain.exponentialRampToValueAtTime(.00001,time+length+.22);
  osc.connect(filter);filter.connect(gain);gain.connect(bus);osc.start(time);osc.stop(time+length+.25);
  const voice={osc,gain};voices.push(voice);osc.onended=()=>{voices=voices.filter(v=>v!==voice);osc.disconnect();filter.disconnect();gain.disconnect();};
}
export function playPianoCue(cue,mode,enabled,options={}){
  const result=pianoCue(cue,mode,options),context=audioContext(),instrument=pianoInstrument(options.instrument);
  if(!enabled||!context||context.state!=='running')return result;
  try{for(let i=0;i<result.notes.length;i++)note(context,result.notes[i],result.durations[i]??.5,context.currentTime+.008+i*(options.pattern==='arpeggio'?.09:options.pattern==='waltz'?.18:.009),.13/Math.sqrt(result.notes.length),instrument);}catch{}
  return result;
}
