import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Slider } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { controlArgs, controlTypes, Form, tabTo, type ControlArgs } from './fieldStory';

type Args = ControlArgs & { value: number; min: number; max: number; step: number; onChange: (value: number) => void };
const numeric = (name: string) => ({ ...field(name), control: { type: 'number' as const } });
const meta: Meta<Args> = {
  id: 'components-slider',
  title: 'Components/Управление/Slider',
  tags: ['component'],
  parameters: componentParameters('Slider'),
  args: { ...controlArgs, value: 50, min: 0, max: 100, step: 1, onChange: fn() },
  argTypes: {
    ...controlTypes,
    value: numeric('Value'),
    min: numeric('Min'),
    max: numeric('Max'),
    step: { ...numeric('Step'), control: { type: 'number', min: 0.01 } },
    onChange: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Slider',
  render: ({ value, onChange, ...args }) => (
    <Form>
      <Slider
        {...args}
        key={value}
        defaultValue={value}
        label="Label"
        name="level"
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('slider') as HTMLInputElement;
    if (!(await tabTo(input, userEvent))) return;
    const initial = input.value;
    // В userEvent нет реализации Home и End для range. Проверяем нативную нормализацию обеих границ.
    const setValue = (value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    setValue(input.min);
    await expect(input.valueAsNumber).toBe(Number(input.min));
    setValue(input.max);
    await expect(input.valueAsNumber).toBeLessThanOrEqual(Number(input.max));
    input.form!.reset();
    input.blur();
    await expect(input.value).toBe(initial);
  },
};
