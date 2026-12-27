// Original 4/4 scores. One cell = one eighth note, 1 = tonic, 8 = octave,
// "-" sustains a note, "." leaves space. Each row is a four-bar phrase.
const beatsPerSong = 36 * 4;
const lessonSongs = [
  {
    title: "わくわく おさんぽ",
    bpm: 120,
    key: 60,
    lead: "wood",
    parts: [
      "1465 3.56.5.3 4-6.5... 3.21.3.6 5--.2...",
      "1245 3.56.5.8 6-4.2... 4.65.4.3 2--.7...",
      "6341 6-8.6.5. 7.53..23 4-6.8.6. 5--.3...",
      "6245 6-8.6.3. 4.62..34 6.54.3.2 5---..2.",
      "1465 3.56.5.3 4-6.5.4. 3.21.3.6 5--.2...",
      "1245 3.56.8.9 8-6.4... 4.65.4.3 2--.5...",
      "3416 5.3..2.3 6.4..5.6 8-53..21 3--.6...",
      "2415 4.2..3.4 6.8..6.4 5.32.1.3 2---..5.",
      "1455 3.56.5.3 4-6.8... 7.65.4.2 5---....",
    ],
  },
  {
    title: "うみの ぼうけん",
    bpm: 116,
    key: 53,
    lead: "pan",
    parts: [
      "1524 .5-8..98 7--..5.. .4-6..54 6--.4...",
      "1564 .5-8..95 7--.2.5. .3-6..8. 6---..4.",
      "2645 4--.2..4 3-..6.8. 8--.6..4 5-..2...",
      "3245 7--.5..3 6-..4.2. .4-6..8. 9---..7.",
      "1524 .5-8..98 7--..5.2 .4-6..54 6--.4...",
      "1564 .5-8..95 7--..9.7 .8-6..3. 4---....",
      "4163 .8.6-..4 .5.3-..5 .6.8-..6 7---..5.",
      "2415 .6.4-..2 .4.6-..8 5--.3..1 2---....",
      "6455 .3-6..8. 6--..4.. .2-5..76 5---....",
    ],
  },
  {
    title: "うちゅうへ しゅっぱつ",
    bpm: 128,
    key: 62,
    lead: "orbit",
    parts: [
      "6415 6..3.68. 4..1.46. 5.3.8--. 7..5....",
      "6415 6..3.68. 4..1.46. 8.5.3..2 5---....",
      "1364 3-5..8.5 3-7..5.. 6-3..6.8 4--.6...",
      "1325 3-5..8.9 7-5..3.. 4.2..4.6 5---..7.",
      "6415 6..3.68. 4..1.46. 5.3.8--. 7..9.75.",
      "6415 6..3.68. 4..1.46. 8.5.3..2 5---....",
      "4263 8..6..4. 6..4..2. 3..6..8. 7--.5...",
      "4265 8..6..4. 6..4..2. 3.6.8.9. 7---....",
      "4125 4..6.48. 3..5.38. 6..4.2.. 5---....",
    ],
  },
  {
    title: "もりの カーニバル",
    bpm: 122,
    key: 55,
    lead: "flute",
    parts: [
      "1251 5-32.3.. 4-24.6.. 5..2.7-6 5---....",
      "1451 5-32.3.. 6-46.8.. 7.65.4-2 3---....",
      "4165 8-..6-54 5-..3... 6-..8-65 7---.5..",
      "4125 8-..6-54 5-..3.1. 2-46.4-2 5---....",
      "1251 5-32.3.. 4-24.6.. 5..2.7-6 5---..3.",
      "1451 5-32.3.. 6-46.8.. 9.87.5-2 8---....",
      "6253 3.6.8--6 4.2.4... 5.7.9--7 5.3.5...",
      "6245 3.6.8--6 4.2.4... 6-54.6-8 7---....",
      "1455 5-32.3.. 4-46.8.. 7-65.4.. 2---....",
    ],
  },
];
function pitch(song, n) {
  const i = n - 1;
  return song.key + 12 * Math.floor(i / 7) + [0, 2, 4, 5, 7, 9, 11][(i + 7) % 7];
}
function arrangeSong(id) {
  const song = lessonSongs[id],
    beat = 30 / song.bpm,
    events = [];
  const bars = song.parts.flatMap((row) => {
    const [roots, ...melodies] = row.split(" ");
    return melodies.map((m, i) => [Number(roots[i]), m]);
  });
  const duration = bars.length * 8 * beat;
  bars.forEach(([root, m], bar) => {
    const soft = bar >= 24 && bar < 28,
      end = bar === bars.length - 1;
    const note = (at, voice, degree, len, vol, shift = 0) => {
      const start = (bar * 8 + at) * beat;
      events.push({
        start,
        voice,
        midi: pitch(song, degree) + shift,
        length: Math.min(len * beat, duration - start),
        vol: vol * [1.1, 0.89, 0.9, 1][id] * (soft ? 0.8 : 1),
      });
    };
    const chord = (at, v, len, vol) =>
      [0, 2, 4].forEach((k, j) => note(at + j * 0.048, v, root + k, len, vol, root + k > 7 ? -12 : 0));
    for (let i = 0; i < 8; i++)
      if (+m[i]) {
        let n = 1;
        while (m[i + n] === "-") n++;
        note(i, song.lead, +m[i], n - 0.06, id === 3 ? 0.115 : 0.138);
      }
    // Bass and soft percussion leave the top of the mix clear for the turtle.
    const low = root >= 5 ? -24 : -12;
    note(0, "bass", root, 2.7, 0.135, low);
    if (!end) note(id === 1 ? 3.5 : 4, "bass", root + (bar % 2 ? 4 : 0), 2, 0.095, low);
    const drum = (i, v, g) => note(i, v, 1, 0.85, g);
    if (!soft) drum(0, "kick", 0.095);
    if (end) {
      // A two-beat pickup resolves into the downbeat of the next loop.
      note(4, "bass", root, 1.6, 0.07, low);
      note(5, song.lead, [2, 2, 7, 4][id], 0.8, 0.064);
      note(6.5, song.lead, [5, 4, 5, 2][id], 0.85, 0.073);
      return;
    }
    switch (id) {
      case 0:
        [2, 6].forEach((i) => chord(i, "uke", 1.3, 0.047));
        if (bar % 2 === 0) chord(3.5, "uke", 0.65, 0.026);
        drum(4, "kick", 0.068);
        drum(6, "rim", 0.045);
        break;
      case 1:
        [0, 3, 5].forEach((i, j) => note(i, "marimba", root + [2, 4, 0][j], 1.9, 0.077));
        drum(3, "rim", 0.05);
        drum(5, "kick", 0.08);
        break;
      case 2:
        [0, 1, 3, 4, 6].forEach((i, j) => note(i, "pulse", root + [0, 4, 2, 4, 0][j], 0.86, 0.043));
        drum(4, "kick", 0.085);
        drum(2, "rim", 0.038);
        drum(6, "rim", 0.042);
        break;
      case 3:
        [1, 3, 6, 7].forEach((i, j) => note(i, "wood", root + [0, 2, 4, 2][j], 1, 0.058));
        drum(3, "rim", 0.048);
        drum(6, "kick", 0.066);
        break;
    }
    if (!soft)
      for (const i of [
        [1, 5],
        [2, 6, 7],
        [1, 3, 5, 7],
        [0, 2, 5],
      ][id])
        drum(i, "shaker", 0.035);
  });
  return { duration, events: events.sort((a, b) => a.start - b.start) };
}

