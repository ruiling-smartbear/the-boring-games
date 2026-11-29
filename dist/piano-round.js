import {CHORD_MODES} from './piano-music.js';
import {PIANO_SCORES} from './piano-scores.js';
// Pitch is always assisted; the optional end-of-song score rewards a steady pulse.
export class PianoRound{
 constructor(mode='free'){this.mode=Object.hasOwn(PIANO_SCORES,mode)||Object.hasOwn(CHORD_MODES,mode)?mode:'free';this.track=PIANO_SCORES[this.mode];this.total=this.track?.events.length??(CHORD_MODES[this.mode]?.degrees.length*4||32);this.step=0;this.quality=0;this.previous=null;this.finished=false;this.result=null;}
 press(time,index=0,degree){
  if(this.finished||!Number.isFinite(time)||(this.previous!==null&&time-this.previous<.045))return null;
  let quality=1;
  if(this.previous!==null){const expected=this.track?Math.max(.09,this.track.events[this.step].at-this.track.events[this.step-1].at): (CHORD_MODES[this.mode]?.beat??(CHORD_MODES[this.mode] ? .6 : .3));const ratio=(time-this.previous)/expected;quality=.5+.5*Math.exp(-Math.abs(Math.log(ratio)));}
  const cue={index,step:this.step,...(Number.isInteger(degree)&&degree>=1&&degree<=7?{degree}:{})};this.previous=time;this.quality+=quality;this.step++;
  if(this.step>=this.total){this.finished=true;this.result={score:Math.round(this.quality/this.total*1000),notes:this.step,title:this.track?.title??CHORD_MODES[this.mode]?.title??'自由乱弹'};}
  return cue;
 }
}
