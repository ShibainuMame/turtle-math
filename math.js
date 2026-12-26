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
    if (pool && pool.length > 1 && list.length && key(list.at(-1)) === key(q)) {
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
