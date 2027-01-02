import { useState } from 'react';
import {
  Button,
  Dialog,
  Drawer,
  type DialogProps,
  type DrawerProps,
  type FeedbackAppearance,
  type StatusTone,
} from '@box-ui/react';
import { expect, fn, waitFor } from 'storybook/test';
import type { StoryObj } from '@storybook/react-vite';
import { field, mode, variant } from './controls';

export type FeedbackArgs = {
  type: 'neutral' | 'status';
  status: StatusTone;
  appearance: FeedbackAppearance;
  showIcon: boolean;
};

export const feedbackTypes = {
  type: variant('Type', { neutral: 'Neutral', status: 'Status' }),
  showIcon: field('Show Icon', true),
  status: { ...mode('status'), if: { arg: 'type', eq: 'status' } },
  appearance: mode('appearance'),
};

export function feedbackStatus({ type, status }: Pick<FeedbackArgs, 'type' | 'status'>) {
  return type === 'status' ? status : 'neutral';
}

export async function checkFeedback(node: Element, args: FeedbackArgs) {
  const status = feedbackStatus(args);
  await expect(node).toHaveAttribute('data-status', status);
  await expect(node).toHaveAttribute('data-appearance', args.appearance);
  const color = getComputedStyle(node)
    .getPropertyValue('--control-' + args.type + '-content')
    .trim();
  await expect(node).toHaveStyle({ color });
  const icons = node.querySelectorAll('.box-feedback__icon');
  await expect(icons).toHaveLength(args.showIcon ? 1 : 0);
  if (args.showIcon) {
    await expect(icons[0].querySelector('svg')).toHaveAttribute('data-icon-style', 'bold');
    await expect(icons[0]).toHaveStyle({ color });
  }
  const onColor = status !== 'neutral' && args.appearance === 'solid';
  for (const button of node.querySelectorAll(':scope > .box-button')) {
    await expect(button).toHaveClass('box-button--xxs', onColor ? 'box-control--static' : 'box-control--neutral');
    const close = button.classList.contains('box-button--icon-only');
    await expect(button).toHaveAttribute('data-appearance', onColor ? 'soft' : close ? 'solid' : 'ghost');
    if (status !== 'neutral') await expect(button).toHaveStyle({ color });
    if (onColor && !button.matches(':hover')) {
      const whiteFill = getComputedStyle(button).getPropertyValue('--system-color-white-alpha-16').trim();
      await expect(button).toHaveStyle({ backgroundColor: whiteFill });
    }
  }
}

export type ModalArgs = {
  title: string;
  showDescription: boolean;
  showBody: boolean;
  bodyText: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
};
export type DialogArgs = ModalArgs & Pick<DialogProps, 'size'> & { showCancel: boolean; cancelLabel: string };
export type DrawerArgs = ModalArgs & Pick<DrawerProps, 'side'>;
export const modalArgs = () => ({
  title: 'Title',
  showDescription: true,
  showBody: false,
  bodyText: 'Body',
  description: 'Description',
  actionLabel: 'Label',
  onAction: fn(),
});
export const modalTypes = {
  title: field('Title'),
  showDescription: field('Show Description', true),
  description: { ...field('Description'), if: { arg: 'showDescription' } },
  showBody: field('Show Body', true),
  bodyText: { ...field('Body Text'), if: { arg: 'showBody' } },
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
    children: args.showBody ? <div>{args.bodyText.trim() || 'Body'}</div> : undefined,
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
  await expect(close).toHaveClass('box-button--xxs');
  const body = getModal().querySelector('.box-overlay__content > div');
  if (args.showBody) await expect(body).toHaveTextContent(args.bodyText.trim() || 'Body');
  else await expect(body).toBeNull();
  for (const button of getModal().querySelectorAll('.box-overlay__actions button')) {
    await expect(button).toHaveClass('box-button--l');
    const style = getComputedStyle(button);
    await expect(style.height).toBe(style.getPropertyValue('--size-2xl').trim());
  }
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
