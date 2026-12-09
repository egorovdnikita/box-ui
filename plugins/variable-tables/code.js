/* global figma */

async function readTables() {
  const [collections, variables] = await Promise.all([
    figma.variables.getLocalVariableCollectionsAsync(),
    figma.variables.getLocalVariablesAsync(),
  ]);
  const byId = new Map(variables.map((v) => [v.id, v]));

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
        syntax: ['WEB', 'ANDROID', 'iOS']
          .map((k) => v.codeSyntax[k])
          .filter(Boolean)
          .join('\n'),
        description: v.description,
      });
    }
    tables.push({ id: collection.id, name: collection.name, modes: collection.modes.map((m) => m.name), rows });
  }
  return tables;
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
const cellFill = '#171717';
const columnWidth = 400;

function text(value, props = {}) {
  return h(
    Text,
    Object.assign({ fontFamily: 'Inter', fontSize: 14, lineHeight: 18, fontWeight: 500, fill: '#FAFAFA' }, props),
    value,
  );
}
function cell(children, props = {}) {
  return h(
    AutoLayout,
    Object.assign(
      {
        width: columnWidth,
        minHeight: 44,
        fill: cellFill,
        padding: { horizontal: 12, vertical: 0 },
        spacing: 8,
        verticalAlignItems: 'center',
      },
      props,
    ),
    ...children,
  );
}
function icon(type) {
  return ICONS[type] ? h(SVG, { src: ICONS[type], width: 16, height: 16 }) : text('◇');
}
function valueCell(row, value, index) {
  const color = row.swatches[index];
  const symbol = color ? h(Rectangle, { width: 16, height: 16, cornerRadius: 2, fill: color }) : icon(row.type);
  const label = text(value, value.length > 40 ? { width: 332 } : {});
  return cell(
    [
      h(
        AutoLayout,
        {
          spacing: 8,
          padding: { left: 4, right: 8, top: 4, bottom: 4 },
          cornerRadius: 4,
          stroke: '#73737329',
          strokeWidth: 1,
          verticalAlignItems: 'center',
        },
        symbol,
        label,
      ),
    ],
    { height: 'fill-parent' },
  );
}
function groupBody(path, rows) {
  const parts = path.split('/');
  const segments = [];
  parts.forEach((part, i) => {
    if (i) segments.push(text('/', { fill: '#A3A3A3' }));
    segments.push(text(part, { fill: i === parts.length - 1 ? '#FAFAFA' : '#A3A3A3' }));
  });
  const lines = rows.map((row) =>
    h(
      AutoLayout,
      { key: row.id, spacing: 1 },
      cell([icon(row.type), text(row.name.split('/').pop(), { width: 352 })], { height: 'fill-parent' }),
      ...row.values.map((v, i) => valueCell(row, v, i)),
      cell([text(row.syntax || '—', { width: 376 })]),
    ),
  );
  const description = [...new Set(rows.map((r) => r.description).filter(Boolean))].join('\n');
  return h(
    AutoLayout,
    { key: path, direction: 'vertical' },
    h(AutoLayout, { spacing: 4, padding: { left: 12, right: 12, top: 24, bottom: 12 } }, ...segments),
    h(
      AutoLayout,
      { spacing: 1, cornerRadius: 8, overflow: 'hidden' },
      h(AutoLayout, { direction: 'vertical', spacing: 1 }, ...lines),
      cell([text(description || '—', { width: 376, fontSize: 12, lineHeight: 16 })], {
        height: 'fill-parent',
        padding: 12,
        verticalAlignItems: 'start',
      }),
    ),
  );
}
function tableWidth(table) {
  return (table.modes.length + 3) * (columnWidth + 1) + 7;
}
async function updateTables(widgetId, updateCurrent) {
  const source = await figma.getNodeByIdAsync(widgetId);
  const tables = await readTables();
  const peers = figma.currentPage.findWidgetNodesByWidgetId(source.widgetId);
  const owners = new Map();
  const unused = [];
  for (const node of peers) {
    const id = node.getPluginData('collection');
    if (id && !owners.has(id)) owners.set(id, node);
    else unused.push(node);
  }
  unused.sort((a, b) => Number(a.id === source.id) - Number(b.id === source.id));
  let right = Math.max(...peers.map((n) => n.x + n.width)) + 144;
  const firstLayout = owners.size === 0;
  const top = source.y;
  if (firstLayout) right = source.x;
  for (const table of tables) {
    const rows = table.rows;
    const metadata = { id: table.id, name: table.name, modes: table.modes };
    const blocks = {};
    for (let i = 0; i < rows.length; i += 16) blocks[i / 16] = rows.slice(i, i + 16);
    let hash = 2166136261;
    const serialized = JSON.stringify(table);
    for (let i = 0; i < serialized.length; i++) hash = Math.imul(hash ^ serialized.charCodeAt(i), 16777619);
    const state = { table: Object.assign(metadata, { blocks: Object.keys(blocks).length, signature: '1/' + hash }) };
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
  usePropertyMenu([{ itemType: 'action', propertyName: 'sync', tooltip: 'Обновить все таблицы' }], refresh);
  if (!table || table.empty)
    return h(
      AutoLayout,
      { padding: 12, fill: cellFill, cornerRadius: 8, onClick: refresh },
      text('Обновить все таблицы'),
    );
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
    { name: table.name, direction: 'vertical', padding: 4, cornerRadius: 12, fill: '#0A0A0A' },
    h(
      AutoLayout,
      { cornerRadius: 8, overflow: 'hidden', spacing: 1 },
      ...['Name', ...table.modes, 'Code syntax', 'Description'].map((s) => cell([text(s)], { height: 44 })),
    ),
    ...[...groups].map(([path, rows]) => groupBody(path, rows)),
  );
}
figma.widget.register(VariableTables);
