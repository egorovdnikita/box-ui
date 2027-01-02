import { useState } from 'react';
import { Button, Dialog, Drawer, type DialogProps, type DrawerProps } from '@box-ui/react';
import { expect, fn, waitFor } from 'storybook/test';
import type { StoryObj } from '@storybook/react-vite';
import { field, variant } from './controls';

export const feedbackTypes = {
  tone: {
    ...variant('Status', {
      neutral: 'Neutral',
      positive: 'Positive',
      warning: 'Warning',
      negative: 'Negative',
      information: 'Information',
    }),
    table: { category: 'Variants' },
  },
  surface: {
    ...variant('Appearance', { soft: 'Soft', solid: 'Solid', outline: 'Outline' }),
    table: { category: 'Variants' },
  },
  showIcon: field('Show Icon', true),
};

export type ModalArgs = {
  title: string;
  showDescription: boolean;
  description: string;
  actionLabel: string;
  onAction: () => void;
};
export type DialogArgs = ModalArgs & Pick<DialogProps, 'size'> & { showCancel: boolean; cancelLabel: string };
export type DrawerArgs = ModalArgs & Pick<DrawerProps, 'side'>;
export const modalArgs = () => ({
  title: 'Title',
  showDescription: true,
  description: 'Description',
  actionLabel: 'Label',
  onAction: fn(),
});
export const modalTypes = {
  title: field('Title'),
  showDescription: field('Show Description', true),
  description: { ...field('Description'), if: { arg: 'showDescription' } },
  actionLabel: field('Action Label'),
  onAction: { table: { disable: true } },
};
export function ModalExample(args: DialogArgs | DrawerArgs) {
  const [open, setOpen] = useState(false);
  const common = {
    open,
    onOpenChange: setOpen,
    title: args.title.trim() || 'Title',
    description: args.showDescription ? args.description : undefined,
    actionLabel: args.actionLabel.trim() || 'Label',
    onAction: () => args.onAction(),
  };
  return (
    <>
      <Button family="neutral" size="s" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {'showCancel' in args ? 'Открыть диалог' : 'Открыть панель'}
      </Button>
      {'showCancel' in args ? (
        <Dialog
          {...common}
          size={args.size}
          cancelLabel={args.showCancel ? args.cancelLabel.trim() || 'Label' : undefined}
        />
      ) : (
        <Drawer {...common} side={args.side} />
      )}
    </>
  );
}

export const checkModal: NonNullable<StoryObj<ModalArgs>['play']> = async ({ args, canvas, userEvent }) => {
  const trigger = canvas.getByRole('button');
  const getModal = () => canvas.getByRole('dialog');
  await userEvent.tab();
  await expect(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect(getModal()).toHaveAccessibleName(args.title.trim() || 'Title');
  const close = canvas.getByRole('button', { name: 'Закрыть' });
  await expect(close).toHaveFocus();
  await expect(close).toHaveAttribute('data-appearance', 'solid');
  await expect(close.querySelector('svg')).toHaveAttribute('data-icon-style', 'bold');
  await expect(getComputedStyle(getModal()).boxShadow).toBe('none');
  await expect(parseFloat(getComputedStyle(getModal().querySelector('h2')!).fontSize)).toBeGreaterThan(
    parseFloat(getComputedStyle(getModal()).fontSize),
  );
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
  await expect(trigger).toHaveFocus();
  await userEvent.click(trigger);
  await userEvent.click(canvas.getByRole('button', { name: 'Закрыть' }));
  await expect(trigger).toHaveFocus();
  await userEvent.click(trigger);
  const action = getModal().querySelector<HTMLButtonElement>('.box-overlay__actions button:last-child')!;
  await userEvent.click(action);
  await expect(args.onAction).toHaveBeenCalled();
  await expect(trigger).toHaveFocus();
  trigger.blur();
};
