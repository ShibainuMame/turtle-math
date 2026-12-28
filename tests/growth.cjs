const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({ assert, console });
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
])
  vm.runInContext(fs.readFileSync(src + ".js", "utf8"), context);
vm.runInContext(
  `
const countScenes=["daily","pal","snuggle","silly","clock","study","close"].map(k=>lines[k].length)
assert.deepEqual(countScenes,[30,20,15,15,15,15,30])
for(const h of [8,14,22])for(const l of [1,10,30])for(const hungry of [true,false])for(const named of [true,false]){
 const pool=availableTalk(l,h,hungry,named)
 assert(pool.every(t=>clips.has(t)))
 assert.equal(pool.filter(t=>lines.clock.includes(t)).length,5)
 assert.equal(pool.filter(t=>lines.close.includes(t)).length,l)
 assert.equal(pool.filter(t=>lines.pal.includes(t)).length,named?20:0)
 deck=[]
 for(let j=0;j<4;j++){
 const prev=lastTalk
 const draws=pool.map(()=>nextTalk(pool,lines.study))
 assert.equal(new Set(draws).size,pool.length)
 assert.notEqual(draws[0],prev)
 }
}
const pet=fresh()
const now=Date.now()
for(const action of Object.keys(activities))for(let i=0;i<100;i++)grow(pet,action,now+i)
assert.equal(points(pet),6)
assert.equal(pet.bond,2)
assert.equal(pet.feeds,0)
const reloaded=decode(JSON.stringify(pet))
grow(reloaded,"stroke",now+1000)
assert.equal(points(reloaded),6)
for(let n=1;n<=30;n++){
 const s=fresh()
 s.friendship.extra=milestones[n-1]
 grow(s,"stroke",now)
 assert.equal(s.bond,n)
 assert.equal(s.total,0)
 assert.deepEqual(s.items,["food",...n>=7?["star"]:[],...n>=10?["royal"]:[]])
 for(const k of letters)assert.equal(Object.hasOwn(s.friendship.log,"mail"+k),n>=k)
 assert.deepEqual(decode(JSON.stringify(s)),s)
}
const last=fresh()
last.name="テスト"
last.coins=last.total=500
last.blue=last.purple=last.green=500;last.total=2000
last.feeds=350;last.bond=10
last.version=6;delete last.friendship
const upgraded=decode(JSON.stringify(last))
assert.equal(upgraded.bond,10)
assert.equal(upgraded.friendship.log.met,null)
assert.equal(upgraded.friendship.log.mail10,null)
assert(purchase(upgraded,"starShell"))
assert.equal(upgraded.friendship.firstItem,"starShell")
upgraded.friendship.shell="starShell"
upgraded.items.push("ribbon")
upgraded.wear="ribbon"
upgraded.friendship.extra=milestones[19]-upgraded.feeds
grow(upgraded,"lesson",now)
assert.equal(upgraded.bond,20)
assert.deepEqual(upgraded.friendship.photos.photo,{wear:"ribbon",shell:"starShell"})
assert.deepEqual(decode(JSON.stringify(upgraded)),upgraded)
for(const patch of [{shell:"rainbowShell"},{log:{met:"yesterday"}},{extra:-2},{photos:{invalid:1}}])
 assert.throws(()=>decode(JSON.stringify({...upgraded,friendship:{...upgraded.friendship,...patch}})))
for(const shell of Object.keys(shellStyles))for(const id of ["",...ids(1)]){
 const body=turtle("happy",id,shell)
 assert(!/undefined|NaN/.test(body))
}
console.log("OK: 140 lines, 144 decks, 30 levels, cooldowns, gifts, letters, photos, shells, migration")
`,
  context,
);
