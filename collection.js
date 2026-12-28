// 80-unit SVG parts shared by the tank, shop and wardrobe.
const dresses = ["princess", "snow", "mermaid", "foliage", "rex"];
function stamp(id, x, y, k) {
  return group("translate(" + x + " " + y + ") scale(" + k + ")", itemArt(id));
}
function arch() {
  return ["#ff8d97", "#ffd76c", "#94e9aa", "#90c5ff", "#caa4fb"]
    .map((c, i) =>
      path(`M${5 + i * 5} 52a${35 - i * 5} ${35 - i * 5} 0 0 1 ${70 - i * 10} 0`, "none", c, 5),
    )
    .join("");
}
function collectionArt(id) {
  if (visitorArt[id]) return visitorArt[id]();
  const yellow = "#ffd65d",
    aqua = "#79e2e6",
    lime = "#95e28d",
    lav = "#c69afa",
    berry = "#fb869e";
  const face =
    oval(30, 41, 3, 4, ink) +
    oval(50, 41, 3, 4, ink) +
    oval(25, 47, 4, 2, pink) +
    oval(55, 47, 4, 2, pink) +
    path("M36 46Q40 51 44 46", "none", ink, 2);
  const head = (c) => circle(40, 41, 24, c) + face;
  const crest = paint("M18 31L13 10L32 20L40 3L48 20L67 10L62 31", yellow);

  const flower = (x, y) => stamp("flower", x, y, 0.36);
  switch (id) {
    case "bouquet":
      return (
        paint("M10 32L40 77L70 32Z", pink) +
        flower(6, 13) +
        flower(44, 13) +
        flower(24, 0) +
        stamp("ribbon", 21, 32, 0.48)
      );
    case "bunny":
    case "frog":
    case "baby":
    case "bird":
      return companion(id);
    case "penguin":
      return (
        movingArt("flipper", paint("M18 38Q0 40 5 59L29 52M62 38Q80 40 75 59L51 52", "#597db5")) +
        oval(40, 43, 26, 32, "#597db5") +
        oval(40, 53, 20, 20, white) +
        oval(29, 31, 4, 4, ink) +
        oval(51, 31, 4, 4, ink) +
        paint("M31 39L40 34L49 39L40 44Z", yellow)
      );

    case "dragon":
    case "legend":
    case "unicorn":
      return companion(id);
    case "chameleon":
      return (
        path("M63 47q11 15-4 17q-14 0-13-16q0-24 21-15Q81 40 70 62Q55 78 30 60", "none", "#51c887", 8) +
        paint("M9 44Q8 9 44 6L50 47Q43 72 9 54Z", lime) +
        circle(24, 34, 12, cream) +
        oval(22, 33, 6, 6, ink) +
        oval(20, 31, 2, 2, white) +
        oval(36, 44, 5, 3, pink) +
        paint("M24 57Q17 69 29 67L34 58M39 57Q36 69 47 65L48 51", lime) +
        path("M9 49Q18 56 31 48", "none", ink)
      );
    case "cosmic":
      return (
        fish("rainbow") +
        shine(36, 23, 0.9) +
        shine(63, 44, 0.6) +
        path("M10 56Q36 75 62 35", "none", yellow, 3)
      );
    case "alien":
      return (
        path("M40 27V8", "none", ink) +
        movingArt("twinkle", circle(40, 8, 6, yellow)) +
        circle(13, 42, 9, aqua) +
        circle(67, 42, 9, aqua) +
        head(mint) +
        oval(40, 31, 5, 6, "#7861b8")
      );
    case "moon":
      return motif("night") + stamp("star", 38, 18, 0.49);
    case "planet":
      return motif("space") + circle(11, 16, 7, yellow) + circle(65, 62, 6, pink);
    case "ufo":
      return (
        paint("M11 45L24 70L55 70L69 45", "#ffe8a3") +
        stamp("alien", 10, 0, 0.75) +
        oval(40, 46, 36, 12, lav, 'stroke="#275e58" stroke-width="3"') +
        repeat(4, (i) => oval(16 + i * 16, 46, 4, 4, cream))
      );
    case "shrine":
      return motif("temple") + stamp("star", 19, -4, 0.52) + shine(10, 23, 0.6) + shine(69, 24, 0.6);
    case "tree":
    case "falls":
      return forestPiece(id);
    case "egg":
      return (
        paint("M40 6C65 6 89 75 40 75C-9 75 15 6 40 6", cream) +
        oval(34, 25, 8, 8, lime) +
        oval(53, 47, 9, 8, lime) +
        oval(27, 59, 6, 6, lime) +
        path("M8 68L29 74L58 74L76 64", "none", "#4b996a", 7)
      );
    case "ruins":
      return (
        repeat(4, (i) => box(4 + i * 8, 59 - i * 14, 72 - i * 16, 15, "#d9b477")) +
        seam("M21 32H60M13 46H66M7 60H73", "#ffebaf", 3) +
        seam("M40 22V30M24 47V55M56 47V55M15 62V69", "#aa734e", 2) +
        paint("M30 73V48L40 39L50 48V73", "#ad754f") +
        box(34, 49, 12, 24, ink) +
        circle(40, 27, 5, "#62dfd0") +
        stamp("plant", 45, 31, 0.6)
      );
    case "prism":
      return arch() + stamp("castle", 11, 15, 0.74) + shine(67, 53, 0.8);
    case "marine":
      return (
        paint("M15 51Q-8 5 40 15Q88 5 65 51Z", white) +
        box(12, 43, 56, 15, "#538ddd") +
        stamp("anchor", 24, 10, 0.4)
      );
    case "explorer":
      return (
        paint("M12 54Q15 9 40 11Q69 10 69 54Z", "#e9bc7e") +
        box(12, 40, 56, 13, "#93643b") +
        oval(40, 55, 39, 7, "#ffe6a8") +
        stamp("leaf", 43, 13, 0.42)
      );
    case "tiara":
      return (
        crest +
        path("M15 33Q40 59 65 33", "none", "#bd8dde", 8) +
        circle(40, 31, 10, aqua) +
        shine(40, 29, 0.8) +
        shine(13, 12, 0.6)
      );
    case "comet":
      return (
        path("M5 59Q27 58 56 12", "none", berry, 10) +
        path("M7 72Q51 64 65 13", "none", yellow, 7) +
        stamp("star", 25, -5, 0.7)
      );
    case "rex":
      return (
        paint("M4 65Q0 8 40 12Q78 9 76 65L65 56L57 67L48 55L33 55L22 67L13 55Z", lime) +
        oval(24, 35, 5, 6, ink) +
        oval(56, 35, 5, 6, ink) +
        oval(40, 45, 19, 6, cream)
      );
    case "mermaid":
      return (
        paint("M8 15Q37 5 46 43Q73 38 76 63Q62 74 44 59Q33 78 14 70Q13 52 32 44Z", aqua) +
        stamp("shell", 8, 4, 0.48)
      );
    case "foliage":
      return stamp("leaf", 0, 0, 0.87) + stamp("leaf", 29, 19, 0.65) + circle(40, 44, 6, yellow);
    case "princess":
    case "snow":
      return (
        paint("M24 9Q40 19 56 9L51 27L76 66Q40 81 4 66L29 27Z", id === "snow" ? "#99dafa" : pink) +
        path("M12 57Q40 68 68 57", "none", white, 6) +
        (id === "snow" ? shine(40, 39, 1.2) : stamp("ribbon", 19, 3, 0.52))
      );
  }
}
function landscape(id) {
  switch (id) {
    case "garden":
      return (
        repeat(3, (i) => stamp("flower", i * 21, 25 - (i % 2) * 18, 0.46)) + stamp("plant", 16, 30, 0.6)
      );
    case "deep":
      return stamp("azure", 0, 0, 0.68) + stamp("coral", 28, 24, 0.68);
    case "stars":
      return itemArt("comet") + shine(17, 22, 0.9) + shine(62, 58, 0.65);
    case "enchanted":
      return stamp("tree", 0, 0, 0.93) + stamp("magic", 23, 19, 0.7) + shine(18, 24, 0.8);
    case "jungle":
      return stamp("tree", 4, 2, 0.85) + stamp("chameleon", 28, 24, 0.6);
    case "prairie":
      return (
        oval(41, 57, 39, 15, "#78c671") + oval(21, 19, 12, 12, "#ffdc70") + stamp("bird", 14, 9, 0.72)
      );
    case "jurassic":
      return (
        paint("M2 65L29 5L68 66Z", "#93685c") +
        paint("M18 28L29 5L45 32L28 22", "#ff9752") +
        stamp("baby", 20, 17, 0.75)
      );
    case "dream":
      return arch() + stamp("unicorn", 17, 18, 0.67);
    case "festival":
      return arch() + stamp("star", 8, 3, 0.74) + shine(66, 13, 0.9);
  }
}

