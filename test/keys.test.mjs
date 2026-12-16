// 実行: node --test company-color-plugin/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { SECTIONS, ITEMS } = createRequire(import.meta.url)('../js/keys.js');

test('設定キーは重複なしで 141 個', () => {
  assert.equal(ITEMS.length, 141);
  assert.equal(new Set(ITEMS.map((i) => i.key)).size, 141);
});
test('区分ごとの個数と並びがレシピどおり', () => {
  assert.deepEqual(SECTIONS.map((s) => [s.title, s.items.length]), [
    ['基本', 6], ['バナー', 15], ['一覧', 20], ['ボタン', 20], ['詳細画面の見出し', 10], ['カラーパレット', 70],
  ]);
});
