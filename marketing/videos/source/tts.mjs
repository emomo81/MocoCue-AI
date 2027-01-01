import { mkdirSync, readFileSync } from 'node:fs'; import { KokoroTTS } from 'kokoro-js';
const L=JSON.parse(readFileSync('lines.json','utf8')); const V={guide:['af_heart',1.0],ad:['am_michael',1.08]};
const only=process.argv.slice(2);
const tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'fp32',device:'cpu'});
for(const k in L){mkdirSync(`vo/raw`,{recursive:true});for(let i=0;i<L[k].length;i++){const id=`${k}_${String(i+1).padStart(2,'0')}`;if(only.length&&!only.includes(id))continue;
 const t=L[k][i].replace(/MocoCue AI/g,'Moko Cue AI').replace(/MocoCue/g,'Moko Cue').replace('résumé','rezoomay');
 await (await tts.generate(t,{voice:V[k][0],speed:V[k][1]})).save(`vo/raw/${id}.wav`);}}
console.log('done');
