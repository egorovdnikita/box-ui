import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Accordion, Button, Input, type AccordionProps } from '@box-ui/react';
import { componentParameters } from './design';
import { field, mode, variant } from './controls';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<AccordionProps, 'focus' | 'state' | 'label'> & {
  description: string;
  content: 'Text' | 'Input' | 'Button';
  contentLabel: string;
  expanded: 'Off' | 'On';
  onAction: (expanded: boolean) => void;
};

const meta: Meta<Args> = {
  id: 'components-accordion',
  title: 'Components/Accordion',
  tags: ['component'],
  parameters: componentParameters('Accordion'),
  args: {
    expanded: 'Off',
    content: 'Text',
    contentLabel: 'Label',
    label: 'Label',
    description: 'Description',
    focus: false,
    state: 'default',
    onAction: fn(),
  },
  argTypes: {
    expanded: variant('Expanded', { Off: 'Off', On: 'On' }),
    label: field('Label'),
    content: variant('Content', { Text: 'Text', Input: 'Input', Button: 'Button' }),
    description: { ...field('Description'), if: { arg: 'content', eq: 'Text' } },
    contentLabel: { ...field('Content Label'), if: { arg: 'content', neq: 'Text' } },
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Accordion',
  render: ({ expanded, onAction, description, label, content, contentLabel, ...rest }) => (
    <Accordion
      key={expanded}
      {...rest}
      label={label.trim() || 'Label'}
      defaultExpanded={expanded === 'On'}
      onExpandedChange={onAction}
    >
      {content === 'Input' ? (
        <Input label={contentLabel.trim() || 'Label'} />
      ) : content === 'Button' ? (
        <Button size="s" family="neutral">
          {contentLabel.trim() || 'Label'}
        </Button>
      ) : (
        description
      )}
    </Accordion>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('heading').querySelector('button')!;
    const open = args.expanded === 'On';
    await expect(button).toHaveAttribute('aria-expanded', String(open));
    if (args.state === 'disabled') {
      await expect(button).toBeDisabled();
      return;
    }
    await checkKeyboardFocus(button, userEvent, args.focus);
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', String(!open));
    await expect(args.onAction).toHaveBeenCalledWith(!open);
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', String(open));
    if (open) await expect(canvas.getByRole('region')).toBeVisible();
    else await expect(canvas.queryByRole('region')).toBeNull();
    button.blur();
  },
};
