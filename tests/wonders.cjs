const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({
  assert,
  console,
  document: { addEventListener() {} },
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
  "collection",
  "aquarium",
  "voice",
  "play",
  "wonders",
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
assert(Math.abs(n-10000)<400);
hits.forEach((h,i)=>assert(Math.abs(h/n-[.65,.30,.05][i])<.02));
for(const w of wonders){
 const bag=Array.from({length:6},()=>wonderLine(w));
 assert.equal(new Set(bag.slice(0,3)).size,3);assert.notEqual(bag[2],bag[3]);
 assert(bag.every(s=>clips.has(s)));
}
let state=fresh(),page="home",now=10000000,draws=0,claim;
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
