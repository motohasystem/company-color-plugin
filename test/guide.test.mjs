import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { ITEMS } = require('../js/keys.js');
const { HINTS, buildGuide } = require('../js/guide.js');
const NON_PALETTE = ITEMS.filter(({ key }) => !key.startsWith('palette_'));

test('指示書にパレット以外の全キーが目安つきで載っている', () => {
  const guide = buildGuide();
  assert.deepEqual(Object.keys(HINTS), NON_PALETTE.map(({ key }) => key));
  for (const { key, label } of NON_PALETTE) assert.ok(guide.includes(`| ${key} | ${label} |`), key);
  assert.doesNotMatch(guide, /undefined|\[object/);
});

for (const name of ['ひなたオレンジ', '森のグリーン', '藍ネイビー']) {
  test(`${name}: 指示書の目安どおりに作ると配布ファイルと同じ値になる`, () => {
    const preset = JSON.parse(readFileSync(new URL(`../presets/${name}.json`, import.meta.url), 'utf8'));
    const onPrimary = preset.btnPrimaryText;
    for (const { key, type } of NON_PALETTE.filter((item) => item.type !== 'text')) {
      let hint = HINTS[key];
      if (hint === '上の文字色') hint = onPrimary;
      const either = /白なら (.+)、濃い色なら (.+)$/.exec(hint);
      if (either) hint = either[onPrimary === '#FFFFFF' ? 1 : 2];
      const token = /^([a-z]+) (\d+)$/.exec(hint);
      if (type === 'color' && token) hint = preset[`palette_${token[1]}_${token[2]}`];
      assert.equal(preset[key], hint, key);
    }
  });
}
