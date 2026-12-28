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
const epoch=new Date(2026,0,1,12).getTime();
let maxError=0;
for(let i=0;i<=1150;i++){
 const s=fresh();
 s.version=7;
 delete s.friendship.pace;
 s.feeds=Math.floor(i/2);
 s.friendship.extra=i-s.feeds;
 s.bond=oldBond(i);
 for(let l=2;l<=s.bond;l++)achieve(s,l,epoch);
 const next=decode(JSON.stringify(s));
 assert.equal(next.bond,s.bond);
 assert.equal(next.feeds,s.feeds);
 assert.deepEqual(next.items,s.items);
 assert.deepEqual(next.friendship.log,s.friendship.log);
 assert.deepEqual(next.stock,s.stock);
 assert.deepEqual(decode(JSON.stringify(next)),next);
 if(s.bond===30)continue;
 const a=s.bond-1;
 const old=(i-oldMilestones[a])/(oldMilestones[a+1]-oldMilestones[a]);
 const now=(points(next)-milestones[a])/(milestones[a+1]-milestones[a]);
 maxError=Math.max(maxError,Math.abs(old-now));
 assert(Math.abs(old-now)<=.017);
}
console.log("1151 old balances OK, max change in percentage points",100*maxError)
for(let l=10;l<30;l++)for(let stage=1;stage<=3;stage++){
 const s=fresh();
 const at=milestones[l-1]+Math.ceil((milestones[l]-milestones[l-1])*stage/4);
 s.feeds=at-1;initGrowth(s);
 const oldStock={...s.stock};
 grow(s,'stroke',epoch);
 const e=recentStep.get(s);
 assert.equal(e.stage,stage);
 assert.equal(s.friendship.log[e.key],epoch);
 assert(clips.has(lines.step[e.line]));
 if(e.gift)oldStock[e.gift]++;
 const next=decode(JSON.stringify(s));
 for(let i=0;i<100;i++)grow(next,"stroke",epoch+i)
 assert.equal(points(next),at+6)
 grow(next,'stroke',epoch+60000)
 assert(!recentStep.has(next))
 assert.deepEqual(next.stock,oldStock);
 assert.equal(next.total,0)
}
const fast=fresh();
fast.feeds=360;initGrowth(fast);
for(const a of ["ball","stroke","lesson"])for(let i=0;i<100;i++)grow(fast,a,epoch+i)
assert.equal(points(fast),387)
for(let i=1;i<=6;i++)grow(fast,"lesson",epoch+i*60000)
assert.equal(points(fast),400)
const resumed=decode(JSON.stringify(fast));
grow(resumed,"lesson",epoch+7*60000)
assert.equal(points(resumed),401)
grow(resumed,"lesson",epoch+playWindow)
assert.equal(points(resumed),412)
console.log("60 checkpoints, gifts, cooldowns and 6h reset OK")

// One representative session per play day. Times are seconds from the start.
const cases=[
 [5,[0,5],[10,260],[30],[240]],
 [15,[0,4,8,12],[20,270,550,820],[30,285,565,840],[250,530,800]],
 [30,[0,4,8,12,16,20],[30,260,510,750,970,1180,1410,1760],[40,270,520,760,980,1190,1420,1770],[240,490,730,955,1390,1740]]
];
for(const [minutes,feed,stroke,ball,lesson] of cases){
 const timeline=Object.entries({feed,stroke,ball,lesson}).flatMap(([a,t])=>t.map(n=>[n,a])).sort((a,b)=>a[0]-b[0]);
 const s=fresh();s.fullness=0;
 const days={};
 for(let d=1;d<=1000&&s.bond<30;d++){
  const before=points(s);
  for(const [n,a] of timeline){
   if(a==="ball"&&s.bond<5)continue;
   const t=epoch+d*86400000+n*1000;
   if(a==="feed")assert(feedPet(s,"food",t));else grow(s,a,t);
   for(const l of [10,20,30])if(s.bond>=l&&!days[l])days[l]=d;
  }
  if(d===1||d===20||d===50) console.log(minutes,d,points(s)-before)
 }
 assert.deepEqual(Object.values(days),({5:[33,78,179],15:[12,45,119],30:[9,34,91]})[minutes]);console.log(minutes,days)
}
`,
  context,
);
