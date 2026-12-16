// 配布する設定ファイル 3 種と、設定画面の選択欄で使う js/presets.js を作る。実行: node scripts/make-presets.mjs
// 形式は kinToys の書き出し（getConfig の結果をそのまま JSON にしたもの）と同じ「キー: 文字列」
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { ITEMS } = createRequire(import.meta.url)('../js/keys.js');

const THEMES = [
  { file: 'ひなたオレンジ', primary: '#F28C28', secondary: '#8A5A2B', accent: '#2A7F9E', bannerTo: 300 },
  { file: '森のグリーン', primary: '#2E7D5B', secondary: '#6B705C', accent: '#B5651D', bannerTo: 700 },
  { file: '藍ネイビー', primary: '#1F3A5F', secondary: '#5B6B7F', accent: '#B8892B', bannerTo: 700 },
];
const COMMON = { gray: '#6B7280', success: '#2E8B57', warning: '#D99A00', danger: '#C62828' };
// 500 を元の色とし、白または黒を混ぜて濃淡を作る
const MIX = { 50: ['#FFFFFF', 0.94], 100: ['#FFFFFF', 0.86], 200: ['#FFFFFF', 0.7], 300: ['#FFFFFF', 0.5], 400: ['#FFFFFF', 0.25], 500: ['#000000', 0], 600: ['#000000', 0.15], 700: ['#000000', 0.32], 800: ['#000000', 0.5], 900: ['#000000', 0.68] };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (hex, [other, ratio]) => `#${rgb(hex).map((v, i) => (
  Math.round(v * (1 - ratio) + rgb(other)[i] * ratio).toString(16).padStart(2, '0')
)).join('').toUpperCase()}`;
export const contrast = (a, b) => {
  const lum = (hex) => rgb(hex).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const build = ({ file, bannerTo, ...colors }) => {
  const scale = Object.fromEntries(Object.entries({ ...colors, ...COMMON }).map(([name, hex]) => (
    [name, Object.fromEntries(Object.entries(MIX).map(([step, m]) => [step, mix(hex, m)]))]
  )));
  const { primary: p, secondary: s, gray: g, danger: d, accent: a } = scale;
  // 主の色の上に置く文字は、白と濃い色のうち読みやすいほうを使う
  const darkText = '#2B1600';
  const useWhite = contrast('#FFFFFF', p[500]) >= 4.5;
  const onPrimary = useWhite ? '#FFFFFF' : darkText;
  const config = {
    themeName: file, companyName: '株式会社サンプル',
    enableList: 'true', enableDetail: 'true', enableEdit: 'true', baseFontSize: '14',

    bannerVisible: 'true', bannerText: '営業部 受注管理', bannerSubText: '入力は当日中にお願いします',
    bannerBgColor: p[500], bannerBgColor2: p[bannerTo], bannerGradientDirection: 'right', bannerTextColor: onPrimary,
    bannerHeight: '56', bannerFontSize: '18', bannerFontWeight: 'bold', bannerAlign: 'left', bannerPaddingX: '24',
    bannerRadius: '6', bannerBorderColor: p[600], bannerShowCount: 'true',

    listHeaderBg: p[500], listHeaderText: onPrimary, listHeaderBorder: p[700], listHeaderFontWeight: 'bold',
    listStripeEnabled: 'true', listRowOddBg: '#FFFFFF', listRowEvenBg: p[50], listRowHoverBg: p[100], listRowSelectedBg: p[200],
    listRowText: '#333333', listRowBorder: p[200], listRowHeight: '40', listCellPaddingX: '10', listCellPaddingY: '6',
    listFontSize: '14', listLinkColor: a[800], listIconColor: p[700], listDateColor: s[800], listNumberAlign: 'right',
    listEmptyTextColor: g[600],

    btnPrimaryBg: p[500], btnPrimaryText: onPrimary, btnPrimaryBorder: p[600], btnPrimaryHoverBg: useWhite ? p[600] : p[400],
    btnSecondaryBg: '#FFFFFF', btnSecondaryText: p[800], btnSecondaryBorder: p[400], btnSecondaryHoverBg: p[50],
    btnDangerBg: d[500], btnDangerText: '#FFFFFF', btnDangerBorder: d[600], btnDangerHoverBg: d[600],
    btnRadius: '6', btnFontSize: '14', btnFontWeight: 'bold', btnPaddingX: '20', btnPaddingY: '8', btnShadow: 'true',
    btnDisabledBg: g[100], btnDisabledText: g[600],

    labelTextColor: p[800], labelFontSize: '13', labelFontWeight: 'bold', groupHeaderBg: p[100], groupHeaderText: p[900],
    tableHeaderBg: p[500], tableHeaderText: onPrimary, tableBorderColor: p[200], requiredMarkColor: d[500], valueTextColor: '#333333',
  };
  Object.entries(scale).forEach(([name, steps]) => Object.entries(steps).forEach(([step, hex]) => {
    config[`palette_${name}_${step}`] = hex;
  }));
  return Object.fromEntries(ITEMS.map(({ key }) => [key, config[key]])); // keys.js の順に並べる
};

if (process.argv[1] === import.meta.filename) {
  const presets = THEMES.map(build);
  presets.forEach((preset) => {
    writeFileSync(new URL(`../presets/${preset.themeName}.json`, import.meta.url), `${JSON.stringify(preset, null, 2)}\n`);
  });
  writeFileSync(new URL('../js/presets.js', import.meta.url),
    `// 自動生成（scripts/make-presets.mjs）。直接は編集しない\nwindow.CompanyColorPresets = ${JSON.stringify(presets, null, 2)};\n`);
}
