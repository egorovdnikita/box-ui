import { useArgs, useEffect, useRef } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { RadioButton, type RadioButtonProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<RadioButtonProps, 'size' | 'labelPosition' | 'fullWidth' | 'focus' | 'state'> & {
  value: 'Off' | 'On';
  showLabel: boolean;
  label: string;
  description: boolean;
  descriptionText: string;
  onChange: (value: string) => void;
};

const meta: Meta<Args> = {
  id: 'components-radio-button',
  title: 'Components/Управление/Radio Button',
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
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15685-315',
    },
  },
  args: {
    size: 'm',
    value: 'Off',
    showLabel: true,
    label: 'Label',
    labelPosition: 'right',
    fullWidth: false,
    description: false,
    descriptionText: 'Description',
    focus: false,
    state: 'default',
    onChange: fn(),
  },
  argTypes: {
    size: choiceSize,
    value: variant('Value', { Off: 'Off', On: 'On' }),
    showLabel: field('Show Label', true),
    label: field('Label'),
    labelPosition: variant('Label Position', { left: 'Left', right: 'Right' }),
    fullWidth: field('Full Width', true),
    description: field('Description', true),
    descriptionText: { ...field('Description Text'), if: { arg: 'description' } },
    focus: field('Focus', true),
    state: mode('state'),
    onChange: { table: { disable: true } },
  },
};
export default meta;

// Автопроверка возвращает исходный выбор, не меняя Controls и адрес истории.
const playing = new WeakSet<HTMLElement>();

export const Variants: StoryObj<Args> = {
  name: 'Radio Button',
  render: function Render(
    { value, showLabel, label, description, descriptionText, onChange, ...args },
    { canvasElement },
  ) {
    const [, updateArgs] = useArgs<Args>();
    // Смена Value в Controls сохраняет тот же input и фокус клавиатуры.
    const input = useRef<HTMLInputElement | null>(null);
    useEffect(() => {
      if (input.current) input.current.checked = value === 'On';
    }, [value]);
    const name = label.trim() || 'Label';
    const radio = (
      <RadioButton
        {...args}
        {...(showLabel ? { label: name } : { 'aria-label': name })}
        name="option"
        value="first"
        ref={input}
        defaultChecked={value === 'On'}
        description={showLabel && description ? descriptionText : undefined}
        onChange={(event) => {
          onChange(event.currentTarget.value);
          if (!playing.has(canvasElement)) updateArgs({ value: 'On' });
        }}
      />
    );
    return args.fullWidth ? <div style={{ width: 'min(360px, 100vw - 4rem)' }}>{radio}</div> : radio;
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const radio = canvas.getByRole('radio', { name: args.label.trim() || 'Label' }) as HTMLInputElement;
    await checkKeyboardFocus(radio, userEvent, args.focus);
    await expect(radio.checked).toBe(args.value === 'On');
    if (args.state === 'disabled') {
      await expect(radio).toBeDisabled();
      return;
    }
    playing.add(canvasElement);
    try {
      await userEvent.click(radio);
      await expect(radio).toBeChecked();
      await userEvent.keyboard(' ');
      await expect(radio).toBeChecked();
    } finally {
      radio.checked = radio.defaultChecked;
      playing.delete(canvasElement);
      radio.blur();
    }
  },
};
