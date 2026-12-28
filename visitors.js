// Draw in the same 80-unit space as itemArt. Paint servers are unique per copy.
const visitorArt = (() => {
  const edge = "#314f62",
    gold = "#ffce64",
    rose = "#ff869a",
    sky = "#79dbfb",
    foam = "#ccfff6",
    lilac = "#b395f2";
  const p = (d, c) => path(d, c, edge, 2.2),
    line = (d, c = white, w = 2) => seam(d, c, w);
  const dot = (x, y, r, c) => oval(x, y, r, r, c);
  const ball = (x, y, r, h, c) => oval(x, y, r, h, c, 'stroke="' + edge + '" stroke-width="2.2"');
  const both = (f) => f() + group("translate(80 0) scale(-1 1)", f());
  const turn = (n, f) => repeat(n, (i) => group("rotate(" + (i * 360) / n + " 40 40)", f(i)));
  const place = (x, y, s, body) => group("translate(" + x + " " + y + ") scale(" + s + ")", body);
  const shineUp = (body) => movingArt("twinkle", body);
  const face = (x, y, k = 1, smile = true) =>
    place(
      x,
      y,
      k,
      [-1, 1]
        .map(
          (i) =>
            dot(i * 10, 0, 3.3, "#203648") +
            dot(i * 10 - 1, -1, 1.2, white) +
            oval(i * 15, 5, 4, 2, pink),
        )
        .join("") + (smile ? line("M-4 4Q0 9 4 4", edge, 1.9) : ""),
    );
  const base = (c = "#75c985") => ball(40, 68, 36, 8, c) + oval(40, 67, 27, 4, "#28487638");
  const gate = (x, y, k) =>
    place(
      x,
      y,
      k,
      p("M-9 0V-11A9 9 0 0 1 9 -11V0Z", "#805575") +
        line("M-6 -10Q-5 -18 2 -16", "#d9a0ac") +
        dot(4, -7, 1.6, gold),
    );
  const turrets = (c, roof) =>
    [-1, 1, 0]
      .map((i) =>
        place(
          40 + i * 22,
          68,
          i ? 0.77 : 1,
          p("M-13 0V-35H13V0Z", c) +
            path("M6 0V-35H12V0", "#60327630") +
            p("M-17 -34Q-3 -48 0 -59Q4 -46 17 -34Z", roof) +
            line("M-9 -39L-3 -47") +
            ball(0, -26, 4, 5, cream) +
            dot(0, -59, 3, gold),
        ),
      )
      .join("") + gate(40, 68, 0.88);
  const gem = (x, y, s, c) =>
    place(
      x,
      y,
      s,
      p("M-11 0L-15 -34L0 -56L15 -34L11 0Z", c) +
        path("M0 -54L5 -32L2 -1H-10L-13 -34Z", "#ffffff70") +
        path("M6 -32L13 -33L10 -1H3Z", "#574fc858") +
        line("M-13 -34L5 -31L13 -34M-8 -29L-6 -15"),
    );
  const crystal = (polar) =>
    shaded(
      polar ? "#80ffd6" : "#ffbef9",
      polar ? "#827dfa" : "#9653dc",
      (c) =>
        base("#7279b8") +
        both(() => group("rotate(-24 40 68)", gem(26, 66, 0.74, polar ? sky : lilac))) +
        gem(40, 68, 1.1, c) +
        gem(24, 71, 0.45, foam) +
        gem(59, 71, 0.53, polar ? pink : sky) +
        shineUp(shine(30, 31, 0.96) + shine(54, 47, 0.66) + shine(48, 10, 0.56)),
    );
  const hut = (roof, body) =>
    p("M16 68V34H64V68Z", body) +
    path("M17 37H63V45Q32 40 17 50Z", "#9a495637") +
    gate(40, 68, 1.15) +
    both(() => ball(23, 51, 4.5, 6, sky) + line("M20 51H26")) +
    roof;
  const peak = (sea) =>
    shaded(
      sea ? "#89a8bc" : "#c38365",
      "#524674",
      (c) =>
        base(sea ? sky : "#7dba78") +
        movingArt(
          "plume",
          sea
            ? ball(39, 18, 6, 6, foam) + ball(49, 9, 3, 3, white) + dot(31, 10, 3, white)
            : path("M31 24Q20 16 31 14Q23 3 39 6Q53 2 50 13Q64 15 49 24", "#ffebd9"),
        ) +
        p(
          sea ? "M5 66L15 36L26 46L30 21H48L54 46L65 32L75 66Z" : "M5 67Q25 44 27 22H52Q54 40 75 67Z",
          c,
        ) +
        p(
          "M27 22Q38 17 52 22L56 40Q48 32 47 46Q42 59 39 36Q36 29 30 39L22 43Z",
          sea ? "#51ddcb" : "#ff8650",
        ) +
        line("M31 24Q39 22 47 24", cream, 3) +
        line("M16 61L22 52M62 58L59 51", "#ffdfb4", 3) +
        (sea ? stamp("coral", 3, 45, 0.35) + stamp("plant", 49, 38, 0.43) : stamp("rock", 22, 49, 0.47)),
    );
  const blossom = (x, y, k) =>
    place(
      x,
      y,
      k,
      repeat(5, (i) => group("rotate(" + 72 * i + ")", oval(0, -4, 3.6, 5, "#fff3e9"))) +
        dot(0, 0, 2.5, gold),
    );
  const art = {
    coralKeep: () =>
      base(sky) +
      turrets("#ffd2ba", rose) +
      both(() => stamp("coral", 2, 39, 0.42)) +
      stamp("shell", 27, 18, 0.32),
    greatPearl: () =>
      shaded(
        "#fffcd9",
        "#eb99ce",
        (c) =>
          base(sky) +
          movingArt(
            "lid",
            p("M39 65Q-8 38 12 24Q12 11 26 14Q40 0 54 14Q68 10 69 26Q87 40 39 65Z", c) +
              both(() => line("M40 58L16 29M40 58L28 18", "#f4a7bd", 3)),
          ) +
          shaded(white, "#96c9ff", (a) => ball(40, 42, 18, 18, a)) +
          dot(34, 35, 5, white) +
          p("M5 50Q40 66 75 50Q66 81 40 72Q13 79 5 50", c) +
          both(() => line("M19 59L27 67M33 62L36 69")) +
          shineUp(shine(54, 30, 0.85)),
      ),
    seaGrotto: () =>
      shaded(
        "#92abc1",
        "#456189",
        (c) =>
          base("#51c3bd") +
          p("M5 65L8 37L19 29L22 15L44 9L62 20L65 31L75 40L74 67Z", c) +
          p("M17 66Q20 29 40 30Q61 29 65 66Z", "#2a3c64") +
          path("M24 65Q39 48 61 65", "#479aba") +
          line("M11 39L24 35L29 20L42 16M52 20L59 30", "#bdd8de", 4) +
          stamp("plant", 2, 37, 0.44) +
          stamp("coral", 54, 40, 0.34) +
          shineUp(shine(37, 49, 0.48) + shine(49, 53, 0.36)),
      ),
    seaVent: () => peak(true),
    lavaPeak: () => peak(false),
    candyHut: () =>
      base(pink) +
      hut(
        p("M7 39L33 10Q40 4 47 10L73 39Z", "#b96549") +
          p(
            "M8 34L34 9Q40 4 46 9L72 34Q71 42 61 35Q56 45 48 34Q41 45 33 34Q26 44 20 35Q10 43 8 34",
            cream,
          ) +
          [rose, sky, gold].map((c, i) => ball(25 + 15 * i, i === 1 ? 18 : 27, 4, 4, c)).join(""),
        "#ecac70",
      ) +
      both(() => line("M12 66V47", white, 3) + ball(12, 46, 7, 7, rose) + line("M8 46L15 43")),
    fairyKeep: () =>
      base("#8fe0bf") +
      both(() => p("M33 58Q-12 27 10 16Q30 10 35 45Q3 28 7 50Q16 65 33 58", foam)) +
      place(9, 1, 0.78, turrets("#ffe9ff", lilac)) +
      gate(40, 69, 0.85) +
      both(() => blossom(17, 61, 1)) +
      shineUp(shine(40, 9, 0.82)),
    mushroomHut: () =>
      base() +
      hut(
        p("M6 35Q9 9 41 7Q72 9 75 37Q73 44 57 41Q37 36 19 42Q2 45 6 35", rose) +
          oval(23, 28, 7, 6, cream) +
          dot(43, 16, 6, cream) +
          dot(57, 31, 8, cream) +
          line("M17 19L24 15"),
        cream,
      ) +
      stamp("plant", 2, 49, 0.29),
    fountain: () =>
      base("#ac92df") +
      both(() =>
        movingArt(
          "stream",
          line("M40 29Q11 -6 10 57M40 46Q25 24 23 58", "#45bce0", 4) +
            line("M40 29Q11 -6 10 57", white, 1.6),
        ),
      ) +
      p("M35 59V39Q18 36 19 28H61Q60 37 45 39V59", cream) +
      ball(40, 28, 21, 4, sky) +
      p("M5 58Q40 51 75 58L66 70H14Z", lilac) +
      ball(40, 58, 34, 5, sky) +
      shineUp(shine(40, 16, 1.15)),
    station: () =>
      both(
        () =>
          p("M4 21H24V60H4Z", "#5d72bf") +
          line("M14 23V58M6 33H22M6 46H22", sky) +
          line("M24 40H32", edge, 7),
      ) +
      ball(40, 41, 16, 26, "#daebff") +
      ball(40, 39, 11, 12, "#547bb5") +
      line("M35 36L39 33") +
      line("M40 14V6", edge, 3) +
      shineUp(dot(40, 6, 4, rose) + both(() => dot(34, 57, 2.6, gold))),
    rocket: () =>
      both(() => p("M29 36Q11 40 12 67L32 55Z", rose)) +
      movingArt("plume", p("M31 55Q27 65 40 76Q52 65 49 55Z", gold)) +
      p("M25 57Q17 26 40 4Q63 26 55 57Z", "#edfaff") +
      p("M27 22L40 4L53 22Z", rose) +
      ball(40, 36, 10, 10, sky) +
      line("M35 34L39 31") +
      line("M27 53H53", rose, 5) +
      shineUp(shine(13, 18, 0.64) + shine(65, 31, 0.68)),
    lunarKeep: () =>
      p("M43 4C-9 7 -8 81 50 74Q70 71 76 55Q6 69 43 4", gold) +
      place(21, 10, 0.68, turrets("#eee6ff", "#7372db")) +
      shineUp(shine(58, 13, 0.8) + shine(17, 44, 0.6)),
    amethyst: () => crystal(false),
    polarGem: () => crystal(true),
    cherryTree: () =>
      forestPiece("tree")
        .replaceAll("#61cc78", "#ffacc6")
        .replaceAll("#39b580", "#f680ac")
        .replaceAll("#9edc61", "#ffd5e1")
        .replaceAll("#78ce57", "#ffa7c5")
        .replace("#339e73", "#c76a96") +
      blossom(16, 29, 0.86) +
      blossom(45, 17, 0.93) +
      blossom(62, 33, 0.77) +
      movingArt("petals", oval(9, 40, 3, 2, pink) + oval(54, 48, 2, 3, pink) + oval(69, 43, 3, 2, rose)),
    eggNest: () =>
      base() +
      ball(40, 53, 35, 14, "#aa664d") +
      movingArt("nestSeed",stamp("egg", 15, 2, 0.64)) +
      stamp("egg", 0, 22, 0.56) +
      stamp("egg", 38, 17, 0.57) +
      p("M5 48Q40 64 75 48Q68 81 40 72Q12 77 5 48", "#c98a53") +
      line("M14 56L49 69M26 68L65 55M19 64L38 60M40 58L59 64", "#ffca76", 3),
    treeHut: () =>
      forestPiece("tree") +
      place(
        9,
        1,
        0.78,
        hut(p("M5 34L40 9L75 34Z", "#ed835f") + line("M16 30L40 16L62 30", "#ffcd71", 3), "#ffce7d"),
      ) +
      line("M35 52L29 75M47 52L41 75M33 58H45M31 65H43M29 72H41", "#7b5036", 2.8),
    palace: () =>
      base(foam) +
      both(() => gem(14, 66, 0.72, sky)) +
      gem(40, 63, 1.06, "#a7e6ff") +
      p("M17 68V35L26 44L40 26L54 44L63 35V68Z", "#d5fcff") +
      gate(40, 68, 1) +
      both(() => line("M23 49V61", "#62b5f4", 4)) +
      shineUp(shine(40, 28, 1) + shine(14, 41, 0.7)),
    frozen: () =>
      base(white) +
      p("M5 65L12 18L32 8L58 12L73 65Z", "#92ade0") +
      p("M17 65L24 15H54L63 65Z", sky) +
      both(() => gem(15, 68, 0.58, foam)) +
      p("M11 20Q17 5 33 11Q56 2 64 19L55 23L52 41L45 21L39 56L31 22L25 40L21 22Z", white) +
      shineUp(shine(47, 49, 0.87) + shine(28, 60, 0.55)),
    flake: () =>
      turn(
        6,
        () =>
          line("M40 40V6M28 12L40 23L52 12", "#568bc7", 6) + line("M40 40V6M28 12L40 23L52 12", foam, 3),
      ) +
      ball(40, 40, 11, 11, sky) +
      shineUp(shine(40, 40, 0.92)),
  };
  const fins = (c) => both(() => movingArt("flipper", p("M30 37Q3 26 6 47Q9 57 30 49", c)));
  const pet = (fox) =>
    shaded(
      fox ? "#ffcf70" : "#efaf71",
      fox ? "#ef6a34" : "#b46038",
      (c) =>
        movingArt(
          "brush",
          fox
            ? p("M42 58Q63 54 70 22Q90 69 45 68", c) + path("M62 43L70 25L75 44L68 40L66 46", cream)
            : p("M41 64C77 73 88 12 60 13C38 14 45 42 58 32Q61 50 39 46", c) +
                line("M52 56Q78 38 64 23", "#ffd796", 4),
        ) +
        ball(32, 54, 20, 17, c) +
        oval(31, 56, 12, 13, cream) +
        ball(20, 68, 8, 5, c) +
        ball(42, 68, 8, 5, c) +
        (fox ? p("M11 30L10 5L29 17L51 5L51 30", c) : ball(17, 18, 8, 10, c) + ball(46, 18, 8, 10, c)) +
        ball(31, 33, 25, 17, c) +
        path("M8 34Q18 29 31 39Q43 29 54 34Q50 48 31 49Q12 48 8 34", cream) +
        face(31, 31, 1) +
        dot(31, 36, 2.4, edge) +
        (fox ? ball(28, 56, 5, 7, c) : ball(31, 56, 7, 9, "#c48753") + ball(31, 51, 8, 4, "#704232")),
    );
  const flyer = (pony) =>
    shaded(
      pony ? white : "#fff0b0",
      pony ? "#ebcdff" : "#fba54f",
      (c) =>
        movingArt("brush", p("M51 51Q71 30 76 58Q70 54 66 66L52 57", pony ? lilac : gold)) +
        ball(41, 52, 22, 12, c) +
        [24, 35, 47, 55].map((x, i) => ball(x, i % 2 ? 65 : 62, 4, 8, c)).join("") +
        movingArt(
          "wing",
          p("M39 45Q42 26 74 12Q77 22 66 28Q73 36 61 39Q61 49 39 45", pony ? foam : "#bb7148") +
            line("M48 39L62 28M53 41L60 36"),
        ) +
        p("M11 30L9 10L25 20L41 10L39 32", c) +
        ball(24, 34, 20, 17, pony ? c : cream) +
        (pony
          ? p("M8 25Q18 6 41 19L48 36Q35 34 32 23Q22 31 8 25", lilac)
          : p("M14 20L26 10L23 18L34 13L32 23", gold)) +
        face(24, 33, 0.86, !pony) +
        (pony
          ? oval(24, 42, 9, 6, pink) + dot(20.5, 40, 1, edge) + dot(27.5, 40, 1, edge) +
            line("M21 43Q24 47 27 43", edge, 1.7)
          : p("M18 38L25 35L32 38L24 45Z", gold)),
    );
  Object.assign(art, {
    octo: () =>
      shaded(
        "#ffb8ad",
        "#ed526e",
        (c) =>
          repeat(8, (i) =>
            group(
              "rotate(" + (i - 3.5) * 21 + " 40 40)",
              movingArt(
                i % 2 ? "tentacle" : "arm",
                p("M35 42C34 54 30 63 35 71Q39 77 43 71Q39 60 46 45", c) + dot(37, 66, 1.6, cream),
              ),
            ),
          ) +
          ball(40, 35, 25, 24, c) +
          oval(31, 19, 6, 3, "#ffdacf") +
          face(40, 33, 1.14) +
          ball(40, 42, 5, 4, rose) +
          dot(40, 42, 2, "#903553"),
      ),
    clione: () =>
      fins("#baf5ff") +
      p("M22 28L22 7L34 17H46L58 7L58 29Q60 52 40 74Q20 54 22 28", "#d6ffff") +
      oval(40, 48, 8, 11, rose) +
      face(40, 29, 0.92) +
      line("M36 45L39 42"),
    ray: () =>
      shaded(
        "#91cafa",
        "#5177b9",
        (c) =>
          line("M41 43Q44 74 63 70", edge, 3) +
          movingArt(
            "mantle",
            p("M2 21Q23 24 30 29Q40 16 50 29L77 21Q73 52 40 59Q8 51 2 21", c) +
              both(() => line("M11 29L19 33", "#cefaff", 3)),
          ) +
          oval(40, 46, 16, 9, foam) +
          face(40, 40, 1.16),
      ),
    axolotl: () =>
      movingArt("brush", p("M41 55Q59 64 72 36Q83 70 42 66", pink)) +
      ball(36, 53, 17, 14, "#ffe0e4") +
      [24, 36, 46].map((x) => ball(x, 64, 4, 6, pink)).join("") +
      place(
        -5,
        0,
        1,
        both(() => line("M21 34L11 18M21 34L10 33M21 34L12 46", "#ef6688", 7)),
      ) +
      ball(35, 33, 22, 16, "#ffe1e6") +
      face(35, 32, 1.06),
    seal: () =>
      shaded(
        white,
        "#b9daee",
        (c) =>
          movingArt("brush", p("M51 51Q59 29 68 33L67 43Q81 42 73 52L55 61", c)) +
          ball(40, 52, 24, 13, c) +
          ball(26, 36, 21, 19, c) +
          face(26, 33, 1.1) +
          dot(26, 38, 2.5, edge) +
          line("M14 40L4 38M14 43L6 45M38 40L47 38", edge, 1.5) +
          movingArt("flipper", ball(41, 59, 7, 9, c)),
      ),
    calf: () =>
      shaded(
        "#8eedff",
        "#5392ed",
        (c) =>
          movingArt("brush", p("M52 46Q55 24 65 26L66 34Q80 27 76 40Q70 51 53 54", c)) +
          ball(32, 42, 28, 21, c) +
          path("M7 46Q35 55 57 43Q48 63 29 62Q10 60 7 46", foam) +
          face(26, 39, 1.1) +
          ball(48, 53, 8, 6, c) +
          movingArt("spray", line("M31 17Q25 6 21 13M32 17Q39 4 44 10", sky, 4)),
      ),
    fox: () => pet(true),
    squirrel: () => pet(false),
    trike: () =>
      shaded(
        "#c4ee88",
        "#57bf9f",
        (c) =>
          p("M42 44Q61 51 76 35Q74 62 47 60", c) +
          ball(45, 49, 21, 14, c) +
          [21, 35, 48, 58].map((x) => ball(x, 62, 5, 8, c)).join("") +
          p("M13 41Q2 26 14 23Q13 8 25 13Q37 2 42 15Q58 10 54 28Q64 48 39 51", "#39a99a") +
          ball(27, 40, 22, 16, c) +
          p("M13 30L9 15L22 27M32 26L43 12L42 32", cream) +
          face(27, 38, 1.1) +
          p("M23 45L27 37L31 45Z", cream),
      ),
    pegasus: () => flyer(true),
    griffin: () => flyer(false),
    bot: () =>
      fins(lilac) +
      line("M40 22V9", edge, 3) +
      shineUp(ball(40, 9, 5, 5, gold)) +
      ball(40, 53, 15, 13, lilac) +
      both(() => ball(31, 66, 7, 5, sky)) +
      box(13, 17, 54, 32, foam, edge, 12) +
      box(19, 22, 42, 21, edge, edge, 9) +
      both(() => dot(30, 32, 4, sky)) +
      line("M37 36Q40 39 43 36", cream, 1.7) +
      dot(40, 56, 4, gold),
  });
  return art;
})();

