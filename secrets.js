// Stable discovery keys. Anchors are in the original 80 × 80 decoration viewBox.
const secrets = [
  ["perch", "さくらの うた", "ピンクの えだに おんがくが きこえるよ", "bird", "cherryTree", 26, 39],
  ["peek", "どうくつで かくれんぼ", "くらい あなの おくに すみが ぷくぷく", "octo", "seaGrotto", 40, 49],
  ["skate", "こおりの すべりだい", "つるつるの おにわで すいーっ", "penguin", "palace", 40, 65],
  ["guard", "たまごの ばんにん", "もうすぐ うまれるかな？", "baby", "eggNest", 59, 34],
  ["pearlLight", "うみの ランプ", "まあるい ひかりが ふたつ", "jelly", "greatPearl", 39, 23],
  ["port", "まどから こんにちは", "しずんだ まどに ひれが ちらり", "gold", "wreck", 43, 53],
  ["sweets", "おやつの ステップ", "あまい においに おみみが ぴょん", "bunny", "candyHut", 40, 61],
  [
    "fairyBow",
    "にじの かけはし",
    "はねの ある おうちに なないろの ひかり",
    "unicorn",
    "fairyKeep",
    44,
    57,
  ],
  ["spell", "ひかりの まほう", "むらさきの いしに ふしぎな いき", "dragon", "amethyst", 22, 42],
  ["climb", "きのみ みつけた", "ふさふさの しっぽが きのみを さがすよ", "squirrel", "tree", 36, 31],
  ["splash", "みずあそび", "ながれる みずに ケロケロ ぽちゃん", "frog", "falls", 40, 59],
  ["signal", "そらの しんごう", "アンテナに へんじが くるよ", "alien", "station", 38, 55],
  ["swim", "いっしょに すいすい", "こうらの となりに せびれが みえるよ", "dolphin", "turtle"],
  ["bubbles", "あわの おさんぽ", "やわらかい ふたりが ぷくぷく", "octo", "jelly"],
  ["hops", "ぴょんぴょん なかま", "ながい おみみと ふさふさ しっぽ", "bunny", "squirrel"],
  ["rainMagic", "にじと ほしの まほう", "つのと つばさが なないろに", "unicorn", "dragon"],
  ["roar", "がおがお あいさつ", "おおむかしの こえが ふたつ", "baby", "trike"],
  [
    "seaParty",
    "うみの カーニバル",
    "あおい せかいの おしろに せびれが いっぱい",
    "dolphin",
    "coralKeep",
    39,
    29,
    "lagoon",
  ],
  [
    "spring",
    "はるの おまつり",
    "おはな いっぱいの せかいで ピンクの うた",
    "bird",
    "cherryTree",
    26,
    39,
    "garden",
  ],
  [
    "spaceParty",
    "うちゅうからの おきゃくさん",
    "ほしの かなたから アンテナに おへんじ",
    "alien",
    "station",
    38,
    55,
    "space",
  ],
].map(([id, name, hint, actor, partner, x, y, bg]) => ({ id, name, hint, actor, partner, x, y, bg }));
const secretOptions = {
  jelly: ["jelly", "azure"],
  dragon: ["dragon", "legend"],
  gold: ["gold", "guppy", "tiny", "rainbow", "clown", "tropic", "cosmic"],
  lagoon: ["lagoon", "night", "deep", "temple"],
};
const choicesFor = (id) => secretOptions[id] || [id];
function secretMatch(s, layout) {
  if (s.level && (layout.bond || 1) < s.level) return;
  if (s.min) return lifeMatch(s, layout);
  const present = (id) => choicesFor(id).find((k) => layout.tank.includes(k));
  const actor = present(s.actor),
    partner = s.partner === "turtle" ? "turtle" : present(s.partner);
  if (!actor || !partner || (s.x && !tankSides(layout).includes(partner))) return;
  if (s.bg && !present(s.bg) && !(s.bg === "lagoon" && !layout.tank.some((k) => lookup(k).cat === 4)))
    return;
  return { ...s, actor, partner };
}
function secretLayout(s) {
  if (s.life) return lifeRoom(s);
  const theme = {
    peek: "deep",
    skate: "aurora",
    guard: "jurassic",
    sweets: "garden",
    fairyBow: "dream",
    spell: "stars",
    climb: "prairie",
    splash: "jungle",
    signal: "stars",
    swim: "lagoon",
    rainMagic: "enchanted",
    roar: "jurassic",
    hops: "garden",
  };
  return {
    tank: [s.actor, s.partner, s.bg || theme[s.id]].filter((k) => k && k !== "turtle"),
    friendship: { sides: [s.x ? s.partner : "", ""] },
  };
}
function logSecret(state, id, now) {
  const book = (state.friendship.secrets ??= {});
  const row = (book[id] ??= { first: now, count: 0 });
  row.count++;
  row.last = now;
}
function secretIcon(s) {
  if (s.gift) return svg(keepsakeArt(s.art));
  const parts =
    s.partner === "turtle"
      ? turtle("happy").replace("<svg ", '<svg x="30" y="12" width="50" height="44" ')
      : stamp(s.partner, 22, 8, 0.7);
  return svg(parts + stamp(s.actor, 1, 25, 0.63));
}
function secretBook() {
  const book = state.friendship.secrets || {};
  const label = (id) => (id === "turtle" ? "かめさん" : lookup(id).name);
  panel(
    "secrets",
    "ひみつの くみあわせ",
    (secretTrial
      ? "<p>おためし ・ えらんで みよう！</p>"
      : "<p>みつけたよ　" + Object.keys(book).length + " / " + secrets.length + "</p>") +
      btn("keepsakes", "おくりもの", "primary") +
      '<div class="wonderGrid">' +
      (secretTrial ? [...lifeEvents, ...secrets.filter((e) => !e.life)] : secrets)
        .map((s) => {
          const row = book[s.id];
          if (!row && !secretTrial)
            return (
              '<article class="unknown">？<small>' +
              (s.level > 1 ? "Lv." + s.level + "　" : "") +
              s.hint +
              "</small></article>"
            );
          const names = s.life
            ? lifeLabel(s)
            : [s.bg, s.partner, s.actor]
                .filter(Boolean)
                .map((id) => choicesFor(id).map(label).join("・"))
                .join(" ＋ ");
          return (
            '<article class="tier' +
            (s.bg ? 2 : 0) +
            '">' +
            secretIcon(s) +
            "<strong>" +
            s.name +
            "</strong><small>" +
            names +
            (s.bg === "lagoon" ? "（さいしょの うみも OK）" : "") +
            "</small>" +
            (row
              ? "<small>はじめて " +
                new Date(row.first).toLocaleDateString("ja-JP") +
                " ・ " +
                row.count +
                "かい</small>"
              : "") +
            btn("secret:" + s.id, secretTrial ? "みてみる" : "もういちど", "primary") +
            "</article>"
          );
        })
        .join("") +
      "</div>",
  );
}

