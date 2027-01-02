import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { useState } from 'react';
import { MenuItem, type MenuItemProps } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<MenuItemProps, 'size' | 'focus' | 'state'> & {
  label: string;
  iconLeft: boolean;
  selected: 'On' | 'Off';
  onAction: (selected: boolean) => void;
};

const meta: Meta<Args> = {
  id: 'components-menu-item',
  title: 'Components/Menu Item',
  tags: ['component'],
  parameters: componentParameters('Menu Item'),
  args: { size: 'm', selected: 'Off', label: 'Label', iconLeft: true, focus: false, state: 'default', onAction: fn() },
  argTypes: {
    size: choiceSize,
    selected: variant('Selected', { Off: 'Off', On: 'On' }),
    label: field('Label'),
    iconLeft: field('Icon Left', true),
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

function Example({ label, iconLeft, selected, onAction, ...rest }: Args) {
  const [checked, setChecked] = useState(selected === 'On');
  return (
    <MenuItem
      {...rest}
      selected={checked}
      startIcon={iconLeft ? <Icon name="default" size="3xs" /> : undefined}
      onClick={() => {
        setChecked(!checked);
        onAction(!checked);
      }}
    >
      {label.trim() || 'Label'}
    </MenuItem>
  );
}

export const Variants: StoryObj<Args> = {
  name: 'Menu Item',
  render: (args) => <Example key={args.selected} {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    const selected = args.selected === 'On';
    await expect(button).toHaveAttribute('aria-pressed', String(selected));
    if (args.state === 'disabled') {
      await expect(button).toBeDisabled();
      return;
    }
    await checkKeyboardFocus(button, userEvent, args.focus);
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', String(!selected));
    await expect(args.onAction).toHaveBeenCalledWith(!selected);
    await userEvent.keyboard(' ');
    await expect(button).toHaveAttribute('aria-pressed', String(selected));
    button.blur();
  },
};
