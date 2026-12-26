let level = 1,
  type = "",
  table = 0,
  steps = false,
  game;
function starIcon(gold) {
  const outline =
    "M36 8Q40 0 44 8L54 26L74 30Q81 31 76 37L61 53L63 72Q64 79 57 76L40 67L23 76Q16 79 17 72L19 53L4 37Q-1 31 6 30L26 26Z";
  return svg(
    path(outline, gold ? "#ffce41" : "#edf6f7", gold ? "#cd831e" : "#a3cbd1", 3.5) +
      (gold
        ? path("M13 34L29 30L39 12", "none", "#fff5a0", 5) +
          oval(30, 43, 2.7, 4, "#704324") +
          oval(50, 43, 2.7, 4, "#704324") +
          path("M36 49Q40 55 44 49", "none", "#704324", 2.5) +
          oval(24, 49, 4, 2.5, "#ff9972") +
          oval(56, 49, 4, 2.5, "#ff9972")
        : ""),
  );
}
function lockIcon() {
  return svg(
    path("M21 38V26A19 19 0 0 1 59 26V38", "none", "#49697e", 8) +
      box(11, 32, 58, 42, "#abc8dc", "#49697e", 10) +
      oval(40, 50, 6, 6, "#365568") +
      path("M40 52V62", "none", "#365568", 6),
  );
}
function progress(l, won = false) {
  const count = state.badges[l].stars;
  const left = gate.stars - count;
  const all = count === gate.stars;
  const caption = all
    ? "ほしが ぜんぶ そろったよ！"
    : won
      ? "ほしを もらったよ！"
      : !count
        ? "ほしを 3つ あつめよう！"
        : l === state.open && l < 8
          ? `あと ${left}つで あたらしい もんだい！`
          : `あと ${left}つで そろうよ！`;
  const row = repeat(
    gate.stars,
    (i) =>
      `<span class="medal ${i < count ? "gold" : ""} ${won && i === count - 1 ? "new-star" : ""}">${starIcon(i < count)}</span>`,
  );
  return `<section class="star-board ${won ? "rewarded" : ""} ${all && won ? "jackpot" : ""}" role="status">
 <div class="stars" role="img" aria-label="ほし ${count}こ">${row}</div>
 ${caption}</section>`;
}
function choose() {
  level = Math.min(level, state.open);
  panel(
    "learn",
    "さんすう",
    `${progress(level)}<div class="grid">${levels.map((l, i) => (i > state.open ? `<button disabled aria-label="${i} ${l} まだ あかないよ">${lockIcon()}<span>${i}　${l}</span></button>` : i ? btn("level:" + i, "<b>" + i + "</b> " + l, level === i ? "selected" : "") : "")).join("")}</div>
 ${level === 7 ? "<p>どの だんに する？</p>" + repeat(10, (i) => btn("table:" + i, i || "ぜんぶ", table === i ? "selected" : "")) : level >= 3 && level <= 6 ? ["まぜる", "たしざん", "ひきざん"].map((l, i) => btn("type:" + ["", "+", "-"][i], l, type === ["", "+", "-"][i] ? "selected" : "")).join("") : ""}
 ${level >= 3 && level !== 7 ? btn("steps", "くりあがり・くりさがり も " + (steps ? "かく" : "かかない"), steps ? "selected" : "") : ""}
 ${level === 8 && !state.history.length ? "<p>まずは すきな レベルで あそぼう！</p>" : btn("start", "10もん スタート！", "primary wide")}`,
  );
}
function begin() {
  if (level > state.open) return;
  game = { list: round(level, type, table, state.history), index: 0, first: 0, gain: 0, results: [] };
  if (game.list.length) question();
}
function question() {
  const q = game.list[game.index];
  const vertical = q.op !== "×" && Math.max(q.a, q.b, answer(q)) >= 10;
  const cols = vertical ? columns(q) : [];
  const fields = [];
  cols.forEach((c, i) => {
    if (!i || answer(q) >= 10 ** i) fields.push({ i, expected: c.d });
    if (steps && level >= 3 && c.out) fields.push({ i: i + 1, carry: true, expected: 1 });
  });
  Object.assign(game, { q, cols, fields, active: 0, input: "", miss: false, done: false });
  renderQuestion(vertical ? "みぎの いちのくらいから！" : "ゆっくり どうぞ！");
}
function verticalSum() {
  const { cols, q, fields, active } = game;
  const cell = (i, carry) => {
    const j = fields.findIndex((f) => f.i === i && !!f.carry === carry);
    return j < 0
      ? "<span></span>"
      : btn(
          "field:" + j,
          fields[j].value ?? "・",
          (active === j ? "active " : "") + (carry ? "carry" : ""),
        );
  };
  const row = (f) => repeat(cols.length, (j) => f(cols.length - 1 - j));
  const num = (n) => row((i) => "<span>" + (n >= 10 ** i || !i ? digit(n, i) : "") + "</span>");
  return `<div class="sum" style="--n:${cols.length}">
 ${fields.some((f) => f.carry) ? "<span></span>" + row((i) => cell(i, true)) : ""}
 <span></span>${num(q.a)}<span>${q.op}</span>${num(q.b)}
 <hr><span></span>${row((i) => cell(i, false))}</div>`;
}
function renderQuestion(message) {
  const { q, cols, done, index, input, fields, active } = game;
  const mood = done ? "happy" : "cheer";
  const prompt = fields[active]?.carry ? (q.op === "+" ? "くりあげる" : "かりる") + " かずは？" : "";
  panel(
    "quiz",
    index + 1 + " / 10 もん",
    `<div class="quiz"><div>
 <div class="coach">${turtle(mood, state.wear)}<div role="status">${message}</div></div>
 ${cols.length ? verticalSum() : `<div class="flat">${q.a} ${q.op} ${q.b} = <strong>${input || "?"}</strong></div>`}
 ${done ? "" : prompt + btn("hint", "ヒント")}
 </div><div class="pad">${done ? btn("next", index === 9 ? "けっかを みる" : "つぎへ", "primary wide") : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "消", "0", "OK"].map((k) => btn("key:" + k, k === "消" ? "けす" : k === "OK" ? "けってい" : k, k === "OK" ? "primary" : "")).join("")}</div></div>`,
  );
}
function hint() {
  const { q, cols, active, fields } = game;
  if (!cols.length) {
    if (q.op === "×") return Array(q.b).fill(q.a).join(" + ");
    return svg(
      repeat(
        q.a + (q.op === "+" ? q.b : 0),
        (i) =>
          oval(6 + (i % 5) * 13, 6 + Math.floor(i / 5) * 14, 5, 5, i < q.a ? "#18ab95" : "#ff907c") +
          (q.op === "-" && i < q.b
            ? path(
                "M" + (1 + (i % 5) * 13) + " " + (1 + Math.floor(i / 5) * 14) + "l10 10",
                "none",
                "#ae3c58",
                2,
              )
            : ""),
      ),
      65,
      30,
    );
  }
  const f = fields[active];
  if (f.carry) return q.op === "+" ? "10で ひとつ おとなりへ" : "ひだりから 1 かりよう";
  const c = cols[f.i];
  return (
    (q.op === "-" && c.out ? "10 + " : "") +
    c.a +
    (c.incoming ? " " + q.op + " 1" : "") +
    " " +
    q.op +
    " " +
    c.b +
    (c.out && q.op === "+" ? " の いちのくらい" : " は？")
  );
}
function enter(k) {
  const g = game;
  if (g.done) {
    if (k === "OK" && ++g.index === 10) results();
    else if (k === "OK") question();
    return;
  }
  const fs = g.fields;
  if (k !== "OK") {
    if (fs.length) {
      if (k === "消") {
        if (fs[g.active].value == null && g.active) g.active--;
        delete fs[g.active].value;
      } else {
        fs[g.active].value = Number(k);
        const next = fs.findIndex((f) => f.value == null);
        if (next >= 0) g.active = next;
      }
    } else g.input = k === "消" ? g.input.slice(0, -1) : (g.input + k).slice(0, 3);
    return renderQuestion(fs[g.active]?.carry ? "ちいさい ますに かこう" : "いい ちょうし！");
  }
  const empty = fs.findIndex((f) => f.value == null);
  if (empty >= 0 || (!fs.length && !g.input)) {
    g.active = Math.max(0, empty);
    return renderQuestion("すうじを いれてね");
  }
  const bad = fs.findIndex((f) => f.value !== f.expected);
  if (fs.length ? bad >= 0 : Number(g.input) !== answer(g.q)) {
    g.miss = true;
    g.active = Math.max(0, bad);
    g.input = "";
    effect("retry");
    const text = pick(lines.retry);
    renderQuestion(text);
    speak(text);
    return;
  }
  g.done = true;
  // A short review pool or one multiplication table may repeat a question.
  const repeated = g.list.slice(0, g.index).some((q) => key(q) === key(g.q));
  const amount = repeated ? 0 : rewards[level];
  g.gain += amount;
  g.first += Number(!g.miss);
  g.results.push(key(g.q) + " = " + answer(g.q) + (g.miss ? "　やりなおしで せいかい" : ""));
  state.coins += amount;
  state.total += amount;
  state.love++;
  if (!state.history.some((p) => key(p) === key(g.q))) state.history.push(g.q);
  if (state.history.length > 2000) state.history.shift();
  const record = state.stats[level];
  record.count++;
  record.first += Number(!g.miss);
  if (g.index === 9) {
    const before = state.badges[level].stars;
    g.unlocked = finishRound(state, level, g.first);
    g.won = state.badges[level].stars > before;
  }
  save();
  effect("yes");
  if (amount) effect("coin", 0.26);
  const text = pick(lines.yes);
  renderQuestion(text + (amount ? '<span class="pop">' + coin + " +" + amount + "</span>" : ""));
  speak(text);
}
function results() {
  const complete = game.won && state.badges[level].stars === gate.stars;
  const text = game.unlocked ? pick(lines.unlock) : game.won ? pick(lines.yes) : "";
  panel(
    "result",
    "よく できたね！",
    `${progress(level, game.won)}
 ${text ? `<div class="bubble">${text}</div>` : ""}
 ${game.unlocked ? `<div class="new-level">レベル ${state.open}　${levels[state.open]}</div>` : ""}
 <p class="payout">10もん せいかい！　${coin} +${game.gain}</p>
 <div>${btn("learn", game.unlocked ? "つぎの レベルへ" : "もういちど", "primary")}${btn("shop", "ショップへ")}</div>
 <details><summary>こたえを みる</summary>${game.results.join("<br>")}</details>`,
    "happy",
  );
  if (game.won) {
    effect(complete ? "unlock" : "buy");
    if (complete) effect("coin", 0.55);
    speak(text);
  }
  if (game.unlocked) level = state.open;
}
document.addEventListener("keydown", (e) => {
  if (page !== "quiz" || e.repeat || e.ctrlKey || e.metaKey) return;
  const k = { Enter: "OK", Backspace: "消", Delete: "消" }[e.key] || e.key;
  if (/^([0-9]|OK|消)$/.test(k)) {
    e.preventDefault();
    enter(k);
  }
});
