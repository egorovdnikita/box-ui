import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Progress, type ProgressProps } from '@box-ui/react';
import { choiceSize, field } from './controls';
import { componentParameters } from './design';

type Args = Pick<ProgressProps, 'size' | 'value' | 'showLabel' | 'showValue' | 'label'>;
const meta: Meta<Args> = {
  id: 'components-progress',
  title: 'Components/Обратная связь/Progress',
  tags: ['component'],
  parameters: componentParameters('Progress'),
  args: { size: 'm', value: 60, showLabel: false, label: 'Label', showValue: false },
  argTypes: {
    size: choiceSize,
    value: { name: 'Value', control: { type: 'range', min: 0, max: 100, step: 1 }, table: { category: 'Variants' } },
    showLabel: field('Show Label', true),
    label: field('Label'),
    showValue: field('Show Value', true),
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Progress',
  render: ({ label, ...args }) => (
    <Progress {...args} label={label.trim() || 'Label'} style={{ width: 'min(264px, 100vw - 4rem)' }} />
  ),
  play: async ({ args, canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: args.label.trim() || 'Label' });
    const value = Math.min(100, Math.max(0, args.value));
    await expect(bar).toHaveAttribute('aria-valuenow', String(value));
    const track = bar.querySelector('.box-progress__track')!;
    await expect(
      track.firstElementChild!.getBoundingClientRect().width / track.getBoundingClientRect().width,
    ).toBeCloseTo(value / 100);
    await expect(bar.querySelector('.box-progress__value')?.textContent).toBe(
      args.showValue ? Math.round(value) + '%' : undefined,
    );
  },
};
