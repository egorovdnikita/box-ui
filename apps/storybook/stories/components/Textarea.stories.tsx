import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Textarea, type TextareaProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<
  TextareaProps,
  | 'size'
  | 'position'
  | 'state'
  | 'readOnly'
  | 'focus'
  | 'appearance'
  | 'rows'
  | 'autoGrow'
  | 'maxRows'
  | 'required'
  | 'showCounter'
  | 'clearable'
> & {
  content: 'Empty' | 'Editing' | 'Filled';
  showPlaceholder: boolean;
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
  id: 'components-textarea',
  title: 'Components/Ввод данных/Textarea',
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
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15843-1394',
    },
  },
  args: {
    size: 'm',
    validation: 'Default',
    content: 'Empty',
    rows: 3,
    autoGrow: true,
    maxRows: 8,
    showLabel: true,
    label: 'Label',
    required: false,
    showPlaceholder: true,
    placeholder: 'Placeholder',
    value: 'Value',
    iconLeft: false,
    iconRight: false,
    clearable: false,
    description: false,
    descriptionText: 'Description',
    errorText: 'Error',
    showCounter: false,
    limit: false,
    maxLength: 500,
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
    rows: {
      name: 'Rows',
      control: { type: 'number', min: 1, step: 1 },
      description: 'Минимум видимых строк. При выключенном Auto Grow задаёт фиксированную высоту.',
      table: { category: 'Variants' },
    },
    autoGrow: field('Auto Grow', true),
    maxRows: {
      name: 'Max Rows',
      control: { type: 'number', min: 1, step: 1 },
      if: { arg: 'autoGrow' },
      description: 'После последней видимой строки текст прокручивается внутри поля.',
      table: { category: 'Variants' },
    },
    required: field('Required', true),
    showLabel: field('Show Label', true),
    label: field('Label'),
    showPlaceholder: field('Show Placeholder', true),
    placeholder: { ...field('Placeholder'), if: { arg: 'showPlaceholder' } },
    clearable: field('Clearable', true),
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
      <Textarea
        {...args}
        {...(showLabel ? { label: name } : { 'aria-label': name })}
        value={draft}
        focus={focus || content === 'Editing'}
        maxLength={limit ? Math.max(1, Math.floor(maxLength || 1)) : undefined}
        placeholder={showPlaceholder ? placeholder : undefined}
        description={description ? descriptionText : undefined}
        error={validation === 'Error' ? errorText || 'Error' : undefined}
        startIcon={iconLeft ? <Icon name="default" /> : undefined}
        endIcon={iconRight ? <Icon name="default" /> : undefined}
        onChange={(e) => {
          const text = e.currentTarget.value;
          setDraft(text);
          if (!playing.has(canvasElement)) onChange(text);
        }}
      />
    </div>
  );
}

export const Variants: StoryObj<Args> = {
  name: 'Textarea',
  render: (args, { canvasElement }) => (
    <Example key={JSON.stringify([args.content, args.value])} config={args} canvasElement={canvasElement} />
  ),
  play: async ({ args, canvas, canvasElement, globals, userEvent }) => {
    const input = canvasElement.querySelector('textarea')!;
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
      input.select();
      if (args.readOnly) {
        await userEvent.keyboard('A');
        await expect(input).toHaveValue(initial);
        return;
      }
      if (initial) await userEvent.clear(input);
      const startHeight = input.clientHeight;
      const lines = Math.min(input.rows + 1, 10);
      const draft = Array(lines).fill('A').join('\n');
      const expected = input.maxLength < 0 ? draft : draft.slice(0, input.maxLength);
      await userEvent.keyboard(draft.replaceAll('\n', '{Enter}'));
      await expect(input).toHaveValue(expected);
      const visible = Math.min(expected.split('\n').length, args.autoGrow ? Math.floor(args.maxRows ?? 8) : input.rows);
      const extra = Math.max(0, visible - input.rows);
      const lineHeight = parseFloat(getComputedStyle(input).lineHeight);
      await expect(input.clientHeight).toBe(startHeight + extra * lineHeight);
      if (args.showCounter)
        await expect(canvasElement.querySelector('.box-input__counter')).toHaveTextContent(String(expected.length));
      input.blur();
      await checkLabel(true);
      if (args.clearable) await userEvent.click(canvas.getByRole('button', { name: 'Очистить поле' }));
      else await userEvent.clear(input);
      await expect(input).toHaveValue('');
      await expect(input.clientHeight).toBe(startHeight);
      await expect(input).toHaveFocus();
      await checkLabel(true);
      input.blur();
      await checkLabel(preview);
    } finally {
      if (input.value !== initial) {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(input, initial);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      input.blur();
      playing.delete(canvasElement);
    }
  },
};
