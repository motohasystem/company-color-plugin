import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { contrast } from '../scripts/make-presets.mjs';
const { ITEMS, isColor, countFilled } = createRequire(import.meta.url)('../js/keys.js');

const MAIN = { ひなたオレンジ: '#F28C28', 森のグリーン: '#2E7D5B', 藍ネイビー: '#1F3A5F' };
const PAIRS = [ // [文字色, 背景色]
  ['bannerTextColor', 'bannerBgColor'], ['bannerTextColor', 'bannerBgColor2'], ['listHeaderText', 'listHeaderBg'],
  ...['listRowText', 'listLinkColor', 'listDateColor'].flatMap((t) => ['listRowOddBg', 'listRowEvenBg', 'listRowHoverBg', 'listRowSelectedBg'].map((b) => [t, b])),
  ...['Primary', 'Secondary', 'Danger'].flatMap((n) => [[`btn${n}Text`, `btn${n}Bg`], [`btn${n}Text`, `btn${n}HoverBg`]]),
  ['btnDisabledText', 'btnDisabledBg'], ['groupHeaderText', 'groupHeaderBg'], ['tableHeaderText', 'tableHeaderBg'],
];

for (const [name, main] of Object.entries(MAIN)) {
  const config = JSON.parse(readFileSync(new URL(`../presets/${name}.json`, import.meta.url), 'utf8'));
  test(`${name}: 141 項目すべてに正しい形の値がある`, () => {
    assert.deepEqual(Object.keys(config), ITEMS.map((i) => i.key));
    assert.equal(countFilled(config), 141);
    for (const { key, type, options } of ITEMS) {
      const v = config[key];
      assert.equal(typeof v, 'string', key);
      if (type === 'color') assert.ok(isColor(v), key);
      if (type === 'number') assert.match(v, /^\d+$/, key);
      if (type === 'onoff') assert.ok(['true', 'false'].includes(v), key);
      if (type === 'select') assert.ok(options.includes(v), key);
    }
    assert.equal(config.palette_primary_500, main);
  });
  test(`${name}: 文字と背景のコントラスト比が 4.5 以上`, () => {
    for (const [t, b] of PAIRS) assert.ok(contrast(config[t], config[b]) >= 4.5, `${t}/${b} ${contrast(config[t], config[b]).toFixed(2)}`);
    for (const t of ['labelTextColor', 'valueTextColor', 'requiredMarkColor', 'listEmptyTextColor']) assert.ok(contrast(config[t], '#FFFFFF') >= 4.5, t);
  });
}