function companion(id) {
  const line = "#365865",
    p = (d, c) => path(d, c, line, 2.3);
  const ball = (x, y, a, b, c) => oval(x, y, a, b, c, 'stroke="#365865" stroke-width="2.3"');
  const eye = (x, y) => oval(x, y, 3.1, 4.1, "#253941") + oval(x - 1, y - 1.7, 1.24, 1.4, white);
  const blush = (x, y) => oval(x, y, 4, 2.2, "#ff9e9e");
  if (["dragon", "legend", "unicorn"].includes(id)) {
    const pony = id === "unicorn",
      royal = id === "legend";
    const mane = royal ? "#fb8794" : "#ae8be7";
    return shaded(
      pony ? white : royal ? "#fff8b8" : "#ebd6ff",
      pony ? "#ffddea" : royal ? "#ffb949" : "#ad8bea",
      (c) =>
        p("M50 53Q66 54 73 39Q81 63 54 64Z", pony ? mane : c) +
        (pony
          ? p("M36 24Q57 4 58 28Q73 30 62 48L40 45", mane) + seam("M53 27Q58 32 58 39", pink, 4)
          : p("M38 46Q46 16 72 14L64 26L75 30L62 38L68 46L48 49Z", mane) +
            seam("M44 43L61 27M46 43L61 36", cream, 1.7)) +
        ball(41, 52, 20, 15, c) +
        oval(39, 58, 13, 7, cream) +
        [29, 49].map((x) => ball(x, 64, 6, 9, c) + seam("M" + (x - 3) + " 70h6", mane, 3)).join("") +
        p("M10 35L9 13L23 21Q38 16 48 10L46 34", c) +
        ball(28, 36, 22, 17, c) +
        (pony
          ? p("M20 21L25 4L32 21Z", "#ffdd75") + p("M12 27Q25 12 44 21Q45 32 34 26Q21 32 12 27", pink)
          : royal
            ? p("M14 23L10 9L22 15L28 4L34 15L46 8L42 23Z", "#ffca58") + circle(28, 16, 3, "#77ebe2")
            : p("M10 25L12 10L22 20M33 20L44 9L44 26", pink)) +
        eye(17, 34) +
        eye(37, 34) +
        blush(12, 41) +
        blush(43, 41) +
        oval(27, 45, 12, 7, cream) +
        oval(23, 43, 1, 1, line) +
        oval(31, 43, 1, 1, line) +
        seam("M23 47Q27 51 31 47", line, 1.5) +
        (royal || pony ? shine(63, 11, 0.8) : ""),
    );
  }
  if (id === "bird")
    return shaded(
      "#fff096",
      "#ffa444",
      (c) =>
        seam("M35 59V71L30 72M48 60V71L43 72", "#774e3c", 3) +
        p("M51 42Q66 41 74 34Q79 50 63 55L71 57Q63 67 51 59", c) +
        p("M16 36Q12 17 33 15Q27 4 42 13Q60 9 57 34Q71 60 48 66Q14 74 16 36", c) +
        oval(34, 51, 16, 13, cream) +
        p("M16 32L5 38L17 42Q23 39 16 32", "#ff9143") +
        eye(27, 30) +
        blush(30, 39) +
        seam("M23 23L26 21", white, 2.6) +
        movingArt(
          "wing",
          p("M40 47Q46 35 69 32Q71 40 62 44Q69 52 57 52Q53 62 40 47", "#ffd96f") +
            seam("M50 45L60 40", "#fff5c1", 3),
        ),
    );
  if (id === "baby")
    return shaded(
      "#b3f594",
      "#45bf98",
      (c) =>
        movingArt("tail", p("M47 45Q65 55 75 37Q80 63 51 64", c)) +
        p("M35 34L46 17L51 30L61 28L58 44L67 44L59 55L34 49", "#ff9874") +
        ball(43, 52, 19, 18, c) +
        oval(35, 55, 11, 13, cream) +
        movingArt("step", ball(52, 64, 8, 10, c) + seam("M49 72L49 69M55 72L55 69", cream, 2)) +
        ball(31, 66, 8, 8, c) +
        p("M8 29Q7 9 28 9Q49 8 48 32Q48 49 25 49Q2 49 4 36Q4 31 8 29", c) +
        path("M6 36Q20 32 39 40Q34 49 17 46Q5 45 6 36", cream) +
        eye(28, 24) +
        blush(37, 32) +
        oval(12, 32, 1.6, 1.4, line) +
        seam("M10 39Q17 44 24 38", line, 2) +
        p("M44 49Q31 48 37 56Q41 60 48 55", c) +
        oval(54, 45, 3, 3, "#328c79"),
    );
  const frog = id === "frog";
  return shaded(
    frog ? "#cefc84" : "#fffefa",
    frog ? "#60cc85" : "#ffd8de",
    (c) =>
      (frog ? "" : ball(61, 58, 10, 9, white)) +
      ball(39, 55, 19, 17, c) +
      oval(39, 57, 13, 13, cream) +
      [1, -1]
        .map((a) =>
          group(
            a === 1 ? "" : "translate(78 0) scale(-1 1)",
            ball(22, 62, frog ? 12 : 9, 9, c) +
              ball(26, 70, 10, 5, c) +
              p("M29 51Q24 62 31 66Q39 67 35 54", c) +
              seam("M22 69V71M26 69V71", "#ce8785", 1.4),
          ),
        )
        .join("") +
      (frog
        ? p("M12 37Q7 26 15 21C12 1 39 0 39 17Q43 0 58 8Q66 12 64 23C79 48 52 53 38 53Q16 53 12 37", c) +
          oval(39, 40, 22, 11, "#f7ffd5") +
          [25, 53].map((x) => ball(x, 20, 9, 10, white) + eye(x, 20)).join("") +
          seam("M29 37Q39 48 49 37", line, 2.3) +
          blush(20, 34) +
          blush(58, 34)
        : movingArt(
            "ears",
            p("M23 32C-2 -2 24 -10 34 27L45 26C52 -8 79 0 55 33", white) +
              seam("M19 11L27 25M59 10L52 26", pink, 5),
          ) +
          ball(39, 37, 24, 17, white) +
          eye(28, 36) +
          eye(50, 36) +
          blush(21, 42) +
          blush(57, 42) +
          seam("M33 43Q36 48 39 42Q42 48 45 43", line, 1.9) +
          oval(39, 41, 2.7, 2, "#d57983") +
          stamp("flower", 47, 11, 0.27)),
  );
}

