// IDs are shared by the setting, the four interval groups and the event cues.
const scenerySounds = [
  [
    "あわが のぼる",
    "あわが はじける",
    "しずく",
    "みずの ながれ",
    "なみ",
    "さかなの ジャンプ",
    "かめの すいすい",
    "イルカ",
    "クジラ",
    "かいがら",
  ],
  ["ことり", "そよかぜ", "はっぱ", "おがわ", "むしの こえ"],
  ["ちいさな かね", "ようせいの はね", "ハープ", "まほうの ひかり"],
  ["うちゅう", "ほしの ひかり", "よぞらの チャイム"],
  ["こおりの かぜ", "こおりの ひかり", "すんだ チャイム"],
  ["きょうりゅう", "もりの とり", "もりの ざわめき"],
];
const soundNames = scenerySounds.flat();
const seaSounds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  meadowSounds = [10, 11, 12, 13, 14];
const soundscapes = {
  initial: seaSounds,
  lagoon: [...seaSounds, 10, 11],
  deep: [0, 1, 2, 3, 6, 8, 19],
  night: [0, 2, 3, 4, 8, 20, 21],
  temple: [0, 2, 3, 8, 9, 15, 17],
  garden: [...meadowSounds, 16],
  sakura: [...meadowSounds, 17, 18],
  sky: [4, 10, 11, 14, 15, 20],
  enchanted: [...meadowSounds, 15, 16, 17, 18, 26],
  dream: [0, 2, 3, 15, 16, 17, 18],
  festival: [15, 17, 18, 19, 20, 21],
  space: [19, 20, 21],
  stars: [11, 19, 20, 21],
  aurora: [20, 21, 22, 23, 24],
  jungle: [2, 12, 13, 14, 26, 27],
  prairie: meadowSounds,
  jurassic: [2, 12, 13, 14, 25, 26, 27],
};
const soundIntervals = [
  [5, 15, [0, 1, 2, 9, 15, 18, 20, 23]],
  [15, 35, [3, 4, 5, 6, 11, 12, 13, 16, 17, 19, 21, 22, 24, 27]],
  [25, 60, [7, 10, 14, 26]],
  [60, 120, [8, 25]],
];
const sceneCues = {
  whale: 8,
  pod: 7,
  shoal: 5,
  parade: 19,
  manta: 3,
  curtain: 23,
  shoot: 20,
  shower: 20,
  saucer: 19,
  veil: 21,
  petals: 11,
  wings: 12,
  giant: 25,
  flies: 14,
  fairy: 16,
  dust: 18,
  arch: 17,
  glint: 18,
  foam: 0,
  prismWhale: 8,
};

// A shared voiced source with moving vowel resonances, from open "a" to rounded "o".
const lastRoar = new Map();
function dinosaurVoice(ctx, out, start, kind, variation) {
  const far = kind === 25;
  const previous = lastRoar.get(kind);
  const index = previous === undefined ? Math.floor(Math.random()*3) :
    (previous + 1 + Math.floor(Math.random()*2)) % 3;
  lastRoar.set(kind, index);
  const [duration, contour] = [
    [1.55, [134, 208, 224, 215, 198, 185, 151, 128]],
    [1.32, [125, 162, 145, 175, 151, 165, 132, 115]],
    [0.93, [142, 220, 247, 205, 149]],
  ][index];
  const d = duration * (far ? 1 : 0.55);
  const t = start + (far ? 0.76 : 0.045);
  const pitch = variation * (kind === "baby" ? 1.42 : kind === "trike" ? 1.12 : 1);
  const throat = ctx.createOscillator();
  const harmonics = Float32Array.from([0,1,.65,.47,.36,.29,.21,.16,.12,.09,.07,.05,.03]);
  throat.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics));
  const level = ctx.createGain();
  level.connect(out);
  const peak = far ? .105 : .145;
  level.gain.setValueAtTime(0,t);
  for (let i=0; i<=40; i++) {
    const u = i/40, x = u*(contour.length-1), j = Math.floor(x);
    const hz = contour[j] + ((contour[j+1] ?? contour[j])-contour[j])*(x-j);
    const trill = Math.sin(2*Math.PI*u*(index===1 ? 11 : 6.3));
    throat.frequency.linearRampToValueAtTime(pitch*hz*(1+.025*trill), t+d*u);
    const envelope = Math.min(1,u*8,(1-u)*(index===2 ? 5 : 2.2));
    level.gain.linearRampToValueAtTime(peak*envelope*(1+trill*(index===1 ? .26 : .07)),t+d*u);
  }
  for (const [open, closed, q] of [[790,430,2],[1260,820,3.5]]) {
    const vowel = ctx.createBiquadFilter();
    vowel.type = "bandpass";
    vowel.Q.value = q;
    const scale = kind === "baby" ? 1.23 : 1;
    vowel.frequency.setValueAtTime(closed*scale,t);
    vowel.frequency.linearRampToValueAtTime((index===1 ? open*.72 : open)*scale,t+d*.18);
    vowel.frequency.exponentialRampToValueAtTime(closed*scale,t+d*.76);
    throat.connect(vowel).connect(level);
  }
  if (far) {
    const echo = ctx.createDelay();
    const tail = ctx.createGain();
    echo.delayTime.value = .19;
    tail.gain.value = .24;
    level.connect(echo).connect(tail).connect(out);
  }
  throat.start(t);
  throat.stop(t+d);
  return t+d+(far ? .2 : 0);
}

