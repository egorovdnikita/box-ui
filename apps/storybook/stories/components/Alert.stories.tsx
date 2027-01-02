import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Alert, Button, type AlertProps } from '@box-ui/react';
import { choiceSize, field } from './controls';
import { feedbackTypes } from './overlayStory';
import { componentParameters } from './design';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<AlertProps, 'size' | 'showIcon' | 'focus'> & {
  tone: AlertProps['status'];
  surface: AlertProps['appearance'];
  title: string;
  description: string;
  showDescription: boolean;
  dismissible: boolean;
  onDismiss: () => void;
};
const meta: Meta<Args> = {
  id: 'components-alert',
  title: 'Components/Alert',
  tags: ['component'],
  parameters: componentParameters('Alert'),
  args: {
    size: 'm',
    title: 'Title',
    showDescription: true,
    description: 'Description',
    showIcon: true,
    dismissible: false,
    focus: false,
    tone: 'information',
    surface: 'soft',
    onDismiss: fn(),
  },
  argTypes: {
    size: choiceSize,
    title: field('Title'),
    showDescription: field('Show Description', true),
    description: { ...field('Description'), if: { arg: 'showDescription' } },
    ...feedbackTypes,
    dismissible: field('Dismissible', true),
    focus: { ...field('Focus', true), if: { arg: 'dismissible' } },
    onDismiss: { table: { disable: true } },
  },
};
export default meta;

function Example({ dismissible, onDismiss, showDescription, description, tone, surface, ...args }: Args) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed && dismissible)
    return (
      <Button size="xs" family="neutral" onClick={() => setDismissed(false)}>
        Вернуть сообщение
      </Button>
    );
  return (
    <Alert
      {...args}
      status={tone}
      appearance={surface}
      description={showDescription ? description : undefined}
      style={{ width: 'min(264px, 100vw - 4rem)' }}
      onDismiss={
        dismissible
          ? () => {
              onDismiss();
              setDismissed(true);
            }
          : undefined
      }
    />
  );
}

export const Variants: StoryObj<Args> = {
  name: 'Alert',
  render: (args) => <Example {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    const alert = canvas.getByRole('status');
    await expect(alert).toHaveAttribute('data-status', args.tone);
    await expect(alert.querySelector('.box-alert__title')?.textContent).toBe(args.title);
    await expect(alert).toHaveAttribute('data-appearance', args.surface);
    await expect(alert.querySelectorAll('.box-feedback__icon')).toHaveLength(args.showIcon ? 1 : 0);
    if (args.showIcon)
      await expect(alert.querySelector('.box-feedback__icon svg')).toHaveAttribute('data-icon-style', 'bold');
    if (!args.dismissible) {
      await expect(canvas.queryByRole('button')).toBeNull();
      return;
    }
    const dismiss = canvas.getByRole('button', { name: 'Закрыть сообщение' });
    await checkKeyboardFocus(dismiss, userEvent, args.focus);
    dismiss.focus();
    await userEvent.keyboard(' ');
    await expect(alert).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Вернуть сообщение' }));
    await expect(canvas.getByRole('status')).toBeInTheDocument();
  },
};
