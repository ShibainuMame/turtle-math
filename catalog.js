// id is both the persistent save key and the SVG illustration key.
const categories = ["ごはん", "おしゃれ", "かざり", "おともだち", "はいけい"];
function product(id, name, price, level = 1, options = {}) {
  return { id, name, price, level, ...options };
}
const mealHearts = {
  food: 1,
  leaf: 2,
  carrot: 3,
  prawn: 4,
  fruit: 5,
  salad: 6,
  cake: 9,
  feast: 12,
  birthday: 20,
};
function meal(id, name, price, level, restore, reaction, mood) {
  return product(id, name, price, level, { restore, reaction, mood, hearts: mealHearts[id] });
}
const goods = [
  [
    meal("food", "かめの ごはん", 0, 1, 10, "もぐもぐ！", "happy"),
    meal("leaf", "レタス", 5, 1, 18, "しゃきしゃき！", "happy"),
    meal("carrot", "にんじん", 8, 1, 25, "ぽりぽり！", "bounce"),
    meal("fruit", "フルーツ", 12, 1, 35, "あまいね！", "hearts"),
    meal("cake", "とくべつ おやつ", 20, 1, 50, "しあわせ〜！", "dance"),
    meal("prawn", "えびせんべい", 9, 2, 27, "ぽりぽり！", "wave"),
    meal("salad", "やさいサラダ", 14, 3, 40, "しゃきしゃき！", "twirl"),
    meal("feast", "うみの ごちそう", 25, 4, 65, "もぐもぐ！", "starlight"),
    meal("birthday", "おいわいケーキ", 36, 6, 95, "しあわせ〜！", "party"),
  ],
  [
    product("ribbon", "リボン", 120),
    product("hat", "ぼうし", 180),
    product("crown", "おうかん", 300),
    product("flower", "おはな", 100),
    product("bow", "ちょうネクタイ", 150),
    product("straw", "むぎわらぼうし", 80, 2),
    product("shades", "サングラス", 140, 3),
    product("wizard", "まほうの マント", 40),
    product("magic", "まほうの ぼうし", 280, 4),
    product("winter", "ゆきの ニット", 240, 5),
    product("star", "ほしの かざり", null, 7),
    product("suit", "うちゅうふく", 680, 8),
    product("royal", "にじの ティアラ", null, 10),
  ],
  [
    product("plant", "みずくさ", 100),
    product("rock", "にじいろ いし", 130),
    product("shell", "かいがら", 180),
    product("coral", "サンゴ", 250),
    product("castle", "おしろ", 800),
    product("chest", "たからばこ", 500),
    product("pearl", "しんじゅ", 60, 2),
    product("anchor", "いかり", 220, 3),
    product("ice", "こおりの おしろ", 160),
    product("gem", "にじの ほうせき", 90),
    product("wreck", "ちんぼつせん", 720, 6),
  ],
  [
    product("gold", "きんぎょ", 260),
    product("guppy", "グッピー", 320),
    product("tiny", "メダカ", 200),
    product("rainbow", "にじうお", 500),
    product("shrimp", "こえび", 240),
    product("clown", "クマノミ", 180, 2),
    product("tropic", "ねったいぎょ", 270, 3),
    product("crab", "かに", 290, 4),
    product("jelly", "くらげ", 360, 5),
    product("azure", "あおい クラゲ", 20),
    product("dolphin", "いるか", 85),
    product("horse", "タツノオトシゴ", 520, 7),
  ],
  [
    product("sky", "ゆうやけ", 1000),
    product("lagoon", "なんごくの うみ", 340, 3),
    product("night", "よるの うみ", 480, 4),
    product("sakura", "さくら", 580, 5),
    product("space", "うちゅう", 820, 7),
    product("aurora", "オーロラ", 980, 9),
    product("temple", "かいてい しんでん", 1200, 10),
  ],
];
const themes = ["きょうつう", "たしざん", "ひきざん", "かけざん", "わりざん", "スペシャル"];
const themeTitles = [
  "ごはんと くらし",
  "おとぎの くに",
  "うみの ぼうけん",
  "うちゅうと まほう",
  "しぜんと きょうりゅう",
  "にじの たからもの",
];
const limited = {};
function stockTheme(r, ids, items) {
  for (const id of ids.split(" ")) limited[id] = r;
  for (const [cat, id, name, price, level] of items) {
    goods[cat].push(product(id, name, price, level));
    limited[id] = r;
  }
}
stockTheme(0, "ribbon hat crown flower bow castle chest gold guppy tiny sky sakura", [
  [1, "princess", "おひめさまドレス", 280, 3],
  [4, "garden", "おはなばたけ", 380, 4],
  [2, "bouquet", "はなたば", 20],
  [3, "bunny", "うさぎ", 85, 2],
]);
stockTheme(1, "pearl anchor ice wreck clown jelly azure dolphin horse lagoon aurora", [
  [1, "marine", "マリンぼうし", 65],
  [1, "mermaid", "にんぎょ", 240, 3],
  [1, "snow", "ゆきの ドレス", 320, 5],
  [3, "penguin", "ペンギン", 45],
  [4, "deep", "しんかい", 450, 5],
]);
stockTheme(2, "wizard magic suit space night temple", [
  [3, "cosmic", "うちゅうぎょ", 25],
  [3, "alien", "うちゅうじん", 65],
  [3, "dragon", "ちびドラゴン", 155, 2],
  [2, "moon", "みかづき", 55],
  [2, "ufo", "そらとぶ UFO", 125, 2],
  [2, "planet", "わくせい", 240, 3],
  [2, "shrine", "まほうの しんでん", 550, 6],
  [4, "stars", "ほしぞら", 360, 3],
  [4, "enchanted", "まほうの もり", 820, 7],
  [1, "comet", "ながれぼし", 90],
]);
stockTheme(3, "plant straw", [
  [1, "explorer", "たんけんぼうし", 45],
  [1, "rex", "きょうりゅうふく", 185, 2],
  [1, "foliage", "はっぱの マント", 70],
  [3, "baby", "あかちゃんきょうりゅう", 20],
  [3, "frog", "かえる", 40],
  [3, "chameleon", "カメレオン", 130, 2],
  [3, "bird", "ことり", 95],
  [2, "tree", "おおきな き", 180, 3],
  [2, "falls", "たき", 320, 4],
  [2, "egg", "きょうりゅうの たまご", 35],
  [2, "ruins", "こだい いせき", 560, 5],
  [4, "jungle", "ジャングル", 440, 4],
  [4, "prairie", "そうげん", 250, 2],
  [4, "jurassic", "きょうりゅうの くに", 900, 8],
]);
const combinations = { gem: [30, 30, 30, 0], rainbow: [35, 35, 0, 0] };
for (const [cat, id, name, level, cost] of [
  [2, "prism", "にじの おしろ", 2, [0, 55, 0, 55]],
  [3, "unicorn", "ユニコーン", 3, [80, 0, 80, 0]],
  [1, "tiara", "ひかる ティアラ", 4, [90, 90, 90, 0]],
  [4, "dream", "ゆめの すいそう", 5, [0, 130, 130, 130]],
  [3, "legend", "でんせつの ドラゴン", 7, [160, 160, 160, 160]],
  [4, "festival", "ほしの パレード", 9, [250, 250, 250, 250]],
]) {
  combinations[id] = cost;
  goods[cat].push(
    product(
      id,
      name,
      cost.reduce((a, b) => a + b),
      level,
    ),
  );
}
goods[3].find((i) => i.id === "rainbow").price = 70;
for (const id of [...Object.keys(combinations), "star", "royal"]) limited[id] = "mix";
function shelf(id) {
  if (lookup(id)?.journey || lookup(id)?.chest) return -1;
  return limited[id] === "mix" ? 5 : (limited[id] ?? -1) + 1;
}
function prices(item, pay = 0) {
  return (
    combinations[item.id] ?? [0, 1, 2, 3].map((i) => (i === (limited[item.id] ?? pay) ? item.price : 0))
  );
}
categories.push("こうら");
goods.push([
  product("loveShell", "ハートの こうら", 65),
  product("bloomShell", "さくらの こうら", 110, 2),
  product("starShell", "ほしぞらの こうら", 120, 3),
]);
Object.assign(limited, { loveShell: 1, bloomShell: 0, starShell: 2 });
// ID, name, coin route (+ − × ÷), price, friendship, placement size, silhouette.
const newScenery = [
  ["coralKeep", "サンゴの おしろ", 1, 320, 3, "XL", 1],
  ["greatPearl", "にじいろの しんじゅがい", 1, 140, 2, "L", 1],
  ["seaGrotto", "かいてい どうくつ", 1, 90, 1, "L", 1.05],
  ["seaVent", "かいてい かざん", 1, 430, 5, "XL", 1],
  ["candyHut", "おかしの おうち", 0, 120, 1, "L", 1],
  ["fairyKeep", "ようせいの おしろ", 0, 560, 6, "XL", 1],
  ["fountain", "まほうの ふんすい", 0, 240, 3, "L", 1],
  ["mushroomHut", "きのこの おうち", 0, 70, 1, "L", 1],
  ["station", "うちゅう ステーション", 2, 420, 4, "XL", 1.04],
  ["rocket", "ロケット", 2, 100, 1, "L", 0.94],
  ["lunarKeep", "つきの おしろ", 2, 700, 7, "XL", 1],
  ["amethyst", "まほうの すいしょう", 2, 180, 2, "L", 1],
  ["cherryTree", "おおきな さくら", 0, 340, 4, "XL", 1.04],
  ["eggNest", "きょうりゅうの す", 3, 80, 1, "L", 1],
  ["treeHut", "ツリーハウス", 3, 280, 3, "XL", 1],
  ["lavaPeak", "かざん", 3, 200, 2, "L", 1.04],
  ["palace", "こおりの きゅうでん", 1, 780, 8, "XL", 1.02],
  ["frozen", "こおった たき", 1, 270, 4, "L", 1],
  ["flake", "おおきな ゆきのけっしょう", 2, 130, 2, "L", 0.96],
  ["polarGem", "オーロラの すいしょう", 2, 490, 5, "XL", 1],
];
const newFriends = [
  ["octo", "タコ", 1, 40, 1, "M", 1],
  ["clione", "クリオネ", 1, 65, 1, "M", 0.93],
  ["ray", "マンタ", 1, 260, 3, "L", 1.06],
  ["axolotl", "ウーパールーパー", 1, 20, 1, "S", 1.12],
  ["seal", "アザラシ", 1, 110, 2, "M", 1.04],
  ["calf", "こどもクジラ", 1, 180, 2, "M", 1.08],
  ["fox", "キツネ", 3, 65, 1, "M", 1],
  ["squirrel", "リス", 3, 20, 1, "S", 1.13],
  ["trike", "トリケラトプス", 3, 240, 3, "L", 1],
  ["pegasus", "ペガサス", 0, 330, 4, "L", 1],
  ["griffin", "グリフォン", 2, 380, 4, "L", 1],
  ["bot", "うちゅう ロボ", 2, 35, 1, "S", 1.08],
];
for (const [cat, rows] of [
  [2, newScenery],
  [3, newFriends],
]) {
  for (const [id, name, route, price, level] of rows) {
    goods[cat].push(product(id, name, price, level));
    limited[id] = route;
  }
}
// Permanent order: save files refer to the position of each prize.
const chestPrizes = [
  ["novaCap","ほしの ベレーぼう",1],
  ["dewGem","しずくの ほうせき",2,"S"],
  ["skyBalloons","にじの ふうせん",2,"M"],
  ["pearlComb","かいがらの かんむり",1],
  ["moonPillow","おつきさま クッション",2,"M"],
  ["glowLamp","まほうの ランタン",2,"S"],
  ["toyRex","ちびきょうりゅうの おきもの",2,"M"],
  ["flowerCup","おはなの ティーカップ",2,"S"],
  ["twinkleShell","きらきらの こうら",5],
  ["starGlobe","ほしの スノードーム",2,"M"],
  ["musicBox","ことりの オルゴール",2,"S"],
  ["mintCake","いちごの ケーキハウス",2,"M"],
  ["sproutCap","ふたばの ぼうし",1],
  ["dreamBoat","ゆめの ヨット",2,"M"],
  ["planetRing","わくせいの モビール",2,"M"],
  ["tinyWell","にじの いど",2,"M"],
  ["sunClock","おひさまどけい",2,"S"],
  ["seaHarp","うみの ハープ",2,"M"],
  ["wingKey","つばさの かぎ",2,"S"],
  ["mintCup","さんすう トロフィー",2,"M"],
];
for (const [id,name,cat] of chestPrizes)
  goods[cat].push(product(id,name,0,1,{chest:true}));