// One shared noise buffer. Swept resonances model water, air and foliage.
let airBuffer;
function soundTexture(ctx, out, id, shift = 1) {
  const start = ctx.currentTime + 0.03;
  let end = start;
  const variation = shift * (0.96 + Math.random() * 0.08);
  function layer(at, length, freq, peak, attack, noise = 0) {
    const t = start + at,
      env = ctx.createGain();
    let src, pitch;
    if (noise) {
      if (!airBuffer) {
        airBuffer = ctx.createBuffer(1, 96000, 24000);
        const data = airBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      src = ctx.createBufferSource();
      src.buffer = airBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = noise;
      pitch = filter.frequency;
      src.connect(filter).connect(env);
    } else {
      src = ctx.createOscillator();
      pitch = src.frequency;
      src.connect(env);
    }
    pitch.setValueAtTime(freq[0] * variation, t);
    freq.forEach((f, i) =>
      pitch.exponentialRampToValueAtTime(f * variation, t + (length * i) / Math.max(1, freq.length - 1)),
    );
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(peak, t + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, t + length);
    env.connect(out);
    if (noise) src.start(t, Math.random() * 3);
    else src.start(t);
    src.stop(t + length);
    end = Math.max(end, t + length);
  }
  const air = (t, d, f, g, a) => layer(t, d, f, g, a, 0.75);
  const drops = (n, span, hz) => {
    for (let i = 0; i < n; i++) {
      const f = hz * (0.75 + Math.random() * 0.6);
      layer((i * span) / n, 0.19, [f, f * 1.9, f * 2.1], 0.058, 0.012);
    }
  };
  const bells = (notes, step, len, bright) =>
    notes.forEach((f, i) => {
      layer(i * step, len, [f], 0.044, 0.024);
      layer(i * step, len * 0.55, [f * bright], 0.012, 0.012);
    });
  const breeze = (base, n, step) => {
    for (let i = 0; i < n; i++)
      air(
        i * step,
        step * 2.6,
        [base * 0.65, base * (1 + Math.random()), base * 0.7],
        0.105,
        step * 0.98,
      );
  };
  const call = (t, d, curve) => {
    layer(t, d, curve, 0.068, d * 0.31);
    layer(
      t,
      d,
      curve.map((f) => f * 2.01),
      0.016,
      d * 0.34,
    );
  };
  if (id === 25 || id === "baby" || id === "trike") {
    if (id === 25 || id === "trike") {
      air(0, .56, [220, 105], .18, .065);
      if (id === 25) air(.47, .55, [195, 90], .16, .075);
    }
    air(id === 25 ? .76 : .04, .25, [380, 930, 530], .056, .054);
    return Math.max(end, dinosaurVoice(ctx, out, start, id, variation));
  }
  if (id === "inkBubbles") {
    drops(8, 1.05, 355);
    air(0, 0.55, [240, 950, 490], 0.09, 0.12);
    return end;
  }
  if (Array.isArray(id)) {
    // A breathy onset followed by two short, differently inflected calls.
    const length = id.length >= 5 ? 0.58 : 0.31;
    air(0, 0.19, [id[0], id[1]], 0.045, 0.035);
    call(0, length, id);
    call(
      length + 0.08,
      length * 0.8,
      id.map((hz, i) => hz * (i % 2 ? 0.92 : 1.07)),
    );
    return end;
  }
  switch (id) {
    case 0:
      drops(6, 1.45, 490);
      break;
    case 1:
      air(0, 0.11, [3400, 900], 0.14, 0.005);
      drops(2, 0.23, 990);
      break;
    case 2:
      layer(0, 0.48, [620, 1480, 1560], 0.082, 0.018);
      layer(0.19, 0.42, [960, 1720], 0.028, 0.01);
      break;
    case 3:
      breeze(380, 4, 0.84);
      break;
    case 4:
      air(0, 4, [230, 880, 340], 0.19, 1.35);
      air(0.66, 3.7, [650, 2700, 600], 0.067, 1.18);
      break;
    case 5:
      air(0, 0.65, [290, 2200, 460], 0.24, 0.08);
      air(0.35, 1, [1450, 450], 0.13, 0.14);
      drops(7, 0.72, 800);
      break;
    case 6:
      for (const t of [0, 0.68]) air(t, 0.93, [180, 730, 240], 0.19, 0.21);
      break;
    case 7:
      call(0, 0.54, [870, 1690, 1830, 1220]);
      call(0.59, 0.77, [1100, 1750, 960]);
      break;
    case 8:
      call(0, 3.8, [245, 328, 338, 286, 195]);
      call(1.6, 2.5, [326, 242, 220]);
      break;
    case 9:
      bells([1060, 814, 1330], 0.125, 0.36, 2.67);
      break;
    case 10:
      call(0, 0.28, [1760, 2600, 1950]);
      call(0.32, 0.32, [2040, 1560, 2500]);
      call(0.92, 0.4, [1550, 2280, 2120]);
      break;
    case 11:
      breeze(760, 3, 1);
      break;
    case 12:
      // A gust moves the branch first, then turns individual leaves.
      for (const t of [0, 1.3 + Math.random() * .6]) {
        const strength = .68 + Math.random() * .32;
        air(t, 1.65, [340, 970, 480], .098 * strength, .55);
        for (let i = 0; i < 6; i++) {
          const hz = 1400 + Math.random() * 2300;
          layer(t + .25 + Math.random() * .88, .16 + Math.random() * .31,
            [hz * .5, hz, hz * .72], (.023 + Math.random() * .046) * strength, .04, 1.45);
        }
      }
      break;
    case 13:
      breeze(1420, 5, 0.65);
      drops(14, 3, 720);
      break;
    case 14:
      for (let i = 0; i < 9; i++)
        layer(i * 0.12 + Math.floor(i / 3) * 0.36, 0.11, [2820, 2960], 0.017, 0.024);
      break;
    case 15:
      bells([880, 1320], 0.43, 2.2, 2.4);
      break;
    case 16:
      for (const t of [0, .62 + Math.random() * .23]) {
        for (let i = 0; i < 4; i++) {
          air(t + i * .086, .18, [460, 1380, 660], .049 - i * .006, .035);
        }
      }
      for (const [t, f] of [[.12, 784], [.33, 1175], [.86, 1568], [1.14, 1976]]) {
        layer(t, 1.65, [f], .034, .016);
        layer(t, .65, [f * 2.68], .007, .009);
        layer(t + .09, 1.24, [f * 1.006], .012, .025);
      }
      break;
    case 17:
      bells([392, 494, 587, 784, 988], 0.18, 1.6, 2);
      break;
    case 18:
      bells([1175, 1760, 1480, 2349, 1976], 0.115, 1.1, 2);
      break;
    case 19:
      layer(0, 3, [392, 494, 440], 0.048, 0.75);
      layer(0.17, 3, [588, 740, 660], 0.03, 0.86);
      break;
    case 20:
      layer(0, 1.35, [1976, 1480, 784], 0.031, 0.19);
      bells([1568, 1175, 988], 0.18, 1.25, 2.1);
      break;
    case 21:
      bells([523, 784, 1046, 1318], 0.39, 2.8, 2);
      break;
    case 22:
      breeze(490, 3, 1.27);
      layer(0.2, 3.9, [790, 830, 740], 0.014, 1.12);
      break;
    case 23:
      bells([1760, 2217, 2637], 0.24, 1.55, 2.72);
      break;
    case 24:
      bells([988, 1480], 0.65, 3, 3);
      break;
    case 26:
      call(0, 0.65, [780, 1220, 970]);
      call(0.74, 0.53, [896, 740, 1120]);
      call(1.51, 0.59, [1140, 820, 755]);
      break;
    case 27:
      air(0, 4.5, [180, 510, 320], .15, 1.45);
      air(.85, 3.8, [410, 930, 360], .069, 1.42);
      for (const t of [.62, 2.65 + Math.random() * .4]) {
        const f = 1270 + Math.random() * 390;
        layer(t, .38, [f, f * 1.43, f * .9], .024, .11);
        layer(t + .34, .49, [f * 1.12, f * .81, f], .017, .14);
      }
      break;
  }
  return end;
}

let ambientClip, ambientTimer, ambientPlace, lastAmbient, cueTimer;
const between = (lo, hi) => 1000 * (lo + Math.random() * (hi - lo));
function ambientGain() {
  if (!ambientClip) return;
  const boost = ambientClip.kind === "event" ? 1 : 1.5;
  const level = boost * Math.pow(state.volume.ambient / 100, 0.7) *
    (wonderSpeaking() ? 0.17 : friendChannel ? 0.48 : 1);
  ambientClip.node.gain.setTargetAtTime(level, audio.currentTime, 0.065);
}
function silenceNature(immediate = false) {
  if (!ambientClip) return;
  const { node, cleanup } = ambientClip;
  clearTimeout(cleanup);
  node.gain.setTargetAtTime(0, audio.currentTime, 0.045);
  if (immediate) node.disconnect();
  else setTimeout(() => node.disconnect(), 240);
  ambientClip = null;
}
function playNature(id, kind) {
  if (!audio || document.hidden || !state.volume.ambient) return;
  silenceNature();
  const node = audio.createGain();
  node.gain.value = 0;
  const pan = audio.createStereoPanner?.();
  if (pan) node.connect(pan).connect(audio.destination);
  else node.connect(audio.destination);
  const end = soundTexture(audio, node, id);
  if (pan) {
    const start = kind === "event" ? -0.48 : Math.random() - 0.5;
    pan.pan.setValueAtTime(start, audio.currentTime);
    pan.pan.linearRampToValueAtTime(-start, end);
  }
  ambientClip = {
    node,
    kind,
    id,
    cleanup: setTimeout(() => silenceNature(true), (end - audio.currentTime) * 1000 + 120),
  };
  ambientGain();
}
function stopCue() {
  clearTimeout(cueTimer);
  if (ambientClip?.kind === "event") silenceNature();
}
function sceneSound(id) {
  stopCue();
  silenceNature();
  cueTimer = setTimeout(
    () => {
      if (wonderScene && page === "home") playNature(sceneCues[id], "event");
    },
    ["shoot", "shower"].includes(id) ? 280 : 1350,
  );
}
// Pause each background's clocks outside the visible home screen.
const natureClocks = new Map();
function pauseNature() {
  clearTimeout(ambientTimer);
  const groups = natureClocks.get(ambientPlace);
  if (!groups) return;
  const now = Date.now();
  for (const g of groups) g.remaining = g.due - now;
}
function planNature(place) {
  const pool = soundscapes[place] || seaSounds;
  const groups = natureClocks.get(place) || soundIntervals
    .map(([lo, hi, ids]) => ({
      lo, hi, ids: ids.filter((id) => pool.includes(id)), remaining: between(lo, hi),
    }))
    .filter((g) => g.ids.length);
  natureClocks.set(place, groups);
  const start = Date.now();
  for (const g of groups) g.due = start + g.remaining;
  let welcome = true;
  function tick() {
    if (secretScene || wonderScene || wonderSpeaking() || ambientClip || document.hidden ||
        friendChannel) {
      ambientTimer = setTimeout(tick, 1000);
      return;
    }
    const now = Date.now();
    groups.sort((a, b) => a.due - b.due);
    const available = (g) => g.ids.some((id) => id !== lastAmbient);
    // Give overdue sounds priority. Otherwise greet with a short, familiar sound.
    let g = groups.find((g) => g.due <= now && available(g));
    if (!g && welcome) g = groups.find((g) => g.lo === 5 && available(g)) ||
      groups.find((g) => g.lo === 15 && available(g)) || groups.find(available);
    welcome = false;
    if (g) {
      const choices = g.ids.filter((id) => id !== lastAmbient);
      lastAmbient = choices[Math.floor(Math.random() * choices.length)];
      playNature(lastAmbient, "home");
      g.due = now + between(g.lo, g.hi);
    }
    const next = Math.min(...groups.filter(available).map((g) => g.due));
    ambientTimer = setTimeout(tick, Math.max(5000, next - now));
  }
  ambientTimer = setTimeout(tick, between(2, 5));
}
function syncNature() {
  if (!audio) return;
  const on = state.volume.ambient > 0 && !document.hidden;
  const place =
    on && page === "home" ? state.tank.find((id) => lookup(id).cat === 4) || "initial" : null;
  if (!on || ambientPlace !== place) {
    pauseNature();
    clearTimeout(cueTimer);
    silenceNature(!on);
    ambientPlace = place;
    if (place) planNature(place);
  }
  if (ambientClip?.kind === "preview" && page !== "settings") silenceNature();
  ambientGain();
}
function naturePanel() {
  let index = 0;
  return `<div class="mix"><strong>かんきょうおん</strong><input aria-label="かんきょうおん" type="range" data-vol="ambient" value="${state.volume.ambient}"><output>${state.volume.ambient}%</output></div>
 <details class="audition nature"><summary>しぜんの おとを きく</summary>
 ${scenerySounds.map((group, i) => "<p>" + ["うみ", "おはなばたけ", "おとぎの くに", "よぞら", "こおり", "きょうりゅうの もり"][i] + "</p><div>" + group.map((name) => btn("nature:" + index++, name)).join("") + "</div>").join("")}
 ${btn("nature:stop", "とめる")}<small role="status" id="natureStatus"></small></details>`;
}
