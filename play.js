// The remaining cards survive context changes. A change of time or level only
// affects eligibility; it does not restart the deck.
const tricks = [
  ["happy", "にっこり", 1],
  ["near", "こっちへ", 1],
  ["hearts", "ハート", 1],
  ["wink", "ウインク", 2],
  ["wave", "てを ふる", 2],
  ["twirl", "くるくる", 3],
  ["bounce", "ジャンプ", 4],
  ["sway", "ゆらゆら", 6],
  ["dance", "ダンス", 7],
  ["skip", "ステップ", 8],
  ["floaty", "ふわふわ", 9],
  ["party", "おいわい", 10],
  ["flip", "バクちゅう", 15],
  ["starlight", "ほしのダンス", 25],
  ["rainbow", "にじの まい", 30],
];
function availableTalk(l, hour, hungry, named) {
  const offset = hour < 5 || hour >= 18 ? 10 : hour < 11 ? 0 : 5;
  return [
    ...lines.daily,
    ...lines.snuggle,
    ...lines.silly,
    ...lines.study,
    ...lines.close.slice(0, l),
    ...lines.clock.slice(offset, offset + 5),
    ...(named ? lines.pal : []),
    ...(hungry ? lines.hungry : []),
  ];
}
function shuffleDeck() {
  const deck = [...availableTalk(30, 9, true, true), ...lines.clock.slice(5)];
  return shuffleTalk(deck);
}
function shuffleTalk(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
let deck = [],
  lastTalk = "",
  sinceName = 4,
  lastAction = "",
  lastTap = -Infinity;
// Store only catalogue indices, never a rendered name or a sentence containing one.
const chatKey = "turtleMath.deck";
const allTalk = [...availableTalk(30, 9, true, true), ...lines.clock.slice(5)];
function restoreDeck() {
  try {
    const saved = JSON.parse(localStorage.getItem(chatKey));
    if (
      saved?.size !== allTalk.length ||
      !Array.isArray(saved.left) ||
      new Set(saved.left).size !== saved.left.length ||
      !saved.left.every((i) => Number.isInteger(i) && allTalk[i])
    )
      return;
    deck = saved.left.map((i) => allTalk[i]);
    lastTalk = allTalk[saved.last] || "";
    sinceName = Number.isInteger(saved.gap) ? saved.gap : 4;
  } catch {}
}
restoreDeck();
function nextTalk(available, preferred = []) {
  const allowed = new Set(available);
  if (!deck.some((t) => allowed.has(t))) deck = shuffleDeck();
  const rest = deck.filter((t) => allowed.has(t) && t !== lastTalk);
  const ordinary = rest.filter((t) => !lines.pal.includes(t));
  const named = rest.filter((t) => lines.pal.includes(t));
  const focus = ordinary.find((t) => preferred.includes(t));
  const text = focus || (sinceName >= 4 && named[0]) || ordinary[0] || named[0] || available[0];
  deck.splice(deck.indexOf(text), 1);
  lastTalk = text;
  sinceName = lines.pal.includes(text) ? 0 : sinceName + 1;
  try {
    localStorage.setItem(
      chatKey,
      JSON.stringify({
        size: allTalk.length,
        left: deck.map((t) => allTalk.indexOf(t)),
        last: allTalk.indexOf(text),
        gap: sinceName,
      }),
    );
  } catch {}
  return text;
}
// Keep the five shuffle bags independent from the everyday conversation deck.
const appetiteKey = chatKey + ".appetite";
let appetiteDeck = {};
try {
  appetiteDeck = JSON.parse(localStorage.getItem(appetiteKey)) || {};
} catch {}
function appetiteChoices(band) {
  const group = lines[bellyModes[band]];
  return band === 1 ? [...group, ...lines.hungry] : group;
}
function appetiteLine(band) {
  const choices = appetiteChoices(band);
  const previous = appetiteDeck[band];
  let left = previous?.left;
  if (
    !Array.isArray(left) ||
    !left.length ||
    !left.every((n) => Number.isInteger(n) && choices[n]) ||
    new Set(left).size !== left.length
  ) {
    left = shuffleTalk(choices.map((_, i) => i));
    if (left[0] === previous?.last) left.push(left.shift());
  }
  const last = left.shift();
  appetiteDeck[band] = { left, last };
  appetiteDeck.spoke = Date.now();
  appetiteDeck.band = band;
  try {
    localStorage.setItem(appetiteKey, JSON.stringify(appetiteDeck));
  } catch {}
  return choices[last];
}
function appetiteDue(band, now = Date.now()) {
  const elapsed = now - (appetiteDeck.spoke || 0);
  return elapsed < 0 || elapsed >= (band < 3 ? 600000 : 90000);
}
function bellyMood(text) {
  const band = belly(state);
  return appetiteChoices(band).some((line) => text.endsWith(line))
    ? ["eat", "sway", "wink", "wave", "happy"][band]
    : "";
}
function talkAtHome() {
  const band = belly(state);
  if (!lastAction && appetiteDue(band)) return address("pet", appetiteLine(band));

  const h = new Date().getHours();
  const context = { lesson: lines.study, meal: lines.snuggle, ball: lines.silly, stroke: lines.snuggle };
  const text = nextTalk(
    availableTalk(state.bond, h, false, !!player),
    context[lastAction] || (!lastTalk || deck.length % 9 === 0 ? lines.clock : []),
  );
  lastAction = "";
  return lines.pal.includes(text) ? address("pet", text, true) : text;
}
function react(tapped = false) {
  if (!pool || pool.food || pool.chasing) return;
  if (currentVoice || window.speechSynthesis?.speaking || performance.now() - lastTap < 550) {
    if (tapped) {
      if (pool.mode !== "react") {
        pool.greeting = !!player && pool.say.textContent.startsWith(player);
        pool.fromX = pose.x;
        pool.fromY = pose.y;
        pool.mode = "react";
        pool.elapsed = 0;
        if (!state.motion) {
          clearTimeout(timer);
          timer = setTimeout(() => resetPose(pool), 3600);
        }
      }
      setFace(pick(["happy", "play", ...(state.bond >= 2 ? ["wink"] : [])]));
      spark("hearts");
    }
    return;
  }
  lastTap = performance.now();
  const [mood] = pick(tricks.filter((t) => t[2] <= state.bond));
  const text = talkAtHome();
  respond(text, bellyMood(text) || mood);
}
function spark(mood) {
  if (!pool) return;
  pool.pet.querySelector(".sparks")?.remove();
  const mark =
    mood === "rainbow" ? arch() : mood === "starlight" || mood === "party" ? itemArt("star") : heart;
  const el = document.createElement("div");
  el.className = "sparks " + mood;
  el.innerHTML = repeat(mood === "rainbow" ? 1 : 3, () => svg(mark));
  pool.pet.append(el);
  setTimeout(() => el.remove(), 1450);
}
const bondMessage = (l) => (tankLimit(l) > tankLimit(l - 1) ? lines.room[0] : lines.close[l - 1]);
function unlockMessage(l) {
  const goodsNews = [...catalog.values()]
    .filter((i) => i.level === l && i.price != null)
    .map((i) => i.name);
  return `<div class="friend-level">なかよし Lv.${l}！<div>${benefit(l)}</div>${tankLimit(l) > tankLimit(l - 1) ? `<strong class="roomUp">${lines.room[0]}<br>それぞれ ${tankLimit(l)}ポイント！</strong>` : ""}${goodsNews.length ? "<small>おみせに とうじょう　" + goodsNews.join("・") + "</small>" : ""}</div>`;
}
function cheerLevel() {
  const l = state.bond;
  header();
  meters();
  $(".award")?.remove();
  pool.home.insertAdjacentHTML("beforeend", '<div class="award">' + unlockMessage(l) + "</div>");
  effect("bond");
  respond(address("bond", bondMessage(l), true), l === 30 ? "rainbow" : "party");
}
function stepAward(event) {
  const picture = event.gift
    ? svg(itemArt(event.gift))
    : event.stage === 1
      ? svg(heart)
      : starIcon(true);
  return `<div class="friend-level tinyPrize">${picture}${event.title}</div>`;
}
function cheerStep(event) {
  $(".award")?.remove();
  pool.home.insertAdjacentHTML("beforeend", '<div class="award">' + stepAward(event) + "</div>");
  effect("yes");
  respond(lines.step[event.line], ["", "hearts", "party", "starlight"][event.stage]);
}
function earnedPlay(action) {
  lastAction = action;
  const before = points(state);
  const up = grow(state, action);
  if (before !== points(state)) {
    save();
    meters();
  }
  if (up) {
    cheerLevel();
    playCheerUntil = Date.now() + 120000;
  }
  else if (recentStep.has(state)) {
    cheerStep(recentStep.get(state));
    return true;
  }
  return up;
}
function playMenu() {
  const l = state.bond;
  const choices = tricks
    .filter((t) => t[2] <= l)
    .map(([m, n]) => btn("trick:" + m, n))
    .join("");
  panel(
    "fun",
    "あそぶ",
    `
 <section class="buddy"><div>${svg(heart)} なかよし Lv.${l}　${titleAt(l)}</div>${nextBenefit(true)}</section>
 <div class="fun-grid">${btn("activity:stroke", svg(heart) + "なでなで")}
 ${l >= 5 ? btn("activity:ball", ballPic + "ボール") : "<button disabled>" + lockIcon() + "ボール Lv.5</button>"}
 ${btn("shells", shellIcon(state.friendship.shell) + "こうら")}
 ${l >= 3 ? btn("album", icon("log") + "アルバム") : "<button disabled>" + lockIcon() + "アルバム Lv.3</button>"}</div>
 ${btn("wonders", "ふしぎな できごと ずかん", "primary")}
 ${btn("secrets","ひみつの くみあわせ","primary")}
 <h3>かめさんの わざ</h3><div class="tricks">${choices}</div>`,
    "happy",
  );
}
function nextBenefit(details = false) {
  const l = state.bond;
  if (l === 30) return "<small>なかよし まんてん！</small>";
  const start = milestones[l - 1],
    end = milestones[l];
  const n = points(state);
  const progressBar = `<progress max="${end - start}" value="${n - start}"></progress>`;
  const goal = `<small>あと ${end - n}こで　${benefit(l + 1)}</small>`;
  if (!details || l < 10) return progressBar + goal;
  const steps = [1, 2, 3]
    .map((stage) => {
      const event = stepEvent(l, stage);
      const done = stepAt(l, n) >= stage;
      const remaining = Math.ceil(((end - start) * stage) / 4) - (n - start);
      const picture = event.gift ? svg(itemArt(event.gift)) : stage === 1 ? svg(heart) : starIcon(true);
      return `<span class="${done ? "passed" : ""}">${picture}<small>${done ? "とおったよ" : "あと " + remaining + "こ"}</small></span>`;
    })
    .join("");
  return `<div class="heartTrack">${progressBar}<div>${steps}</div></div>Lv.${l + 1}　${goal}`;
}
const ballPic = svg(
  circle(40, 40, 34, "#ffd366") +
    paint("M18 14Q63 30 62 66Q83 44 66 19Q43 -3 18 14", "#ff87a0") +
    paint("M7 32Q47 28 49 73Q6 78 7 32", "#7bddf1") +
    circle(35, 33, 7, white),
);
function doTrick(mood) {
  if (!tricks.some(([id, , n]) => id === mood && n <= state.bond)) return;
  const text = moves.find(([id]) => id === mood)?.[1] || talkAtHome();
  home(text, mood);
}
function activity(mode) {
  if (mode === "ball" && state.bond < 5) return;
  home(mode === "ball" ? "ボールを おしてね" : "あたまや こうらを なでてね", "", "", false, state, true);
  const p = pool;
  p.activity = mode;
  p.mode = "waiting";
  p.home.querySelector(".feed").outerHTML = btn("fun", "もどる", "feed leave-game");
  p.home.classList.add("playing");
  if (mode === "ball") {
    p.home.insertAdjacentHTML(
      "beforeend",
      btn("toss", ballPic + '<span class="sr">ボール</span>', "ball"),
    );
    p.ball = $(".ball");
    placeBall(p);
  }
  fitPool();
}
function placeBall(p) {
  p.target = { x: pose.x < 0.5 ? 0.96 : 0.04, y: 0.15 + Math.random() * 0.7 };
  p.ball.disabled = false;
  positionBall(p);
}
function positionBall(p) {
  const { x, y } = p.target;
  const dir = x < 0.5 ? -1 : 1;
  p.ball.style.left = p.left + x * p.width + dir * p.size * 0.25 + "px";
  p.ball.style.top = p.top + y * p.height + "px";
}
function toss() {
  const p = pool;
  if (!p?.ball || p.chasing || p.ball.disabled) return;
  clearTimeout(timer);
  p.chasing = true;
  p.ball.disabled = true;
  p.ball.classList.remove("caught");
  p.pet.className = "pet";
  p.zoom = 1;
  setFace("cheer");
  p.say.textContent = "まて まて〜！";
  swimTo(p, p.target.x, p.target.y, 1.3);
  if (!state.motion) {
    Object.assign(pose, p.goal);
    p.turn = null;
    drawSwimmer(p);
    catchBall(p);
  }
}
function catchBall(p) {
  p.chasing = false;
  effect("yes");
  if (!earnedPlay("ball")) {
    react(true);
    setFace("happy");
  }
  if (p.mode === "travel") {
    p.mode = "waiting";
    p.say.textContent = "つかまえた！";
    setFace("happy");
  }
  spark("hearts");
  p.ball.classList.add("caught");
  setTimeout(() => {
    if (pool === p) {
      p.ball.classList.remove("caught");
      placeBall(p);
    }
  }, 450);
}
function bindStrokes(p) {
  let stroke = null;
  p.body.onpointerdown = (e) => {
    if (p.food || p.chasing || !e.isPrimary) return;
    p.body.setPointerCapture(e.pointerId);
    stroke = { x: e.clientX, y: e.clientY, distance: 0 };
  };
  p.body.onpointermove = (e) => {
    if (!stroke || !e.isPrimary || p !== pool || stroke.earned) return;
    stroke.distance += Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y);
    stroke.x = e.clientX;
    stroke.y = e.clientY;
    if (stroke.distance < 26) return;
    stroke.earned = true;
    if (!earnedPlay("stroke")) {
      react(true);
      setFace("happy");
      spark("hearts");
    }
  };
  p.body.onpointerup = p.body.onpointercancel = () => {
    if (stroke?.earned) p.ignoreTap = performance.now() + 300;
    stroke = null;
  };
}

