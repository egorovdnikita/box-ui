import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';

it('восстанавливает Description старой таблицы и игнорирует сохранённую ширину Code syntax', async () => {
  const table = {
    id: 'collection',
    name: 'Цвет',
    blocks: 1,
    modes: [],
    nameWidth: 400,
    syntaxWidth: 1131,
    theme: { inset: 12, body: {}, caption: {}, ink: '#fff' },
  };
  const row = { id: 'v', name: 'color/red', type: 'BOOLEAN', values: [], syntax: ['var(--color-red)'] };
  const blocks = new Map([['0', [row]]]);
  const tasks: Promise<void>[] = [];
  type Element = { props: { width?: number }; children: (Element | string)[] };
  let render!: () => Element;
  const description = 'Цвет для выделения ошибки.';
  const figma = {
    variables: { getLocalVariablesAsync: async () => [{ id: 'v', variableCollectionId: table.id, description }] },
    widget: {
      register: (fn: typeof render) => {
        render = fn;
      },
      h: (_: unknown, props: Element['props'], ...children: Element['children']) => ({ props, children }),
      useWidgetId: () => 'widget',
      usePropertyMenu: () => {},
      useSyncedState: () => [table],
      useSyncedMap: () => ({
        keys: () => [...blocks.keys()],
        get: blocks.get.bind(blocks),
        set: blocks.set.bind(blocks),
      }),
      useEffect: (effect: () => void) => effect(),
      waitForTask: (task: Promise<void>) => tasks.push(task),
    },
  };
  runInNewContext(readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8'), { figma });
  render();
  await Promise.all(tasks);
  const tree = render();
  const header = tree.children[0] as Element;
  expect((header.children[1] as Element).props.width).toBe(400);
  expect(JSON.stringify(tree)).toContain(description);
  expect(JSON.stringify(tree)).not.toContain('1131');
});

it('объединяет именованную шкалу примитивов и оставляет построчный Web у Brand и System', () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  const rows = ['thin', 'regular', 'bold'].map((weight) => {
    const suffix = weight[0].toUpperCase() + weight.slice(1);
    return {
      name: 'typography/font-weight/' + weight,
      syntax: ['var(--font-weight-' + weight + ')', 'fontWeight' + suffix, 'Typography.fontWeight' + suffix],
    };
  });
  const context = { figma: { widget: { register() {} } }, rows };
  const runs = (id: string) =>
    runInNewContext(source + '\nsyntaxRuns(rows, ' + JSON.stringify(id) + ')', { ...context });
  expect(runs('VariableCollectionId:7101:11365')[0].codes).toEqual([
    'var(--font-weight-*)',
    'fontWeight*',
    'Typography.fontWeight*',
  ]);
  for (const id of ['VariableCollectionId:6564:14', 'VariableCollectionId:6566:2'])
    expect(runs(id)).toEqual([{ rows, codes: null }]);
});

it('обновляет выбранный экземпляр отдельно, а все экземпляры — на всех страницах', async () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  const writes: string[] = [];
  let loads = 0;
  const node = (id: string) => ({
    id,
    widgetId: 'tables',
    parent: { id: 'page' },
    getPluginData: () => 'collection',
    resolvedVariableModes: {},
    setWidgetSyncedState: () => writes.push(id),
  });
  const first = node('first'),
    copy = node('copy'),
    otherPage = node('otherPage');
  const figma = {
    widget: { register() {} },
    loadAllPagesAsync: async () => {
      loads++;
    },
    root: {
      children: [
        {
          loadAsync: async () => {
            loads++;
          },
          findWidgetNodesByWidgetId: () => [first, copy],
        },
        {
          loadAsync: async () => {
            loads++;
          },
          findWidgetNodesByWidgetId: () => [otherPage],
        },
      ],
    },
  };
  const invoke = (scope: string) =>
    runInNewContext(
      source + '\nreadTables=async()=>[{id:"collection",rows:[]}];refreshExisting(first,scope,updateCurrent)',
      { figma, first, scope, updateCurrent: () => writes.push(first.id) },
    );
  await invoke('one');
  expect(writes).toEqual(['first']);
  expect(loads).toBe(0);
  writes.length = 0;
  await invoke('file');
  expect(writes).toEqual(['first', 'copy', 'otherPage']);
  expect(loads).toBe(2);
});

