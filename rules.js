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
function scoreAnswer(g, l) {
  // Only settle the next unanswered position, never on rendering or navigation.
  if (g.done || g.index !== g.answers || g.index >= 10) return null;
  g.done = true;
  g.answers++;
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
  if (comboRates[g.streak] && !g.milestones.has(g.streak)) {
    bonus = comboRates[g.streak];
    g.milestones.add(g.streak);
    g.combo += bonus;
  }
  if (g.first === 10) g.perfect = Math.round(g.base / 2);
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
function feedPet(s, id, now = Date.now()) {
  const value = full(s, now);
  const unlimited = s.items.includes(id);
  if (!lookup(id)?.restore || value > 99 || (!unlimited && !s.stock[id])) return false;
  if (!unlimited) s.stock[id]--;
  s.fullness = Math.min(100, value + lookup(id)?.restore);
  s.updated = now;
  s.feeds++;
  s.love++;
  grow(s, "feed", now);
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
  if (!Object.hasOwn(s.friendship.log, "purchase")) {
    memory(s, "purchase");
    s.friendship.firstItem = id;
  }
  return true;
}
