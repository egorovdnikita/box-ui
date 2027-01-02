import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Input, type InputProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<
  InputProps,
  | 'size'
  | 'position'
  | 'state'
  | 'readOnly'
  | 'focus'
  | 'appearance'
  | 'type'
  | 'required'
  | 'showCounter'
  | 'clearable'
  | 'passwordToggle'
> & {
  content: 'Empty' | 'Editing' | 'Filled';
  showPlaceholder: boolean;
  showPrefix: boolean;
  prefixText: string;
  showSuffix: boolean;
  suffixText: string;
  limit: boolean;
  maxLength: number;
  validation: 'Default' | 'Error';
  showLabel: boolean;
  label: string;
  placeholder: string;
  value: string;
  iconLeft: boolean;
  iconRight: boolean;
  description: boolean;
  descriptionText: string;
  errorText: string;
  onChange: (value: string) => void;
};

const meta: Meta<Args> = {
  id: 'components-input',
  title: 'Components/Ввод данных/Input',
  tags: ['component'],
  parameters: {
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
    controls: { disable: false, sort: 'none', expanded: false },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15778-367',
    },
  },
  args: {
    size: 'm',
    validation: 'Default',
    content: 'Empty',
    type: 'text',
    showLabel: true,
    label: 'Label',
    required: false,
    showPlaceholder: true,
    placeholder: 'Placeholder',
    value: 'Value',
    iconLeft: false,
    iconRight: false,
    showPrefix: false,
    prefixText: 'Prefix',
    showSuffix: false,
    suffixText: 'Suffix',
    clearable: false,
    passwordToggle: true,
    description: false,
    descriptionText: 'Description',
    errorText: 'Error',
    showCounter: false,
    limit: false,
    maxLength: 100,
    focus: false,
    readOnly: false,
    appearance: 'solid',
    state: 'default',
    position: 'single',
    onChange: fn(),
  },
  argTypes: {
    size: choiceSize,
    validation: variant('Validation', { Default: 'Default', Error: 'Error' }),
    content: {
      ...variant('Content', { Empty: 'Empty', Editing: 'Editing', Filled: 'Filled' }),
      description: 'Начальное заполнение поля. Текст можно менять прямо на холсте.',
    },
    type: variant('Input Type', {
      text: 'Text',
      email: 'Email',
      tel: 'Tel',
      url: 'URL',
      password: 'Password',
      search: 'Search',
    }),
    required: field('Required', true),
    showLabel: field('Show Label', true),
    label: field('Label'),
    showPlaceholder: field('Show Placeholder', true),
    placeholder: { ...field('Placeholder'), if: { arg: 'showPlaceholder' } },
    showPrefix: field('Show Prefix', true),
    prefixText: { ...field('Prefix'), if: { arg: 'showPrefix' } },
    showSuffix: field('Show Suffix', true),
    suffixText: { ...field('Suffix'), if: { arg: 'showSuffix' } },
    clearable: field('Clearable', true),
    passwordToggle: { ...field('Password Toggle', true), if: { arg: 'type', eq: 'password' } },
    showCounter: field('Show Counter', true),
    limit: field('Limit', true),
    maxLength: {
      name: 'Max Length',
      control: { type: 'number', min: 1, step: 1 },
      if: { arg: 'limit' },
      table: { category: 'Variants' },
    },
    value: { ...field('Value'), if: { arg: 'content', eq: 'Filled' } },
    iconLeft: field('Icon Left', true),
    iconRight: field('Icon Right', true),
    description: field('Description', true),
    descriptionText: { ...field('Description Text'), if: { arg: 'description' } },
    errorText: { ...field('Error Text'), if: { arg: 'validation', eq: 'Error' } },
    focus: field('Focus', true),
    readOnly: field('Read Only', true),
    appearance: mode('appearance'),
    state: mode('state'),
    position: mode('position'),
    onChange: { table: { disable: true } },
  },
};
export default meta;