function wardrobe() {
  const cards = Object.entries(shellStyles)
    .map(([id, [name, l]]) => {
      const owned = shellOwned(state, id);
      const body = turtle("happy", state.wear, id) + name;
      if (owned)
        return btn(
          "shell:" + id,
          body + (state.friendship.shell === id ? "<small>つかってる</small>" : ""),
          state.friendship.shell === id ? "selected" : "",
        );
      if (lookup(id)?.journey) return btn("atlas:2",body+"<small>ぼうけん</small>");
      if (lookup(id)?.chest) return btn("chest",body+"<small>たからばこ</small>");
      if (l) return "<button disabled>" + body + "<small>なかよし Lv." + l + "</small></button>";
      return btn("shopShell:" + id, body + "<small>" + themes[shelf(id)] + " の おみせへ</small>");
    })
    .join("");
  panel("shells", "こうら", btn("fun", "あそぶ へ") + '<div class="suits">' + cards + "</div>");
}
function wearShell(id) {
  if (!shellOwned(state, id)) return;
  if (state.friendship.shell !== id) memory(state, "dress");
  state.friendship.shell = id;
  save();
  home(pick(lines.dress.slice(1)), "happy");
}
function eventTitle(k) {
  if (k === "gourmet") return "もぐもぐ はかせ";
  if (k.startsWith("taste_")) return "はじめての " + lookup(k.slice(6)).name;
  if (k.startsWith("step")) {
    const [lv, stage] = k.slice(4).split("_").map(Number);
    return "Lv." + lv + "　" + stepEvent(lv, stage).title;
  }
  if (k.startsWith("level")) return "なかよし Lv." + k.slice(5);
  if (k.startsWith("mail")) return "おてがみ Lv." + k.slice(4);
  if (k.startsWith("route")) return routes[+k.slice(5)].name + "　はじめての ゴール";
  return events[k];
}
function album() {
  if (state.bond < 3) return;
  const f = state.friendship;
  const inbox = letters
    .filter((n) => Object.hasOwn(f.log, "mail" + n))
    .map((n) => btn("mail:" + n, "おてがみ " + n))
    .join("");
  const rows = Object.entries(f.log)
    .concat((state.lessons?.journey?.visits || []).map((v,i)=>["voyage_"+i,v.at]))
    .concat((state.lessons?.treasure?.dates || []).map((date,i)=>["chest_"+i,date]))
    .concat(Object.entries(f.discoveries || {}).map(([id, d]) => ["wonder_" + id, d.first]))
    .concat(Object.entries(f.secrets || {}).map(([id,d]) => ["secret_"+id,d.first]))
    .reverse()
    .sort((a, b) => (b[1] || 0) - (a[1] || 0))
    .map(([k, t]) => {
      const date = t === null ? "ひづけの きろくなし" : new Date(t).toLocaleDateString("ja-JP");
      const snap = f.photos[k];
      if (k.startsWith("voyage_")) return voyageMemory(+k.slice(7),date);
      if (k.startsWith("chest_")) {
        const item = lookup(chestPrizes[Number(k.slice(6))][0]);
        return `<article class="memory">${goalArt(item)}<div><small>${date}</small>たからばこから ${item.name}</div></article>`;
      }
      if (k.startsWith("secret_")) {
        const event = secrets.find(s=>s.id===k.slice(7));
        return `<article class="memory">${secretIcon(event)}<div><small>${date}</small>${event.name} を みつけたよ</div>${btn("secret:"+event.id,"みる","primary")}</article>`;
      }
      if (k.startsWith("wonder_")) {
        const w = wonders.find((e) => e.id === k.slice(7));
        return `<article class="memory">${wonderIcon(w)}<div><small>${date}</small>${w.name} を みつけたよ</div>${btn("watch:" + w.id, "みる", "primary")}</article>`;
      }
      const picture = k.startsWith("taste_")
        ? svg(itemArt(k.slice(6)))
        : k === "gourmet"
          ? starIcon(true)
          : snap
            ? turtle("happy", snap.wear, snap.shell)
            : k === "purchase" && f.firstItem
              ? svg(itemArt(f.firstItem))
              : k === "feed"
                ? icon("food")
                : k.startsWith("route")
                  ? token(+k.slice(5))
                  : k === "perfect"
                    ? starIcon(true)
                    : svg(heart);
      const more = k.startsWith("mail")
        ? btn("mail:" + k.slice(4), "よむ", "primary")
        : k === "purchase" && f.firstItem
          ? lookup(f.firstItem).name
          : "";
      return `<article class="memory ${snap ? "photo" : ""}">${picture}<div><small>${date}</small>${eventTitle(k)}</div>${more}</article>`;
    })
    .join("");
  panel(
    "album",
    "アルバム",
    btn("fun", "あそぶ へ") + inbox + '<div class="memories">' + rows + "</div>",
    "happy",
  );
}
function letter(l) {
  if (!letters.includes(l) || !Object.hasOwn(state.friendship.log, "mail" + l)) return;
  const text = (player ? player + "！ " : "") + lines.mail[letters.indexOf(l)];
  panel(
    "letter",
    "おてがみ",
    `<article class="letter">${turtle("happy", state.wear)}${svg(heart)}<p>${text}</p>${btn("read:" + l, "こえで きく", "primary")}</article>${btn("album", "アルバム へ")}`,
    "happy",
  );
}
function readLetter(l) {
  if (page === "letter" && letters.includes(l) && state.bond >= l) speak($(".letter p").textContent);
}
