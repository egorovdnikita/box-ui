import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { IconButton } from '@box-ui/react';
import { Tooltip, type TooltipProps } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';

type Args = Pick<TooltipProps, 'placement' | 'description'> & { focus: boolean; onAction: () => void };

const meta: Meta<Args> = {
  id: 'components-tooltip',
  title: 'Components/Tooltip',
  tags: ['component'],
  parameters: componentParameters('Tooltip'),
  args: { placement: 'top', description: 'Description', focus: false, onAction: fn() },
  argTypes: {
    placement: variant('Placement', { top: 'Top', bottom: 'Bottom' }),
    description: field('Description'),
    focus: field('Focus', true),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Tooltip',
  render: ({ focus, placement, description, onAction }) => (
    <Tooltip key={placement} placement={placement} description={description.trim() || 'Description'} defaultOpen>
      <IconButton
        family="neutral"
        appearance="ghost"
        size="xxs"
        aria-label="Подсказка"
        data-focus-visible={focus || undefined}
        onClick={onAction}
        icon={<Icon name="question-circle" size="3xs" iconStyle="bold" />}
      />
    </Tooltip>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button');
    await expect(trigger.querySelector('[data-icon=question-circle]')).toHaveAttribute('data-icon-style', 'bold');
    await expect(canvas.getByRole('tooltip')).toBeVisible();
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(getComputedStyle(trigger).outlineStyle).toBe('solid');
    await expect(trigger).toHaveAccessibleDescription(args.description.trim() || 'Description');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('tooltip')).toBeNull();
    await expect(trigger).toHaveFocus();
    trigger.blur();
    await userEvent.hover(trigger);
    await expect(canvas.getByRole('tooltip')).toBeVisible();
    await userEvent.unhover(trigger);
    await expect(canvas.queryByRole('tooltip')).toBeNull();
    await userEvent.hover(trigger);
  },
};
