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
assert.equal(ids(2).length,41)
assert.equal(ids(3).length,35)
for(const i of catalog.values()){
 if([2,3].includes(i.cat)){
  assert.equal(i.cost,({S:1,M:2,L:4,XL:6})[i.size])
  assert(i.scale>0 && i.scale<3)
 }else assert.equal(i.cost,undefined)
}
for(let l=1;l<=30;l++){
 const s=fresh()
 s.feeds=milestones[l-1]
 initGrowth(s)
 s.coins=s.total=500
 const cap=l<5?12:l<10?14:l<15?16:l<20?18:20
 assert.equal(tankLimit(l),cap)
 assert.equal(unlockMessage(l).includes("roomUp"),[5,10,15,20].includes(l))
 assert.equal(bondMessage(l)===lines.room[0],[5,10,15,20].includes(l))
 s.items=[...new Set([...s.items,...ids(2),...ids(3),"sky","ribbon","loveShell"])]
 s.wear="ribbon"
 s.friendship.shell="loveShell"
 s.tank=["sky",...ids(2),...ids(3)]
 const old=JSON.stringify(s)
 const next=decode(old)
 assert(next.returnedItems.length>0)
 assert.equal(JSON.stringify({...next,tank:s.tank}),old)
 assert(next.tank.includes("sky"))
 for(const c of [2,3]){
  assert(tankUsed(next,c)<=cap)
  for(const id of ids(c).filter(id=>!next.tank.includes(id)))assert(!fitsTank(next,lookup(id)))
  const exact={bond:l,tank:ids(c).sort((a,b)=>lookup(b).cost-lookup(a).cost)}
  trimTank(exact)
  assert.equal(tankUsed(exact,c),cap)
  assert(!fitsTank(exact,lookup(ids(c)[0])))
 }
 const again=decode(JSON.stringify(next))
 assert.deepEqual(again,next)
 assert(!again.returnedItems)
}
const shopUser=fresh()
shopUser.items.push("legend","dolphin","jelly")
shopUser.tank=["legend","dolphin","jelly"]
shopUser.total=shopUser.coins=500
assert(!fitsTank(shopUser,lookup("gold")))
assert(purchase(shopUser,"gold"))
assert(shopUser.items.includes("gold"))
assert(fitsTank(shopUser,lookup("castle")))
shopUser.tank.pop()
assert(fitsTank(shopUser,lookup("gold")))
console.log("OK: 76 sizes, 30 levels, 4 upgrades, separate caps, purchases, over-budget migration")
`,
  context,
);
vm.runInContext(
  `
const sideTest=fresh()
const large=ids(2).filter(largeDecor)
assert.equal(large.length,28)
sideTest.items.push(...large,"temple","shell","gold")
sideTest.tank=["castle","gold","wreck","tree","temple","shell"]
const migrated=decode(JSON.stringify(sideTest))
assert.deepEqual(migrated.returnedItems,["tree"])
assert.deepEqual(migrated.items,sideTest.items)
assert.deepEqual(tankSides(migrated),["castle","wreck"])
assert.equal(tankUsed(migrated,2),9)
assert(placeSide(migrated,1,"castle"))
assert.deepEqual(tankSides(migrated),["wreck","castle"])
assert.equal(tankUsed(migrated,2),9)
assert(placeSide(migrated,0,"prism"))
assert.equal(tankUsed(migrated,2),11)
const snapshot=JSON.stringify(migrated)
assert(!placeSide(migrated,1,"temple"))
assert.equal(JSON.stringify(migrated),snapshot)
assert(placeSide(migrated,0,""))
assert(placeSide(migrated,1,"temple"))
assert.equal(tankUsed(migrated,2),7)
assert(migrated.tank.includes("temple"))
assert.deepEqual(decode(JSON.stringify(migrated)),migrated)
assert(placeSide(migrated,1,"reef"))
assert.equal(tankUsed(migrated,2),1)
assert(!placeSide(fresh(),1,"castle"))
assert(!placeSide(migrated,0,"shell"))
for(const id of [...large,"temple"]){
 assert(placeSide(migrated,0,id))
 assert(placeSide(migrated,1,id))
 assert.equal(tankSides(migrated).filter(k=>k===id).length,1)
 assert(placeSide(migrated,1,""))
}
migrated.friendship.sides=["temple","temple"]
assert.throws(()=>decode(JSON.stringify(migrated)))
console.log("OK: side swaps, move, restore, background, limits, older saves")
`,
  context,
);

// Each copy of an item can appear several times in one document.
vm.runInContext(`
{
 const used=new Set();
 for(const id of [...catalog.keys(), ...catalog.keys()]){
   const drawing=itemArt(id);
   assert(drawing && !/undefined|NaN/.test(drawing),id);
   for(const [,name] of drawing.matchAll(/id="(wash[0-9]+)"/g)){
     assert(!used.has(name),id);
     used.add(name);
     assert(drawing.includes("url(#"+name+")"));
   }
 }
 for(const id of [...dresses,"wizard","suit"]){
   for(const shell of Object.keys(shellStyles)){
     const drawing=turtle("",id,shell);
     const cloth=drawing.indexOf('<g class="outfit">');
     assert(cloth>drawing.indexOf('<g class="carapace '));
     assert(cloth<drawing.indexOf('<g class="fin">'));
     assert(!drawing.includes('<g class="outfit"></g>'));
   }
 }
}
`,context);

vm.runInContext(`
assert.equal(new Set([...newFriends,...newScenery].map(row=>row[0])).size,32);
assert.deepEqual(Object.keys(friendVoices).sort(),ids(3).sort());
for(const [a,b] of Object.values(friendVoices))assert.notEqual(a,b);
for(const [id,name,r,price,level,size] of [...newFriends,...newScenery]){
 const s=fresh(),item=lookup(id);
 assert.equal(item.name,name);
 assert.equal(item.size,size);
 assert.equal(shelf(id),r+1);
 s.bond=level;
 const wallet=routes[r].wallet;
 s[wallet]=price-1;
 assert(!purchase(s,id));
 s[wallet]++;
 if(level>1){s.bond--;assert(!purchase(s,id));s.bond++}
 assert(purchase(s,id));
 assert.equal(s[wallet],0);
 if(item.cat===2){
   assert(placeSide(s,0,id));
   assert(placeSide(s,1,id));
   assert.equal(tankUsed(s,2),item.cost);
   assert.equal(tankSides(s)[1],id);
 }
}
console.log("OK: new stock, prices, level locks, slots, 35 greeting profiles");
`,context);
