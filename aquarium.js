// Art uses the same 80-unit viewBox as the original shop.
const seaColors = {
  garden: ["#fff2bc", "#e88baf"],
  deep: ["#19264f", "#11668e"],
  stars: ["#15235c", "#8a86db"],
  enchanted: ["#34235d", "#609988"],
  jungle: ["#98ebca", "#16705d"],
  prairie: ["#a9eafb", "#94d26b"],
  jurassic: ["#ffce8a", "#378979"],
  dream: ["#ffc7ee", "#7174d9"],
  festival: ["#312476", "#e091bf"],
  sky: ["#ffb9ac", "#a392dc"],
  lagoon: ["#74eddc", "#009eb3"],
  night: ["#20295e", "#376ca0"],
  sakura: ["#ffe3eb", "#a392d9"],
  space: ["#201554", "#6747a5"],
  aurora: ["#16356d", "#0d8296"],
  temple: ["#96e3dc", "#297b9f"],
};
const circle = (x, y, r, c) => oval(x, y, r, r, c, 'stroke="#275e58" stroke-width="3"');
const shine = (x, y, r) =>
  group(
    "translate(" + x + " " + y + ") scale(" + r + ")",
    path("M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12", cream),
  );
function motif(id) {
  const illustration = landscape(id);
  if (illustration) return illustration;
  const sun = "#ffe28a";
  switch (id) {
    case "night":
      return path("M57 8A30 30 0 1 0 71 53Q27 53 57 8", cream) + shine(60, 25, 0.9);
    case "sky":
      return oval(40, 41, 28, 28, sun) + path("M6 43H74M15 53H61M28 63H72", "none", "#ffb9ac", 5);
    case "space":
      return group(
        "rotate(-22 40 40)",
        oval(40, 40, 24, 24, "#ffad9b") +
          path("M18 32Q-28 46 40 46T62 32", "none", "#ffe4a4", 5) +
          oval(36, 26, 10, 3, "#ffdaad"),
      );
    case "aurora":
      return repeat(4, (i) =>
        group(
          "translate(0 " + i * 7 + ")",
          path("M0 33Q12 -2 40 24T80 8", "none", ["#91fff4", "#91efbc", "#77cfff", "#bbacff"][i], 8),
        ),
      );
    case "lagoon":
      return (
        oval(50, 24, 16, 16, sun) +
        oval(39, 66, 39, 7, cream) +
        path("M41 66Q41 37 26 23", "none", "#9b694d", 6) +
        repeat(5, (i) =>
          group(
            "rotate(" + (i * 55 - 85) + " 26 23)",
            path("M26 23Q12 6 27 0Q34 16 26 23", i % 2 ? "#56b98b" : "#268e76"),
          ),
        )
      );
    case "sakura":
      return (
        repeat(5, (i) =>
          group(
            "rotate(" + i * 72 + " 40 40)",
            path("M40 42Q12 9 34 5L40 13L46 5Q68 9 40 42", "#ffb6cf", "#fff4f7", 2),
          ),
        ) + oval(40, 40, 7, 7, sun)
      );
    case "temple":
      return (
        repeat(4, (i) =>
          group(
            "translate(" + i * 17 + " 0)",
            box(9, 27, 10, 39, "#b4dfde", "#537d8f", 2) + box(7, 26, 14, 6, cream, "#537d8f", 1),
          ),
        ) +
        paint("M3 26L40 5L77 26Z", cream) +
        box(4, 66, 72, 8, "#9ebbc8", "#537d8f", 2) +
        seam("M13 34V61M30 34V61M47 34V61M64 34V61M9 69H71", "#e6fff8", 2) +
        path("M15 23L40 10L65 23Z", "#67bbb9") +
        circle(40, 18, 5, "#ffcf70")
      );
  }
}
function extraArt(id) {
  const gold = "#ffce60",
    lilac = "#b198f6",
    blue = "#8bdcf7";
  const face =
    oval(30, 39, 3, 4, ink) + oval(50, 39, 3, 4, ink) + path("M37 44Q40 49 43 44", "none", ink, 2);
  if (seaColors[id])
    return (
      box(3, 7, 74, 66, seaColors[id][0]) +
      box(5, 49, 70, 22, seaColors[id][1], seaColors[id][1]) +
      group("translate(9 8) scale(.78)", motif(id))
    );
  switch (id) {
    case "prawn":
      return circle(40, 40, 33, "#ffdba4") + group("translate(10 9) scale(.76)", itemArt("shrimp"));
    case "salad":
    case "feast":
      return (
        group("translate(5 7) scale(.62)", itemArt("leaf")) +
        group("translate(32 3) scale(.6)", itemArt("carrot")) +
        paint("M6 40H74Q70 74 40 71Q9 70 6 40", id === "salad" ? blue : gold) +
        (id === "feast" ? group("translate(16 13) scale(.64)", itemArt("shrimp")) : "")
      );
    case "birthday":
      return (
        group("translate(0 9) scale(1 .9)", itemArt("cake")) +
        repeat(3, (i) => box(20 + i * 18, 12, 5, 20, blue) + oval(23 + i * 18, 8, 4, 6, gold))
      );
    case "straw":
      return (
        paint("M14 53Q15 10 40 10Q68 10 66 53Z", gold) +
        box(15, 37, 50, 13, "#ef8273") +
        oval(40, 55, 39, 10, "#ffe198", 'stroke="#275e58" stroke-width="3"') +
        group("translate(47 29) scale(.38)", itemArt("flower"))
      );
    case "shades":
      return (
        path("M4 31H76", "none", ink, 6) +
        repeat(2, (i) =>
          group(
            "translate(" + i * 40 + " 0)",
            box(3, 27, 34, 26, "#334965", ink, 11) +
              path("M11 40L18 33M17 44L26 35", "none", "#8fcdee", 3),
          ),
        )
      );
    case "magic":
      return (
        paint("M12 57L39 5L62 13L48 20L67 57Z", "#7752bf") + box(7, 51, 66, 12, lilac) + shine(37, 36, 1)
      );
    case "winter":
      return (
        paint("M10 54Q10 11 40 11T70 54Z", "#e95b73") +
        path("M19 34L29 42L40 34L51 42L61 34", "none", cream, 4) +
        box(6, 46, 68, 16, cream) +
        circle(40, 9, 9, white)
      );
    case "suit":
      return (
        circle(40, 39, 35, "#c3f9ff25") +
        oval(40, 39, 32, 32, "none", 'stroke="#fff5dd" stroke-width="4"') +
        circle(40, 39, 29, "none") +
        path("M20 30Q24 20 34 18", "none", white, 4) +
        box(2, 31, 9, 21, blue) +
        box(69, 31, 9, 21, blue) +
        box(20, 67, 40, 7, blue)
      );
    case "pearl":
      return (
        group("translate(0 42) scale(1 .52)", itemArt("shell")) +
        circle(40, 38, 20, "#efdbff") +
        oval(34, 30, 6, 5, white)
      );
    case "anchor":
      return (
        circle(40, 15, 10, gold) +
        path("M40 26V68M21 31H59M10 46Q40 90 70 46", "none", "#416581", 8) +
        paint("M5 40L24 47L10 58Z", gold) +
        paint("M75 40L56 47L70 58Z", gold)
      );
    case "wreck":
      return group(
        "rotate(-12 40 40)",
        path("M39 55V5", "none", ink, 5) +
          paint("M34 10L8 39L23 35L34 40Z", cream) +
          paint("M45 14Q68 21 70 38L45 32Z", "#ffa88d") +
          paint("M4 42H76L58 68H22Z", "#b17a55") +
          path("M16 59H62L58 66H23", "#774643") +
          seam("M8 44H72M23 63H58", "#ffd795", 2) +
          seam("M13 40L39 10L68 39", "#754943", 1.45) +
          path("M40 4L59 8L40 13Z", "#ff646e") +
          repeat(
            3,
            (i) => circle(24 + i * 16, 53, 5, gold) + oval(24 + i * 16, 53, 2.6, 2.6, "#3d7396"),
          ),
      );
    case "clown":
      return fish("gold") + path("M31 27Q23 41 31 56M53 34Q50 41 54 49", "none", cream, 6);
    case "tropic":
      return (
        movingArt("fish", paint("M48 40L73 22V60Z", gold)) +
        paint("M7 40Q21 20 44 6L56 40L42 72Q12 55 7 40", gold) +
        path("M33 23V56M45 28V51", "none", "#4b8ec6", 7) +
        circle(21, 40, 3, ink) +
        oval(20, 39, 1.4, 1.4, white) +
        oval(24, 47, 4, 2, pink)
      );
    case "jelly":
      return (
        movingArt(
          "threads",
          repeat(4, (i) => path("M" + (18 + i * 14) + " 47q-8 7 0 14t0 12", "none", "#f3dcff", 6)),
        ) +
        movingArt(
          "mantle",
          paint("M7 48Q7 10 40 10T73 48Q60 59 40 52Q19 59 7 48", lilac) +
            face +
            oval(27, 23, 6, 4, white),
        )
      );
    case "crab":
      return (
        repeat(2, (i) =>
          group(
            i ? "translate(80 0) scale(-1 1)" : "translate(0 0)",
            path("M31 55L17 65M21 49L6 55M24 42L12 30", "none", ink, 4) +
              paint("M8 13L15 23L24 14Q29 34 15 34Q0 34 8 13", "#ff816a"),
          ),
        ) +
        oval(40, 44, 25, 18, "#ff9878", 'stroke="#275e58" stroke-width="3"') +
        face
      );
    case "horse":
      return (
        paint(
          "M11 26L23 23Q30 -1 53 15L64 9L59 23L69 30L57 36Q76 65 46 73Q22 71 36 56Q36 67 47 61Q53 56 41 48Q28 41 33 31L11 34Z",
          gold,
        ) +
        circle(35, 22, 3, ink) +
        oval(34, 21, 1.35, 1.35, white) +
        oval(41, 29, 5, 2.5, pink) +
        path("M13 30H18", "none", ink, 1.6) +
        path("M45 39L54 34M49 47L57 44", "none", "#ed8e44", 4)
      );
    default:
      return fish(id);
  }
}
function backdrop(id) {
  if (!id) return "";
  const stars = ["night", "space", "aurora", "stars", "dream", "festival", "enchanted"].includes(id)
    ? repeat(76, (i) => shine((i * 193) % 1200, (i * 71) % 534, 0.2 + (i % 5) * 0.19))
    : "";
  let scene = "";
  if (id === "sakura") {
    scene =
      path("M-50 374Q151 183 449 154M1240 300Q1040 105 843 132", "none", "#b08797", 16) +
      repeat(44, (i) =>
        group(
          "translate(" +
            (i % 2 ? 1150 - ((i * 57) % 390) : (i * 57) % 390) +
            " " +
            (105 + ((i * 73) % 145)) +
            ") scale(" +
            (0.35 + (i % 6) * 0.18) +
            ")",
          motif(id),
        ),
      );
  } else if (id === "aurora") scene = group("scale(15 7)", motif(id));
  else if (id === "temple")
    scene =
      group("translate(96 225) scale(4.5)", motif(id)) + group("translate(790 318) scale(3)", motif(id));
  const hero = scene ? "" : '<div class="landmark">' + svg(motif(id)) + "</div>";
  return (
    '<div class="backdrop ' +
    id +
    '">' +
    svg(stars + scene, 1200, 800, 'preserveAspectRatio="none"') +
    hero +
    "</div>"
  );
}
function scenery(layout=state) {
  const sea = $("#sea"),
    bg = layout.tank.find((k) => lookup(k).cat === 4);
  sea.style.background = bg ? "linear-gradient(" + seaColors[bg].join(",") + ")" : "";
  sea.querySelector(".backdrop")?.remove();
  sea.querySelector(".reef").insertAdjacentHTML("beforebegin", backdrop(bg));
  const sides = tankSides(layout);
  sea.querySelectorAll(".reef").forEach((el, i) => {
    const id = sides[i];
    el.hidden = !id;
    el.classList.toggle("purchased", !!sideCost(id));
    el.classList.toggle("grand", sideCost(id) === 6);
    el.dataset.side = id;
    el.innerHTML = sidePicture(id);
  });
  return layout.tank
    .map((id) => {
      const item = lookup(id);
      if (item.cat === 4 || largeDecor(id)) return "";
      const art = svg(itemArt(id));
      if (item.cat === 2) return `<div class="decor" data-piece="${id}">${art}</div>`;
      return `<button data-piece="${id}" data-do="friend" aria-label="${item.name}" class="friend ${id}">${art}<i>${svg(heart)}</i></button>`;
    })
    .join("");
}

