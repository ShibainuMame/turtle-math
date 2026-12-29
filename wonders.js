// Stable IDs are also save keys. The order matches the triplets in voice.js.
const wonders = [
  ["whale", "おおきな クジラ", "ゆったりと うみを わたるよ。", "sea", 1, "wave", 1, 37],
  ["pod", "イルカの かぞく", "なかよく ならんで ジャンプ！", "sea", 0, "bounce", 3, 16],
  ["shoal", "おさかなの こうしん", "ちいさな なかまが すいすい。", "sea", 0, "play", 14, 6],
  ["parade", "クラゲの パレード", "やさしい あかりが ゆれるよ。", "sea", 1, "sway", 6, 11],
  ["manta", "そらとぶ マンタ", "おおきな ひれを ひらひら。", "sea", 0, "floaty", 1, 31],
  ["curtain", "ひかりの カーテン", "おひさまの ひかりが とどいたよ。", "sea", 0, "happy", 1, 79],
  ["shoot", "ながれぼし", "ひとすじの ほしに おねがい。", "night", 0, "wink", 1, 17],
  ["shower", "りゅうせいぐん", "つぎつぎに ほしが ながれるよ。", "night", 1, "starlight", 7, 12],
  ["saucer", "ちいさな ユーフォー", "うちゅうの ともだちが きたよ。", "night", 0, "twirl", 1, 19],
  ["veil", "オーロラ", "そらいっぱいに ひかりの おび。", "night", 1, "dance", 1, 85],
  ["petals", "はなびらの ゆき", "ももいろの はなびらが ふわり。", "wild", 0, "sway", 14, 5],
  ["wings", "ちょうちょの おさんぽ", "いろとりどりの はねが ぱたぱた。", "wild", 0, "wave", 6, 9],
  ["giant", "おおきな きょうりゅう", "ながい くびを のばして おさんぽ。", "wild", 1, "bounce", 1, 38],
  ["flies", "ホタルの あかり", "ちいさな ひかりが おどるよ。", "wild", 0, "floaty", 12, 5],
  ["fairy", "ようせいさん", "はねを ひろげて ひとっとび。", "tale", 1, "wave", 1, 18],
  ["dust", "まほうの あめ", "きんいろの つぶが ふってくるよ。", "tale", 0, "twirl", 13, 6],
  ["arch", "にじの はし", "そらに なないろの はしが かかるよ。", "tale", 0, "happy", 1, 74],
  ["glint", "きらきらの せかい", "あたりが ほしの ように かがやくよ。", "all", 0, "wink", 15, 6],
  ["foam", "にじの シャボンだま", "なないろの あわが うかぶよ。", "all", 1, "hearts", 12, 10],
  [
    "prismWhale",
    "にじいろの クジラ",
    "にじの うみから きた とくべつな おともだち。",
    "all",
    2,
    "rainbow",
    1,
    43,
  ],
].map(([id, name, info, theme, rank, mood, count, size], index) => ({
  id,
  name,
  info,
  theme,
  rank,
  mood,
  count,
  size,
  index,
}));
const wonderThemes = {
  sea: "lagoon deep night temple",
  night: "night space stars aurora sky festival",
  wild: "jungle prairie jurassic garden sakura enchanted",
  tale: "garden sakura enchanted sky dream festival temple",
};
function wonderCandidates(bg, rank) {
  return wonders.filter(
    (w) =>
      w.rank === rank &&
      (w.theme === "all" || (!bg ? w.theme === "sea" : wonderThemes[w.theme].split(" ").includes(bg))),
  );
}
function drawWonder(bg, random = Math.random) {
  if (random() >= 0.15) return null;
  const r = random(),
    choices = wonderCandidates(bg, r < 0.65 ? 0 : r < 0.95 ? 1 : 2);
  return choices[Math.floor(random() * choices.length)];
}
function checkDiscoveries(book, record, stamp, list=wonders) {
  if (!record(book)) throw Error("book");
  for (const [id, v] of Object.entries(book)) {
    if (
      !list.some((w) => w.id === id) ||
      !record(v) ||
      !natural(v.count) ||
      !v.count ||
      (v.last !== undefined && !stamp(v.last)) ||
      !stamp(v.first)
    )
      throw Error("discovery");
  }
}
const wonderTrial = false;
const wonderKey = storageKey + ".visitDraw";
let wonderWait, wonderEnd, wonderScene;
let wonderGuard;
function guardWonder(waiting) {
  if (!wonderGuard) {
    wonderGuard = document.createElement("div");
    wonderGuard.className = "wonderGuard";
    wonderGuard.innerHTML = '<div><span role="status"></span><button type="button" data-do="skipWonder">スキップ</button></div>';
    document.body.append(wonderGuard);
    for (const el of document.querySelectorAll("header,main")) el.setAttribute("inert", "");
  }
  wonderGuard.querySelector("span").textContent = waiting ? "もうすぐ なにか おこるよ！" : "ふしぎな できごと";
}
function skipWonder() {
  if (wonderScene) {
    stopVoice();
    resetPose(pool);
    pool.say.textContent = "また あそぼうね！";
  }
  stopWonder();
}
function stopWonder() {
  if (wonderGuard) {
    wonderGuard.remove();
    wonderGuard = null;
    for (const el of document.querySelectorAll("header,main")) el.removeAttribute("inert");
  }
  stopCue();
  clearTimeout(wonderWait);
  wonderWait = undefined;
  clearTimeout(wonderEnd);
  wonderScene?.remove();
  wonderScene = null;
}
// Consume both hits and misses. A lesson is eligible only on a direct return.
function claimLessonVisit(from, session) {
  if ((from !== "quiz" && from !== "result") || session?.answers !== 10 || session.wonderClaimed)
    return false;
  session.wonderClaimed = true;
  return true;
}
function wonderSpeaking() {
  return !!currentVoice || !!window.speechSynthesis?.speaking;
}
function scheduleWonder(callback, delay) {
  wonderWait = setTimeout(() => {
    wonderWait = undefined;
    callback();
  }, delay);
}
function wonderVisit(completed = false) {
  if (wonderTrial || pool?.activity || document.hidden || page !== "home" || locked || wonderScene || wonderWait != null)
    return;
  // A lesson replaces the ordinary roll on this return, without changing its clock.
  if (!completed) {
    const now = Date.now();
    try {
      const last = localStorage.getItem(wonderKey);
      if (last !== null && now - Number(last) < 1800000) return;
      localStorage.setItem(wonderKey, String(now));
    } catch {
      return;
    }
  }
  const bg = state.tank.find((id) => lookup(id).cat === 4);
  const w = drawWonder(bg);
  if (!w) return;
  guardWonder(true);
  const delay = 5000 + Math.random() * (completed ? 10000 : 25000);
  function waitForPraise() {
    if (completed && wonderSpeaking()) scheduleWonder(waitForPraise, 200);
    else scheduleWonder(() => showWonder(w), delay);
  }
  waitForPraise();
}
document.addEventListener("visibilitychange", () => (document.hidden ? stopWonder() : wonderVisit()));
window.addEventListener("pagehide", stopWonder);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) wonderVisit();
});
const wonderBags = new Map();
function wonderLine(w) {
  const key = storageKey + ".wonderTalk." + w.id;
  let bag = wonderBags.get(w.id);
  if (!bag) {
    try {
      const saved = localStorage.getItem(key);
      if (saved && /^[012]{1,3}$/.test(saved) && new Set(saved).size === saved.length) {
        bag = { last: Number(saved[0]), left: Array.from(saved.slice(1), Number) };
      }
    } catch {}
  }
  bag ??= { left: [] };
  if (!bag.left.length) {
    bag.left = shuffleTalk([0, 1, 2]);
    if (bag.left[0] === bag.last) bag.left.reverse();
  }
  bag.last = bag.left.shift();
  wonderBags.set(w.id, bag);
  try {
    localStorage.setItem(key, [bag.last, ...bag.left].join(""));
  } catch {}
  return address("pet", lines.wonder[w.index * 3 + bag.last]);
}
function showWonder(w, replay = false) {
  if (wonderScene) return;
  if (page !== "home" || !pool || document.hidden || pool.activity) return stopWonder();
  if ($("dialog[open]")) return scheduleWonder(() => showWonder(w, replay), 800);
  if (pool.food || (!replay && (wonderSpeaking() || pool.mode === "react"))) {
    scheduleWonder(() => showWonder(w, replay), 800);
    return;
  }
  guardWonder(false);
  const seconds = [7, 10, 13][w.rank];
  const el = (wonderScene = document.createElement("div"));
  el.className = "wonderScene tier" + w.rank;
  el.style.setProperty("--show", seconds + "s");
  el.innerHTML = wonderMotion(w, seconds);
  if (["glint", "foam", "petals", "dust"].includes(w.id)) pool.home.append(el);
  else $("#sea .reef").before(el);
  if (!replay) {
    const book = (state.friendship.discoveries ??= {});
    const row = (book[w.id] ??= { first: Date.now(), count: 0 });
    row.count++;
    save();
  }
  respond(wonderLine(w), w.mood);
  sceneSound(w.id);
  wonderEnd = setTimeout(stopWonder, seconds * 1000);
}
function replayWonder(id) {
  const w = wonders.find((e) => e.id === id);
  if (!w || (!wonderTrial && !state.friendship.discoveries?.[id])) return;
  home("", "", "", true);
  showWonder(w, true);
}
function wonderBook() {
  const book = state.friendship.discoveries || {};
  panel(
    "wonders",
    "ふしぎな できごと ずかん",
    "<p>" +
      (wonderTrial
        ? "おためし ・ ぜんぶ みられるよ"
        : "みつけたよ　" + Object.keys(book).length + " / " + wonders.length) +
      '</p><div class="wonderGrid">' +
      wonders
        .map((w) => {
          const d = book[w.id];
          if (!d && !wonderTrial)
            return '<article class="unknown">？<br><small>？？？</small></article>';
          return (
            '<article class="tier' +
            w.rank +
            '">' +
            wonderIcon(w) +
            "<strong>" +
            w.name +
            "</strong><small>" +
            w.info +
            "</small>" +
            (d
              ? "<small>はじめて " +
                new Date(d.first).toLocaleDateString("ja-JP") +
                " ・ " +
                d.count +
                "かい</small>"
              : "") +
            btn("watch:" + w.id, "みる", "primary") +
            "</article>"
          );
        })
        .join("") +
      "</div>" +
      btn("fun", "あそぶ に もどる"),
    "happy",
  );
}
const spectrum = ["#ff8fa5", "#ffb467", "#ffec7b", "#7ce4ab", "#72dffa", "#91a7ff", "#dda1ff"];
function wonderArt(id, i = 0) {
  const c = spectrum[i % 7],
    shine = path("M40 3Q43 36 73 40Q43 44 40 77Q37 44 7 40Q37 36 40 3", "#fff7a0", "white", 3);
  const eye = (x, y) =>
    oval(x, y, 3, 4, ink) + oval(x - 1, y - 1, 1, 1, "white") + oval(x + 4, y + 5, 3, 1.6, pink);
  switch (id) {
    case "whale":
    case "prismWhale":
      return (
        path("M24 22Q19 11 14 16M26 22Q29 10 35 14M25 20V10", "none", "#f5ffff", 3) +
        paint(
          "M5 46C4 18 38 15 50 34Q62 51 68 31Q57 28 59 19Q67 18 70 25Q74 17 79 21Q79 31 73 33Q75 62 34 64Q6 64 5 46",
          id === "whale" ? "#75bbe9" : "#bea4fa",
        ) +
        (id === "whale"
          ? oval(35, 29, 6, 2, "#abe6ff")
          : repeat(7, (j) =>
              path("M" + (29 + j * 3) + " " + (25 + j * 1.5) + "q4 8 0 16", "none", spectrum[j], 3),
            )) +
        path("M7 50Q36 56 63 51Q47 65 23 61Q11 59 7 50", "#fff8df") +
        eye(18, 40) +
        path("M7 47q3 4 7 0", "none", ink, 1.6) +
        paint("M32 49Q34 61 48 57L43 48", "#80cbee")
      );
    case "pod":
      return itemArt("dolphin");
    case "shoal":
      return (
        paint("M55 40L75 25V55Z", c) +
        oval(33, 40, 25, 15, c, 'stroke="#386779" stroke-width="3"') +
        eye(20, 37) +
        path("M37 28q6 12 0 24", "none", "white", 6)
      );
    case "parade":
      return oval(40, 40, 39, 39, "#fff9bd55") + itemArt(i % 2 ? "jelly" : "azure");
    case "manta":
      return (
        paint("M11 38L2 10Q30 16 38 27Q55 20 72 8Q67 39 45 47L49 73L38 49Q19 52 11 38", "#7997cd") +
        path("M20 37Q37 45 56 34Q38 58 20 37", "#d4faff") +
        eye(27, 32) +
        eye(46, 31)
      );
    case "curtain":
    case "veil":
      return repeat(7, (j) =>
        id === "curtain"
          ? path("M" + (25 + j * 7) + " 0l-25 70h9l19 -70Z", "#fffddc66")
          : path("M0 " + (19 + j * 3) + "q18 -17 40 0t40 0", "none", spectrum[j] + "aa", 5),
      );
    case "shoot":
    case "shower":
      return path("M18 58L78 1L32 63", "#fff9c0bb") + group("translate(0 32) scale(.6)", shine);
    case "saucer":
      return itemArt("ufo");
    case "wings":
      return (
        repeat(2, (j) =>
          group(
            j ? "translate(80 0) scale(-1 1)" : "translate(0 0)",
            paint("M40 40Q0 -12 7 27Q8 41 20 44Q4 70 29 62Q40 60 40 40", c) +
              oval(21, 29, 6, 6, "#fff7da"),
          ),
        ) + oval(40, 44, 4, 14, ink)
      );
    case "petals":
      return path("M40 69Q-8 33 28 10L38 19L50 9Q79 29 40 69", "#ffa8cd", "#fff3fa");
    case "giant":
      return (
        paint(
          "M14 26Q0 27 5 14Q10 5 22 11Q32 15 31 37Q54 32 60 50L77 43Q77 57 58 59L56 70H47V61H34L31 70H21Q15 59 19 47Z",
          "#96df9c",
        ) +
        eye(13, 16) +
        repeat(3, (j) => oval(31 + 9 * j, 45, 3, 3, "#fff4b8"))
      );
    case "flies":
      return (
        oval(40, 40, 39, 39, "#fffaa355") + oval(40, 40, 20, 20, "#fffcd0") + oval(40, 40, 9, 9, "white")
      );
    case "fairy":
      return (
        wonderArt("wings", 4) +
        paint("M40 33L23 64H57Z", "#ffabb5") +
        oval(40, 24, 17, 17, "#ffdb72") +
        oval(40, 28, 14, 12, "#fff0dc") +
        eye(34, 26) +
        eye(46, 26) +
        group("translate(54 1) scale(.32)", shine)
      );
    case "arch":
      return repeat(7, (j) =>
        path(
          "M" +
            (4 + j * 4) +
            " 56a" +
            (36 - j * 4) +
            " " +
            (36 - j * 4) +
            " 0 0 1 " +
            (72 - j * 8) +
            " 0",
          "none",
          spectrum[j],
          4.2,
        ),
      );
    case "foam":
      return (
        oval(40, 40, 34, 34, c + "55", 'stroke="white" stroke-width="3"') +
        repeat(7, (j) =>
          group("rotate(" + j * 51 + " 40 40)", path("M28 12Q40 7 52 12", "none", spectrum[j], 4)),
        ) +
        oval(27, 25, 7, 5, "white")
      );
    default:
      return shine;
  }
}
const wonderIcon = (w) => svg(wonderArt(w.id));
function wonderMotion(w, seconds) {
  const body = (id, n, size) =>
    repeat(n, (i) => {
      const mode = ["curtain", "arch", "veil", "glint", "flies"].includes(id)
        ? "glow"
        : id === "foam"
          ? "rise"
          : ["petals", "dust"].includes(id)
            ? "fall"
            : ["shoot", "shower"].includes(id)
              ? "streak"
              : "cross";
      const x = n === 1 ? 50 : 7 + ((i * 37) % 86),
        y = n === 1 ? 25 : 15 + ((i * 19) % 51);
      const delay = (i / n) * 0.48;
      return (
        '<span class="' +
        mode +
        '" style="--x:' +
        x +
        "%;--y:" +
        y +
        "%;--size:" +
        size +
        ";--delay:" +
        delay * seconds +
        "s;--span:" +
        (n === 1 ? 1 : 0.52) * seconds +
        's">' +
        svg(wonderArt(id, i)) +
        "</span>"
      );
    });
  return (
    body(w.id, w.count, w.size) +
    (w.rank ? body("glint", w.rank === 2 ? 14 : 5, 4) : "") +
    (w.rank === 2 ? body("foam", 7, 7) : "")
  );
}
