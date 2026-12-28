// Original home score. The four quiz scores are in music.js.
const scores = {
  home: {
    step: 510,
    notes: [
      76, 0, 71, 74, 0, 69, 71, 0, 72, 0, 67, 0, 64, 67, 69, 0, 71, 74, 0, 78, 76, 0, 74, 0, 69, 0, 72,
      71, 0, 67, 0, 0,
    ],
    bass: [48, 53, 55, 50],
  },
};
const effects = {
  startQuiz: [523, 659, 784, 1047],
  finishQuiz: [659, 784, 1047, 988, 1319],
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
  if (!started || !audio || !state.sound || !state.volume.sound || document.hidden) return;
  effects[id].forEach((f, i) =>
    pluck(
      buses.sound,
      f,
      audio.currentTime + delay + i * 0.115,
      id === "tap" ? 0.08 : 0.36,
      id === "rumble" ? 0.055 : id === "tap" ? 0.065 : id === "retry" ? 0.1 : 0.15,
    ),
  );
}
const samples = {};
let previewSong = null,
  transport;
const musicBuses = ["home", ...lessonSongs.map((_, i) => "lesson" + i)];
function scheduleNotes() {
  if (!transport || document.hidden) return;
  const s = transport,
    now = audio.currentTime;
  // Schedule against the audio clock, never the UI frame rate.
  while (s.origin + s.events[s.index].start < now + 0.32) {
    const e = s.events[s.index++];
    const when = s.origin + e.start;
    if (when >= now - 0.025) playSample(audio, buses[track], samples, e, Math.max(now, when));
    if (s.index === s.events.length) {
      s.index = 0;
      s.origin += s.duration;
    }
  }
}
function syncMusic() {
  if (document.hidden || !state.sound || !state.volume.sound) hushFriend();
  syncNature();
  if (page !== "settings") previewSong = null;
  if (!audio) return;
  const next =
    !state.music || !state.volume.music
      ? null
      : page === "quiz"
        ? "lesson" + route
        : previewSong === "silent"
          ? null
          : previewSong || "home";
  for (const id of [...musicBuses, "sound"]) {
    const value =
      id === "sound" ? (state.sound ? state.volume.sound : 0) : id === next ? state.volume.music : 0;
    const duck = currentVoice ? (id === "sound" ? 0.27 : 0.34) : 1;
    const gain = buses[id].gain;
    gain.setTargetAtTime(
      (duck * value) / 100,
      audio.currentTime,
      id === "sound" ? 0.012 : currentVoice ? 0.055 : 0.15,
    );
  }
  if (track === next) return;
  clearInterval(beatTimer);
  transport = null;
  track = next;
  if (!next) return;
  if (next !== "home") {
    transport = { ...arrangeSong(Number(next.slice(6))), index: 0, origin: audio.currentTime + 0.07 };
    scheduleNotes();
    beatTimer = setInterval(scheduleNotes, 100);
    return;
  }
  const score = scores.home;
  let tick = 0;
  const play = () => {
    if (document.hidden) return;
    const t = audio.currentTime + 0.03;
    const note = (n, length, vol) => pluck(buses.home, 440 * 2 ** ((n - 69) / 12), t, length, vol);
    if (tick % 8 === 0) note(score.bass[tick / 8], 2.1, 0.19);
    if (score.notes[tick]) note(score.notes[tick], 1.5, 0.15);
    tick = (tick + 1) % score.notes.length;
  };
  play();
  beatTimer = setInterval(play, score.step);
}
function songPanel() {
  return (
    '<section class="audition music-list"><strong>おんがくを きく</strong><div>' +
    lessonSongs
      .map((s, i) =>
        btn(
          "song:lesson" + i,
          token(i) +
            "<span>" +
            s.title +
            "<small>" +
            s.bpm +
            " BPM ・ " +
            Math.round((60 * beatsPerSong) / s.bpm) +
            "びょう</small></span>",
        ),
      )
      .join("") +
    "</div>" +
    btn("song:home", "ホームの きょく") +
    btn("song:silent", "とめる") +
    '<small role="status" id="nowPlaying"></small></section>'
  );
}
function updateSongPanel() {
  if (page !== "settings" || !$("#nowPlaying")) return;
  for (const el of document.querySelectorAll(".music-list button")) {
    const chosen = el.dataset.do === "song:" + (previewSong || "home");
    el.classList.toggle("selected", chosen && !!track);
    el.setAttribute("aria-pressed", String(chosen && !!track));
  }
  $("#nowPlaying").textContent = !audio
    ? "この ききでは おとが でないよ"
    : !state.music
      ? "BGMを ONに してね"
      : !state.volume.music
        ? "BGMの おとを あげてね"
        : !track
          ? "とめたよ"
          : "♪ " + (track === "home" ? "ホームの きょく" : lessonSongs[Number(track.slice(6))].title);
}
const pick = (a) => a[rand(a.length)];
function activate() {
  if (started) return;
  started = true;
  try {
    audio = new AudioContext();
    for (const id of [...musicBuses, "sound"]) {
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
    } else {
      audio?.resume().catch(() => {});
      scheduleNotes();
    }
    syncMusic();
  });
  japanese();
}
