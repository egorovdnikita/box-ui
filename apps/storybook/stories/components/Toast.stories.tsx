import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Button, Toast } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';
import { checkFeedback, feedbackStatus, feedbackTypes, type FeedbackArgs } from './overlayStory';

type Args = FeedbackArgs & {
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
  title: 'Components/Обратная связь/Toast',
  tags: ['component'],
  parameters: componentParameters('Toast'),
  args: {
    content: 'Message',
    type: 'neutral',
    status: 'information',
    appearance: 'soft',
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
  type,
  status,
  ...feedback
}: Args) {
  const [visible, setVisible] = useState(true);
  return visible ? (
    <Toast
      {...feedback}
      status={feedbackStatus({ type, status })}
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
    await checkFeedback(notification, args);
    if (args.dismissible) await expect(canvas.getByRole('button', { name: 'Закрыть' })).toBeVisible();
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
