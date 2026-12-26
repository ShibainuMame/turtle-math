const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({});
for (const file of ["voice", "catalog", "rules", "shop"])
  vm.runInContext(fs.readFileSync(file + ".js", "utf8"), context);
const clips = vm.runInContext("new Map(clips)", context);
const directory = "assets/audio/voice/";
const catalog = fs
  .readFileSync(directory + "lines.csv", "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1);
assert.equal(clips.size, catalog.length);
for (const row of catalog) {
  const [, file, text] = row.split(",");
  assert.equal(clips.get(text), file);
  assert(fs.statSync(directory + file).size > 0);
}
for (const text of vm.runInContext(
  "moves.map(m=>m[1]).concat(goods[0].flatMap(g=>[g.reaction,g.reaction+' おいしい！']))",
  context,
))
  assert(clips.has(text), text);
console.log(clips.size + " voice clips matched");
