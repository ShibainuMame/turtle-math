// Additional discovery rows share the secret book, save and single scene owner.
const keepsakes = [
  ["squirrel", "きのみ", "nut"],
  ["bird", "おはな", "flower"],
  ["octo", "かいがら", "shell"],
  ["bunny", "にんじん", "carrot"],
  ["penguin", "こおりの けっしょう", "flake"],
  ["dragon", "まほうの いし", "gem"],
  ["alien", "ちいさな ほし", "star"],
];
const lifeEvents = [
  {
    id: "visitHouse",
    name: "ただいま！",
    actor: "bunny",
    partner: "candyHut",
    x: 40,
    y: 57,
    hint: "あまい おうちの ドアを トントン",
  },
  {
    id: "gatherNut",
    name: "どんぐり みつけた",
    actor: "squirrel",
    partner: "tree",
    x: 34,
    y: 62,
    hint: "ふさふさ しっぽで あきの みを ひろうよ",
  },
  {
    id: "nestRest",
    name: "えだで ひとやすみ",
    actor: "bird",
    partner: "tree",
    x: 57,
    y: 38,
    hint: "みどりの えだで すやすや",
  },
  ...keepsakes.map(([actor, gift, art]) => ({
    id: "present_" + art,
    gift,
    art,
    actor,
    partner: "turtle",
    level: 7,
    name: gift + "の おくりもの",
    hint: "なかまが とどける たからもの",
  })),
  ...[
    ["dolphin", "イルカと すいすい"],
    ["ray", "マンタで ひとまわり"],
    ["baby", "せなかで おさんぽ"],
    ["dragon", "そらの たび"],
  ].map(([actor, name]) => ({
    id: "ride_" + actor,
    ride: true,
    actor,
    name,
    level: 5,
    partner: "turtle",
    hint: "おおきな せなかに のってみたいな",
  })),
  {
    id: "hatch",
    name: "ようこそ あかちゃん",
    actor: "baby",
    partner: "eggNest",
    level: 10,
    x: 40,
    y: 28,
    hint: "からの なかから トントントン",
  },
  ...[
    ["dance", "みんなで ダンス", 1, 3],
    ["party", "おいわい パーティー", 15, 3],
    ["gaze", "ほしを かぞえよう", 20, 2],
    ["nap", "みんなで おひるね", 1, 2],
    ["welcome", "おかえり！", 1, 2],
    ["chase", "おいかけっこ", 1, 2],
    ["waltz", "まほうの ダンス", 25, 3],
    ["finale", "ずっと いっしょ", 30, 3],
    ["finishCheer", "さいごまで がんばったね", 1, 1, 0.18],
    ["perfectCheer", "パーフェクトの はくしゅ", 1, 1, 0.35],
    ["levelCheer", "あたらしい ぼうけん", 1, 1, 0.45],
    ["starCheer", "ほしを ゲット", 1, 1, 0.3],
    ["bondCheer", "もっと なかよし", 1, 1, 0.4],
  ].map(([id, name, level, min, chance]) => ({
    id,
    name,
    level,
    min,
    chance,
    actor: "bunny",
    partner: "turtle",
    bg: id === "gaze" ? "stars" : undefined,
    hint: chance
      ? "がんばった あとに おうえん！"
      : id === "gaze"
        ? "よぞらに ともだちを よぼう"
        : "なかまを " + min + "ひき あつめてね",
  })),
];
for (const e of lifeEvents) {
  e.life = true;
  secrets.push(e);
}
function lifeMatch(e, layout) {
  if ((layout.bond || 1) < (e.level || 1)) return;
  if (e.min) {
    const guests = layout.tank.filter((k) => lookup(k).cat === 3);
    if (guests.length < e.min || (e.bg && !layout.tank.includes(e.bg))) return;
    return { ...e, guests: e.id === "chase" ? guests.slice(0, 2) : guests, actor: guests[0] };
  }
}
function lifeLabel(s) {
  const lv = "Lv." + (s.level || 1) + "　";
  if (s.min)
    return (
      lv +
      (s.bg ? "ほしぞら ＋ " : "") +
      "おともだち " +
      s.min +
      "ひき いじょう" +
      (s.chance ? " ・ " + cheerLabels[s.id] : "")
    );
  return (
    lv +
    choicesFor(s.actor)
      .map((id) => lookup(id).name)
      .join("・") +
    (s.x ? " ＋ " + lookup(s.partner).name : "")
  );
}
function keepsakeArt(id) {
  if (id === "nut")
    return (
      paint("M21 34Q17 61 41 73Q65 60 60 34Z", "#edaa65") +
      seam("M29 41Q29 52 36 58", cream, 4) +
      paint("M12 36Q14 14 36 16L42 7L49 10L46 17Q67 19 68 37Q40 46 12 36", "#91593e") +
      seam("M24 29L31 24L39 30L49 24L57 30", "#d69862", 3)
    );
  return id === "star" ? shine(40, 40, 3) + stamp("star", -15, -15, 1.4) : itemArt(id);
}
function giftBook() {
  const book = state.friendship.secrets || {};
  const gifts = lifeEvents.filter((s) => s.gift);
  panel(
    "keepsakes",
    "おくりもの",
    "<p>あつめたよ　" +
      gifts.filter((s) => book[s.id]).length +
      ' / 7</p><div class="wonderGrid">' +
      gifts
        .map((s) =>
          book[s.id] || secretTrial
            ? "<article>" +
              svg(keepsakeArt(s.art)) +
              "<strong>" +
              s.gift +
              "</strong><small>" +
              lookup(s.actor).name +
              " より</small>" +
              btn("secret:" + s.id, "みる", "primary") +
              "</article>"
            : '<article class="unknown">？</article>',
        )
        .join("") +
      "</div>",
  );
}
const cheerLabels = {
  finishCheer: "10もん",
  perfectCheer: "パーフェクト",
  levelCheer: "レベル かいほう",
  starCheer: "ほし",
  bondCheer: "なかよしアップ",
};
function lifeRoom(s) {
  if (s.min) {
    const list = ["bunny", "squirrel", "octo", "frog", "bird", "gold", "clione", "fox"];
    const n = s.id === "finale" ? 8 : s.id === "chase" ? 2 : s.chance ? 3 : 4;
    return { tank: [...list.slice(0, n), s.bg || "lagoon"], friendship: { sides: ["", ""] } };
  }
  const theme = s.ride
    ? { baby: "jurassic", dragon: "stars", ray: "deep", dolphin: "lagoon" }[s.actor]
    : s.id === "hatch"
      ? "jurassic"
      : s.x
        ? "garden"
        : "prairie";
  return {
    tank: [s.actor, ...(s.x ? [s.partner] : []), theme],
    friendship: { sides: [s.x ? s.partner : "", ""] },
  };
}
function sceneMotion(c, el, frames) {
  const a = el.animate(frames, { duration: c.duration, fill: "both" });
  if (!state.motion) {
    a.pause();
    a.currentTime = c.duration * 0.54;
  }
  c.animations.push(a);
  return a;
}
function attachScene(c, parent, body, cls) {
  const el = document.createElement("span");
  el.className = "lifeProp " + cls;
  el.innerHTML = body;
  parent.append(el);
  c.nodes.push(el);
  return el;
}
function lifeBounds() {
  const top =
    Math.max($(".meters").getBoundingClientRect().bottom, $("header").getBoundingClientRect().bottom) +
    6;
  const bottom = $("nav").getBoundingClientRect().top - 10;
  const right = Math.min(innerWidth - 8, $(".feed").getBoundingClientRect().left - 6);
  return { top, bottom, right, w: right - 8, h: bottom - top };
}
function lifeSmile(c, text) {
  if (pool.mode === "react" || pool.food || wonderSpeaking()) return;
  if(c.s.min){
    const bubble=attachScene(c,pool.home,"","groupWords");
    bubble.textContent=text;
    const top=lifeBounds().top;
    bubble.style.top=(innerWidth>innerHeight?Math.max(5,top-bubble.offsetHeight-8):top)+"px";
  }
  c.oldSay = pool.say.textContent;
  c.words = text;
  pool.say.textContent = text;
  setFace("happy");
  speak(text);
  if (state.motion)
    c.animations.push(
      pool.body
        .querySelector("svg")
        .animate(
          [{ transform: "none" }, { transform: "translateY(-6%) rotate(-5deg)" }, { transform: "none" }],
          { duration: 440, iterations: 2 },
        ),
    );
}
function presentPath(c) {
  const {
      s,
      actors: [el],
    } = c,
    p = pool;
  guideTurtle(c, 0.75, 0.52);
  const tx = p.left + p.width * 0.75,
    ty = p.top + p.height * 0.52;
  const d = el.getBoundingClientRect().width;
  const x = Math.max(d * 0.55, tx - p.size * 0.47 - d * 0.82),
    y = ty + d * 0.24;
  meetPath(c, el, [
    [0.32, x - 12, y - 6],
    [0.46, x, y],
    [0.62, x, y],
    [0.72, x - 12, y - 6],
  ]);
  el.classList.add("giving");
  c.cleanup = () => el.classList.remove("giving");
  const gift = attachScene(c, el, svg(keepsakeArt(s.art)), "carried");
  sceneMotion(c, gift, [
    { opacity: 0 },
    { offset: 0.1, opacity: 1 },
    { offset: 0.36, opacity: 1, transform: "translateX(0)" },
    { offset: 0.5, opacity: 1, transform: "translateX(-86%)" },
    { offset: 0.59, opacity: 0, transform: "translateX(-86%)" },
    { opacity: 0 },
  ]);
  later(c, 0.49, () => {
    lifeSmile(c, lines.buy[1]);
    feature(c, tx, ty - p.size * 0.13, p.size * 0.45, heart, "halo");
  });
}
function homePath(c) {
  const {
    s,
    actors: [el, reef],
  } = c;
  const r = reef.querySelector("svg").getBoundingClientRect(),
    u = r.width / 80,
    x = r.left + s.x * u,
    y = r.top + s.y * u;
  guideTurtle(c, x < innerWidth / 2 ? 0.83 : 0.15, 0.46);
  const k = Math.min(1, (u * 24) / el.querySelector("svg").getBoundingClientRect().width);
  if (s.id === "visitHouse") {
    const door = attachScene(
      c,
      reef,
      svg(
        path("M1 79V40A39 39 0 0 1 79 40V79Z", "#ad6c4c", ink, 4) +
          seam("M28 12V75M52 12V75", "#91513f", 3) +
          circle(64, 49, 5, "#ffd178"),
      ),
      "houseDoor",
    );
    sceneMotion(
      c,
      door,
      [0, 0.14, 0.27, 0.36, 0.42, 0.51, 0.58, 0.68, 0.8, 1].map((offset, i) => ({
        offset,
        transform: "scaleX(" + ([2, 3, 6, 7].includes(i) ? 0.09 : 1) + ")",
      })),
    );
    meetPath(c, el, [
      [0.24, x, y + u * 6, k],
      [0.33, x, y, k * 0.58],
      [0.37, x, y, 0.1, 0],
      [0.56, x, y, 0.1, 0],
      [0.65, x, y, k],
      [0.74, x, y + u * 6, k],
    ]);
  } else if (s.id === "gatherNut") {
    const nut = attachScene(c, el, svg(keepsakeArt("nut")), "carried");
    sceneMotion(c, nut, [
      { opacity: 0 },
      { offset: 0.44, opacity: 0 },
      { offset: 0.49, opacity: 1 },
      { offset: 0.8, opacity: 1 },
      { opacity: 0 },
    ]);
    feature(c, x, y, 14 * u, keepsakeArt("nut"));
    meetPath(c, el, [
      [0.2, x, y - 31 * u, k],
      [0.43, x, y, k],
      [0.5, x, y + 2 * u, k, 1, -16],
      [0.69, x + 3 * u, y - 31 * u, k],
    ]);
  } else {
    meetPath(c, el, [
      [0.25, x, y - 7 * u, k],
      [0.7, x, y - 7 * u, k],
    ]);
    later(c, 0.25, () => {
      el.classList.add("perched");
      attachScene(c, el, "Z z", "dozing");
    });
    later(c, 0.7, () => {
      el.classList.remove("perched");
      el.querySelector(".dozing")?.remove();
    });
  }
}
function partyPath(c) {
  const { s, actors } = c,
    n = actors.length;
  const { top, w, h } = lifeBounds(),
    cx = 8 + w * 0.5,
    cy = top + h * 0.53;
  guideTurtle(c, 0.5, 0.5);
  const cols = Math.ceil(n / 2);
  const pet = pool.pet;
  pet.classList.add("gathering");
  c.cleanup = () => pet.classList.remove("gathering");
  const scale = Math.min(1, (h * 0.49) / pool.size);
  sceneMotion(
    c,
    pool.body,
    [0, 0.2, 0.78, 1].map((offset, i) => ({ offset, scale: String(i === 1 || i === 2 ? scale : 1) })),
  );
  const cell = Math.min(w / (cols + 0.7), h * 0.31);
  actors.forEach((el, i) => {
    const rect = el.getBoundingClientRect(),
      k = Math.min(1, (cell * 0.8) / rect.width);
    const sign = i % 2 ? -1 : 1,
      col = Math.floor(i / 2),
      count = sign === 1 ? cols : n - cols;
    const x = 8 + ((col + 1) * w) / (count + 1),
      y = cy + sign * h * 0.35;
    const pathFrames = Array.from({ length: 25 }, (_, j) => {
      const t = j / 24,
        angle = t * 4 * Math.PI + i;
      let dx = 0,
        dy = 0,
        tilt = 0;
      if (s.id === "chase") {
        const a = i * Math.PI + t * 2 * Math.PI;
        return [0.22 + 0.56 * t, cx + w * 0.36 * Math.cos(a), cy + h * 0.33 * Math.sin(a), k];
      }
      if (s.id === "nap") tilt = 12;
      else if (s.id === "gaze") tilt = -14;
      else if (s.id === "welcome" || s.chance) {
        dy = -sign * cell * 0.12 * Math.sin(t * Math.PI);
        tilt = Math.sin(t * Math.PI * 6) * 16;
      } else if (s.id === "waltz") {
        dx = cell * 0.13 * Math.sin(angle);
        dy = cell * 0.12 * Math.cos(angle);
        tilt = 360 * t;
      } else if (s.id === "finale") {
        dy = cell * 0.12 * Math.cos(angle * 1.5);
        tilt = Math.sin(angle) * 20;
      } else {
        dy = Math.sin(angle) * cell * 0.105;
        tilt = Math.cos(angle) * 10;
      }
      return [0.23 + 0.54 * t, x + dx, y + dy, k, 1, tilt];
    });
    meetPath(c, el, pathFrames);
    if (s.id === "nap") later(c, 0.26, () => attachScene(c, el, "Z z", "dozing"));
  });
  later(c, 0.28, () => {
    if (["gaze", "finale", "party", "waltz"].includes(s.id) || s.chance) {
      const el = secretLayer(
        c,
        wonderMotion(
          { id: s.id === "party" ? "petals" : "glint", count: s.chance ? 7 : 15, size: 5, rank: 0 },
          4,
        ),
        "wonderScene",
      );
      el.style.setProperty("--show", "4s");
    }
    if (["waltz", "finale"].includes(s.id)) feature(c, cx, cy - h * 0.16, h * 0.88, arch(), "arc");
    if (s.id === "party" && !friendChannel && !wonderSpeaking()) effect("bond");
    if (s.id === "nap") setFace("sleep");
    if (s.id === "welcome" || s.chance || s.id === "finale")
      lifeSmile(
        c,
        s.chance
          ? lines[
              { levelCheer: "unlock", starCheer: "starwin", perfectCheer: "perfect", bondCheer: "buy" }[
                s.id
              ] || "finish"
            ][0]
          : lines.home[2],
      );
  });
}
function lifePath(c) {
  if (c.s.min) return partyPath(c);
  if (c.s.gift) return presentPath(c);
  if (c.s.ride) return ridePath(c);
  if (c.s.id === "hatch") return hatchPath(c);
  return homePath(c);
}
function lifeCast(s, replay) {
  const ids = s.min
    ? replay
      ? lifeRoom(s).tank.filter((id) => lookup(id).cat === 3)
      : s.guests
    : [s.actor];
  return ids.map((id) => $('.friend[data-piece="' + id + '"]'));
}