function forestPiece(id) {
  const edge = (d, c) => path(d, c, "#365865", 2.2);
  const leaves = (x, y, k, c) =>
    group(
      "translate(" + x + " " + y + ") scale(" + k + ")",
      edge(
        "M-19 2Q-23 -6 -12 -9Q-5 -21 7 -12Q18 -14 18 -4Q28 5 15 10Q7 17 -1 12Q-14 18 -17 8Q-24 7 -19 2",
        c,
      ) +
        path("M-18 3Q-9 10 -3 6Q6 12 19 1Q17 10 11 10Q6 15 -1 11Q-14 17 -16 7Z", "#15665055") +
        seam("M-13 -4L-9 -7M-3 -9L1 -10", "#e3fc8e", 2.7),
    );
  if (id === "tree")
    return shaded(
      "#e9a563",
      "#885042",
      (wood) =>
        leaves(41, 31, 1.35, "#339e73") +
        edge(
          "M13 71Q32 66 30 48Q30 43 12 31L17 24Q27 36 33 35L32 16H44L42 41Q54 39 60 24L67 29Q65 41 47 49Q46 64 66 69L51 70L54 76L39 71L26 76L27 70Z",
          wood,
        ) +
        seam("M35 43Q38 56 32 66M46 67Q40 63 41 55M49 46L58 39", "#ffcd82", 2) +
        oval(39, 50, 3.3, 4.8, "#743f33") +
        leaves(16, 66, 0.52, "#7acc62") +
        leaves(62, 65, 0.61, "#67c867") +
        movingArt(
          "bough",
          leaves(18, 31, 0.79, "#61cc78") +
            leaves(59, 32, 0.89, "#39b580") +
            leaves(53, 18, 0.86, "#9edc61") +
            leaves(29, 18, 1.01, "#78ce57") +
            [
              [18, 32],
              [33, 19],
              [58, 29],
              [50, 16],
            ]
              .map(([x, y]) => oval(x, y, 3.1, 3.4, "#fb6860") + oval(x - 1, y - 1, 1, 1, cream))
              .join(""),
        ),
    );
  const rock = (x, y, k) =>
    group(
      "translate(" + x + " " + y + ") scale(" + k + ")",
      edge("M-12 7L-9 -5L-4 -10L6 -9L12 0L11 9L-6 11Z", "#73819a") +
        path("M-10 5L-7 -4L-3 -9L5 -8L7 -4L-2 0L-3 7Z", "#afbad0") +
        path("M0 9L6 1L10 -1L10 8Z", "#475d75") +
        leaves(-1, -8, 0.52, "#82cf6c"),
    );
  return shaded(
    "#96f6ff",
    "#27a4df",
    (water) =>
      oval(40, 68, 38, 10, "#4cc4e3") +
      oval(40, 67, 31, 7, "#a6ffef") +
      edge("M6 59L15 16L61 13L73 62Z", "#495979") +
      rock(26, 24, 1.16) +
      rock(51, 24, 1.25) +
      rock(15, 40, 1.04) +
      rock(65, 43, 1.02) +
      edge("M25 22Q37 18 55 21Q51 40 62 64L17 65Q30 46 25 22", water) +
      path("M28 22L34 21Q33 39 27 60L23 62Q31 41 28 22M49 22Q47 47 56 62L50 61Q44 40 45 22", "#cffcff") +
      movingArt("stream", seam("M32 26L30 42M40 32V56M50 26L52 47", white, 2.4)) +
      rock(12, 59, 0.8) +
      rock(66, 58, 0.91) +
      path("M16 66Q14 60 23 61Q23 53 32 57Q41 48 48 57Q56 54 58 61Q66 61 62 67Q39 74 16 66", white) +
      seam("M27 65Q34 61 41 65M43 68H51", "#91e6f6", 2.6) +
      movingArt(
        "spray",
        oval(24, 53, 2, 2, white) + oval(56, 50, 1.8, 2.5, white) + oval(37, 49, 1.5, 2, white),
      ) +
      seam("M24 73L35 74M50 72L60 71", white, 1.4),
  );
}
