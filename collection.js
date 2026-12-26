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
  const wing = paint("M45 45Q49 11 77 14L69 29L76 37L59 41L58 53Z", lav);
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
      return (
        oval(27, 21, 9, 20, white, 'stroke="#275e58" stroke-width="3"') +
        oval(54, 21, 9, 20, white, 'stroke="#275e58" stroke-width="3"') +
        oval(27, 18, 4, 13, pink) +
        oval(54, 18, 4, 13, pink) +
        group("translate(0 8)", head(white)) +
        flower(49, 13)
      );
    case "penguin":
      return (
        paint("M18 38Q0 40 5 59L29 52M62 38Q80 40 75 59L51 52", "#597db5") +
        oval(40, 43, 26, 32, "#597db5") +
        oval(40, 53, 20, 20, white) +
        oval(29, 31, 4, 4, ink) +
        oval(51, 31, 4, 4, ink) +
        paint("M31 39L40 34L49 39L40 44Z", yellow)
      );
    case "frog":
      return (
        circle(23, 26, 14, lime) +
        circle(57, 26, 14, lime) +
        oval(40, 46, 32, 21, lime, 'stroke="#275e58" stroke-width="3"') +
        oval(23, 24, 5, 6, ink) +
        oval(57, 24, 5, 6, ink) +
        path("M21 43Q40 59 59 43", "none", ink) +
        oval(16, 42, 5, 3, pink) +
        oval(64, 42, 5, 3, pink)
      );
    case "baby":
    case "dragon":
    case "legend": {
      const color = id === "baby" ? lime : id === "dragon" ? lav : yellow;
      return (
        paint("M25 49L47 29L56 22L59 34L70 28L66 44L77 39Q74 72 26 68Z", color) +
        (id === "baby" ? oval(55, 52, 6, 5, cream) : wing) +
        (id === "legend" ? crest : paint("M12 25L21 8L30 22L43 7L50 26", berry)) +
        group("translate(-5 6) scale(.86)", head(color)) +
        oval(28, 55, 16, 7, cream) +
        oval(23, 54, 2, 2, ink) +
        oval(33, 54, 2, 2, ink) +
        (id === "legend" ? shine(64, 10, 0.75) + path("M7 52L1 64L12 60", berry) : "")
      );
    }
    case "bird":
      return (
        paint("M49 40L77 24L71 46L77 55L50 52", berry) +
        head(yellow) +
        paint("M18 38L4 47L19 50", "#ff9045") +
        paint("M49 46Q70 36 64 55Q52 64 49 46", cream) +
        path("M30 18Q26 5 42 10", "none", ink)
      );
    case "chameleon":
      return (
        path("M63 47q11 15-4 17q-14 0-13-16q0-24 21-15Q81 40 70 62Q55 78 30 60", "none", "#51c887", 8) +
        paint("M9 44Q8 9 44 6L50 47Q43 72 9 54Z", lime) +
        circle(24, 34, 12, cream) +
        oval(22, 33, 6, 6, ink) +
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
        circle(40, 8, 6, yellow) +
        circle(13, 42, 9, aqua) +
        circle(67, 42, 9, aqua) +
        head(mint) +
        oval(40, 31, 5, 6, "#7861b8")
      );
    case "unicorn":
      return (
        paint("M10 32L9 10L32 23L40 2L50 24L72 13L65 41", pink) +
        circle(59, 46, 17, lav) +
        head(white) +
        paint("M33 25L41 1L48 24Z", yellow) +
        shine(13, 58, 0.6)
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
      return (
        paint("M32 34L20 73H59L48 35", "#ba8952") +
        circle(24, 34, 18, lime) +
        circle(55, 35, 19, lime) +
        circle(40, 22, 20, "#55c586") +
        oval(34, 31, 4, 5, berry) +
        oval(56, 42, 4, 5, yellow)
      );
    case "falls":
      return (
        paint("M3 67L10 12L63 9L78 68Z", "#83ab8c") +
        paint("M25 12L19 69H60L52 12Z", aqua) +
        path("M31 21L28 53M44 14L49 60", "none", white, 5) +
        repeat(5, (i) => circle(14 + i * 13, 66, 9, "#bbf5fc"))
      );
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
        box(33, 46, 14, 28, ink) +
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
