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
const answer = ({ a, b, op }) => (op === "+" ? a + b : op === "-" ? a - b : a * b);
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
];
function routeRound(r, l, table, history) {
  const { op, stages } = routes[r];
  const [, source, , , tables] = stages[l];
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
