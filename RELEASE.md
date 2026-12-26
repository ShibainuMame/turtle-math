# かめさんの さんすうランド　β版 Ver.0.1 公開手順

現在は公開前です。以下の操作は内容と利用条件の確認・承認後に行います。非公開リポジトリでも Pages が一般公開される場合があります。無料プランでは公開リポジトリが必要な場合があります。リポジトリを公開に変えると履歴も見えるため、自動的には変更しません。

## 1　公開前の確認

- 旧版の歯車 →「バックアップ」で JSON を端末の安全な場所に保存。かめの名前や学習記録を含むため GitHub に置かないでください。名前には本名を使わず、ニックネームをおすすめします。
- BGM 2曲と効果音は audio.js のオリジナル合成音。キャラクターとアイテムはこのゲーム用のSVG。音声44本は **VOICEVOX:春歌ナナ**。ゲームの設定画面、README、各MP3の作者欄にクレジットを記載。
- [公式配布モデル0.17.1の利用規約](https://github.com/VOICEVOX/voicevox_vvm/releases/download/0.17.1/TERMS.txt)では、春歌ナナの音声はクレジット記載で商用・非商用とも利用可能です。音声利用時は個別規約を守り、他者に音声利用を許諾する場合は、その相手にも共通規約の許諾内容第3・4項の遵守を義務付けてください。
- [春歌ナナ公式の詳細ガイドライン](https://nanahira.jp/haruka_nana/guideline.html) は開発環境から HTTP 403 で参照できませんでした。公開前に、オリジナルの亀の声としての使用、ブラウザゲームへの組み込み、リポジトリにMP3単体を置く場合の配布条件、追加表記の有無を確認してください。判断できない場合は公開を保留してください。
- アプリは外部API・広告・解析を使わず、成績をブラウザに保存します。GitHub Pages へのアクセス自体は GitHub に届きます。[GitHub Pages のアクセス記録について](https://docs.github.com/ja/pages/getting-started-with-github-pages/what-is-github-pages)。同じ github.io ホストの別サイトともブラウザの保存領域を共有するため、同じホストには信頼できるサイトのみ置いてください。

## 2　承認後に main に反映

main は公開の基準にするブランチです。Pages がすでに有効な場合は、main への反映だけで公開が始まることがあります。先に Settings → Pages で確認します。

### Codex に作業を依頼する場合

1. 公開に同意したら、作業ブランチの保存と GitHub への送信、プルリクエスト作成を依頼します。現時点では送信していません。
2. GitHub の ShibainuMame/turtle-math を開き、Pull requests で対象の変更を開きます。Files changed で docs/index.html、docs/.nojekyll、ソースと説明書を確認し、自分のバックアップがないことを確認します。
3. Merge pull request → Confirm merge を押します。これで main に反映されます。保護設定がある場合は所定のレビューとチェックを完了します。

### ブラウザだけで公開用ファイルを反映する場合

1. 公開専用ZIPをPCで展開します。開発用ZIPやセーブデータはアップロードしません。
2. GitHub の対象リポジトリで main を基にブランチ選択欄から beta-0-1 を作成します。
3. Code → Add file → Upload files で展開した docs フォルダーをドラッグします。既に docs がある場合は同名ファイルを更新し、docs/docs にしないでください。ZIPそのものは使いません。隠しファイル .nojekyll が表示されなければ Add file → Create new file で docs/.nojekyll を空ファイルとして追加します。
4. Commit changes で作業ブランチに保存し、Compare & pull request → Create pull request。上の手順と同様に内容を確認して main にマージします。この方法では公開ファイルだけが更新されます。開発用ZIPは次回のために別途保管してください。

## 3　GitHub Pages を有効にする

1. リポジトリの Settings → Pages を開きます。表示されない場合は管理権限を確認します。
2. Build and deployment の Source で「Deploy from a branch」を選択します。
3. Branch は **main**、フォルダーは **/docs** を選んで Save を押します。ルートは開発用です。
4. Actions の pages build and deployment が成功したら Settings → Pages → Visit site を開きます。想定URLは https://shibainumame.github.io/turtle-math/ です。実際には画面に表示されたURLを使ってください。
5. 設定で版番号と音声を確認し、問題を解いて再読み込み後もコインが残るか確認します。404の場合は main の docs/index.html と公開元を確認します。
6. 動作確認後に Releases → Draft a new release から、対象を確認済みの main のコミットにしてタグ v0.1-beta を付けます。公開日とコミット番号を CHANGELOG.md に記録します。公開用ZIPも手元に保管してください。

## 4　Amazon Fire タブレットで開く

1. Wi-Fiに接続して Amazon Silk を開き、上記の公開URLをアドレス欄に入力します。子ども用プロフィールで制限がある場合は、保護者が Amazon Kids のウェブ設定で対象URLの利用可否を確認してください。
2. 最初に画面をタップすると音が始まります。以前の記録は旧版でバックアップし、Silk のゲーム内の歯車 →「ふくげん」で JSON を選択します。既存の記録は置き換わります。
3. ページを開いたまま Silk のメニュー（縦の3点または三本線）を押します。「ホーム画面に追加」または「ショートカットを追加」があれば、名前を確認して「追加」を押します。
4. Fire OS や Silk の版、プロフィールによってはホーム画面に追加できません。その場合はアドレス欄の星またはメニューの「ブックマークに追加」で保存し、次回は Silk の「ブックマーク」から開きます。アプリのインストールは不要です。
5. 毎回同じプロフィール・同じブラウザ・同じ公開URLを使い、プライベートブラウズは避けてください。ショートカットはオフライン動作やデータの保管を保証しません。

## 5　更新と切り戻し

- 公開前に、現在動作する docs のZIPと各端末のJSONをそれぞれ保管します。サイトの復旧と、個人の学習記録の復元は別の操作です。
- 不具合時は GitHub のマージ済みプルリクエストで Revert → Create pull request を選び、直前の正常版が戻る差分か確認してマージします。初回公開で以前のサイトがない場合や Revert できない場合は、正常版ZIPの docs を手順2で再反映します。以前のサイトがなく緊急停止したい場合は Settings → Pages の Unpublish site が使える場合があります。
- 再配置後は Pages の処理完了を待ち、再読み込みします。ブラウザのサイトデータは消さないでください。必要時にだけ対応するJSONを復元します。復元後はバックアップ時点より後の進捗が失われることがあります。
- 開発版 Ver.4 と β版 Ver.0.1 は共通の保存形式4です。更新時は保存キー turtleMath、既存の商品ID、レベル番号を維持します。形式を変えるときは save.js に旧形式からの移行を追加し、新旧の往復と復元をテストします。新しい形式を読めない旧版で初期化しないでください。古いタブは更新の前に閉じます。

## 開発者向けの公開ファイル更新

リポジトリのルートで次を実行します。音声リストにあるファイルだけを埋め込みます。公開元 docs に開発用ファイルを置かないでください。

```sh
node tests/check.cjs
node tests/voice.cjs
python3 tools/standalone.py --pages
python3 tools/standalone.py --pages --check
```

docs/index.html が単体版と同じ内容です。自動生成されたHTMLを直接修正せず、元のファイルを変更して再生成してください。
