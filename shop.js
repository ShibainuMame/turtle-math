const paint = (d, c, s = ink) => path(d, c, s, 3);
function fish(id) {
  const c = ["#ff9759", "#8ab2ff", "#ffe79e", "#b999ee"][ids(3).indexOf(id)];
  return (
    movingArt(
      "fish",
      paint("M54 41Q79 15 74 37Q71 41 75 52Q76 65 54 47Z", c) +
        seam("M61 42L70 36M61 45L70 49", cream, 1.6),
    ) +
    paint("M24 30Q42 2 52 32Z", pink) +
    oval(33, 42, 28, 18, c, 'stroke="#275e58" stroke-width="3"') +
    path("M10 48Q32 60 57 45Q36 70 10 48", "#fff3bd88") +
    seam("M30 29L37 28", cream, 2.6) +
    oval(20, 40, 4, 5, "#243d48") +
    oval(19, 38, 1.7, 1.7, white) +
    oval(19, 49, 4, 2, pink) +
    paint("M34 44Q51 32 48 46T34 44", cream) +
    (id === "rainbow" ? path("M50 31L55 38M38 29L42 34", "none", "#84fae2", 5) : "")
  );
}
function cape() {
  return (
    paint("M5 19Q38 33 72 8L79 62Q44 79 5 52Z", "#8e6cd8") +
    group("translate(26 14) scale(.5)", itemArt("star")) +
    path("M9 46Q45 69 75 56", "none", "#ffde75", 3)
  );
}
function itemArt(id) {
  if (lookup(id)?.cat === 5) return group("translate(40 40) scale(1.25)", shellTile(id));
  const red = "#ff7693",
    gold = "#ffd356";
  switch (id) {
    case "wizard":
      return (
        group("translate(5 22) scale(.78)", cape()) +
        group("translate(0 -3) scale(.67)", itemArt("magic"))
      );
    case "azure":
      return itemArt("jelly").replaceAll("#b198f6", "#63ccff").replaceAll("#f3dcff", "#9deaff");
    case "ice":
      return (
        itemArt("castle").replaceAll("#d8bafa", "#9aeaff").replaceAll("#ff7693", "#469bec") +
        path("M40 28V42M33 35H47M35 30L45 40M35 40L45 30", "none", white)
      );
    case "gem":
      return (
        paint("M6 31L22 11H58L74 31L40 71Z", "#8de5ff") +
        paint("M6 31H74L40 71Z", "#c399ff") +
        paint("M22 31L40 11L58 31L40 71Z", gold) +
        path("M15 10V22M9 16H21", "none", white, 4)
      );
    case "dolphin":
      return (
        paint(
          "M7 43Q12 20 34 23Q38 11 50 12L47 26Q58 29 65 49Q73 41 78 48L70 55L71 65Q58 64 58 53Q51 44 43 46Q43 60 31 62L32 51Q9 58 3 49Q1 45 7 43Z",
          "#75c7fa",
        ) +
        path("M6 48Q13 55 28 46", "none", white, 4) +
        oval(19, 36, 4, 5, ink) +
        oval(18, 34, 1.5, 1.5, white) +
        oval(24, 43, 4, 2, pink)
      );
    case "star":
      return group(
        "translate(23 24) scale(.65)",
        paint("M40 3L50 26L78 30L57 49L64 76L40 61L16 76L22 49L2 30L29 26Z", gold) +
          oval(40, 39, 8, 8, pink),
      );
    case "royal":
      return (
        itemArt("crown") +
        repeat(3, (i) =>
          oval(
            5 + i * 35,
            i === 1 ? 10 : 23,
            7,
            7,
            [pink, "#7af2fa", "#dabaff"][i],
            'stroke="#275e58" stroke-width="2"',
          ),
        )
      );
    case "food":
      return icons.food;
    case "leaf":
      return (
        paint("M39 73Q0 52 12 34Q5 8 30 13Q51 0 56 19Q85 21 61 54Z", "#98e578") +
        path("M38 69L41 26M40 52L25 32M40 45L56 31", "none", ink)
      );
    case "carrot":
      return (
        path("M54 22L57 6M54 22L72 12", "none", "#51a66b", 9) +
        paint("M8 72Q23 5 54 21Q85 47 8 72", "#ffa544") +
        path("M29 37L39 45M32 60L26 55", "none", "#d97437")
      );
    case "fruit":
      return (
        paint("M40 23C3 2 1 82 40 68C79 81 77 1 40 23", red) +
        paint("M39 21Q42 1 65 9Q62 22 39 21", "#92da76")
      );
    case "cake":
      return (
        box(17, 33, 46, 38, gold) +
        paint("M12 42Q7 19 29 21Q41 0 55 21Q75 19 68 42Q61 57 50 44Q40 58 29 44Q21 53 12 42", pink) +
        oval(40, 12, 8, 8, red)
      );
    case "ribbon":
    case "bow":
      return (
        paint("M40 43Q-3 5 6 51Q4 80 40 54Q80 83 74 45Q81 9 40 43", id === "bow" ? "#69baff" : red) +
        oval(40, 47, 10, 10, gold, 'stroke="#275e58" stroke-width="3"')
      );
    case "crown":
      return paint("M12 60L5 23L26 37L40 10L54 37L75 23L68 60Z", gold) + oval(40, 46, 6, 7, red);
    case "hat":
      return (
        paint("M12 58Q11 13 40 15Q68 14 68 58Z", gold) +
        box(12, 44, 56, 12, red) +
        box(3, 54, 74, 12, gold)
      );
    case "flower":
      return (
        repeat(6, (i) =>
          group(
            "rotate(" + i * 60 + " 40 40)",
            oval(40, 20, 13, 17, pink, 'stroke="#af5579" stroke-width="2"'),
          ),
        ) + oval(40, 40, 13, 13, gold)
      );
    case "plant":
      return plant();
    case "rock":
      return repeat(3, (i) =>
        oval(
          [40, 23, 57][i],
          i ? 55 : 34,
          20,
          16,
          [pink, gold, "#8fe2f4"][i],
          'stroke="#42778a" stroke-width="3"',
        ),
      );
    case "coral":
      return coral();
    case "shell":
      return (
        paint("M25 68Q-11 27 17 26Q20 9 33 16Q46 2 54 19Q73 14 70 33Q86 32 55 68Z", pink) +
        path("M20 32L33 60M42 23V58M60 31L49 60", "none", "#d97787")
      );
    case "castle":
      return (
        box(9, 32, 62, 40, cream) +
        repeat(3, (i) =>
          group(
            "translate(" + i * 23 + " " + (i === 1 ? 0 : 10) + ")",
            box(7, 22, 20, 39, "#d8bafa") +
              path("M21 25H26V58H21", "#59468244") +
              paint("M3 24L17 3L30 24Z", red) +
              path("M17 8L27 22H21", "#91355066") +
              seam("M13 18L16 12", cream, 2) +
              box(14, 32, 6, 11, cream, ink, 3) +
              seam("M8 27H25", "#fff0b6", 2.8),
          ),
        ) +
        box(30, 49, 20, 24, "#98556a", ink, 9) +
        seam("M40 52V71", "#643959", 1.6) +
        oval(36, 63, 1.6, 1.6, gold) +
        seam("M12 66H25M55 66H68", "#deb488", 2.5)
      );
    case "chest":
      return shaded(
        "#edaa60",
        "#964a44",
        (c) =>
          box(8, 17, 64, 52, c, ink, 11) +
          seam("M12 54H68M13 61H67", "#7c3e3c", 2) +
          seam("M19 21V65M61 21V65", gold, 6) +
          box(7, 36, 66, 8, gold) +
          box(32, 32, 16, 22, gold) +
          circle(40, 41, 2, ink) +
          seam("M40 43V47", ink, 3) +
          shine(61, 20, 0.9),
      );
    case "sky":
      return box(4, 10, 72, 60, "#ffc6bb") + oval(40, 38, 16, 16, cream) + box(4, 45, 72, 25, "#9695e5");
    case "shrimp":
      return (
        paint("M14 24Q66 2 68 46Q68 63 50 60L36 71L39 49Q64 42 31 45Q9 45 14 24", pink) +
        oval(25, 30, 4, 4, ink) +
        oval(24, 29, 1.6, 1.6, white) +
        oval(28, 38, 4, 2, "#fc798c") +
        seam("M42 22L37 28M54 26L49 33", cream, 3) +
        path("M15 28L4 14M15 28L4 23M45 21L41 39", "none", ink)
      );
    default:
      return collectionArt(id) || extraArt(id);
  }
}
let cat = 0,
  pay = 0;
