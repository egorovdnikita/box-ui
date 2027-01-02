import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Breadcrumbs } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode } from './controls';
import { composition, compositionTypes, labelsFor, type Composition } from './navigationStory';

type Args = Composition & { onAction: (href: string) => void };
const meta: Meta<Args> = {
  id: 'components-breadcrumbs',
  title: 'Components/Navigation/Breadcrumbs',
  tags: ['component'],
  parameters: componentParameters('Breadcrumbs'),
  args: { ...composition, onAction: fn() },
  argTypes: {
    size: choiceSize,
    ...compositionTypes,
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Breadcrumbs',
  render: (args) => (
    <Breadcrumbs
      size={args.size}
      focus={args.focus}
      state={args.state}
      items={labelsFor(args).map((label, i) => ({ label, href: '#section-' + (i + 1) }))}
      onNavigate={(href, e) => {
        e.preventDefault();
        args.onAction(href);
      }}
    />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const links = canvas.queryAllByRole('link');
    const labels = labelsFor(args);
    await expect(links).toHaveLength(labels.length - 1);
    const current = canvas.getByRole('navigation').querySelector<HTMLElement>('[aria-current="page"]')!;
    await expect(current).toHaveTextContent(labels[labels.length - 1]);
    if (!links.length) return;
    if (args.state === 'disabled') {
      for (const link of links) await expect(link).not.toHaveAttribute('href');
      return;
    }
    if (args.state === 'default' && !links[0].matches(':hover'))
      await expect(getComputedStyle(links[0]).color).not.toBe(getComputedStyle(current).color);
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await expect(getComputedStyle(links[0]).outlineStyle).toBe('solid');
    if (links.length > 1) await userEvent.tab();
    const index = Math.min(links.length - 1, 1);
    await expect(links[index]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith('#section-' + (index + 1));
    links[index].blur();
  },
};
