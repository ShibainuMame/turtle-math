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
context.pick = (list) => list[Math.floor(Math.random() * list.length)];
for (const scene of "begin yes combo retry half three two one last finish perfect starwin unlock best".split(
  " ",
)) {
  context.scene = scene;
  const size = vm.runInContext("lines[scene].length", context);
  assert(size >= 3 && size <= 5);
  let previous;
  for (let i = 0; i < 50; i++) {
    const text = vm.runInContext("studyLine(scene)", context);
    assert(clips.has(text));
    assert.notEqual(text, previous);
    previous = text;
  }
}