// Both transforms are sampled from the same track, including turns.
function ridePath(c) {
  const [mount, rider] = c.actors,
    p = pool;
  const { top, w, h } = lifeBounds(),
    d = Math.min(w * 0.39, h * 0.51, 212);
  const size = mount.querySelector("svg").getBoundingClientRect().width;
  const type = c.s.actor,
    land = type === "baby",
    ray = type === "ray",
    flight = !land && !ray && type !== "dolphin";
  const gap = d * (land ? 0.34 : flight ? 0.39 : ray ? 0.31 : 0.4);
  const track = [],
    frames = [];
  p.mode = "escort";
  p.turn = null;
  drawSwimmer(p);
  setFace("happy");
  rider.classList.add("riding");
  mount.classList.add("mounted");
  p.body.style.transform = "none";
  c.cleanup = () => {
    rider.classList.remove("riding");
    mount.classList.remove("mounted");
    if (pool === p) {
      drawSwimmer(p);
      if (p.mode !== "react") setFace("");
    }
  };
  const frame = (offset, x, y, k, face) => ({
    offset,
    transform: `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${face * k},${k})`,
  });
  const rest = frame(0, p.left + p.width * pose.x, p.top + p.height * pose.y, 1, pose.face);
  for (let j = 0; j <= 60; j++) {
    const t = j / 60,
      a = t * 2 * Math.PI,
      offset = 0.19 + 0.62 * t;
    const x = 8 + w * 0.5 - (w - d) * 0.42 * Math.cos(a);
    const y =
      top +
      h *
        (land
          ? 0.73 - 0.038 * Math.abs(Math.sin(6 * a))
          : ray
            ? 0.58 + 0.18 * Math.sin(a)
            : flight
              ? 0.54 + 0.14 * Math.sin(a * 2)
              : 0.62 + 0.1 * Math.sin(3 * a));
    const face = t < 0.5 ? -1 : 1;
    track.push([offset, x, y, d / size, 1, 0, face]);
    frames.push(
      frame(
        offset,
        x + face * d * (land ? 0.16 : flight ? 0.13 : 0),
        y - gap,
        (d * 0.72) / p.size,
        face,
      ),
    );
  }
  meetPath(c, mount, track);
  sceneMotion(c, rider, [rest, ...frames, { ...rest, offset: 1 }]);
}
function hatchPath(c) {
  const [parent, reef] = c.actors,
    r = reef.querySelector("svg").getBoundingClientRect(),
    u = r.width / 80;
  const x = r.left + 40 * u,
    y = r.top + 28 * u,
    side = x < innerWidth / 2 ? 1 : -1;
  guideTurtle(c, side === 1 ? 0.56 : 0.44, 0.54);
  meetPath(c, parent, [
    [0.25, x + 34 * u * side, y + 5 * u, 0.85],
    [0.65, x + 34 * u * side, y + 6 * u, 0.85, 1, -10],
    [0.77, x + 34 * u * side, y + 3 * u, 0.85],
  ]);
  reef.classList.add("hatching");
  c.cleanup = () => reef.classList.remove("hatching");
  const egg = attachScene(
    c,
    reef,
    svg(itemArt("egg") + movingArt("crack", seam("M19 41L31 47L41 35L52 47L62 39", ink, 3))),
    "eggShow",
  );
  sceneMotion(
    c,
    egg,
    [0, 0.2, 0.24, 0.28, 0.32, 0.36, 0.4, 0.45, 0.5, 0.55, 0.84, 0.93, 1].map((offset, i) => ({
      offset,
      transform: "rotate(" + (i > 1 && i < 9 ? (i % 2 ? 9 : -9) : 0) + "deg)",
      opacity: i >= 9 && i <= 10 ? 0 : 1,
    })),
  );
  sceneMotion(
    c,
    egg.querySelector(".detail-crack"),
    [0, 0.35, 0.4, 0.6, 0.83, 1].map((offset, i) => ({ offset, opacity: +(i === 2 || i === 3) })),
  );
  const child = attachScene(
    c,
    reef,
    svg(
      stamp("baby", 0, -2, 1) +
        path("M15 47L26 54L40 44L54 54L65 47Q62 78 40 77Q18 76 15 47", cream, ink, 3),
    ),
    "eggShow",
  );
  sceneMotion(
    c,
    child,
    [0, 0.47, 0.59, 0.68, 0.78, 0.89, 1].map((offset, i) => ({
      offset,
      opacity: +(i >= 2 && i <= 4),
      transform: "translateY(" + [30, 30, -16, -10, -16, 30, 30][i] + "%)",
    })),
  );
  later(c, 0.55, () => {
    if (!wonderSpeaking()) effect("unlock");
    feature(c, x, y - u * 24, 17 * u, heart, "halo");
    setFace("happy");
  });
}

