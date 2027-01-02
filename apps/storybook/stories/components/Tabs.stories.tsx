import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Tabs } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode } from './controls';
import {
  composition,
  compositionTypes,
  itemDetails,
  selection,
  selectionTypes,
  type SelectionArgs,
} from './navigationStory';

const meta: Meta<SelectionArgs> = {
  id: 'components-tabs',
  title: 'Components/Navigation/Tabs',
  tags: ['component'],
  parameters: componentParameters('Tabs'),
  args: { ...composition, selected: 1, item: 1, ...itemDetails, onAction: fn() },
  argTypes: {
    size: choiceSize,
    ...compositionTypes,
    ...selectionTypes,
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<SelectionArgs> = {
  name: 'Tabs',
  render: (args) => {
    const { items, current } = selection(args);
    return (
      <Tabs
        key={current}
        size={args.size}
        focus={args.focus}
        items={items}
        aria-label="Разделы"
        defaultValue={items[current]?.value}
        onValueChange={args.onAction}
      />
    );
  },
  play: async ({ args, canvas, userEvent }) => {
    const buttons = canvas.getAllByRole('tab');
    const { items, current, enabled } = selection(args);
    const checked = 'aria-selected';
    await expect(buttons).toHaveLength(items.length);
    for (const [i, item] of items.entries()) {
      await expect(buttons[i]).toHaveAttribute(checked, String(i === current));
      if (item.disabled) await expect(buttons[i]).toBeDisabled();
    }
    if (current < 0) return;
    await userEvent.tab();
    await expect(buttons[current]).toHaveFocus();
    await expect(getComputedStyle(buttons[current]).outlineStyle).toBe('solid');
    const next = enabled[(enabled.indexOf(current) + 1) % enabled.length];
    await userEvent.keyboard('{ArrowRight}');
    await expect(buttons[next]).toHaveFocus();
    await expect(buttons[next]).toHaveAttribute('tabindex', '0');

    await expect(buttons[next]).toHaveAttribute(checked, 'true');
    await expect(args.onAction).toHaveBeenCalledWith(items[next].value);
    await userEvent.keyboard('{Home}');
    await expect(buttons[enabled[0]]).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(buttons[enabled[enabled.length - 1]]).toHaveFocus();
    await userEvent.click(buttons[current]);
    await expect(buttons[current]).toHaveAttribute(checked, 'true');
    buttons[current].blur();
  },
};
