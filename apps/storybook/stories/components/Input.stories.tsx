import { useEffect, useRef } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Input, type InputProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<InputProps, 'size' | 'position' | 'state' | 'readOnly' | 'focus'> & {
  content: 'Empty' | 'Filled';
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
  title: 'Components/Input',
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
    showLabel: true,
    label: 'Label',
    placeholder: 'Placeholder',
    value: 'Value',
    iconLeft: false,
    iconRight: false,
    description: false,
    descriptionText: 'Description',
    errorText: 'Error',
    focus: false,
    readOnly: false,
    state: 'default',
    position: 'single',
    onChange: fn(),
  },
  argTypes: {
    size: choiceSize,
    validation: variant('Validation', { Default: 'Default', Error: 'Error' }),
    content: {
      ...variant('Content', { Empty: 'Empty', Filled: 'Filled' }),
      description: 'Начальное заполнение поля. Текст можно менять прямо на холсте.',
    },
    showLabel: field('Show Label', true),
    label: field('Label'),
    placeholder: field('Placeholder'),
    value: { ...field('Value'), if: { arg: 'content', eq: 'Filled' } },
    iconLeft: field('Icon Left', true),
    iconRight: field('Icon Right', true),
    description: field('Description', true),
    descriptionText: { ...field('Description Text'), if: { arg: 'description' } },
    errorText: { ...field('Error Text'), if: { arg: 'validation', eq: 'Error' } },
    focus: field('Focus', true),
    readOnly: field('Read Only', true),
    state: mode('state'),
    position: mode('position'),
    onChange: { table: { disable: true } },
  },
};
export default meta;

const playing = new WeakSet<HTMLElement>();
export const Variants: StoryObj<Args> = {
  name: 'Input',
  render: function Render(
    {
      content,
      value,
      validation,
      showLabel,
      label,
      iconLeft,
      iconRight,
      description,
      descriptionText,
      errorText,
      onChange,
      ...args
    },
    { canvasElement },
  ) {
    const ref = useRef<HTMLInputElement | null>(null);
    // Ввод остаётся в поле. Смена размера, состояния или иконок не должна сбрасывать текст и курсор.
    const initial = content === 'Filled' ? value : '';
    useEffect(() => {
      if (ref.current) ref.current.value = initial;
    }, [initial]);
    const name = label.trim() || 'Label';
    return (
      <div style={{ width: 'min(320px, 100vw - 4rem)' }}>
        <Input
          {...args}
          ref={ref}
          {...(showLabel ? { label: name } : { 'aria-label': name })}
          defaultValue={initial}
          description={description ? descriptionText : undefined}
          error={validation === 'Error' ? errorText || 'Error' : undefined}
          startIcon={iconLeft ? <Icon name="default" /> : undefined}
          endIcon={iconRight ? <Icon name="default" /> : undefined}
          onChange={(event) => {
            if (!playing.has(canvasElement)) onChange(event.currentTarget.value);
          }}
        />
      </div>
    );
  },
  play: async ({ args, canvas, canvasElement, globals, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: args.label.trim() || 'Label' }) as HTMLInputElement;
    const initial = args.content === 'Filled' ? args.value : '';
    await expect(input).toHaveValue(initial);
    await expect(input.ownerDocument.documentElement.dataset.device).toBe(globals.device);
    const placeholder = getComputedStyle(input, '::placeholder');
    await expect(placeholder.color).toBe(getComputedStyle(input).color);
    await expect(placeholder.opacity).toBe('0.64');
    await checkKeyboardFocus(input, userEvent, args.focus);
    if (args.state === 'disabled') {
      await expect(input).toBeDisabled();
      return;
    }
    if (args.validation === 'Error') await expect(input).toBeInvalid();
    playing.add(canvasElement);
    try {
      await userEvent.click(input);
      input.select();
      await userEvent.keyboard('Box');
      if (args.readOnly) {
        await expect(input).toHaveValue(initial);
        return;
      }
      await expect(input).toHaveValue('Box');
      await userEvent.clear(input);
      await expect(input).toHaveValue('');
      await expect(input).toHaveFocus();
    } finally {
      input.value = initial;
      input.blur();
      playing.delete(canvasElement);
    }
  },
};
