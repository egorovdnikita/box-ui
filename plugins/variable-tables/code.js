/* global figma, __html__ */

// Box UI · Dark, LG, Low, Inter. Для файлов без локальных коллекций и стилей Box UI.
const defaultTheme = {
  page: '#0a0a0a',
  cell: '#171717',
  ink: '#fafafa',
  muted: '#a3a3a3',
  border: '#737373',
  small: 4,
  gap: 8,
  inset: 12,
  outerRadius: 12,
  groupRadius: 8,
  chipRadius: 4,
  swatchRadius: 2,
  icon: 16,
  body: { fontFamily: 'Inter', fontWeight: 500, fontSize: 14, lineHeight: 18, letterSpacing: -0.5 },
  caption: { fontFamily: 'Inter', fontWeight: 500, fontSize: 12, lineHeight: 16, letterSpacing: -0.5 },
};

function tableTheme(consumer, vars, styles, byId) {
  if (
    !vars.has('VariableCollectionId:6562:2/surface/base/fill/page') ||
    !vars.has('VariableCollectionId:6566:2/spacing/base/4xs')
  )
    return defaultTheme;
  function token(collection, name) {
    const variable = vars.get(collection + '/' + name);
    if (!variable) return undefined;
    const { value, resolvedType } = variable.resolveForConsumer(consumer);
    if (resolvedType !== 'COLOR') return value;
    return (
      '#' +
      [value.r, value.g, value.b, value.a == null ? 1 : value.a]
        .map((v) =>
          Math.round(v * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  function typography(name) {
    const style = styles.find((s) => s.name === name);
    if (!style) return undefined;
    const read = (key, fallback) => {
      const binding = (style.boundVariables || {})[key];
      const variable = binding && byId.get(binding.id);
      return variable ? variable.resolveForConsumer(consumer).value : fallback;
    };
    const fontSize = read('fontSize', style.fontSize);
    const length = (key) => {
      const unit = style[key].unit;
      const value = read(key, style[key].value);
      return unit === 'PERCENT' ? (value * fontSize) / 100 : value;
    };
    return {
      fontFamily: read('fontFamily', style.fontName.family),
      fontSize,
      fontWeight: Number(read('fontWeight', (style.fontName.variationSettings || {}).wght || 500)),
      lineHeight: length('lineHeight') || 'auto',
      letterSpacing: length('letterSpacing'),
    };
  }
  const color = (name) => token('VariableCollectionId:6562:2', 'surface/base/' + name);
  const metric = (name) => token('VariableCollectionId:6566:2', name);
  const theme = {
    page: color('fill/page'),
    cell: color('fill/raised'),
    ink: color('content/strong'),
    muted: color('content/muted'),
    border: color('border/default'),
    small: metric('spacing/base/4xs'),
    gap: metric('spacing/base/3xs'),
    inset: metric('spacing/base/2xs'),
    outerRadius: metric('rounding/base/l'),
    groupRadius: metric('rounding/base/m'),
    chipRadius: metric('rounding/base/xs'),
    swatchRadius: metric('rounding/base/2xs'),
    icon: metric('size/base/min'),
    body: typography('Body/M/Medium'),
    caption: typography('Caption/L/Medium'),
  };
  return Object.values(theme).includes(undefined) ? defaultTheme : theme;
}

function consumerModes(node) {
  const modes = Object.assign({}, node.resolvedVariableModes);
  for (let current = node; current && current.type !== 'DOCUMENT'; current = current.parent) {
    for (const [id, mode] of Object.entries(current.explicitVariableModes || {})) {
      if (!(id in modes)) modes[id] = mode;
    }
  }
  return modes;
}
async function readTables(source, peers, filter) {
  const [collections, variables] = await Promise.all([
    figma.variables.getLocalVariableCollectionsAsync(),
    figma.variables.getLocalVariablesAsync(),
  ]);
  const byId = new Map(variables.map((v) => [v.id, v]));

  const styles = await figma.getLocalTextStylesAsync();
  const vars = new Map(variables.map((v) => [v.variableCollectionId + '/' + v.name, v]));

  async function format(value) {
    if (value == null) return '—';
    if (typeof value !== 'object') return String(value);
    if ('opacity' in value && 'color' in value) return format(value.color);
    if (value.type === 'VARIABLE_ALIAS') {
      if (!byId.has(value.id)) byId.set(value.id, await figma.variables.getVariableByIdAsync(value.id));
      const target = byId.get(value.id);
      if (!target) return 'Недоступный алиас · ' + value.id;
      return target.name;
    }
    const rgba = [value.r, value.g, value.b];

    if (rgba.some((x) => typeof x !== 'number')) throw new Error('Неизвестный формат значения');
    return rgba
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase();
  }

  const owners = new Map(collections.map((c) => [c.id, c]));
  async function swatch(value, owner, mode, modes, visited = new Set()) {
    if (!value || typeof value !== 'object') return null;
    if ('opacity' in value) {
      const base = await swatch(value.color, owner, mode, modes, visited);
      if (!base) return null;
      return Object.assign({}, base, { a: (base.a * value.opacity) / 100 });
    }
    if (value.type !== 'VARIABLE_ALIAS')
      return { r: value.r, g: value.g, b: value.b, a: value.a == null ? 1 : value.a };
    if (visited.has(value.id)) return null;
    visited.add(value.id);
    const v = byId.get(value.id);
    if (!v) return null;
    const c = owners.get(v.variableCollectionId);
    if (!c) return null;
    const next = c.id === owner ? mode : modes[c.id] || c.defaultModeId;
    return swatch(v.valuesByMode[next], owner, mode, modes, visited);
  }
  const tables = [];
  for (const collection of collections) {
    if (filter && !filter.has(collection.id)) continue;
    const consumer = peers.get(collection.id) || source;
    const modes = consumerModes(consumer);
    const rows = [];
    for (const id of collection.variableIds) {
      const v = byId.get(id);
      if (!v) throw new Error('Не удалось прочитать переменную ' + id);
      const values = [];
      const swatches = [];
      const colorValues = [];
      for (const mode of collection.modes) {
        const raw = v.valuesByMode[mode.modeId];
        let display = raw;
        if (v.resolvedType === 'COLOR') {
          const color = await swatch(raw, collection.id, mode.modeId, modes);
          swatches.push(color);
          const explicitAlpha = raw && 'opacity' in raw;
          const showHex = !!color && (explicitAlpha || 'r' in raw);
          if (showHex) display = color;
          const percent = explicitAlpha ? raw.opacity : color && showHex && color.a < 1 ? color.a * 100 : null;
          colorValues.push({
            literal: showHex,
            percent: percent == null ? null : String(Math.round(percent * 100) / 100),
          });
        }
        values.push(await format(display));
      }
      rows.push({
        description: v.description.trim(),
        colorValues,
        type: v.resolvedType,
        swatches,
        id,
        name: v.name,
        values,
        syntax: ['WEB', 'ANDROID', 'iOS'].map((k) => v.codeSyntax[k] || ''),
      });
    }
    const theme = tableTheme(consumer, vars, styles, byId);
    tables.push({ theme, id: collection.id, name: collection.name, modes: collection.modes.map((m) => m.name), rows });
  }
  await measureColumns(tables);
  return tables;
}
async function measureColumns(tables) {
  const fonts = await figma.listAvailableFontsAsync();
  async function applyFont(probe, props) {
    const names = ['Thin', 'ExtraLight', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black'];
    const style = names[Math.round(props.fontWeight / 100) - 1] || 'Regular';
    const font = fonts.find(
      (f) =>
        f.fontName.family === props.fontFamily &&
        f.fontName.style.replace(/ /g, '').toLowerCase() === style.toLowerCase(),
    );
    if (!font) throw new Error('Не найден шрифт ' + props.fontFamily + ' ' + style);
    await figma.loadFontAsync(font.fontName);
    probe.fontName = font.fontName;
    probe.fontSize = props.fontSize;
    probe.letterSpacing = { unit: 'PIXELS', value: props.letterSpacing };
  }
  const probe = figma.createText();
  try {
    probe.visible = false;
    // При повторном запуске Figma ещё не загрузила исходный шрифт нового текстового слоя.
    await figma.loadFontAsync(probe.fontName);
    probe.textAutoResize = 'WIDTH_AND_HEIGHT';
    const maxWidth = (values) => {
      if (!values.length) return 0;
      probe.characters = values.join('\n');
      return Math.ceil(probe.width);
    };
    for (const table of tables) {
      const t = table.theme;
      await applyFont(probe, t.body);
      table.modeWidths = table.modes.map((m, i) =>
        Math.max(
          400,
          2 * t.inset + t.small + 2 * t.gap + t.icon + maxWidth(table.rows.map((r) => r.values[i])),
          2 * t.inset + maxWidth([m]),
          2 * t.inset +
            t.icon +
            2 * t.gap +
            64 +
            maxWidth(
              table.rows.filter((r) => r.colorValues[i] && r.colorValues[i].percent != null).map((r) => r.values[i]),
            ),
        ),
      );
      table.nameWidth = Math.max(
        400,
        2 * t.inset + t.gap + t.icon + maxWidth(table.rows.map((r) => r.name.split('/').pop())),
      );
    }
  } finally {
    probe.remove();
  }
}
// Редакторские описания привязаны к набору исходных фраз: изменение текста в Variables сбрасывает прежнюю сводку.
const groupDescriptions = {
  aee0a488: 'Контрастный, основной и приглушённый цвета текста и иконок поверх фирменной заливки.',
  '2b77c540': 'Фирменный цвет контента статичного элемента управления в обычном состоянии, при наведении и нажатии.',
  cb195524:
    'Инверсный фирменный цвет контента статичного элемента управления в обычном состоянии, при наведении и нажатии.',
  '4324e41a': 'Фирменный цвет заливки статичного элемента управления при наведении и нажатии.',
  '8dadd122': 'Инверсный фирменный цвет заливки статичного элемента управления при наведении и нажатии.',
  b82c42f7:
    'Ступени скругления карточек и элементов управления включают увеличенные радиусы для сенсорных экранов и полное скругление для круглых и капсульных форм.',
  ca2eda36: 'Гарнитуры для заголовков, крупного акцентного текста, основного текста, подписей и элементов интерфейса.',
  '9f56b0c3': 'Радиусы задают скругление карточек, полей, кнопок и контейнеров вплоть до круглой или капсульной формы.',
  c823fa52:
    'Шкала начертаний задаёт насыщенность текста от тонких декоративных надписей до плотных заголовков, включая основной текст, подписи и кнопки.',
  fd3e9e9f: 'Заливка акцентного элемента управления в обычном состоянии, при наведении и нажатии.',
  d97d3e0: 'Основной и приглушённый цвета текста и иконок акцентного элемента управления в доступном состоянии.',
  '1e241fa2': 'Обводка акцентного элемента управления в обычном состоянии, при наведении и нажатии.',
  a8dc1058: 'Заливка статусного элемента управления в обычном состоянии, при наведении и нажатии.',
  a60d2052: 'Основной и приглушённый цвета текста и иконок статусного элемента управления в доступном состоянии.',
  '450525e1': 'Обводка статусного элемента управления в обычном состоянии, при наведении и нажатии.',
  e90bbdb8:
    'Заливка статичного элемента управления в обычном состоянии, при наведении и нажатии, а также в недоступном состоянии.',
  '2add36fa':
    'Основной и приглушённый цвета текста и иконок статичного элемента управления учитывают доступность, наведение и нажатие.',
  '581297b4':
    'Обводка статичного элемента управления в обычном состоянии, при наведении и нажатии, а также в недоступном состоянии.',
  a259c645: 'Заливка нейтрального элемента управления в обычном состоянии, при наведении и нажатии.',
  eb89b890: 'Основной и приглушённый цвета текста и иконок нейтрального элемента управления в доступном состоянии.',
  '7e8aac90': 'Обводка нейтрального элемента управления в обычном состоянии, при наведении и нажатии.',
  b45cdc8a: 'Заливка, обводка и цвет текста и иконок отключённых элементов управления.',
  fb516489:
    'Нейтральные цвета для текста, иконок и поверхностей включают полупрозрачные оттенки для мягких фонов, обводок и разделителей.',
  ff61b202: 'Сплошные и полупрозрачные цвета для информационных сообщений и подсказок.',
  dfc46d74: 'Сплошные и полупрозрачные цвета для успешных действий и подтверждений.',
  '4262f94': 'Сплошные и полупрозрачные цвета для предупреждений и состояний внимания.',
  '8f44ac1c': 'Сплошные и полупрозрачные цвета для ошибок и опасных действий.',
  '6cc85af4': 'Белые и полупрозрачные белые оттенки для контента, поверхностей и элементов на тёмном фоне.',
  '6e2268f':
    'Чёрные оттенки используются для контента и поверхностей на светлом фоне, а полупрозрачные — для затемнений, наложений и теней.',
  d86244b0: 'Начертания для основного и акцентного текста, заголовков и кнопок.',
  f2066843: 'Размер, высота строки и межбуквенный интервал крупного акцентного текста.',
  b2be40ac: 'Размер, высота строки и межбуквенный интервал среднего акцентного текста.',
  '8c9a8cf9': 'Размер, высота строки и межбуквенный интервал малого акцентного текста.',
  '5dee3c39': 'Размер, высота строки и межбуквенный интервал главного заголовка страницы.',
  e591b235: 'Размер, высота строки и межбуквенный интервал заголовка раздела.',
  aadad742: 'Размер, высота строки и межбуквенный интервал подзаголовка группы.',
  '56a4495c': 'Размер, высота строки и межбуквенный интервал заголовка карточки или панели.',
  dc5cfd15: 'Размер, высота строки и межбуквенный интервал малого служебного заголовка.',
  d323640b: 'Размер, высота строки и межбуквенный интервал крупного основного текста.',
  '34557e50': 'Размер, высота строки и межбуквенный интервал основного текста интерфейса.',
  b821eec6: 'Размер, высота строки и межбуквенный интервал крупной подписи.',
  c19fda81: 'Размер, высота строки и межбуквенный интервал малой подписи и метаданных.',
  '57e3478b': 'Радиусы задают скругление карточек, полей, кнопок и контейнеров вплоть до круглой или капсульной формы.',
  d75fe9c5:
    'Шкала отступов охватывает микрозазоры, интервалы внутри компонентов и расстояния между блоками и секциями страницы.',
  '990ea341': 'Размеры для иконок, кнопок, полей и других элементов управления с учётом площади касания.',
  fc9ac81b:
    'Заливка, обводка, основной и приглушённый цвета текста и иконок акцентного элемента управления с учётом его состояния.',
  '4c839d1':
    'Заливка, обводка, основной и приглушённый цвета текста и иконок статусного элемента управления с учётом его состояния.',
  da0cfee7:
    'Заливка, обводка, основной и приглушённый цвета текста и иконок статичного элемента управления с учётом его состояния.',
  '74eda3a7':
    'Заливка, обводка, основной и приглушённый цвета текста и иконок нейтрального элемента управления с учётом его состояния.',
  d3507319: 'Заливки статусных сообщений с разной степенью акцента — от спокойной до выразительной.',
  '78c80d59': 'Светлый и тёмный цвета статусного текста и иконок для контраста с фоном.',
  '1030f0c1': 'Фоны для страницы, карточек, групп содержимого и всплывающих слоёв.',
  '2b6863de':
    'Белые поверхности сохраняют цвет в любой теме и допускают полупрозрачное наложение поверх тёмных изображений.',
  '5b8b9649': 'Чёрные поверхности сохраняют цвет в любой теме и допускают мягкое полупрозрачное затемнение.',
  a4c4db5d: 'Основной, вторичный и ненавязчивый цвета текста и иконок на поверхности.',
  d3e82357: 'Основной и вторичный цвета текста и иконок на поверхности.',
  f0daf4ee: 'Обводки карточек и контейнеров разной степени выраженности.',
  c0266611: 'Заливка, обводка и цвет текста и иконок отключённого элемента управления.',
  '26bdf92e': 'Основной и мягкий акцентные цвета для выделения элементов интерфейса.',
  dc778932: 'Основной и приглушённый цвета текста и иконок на акцентном фоне.',
  '8c7dadae': 'Основной цвет статусных элементов и мягкая заливка статусных сообщений.',
  '5067ae2c': 'Основной и приглушённый цвета статусного текста и иконок.',
  '376feb2f': 'Основной и приглушённый цвета текста и иконок акцентного элемента управления со сплошной заливкой.',
  b96f0d0f: 'Основной и приглушённый цвета текста и иконок акцентного элемента управления с мягкой заливкой.',
  '959d0783': 'Основной и приглушённый цвета текста и иконок акцентного элемента управления с обводкой.',
  '510032c9': 'Основной и приглушённый цвета текста и иконок статусного элемента управления со сплошной заливкой.',
  '36e47877': 'Основной и приглушённый цвета текста и иконок статусного элемента управления с мягкой заливкой.',
  b194d5cd: 'Основной и приглушённый цвета текста и иконок статусного элемента управления с обводкой.',
  cd83f9b1: 'Основной и приглушённый цвета текста и иконок нейтрального элемента управления со сплошной заливкой.',
  '25349dd1': 'Основной и приглушённый цвета текста и иконок нейтрального элемента управления с мягкой заливкой.',
  '5500d301': 'Основной и приглушённый цвета текста и иконок нейтрального элемента управления с обводкой.',
  b0090ca0: 'Непрозрачная заливка статичного элемента управления в обычном состоянии, при наведении и нажатии.',
  '582953ce': 'Мягкая заливка статичного элемента управления в обычном состоянии, при наведении и нажатии.',
  '9f2ca5ee': 'Основной и приглушённый цвета текста и иконок статичного элемента управления без сплошной заливки.',
  '7a82166e': 'Обводка статичного элемента управления в обычном состоянии, при наведении и нажатии.',
  c5b23a8a:
    'Основной и приглушённый цвета текста и иконок статичного элемента со сплошной заливкой в обычном состоянии, при наведении и нажатии.',
  '4cb1d053': 'Углы элемента скругляются по выбранной ступени на внешнем краю группы и остаются прямыми внутри неё.',
};

function groupRows(rows, fallback) {
  const groups = new Map();
  for (const row of rows) {
    const path = row.name.split('/').slice(0, -1).join('/') || fallback;
    if (!groups.has(path)) groups.set(path, []);
    groups.get(path).push(row);
  }
  return groups;
}

// В Box UI у шкалы радиусов единое описание, даже когда меняется состав ступеней.
// В самих Variables и в данных виджета остаются исходные описания каждой строки.
function sharedDescription(rows, collectionId, path) {
  if (collectionId === 'VariableCollectionId:6564:2' && path === 'rounding') return groupDescriptions.b82c42f7;
  if (collectionId === 'VariableCollectionId:6566:2' && path === 'rounding/base') return groupDescriptions['9f56b0c3'];
  if (collectionId === 'VariableCollectionId:11776:1373' && path === 'rounding/compact')
    return 'Внешние углы компактного элемента следуют шкале скругления. На стыках углы прямые, а в режиме Full элемент остаётся круглым.';
  const descriptions = [...new Set(rows.map((row) => row.description || ''))].sort();
  if (descriptions.length === 1) return descriptions[0] || '—';
  let hash = 2166136261;
  const source = descriptions.join('\n');
  for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
  return groupDescriptions[(hash >>> 0).toString(16)];
}

function syntaxRuns(rows, collectionId) {
  const primitives = ['7101:11364', '7101:11365', '7101:11366', '7101:11367', '7101:11368'];
  if (!primitives.some((id) => collectionId === 'VariableCollectionId:' + id)) return [{ rows, codes: null }];
  const runs = [];
  for (const row of rows) {
    const leaf = row.name.split('/').pop();
    const token = leaf.replace(/-/g, '').toLowerCase();
    const numeric = /^\d+$/.test(leaf);
    const syntax = Array.isArray(row.syntax) ? row.syntax : [];
    const codes = syntax.map((code, i) => {
      const suffix = i === 0 ? leaf + ')' : token;
      if (!code || !code.toLowerCase().endsWith(suffix.toLowerCase())) return null;
      return code.slice(0, -suffix.length) + (numeric ? '00' : '*') + (i === 0 ? ')' : '');
    });
    const key = codes.length === 3 && codes.every(Boolean) ? JSON.stringify(codes) : null;
    const last = runs[runs.length - 1];
    if (key && last && last.key === key) last.rows.push(row);
    else runs.push({ key, rows: [row], codes: key ? codes : null });
  }
  for (const run of runs) if (run.rows.length < 3) run.codes = null;
  return runs;
}

const ICONS = {
  STRING:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M11.5 3C12.3284 3 13 3.67157 13 4.5V11.5C13 12.3284 12.3284 13 11.5 13H4.5L4.34668 12.9922C3.59028 12.9154 3 12.2767 3 11.5V4.5C3 3.67157 3.67157 3 4.5 3H11.5ZM4.5 4C4.22386 4 4 4.22386 4 4.5V11.5C4 11.7761 4.22386 12 4.5 12H11.5C11.7761 12 12 11.7761 12 11.5V4.5C12 4.22386 11.7761 4 11.5 4H4.5ZM10 5.5C10.2761 5.5 10.5 5.72386 10.5 6V6.5C10.5 6.77614 10.2761 7 10 7C9.72386 7 9.5 6.77614 9.5 6.5H8.5V9.5C8.77614 9.5 9 9.72386 9 10C9 10.2761 8.77614 10.5 8.5 10.5H7.5C7.22386 10.5 7 10.2761 7 10C7 9.72386 7.22386 9.5 7.5 9.5V6.5H6.5C6.5 6.77614 6.27614 7 6 7C5.72386 7 5.5 6.77614 5.5 6.5V6C5.5 5.72386 5.72386 5.5 6 5.5H10Z" fill="#FAFAFA"/>\n</svg>\n',
  FLOAT:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M11.5 13C12.3284 13 13 12.3284 13 11.5V4.5C13 3.67157 12.3284 3 11.5 3H4.5C3.67157 3 3 3.67157 3 4.5V11.5C3 12.3284 3.67157 13 4.5 13H11.5ZM4.5 12C4.22386 12 4 11.7761 4 11.5V4.5C4 4.22386 4.22386 4 4.5 4H11.5C11.7761 4 12 4.22386 12 4.5V11.5C12 11.7761 11.7761 12 11.5 12H4.5ZM6.4502 10.9971C6.72494 11.0245 6.96955 10.8245 6.99707 10.5498L7.05176 10H8.54785L8.50293 10.4502C8.47546 10.7249 8.67547 10.9695 8.9502 10.9971C9.22494 11.0245 9.46955 10.8245 9.49707 10.5498L9.55176 10H10.5C10.7761 10 11 9.77614 11 9.5C11 9.22386 10.7761 9 10.5 9H9.65234L9.85254 7H10.5C10.7761 7 11 6.77614 11 6.5C11 6.22386 10.7761 6 10.5 6H9.95215L9.99707 5.5498C10.0245 5.27506 9.82453 5.03045 9.5498 5.00293C9.27506 4.97546 9.03045 5.17547 9.00293 5.4502L8.94824 6H7.45215L7.49707 5.5498C7.52454 5.27506 7.32453 5.03045 7.0498 5.00293C6.77506 4.97546 6.53045 5.17547 6.50293 5.4502L6.44824 6H5.5C5.22386 6 5 6.22386 5 6.5C5 6.77614 5.22386 7 5.5 7H6.34766L6.14746 9H5.5C5.22386 9 5 9.22386 5 9.5C5 9.77614 5.22386 10 5.5 10H6.04785L6.00293 10.4502C5.97546 10.7249 6.17547 10.9695 6.4502 10.9971ZM7.15234 9L7.35254 7H8.84766L8.64746 9H7.15234Z" fill="#FAFAFA"/>\n</svg>\n',
  COLOR:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M8 2C11.3137 2 14 4.68629 14 8C14 9.26604 12.8933 10 11.8926 10H10.5C10.2239 10 10 10.2239 10 10.5V11.8926C10 12.8933 9.26604 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2ZM8 3C5.23858 3 3 5.23858 3 8C3 10.7614 5.23858 13 8 13C8.58576 13 9 12.4783 9 11.8926V10.5C9 9.67157 9.67157 9 10.5 9H11.8926C12.4783 9 13 8.58576 13 8C13 5.23858 10.7614 3 8 3ZM5 8.63379C5.47825 8.35769 6.09004 8.52181 6.36621 9C6.64235 9.47829 6.47829 10.0901 6 10.3662C5.52173 10.6422 4.90991 10.4782 4.63379 10C4.35787 9.52175 4.5218 8.90988 5 8.63379ZM5.5 5.5C6.05228 5.5 6.5 5.94772 6.5 6.5C6.49997 7.05226 6.05227 7.5 5.5 7.5C4.94776 7.49997 4.50003 7.05224 4.5 6.5C4.5 5.94773 4.94774 5.50003 5.5 5.5ZM10.0977 5.63379C10.5759 5.35767 11.1877 5.52179 11.4639 6C11.74 6.47829 11.5759 7.09007 11.0977 7.36621C10.6195 7.642 10.0085 7.47804 9.73242 7C9.45632 6.52179 9.61954 5.91 10.0977 5.63379ZM8 4C8.55228 4 9 4.44772 9 5C9 5.55228 8.55228 6 8 6C7.44772 6 7 5.55228 7 5C7 4.44772 7.44772 4 8 4Z" fill="#FAFAFA"/>\n</svg>\n',
};
const { h, AutoLayout, Text, Rectangle, SVG, useSyncedState, useWidgetId, usePropertyMenu } = figma.widget;
function tableWidth(table) {
  return (
    table.nameWidth +
    table.modeWidths.reduce((a, b) => a + b, 0) +
    400 +
    401 +
    table.modes.length +
    1 +
    2 * table.theme.small
  );
}
function encodeTable(table) {
  const rows = table.rows;
  const metadata = {
    theme: table.theme,
    id: table.id,
    name: table.name,
    modes: table.modes,
    nameWidth: table.nameWidth,
    modeWidths: table.modeWidths,
  };
  const blocks = {};
  for (let i = 0; i < rows.length; i += 16) blocks[i / 16] = rows.slice(i, i + 16);
  let hash = 2166136261;
  const serialized = JSON.stringify(table);
  for (let i = 0; i < serialized.length; i++) hash = Math.imul(hash ^ serialized.charCodeAt(i), 16777619);
  const state = { table: Object.assign(metadata, { blocks: Object.keys(blocks).length, signature: '7/' + hash }) };
  const maps = { blocks, pages: {}, positions: {} };
  return { state, maps, blocks };
}
async function fileWidgets(widgetId) {
  const result = [];
  for (const page of figma.root.children) {
    await page.loadAsync();
    result.push(...page.findWidgetNodesByWidgetId(widgetId));
  }
  return result;
}
async function refreshExisting(source, scope, updateCurrent, existing) {
  const nodes = existing || (scope === 'file' ? await fileWidgets(source.widgetId) : [source]);
  // Разные моды экземпляров требуют отдельного разрешения алиасов.
  const batches = new Map();
  for (const node of nodes) {
    const id = node.getPluginData('collection') || (node.widgetSyncedState.table || {}).id;
    if (!id) continue;
    const key = JSON.stringify(Object.entries(consumerModes(node)).sort());
    if (!batches.has(key)) batches.set(key, new Map());
    const batch = batches.get(key);
    if (!batch.has(id)) batch.set(id, []);
    batch.get(id).push(node);
  }
  for (const batch of batches.values()) {
    const consumers = new Map([...batch].map(([id, ns]) => [id, ns[0]]));
    const tables = await readTables(source, consumers, consumers);
    for (const table of tables) {
      const { state, maps, blocks } = encodeTable(table);
      for (const node of batch.get(table.id)) {
        if (node.id === source.id) updateCurrent(state.table, blocks);
        else node.setWidgetSyncedState(state, maps);
      }
    }
  }
}
function VariableTables() {
  const [table, setTable] = useSyncedState('table', null);
  const blocks = figma.widget.useSyncedMap('blocks');
  const id = useWidgetId();
  async function refresh(scope) {
    try {
      const updateCurrent = (metadata, nextBlocks) => {
        for (const key of Object.keys(nextBlocks)) blocks.set(key, nextBlocks[key]);
        for (const key of blocks.keys()) if (!(key in nextBlocks)) blocks.delete(key);
        setTable(metadata);
      };
      if (table && table.id) await refreshExisting(await figma.getNodeByIdAsync(id), scope, updateCurrent);
      else {
        const launcher = await figma.getNodeByIdAsync(id);
        const existing = (await fileWidgets(launcher.widgetId)).filter(
          (node) => node.getPluginData('collection') || (node.widgetSyncedState.table || {}).id,
        );
        {
          if (existing.length) await refreshExisting(launcher, 'file', updateCurrent, existing);
          const ids = new Set(
            existing.map((node) => node.getPluginData('collection') || node.widgetSyncedState.table.id),
          );
          const collections = await figma.variables.getLocalVariableCollectionsAsync();
          const missing = new Set(collections.filter((c) => !ids.has(c.id)).map((c) => c.id));
          // Активный виджет нельзя удалить из его собственного обработчика.
          if (!missing.size) updateCurrent({ empty: !collections.length }, {});
          else {
            const tables = await readTables(launcher, new Map(), missing);
            let x = launcher.x;
            for (const [index, t] of tables.entries()) {
              const { state, maps, blocks } = encodeTable(t);
              const node = index ? launcher.cloneWidget(state, maps) : launcher;
              if (!index) updateCurrent(state.table, blocks);
              node.setPluginData('collection', t.id);
              node.name = t.name;
              node.x = x;
              node.y = launcher.y;
              x += tableWidth(t) + 144;
            }
          }
        }
      }
    } catch (e) {
      figma.notify('Не удалось обновить таблицы: ' + e.message, { error: true });
    }
  }
  figma.widget.useEffect(() => {
    if (table) {
      if (!table.id || !table.blocks) return;
      const oldBlocks = blocks
        .keys()
        .filter((key) => (blocks.get(key) || []).some((row) => row.description === undefined));
      if (!oldBlocks.length) return;
      figma.widget.waitForTask(
        (async () => {
          const variables = await figma.variables.getLocalVariablesAsync();
          const descriptions = new Map(
            variables.filter((v) => v.variableCollectionId === table.id).map((v) => [v.id, v.description.trim()]),
          );
          for (const key of oldBlocks) {
            const rows = blocks.get(key);
            if (rows && rows.some((row) => row.description === undefined))
              blocks.set(
                key,
                rows.map((row) =>
                  row.description === undefined
                    ? Object.assign({}, row, { description: descriptions.get(row.id) || '' })
                    : row,
                ),
              );
          }
        })(),
      );
      return;
    }
    figma.widget.waitForTask(
      (async () => {
        const node = await figma.getNodeByIdAsync(id);
        if (node.getPluginData('started')) return;
        node.setPluginData('started', '1');
        await refresh();
      })(),
    );
  });
  function chooseScope() {
    return new Promise((resolve) => {
      figma.showUI(__html__, { width: 260, height: 104, themeColors: true, title: 'Обновить таблицы' });
      figma.ui.onmessage = async (scope) => {
        if (scope !== 'one' && scope !== 'file') return;
        figma.ui.close();
        try {
          await refresh(scope);
        } finally {
          resolve();
        }
      };
    });
  }
  usePropertyMenu(
    [
      { itemType: 'action', propertyName: 'one', tooltip: 'Обновить эту таблицу' },
      { itemType: 'action', propertyName: 'file', tooltip: 'Обновить все таблицы в файле' },
    ],
    ({ propertyName }) => refresh(propertyName),
  );
  if (!table || !table.theme)
    return h(
      AutoLayout,
      {
        padding: defaultTheme.inset,
        fill: defaultTheme.cell,
        cornerRadius: defaultTheme.groupRadius,
        onClick: refresh,
      },
      h(
        Text,
        { fill: defaultTheme.ink },
        table && table.empty
          ? 'Добавьте локальные переменные и нажмите, чтобы создать таблицы'
          : 'Обновить все таблицы',
      ),
    );
  return renderTable(table, blocks, chooseScope);
}
function renderTable(table, blocks, onClick) {
  const t = table.theme;
  function text(value, props = {}) {
    return h(Text, Object.assign({ fill: t.ink }, t.body, props), value);
  }
  function cell(children, props = {}) {
    return h(
      AutoLayout,
      Object.assign(
        {
          width: 400,
          height: 44,
          fill: t.cell,
          padding: { horizontal: t.inset, vertical: 0 },
          spacing: t.gap,
          verticalAlignItems: 'center',
        },
        props,
      ),
      ...children,
    );
  }
  function icon(type) {
    return ICONS[type]
      ? h(SVG, { src: ICONS[type].replace('#FAFAFA', t.ink), width: t.icon, height: t.icon })
      : text('◇');
  }
  function valueCell(row, value, index, width) {
    const color = row.swatches[index];
    const symbol = color
      ? h(Rectangle, {
          width: t.icon,
          height: t.icon,
          cornerRadius: t.swatchRadius,
          fill: color,
          stroke: t.border,
          strokeWidth: 1,
        })
      : icon(row.type);
    const label = text(value);
    const colorInfo = (row.colorValues || [])[index];
    const chip = h(
      AutoLayout,
      {
        spacing: t.gap,
        padding: { left: t.small, right: t.gap, top: t.small, bottom: t.small },
        cornerRadius: t.chipRadius,
        stroke: t.border,
        strokeWidth: 1,
        verticalAlignItems: 'center',
      },
      symbol,
      label,
    );
    const children = colorInfo && colorInfo.literal ? [symbol, label] : [chip];
    if (colorInfo && colorInfo.percent != null) {
      children.push(h(AutoLayout, { width: 'fill-parent' }));
      children.push(
        h(
          AutoLayout,
          { width: 64, spacing: 'auto', verticalAlignItems: 'center' },
          h(Rectangle, { width: 1, height: t.icon, fill: t.border }),
          text(colorInfo.percent, { width: 20 }),
          text('%'),
        ),
      );
    }
    return cell(children, { width });
  }
  const spanHeight = (count) => count * 45 - 1;
  const column = (...children) => h(AutoLayout, { direction: 'vertical', spacing: 1 }, ...children);

  function syntaxColumn(rows) {
    const width = 400;
    const cells = [];
    for (const run of syntaxRuns(rows, table.id)) {
      if (!run.codes) {
        for (const row of run.rows)
          cells.push(cell([text(row.syntax[0] || '—', { width: width - 2 * t.inset })], { width }));
        continue;
      }
      const platforms = ['Web', 'Android', 'iOS'];
      cells.push(
        h(
          AutoLayout,
          {
            width,
            height: spanHeight(run.rows.length),
            direction: 'vertical',
            fill: t.cell,
            padding: t.inset,
            spacing: t.inset,
          },
          ...run.codes.map((code, i) =>
            h(
              AutoLayout,
              { width: 'fill-parent', spacing: 'auto', verticalAlignItems: 'center' },
              text(platforms[i]),
              h(
                AutoLayout,
                {
                  cornerRadius: t.chipRadius,
                  stroke: t.border,
                  strokeWidth: 1,
                  padding: { vertical: t.small, horizontal: t.gap },
                },
                text(code),
              ),
            ),
          ),
        ),
      );
    }
    return column(...cells);
  }
  function descriptionColumn(rows, path) {
    const description = sharedDescription(rows, table.id, path);
    const descriptionCell = (description, count) =>
      cell([text(description, Object.assign({}, t.caption, { width: 400 - 2 * t.inset }))], {
        width: 400,
        height: spanHeight(count),
        padding: { left: t.inset, right: t.inset, top: t.inset, bottom: 0 },
        verticalAlignItems: 'start',
      });
    if (description) return descriptionCell(description, rows.length);
    return column(...rows.map((r) => descriptionCell(r.description || '—', 1)));
  }
  function groupBody(path, rows, table) {
    const parts = path.split('/');
    const segments = [];
    parts.forEach((part, i) => {
      if (i) segments.push(text('/', { fill: t.muted }));
      segments.push(text(part, { fill: i === parts.length - 1 ? t.ink : t.muted }));
    });
    const columns = [
      column(...rows.map((row) => cell([icon(row.type), text(row.name.split('/').pop())], { width: table.nameWidth }))),
      ...table.modes.map((_, i) => column(...rows.map((row) => valueCell(row, row.values[i], i, table.modeWidths[i])))),
      syntaxColumn(rows),
      descriptionColumn(rows, path),
    ];
    return h(
      AutoLayout,
      { key: path, direction: 'vertical' },
      h(
        AutoLayout,
        { spacing: t.small, height: 44, verticalAlignItems: 'center', padding: { horizontal: t.inset, vertical: 0 } },
        ...segments,
      ),
      h(AutoLayout, { spacing: 1, cornerRadius: t.groupRadius, overflow: 'hidden' }, ...columns),
    );
  }
  const rows = [];
  for (let i = 0; i < table.blocks; i++) rows.push(...(blocks.get(String(i)) || []));
  const groups = groupRows(rows, table.name);
  return h(
    AutoLayout,
    { onClick, name: table.name, direction: 'vertical', padding: t.small, cornerRadius: t.outerRadius, fill: t.page },
    h(
      AutoLayout,
      { cornerRadius: t.groupRadius, overflow: 'hidden', spacing: 1 },
      cell([text('Name')], { width: table.nameWidth || 400 }),
      ...table.modes.map((s, i) => cell([text(s)], { width: (table.modeWidths || [])[i] || 400 })),
      cell([text('Code syntax')]),
      cell([text('Description')]),
    ),
    ...[...groups].map(([path, rows]) => groupBody(path, rows, table)),
  );
}
figma.widget.register(VariableTables);
