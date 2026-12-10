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