// Reuse short mono samples synthesized locally, one per instrument.
function makeTimbre(ctx, voice) {
  const sr = 24000,
    drum = ["kick", "rim", "shaker"].includes(voice);
  const buf = ctx.createBuffer(1, drum ? 4800 : sr * 1.5, sr),
    out = buf.getChannelData(0);
  const sin = Math.sin,
    exp = Math.exp;
  let seed = 71,
    last = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr,
      x = t * 2 * Math.PI * (voice === "bass" ? 110 : 440);
    seed = (seed * 16807) % 2147483647;
    const noise = seed / 1073741824 - 1;
    let y;
    switch (voice) {
      case "wood":
        y =
          sin(x) * exp(-6 * t) +
          0.42 * sin(3.02 * x) * exp(-24 * t) +
          0.18 * sin(6.2 * x) * exp(-45 * t);
        break;
      case "uke":
        y =
          (sin(x) + 0.42 * sin(2.004 * x) + 0.25 * sin(3 * x) + 0.12 * sin(4 * x)) * exp(-8 * t) +
          0.13 * noise * exp(-130 * t);
        break;
      case "marimba":
        y = sin(x) * exp(-4.4 * t) + 0.4 * sin(4 * x) * exp(-20 * t);
        break;
      case "pan":
        y =
          (sin(x) + 0.25 * sin(1.006 * x) + 0.28 * sin(2 * x) + 0.16 * sin(3.01 * x) * exp(-7 * t)) *
          exp(-3.6 * t);
        break;
      case "orbit":
        y =
          sin(x + 0.66 * sin(x * 2) * exp(-11 * t)) * exp(-3 * t) + 0.15 * sin(x * 1.004) * exp(-4 * t);
        break;
      case "pulse":
        y = (sin(x) + 0.32 * sin(3 * x) + 0.09 * sin(5 * x)) * exp(-9 * t);
        break;
      case "flute":
        y =
          (sin(x + 0.16 * sin(t * 32)) + 0.13 * sin(2 * x) + 0.025 * noise) *
          exp(-0.94 * t) *
          Math.min(1, t * 28);
        break;
      case "bass":
        y = (sin(x) + 0.36 * sin(x * 2) + 0.1 * sin(x * 3)) * exp(-3 * t);
        break;
      case "kick":
        y = sin(2 * Math.PI * (60 * t + 1.9 * (1 - exp(-47 * t)))) * exp(-22 * t);
        break;
      case "rim":
        y = (sin(1.12 * x) + 0.4 * sin(2.03 * x) + 0.3 * noise) * exp(-52 * t);
        break;
      case "shaker":
        y = (noise - last) * exp(-31 * t);
        break;
    }
    last = noise;
    out[i] = y * Math.min(1, t * 350, (out.length - i) / 450) * 0.72;
  }
  return buf;
}
function playSample(ctx, bus, cache, e, when) {
  const buffer = (cache[e.voice] ??= makeTimbre(ctx, e.voice));
  const src = ctx.createBufferSource(),
    env = ctx.createGain();
  src.buffer = buffer;
  const rate = buffer.duration < 0.3 ? 1 : 2 ** ((e.midi - (e.voice === "bass" ? 45 : 69)) / 12);
  src.playbackRate.value = rate;
  const len = Math.min(e.length, buffer.duration / rate);
  env.gain.setValueAtTime(e.vol, when);
  env.gain.setValueAtTime(e.vol, when + len * 0.67);
  env.gain.linearRampToValueAtTime(0, when + len);
  src.connect(env).connect(bus);
  src.start(when);
  src.stop(when + len);
}
