const levels = [
  "",
  "10までの たしざん",
  "10までの ひきざん",
  "20までの けいさん",
  "2けた・くりなし",
  "2けた・くりあり",
  "3けたの けいさん",
  "かけざん・九九",
  "ふくしゅう",
];
const rand = (n) => Math.floor(Math.random() * n);
const answer = ({ a, b, op }) =>
  op === "+" ? a + b : op === "-" ? a - b : op === "÷" ? Math.floor(a / b) : a * b;
const key = (q) => q.a + q.op + q.b;
function draw(level, type, table) {
  const op = level === 1 ? "+" : level === 2 ? "-" : level === 7 ? "×" : type || ["+", "-"][rand(2)];
  if (level === 7) return { a: table || 1 + rand(9), op, b: 1 + rand(9) };
  const max = [0, 10, 10, 20, 99, 99, 999][level];
  for (;;) {
    const min = level === 6 ? 100 : level >= 4 ? 10 : 0;
    const a = min + rand(max - min + 1),
      b = min + rand(max - min + 1);
    const q = { a, b, op },
      v = answer(q);
    if (v < 0 || v > max) continue;
    const carry = op === "+" ? (a % 10) + (b % 10) >= 10 : a % 10 < b % 10;
    if ((level === 4 && carry) || (level === 5 && !carry)) continue;
    return q;
  }
}
function round(level, type = "", table = 0, history = []) {
  const pool =
    level === 8
      ? history
      : level === 7 && table
        ? Array.from({ length: 9 }, (_, i) => ({ a: table, b: i + 1, op: "×" }))
        : null;
  if (pool && !pool.length) return [];
  const list = [];
  let remaining = [];
  while (list.length < 10) {
    if (pool && !remaining.length) remaining = pool.slice();
    const q = pool ? remaining.splice(rand(remaining.length), 1)[0] : draw(level, type, table);
    if (!pool && list.some((p) => key(p) === key(q))) continue;
    if (pool && remaining.some((p) => key(p) !== key(q)) && list.length && key(list.at(-1)) === key(q)) {
      remaining.push(q);
      continue;
    }
    list.push(q);
  }
  return list;
}
const digit = (n, i) => Math.floor(n / 10 ** i) % 10;
// Each column receives the previous column's carry or debt.
function columns(q) {
  const result = [];
  let incoming = 0;
  for (let i = 0; i < String(Math.max(q.a, q.b, answer(q))).length; i++) {
    const a = digit(q.a, i),
      b = digit(q.b, i);
    const value = q.op === "+" ? a + b + incoming : a - b - incoming;
    const out = Number(value < 0 || value >= 10);
    result.push({ a, b, incoming, out, d: (value + 10) % 10 });
    incoming = out;
  }
  return result;
}

