// A ten-question lesson and a mini lesson share the same cooldown key.
// Stamps are a lifetime total, so leaving a chest closed never loses later stamps.
function treasure(s) {
  return (lessonData(s).treasure ??= { stamps:0, mini:0, opened:0, dates:[], stats:{} });
}
function stampCount(t) {
  return t.stamps - 3*t.opened;
}
function stampLesson(g, record) {
  const t = treasure(state);
  if (g.mini) {
    record.rounds++;
    t.mini = (t.mini + 1) % 3;
    if (t.mini) return;
  }
  t.stamps++;
  g.stamped = true;
}
function stampLabel(t) {
  const n = stampCount(t);
  return n >= 3 ? "あけよう！" : "あと "+(3-n)+"かい！";
}
function chestArt() {
  return svg(
    oval(40,71,36,6,"#14475930") +
    '<g class="lid">'+paint("M6 39V25Q6 11 23 11H57Q74 11 74 25V39Z","#ef7962")+
    path("M11 28Q11 16 24 16H56Q68 16 68 28","#ffb278")+
    box(15,12,9,24,"#ffda63",ink,3)+box(56,12,9,24,"#ffda63",ink,3)+'</g>'+
    box(6,35,68,35,"#b45b48",ink,8)+box(9,37,62,25,"#ed8656","none")+
    repeat(2,i=>box(14+43*i,36,9,33,"#ffd259",ink,3))+
    box(4,32,72,10,"#ffe488",ink,4)+box(29,32,22,23,"#ffcf48",ink,6)+
    path("M37 49V45A5 5 0 1 1 43 45V49Z",ink)+shine(11,19,.8)+shine(67,55,.52));
}
function chestBadge() {
  const t=state.lessons?.treasure || {stamps:0,opened:0}, n=stampCount(t);
  return btn("chest",chestArt()+'<span>'+(n>=3 ? "スタンプ "+n+"こ" : "たからばこ "+n+" / 3")+'<strong>'+stampLabel(t)+'</strong></span>',"chest-badge");
}
function chestPage() {
  const t=treasure(state), n=stampCount(t);
  const item = lookup(chestPrizes[t.opened]?.[0]);
  panel("chest","さんすう たからばこ",`<div class="treasure">
    <div class="big-box">${chestArt()}</div>
    <div class="seals">${repeat(3,i=>starIcon(n>i))}</div>
    <h2>スタンプ ${n}こ ・ ${stampLabel(t)}</h2>
    ${n>=3 ? btn("openChest","たからばこを あける","primary") : ""}
    <p>つぎは ${item ? item.name : "きねん メダル"}</p>
    ${btn("learn","さんすうで あそぶ！",n<3?"primary":"")}
    <p>10もんで スタンプ 1こ<br>ちょこっとは 3かいで 1こ（${t.mini} / 3）</p>
    <small>あけた たからばこ ${t.opened}こ ・ きねん メダル ${Math.max(0,t.opened-chestPrizes.length)}こ</small>
  </div>`,"cheer");
}
function openChest() {
  if (page!=="chest" || locked) return;
  const t=treasure(state);
  if (stampCount(t)<3) return;
  const id=chestPrizes[t.opened]?.[0], item=lookup(id);
  const added=item && !state.items.includes(id);
  if (added) state.items.push(id);
  t.opened++;
  if (item) t.dates.push(Date.now());
  if (!save()) {
    if (added) state.items.pop();
    if (item) t.dates.pop();
    t.opened--;
    return;
  }
  const label=item ? item.name : "きねん メダル "+(t.opened-chestPrizes.length)+"こめ";
  const help=item ? "もちもの → "+categories[item.cat]+" で "+(item.cat===2?"かざろう！":"つけよう！") :
    "たからばこに きろくしたよ！";
  panel("prize","たからばこ",`<div class="treasure opening">
    <div class="big-box">${chestArt()}<span class="box-stars">${starIcon(true)}${starIcon(true)}</span></div>
    <div class="reveal"><div class="show-prize">${item ? goalArt(item) : starIcon(true)}</div>
    <h2>${label}</h2><p>${help}</p></div></div>`,"happy");
  const root=$(".opening");
  const delay=state.motion ? 1650 : 800;
  root.insertAdjacentHTML("afterbegin",particles(state.motion ? 14 : 0));
  // Keep the prize on screen until a separate, deliberate action.
  for (const el of document.querySelectorAll("header,.heading")) el.inert=true;
  setTimeout(()=>{
    $("header").inert=false;
    if (!root.isConnected) return;
    $(".heading").inert=false;
    root.insertAdjacentHTML("beforeend",(item ? btn("prizeBag:"+id,"もちものへ","primary") : "")+btn("home","ホームへ"));
    if (!document.hidden) {
      effect("unlock");
      speak("いっぱい がんばったね！");
    }
  },delay);
}
function miniReport() {
  const t=lessonData(state).treasure;
  if (!t) return "";
  const rows=Object.entries(t.stats).map(([k,s])=>{
    const [r,mode,l]=k.split("-").map(Number);
    return `<tr><td>${routes[r].name}${mode?"・あなうめ":""} Lv.${l}</td><td>${s.rounds}</td><td>${s.first} / ${s.count}</td><td>${s.passes}</td></tr>`;
  });
  return `<h3>ちょこっと さんすう（3問）</h3>スタンプ累計 ${t.stamps}個 ・ 開封 ${t.opened}回
    <table class="report"><tr><th>レベル</th><th>完了</th><th>初回正解／全問</th><th>パス</th></tr>${rows.join("")}</table>`;
}
function miniResults(g) {
  const t=treasure(state);
  const words="さいごまで がんばったね！";
  panel("result","ちょこっと さんすう",`
    <h2>3もん がんばったね！</h2><p>はじめに ${g.first}もん せいかい</p>
    ${g.bondUp ? unlockMessage(state.bond) : g.stepPrize ? stepAward(g.stepPrize) : ""}
    <div class="mini-pay">${token(route)} ＋${g.base}</div>
    ${journeyResult(g)}<p>${g.stamped ? "スタンプ 1こ ゲット！" : "スタンプまで ちょこっと あと "+(3-t.mini)+"かい！"}<br>
    ${stampCount(t)>=3 ? "たからばこを あけよう！" : "スタンプ "+stampCount(t)+" / 3"}</p>
    ${btn("learn","レベルを えらぶ","primary")}${btn("home","ホームへ")}
    <details><summary>こたえを みる</summary>${g.results.join("<br>")}</details>`,"happy");
  effect("finishQuiz");
  speak(words);
}
