import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Counter, type CounterProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { componentParameters } from './design';

type Args = Pick<CounterProps, 'size' | 'status'> & { content: 'number' | 'dot'; value: number; label: string };
const meta: Meta<Args> = {
  id: 'components-counter',
  title: 'Components/Отображение данных/Counter',
  tags: ['component'],
  parameters: componentParameters('Counter'),
  args: { size: 'm', content: 'number', value: 8, status: 'negative', label: 'Новое' },
  argTypes: {
    size: choiceSize,
    content: variant('Content', { number: 'Number', dot: 'Dot' }),
    value: {
      name: 'Value',
      control: { type: 'number', min: 0, step: 1 },
      description: 'Значение больше 99 сокращается до 99+. Полное число доступно программе чтения с экрана.',
      if: { arg: 'content', eq: 'number' },
      table: { category: 'Variants' },
    },
    label: { ...field('Label'), if: { arg: 'content', eq: 'dot' } },
    status: mode('status'),
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Counter',
  render: ({ content, value, label, ...args }) =>
    content === 'dot' ? <Counter {...args} dot aria-label={label || 'Новое'} /> : <Counter {...args} value={value} />,
  play: async ({ args, canvas }) => {
    const number = Number.isFinite(args.value) ? Math.max(0, Math.trunc(args.value)) : 0;
    const dot = args.content === 'dot';
    const counter = canvas.getByRole('img', { name: dot ? args.label || 'Новое' : String(number) });
    await expect(counter).toHaveAttribute('data-status', args.status);
    if (!dot)
      await expect(counter).toHaveStyle({
        color: getComputedStyle(counter).getPropertyValue('--status-content-on-solid-default').trim(),
      });
    await expect(counter.textContent).toBe(dot ? '' : number > 99 ? '99+' : String(number));
    if (dot || number < 10) await expect(counter.offsetWidth).toBe(counter.offsetHeight);
  },
};
