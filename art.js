const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const svg = (body, w = 80, h = w, extra = "") =>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
const oval = (x, y, r, h, c, extra = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" ${extra}/>`;
const path = (d, c = "none", s = "none", w = 3) =>
  `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const group = (t, b) => `<g transform="${t}">${b}</g>`;
const ink = "#275e58",
  mint = "#a8e6cf",
  cream = "#fff5dd",
  white = "#fff",
  pink = "#ffabb6";
const heart = path("M40 70Q-10 37 12 16Q26 5 40 22Q54 5 68 16Q90 37 40 70", "#ff7290", "#dc536f", 4);
let hexSerial = 0;
function shellTile(id, x = 0) {
  const [, , base, edge] = shellStyles[id];
  const c = id === "rainbowShell" ? ["#f47d85", "#e9ad46", "#41bfa2", "#799afe"][x] : base;
  const tile = path("M0 -29L26 -15V15L0 29L-26 15V-15Z", c, edge, 5);
  switch (id) {
    case "atlasShell":
      return tile + path("M-15 9L0 -7L14 7","none","#aeefff",2) + shine(0,-7,1) + oval(-15,9,3,3,white)+oval(14,7,3,3,white);
    case "twinkleShell":
      return tile + shine(-6,-4,1.14) + shine(10,7,.56) + oval(9,-10,3,3,pink);
    case "plain":
      return tile;
    case "loveShell":
      return tile + group("translate(-14 -13) scale(.35)", heart);
    case "petal":
    case "bloomShell":
      return (
        tile +
        repeat(5, (i) =>
          group("rotate(" + 72 * i + ")", oval(0, -8, 5, 7, id === "petal" ? cream : pink)),
        ) +
        oval(0, 0, 5, 5, "#ffbf40")
      );
    case "jewel":
      return tile + path("M0 -22L15 0L0 22L-15 0Z", "#81efff") + path("M0 -22L15 0H0Z", white);
    default:
      return tile + shine(0, 0, 1.28);
  }
}
function shellIcon(id) {
  return svg(group("translate(40 40) scale(1.25)", shellTile(id)));
}
function turtle(mood = "", wear = "", shell = state.friendship.shell) {
  const happy = ["happy", "play", "eat"].includes(mood);
  const skin = (d) => path(d, mint, ink, 4.5);
  const eye = (x) =>
    group(
      "translate(" + x + " 130)",
      happy || (mood === "wink" && x === 67)
        ? path("M-12 2Q0 -16 12 2", "none", "#233738", 6)
        : mood === "sleep"
          ? path("M-12 0Q0 10 12 0", "none", ink, 5)
          : oval(0, 0, 14, 18, "#192f34") +
            oval(1, 8, 9, 7, "#385758") +
            oval(-4, -7, 5.8, 6, white) +
            oval(5, 5, 3, 3, white),
    );
  const hexId = "hex" + ++hexSerial;
  const tile = repeat(4, (i) =>
    group("translate(" + 26 * i + " " + (i % 2 ? 0 : 44) + ")", shellTile(shell, i)),
  );
  return svg(
    `
 <defs><pattern id="${hexId}" width="104" height="88" patternUnits="userSpaceOnUse">${tile + group("translate(104 44)", shellTile(shell, 0)) + group("translate(26 88)", shellTile(shell, 1)) + group("translate(78 88)", shellTile(shell, 3))}</pattern></defs>
 <g class="carapace ${shell}">${skin("M245 170Q319 144 301 182Q282 201 250 198")}
 <g class="hind">${skin("M220 188Q294 197 270 228Q246 248 208 209")}
 ${skin("M118 169Q25 187 45 212Q66 236 128 203")}</g>
 ${path("M105 166C119 45 270 41 284 157Q296 179 263 188L120 196Z", "url(#" + hexId + ")", ink, 5)}
 ${path("M102 161Q202 190 279 157Q298 156 288 174Q265 216 183 216Q117 214 102 161", cream, ink, 5)}
 ${path("M196 193L194 210M235 189L240 205M264 180L270 191", "none", "#e4bc7b", 4)}
 ${path("M156 158Q228 180 280 151Q297 148 292 164Q265 188 160 180", "#8ccf85", ink, 4)}
 <g class="outfit">${shellWear(wear)}</g>
 <g class="fin">${skin("M156 176C135 196 128 253 174 234Q205 219 197 186")}${oval(162, 218, 6, 5, "#73ccb0") + oval(177, 211, 4, 4, "#73ccb0")}</g>
 </g><g class="head">${skin("M22 131C22 79 60 49 109 49C169 49 205 86 205 135C205 181 159 193 111 193C61 193 22 180 22 131Z")}
 ${path("M34 145Q55 181 118 181Q179 181 199 142Q192 191 110 190Q41 186 34 145", "#87d9b8")}
 ${path("M49 92Q62 73 85 69", "none", "#deffed", 8)}
 ${oval(104, 75, 8, 6, "#7ad3b1") + oval(121, 83, 5, 4, "#7ad3b1") + oval(102, 90, 4, 3, "#7ad3b1")}
 ${oval(49, 153, 16, 9, pink) + oval(172, 153, 16, 9, pink)}<g class="eyes">${eye(67) + eye(150)}</g>
 <g class="mouth">${mood === "eat" ? oval(108, 154, 8, 9, ink) : path(happy || mood === "cheer" ? "M94 148Q107 153 122 148Q110 178 94 148" : "M98 150Q108 162 119 150", happy || mood === "cheer" ? pink : "none", ink, 4)}</g>
 ${wear && (!dresses.includes(wear) || wear === "rex") ? group(wear === "shades" ? "translate(28 46) scale(2.06)" : wear === "suit" ? "translate(3 10) scale(2.75)" : wear === "bow" ? "translate(96 159) scale(.86)" : "translate(74 0)", itemArt(wear === "wizard" ? "magic" : wear)) : ""}</g>
 `,
    320,
    260,
  );
}
function plant(color = "#329977", light = "#85dc82") {
  return repeat(7, (i) =>
    group(
      "rotate(" + (i * 21 - 62) + " 40 76) scale(1 1)",
      path(
        "M40 78Q13 " + (25 + (i % 3) * 15) + " 40 " + (i % 3) * 12 + "Q59 26 40 78",
        i % 2 ? color : light,
      ) + path("M40 73L37 34", "none", color, 2),
    ),
  );
}
function coral(c = "#ff8985") {
  const d = "M40 77Q47 57 34 39T35 7M39 52Q9 51 11 24M37 39Q61 37 59 16M44 64Q73 58 70 40M17 44L21 32";
  return group(
    "translate(2 2) scale(.94)",
    path(d, "none", "#ac5673", 13) +
      path(d, "none", c, 9) +
      seam("M31 14Q27 26 34 35M14 29Q14 39 25 44M51 30L56 22M53 57L64 49", "#ffd2ad", 2.6),
  );
}
function reef() {
  return svg(
    group("translate(-29 7) scale(1.93)", plant("#169388", "#49c5a1")) +
      group("translate(30 74) scale(1.5)", plant()) +
      group("translate(-14 80) scale(1.7)", coral()) +
      repeat(7, (i) =>
        oval(i * 23, 192 + (i % 2) * 7, 31, 26 - i * 2, ["#5087a4", "#76aab9", "#97c4cb"][i % 3]),
      ) +
      group("translate(74 138) scale(.87)", plant("#219886", "#94df80")),
    200,
    210,
  );
}
function ocean() {
  return (
    svg(
      `<defs><linearGradient id="sand" x2="0" y2="1"><stop stop-color="#fff4cf"/><stop offset="1" stop-color="#f4c489"/></linearGradient></defs>
 ${repeat(10, (i) => path("M" + i * 140 + " 0l-300 590 395 -590", "rgba(255,255,255,.085)"))}
 ${repeat(3, (i) => path("M0 " + (36 + i * 26) + repeat(6, (j) => "q50 " + (j % 2 ? 28 : -27) + " 100 0t100 0") + "V0H0", "#ffffff32"))}
 ${repeat(2, (i) => path("M0 " + (312 + i * 90) + "q165 -60 271 139t290 10t293 6t346 -170V800H0", "#277fb12e"))}
 ${path("M0 535Q200 498 455 571T1200 508V800H0", "#ffefbf")}
 ${path("M0 549Q170 511 440 580T1200 525V800H0", "url(#sand)")}
 ${repeat(98, (i) => oval((i * 173) % 1200, 625 + ((i * 39) % 176), 3 + (i % 9), 2 + (i % 4), i % 3 ? "#eab67f88" : "#fff9d9"))}`,
      1200,
      800,
      'preserveAspectRatio="none"',
    ) +
    '<div class="reef">' +
    reef() +
    '</div><div class="reef right">' +
    reef() +
    "</div>" +
    repeat(
      20,
      (i) =>
        `<i style="left:${(i * 37 + 2) % 99}%;top:${12 + ((i * 17) % 58)}%;width:${9 + (i % 6) * 5}px;animation-delay:-${i}s"></i>`,
    )
  );
}
const box = (x, y, w, h, c, s = "#485368", r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="3.5"/>`;
const icons = {
  learn:
    box(12, 13, 56, 58, "#ff8674") +
    box(9, 8, 56, 56, "#fffef1") +
    path("M20 25H34M27 18V32M44 25H56M21 41L32 52M32 41L21 52M44 43H55M44 50H55", "none", "#398abd", 5) +
    group(
      "rotate(32 60 50)",
      box(54, 24, 13, 40, "#ffcd55") + path("M54 64L61 76L67 64Z", cream, "#485368"),
    ),
  shop:
    box(12, 28, 56, 41, cream) +
    box(22, 43, 17, 26, "#9bceef") +
    box(47, 43, 13, 14, "#9bceef") +
    repeat(5, (i) =>
      path(
        "M" + (15 + i * 10) + " 11h10L" + (19 + i * 14) + " 31q-7 15 -14 0Z",
        i % 2 ? white : "#ff797b",
        "#634852",
      ),
    ),
  bag:
    path("M27 26Q27 3 40 4Q53 3 53 26", "none", "#394d64", 6) +
    box(12, 16, 56, 56, "#ff987a", "#684759", 16) +
    box(20, 43, 40, 22, "#ffd06a", "#684759") +
    group("translate(25 17) scale(.37)", heart),
  log:
    box(12, 10, 56, 63, "#edb26b") +
    box(18, 16, 44, 50, white) +
    box(28, 5, 24, 14, "#8baccb") +
    path("M28 55V46M40 55V38M52 55V30", "none", "#40b895", 7),
  gear:
    repeat(8, (i) => group("rotate(" + i * 45 + " 40 40)", box(33, 4, 14, 23, ink, ink, 3))) +
    oval(40, 40, 28, 28, ink) +
    oval(40, 40, 13, 13, white),
  edit: group(
    "rotate(42 40 40)",
    box(31, 9, 18, 46, "#ffd972", ink) + path("M31 55L40 71L49 55Z", cream, ink),
  ),
  food:
    box(15, 20, 50, 52, "#ffb556", "#83583d", 13) +
    box(12, 12, 56, 16, "#fa8164", "#83583d") +
    oval(40, 49, 18, 17, cream) +
    group("translate(24 33) scale(.4)", heart),
};
const icon = (k) => svg(icons[k]);

function token(r) {
  const [base, rim, mark] = [
    ["#ffd65a", "#bf7920", "#814308"],
    ["#80dcff", "#1684c4", "#07457d"],
    ["#d3afff", "#8853cc", "#532689"],
    ["#93eeaa", "#249361", "#0b5630"],
  ][r];
  return svg(
    oval(40, 40, 36, 36, base, 'stroke="' + rim + '" stroke-width="5"') +
      oval(40, 40, 28, 28, "none", 'stroke="#ffffff99" stroke-width="4"') +
      path(
        ["M22 40H58M40 22V58", "M21 40H59", "M27 27L53 53M53 27L27 53", "M22 40H58M40 24v1M40 55v1"][r],
        "none",
        mark,
        9,
      ),
  );
}

// Keep paint servers local to each drawing, including repeated shop previews.
function shaded(light, dark, draw) {
  const id = "wash" + ++hexSerial;
  return (
    '<defs><linearGradient id="' +
    id +
    '" x2="20%" y2="100%"><stop stop-color="' +
    light +
    '"/><stop offset="1" stop-color="' +
    dark +
    '"/></linearGradient></defs>' +
    draw("url(#" + id + ")")
  );
}
const movingArt = (key, body) => '<g class="detail-' + key + '">' + body + "</g>";
const seam = (d, c = ink, w = 1.8) => path(d, "none", c, w);
function shellWear(id) {
  const hem = (d, c) => path(d, c, ink, 4);
  if (id === "princess" || id === "snow") {
    const ice = id === "snow",
      trim = ice ? "#467fc6" : "#c25586",
      ribbon = ice ? "#62c7f6" : "#f977a6";
    return shaded(
      ice ? "#ecffff" : "#fff2e2",
      ribbon,
      (cloth) =>
        hem(
          "M168 132Q228 166 272 130Q282 156 307 178Q304 194 286 189Q279 209 257 199Q241 218 224 205Q209 218 188 204L166 179Z",
          white,
        ) +
        hem(
          "M170 128Q224 153 271 126Q284 153 304 169Q300 184 282 180Q276 198 255 189Q245 205 224 195Q206 207 181 190Z",
          cloth,
        ) +
        seam("M225 151L223 189M243 149Q244 168 255 183M260 144Q266 165 281 175", trim, 3) +
        hem("M170 123Q228 148 271 118L278 136Q234 167 170 141Z", ribbon) +
        seam("M191 136Q233 153 272 129", cream, 3) +
        (ice
          ? group(
              "translate(233 145)",
              repeat(6, (i) =>
                group("rotate(" + i * 60 + ")", seam("M0 0V-21M-5 -15L0 -10L5 -15", white, 4)),
              ),
            ) + shine(271, 162, 0.85)
          : hem("M226 144Q196 113 197 147Q197 172 226 151Q259 172 256 139Q254 119 226 144", ribbon) +
            seam("M211 143L222 148M240 143L233 148", cream, 3)) +
        circle(227 + (ice ? 6 : 0), 146, 8, "#ffda79") +
        oval(225 + (ice ? 6 : 0), 143, 3, 2, white),
    );
  }
  if (id === "wizard")
    return shaded(
      "#b89bff",
      "#6043ae",
      (cloth) =>
        hem("M163 93Q248 122 275 145Q303 154 313 177Q280 172 277 200Q223 212 169 161Z", cloth) +
        seam("M183 151Q227 194 271 191Q276 171 300 170", "#ffe28a", 5) +
        seam("M201 124Q235 149 271 153", "#d6c3ff", 5) +
        stamp("star", 209, 125, 0.68) +
        shine(266, 169, 0.72) +
        shine(209, 129, 0.78),
    );
  if (id === "foliage")
    return (
      repeat(3, (i) =>
        group(
          "rotate(" + (-21 + 21 * i) + " 187 132)",
          hem("M178 121Q245 109 294 159Q224 189 178 121", "#" + ["a8df64", "4ac493", "89d960"][i]) +
            seam("M194 133L275 155M239 146L251 138", "#e6ff9b", 4),
        ),
      ) + circle(209, 139, 11, "#ffda65")
    );
  if (id === "mermaid")
    return shaded(
      "#9affe5",
      "#4499cc",
      (c) =>
        hem(
          "M174 135Q233 164 274 125Q279 143 296 152Q315 115 316 151L307 164Q325 199 286 181Q234 212 179 183Z",
          c,
        ) +
        repeat(3, (i) =>
          group(
            "translate(" + (195 + i * 27) + " " + (157 - i * 3) + ")",
            seam("M0 0Q11 24 27 0", cream, 4),
          ),
        ) +
        stamp("shell", 192, 124, 0.57),
    );
  if (id === "rex")
    return (
      hem("M166 94L190 54L210 75L233 53L244 82L272 75L271 107L300 113L282 143Z", "#ffa26b") +
      hem("M162 88Q245 43 284 152Q234 175 164 152Z", "#9dda71") +
      oval(227, 104, 11, 8, "#579d62") +
      oval(252, 130, 8, 6, "#579d62")
    );
  if (id === "suit")
    return (
      hem("M171 99Q239 45 284 145L298 169Q253 197 166 181Z", "#e3f2ff") +
      hem("M197 110Q233 82 266 126L278 152L192 161Z", "#556899") +
      seam("M202 174L275 164", "#88abce", 6) +
      circle(228, 135, 12, "#77efff") +
      circle(258, 143, 6, "#ffa978")
    );
  return "";
}
