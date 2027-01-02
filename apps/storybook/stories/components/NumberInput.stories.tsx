import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { NumberInput } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { fieldArgs, fieldTypes, frame, type FieldArgs } from './fieldStory';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = FieldArgs & {
  value: number;
  min: number;
  max: number;
  step: number;
  readOnly: boolean;
  onChange: (value: string) => void;
};
const numeric = (name: string) => ({ ...field(name), control: { type: 'number' as const } });
const meta: Meta<Args> = {
  id: 'components-number-input',
  title: 'Components/Inputs/Number Input',
  tags: ['component'],
  parameters: componentParameters('Number Input'),
  args: { ...fieldArgs, content: 'Filled', value: 1, min: 0, max: 100, step: 1, readOnly: false, onChange: fn() },
  argTypes: {
    ...fieldTypes,
    value: { ...numeric('Value'), if: { arg: 'content', eq: 'Filled' } },
    min: numeric('Min'),
    max: numeric('Max'),
    step: { ...numeric('Step'), control: { type: 'number', min: 0.01 } },
    readOnly: field('Read Only', true),
    onChange: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Number Input',
  render: (args) => (
    <form onSubmit={(event) => event.preventDefault()}>
      <NumberInput
        {...frame(args)}
        key={[args.content, args.value].join('-')}
        name="quantity"
        min={args.min}
        max={Math.max(args.min, args.max)}
        step={args.step > 0 ? args.step : 1}
        readOnly={args.readOnly}
        defaultValue={args.content === 'Filled' ? args.value : ''}
        onChange={(event) => args.onChange(event.currentTarget.value)}
      />
    </form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton') as HTMLInputElement;
    const down = canvas.getByRole('button', { name: 'Уменьшить' }) as HTMLButtonElement;
    const up = canvas.getByRole('button', { name: 'Увеличить' }) as HTMLButtonElement;
    const field = input.closest('.box-input__field')!;
    const bounds = field.getBoundingClientRect();
    const left = down.getBoundingClientRect();
    const right = up.getBoundingClientRect();
    await expect(left).toMatchObject({ height: bounds.height, width: bounds.height, top: bounds.top });
    await expect(right).toMatchObject({ height: bounds.height, width: bounds.height, top: bounds.top });
    await expect(bounds.width).toBe(88);
    await expect(bounds.left - left.right).toBe(2);
    await expect(right.left - bounds.right).toBe(2);
    await expect(getComputedStyle(input).textAlign).toBe('center');
    await expect(getComputedStyle(field.querySelector('.box-input__label')!).textAlign).toBe('center');
    if (!down.disabled) {
      await userEvent.tab();
      await expect(down).toHaveFocus();
      await expect(getComputedStyle(down).outlineStyle).toBe('solid');
    }
    await checkKeyboardFocus(input, userEvent, args.focus);
    await expect(input).toHaveAccessibleName(frame(args).label);
    if (input.disabled || input.readOnly) {
      await expect(down).toBeDisabled();
      await expect(up).toBeDisabled();
      return;
    }
    const before = input.value;
    const reference = input.cloneNode() as HTMLInputElement;
    for (const button of [up, down]) {
      if (button.disabled) continue;
      reference.value = input.value;
      if (button === up) reference.stepUp();
      else reference.stepDown();
      await userEvent.click(button);
      await expect(input.value).toBe(reference.value);
    }
    await userEvent.clear(input);
    await expect(input.value).toBe('');
    await expect(field.getBoundingClientRect().width).toBe(88);
    await userEvent.type(input, '12345678');
    await expect(input).toHaveValue(12345678);
    await expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth);
    await expect(field.getBoundingClientRect().width).toBe(88);
    await userEvent.clear(input);
    await userEvent.type(input, String(args.min));
    await expect(down).toBeDisabled();
    await userEvent.clear(input);
    await userEvent.type(input, String(Math.max(args.min, args.max)));
    await expect(up).toBeDisabled();
    input.form!.reset();
    await expect(input.value).toBe(before);
    input.blur();
  },
};
