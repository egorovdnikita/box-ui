import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Popover, type PopoverProps } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';

type Args = Pick<PopoverProps, 'size' | 'placement' | 'title' | 'description' | 'triggerLabel' | 'onOpenChange'>;
const meta: Meta<Args> = {
  id: 'components-popover',
  title: 'Components/Окна и подсказки/Popover',
  tags: ['component'],
  parameters: componentParameters('Popover'),
  args: {
    size: 'm',
    placement: 'top',
    title: 'Title',
    description: 'Description',
    triggerLabel: 'Label',
    onOpenChange: fn(),
  },
  argTypes: {
    size: variant('Size', { m: 'M', s: 'S' }),
    placement: variant('Placement', { top: 'Top', bottom: 'Bottom' }),
    title: field('Title'),
    description: field('Description'),
    triggerLabel: field('Trigger Label'),
    onOpenChange: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Popover',
  render: (args) => (
    <Popover
      {...args}
      title={args.title.trim() || 'Title'}
      triggerLabel={args.triggerLabel.trim() || 'Label'}
      defaultOpen
    />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    const panel = canvas.getByRole('group');
    await expect(panel).toHaveAccessibleName(args.title.trim() || 'Title');
    await expect(panel).toHaveAttribute('data-size', args.size);
    const style = getComputedStyle(panel);
    const small = args.size === 's';
    await expect(getComputedStyle(canvas.getByRole('heading')).fontSize).toBe(
      style.getPropertyValue(small ? '--type-body-m-font-size' : '--type-body-l-font-size').trim(),
    );
    await expect(style.fontSize).toBe(
      style.getPropertyValue(small ? '--type-caption-l-font-size' : '--type-body-m-font-size').trim(),
    );
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute('aria-expanded', 'false'));
    await expect(canvas.queryByRole('group')).toBeNull();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(button).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.queryByRole('group')).toBeNull());
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole('group')).toBeVisible());
    button.blur();
  },
};
