// Stable item IDs are also used in saved games.
const rewards = [0, 2, 2, 2, 2, 3, 3, 2, 2];
const hoursToEmpty = 24;
const gate = { first: 8, stars: 3 };
function finishRound(s, l, first) {
  const recent = s.recent[l];
  recent.push(first);
  if (recent.length > 3) recent.shift();
  const record = s.badges[l];
  record.rounds++;
  if (first < gate.first || record.stars >= gate.stars) return false;
  record.stars++;
  if (record.stars === gate.stars && l === s.open && l < levels.length - 1) {
    s.open++;
    return true;
  }
  return false;
}
const milestones = [0, 5, 15, 30, 50, 80, 120, 180, 250, 350];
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
  s.bond = bond(s.feeds);
  const gift = gifts[s.bond];
  if (gift && !s.items.includes(gift)) s.items.push(gift);
  return true;
}
function purchase(s, id) {
  const cost = lookup(id)?.price;
  if (!cost || s.bond < lookup(id).level || s.items.includes(id) || s.coins < cost) return false;
  s.coins -= cost;
  if (lookup(id)?.restore) s.stock[id]++;
  else s.items.push(id);
  return true;
}
