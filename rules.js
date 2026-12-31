// Ordinary rewards for ten distinct questions. Pay only whole coins.
const roundRates = [0, 20, 25, 30, 35, 40, 45, 50, 55];
const comboRates = { 3: 1, 5: 2, 8: 3 };

function newScore() {
  return {
    first: 0,
    streak: 0,
    base: 0,
    combo: 0,
    perfect: 0,
    paid: new Set(),
    milestones: new Set(),
    answers: 0,
  };
}
function scoreAnswer(g, l, passed = false) {
  // Only settle the next unanswered position, never on rendering or navigation.
  if (g.done || g.index !== g.answers || g.index >= (g.mini ? 3 : 10)) return null;
  g.done = true;
  g.answers++;
  if (passed) {
    g.passed = g.miss = true;
    g.streak = 0;
    return { base: 0, bonus: 0, amount: 0 };
  }
  if (g.rehearsal) {
    if (!g.miss) g.first++;
    return { base: 0, bonus: 0, amount: 0 };
  }
  const id = key(g.q);
  let base = 0;
  if (!g.paid.has(id)) {
    const n = g.paid.size;
    base = Math.floor(((n + 1) * roundRates[l]) / 10) - Math.floor((n * roundRates[l]) / 10);
    g.paid.add(id);
  }
  g.base += base;
  if (!g.miss) g.first++;
  g.streak = g.miss ? 0 : g.streak + 1;
  let bonus = 0;
  if (!g.mini && comboRates[g.streak] && !g.milestones.has(g.streak)) {
    bonus = comboRates[g.streak];
    g.milestones.add(g.streak);
    g.combo += bonus;
  }
  if (!g.mini && g.first === 10) g.perfect = Math.round(g.base / 2);
  return { base, bonus, amount: base + bonus + g.perfect };
}
function personalBest(s, l) {
  return Math.max(s.badges[l].best ?? 0, ...s.recent[l]);
}
const hoursToEmpty = 24;
const gate = { first: 8, stars: 3 };
function finishRound(s, l, first) {
  s.badges[l].best = Math.max(personalBest(s, l), first);
  const recent = s.recent[l];
  recent.push(first);
  if (recent.length > 3) recent.shift();
  const record = s.badges[l];
  record.rounds++;
  if (first < gate.first || record.stars >= gate.stars) return false;
  record.stars++;
  if (record.stars === gate.stars && l === s.open && l < (s.stats?.length ?? levels.length) - 1) {
    s.open++;
    return true;
  }
  return false;
}
const oldMilestones = [
  0,
  5,
  15,
  30,
  50,
  80,
  120,
  180,
  250,
  350,
  ...Array.from({ length: 20 }, (_, i) => 390 + i * 40),
];
const milestones = [
  0, 5, 15, 30, 60, 100, 150, 210, 280, 360, 450, 550, 660, 780, 910, 1050, 1200, 1360, 1530, 1710, 1910,
  2130, 2370, 2630, 2910, 3210, 3540, 3900, 4300, 4750,
];
const oldBond = (n) => oldMilestones.filter((x) => x <= n).length;
const moves = [
  ["happy", "だいすき！"],
  ["sleep", "すやすや…"],
  ["play", "くるりん！"],
  ["wink", "ウインク！"],
  ["bounce", "ぴょん ぴょん！"],
  ["sway", "ゆらゆら〜"],
  ["dance", "おどろうよ！"],
  ["wave", "やっほー！"],
  ["twirl", "きらきら ターン！"],
  ["floaty", "おそらを すいすい！"],
  ["skip", "いっしょに ステップ！"],
  ["party", "ずっと なかよし！"],
];

const bond = (n) => milestones.filter((x) => x <= n).length;
function full(s, now = Date.now()) {
  return Math.max(0, s.fullness - (Math.max(0, now - s.updated) * 100) / (hoursToEmpty * 3600000));
}

