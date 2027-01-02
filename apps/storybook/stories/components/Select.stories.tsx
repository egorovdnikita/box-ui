import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Select } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { fieldArgs, fieldTypes, frame, Form, type FieldArgs } from './fieldStory';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = FieldArgs & { value: string; onChange: (value: string) => void };
const meta: Meta<Args> = {
  id: 'components-select',
  title: 'Components/Select',
  tags: ['component'],
  parameters: componentParameters('Select'),
  args: { ...fieldArgs, value: 'Value', onChange: fn() },
  argTypes: { ...fieldTypes, value: field('Value'), onChange: { table: { disable: true } } },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Select',
  render: (args) => (
    <Form>
      <Select
        {...frame(args)}
        key={args.content}
        name="choice"
        options={[
          { label: args.value || 'Value', value: 'first' },
          { label: 'Второй вариант', value: 'second' },
          { label: 'Недоступный вариант', value: 'third', disabled: true },
        ]}
        defaultValue={args.content === 'Filled' ? 'first' : ''}
        onChange={(event) => args.onChange(event.currentTarget.value)}
      />
    </Form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox') as HTMLSelectElement;
    await expect(input).toHaveAccessibleName(frame(args).label);
    await checkKeyboardFocus(input, userEvent, args.focus);
    if (input.disabled) return;
    const initial = input.value;
    await userEvent.selectOptions(input, 'second');
    await expect(input).toHaveValue('second');
    input.form!.reset();
    await expect(input).toHaveValue(initial);
    input.blur();
  },
};