// A separate clock. The ordinary visit/lesson lottery always has priority.
let secretTimer, secretScene;
const secretTrial = false;
function chooseSecret(s, now = Date.now(), random = Math.random) {
  const rows = s.friendship.secrets || {};
  const ready = secrets
    .filter((s) => !s.chance)
    .map((a) => secretMatch(a, s))
    .filter((a) => a && (!rows[a.id]?.last || now - rows[a.id].last >= (a.bg ? 300000 : 120000)));
  const rare = ready.filter((a) => a.bg);
  const list = rare.length && random() < 0.15 ? rare : ready.filter((a) => !a.bg);
  return list[Math.floor(random() * list.length)];
}
function planSecret() {
  clearTimeout(secretTimer);
  if (
    secretTrial ||
    locked ||
    page !== "home" ||
    document.hidden ||
    secretScene ||
    !secrets.some((s) => !s.chance && secretMatch(s, state))
  )
    return;
  secretTimer = setTimeout(
    () => {
      if (page !== "home" || document.hidden || !pool) return;
      if (
        !pool.food &&
        !pool.activity &&
        pool.mode !== "react" &&
        !wonderScene &&
        wonderWait == null &&
        !wonderSpeaking() &&
        !friendChannel &&
        !$("dialog[open]")
      ) {
        const s = chooseSecret(state);
        if (s && beginSecret(s)) return;
      }
      planSecret();
    },
    30000 + Math.random() * 60000,
  );
}
function stopSecret() {
  clearTimeout(secretTimer);
  const c = secretScene;
  if (!c) return;
  secretScene = null;
  c.watch?.disconnect();
  if (c.cleanup) c.cleanup();
  if (c.words && pool?.say.textContent === c.words) pool.say.textContent = c.oldSay;
  if (pool && (c.words || c.s.id === "nap" || c.s.id === "hatch") && pool.mode !== "react") setFace("");
  c.timers.forEach(clearTimeout);
  c.animations.forEach((a) => a.cancel());
  c.paused.forEach((a) => a.play());
  c.nodes.forEach((n) => n.remove());
  c.actors.forEach((el) => el.classList.remove("visiting", "litUp", "perched"));
  if (c.call && friendChannel === c.call) hushFriend();
  if (pool?.guide === c) delete pool.guide;
  if (pool?.mode === "escort") {
    pool.mode = "rest";
    pool.elapsed = 0;
    pool.duration = 1.5;
  }
}
function later(c, fraction, work) {
  c.timers.push(
    setTimeout(() => {
      if (c === secretScene) work();
    }, fraction * c.duration),
  );
}
function replaySecret(id) {
  const s = secrets.find((x) => x.id === id);
  if (!s || (!secretTrial && !state.friendship.secrets?.[id])) return;
  if (state.motion) Object.assign(pose, { x: 0.5, y: 0.47, face: 1 });
  home(s.name, "", "", true, secretLayout(s));
  beginSecret(s, true);
}
function secretLayer(c, html, cls = "") {
  const el = document.createElement("div");
  el.className = "secretFx " + cls;
  el.innerHTML = html;
  pool.home.append(el);
  c.nodes.push(el);
  return el;
}
function feature(c, x, y, width, body, cls = "") {
  const el = secretLayer(c, svg(body), cls);
  const w = Math.min(innerWidth * 0.62, width);
  el.style.cssText = `width:${w}px;left:${clamp(x, w / 2, innerWidth - w / 2)}px;top:${y}px`;
}
function sparkleScene(c, x, y, d) {
  const id = c.s.id;
  const field = (type, n, size, rank = 0) => {
    const el = secretLayer(c, wonderMotion({ id: type, count: n, size, rank }, 5), "wonderScene");
    el.style.setProperty("--show", "5s");
  };
  if (["fairyBow", "rainMagic"].includes(id)) feature(c, x, y - d * 0.56, d * 2.2, arch(), "arc");
  if (["spell", "fairyBow", "rainMagic", "pearlLight"].includes(id)) {
    feature(
      c,
      x,
      y,
      d * 2,
      repeat(9, (i) => group("rotate(" + 40 * i + " 40 40)", shine(40, 9, i % 2 ? 0.43 : 0.78))),
      "halo",
    );
    c.actors.forEach((el) => el.classList.add("litUp"));
  }
  if (["bubbles", "splash"].includes(id))
    feature(
      c,
      x,
      y - d * 0.3,
      d * 1.8,
      repeat(9, (i) =>
        oval(
          8 + ((i * 31) % 65),
          14 + ((i * 19) % 54),
          2 + (i % 4),
          2 + (i % 4),
          "#dfffff64",
          'stroke="white" stroke-width="1.5"',
        ),
      ),
      "fizz",
    );
  if (id === "signal") feature(c, x, y - d, d, itemArt("ufo"), "hoverShip");
  if (id === "spring") field("petals", 17, 5);
  if (id === "spaceParty") field("saucer", 3, 14, 1);
  if (id === "seaParty") field("pod", 4, 17, 1);
}
// Override the button's transform while its normal CSS lane clock is paused.
// The original element (and its tap target) travels out and back.
function meetPath(c, el, points) {
  const lane = el.getAnimations().find((a) => a.animationName === "lanes");
  if (lane && lane.playState === "running") {
    lane.pause();
    c.paused.push(lane);
  }
  const rect = el.getBoundingClientRect(),
    style = getComputedStyle(el);
  const initial = new DOMMatrix(style.transform === "none" ? undefined : style.transform);
  const ox = rect.left + rect.width / 2 - initial.e,
    oy = rect.top + rect.height / 2 - initial.f;
  const r = rect.width / 2;
  const first = { transform: style.transform, opacity: 1 };
  const face =
    (c.s.invited || c.s.id === "swim") ? c.heading : !c.s.x ? (el === c.actors[0] ? -1 : 1) : Math.sign(initial.a);
  // Turn on approach and turn back before resuming the same lane.
  const direction = (offset) => (offset < 0.2 || offset > 0.78 ? Math.sign(initial.a) : face);
  const frames = points.map(([offset, x, y, scale = 1, opacity = 1, angle = 0, heading]) => {
    const dx = clamp(x, r, innerWidth - r) - ox;
    const dy = clamp(y, r, innerHeight - r) - oy;
    return {
      offset,
      opacity,
      transform: `translate(${dx}px,${dy}px) scale(${(heading ?? direction(offset)) * scale},${scale}) rotate(${angle}deg)`,
    };
  });
  el.classList.add("visiting");
  const opts = { duration: c.duration, fill: "both", easing: "linear" };
  const a = el.animate([{ ...first, offset: 0 }, ...frames, { ...first, offset: 1 }], opts);
  if (!state.motion) {
    a.pause();
    a.currentTime = c.duration * 0.5;
  }
  c.animations.push(a);
}
function guideTurtle(c, x, y) {
  if (!state.motion) return;
  const p = pool;
  if (p.turn != null) pose.face = p.turn < 0 ? -1 : 1;
  p.turn = null;
  if (p.pet.classList.contains("yawn")) {
    p.pet.classList.remove("yawn");
    setFace("");
  }
  swimTo(p, x, y, 1.42);
  p.guide = c;
}
function secretPaths(c) {
  const {
    s,
    actors: [one, two],
  } = c;
  const d = one.querySelector("svg").getBoundingClientRect().width;
  if (s.x) {
    const r = two.querySelector("svg").getBoundingClientRect();
    const u = r.width / 80;
    let x = r.left + s.x * u,
      y = r.top + s.y * u;
    let k = Math.min(1, (u * 30) / d),
      action = [];
    // Place the turtle on the other side so the discovery stays visible.
    guideTurtle(c, x < innerWidth / 2 ? 0.84 : 0.14, 0.49);
    const step = (t, dx, dy, scale = 1, opacity = 1, angle = 0, heading) =>
      action.push([t, x + dx * u, y + dy * u, k * scale, opacity, angle]);
    switch (s.id) {
      case "spring":
      case "perch":
        k = Math.min(1, (25 * u) / d);
        y -= d * k * 0.36;
        step(0.27, 0, 0);
        step(0.4, 0, -1, 1, 1, 7);
        step(0.55, 0, 0);
        step(0.7, 0, -1, 1, 1, -6);
        later(c, 0.27, () => one.classList.add("perched"));
        later(c, 0.72, () => one.classList.remove("perched"));
        break;
      case "peek":
      case "port": {
        const port = s.id === "port";
        k = Math.min(1, ((port ? 14 : 30) * u) / d);
        step(0.26, 0, 0);
        step(0.36, 0, 1, 0.25, 0);
        step(0.42, 0, 1, 0.25, 0);
        step(0.5, 0, 0, 0.94);
        step(0.63, 0, 0, 0.94);
        step(0.73, 0, 0);
        const clip = one.querySelector("svg");
        const mask = port ? "circle(36% at 38% 48%)" : "ellipse(39% 30% at 50% 42%)";
        const peek = clip.animate(
          [0, 0.32, 0.4, 0.64, 0.73, 1].map((offset) => ({
            offset,
            clipPath: offset >= 0.4 && offset <= 0.64 ? mask : "circle(80% at 50% 50%)",
          })),
          { duration: c.duration },
        );
        c.animations.push(peek);
        if (!state.motion) {
          peek.pause();
          peek.currentTime = c.duration * 0.5;
        }
        break;
      }
      case "skate":
        step(0.24, -23, -4);
        step(0.38, 22, -1, 1, 1, 12);
        step(0.46, 24, 0);
        step(0.62, -22, -1, 1, 1, -14);
        step(0.73, 1, 0);
        break;
      case "climb":
        step(0.22, 3, 33);
        step(0.31, -2, 25);
        step(0.4, 3, 14);
        step(0.51, -3, 2);
        step(0.67, 0, 0);
        break;
      case "sweets":
      case "splash":
        for (let i = 0; i < 5; i++) step(0.26 + i * 0.11, (i - 2) * 6, i % 2 ? -14 : 0);
        break;
      case "guard":
        step(0.25, 0, 0);
        step(0.45, -4, 4, 1, 1, -14);
        step(0.58, -4, 4, 1, 1, -14);
        step(0.74, 0, 0);
        break;
      default:
        step(0.27, 0, 0);
        step(0.52, 2, -4);
        step(0.73, 0, 0);
    }
    meetPath(c, one, action);
    return [x, y, r.width * 0.59];
  }
  const top = Math.max(
    $(".meters").getBoundingClientRect().bottom,
    $("header").getBoundingClientRect().bottom,
  );
  const bottom = $("nav").getBoundingClientRect().top;
  const x = innerWidth * (pose.x < 0.46 ? 0.735 : 0.265),
    y = top + (bottom - top) * 0.47;
  if (s.partner === "turtle") {
    // Hold the normal AI briefly, then use the existing turtle steering routine.
    const p = pool;
    const startX = pose.x > 0.5 ? 0.82 : 0.18;
    const endX = 1 - startX;
    c.heading = startX > endX ? 1 : -1;
    guideTurtle(c, startX, 0.15);
    const centerY = p.top + 0.15 * p.height;
    const low = bottom - d * 0.5 - 6;
    const swimY = Math.min(low, centerY + p.size * 0.5);
    const points = [];
    for (let j = 0; j <= 14; j++) {
      const t = j / 14,
        u = t * t * (3 - 2 * t);
      points.push([
        0.3 + 0.42 * t,
        p.left + p.width * (startX + (endX - startX) * u),
        swimY + p.height * 0.07 * Math.sin(2 * Math.PI * u) -
          (s.invited && s.actor === "baby" ? d * .55 * Math.abs(Math.sin(2*Math.PI*t)) : 0),
      ]);
    }
    meetPath(c, one, points);
    later(c, 0.3, () => {
      if (p.mode === "escort" && state.motion) {
        swimTo(p, endX, 0.15, (c.duration * 0.42) / 1000);
        p.turnTime = 0;
      }
    });
    return s.invited ? [p.left + p.width * startX, swimY, d] : [x, y, d];
  }
  guideTurtle(c, x < innerWidth / 2 ? 0.93 : 0.06, 0.42);
  const raw = (d + two.getBoundingClientRect().width) * 0.31;
  const gap = Math.min(innerWidth * 0.112, raw);
  const size = gap / raw;
  for (const [i, el] of [one, two].entries()) {
    const sign = i ? 1 : -1;
    const points = Array.from({ length: 13 }, (_, j) => {
      const t = j / 12;
      const drift = s.id === "bubbles" ? (t - 0.5) * gap * 0.72 : 0;
      const jump = s.id === "hops" ? -Math.abs(Math.sin(t * Math.PI * 2)) * gap * 0.64 : 0;
      const tilt = s.id === "roar" && j === (i ? 8 : 3) ? sign * 16 : 0;
      return [0.26 + 0.48 * t, x + sign * gap + drift, y + jump + tilt * 0.45, size, 1, tilt];
    });
    meetPath(c, el, points);
  }
  return [x, y, gap * 1.8];
}
function beginSecret(s, replay = false) {
  if (
    secretScene ||
    !pool ||
    page !== "home" ||
    document.hidden ||
    wonderScene ||
    pool.food ||
    pool.activity
  )
    return false;
  if (!replay && (!secretMatch(s, state) || wonderWait != null || locked)) return false;
  const cast = s.life ? lifeCast(s, replay) : null;
  const one = cast ? cast[0] : $('.friend[data-piece="' + s.actor + '"]');
  const two = s.x
    ? $('.reef[data-side="' + s.partner + '"]')
    : s.partner === "turtle"
      ? pool.pet
      : $('.friend[data-piece="' + s.partner + '"]');
  if (!one || !two || cast?.some((el) => !el)) return false;
  if (!one.animate || !one.getAnimations || typeof DOMMatrix === "undefined") {
    if (replay) secretBook();
    return false;
  }
  const c = (secretScene = {
    s,
    actors: s.min ? cast : [one, two],
    duration: s.invited ? 5400 : s.chance ? 4600 : s.ride ? 11000 : s.bg || s.id === "hatch" ? 10500 : 8200,
    paused: [],
    animations: [],
    nodes: [],
    timers: [],
    replay,
  });

  const center = s.life ? lifePath(c) : secretPaths(c);
  c.watch = new MutationObserver(() => {
    if (
      secretScene === c &&
      (c.actors.some((el) => !el.isConnected) || (s.x && two.dataset.side !== s.partner))
    )
      interruptSecret();
  });
  c.watch.observe(pool.home, { childList: true });
  c.watch.observe($("#sea"), { childList: true, subtree: true });
  if (!replay) secretLayer(c, btn("skipSecret", "スキップ"), "bookBack");
  if (replay) {
    const back = secretLayer(c, btn("secrets", "‹ ずかん"), "bookBack");
    back.querySelector("button").setAttribute("aria-label", "ずかんに もどる");
  }
  const cue = (id) => {
    if (!wonderSpeaking() && !friendChannel) {
      playGreeting(id, 0);
      c.call = friendChannel;
    }
  };
  later(c, s.gift ? 0.5 : s.id === "hatch" ? 0.55 : 0.29, () => {
    if (s.invited) {
      lifeSmile(c, "さいごまで がんばったね！");
      sparkleScene(c, ...center);
      return;
    }
    if (!replay) {
      logSecret(state, s.id, Date.now());
      save();
    }
    if (!s.life) sparkleScene(c, ...center);
    if (!s.gift && s.id !== "party" && s.id !== "hatch" && s.id !== "nap" && !s.chance) cue(s.actor);
  });
  if (["roar", "rainMagic", "hops", "bubbles"].includes(s.id)) later(c, 0.56, () => cue(s.partner));
  later(c, 1, () => {
    stopSecret();
    if (replay) secretBook();
    else planSecret();
  });
  return true;
}
function interruptSecret() {
  const replay = secretScene?.replay;
  stopSecret();
  if (replay) secretBook();
  else if (!document.hidden) planSecret();
}
if (typeof window !== "undefined") {
  window.addEventListener("resize", () => {
    if (secretScene) interruptSecret();
  });
  window.addEventListener("pagehide", stopSecret);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) planSecret();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) interruptSecret();
    else planSecret();
  });
}
