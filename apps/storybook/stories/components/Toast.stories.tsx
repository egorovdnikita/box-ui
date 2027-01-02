import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Button, Toast, type ToastProps } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';

import { feedbackTypes } from './overlayStory';

type Args = Pick<ToastProps, 'showIcon'> & {
  tone: ToastProps['status'];
  surface: ToastProps['appearance'];
  content: 'Message' | 'Action';
  description: string;
  actionLabel: string;
  dismissible: boolean;
  autoDismiss: boolean;
  duration: number;
  onAction: () => void;
  onDismiss: () => void;
};
const meta: Meta<Args> = {
  id: 'components-toast',
  title: 'Components/Toast',
  tags: ['component'],
  parameters: componentParameters('Toast'),
  args: {
    content: 'Message',
    tone: 'neutral',
    surface: 'soft',
    showIcon: true,
    description: 'Description',
    actionLabel: 'Label',
    dismissible: true,
    autoDismiss: false,
    duration: 5000,
    onAction: fn(),
    onDismiss: fn(),
  },
  argTypes: {
    content: variant('Content', { Message: 'Message', Action: 'Action' }),
    ...feedbackTypes,
    description: field('Description'),
    actionLabel: { ...field('Action Label'), if: { arg: 'content', eq: 'Action' } },
    dismissible: field('Dismissible', true),
    autoDismiss: field('Auto Dismiss', true),
    duration: {
      name: 'Duration (ms)',
      description: 'Отсчёт возобновляется после ухода фокуса и курсора.',
      control: { type: 'number', min: 1000, step: 500 },
      if: { arg: 'autoDismiss' },
      table: { category: 'Variants' },
    },
    onAction: { table: { disable: true } },
    onDismiss: { table: { disable: true } },
  },
};
export default meta;
function Example({
  content,
  description,
  actionLabel,
  dismissible,
  autoDismiss,
  duration,
  onAction,
  onDismiss,
  tone,
  surface,
  ...feedback
}: Args) {
  const [visible, setVisible] = useState(true);
  return visible ? (
    <Toast
      {...feedback}
      status={tone}
      appearance={surface}
      description={description.trim() || 'Description'}
      actionLabel={content === 'Action' ? actionLabel.trim() || 'Label' : undefined}
      dismissible={dismissible}
      duration={autoDismiss ? Math.max(duration || 1000, 1000) : 0}
      onAction={onAction}
      onDismiss={() => {
        onDismiss();
        setVisible(false);
      }}
    />
  ) : (
    <Button size="s" family="neutral" onClick={() => setVisible(true)}>
      Показать уведомление
    </Button>
  );
}
export const Variants: StoryObj<Args> = {
  name: 'Toast',
  render: (args) => <Example {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(args.description.trim() || 'Description');
    const notification = canvas.getByRole('status').closest('.box-toast')!;
    await expect(notification).toHaveAttribute('data-status', args.tone);
    await expect(notification).toHaveAttribute('data-appearance', args.surface);
    await expect(notification.querySelectorAll('.box-feedback__icon')).toHaveLength(args.showIcon ? 1 : 0);
    if (args.dismissible)
      await expect(canvas.getByRole('button', { name: 'Закрыть' })).toHaveAttribute('data-appearance', 'solid');
    if (!args.dismissible && args.content === 'Message') return;
    const button = canvas.getAllByRole('button')[0];
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    if (args.content === 'Action') await expect(args.onAction).toHaveBeenCalled();
    await expect(args.onDismiss).toHaveBeenCalled();
    await expect(canvas.queryByRole('status')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Показать уведомление' }));
    await expect(canvas.getByRole('status')).toBeVisible();
  },
};
