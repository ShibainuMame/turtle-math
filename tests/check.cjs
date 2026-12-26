const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const context = vm.createContext({ assert, console });
for (const file of ["math", "catalog", "rules", "shop", "save", "aquarium"])
  vm.runInContext(fs.readFileSync(file + ".js", "utf8"), context);
vm.runInContext(
  `
for(let l=1;l<=7;l++){
 for(let t=0;t<100;t++){
  const type=['','+','-'][t%3], list=round(l,type)
  assert.equal(list.length,10)
  assert.equal(new Set(list.map(key)).size,10)
  for(const q of list){
   const {a,b,op}=q
   const value=op==='+'?a+b:op==='-'?a-b:a*b
   assert.equal(answer(q),value)
   if(l===7){assert(op==='×'&&a>=1&&a<=9&&b>=1&&b<=9);continue}
   if(l<3)assert.equal(op,l===1?'+':'-')
   else if(type)assert.equal(op,type)
   assert(value>=0&&Math.max(value,a,b)<=[0,10,10,20,99,99,999][l])
   if(l>=4)assert(Math.min(a,b)>=(l===6?100:10))
   if(l===4||l===5)assert.equal(columns(q)[0].out,l-4)
   assert.equal(columns(q).reduce((v,c,i)=>v+c.d*10**i,0),value)
  }
 }
}
for(let i=1;i<=9;i++){
 const list=round(7,'',i)
 assert(list.every(q=>q.a===i))
 assert.equal(new Set(list.map(key)).size,9)
}
assert.deepEqual(columns({a:300,b:178,op:'-'}).map(c=>c.out),[1,1,0])
assert.deepEqual(columns({a:184,b:217,op:'+'}).map(c=>c.out),[1,1,0])
const pool=round(4)
assert(round(8,'',0,pool).every(q=>pool.includes(q)))
const s=fresh()
assert.deepEqual(decode(JSON.stringify(s)),s)
for(const bad of [{coins:-1},{items:['hat']},{version:9},{tank:['gold']},{stats:[]},{history:[{a:2,b:3,op:'-'}]}])assert.throws(()=>decode(JSON.stringify({...s,...bad})))
console.log('OK: 700 rounds, 9 tables, review, carry, borrow, save validation')
`,
  context,
);
vm.runInContext(
  `
const saved3=upgrade(legacy())
saved3.open=3
saved3.recent[1]=[10,7,7]
saved3.recent[3]=[9,3,8]
saved3.stats[3]={count:50,first:39}
const kept=decode(JSON.stringify(saved3))
assert.equal(kept.open,3)
assert.equal(kept.badges[1].stars,1)
assert.equal(kept.badges[3].stars,2)
assert.equal(kept.badges[3].rounds,3)
assert(kept.badges[3].incomplete)
assert.deepEqual(kept.stats,saved3.stats)
assert.deepEqual(decode(JSON.stringify(kept)),kept)
for(const value of [-1,1.5,4]){
 const corrupt=fresh()
 corrupt.badges[2]={rounds:5,stars:value,incomplete:false}
 assert.throws(()=>decode(JSON.stringify(corrupt)))
}
let streak=fresh()
for(const score of [8,0,9,7,7,6,7]){
 assert(!finishRound(streak,1,score))
 streak=decode(JSON.stringify(streak))
}
assert.equal(streak.badges[1].stars,2)
assert.equal(streak.open,1)
assert(finishRound(streak,1,8))
assert.equal(streak.open,2)
assert(!finishRound(streak,1,10))
assert.equal(streak.badges[1].stars,3)
assert.equal(streak.badges[1].rounds,9)
assert.equal(streak.badges[2].stars,0)
const trial=fresh()
assert.equal(trial.open,1)
for(const n of [7,8,8])assert(!finishRound(trial,1,n))
assert.equal(trial.open,1)
assert(finishRound(trial,1,8))
assert.equal(trial.open,2)
for(let n=0;n<3;n++)finishRound(trial,1,0)
assert.equal(trial.open,2)
for(let l=2;l<=8;l++)for(let i=0;i<3;i++)finishRound(trial,l,10)
assert.equal(trial.open,8)
const old=legacy()
Object.assign(old,{coins:130,total:180,items:['food','leaf','ribbon'],wear:'ribbon',sound:false})
old.stats[4]={count:20,first:15}
const migrated=decode(JSON.stringify(old))
for(const k of Object.keys(old))if(k!=='version')assert.deepEqual(old[k],migrated[k])
assert.equal(migrated.open,4)
assert.equal(migrated.music,false)
assert(feedPet(migrated,'leaf'))
assert.equal(migrated.stock.leaf,2)
const pet=fresh(),now=pet.updated
pet.fullness=100
assert(!feedPet(pet,'leaf',now))
assert.equal(full(pet,now+43200000),50)
assert.equal(full(pet,now+86400000),0)
assert.equal(full(pet,now-1000),100)
assert.equal(full(decode(JSON.stringify(pet)),now+21600000),75)
assert(!purchase(pet,'fruit'))
pet.coins=pet.total=132
assert(purchase(pet,'fruit'))
assert(feedPet(pet,'fruit',now+86400000))
assert.equal(pet.stock.fruit,0)
assert.equal(pet.fullness,35)
assert(!feedPet(pet,'fruit',now+86400000))
assert(purchase(pet,'ribbon'))
assert(!purchase(pet,'ribbon'))
assert.equal(pet.coins,0)
for(let i=2;i<=350;i++){
 assert(feedPet(pet,'food',now+i*86400000))
 assert.equal(pet.bond,1+[5,15,30,50,80,120,180,250,350].filter(x=>x<=i).length)
}
assert(pet.items.includes('star')&&pet.items.includes('royal'))
assert.deepEqual(decode(JSON.stringify(pet)),pet)
for(const bad of [{open:9},{bond:9},{volume:{}},{fullness:-1},{feeds:0},{stock:{}},{recent:[]}])assert.throws(()=>decode(JSON.stringify({...pet,...bad})))
console.log('OK: gates, migration, 24h decay, balance, inventory, 350 feeds, gifts')
`,
  context,
);
vm.runInContext(
  `
const oldV2={...upgrade(legacy()),version:2,coins:300,total:900,items:['food','sky','leaf','tiny','ribbon'],tank:['sky','tiny'],wear:'ribbon',stock:{leaf:3,carrot:1,fruit:0,cake:0}}
const converted=decode(JSON.stringify(oldV2))
assert.equal(converted.stock.leaf,3)
assert.equal(converted.stock.prawn,0)
assert.equal(converted.wear,'ribbon')
assert.deepEqual(converted.tank,oldV2.tank)
assert.equal(converted.coins,300)
assert.equal(goods.flat().length,catalog.size)
for(const item of catalog.values()){
 const user=fresh()
 user.coins=user.total=5000
 if(item.level>1){
  user.bond=item.level-1
  assert(!purchase(user,item.id))
  assert.equal(user.coins,5000)
 }
 user.bond=item.level
 user.feeds=milestones[user.bond-1]
 if(!item.price)continue
 assert(purchase(user,item.id))
 assert.equal(user.coins,5000-item.price)
 if(item.restore){
  const remaining=user.stock[item.id]
  assert(feedPet(user,item.id))
  assert.equal(user.stock[item.id],remaining-1)
 }else{
  assert(!purchase(user,item.id))
  if(item.cat===1)user.wear=item.id
  else user.tank.push(item.id)
 }
 assert.deepEqual(decode(JSON.stringify(user)),user)
}
console.log('OK: v2 migration, '+catalog.size+' catalog entries, gates, consumption, persistence')
`,
  context,
);

// Classic scripts share globals. A duplicate declaration can silently replace the problem generator.
const declarations = new Set();
for (const [, src] of fs.readFileSync("index.html", "utf8").matchAll(/<script src="([^"]+)"/g)) {
  for (const [, name] of fs.readFileSync(src, "utf8").matchAll(/^(?:async )?function (\w+)\(/gm)) {
    assert(!declarations.has(name), "duplicate function: " + name);
    declarations.add(name);
  }
}
