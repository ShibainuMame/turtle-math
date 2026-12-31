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
    volume: { ambient: 85, music: 30, sound: 55, voice: 75 },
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
  return initGrowth(addRoutes(addBadges(upgrade(legacy()))), true);
}
const natural = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e10;
function decode(raw) {
  return trimTank(readGame(raw));
}
function readGame(raw) {
  const data = JSON.parse(raw);

  if (![1, 2, 3, 4, 5, 6, 7, 8].includes(data?.version)) throw Error();
  const model =
    data.version === 1
      ? legacy()
      : data.version >= 5
        ? fresh()
        : data.version === 4
          ? addBadges(upgrade(legacy()))
          : upgrade(legacy());
  if (data.version < 7) delete model.friendship;
  if (data.version === 5) {
    delete model.green;
    delete model.blankRate;
  }
  if (data.version === 8 && Object.hasOwn(data, "lessons")) {
    validateLessons(data.lessons);
    model.lessons = data.lessons;
  }
  const s = { ...model, ...data };
  if (s.volume && typeof s.volume === "object" && !Object.hasOwn(s.volume, "ambient")) s.volume.ambient = 85;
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
        (["+", "-", "×"].includes(q.op) ||
          (s.version >= 6 &&
            q.op === "÷" &&
            q.b >= 1 &&
            q.b <= 9 &&
            q.a >= q.b &&
            q.a <= 99 &&
            (q.a % q.b === 0 || answer(q) <= 9))) &&
        answer(q) >= 0 &&
        answer(q) <= 999 &&
        (q.op !== "×" || (q.a * q.b > 0 && Math.max(q.a, q.b) <= 9)),
    )
  )
    throw Error();
  if (s.version === 1) return initGrowth(addRoutes(addBadges(upgrade(s))));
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
    !validMap(s.volume, ["ambient", "music", "sound", "voice"], 100) ||
    typeof s.music !== "boolean" ||
    typeof s.voice !== "boolean" ||
    !Number.isFinite(s.fullness) ||
    s.fullness < 0 ||
    s.fullness > 100 ||
    !Number.isSafeInteger(s.updated) ||
    s.updated < 0 ||
    !natural(s.feeds) ||
    (s.version < 7 && s.bond !== Math.min(10, oldBond(s.feeds)))
  )
    throw Error();
  if (s.version === 3) return initGrowth(addRoutes(addBadges(s)));
  if (
    !Array.isArray(s.badges) ||
    s.badges.length !== levels.length ||
    !s.badges.every(
      (b) =>
        natural(b?.rounds) &&
        (b.best === undefined || (natural(b.best) && b.best <= 10)) &&
        natural(b.stars) &&
        b.stars <= Math.min(b.rounds, gate.stars) &&
        typeof b.incomplete === "boolean",
    )
  )
    throw Error();
  if (s.version === 5) {
    if (!Array.isArray(s.routes) || s.routes.length !== 3) throw Error();
    s.version = 6;
    s.green = 0;
    s.blankRate = -1;
    s.routes.push(model.routes[3]);
  }
  if (s.version === 4) return initGrowth(addRoutes(s));
  validateRoutes(s);
  if (s.version === 7) return validateGrowth(migrateHearts(s));
  return s.version === 8 ? validateGrowth(s) : initGrowth(s);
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
    return true;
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
  level = 0;
  training = mixed = false;
  table = 0;
  locked = false;
  save();
  home();
}

