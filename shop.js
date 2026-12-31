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
  if (lookup(id)?.journey) return journeyArt(id);
  if (lookup(id)?.chest) return prizeArt(id);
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
            body += wishButton(id);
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
 ${page === "shop" && !free && price ? wishButton(id) : ""}
 </article>`;
}

// Tiny enamel keepsakes, drawn in the same 80-unit space as shop goods.
function prizeArt(id) {
  const gold="#ffca54", honey="#d68640", lilac="#b2a0f6", sea="#64d5d9", rose="#f87ca2";
  const bead=(x,y,r,c)=>oval(x,y,r,r,c,'stroke="#31596b" stroke-width="2.6"')+
    oval(x-r*.3,y-r*.36,r*.26,r*.18,white);
  const star=(x,y,k)=>group(`translate(${x} ${y}) scale(${k})`,
    paint("M0 -17L5 -6L18 -5L9 4L11 16L0 10L-11 16L-9 4L-18 -5L-5 -6Z",gold)+shine(-4,-4,.45));
  const plinth=box(12,56,56,16,lilac,ink,7)+box(18,58,44,5,cream,"none")+bead(40,65,5,gold);
  const leaves=paint("M40 32Q14 33 15 11Q36 9 40 32Q42 5 65 9Q65 30 40 32",mint)+
    path("M25 19L40 32L55 16M40 32V41","none",ink,2);
  switch(id){
    case "novaCap": return paint("M11 55Q-2 36 27 26Q55 15 73 41Q79 55 61 59Z",lilac)+
      box(11,52,57,12,"#7660c6",ink)+path("M15 41Q19 34 30 33","none",cream,4)+star(49,39,.94);
    case "pearlComb": return paint("M15 58Q-3 31 16 29Q19 13 32 21Q40 5 49 21Q63 15 64 30Q82 29 65 58Z",pink)+
      path("M18 34L34 54L28 25M40 20V53M54 25L46 54L63 35","none",white,3)+
      repeat(7,i=>bead(10+10*i,57-Math.sin(i*Math.PI/6)*5,5,cream))+bead(40,48,10,sea);
    case "sproutCap": return leaves+paint("M9 56Q13 25 40 31Q65 27 71 56",mint)+
      box(5,51,70,15,sea,ink,7)+repeat(5,i=>oval(18+i*11,58,2,4,cream))+star(44,42,.5);
    case "dewGem": return plinth+paint("M40 6Q81 50 40 58Q0 50 40 6",sea)+
      path("M40 9L33 39L40 56L54 38Z","#7a9fee")+path("M40 9L43 38L27 36Z","#d8ffff")+shine(30,31,.72)+shine(56,18,.7);
    case "skyBalloons": return path("M17 34Q19 55 40 63L61 32M40 64V28","none",ink,2)+
      [rose,sea,gold].map((c,i)=>bead([19,61,40][i],[33,33,21][i],16,c)).join("")+star(40,62,.8);
    case "moonPillow": return paint("M52 9Q5 -2 9 44Q15 84 62 64Q74 58 70 42Q34 62 33 27Q35 16 52 9",gold)+
      path("M13 45Q22 75 59 59","none",honey,4)+path("M16 35Q20 41 25 35","none",ink)+oval(24,44,6,3,pink)+star(56,26,.77);
    case "glowLamp": return path("M26 25Q40 -13 54 25","none",ink,5)+
      paint("M17 30L40 13L63 30L57 63H23Z",lilac)+box(24,29,32,30,gold,ink)+shine(40,44,1)+box(18,61,44,10,sea,ink);
    case "toyRex": return plinth+group("translate(7 1) scale(.83)",itemArt("baby"))+star(62,22,.47);
    case "flowerCup": return paint("M49 41Q85 28 67 54L55 58","none")+
      paint("M10 37H62Q61 74 36 69Q12 70 10 37",sea)+group("translate(14 0) scale(.61)",itemArt("flower"))+
      group("translate(24 39) scale(.32)",heart)+box(8,66,57,7,cream,ink);
    case "starGlobe": return bead(40,34,30,"#99cdfb")+path("M14 44Q33 31 68 46Q40 78 14 44",cream)+star(41,30,1)+shine(61,30,.47)+plinth;
    case "musicBox": return box(12,43,56,28,pink,ink)+group("translate(14 -3) scale(.66)",itemArt("bird"))+
      box(8,43,64,10,gold,ink)+bead(40,61,6,cream)+path("M62 29V12L72 9","none",ink)+oval(58,29,6,4,ink);
    case "mintCake": return box(11,32,58,39,pink,ink)+paint("M8 34Q10 16 40 20Q71 17 72 34Q68 48 57 37Q44 52 34 36Q25 46 19 36Q7 46 8 34",cream)+
      bead(40,16,11,rose)+paint("M29 70V59Q39 39 51 59V70Z",lilac)+bead(44,62,3,gold);
    case "dreamBoat": return paint("M6 49H74L58 67H23Z",rose)+paint("M36 6V45H9Z",cream)+paint("M42 16V45H69Z",sea)+
      star(48,13,.5)+repeat(3,i=>bead(26+14*i,57,4,cream))+path("M7 70Q23 63 39 70T73 70","none",sea,5);
    case "planetRing": return path("M40 6V45M12 19Q38 10 68 19M12 19V37M68 19V52","none",ink,2)+
      star(12,40,.56)+bead(68,56,8,pink)+bead(39,48,18,lilac)+
      path("M21 45Q-7 70 41 53Q76 40 56 38","none",gold,5)+shine(46,44,.55);
    case "tinyWell": return box(17,24,46,36,honey,ink)+box(25,28,30,26,sea,ink)+
      paint("M6 29Q39 -14 74 29Z",pink)+star(40,19,.64)+box(11,48,58,22,lilac,ink)+
      path("M13 59H67M28 50V58M47 60V68","none",cream,2)+box(8,44,64,9,gold,ink);
    case "sunClock": return repeat(10,i=>group("rotate("+36*i+" 40 40)",paint("M30 20L40 3L50 20Z",gold)))+
      bead(40,40,26,gold)+bead(40,40,20,cream)+path("M40 25V40L51 46","none",ink,4)+bead(40,40,4,rose);
    case "seaHarp": return repeat(5,i=>path("M"+(23+i*7)+" 24v38","none",ink,2))+
      paint("M7 17Q29 -1 50 18Q62 25 68 10Q78 59 22 70L11 26H21L28 57Q58 52 59 31Q20 18 7 30Z",gold)+
      bead(16,18,9,sea)+star(55,53,.68);
    case "wingKey": return paint("M39 30Q4 6 5 21Q6 44 34 42M41 30Q76 6 75 21Q74 44 46 42",cream)+
      paint("M35 33V71H59V62H51V55H45V33Z",gold)+bead(40,25,19,gold)+bead(40,25,10,lilac)+shine(40,25,.6);
    case "mintCup": return paint("M20 19Q-7 12 13 37L31 44M60 19Q87 12 67 37L49 44",gold)+
      paint("M17 12H63Q63 41 46 46V59H34V46Q17 41 17 12",gold)+box(13,7,54,10,cream,ink)+
      star(40,30,.73)+plinth;
  }
}

function journeyArt(id) {
  const gem=paint("M40 23L51 36L40 49L29 36Z","#64e6ff")+shine(38,33,.66);
  switch(id){
    case "sunCoffer":
      return box(6,14,68,54,"#ea8b28",ink,12)+box(9,16,62,20,"#ffe873","none",8)+
        repeat(2,i=>box(14+i*43,16,9,50,"#fff3a1",ink,3))+box(4,32,72,9,"#ffc533",ink,4)+gem+shine(66,13,1);
    case "fernEgg":
      return stamp("plant",0,4,.88)+paint("M17 50C15 26 34 -6 47 8S79 69 40 69Q17 69 17 50","#d5ffc0")+
        oval(37,23,6,8,"#79c682")+oval(25,46,6,8,"#56b18d")+oval(52,44,9,11,"#56b18d")+shine(44,14,.6)+path("M8 61Q40 86 72 61","none","#98603a",6);
    case "dewWand":
      return path("M44 30L17 70","none",ink,10)+path("M44 30L17 70","none","#ffd776",5)+
        repeat(5,i=>group("rotate("+72*i+" 46 27)",oval(46,14,9,12,pink,'stroke="#275e58" stroke-width="2"')))+group("translate(6 -9)",gem)+shine(14,20,.9)+shine(65,56,1);
    case "frostDiadem":
      return paint("M7 25L24 40L40 8L56 40L73 25L65 61H15Z","#91dbff")+box(11,51,58,12,"#e2ffff",ink,5)+gem+shine(12,23,.85)+shine(68,23,.85);
    case "skyFort":
      return arch()+stamp("fairyKeep",10,8,.77)+repeat(5,i=>oval(12+i*14,66-i%2*4,11,7,"#fff",'stroke="#90bde1" stroke-width="2"'))+shine(39,12,1);
    case "worldCup":
      return oval(40,28,34,17,"none",'stroke="#cb8429" stroke-width="7"')+box(34,40,12,26,"#f4ad38",ink,4)+paint("M15 12H65Q63 52 40 52Q17 52 15 12","#ffe270")+box(17,60,46,13,"#96583d",ink,4)+group("translate(0 -5)",gem)+shine(21,14,1);
  }
}
