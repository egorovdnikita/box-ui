import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { NumberInput } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { fieldArgs, fieldTypes, frame, Form, type FieldArgs } from './fieldStory';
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
  title: 'Components/Number Input',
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
    <Form>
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
    </Form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton') as HTMLInputElement;
    await checkKeyboardFocus(input, userEvent, args.focus);
    await expect(input).toHaveAccessibleName(frame(args).label);
    const up = canvas.getByRole('button', { name: 'Увеличить' });
    if (input.disabled || input.readOnly) {
      await expect(up).toBeDisabled();
      return;
    }
    const before = input.value;
    if (!up.hasAttribute('disabled')) {
      const reference = input.cloneNode() as HTMLInputElement;
      reference.value = input.value;
      reference.stepUp();
      await userEvent.click(up);
      await expect(input.value).toBe(reference.value);
    }
    input.form!.reset();
    await expect(input.value).toBe(before);
    up.blur();
  },
};
