((PLUGIN_ID) => {
  'use strict';

  const { ITEMS, isColor, countFilled } = window.CompanyColorKeys;
  const config = kintone.plugin.app.getConfig(PLUGIN_ID) || {};
  const count = countFilled(config);

  // ON/OFF は「空欄 = 既定の動き」とする。適用と表示は既定で ON、縞模様と影は既定で OFF
  const SCREENS = [
    [['app.record.index.show'], 'enableList'],
    [['app.record.detail.show'], 'enableDetail'],
    [['app.record.create.show', 'app.record.edit.show'], 'enableEdit'],
  ];

  // ==== バナー（公式 API だけで動く。下のテーマが崩れても影響を受けない） ====
  const BANNER_ID = 'company-color-banner';
  const px = (value, fallback) => `${/^\d+(\.\d+)?$/.test(value || '') ? value : fallback}px`;
  const color = (value, fallback) => (isColor(value) ? value : fallback);

  const createBanner = () => {
    const banner = document.createElement('div');
    banner.id = BANNER_ID;
    Object.assign(banner.style, {
      boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 20px',
      margin: '8px 16px', minHeight: '56px', padding: '8px 24px', border: '1px solid #b0b0b0', borderRadius: '6px',
      background: '#d9d9d9', color: '#555555', fontSize: '18px',
    });
    if (count === 0) {
      banner.textContent = 'まだ何も設定されていません';
      return banner;
    }

    const from = color(config.bannerBgColor, '#d9d9d9');
    const to = color(config.bannerBgColor2, from);
    const direction = { right: 'to right', down: 'to bottom' }[config.bannerGradientDirection];
    Object.assign(banner.style, {
      minHeight: px(config.bannerHeight, 56),
      padding: `8px ${px(config.bannerPaddingX, 24)}`,
      borderColor: color(config.bannerBorderColor, from),
      borderRadius: px(config.bannerRadius, 6),
      background: direction ? `linear-gradient(${direction}, ${from}, ${to})` : from,
      color: color(config.bannerTextColor, '#333333'),
      fontSize: px(config.bannerFontSize, 18),
      fontWeight: config.bannerFontWeight === 'bold' ? 'bold' : 'normal',
      justifyContent: { center: 'center', right: 'flex-end' }[config.bannerAlign] || 'flex-start',
    });
    banner.title = [config.companyName, config.themeName].filter(Boolean).join(' / ');
    const add = (text, fontSize) => {
      if (!text) return;
      const span = document.createElement('span');
      span.textContent = text;
      span.style.fontSize = fontSize;
      banner.append(span);
    };
    add(config.bannerText, '1em');
    add(config.bannerSubText, '0.75em');
    if (config.bannerShowCount !== 'false') add(`設定済み ${count}項目`, '1em');
    return banner;
  };

  kintone.events.on('app.record.index.show', (event) => {
    // 一覧の切り替えやページ送りでもイベントが起きるので、前のバナーを外してから付け直す
    const old = document.getElementById(BANNER_ID);
    if (old) old.remove();
    const space = kintone.app.getHeaderSpaceElement();
    const hidden = config.enableList === 'false' || config.bannerVisible === 'false';
    if (space && !hidden) space.append(createBanner());
    return event;
  });

  // ==== テーマ ====
  // html 要素に、値のあるキーの名前 (data-cc) と CSS 変数 (--cc-キー) を付ける。
  // どこに当てるかは css/theme.css が決める。値のないキーの規則は効かず、Kintone の標準の見た目が残る。
  const root = document.documentElement;

  const isUsable = ({ key, type, options }) => {
    const value = config[key];
    if (!value) return false;
    if (type === 'color') return isColor(value);
    if (type === 'number') return /^\d+(\.\d+)?$/.test(value);
    if (type === 'onoff') return value === 'true';
    if (type === 'select') return options.includes(value);
    return false;
  };
  const themeItems = ITEMS.filter((item) => !/^(banner|palette_|enable)/.test(item.key) && isUsable(item));

  const applyTheme = (enabled) => {
    if (!enabled || !themeItems.length) {
      root.removeAttribute('data-cc');
      return;
    }
    themeItems.forEach(({ key, type }) => {
      root.style.setProperty(`--cc-${key}`, type === 'number' ? `${config[key]}px` : config[key]);
    });
    root.setAttribute('data-cc', themeItems.map(({ key }) => key).join(' '));
  };

  // 一覧の表・日付・数値のセルに自前のクラスを付ける。公式 API でセルを取るので、Kintone のクラス名に頼らない
  const DATE_TYPES = ['DATE', 'DATETIME', 'TIME', 'CREATED_TIME', 'UPDATED_TIME'];
  const NUMBER_TYPES = ['NUMBER', 'CALC'];
  const markList = (records) => {
    if (!records || !records.length) return;
    Object.entries(records[0]).forEach(([code, { type }]) => {
      (kintone.app.getFieldElements(code) || []).forEach((cell) => {
        const table = cell.closest('table');
        if (table) table.classList.add('cc-list');
        if (DATE_TYPES.includes(type)) cell.classList.add('cc-date');
        if (NUMBER_TYPES.includes(type)) cell.classList.add('cc-number');
      });
    });
  };

  SCREENS.forEach(([events, key]) => {
    kintone.events.on(events, (event) => {
      try {
        applyTheme(config[key] !== 'false');
        if (key === 'enableList' && Array.isArray(event.records)) markList(event.records);
      } catch (e) {
        console.warn('会社カラープラグイン: 色を適用できませんでした', e);
      }
      return event;
    });
  });

  // 削除の確認ダイアログには専用のクラスがないので、ボタンの文言で見分けて印を付ける
  if (themeItems.some(({ key }) => key.startsWith('btnDanger'))) {
    new MutationObserver(() => {
      document.querySelectorAll('.ocean-ui-dialog button, [role="dialog"] button').forEach((button) => {
        button.classList.toggle('cc-danger', /^(削除|削除する|Delete)$/.test(button.textContent.trim()));
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
})(kintone.$PLUGIN_ID);