function missingCoins(costs) {
  const needs = costs.map((n, i) => n - state[routes[i].wallet])
    .map((n, i) => n > 0 ? "<span>" + token(i) + "あと " + n + "まい</span>" : "").join("");
  return needs ? '<small class="cost shortage">コインが たりないよ' + needs + '</small>' : "";
}
function store(bag = false, message = "") {
  if (cat === 0) refreshMenu();
  const list =
    bag && cat === 0
      ? goods[0]
      : bag
        ? goods[cat].filter(
            ({ id }) => !largeDecor(id) && (state.items.includes(id) || state.stock[id] > 0),
          )
        : [...catalog.values()]
            .filter((i) => shelf(i.id) === cat)
            .sort((a, b) => a.level - b.level || a.price - b.price);
  const tabs = (bag ? categories : themes)
    .map((l, i) =>
      btn("cat:" + i, (!bag && i > 0 && i < 5 ? token(i - 1) : "") + l, i === cat ? "selected" : ""),
    )
    .join("");
  panel(
    bag ? "bag" : "shop",
    bag ? "もちもの" : "ショップ",
    `<div class="shelf theme${bag ? 0 : cat}"><div class="shops">${tabs}</div>${bag ? "" : "<h3>" + themeTitles[cat] + "</h3>"}` +
      (cat === 0
        ? '<div class="pay">つかう コイン ' +
          routes
            .map(({ name }, r) =>
              btn(
                "pay:" + r,
                token(r) + '<span class="sr">' + name + "</span>",
                r === pay ? "selected" : "",
              ),
            )
            .join("") +
          "</div>"
        : "") +
      (bag && [2, 3].includes(cat) ? tankGauges() : "") +
      (cat === 0 ? menuBanner() : "") +
      '<p class="bubble" role="status">' +
      message +
      "</p>" +
      (bag && cat === 2 ? sideShelf() : "") +
      '<div class="cards">' +
      list
        .map((item) => {
          const { id, name, level, price, restore } = item;
          if (restore) return mealCard(item);
          const own = state.items.includes(id),
            on = state.friendship.shell === id || state.wear === id || state.tank.includes(id);
          const costs = prices(item, pay);
          const tag = costs.map((n, i) => (n ? "<span>" + token(i) + n + "</span>" : "")).join("");
          const links = costs
            .map((n, i) => (n ? btn("route:" + i, token(i) + routes[i].name + "へ", "earn") : ""))
            .join("");
          const locked = !own && !state.stock[id] && (state.bond < level || price === null);
          const verb = on
            ? "はずす"
            : { 1: "つける", 2: "かざる", 3: "よぶ", 4: "かえる", 5: "つける" }[lookup(id).cat];
          let body = "";
          if (locked)
            body = "<small>" + (price === null ? "プレゼント" : tag) + "</small>なかよし Lv." + level;
          else if (own)
            body =
              "<small>" +
              (on ? "つかってる" : "もってる") +
              "</small>" +
              btn("use:" + id, largeDecor(id) ? "おく ばしょ" : verb, on ? "" : "primary");
          if (!own && !bag && price) {
            const missing = missingCoins(costs);
            if (!locked) {
              body += '<small class="cost">' + tag + "</small>";
              if (!missing && !fitsTank(state, item)) body += "<small>おくには いれかえてね</small>";
              body += missing || btn("buy:" + id, "かう", "primary");
            }
            if (limited[id] !== undefined || missing)
              body += links;
          }
          return `<article><button class="sample kind${lookup(id).cat} ${id}" data-do="preview:${id}" aria-label="${name}を みる">${dresses.includes(id) || id === "wizard" || id === "suit" ? turtle("", id) : svg(itemArt(id))}</button>${name}${sizeTag(lookup(id))}${body}</article>`;
        })
        .join("") +
      "</div></div>" +
      (!list.length && !(bag && cat === 2) ? btn("shop", "ショップを みる") : "") +
      "<small>ゲームの なかの すいそうだよ。かめの ごはんは ずっと むりょうだよ。</small>",
  );
}
function buy(id) {
  if (state.items.includes(id) || shelf(id) !== cat) return;
  if (!purchase(state, id, pay)) {
    const missing = prices(lookup(id), pay)
      .map((n, i) =>
        n > state[routes[i].wallet] ? token(i) + " あと " + (n - state[routes[i].wallet]) + "まい " : "",
      )
      .join("");
    return store(page === "bag", missing + "ゆっくり あつめよう！");
  }
  save();
  effect("buy");
  const text = pick(lines.buy);
  const y = window.scrollY;
  store(page === "bag", text);
  if (lookup(id).restore) window.scrollTo(0, y);
  speak(text);
}
function use(id) {
  const item = lookup(id);
  if (item.restore) {
    const board = $(".menuBanner");
    if (
      board &&
      (+board.dataset.day !== localDay(Date.now()) || +board.dataset.fill !== Math.ceil(full(state)))
    ) {
      updateMealBoard();
      return;
    }
    if (!state.items.includes(id) && !state.stock[id]) return;
    if (full(state) > 99) {
      home("しあわせ〜！", "happy");
      $(".meters").insertAdjacentHTML("beforeend", "<small>おなか いっぱい！</small>");
      return;
    }
    return home("ごはんだ！", "", id);
  }
  if (!state.items.includes(id)) return;
  if (largeDecor(id)) {
    cat = 2;
    store(true);
    return showSides(id);
  }
  if (item.cat === 5) return wearShell(state.friendship.shell === id ? "plain" : id);
  if (!state.tank.includes(id) && !fitsTank(state, item)) {
    const need = tankUsed(state, item.cat) + item.cost - tankLimit(state.bond);
    cat = item.cat;
    store(true, `${categories[cat]}を あと ${need}ポイントぶん はずしてみよう！`);
    $(".shelf .bubble").scrollIntoView({ block: "center" });
    return;
  }
  if (item.cat === 1 && state.wear !== id) memory(state, "dress");
  const off = state.tank.includes(id) || state.wear === id;
  if (item.cat === 1) state.wear = off ? "" : id;
  else {
    if (item.cat === 4) state.tank = state.tank.filter((k) => lookup(k).cat !== 4);
    if (off) state.tank = state.tank.filter((k) => k !== id);
    else state.tank.push(id);
  }
  save();
  home(off ? lines.dress[0] : pick(lines.dress.slice(1)), "happy");
}

