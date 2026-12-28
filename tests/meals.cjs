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
const date=new Date(2026,1,10,12).getTime();
const day=localDay(date);
const clock=86400000;
const fed=(id,n=0,want=false)=>{
 const s=fresh();
 s.feeds=360;initGrowth(s);s.fullness=n;s.updated=date;
 s.friendship.menu={day,id:want?id:id==='food'?'leaf':'food',used:false};
 if(id!=="food")s.stock[id]=3;
 return s;
};
const expected={food:[0,10,1],leaf:[5,18,2],carrot:[8,25,3],prawn:[9,27,4],fruit:[12,35,5],salad:[14,40,6],cake:[20,50,9],feast:[25,65,12],birthday:[36,95,20]};
for(const id of ids(0)){
 const {price,restore,hearts}=lookup(id);
 assert.deepEqual([price,restore,hearts],expected[id]);
 for(let n=0;n<=100;n++)for(const want of [true,false]){
   const s=fed(id,n,want);
   const plan=mealPlan(s,id,date);
   assert.equal(plan.recover,Math.min(100-n,restore));
   const base=Math.floor(hearts*plan.recover/restore);
   assert.equal(plan.gain,want?Math.round(1.5*base):base);
   const before=JSON.stringify(s);
   assert.equal(feedPet(s,id,date),n<100);
   if(n===100){assert.equal(JSON.stringify(s),before);continue}
   assert.equal(points(s),360+plan.gain);
   assert.equal(s.fullness,n+plan.recover);
   assert.equal(s.feeds,361);
   if(id!=="food")assert.equal(s.stock[id],2);
   assert.equal(s.friendship.menu.used,want&&base>0);
   assert(triedMeal(s,id));
   assert.deepEqual(decode(JSON.stringify(s)),s)
 }
}
const s=fed("leaf",0,true)
assert(feedPet(s,"leaf",date))
assert.equal(points(s),363)
const saved=decode(JSON.stringify(s))
assert(feedPet(saved,"leaf",date+100))
assert.equal(points(saved),365)
assert.equal(saved.friendship.log.taste_leaf,date)
assert(!menuToday(saved,date+clock).used)
assert.notEqual(menuToday(saved,date+clock).id,"leaf")
const empty=fresh()
assert(!ids(0).some(k=>triedMeal(empty,k)))
for(let level=1;level<=30;level++){
 const user=fresh();user.bond=level;
 let last;const seen=new Set();
 for(let i=0;i<40;i++){
  const now=date+i*clock;
  const {id}=menuToday(user,now);
  assert(lookup(id).level<=level)
  assert.notEqual(id,last)
  seen.add(id);last=id;
  user.bond=30;assert.equal(menuToday(user,now).id,id);user.bond=level
 }
 assert(seen.has("food"))
}
const all=fed("food")
for(const [i,id] of ids(0).entries()){
 if(id!=="food")all.stock[id]=2;
 assert(feedPet(all,id,date+clock*i))
 assert.equal(!!all.friendship.log.gourmet,i===8);
}
const gourmetStamp=all.friendship.log.gourmet;
assert(feedPet(all,"food",date+clock*10))
assert.equal(all.friendship.log.gourmet,gourmetStamp)
assert(!eaten.get(all).complete)
assert.deepEqual(decode(JSON.stringify(all)),all)
for(let band=0;band<5;band++){
 const group=lines[bellyModes[band]];
 assert.equal(group.length,10);
 const x=fed('food',[0,10,30,50,80][band])
 assert.equal(belly(x,date),band)
 x.fullness=[9,29,49,79,100][band]
 assert.equal(belly(x,date),band)
 const cycle=Array.from({length:10},()=>appetiteLine(band));
 assert.equal(new Set(cycle).size,10)
 assert.notEqual(appetiteLine(band),cycle[9]);
 assert(!appetiteDue(band))
}
assert.equal(full(fed('food',100),date+clock),0)
const multi=fed('birthday',0,true)
multi.friendship.extra=20
feedPet(multi,'birthday',date)
assert(multi.friendship.log.step10_1&&multi.friendship.log.step10_2)
assert.equal(multi.stock.leaf,3)
console.log("OK 1818 meal previews, rewards, stock, 30 levels, date change, album, 5 voice bags, milestones")
`,
  context,
);
