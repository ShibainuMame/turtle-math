let miniMode = false;
const lastMini = new Map();
let training = false,
  mixed = false;
let level = 0,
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
        : l === trackData().open && l < course().length - 1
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
const trackData = () => (training ? lessonData(state).puzzles[route] : state.routes[route]);
const course = () => (training ? puzzleStages[route] : routes[route].stages);
const lessonKey = (l) => [route, Number(training), l].join("-");
function selectRoute(r) {
  route = r;
  level = table = 0;
  if (lessonData(state).puzzles[r].open < 2 || !state.blankRate) mixed = false;
  choose();
}
function rowStatus(i) {
  const data = lessonData(state);
  if (i > trackData().open) return "かぎ";
  if (!data.enabled) return "";
  const { left, seconds } = playStatus(data, lessonKey(i));
  return seconds
    ? "ひとやすみ " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
    : "あと " + left + "かい";
}
function choose(keep = false) {
  const scroll = keep ? $(".lessonList")?.scrollTop : 0;
  const stages = course(),
    p = trackData();
  const stage = stages[level],
    data = lessonData(state);
  const blocked = level > p.open;
  const rest = level && !blocked && playStatus(data, lessonKey(level)).seconds;
  const empty = stage?.[1] === 8 && !state.history.some((q) => q.op === routes[route].op);
  const disabled = !level || blocked || empty;
  const note = blocked
    ? "まえの レベルで ほしを 3つ あつめよう！"
    : empty
      ? "まずは ほかの レベルで あそぼう！"
      : rest
        ? studyLine("pausestudy")
        : level
          ? miniMode ? "3もんごに せいかいぶん ゲット！" : "ほしを 3つ あつめよう！"
          : "レベルを えらぼう！";
  const tabs = routes
    .map(({ name }, r) => btn("route:" + r, token(r) + name, r === route ? "selected" : ""))
    .join("");
  const cards = stages
    .map((s, i) => {
      if (!s) return "";
      const locked = i > p.open;
      const stars = repeat(3, (n) => starIcon(n < p.badges[i].stars));
      const status = rowStatus(i);
      return btn(
        "level:" + i,
        `<span class="lessonNumber">${i}</span><span class="lessonName">${s[0]}<small>${puzzleExample(i)}</small></span><span class="lessonGain">${locked ? lockIcon() : miniMode ? "" : stars}<small>${token(route)}${miniMode ? Math.floor(roundRates[s[2]] * .3) : roundRates[s[2]]}</small></span><span class="lessonState" data-left="${i}">${status}</span>`,
        (i === level ? "selected " : "") + (locked ? "sealed" : ""),
      );
    })
    .join("");
  const tables = stage?.[4];
  const options = disabled
    ? ""
    : (tables
        ? [0, ...tables]
            .map((n) => btn("table:" + n, n ? n + "の だん" : "ぜんぶ", n === table ? "selected" : ""))
            .join("")
        : "") +
      (!training && route === 1 && level === 2
        ? btn("picture", svg(fish("gold")) + (pictures ? "えを かくす" : "えを みる"), "picture")
        : "") +
      (stage[1] >= 3 && route < 2
        ? btn(
            "steps",
            (route ? "くりさがり" : "くりあがり") + "も " + (steps ? "かく" : "かかない"),
            steps ? "selected" : "",
          )
        : "");
  panel(
    "learn",
    '<div class="length-mode">'+btn("lengthMode:3","ちょこっと <span>3もん</span>",miniMode?"selected":"")+btn("lengthMode:10","いつもの <span>10もん</span>",miniMode?"":"selected")+'</div>',
    `
 <div class="routes">${tabs}</div>
 <div class="lessonModes">${btn("mode:0", "けいさん", training || mixed ? "" : "selected")}${btn("mode:1", "？ あなうめ", training ? "selected" : "")}${data.puzzles[route].open >= 2 && state.blankRate ? btn("mode:2", "まぜる", mixed ? "selected" : "") : ""}</div>
 <div class="launch"><div role="status"><strong>${level ? "Lv." + level + "　" + stage[0] : ""}</strong><small>${rest ? '<span class="pauseTime" data-left="' + level + '">' + rowStatus(level) + "</span>　" : ""}${note}</small></div>
 <button class="primary" data-do="${rest ? "rehearse" : "start"}" ${disabled ? "disabled" : ""}>${rest ? "れんしゅう<small>ごほうび なし</small>" : miniMode ? "3もん スタート" : "10もん スタート"}</button></div>
 <div class="lessonList">${options ? '<div class="lessonOptions">' + options + "</div>" : ""}${cards}</div>`,
  );
  document.body.classList.add("choosing");
  $(".lessonList").scrollTop = options ? 0 : scroll || 0;
  if (rest) speak(note);
  if (data.enabled) timer = setTimeout(tickChoices, 1000);
}
function puzzleExample(i) {
  if (!training) return "";
  return [
    [
      "",
      "3＋4＝？",
      "5＋？＝8",
      "？＋3＝9",
      "12＋？＝17",
      "18＋？＝23",
      "23＋？＝45",
      "27＋？＝53",
      "125＋？＝346",
    ],
    [
      "",
      "8−3＝？",
      "9−？＝4",
      "？−3＝6",
      "17−？＝12",
      "23−？＝18",
      "45−？＝23",
      "53−？＝27",
      "346−？＝125",
    ],
    ["", "2×4＝？", "5×？＝15", "？×2＝8", "3×？＝12", "？×4＝24", "7×？＝42", "？×9＝63", "？×8＝56"],
    ["", "8÷2＝？", "？÷2＝4", "？÷3＝5", "8÷？＝4", "？÷7＝6", "42÷？＝7", "？÷9＝8", "48÷？＝12"],
  ][route][i];
}
function tickChoices() {
  if (page !== "learn") return;
  for (const el of document.querySelectorAll("[data-left]")) {
    const i = +el.dataset.left,
      txt = rowStatus(i);
    if (i === level && el.textContent.startsWith("ひとやすみ") && !txt.startsWith("ひとやすみ"))
      return choose(true);
    if (txt !== el.textContent) el.textContent = txt;
  }
  timer = setTimeout(tickChoices, 1000);
}
function begin(rehearsal = false) {
  if (page !== "learn" || !level || level > trackData().open) return;
  const data = lessonData(state);
  if (Boolean(playStatus(data, lessonKey(level)).seconds) !== rehearsal) return choose(true);
  const list = training
    ? puzzleRound(route, level)
    : practiceRound(
        route,
        level,
        table,
        state.history,
        mixed ? state.blankRate : 0,
        data.puzzles[route].open,
      );
  if (list.length !== 10) return;
  const mini = miniMode;
  if (mini) {
    // Prefer different equations even when reviewing a very small pool.
    const unique = [...new Map(list.map(q=>[key(q),q])).values()];
    const last = lastMini.get(lessonKey(level)) || [];
    unique.sort((a,b) => Number(last.includes(key(a))) - Number(last.includes(key(b))));
    list.splice(0,10,...unique.concat(list).slice(0,3));
    lastMini.set(lessonKey(level),list.map(key));
  }
  // An interrupted set keeps its hint budget until the session ends.
  const hintKey = lessonKey(level) + (mini ? "-mini" : "") + (rehearsal ? "-practice" : "");
  const hintsLeft = mini ? (data.hints?.[hintKey] ?? 1) : trackData().badges[level].stars >= gate.stars
    ? (data.hints?.[hintKey] ?? 3) : null;
  const host = hosts[acceptedHost]?.[0] === route ? acceptedHost : null;
  game = { startedAt:Date.now(), suggested:voyageRoute(), mini, host: mini ? null : host, list, index: 0, ...newScore(), rehearsal, hintKey, hintsLeft, results: [] };
  question();
  effect("startQuiz");
}
let pictures = false;
function fishHint() {
  const { q, help, done } = game;
  const miss = game.miss && game.hintsLeft == null;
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
    if (steps && course()[level][1] >= 3 && c.out) fields.push({ i: i + 1, carry: true, expected: 1 });
  });
  if (!q.hole && remainder(q)) fields.push({ expected: answer(q) }, { expected: remainder(q) });
  Object.assign(game, { q, cols, fields, wrong: new Set(), passed: false, active: 0, input: "", help: false, miss: false, done: false });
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
  return `<div class="road" aria-label="${g.answers}もん できたよ">${repeat(g.list.length, (i) => `<span class="${i === g.index ? "current" : ""}">${starIcon(i < g.answers)}</span>`)}</div>${streak}`;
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
 ${done ? "" : (prompt || (cols.length && fields.every((f) => f.value == null) ? "みぎから かこう" : "")) + hintButton(game) + (game.wrong.size >= 3 ? btn("pass", "パス", "pass-question") : "")}
 </div><div class="pad">${done ? btn("next", index === game.list.length - 1 ? "けっかを みる" : "つぎへ", "primary wide") : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "消", "0", "OK"].map((k) => btn("key:" + k, k === "消" ? "けす" : k === "OK" ? "けってい" : k, k === "OK" ? "primary" : "")).join("")}</div></div>`,
  );
}
function hintButton({ hintsLeft, help }) {
  if (hintsLeft == null) return btn("hint", "ヒント");
  if (help) return btn("hint", "もういちど みる");
  if (!hintsLeft) return '<button disabled>ヒント おしまい</button>';
  return btn("hint", "ヒント あと" + hintsLeft + "かい");
}
function showHint() {
  if (page !== "quiz" || game.done) return;
  if (!game.help && game.hintsLeft != null) {
    if (game.hintsLeft <= 0) return;
    game.hintsLeft--;
    (lessonData(state).hints ??= {})[game.hintKey] = game.hintsLeft;
    save();
  }
  game.help = true;
  renderQuestion(route === 1 && game.q.a <= 10 ? "いっしょに かぞえよう！" : hint());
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
function explainPass(q) {
  const n = answer(q), r = remainder(q);
  if (q.hole) return "ぎゃくに かんがえよう。<br>" + inverse(q) + " = " + expectedNumber(q);
  if (q.op === "÷") return q.a + "こを " + q.b + "にんで わけると ひとり " + n +
    "こ。<br>" + q.b + " × " + n + (r ? " ＋ " + r : "") + " = " + q.a;
  if (q.op === "×") return q.a + "が " + q.b + "こ あるよ。<br>" +
    Array(q.b).fill(q.a).join(" ＋ ") + " = " + n;
  if (game.cols.length) {
    return "みぎから じゅんに みよう。<br>" + game.cols.map((c, i) => {
      const label = ["一", "十", "百"][i] + "の くらい　";
      if (q.op === "+") return label + c.a + " ＋ " + c.b + (c.incoming ? " ＋ 1" : "") +
        " = " + (c.d + 10*c.out) + (c.out ? "（1 くりあげ）" : "");
      return label + (c.out ? "10 かりて " : "") + (c.a + 10*c.out) +
        (c.incoming ? " − 1" : "") + " − " + c.b + " = " + c.d;
    }).join("<br>");
  }
  return q.a + "こから " + q.b + (q.op === "+" ? "こ ふえると " : "こ へると ") + n + "こだよ。";
}
function showPassAnswer(g) {
  const text = ["いっぱい がんばったね！", "ゆっくりで いいよ。",
    "いっしょに かんがえよ？"][g.index % 3];
  const q = g.q;
  g.input = String(expectedNumber(q));
  g.nextAt = performance.now() + 800;
  panel("quiz", trail(), `<div class="quiz"><div>
    <div class="coach">${turtle("cheer", state.wear)}<div role="status">${text}</div></div>
    <h2>こたえを みてみよう</h2>${flatEquation(g)}
    </div><div class="pass-note"><p>${explainPass(q)}</p>
    <button class="primary" data-do="next" disabled>つぎへ</button></div></div>`);
  const next = main.querySelector('[data-do="next"]');
  setTimeout(() => { next.disabled = false; }, 810);
  speak(text);
}
function passQuestion() {
  if (page !== "quiz" || game.done || game.wrong.size < 3 || performance.now() < game.passAt) return;
  settleQuestion(game, true);
}
function enter(k) {
  const g = game;
  if (page !== "quiz") return;
  if (g.done) {
    if (g.passed && performance.now() < g.nextAt) return;
    if (k === "OK" && ++g.index === g.list.length) results();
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
    if (g.wrong.size < 3) {
      g.wrong.add(fs.length ? fs.map(f => f.value).join(",") : Number(g.input));
      if (g.wrong.size === 3) g.passAt = performance.now() + 500;
    }
    g.active = 0;
    for (const f of fs) delete f.value;
    g.input = "";
    effect("retry");
    const text = address("retry", studyLine("retry"));
    renderQuestion(text);
    speak(text);
    return;
  }
  settleQuestion(g, false);
}
function settleQuestion(g, passed) {
  const earned = scoreAnswer(g, course()[level][2], passed);
  if (!earned) return;
  const { base, bonus, amount } = earned;
  g.results.push(
    key(g.q) +
      " = " +
      answer(g.q) +
      (remainder(g.q) ? " あまり " + remainder(g.q) : "") +
      (passed ? "　パス" : g.miss ? "　やりなおしで せいかい" : ""),
  );
  if (g.answers === g.list.length && state.lessons?.hints) {
    delete state.lessons.hints[g.hintKey];
    if (g.rehearsal) save();
  }
  if (g.rehearsal) {
    if (passed) return showPassAnswer(g);
    const text = studyLine("yes");
    renderQuestion(text);
    speak(text);
    effect("yes");
    return;
  }
  // Settle the short run together, including a final pass, to prevent restart farming.
  const credit = g.mini ? (g.answers === 3 ? g.base : 0) : amount;
  state[routes[route].wallet] += credit;
  state.total += credit;
  if (!passed) state.love++;
  if (!state.history.some((p) => key(p) === key(g.q)))
    state.history.push({ a: g.q.a, b: g.q.b, op: g.q.op });
  if (state.history.length > 2000) state.history.shift();
  const record = g.mini
    ? (treasure(state).stats[lessonKey(level)] ??= {count:0,first:0,passes:0,rounds:0})
    : trackData().stats[level];
  record.count++;
  if (passed) record.passes = (record.passes ?? 0) + 1;
  record.first += Number(!g.miss);
  if (g.answers === g.list.length) {
    stampLesson(g,record);
    visitPlace(g);
    lastAction = "lesson";
    g.bondUp = grow(state, "lesson", Date.now(), 1, g.mini);
    g.stepPrize = recentStep.get(state);
    (lessonData(state).lastPlayed ??= [0,0,0,0])[route] = Date.now();
    if (!g.mini) finishFullLesson(g);
    completeSession(lessonData(state), lessonKey(level), Date.now(), trackData().badges[level].stars >= gate.stars);
  }
  save();
  if (passed) return showPassAnswer(g);
  const scene = bonus ? "combo" : g.index === g.list.length - 2 ? "one" : "yes";
  const text = address(scene, studyLine(scene));
  renderQuestion(text + (base ? `<span class="pop"> ${token(route)} +${base}</span>` : ""), bonus);
  speak(text);
  effect(bonus ? "streak" + g.streak : "yes");
  if (!bonus && base) effect("coin", 0.23);
}
function finishFullLesson(g) {
    memory(state, "route" + route);
    if (g.perfect) memory(state, "perfect");
    const before = trackData().badges[level].stars;
    g.record = trackData().badges[level].rounds > 0 && g.first > personalBest(trackData(), level);
    g.unlocked = finishRound(trackData(), level, g.first);
    const stars = trackData().badges[level].stars;
    g.won = stars > before;
}
function results() {
  const g = game;
  if (g.rehearsal) {
    panel(
      "result",
      "れんしゅう おしまい！",
      `<h2>さいごまで がんばったね！</h2><p>${g.list.length}もんの うち はじめに ${g.first}もん せいかい</p>${btn("learn", "レベルを えらぶ", "primary")}<details><summary>こたえを みる</summary>${g.results.join("<br>")}</details>`,
      "happy",
    );
    effect("finishQuiz");
    speak(studyLine("finish"));
    return;
  }
  if (g.mini) return miniResults(g);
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
 ${journeyResult(g)}<p>スタンプ 1こ ゲット！　たからばこ ${stampLabel(treasure(state))}</p>
 <div class="bubble" role="status" id="praise"></div>
 ${g.unlocked ? `<div class="new-level">レベル ${trackData().open} ・ ${course()[trackData().open][0]}</div>` : ""}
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
  effect(g.perfect ? "perfect" : g.bondUp ? "bond" : g.unlocked ? "unlock" : "finishQuiz");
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
function learningAid({ q, help, miss, done, hintsLeft }) {
  if (done) return "";
  const show = help || (miss && hintsLeft == null);
  if (q.hole)
    return show
      ? '<div class="pond">' + puzzleHint(q) + "？ は " + inverse(q) + " で わかるよ</div>"
      : "";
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
function puzzleHint(q) {
  const d = answer(q);
  if (q.op === "×" || q.op === "÷") {
    const groups = q.op === "×" ? (q.hole === "a" ? q.b : q.a) : q.hole === "a" ? q.b : d;
    const per = q.op === "÷" && q.hole === "a" ? d : expectedNumber(q);
    if (groups * per > 30)
      return (
        '<div class="jumpLine">0 ├── ' +
        groups +
        " × " +
        (q.op === "÷" && q.hole === "a" ? d : "？") +
        " ──┤ " +
        (q.op === "×" ? d : q.hole === "a" ? "？" : q.a) +
        "</div>"
      );
    return (
      '<div class="sets">' +
      repeat(groups, () => "<span>" + repeat(per, () => svg(itemArt("fruit"))) + "</span>") +
      "</div>"
    );
  }
  const x = q.op === "+" ? (q.hole === "a" ? q.b : q.a) : d;
  const y = q.op === "+" ? d : q.a;
  const hidden = q.hole === "a" && q.op === "-";
  const distance = y - x;
  if (!distance) return '<div class="jumpLine">' + x + " から うごかないよ</div>";
  const ticks = distance <= 10 ? distance : 1;
  return (
    '<div class="jumpLine">' +
    x +
    "<span>＋" +
    (hidden ? q.b : "？") +
    " →" +
    svg(
      path("M4 6H156", "none", ink, 2) +
        repeat(ticks + 1, (i) => path("M" + (4 + (152 * i) / ticks) + " 1v10", "none", ink, 2)),
      160,
      12,
    ) +
    "</span>" +
    (hidden ? "？" : y) +
    "</div>"
  );
}
