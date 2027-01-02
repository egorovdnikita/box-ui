import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Card, type CardProps } from '@box-ui/react';
import { choiceSize, field, variant } from './controls';
import { componentParameters } from './design';

type Args = Pick<CardProps, 'size' | 'surface'> & { title: string; showDescription: boolean; description: string };
const meta: Meta<Args> = {
  id: 'components-card',
  title: 'Components/Card',
  tags: ['component'],
  parameters: componentParameters('Card'),
  args: { size: 'm', surface: 'raised', title: 'Title', showDescription: true, description: 'Description' },
  argTypes: {
    size: choiceSize,
    surface: variant('Surface', { raised: 'Raised', outline: 'Outline' }),
    title: field('Title'),
    showDescription: field('Show Description', true),
    description: { ...field('Description'), if: { arg: 'showDescription' } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Card',
  render: ({ showDescription, description, ...args }) => (
    <Card
      {...args}
      description={showDescription ? description : undefined}
      style={{ width: 'min(264px, 100vw - 4rem)' }}
    />
  ),
  play: async ({ args, canvasElement }) => {
    const card = canvasElement.querySelector('.box-card')!;
    await expect(card).toHaveAttribute('data-surface', args.surface);
    await expect(card.querySelector('.box-card__title')?.textContent).toBe(args.title);
    await expect(card.querySelector('.box-card__description')?.textContent).toBe(
      args.showDescription ? args.description : undefined,
    );
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
};
