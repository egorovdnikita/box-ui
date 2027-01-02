import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';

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
  onContentAction: () => void;
};

const meta: Meta<Args> = {
  id: 'components-accordion',
  title: 'Components/Navigation/Accordion',
  tags: ['component'],
  parameters: componentParameters('Accordion'),
  args: {
    expanded: 'On',
    content: 'Text',
    contentLabel: 'Label',
    label: 'Label',
    description: 'Description',
    focus: false,
    state: 'default',
    onAction: fn(),
    onContentAction: fn(),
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
    onContentAction: { table: { disable: true } },
  },
};
export default meta;

function Example({ expanded, onAction, onContentAction, description, label, content, contentLabel, ...rest }: Args) {
  const [local, setLocal] = useState({ initial: expanded, open: expanded === 'On' });
  if (local.initial !== expanded) setLocal({ initial: expanded, open: expanded === 'On' });
  return (
    <Accordion
      {...rest}
      label={label.trim() || 'Label'}
      expanded={local.open}
      onExpandedChange={(open) => {
        setLocal({ initial: expanded, open });
        onAction(open);
      }}
    >
      {content === 'Input' ? (
        <Input label={contentLabel.trim() || 'Label'} />
      ) : content === 'Button' ? (
        <Button size="s" family="neutral" onClick={onContentAction}>
          {contentLabel.trim() || 'Label'}
        </Button>
      ) : (
        description
      )}
    </Accordion>
  );
}

// Во время проверки раскрытия не меняем Controls и URL истории.
const playing = new WeakSet<HTMLElement>();

export const Variants: StoryObj<Args> = {
  name: 'Accordion',
  render: function Render(args, { canvasElement }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <Example
        {...args}
        onAction={(open) => {
          args.onAction(open);
          if (!playing.has(canvasElement)) updateArgs({ expanded: open ? 'On' : 'Off' });
        }}
      />
    );
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const button = within(canvas.getByRole('heading')).getByRole('button');
    const panel = canvas.getByRole('region', { hidden: true });
    const open = args.expanded === 'On';
    await expect(button).toHaveAttribute('aria-controls', panel.id);
    await expect(panel).toHaveAttribute('aria-labelledby', button.id);
    await expect(button).toHaveAttribute('aria-expanded', String(open));
    await expect(panel.hidden).toBe(!open);
    if (args.state === 'disabled') {
      await expect(button).toBeDisabled();
      return;
    }
    await checkKeyboardFocus(button, userEvent, args.focus);
    playing.add(canvasElement);
    try {
      if (!open) await userEvent.click(button);
      await expect(panel).toBeVisible();
      await expect(panel).toHaveAccessibleName(args.label.trim() || 'Label');
      if (args.content === 'Input') {
        const input = within(panel).getByRole('textbox');
        await userEvent.type(input, 'A');
        await expect(input).toHaveValue('A');
      } else if (args.content === 'Button') {
        await userEvent.click(within(panel).getByRole('button'));
        await expect(args.onContentAction).toHaveBeenCalled();
      } else {
        await expect(panel.textContent).toBe(args.description);
      }
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await userEvent.click(button);
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(args.onAction).toHaveBeenCalledWith(false);
      await expect(panel).not.toBeVisible();
      await expect(canvas.queryByRole('region')).toBeNull();
      await userEvent.keyboard('{Enter}');
      await expect(args.onAction).toHaveBeenCalledWith(true);
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(panel).toBeVisible();
      if (args.content === 'Input') {
        const input = within(panel).getByRole('textbox');
        await expect(input).toHaveValue('A');
        await userEvent.clear(input);
        input.blur();
      }
      if (!open) await userEvent.click(button);
      await expect(button).toHaveAttribute('aria-expanded', String(open));
    } finally {
      playing.delete(canvasElement);
      button.blur();
    }
  },
};
