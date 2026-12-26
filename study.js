let training = false;
let level = 1,
  route = 0,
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
  const count = trackData().badges[l].stars;
  const left = gate.stars - count;
  const all = count === gate.stars;
  const caption = all
    ? "ほしが ぜんぶ そろったよ！"
    : won
      ? "ほしを もらったよ！"
      : !count
        ? "ほしを 3つ あつめよう！"
        : l === trackData().open && l < routes[route].stages.length - 1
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
const trackData = () => state.routes[route];
function selectRoute(r) {
  route = r;
  level =
    r === 1 && !trackData().badges[1].rounds
      ? 1
      : Math.min(trackData().open, routes[r].stages.length - 2);
  table = 0;
  choose();
}
function choose() {
  const { stages, op } = routes[route];
  level = Math.min(level, trackData().open);
  const [, source, , , tables] = stages[level];
  const reviewEmpty = source === 8 && !state.history.some((q) => q.op === op);
  const tabs = routes
    .map(({ name }, r) => btn("route:" + r, token(r) + name, r === route ? "selected" : ""))
    .join("");
  panel(
    "learn",
    "さんすう",
    `<div class="routes">${tabs}</div>
 ${progress(level)}
 <div class="rate-title">10もんの コインの めやす</div>
 <div class="grid levels">${stages
   .map((stage, i) => {
     if (!i) return "";
     const label = `<span class="level-name">${i}　${stage[0]}</span><span class="rate">${token(route)}${roundRates[stage[2]]}</span>`;
     return i > trackData().open
       ? `<button disabled>${lockIcon()}${label}</button>`
       : btn("level:" + i, label, level === i ? "selected" : "");
   })
   .join("")}</div>
 ${tables ? [0, ...tables].map((n) => btn("table:" + n, n ? n + "の だん" : "ぜんぶ", n === table ? "selected" : "")).join("") : ""}
 ${route === 1 && level === 2 ? btn("picture", svg(fish("gold")) + (pictures ? "えを かくす" : "えを みる"), "picture") : ""}
 ${source >= 3 && route < 2 ? btn("steps", (route ? "くりさがり" : "くりあがり") + "も " + (steps ? "かく" : "かかない"), steps ? "selected" : "") : ""}
 <div class="modes">${btn("mode:0", "いつもの", training ? "" : "selected")}${btn("mode:1", "？ あなうめ とっくん", training ? "selected" : "")}</div>
 ${reviewEmpty ? "<p>まずは すきな レベルで あそぼう！</p>" : btn("start", route === 1 && level === 1 ? svg(fish("gold")) + "おさかなと スタート！" : "10もん スタート！", "primary wide")}`,
  );
}
function begin() {
  if (level > trackData().open) return;
  game = {
    list: practiceRound(route, level, table, state.history, training ? 10 : state.blankRate),
    index: 0,
    ...newScore(),
    results: [],
  };
  if (game.list.length) question();
}
let pictures = false;
function fishHint() {
  const { q, miss, help, done } = game;
  if (q.hole || route !== 1 || q.a > 10 || !(level === 1 || pictures || miss || help)) return "";
  const n = answer(q);
  return `<div class="pond"><div>${q.a}ひきの うち ${q.b}ひき おでかけ</div><div class="shoal">${repeat(q.a, (i) => `<span class="${i >= n ? "gone" : ""}">${svg(fish("gold"))}${i < n && (miss || help || done) ? "<b>" + (i + 1) + "</b>" : ""}</span>`)}</div>${done ? n + "ひき だね！" : miss || help ? (n === 0 ? "みんな おでかけ。のこりは 0ひき！" : "いろの ついた おさかなを かぞえよう") : "のこりは なんびき？"}</div>`;
}
function question() {
  const q = game.list[game.index];
  const vertical = !q.hole && route < 2 && Math.max(q.a, q.b, answer(q)) >= 10;
  const cols = vertical ? columns(q) : [];
  const fields = [];
  cols.forEach((c, i) => {
    if (!i || answer(q) >= 10 ** i) fields.push({ i, expected: c.d });
    if (steps && routes[route].stages[level][1] >= 3 && c.out)
      fields.push({ i: i + 1, carry: true, expected: 1 });
  });
  if (!q.hole && remainder(q)) fields.push({ expected: answer(q) }, { expected: remainder(q) });
  Object.assign(game, { q, cols, fields, active: 0, input: "", help: false, miss: false, done: false });
  stopVoice();
  const scene = { 0: "begin", 5: "half", 7: "three", 8: "two", 9: "last" }[game.index];
  const text = scene ? address(scene, studyLine(scene)) : "ゆっくり どうぞ！";
  renderQuestion(text);
  if (scene) speak(text);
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
function particles(size) {
  if (!size || !state.motion) return "";
  return (
    '<div class="sprinkles" aria-hidden="true">' +
    repeat(
      size,
      (i) =>
        `<span style="left:${(i * 43 + 7) % 97}%;animation-delay:${(i % 5) * 0.08}s;background:${["#ffbb22", "#ef789a", "#3abca9", "#9484ef"][i % 4]}"></span>`,
    ) +
    "</div>"
  );
}
function trail() {
  const g = game;
  const streak = g.streak > 0 ? `<strong class="count-badge">${g.streak} れんぞく！</strong>` : "";
  return `<div class="road" aria-label="${g.answers}もん できたよ">${repeat(10, (i) => `<span class="${i === g.index ? "current" : ""}">${starIcon(i < g.answers)}</span>`)}</div>${streak}`;
}
function renderQuestion(message, bonus = 0) {
  const { q, cols, done, index, input, fields, active } = game;
  const mood = done ? "happy" : "cheer";
  const prompt =
    remainder(q) && !q.hole
      ? active === 0
        ? "こたえを かこう"
        : "あまりを かこう"
      : fields[active]?.carry
        ? (q.op === "+" ? "くりあげる" : "かりる") + " かずは？"
        : "";
  panel(
    "quiz",
    trail(),
    `${particles([0, 5, 13, 24][bonus])}<div class="quiz burst-${bonus}"><div>
 <div class="coach">${turtle(mood, state.wear)}<div role="status">${message}</div></div>
 ${bonus ? `<div class="combo-win">コンボ！ ${token(route)} +${bonus}</div>` : ""}
 ${fishHint()}${learningAid(game)}${cols.length ? verticalSum() : flatEquation(game)}
 ${done ? "" : (prompt || (cols.length && fields.every((f) => f.value == null) ? "みぎから かこう" : "")) + btn("hint", "ヒント")}
 </div><div class="pad">${done ? btn("next", index === 9 ? "けっかを みる" : "つぎへ", "primary wide") : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "消", "0", "OK"].map((k) => btn("key:" + k, k === "消" ? "けす" : k === "OK" ? "けってい" : k, k === "OK" ? "primary" : "")).join("")}</div></div>`,
  );
}
function hint() {
  const { q, cols, active, fields } = game;
  if (q.hole || q.op === "÷") return "いっしょに みてみよう！";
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
  if (page !== "quiz") return;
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
  if (fs.length ? bad >= 0 : Number(g.input) !== expectedNumber(g.q)) {
    g.miss = true;
    g.streak = 0;
    g.active = Math.max(0, bad);
    if (remainder(g.q)) for (const f of fs) if (f.value !== f.expected) delete f.value;
    g.input = "";
    effect("retry");
    const text = address("retry", studyLine("retry"));
    renderQuestion(text);
    speak(text);
    return;
  }
  const earned = scoreAnswer(g, routes[route].stages[level][2]);
  if (!earned) return;
  const { base, bonus, amount } = earned;
  g.results.push(
    key(g.q) +
      " = " +
      answer(g.q) +
      (remainder(g.q) ? " あまり " + remainder(g.q) : "") +
      (g.miss ? "　やりなおしで せいかい" : ""),
  );
  state[routes[route].wallet] += amount;
  state.total += amount;
  state.love++;
  if (!state.history.some((p) => key(p) === key(g.q)))
    state.history.push({ a: g.q.a, b: g.q.b, op: g.q.op });
  if (state.history.length > 2000) state.history.shift();
  const record = trackData().stats[level];
  record.count++;
  record.first += Number(!g.miss);
  if (g.index === 9) {
    memory(state, "route" + route);
    if (g.perfect) memory(state, "perfect");
    lastAction = "lesson";
    g.bondUp = grow(state, "lesson");
    g.stepPrize = recentStep.get(state);
    const before = trackData().badges[level].stars;
    g.record = trackData().badges[level].rounds > 0 && g.first > personalBest(trackData(), level);
    g.unlocked = finishRound(trackData(), level, g.first);
    g.won = trackData().badges[level].stars > before;
  }
  save();
  const scene = bonus ? "combo" : g.index === 8 ? "one" : "yes";
  const text = address(scene, studyLine(scene));
  renderQuestion(text + (base ? `<span class="pop"> ${token(route)} +${base}</span>` : ""), bonus);
  speak(text);
  effect(bonus ? "streak" + g.streak : "yes");
  if (!bonus && base) effect("coin", 0.23);
}
function results() {
  const g = game;
  const total = g.base + g.combo + g.perfect;
  const scenes = [g.perfect ? "perfect" : "finish"];
  if (g.bondUp) scenes.push("bond");
  if (g.stepPrize) scenes.push("step");
  if (g.won) scenes.push("starwin");
  if (g.unlocked) scenes.push("unlock");
  if (g.record) scenes.push("best");
  const rows = [
    ["せいかい", g.base],
    ["コンボ", g.combo],
    ["パーフェクト", g.perfect],
    ["ぜんぶで", total],
  ];
  panel(
    "result",
    g.perfect ? "パーフェクト！" : "よく できたね！",
    `${particles(g.perfect ? 32 : g.unlocked ? 20 : 0)}
 <div class="summary ${g.perfect ? "flawless" : ""}">
 ${g.bondUp ? unlockMessage(state.bond) : g.stepPrize ? stepAward(g.stepPrize) : ""}
 ${progress(level, g.won)}
 <div class="bubble" role="status" id="praise"></div>
 ${g.unlocked ? `<div class="new-level">レベル ${trackData().open} ・ ${routes[route].stages[trackData().open][0]}</div>` : ""}
 ${g.record ? '<div class="best">じこベスト こうしん！</div>' : ""}
 <div class="earnings">${rows.map(([name, n]) => `<div>${name}<span>${token(route)} +${n}</span></div>`).join("")}</div>
 </div>
 <div>${btn("learn", g.unlocked ? "つぎの レベルへ" : "もういちど", "primary")}${btn("shop", "ショップへ")}</div>
 <details><summary>こたえを みる</summary>${g.results.join("<br>")}</details>`,
    "happy",
  );
  function praise() {
    if (page !== "result" || game !== g || !scenes.length) return;
    const scene = scenes.shift();
    const text =
      scene === "bond"
        ? address("bond", bondMessage(state.bond), true)
        : scene === "step"
          ? lines.step[g.stepPrize.line]
          : address(scene, studyLine(scene));
    $("#praise").textContent = text;
    speak(text, praise);
  }
  praise();
  effect(g.bondUp ? "bond" : g.perfect ? "perfect" : g.unlocked ? "unlock" : g.won ? "buy" : "yes");
  if (g.unlocked) {
    level = trackData().open;
    table = 0;
  }
}
document.addEventListener("keydown", (e) => {
  if (page !== "quiz" || e.repeat || e.ctrlKey || e.metaKey) return;
  const k = { Enter: "OK", Backspace: "消", Delete: "消" }[e.key] || e.key;
  if (/^([0-9]|OK|消)$/.test(k)) {
    e.preventDefault();
    enter(k);
  }
});

function flatEquation({ q, input, fields, active, done }) {
  const box = '<strong class="unknown">' + (input || "？") + "</strong>";
  const part = (i) =>
    done
      ? fields[i].expected
      : btn("field:" + i, fields[i].value ?? "？", active === i ? "selected unknown" : "");
  const rem = remainder(q);
  const result = q.hole ? answer(q) : rem ? part(0) : box;
  return `<div class="flat ${q.hole || rem ? "puzzle" : ""}">${q.hole === "a" ? box : q.a} ${q.op} ${q.hole === "b" ? box : q.b} = ${result}${rem ? '<div class="leftover">あまり ' + (q.hole ? rem : part(1)) + "</div>" : ""}</div>`;
}
function learningAid({ q, help, miss, done }) {
  if (done) return "";
  const show = help || miss;
  if (q.hole) return show ? '<div class="pond">？ は ' + inverse(q) + " で わかるよ</div>" : "";
  if (q.op !== "÷" || (!show && level !== 1)) return "";
  const d = answer(q),
    rem = remainder(q);
  const fruits = (n) => repeat(n, () => svg(itemArt("fruit")));
  const portions = repeat(
    q.b,
    () => "<span>" + (q.a <= 20 ? fruits(d) : fruits(1) + " × " + d) + "</span>",
  );
  return `<div class="pond share">${q.a}こを ${q.b}にんで わけよう<div>${portions}</div>${rem ? "あまり " + fruits(rem) : ""}${show ? "<div>" + q.b + " × " + d + (rem ? " ＋ " + rem : "") + " = " + q.a + "</div>" : "ひとり なんこ？"}</div>`;
}
