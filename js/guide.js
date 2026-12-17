// 設定ファイル (JSON) を LLM と対話しながら作るための指示書。キーの表は keys.js から組み立てる。
(() => {
  'use strict';

  const isNode = typeof module !== 'undefined' && module.exports;
  const { SECTIONS, ITEMS } = isNode ? require('./keys.js') : window.CompanyColorKeys;

  // パレット以外の項目の目安。「primary 500」は palette_primary_500 と同じ色、「上の文字色」は手順 2 で決める色
  const HINTS = {
    themeName: 'あなたが付ける短い名前（例：森のグリーン）', companyName: '質問 1 の答え', enableList: 'true', enableDetail: 'true', enableEdit: 'true', baseFontSize: '14',

    bannerVisible: 'true', bannerText: '質問 3 の答え', bannerSubText: '質問 3 の答え', bannerBgColor: 'primary 500',
    bannerBgColor2: '上の文字色が白なら primary 700、濃い色なら primary 300', bannerGradientDirection: 'right', bannerTextColor: '上の文字色',
    bannerHeight: '56', bannerFontSize: '18', bannerFontWeight: 'bold', bannerAlign: 'left', bannerPaddingX: '24', bannerRadius: '6',
    bannerBorderColor: 'primary 600', bannerShowCount: 'true',

    listHeaderBg: 'primary 500', listHeaderText: '上の文字色', listHeaderBorder: 'primary 700', listHeaderFontWeight: 'bold',
    listStripeEnabled: 'true', listRowOddBg: '#FFFFFF', listRowEvenBg: 'primary 50', listRowHoverBg: 'primary 100', listRowSelectedBg: 'primary 200',
    listRowText: '#333333', listRowBorder: 'primary 200', listRowHeight: '40', listCellPaddingX: '10', listCellPaddingY: '6', listFontSize: '14',
    listLinkColor: 'accent 800', listIconColor: 'primary 700', listDateColor: 'secondary 800', listNumberAlign: 'right', listEmptyTextColor: 'gray 600',

    btnPrimaryBg: 'primary 500', btnPrimaryText: '上の文字色', btnPrimaryBorder: 'primary 600',
    btnPrimaryHoverBg: '上の文字色が白なら primary 600、濃い色なら primary 400',
    btnSecondaryBg: '#FFFFFF', btnSecondaryText: 'primary 800', btnSecondaryBorder: 'primary 400', btnSecondaryHoverBg: 'primary 50',
    btnDangerBg: 'danger 500', btnDangerText: '#FFFFFF', btnDangerBorder: 'danger 600', btnDangerHoverBg: 'danger 600',
    btnRadius: '6', btnFontSize: '14', btnFontWeight: 'bold', btnPaddingX: '20', btnPaddingY: '8', btnShadow: 'true',
    btnDisabledBg: 'gray 100', btnDisabledText: 'gray 600',

    labelTextColor: 'primary 800', labelFontSize: '13', labelFontWeight: 'bold', groupHeaderBg: 'primary 100', groupHeaderText: 'primary 900',
    tableHeaderBg: 'primary 500', tableHeaderText: '上の文字色', tableBorderColor: 'primary 200', requiredMarkColor: 'danger 500', valueTextColor: '#333333',
  };

  const VALUE_FORMATS = { text: '文字列', color: '#RRGGBB', number: '0 以上の整数（単位なし）', onoff: 'true / false' };
  const isPalette = (key) => key.startsWith('palette_');

  const buildTables = () => SECTIONS.filter(({ items }) => !isPalette(items[0][0])).map(({ title, items }) => [
    `### ${title}（${items.length}項目）`,
    '',
    '| キー | 意味 | 使える値 | 目安 |',
    '|---|---|---|---|',
    ...items.map(([key, label, type, options]) => `| ${key} | ${label} | ${options ? options.join(' / ') : VALUE_FORMATS[type]} | ${HINTS[key]} |`),
  ].join('\n')).join('\n\n');

  const buildGuide = () => {
    const paletteCount = ITEMS.filter(({ key }) => isPalette(key)).length;
    return `# 会社カラープラグインの設定ファイルを作る

あなたは、Kintone の「会社カラープラグイン」の設定ファイル（JSON）を、私と対話しながら作る担当です。
このプラグインは、Kintone アプリのバナー、一覧、ボタン、詳細画面の見出しを会社の色に合わせます。設定は全部で ${ITEMS.length} 項目あります。
私は色やデザインの専門家ではありません。専門用語を避けて、日本語で話してください。

## 進め方

1. 下の質問を、1 回に 1 つずつ聞く。例や選択肢を添え、「おまかせ」と答えてもよいと伝える。私がすでに書いたことは聞き直さない。
2. 答えがそろったら、配色案を短い表で見せる。載せるのは、配色の名前、主の色、補助の色、差し色、主の色の上に置く文字色、バナーの文言。色は #RRGGBB と「落ち着いた緑」のような言葉で示す。
3. 私が了承するまで直す。了承の前に JSON を出さない。
4. 了承したら、下の決まりに沿って ${ITEMS.length} 項目の JSON を作り、最後の確認をしてから出す。
5. そのあと直しを頼まれたら、変えたところを一言で伝え、JSON は毎回全体を出し直す。

私が既存の設定 JSON を貼ったときは、それを元にする。質問は、変えたい点だけにする。

この指示を読んだら、説明は省いて、すぐに質問 1 から始めてください。

## 質問

1. 会社名（画面に出したくなければ仮の名前でよい）
2. 主の色（#RRGGBB、「明るいオレンジ」のような言葉、ロゴ画像のどれでもよい）。会社名から公式の色を知っているつもりでも、決めつけずに確かめる
3. バナーの文言（例：「営業部 受注管理」）と、補足の一言（例：「入力は当日中にお願いします」）
4. 全体の雰囲気（例：にぎやか、落ち着いた、すっきり）。補助の色と差し色を決めるのに使う
5. 文字の大きさや行の高さの好み（標準、大きめ、つめ気味）

## 色の決め方

### 手順 1：カラーパレットを作る（${paletteCount}項目）

キーは \`palette_色の名前_濃さ\`（例：palette_primary_500）。7 色 × 10 段階のすべてを作る。

- 色の名前：primary（主の色）、secondary（補助の色）、accent（差し色）、gray、success、warning、danger
- 濃さ：50、100、200、300、400、500、600、700、800、900
- 500 が元の色。ほかは、元の色に白か黒を次の割合で混ぜる

| 濃さ | 50 | 100 | 200 | 300 | 400 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|
| 混ぜる色 | 白 | 白 | 白 | 白 | 白 | 黒 | 黒 | 黒 | 黒 |
| 割合 | 94% | 86% | 70% | 50% | 25% | 15% | 32% | 50% | 68% |

計算は、赤・緑・青それぞれで「元の値 ×（1 − 割合）＋ 混ぜる色の値（白は 255、黒は 0）× 割合」を四捨五入する。
「おまかせ」のときは、主の色は雰囲気に合うものを、secondary は主の色に近い落ち着いた色を、accent は主の色と見分けやすい色を、あなたが選んで配色案で示す。
私の希望がなければ、gray は #6B7280、success は #2E8B57、warning は #D99A00、danger は #C62828 を 500 にする。

### 手順 2：「上の文字色」を決める

主の色（primary 500）の上に置く文字の色。白 #FFFFFF とのコントラスト比が 4.5 以上なら白にする。足りなければ、#2B1600 のような、ほぼ黒に近い濃い色にし、その色で 4.5 以上あることを確かめる。
オレンジ、黄色、水色、黄緑などの明るい色では、白い文字は読みにくい。

### 手順 3：ほかの項目に割り当てる

下の表の「目安」に沿って決める。「primary 500」は palette_primary_500 と同じ色という意味。JSON には色の名前ではなく #RRGGBB を書く。
私の希望に合わせて目安から変えてよい。ただし、文字とその背景のコントラスト比は 4.5 以上を保つ。

## 項目の一覧

${buildTables()}

### カラーパレット（${paletteCount}項目）

手順 1 のとおり。

## JSON の決まり

- 入れ子のない「キー: 値」だけの JSON にする。配列やコメントは使わない
- 値はすべて文字列にする。数字も ON/OFF も引用符で囲む（例："14"、"true"）
- 色は # と英数字 6 桁。#FFF のような短縮形、rgb()、色の名前、透明度は使わない
- 数字に px などの単位を付けない
- 一覧にないキーを足さない。キーの名前を変えない
- 「…」や「以下同様」で省略せず、${ITEMS.length} 項目をすべて書く
- 例外として、私が「なし」と答えた文言だけは、空文字にせず、キーごと省く（その分、項目数は減ってよい）

形の例（一部）：

\`\`\`json
{
  "themeName": "森のグリーン",
  "enableList": "true",
  "baseFontSize": "14",
  "bannerBgColor": "#2E7D5B",
  "palette_primary_500": "#2E7D5B"
}
\`\`\`

## 出す前の確認

- 項目数が ${ITEMS.length} になっている（${SECTIONS.map(({ title, items }) => `${title} ${items.length}`).join('、')}）。「なし」と答えた文言の分は除く
- JSON として正しく読める。最後の項目のあとにカンマがない
- 文字とその背景のコントラスト比が 4.5 以上ある
- プログラムを実行できるなら、パレットの計算とこの確認はプログラムで行う

## 渡し方

ファイルを作れるなら「配色の名前.json」（UTF-8）で渡す。作れないなら、JSON 全体を 1 つのコードブロックで出し、メモ帳などに貼って「配色の名前.json」で保存するよう伝える。
あわせて、次の使い方を伝える。

1. Kintone でプラグインの設定画面を開き、Chrome 拡張機能 kinToys の読み込みボタンで、このファイルを選ぶ。読み込むとその場で保存され、今の設定は置き換わる
2. 設定画面を開き直し、入力欄に値が入ったことを確かめる
3. アプリを更新する
`;
  };

  const shared = { HINTS, buildGuide };
  if (isNode) module.exports = shared; // テスト用
  else window.CompanyColorGuide = shared;
})();
