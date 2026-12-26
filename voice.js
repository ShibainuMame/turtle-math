const lines = {
  home: ["いっしょに あそぼう！", "きょうは なにする？", "えへへ、あえて うれしいな！"],
  hungry: ["ごはんに しようかな？", "おなかが きゅるるん。"],
  yes: ["やったあ、せいかい！", "できたね！", "わあ、ばっちり！"],
  retry: ["おしいね。もう いっかい！", "ゆっくりで いいよ。", "いっしょに かんがえよ？"],
  buy: ["えへへ、うれしいな！", "わあ、ありがとう！"],
  bond: ["もっと なかよし！", "ぎゅって してもいい？"],
  unlock: ["つぎの レベルが あいたよ！", "あたらしい レベルだよ！"],
  cuddle: ["だいすき！", "もっと なでて？", "えへへ、くすぐったいよ！"],
  play: [
    "すやすや…",
    "くるりん！",
    "ウインク！",
    "ぴょん ぴょん！",
    "ゆらゆら〜",
    "おどろうよ！",
    "やっほー！",
    "きらきら ターン！",
    "おそらを すいすい！",
    "いっしょに ステップ！",
    "ずっと なかよし！",
  ],
  eat: [
    "もぐもぐ！",
    "もぐもぐ！ おいしい！",
    "しゃきしゃき！",
    "しゃきしゃき！ おいしい！",
    "ぽりぽり！",
    "ぽりぽり！ おいしい！",
    "あまいね！",
    "あまいね！ おいしい！",
    "しあわせ〜！",
    "しあわせ〜！ おいしい！",
  ],
  dress: ["また あそぼう！", "わあ、すてき！", "とっても にあうね！"],
};
// Keep numbering stable when adding clips. The standalone build fills embeddedVoices.
const embeddedVoices = {};
const clips = new Map();
for (const [scene, texts] of Object.entries(lines)) {
  texts.forEach((text, index) => {
    clips.set(text, scene + "_" + String(index + 1).padStart(2, "0") + ".mp3");
  });
}
let currentVoice = null;
function stopVoice() {
  if (currentVoice) {
    const old = currentVoice;
    currentVoice = null;
    old.onerror = old.onended = null;
    old.pause();
    old.removeAttribute("src");
    old.load();
  }
  window.speechSynthesis?.cancel();
}
function japanese() {
  return window.speechSynthesis?.getVoices().find((v) => v.localService && /^ja($|[-_])/i.test(v.lang));
}
function canSpeak() {
  return state.voice && started && !document.hidden && state.volume.voice > 0;
}
function readAloud(text) {
  if (!canSpeak()) return;
  const voice = japanese();
  if (!voice || !window.SpeechSynthesisUtterance) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.voice = voice;
  const gentle = lines.retry.includes(text) || lines.hungry.includes(text);
  u.pitch = gentle ? 1.16 : 1.28;
  u.rate = gentle ? 0.87 : 0.97;
  u.volume = state.volume.voice / 100;
  speechSynthesis.speak(u);
}
function speak(text) {
  stopVoice();
  if (!canSpeak()) return;
  const name = clips.get(text);
  if (!name || !window.Audio) return readAloud(text);
  const clip = (currentVoice = new Audio());
  clip.volume = state.volume.voice / 100;
  // play() can reject after a newer line starts. Never replay a stale line.
  const fallback = () => {
    if (clip !== currentVoice) return;
    stopVoice();
    readAloud(text);
  };
  clip.onerror = fallback;
  clip.onended = () => {
    if (currentVoice === clip) currentVoice = null;
  };
  clip.src = embeddedVoices[name] || "assets/audio/voice/" + name;
  try {
    clip.play()?.catch(fallback);
  } catch {
    fallback();
  }
}