const playing = new WeakSet<HTMLElement>();
// Печать не попадает в URL. При смене оформления сохраняем введённое значение.
function Example({ config, canvasElement }: { config: Args; canvasElement: HTMLElement }) {
  const {
    content,
    value,
    validation,
    showLabel,
    label,
    showPlaceholder,
    placeholder,
    iconLeft,
    iconRight,
    showPrefix,
    prefixText,
    showSuffix,
    suffixText,
    limit,
    maxLength,
    description,
    descriptionText,
    errorText,
    onChange,
    focus,
    ...args
  } = config;
  const [draft, setDraft] = useState(content === 'Filled' ? value : '');
  const name = label.trim() || 'Label';
  return (
    <div style={{ width: 'min(320px, 100vw - 4rem)' }}>
      <Input
        {...args}
        {...(showLabel ? { label: name } : { 'aria-label': name })}
        value={draft}
        focus={focus || content === 'Editing'}
        prefixText={showPrefix ? prefixText : undefined}
        suffixText={showSuffix ? suffixText : undefined}
        maxLength={limit ? Math.max(1, Math.floor(maxLength || 1)) : undefined}
        placeholder={showPlaceholder ? placeholder : undefined}
        description={description ? descriptionText : undefined}
        error={validation === 'Error' ? errorText || 'Error' : undefined}
        startIcon={iconLeft ? <Icon name="default" /> : undefined}
        endIcon={iconRight ? <Icon name="default" /> : undefined}
        onChange={(e) => {
          const text = e.currentTarget.value;
          setDraft(text);
          if (!playing.has(canvasElement) && args.type !== 'password') onChange(text);
        }}
      />
    </div>
  );
}

export const Variants: StoryObj<Args> = {
  name: 'Input',
  render: (args, { canvasElement }) => (
    <Example key={JSON.stringify([args.content, args.value, args.type])} config={args} canvasElement={canvasElement} />
  ),
  play: async ({ args, canvas, canvasElement, globals, userEvent }) => {
    const input = canvasElement.querySelector('input')!;
    await expect(input).toHaveAccessibleName(args.label.trim() || 'Label');
    const initial = args.content === 'Filled' ? args.value : '';
    const preview = !!args.focus || args.content === 'Editing';
    const caption = canvasElement.querySelector('.box-input__label');
    const checkLabel = async (up: boolean) => {
      if (!caption) return;
      await waitFor(() => expect(getComputedStyle(caption).fontSize).toBe(up ? '12px' : '14px'));
    };
    await expect(input).toHaveValue(initial);
    await expect(input.ownerDocument.documentElement.dataset.device).toBe(globals.device);
    if (args.state === 'disabled') {
      await expect(input).toBeDisabled();
      return;
    }
    await checkLabel(preview || !!initial);
    await checkKeyboardFocus(input, userEvent, preview);
    if (args.validation === 'Error') await expect(input).toBeInvalid();
    playing.add(canvasElement);
    try {
      await userEvent.click(input);
      await checkLabel(true);
      if (args.type === 'password' && args.passwordToggle) {
        await userEvent.click(canvas.getByRole('button', { name: 'Показать пароль' }));
        await expect(input.type).toBe('text');
        await userEvent.click(canvas.getByRole('button', { name: 'Скрыть пароль' }));
        await expect(input.type).toBe('password');
      }
      if (args.type !== 'email') input.select();
      if (args.readOnly) {
        await userEvent.keyboard('A');
        await expect(input).toHaveValue(initial);
        return;
      }
      if (initial) await userEvent.clear(input);
      await userEvent.keyboard('A');
      await expect(input).toHaveValue('A');
      input.blur();
      await checkLabel(true);
      if (args.clearable) await userEvent.click(canvas.getByRole('button', { name: 'Очистить поле' }));
      else await userEvent.clear(input);
      await expect(input).toHaveValue('');
      await expect(input).toHaveFocus();
      await checkLabel(true);
      input.blur();
      await checkLabel(preview);
    } finally {
      if (input.value !== initial) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, initial);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      input.blur();
      playing.delete(canvasElement);
    }
  },
};
