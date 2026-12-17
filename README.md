# 会社カラープラグイン

Kintone アプリの画面を会社の色に合わせるプラグインです。バナー、一覧、ボタン、詳細画面の見出しの色や大きさを、141 項目で指定できます。

> **デモ用です。本番運用は自己責任でお願いします。**
> 一覧・ボタン・詳細画面の色は、公式に保証されていない Kintone のクラス名に当てているため、Kintone の更新で崩れることがあります。バナーは公式 API だけで動きます。

## ダウンロード

- [プラグイン本体（company-color-plugin.zip）](https://github.com/motohasystem/company-color-plugin/releases/latest/download/company-color-plugin.zip)：展開せずに、そのまま Kintone に読み込みます
- [配色の設定ファイル（presets.zip）](https://github.com/motohasystem/company-color-plugin/releases/latest/download/presets.zip)：展開して、中の `.json` を kinToys で読み込みます

プラグインの読み込みには、Kintone のシステム管理権限が必要です。

## 使い方（kinToys と一緒に）

1. Chrome に [kinToys](https://chromewebstore.google.com/detail/kintoys/johmoplafihagepgbceblbhlmacejoee) を入れる
2. ダウンロードした `company-color-plugin.zip` を Kintone システム管理の「プラグイン」で読み込み、アプリに追加する
3. プラグインの設定画面を開き、kinToys の読み込みボタンで、`presets.zip` から取り出した設定ファイルを選ぶ
4. アプリを更新する

kinToys は、読み込んだ設定をその場で保存します（設定画面の「保存」は不要です）。入力欄に値が入った様子は、設定画面を開き直すと見られます。書き出しも保存済みの値が対象なので、画面で変えた値は先に保存してください。

## 配色

| ファイル | 主の色 |
|---|---|
| `ひなたオレンジ.json` | `#F28C28` |
| `森のグリーン.json` | `#2E7D5B` |
| `藍ネイビー.json` | `#1F3A5F` |
| `setting-company-color-kintone.json` | `#FFBF00`（キントーンイエロー。kinToys で書き出した設定） |
| `リセット用（空）.json` | 読み込むと未設定の状態に戻る |

形式は「キー: 文字列」の平らな JSON です。キーの一覧は `js/keys.js` にあります。

オレンジ、グリーン、ネイビーの配色は、設定画面の「プリセットから選ぶ」からも入力できます。この場合は「保存」を押してからアプリを更新します。

## AI と相談して自社の配色を作る

設定画面の「指示書をコピー」を押し、ChatGPT や Claude などの AI のチャットに貼り付けます。会社の色やバナーの文言を聞かれるので、答えていくと 141 項目の設定ファイル（JSON）ができます。`.json` で保存し、上の手順 3 と同じように kinToys で読み込んでください。

指示書は `js/guide.js` が `js/keys.js` の項目定義から組み立てます。会社名などの入力内容は指示書に含まれません。

## 知っておくこと

- 空欄の項目は Kintone の標準の見た目のままです。「適用する」「バナーを出す」「設定済み ○項目を出す」は、空欄なら ON として扱います
- 「選択中の行」は、編集中またはキーボードの位置がある行です（Kintone の一覧に行の選択はないため）
- 画像で描かれたアイコンの色は変わりません。レコード追加・編集のアイコンは背景色だけが変わります
- 会社名と配色の名前は、バナーにマウスを乗せると出ます。カラーパレットは設定画面で色を選ぶときの候補です
- スマートフォン版には対応していません

## 崩れたとき

Kintone 本体向けのセレクタは `css/theme.css` に集めてあります。ブラウザの開発者ツールで今のクラス名を調べ、ここを直してください。

## 開発

```bash
node --test test/*.mjs               # 項目数、設定ファイルの形、コントラスト
node scripts/make-presets.mjs        # 設定ファイルと js/presets.js を作り直す
cli-kintone plugin pack --input manifest.json --private-key private.ppk --output company-color-plugin.zip
```

秘密鍵 `private.ppk` はこのリポジトリに含めていません。自分の鍵でパッケージすると、配布版とは別のプラグイン ID になります。鍵を失うと、同じプラグインとして更新できなくなります。公開はしないでください。

## ライセンス

[MIT](LICENSE)
