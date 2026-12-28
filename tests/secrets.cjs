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
  "visitors",
  "collection",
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
 const user=fresh();
 assert.equal(new Set(secrets.map(s=>s.id)).size,20);
 for(const s of secrets){
   const layout=secretLayout(s);
   user.items=[...new Set([...user.items,...layout.tank])];
   assert(!secretMatch(s,user));
   assert(secretMatch(s,layout));
   for(const id of layout.tank){
     if(lookup(id).cat===4&&!s.bg){assert(secretMatch(s,{...layout,tank:layout.tank.filter(k=>k!==id)}));continue}
     const rest={...layout,tank:layout.tank.filter(k=>k!==id)};
     if(id==="lagoon")rest.tank.push("space");
     assert(!secretMatch(s,rest));
   }
   logSecret(user,s.id,100);
   logSecret(user,s.id,900);
   assert.deepEqual(user.friendship.secrets[s.id],{first:100,count:2,last:900});
 }
 assert.deepEqual(decode(JSON.stringify(user)),user);
 user.friendship.secrets.peek.count=-1;
 assert.throws(()=>decode(JSON.stringify(user)));
 console.log("20 placement checks, discovery persistence and validation OK")
`,
  context,
);
vm.runInContext(
  `
const springHome = fresh();
const spring = secrets.find(e=>e.id==="spring");
Object.assign(springHome,secretLayout(spring));
springHome.friendship.secrets={};
assert.equal(chooseSecret(springHome,500000,()=>.14).id,"spring");
assert.equal(chooseSecret(springHome,500000,()=>.15).id,"perch");
logSecret(springHome,"spring",500000);
logSecret(springHome,"perch",500000);
assert.equal(chooseSecret(springHome,619999,()=>0),undefined);
assert.equal(chooseSecret(springHome,620000,()=>0).id,"perch");
assert.equal(chooseSecret(springHome,800000,()=>0).id,"spring");
for(const s of secrets.filter(e=>e.x)){
 const model=secretLayout(s);
 model.friendship.sides.reverse();
 assert(secretMatch(s,model));
 model.friendship.sides=["",""];
 assert(!secretMatch(s,model));
}
const basic = secretLayout(secrets[17]);
basic.tank=basic.tank.filter(id=>id!=="lagoon");
assert(secretMatch(secrets[17],basic));
assert(!secretMatch(secrets[17],{...basic,tank:[...basic.tank,"stars"]}));
console.log("OK: both sides, initial sea, background exclusion, cooldowns and rare selection");
`,
  context,
);
vm.runInContext(fs.readFileSync("life.js","utf8"),context);
vm.runInContext(`
const original=fresh();
logSecret(original,"peek",50);
assert.deepEqual(decode(JSON.stringify(original)),original);
assert.equal(new Set(secrets.map(e=>e.id)).size,48);
for(const event of lifeEvents){
 const layout={...secretLayout(event),bond:event.level||1};
 assert(secretMatch(event,layout),event.id);
 if(layout.bond>1)assert(!secretMatch(event,{...layout,bond:layout.bond-1}));
 assert(!secretMatch(event,{...layout,tank:[]}));
 if(event.min)assert(!secretMatch(event,{...layout,tank:layout.tank.slice(0,event.min-1)}));
 logSecret(original,event.id,100);
 logSecret(original,event.id,200);
 assert.equal(original.friendship.secrets[event.id].first,100);
}
assert.deepEqual(decode(JSON.stringify(original)),original);
for(const [g,expected] of [[{},"finish"],[{first:10},"perfect"],[{won:true},"star"],[{unlocked:true},"level"],[{bondUp:true},"bond"]])assert.equal(lessonCheer(g),expected+"Cheer");
console.log("28 life events, level checks, 5 triggers and save round-trip OK");
`,context);
