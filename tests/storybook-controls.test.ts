import { describe, expect, it } from 'vitest';
import { MODE_CONTROLS } from '../apps/storybook/.storybook/modes';

interface ComponentStory {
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

const stories = import.meta.glob<ComponentStory>('../apps/storybook/stories/components/**/*.stories.tsx', {
  eager: true,
  import: 'default',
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
