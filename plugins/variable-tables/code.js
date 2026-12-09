/* global figma */
const targets = [
  { id: '12428:5537', collection: '6562:2' },
  { id: '12428:1696', collection: '6566:2', root: 'typography' },
  { id: '12428:1907', collection: '6566:2', root: 'spacing' },
];

function labels(node) {
  return node.findAllWithCriteria({ types: ['TEXT'] });
}

function setLabel(node, value) {
  const text = labels(node)[0];
  if (text.characters !== value) text.characters = value;
}

// A slot owns its instances, including their layout and local overrides.
function fit(slot, count, index = 0) {
  while (slot.children.length < count) slot.appendChild(slot.children[index].clone());
  while (slot.children.length > count) slot.children[slot.children.length - 1].remove();
  return slot.children;
}

function modeColumns(slot, count) {
  // Last two columns always contain syntax and descriptions.
  while (slot.children.length < count + 3) {
    slot.insertChild(slot.children.length - 2, slot.children[1].clone());
  }
  while (slot.children.length > count + 3) slot.children[slot.children.length - 3].remove();
  return slot.children;
}

function displayValue(value, variables) {
  if (value == null) return '—';
  if (typeof value !== 'object') return String(value);
  if (value.type === 'VARIABLE_ALIAS') {
    const target = variables.get(value.id);
    if (!target) throw new Error('Недоступна цель алиаса ' + value.id);
    return target.name;
  }
  const channels = [value.r, value.g, value.b];
  if (value.a != null && value.a < 1) channels.push(value.a);
  return (
    '#' +
    channels
      .map((v) =>
        Math.round(v * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  );
}

function columns(group) {
  return group.children[1].children[0].children[0];
}

function syncGroup(group, path, rows, collection, icons) {
  const parts = path.split('/');
  const segments = fit(group.children[0].children[0].children[0], parts.length * 2 - 1);
  segments.forEach((segment, i) => setLabel(segment, i % 2 ? '/' : parts[i / 2]));
  const cols = modeColumns(columns(group), collection.modes.length);
  const data = cols.slice(0, -1).map((col) => fit(col.children[0], rows.length));
  rows.forEach(({ variable, name, values }, i) => {
    const nameCell = data[0][i];
    setLabel(nameCell, name);
    const icon = nameCell.children[0].children[0];
    const model = icons.get(variable.resolvedType);
    if (model && icon.name !== model.name) icon.swapComponent(model);
    values.forEach((value, j) => {
      const cell = data[j + 1][i];
      setLabel(cell, value);
      const badge = cell.children[0].children[0].children[0];
      if (badge.name === 'DocTable / Swatch') {
        if (!(badge.boundVariables.fills || []).some((binding) => binding.id === variable.id)) {
          badge.fills = [figma.variables.setBoundVariableForPaint(badge.fills[0], 'color', variable)];
        }
        const mode = collection.modes[j].modeId;
        if (badge.explicitVariableModes[collection.id] !== mode)
          badge.setExplicitVariableModeForCollection(collection, mode);
      } else if (model && badge.children[0].name !== model.name) {
        badge.children[0].swapComponent(model);
      }
    });
    setLabel(
      data[data.length - 1][i],
      ['WEB', 'ANDROID', 'iOS']
        .map((k) => variable.codeSyntax[k])
        .filter(Boolean)
        .join('\n') || '—',
    );
    const syntax = data[data.length - 1][i];
    const label = labels(syntax)[0];
    label.layoutSizingHorizontal = 'FILL';
    label.textAutoResize = 'HEIGHT';
    const height = Math.max(44, Math.ceil(label.height + syntax.paddingTop + syntax.paddingBottom));
    for (const column of data) {
      if (column[i].height !== height) column[i].resize(column[i].width, height);
    }
  });
  setLabel(
    cols[cols.length - 1],
    [...new Set(rows.map((r) => r.variable.description).filter(Boolean))].join('\n') || '—',
  );
}

async function sync() {
  const all = await figma.variables.getLocalVariablesAsync();
  const variables = new Map(all.map((v) => [v.id, v]));
  const page = await figma.getNodeByIdAsync('6599:5086');
  if (!page || page.type !== 'PAGE') throw new Error('Открой Foundation – Core с таблицами ◉ TOKENS.');
  await page.loadAsync();
  const plans = [];
  const fonts = new Map();
  const icons = new Map();
  for (const target of targets) {
    const table = await figma.getNodeByIdAsync(target.id);
    const collection = await figma.variables.getVariableCollectionByIdAsync(
      'VariableCollectionId:' + target.collection,
    );
    if (!table || table.parent.id !== page.id || !collection)
      throw new Error('Не найдена таблица или коллекция ' + target.id);
    for (const node of labels(table)) {
      for (const font of node.getRangeAllFontNames(0, node.characters.length)) fonts.set(JSON.stringify(font), font);
    }
    const groups = new Map();
    for (const id of collection.variableIds) {
      const variable = variables.get(id);
      if (target.root && !variable.name.startsWith(target.root + '/')) continue;
      const parts = variable.name.split('/');
      const name = parts.pop();
      const path = parts.join('/') || collection.name;
      if (!groups.has(path)) groups.set(path, []);
      const values = [];
      for (const mode of collection.modes) {
        const value = variable.valuesByMode[mode.modeId];
        if (value && value.type === 'VARIABLE_ALIAS' && !variables.has(value.id)) {
          variables.set(value.id, await figma.variables.getVariableByIdAsync(value.id));
        }
        values.push(displayValue(value, variables));
      }
      groups.get(path).push({ variable, name, values });
    }
    const slot = table.children[1];
    if (!slot.children.length) throw new Error('В таблице отсутствует шаблон группы.');
    for (const group of slot.children) {
      const icon = columns(group).children[0].children[0].children[0].children[0].children[0];
      const type = { 'icon.16.number': 'FLOAT', 'icon.16.shape.text': 'STRING', 'icon.16.variable.color': 'COLOR' }[
        icon.name
      ];
      if (type && !icons.has(type)) icons.set(type, await icon.getMainComponentAsync());
    }
    plans.push({ table, collection, groups, slot });
  }
  await Promise.all([...fonts.values()].map((font) => figma.loadFontAsync(font)));
  let shift = 0;
  let total = 0;
  for (const { table, collection, groups, slot } of plans) {
    const titles = ['Name', ...collection.modes.map((m) => m.name), 'Code syntax', 'Description'];
    const header = table.children[0].children[0].children[0];
    const oldWidth = table.width;
    const columnWidth = header.children[0].width;
    const width = oldWidth + (titles.length - header.children.length) * columnWidth;
    table.x += shift;
    if (width !== oldWidth) table.resize(width, table.height);
    shift += width - oldWidth;
    modeColumns(header, collection.modes.length).forEach((cell, i) => setLabel(cell, titles[i]));
    const nodes = fit(slot, Math.max(groups.size, 1));
    nodes[0].visible = groups.size > 0;
    let i = 0;
    for (const [path, rows] of groups) {
      syncGroup(nodes[i++], path, rows, collection, icons);
      total += rows.length;
    }
  }
  return 'Обновлены три таблицы · переменных: ' + total;
}

sync()
  .then((message) => figma.closePlugin(message))
  .catch((error) => figma.closePlugin(error.message));
