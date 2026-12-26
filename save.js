const storageKey = "turtleMath";
function legacy() {
  return {
    version: 1,
    name: "みんと",
    coins: 0,
    total: 0,
    love: 0,
    items: ["food"],
    wear: "",
    tank: [],
    history: [],
    stats: levels.map(() => ({ count: 0, first: 0 })),
    sound: true,
    motion: true,
  };
}
function upgrade(old) {
  return {
    ...old,
    version: 3,
    open: Math.max(1, ...old.stats.map((r, i) => (r.count ? i : 0))),
    recent: levels.map(() => []),
    stock: { ...emptyStock(), leaf: 2 },
    fullness: 70,
    updated: Date.now(),
    feeds: 0,
    bond: 1,
    music: old.sound,
    voice: old.sound,
    volume: { music: 30, sound: 55, voice: 75 },
  };
}
// Older saves have per-round results only for the three most recent sessions.
function addBadges(s) {
  s.badges = s.recent.map((scores, i) => ({
    stars: scores.filter((n) => n >= gate.first).length,
    rounds: scores.length,
    incomplete: s.stats[i].count > scores.length * 10,
  }));
  s.version = 4;
  return s;
}
function fresh() {
  return addBadges(upgrade(legacy()));
}
const natural = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e10;
function decode(raw) {
  const data = JSON.parse(raw);

  if (![1, 2, 3, 4].includes(data?.version)) throw Error();
  const model = data.version === 1 ? legacy() : data.version === 4 ? fresh() : upgrade(legacy());
  const s = { ...model, ...data };
  const all = [...catalog.keys()];
  const validList = (a, values) =>
    Array.isArray(a) && new Set(a).size === a.length && a.every((id) => values.includes(id));
  if (
    Object.keys(s).length !== Object.keys(model).length ||
    !Object.keys(model).every((k) => Object.hasOwn(data, k)) ||
    typeof s.name !== "string" ||
    !s.name.trim() ||
    s.name.length > 12 ||
    ![s.coins, s.total, s.love].every(natural) ||
    s.total < s.coins ||
    !validList(s.items, all) ||
    !s.items.includes("food") ||
    !validList(s.tank, ids(2).concat(ids(3), ids(4))) ||
    s.tank.filter((id) => ids(4).includes(id)).length > 1 ||
    !s.tank.every((id) => s.items.includes(id)) ||
    !(s.wear === "" || (ids(1).includes(s.wear) && s.items.includes(s.wear))) ||
    !Array.isArray(s.stats) ||
    s.stats.length !== 9 ||
    !s.stats.every((r) => natural(r.count) && natural(r.first) && r.first <= r.count) ||
    typeof s.sound !== "boolean" ||
    typeof s.motion !== "boolean" ||
    !Array.isArray(s.history) ||
    s.history.length > 2000 ||
    !s.history.every(
      (q) =>
        natural(q.a) &&
        natural(q.b) &&
        q.a <= 999 &&
        q.b <= 999 &&
        ["+", "-", "×"].includes(q.op) &&
        answer(q) >= 0 &&
        answer(q) <= 999 &&
        (q.op !== "×" || (q.a * q.b > 0 && Math.max(q.a, q.b) <= 9)),
    )
  )
    throw Error();
  if (s.version === 1) return addBadges(upgrade(s));
  const validMap = (obj, keys, max) =>
    obj &&
    Object.keys(obj).length === keys.length &&
    keys.every((k) => natural(obj[k]) && obj[k] <= max);
  if (s.version === 2) {
    if (!validMap(s.stock, ["leaf", "carrot", "fruit", "cake"], 1e10)) throw Error();
    s.stock = { ...emptyStock(), ...s.stock };
    s.version = 3;
  }
  if (
    !natural(s.open) ||
    s.open < 1 ||
    s.open > 8 ||
    !Array.isArray(s.recent) ||
    s.recent.length !== 9 ||
    !s.recent.every((a) => Array.isArray(a) && a.length <= 3 && a.every((n) => natural(n) && n <= 10)) ||
    !validMap(s.stock, ids(0).slice(1), 1e10) ||
    !validMap(s.volume, ["music", "sound", "voice"], 100) ||
    typeof s.music !== "boolean" ||
    typeof s.voice !== "boolean" ||
    !Number.isFinite(s.fullness) ||
    s.fullness < 0 ||
    s.fullness > 100 ||
    !Number.isSafeInteger(s.updated) ||
    s.updated < 0 ||
    !natural(s.feeds) ||
    s.bond !== bond(s.feeds)
  )
    throw Error();
  if (s.version === 3) return addBadges(s);
  if (
    !Array.isArray(s.badges) ||
    s.badges.length !== levels.length ||
    !s.badges.every(
      (b) =>
        natural(b?.rounds) &&
        natural(b.stars) &&
        b.stars <= Math.min(b.rounds, gate.stars) &&
        typeof b.incomplete === "boolean",
    )
  )
    throw Error();
  return s;
}
let locked = false;
function warning(msg) {
  $("#notice").textContent = msg;
}
function load() {
  try {
    const data = localStorage.getItem(storageKey);
    return data === null ? fresh() : decode(data);
  } catch {
    locked = true;
    warning("データを よめません。ほぞんを とめています。せっていで ふくげん できます。");
    return fresh();
  }
}
function save() {
  if (locked) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    warning("");
  } catch {
    warning("ほぞん できません。せっていで バックアップしてね。");
  }
}
function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: "application/json" }));
  a.download = "turtle-math.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function restore(file) {
  if (!file) return;
  try {
    if (file.size > 500000) throw Error();
    const next = decode(await file.text());
    if (confirm("いまの データを おきかえますか？")) replaceData(next);
  } catch {
    alert("この ファイルは よみこめません。バックアップを えらんでね。");
  }
}
function replaceData(next) {
  state = next;
  level = 1;
  locked = false;
  save();
  home();
}
