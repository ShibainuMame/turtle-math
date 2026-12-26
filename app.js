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
    routes
      .map(
        ({ wallet, name }, r) =>
          `<span aria-label="${name} ${state[wallet]}まい">${token(r)}${state[wallet]}</span>`,
      )
      .join("") +
    "</div>" +
    btn("settings", icon("gear") + '<span class="sr">せってい</span>', "gear");
  $("#name").textContent = state.name;
}
function hungryNow() {
  return belly(state) < 3 && appetiteDue(belly(state));
}
let rumbleAfter = Date.now() + 120000;
function refreshMenu() {
  const old = state.friendship.menu;
  const menu = menuToday(state);
  if (old !== menu) save();
  return menu;
}
function home(message = "", mood = "", food = "", replay = false) {
  depart();
  document.body.classList.remove("away");
  page = "home";
  syncMusic();
  if (!message && !replay) message = talkAtHome();
  if (!food && !mood) mood = bellyMood(message);

  header();
  main.innerHTML = `<section class="home">${scenery()}
 <div class="meters"></div>
 <div class="pet"><div class="say">${message}</div>
 ${btn("pet", turtle(mood, state.wear) + '<span class="sr">なでる</span>', "turtle")}</div>
 ${btn("feed", icon("food") + "ごはん", "feed")}
 <nav>${["さんすう", "あそぶ", "ショップ", "もちもの", "きろく"].map((l, i) => btn(["learn", "fun", "shop", "bag", "log"][i], (i === 1 ? ballPic : icon(["learn", "fun", "shop", "bag", "log"][i])) + l)).join("")}</nav></section>`;
  meters();
  clearTimeout(timer);
  startPool(message, mood, food);
  if (!food && !replay) wonderVisit();
  if (state.returnedItems) {
    const count = state.returnedItems.length;
    const firstCategory = lookup(state.returnedItems[0]).cat;
    delete state.returnedItems;
    const note = document.createElement("dialog");
    note.className = "showcase";
    note.innerHTML = `<h2>すいそうを せいりしたよ</h2><p>はいりきらなかった ${count}こを<br>もちものに もどしたよ。</p><button>もちものを みる</button> <button>とじる</button>`;
    document.body.append(note);
    note.onclick = (e) => {
      if (e.target.tagName === "BUTTON") {
        const bag = e.target === note.querySelector("button");
        note.remove();
        if (bag) {
          cat = firstCategory;
          store(true);
        }
      }
    };
    if (note.showModal) note.showModal();
    else note.open = true;
    save();
  }
}
function panel(id, title, body, mood = "") {
  depart();
  document.body.classList.add("away");
  if (id !== "quiz" || page !== "quiz") stopVoice();
  page = id;
  clearTimeout(timer);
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
 <div class="player-setting">${btn("player", "よびかた　" + (player || "えらぶ"), "primary")}${btn("name", "かめの なまえ")}</div>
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
 <small class="release">かめさんの さんすうランド　Ver.0.6</small>
 <hr><p>おうちの ひとと いっしょに</p>
 <details class="parent"><summary>保護者用・穴埋めの割合</summary>通常の10問に含める割合です。特訓は常に全問です。<br>${[-1, 0, 2, 4, 5, 10].map((n) => btn("rate:" + n, n < 0 ? "おまかせ" : n * 10 + "%", state.blankRate === n ? "selected" : "")).join("")}</details>
 ${state.routes.every((p) => p.open === p.stats.length - 1) ? "すべての レベルが あいています" : btn("unlock", "全レベルを解放")}<br>
 ${btn("backup", "バックアップ")}${btn("restore", "ふくげん")}
 <input type="file" hidden accept=".json" id="file">
 <hr>${btn("reset", "データを けす")}`,
  );
  $("#file").onchange = (e) => restore(e.target.files[0]);
}
function report(data, names) {
  return ` <table class="report"><thead><tr><th>レベル</th><th>学習回数</th><th>初回正解<br>／全問</th><th>正解率</th><th>星</th><th>ベスト</th></tr></thead><tbody>
 ${names
   .map((name, i) => {
     if (!i) return "";
     const { rounds, stars, incomplete } = data.badges[i];
     const { count, first } = data.stats[i];
     return `<tr><td>${i}. ${name}</td><td>${rounds}${incomplete ? "※" : ""}</td><td>${first} / ${count}</td><td>${count ? ((100 * first) / count).toFixed(1) + "%" : "−"}</td><td>${stars}</td><td>${rounds ? personalBest(data, i) : "−"}</td></tr>`;
   })
   .join("")}</tbody></table>
`;
}
function log() {
  panel(
    "log",
    "きろく",
    `ぜんぶで ${state.total} まい ・ ごはん ${state.feeds} かい ・ なかよし Lv.${state.bond}
 ${routes
   .map(
     ({ name, stages }, r) =>
       "<h3>" +
       name +
       "</h3>" +
       report(
         state.routes[r],
         stages.map((t) => t?.[0]),
       ),
   )
   .join("")}
 ${state.stats.some((t) => t.count) ? "<h3>これまでの きろく</h3>" + report(state, levels) : ""}
 <small>ベストは10問中の初回正解数です。旧版では残っている直近の記録から集計します。<br>10問を終えると1回。初回正解が${gate.first}問以上で星1つ、星${gate.stars}つで次のレベルが開きます。<br>正解率は、途中で終えた分も含む全問のうち、初回に正解した割合です。</small>
 ${state.badges.some((b) => b.incomplete) ? "<small>※ 旧版の学習回数は、残っている記録で確認できる分のみです。</small>" : ""}`,
  );
}
function meters() {
  if (page !== "home") return;
  const menu = refreshMenu();
  const feed = $(".feed");
  feed.classList.toggle("hungry", belly(state) < 2);
  feed.title = "きょうの おすすめ　" + lookup(menu.id).name;
  if (feed.dataset.menu !== menu.id) {
    feed.dataset.menu = menu.id;
    feed.innerHTML = svg(itemArt(menu.id)) + "ごはん<small>おすすめ</small>";
  }

  const n = Math.ceil(full(state));
  $(".meters").innerHTML =
    `<div>おなか <progress value="${n}" max="100"></progress> ${n}%</div><div>${svg(heart)} ${titleAt(state.bond)} ${nextBenefit()}</div>`;
}
setInterval(() => {
  if (!document.hidden) updateMealBoard();
  if (document.hidden || page !== "home") return;
  meters();
  if (wonderScene || pool.activity || currentVoice || pool.food || pool.mode === "react") return;
  if (!pool.food && !pool.activity && !currentVoice && hungryNow()) {
    const text = address("pet", appetiteLine(belly(state)));
    respond(text, bellyMood(text));
  } else if (belly(state) < 2 && Date.now() >= rumbleAfter && Math.random() < 0.35) {
    effect("rumble");
    rumbleAfter = Date.now() + 300000;
  } else if (Math.random() < 0.45) react();
}, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateMealBoard();
  const away = visit();
  if (document.hidden || page !== "home") return;
  meters();
  if (away && !pool.food) return respond(address("welcome", pick(welcomes), true), "happy");
  if (!pool.food && !pool.activity && !currentVoice && hungryNow()) {
    const text = address("pet", appetiteLine(belly(state)));
    respond(text, bellyMood(text));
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
  if (a !== "pet" && (page !== "quiz" || !["key", "next"].includes(a))) effect("tap");
  const actions = {
    wonders: wonderBook,
    watch: () => replayWonder(v),
    listen: () => {
      const text = state.volume.voice ? pick(lines[v]) : "こえの おんりょうを あげてね";
      $("#sample").textContent = text;
      speak(text);
    },
    home: () => home(),
    pet: () => {
      if (pool.food || pool.ignoreTap > performance.now()) return;
      if (pool.activity === "stroke" && earnedPlay("stroke")) return;
      react(true);
    },
    fun: playMenu,
    activity: () => activity(v),
    toss,
    trick: () => doTrick(v),
    album,
    mail: () => letter(+v),
    read: () => readLetter(+v),
    shells: wardrobe,
    shell: () => wearShell(v),
    shopShell: () => {
      cat = shelf(v);
      store();
    },
    unlock: () => {
      if (confirm("保護者の方へ。全レベルを解放しますか？ 元には戻せません。")) {
        state.routes.forEach((p) => (p.open = p.stats.length - 1));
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
    player: playerScreen,
    preset: () => previewPlayer(+v),
    clearPlayer: () => {
      setPlayer("");
      playerScreen();
    },
    settings,
    log,
    backup,
    restore: () => $("#file").click(),
    reset: () => {
      if (
        confirm("ぜんぶの データを けしますか？") &&
        confirm("もとに もどせません。ほんとうに けしますか？")
      ) {
        setPlayer("");
        try {
          localStorage.removeItem(visitKey);
          localStorage.removeItem(chatKey);
          localStorage.removeItem(appetiteKey);
          appetiteDeck = {};
          deck = [];
          lastTalk = "";
          sinceName = 4;
          lastAction = "";
        } catch {}
        replaceData(fresh());
      }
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
      pay = state[routes[route].wallet] ? route : routes.findIndex((r) => state[r.wallet] > 0);
      if (pay < 0) pay = 0;
      store();
    },
    bag: () => {
      cat = 0;
      store(true);
    },
    feed: () => {
      if (!state[routes[pay].wallet])
        pay = Math.max(
          0,
          routes.findIndex((r) => state[r.wallet] > 0),
        );
      cat = 0;
      store(true);
    },
    cat: () => {
      cat = +v;
      store(page === "bag");
    },
    pay: () => {
      pay = +v;
      store(page === "bag");
    },
    preview: () => previewItem(v),
    friend: () => greetFriend(e.target.closest("button")),
    buy: () => buy(v),
    pickSide: () => showSides(v),
    leftSlot: () => setSide(0, v),
    rightSlot: () => setSide(1, v),
    use: () => use(v),
    learn: choose,
    level: () => {
      level = +v;
      table = 0;
      choose();
    },
    table: () => {
      table = +v;
      choose();
    },
    route: () => {
      if (page === "shop") training = false;
      selectRoute(+v);
    },
    picture: () => {
      pictures = !pictures;
      choose();
    },
    steps: () => {
      steps = !steps;
      choose();
    },
    rate: () => {
      state.blankRate = +v;
      save();
      settings();
      document.querySelector(".parent").open = true;
    },
    mode: () => {
      training = +v === 1;
      choose();
    },
    start: begin,
    key: () => enter(v),
    next: () => enter("OK"),
    hint: () => {
      game.help = true;
      renderQuestion(route === 1 && game.q.a <= 10 ? "いっしょに かぞえよう！" : hint());
    },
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
home(greeting());
if (!locked) save();
