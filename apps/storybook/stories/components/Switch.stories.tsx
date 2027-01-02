import { useArgs, useEffect, useRef } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Switch, type SwitchProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<SwitchProps, 'size' | 'labelPosition' | 'fullWidth' | 'focus' | 'state'> & {
  value: 'Off' | 'On';
  showLabel: boolean;
  label: string;
  description: boolean;
  descriptionText: string;
  onChange: (checked: boolean) => void;
};

const meta: Meta<Args> = {
  id: 'components-switch',
  title: 'Components/Управление/Switch',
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
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15705-292',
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
  name: 'Switch',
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
    const toggle = (
      <Switch
        {...args}
        {...(showLabel ? { label: name } : { 'aria-label': name })}
        ref={input}
        defaultChecked={value === 'On'}
        description={showLabel && description ? descriptionText : undefined}
        onChange={(event) => {
          onChange(event.currentTarget.checked);
          if (!playing.has(canvasElement)) updateArgs({ value: event.currentTarget.checked ? 'On' : 'Off' });
        }}
      />
    );
    return args.fullWidth ? <div style={{ width: 'min(360px, 100vw - 4rem)' }}>{toggle}</div> : toggle;
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const toggle = canvas.getByRole('switch', { name: args.label.trim() || 'Label' }) as HTMLInputElement;
    await checkKeyboardFocus(toggle, userEvent, args.focus);
    const indicator = canvasElement.querySelector('.box-switch__indicator')!;
    const thumb = getComputedStyle(indicator, '::after');
    await expect(parseFloat(thumb.width) / parseFloat(thumb.height)).toBeCloseTo(5 / 4);
    await expect(thumb.backgroundColor).toBe('rgb(255, 255, 255)');
    const before = args.value === 'On';
    await expect(toggle.checked).toBe(before);
    if (args.state === 'disabled') {
      await expect(toggle).toBeDisabled();
      return;
    }
    playing.add(canvasElement);
    try {
      await userEvent.click(toggle);
      await expect(toggle.checked).toBe(!before);
      await expect(toggle).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect(toggle.checked).toBe(before);
    } finally {
      playing.delete(canvasElement);
      toggle.blur();
    }
  },
};
