// Feeding counts and earned hearts are independent. Keep historic feeds intact.
const activities = { stroke: [1, 60000], ball: [2, 60000], lesson: [3, 30000] };
const letters = [10, 20, 30];
const shellStyles = {
  atlasShell: ["せいざ",0,"#352975","#7aaefa"],
  twinkleShell: ["きらきら", 0, "#4664ad", "#8feae5"],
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
const points = (s) => s.feeds + s.friendship.extra - (s.friendship.partialMeals || 0);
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
  const legacyCurve = !isNew && s.version < 7;
  s.version = 8;
  s.friendship = {
    extra: 0,
    pace: { start: 0, earned: 0 },
    last: { stroke: 0, ball: 0, lesson: 0 },
    shell: "plain",
    log: {},
    photos: {},
    firstItem: "",
  };
  const day = isNew ? Date.now() : null;
  memory(s, "met", day);
  s.bond = legacyCurve ? oldBond(s.feeds) : bond(s.feeds);
  if (legacyCurve) migrateHearts(s);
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
// Convert the old interval once. Feeding history remains literal.
function migrateHearts(s) {
  const f = s.friendship;
  if (!f || !natural(f.extra) || oldBond(points(s)) !== s.bond) throw Error("old growth");
  const i = s.bond - 1,
    offset = points(s) - oldMilestones[i];
  const width = milestones[i + 1] - milestones[i];
  const progress =
    i === 29
      ? offset
      : Math.min(width - 1, Math.round((offset * width) / (oldMilestones[i + 1] - oldMilestones[i])));
  f.extra = milestones[i] + progress - s.feeds;
  f.pace = { start: 0, earned: 0 };
  s.version = 8;
  return s;
}

const playWindow = 6 * 60 * 60 * 1000;
const regularHearts = 36;
const laterActivities = { stroke: [1, 60000], ball: [3, 90000], lesson: [5, 60000] };
const halfwayGifts = ["leaf", "carrot", "fruit"];
const recentStep = new WeakMap();
function stepAt(l, n) {
  if (l < 10 || l >= 30) return 0;
  return Math.floor((4 * (n - milestones[l - 1])) / (milestones[l] - milestones[l - 1]));
}
function stepEvent(l, stage) {
  const gift = stage === 2 ? halfwayGifts[(l - 10) % 3] : null;
  return {
    key: "step" + l + "_" + stage,
    gift,
    stage,
    line: (l % 2) * 3 + stage - 1,
    title: gift
      ? lookup(gift).name + " を もらったよ！"
      : stage === 1
        ? "なかよしの つぼみ"
        : "きらきら ハート",
  };
}
function grow(s, action, now = Date.now(), mealGain = 1, mini = false) {
  recentStep.delete(s);
  const f = s.friendship,
    old = s.bond;
  const before = points(s);
  const pace = f.pace;
  if (!pace.start || now - pace.start >= playWindow || now < pace.start) {
    pace.start = now;
    pace.earned = 0;
  }
  if (action !== "feed") {
    const [gain, wait] = (old < 5 ? activities : laterActivities)[action];
    if (f.last[action] && now - f.last[action] < wait) return false;
    const variety = old >= 10 && f.last[action] < pace.start ? 6 : 0;
    f.last[action] = now;
    f.extra += Math.min(mini ? 1 : gain + variety, Math.max(1, regularHearts - pace.earned));
  } else {
    memory(s, "feed", now);
    s.feeds++;
    if (mealGain) f.extra += mealGain - 1;
    else f.partialMeals = (f.partialMeals || 0) + 1;
  }
  pace.earned = Math.min(regularHearts, pace.earned + points(s) - before);
  s.bond = bond(points(s));
  for (let i = old + 1; i <= s.bond; i++) achieve(s, i, now);
  if (old >= 10 && old < 30) {
    const lastStage = Math.min(3, stepAt(old, points(s)));
    for (let stage = stepAt(old, before) + 1; stage <= lastStage; stage++) {
      const event = stepEvent(old, stage);
      if (!Object.hasOwn(f.log, event.key)) {
        memory(s, event.key, now);
        if (event.gift) s.stock[event.gift]++;
        if (!recentStep.get(s)?.gift) recentStep.set(s, event);
      }
    }
  }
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
  if (f?.discoveries !== undefined) checkDiscoveries(f.discoveries, record, stamp);
  if (f?.secrets !== undefined) checkDiscoveries(f.secrets, record, stamp, secrets);
  if (
    !record(f) ||
    !natural(f.extra) ||
    (f.partialMeals !== undefined && (!natural(f.partialMeals) || f.partialMeals > s.feeds)) ||
    (f.menu !== undefined &&
      (!record(f.menu) ||
        !natural(f.menu.day) ||
        !ids(0).includes(f.menu.id) ||
        lookup(f.menu.id).level > s.bond ||
        typeof f.menu.used !== "boolean")) ||
    !record(f.pace) ||
    !stamp(f.pace.start) ||
    !natural(f.pace.earned) ||
    f.pace.earned > regularHearts ||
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
        k === "gourmet" ||
        (k.startsWith("taste_") && ids(0).includes(k.slice(6))) ||
        /^step[12]\d_[123]$/.test(k) ||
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
