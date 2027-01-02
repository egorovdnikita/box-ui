import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Divider, type DividerProps } from '@box-ui/react';
import { variant } from './controls';
import { componentParameters } from './design';

type Args = Pick<DividerProps, 'orientation'>;
const meta: Meta<Args> = {
  id: 'components-divider',
  title: 'Components/Отображение данных/Divider',
  tags: ['component'],
  parameters: componentParameters('Divider'),
  args: { orientation: 'horizontal' },
  argTypes: { orientation: variant('Orientation', { horizontal: 'Horizontal', vertical: 'Vertical' }) },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Divider',
  render: ({ orientation }) => (
    <Divider
      orientation={orientation}
      style={orientation === 'vertical' ? { height: 'var(--size-max)' } : { width: 'min(264px, 100vw - 4rem)' }}
    />
  ),
  play: async ({ canvas, args }) => {
    const divider = canvas.getByRole('separator');
    await expect(divider).toHaveAttribute('aria-orientation', args.orientation);
    const { width, height } = divider.getBoundingClientRect();
    await expect(args.orientation === 'vertical' ? width : height).toBe(1);
    await expect(args.orientation === 'vertical' ? height : width).toBeGreaterThan(1);
  },
};
