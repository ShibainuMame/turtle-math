const lines = {
  begin: ["いっしょに とこう！", "まずは ひともん！", "さんすう、はじめよう！"],
  combo: ["すごい！ つづいてるよ！", "きらきら コンボ！", "その ちょうし！", "わあ、のってきたね！"],
  half: ["はんぶん できたよ！", "ここまで きたね！", "おりかえしだよ！"],
  three: ["あと さんもんだよ！", "のこりは みっつ！", "あと みっつ、たのしもう！"],
  two: ["あと にもんだよ！", "のこりは ふたつ！", "あと ふたつ、いっしょにね！"],
  one: ["あと いちもんだよ！", "のこりは ひとつ！", "あと ひとつで ゴール！"],
  last: ["さいごも ゆっくりね。", "さいごの もんだいだよ！", "さいごも いっしょにね！"],
  finish: ["さいごまで がんばったね！", "ぜんぶ とけたね！", "ゴール！ よく できたね！"],
  perfect: ["パーフェクト！ すごいね！", "ぜんぶ いっぱつ せいかい！", "きんぴかの パーフェクト！"],
  starwin: ["おほしさま ゲット！", "ほしが きらりん！", "ほしが ふえたよ！"],
  best: ["きろく こうしん！", "いままでで いちばん！", "じぶんの きろくを こえたね！"],
  home: ["いっしょに あそぼう！", "きょうは なにする？", "えへへ、あえて うれしいな！"],
  hungry: ["ごはんに しようかな？", "おなかが きゅるるん。"],
  yes: ["やったあ、せいかい！", "できたね！", "わあ、ばっちり！"],
  retry: ["おしいね。もう いっかい！", "ゆっくりで いいよ。", "いっしょに かんがえよ？"],
  buy: ["えへへ、うれしいな！", "わあ、ありがとう！"],
  bond: ["もっと なかよし！", "ぎゅって してもいい？"],
  unlock: ["つぎの レベルが あいたよ！", "あたらしい レベルだよ！", "つぎの もんだいに すすめるよ！"],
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
    syncMusic();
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
function speak(text, after) {
  stopVoice();
  if (!canSpeak()) return;
  // The name is a separate, locally bundled vocative. Never use it in a request.
  const prefix =
    player && [player + "！", player + "。"].find((n) => text === n || text.startsWith(n + " "));
  const first = prefix || text;
  const local = callBank[first];
  const rest = prefix ? text.slice(prefix.length).trim() : "";
  const name = clips.get(first);
  if (local && !window.Audio) return;
  if ((!local && !name) || !window.Audio) return readAloud(text);
  const clip = (currentVoice = new Audio());
  syncMusic();
  clip.volume = state.volume.voice / 100;
  // play() can reject after a newer line starts. Never replay a stale line.
  const fallback = () => {
    if (clip !== currentVoice) return;
    stopVoice();
    if (!local) readAloud(text);
  };
  clip.onerror = fallback;
  clip.onended = () => {
    if (currentVoice !== clip) return;
    currentVoice = null;
    syncMusic();
    if (rest) speak(rest, after);
    else after?.();
  };
  clip.src = local
    ? "data:audio/mpeg;base64," + local
    : embeddedVoices[name] || "assets/audio/voice/" + name;
  try {
    clip.play()?.catch(fallback);
  } catch {
    fallback();
  }
}

// Avoid repeating the last choice for each situation, even between rounds.
const previousLine = new Map();
function studyLine(scene) {
  const text = pick(lines[scene].filter((t) => t !== previousLine.get(scene)));
  previousLine.set(scene, text);
  return text;
}