it('строит таблицу с двумя модами без коллекций и стилей Box UI', async () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  const collection = {
    name: 'Палитра',
    id: 'other',
    variableIds: ['brand', 'action', 'enabled'],
    modes: [
      { modeId: 'a', name: 'День' },
      { modeId: 'b', name: 'Ночь' },
    ],
  };
  const alias = { type: 'VARIABLE_ALIAS', id: 'brand' };
  const variables = [
    {
      id: 'brand',
      name: 'color/brand',
      resolvedType: 'COLOR',
      valuesByMode: { a: { r: 1, g: 0, b: 0 }, b: { r: 0, g: 0, b: 1 } },
    },
    { id: 'action', name: 'color/action', resolvedType: 'COLOR', valuesByMode: { a: alias, b: alias } },
    { id: 'enabled', name: 'enabled', resolvedType: 'BOOLEAN', valuesByMode: { a: true, b: false } },
  ].map((v) => ({ ...v, variableCollectionId: 'other', description: '', codeSyntax: {} }));
  let removed = false;
  const loaded = new Set<string>();
  const figma = {
    widget: { register() {} },
    variables: {
      getLocalVariableCollectionsAsync: async () => [collection],
      getLocalVariablesAsync: async () => variables,
    },
    getLocalTextStylesAsync: async () => [],
    listAvailableFontsAsync: async () => [{ fontName: { family: 'Inter', style: 'Medium' } }],
    loadFontAsync: async (font: { style: string }) => {
      loaded.add(font.style);
    },
    createText: () => ({
      fontName: { family: 'Inter', style: 'Regular' },
      set textAutoResize(_value: string) {
        if (!loaded.has('Regular')) throw new Error('Inter Regular не загружен до изменения textAutoResize');
      },
      width: 90,
      remove: () => {
        removed = true;
      },
    }),
  };
  const [table] = await runInNewContext(source + '\nreadTables({},new Map())', { figma });
  expect(removed).toBe(true);
  expect([...loaded]).toEqual(['Regular', 'Medium']);
  expect(table.theme).toMatchObject({ page: '#0a0a0a', cell: '#171717', body: { fontFamily: 'Inter', fontSize: 14 } });
  expect(table.modeWidths).toEqual([400, 400]);
  expect(table.rows[0].values).toEqual(['FF0000', '0000FF']);
  expect(table.rows[1].values).toEqual(['color/brand', 'color/brand']);
  expect(table.rows[1].swatches).toEqual(table.rows[0].swatches);
  expect(table.rows[2].values).toEqual(['true', 'false']);
});

it('сохраняет тему экземпляра Box UI и переключается на встроенную при отсутствии стиля', () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  const consumer = { color: { r: 1, g: 1, b: 1, a: 1 } };
  const vars = {
    has: () => true,
    get: (key: string) => ({
      resolveForConsumer: (node: typeof consumer) =>
        key.includes('surface/') ? { resolvedType: 'COLOR', value: node.color } : { resolvedType: 'FLOAT', value: 10 },
    }),
  };
  const styles = ['Body/M/Medium', 'Caption/L/Medium'].map((name) => ({
    name,
    fontName: { family: 'Inter Tight' },
    fontSize: 15,
    lineHeight: { unit: 'PIXELS', value: 20 },
    letterSpacing: { unit: 'PIXELS', value: 0 },
  }));
  const theme = () =>
    runInNewContext(source + '\ntableTheme(consumer,vars,styles,new Map())', {
      figma: { widget: { register() {} } },
      vars,
      styles,
      consumer,
    });
  expect(theme()).toMatchObject({ page: '#ffffffff', gap: 10, body: { fontFamily: 'Inter Tight' } });
  styles.pop();
  expect(theme()).toMatchObject({ page: '#0a0a0a', gap: 8, body: { fontFamily: 'Inter' } });
});

