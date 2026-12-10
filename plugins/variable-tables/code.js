/* global figma */

function tableTheme(consumer, vars, styles, byId) {
  function token(collection, name) {
    const variable = vars.get(collection + '/' + name);
    if (!variable) throw new Error('Не найден токен ' + name);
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
    if (!style) throw new Error('Не найден текстовый стиль ' + name);
    const read = (key, fallback) => {
      const binding = (style.boundVariables || {})[key];
      return binding ? byId.get(binding.id).resolveForConsumer(consumer).value : fallback;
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
  return {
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
}

async function readTables(source, peers) {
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
    if ('opacity' in value && 'color' in value) return (await format(value.color)) + ' · ' + value.opacity + '%';
    if (value.type === 'VARIABLE_ALIAS') {
      if (!byId.has(value.id)) byId.set(value.id, await figma.variables.getVariableByIdAsync(value.id));
      const target = byId.get(value.id);
      if (!target) return 'Недоступный алиас · ' + value.id;
      return target.name;
    }
    const rgba = [value.r, value.g, value.b];
    if (value.a != null && value.a < 1) rgba.push(value.a);
    if (rgba.some((x) => typeof x !== 'number')) throw new Error('Неизвестный формат значения');
    return (
      '#' +
      rgba
        .map((x) =>
          Math.round(x * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
        .toUpperCase()
    );
  }

  const owners = new Map(collections.map((c) => [c.id, c]));
  async function swatch(value, owner, mode, visited = new Set()) {
    if (!value || typeof value !== 'object') return null;
    if ('opacity' in value) {
      const base = await swatch(value.color, owner, mode, visited);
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
    const next = c.id === owner ? mode : (figma.currentPage.explicitVariableModes || {})[c.id] || c.defaultModeId;
    return swatch(v.valuesByMode[next], owner, mode, visited);
  }
  const tables = [];
  for (const collection of collections) {
    const rows = [];
    for (const id of collection.variableIds) {
      const v = byId.get(id);
      if (!v) throw new Error('Не удалось прочитать переменную ' + id);
      const values = [];
      for (const mode of collection.modes) values.push(await format(v.valuesByMode[mode.modeId]));
      const swatches = [];
      if (v.resolvedType === 'COLOR') {
        for (const mode of collection.modes) {
          swatches.push(await swatch(v.valuesByMode[mode.modeId], collection.id, mode.modeId));
        }
      }
      rows.push({
        type: v.resolvedType,
        swatches,
        id,
        name: v.name,
        values,
        syntax: ['WEB', 'ANDROID', 'iOS'].map((k) => v.codeSyntax[k] || ''),
      });
    }
    const consumer = peers.get(collection.id) || source;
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
    probe.textAutoResize = 'WIDTH_AND_HEIGHT';
    const maxWidth = (values) => {
      if (!values.length) return 0;
      probe.characters = values.join('\n');
      return Math.ceil(probe.width);
    };
    for (const table of tables) {
      const t = table.theme;
      await applyFont(probe, t.caption);
      const widths = [0, 1, 2].map((i) => maxWidth(table.rows.map((r) => r.syntax[i])));
      table.syntaxWidth = Math.max(
        586,
        2 * (t.inset + t.gap) + widths.reduce((w, v) => w + t.icon + t.small + 2 * t.gap + v, 0),
      );
      await applyFont(probe, t.body);
      table.modeWidths = table.modes.map((m, i) =>
        Math.max(
          400,
          2 * t.inset + t.small + 2 * t.gap + t.icon + maxWidth(table.rows.map((r) => r.values[i])),
          2 * t.inset + maxWidth([m]),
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
const platformIcons = [
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M8 3.33333C5.42267 3.33333 3.33333 5.42267 3.33333 8C3.33333 10.5773 5.42267 12.6667 8 12.6667C8.36819 12.6667 8.66667 12.9651 8.66667 13.3333C8.66667 13.7015 8.36819 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2C11.3137 2 14 4.68629 14 8C14 8.7203 13.8728 9.41238 13.639 10.054C13.5209 10.3783 13.3204 10.6429 13.0981 10.848L13.0265 10.914C12.3068 11.578 11.2261 11.6631 10.4113 11.1199C10.0828 10.9009 9.82731 10.5985 9.66534 10.2511C9.19991 10.596 8.62377 10.8 8 10.8C6.4536 10.8 5.2 9.5464 5.2 8C5.2 6.4536 6.4536 5.2 8 5.2C9.5464 5.2 10.8 6.4536 10.8 8V9.35479C10.8 9.61828 10.9317 9.86434 11.1509 10.0105C11.4536 10.2123 11.8551 10.1807 12.1224 9.93401L12.194 9.86797C12.2929 9.77678 12.3548 9.68388 12.3862 9.59759C12.5675 9.1001 12.6667 8.56237 12.6667 8C12.6667 5.42267 10.5773 3.33333 8 3.33333ZM8 6.53333C8.81002 6.53333 9.46667 7.18998 9.46667 8C9.46667 8.81002 8.81002 9.46667 8 9.46667C7.18998 9.46667 6.53333 8.81002 6.53333 8C6.53333 7.18998 7.18998 6.53333 8 6.53333Z" fill-rule="evenodd" clip-rule="evenodd" fill="#FAFAFA"/>\n</svg>\n',
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M11.9033 6.41045L13.2306 4.36038C13.3055 4.24545 13.2602 4.09946 13.133 4.03267C13.0059 3.96589 12.8404 4.00472 12.7672 4.11965L11.4226 6.19612C10.3967 5.77834 9.24188 5.54538 7.99999 5.54538C6.75811 5.54538 5.6033 5.77834 4.57739 6.19612L3.23274 4.11965C3.15784 4.00472 2.99412 3.96589 2.86522 4.03267C2.73633 4.09946 2.69279 4.24545 2.76768 4.36038L4.09492 6.41045C1.80622 7.51625 0.256036 9.58186 0 12H16C15.744 9.58184 14.1938 7.51623 11.9033 6.41045ZM4.32658 9.99653C3.95558 9.99653 3.65599 9.72785 3.65599 9.39859C3.65599 9.06778 3.95732 8.80065 4.32658 8.80065C4.69758 8.80065 4.99716 9.06934 4.99716 9.39859C4.99891 9.72785 4.69758 9.99653 4.32658 9.99653ZM11.6717 9.99653C11.3007 9.99653 11.0011 9.72785 11.0011 9.39859C11.0011 9.06778 11.3024 8.80065 11.6717 8.80065C12.0427 8.80065 12.3423 9.06934 12.3423 9.39859C12.344 9.72785 12.0427 9.99653 11.6717 9.99653Z" fill="#FAFAFA"/>\n</svg>\n',
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M13.7485 11.9103C13.5331 12.3994 13.278 12.8496 12.9826 13.2635C12.5798 13.8278 12.25 14.2185 11.9959 14.4354C11.6019 14.7914 11.1798 14.9737 10.7278 14.9841C10.4033 14.9841 10.012 14.8934 9.5565 14.7093C9.09949 14.5261 8.6795 14.4354 8.29547 14.4354C7.89272 14.4354 7.46077 14.5261 6.99874 14.7093C6.53601 14.8934 6.16324 14.9893 5.87824 14.9988C5.44479 15.0169 5.01275 14.8294 4.5815 14.4354C4.30626 14.1994 3.96198 13.795 3.54955 13.2221C3.10705 12.6102 2.74325 11.9007 2.45824 11.0919C2.15301 10.2182 2 9.37218 2 8.55312C2 7.61489 2.2063 6.80568 2.61952 6.12756C2.94428 5.58288 3.37632 5.15321 3.91705 4.83779C4.45778 4.52236 5.04203 4.36163 5.67123 4.35134C6.01551 4.35134 6.46698 4.456 7.02802 4.66167C7.58748 4.86803 7.94671 4.97268 8.10421 4.97268C8.22196 4.97268 8.62102 4.85032 9.29752 4.60636C9.93727 4.38012 10.4772 4.28645 10.9195 4.32335C12.1181 4.4184 13.0186 4.88272 13.6175 5.71924C12.5455 6.35752 12.0152 7.2515 12.0258 8.39834C12.0355 9.29164 12.3652 10.035 13.0133 10.6252C13.307 10.8992 13.6351 11.1109 14 11.2613C13.9209 11.4868 13.8373 11.7028 13.7485 11.9103V11.9103ZM10.9996 1.28008C10.9996 1.98024 10.7393 2.63398 10.2204 3.23907C9.59431 3.95841 8.83699 4.37407 8.01574 4.30848C8.00528 4.22448 7.99921 4.13608 7.99921 4.04318C7.99921 3.37103 8.29697 2.65169 8.82574 2.06354C9.08973 1.76574 9.42547 1.51813 9.83263 1.32061C10.2389 1.12603 10.6232 1.01843 10.9846 1C10.9952 1.0936 10.9996 1.18721 10.9996 1.28007V1.28008Z" fill="#FAFAFA"/>\n</svg>\n',
];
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
    table.syntaxWidth +
    table.modes.length +
    1 +
    2 * table.theme.small
  );
}
async function updateTables(widgetId, updateCurrent) {
  const source = await figma.getNodeByIdAsync(widgetId);
  const peers = figma.currentPage.findWidgetNodesByWidgetId(source.widgetId);
  const owners = new Map();
  const unused = [];
  for (const node of peers) {
    const id = node.getPluginData('collection');
    if (id && !owners.has(id)) owners.set(id, node);
    else unused.push(node);
  }
  const tables = await readTables(source, owners);
  unused.sort((a, b) => Number(a.id === source.id) - Number(b.id === source.id));
  let right = Math.max(...peers.map((n) => n.x + n.width)) + 144;
  const firstLayout = owners.size === 0;
  const top = source.y;
  if (firstLayout) right = source.x;
  for (const table of tables) {
    const rows = table.rows;
    const metadata = {
      theme: table.theme,
      id: table.id,
      name: table.name,
      modes: table.modes,
      nameWidth: table.nameWidth,
      modeWidths: table.modeWidths,
      syntaxWidth: table.syntaxWidth,
    };
    const blocks = {};
    for (let i = 0; i < rows.length; i += 16) blocks[i / 16] = rows.slice(i, i + 16);
    let hash = 2166136261;
    const serialized = JSON.stringify(table);
    for (let i = 0; i < serialized.length; i++) hash = Math.imul(hash ^ serialized.charCodeAt(i), 16777619);
    const state = { table: Object.assign(metadata, { blocks: Object.keys(blocks).length, signature: '3/' + hash }) };
    const maps = { blocks, pages: {}, positions: {} };
    let node = owners.get(table.id);
    if (node) owners.delete(table.id);
    else node = unused.pop();
    if (node) {
      const saved = node.widgetSyncedState.table;
      if (saved && saved.signature === state.table.signature && node.width === tableWidth(table) && node.height > 44)
        continue;
      if (node.id === widgetId) updateCurrent(state.table, blocks);
      else node.setWidgetSyncedState(state, maps);
      if (!firstLayout) right = Math.max(right, node.x + tableWidth(table) + 144);
    } else {
      node = source.cloneWidget(state, maps);
      if (!firstLayout) {
        node.x = right;
        node.y = top;
        right += tableWidth(table) + 144;
      }
    }
    if (firstLayout) {
      node.x = right;
      node.y = top;
      right += tableWidth(table) + 144;
    }
    node.setPluginData('collection', table.id);
    node.name = table.name;
    // Дать редактору обработать изменения одной коллекции перед следующей.
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  const sizes = new Map(tables.map((t) => [t.id, tableWidth(t)]));
  const edges = new Map();
  for (const n of figma.currentPage.findWidgetNodesByWidgetId(source.widgetId).sort((a, b) => a.x - b.x)) {
    const width = sizes.get(n.getPluginData('collection'));
    if (!width) continue;
    const edge = edges.get(n.y);
    if (edge != null && n.x < edge) n.x = edge;
    edges.set(n.y, n.x + width + 144);
  }
  if (tables.length) for (const node of [...owners.values(), ...unused]) node.remove();
  else
    for (const node of peers) {
      if (node.id === source.id) {
        node.setWidgetSyncedState({ table: { empty: true } });
        node.setPluginData('collection', '');
      } else node.remove();
    }
}
function VariableTables() {
  const [table, setTable] = useSyncedState('table', null);
  const blocks = figma.widget.useSyncedMap('blocks');
  const id = useWidgetId();
  async function refresh() {
    try {
      await updateTables(id, (metadata, nextBlocks) => {
        for (const key of Object.keys(nextBlocks)) blocks.set(key, nextBlocks[key]);
        for (const key of blocks.keys()) if (!(key in nextBlocks)) blocks.delete(key);
        setTable(metadata);
      });
    } catch (e) {
      figma.notify('Не удалось обновить таблицы: ' + e.message, { error: true });
    }
  }
  figma.widget.useEffect(() => {
    if (table) return;
    figma.widget.waitForTask(
      (async () => {
        const node = await figma.getNodeByIdAsync(id);
        if (node.getPluginData('started')) return;
        node.setPluginData('started', '1');
        await refresh();
      })(),
    );
  });
  usePropertyMenu([{ itemType: 'action', propertyName: 'sync', tooltip: 'Обновить все таблицы' }], refresh);
  if (!table || !table.theme)
    return h(
      AutoLayout,
      { padding: 12, fill: '#171717', cornerRadius: 8, onClick: refresh },
      h(Text, { fill: '#FAFAFA' }, 'Обновить все таблицы'),
    );
  return renderTable(table, blocks);
}
function renderTable(table, blocks) {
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
      ? h(Rectangle, { width: t.icon, height: t.icon, cornerRadius: t.swatchRadius, fill: color })
      : icon(row.type);
    const label = text(value);
    return cell(
      [
        h(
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
        ),
      ],
      { width },
    );
  }
  function groupBody(path, rows, table) {
    const parts = path.split('/');
    const segments = [];
    parts.forEach((part, i) => {
      if (i) segments.push(text('/', { fill: t.muted }));
      segments.push(text(part, { fill: i === parts.length - 1 ? t.ink : t.muted }));
    });
    const lines = rows.map((row) =>
      h(
        AutoLayout,
        { key: row.id, spacing: 1 },
        cell([icon(row.type), text(row.name.split('/').pop())], { width: table.nameWidth || 400 }),
        ...row.values.map((v, i) => valueCell(row, v, i, (table.modeWidths || [])[i] || 400)),
        syntaxCell(row, table.syntaxWidth || 586),
      ),
    );
    return h(
      AutoLayout,
      { key: path, direction: 'vertical' },
      h(
        AutoLayout,
        { spacing: t.small, height: 44, verticalAlignItems: 'center', padding: { horizontal: t.inset, vertical: 0 } },
        ...segments,
      ),
      h(
        AutoLayout,
        { spacing: 1, cornerRadius: t.groupRadius, overflow: 'hidden' },
        h(AutoLayout, { direction: 'vertical', spacing: 1 }, ...lines),
      ),
    );
  }
  function syntaxCell(row, width) {
    const codes = Array.isArray(row.syntax) ? row.syntax : (row.syntax || '').split('\n');
    const chips = [];
    codes.forEach((value, i) => {
      if (!value) return;
      chips.push(
        h(
          AutoLayout,
          {
            key: String(i),

            spacing: t.small,
            padding: { horizontal: t.gap, vertical: t.small },
            cornerRadius: t.chipRadius,
            stroke: t.border,
            strokeWidth: 1,
            verticalAlignItems: 'center',
          },
          h(SVG, { width: t.icon, height: t.icon, src: platformIcons[i].replace('#FAFAFA', t.ink) }),
          text(value, t.caption),
        ),
      );
    });
    return cell(chips, { width });
  }
  const groups = new Map();
  const rows = [];
  for (let i = 0; i < table.blocks; i++) rows.push(...(blocks.get(String(i)) || []));
  for (const row of rows) {
    const path = row.name.split('/').slice(0, -1).join('/') || table.name;
    if (!groups.has(path)) groups.set(path, []);
    groups.get(path).push(row);
  }
  return h(
    AutoLayout,
    { name: table.name, direction: 'vertical', padding: t.small, cornerRadius: t.outerRadius, fill: t.page },
    h(
      AutoLayout,
      { cornerRadius: t.groupRadius, overflow: 'hidden', spacing: 1 },
      cell([text('Name')], { width: table.nameWidth || 400 }),
      ...table.modes.map((s, i) => cell([text(s)], { width: (table.modeWidths || [])[i] || 400 })),
      cell([text('Code syntax')], { width: table.syntaxWidth || 586 }),
    ),
    ...[...groups].map(([path, rows]) => groupBody(path, rows, table)),
  );
}
figma.widget.register(VariableTables);
