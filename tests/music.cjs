const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const ctx = vm.createContext({assert});
for (const file of ["music.js", "audio.js"]) vm.runInContext(fs.readFileSync(file,"utf8"),ctx);
vm.runInContext(`
const document={hidden:false};
const voices = new Set();
const rhythms = new Set();
audio={currentTime:0};
for (const [id,song] of lessonSongs.entries()){
  assert.equal(song.bpm,[120,116,128,122][id]);
  for(const row of song.parts){
    const parts=row.split(" ");
    assert.equal(parts.length,5);
    assert(parts.slice(1).every(m=>m.length===8));
  }
  rhythms.add(song.parts.join("").replace(/[0-9]/g,"x"));
  transport={...arrangeSong(id),origin:.07,index:0};
  const {duration,events}=transport;
  assert(Math.abs(duration-144*60/song.bpm)<1e-6);
  for(const e of events){
    voices.add(e.voice);
    assert(e.start>=0 && e.length>0 && e.start+e.length<=duration+1e-6);
    assert(Number.isFinite(e.midi) && e.vol>0);
  }
  const scheduled=[];
  playSample=(ctx,bus,cache,e,t)=>scheduled.push(t);
  for(let t=0;t<duration*2+.2;t+=.1){
    audio.currentTime=t;
    scheduleNotes();
  }
  for(let i=0;i<=2;i++) assert(Math.abs(scheduled[i*events.length]-(duration*i+.07))<1e-6);
}
assert.equal(rhythms.size,4);
for(const voice of voices){
  let pcm; makeTimbre({createBuffer:(_,n)=>({getChannelData:()=>pcm=new Float32Array(n)})},voice);
  assert(pcm.every(Number.isFinite) && pcm.some(x=>x!==0));
}
`,ctx);
console.log("Music OK");