// Keep aggregate legacy records intact. Only transfer access and earned stars.
function addRoutes(s) {
  s.version = 6;
  s.green = 0;
  s.blankRate = -1;
  s.blue = s.purple = 0;
  s.routes = routes.map(({ stages }, r) => {
    let open = 1;
    const badges = stages.map((stage, i) => {
      const old = stage?.[3];
      if (i && ((old && old <= s.open) || (r === 2 && s.open >= 7 && i <= 4))) open = i;
      return { stars: old ? s.badges[old].stars : 0, rounds: 0, incomplete: false };
    });
    while (open < stages.length - 1 && badges[open].stars === gate.stars) open++;
    return {
      open,
      badges,
      stats: stages.map(() => ({ count: 0, first: 0 })),
      recent: stages.map(() => []),
    };
  });
  return s;
}
function validateRoutes(s) {
  if (
    !natural(s.blue) ||
    !natural(s.purple) ||
    !natural(s.green) ||
    ![-1, 0, 2, 4, 5, 10].includes(s.blankRate) ||
    s.coins + s.blue + s.purple + s.green > s.total ||
    !Array.isArray(s.routes) ||
    s.routes.length !== routes.length
  )
    throw Error();
  s.routes.forEach((p, r) => {
    const size = routes[r].stages.length;
    validateTrack(p, size);
  });
  return s;
}
function validateTrack(p, size) {
  if (
    !natural(p.open) ||
    p.open < 1 ||
    p.open >= size ||
    ![p.badges, p.stats, p.recent].every((a) => Array.isArray(a) && a.length === size)
  )
    throw Error();
  p.badges.forEach((b, i) => {
    const t = p.stats[i],
      a = p.recent[i];
    if (
      !natural(b.stars) ||
      b.stars > 3 ||
      !natural(b.rounds) ||
      !natural(b.best ?? 0) ||
      (b.best ?? 0) > 10 ||
      !natural(t.count) ||
      !natural(t.first) ||
      !natural(t.passes ?? 0) ||
      (t.passes ?? 0) > t.count - t.first ||
      t.first > t.count ||
      b.rounds * 10 > t.count ||
      !Array.isArray(a) ||
      a.length > 3 ||
      !a.every((n) => natural(n) && n <= 10)
    )
      throw Error();
  });
}
function lessonData(s) {
  return (s.lessons ??= {
    puzzles: puzzleStages.map((stages) => ({
      open: 1,
      stats: stages.map(() => ({ count: 0, first: 0 })),
      badges: stages.map(() => ({ stars: 0, rounds: 0, best: 0, incomplete: false })),
      recent: stages.map(() => []),
    })),
    limit: 3,
    minutes: 15,
    enabled: true,
    plays: {},
  });
}
function validateLessons(data) {
  if (
    typeof data.enabled !== "boolean" ||
    !natural(data.limit) ||
    data.limit < 1 ||
    data.limit > 99 ||
    !natural(data.minutes) ||
    data.minutes < 1 ||
    data.minutes > 1440 ||
    !Array.isArray(data.puzzles) ||
    data.puzzles.length !== 4 ||
    !data.plays ||
    typeof data.plays !== "object" ||
    Array.isArray(data.plays)
  )
    throw Error("lessons");
  if (data.journey !== undefined) {
    const j=data.journey, validTime=t=>Number.isSafeInteger(t) && t>=0 && t<=8640000000000000;
    if (!j || !Array.isArray(j.starts) || j.starts.length>voyages.length ||
        !j.starts.every(validTime) || !Array.isArray(j.visits) || j.visits.length>itinerary.length ||
        !j.visits.every((v,i)=>v && validTime(v.at) && natural(v.r) && v.r<4 &&
          typeof v.bonus==="boolean" && worldAt(i)<j.starts.length)) throw Error("journey");
  }
  if (data.treasure !== undefined) {
    const t = data.treasure;
    if (!t || !natural(t.stamps) || !natural(t.mini) || t.mini>2 ||
        !natural(t.opened) || t.opened*3>t.stamps || !Array.isArray(t.dates) ||
        t.dates.length!==Math.min(chestPrizes.length,t.opened) ||
        !t.dates.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000) ||
        !t.stats || typeof t.stats!=="object" || Array.isArray(t.stats)) throw Error("treasure");
    for (const [k,v] of Object.entries(t.stats)) {
      if (!/^[0-3]-[01]-[1-8]$/.test(k) || !v ||
          ![v.count,v.first,v.rounds,v.passes].every(natural) ||
          v.first+v.passes>v.count || v.rounds*3>v.count) throw Error("mini");
    }
  }
  const { wishes, invitePace, lastPlayed } = data;
  if (wishes !== undefined && (!Array.isArray(wishes) || wishes.length > 3 ||
      new Set(wishes).size !== wishes.length || !wishes.every(id => lookup(id)?.price))) throw Error("wishes");
  if (invitePace !== undefined && ![0,1,2].includes(invitePace)) throw Error("invitePace");
  if (lastPlayed !== undefined && (!Array.isArray(lastPlayed) || lastPlayed.length !== 4 ||
      !lastPlayed.every(n => Number.isSafeInteger(n) && n >= 0))) throw Error("lastPlayed");
  if (data.hints !== undefined) {
    if (!data.hints || typeof data.hints !== "object" || Array.isArray(data.hints)) throw Error("hints");
    for (const [key, left] of Object.entries(data.hints)) {
      if (!/^[0-3]-[01]-[1-8](-mini)?(-practice)?$/.test(key) || !natural(left) || left > (key.includes("-mini") ? 1 : 3)) throw Error("hints");
    }
  }
  data.puzzles.forEach((p, r) => validateTrack(p, puzzleStages[r].length));
  for (const [key, v] of Object.entries(data.plays)) {
    if (
      !/^[0-3]-[01]-[1-8]$/.test(key) ||
      !natural(v.count) ||
      v.count > 99 ||
      ![v.last, v.until].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000) ||
      (v.mastered !== undefined && typeof v.mastered !== "boolean") ||
      v.until !== intervalEnd(data, v)
    )
      throw Error("interval");
  }
}
