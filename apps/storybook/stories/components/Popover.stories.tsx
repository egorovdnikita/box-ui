import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Popover, type PopoverProps } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';

type Args = Pick<PopoverProps, 'placement' | 'title' | 'description' | 'triggerLabel' | 'onOpenChange'>;
const meta: Meta<Args> = {
  id: 'components-popover',
  title: 'Components/Popover',
  tags: ['component'],
  parameters: componentParameters('Popover'),
  args: { placement: 'top', title: 'Title', description: 'Description', triggerLabel: 'Label', onOpenChange: fn() },
  argTypes: {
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
    await expect(canvas.getByRole('group')).toHaveAccessibleName(args.title.trim() || 'Title');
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
