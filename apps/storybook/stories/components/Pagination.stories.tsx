import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Pagination, type PaginationProps } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode } from './controls';

type Args = Pick<PaginationProps, 'size' | 'focus' | 'state'> & { page: number; onAction: (page: number) => void };

const meta: Meta<Args> = {
  id: 'components-pagination',
  title: 'Components/Pagination',
  tags: ['component'],
  parameters: componentParameters('Pagination'),
  args: { size: 'm', page: 2, focus: false, state: 'default', onAction: fn() },
  argTypes: {
    size: choiceSize,
    page: { name: 'Page', control: { type: 'number', min: 1, max: 3, step: 1 }, table: { category: 'Variants' } },
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Pagination',
  render: ({ page, onAction, ...rest }) => (
    <Pagination key={page} {...rest} pageCount={3} defaultPage={page} onPageChange={onAction} />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const buttons = canvas.getAllByRole('button');
    const current = Math.min(3, Math.max(1, Math.trunc(args.page) || 1));
    await expect(buttons[current]).toHaveAttribute('aria-current', 'page');
    if (args.state === 'disabled') {
      for (const item of buttons) await expect(item).toBeDisabled();
      return;
    }
    await userEvent.tab();
    const first = buttons[current === 1 ? 1 : 0];
    await expect(first).toHaveFocus();
    await expect(getComputedStyle(first).outlineStyle).toBe('solid');
    await userEvent.click(buttons[1]);
    await expect(buttons[0]).toBeDisabled();
    await userEvent.click(buttons[4]);
    await expect(buttons[2]).toHaveAttribute('aria-current', 'page');
    await expect(args.onAction).toHaveBeenCalledWith(2);
    await userEvent.click(buttons[4]);
    await expect(buttons[4]).toBeDisabled();
    await userEvent.click(buttons[current]);
    buttons[current].blur();
  },
};
