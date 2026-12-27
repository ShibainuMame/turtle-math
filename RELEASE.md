# Ver.0.6.1 公開と復旧

公開URL　https://shibainumame.github.io/turtle-math/
GitHub Pages は main の / (root) を使用します。docs/index.html は別途生成する単体版です。

## 1　公開前の確認

- 旧版の歯車 →「バックアップ」で JSON を端末の安全な場所に保存。かめの名前や学習記録を含むため GitHub に置かないでください。名前には本名を使わず、ニックネームをおすすめします。
- BGM 5曲と効果音は audio.js と music.js のオリジナル合成音。キャラクターとアイテムはこのゲーム用のSVG。音声350本は **VOICEVOX:春歌ナナ**。ゲームの設定画面、README、各MP3の作者欄にクレジットを記載。
- [公式配布モデル0.17.1の利用規約](https://github.com/VOICEVOX/voicevox_vvm/releases/download/0.17.1/TERMS.txt)では、春歌ナナの音声はクレジット記載で商用・非商用とも利用可能です。音声利用時は個別規約を守り、他者に音声利用を許諾する場合は、その相手にも共通規約の許諾内容第3・4項の遵守を義務付けてください。
- [春歌ナナ公式の詳細ガイドライン](https://nanahira.jp/haruka_nana/guideline.html) は開発環境から HTTP 403 で参照できませんでした。公開前に、オリジナルの亀の声としての使用、ブラウザゲームへの組み込み、リポジトリにMP3単体を置く場合の配布条件、追加表記の有無を確認してください。判断できない場合は公開を保留してください。
- アプリは外部API・広告・解析を使わず、成績をブラウザに保存します。GitHub Pages へのアクセス自体は GitHub に届きます。[GitHub Pages のアクセス記録について](https://docs.github.com/ja/pages/getting-started-with-github-pages/what-is-github-pages)。同じ github.io ホストの別サイトともブラウザの保存領域を共有するため、同じホストには信頼できるサイトのみ置いてください。

## 更新手順

下記のテストと単体版生成を行い、ルートの index.html でも確認します。承認後、確認済みコミットを main に反映し、そのコミットに版のタグを付けます。Actions の Pages ビルドが成功し、公開対象のコミットと一致することを確認します。

## 切り戻す場合

旧版のコードはタグ v0.6（82aac4c）から取得できます。復旧前に各端末でバックアップを保管します。Ver.0.6は追加項目 lessons を含むセーブをそのままでは読めません。切り戻すときは旧版の save.js の readGame で「const s = { ...model, ...data };」の直前に「if (data.version === 8 && Object.hasOwn(data, "lessons")) model.lessons = data.lessons;」を加え、単体版を再生成します。別プロフィールで記録の保持と再移行を確認してから配布します。旧版では追加の学習記録は非表示です。

## 4　Amazon Fire タブレットで開く

1. Wi-Fiに接続して Amazon Silk を開き、上記の公開URLをアドレス欄に入力します。子ども用プロフィールで制限がある場合は、保護者が Amazon Kids のウェブ設定で対象URLの利用可否を確認してください。
2. 最初に画面をタップすると音が始まります。別端末からの移行時のみ、旧版でバックアップし、Silk のゲーム内の歯車 →「ふくげん」で JSON を選択します。既存の記録は置き換わります。
3. ページを開いたまま Silk のメニュー（縦の3点または三本線）を押します。「ホーム画面に追加」または「ショートカットを追加」があれば、名前を確認して「追加」を押します。
4. Fire OS や Silk の版、プロフィールによってはホーム画面に追加できません。その場合はアドレス欄の星またはメニューの「ブックマークに追加」で保存し、次回は Silk の「ブックマーク」から開きます。アプリのインストールは不要です。
5. 毎回同じプロフィール・同じブラウザ・同じ公開URLを使い、プライベートブラウズは避けてください。ショートカットはオフライン動作やデータの保管を保証しません。

## 開発者向けの公開ファイル更新

リポジトリのルートで次を実行します。音声リストにあるファイルだけを埋め込みます。公開元 docs に開発用ファイルを置かないでください。

```sh
node tests/check.cjs
node tests/voice.cjs
node tests/player.cjs
node tests/growth.cjs
node tests/balance.cjs
node tests/meals.cjs
node tests/wonders.cjs
node tests/lessons.cjs
node tests/tank.cjs
python3 tools/standalone.py --pages
python3 tools/standalone.py --pages --check
```

docs/index.html が単体版と同じ内容です。自動生成されたHTMLを直接修正せず、元のファイルを変更して再生成してください。
