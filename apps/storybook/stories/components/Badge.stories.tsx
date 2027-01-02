import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Badge, type BadgeProps } from '@box-ui/react';
import { choiceSize, field, mode } from './controls';
import { componentParameters } from './design';

type Args = Pick<BadgeProps, 'size' | 'status' | 'appearance'> & { label: string };
const meta: Meta<Args> = {
  id: 'components-badge',
  title: 'Components/Отображение данных/Badge',
  tags: ['component'],
  parameters: componentParameters('Badge'),
  args: { size: 'm', label: 'Label', status: 'information', appearance: 'soft' },
  argTypes: {
    size: choiceSize,
    label: field('Label'),
    status: mode('status'),
    appearance: mode('appearance'),
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Badge',
  render: ({ label, ...args }) => <Badge {...args}>{label || 'Label'}</Badge>,
  play: async ({ canvasElement, args }) => {
    const badge = canvasElement.querySelector('.box-badge')!;
    await expect(badge).toHaveAttribute('data-status', args.status);
    await expect(badge).toHaveAttribute('data-appearance', args.appearance);
    await expect(badge.textContent).toBe(args.label || 'Label');
  },
};