// [label, generator, reward tier, previous level, optional tables]
const commonStages = [3, 4, 5, 6].map((n) => [levels[n], n, n, n]);
const reviewStage = ["ふくしゅう", 8, 8, 8];
const routes = [
  {
    name: "たしざん",
    op: "+",
    wallet: "coins",
    stages: [null, ["10まで", 1, 1, 1], ...commonStages, reviewStage],
  },
  {
    name: "ひきざん",
    op: "-",
    wallet: "blue",
    stages: [null, ["おさかなと", 2, 1, 0], ["10まで", 2, 2, 2], ...commonStages, reviewStage],
  },
  {
    name: "かけざん",
    op: "×",
    wallet: "purple",
    stages: [
      null,
      ["1・2・5の だん", 7, 2, 0, [1, 2, 5]],
      ["3・4の だん", 7, 4, 0, [3, 4]],
      ["6・7・8・9の だん", 7, 6, 0, [6, 7, 8, 9]],
      ["九九 ぜんぶ", 7, 7, 7, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
      reviewStage,
    ],
  },
  {
    name: "わりざん",
    wallet: "green",
    op: "÷",
    stages: [
      null,
      ...[
        "えで わけよう",
        "ふたりで",
        "10まで",
        "やさしい 九九",
        "九九 ぜんぶ",
        "2けた",
        "あまりあり",
      ].map((label, i) => [label, 9, i + 1, 0]),
      reviewStage,
    ],
  },
];
function routeRound(r, l, table, history) {
  const { op, stages } = routes[r];
  const [, source, , , tables] = stages[l];
  if (r === 3 && source !== 8) return divisionRound(l);
  if (r === 1 && l === 1) {
    const pool = [];
    for (let a = 2; a <= 9; a++) for (let b = 1; b <= a; b++) pool.push({ a, b, op });
    return round(8, op, 0, pool);
  }
  if (tables) {
    const pool = (tables.includes(table) ? [table] : tables).flatMap((a) =>
      Array.from({ length: 9 }, (_, i) => ({ a, b: i + 1, op })),
    );
    return round(8, op, 0, pool);
  }
  return round(
    source,
    op,
    0,
    history.filter((q) => q.op === op),
  );
}

// Small finite pools make it possible to sample ten different, valid equations.
function divisionRound(l) {
  const pool = [];
  for (let b = 1; b <= 9; b++)
    for (let a = b; a <= 99; a++) {
      const d = Math.floor(a / b),
        rem = a % b;
      if (l === 7 ? rem === 0 || d > 9 || a < 10 : rem !== 0) continue;
      if (
        [
          false,
          b >= 2 && b <= 4 && d <= 4 && a <= 12,
          b === 2 && a <= 20,
          a <= 10,
          [2, 3, 5].includes(b) && d <= 9,
          d <= 9,
          a >= 10 && b >= 2 && d >= 10,
          true,
        ][l]
      )
        pool.push({ a, b, op: "÷" });
    }
  return round(8, "÷", 0, pool);
}
const remainder = (q) => (q.op === "÷" ? q.a % q.b : 0);
const expectedNumber = (q) => (q.hole ? q[q.hole] : answer(q));
function practiceRound(r, l, table, history, rate, cap = Infinity) {
  const list = routeRound(r, l, table, history).map(({ a, b, op }) => ({ a, b, op }));
  const tier = routes[r].stages[l][2];
  const count = rate === -1 ? (l === 1 ? 0 : tier <= 3 ? 2 : tier <= 5 ? 4 : 5) : rate;
  const positions = list.map((_, i) => i);
  for (let i = 0; i < count && positions.length; ) {
    const q = list[positions.splice(rand(positions.length), 1)[0]];
    const allowed = ["a", "b"].filter((hole) => puzzleTier(r, { ...q, hole }) <= cap);
    if (!allowed.length) continue;
    q.hole = allowed[rand(allowed.length)];
    i++;
  }
  return list;
}
function inverse(q) {
  const { a, b, op, hole } = q,
    d = answer(q),
    r = remainder(q);
  const left = hole === "a";
  if (op === "+") return d + " − " + (left ? b : a);
  if (op === "-") return left ? d + " ＋ " + b : a + " − " + d;
  if (op === "×") return d + " ÷ " + (left ? b : a);
  return left ? b + " × " + d + (r ? " ＋ " + r : "") : (r ? "(" + a + " − " + r + ")" : a) + " ÷ " + d;
}

// LV1 is a warm-up with the answer on the right. LV2 introduces the missing operand.
const puzzleStages = [
  ...["くりあがり", "くりさがり"].map((word) => [
    "1けた・こたえ",
    "1けた・まんなか",
    "1けた・はじめ",
    "2けたと1けた・" + word + "なし",
    "2けたと1けた・" + word + "あり",
    "2けたどうし・" + word + "なし",
    "2けたどうし・" + word + "あり",
    "3けた",
  ]),
  [
    "1・2・5のだん・こたえ",
    "1・2・5 × ？",
    "？ × 1・2・5",
    "3・4 × ？",
    "？ × 3・4",
    "6〜9 × ？",
    "？ × 6〜9",
    "九九 いろいろ",
  ],
  [
    "ふたりで わける",
    "？ ÷ 2",
    "？ ÷ 3・5",
    "10まで・わるかず",
    "？ ÷ 4・6〜9",
    "九九・わるかず",
    "九九 いろいろ",
    "2けたの こたえ",
  ],
].map((names) => [null, ...names.map((name, i) => [name, 0, i + 1])]);

function puzzleRound(r, l) {
  const op = routes[r].op,
    list = [];
  while (list.length < 10) {
    let a,
      b,
      hole = l === 1 ? undefined : l === 3 ? "a" : "b";
    if (r < 2) {
      const min = l < 4 ? 1 : l < 8 ? 10 : 100,
        max = l < 4 ? 9 : l < 8 ? 99 : 999;
      a = min + rand(max - min + 1);
      b = l <= 5 ? 1 + rand(9) : min + rand(max - min + 1);
      if (l === 8) hole = rand(2) ? "a" : "b";
      const d = answer({ a, b, op });
      if (d < 0 || d > max) continue;
      const crossing = r ? a % 10 < b % 10 : (a % 10) + (b % 10) >= 10;
      if (l >= 4 && l <= 7 && crossing !== (l % 2 === 1)) continue;
    } else if (r === 2) {
      const group =
        l <= 3 ? [1, 2, 5] : l <= 5 ? [3, 4] : l <= 7 ? [6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
      a = group[rand(group.length)];
      b = 1 + rand(9);
      if (l === 8) hole = rand(2) ? "a" : "b";
      else if (l > 1 && l % 2) {
        hole = "a";
        [a, b] = [b, a];
      }
    } else {
      const divisors = [
        null,
        [2],
        [2],
        [3, 5],
        [1, 2, 3, 4, 5],
        [4, 6, 7, 8, 9],
        [2, 3, 4, 5, 6, 7, 8, 9],
        [1, 2, 3, 4, 5, 6, 7, 8, 9],
        [2, 3, 4, 5, 6, 7, 8, 9],
      ][l];
      b = divisors[rand(divisors.length)];
      a = b * (l === 8 ? 10 + rand(Math.floor(99 / b) - 9) : 1 + rand(l <= 2 ? 10 : 9));
      if (l === 4 && a > 10) continue;
      if (l > 1) hole = l === 4 || l === 6 ? "b" : l >= 7 && rand(2) ? "b" : "a";
    }
    if (!list.some((q) => q.a === a && q.b === b)) list.push({ a, b, op, hole });
  }
  return list;
}
// Keep the chosen normal level/table. Only hide a number if this exact form is unlocked.
function puzzleTier(r, { a, b, op, hole }) {
  if (r < 2) {
    if (Math.max(a, b, answer({ a, b, op })) <= 9) return hole === "b" ? 2 : 3;
    if (a >= 100 && b >= 100) return 8;
    if (hole === "a" || a < 10 || a >= 100 || b >= 100 || answer({ a, b, op }) >= 100) return Infinity;
    return (b < 10 ? 4 : 6) + Number(r ? a % 10 < b % 10 : (a % 10) + (b % 10) >= 10);
  }
  if (r === 2) {
    const n = hole === "b" ? a : b;
    return ([1, 2, 5].includes(n) ? 2 : n <= 4 ? 4 : 6) + Number(hole === "a");
  }
  if (a % b) return Infinity;
  if (b === 2 && hole === "a" && a <= 20) return 2;
  if (a / b >= 10) return 8;
  if (hole === "b") return a <= 10 && b <= 5 ? 4 : b === 1 ? 7 : 6;
  return b === 2 ? 2 : b === 3 || b === 5 ? 3 : b === 1 ? 7 : 5;
}