// Two gestures, a sound texture or pitch contour and a short listening guide.
// Integer references are shared with the ambience synthesizer, not its volume bus.
const friendVoices = {
  gold: ["dart", "nod", 0, "ぽこぽこ"],
  guppy: ["swirl", "dart", 1, "あわの はじける おと"],
  tiny: ["nod", "dart", 2, "しずく"],
  rainbow: ["flash", "swirl", 18, "にじの きらめき"],
  shrimp: ["hop", "swirl", 9, "カチカチ"],
  clown: ["dart", "hop", 5, "みずしぶき"],
  tropic: ["swirl", "flash", 23, "きらきら"],
  crab: ["nod", "swirl", [660, 380, 330], "カチッ カチッ"],
  jelly: ["glow", "float", 19, "ふしぎな ひびき"],
  azure: ["float", "glow", 21, "すずの ひびき"],
  dolphin: ["hop", "sail", 7, "キュイー"],
  horse: ["nod", "float", 15, "すず"],
  bunny: ["hop", "skip", [720, 1070, 460], "ぴょこん"],
  penguin: ["skip", "nod", [420, 645, 490, 360], "クワッ"],
  cosmic: ["swirl", "glow", 20, "ほしのおと"],
  alien: ["glow", "swirl", [420, 840, 420, 1260], "ピポポ"],
  dragon: ["puff", "flare", [364, 501, 412, 298], "ぷうっ"],
  baby: ["hop", "nod", [218, 357, 318, 260, 202], "がおー"],
  frog: ["hop", "skip", [540, 330, 245, 420, 205], "ケロケロ"],
  chameleon: ["flash", "nod", 16, "さらさら"],
  bird: ["sail", "hop", 10, "ピヨピヨ"],
  unicorn: ["flash", "sail", [510, 995, 821, 912, 664, 420], "ヒヒーン"],
  legend: ["flare", "puff", [185, 310, 275, 224], "ほのおの こえ"],
  octo: ["spread", "flash", "inkBubbles", "ぷくぷく"],
  clione: ["float", "sail", 24, "すんだ ひびき"],
  ray: ["sail", "swirl", 6, "すいすい"],
  axolotl: ["hop", "nod", [860, 1100, 720], "ぷきゅ"],
  seal: ["nod", "hop", [550, 960, 1060, 640], "キュッキュッ"],
  calf: ["float", "sail", 8, "とおくの クジラ"],
  fox: ["swirl", "hop", [720, 1140, 782, 532], "コンコン"],
  squirrel: ["skip", "nod", [1340, 1850, 1320], "チチッ"],
  trike: ["nod", "hop", 25, "あしおとと ガオー"],
  pegasus: ["sail", "flash", [620, 960, 790, 880, 523], "いななき"],
  griffin: ["puff", "sail", [782, 1030, 544, 372], "キュルル"],
  bot: ["glow", "nod", [560, 1120, 840], "ピコッ"],
};
const lastGreetings = new Map();
let friendChannel;
function hushFriend() {
  if (!friendChannel) return;
  clearTimeout(friendChannel.timer);
  friendChannel.disconnect();
  friendChannel = null;
  ambientGain();
}
function playGreeting(id, variant) {
  if (!audio || !state.sound || !state.volume.sound || document.hidden) return;
  const out = (friendChannel = audio.createGain());
  ambientGain();
  out.gain.value = 0.64;
  out.connect(buses.sound);
  const tone = friendVoices[id][2];
  const end = soundTexture(audio, out, tone, variant ? 1.13 : 0.94);
  const until = Math.min(end, audio.currentTime + 1.44);
  out.gain.setTargetAtTime(0, until - 0.18, 0.045);
  out.timer = setTimeout(
    () => {
      if (friendChannel === out) hushFriend();
    },
    (until - audio.currentTime) * 1000,
  );
}
function greetFriend(el) {
  const id = el.dataset.piece;
  const previous = lastGreetings.get(id),
    now = performance.now();
  if (previous && now - previous.time < 1500) return;
  const variant = previous ? 1 - previous.variant : Math.floor(Math.random() * 2);
  lastGreetings.set(id, { time: now, variant });
  hushFriend();
  playGreeting(id, variant);
  el.dataset.gesture = friendVoices[id][variant];
  el.classList.add("delighted");
  el.hideHeart = setTimeout(() => {
    el.classList.remove("delighted");
    delete el.dataset.gesture;
  }, 1200);
}
