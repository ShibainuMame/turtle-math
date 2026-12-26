// Two original scores. Each tick triggers only a short pluck and occasional bass.
const scores = {
  home: {
    step: 510,
    notes: [
      76, 0, 71, 74, 0, 69, 71, 0, 72, 0, 67, 0, 64, 67, 69, 0, 71, 74, 0, 78, 76, 0, 74, 0, 69, 0, 72,
      71, 0, 67, 0, 0,
    ],
    bass: [48, 53, 55, 50],
  },
  study: {
    step: 325,
    notes: [
      72, 76, 0, 79, 74, 0, 76, 0, 69, 72, 76, 0, 74, 71, 0, 0, 67, 71, 74, 0, 79, 76, 0, 74, 72, 69, 0,
      64, 67, 0, 69, 71,
    ],
    bass: [48, 45, 43, 41],
  },
};
const effects = {
  rumble: [242, 181, 269, 337],
  tap: [540],
  streak3: [698, 880, 1047],
  streak5: [659, 831, 988, 1319],
  streak8: [587, 740, 880, 1175, 1480],
  perfect: [784, 988, 1175, 1568, 1976, 2349],
  yes: [660, 880],
  retry: [392, 440],
  coin: [1175, 1568],
  buy: [523, 784, 1047],
  eat: [300, 420, 340],
  unlock: [523, 659, 784, 988, 1047],
  bond: [587, 740, 880, 1175, 1480, 1175],
};
let audio,
  started = false,
  track,
  beatTimer;
const buses = {};
function pluck(bus, hz, when, duration, loud) {
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(loud, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain).connect(bus);
  osc.start(when);
  osc.stop(when + duration);
}
function effect(id, delay = 0) {
  if (!started || !audio || !state.sound || document.hidden) return;
  effects[id].forEach((f, i) =>
    pluck(
      buses.sound,
      f,
      audio.currentTime + delay + i * 0.115,
      id === "tap" ? 0.08 : 0.36,
      id === "rumble" ? 0.055 : id === "tap" ? 0.065 : 0.18,
    ),
  );
}
function syncMusic() {
  if (!audio) return;
  const next =
    !state.music || document.hidden
      ? null
      : ["quiz", "learn", "result"].includes(page)
        ? "study"
        : "home";
  for (const id of ["home", "study", "sound"]) {
    const value =
      id === "sound" ? (state.sound ? state.volume.sound : 0) : id === next ? state.volume.music : 0;
    const duck = currentVoice ? (id === "sound" ? 0.3 : 0.42) : 1;
    buses[id].gain.setTargetAtTime(
      (duck * value) / 100,
      audio.currentTime,
      id === "sound" ? 0.01 : 0.18,
    );
  }
  if (track === next) return;
  clearInterval(beatTimer);
  track = next;
  if (!next) return;
  const score = scores[next];
  let tick = 0;
  const play = () => {
    const t = audio.currentTime + 0.03;
    const note = (n, length, vol) => pluck(buses[next], 440 * 2 ** ((n - 69) / 12), t, length, vol);
    if (tick % 8 === 0) note(score.bass[tick / 8], 2.1, 0.19);
    if (score.notes[tick]) note(score.notes[tick], next === "home" ? 1.5 : 0.83, 0.15);
    tick = (tick + 1) % score.notes.length;
  };
  play();
  beatTimer = setInterval(play, score.step);
}
const pick = (a) => a[rand(a.length)];
function activate() {
  if (started) return;
  started = true;
  try {
    audio = new AudioContext();
    for (const id of ["home", "study", "sound"]) {
      const bus = (buses[id] = audio.createGain());
      bus.gain.value = 0;
      bus.connect(audio.destination);
    }
    audio.resume().catch(() => {});
    syncMusic();
  } catch {
    audio = null;
  }
  if (page === "home") speak($(".say").textContent);
}
if (typeof document !== "undefined") {
  for (const event of ["pointerdown", "keydown", "click"])
    document.addEventListener(event, activate, { capture: true, once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopVoice();
      audio?.suspend().catch(() => {});
    } else audio?.resume().catch(() => {});
    syncMusic();
  });
  japanese();
}
