export const PIANO_INSTRUMENTS=[
 {id:'upright',name:'原木钢琴',color:'#356590',accent:'#E8C98F',harmonics:[1,.42,.2,.11,.065,.035,.018,.009],attack:.006,tail:1,brightness:10},
 {id:'grand',name:'三角钢琴',color:'#41464B',accent:'#C2A56A',harmonics:[1,.48,.24,.13,.08,.045,.023,.01],attack:.008,tail:1.35,brightness:12},
 {id:'toy',name:'玩具钢琴',color:'#D77C6A',accent:'#F2D67D',harmonics:[1,.1,.48,.04,.16,.02,.07,.01],attack:.003,tail:.55,brightness:7},
 {id:'electric',name:'电钢琴',color:'#8BB5AA',accent:'#F2E2BB',harmonics:[1,.11,.2,.025,.035,.01,.008,.004],attack:.012,tail:1.1,brightness:6},
 {id:'musicbox',name:'八音盒',color:'#D6AA4D',accent:'#8A707F',harmonics:[1,.04,.48,.01,.22,.005,.08,.004],attack:.004,tail:1.5,brightness:14},
 {id:'organ',name:'复古风琴',color:'#9C745C',accent:'#B9C5A1',harmonics:[1,.6,.4,.25,.18,.11,.08,.04],attack:.035,tail:.65,brightness:7},
];
export const pianoInstrument=id=>PIANO_INSTRUMENTS.find(p=>p.id===id)??PIANO_INSTRUMENTS[0];
export const CHORD_MODES={
 // A simple practice backing, not a transcription of the vocal melody.
 airuhuo:{title:'爱如火 · 伴奏练习',degrees:[6,4,5,3],beat:60/130,sourceUrl:'https://www.youtube.com/watch?v=iL3-TmwiWEg',artist:'那艺娜'},
 chords4536251:{title:'伴奏 · 4536251',degrees:[4,5,3,6,2,5,1]},
 chords1645:{title:'伴奏 · 1645',degrees:[1,6,4,5]},
 chords1564:{title:'伴奏 · 1564',degrees:[1,5,6,4]},
 chords251:{title:'伴奏 · 251',degrees:[2,5,1]},
};
export const PIANO_KEYS=[{name:'C 调',value:0},{name:'D 调',value:2},{name:'E 调',value:4},{name:'F 调',value:5},{name:'G 调',value:7},{name:'A 调',value:9},{name:'B♭ 调',value:10}];
export function chordVoicing(degree,key=0){
 const scale=[0,2,4,5,7,9,11],d=Math.max(1,Math.min(7,Math.trunc(degree)||1))-1,transpose=Number.isFinite(Number(key))?Math.max(-12,Math.min(12,Number(key))):0;
 const pitch=n=>60+scale[n%7]+Math.floor(n/7)*12+transpose;
 return [pitch(d)-12,pitch(d),pitch(d+2),pitch(d+4)];
}
