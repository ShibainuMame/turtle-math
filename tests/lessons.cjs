const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const ctx = vm.createContext({ console, assert });
for (const f of ["art", "math", "catalog", "rules", "growth", "save", "shop", "visitors", "collection", "aquarium"])
  vm.runInContext(fs.readFileSync(f + ".js", "utf8"), ctx);
vm.runInContext(
  `
const s=fresh(),data=lessonData(s);
let n=0;
for(let r=0;r<4;r++){
 for(let l=1;l<=8;l++){
  for(let k=0;k<100;k++){
   const list=puzzleRound(r,l);
   assert.equal(new Set(list.map(key)).size,10);
   for(const q of list){
    n++;
    assert.equal(q.op,routes[r].op);
    assert.equal(!!q.hole,l!==1);
    const d=answer(q);
    assert(d>=0&&d<=999&&Number.isInteger(d)&&!remainder(q));
    if(q.hole){
     assert(puzzleTier(r,q)<=l,JSON.stringify({r,l,q}));
     const x=expectedNumber(q);
     assert.equal(x,q.op==="+"?d-(q.hole==="a"?q.b:q.a):q.op==="-"?q.hole==="a"?q.b+d:q.a-d:q.op==="×"?d/(q.hole==="a"?q.b:q.a):q.hole==="a"?q.b*d:q.a/d);
    }
    if(r<2){
     const {a,b}=q;
     if(l<=3){assert(Math.max(a,b,d)<=9);if(l>1)assert.equal(q.hole,l===2?"b":"a")}
     else if(l<8){
      assert(a>=10&&a<100&&d<100);
      assert.equal(b>=10,l>=6);assert.equal(q.hole,"b");
      assert.equal(columns(q).some(c=>c.out),l%2===1)
     }else assert(a>=100&&b>=100);
    }
   }
  }
  for(let i=1;i<routes[r].stages.length-1;i++)
   for(const q of practiceRound(r,i,0,[],10,l)) if(q.hole)assert(puzzleTier(r,q)<=l&&l>=2);
 }
}
const id="0-1-1";
completeSession(data,id,0);
completeSession(data,id,1000);
completeSession(data,"1-1-1",2000);
assert.equal(playStatus(data,id,3000).left,1);
completeSession(data,id,4000);
assert.equal(playStatus(data,id,4000).seconds,900);
assert.equal(playStatus(data,id,903999).seconds,1);
assert.equal(playStatus(data,id,904000).left,3);
assert.equal(playStatus(data,"1-1-1",902000).left,3);
assert.equal(playStatus(data,"0-0-1",5000).left,3);
assert.deepEqual(decode(JSON.stringify(s)),s);
updateInterval(data,1,5,false,5000);assert(!playStatus(data,id,6000).seconds);
updateInterval(data,1,5,true,6000);assert.equal(playStatus(data,id,6000).seconds,298);
updateInterval(data,3,15,true,1000000);
completeSession(data,id,1000000,true);
assert.equal(playStatus(data,id,1900000).left,3);
completeSession(data,id,2000000);
completeSession(data,id,2001000);
completeSession(data,id,2002000,true);
assert.equal(playStatus(data,id,2002000).seconds,3600);
assert.equal(playStatus(data,id,5601999).seconds,1);
assert.equal(playStatus(data,id,5602000).left,3);
assert.deepEqual(decode(JSON.stringify(s)),s);
updateInterval(data,3,90,true,2003000);
assert.equal(playStatus(data,id,2003000).seconds,5399);
data.hints={"0-1-1":0,"2-0-1-practice":2};
assert.deepEqual(decode(JSON.stringify(s)),s);
data.hints["0-1-1"]=4;assert.throws(()=>decode(JSON.stringify(s)));
delete data.hints;
data.limit=-1;assert.throws(()=>decode(JSON.stringify(s)));
console.log("OK",n,"questions, mixing, cooldown and save");
`,
  ctx,
);