function previewItem(id) {
  const item = lookup(id);
  const dialog = document.createElement("dialog");
  dialog.className = "showcase";
  const pic =
    item.cat === 5
      ? turtle("happy", state.wear, id)
      : item.cat === 1
        ? turtle("happy", id)
        : svg(itemArt(id));
  const costs = prices(item, pay);
  const label = state.items.includes(id)
    ? "もってる"
    : item.price === null
      ? "プレゼント"
      : (state.bond < item.level ? "なかよし Lv." + item.level + "から" : "おねだん") +
        costs.map((n, i) => n ? "<span>" + token(i) + n + "</span>" : "").join("") +
        missingCoins(costs);
  const balance = routes.map(({ wallet }, i) => "<span>" + token(i) + state[wallet] + "</span>").join("");
  const bg = item.cat === 4 ? id : state.tank.find((k) => lookup(k).cat === 4);
  const sky = bg
    ? "linear-gradient(" + seaColors[bg].join(",") + ")"
    : "linear-gradient(#cff6ff,#82deeb)";
  const display =
    item.cat === 4
      ? ""
      : item.cost
        ? `<span style="width:${item.scale * 11}%">${svg(itemArt(id))}</span>`
        : "";
  const scene =
    item.cat === 0
      ? ""
      : `<div class="compare" style="background:${sky}">${backdrop(bg)}${item.cost || item.cat === 4 ? turtle("happy", state.wear) : pic}${display}</div>`;
  const image =
    item.cat === 1 || item.cat === 5 ? "" : `<div class="sample kind${item.cat} ${id}">${pic}</div>`;
  dialog.innerHTML = `<h2>${item.name}</h2>${image}${item.cost ? sizeTag(item) : ""}${scene}${item.cost ? tankGauges(item.cat) : ""}<div class="previewMoney cost"><div>もってる コイン</div><div>${balance}</div><div>${label}</div></div><button>とじる</button>`;
  document.body.append(dialog);
  if (item.cat === 3) {
    const sample = dialog.querySelector(".sample");
    sample.dataset.piece = id;
    sample.setAttribute("role", "button");
    sample.tabIndex = 0;
    sample.setAttribute("aria-label", item.name + "の おとを きく");
    sample.insertAdjacentHTML("afterend", "<small>タッチで おとを きく（むりょう）</small>");
    sample.onclick = () => greetFriend(sample);
    sample.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        sample.click();
      }
    };
    dialog.addEventListener("close", hushFriend);
  }
  dialog.addEventListener("close", () => dialog.remove());
  dialog.querySelector("button").onclick = () => {
    if (dialog.open) dialog.close();
    else dialog.remove();
  };
  if (dialog.showModal) dialog.showModal();
  else dialog.setAttribute("open", "");
}
function sizeTag(item) {
  return item.cost ? `<span class="sizeTag">${item.size} ・ ${item.cost}ポイント</span>` : "";
}
function tankGauges(only) {
  const max = tankLimit(state.bond);
  return (
    '<div class="capacity">' +
    (only ? [only] : [3, 2])
      .map((c) => {
        const n = tankUsed(state, c);
        return `<label>${categories[c]} <b>${n} / ${max}</b><progress value="${n}" max="${max}"></progress></label>`;
      })
      .join("") +
    "</div>"
  );
}

