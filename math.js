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
function practiceRound(r, l, table, history, rate) {
  const list = routeRound(r, l, table, history).map(({ a, b, op }) => ({ a, b, op }));
  const tier = routes[r].stages[l][2];
  const count = rate === -1 ? (l === 1 ? 0 : tier <= 3 ? 2 : tier <= 5 ? 4 : 5) : rate;
  const positions = list.map((_, i) => i);
  for (let i = 0; i < count && positions.length; i++) {
    const q = list[positions.splice(rand(positions.length), 1)[0]];
    q.hole = rand(2) ? "a" : "b";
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
