const $ = (s) => document.querySelector(s);
const main = $("main");
const btn = (action, label, cls = "") => `<button class="${cls}" data-do="${action}">${label}</button>`;
let state = load();
let page = "home",
  timer;
function header() {
  document.body.classList.toggle("still", !state.motion);
  $("header").innerHTML =
    btn(
      "name",
      '<span id="name"></span>' +
        icon("edit") +
        "<small>" +
        svg(heart) +
        " なかよし Lv." +
        state.bond +
        "</small>",
      "profile",
    ) +
    '<div class="balance">' +
    coin +
    state.coins +
    "</div>" +
    btn("settings", icon("gear") + '<span class="sr">せってい</span>', "gear");
  $("#name").textContent = state.name;
}
let hungerMentioned = false;
function hungryNow() {
  if (full(state) > 20) {
    hungerMentioned = false;
    return false;
  }
  if (hungerMentioned) return false;
  hungerMentioned = true;
  return true;
}
function home(message = "", mood = "", food = "") {
  depart();
  document.body.classList.remove("away");
  page = "home";
  syncMusic();
  if (!message) message = pick(hungryNow() ? lines.hungry : lines.home);

  header();
  main.innerHTML = `<section class="home">${scenery()}
 <div class="meters"></div>
 <div class="pet"><div class="say">${message}</div>
 ${btn("pet", turtle(mood, state.wear) + '<span class="sr">なでる</span>', "turtle")}</div>
 ${btn("feed", icon("food") + "ごはん", "feed")}
 <nav>${["さんすう", "ショップ", "もちもの", "きろく"].map((l, i) => btn(["learn", "shop", "bag", "log"][i], icon(["learn", "shop", "bag", "log"][i]) + l)).join("")}</nav></section>`;
  meters();
  clearTimeout(timer);
  startPool(message, mood, food);
}
function panel(id, title, body, mood = "") {
  depart();
  document.body.classList.add("away");
  page = id;
  clearTimeout(timer);
  stopVoice();
  syncMusic();
  header();
  main.innerHTML = `<section class="panel">
 <div class="heading">${btn("home", "‹ ホーム")}<h1>${title}</h1>${id === "quiz" ? "<span></span>" : turtle(mood, state.wear)}</div>
 ${body}</section>`;
}
function settings() {
  panel(
    "settings",
    "せってい",
    `
 ${btn("name", "なまえを かえる")}
 ${["music", "sound", "voice"].map((id, i) => `<div class="mix">${btn("toggle:" + id, ["BGM", "こうかおん", "こえ"][i] + (state[id] ? " ON" : " OFF"), state[id] ? "selected" : "")}<input aria-label="${id}" type="range" data-vol="${id}" value="${state.volume[id]}"><output>${state.volume[id]}%</output></div>`).join("")}
 <section class="audition">
 <small>かめさんの こえ　VOICEVOX:春歌ナナ</small>
 ${
   state.voice
     ? [
         ["yes", "よろこぶ"],
         ["retry", "おうえん"],
         ["cuddle", "あまえる"],
         ["hungry", "はらぺこ"],
         ["buy", "おれい"],
       ]
         .map(([key, label]) => btn("listen:" + key, label))
         .join("")
     : "<small>こえを ON にして おんりょうを あげてね</small>"
 }
 <div id="sample" role="status"></div></section>
 ${btn("motion", "うごき " + (state.motion ? "ON" : "OFF"))}
 <small class="release">かめさんの さんすうランド　β版 Ver.0.1</small>
 <hr><p>おうちの ひとと いっしょに</p>
 ${state.open === 8 ? "すべての レベルが あいています" : btn("unlock", "全レベルを解放")}<br>
 ${btn("backup", "バックアップ")}${btn("restore", "ふくげん")}
 <input type="file" hidden accept=".json" id="file">
 <hr>${btn("reset", "データを けす")}`,
  );
  $("#file").onchange = (e) => restore(e.target.files[0]);
}
function log() {
  panel(
    "log",
    "きろく",
    `ぜんぶで ${state.total} まい ・ ごはん ${state.feeds} かい ・ なかよし Lv.${state.bond}
 <table class="report"><thead><tr><th>レベル</th><th>学習回数</th><th>初回正解<br>／全問</th><th>正解率</th><th>星</th></tr></thead><tbody>
 ${levels
   .map((name, i) => {
     if (!i) return "";
     const { rounds, stars, incomplete } = state.badges[i];
     const { count, first } = state.stats[i];
     return `<tr><td>${i}. ${name}</td><td>${rounds}${incomplete ? "※" : ""}</td><td>${first} / ${count}</td><td>${count ? ((100 * first) / count).toFixed(1) + "%" : "−"}</td><td>${stars}</td></tr>`;
   })
   .join("")}</tbody></table>
 <small>10問を終えると1回。初回正解が${gate.first}問以上で星1つ、星${gate.stars}つで次のレベルが開きます。<br>正解率は、途中で終えた分も含む全問のうち、初回に正解した割合です。</small>
 ${state.badges.some((b) => b.incomplete) ? "<small>※ 旧版の学習回数は、残っている記録で確認できる分のみです。</small>" : ""}`,
  );
}
function meters() {
  if (page !== "home") return;
  if (full(state) > 20) hungerMentioned = false;
  const n = Math.ceil(full(state)),
    next = milestones[state.bond];
  $(".meters").innerHTML =
    `<div>おなか <progress value="${n}" max="100"></progress> ${n}%</div><div>${svg(heart)} ${next ? "あと " + (next - state.feeds) + "かいで Lv." + (state.bond + 1) : "なかよし MAX"}</div>`;
}
function react() {
  const [mood, text] = pick(moves.slice(0, state.bond + 2));
  respond(mood === "happy" ? pick(lines.cuddle) : text, mood);
}
setInterval(() => {
  if (document.hidden || page !== "home") return;
  meters();
  if (pool.food || pool.mode === "react") return;
  if (!pool.food && hungryNow()) {
    const text = pick(lines.hungry);
    $(".say").textContent = text;
    speak(text);
  } else if (Math.random() < 0.45) react();
}, 60000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden || page !== "home") return;
  meters();
  if (!pool.food && hungryNow()) {
    const text = pick(lines.hungry);
    $(".say").textContent = text;
    speak(text);
  }
});
document.oninput = (e) => {
  const id = e.target.dataset.vol;
  if (!id) return;
  state.volume[id] = +e.target.value;
  if (id === "voice") {
    if (!state.volume.voice) stopVoice();
    else if (currentVoice) currentVoice.volume = state.volume.voice / 100;
  }
  e.target.nextElementSibling.textContent = e.target.value + "%";
  syncMusic();
  save();
};
document.onclick = (e) => {
  const action = e.target.closest("button")?.dataset.do;
  if (!action) return;
  const [a, v] = action.split(":");
  effect("tap");
  const actions = {
    listen: () => {
      const text = state.volume.voice ? pick(lines[v]) : "こえの おんりょうを あげてね";
      $("#sample").textContent = text;
      speak(text);
    },
    home: () => home(),
    pet: () => {
      if (pool.food) return;
      state.love++;
      save();
      react();
    },
    unlock: () => {
      if (confirm("保護者の方へ。全レベルを解放しますか？ 元には戻せません。")) {
        state.open = 8;
        save();
        settings();
        effect("unlock");
      }
    },
    name: () => {
      const n = prompt("なまえを つけてね（12もじまで）", state.name)?.trim();
      if (n && n.length <= 12) {
        state.name = n;
        save();
        header();
      } else if (n) alert("12もじ までに してね");
    },
    settings,
    log,
    backup,
    restore: () => $("#file").click(),
    reset: () => {
      if (
        confirm("ぜんぶの データを けしますか？") &&
        confirm("もとに もどせません。ほんとうに けしますか？")
      )
        replaceData(fresh());
    },
    toggle: () => {
      state[v] = !state[v];
      save();
      settings();
      if (v === "sound") effect("yes");
    },
    motion: () => {
      state.motion = !state.motion;
      save();
      settings();
    },
    shop: () => {
      cat = 0;
      store();
    },
    bag: () => {
      cat = 0;
      store(true);
    },
    feed: () => {
      cat = 0;
      store(true);
    },
    cat: () => {
      cat = +v;
      store(page === "bag");
    },
    buy: () => buy(v),
    use: () => use(v),
    learn: choose,
    level: () => {
      level = +v;
      choose();
    },
    table: () => {
      table = +v;
      choose();
    },
    type: () => {
      type = v;
      choose();
    },
    steps: () => {
      steps = !steps;
      choose();
    },
    start: begin,
    key: () => enter(v),
    next: () => enter("OK"),
    hint: () => renderQuestion(hint()),
    field: () => {
      if (!game.done) {
        game.active = +v;
        renderQuestion("ここに かこう！");
      }
    },
  };
  actions[a]?.();
};
$("#sea").innerHTML =
  ocean() +
  repeat(
    2,
    (i) =>
      '<div class="school s' +
      i +
      '">' +
      svg(
        group("translate(0 14) scale(.78)", fish("gold")) +
          group("translate(72 0) scale(.55)", fish("gold")),
        125,
        85,
      ) +
      "</div>",
  ) +
  repeat(
    6,
    (i) =>
      '<div class="glint" style="left:' +
      [20, 31, 67, 74, 26, 64][i] +
      "%;top:" +
      [29, 54, 33, 55, 24, 60][i] +
      "%;animation-delay:-" +
      i +
      's">' +
      svg(path("M40 0Q43 38 75 40Q43 43 40 80Q37 43 5 40Q37 37 40 0", white)) +
      "</div>",
  );
home();
