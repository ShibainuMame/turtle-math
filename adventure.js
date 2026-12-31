// Optional fields in lessons keep earlier version-8 backups readable.
const hosts = {
  unicorn: [0, "fairyBow", "たしざんで にじを かけよう！", "いっしょに たしざん しよう！"],
  dolphin: [1, "splash", "ひきざんの うみへ いこう！", "ひきざんで あそぼうよ！"],
  dragon: [2, "spell", "かけざんの まほうを つかおう！", "いっしょに くくを となえよう！"],
  baby: [3, "splash", "わりざんで はんぶんこ！", "がお〜！ わりざん しよう！"],
};
// Other friends follow the wallet for their shop. Mixed goods use their first currency.
for (const id of ids(3)) {
  if (hosts[id]) continue;
  const r = Math.max(0, prices(lookup(id)).findIndex(n => n > 0));
  hosts[id] = [r, ["fairyBow","splash","spell","splash"][r],
    routes[r].name+" いっしょに やろう！", "いっしょに 10もん どうかな？"];
}
const wishes = () => lessonData(state).wishes || [];
function wishButton(id) {
  const saved = wishes().includes(id);
  return btn("wish:" + id, saved ? "♥ はずす" : "♡ ほしい！", "wish" + (saved ? " saved" : ""));
}
function toggleWish(id) {
  if (!lookup(id)?.price || state.items.includes(id)) return;
  const list = wishes();
  if (list.includes(id)) list.splice(list.indexOf(id), 1);
  else if (list.length < 3) list.push(id);
  else {
    const button = $('[data-do="wish:' + id + '"]');
    button.textContent = "3つまでだよ";
    setTimeout(() => { if (button.isConnected) button.outerHTML = wishButton(id); }, 1800);
    return;
  }
  lessonData(state).wishes = list;
  save();
  if (page === "home") drawGoals();
  else $('[data-do="wish:' + id + '"]').outerHTML = wishButton(id);
}
function goalFor(id) {
  const item = lookup(id);
  // Common goods can be bought using any one wallet.
  const richest = routes.reduce((best, r, i) => state[r.wallet] > state[routes[best].wallet] ? i : best, 0);
  const costs = prices(item, richest);
  const gaps = costs.map((cost, i) => Math.max(0, cost - state[routes[i].wallet]));
  const left = gaps.reduce((a,b) => a+b, 0);
  return {item, costs, gaps, left, have: item.price-left, richest};
}
function suggestedLevel(r) {
  const data = lessonData(state), path = state.routes[r];
  const available = [];
  let target = 1, latest = 0;
  for (let i=1; i<=path.open; i++) {
    if (routes[r].stages[i][1] === 8) continue;
    const scores = path.recent[i];
    const last = data.plays[r+"-0-"+i]?.last || 0;
    if (scores.length && last >= latest) {
      latest = last;
      const avg = scores.reduce((a,b) => a+b,0) / scores.length;
      target = i + (avg >= 8 ? 1 : avg < 6 ? -1 : 0);
    }
    if (!playStatus(data, r+"-0-"+i).seconds) available.push(i);
  }
  return available.slice().reverse().find(i => i <= target) || available[0] || 0;
}
function challenge(r) {
  const l = suggestedLevel(r);
  return !l ? "" : btn("adventure:"+r, token(r)+routes[r].name+" Lv."+l, "primary");
}
function goalArt(item) {
  if (item.cat === 5) return turtle("happy", state.wear, item.id);
  if (item.cat === 1) return turtle("happy", item.id);
  return svg(itemArt(item.id));
}
function miniGoal(id) {
  const {item, have} = goalFor(id);
  return btn("goal:"+id, goalArt(item)+'<progress aria-label="'+item.name+'" max="'+item.price+'" value="'+have+'"></progress>',"goal-mini");
}
let inviteTimer, dismissTimer, returnTimer, acceptedHost, offeredHost;
let nextInvite = 0, lastInvite = "", lastGoal, lastRoute;
function drawGoals(content = "", host = "") {
  const dock = $(".goals");
  if (!dock) return;
  clearTimeout(dismissTimer);
  offeredHost = host;
  dock.innerHTML = content ? '<div class="offer">'+content+btn("later","×","close-goal")+'</div>' :
    atlasButton()+wishes().map(miniGoal).join("");
  if (!content) return;
  $(".close-goal").setAttribute("aria-label","とじる");
  // Keep the turtle beside a landscape card without moving the tank or steering during play.
  if (quietHome() && state.motion && innerWidth > innerHeight && pool.turn == null &&
      !pool.pet.classList.contains("yawn") && (pool.mode==="rest" || pool.mode==="travel")) {
    const edge = $(".offer").getBoundingClientRect().right;
    const target = clamp((edge+pool.size*.55-pool.left)/pool.width, .44, .9);
    if (pose.x < target || pool.goal?.x < target) swimTo(pool,target,.42,2.2);
  }
}
function openGoal(id, line = "") {
  const {item, costs, gaps, left, have} = goalFor(id);
  const need = costs.map((n,i) => n ? '<span>'+token(i)+n+"　"+(gaps[i] ? "あと "+gaps[i]+"まい" : "そろった！")+"</span>" : "").join("");
  const study = gaps.map((n,i) => n ? challenge(i) : "").join("");
  drawGoals(`<div class="goal-title">${goalArt(item)}<div>${line}<strong>${item.name}</strong></div></div>
    <progress max="${item.price}" value="${have}"></progress><div class="needs">${need}</div>
    ${item.level > state.bond ? "<small>なかよし Lv."+item.level+"から</small>" : ""}
    ${left ? study || "いまは ひとやすみ" : btn("goalShop:"+id,"ショップへ","primary")}
    ${wishButton(id)}`);
}
function inviteLine(lines) {
  lastInvite = pick(lines.filter(text => text !== lastInvite));
  return lastInvite;
}
function offerAdventure() {
  const playable = routes.map((_,i)=>i).filter(suggestedLevel);
  if (!playable.length) return;
  const friends = state.tank.filter(id => hosts[id] && playable.includes(hosts[id][0]));
  if (friends.length && Math.random() < .45 && (playable.length===1 || friends.some(id=>hosts[id][0]!==lastRoute))) {
    const others = friends.filter(id => hosts[id][0] !== lastRoute);
    const id = pick(others.length ? others : friends), [r,,...lines] = hosts[id];
    lastRoute = r;
    drawGoals('<div class="goal-title">'+svg(itemArt(id))+'<div>'+lookup(id).name+'<strong>'+
      inviteLine(lines)+'</strong></div></div>'+challenge(r), id);
  } else {
    const options = playable.filter(i => i !== lastRoute);
    const choices = options.length ? options : playable;
    const data = lessonData(state);
    const recent = routes.map((_,i) => Math.max(data.lastPlayed?.[i] || 0,
      ...Object.entries(data.plays).filter(([key]) => key.startsWith(i+"-")).map(([,row])=>row.last)));
    const least = Math.min(...choices.map(i => recent[i] || 0));
    const r = pick(Math.random() < .45 ? choices.filter(i => (recent[i] || 0) === least) : choices);
    const goals = [...catalog.values()].filter(i => i.price && !i.restore && i.level <= state.bond &&
      !state.items.includes(i.id) && i.id !== lastGoal && limited[i.id] !== undefined)
      .map(i=>goalFor(i.id)).filter(g => g.gaps[r] && g.gaps.every((n,i)=>!n || playable.includes(i)))
      .sort((a,b)=>a.left-b.left);
    lastRoute = r;
    if (goals.length && Math.random() < .8) {
      const goal = pick(Math.random()<.15 ? goals.slice(-3) : goals.slice(0,3));
      lastGoal = goal.item.id;
      const lines = ["いっしょに あつめよう！", "これ、どうかな？"];
      if (goal.left <= 20) lines.push("あと すこしだね！");
      if (goal.item.cat === 3) lines.push("おともだちに なってみたいな！");
      openGoal(lastGoal, inviteLine(lines));
    } else {
      drawGoals('<div class="goal-title">'+turtle("happy",state.wear)+'<div><strong>'+
        inviteLine(["いっしょに さんすう しよう！","きょうは "+routes[r].name+" どうかな？"])+"</strong></div></div>"+challenge(r));
    }
  }
  if (!offeredHost) {
    const label = document.createElement("small");
    label.textContent = state.name+" より";
    $(".goal-title strong").parentNode.insertBefore(label,$(".goal-title strong"));
  }
  dismissTimer = setTimeout(()=>drawGoals(), 18000);
}
function quietHome() {
  return page==="home" && pool && !document.hidden && !locked && !pool.food && !pool.activity &&
    pool.mode!=="react" && !wonderGuard && !wonderScene && wonderWait==null && !secretScene &&
    !wonderSpeaking() && !friendChannel && !$("dialog[open]");
}
function planAdventure() {
  clearTimeout(inviteTimer);
  if (!$(".offer")) drawGoals();
  const pace = lessonData(state).invitePace ?? 1;
  if (!pace) return;
  const factor = pace===2 ? 2 : 1;
  function tick() {
    if (document.hidden) return;
    if (quietHome() && !$(".offer")) {
      offerAdventure();
      nextInvite = Date.now()+factor*between(90,180);
    }
    inviteTimer=setTimeout(tick,Math.max(5000,nextInvite-Date.now()));
  }
  inviteTimer=setTimeout(tick,Math.max(factor*between(25,55),nextInvite-Date.now()));
}
function startAdventure(r) {
  const l = suggestedLevel(r);
  if (!l) return drawGoals();
  miniMode = false;
  acceptedHost = offeredHost;
  route=r; level=l; table=0; training=mixed=false;
  choose();
}
function welcomeBack(actor) {
  function tryWelcome() {
    if (page!=="home" || !state.tank.includes(actor)) return;
    if (!quietHome()) {
      returnTimer=setTimeout(tryWelcome,1000);
      return;
    }
    beginSecret({actor,partner:"turtle",id:hosts[actor][1],invited:true});
  }
  returnTimer=setTimeout(tryWelcome,1200);
}
function stopAdventure() {
  clearTimeout(inviteTimer);
  clearTimeout(dismissTimer);
  clearTimeout(returnTimer);
  offeredHost = null;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearTimeout(inviteTimer);
  else if (page === "home" && pool && !pool.activity && !secretScene?.replay && !wonderScene)
    planAdventure();
});
