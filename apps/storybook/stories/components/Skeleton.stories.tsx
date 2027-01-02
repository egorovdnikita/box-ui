import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Skeleton, type SkeletonProps } from '@box-ui/react';
import { field, variant } from './controls';
import { componentParameters } from './design';

type Args = Pick<SkeletonProps, 'shape' | 'animated'>;
const meta: Meta<Args> = {
  id: 'components-skeleton',
  title: 'Components/Обратная связь/Skeleton',
  tags: ['component'],
  parameters: componentParameters('Skeleton'),
  args: { shape: 'line', animated: true },
  argTypes: {
    shape: variant('Shape', { line: 'Line', circle: 'Circle', block: 'Block' }),
    animated: field('Animated', true),
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Skeleton',
  render: (args) => (
    <Skeleton {...args} style={args.shape === 'circle' ? undefined : { width: 'min(264px, 100vw - 4rem)' }} />
  ),
  play: async ({ args, canvasElement }) => {
    const skeleton = canvasElement.querySelector<HTMLElement>('.box-skeleton')!;
    await expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    await expect(skeleton).toHaveAttribute('data-shape', args.shape);
    if (args.shape === 'circle') await expect(skeleton.offsetHeight).toBe(skeleton.offsetWidth);
    const moving = args.animated && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    await expect(getComputedStyle(skeleton).animationName).toBe(moving ? 'box-skeleton-pulse' : 'none');
  },
};
