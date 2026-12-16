// 141 個の設定キーの定義。設定画面 (config.js) と表示側 (desktop.js) で共有する。
// 各項目は [キー, 表示名, 種類, 選択肢（select のみ）]
// 種類: text / color (#RRGGBB) / number (単位なし) / onoff ("true" / "false") / select
(() => {
  'use strict';

  const WEIGHT = ['normal', 'bold'];

  const button = (id, name) => [
    [`btn${id}Bg`, `${name}：背景色`, 'color'],
    [`btn${id}Text`, `${name}：文字色`, 'color'],
    [`btn${id}Border`, `${name}：枠線の色`, 'color'],
    [`btn${id}HoverBg`, `${name}：ホバー時の背景色`, 'color'],
  ];

  const PALETTE_COLORS = ['primary', 'secondary', 'accent', 'gray', 'success', 'warning', 'danger'];
  const PALETTE_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];

  const SECTIONS = [
    { title: '基本', items: [
      ['themeName', '配色の名前', 'text'],
      ['companyName', '会社名', 'text'],
      ['enableList', '一覧画面に適用する', 'onoff'],
      ['enableDetail', '詳細画面に適用する', 'onoff'],
      ['enableEdit', '追加・編集画面に適用する', 'onoff'],
      ['baseFontSize', '基準の文字サイズ（px）', 'number'],
    ] },
    { title: 'バナー', items: [
      ['bannerVisible', 'バナーを出す', 'onoff'],
      ['bannerText', '主の文言', 'text'],
      ['bannerSubText', '補足の文言', 'text'],
      ['bannerBgColor', '背景色（開始）', 'color'],
      ['bannerBgColor2', '背景色（終了）', 'color'],
      ['bannerGradientDirection', 'グラデーションの向き', 'select', ['none', 'right', 'down']],
      ['bannerTextColor', '文字色', 'color'],
      ['bannerHeight', '高さ（px）', 'number'],
      ['bannerFontSize', '文字サイズ（px）', 'number'],
      ['bannerFontWeight', '文字の太さ', 'select', WEIGHT],
      ['bannerAlign', '文字の位置', 'select', ['left', 'center', 'right']],
      ['bannerPaddingX', '左右の余白（px）', 'number'],
      ['bannerRadius', '角の丸み（px）', 'number'],
      ['bannerBorderColor', '枠線の色', 'color'],
      ['bannerShowCount', '「設定済み ○項目」を出す', 'onoff'],
    ] },
    { title: '一覧', items: [
      ['listHeaderBg', '見出し行の背景色', 'color'],
      ['listHeaderText', '見出し行の文字色', 'color'],
      ['listHeaderBorder', '見出し行の下線の色', 'color'],
      ['listHeaderFontWeight', '見出し行の文字の太さ', 'select', WEIGHT],
      ['listStripeEnabled', '縞模様にする', 'onoff'],
      ['listRowOddBg', '奇数行の背景色', 'color'],
      ['listRowEvenBg', '偶数行の背景色', 'color'],
      ['listRowHoverBg', 'マウスを乗せた行の背景色', 'color'],
      ['listRowSelectedBg', '選択中の行の背景色', 'color'],
      ['listRowText', '行の文字色', 'color'],
      ['listRowBorder', '行の区切り線の色', 'color'],
      ['listRowHeight', '行の高さ（px）', 'number'],
      ['listCellPaddingX', 'セルの左右の余白（px）', 'number'],
      ['listCellPaddingY', 'セルの上下の余白（px）', 'number'],
      ['listFontSize', '文字サイズ（px）', 'number'],
      ['listLinkColor', 'リンクの色', 'color'],
      ['listIconColor', 'アイコンの色', 'color'],
      ['listDateColor', '日付の文字色', 'color'],
      ['listNumberAlign', '数値の位置', 'select', ['left', 'right']],
      ['listEmptyTextColor', '0件のときの文言の色', 'color'],
    ] },
    { title: 'ボタン', items: [
      ...button('Primary', '主ボタン'),
      ...button('Secondary', '副ボタン'),
      ...button('Danger', '削除系ボタン'),
      ['btnRadius', '角の丸み（px）', 'number'],
      ['btnFontSize', '文字サイズ（px）', 'number'],
      ['btnFontWeight', '文字の太さ', 'select', WEIGHT],
      ['btnPaddingX', '左右の余白（px）', 'number'],
      ['btnPaddingY', '上下の余白（px）', 'number'],
      ['btnShadow', '影をつける', 'onoff'],
      ['btnDisabledBg', '押せないときの背景色', 'color'],
      ['btnDisabledText', '押せないときの文字色', 'color'],
    ] },
    { title: '詳細画面の見出し', items: [
      ['labelTextColor', 'フィールド名の文字色', 'color'],
      ['labelFontSize', 'フィールド名の文字サイズ（px）', 'number'],
      ['labelFontWeight', 'フィールド名の文字の太さ', 'select', WEIGHT],
      ['groupHeaderBg', 'グループ見出しの背景色', 'color'],
      ['groupHeaderText', 'グループ見出しの文字色', 'color'],
      ['tableHeaderBg', 'テーブル見出しの背景色', 'color'],
      ['tableHeaderText', 'テーブル見出しの文字色', 'color'],
      ['tableBorderColor', 'テーブルの罫線の色', 'color'],
      ['requiredMarkColor', '必須マークの色', 'color'],
      ['valueTextColor', '値の文字色', 'color'],
    ] },
    { title: 'カラーパレット', items: PALETTE_COLORS.flatMap((name) => (
      PALETTE_STEPS.map((step) => [`palette_${name}_${step}`, `${name} ${step}`, 'color'])
    )) },
  ];

  const ITEMS = SECTIONS.flatMap(({ items }) => items)
    .map(([key, label, type, options]) => ({ key, label, type, options }));
  const isColor = (value) => /^#[0-9a-f]{6}$/i.test(value || '');
  const countFilled = (config) => ITEMS.filter(({ key }) => config[key]).length;

  const shared = { SECTIONS, ITEMS, isColor, countFilled };
  if (typeof module !== 'undefined' && module.exports) module.exports = shared; // テスト用
  else window.CompanyColorKeys = shared;
})();