let cheerTimer, playCheerUntil = 0;
function lessonCheer(g) {
  return g.unlocked
    ? "levelCheer"
    : g.bondUp
      ? "bondCheer"
      : g.first === 10
        ? "perfectCheer"
        : g.won
          ? "starCheer"
          : "finishCheer";
}
function queueCheer(id) {
  const s = lifeEvents.find((e) => e.id === id);
  if (secretTrial || secretScene || wonderScene || wonderWait != null || !secretMatch(s, state)) return;
  const now = Date.now();
  if (
    lifeEvents.some((e) => e.chance && now - (state.friendship.secrets?.[e.id]?.last || 0) < 120000) ||
    Math.random() >= s.chance
  )
    return;
  const owner = pool;
  clearTimeout(cheerTimer);
  function attempt() {
    if (
      !pool ||
      owner !== pool ||
      document.hidden ||
      page !== "home" ||
      secretScene ||
      wonderScene ||
      wonderWait != null ||
      Date.now() - now > 16000
    )
      return;
    if (
      pool.activity ||
      pool.food ||
      pool.mode === "react" ||
      wonderSpeaking() ||
      friendChannel ||
      $("dialog[open]")
    ) {
      cheerTimer = setTimeout(attempt, 600);
      return;
    }
    const match = secretMatch(s, state);
    if (match && beginSecret(match)) clearTimeout(secretTimer);
  }
  cheerTimer = setTimeout(attempt, 4200);
}
