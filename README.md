# AURUM SEVEN シリーズの配布サイト

MT5で動く自動売買EAの製品ページです（GitHub Pages で公開）。

## ページの階層
- `/` … 製品一覧（日本語）
- `/aurum-seven/` … AURUM SEVEN（体験版・製品版）
- `/seven-tres/` … AURUM SEVEN TRES（先行版・製品版の予定）
- `/vantage/` … Vantage Trading の紹介と新EAの無償提供（Coming Soon。英語は `/en/vantage/`。紹介リンクが届いたら `b-open` と `b-apply` のボタンを開ける）
- `/legal/` … 特定商取引法に基づく表記・利用規約・プライバシーポリシー（旧い場所 `/tokushoho.html` などは転送）
- `/thanks.html` … ご購入のあとのページ（Stripe の完了ページ）
- `/en/` … Products（英語）。製品ページは `/en/aurum-seven/`、`/en/seven-tres/`、`/en/vantage/`
- `/assets/` … 共通の CSS と JavaScript（`site.css`、`downloads.js`、`aurum-fig.js`、`like.js` = いいね！ボタン）

## 製品を追加するとき
1. 製品のフォルダを作る（例 `/new-product/` と `/en/new-product/`）。`/seven-tres/index.html` をもとにする
2. 体験版のボタンは `<a class="btn" id="b-xxx" data-asset="ファイル名.zip" data-key="xxx">` と書く。ファイルは、いちばん新しい（公開の）リリースに同じ名前で置く。置くまでは「準備中」
3. 購入のボタンは `<a class="btn" id="b-buy" data-stripe="決済のリンク">` と書く。リンクが空なら「準備中」
4. `/index.html` と `/en/index.html` の製品一覧に、カードを1つ足す
5. 法的ページ（`/legal/`）の販売価格・引き渡し・ライセンスの欄に、その製品の決まりを足す

## 体験版の保存の回数
GitHub のリリースの保存数をページが読んで表示します（合計が100回を超えるまでは表示しません。URLの最後に `#stats` を付けると、いつでも見られます）。

ソースコード（.mq5）はここには置きません。販売用の .ex5 だけを、購入者へ送ります。