function sideName(id) {
  return id === "reef" ? "みずくさ と サンゴ" : id ? lookup(id).name : "なし";
}
function sidePicture(id) {
  return id === "reef" ? reef() : id ? svg(id === "temple" ? motif(id) : itemArt(id)) : "";
}
function sideShelf() {
  const sides = tankSides(state);
  const slots = sides
    .map(
      (id, i) => `<div><b>${i ? "みぎ" : "ひだり"}</b><span>${sidePicture(id)}</span>${sideName(id)}
 ${id ? btn((i ? "rightSlot" : "leftSlot") + ":empty", "はずす") : ""}</div>`,
    )
    .join("");
  const choices = ["reef", ...state.items.filter((id) => largeDecor(id) || id === "temple")]
    .map((id) => {
      const info =
        id === "reef"
          ? "むりょう"
          : (sideCost(id) === 6 ? "XL" : "L") + " ・ " + sideCost(id) + "ポイント";
      return btn(
        "pickSide:" + id,
        `<span>${sidePicture(id)}</span>${sideName(id)}<small>${info}</small>`,
        "sideChoice",
      );
    })
    .join("");
  return `<section class="sideShelf"><h3>おおきな かざり</h3><div class="sidePair">${slots}</div>
 <p>かざりを えらんでね</p><div class="sideChoices">${choices}</div></section><h3>ちいさな かざり</h3>`;
}
function showSides(id) {
  if (id !== "reef" && (!(largeDecor(id) || id === "temple") || !state.items.includes(id))) return;
  const sides = tankSides(state);
  const dialog = document.createElement("dialog");
  dialog.className = "showcase sidePicker";
  const actions = sides
    .map((current, i) => {
      const side = i ? "みぎ" : "ひだり";
      const off = current === id;
      return btn(
        (i ? "rightSlot" : "leftSlot") + ":" + (off ? "empty" : id),
        side + (off ? "から はずす" : "に おく"),
        off ? "" : "primary",
      );
    })
    .join("");
  dialog.innerHTML = `<h2>${sideName(id)}</h2><span>${sidePicture(id)}</span><b>${sideCost(id)}ポイント</b>${tankGauges(2)}
 <div class="sideActions">${actions}</div><form method="dialog"><button>とじる</button></form>`;
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  if (dialog.showModal) dialog.showModal();
  else {
    dialog.open = true;
    dialog.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      dialog.remove();
    };
  }
}
function setSide(index, id) {
  $(".sidePicker")?.remove();
  cat = 2;
  if (!placeSide(state, index, id === "empty" ? "" : id)) {
    store(true, "ポイントが たりないよ。ほかの かざりを はずしてみよう！");
    $(".shelf .bubble").scrollIntoView({ block: "center" });
    return;
  }
  save();
  home(lines.dress[id === "empty" ? 0 : 1], "happy");
}

