((PLUGIN_ID) => {
  'use strict';

  const { SECTIONS, ITEMS, isColor } = window.CompanyColorKeys;
  const OPTION_LABELS = {
    true: 'ON', false: 'OFF', none: 'なし', right: '右', down: '下', left: '左', center: '中央', normal: '標準', bold: '太字',
  };
  const PRESETS = window.CompanyColorPresets;
  const KEEP_TEXT = ['companyName', 'bannerText', 'bannerSubText']; // 入力済みならプリセットで上書きしない
  const $ = (id) => document.getElementById(id);
  const inputs = new Map(); // キー -> 入力欄

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  // ON/OFF もチェックボックスではなく選択欄にする。未設定と OFF を見分けるため。
  const createInput = (key, type, options) => {
    const id = `cc-${key}`;
    if (type === 'onoff' || type === 'select') {
      const values = ['', ...(options || ['true', 'false'])];
      return el('select', { id, name: key }, ...values.map((value) => (
        el('option', { value, textContent: value && (OPTION_LABELS[value] || value) })
      )));
    }
    const input = el('input', { id, name: key, type: type === 'number' ? 'number' : 'text', autocomplete: 'off' });
    if (type === 'number') input.min = '0';
    return input;
  };

  const createField = ([key, label, type, options]) => {
    const input = createInput(key, type, options);
    inputs.set(key, input);
    const labelNode = el('label', { htmlFor: input.id, textContent: label });
    if (type !== 'color') return el('div', { className: 'cc-field' }, labelNode, input);

    // パレット自身の色見本は表示だけ。ほかの色は、押すとパレットから選べる
    const swatch = key.startsWith('palette_')
      ? el('span', { className: 'cc-swatch' })
      : el('button', { className: 'cc-swatch', type: 'button', title: 'パレットから選ぶ' });
    if (swatch.type === 'button') swatch.addEventListener('click', () => togglePicker(input, swatch));
    return el('div', { className: 'cc-field' }, labelNode, el('div', { className: 'cc-color' }, swatch, input));
  };

  const refresh = () => {
    $('cc-filled').textContent = String([...inputs.values()].filter((input) => input.value.trim()).length);
    ITEMS.filter(({ type }) => type === 'color').forEach(({ key }) => {
      const input = inputs.get(key);
      const value = input.value.trim();
      input.previousElementSibling.style.background = isColor(value) ? value : '';
    });
    // 今の値と一致するプリセットがあれば選択欄に示す。一つでも変えたら「選んでください」に戻る
    $('cc-preset').value = String(PRESETS.findIndex((preset) => (
      ITEMS.every(({ key }) => KEEP_TEXT.includes(key) || inputs.get(key).value.trim() === preset[key])
    ))).replace('-1', '');
  };

  // ---- カラーパレットの候補 ----
  const picker = $('cc-picker');
  let pickerTarget = null;
  const closePicker = () => {
    picker.hidden = true;
    pickerTarget = null;
  };
  const togglePicker = (input, swatch) => {
    if (pickerTarget === input) {
      closePicker();
      return;
    }
    pickerTarget = input;
    const colors = ITEMS.filter(({ key }) => key.startsWith('palette_'))
      .map(({ key, label }) => ({ label, value: inputs.get(key).value.trim() }))
      .filter(({ value }) => isColor(value));
    picker.replaceChildren(...colors.map(({ label, value }) => {
      const choice = el('button', { type: 'button', title: `${label} ${value}` });
      choice.style.background = value;
      choice.addEventListener('click', () => {
        input.value = value;
        closePicker();
        refresh();
      });
      return choice;
    }));
    if (!colors.length) picker.append(el('p', { textContent: 'カラーパレットがまだ入力されていません。' }));
    picker.hidden = false;
    const root = $('cc-root').getBoundingClientRect();
    const at = swatch.getBoundingClientRect();
    picker.style.top = `${at.bottom - root.top + 4}px`;
    picker.style.left = `${Math.max(0, Math.min(at.left - root.left, root.width - picker.offsetWidth))}px`;
  };
  document.addEventListener('click', (event) => {
    if (!picker.contains(event.target) && !event.target.closest('.cc-swatch')) closePicker();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePicker();
  });

  // ---- プリセット ----
  PRESETS.forEach(({ themeName }, index) => {
    $('cc-preset').append(el('option', { value: String(index), textContent: themeName }));
  });
  $('cc-preset').append(el('option', { value: 'empty', textContent: 'すべて空にする' }));
  $('cc-preset').addEventListener('change', ({ target }) => {
    if (!target.value) return;
    const preset = PRESETS[target.value]; // 「すべて空にする」なら undefined
    inputs.forEach((input, key) => {
      if (preset && KEEP_TEXT.includes(key) && input.value.trim()) return;
      input.value = preset ? preset[key] : '';
    });
    $('cc-preset-status').textContent = preset
      ? `「${preset.themeName}」を入力しました。「保存」を押すと設定されます。`
      : '入力欄を空にしました。「保存」を押すと未設定に戻ります。';
    $('cc-error').textContent = '';
    refresh();
  });

  // ---- AI への指示書 ----
  $('cc-guide-copy').addEventListener('click', async () => {
    const guide = window.CompanyColorGuide.buildGuide();
    const textarea = $('cc-guide-text');
    try {
      await navigator.clipboard.writeText(guide);
      textarea.hidden = true;
      $('cc-guide-status').textContent = 'コピーしました。AI のチャットに貼り付けてください。';
    } catch {
      // クリップボードを使えない環境では、全文を選択した状態で見せる
      textarea.value = guide;
      textarea.hidden = false;
      textarea.focus();
      textarea.select();
      $('cc-guide-status').textContent = '自動でコピーできませんでした。下の文章を Ctrl+C（Mac は ⌘+C）でコピーしてください。';
    }
  });

  // ---- 組み立て・読み込み・保存 ----
  SECTIONS.forEach(({ title, items }) => {
    const isPalette = title === 'カラーパレット';
    $('cc-sections').append(el('section', { className: 'cc-section' },
      el('h3', { textContent: `${title}（${items.length}項目）` }),
      el('div', { className: `cc-grid${isPalette ? ' cc-grid-palette' : ''}` }, ...items.map(createField))));
  });
  $('cc-total').textContent = String(ITEMS.length);

  // 保存済みの値だけを入れる。未設定のときに既定値を補わない（レシピ 4 章）
  const saved = kintone.plugin.app.getConfig(PLUGIN_ID) || {};
  inputs.forEach((input, key) => { input.value = saved[key] || ''; });
  refresh();

  const findError = () => {
    for (const { key, label, type } of ITEMS) {
      const input = inputs.get(key);
      const value = input.value.trim();
      const message = (type === 'color' && value && !isColor(value) && '#RRGGBB の形')
        || (type === 'number' && (input.validity.badInput || Number(value) < 0) && '0以上の数字');
      if (message) return { input, text: `「${label}」は${message}で入力してください。` };
    }
    return null;
  };

  $('cc-form').addEventListener('input', refresh);
  $('cc-cancel').addEventListener('click', () => window.history.back());
  $('cc-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const error = findError();
    $('cc-error').textContent = error ? error.text : '';
    if (error) {
      error.input.focus();
      return;
    }
    // 空の項目は保存しない。コールバックを渡さなければ、保存後に kintone がプラグイン一覧へ戻す
    const config = {};
    inputs.forEach((input, key) => {
      const value = input.value.trim();
      if (value) config[key] = value;
    });
    kintone.plugin.app.setConfig(config);
  });
})(kintone.$PLUGIN_ID);
