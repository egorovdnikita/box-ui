import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Checkbox, type CheckboxProps, type RadiusMode } from '@box-ui/react';

type Args = Pick<
  CheckboxProps,
  'size' | 'labelPosition' | 'fullWidth' | 'focus' | 'appearance' | 'state' | 'position'
> & {
  value: 'Off' | 'On' | 'Mixed';
  radius: RadiusMode | 'auto';
  showLabel: boolean;
  label: string;
  description: boolean;
  descriptionText: string;
  error: boolean;
  errorText: string;
  onChange: (checked: boolean) => void;
};

const radio = (name: string, options: string[], category = 'Variants') => ({
  name,
  options,
  control: { type: 'inline-radio' as const },
  table: { category },
});
const mode = (name: string, options: string[]) => radio(name, options, 'Modes');
const field = (name: string, toggle = false) => ({
  name,
  control: toggle ? ('boolean' as const) : ('text' as const),
  table: { category: 'Variants' },
});

const meta: Meta<Args> = {
  id: 'components-checkbox',
  title: 'Components/Checkbox',
  tags: ['component'],
  parameters: {
    layout: 'padded',
    controls: { disable: false, sort: 'none', expanded: false },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15568-267',
    },
  },
  args: {
    size: 'm',
    value: 'Off',
    showLabel: true,
    label: 'Уведомления',
    labelPosition: 'right',
    fullWidth: false,
    description: false,
    descriptionText: 'О новых сообщениях',
    error: false,
    errorText: 'Подтвердите согласие',
    focus: false,
    radius: 'auto',
    appearance: 'solid',
    state: 'default',
    position: 'single',
    onChange: fn(),
  },
  argTypes: {
    size: radio('Size', ['s', 'm', 'l']),
    value: radio('Value', ['Off', 'On', 'Mixed']),
    showLabel: field('Show Label', true),
    label: field('Label'),
    labelPosition: radio('Label Position', ['left', 'right']),
    fullWidth: field('Full Width', true),
    description: field('Description', true),
    descriptionText: { ...field('Description Text'), if: { arg: 'description' } },
    error: field('Error', true),
    errorText: { ...field('Error Text'), if: { arg: 'error' } },
    focus: field('Focus', true),
    radius: mode('Rounding', ['auto', 'low', 'medium', 'high', 'full']),
    appearance: mode('Appearance', ['solid', 'soft', 'outline', 'ghost']),
    state: mode('State', ['default', 'hover', 'active', 'disabled']),
    position: mode('Position', ['single', 'row-first', 'row-last', 'column-first', 'column-last', 'middle']),
    onChange: { table: { disable: true } },
  },
};
export default meta;

function Example({
  value,
  showLabel,
  label,
  description,
  descriptionText,
  error,
  errorText,
  radius,
  onChange,
  ...args
}: Args) {
  // В автономном тесте Storybook нет панели Controls, поэтому отклик хранится и в примере.
  const [local, setLocal] = useState({ initial: value, selection: value });
  if (local.initial !== value) setLocal({ initial: value, selection: value });
  const { selection } = local;
  const name = label.trim() || 'Уведомления';
  return (
    <div
      style={{
        padding: 'var(--spacing-l)',
        background: 'var(--surface-base-fill-page)',
      }}
    >
      <Checkbox
        {...args}
        {...(showLabel ? { label: name } : { 'aria-label': name })}
        radius={radius === 'auto' ? undefined : radius}
        checked={selection === 'Mixed' ? 'mixed' : selection === 'On'}
        description={showLabel && description ? descriptionText : undefined}
        error={showLabel && error ? errorText : undefined}
        onChange={(e) => {
          const next = e.currentTarget.checked ? 'On' : 'Off';
          setLocal({ initial: value, selection: next });
          onChange(e.currentTarget.checked);
        }}
      />
    </div>
  );
}

// Два шага play образуют одну проверку. Промежуточное значение не должно
// менять URL и перемонтировать поле между кликом и нажатием пробела.
const playing = new WeakSet<HTMLElement>();

export const Variants: StoryObj<Args> = {
  name: 'Checkbox',
  render: function Render(args, { canvasElement }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <Example
        {...args}
        onChange={(checked) => {
          args.onChange(checked);
          if (!playing.has(canvasElement)) updateArgs({ value: checked ? 'On' : 'Off' });
        }}
      />
    );
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: args.label.trim() || 'Уведомления' }) as HTMLInputElement;
    if (args.state === 'disabled') {
      await expect(box).toBeDisabled();
      return;
    }
    if (args.value === 'Mixed') {
      await expect(box).toBePartiallyChecked();
      return;
    }
    const before = args.value === 'On';
    playing.add(canvasElement);
    try {
      await userEvent.click(box);
      await expect(box.checked).toBe(!before);
      await userEvent.keyboard(' ');
      await expect(box.checked).toBe(before);
    } finally {
      playing.delete(canvasElement);
      box.blur();
    }
  },
};
