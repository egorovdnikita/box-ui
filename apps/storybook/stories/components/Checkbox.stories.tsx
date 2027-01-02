import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Checkbox, type CheckboxProps } from '@box-ui/react';
import { mode, size, variant } from './controls';

type Args = Pick<
  CheckboxProps,
  'size' | 'labelPosition' | 'fullWidth' | 'focus' | 'appearance' | 'state' | 'position'
> & {
  value: 'Off' | 'On' | 'Mixed';
  showLabel: boolean;
  label: string;
  description: boolean;
  descriptionText: string;
  error: boolean;
  errorText: string;
  onChange: (checked: boolean) => void;
};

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
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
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
    label: 'Label',
    labelPosition: 'right',
    fullWidth: false,
    description: false,
    descriptionText: 'Description',
    error: false,
    errorText: 'Error',
    focus: false,
    appearance: 'solid',
    state: 'default',
    position: 'single',
    onChange: fn(),
  },
  argTypes: {
    size: size('s', 'm', 'l'),
    value: variant('Value', { Off: 'Off', On: 'On', Mixed: 'Mixed' }),
    showLabel: field('Show Label', true),
    label: field('Label'),
    labelPosition: variant('Label Position', { left: 'Left', right: 'Right' }),
    fullWidth: field('Full Width', true),
    description: field('Description', true),
    descriptionText: { ...field('Description Text'), if: { arg: 'description' } },
    error: field('Error', true),
    errorText: { ...field('Error Text'), if: { arg: 'error' } },
    focus: field('Focus', true),
    appearance: mode('appearance'),
    state: mode('state'),
    position: mode('position'),
    onChange: { table: { disable: true } },
  },
};
export default meta;

function Example({ value, showLabel, label, description, descriptionText, error, errorText, onChange, ...args }: Args) {
  // В автономном тесте Storybook нет панели Controls, поэтому отклик хранится и в примере.
  const [local, setLocal] = useState({ initial: value, selection: value });
  if (local.initial !== value) setLocal({ initial: value, selection: value });
  const { selection } = local;
  const name = label.trim() || 'Label';
  const checkbox = (
    <Checkbox
      {...args}
      {...(showLabel ? { label: name } : { 'aria-label': name })}
      checked={selection === 'Mixed' ? 'mixed' : selection === 'On'}
      description={showLabel && description ? descriptionText : undefined}
      error={showLabel && error ? errorText : undefined}
      onChange={(e) => {
        const next = e.currentTarget.checked ? 'On' : 'Off';
        setLocal({ initial: value, selection: next });
        onChange(e.currentTarget.checked);
      }}
    />
  );
  // На узком Canvas по 1 rem с каждой стороны отводят и Storybook, и .sb-surface.
  return args.fullWidth ? <div style={{ width: 'min(360px, 100vw - 4rem)' }}>{checkbox}</div> : checkbox;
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
    const box = canvas.getByRole('checkbox', { name: args.label.trim() || 'Label' }) as HTMLInputElement;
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
