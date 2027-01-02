import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { IconButton } from '@box-ui/react';
import { Tooltip, type TooltipProps } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';

type Args = Pick<TooltipProps, 'placement' | 'description'> & { focus: boolean; onAction: () => void };

const meta: Meta<Args> = {
  id: 'components-tooltip',
  title: 'Components/Окна и подсказки/Tooltip',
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
        className="box-tooltip__trigger"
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
    const icon = trigger.querySelector('[data-icon=question-circle]')!;
    await expect(icon).toHaveAttribute('data-icon-style', 'bold');
    const tooltip = canvas.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    const bubble = tooltip.getBoundingClientRect();
    for (const target of [trigger, icon]) {
      const rect = target.getBoundingClientRect();
      const gap = args.placement === 'bottom' ? bubble.top - rect.bottom : rect.top - bubble.bottom;
      await expect(gap).toBeCloseTo(4, 0);
    }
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
    const content = canvas.getByRole('tooltip');
    await userEvent.hover(content);
    await expect(content).toBeVisible();
    await userEvent.unhover(content);
    await waitFor(() => expect(canvas.queryByRole('tooltip')).toBeNull());
    await userEvent.hover(trigger);
  },
};