const voyagePrizes = [
  ["sunCoffer","おうごんの たからばこ",2,"M"],
  ["fernEgg","もりの きょうりゅうの たまご",2,"M"],
  ["atlasShell","せいざの ほしぞらこうら",5],
  ["dewWand","ようせいの まほうの つえ",2,"M"],
  ["frostDiadem","こおりの おうかん",1],
  ["skyFort","にじの そらのおしろ",2,"XL"],
  ["worldCup","ぼうけんの トロフィー",2,"M"],
];
for (const [id,name,cat] of voyagePrizes)
  goods[cat].push(product(id,name,0,1,{journey:true}));
const catalog = new Map(goods.flatMap((list, cat) => list.map((item) => [item.id, { ...item, cat }])));
const ids = (cat) => goods[cat].map((g) => g.id);
const lookup = (id) => catalog.get(id);
const gifts = Object.fromEntries(goods[1].filter((g) => g.price === null).map((g) => [g.level, g.id]));
const emptyStock = () =>
  Object.fromEntries(
    ids(0)
      .slice(1)
      .map((id) => [id, 0]),
  );

// The second value adjusts the visible silhouette within each size class.
const tankUnits = { S: [1, 1], M: [2, 1.4], L: [4, 2], XL: [6, 2.6] };
const tankSizes = {
  S: {
    tiny: 0.86,
    gold: 1.1,
    guppy: 1,
    shrimp: 0.96,
    clown: 1.06,
    bird: 0.97,
    shell: 1,
    gem: 0.96,
    rock: 1.15,
    pearl: 1.05,
    plant: 1.12,
  },
  M: {
    horse: 1.09,
    jelly: 0.95,
    azure: 1,
    crab: 1.06,
    tropic: 1,
    cosmic: 1.04,
    bunny: 0.96,
    frog: 0.92,
    alien: 1,
    chameleon: 1.08,
    rainbow: 1.12,
    coral: 1.08,
    chest: 1.05,
    anchor: 0.96,
    bouquet: 0.98,
    moon: 0.95,
    ufo: 1.08,
    planet: 1,
    egg: 0.94,
  },
  L: {
    dolphin: 1.13,
    penguin: 0.92,
    baby: 1,
    dragon: 1.06,
    unicorn: 1.04,
    castle: 1.05,
    ice: 1.1,
    wreck: 1.15,
    tree: 1.04,
    falls: 1,
  },
  XL: { legend: 1.08, prism: 1.05, shrine: 1, ruins: 1.07 },
};
for (const [id, , , , , size, adjust] of [...newScenery, ...newFriends]) tankSizes[size][id] = adjust;
for (const [id,,,size] of [...chestPrizes,...voyagePrizes]) if (size) tankSizes[size][id] = 1.06;
for (const [size, entries] of Object.entries(tankSizes)) {
  const [cost, scale] = tankUnits[size];
  for (const [id, adjust] of Object.entries(entries))
    Object.assign(lookup(id), { size, cost, scale: scale * adjust });
}
const tankLimit = (l) => 12 + 2 * Math.min(4, Math.floor(l / 5));
function tankUsed(s, cat) {
  const temple = cat === 2 && s.friendship?.sides?.includes("temple") ? 6 : 0;
  return s.tank.reduce((n, id) => n + (lookup(id).cat === cat ? lookup(id).cost : 0), temple);
}
function fitsTank(s, item) {
  return !item.cost || tankUsed(s, item.cat) + item.cost <= tankLimit(s.bond);
}
// Preserve placement order within each budget. Never modify ownership.
function trimTank(s) {
  const left = { 2: tankLimit(s.bond), 3: tankLimit(s.bond) };
  validateSides(s);
  if (s.friendship?.sides?.includes("temple")) left[2] -= 6;
  let slots = 2;
  const removed = [];
  s.tank = s.tank.filter((id) => {
    const { cat, cost } = lookup(id);
    if (!cost) return true;
    if (left[cat] < cost || (largeDecor(id) && !slots)) {
      removed.push(id);
      return false;
    }
    if (largeDecor(id)) slots--;
    left[cat] -= cost;
    return true;
  });
  if (s.friendship?.sides)
    s.friendship.sides = s.friendship.sides.map((id) => (removed.includes(id) ? "" : id));
  if (removed.length) Object.defineProperty(s, "returnedItems", { value: removed, configurable: true });
  return s;
}

