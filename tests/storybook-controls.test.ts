import componentGroups from '../apps/storybook/stories/components/groups.json';
import { describe, expect, it } from 'vitest';
import { MODE_CONTROLS } from '../apps/storybook/.storybook/modes';

type Design = { type: string; url: string; name?: string };
interface ComponentStory {
  id: string;
  tags: string[];
  parameters: { design: Design | Design[] };
  title: string;
  args: Record<string, unknown>;
  argTypes: Record<
    string,
    {
      options?: string[];
      control?: string | { labels?: Record<string, string> };
    }
  >;
}

const stories = import.meta.glob<ComponentStory>(
  [
    '../apps/storybook/stories/components/**/*.stories.tsx',
    '!../apps/storybook/stories/components/Catalog.stories.tsx',
  ],
  {
    eager: true,
    import: 'default',
  },
);

it('у каждого компонента своя история и собственный узел Design', () => {
  const links = new Set<string>();
  const ids = new Set<string>();
  for (const { id, title, tags, parameters } of Object.values(stories)) {
    expect(tags).toContain('component');
    expect(id).toBe('components-' + title.split('/').at(-1)!.toLowerCase().replaceAll(' ', '-'));
    expect(ids.has(id)).toBe(false);
    ids.add(id);
    const designs = [parameters.design].flat();
    expect(designs.length).toBeGreaterThan(0);
    if (designs.length === 1) expect(designs[0].name, title).toBeUndefined();
    if (id === 'components-alert' || id === 'components-toast') {
      expect(designs.map((design) => design.name)).toEqual(['Neutral', 'Status']);
    }
    for (const { type, url } of designs) {
      expect(type).toBe('figma');
      const node = new URL(url).searchParams.get('node-id')!;
      expect(node).toMatch(/^\d+-\d+$/);
      expect(links.has(node), title).toBe(false);
      links.add(node);
    }
  }
});

it('группы каталога совпадают с боковой панелью, а имена отсортированы внутри групп', () => {
  const names = Object.entries(componentGroups).flatMap(([group, items]) => {
    expect([...items]).toEqual([...items].sort((a, b) => a.localeCompare(b, 'en')));
    return items.map((name) => 'Components/' + group + '/' + name);
  });
  expect(names.sort()).toEqual(
    Object.values(stories)
      .map((s) => s.title)
      .sort(),
  );
});

for (const { title, args, argTypes } of Object.values(stories)) {
  describe(title, () => {
    it('оставляет общие моды в тулбаре', () => {
      for (const { id } of MODE_CONTROLS.filter((mode) => mode.group === 'main')) {
        expect(args).not.toHaveProperty(id);
        expect(argTypes).not.toHaveProperty(id);
      }
    });

    it('показывает размеры от большего к меньшему, как в матрицах Figma', () => {
      const sizes = argTypes.size?.options;
      if (!sizes) return;
      const order = ['xxl', 'xl', 'l', 'm', 's', 'xs', 'xxs'];
      expect(sizes).toEqual(order.filter((value) => sizes.includes(value)));
    });

    it('показывает подписи Figma для всех переключателей', () => {
      for (const [key, { control, options }] of Object.entries(argTypes)) {
        if (!options) continue;
        const labels = typeof control === 'object' ? control.labels : undefined;
        const titles = options.map((value) => labels?.[value] ?? value);
        const mode = MODE_CONTROLS.find(({ id }) => id === key);
        if (mode) expect(titles).toEqual(mode.items.map(({ title }) => title));
        if (key === 'size') expect(titles).toEqual(options.map((value) => value.toUpperCase()));
        for (const text of titles) expect(text, key).toMatch(/^\p{Lu}/u);
      }
    });
  });
}
