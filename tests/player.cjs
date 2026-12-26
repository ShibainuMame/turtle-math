const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const local = new Map();
const context = vm.createContext({
  assert,
  localStorage: {
    getItem: (k) => local.get(k),
    setItem: (k, v) => local.set(k, String(v)),
    removeItem: (k) => local.delete(k),
  },
  warning: () => {},
  pick: (items) => items[0],
  hungryNow: () => false,
});
for (const file of ["assets/audio/voice/calls", "player", "voice"])
  vm.runInContext(fs.readFileSync(file + ".js", "utf8"), context);
vm.runInContext(
  `
assert.equal(player,"")
assert.equal(new Set(presets).size,30)
assert.equal(welcomes.length,2)
for(const n of presets){
 setPlayer(n)
 for(const scene of namedScenes){
 const line=address(scene,"テスト",true)
 assert(line.startsWith(n))
 assert(callBank[line.split(" ")[0]].length>1000)
 assert.equal(address(scene,"テスト"),"テスト")
 }
}
setPlayer("<bad>")
assert.notEqual(player,"<bad>")
setPlayer("")
assert.equal(address("pet","こんにちは",true),"こんにちは")
assert(!localStorage.getItem(playerKey))
assert(!visit(1000))
assert(!visit(1000+2*86400000))
assert(visit(1000+5*86400000))
`,
  context,
);
console.log("OK: presets, calls, silent preference, return threshold");
