import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Menu, type MenuProps } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode, variant } from './controls';
const values = ['First', 'Second', 'Third'] as const;
type Args = Pick<MenuProps, 'size' | 'focus' | 'state'> & {
  label1: string;
  label2: string;
  label3: string;
  selected: (typeof values)[number];
  onAction: (value: string) => void;
  iconLeft: boolean;
};

const meta: Meta<Args> = {
  id: 'components-menu',
  title: 'Components/Menu',
  tags: ['component'],
  parameters: componentParameters('Menu'),
  args: {
    size: 'm',
    selected: 'First',
    label1: 'Label',
    label2: 'Label',
    label3: 'Label',
    iconLeft: true,
    focus: false,
    state: 'default',
    onAction: fn(),
  },
  argTypes: {
    size: choiceSize,
    selected: variant('Selected', { First: 'First', Second: 'Second', Third: 'Third' }),
    label1: field('Label 1'),
    label2: field('Label 2'),
    label3: field('Label 3'),
    iconLeft: field('Icon Left', true),
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Menu',
  render: ({ label1, label2, label3, selected, onAction, iconLeft, ...rest }) => (
    <Menu
      key={selected}
      {...rest}
      aria-label="Разделы"
      defaultValue={selected}
      onValueChange={onAction}
      items={[label1, label2, label3].map((label, i) => ({
        label: label.trim() || 'Label',
        value: values[i],
        startIcon: iconLeft ? <Icon name="default" size="3xs" /> : undefined,
      }))}
    />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const items = canvas.getAllByRole('menuitemradio');
    const start = values.indexOf(args.selected);
    const next = (start + 1) % items.length;
    const checked = 'aria-checked';
    await expect(items[start]).toHaveAttribute(checked, 'true');
    if (args.state === 'disabled') {
      for (const item of items) await expect(item).toBeDisabled();
      return;
    }
    await userEvent.tab();
    await expect(items[start]).toHaveFocus();
    await expect(getComputedStyle(items[start]).outlineStyle).toBe('solid');
    await userEvent.keyboard('{ArrowDown}');
    await expect(items[next]).toHaveFocus();
    await expect(items[next]).toHaveAttribute('tabindex', '0');
    await expect(items[start]).toHaveAttribute('tabindex', '-1');
    await expect(items[start]).toHaveAttribute(checked, 'true');
    await userEvent.keyboard('{Enter}');
    await expect(items[next]).toHaveAttribute(checked, 'true');
    await expect(args.onAction).toHaveBeenCalledWith(values[next]);
    await userEvent.keyboard('{Home}');
    await expect(items[0]).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(items[2]).toHaveFocus();
    await userEvent.click(items[start]);
    await expect(items[start]).toHaveAttribute(checked, 'true');
    items[start].blur();
  },
};
