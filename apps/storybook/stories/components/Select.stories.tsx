import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Select } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { fieldArgs, fieldTypes, frame, Form, type FieldArgs } from './fieldStory';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = FieldArgs & {
  value: string;
  iconLeft: boolean;
  clearable: boolean;
  showPlaceholder: boolean;
  placeholder: string;
  grouped: boolean;
  onChange: (value: string) => void;
};
const meta: Meta<Args> = {
  id: 'components-select',
  title: 'Components/Ввод данных/Select',
  tags: ['component'],
  parameters: componentParameters('Select'),
  args: {
    ...fieldArgs,
    value: 'Value',
    iconLeft: false,
    clearable: false,
    showPlaceholder: true,
    placeholder: 'Placeholder',
    grouped: false,
    onChange: fn(),
  },
  argTypes: {
    ...fieldTypes,
    value: field('Value'),
    iconLeft: field('Icon Left', true),
    clearable: field('Clearable', true),
    showPlaceholder: field('Show Placeholder', true),
    placeholder: { ...field('Placeholder'), if: { arg: 'showPlaceholder' } },
    grouped: field('Grouped', true),
    onChange: { table: { disable: true } },
  },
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
        startIcon={args.iconLeft ? <Icon name="default" size="3xs" /> : undefined}
        clearable={args.clearable}
        placeholder={args.showPlaceholder ? args.placeholder : undefined}
        options={[
          { label: args.value || 'Value', value: 'first', group: args.grouped ? 'Основные' : undefined },
          { label: 'Второй вариант', value: 'second', group: args.grouped ? 'Дополнительные' : undefined },
          {
            label: 'Недоступный вариант',
            value: 'third',
            group: args.grouped ? 'Дополнительные' : undefined,
            disabled: true,
          },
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
    if (args.clearable) {
      await userEvent.click(canvas.getByRole('button', { name: 'Очистить выбор' }));
      await expect(input).toHaveValue('');
      await expect(input).toHaveFocus();
    }
    input.form!.reset();
    await expect(input).toHaveValue(initial);
    input.blur();
  },
};
