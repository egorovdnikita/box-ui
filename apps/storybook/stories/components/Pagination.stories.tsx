import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Pagination, type PaginationProps } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode } from './controls';

type Args = Pick<PaginationProps, 'size' | 'focus' | 'state' | 'pageCount'> & {
  page: number;
  onAction: (page: number) => void;
};
const numberControl = { type: 'number' as const, min: 1, step: 1 };
const meta: Meta<Args> = {
  id: 'components-pagination',
  title: 'Components/Navigation/Pagination',
  tags: ['component'],
  parameters: componentParameters('Pagination'),
  args: { size: 'm', pageCount: 10, page: 5, focus: false, state: 'default', onAction: fn() },
  argTypes: {
    size: choiceSize,
    pageCount: {
      name: 'Page Count',
      control: numberControl,
      description: 'Число страниц. Если больше семи, пропуски обозначаются многоточием.',
      table: { category: 'Variants' },
    },
    page: { name: 'Page', control: numberControl, table: { category: 'Variants' } },
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Pagination',
  render: ({ page, pageCount, onAction, ...rest }) => (
    <Pagination
      key={page + '-' + pageCount}
      {...rest}
      pageCount={Math.max(1, Math.trunc(pageCount) || 1)}
      defaultPage={page}
      onPageChange={onAction}
    />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const total = Math.max(1, Math.trunc(args.pageCount) || 1);
    const current = Math.min(total, Math.max(1, Math.trunc(args.page) || 1));
    const page = (value: number) => canvas.getByRole('button', { name: 'Страница ' + value });
    const previous = canvas.getByRole('button', { name: 'Предыдущая страница' });
    const next = canvas.getByRole('button', { name: 'Следующая страница' });
    const selected = page(current);
    const list = canvas.getByRole('list');
    await expect(list.previousElementSibling).toBe(previous);
    await expect(list.nextElementSibling).toBe(next);
    await expect(list.children).toHaveLength(Math.min(total, 7));
    await expect(list).toContainElement(selected);
    await expect(list).toContainElement(page(1));
    await expect(list).toContainElement(page(total));
    await expect(selected).toHaveAttribute('aria-current', 'page');
    await expect(selected).toHaveAttribute('data-appearance', 'solid');
    await expect(canvas.getByRole('navigation').querySelectorAll('[aria-current]')).toHaveLength(1);
    if (total > 7) await expect(list).toHaveTextContent('…');
    if (args.state === 'disabled') {
      for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled();
      return;
    }
    await userEvent.tab();
    const first = current === 1 ? page(1) : previous;
    await expect(first).toHaveFocus();
    await expect(getComputedStyle(first).outlineStyle).toBe('solid');
    if (total === 1) {
      await expect(previous).toBeDisabled();
      await expect(next).toBeDisabled();
      first.blur();
      return;
    }
    const neighbor = current === total ? current - 1 : current + 1;
    await userEvent.click(current === total ? previous : next);
    await expect(page(neighbor)).toHaveAttribute('aria-current', 'page');
    await expect(args.onAction).toHaveBeenCalledWith(neighbor);
    await userEvent.click(page(current));
    await expect(page(current)).toHaveAttribute('aria-current', 'page');
    if (current === 1) await expect(previous).toBeDisabled();
    if (current === total) await expect(next).toBeDisabled();
    page(current).blur();
  },
};