it('в пустом файле подсказывает, как создать таблицы, и разрешает повторить запуск', async () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  let state: unknown = null;
  let render!: () => { props: { onClick: () => Promise<void> } };
  let pending: Promise<void> | undefined;
  const figma = {
    getNodeByIdAsync: async () => ({ getPluginData: () => '', setPluginData() {} }),
    root: { children: [] },
    variables: { getLocalVariableCollectionsAsync: async () => [] },
    widget: {
      register: (fn: typeof render) => {
        render = fn;
      },
      useWidgetId: () => 'widget',
      usePropertyMenu() {},
      useSyncedState: () => [
        state,
        (next: unknown) => {
          state = next;
        },
      ],
      useSyncedMap: () => new Map(),
      useEffect: (fn: () => void) => fn(),
      waitForTask: (task: Promise<void>) => {
        pending = task;
      },
      h: (_: unknown, props: unknown, ...children: unknown[]) => ({ props, children }),
    },
  };
  runInNewContext(source, { figma });
  render();
  await pending;
  expect(state).toEqual({ empty: true });
  const launcher = render();
  expect(JSON.stringify(launcher)).toContain('Добавьте локальные переменные');
  await launcher.props.onClick();
  expect(state).toEqual({ empty: true });
});

it('при повторной вставке обновляет готовые таблицы без удаления активного виджета и клонирования', async () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  const writes: unknown[] = [];
  const launcher = {
    id: 'new',
    widgetId: 'tables',
    getPluginData: () => '',
    setPluginData() {},
    widgetSyncedState: {},
  };
  const existing = {
    id: 'existing',
    getPluginData: () => 'palette',
    setWidgetSyncedState: () => writes.push('updated'),
  };
  let task!: Promise<void>;
  const figma = {
    getNodeByIdAsync: async () => launcher,
    root: { children: [{ loadAsync: async () => {}, findWidgetNodesByWidgetId: () => [launcher, existing] }] },
    variables: { getLocalVariableCollectionsAsync: async () => [{ id: 'palette' }] },
    widget: {
      register() {},
      useWidgetId: () => launcher.id,
      usePropertyMenu() {},
      useSyncedState: () => [null, (state: unknown) => writes.push(state)],
      useSyncedMap: () => new Map(),
      useEffect: (fn: () => void) => fn(),
      waitForTask: (p: Promise<void>) => {
        task = p;
      },
      h() {},
    },
  };
  runInNewContext(source + '\nreadTables=async()=>[{id:"palette",rows:[]}];VariableTables()', { figma });
  await task;
  expect(writes).toEqual(['updated', { empty: false }]);
});

it('объединяет Description шкал скругления Box UI при добавлении ступеней, сохраняя описания Variables', () => {
  const source = readFileSync(new URL('../plugins/variable-tables/code.js', import.meta.url), 'utf8');
  const meta = JSON.parse(readFileSync(new URL('../tokens/figma/meta.json', import.meta.url), 'utf8'));
  const figma = {
    widget: { register() {}, h: (_: unknown, props: unknown, ...children: unknown[]) => ({ props, children }) },
  };
  for (const [key, id, path] of [
    ['brand-rounding', '6564:2', 'rounding'],
    ['sys-responsive', '6566:2', 'rounding/base'],
    ['sys-position', '11776:1373', 'rounding/compact'],
  ]) {
    const data = meta[key];
    const rows = data.v
      .filter(([name]: [string]) => name.startsWith(path + '/'))
      .map(([name, , index]: [string, string, number]) => ({
        name,
        description: data.d[index],
        type: 'FLOAT',
        values: [],
        syntax: ['var(--test)'],
      }));
    const table = {
      id: 'VariableCollectionId:' + id,
      name: key,
      blocks: 1,
      modes: [],
      nameWidth: 400,
      theme: { inset: 12, body: {}, caption: {} },
    };
    const original = JSON.stringify(rows);
    const render = () =>
      runInNewContext(source + '\nrenderTable(table, blocks).children[1].children[1].children.at(-1)', {
        figma,
        table,
        blocks: new Map([['0', rows]]),
      });
    const column = render();
    expect(column.props.height).toBe(rows.length * 45 - 1);
    expect(column.children).toHaveLength(1);
    expect(JSON.stringify(rows)).toEqual(original);
    rows.push({ ...rows[0], name: path + '/next', description: 'Новая ступень.' });
    expect(render().props.height).toBe(rows.length * 45 - 1);
    table.id = 'VariableCollectionId:other';
    expect(render().children).toHaveLength(rows.length);
  }
});
