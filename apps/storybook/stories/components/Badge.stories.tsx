import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Badge, type BadgeProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { componentParameters } from './design';

type Args = Pick<BadgeProps, 'size' | 'status' | 'appearance'> & { content: 'label' | 'dot'; label: string };
const meta: Meta<Args> = {
  id: 'components-badge',
  title: 'Components/Badge',
  tags: ['component'],
  parameters: componentParameters('Badge'),
  args: { size: 'm', content: 'label', label: 'Label', status: 'information', appearance: 'soft' },
  argTypes: {
    size: choiceSize,
    content: variant('Content', { label: 'Label', dot: 'Dot' }),
    label: field('Label'),
    status: mode('status'),
    appearance: { ...mode('appearance'), if: { arg: 'content', eq: 'label' } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Badge',
  render: ({ content, label, ...args }) =>
    content === 'dot' ? (
      <Badge {...args} dot aria-label={label || 'Label'} />
    ) : (
      <Badge {...args}>{label || 'Label'}</Badge>
    ),
  play: async ({ canvas, canvasElement, args }) => {
    const badge = canvasElement.querySelector('.box-badge')!;
    await expect(badge).toHaveAttribute('data-status', args.status);
    if (args.content === 'dot') {
      await expect(canvas.getByRole('img', { name: args.label || 'Label' })).toBe(badge);
      await expect(badge.getBoundingClientRect().width).toBe(badge.getBoundingClientRect().height);
    } else {
      await expect(badge).toHaveAttribute('data-appearance', args.appearance);
      await expect(badge.textContent).toBe(args.label || 'Label');
    }
  },
};
