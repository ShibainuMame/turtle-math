const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({
  assert,
  console,
  document: { addEventListener() {}, body: { append() {} }, querySelectorAll: () => [], createElement: () => ({querySelector: () => ({}),remove() {}}) },
  window: { addEventListener() {} },
  address: (_, s) => s,
});
for (const src of [
  "art",
  "math",
  "catalog",
  "rules",
  "growth",
  "save",
  "shop",
  "visitors", "collection",
  "aquarium",
  "voice",
  "play",
  "ambience",
  "wonders",
  "secrets",
])
  vm.runInContext(fs.readFileSync(src + ".js", "utf8"), context);
vm.runInContext(
  `
const reached=new Set();
for(const bg of ["",...ids(4)]){
 for(let rank=0;rank<3;rank++){
 const list=wonderCandidates(bg,rank);
 assert(list.some(w=>w.theme==="all"));
 for(const w of list) reached.add(w.id);
 }
}
assert.equal(reached.size,20);
assert.equal([0,1,2].flatMap(r=>wonderCandidates("",r)).length,9);
assert(!wonderCandidates("space",1).some(w=>w.id==="giant"));
assert(wonderCandidates("jurassic",1).some(w=>w.id==="giant"));
let seed=49;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const hits=[0,0,0];
for(let i=0;i<100000;i++){
 const e=drawWonder("",random);if(e)hits[e.rank]++;
}
const n=hits.reduce((a,b)=>a+b);
assert(Math.abs(n-15000)<400);
hits.forEach((h,i)=>assert(Math.abs(h/n-[.65,.30,.05][i])<.02));
for(const w of wonders){
 const bag=Array.from({length:6},()=>wonderLine(w));
 assert.equal(new Set(bag.slice(0,3)).size,3);assert.notEqual(bag[2],bag[3]);
 assert(bag.every(s=>clips.has(s)));
}
let pool=null,state=fresh(),page="home",now=10000000,draws=0,claim;
const localStorage={getItem:()=>claim??null,setItem:(k,v)=>claim=v};
Date.now=()=>now;
Math.random=()=>{draws++;return .7};
wonderVisit();wonderVisit();now+=1799999;wonderVisit();assert.equal(draws,1);
now++;page="quiz";wonderVisit();assert.equal(draws,1);
page="home";wonderVisit();assert.equal(draws,2);
assert.deepEqual(decode(JSON.stringify(state)),state);
state.friendship.discoveries={whale:{first:now,count:2}};
assert.deepEqual(decode(JSON.stringify(state)),state);
state.friendship.discoveries.whale.count=-1;
assert.throws(()=>decode(JSON.stringify(state)));
console.log("OK",ids(4).length+1,"backgrounds,",n,"/100000",hits);
`,
  context,
);

// Direct lesson returns use exactly one roll and leave the visit clock alone.
vm.runInContext(
  `
let pending, seq=0;
function setTimeout(fn,ms){assert(!pending);pending={fn,ms};return ++seq}
function clearTimeout(id){if(id===seq)pending=undefined}
function advance(){const job=pending;pending=undefined;job.fn()}
for(const from of ["shop","learn","settings","home"])assert(!claimLessonVisit(from,{answers:10}));
for(let answers=0; answers<10; answers++)assert(!claimLessonVisit("quiz",{answers}));
const previous=claim;
for(const from of ["quiz","result"]){
 for(const rehearsal of [true,false]){
  const session={answers:10,rehearsal,first:0};
  assert(claimLessonVisit(from,session));
  wonderVisit(true);
  assert(!claimLessonVisit(from,session));
  assert.equal(claim,previous);
 }
}
assert.equal(draws,6);
const sample=[0,0,0,0];
Math.random=()=>{assert(sample.length);return sample.shift()};
currentVoice={};
wonderVisit(true);
assert.equal(pending.ms,200);
advance();assert.equal(pending.ms,200);
currentVoice=null;advance();assert.equal(pending.ms,5000);
wonderVisit(true);assert.equal(pending.ms,5000);
assert(wonderGuard);skipWonder();assert(!pending && !wonderGuard);
sample.push(0,.99,0,.99999);
wonderVisit(true);assert(pending.ms>14999&&pending.ms<=15000);
stopWonder();
assert.equal(claim,previous);
now+=1800000;
sample.push(.14999,.3,0,.99999);
wonderVisit();assert(pending.ms>29999&&pending.ms<=30000);
stopWonder();
sample.push(.15);
wonderVisit(true);assert(!pending);
assert(!sample.length);
console.log("OK lesson eligibility, misses, independent clock, speech delay, cancellation and single timer");
`,
  context,
);

// Exercise ambient clocks separately from the event draw.
vm.runInContext(`
{
 const original=fresh();
 delete original.volume.ambient;
 original.volume.sound=42;
 const migrated=decode(JSON.stringify(original));
 assert.equal(migrated.volume.ambient,85);
 delete migrated.volume.ambient;
 assert.deepEqual(migrated,original);
 original.volume.ambient=101;
 assert.throws(()=>decode(JSON.stringify(original)));
 assert.equal(soundNames.length,28);
 assert.deepEqual(soundIntervals.flatMap(x=>x[2]).sort((a,b)=>a-b),soundNames.map((_,i)=>i));
 assert(wonders.every(w=>soundNames[sceneCues[w.id]]));
 Math.random=random;
 let played=[], previous;
 playNature=(id)=>{played.push(id);assert.notEqual(id,previous);previous=id};
 wonderSpeaking=()=>false;
 for(const bg of ["initial",...ids(4)]){
  const choices=soundscapes[bg];
  assert(choices.every(i=>soundNames[i]));
  played=[];pending=undefined;
  planNature(bg);
  assert(pending.ms>=2000 && pending.ms<=5000);
  for(let i=0;i<500;i++){
   const {fn,ms}=pending;pending=undefined;
   assert(ms>0);
   now+=ms;fn();
  }
  assert.deepEqual(new Set(played),new Set(choices));
 }
 pending=undefined;
 ambientPlace="initial";
 planNature(ambientPlace);
 now+=1000;
 pauseNature();
 assert(!pending);
 const remaining=natureClocks.get(ambientPlace).map(g=>g.remaining);
 now+=90000;
 planNature(ambientPlace);
 assert.deepEqual(natureClocks.get(ambientPlace).map(g=>g.due-now),remaining);
 assert(pending.ms>=2000 && pending.ms<=5000);
 pauseNature();
 console.log("OK ambient timers, coverage, cues, non-repetition and migrated volume");
}
`,context);
