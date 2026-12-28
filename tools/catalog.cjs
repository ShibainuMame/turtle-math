// Generate the parent-facing Japanese price list from the same data as the game.
const fs = require("node:fs"),
  vm = require("node:vm");
const ctx = vm.createContext({});
for (const src of ["math", "catalog", "rules"])
  vm.runInContext(fs.readFileSync(src + ".js", "utf8"), ctx);
const { routes, catalog, categories, themes, themeTitles, prices, shelf, roundRates, milestones } =
  vm.runInContext(
    "({routes,catalog,categories,themes,themeTitles,prices,shelf,roundRates,milestones})",
    ctx,
  );
const coins = ["金＋", "青−", "紫×", "緑÷"];
const out = [
  "# かめさんの さんすうランド Ver.0.8.1　学習と商品一覧",
  "",
  "## 学習ルート",
  "",
  "初回回答で10問中8問以上正解すると星1つ。各ルートで同じレベルの星が3つになると次が開きます。保護者は全解放も選べます。",
  "",
  "基本報酬は異なる10問分です。3・5・8問連続で初回正解すると、各回に一度ずつ1・2・3枚を追加。全問初回正解で基本報酬の半分を四捨五入して追加します。九九の段指定や復習などで同じ式が出たとき、基本報酬は1回分です。",
  "",
  "|計算|レベル|内容|基本|全問初回正解|「まぜる」の標準上限|",
  "|---|---:|---|---:|---:|---:|",
];
for (const [r, route] of routes.entries())
  route.stages.slice(1).forEach(([name, , tier], i) => {
    const n = roundRates[tier];
    out.push(
      `| ${coins[r]} | ${i + 1} | ${name} | ${n} | ${n + 6 + Math.round(n / 2)} | ${i === 0 ? 0 : tier <= 3 ? 20 : tier <= 5 ? 40 : 50}% |`,
    );
  });
out.push(
  "",
  "## 商品と解放条件",
  "",
  "共通店では金・青・紫・緑のうち好きな1色を選びます。スペシャル店の複数色は、表示された金額がすべて必要です。解放条件はなかよしレベルと累計ハート数です。プレゼントは到達時に自動で受け取れます。旧版で入手した商品は再購入不要です。",
);
for (const [i, theme] of themes.entries()) {
  const items = [...catalog.values()]
    .filter((t) => shelf(t.id) === i)
    .sort((a, b) => a.level - b.level || a.price - b.price);
  out.push(
    "",
    `### ${theme}　${themeTitles[i]}（${items.length}点）`,
    "",
    "|商品|分類|必要コイン（枚）|なかよし|ハート|商品ID|サイズ・配置ポイント|",
    "|---|---|---|---:|---:|---|---|",
  );
  for (const t of items) {
    const cost =
      t.price === null
        ? "プレゼント"
        : !t.price
          ? "無料・無制限"
          : !i
            ? "好きな1色 " + t.price
            : prices(t)
                .map((n, j) => (n ? coins[j] + " " + n : ""))
                .filter(Boolean)
                .join(" ／ ");
    out.push(
      `| ${t.name} | ${categories[t.cat]} | ${cost} | Lv.${t.level} | ${milestones[t.level - 1]}個 | ${t.id} | ${t.size ? t.size + " ・ " + t.cost : "対象外"} |`,
    );
  }
}
fs.writeFileSync("CATALOG.md", out.join("\n") + "\n");