// Large purchases are still recorded once in tank. Sides only track position.
// The temple background additionally unlocks a freestanding temple.
const largeDecor = (id) => lookup(id)?.cat === 2 && lookup(id).cost >= 4;
const sideCost = (id) => (id === "temple" ? 6 : lookup(id)?.cost || 0);
function tankSides(s) {
  const placed = s.tank.filter(largeDecor);
  return s.friendship?.sides?.slice() || [placed[0] || "reef", placed[1] || "reef"];
}
function validateSides(s) {
  const sides = s.friendship?.sides;
  if (sides === undefined) return;
  if (
    !Array.isArray(sides) ||
    sides.length !== 2 ||
    sides.some(
      (id) =>
        id !== "" &&
        id !== "reef" &&
        !(id === "temple" ? s.items.includes(id) : largeDecor(id) && s.tank.includes(id)),
    ) ||
    (sideCost(sides[0]) && sides[0] === sides[1]) ||
    s.tank.some((id) => largeDecor(id) && !sides.includes(id))
  )
    throw Error("Invalid side decorations");
}
function placeSide(s, index, id) {
  if (
    ![0, 1].includes(index) ||
    !(id === "" || id === "reef" || ((largeDecor(id) || id === "temple") && s.items.includes(id)))
  )
    return false;
  const sides = tankSides(s);
  if (sideCost(id) && sides[1 - index] === id) sides[1 - index] = sides[index];
  sides[index] = id;
  const tank = s.tank.filter((k) => !largeDecor(k)).concat(sides.filter(largeDecor));
  const candidate = { ...s, tank, friendship: { ...s.friendship, sides } };
  if (tankUsed(candidate, 2) > tankLimit(s.bond)) return false;
  s.tank = tank;
  s.friendship.sides = sides;
  return true;
}
