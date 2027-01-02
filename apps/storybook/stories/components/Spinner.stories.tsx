import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Spinner, type SpinnerProps } from '@box-ui/react';
import { choiceSize, field } from './controls';
import { componentParameters } from './design';

type Args = Pick<SpinnerProps, 'size' | 'label'>;
const meta: Meta<Args> = {
  id: 'components-spinner',
  title: 'Components/Обратная связь/Spinner',
  tags: ['component'],
  parameters: componentParameters('Spinner'),
  args: { size: 'm', label: 'Загрузка' },
  argTypes: {
    size: choiceSize,
    label: {
      ...field('Label'),
      description: 'Доступное имя индикатора. Для декоративной дуги оставьте строку пустой.',
    },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Spinner',
  render: (args) => <Spinner {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    const spinner = canvasElement.querySelector<HTMLElement>('.box-spinner')!;
    if (args.label) await expect(canvas.getByRole('status', { name: args.label })).toBe(spinner);
    else await expect(spinner).toHaveAttribute('aria-hidden', 'true');
    await expect(spinner.offsetHeight).toBe(spinner.offsetWidth);
    await expect(getComputedStyle(spinner).animationName).toBe(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'box-button-spin',
    );
  },
};