const bellyModes = ["emptybelly", "rumble", "peckish", "lively", "contented"];
function belly(s, now = Date.now()) {
  const n = Math.ceil(full(s, now));
  return [10, 30, 50, 80].filter((limit) => n >= limit).length;
}
function localDay(now) {
  const d = new Date(now);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
// Pin the first eligible menu of a local day, even if a level opens later.
function menuToday(s, now = Date.now()) {
  const day = localDay(now),
    prev = s.friendship.menu;
  if (prev && day <= prev.day) return prev;
  const list = goods[0].filter((i) => i.level <= s.bond);
  let index = day % list.length;
  if (prev?.id === list[index].id) index = (index + 1) % list.length;
  return (s.friendship.menu = { day, id: list[index].id, used: false });
}
const triedMeal = (s, id) => Object.hasOwn(s.friendship.log, "taste_" + id);
function mealPlan(s, id, now = Date.now()) {
  const item = lookup(id),
    menu = menuToday(s, now);
  const recover = Math.min(item.restore, 100 - Math.ceil(full(s, now)));
  const base = Math.floor((item.hearts * recover) / item.restore);
  const special = base > 0 && menu.id === id && !menu.used && menu.day === localDay(now);
  return { recover, special, gain: special ? Math.round(base * 1.5) : base, band: belly(s, now) };
}
const eaten = new WeakMap();
function feedPet(s, id, now = Date.now()) {
  const item = lookup(id),
    unlimited = s.items.includes(id);
  if (!item?.restore || (!unlimited && !s.stock[id]) || full(s, now) > 99) return false;
  const plan = mealPlan(s, id, now);
  if (!unlimited) s.stock[id]--;
  s.fullness = Math.min(100, full(s, now) + item.restore);
  s.updated = now;
  s.love++;
  if (plan.special) s.friendship.menu.used = true;
  memory(s, "taste_" + id, now);
  if (!Object.hasOwn(s.friendship.log, "gourmet") && ids(0).every((k) => triedMeal(s, k))) {
    memory(s, "gourmet", now);
    plan.complete = true;
  }
  eaten.set(s, plan);
  grow(s, "feed", now, plan.gain);
  return true;
}
function purchase(s, id, pay = 0) {
  const cost = lookup(id)?.price;
  if (!cost || s.bond < lookup(id).level || s.items.includes(id) || ![0, 1, 2, 3].includes(pay))
    return false;
  const amounts = prices(lookup(id), pay);
  if (routes.some(({ wallet }, i) => s[wallet] < amounts[i])) return false;
  routes.forEach(({ wallet }, i) => (s[wallet] -= amounts[i]));
  if (lookup(id)?.restore) s.stock[id]++;
  else s.items.push(id);
  if (s.lessons?.wishes) s.lessons.wishes = s.lessons.wishes.filter(key => key !== id);
  if (!Object.hasOwn(s.friendship.log, "purchase")) {
    memory(s, "purchase");
    s.friendship.firstItem = id;
  }
  return true;
}

// An inactive partial run and a full cooldown expire at the same wall-clock deadline.
function playStatus(data, key, now = Date.now()) {
  const row = data.plays[key];
  const active = data.enabled && row && row.until > now;
  const left = Math.max(0, data.limit - (active ? row.count : 0));
  return { left, seconds: left === 0 ? Math.ceil((row.until - now) / 1000) : 0 };
}
function intervalEnd(data, row) {
  const minutes = row.mastered && row.count >= data.limit ? Math.max(60, data.minutes) : data.minutes;
  return row.last + minutes * 60000;
}
function completeSession(data, key, now = Date.now(), mastered = false) {
  if (!data.enabled) return;
  const { left } = playStatus(data, key, now);
  if (left) {
    const row = { count: data.limit - left + 1, last: now, mastered };
    data.plays[key] = { ...row, until: intervalEnd(data, row) };
  }
}
function updateInterval(data, limit, minutes, enabled, now = Date.now()) {
  for (const [key, row] of Object.entries(data.plays)) {
    if (row.until <= now) delete data.plays[key];
    else row.until = intervalEnd({ limit, minutes }, row);
  }
  Object.assign(data, { limit, minutes, enabled });
}