function menuBanner() {
  const { id, used } = menuToday(state),
    n = Math.ceil(full(state));
  const tried = ids(0).filter((k) => triedMeal(state, k)).length;
  return `<div class="menuBanner" data-day="${localDay(Date.now())}" data-fill="${n}">
 <div>${svg(itemArt(id))}<div><strong>きょうの おすすめ　${lookup(id).name}</strong>
 <small>${used ? "きょうの おたのしみ もらったよ！" : "きょう １かい　ハート ましまし！"}</small></div></div>
 <div>おなか ${n}%　・　${tried === 9 ? "もぐもぐ はかせ" : "たべた ごはん " + tried + " / 9"}</div>
 <div class="mealBook">${ids(0)
   .map(
     (k) =>
       `<span class="${triedMeal(state, k) ? "known" : ""}" aria-label="${lookup(k).name} ${triedMeal(state, k) ? "たべたよ" : "まだ"}">${svg(itemArt(k))}</span>`,
   )
   .join("")}</div>
 </div>`;
}
function updateMealBoard() {
  const board = $(".menuBanner");
  if (!board || cat !== 0 || !["bag", "shop"].includes(page) || $("dialog[open]")) return;
  if (+board.dataset.day === localDay(Date.now()) && +board.dataset.fill === Math.ceil(full(state)))
    return;
  const y = window.scrollY;
  store(page === "bag");
  window.scrollTo(0, y);
}
function mealCard(item) {
  const { id, name, price, level } = item;
  const { gain, recover, special } = mealPlan(state, id);
  const menu = menuToday(state);
  const free = state.items.includes(id);
  const stocked = free || state.stock[id] > 0;
  const cost = free ? "むりょう" : token(pay) + price;
  const missing = missingCoins(prices(item, pay));
  const buyButton = !free && state.bond >= level
    ? missing ? '<small class="cost">' + cost + '</small>' + missing : btn("buy:" + id, cost + " かう", "mealBuy")
    : "";
  return `<article data-meal="${id}" class="mealCard ${id === menu.id ? "wanted" : ""}">
 <div class="mealState">${id === menu.id ? "おすすめ" : triedMeal(state, id) ? "たべたよ" : "はじめて"}</div>
 <button class="sample kind0" data-do="preview:${id}" aria-label="${name}を みる">${svg(itemArt(id))}</button>
 <strong>${name}</strong>
 <div class="mealInfo">おなか +${recover} <span>${svg(heart)}+${gain}</span></div>
 <small>${free ? "むりょう ・ ∞" : "のこり " + state.stock[id] + "こ"}${id === menu.id ? (triedMeal(state, id) ? " ・ たべたよ" : " ・ はじめて") : ""}</small>
 ${special ? "<small>ボーナス いり</small>" : recover === 0 ? "" : gain === 0 ? "<small>いまは おなかだけ</small>" : ""}
 ${stocked ? (recover ? btn("use:" + id, "あげる", "primary") : "<small>おなか いっぱい</small>") : ""}
 ${buyButton && state[routes[pay].wallet] < price ? btn("route:" + pay, token(pay) + routes[pay].name + "へ", "earn") : ""}
 ${buyButton || (!free ? `<small>${cost}　Lv.${level}から</small>` : "")}
 </article>`;
}
