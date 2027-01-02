const $ = (s) => document.querySelector(s);
const main = $("main");
const btn = (action, label, cls = "") => `<button class="${cls}" data-do="${action}">${label}</button>`;
let state = load();
let page = "home",
  timer;
function header() {
  $("header").classList.toggle("shopping", page === "shop");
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
  if (page === "shop") $("header").insertAdjacentHTML("beforeend", tankGauges());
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
function home(message = "", mood = "", food = "", replay = false, layout=state, activityMode=false) {
  acceptedHost = null;
  const completed = !replay && !food && claimLessonVisit(page==="atlas" && atlasReturn ? "result" : page, game);
  atlasReturn=false;
  // Let the current praise (including a name prefix) finish on the home screen.
  const finishing = completed && wonderSpeaking();
  if (finishing) message = $("#praise")?.textContent || "さいごまで がんばったね！";
  document.body.classList.remove("choosing");
  depart();
  document.body.classList.remove("away");
  page = "home";
  syncMusic();
  if (!message && !replay) message = talkAtHome();
  if (!food && !mood) mood = bellyMood(message);

  header();
  main.innerHTML = `<section class="home">${scenery(layout)}
 <div class="meters"></div>${!replay && !activityMode ? chestBadge() : ""}
 <div class="pet"><div class="say">${message}</div>
 ${btn("pet", turtle(mood, state.wear) + '<span class="sr">なでる</span>', "turtle")}</div>
 ${btn("feed", icon("food") + "ごはん", "feed")}
 <nav>${["さんすう<br>ぼうけん！", "あそぶ", "ショップ", "もちもの", "きろく"].map((l, i) => btn(["learn", "fun", "shop", "bag", "log"][i], (i === 1 ? ballPic : icon(["learn", "fun", "shop", "bag", "log"][i])) + (i ? l : "<span>"+l+"</span>"))).join("")}<div class="goals"></div></nav></section>`;
  meters();
  clearTimeout(timer);
  startPool(finishing ? "" : message, finishing ? "" : mood, food);
  if (!food && !replay && !activityMode) wonderVisit(completed);
  if (!replay) planSecret();
  if (!replay && !activityMode) planAdventure();
  if (completed) {
    playCheerUntil = 0;
    if (game.host) welcomeBack(game.host);
    else queueCheer(lessonCheer(game));
  }
  else if (!replay && !food && !activityMode && playCheerUntil > Date.now()) {
    playCheerUntil = 0;
    queueCheer("bondCheer");
  }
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
  if (id !== "learn") acceptedHost = null;
  document.body.classList.remove("choosing");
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
  const prefs = lessonData(state);
  panel(
    "settings",
    "せってい",
    `
 <div class="player-setting">${btn("player", "よびかた　" + (player || "えらぶ"), "primary")}${btn("name", "かめの なまえ")}</div>
 ${["music", "sound", "voice"].map((id, i) => `<div class="mix">${btn("toggle:" + id, ["BGM", "こうかおん", "こえ"][i] + (state[id] ? " ON" : " OFF"), state[id] ? "selected" : "")}<input aria-label="${id}" type="range" data-vol="${id}" value="${state.volume[id]}"><output>${state.volume[id]}%</output></div>`).join("")}
 ${naturePanel()}
 ${songPanel()}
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
 <small class="release">かめさんの さんすうランド　Ver.0.9.1「ぼうけんのおはなし」</small>
 <hr><p>おうちの ひとと いっしょに</p>
 <details class="parent"><summary>保護者用・穴埋めの割合</summary>「まぜる」で通常の10問に含める上限です。解放済みの穴埋めの範囲だけ出題します。0％なら通常計算のみです。<br>${[-1, 0, 2, 4, 5, 10].map((n) => btn("rate:" + n, n < 0 ? "おまかせ" : n * 10 + "%", state.blankRate === n ? "selected" : "")).join("")}</details>
 <details class="parent"><summary>保護者用・算数のお誘い</summary>
 ${["なし", "ふつう", "ひかえめ"].map((t,i)=>btn("invitePace:"+i,t,(prefs.invitePace ?? 1)===i?"selected":"")).join("")}</details>
 <details class="parent"><summary>保護者用・ひとやすみ</summary>
 <label><input type="checkbox" id="useBreak" ${prefs.enabled ? "checked" : ""}>インターバルを使う</label><br>
 <label>完了回数 <input id="times" type="number" min="1" max="99" value="${prefs.limit}"> 回</label>
 <label>休憩時間 <input id="minutes" type="number" min="1" max="1440" value="${prefs.minutes}"> 分</label><br>
 星3つのレベルは、設定回数に達すると最低60分休みます。<br>
 ${btn("applyBreak", "保存する", "primary")}<p id="breakResult" role="status"></p></details>
 ${[...state.routes, ...prefs.puzzles].every((p) => p.open === p.stats.length - 1) ? "すべての レベルが あいています" : btn("unlock", "全レベルを解放")}<br>
 ${btn("backup", "バックアップ")}${btn("restore", "ふくげん")}
 <input type="file" hidden accept=".json" id="file">
 <hr>${btn("reset", "データを けす")}`,
  );
  updateSongPanel();
  $("#file").onchange = (e) => restore(e.target.files[0]);
}
function report(data, names) {
  return ` <table class="report"><thead><tr><th>レベル</th><th>学習回数</th><th>初回正解<br>／全問</th><th>正解率</th><th>パス</th><th>星</th><th>ベスト</th></tr></thead><tbody>
 ${names
   .map((name, i) => {
     if (!i) return "";
     const { rounds, stars, incomplete } = data.badges[i];
     const { count, first } = data.stats[i];
     return `<tr><td>${i}. ${name}</td><td>${rounds}${incomplete ? "※" : ""}</td><td>${first} / ${count}</td><td>${count ? ((100 * first) / count).toFixed(1) + "%" : "−"}</td><td>${data.stats[i].passes ?? 0}</td><td>${stars}</td><td>${rounds ? personalBest(data, i) : "−"}</td></tr>`;
   })
   .join("")}</tbody></table>
`;
}
function log() {
  panel(
    "log",
    "きろく",
    `ぜんぶで ${state.total} まい ・ ごはん ${state.feeds} かい ・ なかよし Lv.${state.bond}
 ${miniReport()}
 ${routes
   .map(
     ({ name, stages }, r) =>
       "<h3>" +
       name +
       "</h3>" +
       report(
         state.routes[r],
         stages.map((t) => t?.[0]),
       ) +
       "<h3>" +
       name +
       "・あなうめ</h3>" +
       report(
         lessonData(state).puzzles[r],
         puzzleStages[r].map((t) => t?.[0]),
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
  if (secretScene || wonderGuard || pool.activity || currentVoice || pool.food || pool.mode === "react") return;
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
  updateSongPanel();
  save();
};
document.onclick = (e) => {
  const action = e.target.closest("button")?.dataset.do;
  if (!action || (wonderGuard && action !== "skipWonder")) return;
  const [a, v] = action.split(":");
  if (
    !["narrate", "visit", "friend", "preview", "nature", "song", "start", "rehearse", "pet"].includes(a) &&
    (page !== "quiz" || !["key", "next"].includes(a))
  )
    effect("tap");
  const actions = {
    chest: chestPage,
    openChest,
    prizeBag: () => {
      cat = lookup(v).cat;
      store(true);
      $('[data-do="use:'+v+'"]')?.scrollIntoView({block:"center"});
    },
    lengthMode: () => {
      miniMode = v === "3";
      choose(true);
    },
    invitePace: () => {
      lessonData(state).invitePace = +v;
      nextInvite = 0;
      save();
      document.querySelectorAll('[data-do^="invitePace:"]').forEach(el =>
        el.classList.toggle("selected", el.dataset.do === action));
    },
    wish: () => toggleWish(v),
    goal: () => openGoal(v),
    later: () => drawGoals(),
    atlas: () => showAtlas(v==="" || v==null ? undefined : +v),
    visit: () => { showAtlas(worldAt(+v),+v); openStory(+v); },
    narrate: () => openStory(+v),
    adventure: () => startAdventure(+v),
    goalShop: () => {
      cat = shelf(v);
      pay = goalFor(v).richest;
      store();
      $('[data-do="preview:'+v+'"]')?.scrollIntoView({block:"center"});
    },
    secrets: secretBook,
    keepsakes: giftBook,
    skipWonder,
    skipSecret: interruptSecret,
    secret: ()=>replaySecret(v),
    wonders: wonderBook,
    watch: () => replayWonder(v),
    nature: () => {
      silenceNature();
      const status = $("#natureStatus");
      status.textContent = v === "stop" ? "" : !audio ? "おとが でないよ" : state.volume.ambient ? soundNames[v] : "おんりょうを あげてね";
      if (v !== "stop") playNature(+v, "preview");
    },
    song: () => {
      previewSong = v;
      stopVoice();
      syncMusic();
      updateSongPanel();
    },
    listen: () => {
      const text = state.volume.voice ? pick(lines[v]) : "こえの おんりょうを あげてね";
      $("#sample").textContent = text;
      speak(text);
    },
    home: () => home(),
    pet: () => {
      if (secretScene?.s.ride) { interruptSecret(); if (page !== "home") return; }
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
        [...state.routes, ...lessonData(state).puzzles].forEach((p) => (p.open = p.stats.length - 1));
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
      if (v === "music" && previewSong === "silent") previewSong = null;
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
    applyBreak: () => {
      const a = $("#times"),
        b = $("#minutes");
      if (!a.value || !b.value || !a.checkValidity() || !b.checkValidity()) {
        $("#breakResult").textContent = "回数は1〜99、時間は1〜1440分の整数で入力してください。";
        return;
      }
      updateInterval(lessonData(state), +a.value, +b.value, $("#useBreak").checked);
      save();
      $("#breakResult").textContent = "設定を反映しました。";
    },
    learn: () => {
      if (page !== "result") miniMode = false;
      if (page !== "result") {
        training = mixed = false;
        level = table = 0;
      }
      choose();
    },
    level: () => {
      level = +v;
      table = 0;
      choose(true);
    },
    table: () => {
      table = +v;
      choose(true);
    },
    route: () => {
      if (page === "shop") training = mixed = false;
      selectRoute(+v);
    },
    picture: () => {
      pictures = !pictures;
      choose(true);
    },
    steps: () => {
      steps = !steps;
      choose(true);
    },
    rate: () => {
      state.blankRate = +v;
      save();
      settings();
      document.querySelector(".parent").open = true;
    },
    mode: () => {
      training = +v === 1;
      mixed = +v === 2;
      selectRoute(route);
    },
    start: () => begin(),
    rehearse: () => begin(true),
    key: () => enter(v),
    next: () => enter("OK"),
    hint: showHint,
    pass: passQuestion,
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
