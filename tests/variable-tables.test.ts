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
