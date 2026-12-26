// Growth is independent of the wallet. One feed always counts as one heart.
const activities = { stroke: [1, 60000], ball: [2, 60000], lesson: [3, 30000] };
const letters = [10, 20, 30];
const shellStyles = {
  plain: ["いつもの", 1, "#4b8b65", "#92d485"],
  petal: ["おはな", 5, "#368965", "#b6ee97"],
  loveShell: ["ハート", 0, "#c5527c", "#ffcede"],
  bloomShell: ["さくら", 0, "#97669e", "#f5bade"],
  starShell: ["ほしぞら", 0, "#385596", "#7cacff"],
  glow: ["ひかり", 15, "#289b9d", "#fff9a6"],
  jewel: ["クリスタル", 25, "#5674ad", "#98fff9"],
  rainbowShell: ["にじ", 30, "#a44f87", "#fffacd"],
};
const titles = {
  1: "はじめまして",
  2: "おともだち",
  3: "なかよし",
  5: "だいすき",
  10: "しんゆう",
  15: "とくべつな おともだち",
  20: "ずっと なかよし",
  25: "にじの なかま",
  30: "さいこうの パートナー",
};
const titleAt = (l) =>
  Object.entries(titles)
    .filter(([n]) => +n <= l)
    .at(-1)[1];
const benefits = {
  1: "なでなで",
  2: "てをふる・ウインク",
  3: "くるくる・アルバム",
  4: "ジャンプ",
  5: "ボール・おはなの こうら",
  6: "ゆらゆら",
  7: "ダンス・ほしの かざり",
  8: "ステップ",
  9: "ふわふわ",
  10: "おてがみ・にじの ティアラ",
  15: "バクちゅう・ひかる こうら",
  20: "きねんしゃしん・おてがみ",
  25: "ほしの ダンス・クリスタル",
  30: "にじの こうら・おてがみ",
};
const benefit = (l) => benefits[l] || "あたらしい おはなし";
const points = (s) => s.feeds + s.friendship.extra;
const events = {
  met: "はじめまして",
  feed: "はじめての ごはん",
  perfect: "はじめての パーフェクト",
  purchase: "はじめての おかいもの",
  dress: "はじめての きせかえ",
  photo: "ふたりの きねんしゃしん",
  final: "にじの おいわい",
};
function memory(s, id, when = Date.now()) {
  const log = s.friendship.log;
  if (!Object.hasOwn(log, id)) log[id] = when;
}
function achieve(s, l, when) {
  memory(s, "level" + l, when);
  if (gifts[l] && !s.items.includes(gifts[l])) s.items.push(gifts[l]);
  if (letters.includes(l)) memory(s, "mail" + l, when);
  if (l === 20 || l === 30) {
    const id = l === 20 ? "photo" : "final";
    memory(s, id, when);
    if (when != null)
      s.friendship.photos[id] = { wear: s.wear, shell: l === 30 ? "rainbowShell" : s.friendship.shell };
  }
}
function initGrowth(s, isNew = false) {
  s.version = 7;
  s.friendship = {
    extra: 0,
    last: { stroke: 0, ball: 0, lesson: 0 },
    shell: "plain",
    log: {},
    photos: {},
    firstItem: "",
  };
  const day = isNew ? Date.now() : null;
  memory(s, "met", day);
  s.bond = bond(s.feeds);
  for (let i = 1; i <= s.bond; i++) achieve(s, i, day);
  if (!isNew) {
    if (s.feeds) memory(s, "feed", null);
    if (s.wear) memory(s, "dress", null);
    if (s.items.some((id) => lookup(id).price > 0) || s.total > s.coins + s.blue + s.green + s.purple)
      memory(s, "purchase", null);
    for (const [i, t] of s.routes.entries()) {
      if (t.badges.some((b) => b.rounds)) memory(s, "route" + i, null);
      if (t.badges.some((b) => b.best === 10) || t.recent.some((a) => a.includes(10)))
        memory(s, "perfect", null);
    }
    if (s.badges.some((b) => b.best === 10) || s.recent.some((a) => a.includes(10)))
      memory(s, "perfect", null);
  }
  return s;
}
function grow(s, action, now = Date.now()) {
  const f = s.friendship;
  if (action !== "feed") {
    const [gain, wait] = activities[action];
    if (f.last[action] && now - f.last[action] < wait) return false;
    f.last[action] = now;
    f.extra += gain;
  } else memory(s, "feed", now);
  const old = s.bond;
  s.bond = bond(points(s));
  for (let i = old + 1; i <= s.bond; i++) achieve(s, i, now);
  return old < s.bond;
}
function shellOwned(s, k) {
  if (!Object.hasOwn(shellStyles, k)) return false;
  const l = shellStyles[k][1];
  return l ? s.bond >= l : s.items.includes(k);
}
function validateGrowth(s) {
  const f = s.friendship;
  const stamp = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000;
  const record = (o) => o && typeof o === "object" && !Array.isArray(o);
  if (
    !record(f) ||
    !natural(f.extra) ||
    s.bond !== bond(points(s)) ||
    !record(f.last) ||
    !Object.keys(activities).every((a) => stamp(f.last[a])) ||
    !shellOwned(s, f.shell) ||
    !record(f.photos) ||
    !record(f.log) ||
    !(f.firstItem === "" || lookup(f.firstItem))
  )
    throw Error("growth");
  for (const [k, t] of Object.entries(f.log)) {
    if (
      !(
        Object.hasOwn(events, k) ||
        /^route[0-3]$/.test(k) ||
        /^level([1-9]|[12][0-9]|30)$/.test(k) ||
        /^mail(10|20|30)$/.test(k)
      ) ||
      !(t === null || stamp(t))
    )
      throw Error("memory");
  }
  for (const [k, v] of Object.entries(f.photos))
    if (
      !["photo", "final"].includes(k) ||
      !shellOwned(s, v.shell) ||
      !(v.wear === "" || ids(1).includes(v.wear))
    )
      throw Error("photo");
  return s;
}