// Give each friend a private swimming lane. Only measure on entry and resize.
function fitTank(p, w, h, feed) {
  if (p.tankWidth === w && p.tankHeight === h) return;
  p.tankWidth = w;
  p.tankHeight = h;
  $("#sea").style.setProperty("--feed-clearance", h - feed.top + 2 + "px");
  const floor = $("nav").getBoundingClientRect().top - 6;
  const meters = $(".meters").getBoundingClientRect();
  const headerEdge = $("header").getBoundingClientRect().bottom + 5;
  const ceiling = Math.max(meters.bottom + 5, headerEdge);
  const unit = Math.min(w * 0.105, h * 0.086, 86);
  const pieces = (selector) =>
    Array.from(p.home.querySelectorAll(selector), (el) => ({ el, ...lookup(el.dataset.piece) })).sort(
      (a, b) => b.cost - a.cost || ids(a.cat).indexOf(a.id) - ids(b.cat).indexOf(b.id),
    );
  const decor = pieces(".decor"),
    friends = pieces(".friend");
  const shoreline = feed.left - 8;
  const span = (row) => row.reduce((sum, i) => sum + i.scale, 0);
  const rows = [decor];
  if (h > w && span(decor) * unit > shoreline * 1.22) {
    const back = [],
      front = [];
    for (const item of decor) {
      (span(back) < span(decor) * 0.5 ? back : front).push(item);
    }
    rows.splice(0, 1, back, front);
  }
  const step = Math.min(
    unit * 1.14,
    h < 430 ? (floor - ceiling) * 0.23 : Infinity,
    (shoreline - 8) / Math.max(1, ...rows.map(span)),
  );
  let highest = 0;
  rows.forEach((row, r) => {
    let left = 5,
      right = shoreline;
    row.forEach(({ el, scale, cost, id }, i) => {
      const d = scale * step;
      const x = i % 2 ? right - d : left;
      if (i % 2) right -= d;
      else left += d;
      const depth = rows.length > 1 ? (r === 0 ? step * 1.15 : 0) : cost >= 4 ? step * 0.22 : 0;
      const floating = ["moon", "planet", "ufo"].includes(id) ? step * 0.32 : 0;
      el.style.cssText = `left:${x}px;top:${floor - d - depth - floating}px;width:${d}px;z-index:${r}`;
      highest = Math.max(highest, d + depth + floating);
    });
  });
  // Reserve the middle for the turtle. Balance left and right by visual area.
  const portrait = h > w;
  const gap = portrait ? w * 0.16 : w * 0.24;
  const bottom = Math.max(ceiling + 45, floor - highest * 0.84);
  const banks = [[], []],
    areas = [0, 0];
  for (const f of friends) {
    const side = areas[0] <= areas[1] ? 0 : 1;
    banks[side].push(f);
    areas[side] += f.scale ** 1.55;
  }
  function lane(list, x, y, width, height) {
    if (!list.length) return;
    if (list.length > 1) {
      const total = list.reduce((n, i) => n + i.scale ** 1.55, 0);
      let k = 1,
        sum = list[0].scale ** 1.55;
      while (k < list.length - 1 && sum + list[k].scale ** 1.55 / 2 < total / 2)
        sum += list[k++].scale ** 1.55;
      const fraction = sum / total;
      const dx = width > height ? width * fraction : 0,
        dy = dx ? 0 : height * fraction;
      lane(list.slice(0, k), x, y, dx || width, dy || height);
      lane(list.slice(k), x + dx, y + dy, width - dx, height - dy);
      return;
    }
    const [{ el, id, scale }] = list;
    const d = Math.min(unit * scale, width * 0.94, height * 0.89);
    const target = Math.max(d, Math.min(44, width, height));
    const travel = Math.min(width - target, unit * (scale > 2 ? 1.1 : 2.6));
    const rise = Math.min(
      height - target,
      unit * (["jelly", "horse", "azure"].includes(id) ? 1.35 : 0.44),
    );
    const n = ids(3).indexOf(id);
    el.style.cssText = `left:${x + (width - target - travel) / 2}px;top:${y + (height - target - rise) / 2}px;width:${target}px;height:${target}px;--art:${d}px;--dx:${travel}px;--dy:${rise}px;--speed:${5 + scale * 4 + (n % 3)}s;--delay:-${n * 2.37}s`;
  }
  const bank = (w - gap) / 2 - 6;
  lane(banks[0], 6, ceiling, bank, bottom - ceiling);
  const rightTop = w - bank - 6 > meters.right ? headerEdge : ceiling;
  lane(banks[1], w - bank - 6, rightTop, bank, Math.max(1, Math.min(bottom, feed.top - 6) - rightTop));
}
