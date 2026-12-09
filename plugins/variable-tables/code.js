/* global figma */
const PAGE_SIZE = 16;

async function readTables() {
  const [collections, variables] = await Promise.all([
    figma.variables.getLocalVariableCollectionsAsync(),
    figma.variables.getLocalVariablesAsync(),
  ]);
  const byId = new Map(variables.map((v) => [v.id, v]));
  const collectionNames = new Map(collections.map((c) => [c.id, c.name]));

  async function format(value) {
    if (value == null) return '—';
    if (typeof value !== 'object') return String(value);
    if ('opacity' in value && 'color' in value) return (await format(value.color)) + ' · ' + value.opacity + '%';
    if (value.type === 'VARIABLE_ALIAS') {
      if (!byId.has(value.id)) byId.set(value.id, await figma.variables.getVariableByIdAsync(value.id));
      const target = byId.get(value.id);
      if (!target) return 'Недоступный алиас · ' + value.id;
      if (!collectionNames.has(target.variableCollectionId)) {
        const owner = await figma.variables.getVariableCollectionByIdAsync(target.variableCollectionId);
        collectionNames.set(target.variableCollectionId, owner ? owner.name : '');
      }
      return [collectionNames.get(target.variableCollectionId), target.name].filter(Boolean).join(' › ');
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

  const index = [];
  const pages = new Map();
  for (const collection of collections) {
    const rows = [];
    for (const id of collection.variableIds) {
      const v = byId.get(id);
      if (!v) throw new Error('Не удалось прочитать переменную ' + id);
      const values = [];
      for (const mode of collection.modes) values.push(await format(v.valuesByMode[mode.modeId]));
      rows.push({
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
    index.push({
      id: collection.id,
      name: collection.name,
      modes: collection.modes.map((m) => m.name),
      count: rows.length,
    });
    for (let i = 0; i < rows.length; i += PAGE_SIZE)
      pages.set(collection.id + '/' + i / PAGE_SIZE, rows.slice(i, i + PAGE_SIZE));
  }
  return { index, pages };
}

const { AutoLayout, Text, h, useSyncedState, useSyncedMap, usePropertyMenu } = figma.widget;
const panel = '#262626',
  background = '#171717',
  ink = '#FAFAFA',
  muted = '#D4D4D4';

function label(value, props = {}) {
  return h(Text, Object.assign({ fontFamily: 'Inter', fontSize: 14, fill: ink }, props), value);
}

function button(title, onClick) {
  return h(
    AutoLayout,
    { padding: { vertical: 8, horizontal: 12 }, cornerRadius: 6, fill: panel, onClick },
    label(title),
  );
}

function tableRow(key, cells, widths, heading) {
  return h(
    AutoLayout,
    { key, direction: 'horizontal', padding: 12, spacing: 16, fill: heading ? panel : background },
    ...cells.map((v, i) =>
      label(v || '—', {
        key: String(i),
        width: widths[i],
        fill: heading ? muted : ink,
        fontWeight: heading ? 600 : 400,
      }),
    ),
  );
}

function VariableTables() {
  const [index, setIndex] = useSyncedState('collections', null);
  const pages = useSyncedMap('pages');
  const [selected, setSelected] = useSyncedState('selected', '');
  const positions = useSyncedMap('positions');

  async function refresh() {
    try {
      const snapshot = await readTables();
      for (const [key, rows] of snapshot.pages) {
        if (JSON.stringify(pages.get(key)) !== JSON.stringify(rows)) pages.set(key, rows);
      }
      for (const key of pages.keys()) if (!snapshot.pages.has(key)) pages.delete(key);
      setIndex(snapshot.index);
    } catch (error) {
      figma.notify('Не удалось обновить таблицы: ' + error.message, { error: true });
    }
  }
  figma.widget.useEffect(() => {
    if (index === null) figma.widget.waitForTask(refresh());
  });
  usePropertyMenu([{ itemType: 'action', propertyName: 'refresh', tooltip: 'Обновить все таблицы' }], refresh);

  const collections = index || [];
  const current = collections.find((c) => c.id === selected) || collections[0];
  const sidebar = h(
    AutoLayout,
    { direction: 'vertical', spacing: 2, width: 240 },
    ...collections.map((c) =>
      h(
        AutoLayout,
        {
          key: c.id,
          width: 'fill-parent',
          padding: 10,
          fill: c === current ? panel : background,
          onClick: () => setSelected(c.id),
        },
        label(c.name, { width: 'fill-parent' }),
        label(String(c.count), { fill: muted }),
      ),
    ),
  );
  const content = [];
  if (current) {
    const last = Math.max(0, Math.ceil(current.count / PAGE_SIZE) - 1);
    const page = Math.min(positions.get(current.id) || 0, last);
    const widths = [260, ...current.modes.map(() => 200), 320, 320];
    content.push(
      label(current.name, { fontSize: 24, fontWeight: 600 }),
      tableRow('header', ['Переменная', ...current.modes, 'Code Syntax', 'Описание'], widths, true),
    );
    for (const row of pages.get(current.id + '/' + page) || [])
      content.push(tableRow(row.id, [row.name, ...row.values, row.syntax, row.description], widths, false));
    if (last > 0) {
      const controls = [];
      if (page > 0) controls.push(button('Назад', () => positions.set(current.id, page - 1)));
      controls.push(label(page + 1 + ' / ' + (last + 1), { fill: muted }));
      if (page < last) controls.push(button('Далее', () => positions.set(current.id, page + 1)));
      content.push(h(AutoLayout, { spacing: 12, verticalAlignItems: 'center' }, ...controls));
    }
  } else if (index) content.push(label('В файле пока нет локальных коллекций.'));
  return h(
    AutoLayout,
    { name: 'Таблицы Variables', direction: 'vertical', padding: 24, spacing: 16, cornerRadius: 12, fill: background },
    h(
      AutoLayout,
      { spacing: 24, verticalAlignItems: 'center' },
      label('Variables', { fontSize: 28, fontWeight: 600 }),
      button('Обновить все таблицы', refresh),
    ),
    h(AutoLayout, { spacing: 24 }, sidebar, h(AutoLayout, { direction: 'vertical', spacing: 2 }, ...content)),
  );
}
figma.widget.register(VariableTables);
