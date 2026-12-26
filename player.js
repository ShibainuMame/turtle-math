// A device preference, intentionally excluded from exported game saves.
const playerKey = "turtleMath.player",
  visitKey = "turtleMath.visit";
const presets = Object.keys(callBank)
  .filter((k) => k.endsWith("！") && !k.includes(" "))
  .map((k) => k.slice(0, -1));
const welcomes = Object.keys(callBank).filter((k) => k.includes(" "));
let player = "",
  returning = false;
function visit(now = Date.now()) {
  try {
    const last = Number(localStorage.getItem(visitKey));
    localStorage.setItem(visitKey, String(now));
    return last > 0 && now - last >= 3 * 86400000;
  } catch {
    return false;
  }
}
try {
  const saved = localStorage.getItem(playerKey);
  if (presets.includes(saved)) player = saved;
} catch {}
returning = visit();
const namedScenes = new Set([
  "begin",
  "yes",
  "combo",
  "retry",
  "perfect",
  "meal",
  "bond",
  "hello",
  "welcome",
  "pet",
]);
const lastNamed = new Set();
function address(scene, text, force = false) {
  if (!player || !namedScenes.has(scene)) return text;
  // Give short answers room between calls. Taps always greet the player.
  if (!force && (lastNamed.has(scene) || Math.random() < 0.35)) {
    lastNamed.delete(scene);
    return text;
  }
  lastNamed.add(scene);
  return player + (scene === "retry" ? "。" : "！") + " " + text;
}
function greeting() {
  const away = returning;
  returning = false;
  if (away) return address("welcome", pick(welcomes), true);
  return address("hello", hungryNow() ? appetiteLine(belly(state)) : pick(lines.home), true);
}
function setPlayer(value) {
  if (value !== "" && !presets.includes(value)) return;
  player = value;
  lastNamed.clear();
  try {
    if (player) localStorage.setItem(playerKey, player);
    else localStorage.removeItem(playerKey);
  } catch {
    warning("なまえを ほぞん できなかったよ。");
  }
}
function playerScreen() {
  panel(
    "player",
    "よびかた",
    `
 <div class="call-demo" role="status">${player ? player + "！" : "なんて よぼうかな？"}</div>
 <div class="player-tools">${btn("clearPlayer", "よばない", player ? "" : "selected")}${btn("settings", "できた", "primary")}</div>
 <div class="presets">${presets.map((n, i) => btn("preset:" + i, n, player === n ? "selected" : "")).join("")}</div>
 <small>えらばなくても あそべるよ</small>`,
    "happy",
  );
}
function previewPlayer(i) {
  const n = presets[i];
  if (!n) return;
  setPlayer(n);
  document.querySelectorAll(".presets button,[data-do=clearPlayer]").forEach((b) => {
    const on = b.dataset.do === "preset:" + i;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", String(on));
  });
  const text = n + "！";
  $(".call-demo").textContent = text + (state.voice && state.volume.voice ? "" : "（こえは おやすみ）");
  speak(text);
}
